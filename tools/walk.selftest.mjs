// Selbsttest Schiebehilfe:  node tools/walk.selftest.mjs
// Geschwindigkeit nur von 2,0 km/h bis zur Herstellervorgabe des Rads (6181), nie darüber und nur mit Freigabe.
import assert from 'node:assert/strict';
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
console.log('✓ Schiebehilfe-Selbsttest bestanden');
