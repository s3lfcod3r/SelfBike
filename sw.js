/* SelfBike Service Worker – immer aktuell mit Internet, offline aus dem Cache.
 *
 * Mit Internet: App-Dateien (Seiten, JS, CSS) werden IMMER frisch vom Server geholt
 * (mit Revalidierung), damit man automatisch die neueste Version benutzt. Ohne Netz
 * kommen sie aus dem Cache, den der letzte Online-Besuch gefüllt hat.
 *
 * Smart System (BES3) wird im Browser übersetzt → offline voll nutzbar.
 * BES2 schickt die Werte zum Übersetzen an einen Server (andere Origin) – das wird hier
 * NICHT abgefangen und braucht Internet. Zähl-Ping und Beitragen (fremde Origin) laufen
 * offline einfach ins Leere, ohne die App zu stören.
 */
const CACHE = 'selfbike-offline-v2';

const CORE = [
  './', './index.html', './smart.html', './gen2-gen4.html',
  './kompatibilitaet.html', './hilfe.html',
  './app.js', './chooser.js', './lib/version.js', './lib/i18n.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.allSettled(CORE.map((u) => cache.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function cacheable(res) {
  return res && res.ok && res.status === 200 && res.type === 'basic';
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch { return; }
  // Nur eigene Dateien. Server-Aufrufe (Decode/Stat/Liste auf *.workers.dev) nicht anfassen.
  if (url.origin !== self.location.origin) return;

  // App-Logik (Seiten, Skripte, Styles): mit Netz immer frisch, sonst aus dem Cache.
  const isAppLogic = req.mode === 'navigate' || /\.(html|js|css)$/.test(url.pathname) || url.pathname === '/';

  if (isAppLogic) {
    event.respondWith(
      // „no-cache": beim Server nachfragen (ETag) – schnell bei unverändert, frisch bei Änderung.
      fetch(req, { cache: 'no-cache' })
        .then((res) => {
          if (cacheable(res)) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Bilder/Schriften u. a.: schnell aus dem Cache, im Hintergrund aktualisieren.
  event.respondWith(
    caches.open(CACHE).then((cache) =>
      cache.match(req).then((cached) => {
        const fromNet = fetch(req).then((res) => {
          if (cacheable(res)) cache.put(req, res.clone());
          return res;
        }).catch(() => cached);
        return cached || fromNet;
      })
    )
  );
});
