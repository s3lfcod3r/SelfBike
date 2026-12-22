// Verschlüsselte Bluetooth-Verbindung neuerer Segway-Ninebot-Scooter – eigene Umsetzung mit WebCrypto.
// Das Verfahren ist öffentlich beschrieben (docs/protocol.md in WalkTheEarth/ninebot-ble). Der Scooter gibt
// Daten erst frei, wenn sein Besitzer am Gerät die Taste drückt.
const FEST = Uint8Array.of(0x97, 0xCF, 0xB8, 0x02, 0x84, 0x41, 0x43, 0xDE, 0x56, 0x00, 0x2B, 0x3B, 0x34, 0x78, 0x0A, 0x5D);
const NULL_IV = new Uint8Array(16);

const auf16 = (b) => { const r = new Uint8Array(16); r.set(Array.from(b).slice(0, 16)); return r; };
const xor = (a, b) => a.map((x, i) => x ^ b[i]);

/** Ein einzelner AES-Block. WebCrypto kennt kein ECB; CBC mit Null-Startwert liefert im ersten Block dasselbe. */
export async function aesBlock(schluessel, block) {
  const c = await crypto.subtle.encrypt({ name: 'AES-CBC', iv: NULL_IV }, schluessel, Uint8Array.from(block));
  return new Uint8Array(c, 0, 16);
}
export const aesSchluessel = (b) => crypto.subtle.importKey('raw', Uint8Array.from(b), 'AES-CBC', false, ['encrypt']);

async function ableiten(a, b) {
  const h = await crypto.subtle.digest('SHA-1', Uint8Array.from([...auf16(a), ...auf16(b)]));
  return aesSchluessel(new Uint8Array(h, 0, 16));
}

export class NinebotKrypto {
  static async neu(name) {
    const k = new NinebotKrypto();
    k.name = new TextEncoder().encode(name); k.geraet = null; k.zaehler = 0;
    k.schluessel = await ableiten(k.name, FEST);
    return k;
  }
  async setzeGeraet(b) { this.geraet = Uint8Array.from(b); this.schluessel = await ableiten(this.name, b); }
  async setzeApp(a) { this.schluessel = await ableiten(a, this.geraet); }

  _start(kennung, ende) {
    const z = this.zaehler, b = new Uint8Array(16);
    b.set([kennung, (z >>> 24) & 255, (z >>> 16) & 255, (z >>> 8) & 255, z & 255]);
    b.set(this.geraet.slice(0, 8), 5);
    b[15] = ende;
    return b;
  }

  /** Strom-Verschlüsselung; hin und zurück derselbe Vorgang. */
  async _strom(d) {
    const aus = [], einfach = this.zaehler === 0 || !this.geraet;
    for (let i = 0, n = 1; i < d.length; i += 16, n++) {
      const s = await aesBlock(this.schluessel, einfach ? FEST : this._start(1, n));
      d.slice(i, i + 16).forEach((x, j) => aus.push(x ^ s[j]));
    }
    return aus;
  }

  async _pruefwert(rahmen) {
    const inhalt = rahmen.slice(3);
    let w = await aesBlock(this.schluessel, this._start(0x59, inhalt.length));
    w = await aesBlock(this.schluessel, xor(auf16(rahmen.slice(0, 3)), w));
    for (let i = 0; i < inhalt.length; i += 16) w = await aesBlock(this.schluessel, xor(auf16(inhalt.slice(i, i + 16)), w));
    const s = await aesBlock(this.schluessel, this._start(1, 0));
    return Array.from(xor(w, s).slice(0, 4));
  }

  async verschluessele(rahmen) {
    const r = Array.from(rahmen), kopf = r.slice(0, 3), inhalt = r.slice(3);
    if (this.zaehler === 0 || !this.geraet) {
      const p = ~inhalt.reduce((a, b) => a + b, 0) & 0xFFFF;
      return [...kopf, ...await this._strom(inhalt), 0, 0, p & 255, p >> 8, 0, 0];
    }
    this.zaehler++;
    const p = await this._pruefwert(r);
    return [...kopf, ...await this._strom(inhalt), ...p, (this.zaehler >> 8) & 255, this.zaehler & 255];
  }

  async entschluessele(d) {
    this.zaehler = (d.at(-2) << 8) + d.at(-1);
    return [...d.slice(0, 3), ...await this._strom(Array.from(d.slice(3, -6)))];
  }
}
