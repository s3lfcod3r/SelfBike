// Demo-Fahrrad ohne USB: gleiche Schnittstelle wie McspUsb (open, close, send, receive),
// antwortet aber aus lib/demo-data.js. BikeReader samt Sicherheits-Guard läuft unverändert davor,
// so lässt sich die ganze App (auch Änderungen mit Rücklesen) ohne Fahrrad ausprobieren.
// Geschriebene Werte leben nur bis zum Trennen.

import DATA from './demo-data.js';
import { HOST, READ, WRITE, RPC, pbFields, encodeVarint } from './messagebus.js';
import { CMD } from './fault-actions.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fromHex = (h) => (h ? h.split(' ').map((x) => parseInt(x, 16)) : []);
const fieldMap = (bytes) => Object.fromEntries(pbFields(Uint8Array.from(bytes)).map((f) => [f.field, f.value]));
// Protobuf-Helfer: Varint-Feld, Unternachricht
const num = (n, v) => [n << 3, ...encodeVarint(v)];
const msg = (n, bytes) => [(n << 3) | 2, bytes.length, ...bytes];
const zz = (v) => (v >= 0 ? v * 2 : -v * 2 - 1);

// Ein Eintrag im Fehlerspeicher der Bedieneinheit, damit die Fehleranzeige etwas zeigt
// Beispiel-Meldungen aus allen Bereichen und Schweregraden (kritisch, Fehler, Warnung, Info)
// k = Art: 'h' historisch (löschbar), 'a' aktiv (kommt nach dem Löschen sofort zurück), 'p' permanent (nicht löschbar)
const at = (m, d, h) => Date.UTC(2026, m - 1, d, h, 0) / 1000;
// Adressen = die Diagnose-Endpunkte aus diagnostics.js FAULT_SOURCES (müssen damit übereinstimmen,
// sonst findet die Demo nichts). Motor 0x1085, Akku 0xAC, Bedieneinheit 0x2128, Display 0xC17, ABS 0x924.
const FAULTS = {
  4229: [ // Motor
    { code: 0x500006, count: 1, at: at(9, 3, 15), k: 'a' },
    { code: 0x50300a, count: 2, at: at(7, 17, 10), k: 'h' },
    { code: 0x50100a, count: 4, at: at(8, 2, 14), k: 'h' },
    { code: 0x517003, count: 1, at: at(10, 1, 9), k: 'p' },
  ],
  172: [], // Akku – im Demo leer (wie am echten Rad), damit der Akku-Pipeline-Selbsttest sichtbar ist
  8488: [ // Bedieneinheit (0x142003 bewusst doppelt: Known Issue – ein issueId trifft beide)
    { code: 0x113111, count: 1, at: at(6, 5, 12), k: 'h' },
    { code: 0x1b7210, count: 3, at: at(10, 12, 16), k: 'a' },
    { code: 0x142003, count: 1, at: at(10, 16, 9), k: 'h' },
    { code: 0x142003, count: 1, at: at(3, 2, 8), k: 'h' },
    { code: 0x144010, count: 2, at: at(4, 9, 8), k: 'h' },
  ],
  3095: [ // Display
    { code: 0x430006, count: 1, at: at(7, 30, 13), k: 'h' },
    { code: 0x420001, count: 3, at: at(2, 1, 7), k: 'a' },
  ],
  2340: [ // ABS – am Rad geprüft und verworfen: Löschkanal nicht zuverlässig erreichbar → kein Löschziel,
    // der Demo lehnt den Löschaufruf hier ab (Realität: ABS nicht löschbar).
    { code: 0x1c8020, count: 1, at: at(3, 11, 11), k: 'h' },
    { code: 0x821000, count: 2, at: at(6, 18, 15), k: 'h' },
    { code: 0x872000, count: 1, at: at(6, 18, 15), k: 'h' },
  ],
};
const FAULT_ADDRESSES = [4229, 172, 8488, 3095, 2340];
// ECU, die den Löschaufruf im Demo ablehnt (Status 3) – ABS ist kein Löschziel (siehe fault-actions.js)
const DEMO_CLEAR_REJECTS = 2340;

export class DemoUsb {
  device = { productName: 'SelfBike Demo', opened: false };
  #queue = [];
  #values = new Map();
  #faults = new Map(); // aktueller (veränderbarer) Fehlerspeicher je ECU
  #faultSource = new Map(); // Originalquelle je ECU (aktive/permanente melden sich nach UNBLOCK neu)
  #blocked = new Set(); // ECUs mit abgeschaltetem Reporting (BLOCK_REPORTING) – echtes Feld, prüfbar

  constructor(log = () => {}) {
    this.log = log;
  }

  async open() {
    this.device.opened = true;
    for (const [address, v] of Object.entries(DATA)) this.#values.set(Number(address), typeof v === 'string' ? fromHex(v) : v);
    // Fehlerspeicher als veränderbare Kopie + unveränderte Quelle (für Wieder-Melden nach UNBLOCK)
    for (const [addr, list] of Object.entries(FAULTS)) {
      this.#faults.set(Number(addr), list.map((e) => ({ ...e })));
      this.#faultSource.set(Number(addr), list.map((e) => ({ ...e })));
    }
    this.log('Demo-Fahrrad bereit (keine echte Verbindung).');
  }

  async close() {
    this.device.opened = false;
    this.#queue = [];
  }

  async send(frame) {
    const address = ((frame[4] & 0x7f) << 8) | frame[5];
    const type = frame[6] >> 4;
    const seq = frame[6] & 0x0f;
    const payload = Array.from(frame.slice(7));
    const [status, reply] = this.#answer(address, type, payload);
    const body = [address >> 8, address & 0xff, HOST >> 8, HOST & 0xff, ((type + 1) << 4) | seq, status, ...reply];
    this.#queue.push(Uint8Array.from([0x30 | (body.length >> 8), body.length & 0xff, ...body]));
  }

  async receive() {
    await sleep(8);
    return this.#queue.shift() ?? null;
  }

  // Liefert [Status, Nutzdaten]
  #answer(address, type, p) {
    if (type === READ) {
      const v = this.#values.get(address);
      if (v === undefined) return [2, []];
      return typeof v === 'number' ? [v, []] : [0, v];
    }
    if (type === WRITE) {
      if (typeof this.#values.get(address) === 'number') return [this.#values.get(address), []];
      // Wie das echte Fahrrad: „0“ wird weggelassen
      this.#values.set(address, p.length === 2 && p[0] === 0x08 && p[1] === 0 ? [] : p);
      return [0, []];
    }
    if (type !== RPC) return [2, []];
    if (address === 8454) return [0, []];
    if (FAULT_ADDRESSES.includes(address)) return this.#fault(address, p);
    if (address === 4236) return this.#modeStats(p);
    if (address === 4240) return this.#modeValues(p);
    return [2, []];
  }

  // Einstellungen je Fahrmodus (nur lesen): Unterstützung/Dynamik 100 = Standard, Drehmoment in Nm, Tempo ×100
  #modeValues(p) {
    const id = String.fromCharCode(...p.slice(2));
    const V = {
      A100ECOP38: [80, 40, 50, 2500, 400, 0],
      A100G0AUTO: [80, 60, 50, 2500, 425, 10],
      A100MSPIC8: [100, 85, 100, 2500, 600, 10],
      A100GAAAA0: [150, 85, 100, 2500, 600, 10],
    }[id];
    if (!V) return [2, []];
    return [0, V.flatMap((v, i) => [(i + 1) << 3, ...encodeVarint(v)])];
  }

  // Strecke (m) und Energie (Wh) je Fahrmodus – passend zur Demo-Gesamtstrecke (~34 km, 244 Wh)
  #modeStats(p) {
    const id = String.fromCharCode(...p.slice(2));
    // Summe bleibt unter der Motor-Strecke der Statistik (6223) → Rest erscheint als „Andere“
    const S = { A100ECOP38: [8200, 50], A100G0AUTO: [14100, 92], A100MSPIC8: [7600, 60], A100GAAAA0: [3000, 27] };
    if (!S[id]) return [2, []];
    const inner = [0x08, ...encodeVarint(S[id][0]), 0x10, ...encodeVarint(S[id][1])];
    return [0, [0x0a, inner.length, ...inner]];
  }

  // Zustand für Tests: ist diese ECU gerade blockiert?
  isBlocked(address) { return this.#blocked.has(address); }
  anyBlocked() { return this.#blocked.size > 0; }

  // Aktive ('a') und permanente ('p') Fehler, die gelöscht wurden, melden sich bei laufendem Reporting wieder.
  #refresh(address) {
    const cur = this.#faults.get(address) ?? [];
    for (const e of this.#faultSource.get(address) ?? []) {
      if ((e.k === 'a' || e.k === 'p') && !cur.some((x) => x.code === e.code && x.at === e.at)) cur.push({ ...e });
    }
    this.#faults.set(address, cur);
  }

  #fault(address, p) {
    // Reporting-Zustand als echtes Feld je ECU: BLOCK setzt, UNBLOCK löscht.
    if (p.length === 2 && p[0] === 0x08 && p[1] === CMD.BLOCK_REPORTING) { this.#blocked.add(address); return [0, []]; }
    if (p.length === 2 && p[0] === 0x08 && p[1] === CMD.UNBLOCK_REPORTING) { this.#blocked.delete(address); return [0, []]; }
    // DELETE_ISSUE: [08 03 12 len 08 <varint code>] – ALLE Einträge mit diesem Code entfernen
    // (doppelter Code = mehrdeutig, Known Issue). ABS lehnt ab (kein Löschziel).
    if (p[0] === 0x08 && p[1] === CMD.DELETE_ISSUE && p[2] === 0x12) {
      if (address === DEMO_CLEAR_REJECTS) return [3, []];
      let v = 0; let f = 1; let i = 5;
      while (i < p.length) { const b = p[i++]; v += (b & 0x7f) * f; if (!(b & 0x80)) break; f *= 128; }
      this.#faults.set(address, (this.#faults.get(address) ?? []).filter((e) => e.code !== v));
      return [0, []];
    }
    // DELETE_ALL_ISSUES: alles aus dem Speicher (aktive/permanente kommen bei laufendem Reporting zurück).
    if (p.length === 2 && p[0] === 0x08 && p[1] === CMD.DELETE_ALL_ISSUES) {
      if (address === DEMO_CLEAR_REJECTS) return [3, []];
      this.#faults.set(address, []);
      return [0, []];
    }
    // Lesen: nur wenn NICHT blockiert, melden sich aktive/permanente Fehler wieder (Reporting läuft).
    if (!this.#blocked.has(address)) this.#refresh(address);
    const list = this.#faults.get(address) ?? [];
    if (p.length === 2 && p[1] === 4) return [0, [...num(3, 0), ...num(4, list.length)]];
    const i = p.length === 4 ? p[3] : 0;
    const e = list[i];
    if (!e) return [0, [...num(3, 1), ...num(4, list.length)]];
    const frame = [...msg(2, num(1, zz(e.at))), ...num(3, e.count)];
    return [0, [...msg(1, frame), ...msg(2, msg(2, num(1, e.code))), ...num(3, 0), ...num(4, list.length)]];
  }

}
