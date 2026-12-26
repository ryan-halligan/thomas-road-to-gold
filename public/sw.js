// All requests are relative to the installed GitHub Pages project.
const CACHE_NAME = 'thomas-rtg-v14-build-swimmer-grades-meets';
const APP_SHELL = [
  './index.html',
  './manifest.webmanifest',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon.svg',
  /* BUILD_ASSETS */
];

self.addEventListener('install', event => {
  // Activate only after the complete game, including unseen schools, is available.
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL.map(path => new Request(path, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('thomas-rtg-') && k !== CACHE_NAME)
      .map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  // Serve the HTML and its exact versioned chunks together, even on a slow connection.
  const key = req.mode === 'navigate' ? './index.html' : req;
  event.respondWith(caches.open(CACHE_NAME).then(async cache =>
    (await cache.match(key)) || fetch(req)
  ));
});
