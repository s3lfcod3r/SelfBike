/* SelfBike — Erklär-Tooltips (Hilfe-/Erklär-Modus)
 *
 * Jeder Knopf bekommt ein Attribut  data-tip="<schlüssel>" .
 * Ein Fragezeichen-Schalter (registerToggle) schaltet den Erklär-Modus an/aus.
 *   AN  : Maus über einen Knopf (PC) oder Antippen (Handy) zeigt die Erklärung –
 *         die eigentliche Aktion wird NICHT ausgelöst (gefahrloses Erkunden).
 *   AUS : Die App arbeitet ganz normal, es werden keine Tooltips gezeigt.
 *
 * Die Texte kommen aus der App: init({ resolve }) bekommt eine Funktion,
 * die zu einem Schlüssel den Text in der aktuellen Sprache liefert ('' = kein Text).
 * Framework-frei, klassisches Script, keine Abhängigkeiten.
 */
(function () {
  'use strict';
  var resolve = function () { return ''; };
  var tipEl = null, banner = null, curTarget = null;

  function ensureTip() {
    if (tipEl) return;
    tipEl = document.createElement('div');
    tipEl.className = 'sbtip';
    tipEl.setAttribute('role', 'tooltip');
    tipEl.style.display = 'none';
    document.body.appendChild(tipEl);
  }

  function textFor(el) {
    var key = el && el.getAttribute('data-tip');
    if (!key) return '';
    try { return resolve(key) || ''; } catch (e) { return ''; }
  }

  function position(el) {
    var r = el.getBoundingClientRect();
    tipEl.style.maxWidth = Math.min(320, window.innerWidth - 24) + 'px';
    tipEl.style.left = '0px'; tipEl.style.top = '0px';
    var tr = tipEl.getBoundingClientRect();
    var left = r.left + r.width / 2 - tr.width / 2;
    left = Math.max(10, Math.min(left, window.innerWidth - tr.width - 10));
    var top = r.bottom + 8;
    if (top + tr.height > window.innerHeight - 8 && r.top - tr.height - 8 > 4) top = r.top - tr.height - 8;
    tipEl.style.left = Math.round(left + window.scrollX) + 'px';
    tipEl.style.top = Math.round(top + window.scrollY) + 'px';
  }

  function show(el) {
    ensureTip();
    var txt = textFor(el);
    if (!txt) { hide(); return; }
    curTarget = el;
    tipEl.textContent = txt;
    tipEl.style.display = 'block';
    position(el);
  }
  function hide() { if (tipEl) tipEl.style.display = 'none'; curTarget = null; }

  function helpOn() { return document.body.classList.contains('sb-help'); }
  function tipTarget(e) { return (e.target && e.target.closest) ? e.target.closest('[data-tip]') : null; }
  function isToggle(e) { return !!(e.target && e.target.closest && e.target.closest('.sbtip-toggle')); }
  // Geräte mit echtem Mauszeiger (PC/Laptop) können per Hover lesen UND klicken –
  // dort die Aktion NICHT blocken. Nur auf reinen Touch-Geräten ersetzt der Tap die Aktion,
  // weil es dort kein „Drüberfahren" gibt.
  function hoverCapable() { try { return !!(window.matchMedia && window.matchMedia('(hover: hover)').matches); } catch (e) { return false; } }

  function onOver(e) { if (helpOn()) { var el = tipTarget(e); if (el) show(el); } }
  function onOut(e) { if (helpOn()) { var el = tipTarget(e); if (el && el === curTarget) hide(); } }

  // Erklär-Modus: Auf dem PC zeigt der Hover die Erklärung, der Klick wirkt normal.
  // Auf Touch-Geräten zeigt der Tap die Erklärung statt die Aktion auszulösen.
  function onClickCapture(e) {
    if (!helpOn() || isToggle(e) || hoverCapable()) return;
    var el = tipTarget(e);
    if (el) { e.preventDefault(); e.stopPropagation(); show(el); }
    else hide();
  }

  var toggles = [];
  function paintToggles(on) {
    toggles.forEach(function (b) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }

  function showBanner(on) {
    if (!on) { if (banner) banner.style.display = 'none'; return; }
    if (!banner) { banner = document.createElement('div'); banner.className = 'sbtip-banner'; document.body.appendChild(banner); }
    banner.textContent = resolve('tip.bannerOn') || 'Erklär-Modus an: über einen Knopf fahren oder ihn antippen zeigt die Erklärung. Nochmal auf ❓ = aus.';
    banner.style.display = 'block';
    clearTimeout(banner._t); banner._t = setTimeout(function () { if (banner) banner.style.display = 'none'; }, 5000);
  }

  function setHelp(on) {
    on = !!on;
    document.body.classList.toggle('sb-help', on);
    if (!on) hide();
    paintToggles(on);
    showBanner(on);
  }
  function toggle() { setHelp(!helpOn()); }

  function init(opts) {
    opts = opts || {};
    if (typeof opts.resolve === 'function') resolve = opts.resolve;
    document.addEventListener('mouseover', onOver, false);
    document.addEventListener('mouseout', onOut, false);
    document.addEventListener('click', onClickCapture, true);
    window.addEventListener('scroll', hide, true);
    window.addEventListener('resize', hide);
  }

  function registerToggle(btn) {
    if (!btn || toggles.indexOf(btn) !== -1) return;
    toggles.push(btn);
    btn.classList.add('sbtip-toggle');
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); toggle(); });
  }

  window.SelfBikeTips = { init: init, registerToggle: registerToggle, setHelp: setHelp, toggle: toggle, isOn: helpOn };
})();
