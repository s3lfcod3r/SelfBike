// Auslesen in der normalen Ansicht: Kopf, Rad und Menü bleiben stehen. Über das Rad läuft ein Lichtstreifen,
// und an der Stelle des Akkustands zählt die Zahl von 0 bis 100.
// Zeigt nur an, was das normale Fortschritts-Fenster meldet. Das Fenster selbst kommt erst am Ende (oder bei einem Fehler) nach vorn.
const $ = (s) => document.querySelector(s);
const TAKT = 40; // ms
const SCHRITT = 2; // höchstens so viele Prozent je Takt, damit die Zahl sichtbar hochzählt
const NACHHALL = 1100; // ms bei 100 % am Rad, bevor das Fenster kommt
const STRICHE = 48;

const smart = {
  fenster: '#progSheet', titel: '#progTitle', text: '#progStatus', prozent: '#ringPct',
  fertig: () => !$('#progDone').classList.contains('hidden'),
  // Speichern und Diagnose zeigen Protokoll oder Stopp-Knopf und behalten ihr gewohntes Fenster
  liest: () => $('#progLog').classList.contains('hidden') && $('#progStop').classList.contains('hidden'),
};
const bes2 = {
  fenster: '#prog', titel: '#progTitle', text: '#progStat', prozent: '#progPct',
  fertig: () => $('#progDone').style.display !== 'none',
  liest: () => !!window.sbLiest?.(),
};

// an(): läuft gerade / aktiv(): neue Ansicht gewählt / wechsel(): Foto neu ausrichten
export function leseAnzeige({ seite, buehne, aktiv, wechsel }) {
  const q = seite === 'smart' ? smart : bes2;
  const fenster = $(q.fenster);
  const scan = document.createElement('div');
  scan.className = 'd-scan'; scan.innerHTML = '<i></i>';
  buehne.append(scan);
  const feld = document.createElement('div');
  feld.className = 'd-lese'; feld.setAttribute('role', 'status');
  feld.innerHTML = `<span class="d-zahl" aria-hidden="true"><b>0</b><em>%</em></span><span class="d-unter"><b class="d-lt"></b> <span class="d-ls"></span></span>
    <span class="d-stri" aria-hidden="true">${Array.from({ length: STRICHE }, (_, i) => `<i style="--n:${i}"></i>`).join('')}</span>
    <div class="d-leer" aria-hidden="true">${'<i></i>'.repeat(5)}</div>`;
  $('#tab-home').prepend(feld);
  const [zahl, titel, text] = [feld.querySelector('.d-zahl b'), feld.querySelector('.d-lt'), feld.querySelector('.d-ls')];
  const striche = [...feld.querySelectorAll('.d-stri i')];
  const sperre = [$('.wrap'), $('nav.tabbar')]; // solange gelesen wird, ist nichts antippbar (wie beim Fenster)
  let an = false; let stand = 0; let uhr = 0; let ende = 0;

  const setz = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  // Nur bei echter Änderung anfassen, sonst löst die Beobachtung unten sich selbst aus
  const marke = (ja) => { if (fenster.classList.contains('d-fertig') !== ja) fenster.classList.toggle('d-fertig', ja); };
  const zeig = (n) => { setz(zahl, String(n)); striche.forEach((e, i) => e.classList.toggle('an', i < Math.round(STRICHE * n / 100))); };
  const ziel = () => parseInt($(q.prozent).textContent, 10) || 0;
  function schalte(neu) {
    if (an === neu) return;
    an = neu;
    clearInterval(uhr); clearTimeout(ende); ende = 0;
    document.body.classList.toggle('d-liest', an);
    for (const e of sperre) e.inert = an;
    if (an) {
      stand = 0; zeig(0); scrollTo(0, 0);
      uhr = setInterval(zaehle, TAKT);
    }
    wechsel();
  }
  function zeigFenster() {
    if (q === smart && $(q.text).textContent) { setz($(q.titel), $(q.text).textContent); setz($(q.text), ''); }
    marke(true);
    schalte(false);
  }
  function zaehle() {
    stand = Math.min(ziel(), stand + SCHRITT);
    zeig(stand);
    if (stand !== 100 || !q.fertig() || ende) return;
    setz(titel, $(q === smart ? q.text : q.titel).textContent); setz(text, ''); // „Auslesen erfolgreich“ steht zuerst am Rad
    ende = setTimeout(zeigFenster, NACHHALL);
  }
  function pruef() {
    const offen = fenster.classList.contains('open') && aktiv();
    if (!offen) { marke(false); schalte(false); return; }
    if (!q.fertig()) {
      marke(false);
      schalte(q.liest());
    } else if (an && ziel() < 100) schalte(false); // Fehler: sofort das Fenster mit der Erklärung
    if (an && !q.fertig()) { setz(titel, $(q.titel).textContent); setz(text, $(q.text).textContent); }
  }
  new MutationObserver(pruef).observe(fenster, { attributes: true, attributeFilter: ['class', 'style'], childList: true, characterData: true, subtree: true });
  pruef();
  return () => an;
}
