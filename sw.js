const CACHE_NAME = 'myhr-shell-build-46';
const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './myhr-logo.svg',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('myhr-shell-') && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request, { cache: 'no-cache' });
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(new URL('./index.html', self.location).href, response.clone());
        }
        return response;
      } catch (error) {
        return (await caches.match(new URL('./index.html', self.location).href)) || Response.error();
      }
    })());
    return;
  }

  if (SHELL.some(path => new URL(path, self.location).href === url.href)) {
    event.respondWith((async () => (await caches.match(request)) || fetch(request))());
  }
});
