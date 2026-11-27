// App-Update-Hinweis: zeigt Nutzern der SelfBike-ANDROID-APP (nicht Browser) oben ein Banner,
// wenn eine neuere APK vorliegt. Hintergrund: Die App lädt zwar den Web-Inhalt automatisch frisch,
// aber native Änderungen (z. B. PDF-Speichern) kommen nur mit einer neuen APK. Wer kein SelfStore
// nutzt, bekam bisher gar keinen Hinweis. Reine Konstante + Link, kein Netz-Request (CSP-sicher).
//
// Bei jedem APK-Release hier APP_VERSION auf die neue versionName setzen (siehe CHANGELOG/Memory
// selfbike-apk-build-release). Der Link zeigt immer auf das neueste Release (stabiler Asset-Name).

const APP_VERSION = '1.0.2';
// Versionierte Datei aus dem neuesten Release (lädt als SelfBike-<version>.apk, nicht als SelfBike.apk).
// Baut sich aus APP_VERSION – beim Release muss nur diese eine Zahl oben stimmen.
const APK_URL = 'https://github.com/s3lfcod3r/SelfBike/releases/latest/download/SelfBike-' + APP_VERSION + '.apk';

// Nur-einmal-pro-Sitzung-ausblenden merkt sich der Nutzer über das X.
const DISMISS_KEY = 'selfbike-appupd-dismissed';

// Kurztexte in allen 12 SelfBike-Sprachen. {v} = neue Version, {old} = installierte.
const TXT = {
  de: { m: 'Neue SelfBike-App {v} ist da – du nutzt {old}.', b: 'App aktualisieren' },
  en: { m: 'SelfBike app {v} is available – you have {old}.', b: 'Update app' },
  fr: { m: 'L’appli SelfBike {v} est disponible – vous avez {old}.', b: 'Mettre à jour' },
  it: { m: 'L’app SelfBike {v} è disponibile – hai la {old}.', b: 'Aggiorna app' },
  es: { m: 'La app SelfBike {v} está disponible – tienes la {old}.', b: 'Actualizar app' },
  pt: { m: 'A app SelfBike {v} está disponível – tens a {old}.', b: 'Atualizar app' },
  nl: { m: 'SelfBike-app {v} is beschikbaar – je hebt {old}.', b: 'App bijwerken' },
  pl: { m: 'Dostępna jest aplikacja SelfBike {v} – masz {old}.', b: 'Zaktualizuj aplikację' },
  cs: { m: 'Aplikace SelfBike {v} je k dispozici – máš {old}.', b: 'Aktualizovat aplikaci' },
  da: { m: 'SelfBike-appen {v} er klar – du har {old}.', b: 'Opdater app' },
  sv: { m: 'SelfBike-appen {v} finns – du har {old}.', b: 'Uppdatera appen' },
  fi: { m: 'SelfBike-sovellus {v} on saatavilla – sinulla on {old}.', b: 'Päivitä sovellus' },
};

// a < b (nach Punkt getrennt, numerisch)
function older(a, b) {
  const pa = String(a).split('.').map(Number), pb = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const x = pa[i] || 0, y = pb[i] || 0;
    if (x !== y) return x < y;
  }
  return false;
}

function pickLang() {
  let code = '';
  try { code = localStorage.getItem('selfbike-lang') || ''; } catch { /* egal */ }
  if (!code) code = (navigator.language || 'de').slice(0, 2).toLowerCase();
  return TXT[code] ? code : 'en';
}

function dismissed() {
  try { return sessionStorage.getItem(DISMISS_KEY) === '1'; } catch { return false; }
}

function showBanner(cur) {
  if (document.getElementById('sb-appupd') || dismissed()) return;
  const txt = TXT[pickLang()];
  const bar = document.createElement('div');
  bar.id = 'sb-appupd';
  bar.setAttribute('role', 'status');
  bar.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:10000;display:flex;gap:.6rem;'
    + 'align-items:center;justify-content:center;flex-wrap:wrap;padding:.55rem .9rem;'
    + 'background:#1f7763;color:#fff;font:600 14px/1.35 system-ui,-apple-system,sans-serif;'
    + 'box-shadow:0 2px 10px rgba(0,0,0,.3)';
  const msg = document.createElement('span');
  msg.textContent = txt.m.replace('{v}', APP_VERSION).replace('{old}', cur);
  const btn = document.createElement('a');
  btn.href = APK_URL;
  btn.textContent = txt.b;
  btn.rel = 'noopener';
  btn.style.cssText = 'border-radius:6px;padding:.3rem .9rem;background:#fff;color:#1f7763;'
    + 'font-weight:700;text-decoration:none;white-space:nowrap';
  const close = document.createElement('button');
  close.type = 'button';
  close.setAttribute('aria-label', 'X');
  close.textContent = '✕';
  close.style.cssText = 'border:0;background:transparent;color:#fff;font-size:16px;cursor:pointer;'
    + 'line-height:1;padding:.2rem .3rem';
  close.addEventListener('click', () => {
    bar.remove();
    try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch { /* egal */ }
  });
  bar.append(msg, btn, close);
  document.body.prepend(bar);
}

export function checkAppUpdate() {
  const m = /SelfBikeApp\/([0-9.]+)/.exec(navigator.userAgent || '');
  if (!m) return;                       // kein App-WebView → Browser, kein Hinweis
  const cur = m[1];
  if (!older(cur, APP_VERSION)) return; // schon aktuell oder neuer
  if (document.body) showBanner(cur);
  else window.addEventListener('DOMContentLoaded', () => showBanner(cur), { once: true });
}

checkAppUpdate();
