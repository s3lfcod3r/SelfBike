// Leser für E-Scooter verschiedener Marken. Ausschließlich lesen: Jede Klasse hat ihre eigene
// Erlaubnisliste (erlaubt()), alles andere wird nicht gesendet. Quellen der Protokolle: siehe seite.js.
import { LeseFehler, ascii } from '../marken/kern.js';
import { DIENST, MarkenLeser } from './verbindung.js';
import { NinebotKrypto, aesBlock, aesSchluessel } from './ninebot-krypto.js';

/* ---------- Bewertung ----------
   In Deutschland gelten 20 km/h. Bis 22 km/h kann Messtoleranz sein, darüber fällt der Wert auf.
   Ein Treffer ist ein Grund zum Nachfragen, kein Beweis. */
const TOLERANZ = 22;
const zeile = (k, v, mehr = {}) => (v === null || v === undefined || Number.isNaN(v) ? null : { k, v, ...mehr });
const text = (k, t, mehr = {}) => (t ? { k, text: t, ...mehr } : null);
const tempoHinweis = (v) => (v > TOLERANZ && v <= 120 ? [{ k: 'h_tempo', vars: { n: Math.round(v) } }] : []);

function ergebnis({ scooter = [], akku = [], fahr = [], hinweise = [], pruefbar = false, code = null, bloecke = {}, teilweise = false }) {
  return {
    bereiche: [{ k: 'b_scooter', zeilen: scooter.filter(Boolean) }, { k: 'b_akku', zeilen: akku.filter(Boolean) }, { k: 'b_fahr', zeilen: fahr.filter(Boolean) }],
    hinweise, pruefbar, bloecke, teilweise,
    fehler: { gelesen: code !== null, liste: code ? [{ code: String(code), text: null, art: 'jetzt' }] : [], roh: [] },
  };
}

const le16 = (d, o = 0) => d[o] | (d[o + 1] << 8), be16 = (d, o = 0) => (d[o] << 8) | d[o + 1];
const s8 = (b) => (b << 24) >> 24;
const summe = (d) => d.reduce((a, b) => a + b, 0);
/** Rahmen mit festem Anfang aus dem Puffer holen; laenge(p) → Gesamtlänge oder 0 (noch unbekannt). */
const schneide = (anfang, laenge, gueltig) => (p) => {
  if (!p.length) return null;
  const i = p.findIndex((b, n) => anfang.some((a) => a.every((x, j) => p[n + j] === undefined || p[n + j] === x)));
  if (i < 0) return { len: p.length };
  if (i > 0) return { len: i };
  const n = laenge(p);
  if (!n || p.length < n) return null;
  const r = p.slice(0, n);
  return gueltig(r) ? { len: n, wert: r } : { len: 1 };
};
function crc16(d) {
  let c = 0xFFFF;
  for (const b of d) { c ^= b; for (let i = 0; i < 8; i++) c = c & 1 ? (c >> 1) ^ 0xA001 : c >> 1; }
  return [c & 255, c >> 8];
}
const mitCrc = (d) => [...d, ...crc16(d)];
const maskeAb = (n, laenge) => new Set(Array.from({ length: Math.max(0, laenge - n) }, (_, i) => i + n));

/* ================= Segway-Ninebot ================= */
// Vierter Buchstabe der Seriennummer = Ausführung. true: deutsche 20-km/h-Version, false: andere Länder.
const NB_REIHE = { N2G: 'E-Serie', N4G: 'Max G30', N5G: 'F-Serie', N4Y: 'Seat Mó', NTG: 'Audi EKS', N6G: 'ES3 Plus', '1TE': 'E3', '1CG': 'Max G3' };
const NB_VERSION = {
  N2G: { D: ['E22', false], G: ['E22E', false], I: ['E22D', true], V: ['E25', false], Y: ['E25D', true], X: ['E25E', false], Z: ['E25A', false], R: ['E45D', true], O: ['E45E', false], M: ['E45E', false], Q: ['E45', false] },
  N4G: { S: ['G30P', false], C: ['G30', false], E: ['G30D', true], P: ['G30E', false], N: ['G30LP', false], A: ['G30LE', false], O: ['G30LE', false], M: ['G30LD', true], T: ['G30M', false], 1: ['Audi EKS', true] },
  N5G: { A: ['F20', false], B: ['F20D', true], C: ['F30', false], D: ['F30D', true], E: ['F40', false], F: ['F40E', false], G: ['F40D', true], H: ['F60', false], M: ['F60A', false], N: ['F25', false], O: ['F20A', false], Q: ['F30E', false], R: ['F40A', false], V: ['F40', false], W: ['F25E', false] },
  N4Y: { C: ['Seat Mó', true] }, NTG: { 1: ['Audi EKS', true] },
};
export function ninebotModell(sn) {
  const v = NB_VERSION[sn.slice(0, 3)]?.[sn[3]];
  return { modell: v?.[0] ?? NB_REIHE[sn.slice(0, 3)] ?? '', deutsch: v ? v[1] : null };
}
const NB = { pc: 0x3D, regler: 0x20, funk: 0x21, akku: 0x22, lesen: 1, antwort: 4, start: 0x5B, ping: 0x5C, paar: 0x5D };
const nbKlar = (r) => { const s = ~summe(r.slice(2, -2)) & 0xFFFF; return r.at(-2) === (s & 255) && r.at(-1) === s >> 8; };
const version = (v) => (v ? `${v >> 8}.${(v >> 4) & 15}.${v & 15}` : '');

export class NinebotLeser extends MarkenLeser {
  marke = 'Segway-Ninebot';
  erlaubt(r) {
    if (r[0] !== 0x5A || r[1] !== 0xA5 || r[3] !== NB.pc || r[2] !== r.length - 7) return false;
    if (r[5] === NB.lesen) return (r[4] === NB.regler || r[4] === NB.akku) && r.length === 8;
    return r[4] === NB.funk && r[6] === 0 && [NB.start, NB.ping, NB.paar].includes(r[5]); // Anmeldung, ändert nichts am Scooter
  }

  async verbinde() {
    this.krypto = await NinebotKrypto.neu(this.ble.name);
    await this.hoere(DIENST.nordic, 3);
    // Alte Scooter sprechen unverschlüsselt, neue antworten darauf nicht.
    let start = null;
    for (const klar of [true, false]) {
      this.klar = klar;
      start = await this._frage(NB.funk, NB.start, 0, [], klar ? 2500 : 5000);
      if (start) break;
    }
    if (!start || start.length < 7 + 30) throw new LeseFehler('st_keine');
    const geraet = start.slice(7, 23), sn = start.slice(23, 37);
    this.sn = ascii(sn);
    if (this.klar) { await this._frage(NB.funk, NB.paar, 0, sn, 1500); return; }
    await this.krypto.setzeGeraet(geraet);
    const app = Array.from(crypto.getRandomValues(new Uint8Array(16)));
    let r = await this._frage(NB.funk, NB.ping, 0, app, 1500);
    if (r?.[6] !== 1) {
      this.frage?.('taste');
      const ende = performance.now() + 60000;
      do {
        if (performance.now() > ende) throw new LeseFehler('st_taste');
        r = await this._frage(NB.funk, NB.paar, 0, sn, 1000, [NB.ping, NB.paar]);
      } while (r?.[6] !== 1);
      if (r[5] === NB.paar) return;
    }
    await this.krypto.setzeApp(app);
    await this._frage(NB.funk, NB.paar, 0, sn, 1500);
  }

  _rahmen = (p) => schneide([[0x5A, 0xA5]], (q) => (q.length > 2 ? q[2] + (this.klar ? 9 : 13) : 0), (r) => !this.klar || nbKlar(r))(p);

  async _frage(ziel, befehl, stelle, daten, ms, erwartet = [befehl === NB.lesen ? NB.antwort : befehl]) {
    const klar = [0x5A, 0xA5, daten.length, NB.pc, ziel, befehl, stelle, ...daten];
    const p = ~summe(klar.slice(2)) & 0xFFFF;
    const geheim = befehl !== NB.lesen;
    await this.sende(2, this.klar ? [...klar, p & 255, p >> 8] : await this.krypto.verschluessele(klar), { klar, maske: geheim ? maskeAb(7, klar.length) : null });
    const ende = performance.now() + ms;
    while (performance.now() < ende) {
      if (this.ble.weg) throw new LeseFehler('st_weg');
      const roh = await this.strom.warte(this._rahmen, ende - performance.now());
      if (!roh) break;
      const r = this.klar ? roh.slice(0, -2) : await this.krypto.entschluessele(roh);
      const passt = erwartet.includes(r[5]) && (befehl !== NB.lesen || (r[6] === stelle && r[3] === ziel));
      this.log.notiere('<', r, geheim || !passt ? maskeAb(7, r.length) : null);
      if (passt) return r;
    }
    return null;
  }
  async _wert(ziel, stelle) {
    const r = await this._frage(ziel, NB.lesen, stelle, [2], 900) ?? await this._frage(ziel, NB.lesen, stelle, [2], 900);
    this._n = (this._n ?? 0) + 1; this.fortschritt(Math.min(99, Math.round(this._n / 22 * 100)));
    return r && r.length >= 9 ? le16(r, 7) : null; // Fehlende Werte sind normal: Nicht jedes Modell kennt alle.
  }

  async scanne() {
    this._n = 0;
    const c = {}, a = {};
    for (const s of [0x1A, 0x1B, 0x1D, 0x29, 0x2A, 0x34, 0x35, 0x3E, 0x68, 0x72, 0x73, 0x74]) c[s] = await this._wert(NB.regler, s);
    for (const s of [0x17, 0x18, 0x31, 0x32, 0x34, 0x35, 0x3B]) a[s] = await this._wert(NB.akku, s);
    if (Object.values(c).every((v) => v === null)) throw new LeseFehler('st_keine');
    this.fortschritt(100);
    const { modell, deutsch } = ninebotModell(this.sn), lang = (lo, hi) => (lo === null || hi === null ? null : lo + hi * 65536);
    const tempo = (v) => (v !== null && v > 0 && v <= 1200 ? v / 10 : null);
    const grenzen = [0x73, 0x74, 0x72].map((s) => tempo(c[s]));
    return ergebnis({
      scooter: [
        text('v_modell', modell), text('v_ausf', null), { k: 'v_ausf', textKey: deutsch === null ? 'a_offen' : deutsch ? 'a_de' : 'a_ausland' },
        text('v_serie', this.sn, { privat: true }), text('v_sw', version(c[0x1A])), text('v_funk', version(c[0x68])),
        zeile('v_tempo', grenzen[0], { einheit: 'km/h', unsicher: true }), zeile('v_tempo2', grenzen[1], { einheit: 'km/h', unsicher: true }), zeile('v_tempo3', grenzen[2], { einheit: 'km/h', unsicher: true }),
        zeile('v_temp', c[0x3E] === null ? null : c[0x3E] / 10, { einheit: '°C' }),
      ],
      akku: [
        zeile('v_soc', a[0x32], { einheit: '%' }), zeile('v_soh', a[0x3B], { einheit: '%' }), zeile('v_spannung', a[0x34] === null ? null : a[0x34] / 100, { einheit: 'V', stellen: 1 }),
        zeile('v_temp', a[0x35] === null ? null : (a[0x35] & 255) - 20, { einheit: '°C' }), zeile('v_kap', a[0x18], { einheit: 'mAh' }), zeile('v_rest', a[0x31], { einheit: 'mAh' }), text('v_sw', version(a[0x17])),
      ],
      fahr: [zeile('v_km', lang(c[0x29], c[0x2A]) === null ? null : lang(c[0x29], c[0x2A]) / 1000, { einheit: 'km' }), zeile('v_fahrzeit', lang(c[0x34], c[0x35]) === null ? null : lang(c[0x34], c[0x35]) / 3600, { einheit: 'h' })],
      hinweise: [...(deutsch === false ? [{ k: 'h_ausland', vars: { n: modell } }] : []), ...tempoHinweis(grenzen[0] ?? 0)],
      pruefbar: deutsch !== null || grenzen[0] !== null, code: c[0x1B],
    });
  }
}

/* ================= Xiaomi (nur alter M365 ohne Verschlüsselung) ================= */
export class XiaomiLeser extends MarkenLeser {
  marke = 'Xiaomi';
  // [Ziel, Stelle, Anzahl]
  static STELLEN = [[0x20, 0x10, 14], [0x20, 0x1A, 2], [0x20, 0xB7, 4], [0x20, 0xB0, 2], [0x22, 0x32, 2], [0x22, 0x34, 2], [0x22, 0x3B, 2]];
  erlaubt(r) { return r.length === 9 && r[0] === 0x55 && r[1] === 0xAA && r[2] === 3 && r[4] === 1 && XiaomiLeser.STELLEN.some(([z, s, n]) => r[3] === z && r[5] === s && r[6] === n); }
  static rahmen = schneide([[0x55, 0xAA]], (p) => (p.length > 2 ? p[2] + 6 : 0), (r) => { const s = summe(r.slice(2, -2)) ^ 0xFFFF; return r.at(-2) === (s & 255) && r.at(-1) === ((s >> 8) & 255); });
  async _lies([ziel, stelle, anzahl]) {
    const k = [3, ziel, 1, stelle, anzahl], s = summe(k) ^ 0xFFFF;
    await this.sende(2, [0x55, 0xAA, ...k, s & 255, (s >> 8) & 255]);
    let d = null;
    await this.sammle(XiaomiLeser.rahmen, (r) => {
      const passt = r[5] === stelle && r[3] === ziel + 3;
      this.log.notiere('<', r, stelle === 0x10 || !passt ? maskeAb(6, r.length) : null);
      if (passt) d = r.slice(6, -2);
    }, 900, () => d);
    return d;
  }
  async verbinde() {
    await this.hoere(DIENST.nordic, 3);
    this.sn = await this._lies(XiaomiLeser.STELLEN[0]) ?? await this._lies(XiaomiLeser.STELLEN[0]);
    // Neuere Xiaomi verlangen eine Kopplung, die den Scooter aus der App des Besitzers wirft → machen wir nicht.
    if (!this.sn) throw new LeseFehler('st_xiaomi');
  }
  async scanne() {
    const w = [];
    for (const s of XiaomiLeser.STELLEN.slice(1)) { w.push(await this._lies(s)); this.fortschritt(w.length * 16); }
    const [sw, km, fehler, soc, volt, soh] = w;
    return ergebnis({
      scooter: [text('v_modell', 'M365'), text('v_serie', ascii(this.sn), { privat: true }), text('v_sw', sw && version(le16(sw)))],
      akku: [zeile('v_soc', soc && le16(soc), { einheit: '%' }), zeile('v_soh', soh && le16(soh), { einheit: '%' }), zeile('v_spannung', volt && le16(volt) / 100, { einheit: 'V', stellen: 1 })],
      fahr: [zeile('v_km', km && km.length >= 4 ? (le16(km) + le16(km, 2) * 65536) / 1000 : null, { einheit: 'km' })],
      code: fehler ? le16(fehler) : null, teilweise: w.some((x) => !x),
    });
  }
}

/* ================= Navee ================= */
export class NaveeLeser extends MarkenLeser {
  marke = 'Navee';
  static BEFEHLE = [0x74, 0x73, 0x70, 0x72];
  static anfrage(b) { const r = [0x55, 0xAA, 0, b]; return [...r, summe(r) & 255, 0xFE, 0xFD]; }
  erlaubt(r) { return NaveeLeser.BEFEHLE.some((b) => NaveeLeser.anfrage(b).join() === r.join()); }
  static rahmen = schneide([[0x55, 0xAA]], (p) => (p.length > 4 ? p[4] + 8 : 0), (r) => (summe(r.slice(0, -3)) & 255) === r.at(-3));
  async _lies(b) {
    for (let v = 0; v < 2; v++) {
      await this.sende(0xB002, NaveeLeser.anfrage(b));
      let d = null;
      await this.sammle(NaveeLeser.rahmen, (r) => {
        // In der Kennung bleiben nur Modellnummer (bis Stelle 5) und Region (8–9) sichtbar.
        const m = r[3] === 0x74 ? new Set([...maskeAb(6, r.length - 2)].filter((i) => i > 10 && i !== 14 && i !== 15)) : null;
        this.log.notiere('<', r, m);
        if (r[3] === b && r[5] === 0) d = r.slice(6, -3);
      }, 1200, () => d);
      if (d) return d;
    }
    return null;
  }
  async verbinde() {
    await this.hoere(DIENST.navee, 0xB003);
    this.kennung = await this._lies(0x74);
    if (!this.kennung) throw new LeseFehler('st_keine');
  }
  async scanne() {
    const [sw, werte, akku] = [await this._lies(0x73), await this._lies(0x70), await this._lies(0x72)];
    const sn = ascii(this.kennung), region = /^[A-Z]{2}$/.test(sn.slice(8, 10)) ? sn.slice(8, 10) : '';
    const strecke = sw && Array.from({ length: Math.floor(sw.length / 4) }, (_, i) => ascii(sw.slice(i * 4, i * 4 + 4))).filter((t) => t.length === 4);
    const grenze = werte?.[20] & 0x80 ? werte[20] & 0x7F : null;
    return ergebnis({
      scooter: [text('v_typ', sn.match(/\d{4}/)?.[0]), text('v_region', region), text('v_serie', sn, { privat: true }), text('v_sw', strecke?.join(' · ')), zeile('v_tempo', grenze, { einheit: 'km/h', unsicher: true })],
      akku: akku ? [zeile('v_soc', akku[1], { einheit: '%' }), zeile('v_soh', akku[10], { einheit: '%' }), zeile('v_spannung', (le16(akku, 2) + le16(akku, 4) * 65536) / 1000, { einheit: 'V', stellen: 1 }), zeile('v_temp', s8(akku[11]), { einheit: '°C' }), zeile('v_zyklen', le16(akku, 13))] : [],
      hinweise: [...(region && region !== 'DE' ? [{ k: 'h_region', vars: { n: region } }] : []), ...tempoHinweis(grenze ?? 0)],
      pruefbar: !!region || grenze !== null, teilweise: !sw || !werte || !akku,
    });
  }
}

/* ================= SoFlow ================= */
export class SoflowLeser extends MarkenLeser {
  marke = 'SoFlow';
  static NACHFRAGE = [0xD7, 5, 0x1D, 0, 0x22]; // „Schick mir die aktuellen Werte“
  static SCHLUESSEL = [0x30, 0x57, 0x2F, 0x52, 0x36, 0x4B, 0x3F, 0x47, 0x30, 0x50, 0x41, 0x58, 0x11, 0x63, 0x2D, 0x2B];
  erlaubt(r) { return r.join() === SoflowLeser.NACHFRAGE.join(); }
  static rahmen = schneide([[0xD7], [0xD5]], (p) => (p.length > 1 ? Math.max(5, p[1]) : 0), (r) => (summe(r.slice(1, -1)) & 255) === r.at(-1));
  async _hoerZu(ms) {
    await this.sammle(SoflowLeser.rahmen, (r) => { this.log.notiere('<', r); if (r[2] === 0x1D && r.length >= 12) this.live = r; if (r[2] === 0x2D && r.length >= 11) this.mehr = r; }, ms, () => this.live);
  }
  /** Manche Modelle nehmen die Frage nur verschlüsselt an. */
  async _frageNach() {
    const klar = SoflowLeser.NACHFRAGE;
    await this.sende(2, this.verschluesselt ? await aesBlock(await aesSchluessel(SoflowLeser.SCHLUESSEL), [...klar, ...new Array(11).fill(0)]) : klar, { klar });
  }
  async verbinde() {
    const d = this.ble.hat(DIENST.soflowKm) ? DIENST.soflowKm : DIENST.nordic;
    await this.hoere(d, 3);
    await this._hoerZu(1500);
    if (!this.live) { await this._frageNach(); await this._hoerZu(1500); }
    if (!this.live) { this.verschluesselt = true; await this._frageNach(); await this._hoerZu(2500); }
    if (!this.live) throw new LeseFehler('st_keine');
  }
  async scanne() {
    this.live = null;
    await this._hoerZu(1500);
    if (!this.live) { await this._frageNach(); await this._hoerZu(2500); }
    if (!this.live) throw new LeseFehler('st_keine');
    this.fortschritt(100);
    const b = this.live.slice(0, -1), so4 = /^SFSO4(?!UL)/i.test(this.ble.name) && b.length < 23, v = (x) => `${x >> 4}.${x & 15}`;
    const w = so4 && b.length >= 20 ? { sw: v(b[12]), km: be16(b, 17), soc: b[19], fehler: b[11] & 63 }
      : b.length >= 23 ? { sw: v(b[15]), km: be16(b, 20), soc: b[22], fehler: b[11] & 63 }
        : this.mehr ? { sw: v(this.mehr[4]), km: be16(this.mehr, 8) } : {};
    return ergebnis({
      scooter: [text('v_sw', w.sw)], akku: [zeile('v_soc', w.soc, { einheit: '%' }), zeile('v_spannung', be16(b, 7) / 10, { einheit: 'V', stellen: 1 })],
      fahr: [zeile('v_km', w.km, { einheit: 'km' })], code: w.fehler ?? null,
    });
  }
}

/* ================= ePowerFun, Streetbooster, Hiboy (gleicher Unterbau von ZYD/Hobbywing) ================= */
export class ZydLeser extends MarkenLeser {
  static HALLO = [0xA5, 0x02, 0xFD, 0x5A];
  static TEMPO = mitCrc([1, 3, 0, 0x20, 0, 1]); // Register 32 lesen: Tempogrenze
  get marke() { const n = this.ble.name; return /^(epf|epower|hw_)/i.test(n) ? 'ePowerFun' : /street|booster/i.test(n) ? 'Streetbooster' : /hiboy/i.test(n) ? 'Hiboy' : 'ePowerFun / Streetbooster / Hiboy'; }
  erlaubt(r) { return [ZydLeser.HALLO, ZydLeser.TEMPO].some((x) => x.join() === r.join()); }
  static rahmen = schneide([[0xAB], [0xAF], [1, 3]], (p) => (p.length < 3 ? 0 : p[0] === 1 ? p[2] + 5 : Math.max(5, p[2])), (r) => crc16(r.slice(0, -2)).every((x, i) => x === r.at(i - 2)));
  async _runde(ms) {
    const ende = performance.now() + ms;
    while (performance.now() < ende && !(this.live && this.grenze !== undefined)) {
      await this.sende(0xF1F1, ZydLeser.HALLO);
      if (this.live && this.grenze === undefined && (this.versuche = (this.versuche ?? 0) + 1) <= 4) await this.sende(0xF1F1, ZydLeser.TEMPO);
      await this.sammle(ZydLeser.rahmen, (r) => {
        this.log.notiere('<', r);
        if (r[0] === 1) this.grenze = be16(r, 3) / 10;
        else if (r.length >= 23 && r[3] !== 0xFF) { if (summe(r.slice(4, 21))) this.live = r; }
      }, 600);
      if (this.versuche > 4) break;
    }
  }
  async verbinde() {
    await this.hoere(DIENST.zyd, 0xF1F2);
    await this._runde(3500);
    if (!this.live && this.grenze === undefined && this.ble.hat(DIENST.zydText) && this.frage) await this._pin();
    if (!this.live && this.grenze === undefined) await this._runde(3000);
    if (!this.live && this.grenze === undefined) throw new LeseFehler('st_keine');
  }
  /** Die PIN gibt der Besitzer selbst ein. Sie wird nie geraten und nie mitgeschrieben. */
  async _pin() {
    const pin = await this.frage('pin');
    if (!/^\d{6}$/.test(pin ?? '')) throw new LeseFehler('st_pin');
    let antwort = '';
    await this.ble.abonniere(DIENST.zydText, 0xF2F2, (b) => { antwort += ascii(b); });
    this.log.hinweis('PIN gesendet');
    await this.ble.schreibe(DIENST.zydText, 0xF2F1, [...`AT+PWD[${pin}]`].map((c) => c.charCodeAt(0)));
    await this.pause(1200);
    if (/PWD:N/.test(antwort)) throw new LeseFehler('st_pin');
  }
  async scanne() {
    this.live = null; this.grenze = undefined; this.versuche = 0;
    await this._runde(6000);
    if (!this.live && this.grenze === undefined) throw new LeseFehler('st_keine');
    this.fortschritt(100);
    const b = this.live, g = this.grenze > 0 && this.grenze <= 120 ? this.grenze : null;
    return ergebnis({
      scooter: [zeile('v_tempo', g, { einheit: 'km/h', unsicher: true }), b && zeile('v_ctemp', s8(b[14]), { einheit: '°C' })],
      akku: b ? [zeile('v_soc', b[5], { einheit: '%' }), zeile('v_spannung', be16(b, 10) / 10, { einheit: 'V', stellen: 1 })] : [],
      fahr: b ? [zeile('v_km', ((b[18] << 16) | (b[19] << 8) | b[20]) / 10, { einheit: 'km' }), zeile('v_trip', be16(b, 16) / 10, { einheit: 'km', stellen: 1 })] : [],
      hinweise: tempoHinweis(g ?? 0), pruefbar: g !== null, teilweise: !b || g === null,
    });
  }
}

/* ================= iScooter / KCQ: sendet alles von allein ================= */
export class KcqLeser extends MarkenLeser {
  marke = 'iScooter / KCQ';
  erlaubt() { return false; } // hier reicht Zuhören
  static rahmen = schneide([[0xAA, 0x55], [0xAA, 0x56], [0xAA, 0x57]], () => 16, (r) => r[15] === 0x5D && r.slice(2, 14).reduce((a, b) => a ^ b, 0) === r[14]);
  async _hoerZu(ms) {
    this.r = {};
    await this.sammle(KcqLeser.rahmen, (r) => { if (this.r[r[1]]?.join() !== r.join()) this.log.notiere('<', r); this.r[r[1]] = r; }, ms, () => this.r[0x55] && this.r[0x56]);
  }
  async verbinde() { await this.hoere(DIENST.kcq, 0xFFF7); await this._hoerZu(3000); if (!this.r[0x55] && !this.r[0x56]) throw new LeseFehler('st_keine'); }
  async scanne() {
    await this._hoerZu(8000);
    const l = this.r[0x55], g = this.r[0x56];
    if (!l && !g) throw new LeseFehler('st_keine');
    this.fortschritt(100);
    const stufen = g ? [g[5], g[6], g[7]].filter((v) => v > 0 && v <= 120) : [], max = Math.max(0, ...stufen);
    return ergebnis({
      scooter: [stufen.length ? { k: 'v_tempostufen', liste: stufen, einheit: 'km/h', stellen: 0 } : null],
      akku: l ? [zeile('v_soc', l[8], { einheit: '%' })] : [], fahr: l ? [zeile('v_km', le16(l, 4) / 100, { einheit: 'km', unsicher: true })] : [],
      hinweise: tempoHinweis(max), pruefbar: stufen.length > 0, code: l ? l[9] : null, teilweise: !l || !g,
    });
  }
}

export class Ix4Leser extends MarkenLeser {
  marke = 'iScooter';
  static BEREICH = [0x1A, 0xA1, 0x62, 1, 0, ...crc16([0x62, 1, 0]), 0x1F, 0xF1]; // einstellbaren Bereich lesen
  erlaubt(r) { return r.join() === Ix4Leser.BEREICH.join(); }
  static rahmen = schneide([[0x1A, 0xA1]], (p) => (p.length > 4 ? p[4] + 9 : 0), (r) => r.at(-2) === 0x1F && r.at(-1) === 0xF1);
  async _hoerZu(ms) {
    await this.sammle(Ix4Leser.rahmen, (r) => {
      if (this.r[r[2]]?.join() !== r.join()) this.log.notiere('<', r, r[2] === 0x61 ? maskeAb(5, r.length) : null);
      this.r[r[2]] = r;
    }, ms, () => this.r[0x20] && this.r[0x21] && this.r[0x62]);
  }
  async verbinde() { this.r = {}; await this.hoere(DIENST.ix4, 0xFF61); await this._hoerZu(1500); if (!this.r[0x20] && !this.r[0x21]) throw new LeseFehler('st_keine'); }
  async scanne() {
    this.r = {};
    await this.sende(0xFF62, Ix4Leser.BEREICH);
    await this._hoerZu(3000);
    const a = this.r[0x20], m = this.r[0x21], b = this.r[0x62];
    if (!a && !m) throw new LeseFehler('st_keine');
    this.fortschritt(100);
    const g = a?.[12] || null;
    return ergebnis({
      scooter: [zeile('v_tempo', g, { einheit: 'km/h' }), zeile('v_tempomax', b && b.length >= 11 ? b[6] : null, { einheit: 'km/h' }), text('v_region', a?.[20] === 2 ? 'EU' : ''), m && zeile('v_mtemp', m[19], { einheit: '°C' })],
      akku: [a && zeile('v_soc', a[8], { einheit: '%' }), m && zeile('v_spannung', le16(m, 7) / 100, { einheit: 'V', stellen: 1 })],
      fahr: [m && zeile('v_km', le16(m, 13), { einheit: 'km' })], hinweise: tempoHinweis(g ?? 0), pruefbar: g !== null, teilweise: !a || !m,
    });
  }
}

/* ================= Alle anderen: nur die genormten Bluetooth-Angaben ================= */
export class StandardLeser extends MarkenLeser {
  marke = '';
  erlaubt() { return false; }
  async verbinde() { /* nichts anzumelden */ }
  async scanne() {
    const lies = async (dienst, nr) => { if (!this.ble.hat(dienst)) return ''; const d = await this.ble.lies(dienst, nr); if (d) this.log.notiere('<', d); return d; };
    const t = async (nr) => ascii(await lies(DIENST.info, nr) || []);
    const [hersteller, modell, sw, sw2, hw] = [await t(0x2A29), await t(0x2A24), await t(0x2A28), await t(0x2A26), await t(0x2A27)];
    const soc = await lies(DIENST.akku, 0x2A19);
    this.fortschritt(100);
    const dienste = [...this.ble.dienste.keys()];
    dienste.forEach((d) => this.log.hinweis(`Dienst ${d}`));
    return ergebnis({ scooter: [text('v_hersteller', hersteller), text('v_modell', modell), text('v_sw', sw || sw2), text('v_hw', hw)], akku: [zeile('v_soc', soc ? soc[0] : null, { einheit: '%' })] });
  }
}

/** Marke anhand der angebotenen Dienste und des Namens erkennen. */
export function erkenne(ble) {
  if (ble.hat(DIENST.navee)) return NaveeLeser;
  if (ble.hat(DIENST.zyd)) return ZydLeser;
  if (ble.hat(DIENST.soflowKm)) return SoflowLeser;
  if (ble.hat(DIENST.ix4)) return Ix4Leser;
  if (ble.hat(DIENST.nordic)) return /^SFS|soflow/i.test(ble.name) ? SoflowLeser : /^mi ?scooter|xiaomi/i.test(ble.name) ? XiaomiLeser : NinebotLeser;
  if (ble.hat(DIENST.kcq)) return KcqLeser;
  return StandardLeser;
}
