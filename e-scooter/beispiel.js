// Simulierte Scooter für „Beispiel ansehen“ und den Selbsttest. Sie antworten im echten Format der Marke,
// der echte Leser läuft dahinter. Alle Werte erfunden.
import { DIENST } from './verbindung.js';
import { NinebotKrypto } from './ninebot-krypto.js';

const z = (s) => [...s].map((c) => c.charCodeAt(0)), le = (v) => [v & 255, (v >> 8) & 255], be = (v) => [(v >> 8) & 255, v & 255];
const summe = (d) => d.reduce((a, b) => a + b, 0);
function crc(d) { let c = 0xFFFF; for (const b of d) { c ^= b; for (let i = 0; i < 8; i++) c = c & 1 ? (c >> 1) ^ 0xA001 : c >> 1; } return le(c); }

class Attrappe {
  constructor(name, dienste) { this.name = name; this.dienste = new Map(dienste.map((d) => [d, {}])); this.hoerer = {}; this.gesendet = []; }
  hat(d) { return this.dienste.has(d); }
  async oeffne() { this.uhr = setInterval(() => this.takt?.(), 150); }
  async schliesse() { clearInterval(this.uhr); }
  async abonniere(d, nr, cb) { this.hoerer[nr] = cb; }
  async lies() { return null; }
  async schreibe(d, nr, b) { this.gesendet.push([nr, ...b]); setTimeout(() => this.antworte?.(Array.from(b), nr), 3); }
  /** In 20er-Häppchen, wie echtes Bluetooth. */
  melde(nr, b) { for (let i = 0; i < b.length; i += 20) this.hoerer[nr]?.(b.slice(i, i + 20)); }
}

export class BeispielNinebot extends Attrappe {
  constructor({ sn = 'N4GED2140C0001', grenze = 200, verschluesselt = true } = {}) {
    super(sn, [DIENST.nordic]);
    this.sn = z(sn); this.verschluesselt = verschluesselt; this.puffer = []; this.paarungen = 0; this.kette = Promise.resolve();
    this.werte = { 32: { 0x1A: 0x0163, 0x1B: 0, 0x1D: 0, 0x29: 0x3C10, 0x2A: 0x13, 0x34: 0x9A40, 0x35: 3, 0x3E: 214, 0x68: 0x0110, 0x72: 250, 0x73: grenze, 0x74: 150 }, 34: { 0x17: 0x0126, 0x18: 15300, 0x31: 11800, 0x32: 77, 0x34: 3890, 0x35: 0x2B2A, 0x3B: 96 } };
  }
  antworte(b) { if (b[0] === 0x5A && b[1] === 0xA5) this.puffer = []; this.puffer.push(...b); const n = this.puffer[2] + (this.verschluesselt ? 13 : 9); if (this.puffer.length >= n) { const r = this.puffer.splice(0); this.kette = this.kette.then(() => this._rahmen(r)); } }
  async _rahmen(r) {
    if (this.verschluesselt) {
      const klar = ~summe(r.slice(2, -2)) & 0xFFFF;
      if (r.length === r[2] + 9 && r.at(-2) === (klar & 255)) return; // unverschlüsselte Frage: schweigen
      this.k ??= await NinebotKrypto.neu(this.name);
      r = await this.k.entschluessele(r);
    } else r = r.slice(0, -2);
    const [, , , , ziel, befehl, stelle] = r, d = r.slice(7);
    if (befehl === 0x5B) { const s = Array.from({ length: 16 }, (_, i) => i * 7 + 1); await this._sende(ziel, befehl, 0, [...s, ...this.sn]); if (this.verschluesselt) { await this.k.setzeGeraet(s); this.k.zaehler = 1; } return; }
    if (befehl === 0x5C) { this.app = d; return this._sende(ziel, befehl, 0, []); }
    if (befehl === 0x5D) { // zweite Anfrage = „Taste gedrückt“
      if (++this.paarungen === 2 && this.verschluesselt) { await this._sende(ziel, 0x5C, 1, []); return this.k.setzeApp(this.app); }
      return this._sende(ziel, befehl, this.paarungen > 2 ? 1 : 0, []);
    }
    const v = this.werte[ziel]?.[stelle];
    if (befehl === 1 && v !== undefined) return this._sende(ziel, 4, stelle, le(v));
  }
  async _sende(von, befehl, stelle, d) {
    const r = [0x5A, 0xA5, d.length, von, 0x3D, befehl, stelle, ...d];
    this.melde(3, this.verschluesselt ? await this.k.verschluessele(r) : [...r, ...le(~summe(r.slice(2)) & 0xFFFF)]);
  }
}

export class BeispielXiaomi extends Attrappe {
  constructor(stumm = false) { super('MIScooter1234', [DIENST.nordic]); this.stumm = stumm; }
  antworte(b) {
    const w = { 0x10: z('16133/00000001'), 0x1A: le(0x0134), 0xB7: [...le(0x4240), ...le(0x0F)], 0xB0: le(0), 0x32: le(88), 0x34: le(4010), 0x3B: le(97) }[b[5]];
    if (this.stumm || !w) return;
    const k = [w.length + 2, b[3] + 3, 1, b[5], ...w], s = summe(k) ^ 0xFFFF;
    this.melde(3, [0x55, 0xAA, ...k, ...le(s)]);
  }
}

export class BeispielNavee extends Attrappe {
  constructor(region = 'DE') { super('NAVEE', [DIENST.navee]); this.region = region; }
  antworte(b) {
    const p = new Array(41).fill(0); p[20] = 0x80 | 20;
    const d = { 0x74: z(`T2529ABC${this.region}12345`), 0x73: z('302300133324'), 0x70: p, 0x72: [0, 64, ...le(47120), 0, 0, 0, 0, 0, 0, 98, 19, 0, ...le(41)] }[b[3]];
    if (!d) return;
    const r = [0x55, 0xAA, 0, b[3], d.length, 0, ...d];
    // Länge zählt das Statusbyte mit; der Gesamtrahmen ist Länge + 8
    r[4] = d.length + 1;
    this.melde(0xB003, [...r, summe(r) & 255, 0xFE, 0xFD]);
  }
}

export class BeispielSoflow extends Attrappe {
  constructor(vonAllein = true) { super('SFSOONE0001', [DIENST.nordic]); this.vonAllein = vonAllein; if (vonAllein) this.takt = () => this._live(); }
  _live() { const k = [24, 0x1D, 0, 2, ...be(0), ...be(478), ...be(0), 0, 0, 0, 0, 0x52, 0x13, 0x14, ...be(12), ...be(1873), 71]; this.melde(3, [0xD7, ...k, summe(k) & 255]); }
  antworte(b) { if (b.length === 16) this._live(); }
}

export class BeispielZyd extends Attrappe {
  constructor({ name = 'EPF-PULSE', grenze = 200, pin = null } = {}) { super(name, [DIENST.zyd, DIENST.zydText]); this.grenze = grenze; this.pin = pin; }
  antworte(b, nr) {
    if (nr === 0xF2F1) { const ok = String.fromCharCode(...b) === `AT+PWD[${this.pin}]`; this.melde(0xF2F2, z(ok ? 'OK+PWD:Y' : 'OK+PWD:N')); if (ok) this.pin = null; return; }
    if (this.pin) return;
    if (b[0] === 0xA5) { const r = [0xAF, 0, 0x19, 1, 2, 83, 0, 0, 0, 0, ...be(512), 0, 0, 24, 22, ...be(34), 0, ...be(9120), 0x0C, 0x22]; this.melde(0xF1F2, [...r, ...crc(r)]); }
    if (b[0] === 1) { const r = [1, 3, 2, ...be(this.grenze)]; this.melde(0xF1F2, [...r, ...crc(r)]); }
  }
}

export class BeispielKcq extends Attrappe {
  constructor(max = 50) { super('KCQScooter03', [DIENST.kcq]); this.max = max; }
  takt() {
    for (const r of [[0xAA, 0x55, 0, 0, ...le(26471), 2, 0, 64, 0, 8, 0x4A, 0x1A, 0], [0xAA, 0x56, 0, 0x23, 0x15, 20, this.max, this.max, 0, 0, 0, 0, 0, 0]]) this.melde(0xFFF7, [...r, r.slice(2).reduce((a, b) => a ^ b, 0), 0x5D]);
  }
}

export class BeispielIx4 extends Attrappe {
  constructor(max = 45) { super('ix4', [DIENST.ix4]); this.max = max; }
  _r(c, t, d) { return [0x1A, 0xA1, c, t, d.length, ...d, ...crc([c, t, d.length, ...d]), 0x1F, 0xF1]; }
  takt() {
    const a = new Array(18).fill(0); a[3] = 58; a[7] = this.max; a[15] = 2;
    const m = new Array(16).fill(0); [m[2], m[3]] = le(5190); [m[8], m[9]] = le(666); m[14] = 25;
    this.melde(0xFF61, this._r(0x20, 3, a)); this.melde(0xFF61, this._r(0x21, 3, m));
  }
  antworte(b) { if (b[2] === 0x62) this.melde(0xFF61, this._r(0x62, 4, [15, 45])); }
}

export class BeispielUnbekannt extends Attrappe {
  constructor() { super('Roller', [DIENST.info, DIENST.akku]); }
  async lies(d, nr) { return { 0x2A29: z('Beispielwerk'), 0x2A24: z('X1'), 0x2A26: z('1.0'), 0x2A19: [55] }[nr] ?? null; }
}
