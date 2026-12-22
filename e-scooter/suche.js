// Suche in der amtlichen Zulassungsliste: nach ABE-Nummer, Marke oder Modell. Alle Wörter müssen vorkommen.
import { ABE } from './abe.js';

const glatt = (s) => s.toLowerCase().replace(/[^a-z0-9äöüß]+/g, ' ').trim();
const LISTE = ABE.map((r) => ({ r, text: glatt(r.join(' ')), dicht: glatt(r.join(' ')).replaceAll(' ', '') }));

export function sucheAbe(eingabe) {
  const e = glatt(eingabe);
  if (e.replaceAll(' ', '').length < 2) return [];
  const nummer = e.replaceAll(' ', '');
  if (/^[np]\d{3}$/.test(nummer)) return LISTE.filter((x) => x.r[0].toLowerCase() === nummer).map((x) => x.r);
  const worte = e.split(' ');
  return LISTE.filter((x) => worte.every((w) => x.text.includes(w) || x.dicht.includes(w))).map((x) => x.r);
}
