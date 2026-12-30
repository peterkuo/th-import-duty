'use strict';

(function (root) {
  const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
  const CK = isNodeCjs
    ? require('./calc-kit.js')
    : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
  const DESCRIPTOR = isNodeCjs
    ? require('./calc-descriptor.js')
    : (typeof CalculatorDescriptor !== 'undefined'
        ? CalculatorDescriptor
        : (typeof TH_IMPORT_DUTY_DESCRIPTOR !== 'undefined' ? TH_IMPORT_DUTY_DESCRIPTOR : null));

  if (!CK || !DESCRIPTOR) {
    throw new Error('CalculatorKit (calc-kit.js) and TH_IMPORT_DUTY_DESCRIPTOR (calc-descriptor.js) must be loaded before calc.js');
  }

  const LAW_META = Object.freeze({
    region: DESCRIPTOR.LAW_META.region,
    jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
    taxYear: DESCRIPTOR.LAW_META.taxYear,
    effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
    effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
    reviewDue: DESCRIPTOR.LAW_META.reviewDue,
    authority: DESCRIPTOR.LAW_META.authority,
    officialUrl: DESCRIPTOR.LAW_META.officialUrl,
    checkedAt: DESCRIPTOR.LAW_META.checkedAt,
    timeZone: DESCRIPTOR.LAW_META.timeZone
  });

  const VALID_CATEGORY = Object.freeze([
    'apparel', 'footwear', 'cosmetics', 'bags', 'toys',
    'supplements', 'watches', 'electronics_it', 'books', 'custom'
  ]);
  const VALID_VAT_TREATMENT = Object.freeze(['standard_vat_7', 'books_vat_exempt']);
  const VALID_FREIGHT_MODE = Object.freeze(['actual_documented', 'postal_deemed_10pct']);
  const VALID_INSURANCE_MODE = Object.freeze(['deemed_1pct', 'actual_documented']);

  const CATEGORY_DUTY_BPS = Object.freeze({
    apparel: 3000n,
    footwear: 3000n,
    cosmetics: 3000n,
    bags: 2000n,
    toys: 1000n,
    supplements: 1000n,
    watches: 500n,
    electronics_it: 0n,
    books: 0n,
    custom: 0n
  });

  const DEFAULT_STATE = Object.freeze({
    category: 'apparel',
    customDutyRateBps: 3000,
    vatTreatment: 'standard_vat_7',
    costSatang: 100000,
    freightMode: 'actual_documented',
    freightSatang: 15000,
    insuranceMode: 'deemed_1pct',
    actualInsuranceSatang: 0,
    carrierFeeSatang: 0
  });

  const SCENARIO_PRESETS = Object.freeze({
    apparelPost2026: Object.freeze({ ...DEFAULT_STATE }),
    watchEImportOrder: Object.freeze({
      ...DEFAULT_STATE,
      category: 'watches',
      customDutyRateBps: 500,
      vatTreatment: 'standard_vat_7',
      costSatang: 2500000,
      freightMode: 'actual_documented',
      freightSatang: 80000,
      insuranceMode: 'actual_documented',
      actualInsuranceSatang: 35000,
      carrierFeeSatang: 0
    }),
    booksVatExempt: Object.freeze({
      ...DEFAULT_STATE,
      category: 'books',
      customDutyRateBps: 0,
      vatTreatment: 'books_vat_exempt',
      costSatang: 100000,
      freightMode: 'actual_documented',
      freightSatang: 15000,
      insuranceMode: 'deemed_1pct',
      actualInsuranceSatang: 0,
      carrierFeeSatang: 0
    }),
    postalDeemedFreight: Object.freeze({
      ...DEFAULT_STATE,
      category: 'bags',
      customDutyRateBps: 2000,
      vatTreatment: 'standard_vat_7',
      costSatang: 200000,
      freightMode: 'postal_deemed_10pct',
      freightSatang: 0,
      insuranceMode: 'deemed_1pct',
      actualInsuranceSatang: 0,
      carrierFeeSatang: 2000
    })
  });

  function getBangkokTodayIso(now = new Date()) {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit'
      }).formatToParts(now);
      const y = parts.find(p => p.type === 'year')?.value;
      const m = parts.find(p => p.type === 'month')?.value;
      const d = parts.find(p => p.type === 'day')?.value;
      if (y && m && d) return `${y}-${m}-${d}`;
    } catch { /* fallback */ }
    return new Date(now.getTime() + 7 * 3600000).toISOString().slice(0, 10);
  }

  function isLawReviewDue(now = new Date()) {
    const today = getBangkokTodayIso(now);
    return today < LAW_META.effectiveFrom || today > LAW_META.effectiveTo;
  }

  function formatSatangForInput(satang) {
    const n = typeof satang === 'bigint' ? satang : BigInt(Math.round(Number(satang) || 0));
    const neg = n < 0n;
    const abs = neg ? -n : n;
    const whole = abs / 100n;
    const frac = abs % 100n;
    return `${neg ? '-' : ''}${whole}.${String(frac).padStart(2, '0')}`;
  }

  function fmtThbSatang(satang, lang = 'th') {
    const n = typeof satang === 'bigint' ? satang : BigInt(Math.round(Number(satang) || 0));
    const neg = n < 0n;
    const abs = neg ? -n : n;
    const wholeStr = String(abs / 100n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const fracStr = String(abs % 100n).padStart(2, '0');
    const prefix = lang === 'th' ? '฿' : 'THB ';
    return `${neg ? '-' : ''}${prefix}${wholeStr}.${fracStr}`;
  }

  function fmtPctFromBps(bps) {
    const n = typeof bps === 'bigint' ? bps : BigInt(Math.round(Number(bps) || 0));
    const whole = n / 100n;
    const frac = n % 100n;
    if (frac === 0n) return `${whole}%`;
    return `${whole}.${String(frac).padStart(2, '0').replace(/0+$/, '')}%`;
  }

  // Parse THB major units (string or finite non-negative JS number) into exact satang, rejecting negative, scientific notation, commas, and >2 decimals BEFORE any rounding.
  function parseThbSatangStrict(raw, maxSatang = 1000000000) {
    let str;
    if (typeof raw === 'number') {
      if (!Number.isFinite(raw) || raw < 0 || Object.is(raw, -0)) return { ok: false, satang: null, reason: 'invalid-money' };
      str = String(raw);
    } else if (typeof raw === 'string') {
      str = raw;
    } else {
      return { ok: false, satang: null, reason: 'invalid-money' };
    }
    const s = str.trim();
    if (!s || s.startsWith('-')) return { ok: false, satang: null, reason: 'negative-or-empty' };
    if (!/^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/.test(s)) return { ok: false, satang: null, reason: 'invalid-money' };
    const [w, f = ''] = s.split('.');
    const satangBig = BigInt(w) * 100n + BigInt(f.padEnd(2, '0'));
    if (satangBig < 0n || satangBig > BigInt(maxSatang)) return { ok: false, satang: null, reason: 'out-of-range' };
    return { ok: true, satang: Number(satangBig), reason: null };
  }

  function isValidIsoDate(s) {
    if (typeof s !== 'string' || !/^(\d{4})-(\d{2})-(\d{2})$/.test(s)) return false;
    const y = Number(s.slice(0, 4));
    const m = Number(s.slice(5, 7));
    const d = Number(s.slice(8, 10));
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  }

  function roundHalfUpSatang(num, den) {
    return (num * 2n + den) / (den * 2n);
  }

  const MONEY_PAIRS = Object.freeze([
    ['customDutyRatePct', 'customDutyRateBps', 8000],
    ['costThb', 'costSatang', 1000000000],
    ['freightThb', 'freightSatang', 100000000],
    ['actualInsuranceThb', 'actualInsuranceSatang', 100000000],
    ['carrierFeeThb', 'carrierFeeSatang', 10000000]
  ]);

  const ALLOWED_KEYS = new Set([
    'category', 'vatTreatment', 'freightMode', 'insuranceMode',
    ...MONEY_PAIRS.flatMap(([s, c]) => [s, c])
  ]);

  function normalizeInputStrict(rawInput) {
    if (rawInput === null || rawInput === undefined) return { ok: true, state: { ...DEFAULT_STATE }, reason: null, errorField: null };
    if (typeof rawInput !== 'object' || Array.isArray(rawInput)) {
      return { ok: false, state: null, reason: 'invalid-input-object', errorField: null };
    }
    if (Object.getOwnPropertySymbols(rawInput).length > 0) {
      return { ok: false, state: null, reason: 'symbol-key-not-allowed', errorField: null };
    }
    for (const k of Object.getOwnPropertyNames(rawInput)) {
      const desc = Object.getOwnPropertyDescriptor(rawInput, k);
      if (!desc || !desc.enumerable) return { ok: false, state: null, reason: 'non-enumerable-key', errorField: k };
      if (!ALLOWED_KEYS.has(k)) return { ok: false, state: null, reason: `unknown-key:${k}`, errorField: k };
    }
    for (const [strKey, minorKey] of MONEY_PAIRS) {
      if (Object.hasOwn(rawInput, strKey) && Object.hasOwn(rawInput, minorKey)) {
        return { ok: false, state: null, reason: `conflicting-money-keys:${strKey}`, errorField: strKey };
      }
    }

    const st = { ...DEFAULT_STATE };
    const checkEnum = (key, valid) => {
      if (!Object.hasOwn(rawInput, key)) return true;
      const v = String(rawInput[key]);
      if (!valid.includes(v)) return false;
      st[key] = v;
      return true;
    };
    if (!checkEnum('category', VALID_CATEGORY)) return { ok: false, state: null, reason: 'invalid-category', errorField: 'category' };
    if (!checkEnum('vatTreatment', VALID_VAT_TREATMENT)) return { ok: false, state: null, reason: 'invalid-vat-treatment', errorField: 'vatTreatment' };
    if (!checkEnum('freightMode', VALID_FREIGHT_MODE)) return { ok: false, state: null, reason: 'invalid-freight-mode', errorField: 'freightMode' };
    if (!checkEnum('insuranceMode', VALID_INSURANCE_MODE)) return { ok: false, state: null, reason: 'invalid-insurance-mode', errorField: 'insuranceMode' };

    for (const [strKey, minorKey, maxMinor] of MONEY_PAIRS) {
      if (Object.hasOwn(rawInput, strKey)) {
        const p = parseThbSatangStrict(rawInput[strKey], maxMinor);
        if (!p.ok) return { ok: false, state: null, reason: p.reason, errorField: strKey };
        st[minorKey] = p.satang;
      } else if (Object.hasOwn(rawInput, minorKey)) {
        const v = rawInput[minorKey];
        if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < 0 || v > maxMinor) {
          return { ok: false, state: null, reason: 'invalid-satang', errorField: minorKey };
        }
        st[minorKey] = v;
      }
    }

    return { ok: true, state: st, reason: null, errorField: null };
  }

  function failResult(reason, errorField, evaluationDate) {
    return {
      ok: false,
      actionsAllowed: false,
      reason,
      errorField: errorField || null,
      ruleSetId: null,
      evaluationDate: evaluationDate || null
    };
  }

  function computeThImportDuty(rawInput, options = {}) {
    const evalDate = options.evaluationDate || getBangkokTodayIso(new Date());
    if (!isValidIsoDate(evalDate)) {
      return failResult('invalid-evaluation-date', null, null);
    }
    if (evalDate < LAW_META.effectiveFrom || evalDate > LAW_META.effectiveTo) {
      return failResult('out-of-effective-window', null, evalDate);
    }

    const norm = normalizeInputStrict(rawInput);
    if (!norm.ok) return failResult(norm.reason, norm.errorField, evalDate);
    const st = norm.state;

    // Dual-layer cross-field guards (exact parity with descriptor.json)
    if (st.costSatang <= 0) {
      return failResult('cost-must-be-positive', 'costThb', evalDate);
    }
    if (st.insuranceMode === 'actual_documented' && st.actualInsuranceSatang <= 0) {
      return failResult('actual-insurance-must-be-positive', 'actualInsuranceThb', evalDate);
    }
    if (st.vatTreatment === 'books_vat_exempt' && st.category !== 'books' && st.category !== 'custom') {
      return failResult('vat-exempt-only-for-books', 'vatTreatment', evalDate);
    }

    const costSatang = BigInt(st.costSatang);
    const dutyRateBps = st.category === 'custom'
      ? BigInt(st.customDutyRateBps)
      : CATEGORY_DUTY_BPS[st.category];

    // Step 1: Customs Freight & Insurance (Notifications No. 16/2561 & No. 223/2564)
    const isPostalDeemed = st.freightMode === 'postal_deemed_10pct';
    const customsFreightSatang = isPostalDeemed
      ? roundHalfUpSatang(costSatang * 10n, 100n)
      : BigInt(st.freightSatang);
    const actualFreightPaidSatang = isPostalDeemed ? 0n : BigInt(st.freightSatang);

    const isActualIns = st.insuranceMode === 'actual_documented';
    const customsInsuranceSatang = isActualIns
      ? BigInt(st.actualInsuranceSatang)
      : roundHalfUpSatang(costSatang * 1n, 100n);
    const actualInsurancePaidSatang = isActualIns ? BigInt(st.actualInsuranceSatang) : 0n;

    const cifSatang = costSatang + customsInsuranceSatang + customsFreightSatang;

    // Step 2: 2026 De Minimis Gate (Notification No. 219/2568: CIF <= THB 1.00 exempt)
    const isDeMinimisExempt = cifSatang <= 100n;

    // Step 3: Thai Customs e-Import Calculation Order (pp. 131–135) + Ruling กค 0811/6268
    const computedDutySatang = isDeMinimisExempt
      ? 0n
      : roundHalfUpSatang(cifSatang * dutyRateBps, 10000n);
    const payableDutySatang = (computedDutySatang / 100n) * 100n;

    const isBooksVatExempt = st.vatTreatment === 'books_vat_exempt';
    const vatBaseSatang = (isDeMinimisExempt || isBooksVatExempt)
      ? 0n
      : (cifSatang + computedDutySatang);
    const payableVatSatang = ((vatBaseSatang * 7n) / 10000n) * 100n;

    const totalCustomsTaxSatang = payableDutySatang + payableVatSatang;

    // Step 4: Optional separated carrier fee & actual cash landed cost
    const carrierFeeSatang = BigInt(st.carrierFeeSatang);
    const totalPayableAtDeliverySatang = totalCustomsTaxSatang + carrierFeeSatang;
    const actualMerchAndShipSatang = costSatang + actualInsurancePaidSatang + actualFreightPaidSatang;
    const totalLandedCostSatang = actualMerchAndShipSatang + totalPayableAtDeliverySatang;
    const effectiveTaxRateBps = cifSatang > 0n
      ? roundHalfUpSatang(totalCustomsTaxSatang * 10000n, cifSatang)
      : 0n;

    return {
      ok: true,
      actionsAllowed: true,
      reason: null,
      errorField: null,
      ruleSetId: 'th-customs-parcel-2026',
      evaluationDate: evalDate,
      dutyRateBps: Number(dutyRateBps),
      customsFreightSatang: Number(customsFreightSatang),
      customsInsuranceSatang: Number(customsInsuranceSatang),
      cifSatang: Number(cifSatang),
      isDeMinimisExempt: isDeMinimisExempt ? 1 : 0,
      computedDutySatang: Number(computedDutySatang),
      payableDutySatang: Number(payableDutySatang),
      vatBaseSatang: Number(vatBaseSatang),
      payableVatSatang: Number(payableVatSatang),
      totalCustomsTaxSatang: Number(totalCustomsTaxSatang),
      totalPayableAtDeliverySatang: Number(totalPayableAtDeliverySatang),
      totalLandedCostSatang: Number(totalLandedCostSatang),
      effectiveTaxRateBps: Number(effectiveTaxRateBps)
    };
  }

  function evaluateRuntimeWithDrafts(state, drafts = {}, options = {}) {
    if (drafts && Object.keys(drafts).length > 0) {
      const firstKey = Object.keys(drafts)[0];
      return failResult('invalid-draft-input', firstKey, options.evaluationDate || getBangkokTodayIso(new Date()));
    }
    return computeThImportDuty(state, options);
  }

  // Scenario hash codec (strict validation + reject duplicate hash params)
  const HASH_MAP = Object.freeze([
    ['cat', 'category', 'enum'],
    ['dr', 'customDutyRateBps', 'int'],
    ['vt', 'vatTreatment', 'enum'],
    ['c', 'costSatang', 'int'],
    ['fm', 'freightMode', 'enum'],
    ['f', 'freightSatang', 'int'],
    ['im', 'insuranceMode', 'enum'],
    ['i', 'actualInsuranceSatang', 'int'],
    ['cf', 'carrierFeeSatang', 'int']
  ]);

  function encodeScenarioHash(st) {
    const params = new URLSearchParams();
    for (const [shortKey, prop] of HASH_MAP) {
      if (prop === 'customDutyRateBps' && st.category !== 'custom') continue;
      if (prop === 'freightSatang' && st.freightMode === 'postal_deemed_10pct') continue;
      if (prop === 'actualInsuranceSatang' && st.insuranceMode !== 'actual_documented') continue;
      params.set(shortKey, String(st[prop]));
    }
    return '#' + params.toString();
  }

  function parseScenarioHashStatus(hashStr) {
    if (!hashStr || hashStr === '#') return { status: 'empty', state: null, reason: null };
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    if (!raw.trim()) return { status: 'empty', state: null, reason: null };
    const segments = raw.split('&');
    if (segments.some(seg => !seg || !seg.includes('='))) {
      return { status: 'invalid', state: null, reason: 'malformed-hash' };
    }
    const params = new URLSearchParams(raw);
    const shortToMeta = new Map(HASH_MAP.map(row => [row[0], row]));
    const seen = new Set();
    const candidate = { ...DEFAULT_STATE };
    for (const [k, v] of params.entries()) {
      if (seen.has(k)) return { status: 'invalid', state: null, reason: `duplicate-hash-key:${k}` };
      seen.add(k);
      const meta = shortToMeta.get(k);
      if (!meta) return { status: 'invalid', state: null, reason: `unknown-hash-key:${k}` };
      const [, prop, kind] = meta;
      if (kind === 'enum') {
        candidate[prop] = v;
      } else {
        if (!/^(?:0|[1-9]\d*)$/.test(v)) return { status: 'invalid', state: null, reason: `invalid-hash-num:${k}` };
        candidate[prop] = Number(v);
      }
    }
    if (seen.size === 0) return { status: 'invalid', state: null, reason: 'malformed-hash' };
    const check = computeThImportDuty(candidate, { evaluationDate: '2026-06-15' });
    if (!check.ok) return { status: 'invalid', state: null, reason: check.reason };
    return { status: 'valid', state: candidate, reason: null };
  }

  function parseScenarioHash(hashStr) {
    const res = parseScenarioHashStatus(hashStr);
    return res.status === 'valid' ? res.state : null;
  }

  const api = Object.freeze({
    LAW_META,
    VALID_CATEGORY,
    VALID_VAT_TREATMENT,
    VALID_FREIGHT_MODE,
    VALID_INSURANCE_MODE,
    CATEGORY_DUTY_BPS,
    DEFAULT_STATE,
    SCENARIO_PRESETS,
    getBangkokTodayIso,
    isLawReviewDue,
    fmtThbSatang,
    fmtPctFromBps,
    formatSatangForInput,
    parseThbSatangStrict,
    encodeScenarioHash,
    parseScenarioHash,
    parseScenarioHashStatus,
    computeThImportDuty,
    evaluateRuntimeWithDrafts
  });

  if (isNodeCjs) {
    module.exports = api;
  } else {
    root.ThImportDutyCalc = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
