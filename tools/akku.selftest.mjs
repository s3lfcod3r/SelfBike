// Prüft die Bereinigung der Akkuwerte (BES2) aus gen2-gen4-engine.js gegen echte Auslesungen.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../gen2-gen4-engine.js', import.meta.url), 'utf8');
const start = src.indexOf('const CELLS_IN_SERIES');
const end = src.indexOf('// Fast Charger lokal dekodieren');
const run = (dids) => {
  const model = { A: { dids } };
  const num = (tk, did, i = 0) => model[tk]?.dids[did]?.dec.parts[i]?.num ?? null;
  vm.runInNewContext(`${src.slice(start, end)};cleanBattery('A');`, { model, num });
  return (did) => num('A', did);
};
const byte = (b, mult = 0.02) => ({ raw: [b], dec: { n: '', parts: [{ name: 'x', num: b * mult, val: '' }] } });
const pack = ({ minor, volt, max, min, soc, ltMax = max, ltMin = 2 }) => ({
  '0103': { raw: [1, minor, 0, 0], dec: { n: '', parts: [{ num: 1 }, { num: minor }] } },
  '0413': { raw: [0, 0], dec: { n: '', parts: [{ num: volt }] } },
  '0510': byte(soc, 1), '0610': byte(max), '0600': byte(ltMax), '07a1': byte(min), '07a0': byte(ltMin),
});
let fails = 0;
const eq = (name, got, exp) => {
  const ok = exp === null ? got === null : got !== null && Math.abs(got - exp) < 0.0005;
  console.log(`  ${ok ? '✓' : '✗'} ${name}${ok ? '' : ` (ist: ${got}  soll: ${exp})`}`);
  if (!ok) fails++;
};

// Alte Akku-Software 1.7 (PowerPack 400, fünf Auslesungen)
for (const [volt, raw, exp] of [[40.293, 186, 4.026], [40.208, 180, 4.020], [40.22, 181, 4.021], [40.196, 179, 4.019], [36.373, 56, 3.640]]) {
  const v = run(pack({ minor: 7, volt, max: raw, min: 255, soc: 255 }));
  eq(`1.7 bei ${volt} V: höchste Zelle`, v('0610'), exp);
  for (const did of ['0510', '07a1', '07a0', '0600']) eq(`1.7 bei ${volt} V: ${did} ohne Wert`, v(did), null);
}
eq('1.7: unpassender Wert wird ausgeblendet', run(pack({ minor: 7, volt: 36.373, max: 186, min: 255, soc: 255 }))('0610'), null);
eq('1.7: ohne Gesamtspannung kein Wert', run(pack({ minor: 7, volt: null, max: 186, min: 255, soc: 255 }))('0610'), null);

// Neuere Software bleibt unverändert (1.11 und 1.12)
const v11 = run(pack({ minor: 11, volt: 41.426, max: 206, min: 206, soc: 100, ltMin: 138 }));
eq('1.11: Ladestand', v11('0510'), 100); eq('1.11: höchste Zelle', v11('0610'), 4.12);
eq('1.11: niedrigste Zelle', v11('07a1'), 4.12); eq('1.11: Tiefstwert', v11('07a0'), 2.76);
const v12 = run(pack({ minor: 12, volt: 35.658, max: 179, min: 178, soc: 37, ltMin: 121 }));
eq('1.12: Ladestand', v12('0510'), 37); eq('1.12: höchste Zelle', v12('0610'), 3.58);

console.log(fails ? `\n${fails} Fehler` : '\nAlles in Ordnung');
process.exit(fails ? 1 : 0);
