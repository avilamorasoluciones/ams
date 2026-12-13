self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    await self.registration.unregister();
    await self.clients.claim();
  })());
});
