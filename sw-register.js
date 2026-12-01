// Service Worker registrieren (externe Datei, damit die CSP sie erlaubt – inline wäre blockiert).
// updateViaCache:'none' → sw.js wird beim Update-Check NIE aus dem HTTP-Cache genommen, sondern frisch
// geholt. So bemerkt die App eine neue Version zuverlässig (sonst bleibt sie auf altem Stand hängen).
if ('serviceWorker' in navigator) {
  addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
      .then(function (reg) { try { reg.update(); } catch (e) { /* egal */ } })
      .catch(function () { /* egal */ });

    // Übernimmt ein frisch installierter Service Worker die Kontrolle, einmal neu laden, damit der
    // neue Inhalt (und z. B. der App-Update-Hinweis) sofort erscheint. ABER nicht auf der Auslese-
    // Seite – ein Reload würde dort eine laufende USB-Verbindung zum Rad kappen.
    var reloaded = false;
    var hadController = !!navigator.serviceWorker.controller; // beim Erst-Install noch null → kein Reload
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (reloaded || !hadController) return;
      if (/smart\.html|gen2-gen4\.html/.test(location.pathname)) return;
      reloaded = true;
      location.reload();
    });
  });
}

// Anonymer Seitenaufruf-Ping (serverseitig gezählt): Aufruf = jeder Load, Besuch = einer pro Sitzung
// (sessionStorage). Keine IP, kein Cookie, keine persönlichen Daten. Läuft auch ohne Service Worker.
(function () {
  try {
    var fresh = false;
    try { if (!sessionStorage.getItem('sb-pv')) { sessionStorage.setItem('sb-pv', '1'); fresh = true; } } catch (e) {}
    fetch('https://bike-list.s3lfcod3r.workers.dev/view', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fresh: fresh }), keepalive: true
    }).catch(function () {});
  } catch (e) {}
})();
