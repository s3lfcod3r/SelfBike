// Startseite / Auswahl – nutzt die echten App-Übersetzungen (lib/i18n.js) für den Rechtshinweis.
import { LANGS, setLang, detectLang } from './lib/i18n.js';
import { VERSION } from './lib/version.js';

const STORE = 'selfbike-lang';
const DISC  = 'selfbike-disclaimer';
const $ = (id) => document.getElementById(id);
{ const v = $('verLabel'); if (v) v.textContent = 'SelfBike v' + VERSION; }

// Karten-Texte (nur hier, nicht in der App-i18n)
const S = {
  de:{title:'Welches System hast du?',intro:'Wähle dein Bosch-System. Nicht sicher? Schau in die Demo – da siehst du alles ohne Rad.',open:'Öffnen',demo:'Demo ansehen',support:'Unterstützen',disp:'Displays',year:'Baujahr',since:'ab',pcOnly:'Nur am PC / Laptop',pcPhone:'Am PC & am Handy',preSmart:'vor Smart System',compat:'Getestete Räder'},
  en:{title:'Which system do you have?',intro:"Pick your Bosch system. Not sure? Open the demo – you'll see everything without a bike.",open:'Open',demo:'View demo',support:'Support',disp:'Displays',year:'Model year',since:'since',pcOnly:'PC / laptop only',pcPhone:'On PC & phone',preSmart:'before Smart System',compat:'Tested bikes'},
  fr:{title:'Quel système as-tu ?',intro:'Choisis ton système Bosch. Pas sûr ? Ouvre la démo – tu vois tout sans vélo.',open:'Ouvrir',demo:'Voir la démo',support:'Soutenir',disp:'Écrans',year:'Année',since:'depuis',pcOnly:'PC / portable uniquement',pcPhone:'Sur PC & téléphone',preSmart:'avant Smart System',compat:'Vélos testés'},
  it:{title:'Che sistema hai?',intro:'Scegli il tuo sistema Bosch. Non sei sicuro? Apri la demo – vedi tutto senza bici.',open:'Apri',demo:'Guarda la demo',support:'Sostieni',disp:'Display',year:'Anno',since:'dal',pcOnly:'Solo su PC / laptop',pcPhone:'Su PC e telefono',preSmart:'prima di Smart System',compat:'Bici testate'},
  es:{title:'¿Qué sistema tienes?',intro:'Elige tu sistema Bosch. ¿No estás seguro? Abre la demo: lo ves todo sin bici.',open:'Abrir',demo:'Ver demo',support:'Apoyar',disp:'Pantallas',year:'Año',since:'desde',pcOnly:'Solo en PC / portátil',pcPhone:'En PC y móvil',preSmart:'antes de Smart System',compat:'Bicis probadas'},
  pt:{title:'Que sistema tens?',intro:'Escolhe o teu sistema Bosch. Em dúvida? Abre a demo – vês tudo sem bicicleta.',open:'Abrir',demo:'Ver demo',support:'Apoiar',disp:'Ecrãs',year:'Ano',since:'desde',pcOnly:'Só em PC / portátil',pcPhone:'Em PC e telemóvel',preSmart:'antes do Smart System',compat:'Bicicletas testadas'},
  nl:{title:'Welk systeem heb je?',intro:'Kies je Bosch-systeem. Niet zeker? Open de demo – je ziet alles zonder fiets.',open:'Openen',demo:'Demo bekijken',support:'Steunen',disp:'Displays',year:'Bouwjaar',since:'vanaf',pcOnly:'Alleen op pc / laptop',pcPhone:'Op pc & telefoon',preSmart:'vóór Smart System',compat:'Geteste fietsen'},
  pl:{title:'Jaki masz system?',intro:'Wybierz swój system Bosch. Nie wiesz? Otwórz demo – zobaczysz wszystko bez roweru.',open:'Otwórz',demo:'Zobacz demo',support:'Wesprzyj',disp:'Wyświetlacze',year:'Rocznik',since:'od',pcOnly:'Tylko na PC / laptopie',pcPhone:'Na PC i telefonie',preSmart:'przed Smart System',compat:'Przetestowane rowery'},
  cs:{title:'Jaký máš systém?',intro:'Vyber svůj systém Bosch. Nejste si jistí? Otevři demo – uvidíš vše bez kola.',open:'Otevřít',demo:'Zobrazit demo',support:'Podpořit',disp:'Displeje',year:'Rok',since:'od',pcOnly:'Jen na PC / notebooku',pcPhone:'Na PC i telefonu',preSmart:'před Smart System',compat:'Otestovaná kola'},
  da:{title:'Hvilket system har du?',intro:'Vælg dit Bosch-system. Usikker? Åbn demoen – du ser alt uden cykel.',open:'Åbn',demo:'Se demo',support:'Støt',disp:'Display',year:'Årgang',since:'fra',pcOnly:'Kun på pc / laptop',pcPhone:'På pc & telefon',preSmart:'før Smart System',compat:'Testede cykler'},
  sv:{title:'Vilket system har du?',intro:'Välj ditt Bosch-system. Osäker? Öppna demon – du ser allt utan cykel.',open:'Öppna',demo:'Visa demo',support:'Stöd',disp:'Skärmar',year:'Årsmodell',since:'från',pcOnly:'Endast på dator / laptop',pcPhone:'På dator & telefon',preSmart:'före Smart System',compat:'Testade cyklar'},
  fi:{title:'Mikä järjestelmä sinulla on?',intro:'Valitse Bosch-järjestelmäsi. Etkö ole varma? Avaa demo – näet kaiken ilman pyörää.',open:'Avaa',demo:'Katso demo',support:'Tue',disp:'Näytöt',year:'Vuosimalli',since:'alk.',pcOnly:'Vain tietokoneella / läppärillä',pcPhone:'Tietokoneella ja puhelimella',preSmart:'ennen Smart Systemiä',compat:'Testatut pyörät'}
};

// Kopfzeile über der System-Auswahl: worum es bei SelfBike geht (Wartung, kein Tuning).
const HERO = {
  de:{t:'Dein E-Bike. Deine Einstellungen.',p:'SelfBike liest dein Bosch-E-Bike aus und stellt die Dinge ein, für die du sonst in die Werkstatt müsstest: Licht, Service-Erinnerung, Sprache, Einheit, Fehlerspeicher. Kein Tuning, keine Tricks. Nur Wartung.'},
  en:{t:'Your e-bike. Your settings.',p:'SelfBike reads your Bosch e-bike and changes the things you would otherwise need a workshop for: light, service reminder, language, unit, fault memory. No tuning, no tricks. Just maintenance.'},
  fr:{t:'Ton vélo électrique. Tes réglages.',p:'SelfBike lit ton vélo électrique Bosch et règle ce pour quoi tu devrais sinon aller à l’atelier : éclairage, rappel d’entretien, langue, unité, mémoire des défauts. Pas de tuning, pas d’astuces. Juste l’entretien.'},
  it:{t:'La tua e-bike. Le tue impostazioni.',p:'SelfBike legge la tua e-bike Bosch e imposta ciò per cui altrimenti dovresti andare in officina: luci, promemoria di manutenzione, lingua, unità, memoria errori. Niente tuning, niente trucchi. Solo manutenzione.'},
  es:{t:'Tu e-bike. Tus ajustes.',p:'SelfBike lee tu e-bike Bosch y ajusta lo que de otro modo tendrías que llevar al taller: luces, aviso de mantenimiento, idioma, unidad, memoria de fallos. Sin tuning, sin trucos. Solo mantenimiento.'},
  pt:{t:'A tua e-bike. As tuas definições.',p:'O SelfBike lê a tua e-bike Bosch e ajusta aquilo para que, de outra forma, terias de ir à oficina: luzes, lembrete de manutenção, idioma, unidade, memória de erros. Sem tuning, sem truques. Só manutenção.'},
  nl:{t:'Jouw e-bike. Jouw instellingen.',p:'SelfBike leest je Bosch-e-bike uit en stelt in waarvoor je anders naar de werkplaats zou moeten: verlichting, onderhoudsherinnering, taal, eenheid, foutgeheugen. Geen tuning, geen trucjes. Alleen onderhoud.'},
  pl:{t:'Twój e-rower. Twoje ustawienia.',p:'SelfBike odczytuje Twój e-rower Bosch i ustawia to, z czym inaczej musiałbyś jechać do serwisu: światło, przypomnienie o serwisie, język, jednostkę, pamięć błędów. Bez tuningu, bez sztuczek. Tylko serwis.'},
  cs:{t:'Tvoje elektrokolo. Tvoje nastavení.',p:'SelfBike načte tvoje elektrokolo Bosch a nastaví to, kvůli čemu bys jinak musel do servisu: světla, připomínku servisu, jazyk, jednotky, paměť chyb. Žádný tuning, žádné triky. Jen údržba.'},
  da:{t:'Din elcykel. Dine indstillinger.',p:'SelfBike læser din Bosch-elcykel og indstiller det, du ellers skulle på værksted for: lys, servicepåmindelse, sprog, enhed, fejlhukommelse. Ingen tuning, ingen tricks. Kun vedligeholdelse.'},
  sv:{t:'Din elcykel. Dina inställningar.',p:'SelfBike läser av din Bosch-elcykel och ställer in det du annars hade behövt verkstaden för: ljus, servicepåminnelse, språk, enhet, felminne. Ingen trimning, inga knep. Bara underhåll.'},
  fi:{t:'Sinun sähköpyöräsi. Sinun asetuksesi.',p:'SelfBike lukee Bosch-sähköpyöräsi ja säätää asiat, joiden takia joutuisit muuten korjaamolle: valot, huoltomuistutus, kieli, yksikkö, vikamuisti. Ei virityksiä, ei temppuja. Vain huoltoa.'},
};

// „APK"-Knopf oben: Android-App herunterladen (GitHub-Release). In der App selbst und auf iPhone/iPad ausgeblendet.
const APK = {
  de:'Android-App herunterladen (APK)', en:'Download Android app (APK)', fr:'Télécharger l’appli Android (APK)',
  it:'Scarica l’app Android (APK)', es:'Descargar la app de Android (APK)', pt:'Transferir a app Android (APK)',
  nl:'Android-app downloaden (APK)', pl:'Pobierz aplikację na Androida (APK)', cs:'Stáhnout aplikaci pro Android (APK)',
  da:'Download Android-appen (APK)', sv:'Ladda ner Android-appen (APK)', fi:'Lataa Android-sovellus (APK)',
};
function applyApk(code){
  const a = $('apkDl'); if (!a) return;
  const ua = navigator.userAgent || '';
  a.hidden = /SelfBikeApp/.test(ua) || /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const t = APK[code] || APK.de; a.title = t; a.setAttribute('aria-label', t);
}

function fillLangs(cur){
  $('lang').innerHTML = Object.entries(LANGS).map(([c,n]) => '<option value="'+c+'">'+n+'</option>').join('');
  $('lang').value = cur;
}
function applyCards(code){
  const s = S[code] || S.de;
  $('t-title').textContent = s.title;
  $('t-intro').textContent = s.intro;
  { const h = HERO[code] || HERO.de; const ht = $('t-heroT'), hp = $('t-heroP'); if (ht) ht.textContent = h.t; if (hp) hp.textContent = h.p; }
  applyApk(code);
  $('t-bes2k').textContent = 'BES2';
  $('t-bes2f1').textContent = 'Active · Performance · Cargo';
  $('t-bes2f2').textContent = 'Purion · BDU2xx–4xx';
  $('t-bes2f3').textContent = s.year + ' ~2014–2021';
  $('t-bes2f4').textContent = s.pcOnly + ' (Chrome/Edge)';
  $('t-ssk').textContent = 'BES3';
  $('t-ssf1').textContent = s.disp + ': Kiox 300 / 500';
  $('t-ssf2').textContent = 'Controller & LED-Remote';
  $('t-ssf3').textContent = s.year + ' ' + s.since + ' ~2022';
  $('t-ssf4').textContent = s.pcPhone + ' (Chrome/Edge)';
  $('t-open1').textContent = s.open; $('t-demo1').textContent = s.demo;
  $('t-open2').textContent = s.open; $('t-demo2').textContent = s.demo;
  $('t-support').textContent = s.support;
  { const cc = $('t-compat'); if (cc) cc.textContent = s.compat; }
}

// Rechtshinweis-Fenster
let pendingUrl = null;
function openLegal(gate, url){
  pendingUrl = gate ? url : null;
  $('legalAcceptBox').style.display = gate ? '' : 'none';
  $('legalCheck').checked = false;
  $('legalAccept').disabled = true;
  $('legal').classList.add('open');
  const b = $('legal').querySelector('.mbody'); if (b) b.scrollTop = 0;
}
function closeLegal(){ $('legal').classList.remove('open'); pendingUrl = null; }

async function init(){
  let cur = detectLang();
  fillLangs(cur);
  await setLang(cur);   // füllt alle data-i18n (Rechtstext + Fußzeile) in der Sprache
  applyCards(cur);

  $('lang').onchange = async (e) => { cur = e.target.value; await setLang(cur); applyCards(cur); };

  $('legalLink').onclick = (e) => { e.preventDefault(); openLegal(false); };
  $('legalX').onclick = closeLegal;
  $('legal').onclick = (e) => { if (e.target === $('legal')) closeLegal(); };

  // Öffnen/Demo gehen direkt weiter – der Rechtshinweis kommt erst in der App beim Verbinden.
  $('legalCheck').onchange = (e) => { $('legalAccept').disabled = !e.target.checked; };
  $('legalAccept').onclick = () => {
    try { localStorage.setItem(DISC, JSON.stringify({ v:1, at:new Date().toISOString(), lang:cur })); } catch (e) {}
    const url = pendingUrl; closeLegal();
    if (url) location.href = url;
  };
}
init();
