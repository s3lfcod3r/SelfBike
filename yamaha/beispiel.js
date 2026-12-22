// Beispiel-Rad: beantwortet dieselben Bytes wie ein echtes Display, damit der echte Leser dahinter läuft.
// Erfundene Werte – kein echtes Rad.
import { Leitung } from '../marken/kern.js';
import { canRahmen, naechsterRahmen, rahmen } from './protokoll.js';

const le32 = (v) => [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255];
const setze = (b, o, ...w) => w.forEach((x, i) => { b[o + i] = x; });

function motorBlock() {
  const b = new Array(1024).fill(0);
  setze(b, 0x04, ...[...'BSP000'].map((c) => c.charCodeAt(0)), 0x12, 0x34);
  setze(b, 0x100, 0x25, 0, 14, 0, 0, 22, 71, 0, 0, 125, 0, 36, 31);
  setze(b, 0x140, ...le32(482350));
  return b;
}
function akkuBlock() {
  const b = new Array(256).fill(0);
  setze(b, 0x4C, 0, 186);
  const sek = 1290 * 86400;
  setze(b, 0x56, (sek >>> 24) & 255, (sek >> 16) & 255, (sek >> 8) & 255, sek & 255);
  setze(b, 0x5A, 0, 41, 0, 77, 0, 52, 0, 16);
  return b;
}

export class BeispielRad extends Leitung {
  constructor() {
    super();
    this.motor = motorBlock(); this.akku = akkuBlock(); this.zeiger = 0; this.besetzt = 2;
  }
  async oeffne() { /* nichts zu tun */ }
  async schliesse() { /* nichts zu tun */ }
  async schreibe(bytes) {
    const r = naechsterRahmen([...bytes])?.wert;
    if (!r) return;
    const antwort = this._antwort(r);
    if (antwort) setTimeout(() => this._rein(antwort), 4);
  }
  _antwort(r) {
    if (r.typ === 2) return rahmen(3, r.daten);
    const d = r.daten;
    if (r.id === 0x6E4) {
      if (d[0] === 0x12 && d[1] === 0 && this.besetzt-- > 0) return canRahmen(0x6F4, [d[0], d[1], 0x10, 0, 0, 0, 0]);
      const live = { 0x03: [11000, 768, 184, 82], 0x02: [0, 25, 0] };
      const v = d[0] === 0x12 ? this.akku.slice(d[1] * 4, d[1] * 4 + 4) : le32(live[d[0]]?.[d[1]] ?? 0);
      return canRahmen(0x6F4, [d[0], d[1], 0, ...v]);
    }
    if (d[0] === 0x13) { const teil = this.motor.slice(this.zeiger, this.zeiger + 8); this.zeiger += 8; return canRahmen(0x6F1, teil); }
    this.zeiger = d[0] === 0x12 ? d[3] | (d[4] << 8) : 0;
    return canRahmen(0x6F0, [d[0], 0]);
  }
}
