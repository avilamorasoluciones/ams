const CACHE_NAME = "ams-games-20270101-impostor-joint-vote-v1";
const CACHE_PREFIX = "ams-games-";
const APP_SHELL = [
  "../assets/css/ams-font.css?v=20261116-2",
  "../assets/css/ams-scrollbar.css?v=20261213-1",
  "../assets/fonts/plus-jakarta-sans-latin.woff2",
  "../assets/css/ams-shared.css?v=20261213-6",
  "../assets/js/ams-shared.js?v=20261213-6",
  "../assets/js/contacto.js?v=20261212-2",
  "../assets/js/github-redirect.js",
  "../img/AMS-circle.svg?v=3",
  "./",
  "./index.html",
  "./manifest.webmanifest?v=27",
  "./styles.css?v=20270101-04-actualizar-reveal",
  "./scripts.js?v=20261225-21-games-cleanup",
  "./datos.js?v=20261215-01",
  "./impostor.html",
  "./impostor.js?v=20270101-05-voto-conjunto-sin-nombre",
  "./bomba.html",
  "./bomba.js?v=20261225-14-session-save-throttle",
  "./nosconocemos.html",
  "./nosconocemos.js?v=20270101-usage-history-v1",
  "./rompehielo.html",
  "./rompehielo.js?v=20270101-usage-history-v1",
  "./tabu.html",
  "./tabu.js?v=20261225-13-session-save-throttle",
  "./verdadreto.html",
  "./verdadreto.js?v=20270101-usage-history-v1",
  "./yonunca.html",
  "./yonunca.js?v=20270101-usage-history-v1",
  "./game-impostor.svg?v=20260926-2",
  "./game-bomba.svg",
  "./game-nosconocemos.svg",
  "./game-rompehielo.svg",
  "./game-tabu.svg",
  "./game-verdadreto.svg",
  "./game-yonunca.svg",
  "./tool-dice.svg",
  "./tool-cards.svg",
  "./ui-icons.svg"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      await Promise.all(APP_SHELL.map(async url => {
        const request = new Request(url, { cache: "no-store" });
        const response = await fetch(request);
        if (!response.ok) throw new Error("No se pudo precargar " + url);
        await cache.put(request, response.clone());
      }));
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  const scopePath = new URL(self.registration.scope).pathname;
  if (url.origin !== self.location.origin || !url.pathname.startsWith(scopePath)) return;

  const freshDestinations = new Set(["document", "script", "style", "manifest"]);
  const mustBeFresh = event.request.mode === "navigate" || freshDestinations.has(event.request.destination);

  event.respondWith(
    (async () => {
      const cached = await caches.match(event.request);

      try {

        const request = mustBeFresh
          ? new Request(event.request, { cache: "no-store" })
          : event.request;
        const response = await fetch(request);

        if (response && response.ok) {
          const copy = response.clone();
          const cache = await caches.open(CACHE_NAME);
          await cache.put(event.request, copy);
        }
        return response;
      } catch {
        if (cached) return cached;
        if (event.request.mode === "navigate") {
          return caches.match("./index.html");
        }
        return Response.error();
      }
    })()
  );
});
