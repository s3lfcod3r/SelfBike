// Selbsttest Schiebehilfe:  node tools/walk.selftest.mjs
// Geschwindigkeit nur von 2,0 km/h bis zur Herstellervorgabe des Rads (6181), nie darüber und nur mit Freigabe.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { planDisplay, planRestore, walkSpeedRange, applyPlan } from '../lib/bike-writer.js';
import { decoders, encodeWalkAssist } from '../lib/messagebus.js';

const point = (value, raw) => ({ status: 'ok', value, text: '', rawHex: String(raw ?? JSON.stringify(value)) });
const state = ({ speed = 400, enabled = true, max = 400, configurable = true } = {}) => ({
  motorBikeId: point('RAD'), walkAssist: point({ enabled, maxSpeed: speed }), walkAssistOem: point({ enabled: true, maxSpeed: max, configurable }),
});
const plan = (s, target) => planDisplay(s, target).steps;

// Bereich
assert.deepEqual(walkSpeedRange(state()), { min: 200, max: 400, step: 10 });
assert.equal(walkSpeedRange(state({ max: 900 })).max, 600);
assert.equal(walkSpeedRange(state({ configurable: false })), null);
assert.equal(walkSpeedRange(state({ max: 0 })), null);
assert.equal(walkSpeedRange({}), null);

// Erlaubt: runter und wieder hoch bis zur Vorgabe; an/aus lässt die Geschwindigkeit stehen
assert.deepEqual(plan(state(), { walkSpeed: 300 })[0].payload, encodeWalkAssist({ enabled: true, maxSpeed: 300 }));
assert.equal(plan(state({ speed: 200 }), { walkSpeed: 400 }).length, 1);
assert.equal(plan(state(), { walkAssist: true, walkSpeed: 400 }).length, 0);
assert.deepEqual(decoders.walkAssist(plan(state(), { walkAssist: false, walkSpeed: null })[0].payload).value, { enabled: false, maxSpeed: 400 });

// Verboten
for (const v of [410, 600, 190, 0, 305, 300.5, NaN]) assert.throws(() => plan(state(), { walkSpeed: v }), undefined, String(v));
assert.throws(() => plan(state({ configurable: false }), { walkSpeed: 300 }));
assert.throws(() => plan(state({ max: 0 }), { walkSpeed: 300 }));

// Backup stellt die alte Geschwindigkeit wieder her
const restored = planRestore(state({ speed: 300 }), { createdAt: new Date().toISOString(), bikeId: 'RAD', rows: [{ key: 'walkAssist', ...point({ enabled: true, maxSpeed: 400 }) }] });
assert.equal(restored.steps.find((s) => s.key === 'walkAssist')?.maxSpeed, 400);

// Direkt vor dem Schreiben: Herstellervorgabe inzwischen niedriger → nichts wird geschrieben
const run = async (oemNow) => {
  const s = state(); let cur = s.walkAssist; const writes = [];
  const reader = {
    readPoint: async (p) => p.key === 'walkAssistOem' ? point({ maxSpeed: oemNow, configurable: true }) : p.key === 'walkAssist' ? cur : s[p.key],
    request: async (address, type, payload) => { writes.push(address); cur = { ...point(decoders.walkAssist(payload).value) }; return { status: 0 }; },
  };
  let error = null;
  try { await applyPlan(reader, planDisplay(s, { walkSpeed: 300 }), s); } catch (e) { error = e; }
  return { writes, error, cur };
};
const good = await run(400);
assert.equal(good.error, null); assert.deepEqual(good.writes, [6182]); assert.equal(good.cur.value.maxSpeed, 300);
const bad = await run(250);
assert.ok(bad.error); assert.deepEqual(bad.writes, []);

// BES2 (Motor 0125): nur 1 Byte, nur 0 oder 1. Schreibteil der Engine mit einem nachgebauten Motor laufen lassen.
const engine = readFileSync(new URL('../gen2-gen4-engine.js', import.meta.url), 'utf8');
const part = engine.slice(engine.indexOf('const WRITE_OK='), engine.indexOf('// Service als erledigt eintragen'))
  + engine.slice(engine.indexOf('async function writeFieldMulti('), engine.indexOf('// Fehlerspeicher lesen (UDS'));
const motor = (reject = false) => {
  const sent = []; let value = 1;
  const request = async (t, pdu) => {
    if (pdu[0] === 0x22) return Uint8Array.of(0x62, pdu[1], pdu[2], value);
    sent.push([...pdu]);
    if (reject) return Uint8Array.of(0x7f, 0x2e, 0x31);
    value = pdu[3]; return Uint8Array.of(0x6e, pdu[1], pdu[2]);
  };
  const none = async () => {};
  const api = new Function('request', 'TARGETS', 'openSession', 'precheck', 'detectDisplaySlot', 'sendKey', 'slotOf', 'concat', 'hex', 'pad',
    `let busy=0, device={}; ${part}; return { writeField, writeFieldMulti, restoreField };`)(request, [{ key: 'M' }], none, none, none, none, () => 0,
    (l) => Uint8Array.from(l.flatMap((x) => [...x])), String, String);
  return { api, sent };
};
{
  const { api, sent } = motor();
  assert.deepEqual((await api.writeField('M', '0125', 0, [0])).after, [0]);
  assert.deepEqual((await api.restoreField('M', '0125', [1])).after, [1]);
  assert.deepEqual(sent, [[0x2e, 0x01, 0x25, 0], [0x2e, 0x01, 0x25, 1]]);
  for (const bytes of [[2], [255], [], [1, 0]]) {
    await assert.rejects(api.writeField('M', '0125', 0, bytes));
    await assert.rejects(api.restoreField('M', '0125', bytes));
  }
  await assert.rejects(api.writeField('M', '0125', 1, [1]));
  await assert.rejects(api.writeFieldMulti('M', '0125', [{ pos: 0, bytes: [1] }]));
  await assert.rejects(api.writeField('M', '0170', 0, [1])); // Radumfang bleibt gesperrt
  assert.equal(sent.length, 2);
  await assert.rejects(motor(true).api.writeField('M', '0125', 0, [0]), (e) => e.nrc === 0x31);
}
console.log('✓ Schiebehilfe-Selbsttest bestanden');
