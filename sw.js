// @linked docs/specs/2026-12-05-entrena-en-casa-design.md
const SCOPE = self.registration.scope;
const PREFIX = 'entrena-en-casa:' + new URL(SCOPE).pathname + ':';
// @linked docs/specs/2026-12-05-workout-update-design.md
const CACHE = PREFIX + 'v20';
const ASSETS = ['./', './index.html', './styles.css', './app.mjs', './routines.mjs', './treadmill.mjs', './stretching.mjs', './timer.mjs', './motion.mjs', './music.js', './voice.mjs', './settings.mjs', './history.mjs', './plan.mjs', './manifest.webmanifest', './icons/app.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
const voiceClips = ['test','finish','warm','rest','cool','march','squat','chair','wall','incline','board','side','heel','bridge','hip','hinge','reach','brace','clasp','plank','bird','lunge','stepjack','jack','burpee','deadbug','sideplank','squat-tempo','lunge-pause','bridge-hold','bridge-offset','push-knees','push-floor','board-tempo','bird-hold','deadbug-long','cinta-warm','cinta-walk','cinta-trot','cinta-rest','cinta-cool','cinta-finish'];
ASSETS.push(...voiceClips.map(clip => `./voice-audio/${clip}.mp3`));
const absoluteAssets = ASSETS.map(asset => new URL(asset, SCOPE).href);
const entry = new URL('./index.html', SCOPE).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(absoluteAssets.map(url => new Request(url, {cache:'reload'})));
    // Switch only once the complete bundle is stored. Open sessions are not reloaded.
    await self.skipWaiting();
  })());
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
    // Keep HTML and its dependencies on the same release in this worker's complete precached release.
    event.respondWith((async () => (await (await caches.open(CACHE)).match(entry)) ?? fetch(request))());
    return;
  }
  if (absoluteAssets.includes(request.url)) {
    event.respondWith((async () => (await (await caches.open(CACHE)).match(request)) ?? fetch(request))());
  }
});
