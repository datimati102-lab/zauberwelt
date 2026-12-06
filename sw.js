// Offline-Speicher der Zauberwelt.
// Beim ersten Öffnen wird alles auf dem Gerät abgelegt; danach startet das Spiel auch ohne Internet.
// Neue Versionen werden im Hintergrund geladen und sind beim nächsten Start da.
const CACHE = 'zauberwelt-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('zauberwelt-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // Seitenaufrufe (auch mit ?…) immer auf die gespeicherte Spielseite abbilden
    const key = req.mode === 'navigate' ? './index.html' : req;
    const cached = await cache.match(key, { ignoreSearch: true });
    const update = fetch(req)
      .then(res => { if (res && res.ok && !res.redirected) cache.put(key, res.clone()); return res; })
      .catch(() => null);
    if (cached) { event.waitUntil(update); return cached; }
    return (await update) || new Response('Offline – bitte einmal mit Internet öffnen.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  })());
});
