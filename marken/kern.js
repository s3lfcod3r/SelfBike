// Gemeinsamer Unterbau der Marken-Testseiten (/yamaha/, /bafang/): Sprache, Mitschnitt, Leitungen.
// Bewusst getrennt von SelfBike (Bosch) – hier wird ausschließlich gelesen.

/* ---------- Sprache ---------- */
export const LANGS = {
  de: 'Deutsch', en: 'English', fr: 'Français', it: 'Italiano', es: 'Español', pt: 'Português',
  nl: 'Nederlands', pl: 'Polski', cs: 'Čeština', da: 'Dansk', sv: 'Svenska', fi: 'Suomi', hu: 'Magyar',
};
const STORE = 'selfbike-lang';
let texte = {};
let sprache = 'de';

export const aktuelleSprache = () => sprache;
export const t = (key, vars = {}) => (texte[key] ?? key).replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);
export const zahl = (v, stellen = 0) =>
  Number(v).toLocaleString(sprache, { minimumFractionDigits: stellen, maximumFractionDigits: stellen });

export function erkenneSprache() {
  try { const s = localStorage.getItem(STORE); if (LANGS[s]) return s; } catch { /* kein Speicher */ }
  const n = (navigator.language || 'de').slice(0, 2).toLowerCase();
  return LANGS[n] ? n : 'en';
}

/** mehr(code) liefert zusätzliche Texte einer Seite. */
export async function setzeSprache(code, mehr = async () => ({})) {
  const neu = LANGS[code] ? code : 'en';
  texte = { ...(await import(`./i18n/${neu}.js`)).default, ...await mehr(neu) };
  sprache = neu;
  document.documentElement.lang = neu;
  try { localStorage.setItem(STORE, neu); } catch { /* egal */ }
}

/* ---------- Kleine Helfer ---------- */
export const hex = (bytes) => Array.from(bytes, (b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
export const ascii = (bytes) => Array.from(bytes).filter((b) => b >= 32 && b < 127).map((b) => String.fromCharCode(b)).join('').trim();
export const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/** Fehler mit Textschlüssel, damit die Seite ihn in der gewählten Sprache zeigen kann. */
export class LeseFehler extends Error {
  constructor(schluessel, detail = '') { super(detail || schluessel); this.schluessel = schluessel; }
}

/* ---------- Mitschnitt ---------- */
const MAX_EINTRAEGE = 5000;

export class Mitschnitt {
  constructor() { this.start = performance.now(); this.zeilen = []; }
  /** maske: Positionen im Rahmen, die nicht in die Datei dürfen (Seriennummern samt Prüfsumme). */
  notiere(richtung, bytes, maske = null) {
    if (this.zeilen.length >= MAX_EINTRAEGE) return;
    const teile = Array.from(bytes, (b, i) => (maske?.has(i) ? '**' : b.toString(16).toUpperCase().padStart(2, '0')));
    this.zeilen.push(`${String(Math.round(performance.now() - this.start)).padStart(6)} ${richtung} ${teile.join(' ')}`);
  }
  hinweis(text) {
    if (this.zeilen.length < MAX_EINTRAEGE) this.zeilen.push(`${String(Math.round(performance.now() - this.start)).padStart(6)} -- ${text}`);
  }
}

/* ---------- Leitungen ---------- */
/** Empfangspuffer mit Warten; echte Leitung und Beispiel-Rad erben davon. */
export class Leitung {
  constructor() { this.puffer = []; this.wecker = null; this.weg = false; }
  _rein(bytes) { this.puffer.push(...bytes); this.wecker?.(); }
  _getrennt() { this.weg = true; this.wecker?.(); this.beiTrennung?.(); }
  leeren() { this.puffer.length = 0; }
  /** pruefe(puffer) → null (mehr Daten nötig) oder { len, wert }. wert === undefined heißt: verwerfen und weiter. */
  async warte(pruefe, ms) {
    const ende = performance.now() + ms;
    for (;;) {
      if (this.weg) throw new LeseFehler('st_weg');
      const r = pruefe(this.puffer);
      if (r) {
        this.puffer.splice(0, r.len);
        if (r.wert !== undefined) return r.wert;
        continue;
      }
      const rest = ende - performance.now();
      if (rest <= 0) return null;
      await new Promise((ok) => {
        const uhr = setTimeout(ok, rest);
        this.wecker = () => { clearTimeout(uhr); ok(); };
      });
      this.wecker = null;
    }
  }
}

/** Web Serial (Chrome/Edge am Computer). */
export class SerielleLeitung extends Leitung {
  static moeglich() { return 'serial' in navigator; }
  constructor(port) { super(); this.port = port; this.offen = false; }

  async oeffne(einstellungen) {
    try { await this.port.open(einstellungen); } catch (e) { throw new LeseFehler('st_offen', String(e)); }
    this.offen = true;
    try { await this.port.setSignals({ requestToSend: true, dataTerminalReady: true }); } catch { /* nicht jeder Adapter kann das */ }
    this.pumpe = this._lies();
  }

  async _lies() {
    while (this.offen && this.port.readable) {
      this.leser = this.port.readable.getReader();
      try {
        for (;;) {
          const { value, done } = await this.leser.read();
          if (done) break;
          this._rein(value);
        }
      } catch { /* Paritäts-/Rahmenfehler: neuen Leser holen; bei abgezogenem Kabel ist readable null */ }
      finally { this.leser.releaseLock(); }
    }
    if (this.offen) this._getrennt();
  }

  async schreibe(bytes) {
    if (this.weg || !this.port.writable) throw new LeseFehler('st_weg');
    const w = this.port.writable.getWriter();
    try { await w.write(Uint8Array.from(bytes)); } catch { throw new LeseFehler('st_weg'); } finally { w.releaseLock(); }
  }

  async schliesse() {
    if (!this.offen) return;
    this.offen = false;
    try { await this.leser?.cancel(); await this.pumpe; await this.port.close(); } catch { /* schon weg */ }
  }
}
