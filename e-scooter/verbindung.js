// Bluetooth-Leitung (Web Bluetooth) und gemeinsames Empfangen für alle Marken-Leser.
import { LeseFehler, Leitung, pause } from '../marken/kern.js';

const kurz = (n) => `0000${n.toString(16).padStart(4, '0')}-0000-1000-8000-00805f9b34fb`;
export const DIENST = {
  nordic: '6e400001-b5a3-f393-e0a9-e50e24dcca9e',
  navee: '0000d0ff-3c17-d293-8e48-14fe2e4da212',
  soflowKm: '43480001-f001-4b49-4e47-204d45544552',
  zyd: kurz(0xF1F0), zydText: kurz(0xF2F0), kcq: kurz(0xFFF0), ix4: kurz(0xFF60),
  info: kurz(0x180A), akku: kurz(0x180F),
};
export class BleVerbindung {
  static moeglich() { return !!navigator.bluetooth; }
  static async waehle() {
    // Alle Geräte zeigen: Viele Scooter melden sich nur mit ihrer Seriennummer als Namen.
    return new BleVerbindung(await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: Object.values(DIENST) }));
  }
  constructor(geraet) { this.geraet = geraet; this.name = geraet.name ?? ''; this.merkmale = new Map(); }

  async oeffne() {
    try {
      this.geraet.addEventListener('gattserverdisconnected', this._ab = () => { this.weg = true; this.beiTrennung?.(); });
      this.server = await this.geraet.gatt.connect();
      this.dienste = new Map((await this.server.getPrimaryServices()).map((d) => [d.uuid, d]));
    } catch (e) { throw new LeseFehler('st_offen', String(e)); }
  }
  hat(dienst) { return this.dienste.has(dienst); }

  /** Merkmal über seine Kurznummer finden – so passen auch Fassungen mit abweichendem Rest der Kennung. */
  async _merkmal(dienst, nr) {
    const k = `${dienst}/${nr}`;
    if (!this.merkmale.has(k)) {
      const m = (await this.dienste.get(dienst).getCharacteristics()).find((x) => parseInt(x.uuid.slice(4, 8), 16) === nr);
      if (!m) throw new LeseFehler('st_keine', `Merkmal ${nr.toString(16)} fehlt`);
      this.merkmale.set(k, m);
    }
    return this.merkmale.get(k);
  }
  async abonniere(dienst, nr, cb) {
    const m = await this._merkmal(dienst, nr);
    m.addEventListener('characteristicvaluechanged', (e) => cb(Array.from(new Uint8Array(e.target.value.buffer, e.target.value.byteOffset, e.target.value.byteLength))));
    await m.startNotifications();
  }
  async schreibe(dienst, nr, bytes) {
    if (this.weg) throw new LeseFehler('st_weg');
    const m = await this._merkmal(dienst, nr);
    for (let i = 0; i < bytes.length; i += 20) {
      const teil = Uint8Array.from(bytes.slice(i, i + 20));
      try { await (m.properties.writeWithoutResponse ? m.writeValueWithoutResponse(teil) : m.writeValueWithResponse(teil)); } catch { throw new LeseFehler('st_weg'); }
    }
  }
  /** Einen Standardwert direkt lesen; null, wenn es ihn nicht gibt. */
  async lies(dienst, nr) {
    try { const v = await (await this._merkmal(dienst, nr)).readValue(); return Array.from(new Uint8Array(v.buffer, v.byteOffset, v.byteLength)); } catch { return null; }
  }
  async schliesse() {
    this.geraet.removeEventListener('gattserverdisconnected', this._ab);
    try { this.geraet.gatt.disconnect(); } catch { /* schon weg */ }
  }
}

/** Grundlage aller Marken-Leser: Puffer, Senden nur über die Erlaubnis der Marke, Mitschnitt. */
export class MarkenLeser {
  constructor(ble, log, fortschritt = () => {}) { this.ble = ble; this.log = log; this.fortschritt = fortschritt; this.strom = new Leitung(); this.ausfaelle = 0; }
  async hoere(dienst, nr) { this.dienst = dienst; await this.ble.abonniere(dienst, nr, (b) => this.strom._rein(b)); }
  async sende(nr, bytes, { maske = null, klar = bytes } = {}) {
    if (!this.erlaubt(klar)) throw new Error(`Nicht erlaubter Befehl: ${klar.slice(0, 8).join(',')}`);
    this.log.notiere('>', klar, maske);
    await this.ble.schreibe(this.dienst, nr, bytes);
  }
  /** Rahmen sammeln, bis `fertig()` wahr ist oder die Zeit um ist. */
  async sammle(rahmen, nimm, ms, fertig = () => false) {
    const ende = performance.now() + ms;
    while (performance.now() < ende && !fertig()) {
      if (this.ble.weg) throw new LeseFehler('st_weg');
      const r = await this.strom.warte(rahmen, Math.min(300, ende - performance.now()));
      if (r) nimm(r);
    }
  }
  pause(ms) { return pause(ms); }
}
