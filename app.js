'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof ThImportDutyCalc !== 'undefined' ? ThImportDutyCalc : null);
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);

if (!calcMod || !CK) {
  throw new Error('ThImportDutyCalc (calc.js) and CalculatorKit (calc-kit.js) must be loaded before app.js');
}

const {
  LAW_META,
  VALID_CATEGORY,
  VALID_VAT_TREATMENT,
  VALID_FREIGHT_MODE,
  VALID_INSURANCE_MODE,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  getBangkokTodayIso,
  isLawReviewDue,
  fmtThbSatang,
  fmtPctFromBps,
  formatSatangForInput,
  parseThbSatangStrict,
  encodeScenarioHash,
  parseScenarioHashStatus,
  computeThImportDuty,
  evaluateRuntimeWithDrafts
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const OPTIN_KEY = 'th-import-duty.storageOptIn';
  const OPTIN_GEN_KEY = 'th-import-duty.storageOptInGen';
  const STORAGE_V2_KEY = 'th-import-duty.state.v2';
  const STORAGE_V1_KEY = 'th-import-duty.state.v1';
  const STORAGE_MIRROR_KEY = 'th-import-duty.state.v2.mirror';
  const LANG_KEY = 'th-import-duty.language';

  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroTotalOut', 'heroSubOut',
    'barCifVal', 'barDutyVal', 'barVatVal', 'barLandedVal',
    'dutyOut', 'dutySub',
    'vatOut', 'vatSub',
    'deliveryOut', 'deliverySub',
    'landedOut', 'landedSub',
    'rowCifOut', 'rowCompDutyOut', 'rowVatBaseOut', 'rowCarrierFeeOut', 'rowEffRateOut',
    'traceRuleVal'
  ]);

  // Strict V2 schema: enum + int types only (never unsupported 'string' or 'date')
  const stateSchema = CK.createStrictStateSchema({
    category: { type: 'enum', options: [...VALID_CATEGORY], default: DEFAULT_STATE.category },
    customDutyRateBps: { type: 'int', min: 0, max: 8000, default: DEFAULT_STATE.customDutyRateBps, v2String: true },
    vatTreatment: { type: 'enum', options: [...VALID_VAT_TREATMENT], default: DEFAULT_STATE.vatTreatment },
    costSatang: { type: 'int', min: 0, max: 1000000000, default: DEFAULT_STATE.costSatang, v2String: true },
    freightMode: { type: 'enum', options: [...VALID_FREIGHT_MODE], default: DEFAULT_STATE.freightMode },
    freightSatang: { type: 'int', min: 0, max: 100000000, default: DEFAULT_STATE.freightSatang, v2String: true },
    insuranceMode: { type: 'enum', options: [...VALID_INSURANCE_MODE], default: DEFAULT_STATE.insuranceMode },
    actualInsuranceSatang: { type: 'int', min: 0, max: 100000000, default: DEFAULT_STATE.actualInsuranceSatang, v2String: true },
    carrierFeeSatang: { type: 'int', min: 0, max: 10000000, default: DEFAULT_STATE.carrierFeeSatang, v2String: true }
  });

  function validateV2StorageStrict(parsed) {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false;
    if (Object.keys(parsed).length === 0) return false;
    if (!stateSchema.isValidV2(parsed)) return false;
    const candidate = { ...stateSchema.v2ToRuntime(parsed) };
    return computeThImportDuty(candidate, { evaluationDate: '2026-06-15' }).ok;
  }

  let currentLang = typeof detectLanguage === 'function'
    ? detectLanguage(typeof navigator !== 'undefined' ? (navigator.languages || [navigator.language]) : ['th'])
    : 'th';
  let storageOptIn = false;
  let optInGen = null;
  let lastKnownV2Raw = null;
  let pendingClear = false;
  let storageCorruptError = false;
  let corruptSeenGen = null;
  let storageBannerMode = 'none';
  let shareIncludeScenario = false;
  let state = { ...DEFAULT_STATE };
  let bootCleanState = { ...DEFAULT_STATE };
  let drafts = {};
  let editingDomId = null;
  let activeHashError = null;
  let lastValidResult = null;
  let toastUndoSnapshot = null;
  let toastTimer = null;
  let midnightTimer = null;
  let lastEvaluatedDate = null;
  let printDetailsState = null;

  function todayEvaluationDate() {
    return getBangkokTodayIso(new Date());
  }

  function t(key) {
    const dict = (typeof messages !== 'undefined' && (messages[currentLang] || messages.en)) || {};
    return Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : '';
  }

  function applyLocaleTexts() {
    document.documentElement.lang = currentLang;
    for (const node of document.querySelectorAll('[data-text]')) {
      const k = node.getAttribute('data-text');
      if (k) node.textContent = t(k);
    }
    for (const node of document.querySelectorAll('[data-aria-label]')) {
      const k = node.getAttribute('data-aria-label');
      if (k) node.setAttribute('aria-label', t(k));
    }
    if (storageBannerMode !== 'none') updateStorageBanner(storageBannerMode);
  }

  function safeGetStorageItem(key) {
    try {
      return { ok: true, value: localStorage.getItem(key) };
    } catch {
      return { ok: false, value: null };
    }
  }

  function newGenToken() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const b = new Uint8Array(16);
      crypto.getRandomValues(b);
      b[6] = (b[6] & 0x0f) | 0x40;
      b[8] = (b[8] & 0x3f) | 0x80;
      const hex = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    return '00000000-0000-4000-8000-000000000000';
  }

  function updateStorageBanner(mode) {
    storageBannerMode = mode;
    const banner = el('storageBanner');
    const txt = el('storageBannerText');
    const btn = el('recoverStorageBtn');
    if (!banner) return;
    if (mode === 'none') {
      banner.hidden = true;
      return;
    }
    if (mode === 'corrupt') {
      if (txt) txt.textContent = t('storageRecoveryMsg');
      if (btn) btn.textContent = t('storageRecoverBtn');
      banner.hidden = false;
    } else if (mode === 'conflict') {
      if (txt) txt.textContent = t('storageConflictMsg');
      if (btn) btn.textContent = t('storageDismissBtn');
      banner.hidden = false;
    }
  }

  // Fail-Fast clearAllAppStorage(): delete data keys FIRST; if ANY fails, return false without deleting OPTIN_KEY or OPTIN_GEN_KEY
  function clearAllAppStorage() {
    for (const k of [STORAGE_V2_KEY, STORAGE_V1_KEY, STORAGE_MIRROR_KEY, LANG_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        return false;
      }
    }
    for (const k of [OPTIN_KEY, OPTIN_GEN_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        return false;
      }
    }
    return true;
  }

  function createGatedAdapter(ctrlGen) {
    return {
      writeV2(v2Obj) {
        if (!ctrlGen || pendingClear) return { ok: false, reason: 'write-blocked' };
        const liveOptRes = safeGetStorageItem(OPTIN_KEY);
        const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
        if (!liveOptRes.ok || !liveGenRes.ok) {
          return { ok: false, reason: 'storage-read-error' };
        }
        if (liveOptRes.value !== '1' || liveGenRes.value !== ctrlGen) {
          return { ok: false, reason: 'stale-gen' };
        }
        const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
        if (!liveV2Res.ok) {
          return { ok: false, reason: 'storage-read-error' };
        }
        if (lastKnownV2Raw !== null && liveV2Res.value !== lastKnownV2Raw) {
          return { ok: false, reason: 'stale-v2-conflict' };
        }
        try {
          const serialized = JSON.stringify(v2Obj);
          localStorage.setItem(STORAGE_V2_KEY, serialized);
          lastKnownV2Raw = serialized;
          return { ok: true, reason: null };
        } catch (err) {
          return { ok: false, reason: 'quota-error', err };
        }
      }
    };
  }

  let historyStack = null;

  function syncUndoButtons() {
    if (!historyStack) return;
    if (el('undoStepBtn')) el('undoStepBtn').disabled = !historyStack.canUndo();
    if (el('redoStepBtn')) el('redoStepBtn').disabled = !historyStack.canRedo();
  }

  function clearAllHistory(cleanState = state) {
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    if (historyStack) historyStack.clear({ state: { ...cleanState }, drafts: {} });
    syncUndoButtons();
  }

  function handleCrossTabRevoke() {
    storageOptIn = false;
    optInGen = null;
    lastKnownV2Raw = null;
    pendingClear = false;
    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
    clearAllHistory(state);
    updateStorageBanner('conflict');
  }

  function saveStateIfOptIn() {
    if (pendingClear || !storageOptIn || !optInGen || !lastValidResult || !lastValidResult.ok || activeHashError || storageCorruptError || Object.keys(drafts).length > 0) return true;
    const adapter = createGatedAdapter(optInGen);
    const res = adapter.writeV2(stateSchema.runtimeToV2(state));
    if (!res.ok && (res.reason === 'stale-gen' || res.reason === 'stale-v2-conflict')) {
      handleCrossTabRevoke();
      return false;
    }
    if (!res.ok) {
      storageOptIn = false;
      if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
      showToast(t('toastSaveFailed'));
      return false;
    }
    return true;
  }

  function loadInitialStorageAndHash() {
    const optRes = safeGetStorageItem(OPTIN_KEY);
    if (!optRes.ok) {
      storageCorruptError = true;
      corruptSeenGen = null;
      updateStorageBanner('corrupt');
    } else if (optRes.value === '1') {
      const genRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const bootGen = genRes.ok ? genRes.value : null;
      storageOptIn = true;
      optInGen = bootGen || newGenToken();

      const langRes = safeGetStorageItem(LANG_KEY);
      if (langRes.ok && (langRes.value === 'th' || langRes.value === 'en')) {
        currentLang = langRes.value;
      }

      const rawRes = safeGetStorageItem(STORAGE_V2_KEY);
      if (!rawRes.ok) {
        storageCorruptError = true;
        corruptSeenGen = bootGen;
        updateStorageBanner('corrupt');
      } else if (rawRes.value !== null) {
        try {
          const parsed = JSON.parse(rawRes.value);
          if (validateV2StorageStrict(parsed)) {
            state = { ...stateSchema.v2ToRuntime(parsed) };
            lastKnownV2Raw = rawRes.value;
          } else {
            storageCorruptError = true;
            corruptSeenGen = bootGen;
            updateStorageBanner('corrupt');
          }
        } catch {
          storageCorruptError = true;
          corruptSeenGen = bootGen;
          updateStorageBanner('corrupt');
        }
      }
    }

    // Invalid scenario hash loads DEFAULT_STATE (never leaks or overwrites saved V2)
    const initHash = parseScenarioHashStatus(location.hash);
    if (initHash.status === 'invalid') {
      activeHashError = initHash.reason || 'invalid-hash';
      state = { ...DEFAULT_STATE };
    } else if (initHash.status === 'valid' && initHash.state) {
      state = { ...initHash.state };
    }
    bootCleanState = { ...state };
  }

  loadInitialStorageAndHash();

  historyStack = CK.createHistoryStack({
    limit: 50,
    initial: { state: { ...state }, drafts: {} }
  });

  function statesMatch(a, b) {
    for (const k of Object.keys(DEFAULT_STATE)) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  // Expose webAppCanReload() for site.js — false whenever there is unsaved dirty state, stale URL hash, or pendingClear/corrupt state
  if (typeof window !== 'undefined') {
    window.webAppCanReload = () => {
      if (Object.keys(drafts).length > 0 || pendingClear || storageCorruptError || activeHashError) return false;
      if (typeof location !== 'undefined' && location.hash && location.hash !== '#') {
        const h = parseScenarioHashStatus(location.hash);
        if (h.status === 'invalid') return false;
        if (h.status === 'valid' && h.state && !statesMatch(state, h.state)) return false;
      }
      if (storageOptIn) {
        const curRaw = JSON.stringify(stateSchema.runtimeToV2(state));
        return lastKnownV2Raw === curRaw;
      }
      return statesMatch(state, bootCleanState);
    };
  }

  function showToast(msg, { withUndo = false } = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const uBtn = el('undoBtn');
    if (!toast || !txt) return;
    txt.textContent = String(msg ?? '');
    if (uBtn) uBtn.hidden = !withUndo;
    if (typeof toast.showPopover === 'function') {
      try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, 3000);
  }

  function clearStaleScenarioHash() {
    if (typeof history !== 'undefined' && typeof history.replaceState === 'function' &&
        typeof location !== 'undefined' && location.protocol !== 'file:' && location.hash) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch {}
    }
  }

  function clearHashErrorOnUserAction() {
    if (activeHashError) activeHashError = null;
    clearStaleScenarioHash();
  }

  const PRESET_BTN_MAP = [
    ['apparelPost2026', 'presetApparelBtn'],
    ['watchEImportOrder', 'presetWatchBtn'],
    ['booksVatExempt', 'presetBooksBtn'],
    ['postalDeemedFreight', 'presetPostalBtn']
  ];

  const ERROR_FIELD_TO_DOM = Object.freeze({
    costThb: 'costIn',
    freightThb: 'freightIn',
    actualInsuranceThb: 'actualInsuranceIn',
    carrierFeeThb: 'carrierFeeIn',
    customDutyRatePct: 'customDutyRateIn',
    vatTreatment: 'vatTreatmentIn'
  });

  function syncControlsFromState(errorField = null) {
    const setSel = (id, v) => { if (el(id)) el(id).value = String(v); };
    setSel('categoryIn', state.category);
    setSel('vatTreatmentIn', state.vatTreatment);
    setSel('freightModeIn', state.freightMode);
    setSel('insuranceModeIn', state.insuranceMode);

    if (el('vatTreatmentIn')) {
      const badVat = errorField === 'vatTreatment';
      el('vatTreatmentIn').classList.toggle('is-invalid', badVat);
      el('vatTreatmentIn').setAttribute('aria-invalid', badVat ? 'true' : 'false');
    }

    const syncMoney = (domId, draftKey, valSatang) => {
      const inp = el(domId);
      if (!inp) return;
      const isBad = Object.prototype.hasOwnProperty.call(drafts, draftKey) || ERROR_FIELD_TO_DOM[errorField] === domId;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatSatangForInput(valSatang);
      }
      inp.classList.toggle('is-invalid', isBad);
      inp.setAttribute('aria-invalid', isBad ? 'true' : 'false');
    };

    syncMoney('customDutyRateIn', 'customDutyRatePct', state.customDutyRateBps);
    syncMoney('costIn', 'costThb', state.costSatang);
    syncMoney('freightIn', 'freightThb', state.freightSatang);
    syncMoney('actualInsuranceIn', 'actualInsuranceThb', state.actualInsuranceSatang);
    syncMoney('carrierFeeIn', 'carrierFeeThb', state.carrierFeeSatang);

    if (el('customDutyWrap')) el('customDutyWrap').hidden = state.category !== 'custom';
    if (el('freightWrap')) el('freightWrap').hidden = state.freightMode === 'postal_deemed_10pct';
    if (el('actualInsWrap')) el('actualInsWrap').hidden = state.insuranceMode !== 'actual_documented';

    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
    if (el('shareIncludeScenarioBtn')) el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');

    const hasDraft = Object.keys(drafts).length > 0;
    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.classList.toggle('is-active', !activeHashError && !hasDraft && statesMatch(state, SCENARIO_PRESETS[presetKey]));
    }
  }

  function setRetracted(message, errorField = null) {
    lastValidResult = null;
    syncControlsFromState(errorField);
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = t('statusInvalid');
      pill.dataset.status = 'error';
    }
    for (const id of ['barCifFill', 'barDutyFill', 'barVatFill', 'barLandedFill']) {
      const bar = el(id);
      if (bar) bar.style.width = '0%';
    }
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = message;
      msgEl.hidden = false;
    }
    const inMsgEl = el('inputValidationMsg');
    if (inMsgEl) {
      inMsgEl.textContent = message;
      inMsgEl.hidden = false;
    }
    if (el('policyNotice')) el('policyNotice').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = true;
    }
  }

  function errorMessageForReason(reason) {
    switch (reason) {
      case 'cost-must-be-positive': return t('errCostPositive');
      case 'actual-insurance-must-be-positive': return t('errInsPositive');
      case 'vat-exempt-only-for-books': return t('errVatExemptBooks');
      case 'out-of-effective-window':
      case 'no-matching-rule-set':
      case 'date-outside-all-rulesets': return t('errOutOfWindow');
      default: return t('errInvalidInput');
    }
  }

  function render() {
    try {
      if (el('lawReview')) el('lawReview').hidden = !isLawReviewDue(new Date());
    } catch { /* ignore */ }

    if (storageCorruptError) {
      setRetracted(t('errCorruptStorage'));
      return false;
    }
    if (activeHashError) {
      setRetracted(t('errInvalidHash'));
      return false;
    }

    const liveDate = todayEvaluationDate();
    lastEvaluatedDate = liveDate;
    const res = evaluateRuntimeWithDrafts(state, drafts, { evaluationDate: liveDate });
    if (!res.ok || !res.actionsAllowed) {
      setRetracted(errorMessageForReason(res.reason), res.errorField);
      return false;
    }

    syncControlsFromState(null);
    lastValidResult = res;
    if (el('validationMsg')) el('validationMsg').hidden = true;
    if (el('inputValidationMsg')) el('inputValidationMsg').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = false;
    }

    const f = s => fmtThbSatang(s, currentLang);
    const rateLabel = fmtPctFromBps(res.dutyRateBps);
    const effLabel = fmtPctFromBps(res.effectiveTaxRateBps);

    if (el('heroTotalOut')) el('heroTotalOut').textContent = f(res.totalCustomsTaxSatang);
    if (el('heroSubOut')) {
      if (res.isDeMinimisExempt) {
        el('heroSubOut').textContent = currentLang === 'th'
          ? `CIF ${f(res.cifSatang)} ≤ ฿1.00 · ได้รับยกเว้นภาษีนำเข้า`
          : `CIF ${f(res.cifSatang)} ≤ THB 1.00 · General de minimis exempt`;
      } else if (state.vatTreatment === 'books_vat_exempt') {
        el('heroSubOut').textContent = currentLang === 'th'
          ? `CIF ${f(res.cifSatang)} · อากร ${rateLabel} + ยกเว้น VAT (หนังสือ)`
          : `CIF ${f(res.cifSatang)} · Duty ${rateLabel} + Statutory 0% Book VAT`;
      } else {
        el('heroSubOut').textContent = currentLang === 'th'
          ? `CIF ${f(res.cifSatang)} · อากร ${rateLabel} + VAT 7%`
          : `CIF ${f(res.cifSatang)} · Duty ${rateLabel} + 7% VAT`;
      }
    }

    const pill = el('statusPill');
    if (pill) {
      if (res.isDeMinimisExempt) {
        pill.textContent = t('statusExemptDeMinimis');
        pill.dataset.status = 'ok';
      } else if (state.vatTreatment === 'books_vat_exempt') {
        pill.textContent = t('statusBooksExempt');
        pill.dataset.status = 'ok';
      } else if (res.dutyRateBps === 0) {
        pill.textContent = t('statusZeroDutyVatOnly');
        pill.dataset.status = 'info';
      } else {
        pill.textContent = t('statusTaxable');
        pill.dataset.status = 'warn';
      }
    }

    const maxBar = Math.max(res.totalLandedCostSatang, res.cifSatang, 1);
    const pct = v => `${Math.min(100, Math.round((v / maxBar) * 100))}%`;
    if (el('barCifFill')) el('barCifFill').style.width = pct(res.cifSatang);
    if (el('barDutyFill')) el('barDutyFill').style.width = pct(res.payableDutySatang);
    if (el('barVatFill')) el('barVatFill').style.width = pct(res.payableVatSatang);
    if (el('barLandedFill')) el('barLandedFill').style.width = pct(res.totalLandedCostSatang);

    if (el('barCifVal')) el('barCifVal').textContent = f(res.cifSatang);
    if (el('barDutyVal')) el('barDutyVal').textContent = f(res.payableDutySatang);
    if (el('barVatVal')) el('barVatVal').textContent = f(res.payableVatSatang);
    if (el('barLandedVal')) el('barLandedVal').textContent = f(res.totalLandedCostSatang);

    if (el('dutyOut')) el('dutyOut').textContent = f(res.payableDutySatang);
    if (el('dutySub')) {
      el('dutySub').textContent = currentLang === 'th'
        ? `${rateLabel} · ก่อนปัดเศษ ${f(res.computedDutySatang)}`
        : `${rateLabel} · Computed ${f(res.computedDutySatang)}`;
    }

    if (el('vatOut')) el('vatOut').textContent = f(res.payableVatSatang);
    if (el('vatSub')) {
      el('vatSub').textContent = currentLang === 'th'
        ? `ฐาน VAT: ${f(res.vatBaseSatang)}`
        : `VAT base: ${f(res.vatBaseSatang)}`;
    }

    if (el('deliveryOut')) el('deliveryOut').textContent = f(res.totalPayableAtDeliverySatang);
    if (el('deliverySub')) {
      el('deliverySub').textContent = currentLang === 'th'
        ? `ค่าขนส่ง/ไปรษณีย์: ${f(state.carrierFeeSatang)}`
        : `Carrier fee: ${f(state.carrierFeeSatang)}`;
    }

    if (el('landedOut')) el('landedOut').textContent = f(res.totalLandedCostSatang);
    if (el('landedSub')) {
      el('landedSub').textContent = currentLang === 'th'
        ? `อัตราภาษีเทียบ CIF: ${effLabel}`
        : `Eff. tax vs CIF: ${effLabel}`;
    }

    if (el('rowCifOut')) el('rowCifOut').textContent = f(res.cifSatang);
    if (el('rowCompDutyOut')) el('rowCompDutyOut').textContent = f(res.computedDutySatang);
    if (el('rowVatBaseOut')) el('rowVatBaseOut').textContent = f(res.vatBaseSatang);
    if (el('rowCarrierFeeOut')) el('rowCarrierFeeOut').textContent = f(state.carrierFeeSatang);
    if (el('rowEffRateOut')) el('rowEffRateOut').textContent = effLabel;
    if (el('traceRuleVal')) el('traceRuleVal').textContent = `${res.ruleSetId} (${liveDate})`;

    const pNotice = el('policyNotice');
    if (pNotice) {
      if (res.isDeMinimisExempt) {
        pNotice.textContent = t('policyNoticeExempt');
      } else if (state.vatTreatment === 'books_vat_exempt') {
        pNotice.textContent = t('policyNoticeBooks');
      } else {
        pNotice.textContent = t('policyNoticePost2026');
      }
      pNotice.hidden = false;
    }
    return true;
  }

  function commitState(nextState, { pushHistory = true } = {}) {
    state = { ...nextState };
    if (pushHistory && historyStack) {
      historyStack.push({ state: { ...state }, drafts: { ...drafts } });
      syncUndoButtons();
    }
    const ok = render();
    if (ok) saveStateIfOptIn();
    return ok;
  }

  el('categoryIn')?.addEventListener('change', e => {
    clearHashErrorOnUserAction();
    const nextCat = e.target.value;
    const next = { ...state, category: nextCat };
    if (nextCat !== 'custom') delete drafts.customDutyRatePct;
    if (nextCat !== 'books' && nextCat !== 'custom' && next.vatTreatment === 'books_vat_exempt') {
      next.vatTreatment = 'standard_vat_7';
    }
    commitState(next);
  });

  el('vatTreatmentIn')?.addEventListener('change', e => {
    clearHashErrorOnUserAction();
    commitState({ ...state, vatTreatment: e.target.value });
  });

  el('freightModeIn')?.addEventListener('change', e => {
    clearHashErrorOnUserAction();
    const mode = e.target.value;
    const next = { ...state, freightMode: mode };
    if (mode === 'postal_deemed_10pct') {
      next.freightSatang = 0;
      delete drafts.freightThb;
    }
    commitState(next);
  });

  el('insuranceModeIn')?.addEventListener('change', e => {
    clearHashErrorOnUserAction();
    const mode = e.target.value;
    const next = { ...state, insuranceMode: mode };
    if (mode === 'deemed_1pct') {
      next.actualInsuranceSatang = 0;
      delete drafts.actualInsuranceThb;
    }
    commitState(next);
  });

  const bindMoney = (domId, draftKey, minorKey, maxMinor) => {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatSatangForInput(state[minorKey]);
      }
    });
    inp.addEventListener('input', () => {
      clearHashErrorOnUserAction();
      const raw = inp.value;
      const parsed = parseThbSatangStrict(raw, maxMinor);
      if (parsed.ok) {
        delete drafts[draftKey];
        commitState({ ...state, [minorKey]: parsed.satang });
      } else {
        drafts[draftKey] = raw;
        render();
      }
    });
  };

  bindMoney('customDutyRateIn', 'customDutyRatePct', 'customDutyRateBps', 8000);
  bindMoney('costIn', 'costThb', 'costSatang', 1000000000);
  bindMoney('freightIn', 'freightThb', 'freightSatang', 100000000);
  bindMoney('actualInsuranceIn', 'actualInsuranceThb', 'actualInsuranceSatang', 100000000);
  bindMoney('carrierFeeIn', 'carrierFeeThb', 'carrierFeeSatang', 10000000);

  for (const [presetKey, btnId] of PRESET_BTN_MAP) {
    el(btnId)?.addEventListener('click', () => {
      clearHashErrorOnUserAction();
      drafts = {};
      editingDomId = null;
      commitState({ ...SCENARIO_PRESETS[presetKey] });
    });
  }

  function performReset() {
    clearHashErrorOnUserAction();
    toastUndoSnapshot = { state: { ...state }, drafts: { ...drafts } };
    drafts = {};
    editingDomId = null;
    state = { ...DEFAULT_STATE };
    if (historyStack) {
      historyStack.push({ state: { ...state }, drafts: {} });
      syncUndoButtons();
    }
    const ok = render();
    const savedOk = ok ? saveStateIfOptIn() : true;
    if (savedOk) showToast(t('toastReset'), { withUndo: true });
  }
  el('resetBtn')?.addEventListener('click', performReset);
  el('errorReset')?.addEventListener('click', () => {
    if (el('errorBanner')) el('errorBanner').hidden = true;
    performReset();
  });

  // Undo/Redo always clears stale invalid drafts & editingDomId and stays synchronized with historyStack
  el('undoBtn')?.addEventListener('click', () => {
    if (!toastUndoSnapshot) return;
    clearStaleScenarioHash();
    if (historyStack && historyStack.canUndo()) {
      const prev = historyStack.undo();
      state = prev ? { ...prev.state } : { ...toastUndoSnapshot.state };
      syncUndoButtons();
    } else {
      state = { ...toastUndoSnapshot.state };
    }
    drafts = {};
    editingDomId = null;
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    render();
    saveStateIfOptIn();
  });

  el('undoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canUndo()) return;
    clearStaleScenarioHash();
    const prev = historyStack.undo();
    if (prev) {
      state = { ...prev.state };
      drafts = {};
      editingDomId = null;
      toastUndoSnapshot = null;
      if (el('undoBtn')) el('undoBtn').hidden = true;
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('redoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canRedo()) return;
    clearStaleScenarioHash();
    const next = historyStack.redo();
    if (next) {
      state = { ...next.state };
      drafts = {};
      editingDomId = null;
      toastUndoSnapshot = null;
      if (el('undoBtn')) el('undoBtn').hidden = true;
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('langToggleBtn')?.addEventListener('click', () => {
    currentLang = currentLang === 'th' ? 'en' : 'th';
    applyLocaleTexts();
    render();
    if (!pendingClear && storageOptIn && optInGen) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (liveOptRes.ok && liveGenRes.ok && liveOptRes.value === '1' && liveGenRes.value === optInGen) {
        try { localStorage.setItem(LANG_KEY, currentLang); } catch { /* ignore */ }
      }
    }
  });

  const tabButtons = [...document.querySelectorAll('.tab-btn')];
  function activateTab(btn, { focus = false } = {}) {
    const tab = btn.dataset.tab || 'result';
    const grid = document.querySelector('.workbench-grid');
    if (grid) grid.dataset.activeTab = tab;
    for (const b of tabButtons) {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
      b.setAttribute('tabindex', active ? '0' : '-1');
    }
    if (focus && typeof btn.focus === 'function') btn.focus();
  }
  for (let i = 0; i < tabButtons.length; i++) {
    const btn = tabButtons[i];
    btn.addEventListener('click', () => activateTab(btn));
    btn.addEventListener('keydown', e => {
      if (!tabButtons.length) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        activateTab(tabButtons[(i + 1) % tabButtons.length], { focus: true });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        activateTab(tabButtons[(i - 1 + tabButtons.length) % tabButtons.length], { focus: true });
      } else if (e.key === 'Home') {
        e.preventDefault();
        activateTab(tabButtons[0], { focus: true });
      } else if (e.key === 'End') {
        e.preventDefault();
        activateTab(tabButtons[tabButtons.length - 1], { focus: true });
      }
    });
  }

  function ensureFreshValidResult() {
    const ok = render();
    return ok && lastValidResult && lastValidResult.ok && lastValidResult.actionsAllowed ? lastValidResult : null;
  }

  function buildSummaryText(r) {
    const f = s => fmtThbSatang(s, currentLang);
    return [
      `${t('appTitle')} (2026 · TH)`,
      `${t('summaryRulePrefix')}: ${r.ruleSetId} (${r.evaluationDate})`,
      `${t('rowCifLabel')}: ${f(r.cifSatang)}`,
      `${t('kpiDutyLabel')} (${fmtPctFromBps(r.dutyRateBps)}): ${f(r.payableDutySatang)} (${t('summaryComputedPrefix')} ${f(r.computedDutySatang)})`,
      `${t('kpiVatLabel')}: ${f(r.payableVatSatang)} (${t('summaryBasePrefix')} ${f(r.vatBaseSatang)})`,
      `${t('heroLabel')}: ${f(r.totalCustomsTaxSatang)}`,
      `${t('kpiDeliveryLabel')}: ${f(r.totalPayableAtDeliverySatang)}`,
      `${t('kpiLandedLabel')}: ${f(r.totalLandedCostSatang)}`
    ].join('\n');
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch { /* fallback */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  el('copySummaryBtn')?.addEventListener('click', async () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const ok = await copyText(buildSummaryText(r));
    showToast(ok ? t('copied') : t('shareFailed'));
  });

  el('exportCsvBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const rows = [
      ['Metric', 'Value_THB', 'RuleSet', 'EvaluationDate'],
      ['Goods_Cost_FOB', formatSatangForInput(state.costSatang), r.ruleSetId, r.evaluationDate],
      ['Customs_Freight', formatSatangForInput(r.customsFreightSatang), r.ruleSetId, r.evaluationDate],
      ['Customs_Insurance', formatSatangForInput(r.customsInsuranceSatang), r.ruleSetId, r.evaluationDate],
      ['Customs_Value_CIF', formatSatangForInput(r.cifSatang), r.ruleSetId, r.evaluationDate],
      ['Duty_Rate_Pct', fmtPctFromBps(r.dutyRateBps), r.ruleSetId, r.evaluationDate],
      ['Computed_Duty_2dec', formatSatangForInput(r.computedDutySatang), r.ruleSetId, r.evaluationDate],
      ['Payable_Import_Duty', formatSatangForInput(r.payableDutySatang), r.ruleSetId, r.evaluationDate],
      ['VAT_Tax_Base', formatSatangForInput(r.vatBaseSatang), r.ruleSetId, r.evaluationDate],
      ['Payable_Import_VAT_7pct', formatSatangForInput(r.payableVatSatang), r.ruleSetId, r.evaluationDate],
      ['Total_Statutory_Customs_Tax', formatSatangForInput(r.totalCustomsTaxSatang), r.ruleSetId, r.evaluationDate],
      ['Optional_Carrier_Fee', formatSatangForInput(state.carrierFeeSatang), r.ruleSetId, r.evaluationDate],
      ['Total_Payable_At_Delivery', formatSatangForInput(r.totalPayableAtDeliverySatang), r.ruleSetId, r.evaluationDate],
      ['Actual_Cash_Landed_Cost', formatSatangForInput(r.totalLandedCostSatang), r.ruleSetId, r.evaluationDate]
    ];
    const csv = CK.serializeCsvWithBom(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `th-import-duty-2026-${r.evaluationDate}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('csvDownloaded'));
  });

  el('printBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    window.print();
  });

  el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
    shareIncludeScenario = !shareIncludeScenario;
    el('shareIncludeScenarioBtn')?.setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
  });

  // Canonical https://peterkuo.github.io/th-import-duty/ on file://; AbortError silent with 0 clipboard writes
  async function handleShare(withScenario) {
    const r = ensureFreshValidResult();
    if (!r) return;
    const base = (typeof location !== 'undefined' && location.protocol === 'file:')
      ? 'https://peterkuo.github.io/th-import-duty/'
      : `${location.origin}${location.pathname}${location.search}`;
    const url = withScenario ? `${base}${encodeScenarioHash(state)}` : base;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: t('appTitle'), url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await copyText(url);
    showToast(ok ? t('shareCopied') : t('shareFailed'));
  }

  el('shareBtn')?.addEventListener('click', () => handleShare(shareIncludeScenario));
  el('share')?.addEventListener('click', () => handleShare(false));

  const helpDialog = el('helpDialog');
  el('help')?.addEventListener('click', () => {
    if (helpDialog && typeof helpDialog.showModal === 'function') helpDialog.showModal();
  });
  el('closeHelpBtn')?.addEventListener('click', () => helpDialog?.close());

  // 2-phase commit OPTIN_KEY + pendingClear write-block + lastKnownV2Raw conflict check + prevStateRaw rollback
  el('saveLocalBtn')?.addEventListener('click', () => {
    if (storageOptIn) {
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
      if (!liveGenRes.ok || !liveV2Res.ok) {
        showToast(t('toastClearFailed'));
        return;
      }
      const canDelete = !liveGenRes.value || (optInGen !== null && liveGenRes.value === optInGen);
      if (!canDelete || (lastKnownV2Raw !== null && liveV2Res.value !== lastKnownV2Raw)) {
        handleCrossTabRevoke();
        return;
      }
      const removedOk = clearAllAppStorage();
      if (!removedOk) {
        const v2After = safeGetStorageItem(STORAGE_V2_KEY);
        if (v2After.ok && v2After.value === null) lastKnownV2Raw = null;
        storageOptIn = false;
        pendingClear = true;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
        updateStorageBanner('conflict');
        showToast(t('toastClearFailed'));
        return;
      }
      storageOptIn = false;
      optInGen = null;
      lastKnownV2Raw = null;
      pendingClear = false;
      bootCleanState = { ...state };
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      updateStorageBanner('none');
      showToast(t('toastSavedClear'));
      return;
    }

    if (pendingClear) {
      showToast(t('toastClearFailed'));
      return;
    }

    const fresh = ensureFreshValidResult();
    if (!fresh || Object.keys(drafts).length > 0 || activeHashError || storageCorruptError) {
      showToast(t('errInvalidInput'));
      return;
    }
    clearStaleScenarioHash();

    const liveOptRes = safeGetStorageItem(OPTIN_KEY);
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    if (!liveOptRes.ok || !liveGenRes.ok) {
      showToast(t('toastQuotaFail'));
      return;
    }
    if (liveOptRes.value === '1' && liveGenRes.value && liveGenRes.value !== optInGen) {
      handleCrossTabRevoke();
      return;
    }

    const isOwnedRetry = optInGen !== null && liveOptRes.value === '1' && liveGenRes.value === optInGen;
    if (isOwnedRetry) {
      const prevStateRes = safeGetStorageItem(STORAGE_V2_KEY);
      if (!prevStateRes.ok) {
        showToast(t('toastClearFailed'));
        return;
      }
      if (lastKnownV2Raw !== null && prevStateRes.value !== lastKnownV2Raw) {
        handleCrossTabRevoke();
        return;
      }
      const prevStateRaw = prevStateRes.value;
      const nextRaw = JSON.stringify(stateSchema.runtimeToV2(state));
      let wroteV2 = false;
      try {
        localStorage.setItem(STORAGE_V2_KEY, nextRaw);
        wroteV2 = true;
        localStorage.setItem(LANG_KEY, currentLang);
        lastKnownV2Raw = nextRaw;
        storageOptIn = true;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'true');
        updateStorageBanner('none');
      } catch {
        if (wroteV2) {
          try {
            if (prevStateRaw !== null) localStorage.setItem(STORAGE_V2_KEY, prevStateRaw);
            else localStorage.removeItem(STORAGE_V2_KEY);
          } catch { /* ignore */ }
        }
        storageOptIn = false;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
        showToast(t('toastQuotaFail'));
      }
      return;
    }

    // 2-phase commit: write OPTIN_GEN_KEY, STORAGE_V2_KEY, LANG_KEY BEFORE committing OPTIN_KEY = '1'
    const nextGen = newGenToken();
    const nextRaw = JSON.stringify(stateSchema.runtimeToV2(state));
    try {
      localStorage.setItem(OPTIN_GEN_KEY, nextGen);
      localStorage.setItem(STORAGE_V2_KEY, nextRaw);
      localStorage.setItem(LANG_KEY, currentLang);
      localStorage.setItem(OPTIN_KEY, '1');
      lastKnownV2Raw = nextRaw;
      storageOptIn = true;
      optInGen = nextGen;
      pendingClear = false;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'true');
      updateStorageBanner('none');
    } catch {
      const rbGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      let rollbackOk = false;
      if (rbGenRes.ok && (rbGenRes.value === nextGen || rbGenRes.value === null)) {
        rollbackOk = clearAllAppStorage();
      }
      storageOptIn = false;
      optInGen = rollbackOk ? null : nextGen;
      pendingClear = !rollbackOk;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      showToast(t('toastQuotaFail'));
    }
  });

  el('clearSavedBtn')?.addEventListener('click', () => {
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
    if (!liveGenRes.ok || !liveV2Res.ok) {
      showToast(t('toastClearFailed'));
      return;
    }
    const canDelete = !liveGenRes.value || (optInGen !== null && liveGenRes.value === optInGen);
    const v2Drifted = !storageCorruptError && (
      (lastKnownV2Raw !== null && liveV2Res.value !== lastKnownV2Raw) ||
      (pendingClear && lastKnownV2Raw === null && liveV2Res.value !== null)
    );
    if (!canDelete || v2Drifted) {
      handleCrossTabRevoke();
      return;
    }
    const deleted = clearAllAppStorage();
    if (!deleted) {
      const v2After = safeGetStorageItem(STORAGE_V2_KEY);
      if (v2After.ok && v2After.value === null) lastKnownV2Raw = null;
      storageOptIn = false;
      pendingClear = true;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      updateStorageBanner('conflict');
      showToast(t('toastClearFailed'));
      return;
    }
    const wasCorrupt = storageCorruptError;
    storageOptIn = false;
    optInGen = null;
    lastKnownV2Raw = null;
    pendingClear = false;
    storageCorruptError = false;
    corruptSeenGen = null;
    bootCleanState = { ...state };
    el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
    updateStorageBanner('none');
    if (wasCorrupt) render();
    showToast(t('toastSavedClear'));
  });

  el('recoverStorageBtn')?.addEventListener('click', () => {
    if (storageBannerMode === 'conflict') {
      updateStorageBanner('none');
      return;
    }
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    if (!liveGenRes.ok) {
      showToast(t('toastClearFailed'));
      return;
    }
    const canDelete = !liveGenRes.value || (corruptSeenGen !== null && liveGenRes.value === corruptSeenGen);
    if (canDelete) {
      const deleted = clearAllAppStorage();
      if (!deleted) {
        showToast(t('toastClearFailed'));
        return;
      }
    }
    storageCorruptError = false;
    corruptSeenGen = null;
    storageOptIn = false;
    optInGen = null;
    lastKnownV2Raw = null;
    pendingClear = false;
    updateStorageBanner('none');
    render();
  });

  window.addEventListener('storage', e => {
    const activeOwned = storageOptIn || optInGen !== null || pendingClear;
    if (!activeOwned) return;
    if (!e.key || e.key === OPTIN_KEY || e.key === OPTIN_GEN_KEY) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (!liveOptRes.ok || !liveGenRes.ok || liveOptRes.value !== '1' || liveGenRes.value !== optInGen) {
        handleCrossTabRevoke();
      }
      return;
    }
    if (e.key === STORAGE_V2_KEY && e.newValue !== lastKnownV2Raw) {
      handleCrossTabRevoke();
    }
  });

  window.addEventListener('beforeprint', () => {
    printDetailsState = [];
    for (const d of document.querySelectorAll('details.sub-section')) {
      printDetailsState.push([d, Boolean(d.open)]);
      d.open = true;
    }
    render();
  });
  window.addEventListener('afterprint', () => {
    if (Array.isArray(printDetailsState)) {
      for (const [d, wasOpen] of printDetailsState) d.open = wasOpen;
      printDetailsState = null;
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') render();
  });
  window.addEventListener('focus', () => render());

  // Live Asia/Bangkok 60s date rollover watcher (paused on pagehide, resumed on pageshow)
  function startDateRolloverWatcher() {
    clearInterval(midnightTimer);
    midnightTimer = setInterval(() => {
      const today = todayEvaluationDate();
      if (lastEvaluatedDate && today !== lastEvaluatedDate) {
        render();
      }
    }, 60000);
  }
  startDateRolloverWatcher();
  window.addEventListener('pagehide', () => {
    clearInterval(midnightTimer);
    midnightTimer = null;
  });
  window.addEventListener('pageshow', () => {
    startDateRolloverWatcher();
    const today = todayEvaluationDate();
    if (lastEvaluatedDate && today !== lastEvaluatedDate) {
      render();
    }
  });

  window.addEventListener('hashchange', () => {
    const h = parseScenarioHashStatus(location.hash);
    if (h.status === 'invalid') {
      activeHashError = h.reason || 'invalid-hash';
      drafts = {};
      editingDomId = null;
      state = { ...DEFAULT_STATE };
      clearAllHistory(state);
    } else if (h.status === 'valid' && h.state) {
      activeHashError = null;
      drafts = {};
      editingDomId = null;
      state = { ...h.state };
    } else {
      activeHashError = null;
    }
    render();
  });

  applyLocaleTexts();
  render();
}

if (isNodeCjs) {
  module.exports = calcMod;
}
})();
