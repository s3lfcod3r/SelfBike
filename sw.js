/* SelfBike Service Worker – immer aktuell mit Internet, komplett offline danach.
 *
 * Beim ersten Online-Besuch werden ALLE App-Dateien aus sw-precache.json vorgeladen
 * (Seiten, Skripte, Sprachen, Bilder, Schriften). Danach läuft die App auch ohne Netz
 * vollständig – egal, welche Seite man zuerst geöffnet hat. Mit Internet wird App-Logik
 * immer frisch geholt (Revalidierung), damit man automatisch die neueste Version benutzt.
 *
 * Smart System (BES3) wird im Browser übersetzt → offline voll nutzbar.
 * BES2 schickt die Werte zum Übersetzen an einen Server (andere Origin) – das wird hier
 * NICHT abgefangen und braucht Internet. Zähl-Ping und Beitragen (fremde Origin) laufen
 * offline einfach ins Leere, ohne die App zu stören.
 */
// WICHTIG: Bei jedem Web-Release den Cache-Namen mit hochziehen (am einfachsten die Version).
// Nur so bemerkt der Service Worker eine neue Fassung, lädt ALLE Dateien frisch vor und wirft den
// alten Cache weg. Ohne Änderung hier bleiben App-Nutzer ewig auf dem alten, eingefrorenen Stand.
const CACHE = 'selfbike-1.10.72';

self.addEventListener('install', (event) => {
  event.waitUntil(
    fetch('sw-precache.json', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : []))
      .then((list) =>
        caches.open(CACHE).then((c) =>
          // Jede Datei einzeln (allSettled) laden, damit eine fehlende nicht alles stoppt.
          Promise.allSettled(['./', ...list].map((u) => c.add(new Request(u, { cache: 'reload' }))))
        )
      )
      .catch(() => {})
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
      fetch(req, { cache: 'no-cache' })
        .then((res) => {
          if (cacheable(res)) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        // Offline: Query ignorieren, damit z. B. smart.html?demo=1 die vorgeladene smart.html trifft.
        .catch(() => caches.match(req, { ignoreSearch: true }))
    );
    return;
  }

  // Bilder/Schriften u. a.: schnell aus dem Cache, im Hintergrund aktualisieren.
  event.respondWith(
    caches.open(CACHE).then((cache) =>
      cache.match(req, { ignoreSearch: true }).then((cached) => {
        const fromNet = fetch(req).then((res) => {
          if (cacheable(res)) cache.put(req, res.clone());
          return res;
        }).catch(() => cached);
        return cached || fromNet;
      })
    )
  );
});
