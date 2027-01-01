// Texte der neuen Ansicht in 13 Sprachen. Richtet sich nach <html lang>, das die Seiten beim Umschalten setzen.
import de from './sprachen/de.js';

const ALLE = ['de', 'en', 'fr', 'it', 'es', 'pt', 'nl', 'pl', 'cs', 'da', 'sv', 'fi', 'hu'];
const W = document.documentElement;
const hoerer = [];
let texte = de;

export const T = (k, s = '') => (texte[k] ?? de[k]).replace('{s}', s);
// f läuft sofort und nach jedem Sprachwechsel
export const beiSprache = (f) => { hoerer.push(f); f(); };

async function lade() {
  const l = W.lang;
  if (!ALLE.includes(l)) return;
  let neu = de;
  if (l !== 'de') try { neu = (await import(`./sprachen/${l}.js`)).default; } catch (e) { return; }
  if (W.lang !== l || neu === texte) return; // inzwischen wieder umgeschaltet
  texte = neu;
  for (const f of hoerer) f();
}
new MutationObserver(lade).observe(W, { attributes: true, attributeFilter: ['lang'] });
await lade();
