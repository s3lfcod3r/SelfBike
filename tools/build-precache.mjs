// Erzeugt sw-precache.json: die Liste aller App-Dateien, die der Service Worker beim
// Installieren vorlädt (für vollständige Offline-Nutzung). Nach dem Hinzufügen neuer
// Seiten/Skripte/Sprachen/Assets einmal `node tools/build-precache.mjs` ausführen.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);

const out = [];
const add = (f) => { if (fs.existsSync(f)) out.push(f.split('\\').join('/')); };

for (const f of fs.readdirSync('.')) if (f.endsWith('.html')) add(f);
['app.js', 'chooser.js', 'gen2-gen4-engine.js', 'gen2-gen4.js', 'gen2-gen4-loader.js', 'hilfe.js', 'kompatibilitaet.js',
  'sw-register.js', 'lib/version.js'].forEach(add);

const walkJs = (d) => {
  for (const f of fs.readdirSync(d)) {
    const fp = d + '/' + f;
    const st = fs.statSync(fp);
    if (st.isDirectory()) walkJs(fp);
    else if (f.endsWith('.js')) add(fp);
  }
};
walkJs('lib');
walkJs('faults');
walkJs('design');

const walkAssets = (d) => {
  if (!fs.existsSync(d)) return;
  for (const f of fs.readdirSync(d)) {
    const fp = d + '/' + f;
    const st = fs.statSync(fp);
    if (st.isDirectory()) walkAssets(fp);
    else if (/\.(css|png|svg|ico|ttf|woff2?|webp|jpg|jpeg)$/i.test(f)) add(fp);
  }
};
walkAssets('brand');
walkAssets('design');

const list = [...new Set(out)].sort();
fs.writeFileSync('sw-precache.json', JSON.stringify(list) + '\n');
console.log('sw-precache.json geschrieben:', list.length, 'Dateien');
