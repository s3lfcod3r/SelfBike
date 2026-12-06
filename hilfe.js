// Seiten-Logik von hilfe.html (früher inline; ausgelagert wegen CSP – Änderungen HIER, nicht im HTML).
import { LANGS, detectLang } from './lib/i18n.js';
const DATA = JSON.parse(document.getElementById('faq-data').textContent);
const MAIL = '<a href="mailto:info@selfcoder.de">info@selfcoder.de</a>';
let cur = detectLang(); if (!DATA[cur]) cur = 'en';
const el = (id) => document.getElementById(id);

function render() {
  const d = DATA[cur] || DATA.en;
  document.documentElement.lang = cur;
  el('h-title').textContent = d.title;
  el('h-sub').textContent = d.sub;
  el('f-back').textContent = d.back;
  el('f-cta').innerHTML = d.cta.replace('{MAIL}', MAIL);
  el('faq').innerHTML = d.sections.map((sec) =>
    '<div class="sec"><div class="sec-t">' + esc(sec.t) + '</div><div class="list">' +
    sec.qa.map((qa) =>
      '<details class="qa"><summary><span class="ic">+</span><span>' + esc(qa[0]) + '</span></summary>' +
      '<div class="a">' + qa[1] + '</div></details>'
    ).join('') + '</div></div>'
  ).join('');
}
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

(function initLang() {
  const sel = el('lang');
  sel.innerHTML = Object.entries(LANGS).map((e) => '<option value="' + e[0] + '">' + esc(e[1]) + '</option>').join('');
  sel.value = cur;
  sel.addEventListener('change', () => {
    cur = sel.value; if (!DATA[cur]) cur = 'en';
    try { localStorage.setItem('selfbike-lang', cur); } catch (e) {}
    render();
  });
})();
render();
