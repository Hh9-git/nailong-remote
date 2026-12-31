const CACHE_NAME = 'nailong-remote-pwa-v26';
const PRECACHE_URLS = [
  './',
  './index.html',
  './style.css',
  './demos.js',
  './app.js',
  './manifest.json',
  './assets/nl_pout.png',
  './assets/nl_wave.png',
  './assets/nl_sit.png',
  './assets/nl_ready.png',
  './assets/nl_run.png',
  './assets/nl_wink.png',
  './assets/nl_peace.png',
  './assets/nl_burger.png',
  './assets/rc2027_nvwa_banner.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        if (resp && resp.ok) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return resp;
      })
      .catch(() => caches.match(event.request))
  );
});
