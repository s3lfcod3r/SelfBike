// Erzeugt den Diagnosebericht als druckfertige HTML-Seite in der gewählten Sprache.
// Der Browser macht daraus über „Drucken → Als PDF speichern“ das PDF – ohne Zusatzbibliothek.

import { t, lang, fmtDateTime, fmtNum, fmtDate, LANGS } from './i18n.js';
import { fullCycles } from './care.js';
import { lookupIssue } from './issue-catalog.js';
import { describeFault, codeHex, bySeverity } from './fault-categories.js';
import { withProductName, productName } from './product-names.js';
import { VERSION } from './version.js';

// Absolute Adressen: der Bericht wird als Blob-Seite geöffnet, relative Pfade würden dort nicht passen
// shield.png = SelfCoder-Logo mit transparentem Hintergrund (passt auf weißes Papier)
const LOGO = new URL('../brand/shield.png', import.meta.url).href;
const GITHUB = 'https://github.com/s3lfcod3r/SelfBike';
const KOFI = 'https://ko-fi.com/s3lfcod3r';
const MAIL = 'info@selfcoder.de';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const mask = (s) => (typeof s === 'string' && s.length > 8 ? s.slice(0, 4) + '…' + s.slice(-4) : s);

// Reihenfolge der Abschnitte (= group in datapoints.js)
const SECTIONS = ['Fahrrad', 'Antrieb', 'Akku', 'Akku 2', 'Bedieneinheit', 'Display', 'Connect', 'Service', 'Licht', 'Power Ports'];

// Fehlerspeicher: Klartext aus dem Server-Katalog, sonst eigene Einordnung (fault-categories.js)
function faultSection(faults) {
  const read = faults.filter((f) => f.status === 'ok');
  if (!read.length) return '';
  const rowsHtml = read.map((f) => {
    if (!f.faults.length) return `<tr><th>${esc(t(`fault.${f.component}`))}</th><td>${esc(t('fault.none'))}</td></tr>`;
    return bySeverity(f.faults, (e) => lookupIssue(e.code ?? 0, lang())?.s || describeFault(e.code).sev).map((e, i) => {
      const code = codeHex(e.code);
      const info = lookupIssue(e.code ?? 0, lang());
      const cat = describeFault(e.code);
      const when = e.timestamp > 0 ? t('fault.last', { date: fmtDateTime(e.timestamp * 1000) }) : t('fault.noTime');
      return `<tr><th>${i ? '' : esc(t(`fault.${f.component}`))}</th><td>
        <b>${esc(t('fault.code', { code }))}</b> · ${esc(`${e.count ?? '?'}×`)}${info?.s || cat.sev ? ` · ${esc(t(`sev.${info?.s || cat.sev}`))}` : ''}<br>
        ${esc(info?.t || cat.title)}<br>${info?.d ? `<span class="sub">${esc(info.d)}</span><br>` : ''}
        ${info?.m ? `<span class="sub">${esc(t('issues.measures'))}: ${esc(info.m)}</span><br>`
          : `<span class="sub">${cat.own ? '' : `${esc(t('fcat.hint'))}: `}${esc(cat.hint)}</span><br>`}
        <span class="sub">${esc(when)}</span></td></tr>`;
    }).join('');
  }).join('');
  return `<section><h2>${esc(t('faults.title'))}</h2><table>${rowsHtml}</table></section>`;
}

export function buildReportHtml(rows, { maskIds = false, createdAt = new Date(), name = '', faults = [], theme = 'dark' } = {}) {
  const byKey = Object.fromEntries(rows.map((r) => [r.key, r]));
  const text = (key) => (byKey[key]?.status === 'ok' && byKey[key].value !== '' ? byKey[key].text : null);
  const PRODUCTS = ['batteryProduct', 'controllerProduct', 'battery2Product', 'headProduct', 'connectProduct'];
  const shown = (r) => (r.private && maskIds ? mask(r.text) : PRODUCTS.includes(r.key) ? withProductName(r.text) : r.text);

  // Nachrüst-Komponenten: Abschnitt nur zeigen, wenn das Teil wirklich verbaut ist (mind. ein Wert gelesen).
  // Sonst würden Räder ohne Zusatzakku/Display/Connect-Modul deren Adressen als „nicht lesbar“ auflisten.
  const OPTIONAL = ['Akku 2', 'Display', 'Connect'];
  const hasGroup = (g) => rows.some((r) => r.group === g && r.status === 'ok' && r.value !== '' && r.text);
  const present = (r) => !OPTIONAL.includes(r.group) || hasGroup(r.group);

  const title = name || [text('oemBrand') || 'E-Bike', text('oemModel')].filter(Boolean).join(' ');
  const when = fmtDateTime(createdAt, { dateStyle: 'long', timeStyle: 'short' });
  const cycles = fullCycles((key) => (byKey[key]?.status === 'ok' ? byKey[key].value : null));

  const tiles = [
    [t('dp.odometer'), text('odometer')],
    [t('bat.soh'), text('batterySoh')],
    cycles ? [t('bc.usage.tile'), fmtNum(cycles.n, 1)] : [t('bat.cycles'), text('batteryCycles')],
    [t('dp.serviceDue'), text('serviceDue')],
  ].filter(([, v]) => v);

  const failed = rows.filter((r) => r.status !== 'ok' && SECTIONS.includes(r.group) && present(r));
  const sections = SECTIONS.map((group) => {
    // Leere Werte (z. B. nicht hinterlegtes Fahrradmodell) weglassen
    const items = rows.filter((r) => r.group === group && r.status === 'ok' && r.value !== '' && r.text);
    if (!items.length) return '';
    // „Akku – Modell“ → „Modell“ innerhalb des Abschnitts; eBike Lock behält seinen Namen („eBike Lock aktiviert“)
    const label = (r) => (r.key.startsWith('lock') ? t(`dp.${r.key}`).replace(' – ', ' ') : t(`dp.${r.key}`).replace(/^[^–]+ – /, ''));
    const row = (r) => {
      // Zyklenzähler: darüber der berechnete Verbrauch mit Rechnung, darunter der Hinweis, dass der Akku anders zählt
      if (r.key !== 'batteryCycles' || !cycles) return `<tr><th>${esc(label(r))}</th><td>${esc(shown(r))}</td></tr>`;
      return `<tr><th>${esc(t('bc.usage.tile'))}</th><td>${esc(fmtNum(cycles.n, 1))}<br><span class="sub">${esc(t('bc.cycles.calc', { used: fmtNum(cycles.used, 0), size: fmtNum(cycles.size, 0), n: fmtNum(cycles.n, 1) }))}</span></td></tr>
        <tr><th>${esc(label(r))}</th><td>${esc(shown(r))}<br><span class="sub">${esc(t('bc.cycles.raw', { n: shown(r) }))}</span></td></tr>`;
    };
    return `<section><h2>${esc(t(`grp.${group}`))}</h2><table>${items.map(row).join('')}</table></section>`;
  }).join('');

  // eShift / Di2: eigener Abschnitt, nur wenn wirklich eine Gangzahl > 0 gelesen wurde (nicht nur „Feld vorhanden“).
  const gc = byKey['gearCount'];
  const hasEshift = gc?.status === 'ok' && typeof gc.value === 'number' && gc.value > 0;
  const eshift = hasEshift ? `<section><h2>${esc(t('more.eshift'))}</h2><table>
    <tr><th>${esc(t('more.gears'))}</th><td>${esc(text('gearCount'))}${text('gearNow') ? `<br><span class="sub">${esc(t('more.gearNow', { g: text('gearNow') }))}</span>` : ''}</td></tr>
    ${text('gearCadence') ? `<tr><th>${esc(t('more.cadence'))}</th><td>${esc(text('gearCadence'))}${text('gearCadenceLimits') ? `<br><span class="sub">${esc(t('more.cadenceRange', { r: text('gearCadenceLimits') }))}</span>` : ''}</td></tr>` : ''}
  </table></section>` : '';

  const rawRows = rows.filter((r) => SECTIONS.includes(r.group) && present(r)).map((r) =>
    `<tr><td>${r.address}</td><td>${esc(r.key)}</td><td>${esc(r.status)}</td>` +
    `<td>${esc(r.private && maskIds ? mask(r.rawHex) : r.rawHex)}</td></tr>`).join('');

  return `<!doctype html>
<html lang="${lang()}"><head><meta charset="utf-8">
<title>SelfBike ${esc(title)} ${createdAt.toISOString().slice(0, 10)}</title>
<style>
  /* Druckfassung im Self-Brandkit, hell oder dunkel (theme; Werte aus brand/tokens.css). Seitenrand 0, damit der
     dunkle Grund die ganze Seite füllt – der Abstand kommt über .page */
  :root { ${theme === 'light'
    ? '--self-bg: #ffffff; --self-bg-2: #f4f7fa; --self-teal: #1f7763; --self-teal-deep: #1f7763; --self-text: #1a2230; --self-text-2: #5b6776; --self-line: #d6dde6;'
    : '--self-bg: #0d1117; --self-bg-2: #161b22; --self-teal: #33a78c; --self-teal-deep: #43d3ad; --self-text: #eef4f7; --self-text-2: #8a9caa; --self-line: rgba(157, 189, 208, 0.18);'} }
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; color: var(--self-text); background: var(--self-bg); font: 10.5pt/1.45 "Exo 2", "Segoe UI", system-ui, sans-serif; }
  html { background: var(--self-bg); }
  .page { max-width: 210mm; margin: 0 auto; padding: 14mm 14mm; }
  header { display: flex; justify-content: space-between; align-items: flex-end;
           border-bottom: 2px solid var(--self-teal); padding-bottom: 6px; margin-bottom: 14px; }
  h1 { font-size: 18pt; margin: 0; }
  .brand { color: var(--self-teal-deep); font-weight: 700; font-size: 14pt; letter-spacing: .02em; margin-bottom: 4px; }
  .sub { color: var(--self-text-2); }
  .tiles { display: grid; grid-template-columns: repeat(${Math.max(tiles.length, 1)}, 1fr); gap: 8px; margin-bottom: 16px; }
  .tile { background: var(--self-bg-2); border: 1px solid var(--self-line); border-left: 3px solid var(--self-teal); border-radius: 6px; padding: 8px 10px; }
  .tile b { display: block; font-size: 12.5pt; }
  .tile span { color: var(--self-text-2); font-size: 9pt; }
  section { break-inside: avoid; margin-bottom: 12px; }
  h2 { font-size: 11.5pt; margin: 0 0 4px; color: var(--self-teal-deep); }
  table { width: 100%; border-collapse: collapse; }
  th, td { text-align: left; padding: 3px 6px; border-bottom: 1px solid var(--self-line); vertical-align: top; }
  th { width: 45%; font-weight: 500; color: var(--self-text-2); }
  .note { color: var(--self-text-2); font-size: 8.5pt; margin-top: 14px; }
  .raw { margin-top: 18px; break-before: page; }
  .raw table { font: 8pt/1.35 "IBM Plex Mono", Consolas, ui-monospace, monospace; }
  .raw th { width: auto; }
  .noprint { margin: 12px 0; padding: 10px; border: 1px solid var(--self-line); border-radius: 6px; background: var(--self-bg-2); }
  .logo { width: 38px; height: 46px; object-fit: contain; vertical-align: -15px; margin-right: 8px; }
  .made img { width: 14px; height: 17px; object-fit: contain; vertical-align: -3px; margin-right: 4px; }
  a { color: var(--self-teal-deep); }
  .free { margin-top: 14px; padding: 8px 10px; border: 1px solid var(--self-teal); border-radius: 6px; background: var(--self-bg-2); font-size: 9.5pt; break-inside: avoid; }
  .made { margin-top: 16px; padding-top: 8px; border-top: 1px solid var(--self-line); font-size: 9pt; color: var(--self-text-2);
          display: flex; justify-content: space-between; flex-wrap: wrap; gap: 4px 16px; }
  /* Wasserzeichen: fest positioniert → erscheint im Druck auf jeder Seite */
  /* in der Mitte groß das SelfCoder-Logo, darüber schräg wiederholt der Copyright-Text */
  .wm { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: 0; }
  /* Fläche in Seitenfarbe hinter dem Logo: der schräge Text läuft nicht über das Logo */
  .wm .shield { position: absolute; left: 50%; top: 50%; width: 140mm; height: 165mm; transform: translate(-50%, -50%);
                background: radial-gradient(closest-side, var(--self-bg) 88%, transparent 100%); display: grid; place-items: center; }
  .wm .shield img { width: 120mm; opacity: .5; }
  .wm .txt { position: absolute; inset: -40%; transform: rotate(-30deg); display: flex; flex-direction: column; justify-content: space-around; }
  .wm .txt div { white-space: nowrap; font: 600 13pt/1 "Exo 2", "Segoe UI", sans-serif; color: var(--self-teal); opacity: .3; letter-spacing: .06em; }
  .page { position: relative; z-index: 1; }
  html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  @media print { .noprint { display: none; } }
</style></head>
<body><div class="wm" aria-hidden="true">
  <div class="txt">${Array.from({ length: 16 }, (_, i) => `<div style="margin-left:${(i % 2) * 90}px">${
    Array(6).fill(`© ${createdAt.getFullYear()} SelfBike · SelfCoder`).join('&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;')}</div>`).join('')}</div>
  <div class="shield"><img src="${LOGO}" alt=""></div></div>
<div class="page">
  <p class="noprint">${esc(t('rep.hint'))}</p>
  <header>
    <div><div class="brand"><img class="logo" src="${LOGO}" alt="">SelfBike</div><h1>${esc(t('rep.title'))}</h1><div class="sub">${esc(title)} · Bosch Smart System</div></div>
    <div class="sub">${esc(t('rep.readAt', { date: when }))}</div>
  </header>
  ${tiles.length ? `<div class="tiles">${tiles.map(([l, v]) => `<div class="tile"><span>${esc(l)}</span><b>${esc(v)}</b></div>`).join('')}</div>` : ''}
  ${sections}
  ${eshift}
  ${faultSection(faults)}
  ${failed.length ? `<section><h2>${esc(t('rep.unreadable'))}</h2><table>${failed.map((r) =>
    `<tr><th>${esc(t(`dp.${r.key}`))}</th><td>${esc(r.error || r.status)}</td></tr>`).join('')}</table></section>` : ''}
  <p class="note">${esc(t('rep.note'))}${maskIds ? ' ' + esc(t('rep.masked')) : ''}</p>
  <div class="free"><b>${esc(t('free.title'))}</b> ${esc(t('free.text'))} <a href="mailto:${MAIL}">${MAIL}</a></div>
  <div class="made"><span><img src="${LOGO}" alt="">© ${createdAt.getFullYear()} SelfCoder · SelfBike ${VERSION} · ${esc(t('rep.made'))} <a href="${GITHUB}">github.com/s3lfcod3r/SelfBike</a></span>
    <span>☕ ${esc(t('support.kofi'))}: <a href="${KOFI}">ko-fi.com/s3lfcod3r</a></span></div>
  <div class="raw"><h2>${esc(t('rep.appendix'))}</h2>
    <table><tr><th>${esc(t('rep.colAddress'))}</th><th>${esc(t('rep.colKey'))}</th><th>${esc(t('rep.colStatus'))}</th><th>${esc(t('rep.colData'))}</th></tr>${rawRows}</table></div>
</div>
<!-- Achtung: dieses Skript ist per sha256-Hash in der CSP von index.html freigegeben – bei Änderung Hash neu berechnen -->
<script>window.addEventListener('load', () => setTimeout(() => window.print(), 300));</script>
</body></html>`;
}

/* ---------------- Einheitlicher Bericht (gleiche Vorlage wie BES2: lib/report-unified.js) ----------------
 * Smart-Werte → normalisierte Fakten. Nur gelesene Werte (status 'ok'); Seriennummern/IDs erscheinen nie,
 * die Bike-IDs werden nur verglichen. Was das Rad nicht liefert, bleibt null → „nicht prüfbar" bzw. Zeile entfällt. */
const LOGO_U = new URL('../brand/favicon-192.png', import.meta.url).href;
const SEV = { CRITICAL_ERROR: 'k', ERROR: 'f', WARNING: 'w', INFO: 'i' };
const langName = (c) => (c && LANGS[String(c).toLowerCase()]) || c;
const dmy = (s) => { const m = String(s || '').match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/); return m ? { y: +m[3], m: +m[2] } : null; };

export function buildUnifiedReportHtml(rows, { name = '', faults = [], theme = 'dark', createdAt = new Date(), modeStats = null } = {}) {
  const R = window.SBReport; const L = lang(); R.setLang(L);
  const T = (k, v) => R.t(k, v, L); const nf = (v, d) => R.nf(v, d);
  const by = Object.fromEntries(rows.map((r) => [r.key, r]));
  const okv = (k) => (by[k]?.status === 'ok' ? by[k].value : null);
  const txt = (k) => (by[k]?.status === 'ok' && by[k].value !== '' && by[k].text ? by[k].text : null);
  const num = (k) => { const v = okv(k); return typeof v === 'number' && isFinite(v) ? v : null; };
  const km = num('odometer') != null ? num('odometer') / 1000 : null;
  const motorCode = txt('motorModel');
  const gen = R.motorGeneration(motorCode);
  // 1 Manipulation
  const tu = okv('tuning'), sm = okv('speedManip');
  const flags = []; if (tu && (tu.flag || tu.counter)) flags.push(txt('tuning')); if (sm && sm.status) flags.push(txt('speedManip'));
  const manip = (tu == null && sm == null) ? { detected: null } : { detected: flags.length > 0, count: tu ? tu.counter : null, flags };
  // 2–3
  const speed = { assist: num('maxAssistSpeed'), legal: num('maxLegalSpeed'), region: txt('region') };
  const wheel = { oem: num('wheelOem'), user: num('wheelUser') };
  // 4 Akku
  const cyc = fullCycles((k) => okv(k));
  const cyc2 = fullCycles((k) => okv(k), { energy: 'battery2Energy', ah: 'battery2Capacity' });
  const bat = { sohPct: num('batterySoh'), soc: num('batterySoc'), charges: cyc ? cyc.n : null, restWh: num('batteryRiderWh') ?? num('batteryRemainingWh') };
  // 5 Baujahre (Smart speichert kein Datum fürs Rad selbst)
  const dates = [{ k: 'cMotor', v: dmy(txt('motorMade')) }, { k: 'cBattery', v: dmy(txt('batteryMade')) }, { k: 'cDisplay', v: dmy(txt('headMade')) }, { k: 'cController', v: dmy(txt('controllerMade')) }];
  // 6 Bike-ID Motor ↔ Bedieneinheit (nur verglichen, nie ausgegeben)
  // state: 'ok' = gleiche ID · 'differ' = beide lesbar, verschieden · 'unread' = Bedieneinheit da,
  // antwortet (Status 'decode'), liefert aber keine gültige Bike-ID → nicht zu diesem Rad eingelernt.
  const idM = okv('motorBikeId');
  const cStat = by['controllerBikeId']?.status, idC = cStat === 'ok' ? by['controllerBikeId'].value : null;
  const hasM = idM != null && String(idM) !== '', hasC = idC != null && String(idC) !== '';
  let match = null;
  if (hasM && hasC) { const equal = JSON.stringify(idM) === JSON.stringify(idC); match = { kind: 'id', equal, state: equal ? 'ok' : 'differ' }; }
  else if (hasM && cStat === 'decode' && by['controllerProduct']?.status === 'ok') match = { kind: 'id', equal: false, state: 'unread' };
  // 7 eBike Lock
  const le = okv('lockEnabled'), ll = okv('lockLocked');
  const theft = { kind: 'lock', enabled: le == null ? null : !!le, locked: ll == null ? null : !!ll };
  // 8 Fehlerspeicher
  const readF = faults.filter((f) => f.status === 'ok');
  const list = [];
  for (const f of readF) for (const e of f.faults) {
    const info = lookupIssue(e.code ?? 0, L); const cat = describeFault(e.code);
    list.push({ part: t(`fault.${f.component}`), code: codeHex(e.code), title: info?.t || cat.title, help: info?.m || info?.d || cat.hint,
      sev: SEV[info?.s || cat.sev] || 'w', count: e.count ?? null, last: e.timestamp > 0 ? fmtDateTime(e.timestamp * 1000) : null });
  }
  const rank = { k: 0, f: 1, w: 2, i: 3 }; list.sort((a, b) => rank[a.sev] - rank[b.sev]);
  // Service
  const svc = okv('serviceDue'); const svcKm = svc && svc.odometer > 0 ? svc.odometer / 1000 : null;
  const svcDate = svc && svc.timestamp > 0 ? svc.timestamp * 1000 : null;
  // Nutzung (Fahrstatistik seit dem letzten Zurücksetzen)
  const rs = okv('rideStats');
  // Reset-Datum nur, wenn plausibel (ab 2015) – sonst neutral „seit dem letzten Zurücksetzen"
  const since = rs && rs.resetAt * 1000 > Date.UTC(2015, 0, 1) ? T('since', { d: fmtDate(rs.resetAt) }) : T('sinceReset');
  // Strecke je Fahrmodus (Lese-Abfrage 4236), sonst Strecke mit/ohne Motor seit dem letzten Zurücksetzen
  // Nur benannte, aktive Modi als eigene Zeile; namenlose/alte Kennungen fallen in „Andere" (Summen bleiben korrekt).
  const perMode = Array.isArray(modeStats) ? modeStats.filter((m) => m.distance >= 500 && m.name !== m.id) : [];
  const bars = perMode.length ? perMode.map((m) => [m.name, m.distance / 1000]) : (rs && rs.distance > 0 ? [[T('withMotor'), (rs.distance - rs.offDistance) / 1000], [T('noMotor'), rs.offDistance / 1000]] : []);
  // Tabelle je Modus: Strecke · Energie · Ø Wh/km, darunter die Summe über alle Modi
  // wie im Bosch-Bericht: OFF (ohne Motor) und „Andere“ (Modi, die heute nicht mehr aktiv sind = Rest der Statistik 6223)
  const whkm = (wh, m) => (m >= 100 && wh != null ? nf(wh / (m / 1000), 2) : null);
  const fmtE = (wh) => (wh >= 1000 ? nf(wh / 1000, 2) + ' kWh' : nf(wh) + ' Wh');
  const fmtD = (m) => nf(m / 1000, m < 1000000 ? 1 : 0) + ' km';
  const modeD = perMode.reduce((a, m) => a + m.distance, 0), modeE = perMode.reduce((a, m) => a + (m.energy || 0), 0);
  const offD = rs && rs.offDistance > 0 ? rs.offDistance : 0;
  const otherD = rs ? rs.distance - offD - modeD : 0, otherE = rs ? Math.max(0, rs.motorWh - modeE) : 0;
  // „Andere" nur über die Strecke entscheiden (Energie auf 0 gedeckelt) – identisch zur App, sonst gehen die km verloren,
  // wenn die Summe der Modus-Energien minimal über der Gesamt-Motorenergie liegt (zwei Bosch-Zähler decken sich nicht exakt).
  const hasOther = rs && otherD >= 100;
  const tRows = [
    offD ? ['OFF', fmtD(offD), fmtE(0), whkm(0, offD)] : null,
    ...perMode.map((m) => [m.name, fmtD(m.distance), fmtE(m.energy || 0), whkm(m.energy || 0, m.distance)]),
    hasOther ? [T('modeOther'), fmtD(otherD), fmtE(otherE), whkm(otherE, otherD)] : null,
  ].filter(Boolean);
  const totD = offD + modeD + (hasOther ? otherD : 0), totE = modeE + (hasOther ? otherE : 0);
  const useTable = perMode.length ? { head: [T('mode'), T('colDist'), T('colEnergy'), T('colCons')], rows: tRows,
    foot: [T('totalModes'), fmtD(totD), fmtE(totE), whkm(totE, totD)] } : null;
  // Einstellungen je Modus (Lese-Abfrage 4240) – nur Spalten, die das Rad meldet
  // Einstellungen nur für Modi mit echtem Namen oder echter Nutzung – keine namenlosen, ungenutzten Modi.
  const withSet = Array.isArray(modeStats) ? modeStats.filter((m) => m.settings && (m.name !== m.id || m.distance >= 500)) : [];
  const sign = (v) => (v == null ? null : (v > 0 ? '+' : '') + v);
  const COLS = [['cAssist', (s) => sign(s.assist)], ['cDyn', (s) => sign(s.dynamics)], ['cTorque', (s) => (s.torque != null ? nf(s.torque) + ' Nm' : null)],
    ['cPower', (s) => (s.power != null ? nf(s.power) + ' W' : null)], ['cSpeed', (s) => (s.speed != null ? nf(s.speed, s.speed % 1 ? 1 : 0) + ' km/h' : null)], ['cBoost', (s) => (s.boost != null ? String(s.boost) : null)],
    ['cTraction', (s) => (s.traction != null ? T(['trOff', 'trLow', 'trMid', 'trHigh'][s.traction] || 'trOff') : null)], ['cTensioner', (s) => (s.tensioner != null ? T(s.tensioner ? 'tnOn' : 'trOff') : null)]]
    .filter(([, f]) => withSet.some((m) => f(m.settings) != null));
  const modeSet = withSet.length && COLS.length ? { head: [T('mode'), ...COLS.map(([k]) => T(k))], rows: withSet.map((m) => [m.name, ...COLS.map(([, f]) => f(m.settings))]) } : null;
  const modes = Array.isArray(okv('modeNames')) ? okv('modeNames').filter(Boolean) : [];
  const bikeTitle = name || [txt('oemBrand'), txt('oemModel')].filter(Boolean).join(' ') || null;
  const withName = (k) => (txt(k) ? withProductName(txt(k)) : null);
  const split = (s) => { const i = String(s || '').indexOf(' · '); return i > 0 ? [s.slice(i + 3), s.slice(0, i)] : [s, '']; };
  const card = (title, key, rowsC) => { const [code, nm] = split(withName(key)); return { t: title, code, name: nm, rows: rowsC }; };
  const volt = (k) => (num(k) > 0 ? nf(num(k), 1) + ' V' : null);
  const deliv = (k) => (num(k) > 0 ? (num(k) >= 1000 ? nf(num(k) / 1000, 2) + ' kWh' : nf(num(k)) + ' Wh') : null);
  const genShort = gen &&!String(txt('motorName') || '').includes('Gen') ? gen.replace(/^Performance Line CX /, '') : null;
  const comps = [
    { t: T('cMotor'), code: motorCode, name: [txt('motorName'), genShort].filter(Boolean).join(' · '),
      rows: [[T('software'), txt('motorFirmware')], [T('hardware'), txt('motorHardware')], [T('serial'), txt('motorSerial')], [T('built'), dates[0].v ? R.ym(dates[0].v) : null], [T('kmL'), km != null ? nf(km) + ' km' : null], [T('runtime'), num('motorHours') != null && num('powerOnHours') != null ? nf(num('motorHours')) + ' / ' + nf(num('powerOnHours')) + ' h' : null]] },
    card(T('cBattery'), 'batteryProduct', [[T('software'), txt('batterySoftware')], [T('serial'), txt('batterySerial')], [T('built'), dates[1].v ? R.ym(dates[1].v) : null], [T('chargesL'), cyc ? nf(cyc.n, 1) : null], [T('soh'), bat.sohPct != null ? nf(bat.sohPct) + ' %' : null, bat.sohPct >= 80 ? 'ok' : bat.sohPct != null ? 'warn' : ''], [T('tSoc'), bat.soc != null ? nf(bat.soc) + ' %' : null], [T('voltage'), volt('batteryVoltage')], [T('delivered'), deliv('batteryEnergy')], [T('keyNo'), txt('batteryKeyNumber') ? txt('batteryKeyNumber').trim() || null : null]]),
    txt('battery2Product') ? card(T('battery2'), 'battery2Product', [[T('software'), txt('battery2Software')], [T('serial'), txt('battery2Serial')], [T('built'), dmy(txt('battery2Made')) ? R.ym(dmy(txt('battery2Made'))) : null], [T('chargesL'), cyc2 ? nf(cyc2.n, 1) : null], [T('soh'), num('battery2Soh') != null ? nf(num('battery2Soh')) + ' %' : null, num('battery2Soh') >= 80 ? 'ok' : num('battery2Soh') != null ? 'warn' : ''], [T('tSoc'), num('battery2Soc') != null ? nf(num('battery2Soc')) + ' %' : null], [T('voltage'), volt('battery2Voltage')], [T('delivered'), deliv('battery2Energy')]]) : null,
    txt('headProduct') ? card(T('cDisplay'), 'headProduct', [[T('software'), txt('headSoftware')], [T('hardware'), txt('headHardware')], [T('built'), dates[2].v ? R.ym(dates[2].v) : null]]) : null,
    txt('controllerProduct') ? card(T('cController'), 'controllerProduct', [[T('software'), txt('controllerSoftware')], [T('serial'), txt('controllerSerial')], [T('built'), dates[3].v ? R.ym(dates[3].v) : null], [T('language'), langName(txt('displayLanguage'))], [T('bikeId'), match ? (match.equal ? T('idOk') : (match.state === 'unread' ? T('idUnread') : T('idBad'))) : null, match ? (match.equal ? 'ok' : 'warn') : '']]) : null,
    txt('connectProduct') ? card(T('cConnect'), 'connectProduct', [[T('software'), txt('connectSoftware')], [T('lock'), theft.enabled == null ? null : (theft.enabled ? T('active') : T('inactive')), theft.enabled ? 'warn' : ''], [T('locked'), theft.locked == null ? null : (theft.locked ? T('yes') : T('no'))]]) : null,
    txt('absName') ? { t: T('cAbs'), code: txt('absName'), name: '', rows: [[T('software'), txt('absSoftware')], [T('mode'), txt('absMode')]] } : null,
    num('gearCount') > 0 ? { t: T('cShift'), code: '', name: txt('gearCount') + ' ' + T('gears'), rows: [[T('gears'), txt('gearCount')]] } : null,
    okv('lightAvailable') ? { t: T('light'), code: '', name: txt('lightMode') || '', rows: [[T('lightPow'), txt('lightPower')]] } : null,
  ];
  const n = {
    sys: 'smart', bike: bikeTitle, created: createdAt, km, motorHours: num('motorHours'),
    manip, speed, wheel, bat, dates, match, theft, faults: { list, unread: readF.length === 0 }, service: { km: svcKm, date: svcDate },
    bikeL: [[T('brandModel'), bikeTitle || '—'], [T('built'), dates[0].v ? T('builtMotor', { d: R.ym(dates[0].v) }) : null], gen ? [T('motorGen'), gen] : null, [T('assistTo'), speed.assist != null ? nf(speed.assist, 1) + ' km/h' : null], [T('region'), speed.region]],
    bikeR: [[T('wheel'), wheel.oem && wheel.user ? nf(wheel.oem) + ' / ' + nf(wheel.user) + ' mm' : null, wheel.oem && wheel.user && wheel.user < wheel.oem * 0.995 ? 'warn' : ''], [T('powerPeak'), [num('motorPowerLimit') != null ? nf(num('motorPowerLimit')) + ' W' : null, num('motorTorqueLimit') != null ? nf(num('motorTorqueLimit')) + ' Nm' : null].filter(Boolean).join(' · ') || null], [T('walk'), txt('walkAssist')], [T('bikeNo'), txt('oemBikeNumber') ? txt('oemBikeNumber').trim() || null : null], [T('lock'), theft.enabled == null ? null : (theft.enabled ? T('active') : T('inactive')), theft.enabled ? 'warn' : '']],
    comps,
    modeSet,
    usage: { note: useTable ? T('useModeTbl') + ' ·' + since : T('useSmart', { since }), bars, table: useTable, modes: perMode.length ? [] : modes,
      rows: [useTable ? null : [T('motorE'), rs ? nf(rs.motorWh) + ' Wh' : null], useTable ? null : [T('avgCons'), rs && rs.distance > 0 ? nf(rs.motorWh / (rs.distance / 1000), 2) + ' Wh/km' : null],
        useTable && rs ? [T('eModes'), fmtE(rs.motorWh)] : null, rs ? [T('ePeriph'), fmtE(rs.otherWh || 0)] : null, rs ? [T('eTotal'), fmtE(rs.motorWh + (rs.otherWh || 0))] : null, [T('cadence'), txt('cadence')], [T('powerOn'), num('powerOnHours') != null ? nf(num('powerOnHours')) + ' h' + (num('motorHours') != null ? ' (' + nf(num('motorHours')) + ' h)' : '') : null]] },
    batRows: [[T('soh'), bat.sohPct != null ? nf(bat.sohPct) + ' %' : null, bat.sohPct >= 80 ? 'ok' : bat.sohPct != null ? 'warn' : ''], [T('chargesL'), cyc ? nf(cyc.n, 1) : null], [T('tempMM'), num('batteryTempMin') != null && num('batteryTempMax') != null ? nf(num('batteryTempMin')) + ' / ' + nf(num('batteryTempMax')) + ' °C' : null], [T('deepN'), num('batteryDeepDischarge') != null ? nf(num('batteryDeepDischarge')) : null, num('batteryDeepDischarge') === 0 ? 'ok' : ''], [T('thermal'), num('batteryThermal') != null ? nf(num('batteryThermal') / 60) + ' min' : null], [T('capacity'), cyc ? nf(cyc.size) + ' Wh' : null]],
    // Zusatzakku-Gesundheit (nur bei 2 Akkus): eigener Block wie Akku 1, aus den battery2-Werten. Fehlt ein Wert → entfällt.
    batRows2: txt('battery2Product') ? [num('battery2Soh') != null ? [T('soh'), nf(num('battery2Soh')) + ' %', num('battery2Soh') >= 80 ? 'ok' : 'warn'] : null, [T('chargesL'), cyc2 ? nf(cyc2.n, 1) : null], [T('tempMM'), num('battery2TempMin') != null && num('battery2TempMax') != null ? nf(num('battery2TempMin')) + ' / ' + nf(num('battery2TempMax')) + ' °C' : null], [T('deepN'), num('battery2DeepDischarge') != null ? nf(num('battery2DeepDischarge')) : null, num('battery2DeepDischarge') === 0 ? 'ok' : ''], [T('thermal'), num('battery2Thermal') != null ? nf(num('battery2Thermal') / 60) + ' min' : null], [T('capacity'), cyc2 ? nf(cyc2.size) + ' Wh' : null]].filter(Boolean) : [],
    setRows: [[T('light'), txt('lightMode')], [T('language'), langName(txt('displayLanguage'))], [T('unit'), txt('displayUnits')], [T('clock'), txt('timeFormat')], [T('startMode'), txt('startMode')], [T('walk'), txt('walkAssist')]],
    svcRows: [[T('svcNext'), txt('serviceDue')], [T('svcHist'), T('svcHistNa')], [T('ports'), [okv('lowPortActive') != null ? 'Low ' + (okv('lowPortActive') ? T('on') : T('off')) : null, okv('highPortActive') != null ? 'High ' + (okv('highPortActive') ? T('on') : T('off')) : null].filter(Boolean).join(' · ') || null]],
  };
  return R.build(n, { lang: L, theme, ver: VERSION, logo: LOGO_U, fileTitle: `SelfBike ${bikeTitle ? bikeTitle + ' ' : ''}${createdAt.toISOString().slice(0, 10)}` });
}
