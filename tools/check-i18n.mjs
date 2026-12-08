#!/usr/bin/env node
// Vor-Release-Check für die Übersetzungen (ohne Browser, nur Node).
//
// Prüft zwei Dinge:
//   1) Vollständigkeit: Jede Sprache in lib/i18n/ hat alle Schlüssel, die Deutsch hat.
//      Fehlt einer, fällt die App dort auf Deutsch zurück – genau das soll hier auffallen.
//   2) Referenzen (nur Warnung): Jeder fest im Code verwendete t('…')-Schlüssel und jedes
//      data-i18n*-Attribut im HTML existiert im deutschen Wörterbuch.
//
// Start:  node tools/check-i18n.mjs
// Exit-Code 1, wenn eine Sprache unvollständig ist oder eine Datei nicht lädt.
// (Dynamische Schlüssel wie t(`dp.${key}`) kann ein statischer Check nicht sehen – daher nur Warnung.)

import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const I18N = join(ROOT, 'lib', 'i18n');
const LANGS = ['de', 'en', 'fr', 'it', 'es', 'pt', 'nl', 'pl', 'cs', 'da', 'sv', 'fi', 'hu'];

const files = readdirSync(I18N).filter((f) => f.endsWith('.js'));

// Alle Teildateien einer Sprache (<code>.js, <code>.2.js … <code>.12.js) zu einem Wörterbuch mischen.
async function dictFor(lang) {
  const parts = files
    .filter((f) => f === `${lang}.js` || (f.startsWith(`${lang}.`) && /^\d+\.js$/.test(f.slice(lang.length + 1))))
    .sort();
  const out = {};
  for (const f of parts) {
    const mod = await import(new URL(`../lib/i18n/${f}`, import.meta.url).href);
    Object.assign(out, mod.default);
  }
  return out;
}

let fail = false;

// 1) Vollständigkeit je Sprache gegen Deutsch
const de = await dictFor('de');
const deKeys = Object.keys(de);
console.log(`Deutsch: ${deKeys.length} Schlüssel\n`);

for (const lang of LANGS) {
  let d;
  try { d = await dictFor(lang); }
  catch (e) { console.log(`  ${lang.padEnd(3)} LADEFEHLER: ${e.message}`); fail = true; continue; }
  const missing = lang === 'de' ? [] : deKeys.filter((k) => !(k in d));
  const flag = missing.length ? 'FEHLT' : 'ok';
  console.log(`  ${lang.padEnd(3)} ${String(Object.keys(d).length).padStart(4)} Schlüssel  [${flag}]`);
  if (missing.length) { fail = true; console.log(`       fehlend: ${missing.join(', ')}`); }
}

// 2) Referenzen im Code (nur Warnung) – feste t('…')-Schlüssel und data-i18n*-Attribute
const CODE = ['app.js', 'gen2-gen4.js', 'gen2-gen4-engine.js', 'smart.html', 'gen2-gen4.html', 'index.html', 'chooser.js'];
const referenced = new Set();
for (const rel of CODE) {
  let src;
  try { src = readFileSync(join(ROOT, rel), 'utf8'); } catch { continue; }
  // Nur das eigenständige t('…') (nicht SBReport.t(…) des Berichts) und data-i18n*-Attribute.
  for (const m of src.matchAll(/(?<![\w.])t\(\s*'([^']+)'/g)) referenced.add(m[1]);
  for (const m of src.matchAll(/(?<![\w.])t\(\s*"([^"]+)"/g)) referenced.add(m[1]);
  for (const m of src.matchAll(/data-i18n(?:-html|-placeholder|-title)?="([^"]+)"/g)) referenced.add(m[1]);
}
const unknownRefs = [...referenced]
  .filter((k) => !k.endsWith('.') && !k.startsWith('tip.')) // Verkettungs-Präfixe und Tooltip-Dict (eigenes System) raus
  .filter((k) => !(k in de)).sort();
if (unknownRefs.length) {
  console.log(`\nWarnung: ${unknownRefs.length} fest referenzierte Schlüssel fehlen im Deutschen (evtl. Tippfehler):`);
  console.log('  ' + unknownRefs.join(', '));
}

console.log(`\n${fail ? 'FEHLER: mindestens eine Sprache unvollständig.' : 'Alles vollständig.'}`);
process.exit(fail ? 1 : 0);
