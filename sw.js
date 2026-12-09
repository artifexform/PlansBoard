const CACHE_NAME = 'life-os-v1250';
const ASSETS = ["./","./index.html","./style.css?v=pb-v20-uploaded-modules-20261210","./app.js?v=pb-v20-uploaded-modules-20261210","./cloud-sync.js?v=pb-v20-uploaded-modules-20261210","./finance-data.js?v=pb-v20-uploaded-modules-20261210","./finance-table.js?v=pb-v20-uploaded-modules-20261210","./pb-addons.css?v=pb-v20-uploaded-modules-20261210","./weather-week.js?v=pb-v20-uploaded-modules-20261210","./overview-layout-fix.js?v=pb-v20-uploaded-modules-20261210","./wheel-v2.js?v=pb-v20-uploaded-modules-20261210"];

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

  const isCoreAsset = url.pathname.endsWith('/app.js') || url.pathname.endsWith('/cloud-sync.js') || url.pathname.endsWith('/style.css') || url.pathname.endsWith('/pb-addons.css') || url.pathname.endsWith('/finance-data.js') || url.pathname.endsWith('/finance-table.js') || url.pathname.endsWith('/weather-week.js') || url.pathname.endsWith('/wheel-v2.js') || url.pathname.endsWith('/manifest.json');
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
