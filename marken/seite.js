// Gemeinsame Oberfläche der Marken-Testseiten. Eine Marke liefert nur Leser, Schritte und Radliste.
import { LANGS, LeseFehler, Mitschnitt, aktuelleSprache, erkenneSprache, setzeSprache, t, zahl } from './kern.js';
import { VERSION } from '../lib/version.js';

export const ADRESSE = 'info@selfcoder.de';
const $ = (id) => document.getElementById(id);

export const knopf = (art, text, onclick, aus) => el('button', { type: 'button', class: art, disabled: aus ? '' : null, onclick }, text);

/** Element bauen – Text immer als Text, nie als HTML. */
export function el(tag, eigenschaften = {}, ...kinder) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(eigenschaften)) {
    if (k === 'class') e.className = v; else if (k.startsWith('on')) e[k] = v; else if (v !== null && v !== undefined && v !== false) e.setAttribute(k, v);
  }
  e.append(...kinder.filter((k) => k !== null && k !== undefined));
  return e;
}

function wertText(z) {
  if (z.textKey) return t(z.textKey);
  if (z.text) return z.text;
  const einheit = z.einheit ? (z.einheit === '″' ? '″' : ` ${z.einheit}`) : '';
  if (z.liste) return z.liste.map((x) => zahl(x, z.stellen)).join(' · ') + einheit;
  return zahl(z.v, z.stellen) + einheit;
}

/** Karte mit Überschrift und Wertepaaren. */
export const wertKarte = (b) => el('section', { class: 'karte' }, el('h3', {}, t(b.k)), b.info ? el('p', { class: 'leise' }, t(b.info)) : null,
  el('dl', {}, ...b.zeilen.map((z) => el('div', { class: z.unsicher ? 'unsicher' : '' }, el('dt', {}, t(z.k, z.vars), z.privat ? el('small', {}, t('privat')) : null), el('dd', {}, wertText(z))))));

// Alles, was der Scan geholt hat – auch das noch nicht Entschlüsselte.
function rohKarte(bloecke) {
  const byte = (b) => zahl((b ?? []).reduce((n, z) => n + z.split(' ').length - 1, 0));
  return el('details', { class: 'karte roh' }, el('summary', {}, t('roh')),
    el('p', { class: 'leise' }, t('roh_info', { x: byte(bloecke.akku), y: byte(bloecke.motor) })),
    ...['akku', 'motor'].filter((k) => bloecke[k]).flatMap((k) => [el('h4', {}, t(`b_${k}`)), el('pre', { tabindex: '0' }, bloecke[k].join('\n'))]));
}

/** Karte zum Speichern und Verschicken des Protokolls. quelle: { id, weg, ergebnis, mitschnitt } */
export function protokollKarte(quelle, vars, beispiel) {
  const feld = el('input', { id: 'radname', type: 'text', maxlength: '120', autocomplete: 'off', disabled: beispiel ? '' : null });
  return el('section', { class: 'karte protokoll' }, el('h3', {}, t('prot')), el('p', {}, t('prot_info', vars)),
    el('label', { for: 'radname' }, t('radname')), feld,
    el('div', { class: 'knoepfe' },
      knopf('haupt', t('mailen'), () => maile(quelle, vars, feld.value.trim()), beispiel),
      knopf('neben', t('speichern'), () => speichere(quelle, feld.value.trim()), beispiel)),
    el('p', { class: 'leise' }, beispiel ? t('bsp_aus') : t('senden', vars)));
}

function speichere({ id, weg, ergebnis, mitschnitt }, rad) {
  const datum = new Date().toISOString().slice(0, 10), name = `selfbike-${id}-${datum}.json`;
  const datei = {
    format: 'selfbike-marken/1', version: VERSION, marke: id, weg, datum, rad,
    werte: ergebnis?.bereiche.map((b) => ({ bereich: b.k, werte: b.zeilen.filter((z) => !z.privat).map(({ k, v, text, textKey, liste, einheit, vars: n, unsicher }) => ({ k, v, text: text ?? textKey, liste, einheit, n: n?.n, unsicher })) })) ?? null,
    hinweise: ergebnis?.hinweise, fehler: ergebnis?.fehler ?? null, bloecke: ergebnis?.bloecke ?? null, mitschnitt: mitschnitt.zeilen,
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(datei, null, 1)], { type: 'application/json' }));
  el('a', { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return name;
}

// Ein Browser darf einer E-Mail nichts selbst anhängen: Datei speichern, Mail vorbereiten, Rest macht der Nutzer.
function maile(quelle, vars, rad) {
  const d = speichere(quelle, rad), r = rad || '?';
  const kopf = `subject=${encodeURIComponent(t('mail_betreff', { ...vars, r }))}&body=${encodeURIComponent(t('mail_text', { ...vars, r, d }).replaceAll('\n', '\r\n'))}`;
  setTimeout(() => el('a', { href: `mailto:${ADRESSE}?${kopf}` }).click(), 600); // erst den Download anlaufen lassen
}

export function starteSeite(marke) {
  // Ein Zustand für die ganze Seite; bei Sprachwechsel wird daraus alles neu gezeichnet.
  // phase: bereit → verbindet → verbunden → liest → fertig (weiter verbunden) | fehler
  const LEER = { phase: 'bereit', prozent: 0, meldung: null, ergebnis: null, mitschnitt: null, beispiel: false, sitzung: null, ueberblick: null };
  let zustand = { weg: marke.wege[0], ...LEER };
  const setze = (neu) => { zustand = { ...zustand, ...neu }; zeichneLesen(); };
  const vars = { m: marke.name, a: ADRESSE };
  const beschaeftigt = () => zustand.phase === 'verbindet' || zustand.phase === 'liest';

  async function verbinde(beispiel) {
    if (beschaeftigt() || zustand.sitzung) return;
    const weg = zustand.weg;
    let leitung;
    try {
      leitung = beispiel ? weg.beispiel() : await weg.waehle();
    } catch { return setze({ meldung: 'st_abbr' }); } // Auswahlfenster geschlossen
    if (!leitung) return setze({ meldung: 'st_abbr' });
    const mitschnitt = new Mitschnitt();
    const sitzung = { leitung, leser: weg.leser(leitung, mitschnitt, zeigeFortschritt) };
    setze({ ...LEER, phase: 'verbindet', mitschnitt, beispiel });
    try {
      await leitung.oeffne(weg.verbindung);
      await sitzung.leser.verbinde();
      const ueberblick = await sitzung.leser.ueberblick?.() ?? null;
      // Kabel gezogen, während nichts läuft: gleich Bescheid geben.
      leitung.beiTrennung = () => { if (zustand.sitzung === sitzung && !beschaeftigt()) beende(new LeseFehler('st_weg')); };
      setze({ phase: 'verbunden', meldung: 'st_verbunden', sitzung, ueberblick });
    } catch (e) { await leitung.schliesse(); melde(e); }
  }

  async function scanne() {
    const { sitzung, mitschnitt, beispiel } = zustand;
    if (!sitzung || beschaeftigt()) return;
    mitschnitt.hinweis('Komplett-Scan');
    setze({ phase: 'liest', prozent: 0, meldung: null, ergebnis: null });
    try {
      const ergebnis = await sitzung.leser.scanne();
      setze({ phase: 'fertig', ergebnis, meldung: beispiel ? 'st_demo' : ergebnis.teilweise ? 'st_teil' : 'st_fertig' });
    } catch (e) { await beende(e); }
  }

  /** Verbindung schließen; mit Fehler bleibt der Mitschnitt zum Schicken stehen. */
  async function beende(fehler) {
    const { sitzung } = zustand;
    if (fehler) melde(fehler); else setze({ sitzung: null, phase: zustand.ergebnis ? 'fertig' : 'bereit', meldung: 'st_getrennt' });
    await sitzung?.leitung.schliesse();
  }

  function melde(e) {
    const bekannt = e instanceof LeseFehler;
    if (!bekannt) console.error(e);
    zustand.mitschnitt?.hinweis(`Abbruch: ${e.message}`);
    setze({ sitzung: null, phase: 'fehler', meldung: bekannt ? e.schluessel : 'st_keine' });
  }

  function zeigeFortschritt(p) {
    zustand = { ...zustand, prozent: p };
    const b = $('balken'); if (b) b.style.transform = `scaleX(${p / 100})`;
    const s = $('meldung'); if (s) s.textContent = t('st_lese', { n: p });
  }

  /* ---------- Lesen ---------- */
  function zeichneLesen() {
    const { weg, phase, meldung, prozent, sitzung, ergebnis } = zustand;
    const liest = phase === 'liest', fest = beschaeftigt(), kann = weg.moeglich();
    const wahl = marke.wege.length < 2 ? null : el('div', { class: 'wahl', role: 'group', 'aria-label': t('weg') },
      ...marke.wege.map((w) => el('button', { type: 'button', 'aria-pressed': String(w === weg), disabled: fest || sitzung ? '' : null, onclick: () => setze({ ...LEER, weg: w }) },
        el('b', {}, t(w.titel)), el('span', {}, t(w.info)))));
    const text = liest ? t('st_lese', { n: prozent }) : phase === 'verbindet' ? t('st_verb') : meldung ? t(meldung) : kann ? '' : t('k_browser');
    $('lesen').replaceChildren(...[
      wahl,
      el('ol', { class: 'schritte' }, ...[...weg.schritte, 'schritt_scan'].map((s) => el('li', {}, t(s)))),
      weg.warnung ? el('p', { class: 'warnung' }, t(weg.warnung)) : null,
      el('div', { class: 'knoepfe' }, ...(sitzung ? [
        knopf('haupt', t(ergebnis ? 'nochmal' : 'scan'), scanne, fest),
        knopf('neben', t('trennen'), () => beende(), fest),
      ] : [
        knopf('haupt', t('verbinden'), () => verbinde(false), fest || !kann),
        knopf('neben', t('beispiel'), () => verbinde(true), fest),
      ])),
      liest ? el('div', { class: 'spur' }, el('i', { id: 'balken', style: `transform:scaleX(${prozent / 100})` })) : null,
      el('p', { id: 'meldung', class: `meldung ${phase}`, role: 'status' }, text),
    ].filter(Boolean));
    zeichneErgebnis();
  }

  /* ---------- Ergebnis ---------- */
  function fehlerKarte(f) {
    const karte = el('section', { class: 'karte' }, el('h3', {}, t('fehler')));
    if (!f.gelesen) karte.append(el('p', { class: 'leise' }, t('f_nicht')));
    else if (!f.liste.length && !f.roh.length) karte.append(el('p', { class: 'gut' }, t('f_keine')));
    for (const x of f.liste) {
      const dazu = [t(x.art === 'alt' ? 'f_alt' : 'f_jetzt'), x.minuten === undefined ? null : t('f_zeit', { n: x.minuten }), x.tempo === undefined ? null : `${x.tempo} km/h`, x.umstaende && t('f_umst', x.umstaende)].filter(Boolean).join(' · ');
      karte.append(el('div', { class: 'fehler' }, el('b', {}, x.code), el('div', {}, el('p', {}, x.text ? t(x.text) : t('f_unb')), el('span', {}, dazu))));
    }
    if (f.roh.length) karte.append(el('p', { class: 'leise' }, t('f_roh', { n: f.roh.join(', ') })));
    return karte;
  }

  function zeichneErgebnis() {
    const { ergebnis, mitschnitt, phase, beispiel, ueberblick, sitzung } = zustand;
    const ziel = $('ergebnis');
    if (!ergebnis && sitzung && ueberblick) return ziel.replaceChildren(...ueberblick.filter((b) => b.zeilen.length).map(wertKarte));
    if (!mitschnitt || (!ergebnis && phase !== 'fehler')) return ziel.replaceChildren();
    const teile = [];
    if (ergebnis) {
      const bereiche = ergebnis.bereiche.filter((b) => b.zeilen.length);
      teile.push(fehlerKarte(ergebnis.fehler), ...bereiche.map(wertKarte));
      if (bereiche.some((b) => b.zeilen.some((z) => z.unsicher))) teile.push(el('p', { class: 'leise' }, t('unsicher')));
    }
    if (ergebnis?.bloecke.akku || ergebnis?.bloecke.motor) teile.push(rohKarte(ergebnis.bloecke));
    teile.push(protokollKarte({ id: marke.id, weg: zustand.weg.id, ergebnis, mitschnitt }, vars, beispiel));
    ziel.replaceChildren(...teile);
  }

  /* ---------- Feste Texte und Radliste ---------- */
  function zeichneRest() {
    for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t, vars);
    document.title = `${t('titel', vars)} – SelfBike`;
    const liste = (ziel, keys) => $(ziel).replaceChildren(...keys.map((k) => el('li', {}, t(k))));
    liste('geht', marke.geht); liste('gehtnicht', marke.gehtNicht);
    $('raeder').replaceChildren(...marke.raeder.map((r) => el('li', { class: r.stand },
      el('div', {}, el('b', {}, r.name ?? t(r.nameKey)), el('span', {}, [r.motor, r.jahr, r.infoKey && t(r.infoKey)].filter(Boolean).join(' · '))),
      el('em', {}, t(`s_${r.stand}`)))));
    $('quellen').replaceChildren(...marke.quellen.map(([name, url]) => el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, name))));
    zeichneLesen();
  }

  (async () => {
    const auswahl = $('lang');
    auswahl.append(...Object.entries(LANGS).map(([c, n]) => el('option', { value: c }, n)));
    await setzeSprache(erkenneSprache());
    auswahl.value = aktuelleSprache();
    auswahl.onchange = async () => { await setzeSprache(auswahl.value); zeichneRest(); };
    zeichneRest();
  })();
}
