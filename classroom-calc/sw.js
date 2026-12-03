const revision = '2b244753c87fc4a2';
const prefix = 'classroom-calculator:' + self.registration.scope + ':';
const cacheName = prefix + revision;
const standalone = new URL('offline.html', self.registration.scope).href;
const directory = new URL(self.registration.scope).pathname;
const pages = new Set([directory, directory + 'index.html', directory + 'hardware.html', directory + 'offline.html']);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.add(new Request(standalone, {cache: 'reload'}));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const cachesToRemove = (await caches.keys()).filter(key => key.startsWith(prefix) && key !== cacheName);
    await Promise.all(cachesToRemove.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !pages.has(url.pathname)) return;
  if (request.mode !== 'navigate' && url.href !== standalone) return;

  event.respondWith((async () => {
    const stored = await (await caches.open(cacheName)).match(standalone);
    return stored || fetch(request);
  })());
});
