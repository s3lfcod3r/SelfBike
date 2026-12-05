// Fahrmodi (Smart System) – reine Lese-Abfragen, am Rad wird nichts verändert.
// 4236 ASSIST_MODE_STATISTICS: F1 {F1 Strecke in m, F2 Energie in Wh}. Feldbedeutung aus bosch-bes3-reader (siehe data/ATTRIBUTION.md).
// 4240 READ_UDAM_VALUES: aktuelle Einstellungen je Modus {F1 Unterstützung, F2 Drehmoment Nm, F3 Dynamik,
//   F4 Tempo ×100, F5 Leistung W, F6 Extended Boost}. Unterstützung/Dynamik: Rohwert 100 = Standard, 10 je Stufe.
// Der Reader lässt für beide Adressen nur eine gültige Fahrmodus-Kennung als Argument durch.

import { RPC, pbFields, encodeConfigId } from './messagebus.js';
import { ASSIST_MODE_STATISTICS, ASSIST_MODE_VALUES } from './bike-reader.js';

const fieldMap = (bytes) => Object.fromEntries(pbFields(bytes).map((f) => [f.field, f.value]));
const flat = (bytes) => Object.fromEntries(pbFields(bytes).filter((f) => f.wire === 0).map((f) => [f.field, f.value]));
const n = (v) => (typeof v === 'number' && isFinite(v) ? v : null);
const step = (raw) => (n(raw) == null ? null : Math.round((raw - 100) / 10));

// Rohwerte → lesbare Einstellungen (null = nicht gemeldet)
export function modeSettings(raw) {
  if (!raw || !Object.keys(raw).length) return null;
  // Zusatzfelder ab F7: der CX Gen5 (BDU3840) meldet hier weitere Einstellungen (Traktionskontrolle,
  // Drivetrain Tensioner). Noch nicht gedeutet – wir erfassen sie roh, damit der Export sie zeigt und
  // wir die genaue Bedeutung/Skalierung an einem echten Gen5-Rad abgleichen können (keine geratenen Werte).
  const extra = {};
  for (const k of Object.keys(raw)) { const f = +k; if (f >= 7) { const v = n(raw[k]); if (v != null) extra[f] = v; } }
  return {
    assist: step(raw[1]), dynamics: step(raw[3]),
    // Drehmoment kommt am Rad direkt in Nm (am Bosch-Bericht abgeglichen: 85 = 85 Nm). Nur ein Wert über 200
    // kann kein Nm sein – dann ist er in Zehntel gemeldet.
    torque: n(raw[2]) != null ? (raw[2] > 200 ? raw[2] / 10 : raw[2]) : null,
    speed: n(raw[4]) != null ? raw[4] / 100 : null,
    power: n(raw[5]),
    boost: n(raw[6]),
    // CX Gen5 (BDU3840): F7 = Traktionskontrolle (0 Aus, 1 Niedrig, 2 Mittel, 3 Hoch), F8 = Drivetrain Tensioner (0 aus, 1 an).
    // Am echten Gen5-Rad gegen die Bosch-Flow-App abgeglichen (Santa Cruz, 05.12.2026): F6 Extended Boost passte exakt, F7/F8 zugeordnet.
    traction: n(raw[7]),
    tensioner: n(raw[8]),
    // Alle Rohfelder (für den Export) und evtl. noch ungedeutete Zusatzfelder (ab F9) getrennt.
    raw: { ...raw },
    extra: Object.keys(extra).length ? extra : null,
  };
}

export async function readModeStats(reader, ids = [], names = []) {
  if (!reader) return []; // Verbindung schon weg (z. B. Abbruch mitten im Verbinden) → sauber leer statt Absturz
  // Die Namensliste kann ein führendes „OFF“ enthalten, die Kennungsliste nicht
  const labels = names.length === ids.length + 1 && /^off$/i.test(String(names[0] ?? '').trim()) ? names.slice(1) : names;
  const out = [];
  for (const [i, id] of ids.entries()) {
    if (id === '0' || !/^[A-Za-z0-9_-]{1,32}$/.test(id)) continue; // leere/ungültige Slots überspringen
    const m = { id, name: labels[i] || `Mode ${i + 1}`, distance: null, energy: null, settings: null };
    try {
      const r = await reader.request(ASSIST_MODE_STATISTICS, RPC, encodeConfigId(id));
      if (r && r.status === 0) {
        const inner = fieldMap(r.payload)[1];
        const s = inner instanceof Uint8Array ? fieldMap(inner) : {};
        m.distance = n(s[1]) ?? 0; m.energy = n(s[2]) ?? 0;
      }
    } catch { /* Modus ohne Statistik */ }
    try {
      const r = await reader.request(ASSIST_MODE_VALUES, RPC, encodeConfigId(id));
      if (r && r.status === 0) m.settings = modeSettings(flat(r.payload));
    } catch { /* Modus ohne Einstellungen */ }
    if (m.distance != null || m.settings) out.push(m);
  }
  return out;
}
