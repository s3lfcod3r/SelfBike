// Strecke und Energie je Fahrmodus (Smart System) – reine Lese-Abfrage (RPC ASSIST_MODE_STATISTICS).
// Am Rad wird nichts verändert; der Reader lässt für diese Adresse nur eine gültige Fahrmodus-Kennung durch.
// Antwort: F1 {F1 Strecke in m, F2 Energie in Wh}. Feldbedeutung aus bosch-bes3-reader (siehe data/ATTRIBUTION.md).

import { RPC, pbFields, encodeConfigId } from './messagebus.js';
import { ASSIST_MODE_STATISTICS } from './bike-reader.js';

const fieldMap = (bytes) => Object.fromEntries(pbFields(bytes).map((f) => [f.field, f.value]));

export async function readModeStats(reader, ids = [], names = []) {
  // Die Namensliste kann ein führendes „OFF“ enthalten, die Kennungsliste nicht
  const labels = names.length === ids.length + 1 && /^off$/i.test(String(names[0] ?? '').trim()) ? names.slice(1) : names;
  const out = [];
  for (const [i, id] of ids.entries()) {
    if (id === '0' || !/^[A-Za-z0-9_-]{1,32}$/.test(id)) continue; // leere/ungültige Slots überspringen
    try {
      const r = await reader.request(ASSIST_MODE_STATISTICS, RPC, encodeConfigId(id));
      if (!r || r.status !== 0) continue;
      const inner = fieldMap(r.payload)[1];
      const s = inner instanceof Uint8Array ? fieldMap(inner) : {};
      out.push({ id, name: labels[i] || `Mode ${i + 1}`, distance: typeof s[1] === 'number' ? s[1] : 0, energy: typeof s[2] === 'number' ? s[2] : 0 });
    } catch { /* Modus ohne Statistik – weglassen */ }
  }
  return out;
}
