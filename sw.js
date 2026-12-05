// @linked docs/specs/2026-12-05-entrena-en-casa-design.md
const SCOPE = self.registration.scope;
const PREFIX = 'entrena-en-casa:' + new URL(SCOPE).pathname + ':';
const CACHE = PREFIX + 'v2';
const ASSETS = ['./', './index.html', './styles.css', './app.mjs', './routines.mjs', './timer.mjs', './motion.mjs', './music.js', './history.mjs', './manifest.webmanifest', './icons/app.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
const absoluteAssets = ASSETS.map(asset => new URL(asset, SCOPE).href);
const entry = new URL('./index.html', SCOPE).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(absoluteAssets)));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(SCOPE)) return;
  if (request.mode === 'navigate') {
    // Keep HTML and its dependencies on the same release until a new worker takes over.
    event.respondWith((async () => (await (await caches.open(CACHE)).match(entry)) ?? fetch(request))());
    return;
  }
  if (absoluteAssets.includes(request.url)) {
    event.respondWith((async () => (await (await caches.open(CACHE)).match(request)) ?? fetch(request))());
  }
});
