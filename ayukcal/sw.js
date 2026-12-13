const CACHE_NAME = "ayukcal-app-v34-20261213-individual-shortcuts";
const CACHE_PREFIX = "ayukcal-app-";
const APP_SHELL = [
  "../assets/css/ams-font.css?v=20261116-2", "../assets/fonts/plus-jakarta-sans-latin.woff2",
  "./",
  "./index.html",
  "../assets/css/ams-shared.css?v=20261213-4",
  "../assets/js/ams-shared.js?v=20261213-4",
  "./db.js",
  "./supabase/config.js",
  "./manifest.webmanifest?v=10",
  "./assets/ayukcal-avocado.svg?v=10"
];

const STATIC_THIRD_PARTY = [
  "cdn.jsdelivr.net",
  "tesseract.projectnaptha.com",
  "unpkg.com"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  const sameOrigin = url.origin === self.location.origin;
  const thirdParty = STATIC_THIRD_PARTY.includes(url.hostname);
  if (!sameOrigin && !thirdParty) return;

  const fresh = sameOrigin && (
    event.request.mode === "navigate" ||
    ["script","style","manifest"].includes(event.request.destination)
  );

  event.respondWith((async () => {
    const cached = await caches.match(event.request);
    try {
      const request = fresh ? new Request(event.request, { cache: "no-store" }) : event.request;
      const response = await fetch(request);
      if (response && (response.ok || response.type === "opaque")) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(event.request, response.clone());
      }
      return response;
    } catch {
      if (cached) return cached;
      if (event.request.mode === "navigate") return caches.match("./index.html");
      return Response.error();
    }
  })());
});



