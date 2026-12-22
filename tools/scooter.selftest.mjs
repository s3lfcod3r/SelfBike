// Selbsttest der E-Scooter-Seite:  node tools/scooter.selftest.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LANGS, Mitschnitt, hex } from '../marken/kern.js';
import { ABE } from '../e-scooter/abe.js';
import { sucheAbe } from '../e-scooter/suche.js';
import { NinebotKrypto } from '../e-scooter/ninebot-krypto.js';
import * as L from '../e-scooter/leser.js';
import * as B from '../e-scooter/beispiel.js';

const finde = (e, k) => e.bereiche.flatMap((x) => x.zeilen).find((z) => z.k === k);
const hinweise = (e) => e.hinweise.map((h) => h.k);
async function lauf(ble, frage) {
  const log = new Mitschnitt(), K = L.erkenne(ble), l = new K(ble, log);
  l.frage = frage;
  await ble.oeffne();
  try { await l.verbinde(); const e = await l.scanne(); return { e, l, K, log: log.zeilen.join('\n') }; } finally { await ble.schliesse(); }
}
const h = (s) => s.match(/../g).map((x) => parseInt(x, 16));
const glatt = (b) => hex(b).replaceAll(' ', '').toLowerCase();

const tests = {
  async 'Ninebot: Verschlüsselung gleich den unabhängig erzeugten Vergleichswerten'() {
    const k = await NinebotKrypto.neu('N4GSD1939C0123'), app = Array.from({ length: 16 }, (_, i) => i + 16);
    assert.equal(glatt(await k.verschluessele(h('5aa5003d215b00'))), '5aa500a7593873000046ff0000');
    await k.setzeGeraet(Array.from({ length: 16 }, (_, i) => i)); k.zaehler = 5;
    assert.equal(glatt(await k.verschluessele(h('5aa5013d20011002'))), '5aa50198795ab2a17d127aed0006');
    assert.equal(glatt(await k.verschluessele([...h('5aa5103d215c00'), ...app])), '5aa5103fdaf864a10da83e7afeb93c511a82f120a6204a4955e2790007');
    await k.setzeApp(app);
    const v = await k.verschluessele(h('5aa5013d20011002'));
    assert.equal(glatt(v), '5aa501a070c9d2ce8e5a74740008');
    assert.equal(glatt(await k.entschluessele(v)), '5aa5013d20011002');
  },
  async 'Ninebot: deutsche Version unauffällig, Taste wird verlangt, Seriennummer geschwärzt'() {
    let taste = 0;
    const { e, K, log } = await lauf(new B.BeispielNinebot(), () => { taste++; });
    assert.equal(K, L.NinebotLeser); assert.equal(taste, 1); assert.deepEqual(hinweise(e), []); assert.equal(e.pruefbar, true);
    assert.equal(finde(e, 'v_modell').text, 'G30D'); assert.equal(finde(e, 'v_sw').text, '1.6.3'); assert.equal(finde(e, 'v_tempo').v, 20); assert.equal(finde(e, 'v_soh').v, 96);
    assert.ok(Math.abs(finde(e, 'v_km').v - 1260.56) < 0.01);
    assert.ok(!log.includes(hex([...'2140C0001'].map((c) => c.charCodeAt(0)))), 'Seriennummer im Mitschnitt');
  },
  async 'Ninebot: Auslandsversion und hohe Grenze fallen auf (auch unverschlüsselt)'() {
    const { e } = await lauf(new B.BeispielNinebot({ sn: 'N4GSD2140C0001', grenze: 350, verschluesselt: false }));
    assert.deepEqual(hinweise(e), ['h_ausland', 'h_tempo']);
  },
  'Ninebot: unbekannte Ausführung wird nicht verdächtigt'() { assert.deepEqual(L.ninebotModell('1CGXX2540C0001'), { modell: 'Max G3', deutsch: null }); },
  async 'Xiaomi: alter M365 lesbar, neuer wird erklärt statt gekoppelt'() {
    const { e, K } = await lauf(new B.BeispielXiaomi());
    assert.equal(K, L.XiaomiLeser); assert.equal(finde(e, 'v_km').v, 1000); assert.equal(finde(e, 'v_sw').text, '1.3.4'); assert.equal(e.pruefbar, false);
    await assert.rejects(lauf(new B.BeispielXiaomi(true)), (x) => x.schluessel === 'st_xiaomi');
  },
  async 'Navee: DE unauffällig, US fällt auf, Seriennummer geschwärzt'() {
    const a = await lauf(new B.BeispielNavee()), b = await lauf(new B.BeispielNavee('US'));
    assert.deepEqual(hinweise(a.e), []); assert.deepEqual(hinweise(b.e), ['h_region']); assert.equal(finde(a.e, 'v_typ').text, '2529'); assert.equal(finde(a.e, 'v_zyklen').v, 41); assert.equal(finde(a.e, 'v_soh').v, 98);
    assert.ok(!a.log.includes('31 32 33 34 35') && !a.log.includes('41 42 43')); assert.ok(a.log.includes('44 45'));
  },
  async 'SoFlow: von allein und auf verschlüsselte Nachfrage'() {
    for (const x of [true, false]) { const { e, K } = await lauf(new B.BeispielSoflow(x)); assert.equal(K, L.SoflowLeser); assert.equal(finde(e, 'v_km').v, 1873); assert.equal(finde(e, 'v_soc').v, 71); assert.equal(e.pruefbar, false); }
  },
  async 'ePowerFun/Streetbooster: Tempogrenze'() {
    const a = await lauf(new B.BeispielZyd()), b = await lauf(new B.BeispielZyd({ name: 'STREETBOOSTER', grenze: 350 }));
    assert.deepEqual(hinweise(a.e), []); assert.equal(finde(a.e, 'v_km').v, 912); assert.equal(a.l.marke, 'ePowerFun'); assert.equal(b.l.marke, 'Streetbooster'); assert.deepEqual(b.e.hinweise, [{ k: 'h_tempo', vars: { n: 35 } }]);
  },
  async 'ePowerFun: PIN kommt nur vom Nutzer und steht nie im Mitschnitt'() {
    const { e, log } = await lauf(new B.BeispielZyd({ pin: '123456' }), async () => '123456');
    assert.equal(finde(e, 'v_soc').v, 83); assert.ok(!log.includes('31 32 33 34 35 36') && !log.includes('123456'));
    await assert.rejects(lauf(new B.BeispielZyd({ pin: '123456' }), async () => '000000'), (x) => x.schluessel === 'st_pin');
  },
  async 'iScooter: beide Bauarten'() {
    const k = await lauf(new B.BeispielKcq()), i = await lauf(new B.BeispielIx4()), ok = await lauf(new B.BeispielIx4(20));
    assert.deepEqual(hinweise(k.e), ['h_tempo']); assert.deepEqual(finde(k.e, 'v_tempostufen').liste, [20, 50, 50]);
    assert.equal(finde(i.e, 'v_tempo').v, 45); assert.equal(finde(i.e, 'v_tempomax').v, 45); assert.equal(finde(i.e, 'v_km').v, 666); assert.deepEqual(hinweise(ok.e), []);
  },
  async 'Unbekannte Marke: Standardwerte, keine Bewertung'() { const { e, K } = await lauf(new B.BeispielUnbekannt()); assert.equal(K, L.StandardLeser); assert.equal(finde(e, 'v_modell').text, 'X1'); assert.equal(e.pruefbar, false); },
  'Nur lesen: Schreibbefehle aller Marken werden abgewiesen'() {
    const f = (K) => new K({ name: '' }, null);
    const verboten = [[L.NinebotLeser, [0x5A, 0xA5, 2, 0x3D, 0x20, 2, 0x73, 0xFA, 0]], [L.NinebotLeser, [0x5A, 0xA5, 2, 0x3D, 0x20, 3, 0x73, 0xFA, 0]], [L.XiaomiLeser, [0x55, 0xAA, 4, 0x20, 3, 0x7C, 1, 0, 0x5B, 0xFF]],
      [L.NaveeLeser, [0x55, 0xAA, 0, 0x6E, 0x6D, 0xFE, 0xFD]], [L.SoflowLeser, [0xD7, 7, 0xA9, 0, 0, 0xC8, 0x78]], [L.ZydLeser, h('ab000ac2030610049efd')], [L.ZydLeser, [1, 0x17, 0, 0x20]], [L.KcqLeser, [0xAA, 0xCC, 0xA7, 0x28, 0x28, 0x8F, 0x5E, 0xEE]], [L.Ix4Leser, h('1aa13602012d6fe11ff1')]];
    for (const [K, b] of verboten) assert.equal(f(K).erlaubt(b), false, `${K.name}: ${hex(b)}`);
    assert.equal(glatt(L.ZydLeser.TEMPO), '01030020000185c0');
  },
  'Zulassungsliste: Suche nach Nummer, Marke und Modell'() {
    assert.ok(ABE.length > 440); assert.ok(ABE.every((r) => /^[NP]\d{3}$/.test(r[0]) && r[1]));
    assert.equal(sucheAbe('P541')[0][1], 'MAX3'); assert.equal(sucheAbe(' p 541 ')[0][0], 'P541'); assert.ok(sucheAbe('xiaomi 4 pro').length >= 3); assert.ok(sucheAbe('ninebot max g3').some((r) => r[0] === 'P541'));
    assert.deepEqual(sucheAbe('gibtsnicht'), []); assert.deepEqual(sucheAbe('x'), []);
  },
  async 'Sprachen: 13-mal vollständig, alle benutzten Schlüssel vorhanden'() {
    const lade = async (p, c) => (await import(`../${p}/i18n/${c}.js`)).default, de = await lade('e-scooter', 'de'), platz = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    for (const c of Object.keys(LANGS)) { const d = await lade('e-scooter', c); assert.deepEqual(Object.keys(d).sort(), Object.keys(de).sort(), c); for (const k of Object.keys(de)) { assert.ok(d[k], `${c}:${k}`); assert.equal(platz(d[k]), platz(de[k]), `${c}:${k}`); } }
    const alle = { ...await lade('marken', 'de'), ...de };
    const q = ['seite.js', 'leser.js', 'verbindung.js', 'index.html'].map((f) => readFileSync(new URL(`../e-scooter/${f}`, import.meta.url), 'utf8')).join('\n');
    const benutzt = new Set([...[...q.matchAll(/'((?:v|b|h|a|st|m|c|e|s)_[a-z0-9]+)'/g)].map((m) => m[1]), ...[...q.matchAll(/data-t="(\w+)"/g)].map((m) => m[1]), ...[...q.matchAll(/\bt\('(\w+)'/g)].map((m) => m[1])]);
    for (const k of benutzt) assert.ok(k in alle, `Schlüssel ${k} fehlt`);
  },
};
let schlecht = 0;
await Promise.all(Object.entries(tests).map(async ([n, f]) => { try { await f(); console.log(`✓ ${n}`); } catch (e) { schlecht++; console.error(`✗ ${n}\n   ${e.stack.split('\n').slice(0, 4).join('\n   ')}`); } }));
process.exit(schlecht ? 1 : 0);
