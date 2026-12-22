// E-Scooter-Check: Zulassung suchen, per Bluetooth auslesen, Checkliste. Bewertet nur Hinweise, nie „legal“.
import { LANGS, LeseFehler, Mitschnitt, aktuelleSprache, erkenneSprache, setzeSprache, t } from '../marken/kern.js';
import { ADRESSE, el, knopf, protokollKarte, wertKarte } from '../marken/seite.js';
import { STAND } from './abe.js';
import { sucheAbe } from './suche.js';
import { BleVerbindung } from './verbindung.js';
import { erkenne } from './leser.js';
import { BeispielNinebot } from './beispiel.js';

const $ = (id) => document.getElementById(id);
const texte = async (c) => (await import(`./i18n/${c}.js`)).default;
const MAX_TREFFER = 30;

const MARKEN = [
  ['Segway-Ninebot', 'm_ninebot', 'viel'], ['Navee', 'm_navee', 'viel'], ['ePowerFun, Streetbooster, Hiboy', 'm_zyd', 'viel'], ['iScooter', 'm_zyd', 'viel'],
  ['SoFlow', 'm_soflow', 'wenig'], ['Xiaomi', 'm_xiaomi', 'kaum'], ['Egret, VMAX, NIU, IO Hawk, Trittbrett, Kukirin, Odys, Acer …', 'm_rest', 'kaum'],
];
const QUELLEN = [
  ['Kraftfahrt-Bundesamt', 'https://www.kba.de/DE/Themen/Typgenehmigung/Informationen_TGV/ABE_Elektrokleinstfahrzeuge/ABE_Elektrokleinstfahrzeuge_node.html'],
  ['WalkTheEarth/ninebot-ble (MIT)', 'https://github.com/WalkTheEarth/ninebot-ble'], ['norvak-sys/norvak-navee (MIT)', 'https://github.com/norvak-sys/norvak-navee'],
  ['DoM1niC/epf_cockpit_android', 'https://github.com/DoM1niC/epf_cockpit_android'], ['Laufbursche42/streetbooster-unlock', 'https://github.com/Laufbursche42/streetbooster-unlock'],
  ['Laufbursche42/sf-lb-edition', 'https://github.com/Laufbursche42/sf-lb-edition'], ['Lee Holmes: Hiboy', 'https://www.leeholmes.com/reverse-engineering-hiboy-btle-protocol/'],
  ['vindeckyy/kcq-scooter-ble (MIT)', 'https://github.com/vindeckyy/kcq-scooter-ble'], ['Niz0m/iscooter-ix4-custom (MIT)', 'https://github.com/Niz0m/iscooter-ix4-custom'],
  ['jx-grxf/scooter-tuning-db', 'https://github.com/jx-grxf/scooter-tuning-db'], ['dnandha/miauth', 'https://github.com/dnandha/miauth'],
];

/* ---------- Zustand ---------- */
// phase: bereit → verbindet → verbunden → liest → fertig (weiter verbunden) | fehler
const LEER = { phase: 'bereit', prozent: 0, meldung: null, ergebnis: null, mitschnitt: null, beispiel: false, sitzung: null, marke: '', bitte: null };
let zustand = LEER;
const setze = (neu) => { zustand = { ...zustand, ...neu }; zeichneLesen(); };
const beschaeftigt = () => zustand.phase === 'verbindet' || zustand.phase === 'liest';

/** Der Leser braucht etwas vom Besitzer: Taste am Scooter oder PIN. */
const bitte = (art) => new Promise((ok) => setze({ bitte: { art, ok } }));

async function verbinde(beispiel) {
  if (beschaeftigt() || zustand.sitzung) return;
  let ble;
  try { ble = beispiel ?? await BleVerbindung.waehle(); } catch { return setze({ meldung: 'st_abbr' }); } // Auswahl geschlossen
  const mitschnitt = new Mitschnitt();
  setze({ ...LEER, phase: 'verbindet', mitschnitt, beispiel: !!beispiel });
  try {
    await ble.oeffne();
    const Leser = erkenne(ble), leser = new Leser(ble, mitschnitt, fortschritt), sitzung = { ble, leser };
    mitschnitt.hinweis(`Leser ${leser.marke || 'Standard'}`);
    leser.frage = bitte;
    setze({ marke: leser.marke });
    await leser.verbinde();
    ble.beiTrennung = () => { if (zustand.sitzung === sitzung && !beschaeftigt()) beende(new LeseFehler('st_weg')); };
    setze({ phase: 'verbunden', meldung: null, sitzung, bitte: null });
  } catch (e) { await ble.schliesse(); melde(e); }
}

async function scanne() {
  const { sitzung, beispiel } = zustand;
  if (!sitzung || beschaeftigt()) return;
  setze({ phase: 'liest', prozent: 0, meldung: null, ergebnis: null });
  try {
    const ergebnis = await sitzung.leser.scanne();
    setze({ phase: 'fertig', ergebnis, meldung: beispiel ? 'st_demo' : ergebnis.teilweise ? 'st_teil' : 'st_fertig' });
  } catch (e) { await beende(e); }
}

async function beende(fehler) {
  const { sitzung } = zustand;
  if (fehler) melde(fehler); else setze({ sitzung: null, phase: zustand.ergebnis ? 'fertig' : 'bereit', meldung: 'st_getrennt' });
  await sitzung?.ble.schliesse();
}

function melde(e) {
  const bekannt = e instanceof LeseFehler;
  if (!bekannt) console.error(e);
  zustand.mitschnitt?.hinweis(`Abbruch: ${e.message}`);
  setze({ sitzung: null, bitte: null, phase: 'fehler', meldung: bekannt ? e.schluessel : 'st_keine' });
}

function fortschritt(p) {
  zustand = { ...zustand, prozent: p };
  const b = $('balken'); if (b) b.style.transform = `scaleX(${p / 100})`;
  const s = $('meldung'); if (s) s.textContent = t('st_lese', { n: p });
}

/* ---------- Anzeige ---------- */
function bitteKarte({ art, ok }) {
  if (art === 'taste') return el('p', { class: 'taste', role: 'alert' }, t('st_tastejetzt'));
  const feld = el('input', { type: 'text', inputmode: 'numeric', maxlength: '6', autocomplete: 'off' });
  const weiter = () => { setze({ bitte: null }); ok(feld.value.trim()); };
  return el('form', { class: 'pin', onsubmit: (e) => { e.preventDefault(); weiter(); } }, el('label', {}, t('pin_feld'), feld), el('div', { class: 'knoepfe' }, knopf('haupt', t('weiter'), weiter, false)));
}

function zeichneLesen() {
  const { phase, meldung, prozent, sitzung, ergebnis, marke, bitte: b } = zustand;
  const liest = phase === 'liest', fest = beschaeftigt(), kann = BleVerbindung.moeglich();
  const erkannt = sitzung && !ergebnis && !liest ? (marke ? t('erkannt', { m: marke }) : t('unbekannt')) : '';
  const text = liest ? t('st_lese', { n: prozent }) : phase === 'verbindet' ? t('st_verb') : meldung ? t(meldung) : erkannt || (kann ? '' : t('k_bt'));
  $('lesen').replaceChildren(...[
    el('ol', { class: 'schritte' }, ...['c1', 'c2', 'c3'].map((k) => el('li', {}, t(k)))),
    el('div', { class: 'knoepfe' }, ...(sitzung ? [
      knopf('haupt', t(ergebnis ? 'nochmal' : 'scan'), scanne, fest), knopf('neben', t('trennen'), () => beende(), fest),
    ] : [
      knopf('haupt', t('verbinden'), () => verbinde(), fest || !kann),
      knopf('neben', t('bsp_ok'), () => verbinde(new BeispielNinebot()), fest),
      knopf('neben', t('bsp_auf'), () => verbinde(new BeispielNinebot({ sn: 'N4GSD2140C0001', grenze: 350 })), fest),
    ])),
    b ? bitteKarte(b) : null,
    liest ? el('div', { class: 'spur' }, el('i', { id: 'balken', style: `transform:scaleX(${prozent / 100})` })) : null,
    el('p', { id: 'meldung', class: `meldung ${phase}`, role: 'status' }, text),
  ].filter(Boolean));
  zeichneErgebnis();
}

function urteil({ hinweise, pruefbar }) {
  const art = hinweise.length ? 'auf' : pruefbar ? 'nix' : 'unklar';
  return el('section', { class: `urteil ${art}` }, el('h3', {}, t(`u_${art}`)),
    hinweise.length ? el('ul', {}, ...hinweise.map((h) => el('li', {}, t(h.k, h.vars)))) : null, el('p', {}, t(`u_${art}t`)));
}

function zeichneErgebnis() {
  const { ergebnis, mitschnitt, phase, beispiel, marke } = zustand, ziel = $('ergebnis');
  if (!mitschnitt || (!ergebnis && phase !== 'fehler')) return ziel.replaceChildren();
  const teile = [];
  if (ergebnis) {
    const bereiche = ergebnis.bereiche.filter((b) => b.zeilen.length), code = ergebnis.fehler.liste[0]?.code;
    teile.push(urteil(ergebnis), ...bereiche.map(wertKarte));
    if (ergebnis.fehler.gelesen) teile.push(el('section', { class: 'karte' }, el('h3', {}, t('fehler')), el('p', { class: code ? '' : 'gut' }, code ? `${code} · ${t('f_unb')}` : t('f_keine'))));
    if (bereiche.some((b) => b.zeilen.some((z) => z.unsicher))) teile.push(el('p', { class: 'leise' }, t('unsicher')));
  }
  teile.push(protokollKarte({ id: 'e-scooter', weg: marke || 'standard', ergebnis, mitschnitt }, { m: marke || 'E-Scooter', a: ADRESSE }, beispiel));
  ziel.replaceChildren(...teile);
}

function zeichneSuche() {
  const eingabe = $('abe').value, alle = sucheAbe(eingabe), zu = eingabe.trim().length < 2;
  $('abeliste').replaceChildren(...(zu ? [] : !alle.length ? [el('p', { class: 'warnung' }, t('abe_nix'))] : [
    el('p', { class: 'leise' }, t('abe_treffer', { n: alle.length }) + (alle.length > MAX_TREFFER ? ` ${t('abe_mehr', { n: MAX_TREFFER })}` : '')),
    el('ul', { class: 'treffer', tabindex: '0' }, ...alle.slice(0, MAX_TREFFER).map(([nr, typ, name, inhaber]) => el('li', {}, el('code', {}, nr), el('div', {}, el('b', {}, name || typ), el('span', {}, [name ? typ : '', inhaber].filter(Boolean).join(' · ')))))),
  ]));
}

function zeichneAlles() {
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t, { d: STAND });
  document.title = `${t('titel')} – SelfBike`;
  $('liste').replaceChildren(...['e1', 'e2', 'e3', 'e4', 'e5', 'e6'].map((k) => el('li', {}, t(k))));
  $('raeder').replaceChildren(...MARKEN.map(([name, k, grad]) => el('li', { class: grad }, el('div', {}, el('b', {}, name), el('span', {}, t(k))), el('em', {}, t(`g_${grad}`)))));
  $('quellen').replaceChildren(...QUELLEN.map(([name, url]) => el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, name))));
  zeichneSuche(); zeichneLesen();
}

const auswahl = $('lang');
auswahl.append(...Object.entries(LANGS).map(([c, n]) => el('option', { value: c }, n)));
await setzeSprache(erkenneSprache(), texte);
auswahl.value = aktuelleSprache();
auswahl.onchange = async () => { await setzeSprache(auswahl.value, texte); zeichneAlles(); };
$('abe').oninput = zeichneSuche;
zeichneAlles();
