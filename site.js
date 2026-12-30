'use strict';

// Only the product knows whether reloading is safe. Otherwise use the next launch.
function canApplyUpdate() {
  try {
    return globalThis.webAppCanReload?.() === true;
  } catch {
    return false;
  }
}

const fromWebApps = (typeof window !== 'undefined' && window.__fromWebApps === true) ||
  (typeof location !== 'undefined' && new URLSearchParams(location.search).get('from') === 'webApps');
if (fromWebApps && typeof window !== 'undefined' && typeof history !== 'undefined' && history.replaceState) {
  window.__fromWebApps = true;
  const cleanUrl = new URL(location.href);
  if (cleanUrl.searchParams.get('from') === 'webApps') {
    cleanUrl.searchParams.delete('from');
    history.replaceState(history.state, '', cleanUrl.href);
  }
}
const installedMode = !fromWebApps && (navigator.standalone === true ||
  matchMedia('(display-mode: standalone), (display-mode: minimal-ui)').matches);
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const button = document.getElementById('update');
  const status = document.getElementById('updateStatus');
  const workers = navigator.serviceWorker;
  workers.register('./sw.js', { updateViaCache: 'none' })
    .catch(error => console.warn('Offline cache unavailable', error));

  function report(key) {
    status.dataset.text = key;
    const dict = messages[document.documentElement.lang] || messages.en || {};
    status.textContent = dict[key] || '';
  }

  if (!workers.controller) {
    workers.ready.then(reg => {
      if (!reg.active) return;
      const msg = installedMode ? 'prime-installed' : 'prime-browser';
      if (typeof MessageChannel === 'function') {
        const ch = new MessageChannel();
        ch.port1.onmessage = event => {
          ch.port1.close();
          if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
            window.dispatchEvent(new CustomEvent('webapp-cache-ready', { detail: Boolean(event.data) }));
          }
        };
        reg.active.postMessage(msg, [ch.port2]);
      } else {
        reg.active.postMessage(msg);
      }
    }).catch(() => {});
  }
  const hint = document.querySelector('[data-text="browserUpdates"]');
  if (installedMode && hint) {
    hint.dataset.text = 'updates';
    const dict = messages[document.documentElement.lang] || messages.en || {};
    hint.textContent = dict.updates || '';
  }
  button.hidden = !installedMode;
  button.onclick = async () => {
    if (button.disabled) return;
    button.disabled = true;
    report('checking');
    const channel = new MessageChannel();
    let timer;
    try {
      const version = await new Promise((resolve, reject) => {
        timer = setTimeout(reject, 30000);
        channel.port1.onmessage = event => resolve(event.data);
        workers.ready.then(reg => {
          reg.active.postMessage('check-and-update', [channel.port2]);
        }).catch(reject);
      });
      if (!Number.isInteger(version)) throw Error('Update unavailable');
      if (version <= Number(RELEASE.slice(1))) report('latest');
      else {
        report('updated');
        const reg = await workers.ready;
        let updateOk = true;
        if (typeof reg.update === 'function') {
          try { await reg.update(); } catch { updateOk = false; }
        }
        let controllerSwitched = false;
        const activateWaiting = sw => {
          if (!sw) return Promise.resolve(false);
          return new Promise(resolve => {
            let done = false;
            const finish = switched => {
              if (!done) {
                done = true;
                clearTimeout(t);
                workers.removeEventListener?.('controllerchange', onChange);
                resolve(switched);
              }
            };
            const onChange = () => finish(true);
            const t = setTimeout(() => finish(false), 4000);
            workers.addEventListener?.('controllerchange', onChange, { once: true });
            try { sw.postMessage('SKIP_WAITING'); } catch { finish(false); }
          });
        };
        if (updateOk) {
          if (reg.waiting) {
            controllerSwitched = await activateWaiting(reg.waiting);
          } else if (reg.installing) {
            await new Promise(resolve => {
              const inst = reg.installing;
              const t = setTimeout(resolve, 4000);
              inst.addEventListener?.('statechange', () => {
                if (inst.state === 'installed' || inst.state === 'redundant') {
                  clearTimeout(t);
                  resolve();
                }
              });
            });
            if (reg.waiting) controllerSwitched = await activateWaiting(reg.waiting);
          }
        }
        if (controllerSwitched && document.visibilityState === 'visible' &&
            document.querySelector('dialog')?.open && canApplyUpdate()) {
          location.reload();
        }
      }
    } catch {
      report('updateFailed');
    } finally {
      clearTimeout(timer);
      channel.port1.close();
      button.disabled = false;
    }
  };
}

// Count public page visits only. Keep URL parameters and application data private.
(() => {
  const path = '/th-import-duty/';
  if (typeof window === 'undefined' || location.origin !== 'https://peterkuo.github.io' ||
      (location.pathname !== path && location.pathname !== path + 'index.html') ||
      window.top !== window.self || !navigator.onLine) return;

  function countVisit() {
    if (document.visibilityState !== 'visible' || document.prerendering) return;
    document.removeEventListener('visibilitychange', countVisit);
    if (!navigator.onLine) return;
    const endpoint = 'https://taione.goatcounter.com/count?p=' + path +
      '&t=th-import-duty&rnd=' + Math.random().toString(36).slice(2);
    fetch(endpoint, {
      mode: 'no-cors', credentials: 'omit', referrerPolicy: 'origin',
      cache: 'no-store'
    }).catch(() => {});
  }
  document.addEventListener('visibilitychange', countVisit);
  countVisit();
})();
// End page count.

(() => {
  if (typeof window === 'undefined' || location.origin !== 'https://peterkuo.github.io' ||
      !['/th-import-duty/', '/th-import-duty/index.html'].includes(location.pathname)) return;
  const labels = {
    en: 'Online page views only', 'zh-TW': '只統計線上頁面瀏覽', 'zh-CN': '仅统计在线页面浏览',
    ja: 'オンラインのページ閲覧のみ', ko: '온라인 페이지 조회만 집계',
    es: 'Solo visitas en línea', pt: 'Apenas visitas online', fr: 'Consultations en ligne uniquement',
    de: 'Nur Online-Seitenaufrufe', it: 'Solo visualizzazioni online', ru: 'Только просмотры онлайн',
    tr: 'Yalnızca çevrimiçi sayfa görüntülemeleri', ar: 'مشاهدات الصفحة عبر الإنترنت فقط',
    hi: 'केवल ऑनलाइन पेज व्यू', bn: 'শুধু অনলাইন পৃষ্ঠা দর্শন',
    id: 'Hanya kunjungan halaman daring', vi: 'Chỉ đếm lượt xem trực tuyến', th: 'นับเฉพาะการเข้าชมหน้าออนไลน์'
  };
  function notice() {
    const status = document.getElementById('updateStatus');
    if (!status) return;
    const note = document.createElement('small');
    note.dir = 'auto';
    note.style.display = 'block';
    note.style.overflowWrap = 'anywhere';
    function translate() {
      const lang = document.documentElement.lang.replace(/^zh-Hant.*$/, 'zh-TW').replace(/^zh-Hans.*$/, 'zh-CN');
      note.textContent = (labels[lang] || labels.en) + ' · GoatCounter';
    }
    translate();
    status.after(note);
    new MutationObserver(translate).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', notice, { once: true });
  else notice();
})();
