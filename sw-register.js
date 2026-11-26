// Service Worker registrieren (externe Datei, damit die CSP sie erlaubt – inline wäre blockiert).
if ('serviceWorker' in navigator) {
  addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  });
}
