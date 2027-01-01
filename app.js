// SelfBike – Startseite (index.html). Eigene Datei statt Inline-Skript, damit die CSP kein 'unsafe-inline' braucht.
import { McspUsb } from './lib/mcsp-usb.js';
import { BikeReader, DISPLAY_LANGUAGES, RESET_RIDE_STATS } from './lib/bike-reader.js';
import { READ_PLAN, CORE_PLAN, DIAG_PLAN } from './lib/datapoints.js';
import { hex, pbSummary, RPC } from './lib/messagebus.js';
import { CLEAR_TARGETS, CMD, enableClear, disableClear, clearPayload, deleteIssuePayload, isClearable } from './lib/fault-actions.js';
import {
  readAll, byKey, heartbeat, planLight, planLightSwitch, planLightDisable, planService, planDisplay, walkSpeedRange, planPorts, planRestore, startModeOptions, applyPlan, guardedKeys, LIGHT_MODES,
} from './lib/bike-writer.js';
import { DemoUsb } from './lib/demo-usb.js';
import { showConnectHint } from './lib/connect-hint.js';
import { savePending, loadPending, clearPending, checkPending, batteryChecks, rangeEstimate, fullCycles } from './lib/care.js';
import { createBackup, backupFileName, pickBackupFile, writeBackupFile, parseBackup, recordOutcome, storedBackups, usesSavePicker } from './lib/backup.js';
import { readFaults, readFaultSource, FAULT_SOURCES, decodeFaultReply } from './lib/diagnostics.js';
import { loadCatalog, lookupIssue } from './lib/issue-catalog.js';
import { describeFault, codeHex, bySeverity } from './lib/fault-categories.js';
import { withProductName } from './lib/product-names.js';
import { VERSION, CHANGELOG_URL } from './lib/version.js';
import { checkForUpdate } from './lib/version-check.js';
import { loadOwnTexts } from './lib/own-fault-texts.js';
import { buildUnifiedReportHtml } from './lib/report.js';
import { readModeStats } from './lib/mode-stats.js';
import { addSnapshot, snapshotFromRows, historyFor } from './lib/history.js';
import { LANGS, t, setLang, detectLang, applyStatic, fmtNum, fmtDate, fmtDateTime, lang } from './lib/i18n.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const km = (m, digits = 0) => `${fmtNum(m / 1000, digits)} km`;

let usb = null;
let reader = null;
let rows = [];
let S = {};
let faults = [];
let lastRead = null;
let busy = false;
let blocked = false;   // nach unklarem Schreibversuch
let demo = false;
let tab = 'home';
let pending = null;    // { plan, state }
// Protokoll dieser Sitzung (auch im Demo, wo Backups bewusst nicht gespeichert werden): {createdAt, title, steps, outcome}.
// Die Protokoll-Seite mischt das mit den gespeicherten Backups (echte Änderungen bleiben über Sitzungen erhalten).
const sessionChanges = [];
const logChange = (createdAt, title, steps, outcome) => sessionChanges.push({
  createdAt, title, steps: steps.map(({ key, before, after, label }) => ({ key, before, after, label })), outcome,
});
let hbTimer = null;
let hbRunning = false;
let hbFailures = 0;
const logLines = [];

const ok = (key) => S[key]?.status === 'ok';
// Feld vorhanden, aber vom Rad abgelehnt (Status 6/2 beim Lesen) – unterscheidet „verweigert“ von „kein Empfänger“
const denied = (key) => S[key]?.status === 'rejected';
const val = (key) => (ok(key) ? S[key].value : null);
const txt = (key, fallback = '–') => (ok(key) && S[key].value !== '' && S[key].text ? S[key].text : fallback);
const dpLabel = (key) => (t(`dp.${key}`) !== `dp.${key}` ? t(`dp.${key}`) : READ_PLAN.find((p) => p.key === key)?.label ?? key);
// eShift/Di2 nur annehmen, wenn wirklich eine Gangzahl > 0 gelesen wurde – manche Räder antworten auf 8545
// mit einem leeren/0-Wert (Status ok, aber kein Gang), das darf NICHT als elektronische Schaltung gelten.
const hasEshift = () => Number.isFinite(val('gearCount')) && val('gearCount') > 0;
// „1 Eintrag" / „N Einträge" – Singular/Plural für Zähltexte
const entries = (n) => (n === 1 ? t('clr.entry1') : t('clr.entryN', { n }));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (m) => { logLines.push(`${new Date().toLocaleTimeString()}  ${m}`); };

// Diagnose-Export: Adressen mit persönlichen Daten werden beim Export ausgelassen
const PRIVATE_ADDR = new Set(READ_PLAN.filter((p) => p.private).map((p) => p.address));
// Adressen, deren Textwerte im Export gezeigt werden dürfen: alle SelfBike bekannten, NICHT privaten
// Datenpunkte (Modell/Version/hergestellt …). Unbekannte Adressen werden beim Export geschwärzt,
// weil dort Seriennummern/IDs/Rahmennummern stehen können, die hier nicht als privat klassifiziert sind.
const SAFE_TEXT_ADDR = new Set(READ_PLAN.filter((p) => !p.private).map((p) => p.address));
const ADDR_LABEL = new Map(READ_PLAN.map((p) => [p.address, p.label]));
const diag = { map: new Map(), busy: false, stop: false };
// Die bekannten Adressen liegen in Blöcken je Bauteil – ein Knopf pro Block, damit man gezielt scannen kann
const DIAG_BANDS = [
  { key: 'battery', from: 0, to: 300 },
  { key: 'battery2', from: 600, to: 760 },
  { key: 'abs', from: 2300, to: 2400 },
  { key: 'connect', from: 2800, to: 2900 },
  { key: 'display', from: 3300, to: 3480 },
  { key: 'drive', from: 6100, to: 6400 },
  { key: 'control', from: 8200, to: 9100 }, // reicht bis ~9010 (Bedieneinheit-Zusatzadressen, in Exporten bestätigt)
];

// ---------- Meldungen ----------

let toastTimer = null;
function toast(text, kind = '') {
  clearTimeout(toastTimer);
  $('toast').textContent = text;
  $('toast').className = `toast show ${kind}`;
  // Erfolg/Info verschwindet von selbst, Warnungen bleiben länger
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), kind === 'err' ? 9000 : kind === 'warn' ? 6000 : 3500);
}
$('toast').onclick = () => $('toast').classList.remove('show');

// ---------- Fehler auffangen → Hilfe-Banner + alles ins Support-Paket ----------
const ERRLOG_KEY = 'selfbike-errlog-smart';
let ERRLOG = (() => { try { return JSON.parse(localStorage.getItem(ERRLOG_KEY) || '[]'); } catch { return []; } })();
function errSave() { try { localStorage.setItem(ERRLOG_KEY, JSON.stringify(ERRLOG.slice(-200))); } catch {} }
function errLogText() {
  const L = ['SelfBike · Smart System — Fehler-Protokoll', 'Erstellt: ' + new Date().toLocaleString('de-DE'), ''];
  if (!ERRLOG.length) L.push('Keine Fehler aufgezeichnet.');
  else for (const e of ERRLOG) L.push(new Date(e.ts).toLocaleString('de-DE') + '  [' + (e.where || '?') + ']  ' + e.msg);
  L.push(''); L.push('Browser: ' + (navigator.userAgent || '?')); return L.join('\n');
}
function recordError(where, msg) {
  try { msg = String(msg == null ? '' : msg).slice(0, 500); if (!msg) return; ERRLOG.push({ ts: new Date().toISOString(), where: where || '', msg }); errSave(); showErrBanner(); } catch {}
}
function showErrBanner() {
  if ($('errBanner')) return;
  const b = document.createElement('div'); b.id = 'errBanner';
  b.style.cssText = 'position:fixed;left:12px;right:12px;bottom:16px;z-index:1200;background:var(--self-bg-2,#161b22);border:1px solid var(--self-red,#f85149);border-radius:12px;padding:12px 14px;display:flex;gap:10px;align-items:center;justify-content:space-between;box-shadow:0 8px 30px rgba(0,0,0,.45);color:var(--self-text,#eef4f7)';
  b.innerHTML = '<span style="font-size:13px;line-height:1.35">⚠️ ' + t('err.banner') + '</span>'
    + '<span style="display:flex;gap:6px;flex-shrink:0"><button id="errSup" data-tip="tip.errSup" style="background:var(--self-red,#f85149);color:#fff;border:0;border-radius:8px;padding:8px 12px;font:inherit;font-weight:700;cursor:pointer">' + t('err.pack') + '</button>'
    + '<button id="errX" aria-label="' + t('ui.close') + '" data-tip="tip.close" style="background:transparent;color:var(--self-text-2,#8a9caa);border:0;font-size:18px;line-height:1;cursor:pointer;padding:0 4px">×</button></span>';
  document.body.appendChild(b);
  $('errSup').onclick = () => { b.remove(); openSupport(); };
  $('errX').onclick = () => b.remove();
}
window.addEventListener('error', (e) => recordError('js', (e && e.message) || t('err.generic')));
window.addEventListener('unhandledrejection', (e) => recordError('promise', (e && e.reason && (e.reason.message || e.reason)) || t('err.generic')));

// ---------- Kopf, Tabs ----------

const TITLES = { home: 'ui.home', settings: 'ui.settings' };
function showTab(name) {
  tab = name;
  for (const k of Object.keys(TITLES)) $(`tab-${k}`).classList.toggle('hidden', k !== name);
  for (const b of document.querySelectorAll('nav.tabbar button')) b.classList.toggle('on', b.dataset.tab === name);
  renderHead();
  scrollTo(0, 0);
}
for (const b of document.querySelectorAll('nav.tabbar button')) b.onclick = () => showTab(b.dataset.tab);
// „Zurück" oben links: aus den Einstellungen erst zu „Mein E-Bike" wechseln, die App nur von dort verlassen.
document.querySelector('.backbtn')?.addEventListener('click', (e) => { if (tab === 'settings') { e.preventDefault(); showTab('home'); } });

function renderHead() {
  $('pageTitle').textContent = tab === 'home' && rows.length
    ? ([txt('oemBrand', ''), txt('oemModel', '')].join(' ').trim() || t('ui.home')) : t(TITLES[tab]);
  $('pageSub').textContent = tab !== 'home' ? '' : (rows.length ? (lastRead ? t('ui.lastRead', { time: fmtDateTime(lastRead) }) : t('ui.homeSub')) : 'BES3');
  $('conn').className = `conn ${busy ? 'busy' : usb ? 'on' : ''}`;
  $('connText').textContent = t(busy ? 'conn.busy' : usb ? 'conn.on' : 'conn.off');
  $('demoBadge').classList.toggle('hidden', !demo);
}

// ---------- Übersicht ----------

function health(soh) {
  if (soh == null) return ['', ''];
  if (soh >= 90) return [t('health.vgood'), 'good'];
  if (soh >= 80) return [t('health.good'), 'good'];
  if (soh >= 70) return [t('health.ok'), 'warn'];
  return [t('health.weak'), 'bad'];
}
function serviceText() {
  const s = val('serviceDue');
  const odo = val('odometer');
  if (!s) return { n: '–', c: t('tile.unreadable') };
  if (!s.timestamp && !s.odometer) return { n: t('tile.none'), c: t('tile.svcNone') };
  if (s.odometer) {
    const left = (s.odometer - (odo ?? 0)) / 1000;
    return { n: left > 0 ? fmtNum(left, 0) : t('tile.due'), unit: left > 0 ? 'km' : '', warn: left < 100,
      c: s.timestamp ? t('tile.svcDate', { date: fmtDate(s.timestamp) }) : '' };
  }
  const days = Math.ceil((s.timestamp * 1000 - Date.now()) / 86400000);
  return { n: days > 0 ? String(days) : t('tile.due'), unit: days > 0 ? t('tile.days') : '', warn: days < 30, c: t('tile.svcDate', { date: fmtDate(s.timestamp) }) };
}
// Fahrrad-Check: Region, Unterstützung bis, Tuning-Erkennung.
// Bosch meldet „Unterstützung bis“ etwas über der gesetzlichen Grenze (Abregelbereich, z. B. 27,4 bei 25);
// auffällig erst, wenn die Unterstützung mehr als 10 % über der eigenen Klassengrenze liegt oder eine
// Manipulation erkannt wurde. Ein legales S-Pedelec (gesetzlich 45) ist für sich allein nicht auffällig.
function checkTile() {
  const tuning = val('tuning');
  if (!tuning && !ok('region')) return '';
  const suspicious = !!tuning && (tuning.flag || tuning.counter > 0);
  const speed = val('maxAssistSpeed');
  const legal = val('maxLegalSpeed') ?? 25;
  const warn = suspicious || (speed != null && speed > legal * 1.1 + 0.2);
  return `<div class="tile"><div class="k">${esc(t('tile.check'))}</div>
    <div class="n ${warn ? 'warn' : 'good'}" style="font-size:24px">${esc(t(warn ? 'check.warn' : 'check.ok'))}</div>
    ${ok('region') ? `<div class="c">${esc(`${t('check.region')}: ${txt('region')}`)}</div>` : ''}
    ${speed != null ? `<div class="c">${esc(t('check.speed', { v: txt('maxAssistSpeed') }))}${ok('maxLegalSpeed') ? ` · ${esc(t('check.legal', { v: txt('maxLegalSpeed') }))}` : ''}</div>` : ''}
    ${tuning ? `<div class="c ${suspicious ? 'bad' : 'good'}">${esc(suspicious ? t('tuning.detected', { n: tuning.counter }) : t('tuning.none'))}</div>` : ''}</div>`;
}
const faultCount = () => faults.reduce((n, f) => n + (f.status === 'ok' ? f.faults.length : 0), 0);

function renderHome() {
  const connected = rows.length > 0;
  $('connectCard').classList.toggle('hidden', connected);
  $('home').classList.toggle('hidden', !connected);
  if (!connected) return;
  const soc = val('batterySoc');
  const [hText, hKind] = health(val('batterySoh'));
  const svc = serviceText();
  const fc = faultCount();
  const light = ok('lightMode') ? (val('lightMode') === 0 ? t('lightMode.0') : LIGHT_MODES[val('lightMode')] ?? txt('lightMode')) : '–';
  $('tiles').innerHTML = `
    <button class="tile" data-open="battery" data-tip="tip.tileBattery" style="text-align:left;cursor:pointer;color:inherit">
      <div class="k">${esc(t('tile.battery'))} · ${esc(t('bat.soc'))}</div>
      <div class="n">${soc != null ? esc(fmtNum(soc, 0)) : '–'}<small>%</small></div>
      <div class="meter"><i style="width:${Math.max(0, Math.min(100, soc ?? 0))}%;${soc != null && soc < 20 ? 'background:var(--self-yellow)' : ''}"></i></div>
      <div class="c">${hText ? `<span class="${hKind}">${esc(t('tile.health', { health: hText }))}</span> · ` : ''}${esc(txt('batteryRiderWh', '') ? t('tile.remaining', { wh: txt('batteryRiderWh') }) : '')}${ok('battery2Soc') ? ` · ${esc(t('tile.extra', { soc: fmtNum(val('battery2Soc'), 0) }))}` : ''}</div>
    </button>
    ${checkTile()}
    <div class="tile"><div class="k">${esc(t('ui.km'))}</div>
      <div class="n">${ok('odometer') ? esc(fmtNum(val('odometer') / 1000, 0)) : '–'}<small>km</small></div></div>
    <button class="tile" data-open="faults" data-tip="tip.tileFaults" style="text-align:left;cursor:pointer;color:inherit"><div class="k">${esc(t('ui.faults'))}</div>
      <div class="n ${fc ? 'warn' : 'good'}" style="font-size:24px">${fc ? esc(fc) : esc(t('ui.faultsNone'))}</div></button>
    <button class="tile" data-open="service" data-tip="tip.tileService" style="text-align:left;cursor:pointer;color:inherit"><div class="k">${esc(t('tile.service'))}</div>
      <div class="n ${svc.warn ? 'warn' : ''}" style="font-size:24px">${esc(svc.n)}${svc.unit ? `<small>${esc(svc.unit)}</small>` : ''}</div>
      ${svc.c ? `<div class="c">${esc(svc.c)}</div>` : ''}</button>
    <button class="tile" data-open="light" data-tip="tip.tileLight" style="text-align:left;cursor:pointer;color:inherit"><div class="k">${esc(t('light.title'))}</div>
      <div style="font-size:16px;font-weight:600;margin-top:4px">${esc(light)}</div>
      <div class="c">${esc(ok('lightPower') ? `${fmtNum(val('lightPower'), 1)} W` : '')}</div></button>`;
  renderPending();
  window.dispatchEvent(new Event('sb-neu'));
}

// Fahrstatistik – Inhalt der Unterseite „Statistik“ unter „Dein Rad“ (allgemeine Daten, keine Fahrmodi)
function statsHtml() {
  const rs = val('rideStats');
  const hours = val('powerOnHours');
  const motorHours = val('motorHours');
  const stats = [];
  if (rs) {
    stats.push([t('ride.dist'), km(rs.distance, 1), rs.resetAt ? t('ride.reset', { date: fmtDate(rs.resetAt) }) : '']);
    if (rs.distance > 0) stats.push([t('ride.off'), `${km(rs.offDistance, 1)} · ${fmtNum((rs.offDistance / rs.distance) * 100)} %`, '']);
    stats.push([t('ride.motorWh'), `${fmtNum(rs.motorWh)} Wh`, rs.distance > 0 ? t('ride.whkm', { v: fmtNum(rs.motorWh / (rs.distance / 1000), 1) }) : '']);
    if (rs.otherWh) stats.push([t('ride.otherWh'), `${fmtNum(rs.otherWh)} Wh`, '']);
  }
  if (hours != null) stats.push([t('ride.hours'), `${fmtNum(hours)} h`, motorHours != null ? t('ride.hoursMotor', { h: fmtNum(motorHours) }) : '']);
  if (ok('cadence')) stats.push([t('ride.cadence'), txt('cadence'), t('ride.cadenceHint')]);

  const base = stats.length ? `<div class="group noico">${stats.map(([k, v, hint]) =>
    `<div class="row static"><span class="t">${esc(k)}${hint ? `<small>${esc(hint)}</small>` : ''}</span><span class="kvv" style="color:var(--self-text);font-weight:600">${esc(v)}</span></div>`).join('')}</div>`
    : `<p class="explain">${esc(t('ride.noStats'))}</p>`;
  return base + modeStatsHtml();
}

// Strecke je Fahrmodus (Smart System) – reine Lese-Abfrage, wird beim Öffnen der Statistik nachgeladen
let modeStats = null;
let modeStatsP = null;
function ensureModeStats() {
  if (modeStats || !reader) return Promise.resolve();
  if (!modeStatsP) {
    modeStatsP = ensureLazy(['activeModes', 'modeNames', 'assistModesUpper', 'assistModesLower'])
      .then(() => {
        const active = val('activeModes') ?? [];
        const aNames = val('modeNames') ?? [];
        // modeNames (6157, Lang-Namen) ist an die aktiven Kennungen ausgerichtet, evtl. mit führendem „OFF".
        const an = (aNames.length === active.length + 1 && /^off$/i.test(String(aNames[0] ?? '').trim())) ? aNames.slice(1) : aNames;
        const nameOf = new Map();
        active.forEach((id, i) => { if (id && an[i]) nameOf.set(id, an[i]); });
        // Verfügbar-Liste NUR zum Nachschlagen von Namen nutzen – nicht als eigene Zeilen.
        // Angezeigt werden ausschließlich die aktuell aktiven Modi (6222); namenlose/alte Slots bleiben raus.
        const avail = [...(val('assistModesUpper') ?? []), ...(val('assistModesLower') ?? [])];
        const availName = new Map(avail.filter((m) => m && m.id).map((m) => [m.id, m.name]));
        const ids = []; const names = []; const seen = new Set();
        // Name bevorzugt aus modeNames (echter Name), dann Verfügbar-Name, zuletzt die Kennung.
        const add = (id) => { if (id && !seen.has(id)) { seen.add(id); ids.push(id); names.push(nameOf.get(id) || availName.get(id) || id); } };
        active.forEach(add);               // nur die aktuell aktiven Modi
        return ids.length ? readModeStats(reader, ids, names) : readModeStats(reader, active, aNames);
      })
      .then((m) => { modeStats = m; })
      .catch((e) => { log(`modeStats: ${e.message}`); modeStats = []; })
      .finally(() => { modeStatsP = null; });
  }
  return modeStatsP;
}
function modeStatsHtml() {
  const head = `<p class="section-title" style="margin:18px 4px 6px;font-weight:700">${esc(t('ride.modesTitle'))}</p>`;
  if (modeStats == null) return head + `<p class="explain">${esc(t('msg.readingModes'))}</p>`;
  const list = modeStats.filter((m) => m.distance >= 500 && m.name !== m.id); // nur benannte, aktive Modi (≥0,5 km, wie im PDF) – keine Code-Einträge
  // „Andere" = früher genutzte, jetzt nicht mehr aktive Modi, aus der Gesamt-Statistik abgeleitet (wie im Bosch-Bericht).
  const rs = val('rideStats');
  const offD = rs && rs.offDistance > 0 ? rs.offDistance : 0; // OFF (ohne Unterstützung) – wie im PDF-Bericht
  const actD = list.reduce((a, m) => a + m.distance, 0), actE = list.reduce((a, m) => a + (m.energy || 0), 0);
  const otherD = rs ? Math.max(0, rs.distance - offD - actD) : 0;
  const otherE = rs ? Math.max(0, rs.motorWh - actE) : 0;
  const showOther = otherD >= 100; // ab ~0,1 km
  if (!list.length && !showOther && !offD) return head + `<p class="explain">${esc(t('ride.noModes'))}</p>`;
  const rows = [];
  if (offD > 0) rows.push({ name: 'OFF', distance: offD, energy: 0, other: false });
  rows.push(...list.map((m) => ({ name: m.name, distance: m.distance, energy: m.energy, other: false })));
  if (showOther) rows.push({ name: t('ride.other'), distance: otherD, energy: otherE, other: true });
  const max = Math.max(...rows.map((m) => m.distance));
  const row = (m) => `<div class="row static" style="flex-direction:column;align-items:stretch;gap:5px">
    <span style="display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px"><span class="t" style="flex:0 1 auto;min-width:0${m.other ? ';color:var(--self-text-2)' : ''}">${esc(m.name)}</span><span class="kvv" style="color:var(--self-text);font-weight:600;min-width:0;margin-left:auto">${esc(km(m.distance, 1))}${m.energy ? ` · ${esc(fmtNum(m.energy))} Wh` : ''}${m.energy && m.distance >= 100 ? ` · ${esc(fmtNum(m.energy / (m.distance / 1000), 2))} Wh/km` : ''}</span></span>
    <span style="height:6px;border-radius:6px;background:var(--self-bg-3,#1c2333);overflow:hidden"><span style="display:block;height:100%;width:${(m.distance / max * 100).toFixed(1)}%;background:${m.other ? 'var(--self-text-3,#64748b)' : 'var(--self-teal)'}"></span></span></div>`;
  return head + `<div class="group noico">${rows.map(row).join('')}</div>
    <p class="explain">${esc(t('ride.modesFoot'))}</p>${showOther ? `<p class="explain">${esc(t('ride.otherNote'))}</p>` : ''}`;
}

// Fahrstatistik je Fahrmodus zurücksetzen (Beta, Smart System). Parameterloser Callable am Antrieb (4237).
// Tacho-Schutz: Gesamt-Kilometerstand (6168) vor und nach dem Reset vergleichen – ändert er sich, wird gewarnt.
// Noch nicht auf einem echten Smart-System bestätigt; in der Demo nur simuliert.
function bindStatsReset() {
  const b = $('smartStatsResetBtn');
  if (b) b.onclick = () => smartResetRideStats();
}
async function smartResetRideStats() {
  const b = $('smartStatsResetBtn');
  const res = $('smartStatsResetRes');
  if (!reader || busy) return;
  if (!confirm(t('ride.statsResetConfirm'))) return;
  if (b) b.disabled = true;
  if (res) res.textContent = t('ride.statsResetDoing');
  busy = true;
  try {
    if (demo) { await sleep(500); if (res) res.textContent = t('ride.statsResetOkKept'); toast(t('ride.statsResetOk'), 'ok'); return; }
    // Gesamt-Kilometerstand vor dem Reset merken (roh), um danach gegenzuprüfen, dass der Tacho nicht angefasst wurde.
    let odoBefore = null;
    try { const r = await reader.read(6168); if (r.status === 0) odoBefore = hex(r.payload); } catch (e) { /* kein Tacho lesbar */ }
    const r = await reader.request(RESET_RIDE_STATS, RPC, []);
    if (r.status !== 0) { if (res) res.textContent = t('ride.statsResetFail'); toast(t('ride.statsResetFail'), 'err'); return; }
    let odoKept = true;
    try { if (odoBefore != null) { const a = await reader.read(6168); if (a.status === 0) odoKept = hex(a.payload) === odoBefore; } } catch (e) { /* egal */ }
    if (res) res.textContent = odoKept ? t('ride.statsResetOkKept') : t('ride.statsResetWarnOdo');
    toast(t(odoKept ? 'ride.statsResetOk' : 'ride.statsResetWarnOdo'), odoKept ? 'ok' : 'warn');
    // Statistik frisch lesen, damit die genullten Werte sichtbar werden.
    modeStats = null;
    const dp = DIAG_BY_KEY.get('rideStats');
    if (dp) { try { S.rideStats = await reader.readPoint(dp); } catch (e) { /* bleibt alt */ } }
    try { await ensureModeStats(); } catch (e) { /* ohne Fahrmodus-Statistik */ }
    if (stack.length && stack[stack.length - 1].name === 'stats') drawPage();
  } catch (e) {
    if (res) res.textContent = e.message;
    toast(t('msg.readError', { error: e.message }), 'err');
  } finally {
    busy = false;
    const bb = $('smartStatsResetBtn'); if (bb) bb.disabled = false;
  }
}

// Unterbrochene Änderung (Kabel/Browser weg): zeigen, welcher Schritt im Rad angekommen ist
function renderPending() {
  const p = loadPending();
  const steps = p && checkPending(p, S);
  $('pendingHint').classList.toggle('hidden', !steps);
  if (!steps) return;
  const kind = { arrived: 'good', notArrived: '', other: 'bad', unknown: 'warn' };
  $('pendingHint').innerHTML = `<b>${esc(t('pend.title'))}</b><br>${esc(t('pend.text', { date: fmtDateTime(p.at), title: p.title }))}
    ${steps.map((s) => `<div style="margin-top:6px">${esc(s.label)}: <span class="${kind[s.result]}">${esc(t(`pend.${s.result}`))}</span>
      <span style="color:var(--self-text-2)">(${esc(s.now ?? '–')})</span></div>`).join('')}
    <div style="margin-top:6px;color:var(--self-text-2)">${esc(t('pend.backup', { name: p.backupName }))}</div>
    <button class="btn-text" id="pendingOk" data-tip="tip.pendingOk" style="margin:8px 0 0">${esc(t('pend.ok'))}</button>`;
  $('pendingOk').onclick = () => { clearPending(); renderPending(); };
}
$('tiles').addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b) openPage(b.dataset.open); });

// ---------- Listen ----------

const ICONS = {
  light: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.9V16h5v-.2c0-.8.4-1.5 1-1.9A6 6 0 0 0 12 3z"/>',
  service: '<path d="M14.7 6.3a4 4 0 0 0-5 5L4 17l3 3 5.7-5.7a4 4 0 0 0 5-5l-2.4 2.4-2.6-.6-.6-2.6z"/>',
  display: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M10 17h4"/>',
  walk: '<circle cx="13" cy="4" r="1"/><path d="M7 21l3-4M16 21l-2-4-3-3 1-6M6 12l2-3 4-1 3 3 3 1"/>', // Tabler Icons „walk“ (MIT)
  ports: '<path d="M9 3v5M15 3v5M7 8h10v4a5 5 0 0 1-10 0zM12 17v4"/>',
  battery: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 11v2M6 10v4M9 10v4"/>',
  faults: '<path d="M12 3 2 20h20zM12 10v4M12 17v.5"/>',
  stats: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
  batterycheck: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 11v2M7 12l2 2 4-4"/>',
  range: '<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',
  details: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.5"/>',
  components: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9h6v6H9zM9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3"/>',
  backup: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  protocol: '<path d="M9 4h6a1 1 0 0 1 1 1v1h2v14H6V6h2V5a1 1 0 0 1 1-1zM8 10h8M8 14h8M8 18h5"/>',
  pdf: '<path d="M7 3h7l5 5v13H7zM14 3v5h5"/>',
  lang: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  legal: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>',
  classic: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/>',
  kofi: '<path d="M4 8h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 9h1.5a2.5 2.5 0 0 1 0 5H17"/>',
  refresh: '<path d="M20 11A8 8 0 0 0 5.6 6.6L4 8M4 4v4h4M4 13a8 8 0 0 0 14.4 4.4L20 16M20 20v-4h-4"/>',
  export: '<path d="M12 3v12M8 11l4 4 4-4M5 21h14"/>',
};
const icon = (name, color = '') => `<span class="ico"${color ? ` style="background:${color}"` : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg></span>`;
const navRow = (key, label, value = '', color = '') =>
  `<button class="row" data-open="${key}" data-tip="tip.openDetail">${icon(key, color)}<span class="t">${esc(label)}</span><span class="v">${esc(value)}</span><span class="chev">›</span></button>`;

function renderSettings() {
  $('settingsList').innerHTML = [
    navRow('light', t('light.title'), ok('lightMode') ? (val('lightMode') === 0 ? t('lightMode.0') : LIGHT_MODES[val('lightMode')] ?? '') : '', '#e0a020'),
    navRow('service', t('svc.title'), rows.length ? serviceText().n + (serviceText().unit ? ` ${serviceText().unit}` : '') : '', '#8b5cf6'),
    navRow('display', t('disp.title'), '', '#64748b'),
    ok('walkAssist') ? navRow('walk', t('disp.walk'), val('walkAssist').enabled ? `${fmtNum(val('walkAssist').maxSpeed / 100, 1)} km/h` : t('word.off'), '#33a78c') : '',
    ok('portOem') ? navRow('ports', t('ports.title'), 'Beta', '#e0a020') : '',
    navRow('faults', t('ui.faults'), faultCount() ? String(faultCount()) : t('ui.faultsNone'), '#e5534b'),
  ].join('');
}
$('settingsList').addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b) openPage(b.dataset.open); });

// Unter den Kacheln der Startseite (früher eigener Tab „Mehr“)
function renderMore() {
  $('moreList').innerHTML = `
    ${rows.length ? `<div class="group" style="margin-top:14px"><button class="row" data-act="refresh" data-tip="tip.refresh">${icon('refresh', '#0ea5e9')}<span class="t">${esc(t('ui.refresh'))}</span></button></div>
    <p class="gh">${esc(t('tile.battery'))}</p><div class="group">
      ${navRow('battery', t('more.battery'), '', '#22a35a')}
      ${navRow('range', t('rg.title'), '', '#22a35a')}
    </div>
    <p class="gh">${esc(t('nav.ride'))}</p><div class="group">
      ${navRow('stats', t('ride.statsTitle'), '', '#3b82f6')}
    </div>
    <p class="gh">${esc(t('ui.groupBike'))}</p><div class="group">
      ${navRow('faults', t('ui.faults'), faultCount() ? String(faultCount()) : t('ui.faultsNone'), '#e5534b')}
      ${navRow('components', t('comp.title'), '', '#64748b')}
      ${navRow('details', t('more.title'), '', '#64748b')}
    </div>
    <p class="gh">${esc(t('ui.groupSafe'))}</p><div class="group">
      <button class="row" data-act="pdf" data-tip="tip.pdf">${icon('pdf', '#8b5cf6')}<span class="t">${esc(t('tools.pdf'))}</span></button>
      <button class="row" data-act="support" data-tip="tip.support">${icon('export', '#e5534b')}<span class="t">${esc(t('tools.support'))}</span></button>
      <button class="row" data-act="contribute" data-tip="tip.contribute">${icon('export', '#33a78c')}<span class="t">${esc(contribLabel())}</span></button>
    </div>
    <div class="group"><button class="row" data-act="moreToggle" data-tip="tip.moreToggle">${icon('protocol', '#64748b')}<span class="t">${esc(t('ui.showMore'))}</span><span class="chev">›</span></button></div>
    <div class="group hidden" id="moreAdvanced">
      <button class="row" data-act="backup" data-tip="tip.backup">${icon('backup', '#0ea5e9')}<span class="t">${esc(t('backup.btn'))}</span></button>
      <button class="row" data-act="protocol" data-tip="tip.protocol">${icon('protocol', '#0ea5e9')}<span class="t">${esc(t('prot.title'))}</span><span class="v">${changeLog().length || ''}</span></button>
      <button class="row" data-act="diagnose" data-tip="tip.diagnose">${icon('export', '#0ea5e9')}<span class="t">${esc(t('diag.title'))}</span></button>
      <label class="row" data-tip="tip.openDetail">${icon('refresh', '#0ea5e9')}<span class="t">${esc(t('restore.title'))}</span><span class="chev">›</span>
        <input type="file" id="restoreFile" accept=".json,application/json" class="hidden"></label>
    </div>` : ''}
    ${usb ? `<div class="group" style="margin-top:22px"><button class="row danger" data-act="disconnect" data-tip="tip.disconnect">${esc(t('ui.disconnect'))}</button></div>` : ''}`;
}
$('moreList').addEventListener('click', async (e) => {
  const open = e.target.closest('[data-open]');
  if (open) return openPage(open.dataset.open);
  const act = e.target.closest('[data-act]')?.dataset.act;
  if (act === 'legal') showDisclaimer();
  else if (act === 'protocol') openPage('protocol');
  else if (act === 'pdf') openReportSmart();
  else if (act === 'diagnose') openPage('diagnose');
  else if (act === 'contribute') openContributeSmart();
  else if (act === 'support') openSupport();
  else if (act === 'backup') manualBackup();
  else if (act === 'moreToggle') { const ma = $('moreAdvanced'), btn = e.target.closest('[data-act]'); if (ma) { const hidden = ma.classList.toggle('hidden'); const tt = btn && btn.querySelector('.t'); if (tt) tt.textContent = hidden ? t('ui.showMore') : t('ui.showLess'); const cv = btn && btn.querySelector('.chev'); if (cv) cv.textContent = hidden ? '›' : '⌄'; } }
  else if (act === 'refresh') { try { await refresh(); } catch (err) { await disconnect(); toast(t('msg.readError', { error: err.message }), 'err'); } }
  else if (act === 'disconnect') { await disconnect(); toast(t('msg.disconnected')); }
});
// Wiederherstellen: nur Backups vom selben Rad; danach wie jede Änderung bestätigen
$('moreList').addEventListener('change', async (e) => {
  if (e.target.id !== 'restoreFile') return;
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  let b;
  try { b = parseBackup(await file.text()); } catch (err) { return toast(t('restore.unreadable', { error: err.message }), 'warn'); }
  if (!b.bikeId || b.bikeId !== val('motorBikeId')) return toast(t('restore.other'), 'err');
  propose(() => planRestore(S, b, val('modeNames') ?? []));
});

function renderAll() {
  renderHead();
  renderHome();
  renderSettings();
  renderMore();
}

// ---------- Blätter (Unterseiten) ----------

// ---------- Lazy-Nachladen der DIAG-Detailwerte, je Seite ----------
// Jede Seite nennt die lazy Keys, die sie zeigt. Beim Öffnen werden die davon noch nicht geladenen nachgelesen
// (gemeinsamer Cache S; ein schon laufender Request wird geteilt), danach die Seite neu gezeichnet. Der Kern ist
// der einzige automatische Teil beim Verbinden; ein Nachladen blockiert ihn nicht (es läuft erst nach dem Öffnen).
const PAGE_LAZY = {
  battery: ['batteryCapacityAh', 'batteryDeliveredAh', 'batteryEnergy', 'batteryVoltage', 'batteryMaxCurrent', 'batteryTempNow', 'batteryFetTemp', 'batteryThermal', 'batteryDeepDischarge', 'batterySelfDischarge', 'batteryTempMax', 'batteryTempMin', 'batteryCycles', 'batteryRemainingWh', 'battery2Product', 'battery2Voltage', 'battery2MaxCurrent', 'battery2TempNow', 'battery2FetTemp', 'battery2Energy', 'battery2DeliveredAh', 'battery2Cycles', 'battery2TempMax', 'battery2TempMin', 'battery2RemainingWh'],
  // Reichweite nutzt lib/care.js (rangeEstimate + Akku-Werte) – dieselben Akku-Detailwerte, geteilter Cache.
  range: ['rideStats', 'batteryCapacityAh', 'batteryEnergy', 'batteryRemainingWh', 'batteryCycles', 'batteryTempMax', 'batteryTempMin', 'batteryTempNow', 'batteryThermal', 'batteryDeepDischarge'],
  stats: ['rideStats', 'powerOnHours', 'motorHours', 'cadence'],
  details: ['motorMade', 'batteryMade', 'controllerMade', 'absMade', 'absName', 'absMode', 'absSoftware', 'absModes', 'absDisc', 'absUpdates', 'gearCount', 'gearNow', 'gearCadence', 'gearCadenceLimits', 'rangeExtender', 'wheelOem', 'wheelUser', 'maxGearRatio', 'motorCutOff', 'speedTolerance', 'bikeCategory', 'regioRequired', 'regioAvailable', 'componentLock', 'assistModesUpper', 'assistModesLower', 'udamModPossible', 'motorPowerLimit', 'motorTorqueLimit'],
  components: ['absName', 'absMode', 'absSoftware', 'battery2Product', 'battery2Software', 'battery2Hardware', 'headProduct', 'headSoftware', 'headHardware', 'connectProduct', 'connectSoftware', 'connectHardware', 'speedManip', 'gearCount', 'gearNow'],
};
const DIAG_BY_KEY = new Map(DIAG_PLAN.map((p) => [p.key, p]));
const ALL_LAZY = DIAG_PLAN.map((p) => p.key);
const lazyInFlight = new Map(); // key -> Promise, damit kein Doppel-Request läuft
// Selbsttest beim Start: jeder lazy Key muss von mindestens einer Seite abgedeckt sein – sonst hinge er ohne Trigger.
(() => {
  const covered = new Set(Object.values(PAGE_LAZY).flat());
  const orphan = ALL_LAZY.filter((k) => !covered.has(k));
  if (orphan.length && typeof console !== 'undefined') console.error(`[SelfBike] lazy Keys ohne auslösende Seite: ${orphan.join(', ')}`);
})();
// Lädt die noch fehlenden lazy Keys nach (nur DIAG, nur wenn nicht schon in S). Teilt laufende Requests.
async function ensureLazy(keys) {
  if (!reader || !keys?.length) return;
  const jobs = keys.filter((k) => DIAG_BY_KEY.has(k) && S[k] === undefined).map((k) => {
    if (lazyInFlight.has(k)) return lazyInFlight.get(k);
    const pr = reader.readPoint(DIAG_BY_KEY.get(k))
      .then((row) => { S[k] = row; })
      .catch((e) => { log(`lazy ${k}: ${e.message}`); })
      .finally(() => lazyInFlight.delete(k));
    lazyInFlight.set(k, pr);
    return pr;
  });
  if (jobs.length) await Promise.all(jobs);
}
// Nachladen für die zuletzt geöffnete Seite auslösen und sie danach neu zeichnen (nicht blockierend; Cache: zweiter Aufruf liest nicht neu).
function triggerLazy(name) {
  if (name === 'stats' && reader && !modeStats) ensureModeStats().then(() => { if (stack.length && stack[stack.length - 1].name === name) drawPage(); });
  const keys = PAGE_LAZY[name];
  if (!keys || !reader || !keys.some((k) => S[k] === undefined)) return;
  ensureLazy(keys).then(() => { if (stack.length && stack[stack.length - 1].name === name) drawPage(); });
}

// Stapel: Fahrmodi → einzelner Modus; „Zurück“ geht eine Ebene hoch
const stack = [];
function openPage(name, arg) {
  if (!rows.length && name !== 'legal') return toast(t('ui.notConnected'), 'warn');
  stack.push({ name, arg });
  drawPage();
  $('sheet').classList.add('open');
  window.dispatchEvent(new CustomEvent('sb-seite', { detail: arg ?? name }));
  triggerLazy(name); // DIAG-Detailwerte dieser Seite nachladen (falls noch nicht im Cache)
}
function drawPage() {
  const { name, arg } = stack[stack.length - 1];
  const page = PAGES[name](arg);
  $('sheetTitle').textContent = page.title;
  $('sheetBack').textContent = stack.length > 1 ? `‹ ${t('ui.back')}` : t('ui.close');
  // Eigener Fortschritt: solange lazy Werte dieser Seite noch laden, einen Hinweis zeigen (nach dem Laden neu gezeichnet).
  const loadingLazy = reader && (PAGE_LAZY[name] || []).some((k) => S[k] === undefined);
  $('sheetBody').innerHTML = page.html + (loadingLazy ? `<p class="foot" id="lazyNote">${esc(t('ui.loadingDetails'))}</p>` : '');
  $('sheetBody').scrollTop = 0;
  page.bind?.();
}
function closePage() { stack.length = 0; $('sheet').classList.remove('open'); }
$('sheetBack').onclick = () => { stack.pop(); if (stack.length) drawPage(); else closePage(); };
$('sheet').addEventListener('click', (e) => { if (e.target === $('sheet')) closePage(); });

// Liste aus [Bezeichnung, Wert, Erklärung, Farbklasse]; leere Einträge (false/null) werden übersprungen
const infoGroup = (items) => `<div class="group noico">${items.filter(Boolean).map(([k, v, hint, cls = '']) => `<div class="row static"><span class="t">
  <small>${esc(k)}</small><span class="${cls}" style="font-weight:600;display:block">${esc(v)}</span>${hint ? `<small>${esc(hint)}</small>` : ''}</span></div>`).join('')}</div>`;
const opts = (list, cur) => {
  const all = cur != null && !list.some((o) => String(o.value) === String(cur)) ? [{ value: cur, text: String(cur) }, ...list] : list;
  return all.map((o) => `<option value="${esc(o.value)}"${String(o.value) === String(cur) ? ' selected' : ''}>${esc(o.text)}</option>`).join('');
};
const locked = (cond) => (cond ? `<div class="alert">${esc(t('ui.locked'))}</div>` : '');
const saveBtn = (id = 'save', disabled = false) => `<button class="btn-big" id="${id}" data-tip="tip.saveToBike"${disabled ? ' disabled' : ''}>${esc(t('ui.save'))}</button>`;

// Plan bauen → bei „nichts zu tun“ Meldung, sonst Bestätigung zeigen
// Plan-Arten, deren Werte erst nach einem Aus/Ein greifen (Konfiguration). Fehlerspeicher löschen ist NICHT dabei.
const CONFIG_WRITE_KINDS = new Set(['light', 'service', 'display', 'ports', 'restore']);

function propose(fn) {
  let plan;
  try { plan = fn(); } catch (e) { return toast(e.message, 'warn'); }
  if (!plan.steps.length) return toast(t('msg.noChange'), 'ok');
  if (blocked) return toast(t('msg.abort', { error: '' }), 'err');
  // Verbindung zwischendurch verloren (Rad aus, Kabel, Lebenszeichen): angezeigte Werte sind alt, nichts vorschlagen
  if (!reader) return toast(t('msg.hbLost'), 'warn');
  pending = { plan, state: S };
  $('confirmPlan').textContent = plan.title;
  $('confirmList').innerHTML = plan.steps.map((s) => `<div class="row static"><span class="t">${esc(s.label ?? dpLabel(s.key))}
    <span class="chg"><span class="b">${esc(s.before)}</span><span class="a">${esc(s.after)}</span></span></span></div>`).join('');
  // Neustart-Hinweis NUR bei Konfigurations-Schreibvorgängen (der Wert wirkt erst nach Aus/Ein, am Rad bestätigt
  // bei Licht 6177/6178). An die Konfig-Plan-Arten gebunden, nicht pauschal an propose – Fehlerspeicher löschen
  // läuft über einen eigenen Pfad und braucht keinen Neustart.
  const restartNote = CONFIG_WRITE_KINDS.has(plan.kind) ? `<div class="alert">${esc(t('ui.restartNote'))}</div>` : '';
  $('confirmWarn').innerHTML = restartNote + plan.warnings.map((w) => `<div class="alert">${esc(w)}</div>`).join('');
  $('confirmText').textContent = t(demo ? 'ui.confirmDemo' : 'ui.confirmText');
  $('confirmSheet').classList.add('open');
}
$('confirmCancel').onclick = () => { pending = null; $('confirmSheet').classList.remove('open'); toast(t('msg.cancelled')); };

// Fehlerspeicher löschen (Beta): verifizierter Befehl (DELETE_ALL_ISSUES), Sequenz je ECU, nur Geräte mit Einträgen.
function saveFaultSnapshot() {
  // clearable wird GEPRÜFT, nicht gesetzt: nur true, wenn das Steuergerät das Löschen unterstützt (isClearable –
  // ConnectModule hat keinen IM-Kanal → false) UND tatsächlich antwortet (status 'ok'). Die Unterscheidung
  // 'none' (kein Empfänger/nicht verbaut) vs 'ok' (antwortet, auch ohne Einträge) ist dabei TRAGEND und darf nicht
  // verwischt werden: ABS 'ok' ohne Einträge ist löschbar, ein Display 'none' nicht. Alle Geräte kommen mit in den
  // Export – nicht löschbare sind markiert, nicht weggelassen.
  const snap = { tool: 'SelfBike', createdAt: new Date().toISOString(),
    faults: faults.map((e) => ({ component: e.component, address: e.address, status: e.status, clearable: isClearable(e.address) && e.status === 'ok', faults: e.faults })) };
  const blob = new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `selfbike-fehlerspeicher-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
// Ausgewählte Fehler löschen. Ablauf je ECU zwingend:
//   BLOCK_REPORTING (0) → DELETE_ISSUE je Code → IM BLOCKIERTEN Zustand zurücklesen → UNBLOCK_REPORTING (1).
// Das Rücklesen muss vor UNBLOCK passieren: aktive Fehler melden sich sonst sofort wieder und ein
// funktionierender Clear sähe wie ein Fehlschlag aus. Danach Finalblick (entblockt) → wieder aktive Codes.
async function deleteSelectedFaults(items) {
  if (!reader || !items.length) return;
  saveFaultSnapshot(); // Historie zuerst sichern
  const order = CLEAR_TARGETS.map((x) => x.address);
  const byEcu = new Map();
  for (const it of items) { if (!byEcu.has(it.addr)) byEcu.set(it.addr, []); byEcu.get(it.addr).push(it.code); }
  const addrs = [...byEcu.keys()].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  enableClear(addrs);
  const blockedPresent = {}; // addr → Set(Codes, die im blockierten Zustand noch da sind)
  const blocked = new Set(); // welche ECU gerade blockiert ist (für sicheres Entblocken in finally)
  let gate = false; let encErr = false; // NO_ACCESS(op 5)/DENIED(transp 6) · INVALID_VALUE(7)/MALFORMED(8)
  try {
    for (const addr of addrs) {
      const src = FAULT_SOURCES.find((s) => s.address === addr) || { component: '', address: addr };
      await reader.request(addr, RPC, clearPayload(CMD.BLOCK_REPORTING));
      blocked.add(addr);
      for (const code of byEcu.get(addr)) {
        try {
          const r = await reader.request(addr, RPC, deleteIssuePayload(code));
          if (r.status === 6) gate = true;                 // Transport DENIED
          if (r.status === 7 || r.status === 8) encErr = true; // Transport INVALID_VALUE/MALFORMED
          const rv = r.payload ? decodeFaultReply(Array.from(r.payload)).returnValue : 0;
          if (rv === 5) gate = true;                        // Operation NO_ACCESS = Gate
        } catch (e) { log(`Clear ${addr} ${code}: ${e.message}`); }
      }
      const after = await readFaultSource(reader, src); // Wahrheit: im blockierten Zustand
      blockedPresent[addr] = new Set((after.faults || []).map((f) => f.code));
      await reader.request(addr, RPC, clearPayload(CMD.UNBLOCK_REPORTING));
      blocked.delete(addr);
    }
    faults = await readFaults(reader); // Finalblick (entblockt)
    renderAll();
    if (stack.length && stack[stack.length - 1].name === 'faults') drawPage();
    const finalByAddr = Object.fromEntries(faults.map((f) => [f.address, new Set((f.faults || []).map((x) => x.code))]));
    let deleted = 0; let reappeared = 0;
    for (const it of items) {
      if (!blockedPresent[it.addr]?.has(it.code)) { deleted++; if (finalByAddr[it.addr]?.has(it.code)) reappeared++; }
    }
    if (encErr) toast(t('clr.encErr'), 'err');
    else if (!deleted && gate) toast(t('clr.denied'), 'err');
    else if (!deleted) toast(t('clr.none'), 'warn');
    else if (reappeared) toast(t('clr.doneActive', { n: deleted, a: reappeared }), 'warn');
    // Sauber gelöscht: Erfolgs-Fenster mit Ko-fi-Ziel (gleiche Karte wie beim Speichern); die Fehlerliste bleibt offen.
    else showSuccessKofi(t('clr.doneOk'), t('clr.selDone', { n: deleted }), { closeOnDone: false });
  } catch (e) {
    toast(t('msg.readError', { error: e.message }), 'err');
  } finally {
    // Jede noch blockierte ECU MUSS entblockt werden (Timeout/Abbruch), sonst zeichnet das Rad keine
    // neuen Fehler mehr auf. Vor disableClear(), solange der Guard den Befehl noch durchlässt.
    for (const addr of blocked) {
      try { await reader.request(addr, RPC, clearPayload(CMD.UNBLOCK_REPORTING)); }
      catch (e) { log(`UNBLOCK ${addr} fehlgeschlagen: ${e.message}`); }
    }
    disableClear();
  }
}

// Akku-Pipeline-Selbsttest (ohne Sperre, alle Ziele bleiben frei): DELETE_ALL gegen den LEEREN Akku-Speicher
// muss SUCCESS liefern (ENTRY_COUNT 0). Bestätigt die Befehls-Pipeline dort und schließt eine versteckte
// Vorbedingung aus. NO_ACCESS = der Akku gatet anders. Nur anbieten, wenn der Akku keine Einträge hat (no-op).
// Pipeline-Selbsttest für EIN löschbares Steuergerät. Belegt, dass die ECU den Löschbefehl annimmt, OHNE echte
// Fehler zu löschen: Ablauf BLOCK → Stand prüfen → (nur wenn leer) DELETE_ALL → im blockierten Zustand
// zurücklesen → UNBLOCK (im finally). Löscht NIE einen gefüllten Speicher (das wäre ein echter Löschvorgang,
// kein Test) und meldet Erfolg NUR, wenn die Operation (RETURN_VALUE) ok ist UND das Rücklesen weiter lesbar und
// leer ist – ein „nicht lesbar" nach dem Lauf ist kein Erfolg. Jeder Schritt wird mit Status protokolliert (log).
async function selfTest(addr) {
  if (!reader) return;
  const src = FAULT_SOURCES.find((s) => s.address === addr) || { component: '', address: addr };
  const ecu = t(`fault.${src.component || ''}`);
  const atFaults = () => stack.length && stack[stack.length - 1].name === 'faults';
  saveFaultSnapshot();
  enableClear([addr]);
  let blocked = false;
  try {
    const b = await reader.request(addr, RPC, clearPayload(CMD.BLOCK_REPORTING)); blocked = true;
    log(`SELBSTTEST ${ecu} (${addr}): BLOCK → Transport ${b.statusName || b.status}`);
    // Zustand VOR dem Löschen im blockierten Zustand prüfen – echte Leere, nicht die evtl. veraltete Anzeige.
    // Auch hier ein Wiederholversuch, falls die ECU direkt nach BLOCK kurz weg ist ('none' = nicht verbaut, kein Retry).
    let before = await readFaultSource(reader, src);
    if (before.status !== 'ok' && before.status !== 'none') { await sleep(1500); before = await readFaultSource(reader, src); }
    log(`  Stand vor Löschen: ${before.status}, ${before.faults.length} Eintrag/Einträge`);
    if (before.status !== 'ok') { toast(t('clr.selfTestUnread', { ecu }), 'err'); return; }
    if (before.faults.length > 0) {
      // Speicher NICHT leer → hier wird NICHT gelöscht, nur gelesen. Anzeige war veraltet; aktualisieren.
      // Zum echten Löschen gibt es die Auswahl-Löschfunktion (gleicher Ablauf mit Sicherung).
      log('  → nicht leer, kein Löschen (echte Fehler, kein Test) – Verweis auf echten Clear');
      try { faults = await readFaults(reader); renderAll(); if (atFaults()) drawPage(); } catch (e) { log(`Rescan: ${e.message}`); }
      toast(t('clr.selfTestNotEmpty', { ecu, entries: entries(before.faults.length) }), 'warn');
      return;
    }
    // Leer → DELETE_ALL ist folgenlos und prüft nur, ob die ECU den Befehl annimmt
    const r = await reader.request(addr, RPC, clearPayload(CMD.DELETE_ALL_ISSUES));
    const d = r.payload ? decodeFaultReply(Array.from(r.payload)) : {};
    log(`  DELETE_ALL [08 02] → Transport ${r.statusName || r.status}, RETURN_VALUE ${d.returnValue ?? '?'}`);
    // NICHT sofort zurücklesen: manche ECUs (z. B. ABS) sind direkt nach dem Befehl kurz weg und antworten erst
    // mit einem leeren Rahmen – das sah wie „nicht lesbar" aus. Daher ~1,5 s Pause und ein Wiederholversuch.
    let after = null;
    for (let i = 0; i < 2; i++) {
      await sleep(1500);
      after = await readFaultSource(reader, src); // Rücklesen noch blockiert
      log(`  Rücklesen${i ? ' (Wiederholung)' : ''} nach ${(i + 1) * 1.5} s: ${after.status}, ${after.faults.length} Einträge`);
      if (after.status === 'ok') break;
    }
    const gate = d.returnValue === 5 || r.status === 6;
    // Erfolg aus RETURN_VALUE (Operation) + konsistentem Rücklesen – NICHT aus dem Transport allein
    const okResult = r.status === 0 && d.returnValue === 0 && after.status === 'ok' && after.faults.length === 0;
    if (okResult) toast(t('clr.selfTestOk', { ecu, entries: entries(before.faults.length) }), 'ok');
    else if (gate) toast(t('clr.selfTestGate', { ecu }), 'warn');
    else if (after.status !== 'ok') toast(t('clr.selfTestUnread', { ecu }), 'err');
    else toast(t('clr.selfTestFail', { ecu, s: `${r.statusName || r.status} / rv ${d.returnValue ?? '?'}` }), 'err');
  } catch (e) {
    // Keine Antwort (Timeout) = das Steuergerät meldet sich nicht – als „nicht lesbar" berichten, nicht als Fehler
    log(`  Abbruch: ${e.message}`);
    toast(e.timeout ? t('clr.selfTestUnread', { ecu }) : t('msg.readError', { error: e.message }), 'err');
  } finally {
    if (blocked) { try { await reader.request(addr, RPC, clearPayload(CMD.UNBLOCK_REPORTING)); log('  UNBLOCK'); } catch (e) { log(`UNBLOCK ${addr}: ${e.message}`); } }
    disableClear();
    try { faults = await readFaults(reader); renderAll(); if (atFaults()) drawPage(); } catch (e) { log(`Rescan: ${e.message}`); }
  }
}

// Protokoll-Einträge: diese Sitzung (sessionChanges, auch Demo) gemischt mit den gespeicherten Backups (echte,
// dauerhafte Änderungen). Nach createdAt dedupliziert, neueste zuerst; nur Einträge mit tatsächlichen Schritten.
function changeLog() {
  const out = sessionChanges.map((c) => ({ ...c }));
  for (const b of storedBackups()) {
    if (!out.some((o) => o.createdAt === b.createdAt)) {
      out.push({ createdAt: b.createdAt, title: b.plannedChange?.title, steps: b.plannedChange?.steps, outcome: b.outcome });
    }
  }
  return out.filter((c) => c.title && c.steps?.length).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

const PAGES = {
  light() {
    const can = val('lightOem')?.configurable === true;
    const avail = ok('lightAvailable') && val('lightAvailable') === true; // 6176: Licht freigeschaltet?
    const canSwitch = can && ok('lightState') && avail; // Licht direkt an/aus (6172) nur, wenn freigeschaltet, freigegeben und lesbar
    const cur = val('lightMode');
    // Bei Modus „Immer an" (1) / „Immer aus" (0) nagelt der Modus den Zustand fest – der Lichttest (6172) wird vom Motor überschrieben.
    const modeForces = ok('lightMode') && (cur === 0 || cur === 1);
    const w = ok('lightPower') ? val('lightPower') : 1;
    // Bestätigung nur, wenn die Leistung wirklich geschrieben wird (geändert oder Licht noch nicht freigeschaltet)
    const powerFixed = ok('lightPower') && val('lightAvailable') === true;
    const powerChanged = () => !powerFixed || Math.round(Number($('lw').value) * 10) !== Math.round(w * 10);
    return {
      title: t('light.title'),
      html: `<p class="explain">${esc(t('ui.lightIntro'))}</p>
        <p class="gh">${esc(t('ui.lightOutputs'))}</p>
        <div class="group noico">
          <label class="row" id="availRow"><span class="t">${esc(t('ui.lightEnabled'))}</span><input type="checkbox" class="sw" id="lightAvail"${avail ? ' checked' : ''}${can ? '' : ' disabled'}></label>
        </div>
        <p class="foot">${esc(t(!can ? 'ui.lightLockedWhy' : (avail ? 'ui.lightDisableHint' : 'ui.lightEnableHint')))}</p>
        <div class="group noico" style="margin-top:12px">
          <label class="row" id="lonRow"><span class="t">${esc(t('ui.lightOnOff'))}</span><input type="checkbox" class="sw" id="lightOn"${val('lightState') ? ' checked' : ''}${canSwitch && !modeForces ? '' : ' disabled'}></label>
        </div>
        <p class="foot">${esc(t(!can ? 'ui.lightSwitchLocked' : (!avail ? 'ui.lightOnOffNeedsEnable' : (modeForces ? 'ui.lightTestModeLocked' : 'ui.lightOnOffNote'))))}</p>
        <p class="explain" style="margin-top:14px">${esc(t('ui.lightExplain'))}</p>
        <div class="group noico" id="lmList">${[1, 2, 3, 4].map((n) =>
          `<button class="row${cur === n ? ' sel' : ''}" data-mode="${n}" data-tip="tip.lightMode"${can ? '' : ' disabled'}><span class="t">${esc(LIGHT_MODES[n])}</span><span class="check">✓</span></button>`).join('')}</div>
        <p class="gh">${esc(t('ui.lightPower'))}</p>
        <div class="group noico">
          <div class="row static"><span class="t">${esc(t('ui.watts'))}</span>
            <span class="stepper"><button data-step="-0.5" aria-label="−" data-tip="tip.dec">−</button><input id="lw" type="number" min="1" max="18" step="0.1" value="${esc(w)}"${can ? '' : ' disabled'}><span>W</span><button data-step="0.5" aria-label="+" data-tip="tip.inc">+</button></span></div>
          <label class="row${powerFixed ? ' hidden' : ''}" id="lampsRow"><span class="t" style="font-size:15px">${esc(t('ui.lampsOk'))}</span><input type="checkbox" class="sw" id="lampsOk"${can ? '' : ' disabled'}></label>
        </div>
        <p class="foot">${esc(t('ui.lightPowerHint'))}</p>
        ${locked(!can)}<button class="btn-big" id="save" data-tip="tip.saveToBike"${!can ? ' disabled' : ''}>${esc(t('ui.save'))}</button>`,
      bind() {
        let mode = cur >= 1 && cur <= 4 ? cur : 3;
        $('lmList').onclick = (e) => {
          const b = e.target.closest('[data-mode]'); if (!b) return;
          mode = Number(b.dataset.mode);
          for (const r of $('lmList').children) r.classList.toggle('sel', r === b);
        };
        for (const b of $('sheetBody').querySelectorAll('[data-step]')) b.onclick = () => {
          const v = Math.round((Number($('lw').value) + Number(b.dataset.step)) * 10) / 10;
          $('lw').value = Math.max(1, Math.min(18, v));
          $('lampsRow').classList.toggle('hidden', !powerChanged());
        };
        $('lw').oninput = () => $('lampsRow').classList.toggle('hidden', !powerChanged());
        $('save').onclick = () => {
          const wantAvail = can ? $('lightAvail').checked : avail;
          if (avail && !wantAvail) return propose(() => planLightDisable(S)); // Freischaltung ausschalten (6176 → aus)
          if (!avail && !wantAvail) return toast(t('msg.noChange'), 'ok');     // nicht freigeschaltet und soll es bleiben
          if (powerChanged() && !$('lampsOk').checked) return toast(t('msg.lampsFirst'), 'warn');
          const wantOn = (canSwitch && !modeForces) ? $('lightOn').checked : null;
          propose(() => {
            const plan = planLight(S, { mode, watts: Number($('lw').value) });
            const curOn = ok('lightState') ? val('lightState') : null;
            if (wantOn !== null && curOn !== null && wantOn !== curOn) plan.steps.push(...planLightSwitch(S, wantOn).steps);
            return plan;
          });
        };
      },
    };
  },

  service() {
    return {
      title: t('svc.title'),
      html: `<p class="explain">${esc(t('ui.svcExplain'))}</p>
        <div class="group noico" style="margin-top:12px"><div class="row static"><span class="t">${esc(t('ui.svcNow'))}</span><span class="v">${esc(txt('serviceDue'))}</span></div></div>
        <p class="gh">${esc(t('ui.svcNew'))}</p>
        <div class="group noico">
          <label class="row" data-tip="tip.svcByKm"><span class="t">${esc(t('ui.svcByKm'))}</span><input type="checkbox" class="sw" id="byKm" checked></label>
          <div class="row static" id="kmRow"><span class="t">${esc(t('ui.svcInKm'))}<small id="kmTarget"></small></span><input class="numin" id="kmIn" type="number" min="1" max="100000" step="100" value="1500"></div>
          <label class="row" data-tip="tip.svcByDate"><span class="t">${esc(t('ui.svcByDate'))}</span><input type="checkbox" class="sw" id="byDate"></label>
          <div class="row static hidden" id="dateRow"><span class="t">${esc(t('ui.svcDate'))}</span><input class="numin" id="dateIn" type="date"></div>
        </div>
        ${saveBtn()}
        <button class="btn-text red" id="del" data-tip="tip.svcDelete">${esc(t('ui.svcDelete'))}</button>
        <p class="foot">${esc(t('svc.reminderNote'))}</p>`,
      bind() {
        const upd = () => {
          $('kmRow').classList.toggle('hidden', !$('byKm').checked);
          $('dateRow').classList.toggle('hidden', !$('byDate').checked);
          const add = Number($('kmIn').value);
          $('kmTarget').textContent = ok('odometer') && add > 0 ? t('svc.target', { km: km(val('odometer') + add * 1000) }) : '';
        };
        $('byKm').onchange = upd; $('byDate').onchange = upd; $('kmIn').oninput = upd; upd();
        $('save').onclick = () => {
          let odometer = 0; let timestamp = 0;
          if ($('byKm').checked) {
            const add = Number($('kmIn').value);
            if (!Number.isInteger(add) || add < 1) return toast(t('msg.kmInt'), 'warn');
            if (!ok('odometer')) return toast(t('msg.odoUnreadable'), 'warn');
            odometer = val('odometer') + add * 1000;
          }
          if ($('byDate').checked) {
            const [y, mo, d] = $('dateIn').value.split('-').map(Number);
            if (!y) return toast(t('msg.chooseDate'), 'warn');
            timestamp = Date.UTC(y, mo - 1, d) / 1000;
          }
          if (!odometer && !timestamp) return toast(t('msg.chooseKmOrDate'), 'warn');
          propose(() => planService(S, { timestamp, odometer }));
        };
        $('del').onclick = () => propose(() => planService(S, { timestamp: 0, odometer: 0 }));
      },
    };
  },

  display() {
    const startLocked = val('startModeOem')?.configurable !== true;
    return {
      title: t('disp.title'),
      html: `<p class="explain">${esc(t('ui.dispExplain'))}</p>
        <div class="group noico" style="margin-top:12px">
          <label class="row" data-tip="tip.dStart"><span class="t">${esc(t('disp.start'))}${startLocked ? `<small>${esc(t('ports.locked'))}</small>` : ''}</span><select id="dStart"${startLocked ? ' disabled' : ''}>${opts(startModeOptions(val('modeNames') ?? []), val('startMode'))}</select></label>
          <label class="row" data-tip="tip.dLang"><span class="t">${esc(t('disp.lang'))}</span><select id="dLang">${opts(DISPLAY_LANGUAGES.map((c) => ({ value: c, text: LANGS[c] })), val('displayLanguage'))}</select></label>
          <label class="row" data-tip="tip.dUnits"><span class="t">${esc(t('disp.units'))}</span><select id="dUnits">${opts([{ value: 0, text: t('disp.metric') }, { value: 1, text: t('disp.imperial') }], val('displayUnits'))}</select></label>
          <label class="row" data-tip="tip.dTime"><span class="t">${esc(t('disp.timeFormat'))}</span><select id="dTime">${opts([{ value: 0, text: t('disp.h24') }, { value: 1, text: t('disp.h12') }], val('timeFormat'))}</select></label>
        </div>
        <div class="group noico" style="margin-top:14px">
          <label class="row" data-tip="tip.dClock"><span class="t">${esc(t('ui.clock'))}<small>${esc(`${t('disp.clock')}: ${txt('bikeClock')}`)}</small></span><input type="checkbox" class="sw" id="dClock"${ok('bikeClock') ? '' : ' disabled'}></label>
        </div>
        ${startLocked ? `<p class="foot">${esc(t('ui.greyLocked'))}</p>` : ''}
        ${saveBtn()}`,
      bind() {
        $('save').onclick = () => propose(() => planDisplay(S, {
          startMode: Number($('dStart').value), language: $('dLang').value,
          displayUnits: Number($('dUnits').value), timeFormat: Number($('dTime').value), setClock: $('dClock').checked,
        }, val('modeNames') ?? []));
      },
    };
  },

  // Schiebehilfe: an/aus und Geschwindigkeit bis zur Herstellervorgabe
  walk() {
    const walkLocked = !ok('walkAssist') || val('walkAssistOem')?.configurable !== true;
    const range = walkSpeedRange(S);
    const speedText = (raw) => `${fmtNum(raw / 100, 1)} km/h`;
    const speeds = range ? Array.from({ length: Math.floor((range.max - range.min) / range.step) + 1 },
      (_, i) => range.min + i * range.step) : [];
    const curSpeed = val('walkAssist')?.maxSpeed;
    // Aktueller Wert außerhalb des Bereichs: trotzdem anzeigen, damit nichts ungewollt geändert wird
    const speedList = (speeds.includes(curSpeed) || curSpeed == null ? speeds : [curSpeed, ...speeds]).map((v) => ({ value: v, text: speedText(v) }));
    return {
      title: t('disp.walk'),
      html: `<div class="group noico" style="margin-top:12px">
          <label class="row" data-tip="tip.dWalk"><span class="t">${esc(t('disp.walk'))}<small>${esc(walkLocked ? t('ports.locked') : t('ui.walkHint'))}</small></span><input type="checkbox" class="sw" id="dWalk"${val('walkAssist')?.enabled ? ' checked' : ''}${walkLocked ? ' disabled' : ''}></label>
          <label class="row"><span class="t">${esc(t('ui.walkSpeed'))}<small>${esc(range ? t('ui.walkSpeedHint', { min: speedText(range.min), max: speedText(range.max) }) : t('ports.locked'))}</small></span><select id="dWalkSpeed"${range && val('walkAssist')?.enabled ? '' : ' disabled'}>${opts(speedList, curSpeed)}</select></label>
        </div>
        ${range ? '' : `<p class="foot">${esc(t('ui.greyLocked'))}</p>`}
        ${saveBtn('save', walkLocked)}`,
      bind() {
        $('dWalk').onchange = () => { $('dWalkSpeed').disabled = !range || !$('dWalk').checked; };
        $('save').onclick = () => propose(() => ({
          ...planDisplay(S, {
            walkAssist: $('dWalk').checked,
            walkSpeed: range && $('dWalk').checked ? Number($('dWalkSpeed').value) : null,
          }),
          title: t('disp.walk'),
        }));
      },
    };
  },

  // Power Ports an/aus – nur wenn der Hersteller den Port als „änderbar“ freigibt, sonst nur Anzeige
  ports() {
    const oem = val('portOem') ?? {};
    const row = (id, key, configurable) => `<label class="row"><span class="t">${esc(t(`dp.${key}`))}
      <small class="${configurable ? 'good' : ''}">${esc(t(configurable ? 'ports.changeable' : 'ports.locked'))}</small></span>
      <input type="checkbox" class="sw" id="${id}"${val(key) ? ' checked' : ''}${ok(key) && configurable ? '' : ' disabled'}></label>`;
    const any = oem.lowConfigurable || oem.highConfigurable;
    return {
      title: t('ports.title'),
      html: `<p class="explain">${esc(t('ports.explain'))}</p>
        <p class="foot">${esc(t('ports.what'))}</p>
        <div class="alert" style="margin-top:12px">${esc(t('ports.beta'))}</div>
        <div class="group noico" style="margin-top:12px">
          ${row('pLow', 'lowPortActive', oem.lowConfigurable)}
          ${row('pHigh', 'highPortActive', oem.highConfigurable)}
        </div>
        <p class="foot">${esc(t('ports.hint'))}</p>
        ${locked(!any)}${saveBtn('save', !any)}`,
      bind() {
        if (any) $('save').onclick = () => propose(() => planPorts(S, {
          low: ok('lowPortActive') && oem.lowConfigurable ? $('pLow').checked : null,
          high: ok('highPortActive') && oem.highConfigurable ? $('pHigh').checked : null,
        }));
      },
    };
  },

  // Akku-Ladefenster (SoC-Grenzen) – Beta. Verschiebt nur, wo die Software „leer"/„voll" ansetzt.
  // Vor dem Speichern müssen die Hinweise ausdrücklich bestätigt werden.
  // Akku: oben der Akku-Check mit Bewertung, darunter die übrigen Werte (Gesundheit, Zyklen,
  // Tiefentladung und Überhitzung stehen schon im Check)
  battery() {
    // Zusatzakku (PowerMore) nur zeigen, wenn verbaut (mind. Ladezustand oder Modell gelesen).
    const hasBat2 = ok('battery2Soc') || ok('battery2Product');
    return {
      title: t('more.battery'),
      html: `${PAGES.batterycheck().html}<p class="gh">${esc(t('more.battery'))}</p>${infoGroup([
        [t('bat.soc'), txt('batterySoc'), t('bat.socHint')],
        [t('bat.remaining'), txt('batteryRiderWh'), t('bat.remainingHint')],
        ok('batteryCapacityAh') && [t('more.capacity'), txt('batteryCapacityAh'), ok('batteryDeliveredAh') ? t('more.delivered', { ah: txt('batteryDeliveredAh'), wh: txt('batteryEnergy') }) : ''],
        ok('batteryVoltage') && [t('more.voltage'), txt('batteryVoltage'), ok('batteryMaxCurrent') ? t('more.maxCurrent', { a: txt('batteryMaxCurrent') }) : ''],
        ok('batteryTempNow') && [t('more.tempNow'), `${txt('batteryTempNow')} · ${txt('batteryFetTemp')}`, t('more.tempNowHint')],
        ok('batterySelfDischarge') && [t('more.selfDischarge'), txt('batterySelfDischarge'), ''],
        [t('bat.model'), withProductName(txt('batteryProduct')), ''],
      ])}${hasBat2 ? `<p class="gh">${esc(t('comp.battery2'))}</p>${infoGroup([
        ok('battery2Soc') && [t('bat.soc'), txt('battery2Soc'), ''],
        ok('battery2Soh') && [t('bat.soh'), txt('battery2Soh'), ''],
        ...(() => { const c2 = fullCycles(val, { energy: 'battery2Energy', ah: 'battery2Capacity' });
          return [c2 && [t('bc.usage'), t('bc.usage.value', { n: fmtNum(c2.n, 1) }), t('bc.cycles.calc', { used: fmtNum(c2.used, 0), size: fmtNum(c2.size, 0), n: fmtNum(c2.n, 1) })]]; })(),
        ok('battery2TempMax') && [t('bc.hot'), txt('battery2TempMax'), ''],
        ok('battery2TempMin') && [t('bc.cold'), txt('battery2TempMin'), ''],
        ok('battery2Capacity') && [t('more.capacity'), txt('battery2Capacity'), ok('battery2DeliveredAh') ? t('more.delivered', { ah: txt('battery2DeliveredAh'), wh: txt('battery2Energy') }) : ''],
        ok('battery2Voltage') && [t('more.voltage'), txt('battery2Voltage'), ok('battery2MaxCurrent') ? t('more.maxCurrent', { a: txt('battery2MaxCurrent') }) : ''],
        ok('battery2TempNow') && [t('more.tempNow'), ok('battery2FetTemp') ? `${txt('battery2TempNow')} · ${txt('battery2FetTemp')}` : txt('battery2TempNow'), ''],
        ok('battery2Product') && [t('bat.model'), withProductName(txt('battery2Product')), ''],
      ])}` : ''}`,
    };
  },

  // Akku-Check: Faustregeln aus den Akkuwerten (lib/care.js) – Teil der Akku-Seite
  batterycheck() {
    const deg = (x) => `${fmtNum(x, 1)} °C`;
    const shown = {
      soh: (c) => `${c.vars.v} %`, deep: (c) => String(c.vars.n), thermal: () => txt('batteryThermal'),
      hot: (c) => deg(c.vars.v), cold: (c) => deg(c.vars.v), charge: (c) => deg(c.vars.v), store: (c) => `${c.vars.v} %`,
      cycles: (c) => (c.vars.size ? t('bc.usage.value', { n: fmtNum(c.vars.n, 1) }) : txt('batteryCycles')),
    };
    // Ladezyklen: Einstufung statt „gut/Tipp“ und die Rechnung als Hinweis (siehe fullCycles in care.js)
    const state = (c) => (c.vars.lvl ? t(`bc.cycles.lvl.${c.vars.lvl}`) : t(`bc.state.${c.state}`));
    const hint = (c) => (c.id === 'cycles' && c.vars.size
      ? [t('bc.cycles.calc', { used: fmtNum(c.vars.used, 0), size: fmtNum(c.vars.size, 0), n: fmtNum(c.vars.n, 1) }),
        c.vars.raw != null ? t('bc.cycles.raw', { n: fmtNum(c.vars.raw, 1) }) : ''].filter(Boolean).join(' ')
      : t(`bc.${c.id}.${c.state}`, { v: shown[c.id](c), n: c.vars.n }));
    const cls = { ok: 'good', warn: 'warn', bad: 'bad', info: '' };
    const checks = batteryChecks(val);
    const issues = checks.filter((c) => c.state === 'warn' || c.state === 'bad').length;
    return {
      title: t('bc.title'),
      html: checks.length ? `<p class="explain ${issues ? 'warn' : 'good'}" style="font-weight:600">${esc(t(issues ? 'bc.someWarn' : 'bc.allOk', { n: issues }))}</p>
        <div style="margin-top:10px">${infoGroup(checks.map((c) => [t(c.id === 'cycles' && c.vars.size ? 'bc.usage' : `bc.${c.id}`),`${shown[c.id](c)} · ${state(c)}`, hint(c), cls[c.state]]))}</div>
        <p class="foot">${esc(t('bc.note'))}</p>` : `<p class="explain">${esc(t('tile.unreadable'))}</p>`,
    };
  },

  // Reichweite: Verbrauch aus der Fahrstatistik des Rads bzw. dem Verlauf
  range() {
    const r = rangeEstimate(val, historyFor(val('motorBikeId')));
    return {
      title: t('rg.title'),
      html: r.now == null ? `<p class="explain">${esc(t('rg.none'))}</p>` : `<div class="tiles" style="margin-top:0">
          <div class="tile"><div class="k">${esc(t('rg.now'))}</div><div class="n">${esc(fmtNum(r.now, 0))}<small>km</small></div></div>
          <div class="tile"><div class="k">${esc(t('rg.full'))}</div><div class="n">${r.full ? esc(fmtNum(r.full, 0)) : '–'}<small>km</small></div></div></div>
        <p class="explain" style="margin-top:12px">${esc(t('rg.basis', { v: fmtNum(r.whkm, 1), wh: `${fmtNum(r.usable, 0)} Wh`,
          src: r.source.kind === 'bike' ? t('rg.srcBike', { km: km(r.source.km * 1000, 0) }) : t('rg.srcHist') }))}</p>
        <p class="foot">${esc(t('rg.hint'))}</p>`,
    };
  },

  // Mehr Details: Bauteil-Alter, eShift, ABS, Sonstiges
  details() {
    const ageText = (key) => {
      const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(txt(key, ''));
      if (!m) return null;
      const months = Math.max(0, Math.round((Date.now() - new Date(+m[3], +m[2] - 1, +m[1])) / (30.44 * 86400000)));
      return [txt(key), months < 24 ? t('more.months', { n: months }) : t('more.years', { n: fmtNum(months / 12, 1) })];
    };
    // Bauteil-Alter für alles, was verbaut ist – ageText liefert nur eine Zeile, wenn ein Herstelldatum gelesen wurde,
    // nicht verbaute Teile (Zusatzakku/Display/Connect) fallen also automatisch weg.
    const ages = [['comp.motor', 'motorMade'], ['comp.battery', 'batteryMade'], ['comp.battery2', 'battery2Made'],
      ['comp.controller', 'controllerMade'], ['comp.display', 'headMade'], ['comp.connect', 'connectMade'], ['fault.ABS', 'absMade']]
      .map(([label, key]) => { const a = ageText(key); return a ? [t(label), a[0], a[1]] : null; });
    const wheelSame = ok('wheelOem') && ok('wheelUser') && val('wheelOem') === val('wheelUser');
    const section = (title, items) => (items.some(Boolean) ? `<p class="gh">${esc(title)}</p>${infoGroup(items)}` : '');
    return {
      title: t('more.title'),
      html: [
        section(t('more.ages'), ages),
        ages.some(Boolean) ? `<p class="foot">${esc(t('more.warrantyHint'))}</p>` : '',
        hasEshift() ? section(t('more.eshift'), [
          [t('more.gears'), txt('gearCount'), ok('gearNow') ? t('more.gearNow', { g: txt('gearNow') }) : ''],
          ok('gearCadence') && [t('more.cadence'), txt('gearCadence'), ok('gearCadenceLimits') ? t('more.cadenceRange', { r: txt('gearCadenceLimits') }) : ''],
        ]) : '',
        ok('absName') ? section(t('fault.ABS'), [
          [t('more.absProduct'), txt('absName'), t('abs.mode', { m: txt('absMode') })],
          ok('absModes') && [t('more.absModes'), txt('absModes'), ''],
          ok('absDisc') && [t('more.absDisc'), txt('absDisc'), ''],
          ok('absUpdates') && [t('more.absUpdates'), txt('absUpdates'), `Software ${txt('absSoftware')}`],
        ]) : '',
        section(t('more.other'), [
          ok('rangeExtender') && [t('more.powerMore'), t(val('rangeExtender') ? 'word.yes' : 'word.no'), t('more.powerMoreHint')],
          ok('wheelOem') && [t('more.wheel'), `${txt('wheelUser')} · ${t(wheelSame ? 'more.factory' : 'more.changed')}`, t('more.wheelHint', { w: txt('wheelOem') }), wheelSame ? '' : 'warn'],
          ok('startMode') && [t('more.startMode'), txt('startMode'), ''],
          ok('bikeCategory') && [dpLabel('bikeCategory'), txt('bikeCategory'), ''],
          ok('maxGearRatio') && [dpLabel('maxGearRatio'), txt('maxGearRatio'), ''],
          ok('motorCutOff') && [dpLabel('motorCutOff'), txt('motorCutOff'), ''],
          ok('speedTolerance') && [dpLabel('speedTolerance'), txt('speedTolerance'), ''],
          ok('motorPowerLimit') && [dpLabel('motorPowerLimit'), txt('motorPowerLimit'), ''],
          ok('motorTorqueLimit') && [dpLabel('motorTorqueLimit'), txt('motorTorqueLimit'), ''],
          ok('regioRequired') && [dpLabel('regioRequired'), txt('regioRequired'), ''],
          ok('regioAvailable') && [dpLabel('regioAvailable'), txt('regioAvailable'), ''],
          ok('componentLock') && [dpLabel('componentLock'), txt('componentLock'), ''],
          ok('assistModesUpper') && [dpLabel('assistModesUpper'), txt('assistModesUpper'), ''],
          ok('assistModesLower') && [dpLabel('assistModesLower'), txt('assistModesLower'), ''],
          ok('walkAssist') && [t('disp.walk'), txt('walkAssist'), ''],
          ok('oemBikeNumber') && txt('oemBikeNumber', '') && [t('more.bikeNumber'), txt('oemBikeNumber').trim(), t('more.bikeNumberHint')],
        ]),
      ].join(''),
    };
  },

  faults() {
    // Nicht verbaute Steuergeräte (Status 'none', z. B. Display/HeadUnit, hier Kiox als Bedieneinheit) und ABS, das
    // auf diesem System nicht auf den Löschkanal antwortet (bekannter, harmloser Zustand), ganz ausblenden – kein
    // echter Fehler, nicht löschbar, nur Rauschen. Ein installiertes, lesbares ABS mit Fehlern (Status 'ok') bleibt sichtbar.
    const body = faults.filter((f) => f.status !== 'none' && !(f.status !== 'ok' && f.address === 2340)).map((f) => {
      let inner;
      if (f.status !== 'ok') inner = `<div class="fault"><span>${esc(t('fault.unreadable'))}</span></div>`;
      else if (!f.faults.length) inner = `<div class="fault"><span class="good">${esc(t('fault.none'))}</span></div>`;
      else inner = bySeverity(f.faults, (e) => lookupIssue(e.code ?? 0, lang())?.s || describeFault(e.code).sev).map((e) => {
        const info = lookupIssue(e.code ?? 0, lang());
        const code = codeHex(e.code);
        // Ohne Klartext vom Server: eigener Text aus data/fault-texts.csv, sonst Einordnung (Bereich + allgemeiner Hinweis)
        const cat = describeFault(e.code);
        const sev = info?.s || cat.sev;
        const sevTag = sev ? `<i class="sevtag sev-${esc(sev)}">${esc(t(`sev.${sev}`))}</i>` : '';
        const inner2 = `<b>${sevTag}${esc(info?.t || cat.title)}</b>
          <span>${esc(`${t('fault.code', { code })} · ${e.count ?? '?'}× · ${e.timestamp > 0 ? t('fault.last', { date: fmtDateTime(e.timestamp * 1000) }) : t('fault.noTime')}`)}</span>
          ${info?.d ? `<span style="margin-top:4px">${esc(info.d)}</span>` : ''}
          ${info?.m ? `<span style="margin-top:4px"><b style="display:inline">${esc(t('issues.measures'))}:</b> ${esc(info.m)}</span>`
            : `<span style="margin-top:4px">${cat.own ? '' : `<b style="display:inline">${esc(t('fcat.hint'))}:</b> `}${esc(cat.hint)}</span>`}`;
        // Häkchen nur, wenn das Steuergerät den Löschbefehl unterstützt (verifiziert). Sonst Anzeige + Hinweis.
        return reader && isClearable(f.address)
          ? `<label class="fault" style="display:flex;gap:10px;align-items:flex-start"><input type="checkbox" class="fsel" data-addr="${f.address}" data-code="${e.code}" style="width:auto;margin-top:3px"><span style="display:flex;flex-direction:column;flex:1">${inner2}</span></label>`
          : `<div class="fault">${inner2}${reader ? `<span style="color:var(--self-text-dim,#8a9cab);font-size:.85rem;margin-top:4px">${esc(t('clr.notSupported'))}</span>` : ''}</div>`;
      }).join('');
      // Bedieneinheit (RemoteControl 8485): Löschen trifft auch die Visualisierungsereignisse → LED-Hinweis.
      const ledWarn = reader && f.address === 8488 && f.status === 'ok' && f.faults.length ? `<p class="foot" style="color:var(--self-warn,#9a6700)">${esc(t('clr.ledWarn'))}</p>` : '';
      return `<p class="gh">${esc(t(`fault.${f.component}`))}</p>${ledWarn}<div class="group">${inner}</div>`;
    }).join('') + (faultCount() ? `<p class="foot">${esc(t('fcat.note'))}</p>` : '');
    const canClear = !!reader && faults.some((f) => isClearable(f.address) && f.status === 'ok' && f.faults.length);
    // Selbsttest-Kandidaten: jedes löschbare Ziel, dessen Status NICHT 'none' ist – auch „nicht lesbar".
    // Gerade bei einem nicht lesbaren, aber löschbaren Ziel (z. B. ABS) ist der Test das richtige Mittel; er
    // berichtet dann selbst (leer → angenommen, gefüllt → echter Clear, nicht lesbar → kein Erfolg).
    const testable = reader ? faults.filter((f) => isClearable(f.address) && f.status !== 'none') : [];
    return {
      title: t('ui.faults'),
      html: `<p class="explain">${esc(t('ui.faultsExplain'))}</p>${body}` + (canClear ? `
        <p class="gh">${esc(t('clr.title'))}</p>
        <div class="group noico">
          <label class="row" data-tip="tip.selAll"><span class="t" style="font-size:15px">${esc(t('clr.selAll'))}</span><input type="checkbox" class="sw" id="selAll"></label>
        </div>
        <button class="btn-big" id="clrBtn" data-tip="tip.clrBtn" disabled style="background:#c62828;color:#fff">${esc(t('clr.btnNone'))}</button>
        <p class="foot">${esc(t('clr.hint'))}</p>` : '')
        + testable.map((f) => `<button class="btn-text selfTestBtn" data-addr="${f.address}" data-tip="tip.selfTest" style="margin-top:10px">${esc(t('clr.selfTest', { ecu: t(`fault.${f.component}`) }))}</button>`).join(''),
      bind() {
        $('sheetBody').querySelectorAll('.selfTestBtn').forEach((b) => { b.onclick = () => selfTest(Number(b.dataset.addr)); });
        if (!canClear) return;
        const sels = () => [...$('sheetBody').querySelectorAll('.fsel')];
        const checked = () => sels().filter((c) => c.checked);
        let armed = false; // zweiter Klick bestätigt
        const upd = () => {
          const n = checked().length;
          const btn = $('clrBtn');
          if (!btn) return;
          btn.disabled = n === 0;
          btn.textContent = armed && n ? t('clr.confirm', { n }) : (n ? t('clr.btnN', { n }) : t('clr.btnNone'));
          if ($('selAll')) $('selAll').checked = sels().length > 0 && n === sels().length;
        };
        for (const c of sels()) c.onchange = () => { armed = false; upd(); };
        $('selAll').onchange = () => { for (const c of sels()) c.checked = $('selAll').checked; armed = false; upd(); };
        $('clrBtn').onclick = async () => {
          const items = checked().map((c) => ({ addr: Number(c.dataset.addr), code: Number(c.dataset.code) }));
          if (!items.length) return;
          if (!armed) { armed = true; upd(); setTimeout(() => { armed = false; upd(); }, 4000); return; }
          $('clrBtn').disabled = true;
          await deleteSelectedFaults(items);
        };
        upd();
      },
    };
  },

  components() {
    const model = txt('oemModel', '');
    const ver = (sw, hw, serial) => `${t('versions', { sw: txt(sw), hw: txt(hw) })} · ${t('comp.serial', { s: txt(serial) })}`;
    const tuning = val('tuning');
    const idOk = ok('motorBikeId') && val('motorBikeId') === val('controllerBikeId');
    const items = [
      [t('comp.bike'), `${txt('oemBrand')}${model ? ` ${model}` : ''}`, model ? '' : t('comp.modelMissing')],
      [t('comp.motor'), `${txt('motorName')} · ${txt('motorModel')}`, ver('motorFirmware', 'motorHardware', 'motorSerial')],
      [t('comp.battery'), withProductName(txt('batteryProduct')), ver('batterySoftware', 'batteryHardware', 'batterySerial')],
      ...(ok('battery2Product') ? [[t('comp.battery2'), withProductName(txt('battery2Product')), `${t('versions', { sw: txt('battery2Software'), hw: txt('battery2Hardware') })}${ok('battery2Soc') ? ` · ${t('comp.soc', { v: txt('battery2Soc') })}` : ''}`]] : []),
      [t('comp.controller'), withProductName(txt('controllerProduct')), ver('controllerSoftware', 'controllerHardware', 'controllerSerial')],
      ...(ok('headProduct') ? [[t('comp.display'), withProductName(txt('headProduct')), t('versions', { sw: txt('headSoftware'), hw: txt('headHardware') })]] : []),
      ...(ok('connectProduct') ? [[t('comp.connect'), withProductName(txt('connectProduct')), t('versions', { sw: txt('connectSoftware'), hw: txt('connectHardware') })]] : []),
      ...(ok('absName') ? [[t('fault.ABS'), txt('absName'), `${t('abs.mode', { m: txt('absMode') })} · Software ${txt('absSoftware')}`]] : []),
      ...(hasEshift() ? [[t('comp.shift'), t('comp.shiftVal'), `${t('comp.gears', { n: txt('gearCount') })}${ok('gearNow') ? ` · ${t('more.gearNow', { g: txt('gearNow') })}` : ''}`]] : []),
      [t('check.region'), txt('region'), ok('maxAssistSpeed') ? `${t('check.speed', { v: txt('maxAssistSpeed') })}${ok('maxLegalSpeed') ? ` · ${t('check.legal', { v: txt('maxLegalSpeed') })}` : ''}` : ''],
      [dpLabel('tuning'), txt('tuning'), t('check.tuningHint'), tuning ? (tuning.flag || tuning.counter ? 'bad' : 'good') : ''],
      ...(ok('speedManip') ? [[dpLabel('speedManip'), txt('speedManip'), '', val('speedManip')?.status ? 'bad' : 'good']] : []),
      [t('comp.bikeId'), t(idOk ? 'comp.idOk' : 'comp.idConflict'), '', idOk ? 'good' : 'bad'],
      [t('comp.lock'), t(val('lockEnabled') ? 'comp.lockOn' : 'comp.lockOff'), ''],
    ];
    return { title: t('comp.title'), html: infoGroup(items) };
  },
  // Protokoll: das rohe technische Sitzungs-Log (logLines) wie eine Kommandozeile – jede Aktion mit Zeit,
  // Schreib- und Rücklese-Zeilen („SCHREIBE … → …“, „OK … zurückgelesen …“, „FERTIG …“ / „ABBRUCH …“).
  // Zum Kopieren (z. B. für eine Rückfrage). Lebt nur im Browser-Speicher dieser Sitzung.
  protocol() {
    const text = logLines.join('\n');
    return {
      title: t('prot.title'),
      html: `<p class="explain">${esc(t('prot.hint'))}</p>` + (logLines.length
        ? `<div style="display:flex;gap:8px;margin:0 0 10px"><button class="btn-text" id="protCopy" data-tip="tip.protCopy">${esc(t('prot.copy'))}</button></div>
          <pre id="protLog" style="font:12px/1.55 ui-monospace,'SF Mono',Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;margin:0;padding:12px;max-height:62vh;overflow:auto;background:var(--self-bg-2,#161b22);border:1px solid var(--self-line,rgba(157,189,208,.18));border-radius:10px;color:var(--self-text,#eef4f7)">${esc(text)}</pre>`
        : `<p class="explain">${esc(t('prot.empty'))}</p>`),
      bind() {
        const btn = $('protCopy');
        if (!btn) return;
        btn.onclick = async () => {
          const out = logLines.join('\n');
          try {
            await navigator.clipboard.writeText(out);
            toast(t('prot.copied'), 'ok');
          } catch {
            // Fallback ohne Clipboard-API (z. B. ohne Fokus/HTTPS): Text markieren und per execCommand kopieren.
            try {
              const range = document.createRange();
              range.selectNode($('protLog'));
              const sel = getSelection();
              sel.removeAllRanges();
              sel.addRange(range);
              const done = document.execCommand('copy');
              if (done) { sel.removeAllRanges(); toast(t('prot.copied'), 'ok'); }
              else toast(t('prot.copyFail'), 'warn'); // Selektion stehen lassen, damit man von Hand kopieren kann
            } catch { toast(t('prot.copyFail'), 'warn'); }
          }
        };
      },
    };
  },

  stats() {
    const resetBlock = reader
      ? `<div class="group noico" style="margin-top:16px">
          <p class="explain" style="margin:0 0 10px">${esc(t('ride.statsResetNote'))}</p>
          <button class="btn-big" id="smartStatsResetBtn" data-tip="tip.saveToBike">${esc(t('ride.statsReset'))}</button>
          <p class="desc" id="smartStatsResetRes" style="text-align:center;margin-top:8px"></p>
        </div>` : '';
    return { title: t('ride.statsTitle'), html: statsHtml() + resetBlock, bind: bindStatsReset };
  },
  diagnose() {
    const n = diag.map.size;
    const btn = (id, label, cls = '') => `<button class="row${cls ? ' ' + cls : ''}" id="${id}"><span class="t">${esc(label)}</span></button>`;
    return {
      title: t('diag.title'),
      html: `<p class="explain">${esc(t('diag.explain'))}</p>
        <p class="gh">${esc(t('diag.bandsTitle'))}</p>
        <div class="group noico">
          <button class="btn-big" id="diagBandsAll" data-tip="tip.diagBandsAll"${diag.busy ? ' disabled' : ''}>${esc(t('diag.bandsBtn'))}</button>
        </div>
        <p class="foot">${esc(t('diag.bandsHint'))}</p>
        <p class="gh">${esc(t('diag.partsTitle'))}</p>
        <p class="explain" style="margin-top:0">${esc(t('diag.partsHint'))}</p>
        <div class="group noico" id="diagBands">
          ${DIAG_BANDS.map((b) => `<button class="row" data-band="${b.key}" data-tip="tip.diagBand"><span class="t">${esc(t('diag.band.' + b.key))}<small>${esc(t('diag.bandRange', { from: b.from, to: b.to }))}</small></span></button>`).join('')}
        </div>
        <p class="gh">${esc(t('diag.fullTitle'))}</p>
        <div class="group noico">
          ${btn('diagFull', t('diag.full'))}
        </div>
        <p class="foot">${esc(t('diag.fullHint'))}</p>
        <p class="gh">${esc(t('diag.manualTitle'))}</p>
        <div class="group noico">
          <div class="row static"><span class="t">${esc(t('diag.range'))}</span>
            <span class="stepper"><input id="diagFrom" type="number" min="0" max="32767" value="0" style="width:74px"><span>–</span><input id="diagTo" type="number" min="0" max="32767" value="300" style="width:74px"></span></div>
          ${btn('diagScan', t('diag.scan'))}
        </div>
        <div class="group noico"><button class="row hidden" id="diagStop" data-tip="tip.diagStop"><span class="t">${esc(t('diag.stop'))}</span></button></div>
        <p id="diagStatus" class="foot">${n ? esc(t('diag.have', { n })) : ''}</p>
        <div id="diagActions"${n ? '' : ' style="display:none"'}>
          <div class="group noico"><button class="btn-big" id="diagSave" data-tip="tip.diagSave">${esc(t('diag.save'))}</button></div>
          <div class="group noico">
            ${btn('diagCopy', t('diag.copy'))}
            ${btn('diagClear', t('diag.clear'), 'danger')}
          </div>
        </div>
        <p class="foot">${esc(t('diag.send'))} <a href="mailto:info@selfcoder.de">info@selfcoder.de</a></p>`,
      bind() {
        $('diagBandsAll').onclick = diagRunBands;
        $('diagScan').onclick = diagRunScan;
        $('diagFull').onclick = diagRunFull;
        for (const b of document.querySelectorAll('#diagBands button')) {
          b.onclick = () => { const band = DIAG_BANDS.find((x) => x.key === b.dataset.band); if (band) diagScanRange(band.from, band.to); };
        }
        $('diagStop').onclick = () => { diag.stop = true; };
        const save = $('diagSave'); if (save) save.onclick = async () => {
          try { if (reader) await ensureModeStats(); } catch (e) {} // Fahrmodus-Rohfelder (4240) für den Export laden
          // Dateiname mit Fahrrad-Modell voran, damit zugeschickte Dateien gleich zuzuordnen sind (keine privaten Daten – nur Marke + Modell).
          const bike = [txt('oemBrand', ''), txt('oemModel', '')].join(' ').replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim();
          downloadTextFile(`${bike ? bike + ' - ' : ''}selfbike-diagnose-${VERSION}.txt`, diagText());
        };
        const copy = $('diagCopy'); if (copy) copy.onclick = async () => { try { if (reader) await ensureModeStats(); } catch (e) {} try { await navigator.clipboard.writeText(diagText()); toast(t('diag.copied'), 'ok'); } catch { toast(t('diag.copyFail'), 'warn'); } };
        const clear = $('diagClear'); if (clear) clear.onclick = () => { diag.map.clear(); redrawDiag(); };
      },
    };
  },
};

// ---------- Ändern: Backup → prüfen → schreiben → zurücklesen ----------

const RING = 2 * Math.PI * 58;
function ring(f, kind = '') {
  const v = Math.max(0, Math.min(1, f));
  $('ringArc').style.strokeDashoffset = `${RING * (1 - v)}`;
  $('ringArc').style.stroke = kind === 'err' ? 'var(--self-red)' : kind === 'warn' ? 'var(--self-yellow)' : 'var(--self-teal-bright)';
  $('ringPct').textContent = `${Math.round(v * 100)}%`;
}
function progStatus(text, kind = '') { $('progStatus').textContent = text; $('progStatus').className = `status ${kind}`; }
function progDone(kind) {
  if (kind === 'ok') ring(1);
  else $('ringArc').style.stroke = kind === 'err' ? 'var(--self-red)' : 'var(--self-yellow)';
  $('progKofi').classList.toggle('hidden', kind !== 'ok');
  // Bei Erfolg wird „Fertig" zur Nebenaktion, damit die Unterstützen-Karte den Blick bekommt.
  $('progDone').classList.toggle('plain', kind === 'ok');
  $('progDone').classList.remove('hidden');
}
// „Fertig" schließt das Fortschritts-Fenster. Beim Verbinden/Speichern danach die Seite schließen (closePage),
// beim Fehler-Löschen nur das Fenster (die Fehlerliste bleibt offen). progOnDone = optionaler Folgeschritt.
let progCloseOnDone = true;
let progOnDone = null;
$('progDone').onclick = () => {
  $('progSheet').classList.remove('open');
  if (progCloseOnDone) closePage();
  const after = progOnDone; progOnDone = null;
  if (after) { try { after(); } catch (e) { /* egal */ } }
};
// Erfolgs-Fenster mit Ko-fi-Ziel (gleiche Karte wie beim Speichern): 100 %-Ring, Statuszeile, Spenden-Balken, „Fertig".
function showSuccessKofi(title, statusText, { closeOnDone = true, onDone = null } = {}) {
  $('progTitle').textContent = title;
  $('progLog').textContent = '';
  $('progLog').classList.add('hidden');
  $('progNudge')?.classList.add('hidden');
  $('progStop')?.classList.add('hidden');
  progCloseOnDone = closeOnDone;
  progOnDone = onDone;
  ring(1);
  progStatus(statusText, 'ok');
  progDone('ok'); // zeigt die Ko-fi-Karte (Danke + Live-Goal-Balken + Ko-fi-Knopf) und den „Fertig"-Knopf
  $('progSheet').classList.add('open');
}

// onStatus: Fortschritt für die Anzeige (Speicherort wählen, dann „lese n/gesamt“)
async function saveBackup(change, onStatus = () => {}) {
  // „Speicherort wählen" nur, wenn es den Ordner-Dialog wirklich gibt (Desktop). Auf dem Handy
  // gibt es ihn nicht – dort wird ohne Dialog gespeichert (in der App nach Downloads/SelfBike).
  if (!demo) onStatus(t(usesSavePicker() ? 'msg.backupWhere' : 'msg.backupSaving'));
  const handle = demo ? null : await pickBackupFile(backupFileName({ createdAt: new Date().toISOString() }));
  // Während der Dateiauswahl kann die Verbindung abbrechen
  if (!reader) throw new Error(t('msg.hbLost'));
  const fresh = await readAll(reader, (row, i, total) => onStatus(`${t('msg.backupReading')} ${i + 1}/${total}`));
  const backup = createBackup(fresh, change);
  if (demo) return { backup, fresh, saved: { name: t('demo.backupName'), method: 'demo' } };
  const saved = await writeBackupFile(backup, handle);
  if (saved.method === 'download' && !confirm(t('msg.backupConfirmDownload', { name: saved.name }))) throw new Error(t('msg.backupNotConfirmed'));
  return { backup, fresh, saved };
}

// Nach einer Änderung nicht alles neu auslesen: Grundlage ist der frische Stand aus dem Backup,
// neu gelesen werden nur die geänderten Werte.
async function refreshChanged(plan, fresh) {
  rows = fresh.slice();
  lastRead = new Date();
  for (const key of new Set(plan.steps.filter((s) => !s.write).map((s) => s.key))) {
    const i = rows.findIndex((r) => r.key === key);
    const row = await reader.readPoint(READ_PLAN.find((p) => p.key === key));
    if (row.status === 'error') throw new Error(`${dpLabel(key)}: ${row.error}`);
    if (i >= 0) rows[i] = row;
  }
  S = byKey(rows);
  renderAll();
  if (stack.length) drawPage();
}

$('confirmGo').onclick = async () => {
  if (!pending || busy || blocked) return;
  if (!reader) { pending = null; $('confirmSheet').classList.remove('open'); return toast(t('msg.hbLost'), 'warn'); }
  const { plan, state: previewState } = pending;
  busy = true;
  renderHead();
  $('confirmSheet').classList.remove('open');
  $('progTitle').textContent = plan.title;
  $('progLog').textContent = '';
  $('progLog').classList.remove('hidden'); // Schreib-/Backup-Ablauf zeigt das Log (beim Verbinden ist es ausgeblendet)
  $('progKofi').classList.add('hidden');
  $('progDone').classList.add('hidden');
  progStatus(t('msg.backupReading'));
  ring(0);
  progCloseOnDone = true; progOnDone = null; // „Fertig" schließt nach dem Speichern die Seite (Standard)
  $('progSheet').classList.add('open');
  const total = plan.steps.length || 1;
  let done = 0;
  const plog = (m) => {
    log(m); $('progLog').textContent += `${new Date().toLocaleTimeString()}  ${m}\n`;
    if (/^OK /.test(m)) ring((done = Math.min(total, done + 1)) / total);
  };
  let backup = null;
  try {
    const result = await saveBackup({ title: plan.title, steps: plan.steps.map(({ key, before, after }) => ({ key, before, after })) }, progStatus)
      .catch((e) => { throw Object.assign(e, { beforeWrite: true }); });
    backup = result.backup;
    const now = byKey(result.fresh);
    for (const key of guardedKeys(plan)) {
      if (now[key]?.rawHex !== previewState[key]?.rawHex) throw new Error(t('msg.changedPreview', { label: dpLabel(key) }));
    }
    savePending({
      bikeId: now.motorBikeId?.value, at: new Date().toISOString(), title: plan.title, backupName: result.saved.name,
      steps: plan.steps.map((s) => {
        const known = !s.write && !s.volatile;
        return { key: s.key, label: s.label ?? dpLabel(s.key), before: s.before, after: s.after,
          beforeHex: known ? now[s.key]?.rawHex ?? '' : null, afterHex: known ? hex(s.payload) : null };
      }),
    });
    progStatus(t('msg.changing', { title: plan.title }));
    const applied = await applyPlan(reader, plan, now, plog);
    clearPending();
    recordOutcome(backup.createdAt, { ok: true, at: new Date().toISOString(), done: applied.done });
    logChange(backup.createdAt, plan.title, plan.steps, { ok: true, done: applied.done });
    pending = null;
    plog(`FERTIG: ${plan.title}`);
    // Konfigurationswerte wirken erst nach Aus/Ein (am Rad bestätigt) – Hinweis nur bei Konfig-Schreibvorgängen.
    const restart = applied.done.length && CONFIG_WRITE_KINDS.has(plan.kind) ? ` ${t('msg.restart')}` : '';
    const changed = t('ui.changed') + restart;
    try { await refreshChanged(plan, result.fresh); } catch (e) {
      await disconnect();
      progStatus(`${changed} ${t('msg.readError', { error: e.message })}`, 'warn');
      return progDone('warn');
    }
    progStatus(changed, 'ok');
    progDone('ok');
  } catch (e) {
    if (e.uncertain) {
      blocked = true;
      plog(`ABBRUCH nach Schreibversuch (${e.attempted.join(', ')}): ${e.message}`);
      progStatus(t('msg.abort', { error: e.message }), 'err');
      progDone('err');
    } else {
      clearPending();
      plog(`Nicht geändert: ${e.message}`);
      progStatus(e.beforeWrite && e.name === 'AbortError' ? t('msg.noLocation') : t('msg.notChanged', { error: e.message }), 'warn');
      progDone('warn');
    }
    if (backup) recordOutcome(backup.createdAt, { ok: false, at: new Date().toISOString(), error: e.message, attempted: e.attempted ?? [] });
    logChange(backup?.createdAt ?? new Date().toISOString(), plan.title, plan.steps, { ok: false, error: e.message, attempted: e.attempted ?? [] });
  } finally {
    busy = false;
    renderAll();
  }
};

async function manualBackup() {
  if (!reader || busy) return;
  busy = true; renderHead();
  toast(t('msg.backupReading'));
  try {
    const { saved } = await saveBackup({ title: t('title.manualBackup'), steps: [] }, (s) => { $('pageSub').textContent = s; });
    toast(t('msg.backupSaved', { name: saved.name }), 'ok');
  } catch (e) {
    toast(e.name === 'AbortError' ? t('msg.noLocation') : t('msg.backupFailed', { error: e.message }), 'warn');
  } finally { busy = false; renderHead(); }
}

// ---------- Diagnose / Export (nur lesen) ----------
// Liest Roh-Adressen aus und erstellt eine Textdatei für den Entwickler (z. B. für nicht erkannte
// Zusatzgeräte). Persönliche Daten (Seriennummern, IDs, Rahmennummer) werden nicht mit ausgelesen.
async function diagReadAddr(address, timeoutMs = 1800) {
  const row = { address, status: 'error', hex: '', fields: '', error: '', code: null };
  if (PRIVATE_ADDR.has(address)) { row.status = 'private'; row.fields = t('diag.hidden'); return row; }
  try {
    const r = await reader.read(address, timeoutMs);
    // Bei unbekannten Adressen Textwerte schwärzen (nur Zahlen bleiben); bekannte, nicht-private zeigen den Klartext.
    row.fields = pbSummary(r.payload, 0, !SAFE_TEXT_ADDR.has(address));
    if (r.status === 0) row.status = 'ok';
    else { row.status = 'rejected'; row.code = r.status; row.error = r.statusName; }
  } catch (e) { row.status = e.timeout ? 'timeout' : 'error'; row.error = e.message; }
  return row;
}
function diagStatusLine(text) { const el = $('diagStatus'); if (el) el.textContent = text; }
function diagSetBusy(on) {
  diag.busy = on; if (on) diag.stop = false;
  for (const id of ['diagBandsAll', 'diagScan', 'diagFull']) { const el = $(id); if (el) el.disabled = on; }
  for (const el of document.querySelectorAll('#diagBands button')) el.disabled = on;
  const stop = $('diagStop'); if (stop) stop.classList.toggle('hidden', !on);
}
// ---- Bildschirm wachhalten (Handy): verhindert, dass das Display während eines Scans in Standby geht
// und dadurch die USB-Verbindung abreißt. Echtes Weiterlesen bei ausgeschaltetem Display geht im Browser nicht.
let wakeLock = null;
let wakeWanted = false;
async function acquireWake() {
  wakeWanted = true;
  try {
    if ('wakeLock' in navigator && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    }
  } catch { /* nicht unterstützt oder abgelehnt – dann halt nicht */ }
}
function releaseWake() {
  wakeWanted = false;
  try { if (wakeLock) wakeLock.release(); } catch { /* egal */ }
  wakeLock = null;
}
// Ein Wake Lock wird beim Wegschalten automatisch freigegeben – kommt die Seite zurück und ein Scan läuft noch, neu anfordern.
document.addEventListener('visibilitychange', () => {
  if (wakeWanted && document.visibilityState === 'visible') acquireWake();
});
// Protokoll-Zeile ins Scan-Popup schreiben (sichtbar beim Aufklappen von „Protokoll“), mit Auto-Scroll ans Ende.
function diagLog(line) {
  const el = $('progLog');
  if (!el) return;
  el.textContent += `${line}\n`;
  el.scrollTop = el.scrollHeight;
}
function diagHitLine(a, r) {
  const label = ADDR_LABEL.get(a) || '';
  return `${a}${label ? '  ' + label : ''}  ${r.status}${r.fields ? '  ' + r.fields : ''}`;
}
// In die Datei kommen nur Adressen, die echt etwas melden: Daten (ok), privat (ausgelassen) oder eine
// aussagekräftige Ablehnung wie „kein Empfänger“ (Code 2). Reines „verweigert“ (rejected 6) ist Lärm
// (zehntausende Adressen) und wird gar nicht erst gespeichert – hält Datei, Speicher und Export klein.
function diagKeep(r) {
  return r.status === 'ok' || r.status === 'private' || (r.status === 'rejected' && r.code !== 6);
}
// Prüft während eines Scans, ob die Verbindung noch steht. Protokolliert einen Abbruch mit Adresse
// und (über log()) Uhrzeit, damit man im Protokoll sieht, wo und warum der Scan endete. Ein gesunder
// Bus antwortet auf leere Adressen mit „rejected“ (Status 6) – nur echte Fehler/Timeouts häufen sich.
let diagErrStreak = 0;
function diagStillAlive(a, r) {
  if (!reader) { log(`⚠ Verbindung verloren bei Adresse ${a} – Scan abgebrochen`); diag.stop = true; return false; }
  if (r.status === 'ok' || r.status === 'rejected' || r.status === 'private') { diagErrStreak = 0; return true; }
  if (++diagErrStreak >= 15) {
    log(`⚠ ${diagErrStreak} Lesefehler in Folge bis Adresse ${a} (${r.status}${r.error ? ': ' + r.error : ''}) – Verbindung vermutlich weg, Scan gestoppt`);
    diag.stop = true; return false;
  }
  return true;
}
// Erinnerung während des langen Komplettscans: alle paar Minuten „Taste am Bike drücken“, damit das
// Bosch-System nicht nach ~10 Min Auto-Off abschaltet. Ein Tastendruck setzt den Timer wirklich zurück.
let keepAwakeTimer = null;
function startKeepAwake() {
  const n = $('progNudge');
  if (n) { n.textContent = t('diag.keepAwake'); n.classList.remove('hidden'); }
  clearInterval(keepAwakeTimer);
  keepAwakeTimer = setInterval(() => {
    const el = $('progNudge'); if (!el) return;
    el.textContent = t('diag.keepAwakeNow');
    try { navigator.vibrate && navigator.vibrate([400, 150, 400]); } catch { /* egal */ }
    setTimeout(() => { const e2 = $('progNudge'); if (e2 && keepAwakeTimer) e2.textContent = t('diag.keepAwake'); }, 9000);
  }, 6 * 60 * 1000); // alle 6 Minuten (Auto-Off ~10 Min)
}
function stopKeepAwake() {
  clearInterval(keepAwakeTimer); keepAwakeTimer = null;
  const n = $('progNudge'); if (n) n.classList.add('hidden');
}
// Komplettscan-Fortschritt pro Rad lokal merken, damit nach einem Abbruch (Bike-Auto-Off, Kabel) beim
// nächsten Verbinden weitergemacht werden kann. Nur im Browser, wird nie exportiert/geteilt.
const SCAN_KEY = 'selfbike-scan-progress';
function loadScanProgress() {
  try { const d = JSON.parse(localStorage.getItem(SCAN_KEY)); return (d && typeof d.nextAddr === 'number' && Array.isArray(d.entries)) ? d : null; } catch { return null; }
}
function saveScanProgress(bikeId, nextAddr) {
  try { localStorage.setItem(SCAN_KEY, JSON.stringify({ bikeId, nextAddr, entries: [...diag.map], at: Date.now() })); } catch { /* Quota o. ä. – in-memory reicht meist */ }
}
function clearScanProgress() { try { localStorage.removeItem(SCAN_KEY); } catch { /* egal */ } }
// Scan-Fortschritt als runder Kreis im selben Popup wie beim Verbinden (0–100 %), mit Stopp-Knopf im Popup,
// damit auch der lange Komplettscan abbrechbar bleibt. Nach dem Scan kurz „fertig/gestoppt“, dann automatisch zu.
function diagRingStart(title) {
  $('progTitle').textContent = title;
  // Protokoll sichtbar halten und mit einer Kopfzeile starten, damit beim Aufklappen wirklich etwas dasteht.
  $('progLog').textContent = `${title}\n`; $('progLog').classList.remove('hidden');
  $('progKofi').classList.add('hidden');
  $('progDone').classList.add('hidden');
  $('progNudge')?.classList.add('hidden'); // nur der lange Komplettscan zeigt die „Taste drücken“-Erinnerung
  const stop = $('progStop'); if (stop) { stop.classList.remove('hidden'); stop.onclick = () => { diag.stop = true; }; }
  ring(0); progStatus('');
  acquireWake();
  progCloseOnDone = true; progOnDone = null; // „Fertig" schließt nach dem Scan die Seite (Standard)
  $('progSheet').classList.add('open');
}
function diagRing(frac, text) { ring(frac); if (text != null) progStatus(text); }
function diagRingDone(stopped) {
  const stop = $('progStop'); if (stop) stop.classList.add('hidden');
  if (!stopped) ring(1);
  progStatus(stopped ? t('diag.stopped') : t('diag.done'), stopped ? 'warn' : 'ok');
  releaseWake();
  setTimeout(() => {
    $('progSheet').classList.remove('open'); $('progLog').classList.remove('hidden');
    // Nach dem Scan zum Speichern-Knopf springen + Hinweis – der Scan speichert NICHT automatisch.
    if (!stopped && diag.map.size) {
      const el = $('diagActions'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      toast(t('diag.savePrompt'), 'ok');
    }
  }, 700);
}
function redrawDiag() { if (stack.length && stack[stack.length - 1].name === 'diagnose') drawPage(); }
async function diagRunKnown() {
  if (!reader || diag.busy) return;
  diag.map.clear(); diagSetBusy(true); diagRingStart(t('diag.scanTitle'));
  for (const [i, p] of READ_PLAN.entries()) {
    if (diag.stop) break;
    diag.map.set(p.address, await diagReadAddr(p.address));
    const s = t('diag.progress', { n: i + 1, total: READ_PLAN.length });
    diagStatusLine(s); diagRing((i + 1) / READ_PLAN.length, s);
  }
  diagSetBusy(false); diagRingDone(diag.stop); redrawDiag();
}
// Einen Adressbereich scannen (höchstens 600 Adressen pro Lauf). Von Bauteil-Knöpfen und vom eigenen Bereich genutzt.
async function diagScanRange(from, to) {
  if (!reader || diag.busy) return;
  from = Math.max(0, from | 0);
  to = Math.min(0x7fff, to | 0);
  if (to < from) [from, to] = [to, from];
  to = Math.min(to, from + 599);
  diagSetBusy(true); diagRingStart(t('diag.scanTitle'));
  log(`Bereichsscan ${from}–${to} gestartet`);
  let hits = 0; diagErrStreak = 0;
  for (let a = from; a <= to; a++) {
    if (diag.stop) break;
    const r = await diagReadAddr(a, 450);
    if (!diagStillAlive(a, r)) break;
    if (diagKeep(r)) { diag.map.set(a, r); if (r.status === 'ok') { hits++; diagLog(diagHitLine(a, r)); } }
    const s = t('diag.scanProgress', { a, to, hits });
    diagStatusLine(s); diagRing((a - from + 1) / (to - from + 1), s);
  }
  diagSetBusy(false); diagRingDone(diag.stop); redrawDiag();
  log(`Bereichsscan beendet: ${hits} mit Daten`);
}
async function diagRunScan() {
  await diagScanRange(parseInt($('diagFrom').value, 10) || 0, parseInt($('diagTo').value, 10) || 0);
}
// Schnell-Scan: nur die Bereiche, in denen echte Geräte sitzen (DIAG_BANDS). Deckt praktisch alle
// nützlichen Daten ab (~1 Min), statt 32768 Adressen abzuklappern, von denen fast alle „verweigert“ sind –
// so läuft es locker vor dem Bosch-Auto-Off (~10 Min) durch.
async function diagRunBands() {
  if (!reader || diag.busy) return;
  diag.map.clear();
  diagSetBusy(true); diagRingStart(t('diag.scanTitle'));
  startKeepAwake();
  log('Schnell-Scan (bekannte Bereiche) gestartet');
  const total = DIAG_BANDS.reduce((s, b) => s + (b.to - b.from + 1), 0);
  let done = 0, hits = 0; diagErrStreak = 0;
  let aborted = false;
  for (const band of DIAG_BANDS) {
    for (let a = band.from; a <= band.to; a++) {
      if (diag.stop) { aborted = true; break; }
      const r = await diagReadAddr(a, 450);
      if (!diagStillAlive(a, r)) { aborted = true; break; }
      if (diagKeep(r)) { diag.map.set(a, r); if (r.status === 'ok') { hits++; diagLog(diagHitLine(a, r)); } }
      done++;
      if ((done & 0x1f) === 0) { const s = t('diag.bandsProgress', { done, total, hits }); diagStatusLine(s); diagRing(done / total, s); }
    }
    if (aborted) break;
  }
  stopKeepAwake();
  diagSetBusy(false); diagRingDone(diag.stop); redrawDiag();
  log(`Schnell-Scan beendet: ${hits} mit Daten`);
}
// Kompletter Scan über den ganzen gültigen Adressraum (0–32767). Dauert lange, jederzeit per Stopp abbrechbar.
async function diagRunFull() {
  if (!reader || diag.busy) return;
  const MAX = 0x7fff;
  const bikeId = val('motorBikeId') || '';
  // Unterbrochenen Scan dieses Rads fortsetzen? Sonst normal von vorne bestätigen.
  const saved = loadScanProgress();
  const canResume = !!saved && saved.bikeId === bikeId && saved.nextAddr > 0 && saved.nextAddr <= MAX;
  let start = 0;
  if (canResume) {
    if (confirm(t('diag.resumeAsk', { a: saved.nextAddr }))) {
      start = saved.nextAddr;
      if (diag.map.size === 0) for (const [k, v] of saved.entries) diag.map.set(k, v); // nach Reload wiederherstellen
    } else {
      clearScanProgress(); diag.map.clear();
      if (!confirm(t('diag.fullConfirm'))) return;
    }
  } else if (!confirm(t('diag.fullConfirm'))) {
    return;
  }
  if (start === 0) { diag.map.clear(); clearScanProgress(); } // frischer Komplettscan beginnt sauber
  diagSetBusy(true); diagRingStart(t('diag.scanTitle'));
  startKeepAwake();
  log(start > 0 ? `Kompletter Scan ab Adresse ${start} fortgesetzt` : 'Kompletter Scan (0–32767) gestartet');
  let hits = [...diag.map.values()].filter((r) => r.status === 'ok').length;
  diagErrStreak = 0;
  let a;
  for (a = start; a <= MAX; a++) {
    if (diag.stop) break;
    const r = await diagReadAddr(a, 400);
    if (!diagStillAlive(a, r)) break;
    if (diagKeep(r)) { diag.map.set(a, r); if (r.status === 'ok') { hits++; diagLog(diagHitLine(a, r)); } }
    if ((a & 0x3ff) === 0) saveScanProgress(bikeId, a + 1); // Checkpoint alle 1024 (übersteht auch einen Reload)
    if ((a & 0x1f) === 0) { const s = t('diag.fullProgress', { a, max: MAX, hits }); diagStatusLine(s); diagRing((a + 1) / (MAX + 1), s); }
  }
  stopKeepAwake();
  diagSetBusy(false); diagRingDone(diag.stop); redrawDiag();
  if (a > MAX) {
    clearScanProgress();
    log(`Kompletter Scan fertig: ${hits} mit Daten`);
  } else {
    saveScanProgress(bikeId, a);
    log(`Kompletter Scan unterbrochen bei Adresse ${a}: ${hits} mit Daten – gespeichert, Weitermachen beim nächsten Verbinden möglich`);
  }
}
// Quelle fürs gespeicherte Protokoll: der Diagnose-Scan (diag.map), falls er lief –
// sonst die beim Verbinden gelesenen Kernwerte (rows), damit das Support-Paket nach
// jeder Sitzung die echten Werte enthält und nicht leer bleibt. Private bzw. nicht
// freigegebene Adressen (Seriennummern, IDs, Rahmennummer) werden geschwärzt.
function protoList() {
  if (diag.map.size) return [...diag.map.values()];
  return rows.map((r) => SAFE_TEXT_ADDR.has(r.address)
    ? { address: r.address, status: r.status, code: null, fields: r.fields || '', error: r.error || '' }
    : { address: r.address, status: 'private', fields: t('diag.hidden') });
}
// Fahrmodus-Einstellungen roh (aus Adresse 4240 je Modus) für den Export. Der Komplett-Scan erreicht 4240
// ohne Modus-Kennung nicht, darum stehen diese Werte sonst nirgends im Export. Enthält auch noch nicht
// gedeutete Zusatzfelder (ab F7, z. B. Traktionskontrolle/Drivetrain Tensioner beim CX Gen5) – roh, ungedeutet.
function modeRawText() {
  if (!Array.isArray(modeStats) || !modeStats.length) return '';
  const lines = [];
  for (const m of modeStats) {
    const r = m && m.settings && m.settings.raw;
    if (!r) continue;
    const fields = Object.keys(r).map(Number).filter((f) => Number.isFinite(f)).sort((a, b) => a - b)
      .map((f) => `F${f}=${r[f]}`).join(' · ');
    if (fields) lines.push(`${m.name || m.id}\t${fields}`);
  }
  if (!lines.length) return '';
  return ['', '', 'Fahrmodus-Einstellungen (roh, Adresse 4240 je Modus; F7+ noch nicht gedeutet)',
    ['Modus', 'Felder'].join('\t'), ...lines].join('\n');
}
function diagText() {
  const name = [txt('oemBrand', ''), txt('oemModel', '')].join(' ').trim();
  const list = protoList().sort((a, b) => a.address - b.address);
  const header = [
    'SelfBike Diagnose-Export',
    `Version ${VERSION}`,
    new Date().toISOString(),
    name ? `Rad: ${name}` : null,
    t('diag.fileNote'),
    '',
    ['Adresse', 'Name', 'Status', 'Felder'].join('\t'),
  ].filter((l) => l !== null);
  const body = list.map((r) => [r.address, ADDR_LABEL.get(r.address) || '',
    r.status + (r.code != null ? ' ' + r.code : ''), r.fields || r.error].join('\t'));
  return [...header, ...body].join('\n') + modeRawText();
}
function downloadTextFile(fileName, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = fileName;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

// PDF-Bericht: Vollbild-Vorschau mit Hell/Dunkel-Umschalter und „Als PDF speichern" (wie bei Gen2–4).
// Das Auto-Druck-Skript aus report.js wird entfernt; gedruckt/gespeichert wird erst auf Knopfdruck.
let smartTheme = 'dark';
let smartReport = null;
function renderSmartReport() {
  const ov = $('reportOverlay'); if (!ov || !smartReport) return;
  // Einheitlicher Bericht (gleiche Vorlage wie BES2, lib/report-unified.js); Seriennummern/IDs erscheinen dort nie.
  const html = buildUnifiedReportHtml(smartReport.rows, { name: smartReport.name, faults, theme: smartTheme, modeStats: smartReport.modeStats }).replace(/<script[\s\S]*?<\/script>/gi, '');
  const f = $('rFrame'); if (f.dataset.url) URL.revokeObjectURL(f.dataset.url);
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' })); f.dataset.url = url; f.src = url;
  const b = $('rTheme'); if (b) b.textContent = smartTheme === 'dark' ? '☀ Hell' : '🌙 Dunkel';
}
// Opt-in: erkannte Modell-Codes (keine Seriennummern) zur Kompatibilitätsliste beitragen.
function contribLabel() { return (window.SelfBikeContribute && window.SelfBikeContribute.t(lang(), 'button')) || 'Dein Fahrrad eintragen'; }
async function openContributeSmart(opts) {
  if (!rows.length) return toast(t('ui.notConnected'), 'warn');
  if (demo) { if (opts && opts.auto) return; return toast((window.SelfBikeContribute && window.SelfBikeContribute.demoMsg(lang())) || 'Demo', 'warn'); }
  // Mehrere Beitrags-Felder liegen im lazy Detail-/Komponenten-Bereich und sind ohne Seitenbesuch ungelesen:
  // Display (headProduct), Zweitakku (battery2Product), Connect-Modul (connectProduct), Zubehör (ABS/eShift)
  // und die Baujahr-Felder. Alle vor dem Beitragen nachladen, sonst fehlen sie – besonders beim Auto-Popup
  // direkt nach dem Auslesen (da ist noch keine Detailseite geöffnet worden).
  try {
    if (reader) await ensureLazy(['motorMade', 'batteryMade', 'controllerMade',
      'headProduct', 'battery2Product', 'connectProduct', 'absName', 'absMode', 'gearCount']);
  } catch (e) {}
  const extras = [];
  // ABS gilt als verbaut, wenn Produkt/Modus gelesen wurde ODER das ABS-Steuergerät (Adr 2340) beim Scan
  // überhaupt geantwortet hat (Status != 'none'). Reine Namensabfrage reicht nicht für alle ABS-Varianten.
  const absPresent = ok('absName') || ok('absMode')
    || (Array.isArray(faults) && faults.some((f) => f.address === 2340 && f.status && f.status !== 'none'));
  if (absPresent) extras.push('ABS');
  if (ok('gearCount') && Number(val('gearCount')) > 0) extras.push('eShift');
  const prod = (k) => (ok(k) ? withProductName(txt(k, '')) : '');
  // Echter Antrieb = motorModel (Adr 6147); controllerProduct ist die Bedieneinheit, nicht der Motor.
  const motorCode = ok('motorModel') ? txt('motorModel', '') : (ok('motorName') ? txt('motorName', '') : '');
  const madeYm = [txt('motorMade', ''), txt('batteryMade', ''), txt('controllerMade', '')].join(' ').match(/\b(20\d{2})\b/);
  const payload = {
    sys: 'smart',
    brand: txt('oemBrand', ''), model: txt('oemModel', ''),
    motor: motorCode ? withProductName(motorCode) : '',
    battery: prod('batteryProduct'), battery2: prod('battery2Product'),
    display: prod('headProduct'), remote: prod('controllerProduct'), connect: prod('connectProduct'),
    extras, year: madeYm ? madeYm[1] : '', ver: VERSION, lang: lang(),
  };
  if (typeof window.openContribute === 'function') window.openContribute(payload, payload.lang, opts || {});
  else if (!(opts && opts.auto)) toast(t('ui.notConnected'), 'warn');
}

// Merker für einen selbst eingetippten Rad-Namen (nur lokal, nichts wird übertragen). Schlüssel aus Marke+Modell,
// damit dasselbe Rad beim nächsten Mal wieder seinen Namen bekommt. Keine Seriennummer im Schlüssel.
function smartBikeKey() {
  const b = [txt('oemBrand', ''), txt('oemModel', '')].join('-').replace(/[^a-z0-9]+/gi, '').toLowerCase();
  return 'selfbike-bikename-smart-' + (b || 'x');
}
function smartBrandModelLabel() { try { return (window.SBReport && window.SBReport.t('brandModel', null, lang())) || 'Marke / Modell'; } catch (e) { return 'Marke / Modell'; } }
async function openReportSmart() {
  if (reader && ALL_LAZY.some((k) => S[k] === undefined)) { toast(t('ui.loadingDetails')); await ensureLazy(ALL_LAZY); }
  try { await ensureModeStats(); } catch { /* ohne Fahrmodus-Statistik */ }
  const smartAutoName = [txt('oemBrand', ''), txt('oemModel', '')].join(' ').trim();
  let smartStoredName = ''; try { smartStoredName = (localStorage.getItem(smartBikeKey()) || '').trim(); } catch (e) {}
  smartReport = { rows: READ_PLAN.map((p) => S[p.key]).filter(Boolean), name: smartStoredName || smartAutoName, modeStats };
  let ov = $('reportOverlay');
  if (!ov) {
    const st = document.createElement('style'); st.textContent =
      '#reportOverlay{position:fixed;inset:0;z-index:999;background:#555;display:none;flex-direction:column}'
      + '#reportOverlay.open{display:flex}'
      + '#reportOverlay .rtop{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;background:var(--self-bg-2);color:var(--self-text);border-bottom:1px solid #000}'
      + '#reportOverlay .rtop button{background:var(--self-teal);color:#042;border:0;border-radius:8px;padding:8px 14px;font:inherit;font-weight:700;cursor:pointer}'
      + '#reportOverlay .rtop button#rClose,#reportOverlay .rtop button#rTheme{background:transparent;color:var(--self-text);border:1px solid var(--self-line-strong)}'
      + '#reportOverlay .rtop input#bikeName{flex:1;min-width:80px;max-width:420px;background:var(--self-bg-2,#fff);color:var(--self-text);border:1px solid var(--self-line-strong);border-radius:8px;padding:8px 10px;font:inherit}'
      + '#reportOverlay iframe{flex:1;width:100%;border:0;background:#fff}';
    document.head.appendChild(st);
    ov = document.createElement('div'); ov.id = 'reportOverlay';
    ov.innerHTML = '<div class="rtop"><button id="rClose">Schließen</button><input id="bikeName" maxlength="80" autocomplete="off"><button id="rTheme"></button><button id="rPrint">Als PDF speichern</button></div><iframe id="rFrame" title="Bericht"></iframe>';
    document.body.appendChild(ov);
    $('rClose').onclick = () => { ov.classList.remove('open'); const f = $('rFrame'); if (f.dataset.url) URL.revokeObjectURL(f.dataset.url); f.removeAttribute('src'); f.dataset.url = ''; };
    $('rTheme').onclick = () => { smartTheme = smartTheme === 'dark' ? 'light' : 'dark'; renderSmartReport(); };
    $('rPrint').onclick = () => {
      // Dateiname des PDFs = Titel. Manche Browser nehmen beim iframe-Druck den Titel der ELTERNseite,
      // nicht den des Berichts → vor dem Druck Elterntitel auf „SelfBike <Rad> <Datum>" setzen, danach zurück.
      const f = $('rFrame'); const prev = document.title;
      const nm = ((smartReport && smartReport.name) || '').trim();
      document.title = ('SelfBike ' + (nm ? nm + ' ' : '') + new Date().toISOString().slice(0, 10)).trim();
      try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) {}
      setTimeout(() => { document.title = prev; }, 1500);
    };
    // Eingabefeld „Marke / Modell": getippter Name zählt für Bericht + PDF-Dateiname und wird pro Rad gemerkt.
    const bn = $('bikeName');
    if (bn) {
      bn.placeholder = smartBrandModelLabel();
      bn.addEventListener('input', () => {
        const v = bn.value.trim();
        try { localStorage.setItem(smartBikeKey(), bn.value); } catch (e) {}
        if (smartReport) smartReport.name = v || [txt('oemBrand', ''), txt('oemModel', '')].join(' ').trim();
        renderSmartReport();
      });
    }
  }
  { const bn = $('bikeName'); if (bn) { bn.placeholder = smartBrandModelLabel(); let s = ''; try { s = localStorage.getItem(smartBikeKey()) || ''; } catch (e) {} bn.value = s; } }
  renderSmartReport();
  ov.classList.add('open');
}

// ---------- Support-Paket (.zip): alles Wichtige für die Fehlersuche, personenbezogene Adressen bleiben ausgelassen ----------
function crc32(bytes) { let c = ~0 >>> 0; for (let i = 0; i < bytes.length; i++) { c ^= bytes[i]; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); } return (~c) >>> 0; }
function zipStore(files) { // files: [{name, data:Uint8Array}] – ZIP ohne Kompression
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  const u16 = (n) => [n & 255, (n >> 8) & 255], u32 = (n) => [n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >> 24) & 255];
  for (const f of files) {
    const name = enc.encode(f.name), data = f.data, crc = crc32(data);
    const lh = [0x50, 0x4b, 0x03, 0x04, ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(name.length), ...u16(0)];
    parts.push(new Uint8Array(lh), name, data); central.push({ name, crc, size: data.length, off }); off += lh.length + name.length + data.length;
  }
  const cdStart = off; let cdSize = 0;
  for (const c of central) {
    const h = [0x50, 0x4b, 0x01, 0x02, ...u16(20), ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(c.crc), ...u32(c.size), ...u32(c.size), ...u16(c.name.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(c.off)];
    parts.push(new Uint8Array(h), c.name); cdSize += h.length + c.name.length;
  }
  parts.push(new Uint8Array([0x50, 0x4b, 0x05, 0x06, ...u16(0), ...u16(0), ...u16(central.length), ...u16(central.length), ...u32(cdSize), ...u32(cdStart), ...u16(0)]));
  let total = 0; for (const p of parts) total += p.length; const out = new Uint8Array(total); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
}
// Protokoll-Archiv (Browser): jedes Auslesen/gespeicherte Protokoll sammeln. Serien/IDs sind im Text bereits ausgelassen (diagText).
// Beide Systeme (Smart + Gen2–4) teilen denselben Browser-Speicher, daher landen alle Protokolle gemeinsam im Support-Paket.
const PROTO_KEY = 'selfbike-protos';
function protoLoad() { try { return JSON.parse(localStorage.getItem(PROTO_KEY) || '[]'); } catch { return []; } }
function protoSaveList(list) { try { localStorage.setItem(PROTO_KEY, JSON.stringify(list.slice(-60))); } catch {} }
function archiveProto(system, bike, text) {
  if (!text) return; let list = protoLoad();
  const day = new Date().toISOString().slice(0, 10), b = String(bike || '').trim();
  list = list.filter((p) => !(p.system === system && String(p.bike || '').trim() === b && String(p.ts || '').slice(0, 10) === day));
  list.push({ ts: new Date().toISOString(), system, bike: b, text: String(text) });
  while (JSON.stringify(list).length > 3000000 && list.length > 1) list.shift();
  protoSaveList(list);
}
function protoFiles() {
  const enc = new TextEncoder(), out = [], seen = {};
  for (const p of protoLoad()) {
    const d = (String(p.ts || '').slice(0, 10)) || 'datum', sys = p.system === 'smart' ? 'smart' : 'bes2';
    const b = ((String(p.bike || 'rad')).replace(/[^a-z0-9]+/gi, '-').toLowerCase().replace(/^-+|-+$/g, '')) || 'rad';
    let nm = `protokolle/${d}_${sys}_${b}.txt`; if (seen[nm]) { nm = `protokolle/${d}_${sys}_${b}-${++seen[nm]}.txt`; } else seen[nm] = 1;
    out.push({ name: nm, data: enc.encode(p.text) });
  }
  return out;
}
function supportChangeText() {
  const cl = changeLog();
  if (!cl.length) return 'Keine Änderungen aufgezeichnet.';
  return cl.map((c) => {
    const when = new Date(c.createdAt).toLocaleString('de-DE');
    const steps = (c.steps || []).map((s) => `  - ${s.key || ''}: ${s.before != null ? s.before : '?'} → ${s.after != null ? s.after : '?'}`).join('\n');
    return `${when}  ${c.title || ''}${c.outcome ? ' [' + c.outcome + ']' : ''}${steps ? '\n' + steps : ''}`;
  }).join('\n\n');
}
function supportInfoTextSmart() {
  const name = [txt('oemBrand', ''), txt('oemModel', '')].join(' ').trim();
  return ['SelfBike · Smart System — Support-Paket', 'Erstellt: ' + new Date().toLocaleString('de-DE'), name ? 'Rad: ' + name : null, 'Version ' + VERSION, '',
    'Enthalten: alle im Browser gespeicherten Auslese-Protokolle (' + protoLoad().length + ', persönliche Adressen ausgelassen), Änderungs-Protokoll, Sitzungs-Log, Fehler-Protokoll' + (ERRLOG.length ? ' (' + ERRLOG.length + ')' : '') + ', deine Problem-Beschreibung (was-ging-nicht.txt), ggf. deine Anhänge.', 'Kontakt: info@selfcoder.de', '', 'Erstellt mit SelfBike · bike.selfcoder.de'].filter((l) => l != null).join('\n');
}
async function buildSupportZip(attachments, problemText) {
  const enc = new TextEncoder(); const files = [];
  // Fahrmodus-Einstellungen (Adresse 4240 je Modus) vorher nachladen, damit die rohen Zusatzfelder (F7+)
  // im beigelegten Protokoll stehen – sonst fehlen sie, weil der Komplett-Scan 4240 nicht erreicht.
  try { if (reader && !demo) await ensureModeStats(); } catch (e) {}
  // aktuelles Protokoll archivieren (keine Demo-Daten), dann ALLE gespeicherten Protokolle (beider Systeme) beilegen
  try { if (!demo) { const name = [txt('oemBrand', ''), txt('oemModel', '')].join(' ').trim(); archiveProto('smart', name, diagText()); } } catch (e) {}
  for (const f of protoFiles()) files.push(f);
  files.push({ name: 'aenderungs-protokoll.txt', data: enc.encode(supportChangeText()) });
  files.push({ name: 'sitzungs-log.txt', data: enc.encode(logLines.join('\n')) });
  files.push({ name: 'fehler-log.txt', data: enc.encode(errLogText()) });
  files.push({ name: 'info.txt', data: enc.encode(supportInfoTextSmart()) });
  if (problemText) files.push({ name: 'was-ging-nicht.txt', data: enc.encode(t('sup.problem') + '\n\n' + problemText) });
  for (const f of (attachments || [])) { try { const buf = new Uint8Array(await f.arrayBuffer()); files.push({ name: 'anhaenge/' + String(f.name).replace(/[^\w.\- ]+/g, '_'), data: buf }); } catch (e) {} }
  try {
    const url = URL.createObjectURL(new Blob([zipStore(files)], { type: 'application/zip' }));
    const bike = ([txt('oemBrand', ''), txt('oemModel', '')].join('-').replace(/[^a-z0-9]+/gi, '-').toLowerCase().replace(/^-+|-+$/g, '')) || 'smart';
    const a = document.createElement('a'); a.href = url; a.download = `selfbike-support-${bike}-${new Date().toISOString().slice(0, 10)}.zip`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
    toast('Support-Paket erstellt ✓ (' + files.length + ' Dateien)', 'ok');
  } catch (e) { toast('Fehler: ' + e.message, 'err'); }
}
function openSupport() {
  let ov = $('supportOv');
  if (!ov) {
    ov = document.createElement('div'); ov.id = 'supportOv';
    ov.style.cssText = 'position:fixed;inset:0;z-index:999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px';
    ov.innerHTML = '<div style="max-width:440px;width:100%;background:var(--self-bg-1);border:1px solid var(--self-line-strong);border-radius:16px;padding:18px">'
      + '<h3 style="margin:0 0 8px;font-size:16px">' + esc(t('sup.title')) + '</h3>'
      + '<p class="explain" style="margin:0 0 12px">' + esc(t('sup.explain')) + '</p>'
      + '<label style="display:block;font-size:13px;font-weight:600;margin:0 0 6px">' + esc(t('sup.problem')) + '</label>'
      + '<textarea id="supProblem" rows="4" placeholder="' + esc(t('sup.problemPh')) + '" style="width:100%;box-sizing:border-box;margin-bottom:14px;padding:10px;border-radius:10px;border:1px solid var(--self-line-strong);background:transparent;color:var(--self-text);font:inherit;resize:vertical"></textarea>'
      + '<input type="file" id="supAtt" multiple accept="image/*,.txt,.json,.pdf,.log" style="width:100%;margin-bottom:14px;color:var(--self-text)">'
      + '<div style="display:flex;gap:8px">'
      + '<button id="supCancel" style="flex:1;padding:10px;border-radius:10px;border:1px solid var(--self-line-strong);background:transparent;color:var(--self-text);font:inherit;cursor:pointer">' + esc(t('sup.cancel')) + '</button>'
      + '<button id="supMake" style="flex:1;padding:10px;border-radius:10px;border:0;background:var(--self-teal);color:#042;font:inherit;font-weight:700;cursor:pointer">' + esc(t('sup.make')) + '</button>'
      + '</div></div>';
    document.body.appendChild(ov);
    $('supCancel').onclick = () => ov.remove();
    ov.addEventListener('click', (e) => { if (e.target === ov) ov.remove(); });
    $('supMake').onclick = async () => {
      const problem = ($('supProblem') && $('supProblem').value || '').trim();
      if (problem.length < 3) { toast(t('sup.problemReq'), 'warn'); $('supProblem') && $('supProblem').focus(); return; }
      const files = Array.from(($('supAtt') && $('supAtt').files) || []);
      await buildSupportZip(files, problem);
      ov.remove();
    };
  }
}

// ---------- Verbinden und Auslesen ----------

async function refresh() {
  // Nach einem Verbindungsabbruch ist reader = null – dann NICHT abstürzen, sondern sauber zum Neu-Verbinden führen.
  if (!reader) { toast(t('msg.hbLost'), 'warn'); $('connect').disabled = !usbUsable(); renderAll(); return; }
  busy = true;
  renderHead();
  // Verbinden / Neu auslesen: runder 0–100%-Fortschritt im selben Popup wie beim Speichern, am Ende automatisch weiter.
  // Gelesen wird nur der Kern (CORE_PLAN); die Diagnose-/Detailwerte (DIAG_PLAN) laden die Seiten beim Öffnen selbst nach.
  $('progTitle').textContent = t('msg.connectTitle');
  $('progLog').textContent = '';
  $('progLog').classList.add('hidden'); // beim Verbinden kein Log, nur der Kreis
  $('progKofi').classList.add('hidden');
  $('progDone').classList.add('hidden');
  $('progStop')?.classList.add('hidden'); // nur der Diagnose-Scan hat den Stopp-Knopf
  $('progNudge')?.classList.add('hidden');
  ring(0);
  progStatus(t('msg.reading', { n: 0, total: CORE_PLAN.length }));
  acquireWake(); // Bildschirm beim Verbinden/Auslesen wach halten (Handy)
  $('progSheet').classList.add('open');
  const total = CORE_PLAN.length + 1; // Kern-Datenpunkte + Fehlerspeicher als letzter Schritt
  try {
    rows = await readAll(reader, (row, i) => {
      ring((i + 1) / total);
      progStatus(t('msg.reading', { n: i + 1, total: CORE_PLAN.length }));
    }, CORE_PLAN);
    lazyInFlight.clear();
    S = byKey(rows);
    progStatus(t('msg.readingFaults'));
    faults = await readFaults(reader);
    ring(1);
    progStatus(t('msg.connected'), 'ok');
  } catch (e) {
    $('progSheet').classList.remove('open');
    $('progLog').classList.remove('hidden');
    releaseWake();
    busy = false;
    try { recordError('verbinden', e && e.message); } catch {}
    throw e;
  }
  releaseWake();
  busy = false;
  lastRead = new Date();
  if (!demo) { addSnapshot(snapshotFromRows(rows, new Date())); try { const nm = [txt('oemBrand', ''), txt('oemModel', '')].join(' ').trim(); archiveProto('smart', nm, diagText()); } catch (e) {} }
  if (!demo) { try { window.sbReadStat && window.sbReadStat('smart', lang()); } catch (e) {} }
  renderAll();
  if (stack.length) drawPage();
  // Erfolgreich ausgelesen (100 %): bestätigen und dezent zum Unterstützen einladen – gleiche Ko-fi-Karte wie beim
  // Speichern. Kein Auto-Angebot mehr fürs Beitragen – das läuft nur noch über den Button „Dein Fahrrad eintragen".
  showSuccessKofi(t('msg.connectTitle'), t('msg.readOk'), {
    closeOnDone: true,
    onDone: () => {
      $('progLog').classList.remove('hidden');
    },
  });
}

async function connectWith(u, isDemo) {
  busy = true;
  demo = isDemo;
  $('connFail')?.classList.add('hidden');
  renderHead();
  $('connect').disabled = true;
  $('pageSub').textContent = t('msg.connecting', { name: u.device.productName });
  try {
    usb = u;
    await usb.open();
    // Kurz einschwingen lassen, bevor der erste Lese-Schwung startet. Auf manchen Rechnern (v. a. Mac) zuckt
    // die Bosch-Brücke sonst direkt nach dem Verbinden und die Verbindung bricht im ersten Scan ab.
    if (!isDemo) await sleep(350);
    reader = new BikeReader(usb);
    modeStats = null; // neues Rad → Fahrmodus-Statistik neu lesen
    await refresh();
    blocked = false;
    startHeartbeat();
    if (demo) toast(t('demo.on'), 'warn');
  } catch (e) {
    log(`Fehler: ${e.message}`);
    await disconnect();
    toast(`${t('msg.connectFailed', { error: e.message })}${/claim/i.test(e.message) ? ' ' + t('msg.busyHint') : ''}`, 'err');
    $('connFail')?.classList.remove('hidden');
  }
  busy = false;
  $('connect').disabled = !usbUsable();
  renderAll();
}

// iOS/iPadOS erlaubt keinem Browser WebUSB (auch Chrome/Edge nicht, da alle auf WebKit laufen).
// iPad ab iPadOS 13 meldet sich als „MacIntel“ – über Touchpunkte vom echten Mac unterscheiden (Mac = 0).
const isIos = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// Verbinden-Button nur freigeben, wenn der Browser WebUSB wirklich nutzen kann
// (nicht iOS, navigator.usb vorhanden – z. B. fehlt es in Firefox –, und sicherer Kontext).
const usbUsable = () => !isIos() && 'usb' in navigator && window.isSecureContext;

$('connect').onclick = () => { showConnectHint(() => showDisclaimer(doConnect)); }; // Kabel-Hinweis (einmalig) → Rechtshinweis bei JEDEM Verbinden
async function doConnect() {
  if (isIos()) return toast(t('msg.iosBlocked'), 'err');
  if (!('usb' in navigator)) return toast(t('msg.noWebusb'), 'err');
  let device;
  try {
    device = await McspUsb.request(); // muss als Erstes im Klick passieren
  } catch (e) {
    return toast(e.name === 'NotFoundError' ? t('msg.noDevice') : `${e.name}: ${e.message}`, 'warn');
  }
  await connectWith(new McspUsb(device, log), false);
}
$('demoStart').onclick = () => {
  showConnectHint(async () => { await connectWith(new DemoUsb(log), true); });
};

function startHeartbeat() {
  clearInterval(hbTimer);
  hbFailures = 0;
  hbRunning = false;
  hbTimer = setInterval(async () => {
    // Nur EIN Lebenszeichen gleichzeitig (kein Stau, falls das Rad langsam/stumm ist) und nicht während anderer Aktivität.
    if (hbRunning || busy || !reader || performance.now() - reader.lastActivity < 1100) return;
    hbRunning = true;
    try { await heartbeat(reader); hbFailures = 0; } catch (e) {
      log(`Lebenszeichen fehlgeschlagen (${++hbFailures}): ${e.message}`);
      // Bei anhaltenden Fehlern Timer SOFORT stoppen, damit keine Lebenszeichen auf die wegbrechende USB-Schnittstelle prasseln.
      if (hbFailures >= 3 && !busy) { clearInterval(hbTimer); hbTimer = null; await disconnect(); toast(t('msg.hbLost'), 'warn'); }
    } finally { hbRunning = false; }
  }, 1500);
}

async function disconnect() {
  clearInterval(hbTimer);
  hbTimer = null;
  const u = usb;
  usb = null;
  reader = null;
  modeStats = null;
  pending = null;
  $('confirmSheet').classList.remove('open');
  if (u) await u.close();
  busy = false;
  renderAll();
}
navigator.usb?.addEventListener('disconnect', async (e) => {
  if (usb && e.device === usb.device) {
    log('⚠ USB-Gerät getrennt (Browser meldet „disconnect“) – Bike aus, Kabel ab oder USB-Strom weg');
    await disconnect(); toast(t('msg.cableOff'), 'warn');
  }
});

// ---------- Rechtlicher Hinweis ----------

const DISC_KEY = 'selfbike-disclaimer';
function discAccepted() {
  try { const d = JSON.parse(localStorage.getItem(DISC_KEY)); return d?.v === 1 ? d : null; } catch { return null; }
}
let pendingAfterDisc = null;
function showDisclaimer(onAccept) {
  pendingAfterDisc = typeof onAccept === 'function' ? onAccept : null;
  const readOnly = !pendingAfterDisc; // ohne Aktion = nur lesen (Fußzeile)
  $('discAcceptBox').classList.toggle('hidden', readOnly);
  $('discClose').classList.toggle('hidden', !readOnly);
  $('discCheck').checked = false;
  $('discAccept').disabled = true;
  $('discSheet').classList.add('open');
}
$('discCheck').onchange = () => { $('discAccept').disabled = !$('discCheck').checked; };
$('discAccept').onclick = () => {
  $('discSheet').classList.remove('open');
  const fn = pendingAfterDisc; pendingAfterDisc = null;
  if (fn) fn(); // direkt verbinden – nichts gespeichert, kommt beim nächsten Mal wieder
};
$('discClose').onclick = () => $('discSheet').classList.remove('open');
$('showLegal').onclick = () => showDisclaimer();

// ---------- Sprache ----------

// Oben immer sichtbar (Kürzel), im Hinweis-Fenster mit vollem Namen
$('topLang').innerHTML = Object.entries(LANGS).map(([c, n]) => `<option value="${c}" title="${esc(n)}">${esc(c.toUpperCase())}</option>`).join('');
$('discLang').innerHTML = Object.entries(LANGS).map(([c, n]) => `<option value="${c}">${esc(n)}</option>`).join('');
// Geschlossen nur das Kürzel (schmal), aufgeklappt Kürzel + Name, damit z. B. CS/DA/SV/FI verständlich sind
const langLabels = (full) => {
  // Breite festhalten, sonst springt die Kopfzeile beim Aufklappen
  $('topLang').style.width = full ? `${$('topLang').offsetWidth}px` : '';
  for (const o of $('topLang').options) o.textContent = full ? `${o.value.toUpperCase()} · ${LANGS[o.value]}` : o.value.toUpperCase();
};
$('topLang').addEventListener('pointerdown', () => langLabels(true));
$('topLang').addEventListener('keydown', () => langLabels(true));
$('topLang').addEventListener('blur', () => langLabels(false));
$('topLang').onchange = () => { langLabels(false); changeLang($('topLang').value); };
$('discLang').onchange = () => changeLang($('discLang').value);
async function changeLang(code) {
  await setLang(code);
  $('discLang').value = $('topLang').value = lang();
  // gelesene Werte neu übersetzen geht über ein erneutes Auslesen; die Oberfläche sofort
  applyStatic();
  showVersion();
  renderAll();
  if (stack.length) drawPage();
  const htL = $('helpToggle'); if (htL && window.__smartTips) { const o = window.__smartTips['tip.helpToggle']; htL.title = (o && (o[lang()] || o.de)) || ''; }
}
// Version unten auf der Startseite, verlinkt auf die Liste der Änderungen
function showVersion() {
  $('appVersion').href = CHANGELOG_URL;
  $('appVersion').textContent = `SelfBike v${VERSION} · ${t('ui.whatsNew')}`;
}

// ---------- Start ----------

await Promise.all([loadCatalog(), loadOwnTexts()]);
await setLang(detectLang());
$('discLang').value = $('topLang').value = lang();
applyStatic();
showVersion();
// Erklär-Modus (Tooltips)
const smartTipResolve = (k) => { const o = window.__smartTips && window.__smartTips[k]; if (o) return o[lang()] || o.de || ''; try { return t(k); } catch (e) { return ''; } };
if (window.SelfBikeTips) {
  window.SelfBikeTips.init({ resolve: smartTipResolve });
  const ht = $('helpToggle'); if (ht) { window.SelfBikeTips.registerToggle(ht); ht.title = smartTipResolve('tip.helpToggle'); }
}
if (isIos()) {
  $('connect').disabled = true;
  $('insecure').textContent = t('msg.iosBlocked');
  $('insecure').classList.remove('hidden');
} else if (!('usb' in navigator)) {
  // Browser ohne WebUSB (z. B. Firefox) gleich beim Laden informieren – nicht erst beim Klick.
  $('connect').disabled = true;
  $('insecure').textContent = t('msg.noWebusb');
  $('insecure').classList.remove('hidden');
} else if (!window.isSecureContext) {
  $('connect').disabled = true;
  $('insecure').textContent = t('msg.insecure', { link: `https://${location.hostname}:8094${location.pathname}` });
  $('insecure').classList.remove('hidden');
}
if (!$('insecure').classList.contains('hidden')) $('connFail')?.classList.remove('hidden');
renderAll();
// Winter-Hinweis (Akkupflege) auf der Startseite: automatisch 1. Okt–31. März, pro Saison wegklickbar.
function initWinterTip() {
  const el = $('winterTip'); if (!el) return;
  const d = new Date(), m = d.getMonth() + 1;
  const season = m >= 10 ? d.getFullYear() : (m <= 3 ? d.getFullYear() - 1 : null); // Apr–Sep: keine Saison
  let dismissed = null; try { dismissed = localStorage.getItem('selfbike-winter-dismissed'); } catch (e) {}
  el.classList.toggle('hidden', !(season != null && String(dismissed) !== String(season)));
  const hide = () => { try { localStorage.setItem('selfbike-winter-dismissed', String(season)); } catch (e) {} el.classList.add('hidden'); };
  $('winterClose')?.addEventListener('click', hide);
  $('winterDismiss')?.addEventListener('click', hide);
}
initWinterTip();
// Rechtshinweis kommt erst beim „Verbinden" (nicht beim Laden der Seite).

// ---------- Werte für das Studio-Design (nur lesen, Grundlage sind dieselben Funktionen wie oben) ----------
const TEIL_LAZY = ['absName', 'absMode', 'absModes', 'absDisc', 'absSoftware', 'gearCount', 'gearNow', 'gearCadence', 'headProduct', 'headSoftware', 'speedManip', 'motorPowerLimit', 'motorTorqueLimit'];
PAGE_LAZY.teil = TEIL_LAZY;
const WICHTIG = ['CRITICAL_ERROR', 'ERROR'];
const teilFehler = (namen) => faults.filter((f) => namen.includes(f.component) && f.status === 'ok').flatMap((f) => f.faults);
const teilWarnt = (namen) => teilFehler(namen).some((e) => WICHTIG.includes(lookupIssue(e.code ?? 0, lang())?.s || describeFault(e.code).sev));
const TEIL_QUELLE = { Motor: ['Motor'], Akku: ['Akku', 'Zweitakku'], ABS: ['ABS'], Bedienteil: ['Bedieneinheit', 'Display'], Licht: [], Schaltung: [] };
const TEIL_NAME = { Motor: 'comp.motor', Akku: 'tile.battery', ABS: 'fault.ABS', Bedienteil: 'comp.controller', Licht: 'light.title', Schaltung: 'comp.shift' };
PAGES.teil = (id) => {
  const sw = (key) => ok(key) && ['Software', txt(key), ''];
  const zeilen = {
    Motor: () => [[t('bat.model'), txt('motorName'), txt('motorModel', '')],
      ok('maxAssistSpeed') && [t('check.speed', { v: '' }).trim(), txt('maxAssistSpeed'), ''],
      ok('motorPowerLimit') && [dpLabel('motorPowerLimit'), txt('motorPowerLimit'), ''],
      ok('motorTorqueLimit') && [dpLabel('motorTorqueLimit'), txt('motorTorqueLimit'), ''],
      ok('powerOnHours') && [t('ride.hours'), txt('powerOnHours'), ''],
      ok('tuning') && [dpLabel('tuning'), txt('tuning'), '', val('tuning').flag || val('tuning').counter ? 'bad' : 'good'],
      sw('motorFirmware')],
    ABS: () => [[t('bat.model'), txt('absName'), ''], ok('absMode') && [dpLabel('absMode'), txt('absMode'), ''],
      ok('absModes') && [dpLabel('absModes'), txt('absModes'), ''], ok('absDisc') && [dpLabel('absDisc'), txt('absDisc'), ''], sw('absSoftware')],
    Bedienteil: () => [[t('comp.controller'), withProductName(txt('controllerProduct')), `Software ${txt('controllerSoftware')}`],
      ok('headProduct') && [t('comp.display'), withProductName(txt('headProduct')), `Software ${txt('headSoftware')}`],
      ok('displayLanguage') && [t('disp.lang') !== 'disp.lang' ? t('disp.lang') : dpLabel('displayLanguage'), txt('displayLanguage'), '']],
    Schaltung: () => [[t('comp.shift'), t('comp.shiftVal'), ''], [t('more.gears'), txt('gearCount'), ''],
      ok('gearNow') && [dpLabel('gearNow'), txt('gearNow'), ''], ok('gearCadence') && [dpLabel('gearCadence'), txt('gearCadence'), '']],
  }[id]().filter(Boolean);
  const n = teilFehler(TEIL_QUELLE[id]).length;
  return {
    title: t(TEIL_NAME[id]),
    html: `${infoGroup(zeilen)}${n ? `<div class="group" style="margin-top:14px">${navRow('faults', t('ui.faults'), String(n), '#e5534b')}</div>` : ''}`,
    bind: () => { const b = $('sheetBody').querySelector('[data-open="faults"]'); if (b) b.onclick = () => openPage('faults'); },
  };
};
window.sbDaten = () => {
  if (!rows.length) return null;
  const soc = val('batterySoc');
  const r = rangeEstimate(val, historyFor(val('motorBikeId')));
  const [zustand, art] = health(val('batterySoh'));
  const da = { Akku: soc != null, Motor: ok('motorName') || ok('motorModel'), Licht: ok('lightMode') || ok('lightState'), ABS: ok('absName') || ok('absSoftware'), Bedienteil: ok('controllerProduct'), Schaltung: hasEshift() };
  const ziel = { Akku: ['battery'], Licht: ['light'] };
  return {
    name: [txt('oemBrand', ''), txt('oemModel', '')].join(' ').trim() || t('ui.home'),
    soc, akku: t('tile.battery'), zustand: zustand ? t('tile.health', { health: zustand }) : '', art,
    neben: r.now != null ? [`${fmtNum(r.now, 0)} km`, t('rg.title').replace(/\s*\(.*\)$/, '')] : (ok('batteryRiderWh') ? [txt('batteryRiderWh'), t('bat.remaining')] : null),
    fehler: t('ui.faults'), namen: Object.fromEntries(Object.entries(TEIL_NAME).map(([id, k]) => [id, t(k)])),
    teile: Object.keys(da).filter((id) => da[id]).map((id) => ({ id, name: t(TEIL_NAME[id]), warnt: teilWarnt(TEIL_QUELLE[id]),
      auf: () => openPage(...(ziel[id] ?? ['teil', id])) })),
    akkuAuf: () => openPage('battery'), fehlerAuf: () => openPage('faults'),
  };
};
// Reichweite, ABS, Schaltung und Display liest die App sonst erst beim Öffnen der Unterseite. Die neuen Designs zeigen sie vorne.
window.sbNachladen = async () => { while (busy) await sleep(300); await ensureLazy([...PAGE_LAZY.range, ...TEIL_LAZY]); };
window.dispatchEvent(new Event('sb-neu'));
{ const q=new URLSearchParams(location.search); if(q.has('auto')){ window.__sbAuto=true; history.replaceState(null,'',location.pathname); showDisclaimer(doConnect); } }
// Von der Startseite kommend: Demo direkt starten (?demo)
if (new URLSearchParams(location.search).has('demo')) $('demoStart').click();
// Prüfen, ob auf dem Server schon eine neuere Version liegt (gegen gecachte alte Tabs)
checkForUpdate();
