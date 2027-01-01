// Gewähltes Design so früh wie möglich setzen, damit nichts umspringt. Ohne Attribut = heutiges Aussehen.
(function () {
  var d = 'klassisch'; // Studio ist Beta und wird über den Design-Knopf eingeschaltet
  try { d = localStorage.getItem('selfbike-design') || d; } catch (e) { /* ohne Speicher: Vorgabe */ }
  if (d === 'studio') document.documentElement.setAttribute('data-design', 'studio');
})();
