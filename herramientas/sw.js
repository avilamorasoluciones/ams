const CACHE_NAME = "ams-tools-v61-20261215-static-bg-clean-menu";
const CACHE_PREFIX = 'ams-tools-';

const APP_SHELL = [
  "../assets/css/ams-font.css?v=20261116-2", "../assets/fonts/plus-jakarta-sans-latin.woff2",
  './',
  './index.html',
  '../img/AMS-circle.svg?v=3',
  '../assets/css/ams-shared.css?v=20261213-6',
  '../assets/js/ams-shared.js?v=20261213-5',
  './manifest.webmanifest?v=28',
];

const EXTERNAL_HOSTS = new Set([
  'cdn.jsdelivr.net',
  'cdnjs.cloudflare.com',
  'unpkg.com',
]);

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  const sameOrigin = url.origin === self.location.origin;
  const trustedExternal = EXTERNAL_HOSTS.has(url.hostname);

  if (!sameOrigin && !trustedExternal) return;

  event.respondWith((async () => {
    const cached = await caches.match(event.request);

    if (cached && trustedExternal) return cached;

    try {
      const request = sameOrigin
        ? new Request(event.request, { cache: 'no-store' })
        : event.request;
      const response = await fetch(request);

      if (response && (response.ok || response.type === 'opaque')) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(event.request, response.clone());
      }
      return response;
    } catch {
      if (cached) return cached;
      if (sameOrigin && event.request.mode === 'navigate') {
        return caches.match('./index.html');
      }
      return Response.error();
    }
  })());
});




