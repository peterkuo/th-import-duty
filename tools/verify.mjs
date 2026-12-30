import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { offlineHTML } from './offline.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const CK = require('../calc-kit.js');
const DESCRIPTOR = require('../calc-descriptor.js');
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const {
  LAW_META,
  getBangkokTodayIso,
  isLawReviewDue,
  DEFAULT_STATE,
  fmtThbSatang,
  fmtPctFromBps,
  formatSatangForInput,
  parseThbSatangStrict,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  evaluateRuntimeWithDrafts,
  computeThImportDuty
} = require('../calc.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', () => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
});

test('HTML invariants, zero inline style attrs, role="tablist", static traceRuleVal = —, and offline SHA-256 CSP bundle', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="th"[^>]*\bdata-region="TH"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.match(page, /class="mobile-tabs"[^>]*role="tablist"/);
  assert.match(page, /role="tab"[^>]*aria-selected="true"/);
  assert.doesNotMatch(page, /\sstyle="/i, 'index.html must have zero inline style="..." attributes');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(read('style.css'), /@media screen and \(max-width: 960px\)/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);

  const builtOffline = offlineHTML();
  assert.equal(read('offline.html'), builtOffline, 'offline.html must match tools/offline.mjs output');
  assert.doesNotMatch(builtOffline, /data-text="(?:updates|browserUpdates|downloadHelp)"/);
  assert.match(builtOffline, /http-equiv="Content-Security-Policy"/);
  assert.match(builtOffline, /script-src 'sha256-/);
  assert.match(builtOffline, /style-src 'sha256-/);
  assert.doesNotMatch(builtOffline, /unsafe-inline/i);
  assert.doesNotMatch(builtOffline, /script-src 'self'/i);
});

test('Bilingual th + en dictionary completeness (data-text, data-aria-label, site.js keys) and safe fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'th']);
  const enKeys = Object.keys(messages.en).sort();
  const thKeys = Object.keys(messages.th).sort();
  assert.deepEqual(thKeys, enKeys);
  const page = read('index.html');
  for (const [lang, dict] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const k of ['checking', 'latest', 'updated', 'updateFailed']) {
      assert.ok(dict[k]?.trim(), `Missing ${lang}.${k} for site.js`);
    }
    for (const field of enKeys) assert.ok(dict[field]?.trim(), `${lang}.${field}`);
    for (const [, field] of page.matchAll(/data-text="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} referenced in index.html`);
    }
    for (const [, field] of page.matchAll(/data-aria-label="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} aria-label in index.html`);
    }
  }
  assert.equal(matchLanguage('th-TH'), 'th');
  assert.equal(matchLanguage('en-US'), 'en');
  assert.equal(detectLanguage(['ja-JP']), 'th');
});

test('All 32 independent-hand-calculation Oracles match BOTH computeThImportDuty AND native descriptor engine', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  assert.ok(oracleDoc.cases.length >= 30, 'Must have 30+ independent Oracles');
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    assert.ok(['statutory-scenario', 'boundary'].includes(c.kind), `${c.id} invalid kind`);
    const res = computeThImportDuty(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} computeThImportDuty failed: ${res.reason}`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);

    const nat = nativeEngine.evaluate(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(nat.actionsAllowed, true, `${c.id} native engine failed: ${nat.reason}`);
    for (const [k, exp] of Object.entries(c.expected)) {
      assert.equal(String(res[k]), String(exp), `${c.id}.${k}`);
      assert.equal(String(nat.snapshot.outputs[k]), String(exp), `${c.id}.native.${k}`);
    }
  }
});

test('Dual-layer cross-field contradiction rejection in BOTH calc.js AND native descriptor engine', () => {
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  const baseDefaults = Object.fromEntries(DESCRIPTOR.inputs.map(i => [i.id, i.default]));

  const contradictions = [
    { name: 'cost = 0.00', patch: { costThb: '0.00' }, errField: 'costThb' },
    { name: 'actual_documented insurance = 0.00', patch: { insuranceMode: 'actual_documented', actualInsuranceThb: '0.00' }, errField: 'actualInsuranceThb' },
    { name: 'books_vat_exempt on apparel', patch: { category: 'apparel', vatTreatment: 'books_vat_exempt' }, errField: 'vatTreatment' }
  ];

  for (const c of contradictions) {
    const r = computeThImportDuty(c.patch, { evaluationDate: '2026-06-15' });
    assert.equal(r.ok, false, `calc.js must reject: ${c.name}`);
    assert.equal(r.actionsAllowed, false);
    assert.equal(r.errorField, c.errField);

    const nat = nativeEngine.evaluate({ ...baseDefaults, ...c.patch }, { evaluationDate: '2026-06-15' });
    assert.equal(nat.actionsAllowed, false, `native engine must reject: ${c.name}`);
  }

  // Out-of-window 2027-01-01 & impossible calendar dates (P2-02) retract immediately
  const oow = computeThImportDuty({}, { evaluationDate: '2027-01-01' });
  assert.equal(oow.ok, false);
  assert.equal(oow.actionsAllowed, false);
  assert.equal(computeThImportDuty({}, { evaluationDate: '2026-02-30' }).ok, false);
  assert.equal(computeThImportDuty({}, { evaluationDate: '2026-04-31' }).ok, false);

  // Accept finite non-negative JS number in major THB units (P1-04) matching native descriptor engine; reject negative/NaN/Infinity/>2 decimals
  assert.equal(parseThbSatangStrict(1000).satang, 100000);
  assert.equal(parseThbSatangStrict(12.5).satang, 1250);
  assert.equal(parseThbSatangStrict(-1).ok, false);
  assert.equal(parseThbSatangStrict(NaN).ok, false);
  assert.equal(parseThbSatangStrict(Infinity).ok, false);
  assert.equal(parseThbSatangStrict(12.345).ok, false);
  const numRes = computeThImportDuty({ costThb: 1000, freightThb: 150 }, { evaluationDate: '2026-06-15' });
  const numNat = nativeEngine.evaluate({ ...baseDefaults, costThb: 1000, freightThb: 150 }, { evaluationDate: '2026-06-15' });
  assert.equal(numRes.ok, true);
  assert.equal(numNat.actionsAllowed, true);
  assert.equal(numRes.cifSatang, 116000);
  assert.equal(String(numNat.snapshot.outputs.cifSatang), '116000');
  assert.equal(numRes.totalCustomsTaxSatang, 45300);
  assert.equal(String(numNat.snapshot.outputs.totalCustomsTaxSatang), '45300');
  assert.equal(parseThbSatangStrict('-0.01').ok, false);
  assert.equal(parseThbSatangStrict('-0').ok, false);
  assert.equal(parseThbSatangStrict('1,000.00').ok, false);
  assert.equal(parseThbSatangStrict('12.345').ok, false);

  // Conflicting Thb + Satang, unknown/Symbol/non-enumerable keys rejected
  assert.equal(computeThImportDuty({ costThb: '1000.00', costSatang: 100000 }, { evaluationDate: '2026-06-15' }).ok, false);
  assert.equal(computeThImportDuty({ unknownField: 1 }, { evaluationDate: '2026-06-15' }).ok, false);
  assert.equal(computeThImportDuty({ [Symbol('x')]: 1 }, { evaluationDate: '2026-06-15' }).ok, false);
  const nonEnum = {};
  Object.defineProperty(nonEnum, 'costSatang', { value: 100000, enumerable: false });
  assert.equal(computeThImportDuty(nonEnum, { evaluationDate: '2026-06-15' }).ok, false);
});

test('Scenario hash round-trip, invalid hashes (#bad=1, #&, duplicate params), formatters & directory names', () => {
  const hash = encodeScenarioHash(DEFAULT_STATE);
  assert.deepEqual(parseScenarioHash(hash), DEFAULT_STATE);
  assert.equal(parseScenarioHashStatus('#bad=1').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#&').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#cat=apparel&cat=watches').status, 'invalid');

  assert.equal(fmtThbSatang(45300, 'th'), '฿453.00');
  assert.equal(fmtThbSatang(45300, 'en'), 'THB 453.00');
  assert.equal(fmtPctFromBps(3905), '39.05%');
  assert.equal(formatSatangForInput(2615000), '26150.00');
  assert.equal(typeof getBangkokTodayIso(new Date('2026-06-15T12:00:00Z')), 'string');
  assert.equal(isLawReviewDue(new Date('2026-06-15T12:00:00Z')), false);
  assert.equal(isLawReviewDue(new Date('2027-01-02T12:00:00Z')), true);

  assert.equal(evaluateRuntimeWithDrafts(DEFAULT_STATE, { costThb: 'abc' }, { evaluationDate: '2026-06-15' }).ok, false);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('V2 persistence, 2-phase commit, pendingClear, multi-tab conflict, invalid hash, webAppCanReload, and sw.js isolation', async () => {
  function bootApp({ initialStorage = {}, initialHash = '', nowIso = '2026-06-15T12:00:00Z', failSetKey = null, failRemoveKey = null, failGetKey = null, shareRejectName = null } = {}) {
    const store = new Map(Object.entries(initialStorage));
    let currentNow = new Date(nowIso);
    let throwSetKey = failSetKey;
    let throwRemoveKey = failRemoveKey;
    let throwGetKey = failGetKey;
    let clipboardWrites = 0;
    let lastCopied = '';
    const setOrder = [];

    const nodes = new Map();
    const makeEl = id => {
      if (nodes.has(id)) return nodes.get(id);
      const listeners = new Map();
      const attrs = new Map();
      const n = {
        id,
        value: '',
        textContent: '',
        hidden: false,
        disabled: false,
        dataset: {},
        style: {},
        classList: {
          _set: new Set(),
          add(c) { this._set.add(c); },
          remove(c) { this._set.delete(c); },
          toggle(c, f) { if (f === undefined ? !this._set.has(c) : f) this._set.add(c); else this._set.delete(c); }
        },
        getAttribute: k => attrs.get(k) ?? null,
        setAttribute: (k, v) => attrs.set(k, String(v)),
        addEventListener: (ev, fn) => {
          if (!listeners.has(ev)) listeners.set(ev, []);
          listeners.get(ev).push(fn);
        },
        dispatch(ev, payload = {}) {
          for (const fn of listeners.get(ev) || []) fn({ target: n, ...payload });
        },
        click() { this.dispatch('click'); }
      };
      nodes.set(id, n);
      return n;
    };

    const FakeDate = class extends Date {
      constructor(...args) { super(...(args.length ? args : [currentNow.getTime()])); }
      static now() { return currentNow.getTime(); }
    };

    const localStorage = {
      getItem: k => {
        if (throwGetKey && k === throwGetKey) throw new Error('StorageReadBlocked');
        return store.has(k) ? store.get(k) : null;
      },
      setItem: (k, v) => {
        setOrder.push(k);
        if (throwSetKey && k === throwSetKey) throw new Error('QuotaExceededError');
        store.set(k, String(v));
      },
      removeItem: k => {
        if (throwRemoveKey && (throwRemoveKey === '*' || k === throwRemoveKey)) throw new Error('RemoveBlocked');
        store.delete(k);
      }
    };

    const winListeners = new Map();
    let replacedUrl = null;
    const winObj = {
      print: () => {},
      addEventListener: (ev, fn) => {
        if (!winListeners.has(ev)) winListeners.set(ev, []);
        winListeners.get(ev).push(fn);
      }
    };

    const ctx = {
      Date: FakeDate,
      Intl, URLSearchParams, Math, JSON, BigInt, Object, Array, Number, String, Boolean, Map, Set, Uint8Array,
      setTimeout: fn => { void fn; return 1; },
      clearTimeout: () => {},
      setInterval: fn => { void fn; return 1; },
      clearInterval: () => {},
      crypto: { randomUUID: () => 'gen-th-1111-2222-3333' },
      location: { protocol: 'https:', origin: 'https://example.test', pathname: '/th-import-duty/', search: '', hash: initialHash },
      history: { state: null, replaceState: (_s, _t, u) => { replacedUrl = u; ctx.location.hash = ''; } },
      navigator: {
        languages: ['th-TH'],
        clipboard: { writeText: async txt => { clipboardWrites++; lastCopied = txt; } },
        share: shareRejectName ? async () => { const e = new Error('abort'); e.name = shareRejectName; throw e; } : undefined
      },
      localStorage,
      document: {
        documentElement: { lang: 'th' },
        visibilityState: 'visible',
        getElementById: id => makeEl(id),
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener: () => {}
      },
      window: winObj,
      messages,
      detectLanguage,
      CalculatorKit: CK,
      CalculatorDescriptor: DESCRIPTOR,
      ThImportDutyCalc: require('../calc.js')
    };
    runInNewContext(read('app.js'), ctx);
    return {
      store, nodes, makeEl, ctx, winListeners, winObj, setOrder,
      setFailSetKey: k => { throwSetKey = k; },
      setFailRemoveKey: k => { throwRemoveKey = k; },
      setFailGetKey: k => { throwGetKey = k; },
      getClipboardWrites: () => clipboardWrites,
      getLastCopied: () => lastCopied,
      getReplacedUrl: () => replacedUrl
    };
  }

  // 1. Real V2 save -> reload -> restore -> recompute + 2-phase commit OPTIN_KEY written LAST
  const s1 = bootApp();
  assert.equal(s1.winObj.webAppCanReload(), true, 'Clean initial boot should allow reload');
  s1.makeEl('presetWatchBtn').click();
  assert.equal(s1.makeEl('heroTotalOut').textContent, '฿3,229.00');
  assert.equal(s1.winObj.webAppCanReload(), false, 'Unsaved dirty state must block reload');
  s1.makeEl('saveLocalBtn').click();
  assert.equal(s1.setOrder[s1.setOrder.length - 1], 'th-import-duty.storageOptIn', '2-phase commit must write OPTIN_KEY last');
  assert.equal(s1.winObj.webAppCanReload(), true, 'Saved state should allow reload');

  const savedSnapshot = Object.fromEntries(s1.store.entries());
  const s2 = bootApp({ initialStorage: savedSnapshot });
  assert.equal(s2.makeEl('heroTotalOut').textContent, '฿3,229.00', 'Reload must restore Watch e-Import state (3,229 THB)');
  assert.equal(s2.makeEl('landedOut').textContent, '฿29,379.00');

  // 2. validateV2StorageStrict rejects empty {}
  const sEmptyV2 = bootApp({
    initialStorage: {
      'th-import-duty.storageOptIn': '1',
      'th-import-duty.storageOptInGen': 'gen-empty',
      'th-import-duty.state.v2': '{}'
    }
  });
  assert.equal(sEmptyV2.makeEl('heroTotalOut').textContent, '—', 'Empty {} V2 storage must be rejected as corrupt');
  assert.equal(sEmptyV2.makeEl('storageBanner').hidden, false);

  // 3. Invalid hash (#bad=1, #&) preserves saved V2 & clears drafts/history on hashchange
  const sBadHash = bootApp({ initialStorage: savedSnapshot, initialHash: '#&' });
  assert.equal(sBadHash.makeEl('heroTotalOut').textContent, '—');
  assert.equal(sBadHash.store.get('th-import-duty.state.v2'), savedSnapshot['th-import-duty.state.v2'], 'Invalid hash must preserve saved V2');
  assert.equal(sBadHash.makeEl('costIn').value, '1000.00', 'Invalid hash must not leak saved Watch cost 25000.00');

  const sDynHash = bootApp();
  sDynHash.makeEl('costIn').value = 'bad-draft';
  sDynHash.makeEl('costIn').dispatch('input');
  sDynHash.ctx.location.hash = '#cat=apparel&cat=watches';
  for (const fn of sDynHash.winListeners.get('hashchange') || []) fn();
  assert.equal(sDynHash.makeEl('costIn').value, '1000.00');
  assert.equal(sDynHash.makeEl('undoStepBtn').disabled, true);

  // 4. Fail-fast clearAllAppStorage + pendingClear write-block on opt-out & Clear Saved
  const sFailClear = bootApp({ initialStorage: savedSnapshot, failRemoveKey: 'th-import-duty.state.v2' });
  sFailClear.makeEl('saveLocalBtn').click();
  assert.equal(sFailClear.store.get('th-import-duty.storageOptIn'), '1', 'OPTIN_KEY must stay when data key delete fails');
  assert.equal(sFailClear.winObj.webAppCanReload(), false, 'pendingClear must block reload');
  // Attempt to re-enable save while pendingClear is blocked
  sFailClear.setFailRemoveKey(null);
  sFailClear.makeEl('saveLocalBtn').click();
  assert.equal(sFailClear.makeEl('saveLocalBtn').getAttribute('aria-pressed'), 'false', 'pendingClear must block writes until Clear Saved succeeds');
  sFailClear.makeEl('clearSavedBtn').click();
  assert.equal(sFailClear.store.size, 0, 'Retry Clear Saved cleans all keys');

  // 5. Owned retry prevStateRaw rollback + lastKnownV2Raw conflict check + STORAGE_V2_KEY storage event
  const sOwned = bootApp({ initialStorage: savedSnapshot });
  const prevRaw = sOwned.store.get('th-import-duty.state.v2');
  sOwned.setFailSetKey('th-import-duty.state.v2');
  sOwned.makeEl('presetBooksBtn').click();
  sOwned.setFailSetKey('th-import-duty.language');
  sOwned.makeEl('saveLocalBtn').click();
  assert.equal(sOwned.store.get('th-import-duty.state.v2'), prevRaw, 'Owned retry LANG_KEY failure must rollback prevStateRaw');

  const sStorageEv = bootApp({ initialStorage: savedSnapshot });
  for (const fn of sStorageEv.winListeners.get('storage') || []) {
    fn({ key: 'th-import-duty.state.v2', newValue: '{"v":2,"other":"tab"}' });
  }
  assert.equal(sStorageEv.makeEl('saveLocalBtn').getAttribute('aria-pressed'), 'false', 'STORAGE_V2_KEY listener must revoke on sibling write');

  // 6. Undo clears stale drafts
  const sUndo = bootApp();
  sUndo.makeEl('presetWatchBtn').click();
  sUndo.makeEl('costIn').value = 'bad-xyz';
  sUndo.makeEl('costIn').dispatch('input');
  assert.equal(sUndo.makeEl('heroTotalOut').textContent, '—');
  sUndo.makeEl('undoStepBtn').click();
  assert.equal(sUndo.makeEl('heroTotalOut').textContent, '฿453.00');

  // 7. AbortError silent & file:// canonical share URL
  const sAbort = bootApp({ shareRejectName: 'AbortError' });
  sAbort.makeEl('shareBtn').click();
  await new Promise(r => setTimeout(r, 10));
  assert.equal(sAbort.getClipboardWrites(), 0);

  const sFileShare = bootApp();
  sFileShare.ctx.location.protocol = 'file:';
  sFileShare.ctx.location.origin = 'null';
  sFileShare.makeEl('shareBtn').click();
  await new Promise(r => setTimeout(r, 10));
  assert.equal(sFileShare.getLastCopied(), 'https://peterkuo.github.io/th-import-duty/');

  // 8. P1-01: pendingClear retry MUST still check lastKnownV2Raw & abort if sibling tab wrote newer V2
  const sPendingConflict = bootApp({ initialStorage: savedSnapshot, failRemoveKey: 'th-import-duty.state.v2' });
  sPendingConflict.makeEl('saveLocalBtn').click(); // opt-out fails -> pendingClear = true
  sPendingConflict.setFailRemoveKey(null);
  const newerSiblingV2 = '{"v":2,"data":"newer-sibling"}';
  sPendingConflict.store.set('th-import-duty.state.v2', newerSiblingV2);
  sPendingConflict.makeEl('clearSavedBtn').click();
  assert.equal(sPendingConflict.store.get('th-import-duty.state.v2'), newerSiblingV2, 'P1-01: pendingClear retry must NOT delete sibling-updated V2');
  assert.equal(sPendingConflict.makeEl('storageBanner').hidden, false);

  // 9. P1-02: Editing after valid scenario hash clears stale URL hash; file:// keeps hash and blocks webAppCanReload()
  const validHash = encodeScenarioHash(DEFAULT_STATE);
  const sValidHash = bootApp({ initialHash: validHash });
  sValidHash.makeEl('presetWatchBtn').click();
  assert.equal(sValidHash.getReplacedUrl(), '/th-import-duty/', 'P1-02: Editing after valid hash must clear stale URL hash');

  const sFileHash = bootApp({ initialHash: validHash });
  sFileHash.ctx.location.protocol = 'file:';
  sFileHash.makeEl('presetWatchBtn').click();
  assert.equal(sFileHash.winObj.webAppCanReload(), false, 'P1-02: Stale hash differing from state must block webAppCanReload()');

  // 10. P1-05: Switching insuranceMode to actual_documented does NOT fabricate 100.00 THB — retracts cleanly until user enters >0
  const sInsMode = bootApp();
  sInsMode.makeEl('insuranceModeIn').value = 'actual_documented';
  sInsMode.makeEl('insuranceModeIn').dispatch('change');
  assert.equal(sInsMode.makeEl('actualInsuranceIn').value, '0.00', 'P1-05: Must NOT auto-fabricate 100.00 THB insurance');
  assert.equal(sInsMode.makeEl('heroTotalOut').textContent, '—', 'P1-05: Outputs must retract until positive insurance is entered');

  // 11. P1-03: sw.js exact release cache name (th-import-duty-v002), caches.has short-circuit, no caches.delete on failure
  const swSrc = read('sw.js');
  assert.match(swSrc, /CACHE_PREFIX\s*=\s*'th-import-duty-'/);
  assert.match(swSrc, /k\.startsWith\(CACHE_PREFIX\)\s*&&\s*k !== CACHE/);
  assert.match(swSrc, /caches\.open\(CACHE\)\.then\(cache => cache\.match\(event\.request\)\)/);
  const installBlock = swSrc.match(/addEventListener\('install'[\s\S]*?\}\);/)?.[0] || '';
  assert.ok(installBlock.length > 0, 'sw.js must define install listener');
  assert.doesNotMatch(installBlock, /skipWaiting/);

  {
    const swListeners = new Map();
    const openedCaches = [];
    const createdCacheMap = new Map();
    let deleteCalls = 0;
    const swCtx = {
      RELEASE: 'v001',
      importScripts: () => {},
      self: {
        location: { origin: 'https://peterkuo.github.io' },
        skipWaiting: () => Promise.resolve(),
        clients: { claim: () => Promise.resolve() },
        addEventListener: (ev, fn) => swListeners.set(ev, fn)
      },
      caches: {
        has: async name => createdCacheMap.has(name),
        open: async name => {
          openedCaches.push(name);
          if (!createdCacheMap.has(name)) createdCacheMap.set(name, new Map());
          const bucket = createdCacheMap.get(name);
          return {
            match: async req => bucket.get(req),
            addAll: async () => { throw new Error('CacheQuotaExceeded'); }
          };
        },
        keys: async () => [...createdCacheMap.keys()],
        delete: async () => { deleteCalls++; return true; }
      },
      fetch: async () => ({ ok: true, text: async () => "const RELEASE = 'v002';\n" }),
      URL, Number, Promise
    };
    runInNewContext(swSrc, swCtx);
    const invokeCheck = async () => {
      let posted = 'unset';
      let pending = null;
      swListeners.get('message')({
        data: 'check-and-update',
        ports: [{ postMessage: v => { posted = v; } }],
        waitUntil: p => { pending = p; }
      });
      await pending;
      return posted;
    };
    const first = await invokeCheck();
    assert.equal(openedCaches[0], 'th-import-duty-v002', 'P1-03: checkAndUpdate must preserve exact release string v002');
    assert.equal(deleteCalls, 0, 'P1-03: checkAndUpdate must NEVER delete cache on failure');
    assert.equal(first, null, 'P1-03: checkAndUpdate must return null if caching fails');
    // Second check when empty cache exists from failed first attempt must STILL return null (no false-hit on empty cache)
    const second = await invokeCheck();
    assert.equal(second, null, 'P1-03: 2nd checkAndUpdate must NOT false-hit empty cache left by failed addAll');
  }
});
