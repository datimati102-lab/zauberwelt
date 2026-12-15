// Offline-Speicher der Zauberwelt.
// Beim ersten Öffnen werden alle Dateien einer Version gemeinsam auf dem Gerät abgelegt; danach startet das Spiel auch ohne Internet.
// Bei einer neuen Version (VERSION ändert sich) wird im Hintergrund alles neu geladen; beim nächsten Start ist sie da.
// Die Stimmpakete (stimme-…) speichert die Spielseite selbst, damit sie nur einmal geladen werden.
const VERSION = '2.2-2026-12-15';
const CACHE = 'zauberwelt-' + VERSION;
const FILES = ['./', './index.html', './app.css', './zw-basis.js', './zw-inhalt.js', './zw-aufgaben.js', './zw-entdecken.js', './zw-figuren.js', './zw-dinge.js', './zw-welt.js', './zw-app.js',
  './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(FILES.map(async f => {
      const res = await fetch(new Request(f, { cache: 'reload' }));
      if (!res.ok) throw new Error(f + ' ' + res.status);
      await c.put(f, res);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('zauberwelt-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (/\/stimme-[^/]*$/.test(url.pathname)) return;   // Stimme: regelt die Spielseite
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = req.mode === 'navigate' ? './index.html' : req;
    const cached = await cache.match(key, { ignoreSearch: true });
    if (cached) return cached;
    try {
      const res = await fetch(req);
      if (res && res.ok && !res.redirected) cache.put(key, res.clone());
      return res;
    } catch (e) {
      return new Response('Offline – bitte einmal mit Internet öffnen.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
  })());
});
