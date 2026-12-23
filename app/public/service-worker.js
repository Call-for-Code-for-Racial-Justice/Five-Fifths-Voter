/**
 * Retires the service worker that the pre-2023 version of this site registered at this URL.
 * Browsers that still have it pick up this file on their next visit. It clears the old caches, unregisters itself and
 * reloads any page the old worker was serving. Nothing registers this file. Keep it: deleting it strands old visitors.
 */
self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map(key => caches.delete(key)));
    await self.registration.unregister();
    const pages = await self.clients.matchAll({ type: "window" });
    // Not awaited: the reload waits for this worker to finish activating
    pages.forEach(page => page.navigate(page.url));
  })());
});
