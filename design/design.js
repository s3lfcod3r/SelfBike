// Design-Knopf und neue Startansicht. Liest nur über window.sbDaten(), schreibt nie ans Rad.
import { dialog, ic } from './dialog.js';
import { T, beiSprache } from './sprache.js';
import { leseAnzeige } from './lesen.js';
import { TEILPT, ladeFoto, ladePunkte, fotoFenster } from './foto.js';

const W = document.documentElement;
const $ = (s) => document.querySelector(s);
const el = (h) => { const x = document.createElement('div'); x.innerHTML = h; return x.firstElementChild; };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const jetzt = () => W.dataset.design || 'klassisch';
const DESIGNS = [
  ['klassisch', () => T('klassisch'), () => T('klassischT')],
  ['studio', () => 'Studio <em class="d-beta">Beta</em>', () => T('studioT')],
];

// ---------- Design-Knopf ----------
const knopf = el(`<button type="button" class="d-knopf">${ic('palette')}<span></span><b class="d-beta" aria-hidden="true">Beta</b></button>`);
const sprache = $('.langsel');
sprache.before(knopf);
beiSprache(() => { const w = `${T('wahl')} (Beta)`; knopf.title = w; knopf.setAttribute('aria-label', w); knopf.querySelector('span').textContent = T('design'); });
knopf.onclick = () => {
  const d = dialog();
  d.innerHTML = `<div class="d-kopf"><h2 tabindex="-1">${T('titel')}</h2><button class="d-zu" aria-label="${T('zu')}">${ic('x')}</button></div>
    <div class="d-wahl">${DESIGNS.map(([k, n, s]) => `<button data-k="${k}" aria-pressed="${k === jetzt()}"><span><b>${n()}</b><small>${s()}</small></span><i>${ic('check')}</i></button>`).join('')}</div>`;
  d.querySelector('.d-zu').onclick = () => d.close();
  d.querySelector('.d-wahl').onclick = (e) => {
    const b = e.target.closest('[data-k]');
    if (!b) return;
    if (b.dataset.k === 'klassisch') delete W.dataset.design; else W.dataset.design = b.dataset.k;
    try { localStorage.setItem('selfbike-design', b.dataset.k); } catch (x) { /* gilt dann nur für diese Seite */ }
    d.close();
    scrollTo(0, 0);
    male();
  };
};

// ---------- Einheitliche Symbole in Listen ----------
const SYMBOLE = { walk: 'person-simple-walk', cat_walk: 'person-simple-walk', light: 'lightbulb', cat_licht: 'lightbulb', service: 'wrench', cat_service: 'wrench', servicehist: 'clock-counter-clockwise', display: 'monitor', cat_anzeige: 'monitor', ports: 'plug', cat_ports: 'plug',
  battery: 'battery-medium', akku: 'battery-medium', range: 'path', stats: 'chart-bar', faults: 'warning-circle', fehler: 'warning-circle', components: 'cpu', details: 'info', antrieb: 'engine', cat_schaltung: 'gear-six', cat_schluessel: 'key',
  charger: 'plug-charging', pdf: 'file-pdf', support: 'export', contribute: 'list-bullets', moreToggle: 'gear-six', backup: 'download-simple', viewbackup: 'clipboard-text', restore: 'clock-counter-clockwise', openDetail: 'clock-counter-clockwise',
  protocol: 'clipboard-text', save: 'clipboard-text', changelog: 'clipboard-text', diagnose: 'export', refresh: 'arrow-clockwise', rescan: 'arrow-clockwise' };
function symbole(wo) {
  for (const i of wo.querySelectorAll('.row .ico')) {
    if (i.querySelector('.d-ico')) continue;
    const r = i.closest('.row');
    const n = SYMBOLE[r.dataset.open] || SYMBOLE[r.dataset.act] || SYMBOLE[r.dataset.info] || SYMBOLE[(r.dataset.tip || '').replace('tip.', '')];
    if (n) i.append(el(`<span class="d-ico">${ic(n)}</span>`));
  }
}
for (const id of ['moreList', 'settingsList', 'sheetBody']) {
  const x = document.getElementById(id);
  if (x) { symbole(x); new MutationObserver(() => symbole(x)).observe(x, { childList: true, subtree: true }); }
}

// ---------- Bühne ----------
const seite = document.body.dataset.seite;
const rad = seite === 'smart' || seite === 'gen2-gen4';
const mitBild = rad || seite === 'index';
let eigen = null;
let teil = null; // gerade geöffnetes Teil, darauf zoomt das Foto
const RAD = 'design/rad.webp';
const NAH = 'design/nah.webp';
const buehne = el('<div class="d-buehne" aria-hidden="true"><img alt=""><img alt=""></div>');
const [bRad, bNah] = buehne.children;
const pkte = el('<div class="d-pkte"></div>');
const kopfteil = el('<div class="d-kopfteil"></div>');
if (mitBild) document.body.append(buehne);
if (rad) { $('#tiles').before(kopfteil); document.body.append(pkte); }

let stdPts = null; // selbst verschobene Punkte auf dem Beispielfoto
const pt = () => (eigen ? eigen.pts : stdPts ?? TEILPT);
const ZOOM = { Akku: 1.7, Motor: 2.1, ABS: 2.1, Licht: 2, Schaltung: 2.1, Bedienteil: 2.2 };
const VERSATZ = { Akku: [0, 0], Licht: [-.04, .03] };
const sichtbar = (s) => { const x = $(s); return !!x && !x.classList.contains('hidden'); };

let liest = () => false; // läuft gerade das Auslesen?
function kamera(d) {
  const b = Math.min(W.clientWidth, 560); // auch am Rechner die Hochformat-Spalte
  const flach = innerHeight < 500;
  const lese = liest();
  const v = !!d && !lese;
  let bild = bRad; let x = .5; let y = .48; let f = 1; let o = 1;
  const einst = rad && !sichtbar('#tab-home');
  if (einst && !lese) o = 0;
  if (teil && !lese && pt()[teil]) {
    [x, y] = pt()[teil]; f = ZOOM[teil];
    if (!eigen && VERSATZ[teil]) { x += VERSATZ[teil][0]; y += VERSATZ[teil][1]; }
    if (!eigen && teil === 'Bedienteil') { bild = bNah; x = .485; y = .47; f = 1; }
  }
  let w; let sx; let sy;
  w = Math.min(b * 1.72, 760) * (teil && bild === bRad ? f * .8 : 1);
  if (bild === bNah) w = b * 2.4;
  sx = b * .5; sy = teil && !lese ? 130 : 200;
  if (flach) { sy = 170; if (bild === bRad) w = Math.min(w, 620); }
  const hh = w * 926 / 1646;
  const ox = sx - x * w; const oy = sy - y * hh;
  for (const e of [bRad, bNah]) {
    e.style.width = '1646px';
    e.style.opacity = e === bild ? o : 0;
    if (e === bild) e.style.transform = `translate(${ox}px,${oy}px) scale(${w / 1646})`;
  }
  pkte.replaceChildren();
  if (v && !sichtbar('#winterTip') && !teil && o && !einst && bild === bRad) {
    for (const p of d.teile) {
      const [px, py] = pt()[p.id];
      const n = el(`<button type="button" class="d-pkt ${p.warnt ? 'g' : ''} ${p.id === 'Bedienteil' ? 'li' : p.id === 'Licht' ? 're' : ''}" style="left:${ox + px * w}px;top:${oy + py * hh}px"><i></i><span>${esc(p.name)}</span></button>`);
      if (p.warnt) n.setAttribute('aria-label', `${p.name}: ${d.fehler}`);
      n.onclick = () => { teil = p.id; p.auf(); kamera(d); };
      pkte.append(n);
    }
  }
}

// ---------- Kopf mit Akku ----------
const strich = (soc) => { const an = Math.round(48 * soc / 100); return `<span class="d-stri" aria-hidden="true">${Array.from({ length: 48 }, (_, i) => `<i class="${i < an ? 'an' : ''}" style="--n:${i}"></i>`).join('')}</span>`; };
let warte = 0;
let kopfHtml = '';
function zeichneKopf(d) {
  const h = `<div class="d-werk"><button type="button" class="d-name" data-w="foto">${ic('camera')}<span>${T(eigen ? 'fotoAendern' : 'fotoEigen')}</span></button><button type="button" class="d-name" data-w="punkte">${ic('punkte')}<span>${T('punkte')}</span></button></div>
    <button type="button" class="d-akku ${d.soc != null && d.soc < 20 ? 'd-wenig' : ''}">
      <span class="d-gross"><span class="d-zahl">${d.soc == null ? '–' : Math.round(d.soc)}<em>%</em></span>${d.neben ? `<span class="d-neb"><b>${esc(d.neben[0])}</b>${esc(d.neben[1])}</span>` : ''}</span>
      <span class="d-unter"><b>${esc(d.akku)}</b>${d.zustand ? ` <span class="${d.art}">${esc(d.zustand)}</span>` : ''}</span>${strich(d.soc ?? 0)}</button>`;
  if (h !== kopfHtml) { kopfHtml = h; kopfteil.innerHTML = h; } // nur bei neuen Werten, sonst ginge ein Tippen verloren
  const fenster = (nurPunkte) => fotoFenster({ eigen, std: { url: RAD, pts: pt() }, nurPunkte, teile: d.teile.map((p) => p.id), name: (id) => d.namen[id],
    fertig: setzFoto, punkteFertig: (p) => { stdPts = p; male(); } });
  kopfteil.querySelector('[data-w=foto]').onclick = () => fenster(false);
  kopfteil.querySelector('[data-w=punkte]').onclick = () => fenster(true);
  kopfteil.querySelector('.d-akku').onclick = () => { teil = 'Akku'; d.akkuAuf(); kamera(d); };
}
function setzFoto(f) {
  if (eigen) URL.revokeObjectURL(eigen.url);
  eigen = f ? { ...f, url: URL.createObjectURL(f.blob) } : null;
  bRad.src = eigen ? eigen.url : RAD;
  male();
}

// ---------- Zusätzliche Knöpfe in der unteren Leiste ----------
if (rad) {
  const leiste = $('nav.tabbar');
  const f = el(`<button type="button" class="d-tab">${ic('warning-circle')}<span></span></button>`);
  const p = el(`<button type="button" class="d-tab">${ic('file-pdf')}<span>PDF</span></button>`);
  f.onclick = () => { const d = window.sbDaten?.(); if (d) d.fehlerAuf(); };
  p.onclick = () => $('#moreList [data-act="pdf"],#moreList [data-info="pdf"]')?.click();
  leiste.firstElementChild.after(f);
  leiste.append(p);
  new ResizeObserver(spaeter).observe($('#home'));
}

// Erst im nächsten Bild neu ausrichten, sonst meldet der Browser eine Schleife
function spaeter() { cancelAnimationFrame(warte); warte = requestAnimationFrame(male); }

function male() {
  const neu = jetzt() !== 'klassisch';
  const d = rad ? window.sbDaten?.() ?? null : null;
  document.body.classList.toggle('d-verbunden', !!d);
  if (!neu || !mitBild) { pkte.replaceChildren(); return; }
  if (!bNah.getAttribute('src')) { bNah.src = NAH; if (!eigen) bRad.src = RAD; }
  for (const n of document.querySelectorAll('#tiles .tile .n')) n.classList.toggle('d-lang', n.textContent.trim().length > 14);
  if (d) { zeichneKopf(d); $('.d-tab span').textContent = d.fehler; }
  tippPlatz();
  kamera(d);
}

// Der Winter-Tipp liegt ganz oben über dem Foto. Was er an Höhe braucht, geht vom freien Platz fürs Foto ab.
function tippPlatz() {
  const w = $('#winterTip');
  const h = w && !liest() && !w.classList.contains('hidden') ? w.offsetHeight + 18 : 0;
  W.style.setProperty('--wt', `${h}px`);
}
if (rad) {
  new ResizeObserver(spaeter).observe($('#winterTip'));
  liest = leseAnzeige({ seite, buehne, aktiv: () => jetzt() !== 'klassisch', wechsel: () => male() });
}

let laedt = false;
async function neueDaten() {
  male();
  if (laedt || jetzt() === 'klassisch' || !window.sbNachladen || !window.sbDaten?.()) return;
  laedt = true;
  try { await window.sbNachladen(); } catch (e) { /* die Unterseiten versuchen es beim Öffnen erneut */ }
  laedt = false;
  male();
}
const ZIEL = { battery: 'Akku', batterycheck: 'Akku', akku: 'Akku', range: 'Akku', light: 'Licht', licht: 'Licht', service: 'Motor', servicehist: 'Motor', antrieb: 'Motor', display: 'Bedienteil', Motor: 'Motor', ABS: 'ABS', Bedienteil: 'Bedienteil', Schaltung: 'Schaltung' };
addEventListener('sb-neu', neueDaten);
addEventListener('sb-seite', (e) => { teil = teil ?? ZIEL[e.detail] ?? null; male(); });
if (rad) {
  new MutationObserver(() => { if (teil && !$('#sheet').classList.contains('open')) { teil = null; male(); } }).observe($('#sheet'), { attributes: true, attributeFilter: ['class'] });
  for (const id of ['#tab-home', '#home']) new MutationObserver(() => { if (!$('#sheet').classList.contains('open')) teil = null; male(); }).observe($(id), { attributes: true, attributeFilter: ['class'] });
}
addEventListener('resize', () => { cancelAnimationFrame(warte); warte = requestAnimationFrame(male); });
if (rad) ladePunkte().then((p) => { if (p) { stdPts = p; male(); } });
if (mitBild) ladeFoto().then((f) => { if (f) setzFoto(f); });
neueDaten();
beiSprache(() => { cancelAnimationFrame(warte); warte = requestAnimationFrame(male); });

// Von „Rad verbinden" kommend: im Hinweisfenster gleich sagen, welches System erkannt wurde
if (rad && (window.__sbAuto || new URLSearchParams(location.search).has('auto'))) { // die Seite räumt ?auto evtl. erst später weg
  const wo = $('#discSheet .pbody, #discSheet .dbody') ?? $('#discSheet .panel');
  const p = el('<p class="v-erkannt" role="status"></p>');
  beiSprache(() => { p.innerHTML = `<b>${T('erkannt', seite === 'smart' ? 'BES3 (Smart System)' : 'BES2')}</b><br>${T('bestaetigen')}`; });
  wo?.prepend(p);
}
