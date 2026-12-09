const CACHE_NAME = 'life-os-v1249';
const ASSETS = [
  "./", "./index.html",
  "./style.css?v=pb-v17-reference-4x2-20261209",
  "./pb-addons.css?v=pb-v17-reference-4x2-20261209",
  "./cloud-sync.js?v=pb-v17-reference-4x2-20261209",
  "./app.js?v=pb-v17-reference-4x2-20261209",
  "./finance-data.js?v=pb-v17-reference-4x2-20261209",
  "./finance-table.js?v=pb-v17-reference-4x2-20261209",
  "./weather-week.js?v=pb-v17-reference-4x2-20261209",
  "./overview-layout-fix.js?v=pb-v17-reference-4x2-20261209"
];
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('life-os-') && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(response => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put('./index.html', copy));
        return response;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }

  const isCoreAsset = ['/app.js','/cloud-sync.js','/style.css','/pb-addons.css','/finance-data.js','/finance-table.js','/weather-week.js','/overview-layout-fix.js'].some(path => url.pathname.endsWith(path));
  if (isCoreAsset) {
    event.respondWith(
      fetch(request, { cache: 'no-cache' }).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }).catch(() => caches.match(request))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
