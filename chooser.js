// Startseite / Auswahl – nutzt die echten App-Übersetzungen (lib/i18n.js) für den Rechtshinweis.
import { LANGS, setLang, detectLang } from './lib/i18n.js';
import { VERSION } from './lib/version.js';

const STORE = 'selfbike-lang';
const DISC  = 'selfbike-disclaimer';
// Neueste veröffentlichte Android-App-Version. Bei jedem APK-Release hier hochsetzen,
// dann sehen App-Nutzer mit älterer Version oben einen Update-Hinweis.
const APK_LATEST = '1.0.2';
const $ = (id) => document.getElementById(id);
// Läuft die Seite in der SelfBike-App und ist die App älter als APK_LATEST?
function appUpdateNeeded() {
  const m = navigator.userAgent.match(/SelfBikeApp\/(\d+)\.(\d+)\.(\d+)/);
  if (!m) return false;
  const cur = [+m[1], +m[2], +m[3]], lat = APK_LATEST.split('.').map(Number);
  for (let i = 0; i < 3; i++) { if (cur[i] < (lat[i] || 0)) return true; if (cur[i] > (lat[i] || 0)) return false; }
  return false;
}
{ const v = $('verLabel'); if (v) v.textContent = 'SelfBike v' + VERSION; }

// Karten-Texte (nur hier, nicht in der App-i18n)
const S = {
  de:{title:'Welches System hast du?',intro:'Schau auf den Ladestecker: oval = BES2, eckig = Smart System.',open:'Öffnen',demo:'Demo ansehen',support:'Unterstützen',disp:'Displays',year:'Baujahr',since:'ab',pcOnly:'PC/Laptop (Chrome/Edge) oder Android-App',pcPhone:'Am PC & am Handy',preSmart:'vor Smart System',compat:'Getestete Räder',help:'Hilfe & FAQ',helpBtn:'Hilfe',upd:'Neue Version der App verfügbar',updBtn:'Aktualisieren',onBar:'Am Lenker',gen1:'1. Gen',motors:'Motoren',conn:'Am PC (Chrome/Edge) · Handy per App'},
  en:{title:'Which system do you have?',intro:'Check the charging plug: oval = BES2, square = Smart System.',open:'Open',demo:'View demo',support:'Support',disp:'Displays',year:'Model year',since:'since',pcOnly:'PC/laptop (Chrome/Edge) or Android app',pcPhone:'On PC & phone',preSmart:'before Smart System',compat:'Tested bikes',help:'Help & FAQ',helpBtn:'Help',upd:'New app version available',updBtn:'Update',onBar:'On the handlebar',gen1:'1st gen',motors:'Motors',conn:'On PC (Chrome/Edge) · phone via app'},
  fr:{title:'Quel système as-tu ?',intro:'Regarde la prise de charge : ovale = BES2, carrée = Smart System.',open:'Ouvrir',demo:'Voir la démo',support:'Soutenir',disp:'Écrans',year:'Année',since:'depuis',pcOnly:'PC/portable (Chrome/Edge) ou appli Android',pcPhone:'Sur PC & téléphone',preSmart:'avant Smart System',compat:'Vélos testés',help:'Aide & FAQ',helpBtn:'Aide',upd:'Nouvelle version de l’app disponible',updBtn:'Mettre à jour',onBar:'Au guidon',gen1:'1re gén.',motors:'Moteurs',conn:'Sur PC (Chrome/Edge) · téléphone via l’appli'},
  it:{title:'Che sistema hai?',intro:'Guarda la spina di ricarica: ovale = BES2, squadrata = Smart System.',open:'Apri',demo:'Guarda la demo',support:'Sostieni',disp:'Display',year:'Anno',since:'dal',pcOnly:'PC/laptop (Chrome/Edge) o app Android',pcPhone:'Su PC e telefono',preSmart:'prima di Smart System',compat:'Bici testate',help:'Aiuto & FAQ',helpBtn:'Aiuto',upd:'Nuova versione dell’app disponibile',updBtn:'Aggiorna',onBar:'Al manubrio',gen1:'1ª gen.',motors:'Motori',conn:'Su PC (Chrome/Edge) · telefono con l’app'},
  es:{title:'¿Qué sistema tienes?',intro:'Mira el conector de carga: ovalado = BES2, cuadrado = Smart System.',open:'Abrir',demo:'Ver demo',support:'Apoyar',disp:'Pantallas',year:'Año',since:'desde',pcOnly:'PC/portátil (Chrome/Edge) o app de Android',pcPhone:'En PC y móvil',preSmart:'antes de Smart System',compat:'Bicis probadas',help:'Ayuda & FAQ',helpBtn:'Ayuda',upd:'Nueva versión de la app disponible',updBtn:'Actualizar',onBar:'En el manillar',gen1:'1.ª gen.',motors:'Motores',conn:'En PC (Chrome/Edge) · móvil con la app'},
  pt:{title:'Que sistema tens?',intro:'Olha a ficha de carga: oval = BES2, quadrada = Smart System.',open:'Abrir',demo:'Ver demo',support:'Apoiar',disp:'Ecrãs',year:'Ano',since:'desde',pcOnly:'PC/portátil (Chrome/Edge) ou app Android',pcPhone:'Em PC e telemóvel',preSmart:'antes do Smart System',compat:'Bicicletas testadas',help:'Ajuda & FAQ',helpBtn:'Ajuda',upd:'Nova versão da app disponível',updBtn:'Atualizar',onBar:'No guiador',gen1:'1.ª ger.',motors:'Motores',conn:'Em PC (Chrome/Edge) · telemóvel com a app'},
  nl:{title:'Welk systeem heb je?',intro:'Kijk naar de laadstekker: ovaal = BES2, vierkant = Smart System.',open:'Openen',demo:'Demo bekijken',support:'Steunen',disp:'Displays',year:'Bouwjaar',since:'vanaf',pcOnly:'Pc/laptop (Chrome/Edge) of Android-app',pcPhone:'Op pc & telefoon',preSmart:'vóór Smart System',compat:'Geteste fietsen',help:'Help & FAQ',helpBtn:'Help',upd:'Nieuwe app-versie beschikbaar',updBtn:'Bijwerken',onBar:'Op het stuur',gen1:'1e gen.',motors:'Motoren',conn:'Op pc (Chrome/Edge) · telefoon via app'},
  pl:{title:'Jaki masz system?',intro:'Spójrz na wtyczkę ładowania: owalna = BES2, kwadratowa = Smart System.',open:'Otwórz',demo:'Zobacz demo',support:'Wesprzyj',disp:'Wyświetlacze',year:'Rocznik',since:'od',pcOnly:'PC/laptop (Chrome/Edge) lub aplikacja na Androida',pcPhone:'Na PC i telefonie',preSmart:'przed Smart System',compat:'Przetestowane rowery',help:'Pomoc & FAQ',helpBtn:'Pomoc',upd:'Dostępna nowa wersja aplikacji',updBtn:'Zaktualizuj',onBar:'Na kierownicy',gen1:'1. gen.',motors:'Silniki',conn:'Na PC (Chrome/Edge) · telefon przez aplikację'},
  cs:{title:'Jaký máš systém?',intro:'Podívej se na nabíjecí konektor: oválný = BES2, hranatý = Smart System.',open:'Otevřít',demo:'Zobrazit demo',support:'Podpořit',disp:'Displeje',year:'Rok',since:'od',pcOnly:'PC/notebook (Chrome/Edge) nebo aplikace pro Android',pcPhone:'Na PC i telefonu',preSmart:'před Smart System',compat:'Otestovaná kola',help:'Nápověda & FAQ',helpBtn:'Nápověda',upd:'K dispozici je nová verze aplikace',updBtn:'Aktualizovat',onBar:'Na řídítkách',gen1:'1. gen.',motors:'Motory',conn:'Na PC (Chrome/Edge) · telefon přes aplikaci'},
  da:{title:'Hvilket system har du?',intro:'Se på ladestikket: ovalt = BES2, firkantet = Smart System.',open:'Åbn',demo:'Se demo',support:'Støt',disp:'Display',year:'Årgang',since:'fra',pcOnly:'Pc/laptop (Chrome/Edge) eller Android-app',pcPhone:'På pc & telefon',preSmart:'før Smart System',compat:'Testede cykler',help:'Hjælp & FAQ',helpBtn:'Hjælp',upd:'Ny app-version tilgængelig',updBtn:'Opdatér',onBar:'På styret',gen1:'1. gen.',motors:'Motorer',conn:'På pc (Chrome/Edge) · telefon via app'},
  sv:{title:'Vilket system har du?',intro:'Titta på laddkontakten: oval = BES2, fyrkantig = Smart System.',open:'Öppna',demo:'Visa demo',support:'Stöd',disp:'Skärmar',year:'Årsmodell',since:'från',pcOnly:'Dator/laptop (Chrome/Edge) eller Android-app',pcPhone:'På dator & telefon',preSmart:'före Smart System',compat:'Testade cyklar',help:'Hjälp & FAQ',helpBtn:'Hjälp',upd:'Ny app-version tillgänglig',updBtn:'Uppdatera',onBar:'På styret',gen1:'1:a gen.',motors:'Motorer',conn:'På dator (Chrome/Edge) · telefon via app'},
  fi:{title:'Mikä järjestelmä sinulla on?',intro:'Katso latauspistoketta: soikea = BES2, neliö = Smart System.',open:'Avaa',demo:'Katso demo',support:'Tue',disp:'Näytöt',year:'Vuosimalli',since:'alk.',pcOnly:'Tietokone/läppäri (Chrome/Edge) tai Android-sovellus',pcPhone:'Tietokoneella ja puhelimella',preSmart:'ennen Smart Systemiä',compat:'Testatut pyörät',help:'Ohje & FAQ',helpBtn:'Ohje',upd:'Uusi sovellusversio saatavilla',updBtn:'Päivitä',onBar:'Ohjaustangossa',gen1:'1. sukupolvi',motors:'Moottorit',conn:'Tietokoneella (Chrome/Edge) · puhelimella sovelluksella'},
  hu:{title:'Melyik rendszered van?',intro:'Nézd meg a töltőcsatlakozót: ovális = BES2, szögletes = Smart System.',open:'Megnyitás',demo:'Demó megtekintése',support:'Támogatás',disp:'Kijelzők',year:'Gyártási év',since:'ettől:',pcOnly:'PC/laptop (Chrome/Edge) vagy Android-app',pcPhone:'PC-n és telefonon',preSmart:'Smart System előtt',compat:'Tesztelt kerékpárok',help:'Súgó és GYIK',helpBtn:'Súgó',upd:'Elérhető az app új verziója',updBtn:'Frissítés',onBar:'A kormányon',gen1:'1. gen.',motors:'Motorok',conn:'PC-n (Chrome/Edge) · telefonon az appal'}
};

// Feiertags-/Weihnachtshinweis: erscheint NUR auf der Startseite und NUR im Zeitfenster 20.12.–8.1.
// (siehe xmasWindow). Wird er weggeklickt, bleibt er für diese Saison aus und kommt nächstes Jahr von
// selbst wieder. Logik ganz unten in applyCards/init.
const XMAS = {
  de:{t:'Weihnachtspause beim Support',b:'Vom 20. Dezember bis 8. Januar beantworte ich keine Support-Anfragen – ich bin über die Feiertage bei der Familie. SelfBike läuft normal weiter, ab dem 8. Januar bin ich wieder da. Ich wünsche euch schöne Feiertage und einen guten Rutsch ins neue Jahr!'},
  en:{t:'Support paused over the holidays',b:'From 20 December to 8 January I won’t be answering support requests – I’m spending the holidays with family. SelfBike keeps working as normal; I’m back on 8 January. Wishing you happy holidays and a great start to the new year!'},
  fr:{t:'Pause support pour les fêtes',b:'Du 20 décembre au 8 janvier, je ne réponds pas aux demandes de support – je passe les fêtes en famille. SelfBike continue de fonctionner normalement ; je reviens le 8 janvier. Je vous souhaite de joyeuses fêtes et une bonne année !'},
  it:{t:'Pausa supporto per le feste',b:'Dal 20 dicembre all’8 gennaio non rispondo alle richieste di supporto – passo le feste in famiglia. SelfBike continua a funzionare normalmente; torno l’8 gennaio. Vi auguro buone feste e un felice anno nuovo!'},
  es:{t:'Soporte en pausa por las fiestas',b:'Del 20 de diciembre al 8 de enero no respondo a las solicitudes de soporte – paso las fiestas en familia. SelfBike sigue funcionando con normalidad; vuelvo el 8 de enero. ¡Os deseo felices fiestas y un buen año nuevo!'},
  pt:{t:'Suporte em pausa nas festas',b:'De 20 de dezembro a 8 de janeiro não respondo a pedidos de suporte – passo as festas com a família. O SelfBike continua a funcionar normalmente; volto a 8 de janeiro. Desejo-vos boas festas e um bom ano novo!'},
  nl:{t:'Support met pauze tijdens de feestdagen',b:'Van 20 december tot 8 januari beantwoord ik geen supportvragen – ik vier de feestdagen met mijn familie. SelfBike blijft gewoon werken; ik ben er weer op 8 januari. Ik wens jullie fijne feestdagen en een gelukkig nieuwjaar!'},
  pl:{t:'Przerwa w pomocy na święta',b:'Od 20 grudnia do 8 stycznia nie odpowiadam na zgłoszenia pomocy – święta spędzam z rodziną. SelfBike działa normalnie; wracam 8 stycznia. Życzę Wam wesołych świąt i szczęśliwego nowego roku!'},
  cs:{t:'Podpora o svátcích nefunguje',b:'Od 20. prosince do 8. ledna neodpovídám na dotazy podpory – svátky trávím s rodinou. SelfBike funguje normálně dál; vrátím se 8. ledna. Přeji vám veselé svátky a šťastný nový rok!'},
  da:{t:'Support holder juleferie',b:'Fra 20. december til 8. januar svarer jeg ikke på supporthenvendelser – jeg holder jul med familien. SelfBike fungerer helt normalt; jeg er tilbage 8. januar. Jeg ønsker jer glædelig jul og godt nytår!'},
  sv:{t:'Supporten är pausad över helgerna',b:'Från 20 december till 8 januari svarar jag inte på supportärenden – jag firar helgerna med familjen. SelfBike fungerar som vanligt; jag är tillbaka 8 januari. Jag önskar er god jul och gott nytt år!'},
  fi:{t:'Tuki tauolla juhlapyhien aikaan',b:'20. joulukuuta – 8. tammikuuta en vastaa tukipyyntöihin – vietän juhlapyhät perheen kanssa. SelfBike toimii normaalisti; palaan 8. tammikuuta. Toivotan teille hyvää joulua ja onnellista uutta vuotta!'},
  hu:{t:'A támogatás szünetel az ünnepek alatt',b:'December 20. és január 8. között nem válaszolok támogatási kérésekre – az ünnepeket a családommal töltöm. A SelfBike a megszokott módon működik tovább; január 8-án újra itt vagyok. Kellemes ünnepeket és boldog új évet kívánok!'},
};
// Zeitfenster-Prüfung: wahr vom 20.12. bis einschließlich 8.1. (über den Jahreswechsel). Lokales Datum.
function xmasWindow(d){ const m = d.getMonth() + 1, day = d.getDate(); return (m === 12 && day >= 20) || (m === 1 && day <= 8); }
// Eine Saison-Kennung pro Dez–Jan-Fenster: Januar zählt zum Vorjahr, damit „weggeklickt" über den
// Jahreswechsel gilt und nächste Saison wieder von vorn beginnt.
function xmasSeason(d){ return (d.getMonth() + 1) === 1 ? d.getFullYear() - 1 : d.getFullYear(); }
const XMAS_STORE = 'selfbike-xmas';
function xmasDismissed(season){ try { return localStorage.getItem(XMAS_STORE) === String(season); } catch (e) { return false; } }
function dismissXmas(season){ try { localStorage.setItem(XMAS_STORE, String(season)); } catch (e) {} }
function applyXmas(code){
  const bar = $('xmasBar'); if (!bar) return;
  const now = new Date();
  const show = xmasWindow(now) && !xmasDismissed(xmasSeason(now));
  if (show){
    const x = XMAS[code] || XMAS.de;
    const tt = $('xmasT'), bb = $('xmasB');
    if (tt) tt.textContent = x.t;
    if (bb) bb.textContent = x.b;
  }
  bar.hidden = !show;
}

// Kopfzeile über der System-Auswahl: worum es bei SelfBike geht (Wartung, kein Tuning).
const HERO = {
  de:{t:'Dein E-Bike. Deine Einstellungen.',p:'SelfBike liest dein Bosch-E-Bike aus und stellt die Wartungssachen ein: Licht, Service, Sprache, Fehlerspeicher. Kein Tuning, nur Wartung. Auch top beim Gebraucht-Kauf oder -Verkauf.'},
  en:{t:'Your e-bike. Your settings.',p:'SelfBike reads your Bosch e-bike and sets the maintenance stuff: light, service, language, fault memory. No tuning, just maintenance. Great for buying or selling used, too.'},
  fr:{t:'Ton vélo électrique. Tes réglages.',p:'SelfBike lit ton vélo électrique Bosch et règle l’essentiel de l’entretien : éclairage, entretien, langue, mémoire des défauts. Pas de tuning, juste l’entretien. Parfait aussi à l’achat ou la vente d’occasion.'},
  it:{t:'La tua e-bike. Le tue impostazioni.',p:'SelfBike legge la tua e-bike Bosch e imposta le cose di manutenzione: luci, tagliando, lingua, memoria errori. Niente tuning, solo manutenzione. Ottimo anche per comprare o vendere usato.'},
  es:{t:'Tu e-bike. Tus ajustes.',p:'SelfBike lee tu e-bike Bosch y ajusta lo del mantenimiento: luces, revisión, idioma, memoria de fallos. Sin tuning, solo mantenimiento. Ideal también para comprar o vender de segunda mano.'},
  pt:{t:'A tua e-bike. As tuas definições.',p:'O SelfBike lê a tua e-bike Bosch e ajusta as coisas de manutenção: luzes, revisão, idioma, memória de erros. Sem tuning, só manutenção. Ótimo também para comprar ou vender em segunda mão.'},
  nl:{t:'Jouw e-bike. Jouw instellingen.',p:'SelfBike leest je Bosch-e-bike uit en stelt de onderhoudszaken in: verlichting, onderhoud, taal, foutgeheugen. Geen tuning, alleen onderhoud. Ook ideaal bij tweedehands kopen of verkopen.'},
  pl:{t:'Twój e-rower. Twoje ustawienia.',p:'SelfBike odczytuje Twój e-rower Bosch i ustawia sprawy serwisowe: światło, serwis, język, pamięć błędów. Bez tuningu, tylko serwis. Świetne też przy kupnie lub sprzedaży używanego.'},
  cs:{t:'Tvoje elektrokolo. Tvoje nastavení.',p:'SelfBike načte tvoje elektrokolo Bosch a nastaví věci kolem údržby: světla, servis, jazyk, paměť chyb. Žádný tuning, jen údržba. Skvělé i při koupi nebo prodeji ojetého.'},
  da:{t:'Din elcykel. Dine indstillinger.',p:'SelfBike læser din Bosch-elcykel og indstiller vedligeholdelsen: lys, service, sprog, fejlhukommelse. Ingen tuning, kun vedligeholdelse. Også perfekt ved køb eller salg af brugt.'},
  sv:{t:'Din elcykel. Dina inställningar.',p:'SelfBike läser av din Bosch-elcykel och ställer in underhållet: ljus, service, språk, felminne. Ingen trimning, bara underhåll. Toppen även vid köp eller försäljning av begagnat.'},
  fi:{t:'Sinun sähköpyöräsi. Sinun asetuksesi.',p:'SelfBike lukee Bosch-sähköpyöräsi ja säätää huoltoasiat: valot, huolto, kieli, vikamuisti. Ei virityksiä, vain huoltoa. Loistava myös käytetyn ostoon tai myyntiin.'},
  hu:{t:'A te e-bike-od. A te beállításaid.',p:'A SelfBike kiolvassa a Bosch e-bike-odat, és beállítja a karbantartási dolgokat: világítás, szerviz, nyelv, hibatár. Semmi tuning, csak karbantartás. Használt vásárlásához vagy eladásához is kiváló.'},
};

// „APK"-Knopf oben: Android-App herunterladen (GitHub-Release). In der App selbst und auf iPhone/iPad ausgeblendet.
const APK = {
  de:'Android-App herunterladen (APK)', en:'Download Android app (APK)', fr:'Télécharger l’appli Android (APK)',
  it:'Scarica l’app Android (APK)', es:'Descargar la app de Android (APK)', pt:'Transferir a app Android (APK)',
  nl:'Android-app downloaden (APK)', pl:'Pobierz aplikację na Androida (APK)', cs:'Stáhnout aplikaci pro Android (APK)',
  da:'Download Android-appen (APK)', sv:'Ladda ner Android-appen (APK)', fi:'Lataa Android-sovellus (APK)',
  hu:'Android-app letöltése (APK)',
};
// Anleitung zur Android-App (Info-Knopf „i" neben „APK"). Links sind Beispiele, keine Affiliate-Links.
// Download mit Version im Dateinamen (SelfBike-<version>.apk), damit man Versionen am Gerät unterscheidet.
// Bei jedem APK-Release muss es zum Tag app-v<APK_LATEST> das Asset SelfBike-<APK_LATEST>.apk geben.
const APK_URL = 'https://github.com/s3lfcod3r/SelfBike/releases/download/app-v' + APK_LATEST + '/SelfBike-' + APK_LATEST + '.apk';
const SHOP = { otg: 'https://www.amazon.de/dp/B0872VN39L', bes2: 'https://www.amazon.de/dp/B08HSBZW75', bes3: 'https://www.amazon.de/dp/B07DD5YHMH' };
const APKI = {
  de:{info:'Anleitung zur Android-App',t:'SelfBike für Android',
    intro:'Die App zeigt dieselbe Webseite wie im Browser und bringt zusätzlich die USB-Verbindung für beide Systeme mit – auch für ältere Räder mit BES2 (Kiox, Nyon, Intuvia). Neue SelfBike-Versionen kommen automatisch, eine Internetverbindung wird gebraucht.',
    s1t:'1. Installieren',s1:'APK herunterladen und öffnen. Android fragt einmal, ob Apps aus dieser Quelle installiert werden dürfen. Warnt Play Protect vor einer unbekannten App, „Trotzdem installieren“ antippen. Nur Android – auf dem iPhone geht es leider nicht.',
    s2t:'2. Was du brauchst',s2:'Die meisten Handys erkennen das Rad nur mit einem OTG-Adapter (USB-C-Stecker auf USB-A-Buchse). Daran kommt das Kabel, das zu deinem Rad passt. Beispiele bei Amazon:',
    otg:'OTG-Adapter USB-C auf USB-A (für beide Systeme)',b2:'Kabel USB-A auf Micro-USB für BES2 (Kiox, Nyon, Intuvia)',b3:'Kabel USB-A auf USB-C für das Smart System (BES3)',
    noaff:'Keine Affiliate-Links – ich verdiene daran nichts. Wer so etwas schon hat, kann es einfach nehmen.',
    s3t:'3. Verbinden',s3:'Rad einschalten, Handy → OTG-Adapter → Kabel → Display bzw. Bedieneinheit. App öffnen, dein System wählen und „Verbinden“ tippen. Android fragt einmal, ob die App auf das USB-Gerät zugreifen darf.',
    btn:'APK herunterladen'},
  en:{info:'Android app guide',t:'SelfBike for Android',
    intro:'The app shows the same website as the browser and also brings the USB connection for both systems – including older bikes with BES2 (Kiox, Nyon, Intuvia). New SelfBike versions arrive automatically; an internet connection is needed.',
    s1t:'1. Install',s1:'Download and open the APK. Android asks once whether apps from this source may be installed. If Play Protect warns about an unknown app, tap “Install anyway”. Android only – it does not work on iPhone.',
    s2t:'2. What you need',s2:'Most phones only detect the bike with an OTG adapter (USB-C plug to USB-A socket). The cable that fits your bike goes into it. Examples on Amazon:',
    otg:'OTG adapter USB-C to USB-A (for both systems)',b2:'Cable USB-A to Micro-USB for BES2 (Kiox, Nyon, Intuvia)',b3:'Cable USB-A to USB-C for the Smart System (BES3)',
    noaff:'No affiliate links – I earn nothing from them. If you already have these, just use them.',
    s3t:'3. Connect',s3:'Turn on the bike, phone → OTG adapter → cable → display or control unit. Open the app, pick your system and tap “Connect”. Android asks once whether the app may access the USB device.',
    btn:'Download APK'},
  fr:{info:'Guide de l’appli Android',t:'SelfBike pour Android',
    intro:'L’appli affiche le même site que le navigateur et apporte en plus la connexion USB pour les deux systèmes – y compris les vélos plus anciens en BES2 (Kiox, Nyon, Intuvia). Les nouvelles versions de SelfBike arrivent automatiquement ; une connexion Internet est nécessaire.',
    s1t:'1. Installer',s1:'Télécharge et ouvre l’APK. Android demande une fois si les applis de cette source peuvent être installées. Si Play Protect signale une appli inconnue, touche « Installer quand même ». Android uniquement – pas sur iPhone.',
    s2t:'2. Ce qu’il te faut',s2:'La plupart des téléphones ne détectent le vélo qu’avec un adaptateur OTG (fiche USB-C vers prise USB-A). On y branche le câble adapté à ton vélo. Exemples sur Amazon :',
    otg:'Adaptateur OTG USB-C vers USB-A (pour les deux systèmes)',b2:'Câble USB-A vers Micro-USB pour BES2 (Kiox, Nyon, Intuvia)',b3:'Câble USB-A vers USB-C pour le Smart System (BES3)',
    noaff:'Pas de liens d’affiliation – je ne gagne rien. Si tu as déjà ce matériel, utilise-le simplement.',
    s3t:'3. Connecter',s3:'Allume le vélo, téléphone → adaptateur OTG → câble → écran ou unité de commande. Ouvre l’appli, choisis ton système et touche « Connecter ». Android demande une fois l’accès à l’appareil USB.',
    btn:'Télécharger l’APK'},
  it:{info:'Guida all’app Android',t:'SelfBike per Android',
    intro:'L’app mostra lo stesso sito del browser e in più porta la connessione USB per entrambi i sistemi – anche per le bici più vecchie con BES2 (Kiox, Nyon, Intuvia). Le nuove versioni di SelfBike arrivano automaticamente; serve una connessione Internet.',
    s1t:'1. Installare',s1:'Scarica e apri l’APK. Android chiede una volta se le app da questa fonte possono essere installate. Se Play Protect avvisa di un’app sconosciuta, tocca «Installa comunque». Solo Android – su iPhone non funziona.',
    s2t:'2. Cosa ti serve',s2:'La maggior parte dei telefoni riconosce la bici solo con un adattatore OTG (spina USB-C su presa USB-A). Lì si collega il cavo adatto alla tua bici. Esempi su Amazon:',
    otg:'Adattatore OTG USB-C su USB-A (per entrambi i sistemi)',b2:'Cavo USB-A su Micro-USB per BES2 (Kiox, Nyon, Intuvia)',b3:'Cavo USB-A su USB-C per lo Smart System (BES3)',
    noaff:'Nessun link di affiliazione – non ci guadagno nulla. Se hai già questi pezzi, usali pure.',
    s3t:'3. Collegare',s3:'Accendi la bici, telefono → adattatore OTG → cavo → display o unità di comando. Apri l’app, scegli il tuo sistema e tocca «Connetti». Android chiede una volta l’accesso al dispositivo USB.',
    btn:'Scarica l’APK'},
  es:{info:'Guía de la app de Android',t:'SelfBike para Android',
    intro:'La app muestra la misma web que el navegador y además trae la conexión USB para ambos sistemas – también para bicis más antiguas con BES2 (Kiox, Nyon, Intuvia). Las nuevas versiones de SelfBike llegan automáticamente; hace falta conexión a Internet.',
    s1t:'1. Instalar',s1:'Descarga y abre el APK. Android pregunta una vez si se pueden instalar apps de esta fuente. Si Play Protect avisa de una app desconocida, toca «Instalar de todos modos». Solo Android – en iPhone no funciona.',
    s2t:'2. Qué necesitas',s2:'La mayoría de los móviles solo detectan la bici con un adaptador OTG (clavija USB-C a toma USB-A). Ahí va el cable que corresponde a tu bici. Ejemplos en Amazon:',
    otg:'Adaptador OTG USB-C a USB-A (para ambos sistemas)',b2:'Cable USB-A a Micro-USB para BES2 (Kiox, Nyon, Intuvia)',b3:'Cable USB-A a USB-C para el Smart System (BES3)',
    noaff:'Sin enlaces de afiliado – no gano nada con ellos. Si ya tienes esto, úsalo sin más.',
    s3t:'3. Conectar',s3:'Enciende la bici, móvil → adaptador OTG → cable → pantalla o unidad de mando. Abre la app, elige tu sistema y toca «Conectar». Android pregunta una vez si la app puede acceder al dispositivo USB.',
    btn:'Descargar APK'},
  pt:{info:'Guia da app Android',t:'SelfBike para Android',
    intro:'A app mostra o mesmo site do navegador e traz ainda a ligação USB para ambos os sistemas – também para bicicletas mais antigas com BES2 (Kiox, Nyon, Intuvia). As novas versões do SelfBike chegam automaticamente; é necessária ligação à Internet.',
    s1t:'1. Instalar',s1:'Transfere e abre o APK. O Android pergunta uma vez se podem ser instaladas apps desta origem. Se o Play Protect avisar sobre uma app desconhecida, toca em «Instalar mesmo assim». Só Android – no iPhone não funciona.',
    s2t:'2. O que precisas',s2:'A maioria dos telemóveis só deteta a bicicleta com um adaptador OTG (ficha USB-C para tomada USB-A). Nele liga-se o cabo adequado à tua bicicleta. Exemplos na Amazon:',
    otg:'Adaptador OTG USB-C para USB-A (para ambos os sistemas)',b2:'Cabo USB-A para Micro-USB para BES2 (Kiox, Nyon, Intuvia)',b3:'Cabo USB-A para USB-C para o Smart System (BES3)',
    noaff:'Sem links de afiliado – não ganho nada com isto. Se já tens este material, usa-o.',
    s3t:'3. Ligar',s3:'Liga a bicicleta, telemóvel → adaptador OTG → cabo → ecrã ou unidade de comando. Abre a app, escolhe o teu sistema e toca em «Ligar». O Android pergunta uma vez se a app pode aceder ao dispositivo USB.',
    btn:'Transferir APK'},
  nl:{info:'Handleiding Android-app',t:'SelfBike voor Android',
    intro:'De app toont dezelfde website als de browser en brengt daarnaast de USB-verbinding voor beide systemen mee – ook voor oudere fietsen met BES2 (Kiox, Nyon, Intuvia). Nieuwe SelfBike-versies komen automatisch; een internetverbinding is nodig.',
    s1t:'1. Installeren',s1:'APK downloaden en openen. Android vraagt één keer of apps uit deze bron geïnstalleerd mogen worden. Waarschuwt Play Protect voor een onbekende app, tik dan op „Toch installeren”. Alleen Android – op de iPhone werkt het niet.',
    s2t:'2. Wat je nodig hebt',s2:'De meeste telefoons herkennen de fiets alleen met een OTG-adapter (USB-C-stekker naar USB-A-bus). Daarin komt de kabel die bij je fiets past. Voorbeelden bij Amazon:',
    otg:'OTG-adapter USB-C naar USB-A (voor beide systemen)',b2:'Kabel USB-A naar Micro-USB voor BES2 (Kiox, Nyon, Intuvia)',b3:'Kabel USB-A naar USB-C voor het Smart System (BES3)',
    noaff:'Geen affiliate-links – ik verdien er niets aan. Heb je dit al, gebruik het dan gewoon.',
    s3t:'3. Verbinden',s3:'Fiets aanzetten, telefoon → OTG-adapter → kabel → display of bedieningseenheid. App openen, je systeem kiezen en op „Verbinden” tikken. Android vraagt één keer of de app het USB-apparaat mag gebruiken.',
    btn:'APK downloaden'},
  pl:{info:'Instrukcja aplikacji na Androida',t:'SelfBike na Androida',
    intro:'Aplikacja pokazuje tę samą stronę co przeglądarka i dodatkowo zapewnia połączenie USB dla obu systemów – także dla starszych rowerów z BES2 (Kiox, Nyon, Intuvia). Nowe wersje SelfBike przychodzą automatycznie; potrzebne jest połączenie z internetem.',
    s1t:'1. Instalacja',s1:'Pobierz i otwórz plik APK. Android raz zapyta, czy można instalować aplikacje z tego źródła. Jeśli Play Protect ostrzega przed nieznaną aplikacją, stuknij „Zainstaluj mimo to”. Tylko Android – na iPhonie to nie działa.',
    s2t:'2. Czego potrzebujesz',s2:'Większość telefonów wykrywa rower tylko z adapterem OTG (wtyk USB-C na gniazdo USB-A). Do niego podłączasz kabel pasujący do roweru. Przykłady na Amazonie:',
    otg:'Adapter OTG USB-C na USB-A (dla obu systemów)',b2:'Kabel USB-A na Micro-USB dla BES2 (Kiox, Nyon, Intuvia)',b3:'Kabel USB-A na USB-C dla Smart System (BES3)',
    noaff:'To nie są linki afiliacyjne – nic na nich nie zarabiam. Jeśli już to masz, po prostu użyj.',
    s3t:'3. Połączenie',s3:'Włącz rower, telefon → adapter OTG → kabel → wyświetlacz lub jednostka sterująca. Otwórz aplikację, wybierz system i stuknij „Połącz”. Android raz zapyta, czy aplikacja może korzystać z urządzenia USB.',
    btn:'Pobierz APK'},
  cs:{info:'Návod k aplikaci pro Android',t:'SelfBike pro Android',
    intro:'Aplikace zobrazuje stejný web jako prohlížeč a navíc přináší USB připojení pro oba systémy – i pro starší kola s BES2 (Kiox, Nyon, Intuvia). Nové verze SelfBike přicházejí automaticky; je potřeba připojení k internetu.',
    s1t:'1. Instalace',s1:'Stáhni a otevři APK. Android se jednou zeptá, zda smí instalovat aplikace z tohoto zdroje. Pokud Play Protect varuje před neznámou aplikací, klepni na „Přesto nainstalovat“. Jen Android – na iPhonu to nejde.',
    s2t:'2. Co potřebuješ',s2:'Většina telefonů rozpozná kolo jen s OTG adaptérem (konektor USB-C na zásuvku USB-A). Do něj se zapojí kabel, který pasuje ke tvému kolu. Příklady na Amazonu:',
    otg:'OTG adaptér USB-C na USB-A (pro oba systémy)',b2:'Kabel USB-A na Micro-USB pro BES2 (Kiox, Nyon, Intuvia)',b3:'Kabel USB-A na USB-C pro Smart System (BES3)',
    noaff:'Žádné affiliate odkazy – nic na tom nevydělávám. Kdo to už má, použije prostě své.',
    s3t:'3. Připojení',s3:'Zapni kolo, telefon → OTG adaptér → kabel → displej nebo ovládací jednotka. Otevři aplikaci, vyber svůj systém a klepni na „Připojit“. Android se jednou zeptá, zda aplikace smí používat USB zařízení.',
    btn:'Stáhnout APK'},
  da:{info:'Vejledning til Android-appen',t:'SelfBike til Android',
    intro:'Appen viser den samme hjemmeside som browseren og har desuden USB-forbindelsen til begge systemer med – også til ældre cykler med BES2 (Kiox, Nyon, Intuvia). Nye SelfBike-versioner kommer automatisk; der skal være internetforbindelse.',
    s1t:'1. Installér',s1:'Download og åbn APK-filen. Android spørger én gang, om apps fra denne kilde må installeres. Advarer Play Protect om en ukendt app, så tryk „Installer alligevel“. Kun Android – på iPhone virker det ikke.',
    s2t:'2. Det skal du bruge',s2:'De fleste telefoner genkender kun cyklen med en OTG-adapter (USB-C-stik til USB-A-bøsning). I den sætter du kablet, der passer til din cykel. Eksempler på Amazon:',
    otg:'OTG-adapter USB-C til USB-A (til begge systemer)',b2:'Kabel USB-A til Micro-USB til BES2 (Kiox, Nyon, Intuvia)',b3:'Kabel USB-A til USB-C til Smart System (BES3)',
    noaff:'Ingen affiliate-links – jeg tjener ikke noget på dem. Har du det allerede, så brug bare det.',
    s3t:'3. Forbind',s3:'Tænd cyklen, telefon → OTG-adapter → kabel → display eller betjeningsenhed. Åbn appen, vælg dit system og tryk „Forbind“. Android spørger én gang, om appen må bruge USB-enheden.',
    btn:'Download APK'},
  sv:{info:'Guide till Android-appen',t:'SelfBike för Android',
    intro:'Appen visar samma webbplats som webbläsaren och har dessutom USB-anslutningen för båda systemen – även för äldre cyklar med BES2 (Kiox, Nyon, Intuvia). Nya SelfBike-versioner kommer automatiskt; en internetanslutning behövs.',
    s1t:'1. Installera',s1:'Ladda ner och öppna APK-filen. Android frågar en gång om appar från den här källan får installeras. Varnar Play Protect för en okänd app, tryck på ”Installera ändå”. Endast Android – på iPhone fungerar det inte.',
    s2t:'2. Det här behöver du',s2:'De flesta telefoner känner bara igen cykeln med en OTG-adapter (USB-C-kontakt till USB-A-uttag). I den sätter du kabeln som passar din cykel. Exempel på Amazon:',
    otg:'OTG-adapter USB-C till USB-A (för båda systemen)',b2:'Kabel USB-A till Micro-USB för BES2 (Kiox, Nyon, Intuvia)',b3:'Kabel USB-A till USB-C för Smart System (BES3)',
    noaff:'Inga affiliatelänkar – jag tjänar inget på dem. Har du redan sådant, använd det.',
    s3t:'3. Anslut',s3:'Slå på cykeln, telefon → OTG-adapter → kabel → display eller styrenhet. Öppna appen, välj ditt system och tryck på ”Anslut”. Android frågar en gång om appen får använda USB-enheten.',
    btn:'Ladda ner APK'},
  fi:{info:'Android-sovelluksen ohje',t:'SelfBike Androidille',
    intro:'Sovellus näyttää saman sivuston kuin selain ja tuo lisäksi USB-yhteyden molemmille järjestelmille – myös vanhemmille BES2-pyörille (Kiox, Nyon, Intuvia). Uudet SelfBike-versiot tulevat automaattisesti; internetyhteys tarvitaan.',
    s1t:'1. Asennus',s1:'Lataa ja avaa APK. Android kysyy kerran, saako tästä lähteestä asentaa sovelluksia. Jos Play Protect varoittaa tuntemattomasta sovelluksesta, napauta ”Asenna silti”. Vain Android – iPhonessa tämä ei toimi.',
    s2t:'2. Mitä tarvitset',s2:'Useimmat puhelimet tunnistavat pyörän vain OTG-sovittimella (USB-C-pistoke USB-A-liitäntään). Siihen kytketään pyörääsi sopiva kaapeli. Esimerkkejä Amazonissa:',
    otg:'OTG-sovitin USB-C – USB-A (molemmille järjestelmille)',b2:'Kaapeli USB-A – Micro-USB BES2:lle (Kiox, Nyon, Intuvia)',b3:'Kaapeli USB-A – USB-C Smart Systemille (BES3)',
    noaff:'Ei kumppanilinkkejä – en ansaitse niistä mitään. Jos sinulla on nämä jo, käytä niitä.',
    s3t:'3. Yhdistäminen',s3:'Kytke pyörä päälle, puhelin → OTG-sovitin → kaapeli → näyttö tai ohjausyksikkö. Avaa sovellus, valitse järjestelmäsi ja napauta ”Yhdistä”. Android kysyy kerran, saako sovellus käyttää USB-laitetta.',
    btn:'Lataa APK'},
  hu:{info:'Útmutató az Android-apphoz',t:'SelfBike Androidra',
    intro:'Az app ugyanazt a weboldalt mutatja, mint a böngésző, és ezen felül magával hozza az USB-kapcsolatot mindkét rendszerhez – a régebbi, BES2-es kerékpárokhoz is (Kiox, Nyon, Intuvia). Az új SelfBike-verziók automatikusan érkeznek; internetkapcsolat szükséges.',
    s1t:'1. Telepítés',s1:'Töltsd le és nyisd meg az APK-t. Az Android egyszer rákérdez, hogy telepíthetők-e appok ebből a forrásból. Ha a Play Protect ismeretlen appra figyelmeztet, koppints a „Telepítés mindenképp” lehetőségre. Csak Android – iPhone-on sajnos nem megy.',
    s2t:'2. Amire szükséged van',s2:'A legtöbb telefon csak OTG-adapterrel ismeri fel a kerékpárt (USB-C-csatlakozó USB-A-aljzatra). Ebbe jön a kerékpárodhoz illő kábel. Példák az Amazonon:',
    otg:'OTG-adapter USB-C-ről USB-A-ra (mindkét rendszerhez)',b2:'Kábel USB-A-ról Micro-USB-re a BES2-höz (Kiox, Nyon, Intuvia)',b3:'Kábel USB-A-ról USB-C-re a Smart Systemhez (BES3)',
    noaff:'Nem partneri linkek – semmit nem keresek rajtuk. Akinek már van ilyen, egyszerűen használja.',
    s3t:'3. Csatlakozás',s3:'Kapcsold be a kerékpárt, telefon → OTG-adapter → kábel → kijelző vagy kezelőegység. Nyisd meg az appot, válaszd ki a rendszered, és koppints a „Csatlakozás” gombra. Az Android egyszer rákérdez, hogy az app hozzáférhet-e az USB-eszközhöz.',
    btn:'APK letöltése'},
};
const escH = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function renderApkInfo(code){
  const x = APKI[code] || APKI.de;
  $('apkMTitle').textContent = x.t;
  const li = (url, txt) => `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${escH(txt)}</a></li>`;
  $('apkBody').innerHTML =
    `<p>${escH(x.intro)}</p>` +
    `<h4>${escH(x.s1t)}</h4><p>${escH(x.s1)}</p>` +
    `<h4>${escH(x.s2t)}</h4><p>${escH(x.s2)}</p><ul>${li(SHOP.otg, x.otg)}${li(SHOP.bes2, x.b2)}${li(SHOP.bes3, x.b3)}</ul><p class="hint">${escH(x.noaff)}</p>` +
    `<h4>${escH(x.s3t)}</h4><p>${escH(x.s3)}</p>` +
    `<a class="maccept" href="${APK_URL}" rel="noopener">${escH(x.btn)}</a>`;
}
function applyApk(code){
  const g = $('apkGrp'); if (!g) return;
  const ua = navigator.userAgent || '';
  g.hidden = /SelfBikeApp/.test(ua) || /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const t = APK[code] || APK.de; const a = $('apkDl'); a.title = t; a.setAttribute('aria-label', t);
  const x = APKI[code] || APKI.de; const i = $('apkInfo'); i.title = x.info; i.setAttribute('aria-label', x.info);
  renderApkInfo(code);
}

function fillLangs(cur){
  $('lang').innerHTML = Object.entries(LANGS).map(([c,n]) => '<option value="'+c+'">'+c.toUpperCase()+'</option>').join('');
  $('lang').value = cur;
}
function applyCards(code){
  const s = S[code] || S.de;
  $('t-title').textContent = s.title;
  $('t-intro').textContent = s.intro;
  { const h = HERO[code] || HERO.de; const ht = $('t-heroT'), hp = $('t-heroP'); if (ht) ht.textContent = h.t; if (hp) hp.textContent = h.p; }
  applyApk(code);
  // 4 gleiche Haken-Zeilen (symmetrisch): Displays / Motor / Baujahr / Verbindung. Produktnamen sind
  // sprachunabhängig; nur Label (Displays/Motoren), Jahr und Verbindungszeile werden übersetzt. Inhalt in
  // <span> gepackt, damit das ✓-Grid (::before) nicht bricht.
  $('t-bes2k').textContent = '';
  $('t-bes2f1').innerHTML = '<span><b>' + s.disp + ':</b> Purion, Intuvia, Kiox, Nyon</span>';
  $('t-bes2f2').innerHTML = '<span><b>' + s.motors + ':</b> Active · Performance · Cargo</span>';
  $('t-bes2f3').textContent = s.year + ' ' + s.since + ' 2014';
  $('t-bes2f4').textContent = s.conn;
  $('t-ssk').textContent = '';
  $('t-ssf1').innerHTML = '<span><b>' + s.disp + ':</b> Kiox 300/500, System Controller + LED-Remote</span>';
  $('t-ssf2').innerHTML = '<span><b>' + s.motors + ':</b> Performance · Cargo · Active</span>';
  $('t-ssf3').textContent = s.year + ' ' + s.since + ' 2022';
  $('t-ssf4').textContent = s.conn;
  $('t-open1').textContent = s.open; $('t-demo1').textContent = s.demo;
  $('t-open2').textContent = s.open; $('t-demo2').textContent = s.demo;
  $('t-support').textContent = s.support;
  { const cc = $('t-compat'); if (cc) cc.textContent = s.compat; }
  { const ht = $('helpTop'); if (ht) { ht.setAttribute('aria-label', s.help); ht.setAttribute('title', s.help); } const hx = $('helpTxt'); if (hx) hx.textContent = s.helpBtn; }
  { const dl = $('apkDl'); if (dl) dl.href = APK_URL; }
  { const bar = $('updBar'); if (bar) { bar.href = APK_URL; if (appUpdateNeeded()) { const ut = $('updTxt'), ub = $('updBtn'); if (ut) ut.textContent = s.upd; if (ub) ub.textContent = s.updBtn; bar.hidden = false; } else bar.hidden = true; } }
  applyXmas(code);
  syncRows();
}

// Die vier Karten-Zeilen (Displays/Motoren/Baujahr/Verbindung) paarweise auf gleiche Höhe bringen, damit beide
// Karten Zeile für Zeile synchron nebeneinander stehen – auch wenn eine Zeile (z. B. BES3-Displays) mehr umbricht.
// Sprach-robust (misst die echten Höhen). Einspaltig (Handy) nicht nötig.
const ROW_PAIRS = [['t-bes2f1','t-ssf1'],['t-bes2f2','t-ssf2'],['t-bes2f3','t-ssf3'],['t-bes2f4','t-ssf4']];
function syncRows(){
  // Erst alle Mindesthöhen zurücksetzen (natürliche Höhe), dann messen und auf die größere setzen. Synchron,
  // damit es auch bei versteckter Seite läuft (requestAnimationFrame pausiert im Hintergrund). Erneute Aufrufe
  // bei load / Schriften-fertig / resize korrigieren, falls der Text beim ersten Lauf noch nicht final umbrach.
  ROW_PAIRS.forEach(([a,b]) => { const ea = $(a), eb = $(b); if (ea) ea.style.minHeight = ''; if (eb) eb.style.minHeight = ''; });
  if (window.innerWidth <= 400) return;
  ROW_PAIRS.forEach(([a,b]) => { const ea = $(a), eb = $(b); if (!ea || !eb) return; const h = Math.max(ea.offsetHeight, eb.offsetHeight); ea.style.minHeight = h + 'px'; eb.style.minHeight = h + 'px'; });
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
  let rzTmr; window.addEventListener('resize', () => { clearTimeout(rzTmr); rzTmr = setTimeout(syncRows, 120); });
  window.addEventListener('load', syncRows);
  try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncRows).catch(() => {}); } catch (e) {}

  $('legalLink').onclick = (e) => { e.preventDefault(); openLegal(false); };
  $('legalX').onclick = closeLegal;
  { const xx = $('xmasX'); if (xx) xx.onclick = () => { dismissXmas(xmasSeason(new Date())); const xb = $('xmasBar'); if (xb) xb.hidden = true; }; }
  // Der APK-Knopf oben öffnet jetzt immer zuerst die Anleitung; heruntergeladen wird nur über den Button darin.
  // So bekommt jeder vorher die Infos (OTG-Adapter, Kabel, Installation). Das separate „i" ist damit überflüssig.
  const openApkGuide = () => { $('apkModal').classList.add('open'); const b = $('apkBody'); if (b) b.scrollTop = 0; };
  { const dl = $('apkDl'); if (dl) dl.onclick = (e) => { e.preventDefault(); openApkGuide(); }; }
  { const inf = $('apkInfo'); if (inf) { inf.onclick = openApkGuide; inf.style.display = 'none'; } }
  $('apkX').onclick = () => $('apkModal').classList.remove('open');
  $('apkModal').onclick = (e) => { if (e.target === $('apkModal')) $('apkModal').classList.remove('open'); };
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
