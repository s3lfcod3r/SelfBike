// Lädt die klassischen Skripte der BES2-Seite (früher inline in gen2-gen4.html; ausgelagert wegen CSP).
/* Skripte erben die Seiten-Query (?v=…) – so holt „Neu laden" vom Update-Banner wirklich frische Dateien (GitHub Pages cacht sonst 10 Min). */
document.write('<' + 'script src="faults/bes2-faults.js' + location.search + '"></' + 'script>');
document.write('<' + 'script src="lib/contribute.js' + location.search + '"></' + 'script>');
document.write('<' + 'script src="lib/tooltips.js' + location.search + '"></' + 'script>');
document.write('<' + 'script src="lib/legal.js"></' + 'script>');
document.write('<' + 'script src="lib/report-unified.js' + location.search + '"></' + 'script>');
document.write('<' + 'script src="lib/tips-bes2.js' + location.search + '"></' + 'script>');
document.write('<' + 'script src="gen2-gen4-engine.js' + location.search + '"></' + 'script>');
// Seiten-Logik als Modul, ebenfalls mit Seiten-Query (frische Fassung nach „Neu laden").
document.write('<' + 'script type="module" src="gen2-gen4.js' + location.search + '"></' + 'script>');
