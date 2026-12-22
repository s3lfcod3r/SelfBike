// Yamaha: Lesen über den USB-Anschluss des Displays (serieller Anschluss, 115200 8E1).
// Eigene Umsetzung. Protokollwissen: PROTOCOL.md aus jagheterfredrik/yamaha-ebike-diag (MIT),
// Bedeutung der Display-Codes: Yamaha-Fahrerhandbuch X3W-F819D-E0.
import { LeseFehler, ascii, pause } from '../marken/kern.js';

export const VERBINDUNG = { baudRate: 115200, dataBits: 8, parity: 'even', stopBits: 1 };

const DIENST = 0x6E4, DIENST_ANTWORT = 0x6F4;
const SPEICHER = 0x6E0, SPEICHER_QUITTUNG = 0x6F0, SPEICHER_DATEN = 0x6F1;
const BLOCK_LAENGE = 1024;
const BESETZT = 0x10;

/* ---------- Erlaubnisliste ----------
   Alles andere wird nicht gesendet. Bekannt und absichtlich NICHT enthalten: Fehler löschen (0x2ED),
   Displaytest (Dienst 20), Motor drehen (30/31), System ausschalten (FF). */
const DIENSTE = new Map([[0x00, 0], [0x01, 0], [0x02, 2], [0x03, 3], [0x10, 0], [0x11, 0], [0x12, 63]]);

export function istErlaubt(id, d) {
  if (id === DIENST) return d.length === 2 && DIENSTE.has(d[0]) && d[1] >= 0 && d[1] <= DIENSTE.get(d[0]);
  if (id !== SPEICHER) return false;
  if (d.length === 1) return d[0] === 0x11 || d[0] === 0x13;
  if (d.length !== 5 || d[0] !== 0x12) return false;
  const laenge = d[1] | (d[2] << 8), adresse = d[3] | (d[4] << 8);
  return laenge > 0 && adresse + laenge <= BLOCK_LAENGE;
}

/* ---------- Rahmen ---------- */
export function rahmen(typ, nutzdaten) {
  const r = [0xAD, (nutzdaten.length << 4) | typ, ...nutzdaten];
  const summe = r.slice(1).reduce((a, b) => a + b, 0);
  return [...r, -summe & 0xFF];
}
export const canRahmen = (id, d) => {
  const kopf = id | (d.length << 12);
  return rahmen(1, [kopf & 0xFF, kopf >> 8, ...d]);
};

/** Holt den nächsten gültigen Rahmen aus dem Puffer. */
export function naechsterRahmen(p) {
  if (!p.length) return null;
  const start = p.indexOf(0xAD);
  if (start < 0) return { len: p.length };
  if (start > 0) return { len: start };
  if (p.length < 3) return null;
  const n = p[1] >> 4, gesamt = n + 3;
  if (p.length < gesamt) return null;
  const roh = p.slice(0, gesamt);
  if (roh.slice(1).reduce((a, b) => a + b, 0) & 0xFF) return { len: 1 };
  const typ = roh[1] & 0x0F;
  if (typ !== 1 || n < 2) return { len: gesamt, wert: { typ, roh, daten: roh.slice(2, -1) } };
  const kopf = roh[2] | (roh[3] << 8);
  return { len: gesamt, wert: { typ, roh, id: kopf & 0x7FF, daten: roh.slice(4, -1) } };
}

/* ---------- Leser ---------- */
const u16be = (b, o) => (b[o] << 8) | b[o + 1];
const u32be = (b, o) => ((b[o] * 0x1000000) + ((b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]));
const u32le = (b, o) => ((b[o + 3] * 0x1000000) + ((b[o + 2] << 16) | (b[o + 1] << 8) | b[o]));

// Hinter den beiden Motorkennungen stehen vermutlich Seriennummern → nie in die Datei.
const istKennung = (adresse) => (adresse >= 0x0A && adresse <= 0x0F) || (adresse >= 0x15 && adresse <= 0x1F);

export class YamahaLeser {
  constructor(leitung, mitschnitt, fortschritt = () => {}) {
    this.leitung = leitung; this.log = mitschnitt; this.fortschritt = fortschritt;
    this.schritt = 0; this.ausfaelle = 0;
  }

  async _sende(id, d) {
    if (!istErlaubt(id, d)) throw new Error(`Nicht erlaubter Befehl: ${id.toString(16)}`);
    const r = canRahmen(id, d);
    this.log.notiere('>', r);
    await this.leitung.schreibe(r);
  }

  async _empfange(passt, ms, maske) {
    const ende = performance.now() + ms;
    for (;;) {
      const r = await this.leitung.warte(naechsterRahmen, Math.max(0, ende - performance.now()));
      if (!r) return null;
      if (passt(r)) { this.log.notiere('<', r.roh, maske); return r; }
      // Fremde Rahmen nur dem Kopf nach notieren – ihr Inhalt ist unbekannt.
      this.log.hinweis(`anderer Rahmen: Typ ${r.typ}${r.id === undefined ? '' : `, ID ${r.id.toString(16)}`}`);
    }
  }

  async verbinde() {
    const start = rahmen(2, [0xF0, 0x03, 0xF0, 0x02]);
    for (let i = 0; i < 6; i++) {
      this.leitung.leeren();
      this.log.notiere('>', start);
      await this.leitung.schreibe(start);
      if (await this._empfange((r) => r.typ === 3, 500)) {
        for (let j = 0; j < 6; j++) if ((await this.wert(0x00, 0)) !== null) return;
        break;
      }
    }
    throw new LeseFehler('st_keine');
  }

  /** Ein 32-Bit-Wert; null, wenn das Rad nicht oder mit Fehler antwortet. */
  async wert(dienst, index) {
    const roh = await this._dienst(dienst, index);
    return roh && u32le(roh, 0);
  }

  async _dienst(dienst, index) {
    for (let versuch = 0; versuch < 8; versuch++) {
      await this._sende(DIENST, [dienst, index]);
      const r = await this._empfange((x) => x.id === DIENST_ANTWORT && x.daten[0] === dienst && x.daten[1] === index, 600);
      if (r && r.daten[2] === 0 && r.daten.length >= 7) return r.daten.slice(3, 7);
      if (r && r.daten[2] !== BESETZT) break;
      if (!r && versuch >= 1) break;
      await pause(60);
    }
    this.ausfaelle++;
    return null;
  }

  async akkuBlock() {
    await this._dienst(0x11, 0);
    const block = [];
    try {
      for (let i = 0; i < 64; i++) {
        const teil = await this._dienst(0x12, i);
        if (!teil) return null;
        block.push(...teil);
        this._weiter();
      }
    } finally { await this._dienst(0x10, 0); }
    return block;
  }

  motorBlock() { return this._speicher(0, BLOCK_LAENGE); }

  async _speicher(adresse, laenge) {
    const quittung = async (befehl) => {
      await this._sende(SPEICHER, befehl);
      const r = await this._empfange((x) => x.id === SPEICHER_QUITTUNG && x.daten[0] === befehl[0], 800);
      return r?.daten[1] === 0;
    };
    if (!await quittung([0x11]) || !await quittung([0x12, laenge & 0xFF, laenge >> 8, adresse & 0xFF, adresse >> 8])) { this.ausfaelle++; return null; }
    const block = [];
    while (block.length < laenge) {
      const maske = new Set();
      for (let i = 0; i < 8; i++) if (istKennung(adresse + block.length + i)) maske.add(4 + i);
      if (maske.size) maske.add(12); // Prüfsumme würde sonst Rückschlüsse erlauben
      await this._sende(SPEICHER, [0x13]);
      const r = await this._empfange((x) => x.id === SPEICHER_DATEN && x.daten.length === 8, 800, maske);
      if (!r) { this.ausfaelle++; return null; }
      block.push(...r.daten);
      this._weiter();
    }
    return block;
  }

  _weiter() { this.schritt++; this.fortschritt(Math.min(99, Math.round(this.schritt / (64 + 128 + 7) * 100))); }

  /** Kurzer Blick direkt nach dem Verbinden: Kilometerstand und Akku. */
  async ueberblick() {
    const km = await this._speicher(0x140, 8);
    const live = [null];
    for (let i = 1; i < 4; i++) live.push(await this.wert(0x03, i));
    return [{ k: 'b_kurz', zeilen: [km && zeile('v_km', u32le(km, 0) / 100, 0, 300000, { einheit: 'km' }), ...akkuLive(live)].filter(Boolean) }];
  }

  async allesLesen() { await this.verbinde(); return this.scanne(); }

  async scanne() {
    this.schritt = 0; this.ausfaelle = 0;
    // Zwischen Verbinden und Scan kann Zeit vergehen: kurz nachfragen, notfalls neu anmelden.
    if ((await this.wert(0x00, 0)) === null) await this.verbinde();
    this.ausfaelle = 0;
    const live = [], motor = [];
    for (let i = 0; i < 4; i++) { live.push(await this.wert(0x03, i)); this._weiter(); }
    for (let i = 0; i < 3; i++) { motor.push(await this.wert(0x02, i)); this._weiter(); }
    const akku = await this.akkuBlock();
    const block = await this.motorBlock();
    this.fortschritt(100);
    return { ...deute({ live, motor, akku, block }), teilweise: this.ausfaelle > 0 };
  }
}

/* ---------- Deuten ---------- */
// Interner Code → Code auf dem Display (hexadezimal gelesen). Deckt sich mit dem Yamaha-Handbuch.
const DISPLAY_CODE = new Map([
  [0x01, '31'], [0x10, '31'], [0x11, '31'], [0x12, '31'], [0x13, '32'], [0x14, '32'], [0x20, '33'],
  [0x21, '34'], [0x22, '35'], [0x23, '36'], [0x24, '37'], [0x25, '38'], [0x26, '39'], [0x30, '61'], [0x31, '61'],
  ...[0x32, 0x33, 0x34, 0x35, 0x36, 0x37].map((c) => [c, '62']), [0x40, '63'], [0x41, '66'], [0x42, '66'],
  [0x50, '64'], [0x51, '64'], [0x52, '64'], ...[0x60, 0x61, 0x62, 0x63].map((c) => [c, '67']), [0x70, '68'], [0x71, '68'],
  [0x80, '71'], [0x81, '73'], ...[0x83, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89, 0x8A, 0x8B, 0x8C, 0x8D].map((c) => [c, '74']), [0x90, '79'],
]);
const LEER = new Set([0x00, 0xFF]);

const zeile = (k, v, von, bis, mehr = {}) =>
  v === null || v === undefined || Number.isNaN(v) ? null : { k, v, unsicher: v < von || v > bis, ...mehr };

const akkuLive = (live) => [
  zeile('v_soc', live[3], 0, 100, { einheit: '%' }),
  zeile('v_spannung', live[1] === null ? null : live[1] * 0.05, 20, 60, { einheit: 'V', stellen: 1 }),
  zeile('v_temp', live[2] === null ? null : (live[2] | 0) * 0.1, -30, 80, { einheit: '°C', stellen: 1 }), // Vorzeichen beachten
];

export function deute({ live, motor, akku, block }) {
  const akkuZeilen = akkuLive(live);
  if (akku) {
    akkuZeilen.push(
      zeile('v_zyklen', u16be(akku, 0x4C), 0, 5000),
      zeile('v_tage', Math.floor(u32be(akku, 0x56) / 86400), 0, 9000),
      ...[['75–100 %', 0x5A], ['50–74 %', 0x5C], ['25–49 %', 0x5E], ['0–24 %', 0x60]]
        .map(([n, o]) => zeile('v_start', u16be(akku, o), 0, 5000, { vars: { n } })),
    );
  }
  const motorZeilen = [
    zeile('v_dref', motor[1] === null ? null : motor[1] / 10, 0, 10, { einheit: 'V', stellen: 1 }),
    zeile('v_strom', motor[2], 0, 100, { einheit: '%' }),
    zeile('v_puls', motor[0], 0, 1e9),
  ];
  const fehler = { gelesen: !!block, liste: [], roh: [] };
  if (block) {
    const kennung = ascii(block.slice(0x04, 0x0A));
    motorZeilen.unshift(
      zeile('v_km', u32le(block, 0x140) / 100, 0, 300000, { einheit: 'km' }),
      kennung ? { k: 'v_teil', text: kennung, unsicher: true } : null,
    );
    for (let i = 0; i < 3; i++) {
      const s = block.slice(0x100 + i * 16, 0x110 + i * 16);
      if (LEER.has(s[0])) continue;
      const code = DISPLAY_CODE.get(s[0]);
      fehler.liste.push({
        code: code ?? `0x${s[0].toString(16).toUpperCase()}`, text: code ? `y${code}` : null, art: 'alt',
        // Umstände nur bei bekanntem Code zeigen: sonst passt vermutlich auch der Aufbau nicht.
        minuten: code ? s[2] : undefined, tempo: code ? s[5] : undefined,
        umstaende: code ? { a: s[6], b: s[11], c: (s[12] << 24) >> 24 } : undefined,
      });
    }
    // Neuere Motoren führen hier offenbar eine zweite Fehlerliste. Bedeutung unbestätigt → nur roh zeigen.
    fehler.roh = [...new Set(block.slice(0xA0, 0xB0).filter((c) => !LEER.has(c)))].map((c) => `0x${c.toString(16).toUpperCase().padStart(2, '0')}`);
  }
  const bloecke = {
    akku: akku && blockText(akku),
    motor: block && blockText(block, istKennung),
  };
  const km = block && u32le(block, 0x140) / 100, zyklen = akku && u16be(akku, 0x4C);
  if (km && zyklen) akkuZeilen.push(zeile('v_kmzyklus', km / zyklen, 1, 500, { einheit: 'km' }));
  return {
    bereiche: [
      { k: 'b_motor', zeilen: motorZeilen.filter(Boolean) },
      { k: 'b_akku', zeilen: akkuZeilen.filter(Boolean) },
      { k: 'b_vermutet', info: 'verm_info', zeilen: vermute({ live, akku, block, km }) },
    ],
    fehler, bloecke,
  };
}

/** Werte, deren Bedeutung bisher nur aus den Daten eines einzigen Rades erschlossen ist.
    Jeder muss eine eigene Gegenprobe bestehen, sonst bleibt er weg – lieber keine Zahl als eine falsche. */
function vermute({ live, akku, block, km }) {
  const z = [], da = (k, mehr) => z.push({ k, unsicher: true, ...mehr });
  if (live[0] >= 5000 && live[0] <= 30000) da('v_nennkap', { v: live[0] / 1000, einheit: 'Ah', stellen: 1 });
  if (akku) {
    const fahrt = u32be(akku, 0x62), teile = [0x6E, 0x72, 0x76, 0x7A].map((o) => u32be(akku, o));
    const alter = u32be(akku, 0x56), laden = u32be(akku, 0x66);
    // Gegenprobe: Die vier Teilzeiten müssen genau die Gesamtzeit ergeben.
    if (fahrt > 0 && fahrt < alter && teile.reduce((a, b) => a + b, 0) === fahrt) {
      da('v_fahrzeit', { v: fahrt / 3600, einheit: 'h' });
      da('v_fahrteile', { liste: teile.map((x) => x / 3600), einheit: 'h', stellen: 1 });
      const schnitt = km / (fahrt / 3600);
      if (schnitt >= 5 && schnitt <= 45) da('v_vavg', { v: schnitt, einheit: 'km/h', stellen: 1 });
    }
    if (laden > 0 && laden < alter) da('v_ladezeit', { v: laden / 3600, einheit: 'h' });
    const s16 = (o) => (u16be(akku, o) << 16) >> 16;
    [0xB6, 0xBA, 0xBE].forEach((o, i) => {
      const hoch = s16(o) / 10, tief = s16(o + 2) / 10;
      if (hoch > tief && hoch <= 90 && tief >= -40) da('v_tempgrenz', { liste: [hoch, tief], einheit: '°C', stellen: 1, vars: { n: i + 1 } });
    });
  }
  if (block && km) {
    const stufen = [0x160, 0x164, 0x168, 0x16C].map((o) => u32le(block, o) / 1000), summe = stufen.reduce((a, b) => a + b, 0);
    if (summe > 0 && summe <= km * 1.02) da('v_stufenkm', { liste: stufen, einheit: 'km', stellen: 0 });
  }
  return z;
}

function blockText(b, geheim = () => false) {
  const zeilen = [];
  for (let i = 0; i < b.length; i += 16) {
    zeilen.push(`${i.toString(16).padStart(4, '0')}: ` + b.slice(i, i + 16)
      .map((x, j) => (geheim(i + j) ? '**' : x.toString(16).toUpperCase().padStart(2, '0'))).join(' '));
  }
  return zeilen;
}
