// Saves the app's own files so it opens without internet.
// Your sounds are stored separately (IndexedDB) and are never touched here.
const CACHE = 'soundboard-app-v1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('soundboard-app-') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

// Open from the saved copy right away, and fetch any update for next time.
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const update = (async () => {
    const response = await fetch(request);
    if (response.ok) await (await caches.open(CACHE)).put(request, response.clone());
    return response;
  })();
  event.waitUntil(update.catch(() => {}));
  event.respondWith((async () => {
    const saved = await (await caches.open(CACHE)).match(request, { ignoreSearch: true });
    return saved || update;
  })());
});
