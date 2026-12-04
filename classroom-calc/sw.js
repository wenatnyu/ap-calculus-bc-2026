// Retire the cached, pre-password calculator installed by earlier releases.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const prefix = 'classroom-calculator:' + self.registration.scope + ':';
    const oldCaches = (await caches.keys()).filter(name => name.startsWith(prefix));
    await Promise.all(oldCaches.map(name => caches.delete(name)));
    await self.clients.claim();
    await self.registration.unregister();
  })());
});
