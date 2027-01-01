// Startseite: ein Knopf für alle Räder. Erkennt BES2 oder BES3 am USB-Gerät und öffnet die passende Seite.
// Hier wird nur geschaut, welches Gerät dranhängt. Geöffnet und gelesen wird erst auf der jeweiligen Seite.
import { BOSCH_VID, SMART_SYSTEM_PIDS } from '../lib/mcsp-usb.js';
import { dialog, ic } from './dialog.js';
import { T, beiSprache } from './sprache.js';

const HID_KLASSE = 3;
const FILTER = { filters: [{ vendorId: BOSCH_VID }] };
const usb = () => navigator.usb;
const hid = () => navigator.hid;
const bosch = (d) => d.vendorId === BOSCH_VID;

function system(d) {
  if (SMART_SYSTEM_PIDS.includes(d.productId)) return 'bes3';
  const istHid = (d.configurations ?? []).some((c) => (c.interfaces ?? []).some((i) => (i.alternates ?? []).some((a) => a.interfaceClass === HID_KLASSE)));
  return istHid ? 'bes2' : null; // unbekanntes Bosch-Gerät: nicht raten
}

// Räder, die der Browser schon kennt und die gerade angesteckt sind
async function bekannt() {
  const u = usb() ? (await usb().getDevices()).filter(bosch).map(system).filter(Boolean) : [];
  if (hid() && (await hid().getDevices()).some(bosch)) u.push('bes2');
  return [...new Set(u)];
}

function weiter(sys) {
  if (sys === 'bes2' && !hid()) {
    return meldung(T('bes2Nein'), T('bes2NeinT'));
  }
  location.href = sys === 'bes3' ? 'smart.html?auto=1' : 'gen2-gen4.html?auto=1';
}

function meldung(titel, text, knoepfe = []) {
  const d = dialog();
  d.innerHTML = `<div class="d-kopf"><h2 tabindex="-1">${titel}</h2><button class="d-zu" aria-label="${T('zu')}">${ic('x')}</button></div>
    <div class="v-text">${text}</div><div class="v-knoepfe">${knoepfe.map(([n], i) => `<button type="button" class="btn ${i ? 'btn-ghost' : 'btn-primary'}" data-i="${i}">${n}</button>`).join('')}</div>`;
  d.querySelector('.d-zu').onclick = () => d.close();
  d.querySelector('.v-knoepfe').onclick = (e) => {
    const b = e.target.closest('[data-i]');
    if (b) { d.close(); knoepfe[b.dataset.i][1](); }
  };
}

const zuBes2 = async () => {
  try {
    const l = await hid().requestDevice(FILTER);
    if (l.length) weiter('bes2'); else nichts();
  } catch (e) { fehler(e); }
};
const nichts = () => meldung(T('keins'), `<ul><li>${T('f1')}</li><li>${T('f2')}</li><li>${T('f3')}</li></ul>`,
  [[T('nochmal'), suche], ...(hid() ? [[T('nurBes2'), zuBes2]] : []), [T('selbst'), () => vonHand(true)]]);
const fehler = (e) => meldung(T('fehl'), `${T('fehlT')}<small>${String(e?.name ?? 'Error').replace(/[^\w ]/g, '')}</small>`, [[T('nochmal'), suche]]);

async function suche() {
  if (!window.isSecureContext || (!usb() && !hid())) {
    return meldung(T('keinUsb'), T('keinUsbT'));
  }
  knopf.disabled = true;
  try {
    const da = await bekannt();
    if (da.length === 1) return weiter(da[0]);
    if (da.length > 1) return meldung(T('zwei'), T('zweiT'), [['BES3', () => weiter('bes3')], ['BES2', () => weiter('bes2')]]);
    if (!usb()) return await zuBes2();
    // Die Android-App trennt BES3 (USB) und BES2 (HID). Ist noch nichts freigegeben, lieber kurz fragen, sonst meldet sie bei BES2 fälschlich „nicht gefunden".
    if (window.__sbBridge) return meldung(T('system'), T('zweiT'), [['BES3 (Smart System)', () => weiter('bes3')], ['BES2', () => weiter('bes2')]]);
    const s = system(await usb().requestDevice(FILTER));
    if (s) return weiter(s);
    meldung(T('fremd'), T('fremdT'), [[T('selbst'), () => vonHand(true)]]);
  } catch (e) {
    if (e?.name === 'NotFoundError') nichts(); else fehler(e);
  } finally { knopf.disabled = false; }
}

const kasten = document.createElement('div');
kasten.className = 'v-start';
kasten.innerHTML = '<button type="button" class="btn btn-primary" id="radVerbinden"></button><p></p><button type="button" class="btn btn-ghost v-demo"></button>';
document.querySelector('.hero').append(kasten);
const knopf = kasten.querySelector('#radVerbinden');
kasten.querySelector('.v-demo').onclick = () => meldung(T('demoF'), T('demoT'), [
  ['BES3 (Smart System)', () => { location.href = 'smart.html?demo=1'; }], ['BES2', () => { location.href = 'gen2-gen4.html?demo=1'; }]]);

// Auswahl von Hand, falls die Erkennung mal nicht passt
const mehr = document.createElement('button');
mehr.type = 'button'; mehr.className = 'v-mehr';
document.querySelector('.hero').after(mehr);
beiSprache(() => {
  knopf.textContent = T('knopf');
  kasten.querySelector('p').textContent = T('knopfT');
  kasten.querySelector('.v-demo').textContent = T('demo');
  mehr.textContent = T('system');
});
function vonHand(auf) {
  document.body.classList.toggle('v-zu', !auf);
  mehr.setAttribute('aria-expanded', String(auf));
  if (!auf) return;
  window.dispatchEvent(new Event('resize')); // die Startseite gleicht dabei die Zeilen beider Karten an, zugeklappt geht das nicht
  document.querySelector('.grid').scrollIntoView({ block: 'nearest' });
}
mehr.onclick = () => vonHand(document.body.classList.contains('v-zu'));
vonHand(false);
knopf.onclick = suche;
// Nach „Zurück" im Browser ist der Knopf sonst noch gesperrt
window.addEventListener('pageshow', () => { knopf.disabled = false; });
