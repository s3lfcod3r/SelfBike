// Aktions-Balken (Ko-fi-Ziel) im „Erledigt"-Fenster.
// Der Stand kommt live vom Worker self-goal (zählt die Ko-fi-Beiträge mit).
// Die Werte unten sind nur der Rückfall, falls der Worker nicht erreichbar ist.
// active:false blendet den Kasten überall aus.
export const GOAL = {
  active: false,
  goal: 4600,   // Ziel in Euro (Rückfall)
  raised: 28,   // Stand in Euro (Rückfall)
};
const LIVE_URL = 'https://self-goal.s3lfcod3r.workers.dev/goal';

let liveRequested = false;
let lastRender = null; // [root, t, money] des letzten Aufrufs – zum Neuzeichnen nach dem Laden

function loadLive() {
  if (liveRequested || !GOAL.active || typeof fetch !== 'function') return;
  liveRequested = true;
  fetch(LIVE_URL, { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (!d || !Number.isFinite(d.raised) || !Number.isFinite(d.goal) || d.goal <= 0) return;
      GOAL.raised = d.raised;
      GOAL.goal = d.goal;
      if (lastRender) renderGoals(...lastRender);
    })
    .catch(() => { /* offline oder blockiert: Rückfallwerte bleiben */ });
}

const CSS = `
.goalbox{margin:0 0 12px;text-align:left;background:var(--self-bg-1);border:1px solid var(--self-line);border-radius:12px;padding:14px;position:relative;overflow:hidden}
.goalbox::before{content:"";position:absolute;inset:0 auto 0 0;width:3px;background:var(--self-teal)}
.goalbox .g-lbl{font-family:var(--self-font-mono);font-size:10.5px;letter-spacing:.16em;text-transform:uppercase;color:var(--self-text-3)}
.goalbox .g-tt{font-weight:700;font-size:15px;margin:3px 0 6px;color:var(--self-text)}
.goalbox .g-tx{margin:0;color:var(--self-text-2);font-size:13px;line-height:1.45}
.goalbox .g-bar{height:8px;border-radius:99px;background:var(--self-bg-3);margin:12px 0 6px;overflow:hidden}
.goalbox .g-bar i{display:block;height:100%;min-width:8px;border-radius:inherit;background:linear-gradient(90deg,var(--self-teal-deep),var(--self-teal-bright))}
.goalbox .g-num{display:flex;justify-content:space-between;gap:10px;font-family:var(--self-font-mono);font-size:12px;color:var(--self-text-2)}
`;

function injectCss() {
  if (document.getElementById('goalboxCss')) return;
  const s = document.createElement('style');
  s.id = 'goalboxCss';
  s.textContent = CSS;
  document.head.appendChild(s);
}

function node(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

// Füllt jedes Element mit data-goal. t = Übersetzer, money = Euro-Formatierer.
export function renderGoals(root, t, money) {
  const slots = root.querySelectorAll('[data-goal]');
  if (!slots.length) return;
  lastRender = [root, t, money];
  loadLive();
  if (!GOAL.active) { slots.forEach((el) => { el.hidden = true; }); return; }
  injectCss();
  const pct = Math.max(0, Math.min(100, Math.round((GOAL.raised / GOAL.goal) * 100)));
  slots.forEach((el) => {
    el.hidden = false;
    el.className = 'goalbox';
    const bar = node('div', 'g-bar');
    const fill = node('i');
    fill.style.width = pct + '%';
    bar.appendChild(fill);
    const num = node('div', 'g-num');
    num.append(
      node('span', null, t('goal.progress', { raised: money(GOAL.raised), goal: money(GOAL.goal) })),
      node('span', null, t('goal.pct', { p: pct })),
    );
    el.replaceChildren(
      node('div', 'g-lbl', t('goal.label')),
      node('div', 'g-tt', t('goal.title')),
      node('p', 'g-tx', t('goal.text')),
      bar,
      num,
    );
  });
}
