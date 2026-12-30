importScripts('./version.js');

const CACHE_PREFIX = 'th-import-duty-';
const CACHE = `${CACHE_PREFIX}${RELEASE}`;
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './version.js',
  './locales.js',
  './calc-kit.js',
  './calc-descriptor.js',
  './calc.js',
  './app.js',
  './site.js',
  './download.js',
  './versions.js',
  './manifest.webmanifest',
  './offline.html',
  './LICENSE',
  './icons/app-180.png',
  './icons/app-192.png',
  './icons/app-512.png'
];

// Reject install on addAll failure without calling skipWaiting()
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
});

// Strict th-import-duty- prefix cleanup so sibling apps on peterkuo.github.io are NEVER touched
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(CACHE_PREFIX) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function primeCache(cacheName = CACHE) {
  try {
    const cache = await caches.open(cacheName);
    await cache.addAll(ASSETS);
    return true;
  } catch {
    return false;
  }
}

async function isCacheComplete(cacheName) {
  try {
    if (typeof caches.has === 'function' && !(await caches.has(cacheName))) return false;
    const cache = await caches.open(cacheName);
    for (const asset of ASSETS) {
      const hit = await cache.match(asset);
      if (!hit) return false;
    }
    return true;
  } catch {
    return false;
  }
}

// Write updates into an isolated exact-release cache (e.g. th-import-duty-v002), never deleting on failure
async function checkAndUpdate() {
  try {
    const res = await fetch('./version.js', { cache: 'no-store' });
    if (!res.ok) return null;
    const text = await res.text();
    const match = /RELEASE\s*=\s*'(v\d+)'/.exec(text);
    if (!match) return null;
    const remoteRelease = match[1];
    const remoteVer = Number(remoteRelease.slice(1));
    if (remoteVer > Number(RELEASE.slice(1))) {
      const nextCacheName = `${CACHE_PREFIX}${remoteRelease}`;
      if (await isCacheComplete(nextCacheName)) {
        return remoteVer;
      }
      const primed = await primeCache(nextCacheName);
      if (!primed) return null;
    }
    return remoteVer;
  } catch {
    return null;
  }
}

self.addEventListener('message', event => {
  const port = event.ports && event.ports[0];
  if (event.data === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  if (event.data === 'prime-installed' || event.data === 'prime-browser') {
    event.waitUntil(primeCache(CACHE).then(ok => { if (port) port.postMessage(ok); }));
    return;
  }
  if (event.data === 'check-and-update') {
    event.waitUntil(checkAndUpdate().then(ver => { if (port) port.postMessage(ver); }));
  }
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/offline.html') || url.pathname.endsWith('/version.js')) return;
  event.respondWith(
    caches.open(CACHE).then(cache => cache.match(event.request)).then(cached => cached || fetch(event.request))
  );
});
