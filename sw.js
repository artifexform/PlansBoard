const CACHE_NAME = 'life-os-calendar-compact-v1';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './project-menu.js?v=3', './project-menu.css?v=2',
  './about-layout.js?v=1', './goal-map-layout.js?v=1', './project-steps.js?v=step7', './unified-navigation.js?v=test4', './unified-navigation.css?v=calendar-compact-v1',
  './icons/life-space.svg',
  './style.css?v=plans-1324-wheel',
  './workbench.css?v=1313', './workbench.js?v=calendar-compact-v1',
  './app.js?v=calendar-compact-v1', './google-calendar.js?v=2',
  './cloud-sync.js?v=pb-v19-compact-4x2-wheel-20261210',
  './finance-data.js?v=pb-v19-compact-4x2-wheel-20261210',
  './finance-table.js?v=plans-1313',
  './pb-addons.css?v=finance-model-preserved-20261214',
  './data-protection.js?v=backup-v2-20261214'
];

const OPTIONAL_ASSETS = [
  './weather-week.js?v=pb-v19-compact-4x2-wheel-20261210',
  './overview-layout-fix.js?v=project-steps-v6'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    // The application shell and its data-safety modules are required.
    // If any of these fail, keep the previous worker active.
    await cache.addAll(CORE_ASSETS);

    // Optional enhancements must not prevent the core app from updating.
    await Promise.allSettled(OPTIONAL_ASSETS.map(asset => cache.add(asset)));

    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key.startsWith('life-os-') && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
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
        if (response && response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put('./index.html', copy)));
        }
        return response;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }

  const isCoreAsset =
    url.pathname.endsWith('/app.js') ||
    url.pathname.endsWith('/cloud-sync.js') ||
    url.pathname.endsWith('/style.css') ||
    url.pathname.endsWith('/pb-addons.css') ||
    url.pathname.endsWith('/finance-data.js') ||
    url.pathname.endsWith('/finance-table.js') ||
    url.pathname.endsWith('/data-protection.js') ||
    url.pathname.endsWith('/manifest.webmanifest') ||
    url.pathname.endsWith('/icons/life-space.svg');

  if (isCoreAsset) {
    event.respondWith(
      fetch(request, { cache: 'no-cache' }).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(request, copy)));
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
          event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(request, copy)));
        }
        return response;
      });
    })
  );
});
