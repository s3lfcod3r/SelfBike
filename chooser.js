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
// Anleitung zur Android-App (Info-Knopf „i" neben „APK"). Links sind Beispiele, keine Affiliate-Links.
const APK_URL = 'https://github.com/s3lfcod3r/SelfBike/releases/latest/download/SelfBike.apk';
const SHOP = { otg: 'https://www.amazon.de/dp/B0872VN39L', bes2: 'https://www.amazon.de/dp/B08HSBZW75', bes3: 'https://www.amazon.de/dp/B07DD5YHMH' };
const APKI = {
  de:{info:'Anleitung zur Android-App',t:'SelfBike für Android',
    intro:'Die App zeigt dieselbe Webseite wie im Browser und bringt zusätzlich die USB-Verbindung für beide Systeme mit – auch für ältere Räder mit BES2 (Kiox, Nyon, Intuvia). Neue SelfBike-Versionen kommen automatisch, eine Internetverbindung wird gebraucht.',
    s1t:'1. Installieren',s1:'APK herunterladen und öffnen. Android fragt einmal, ob Apps aus dieser Quelle installiert werden dürfen. Warnt Play Protect vor einer unbekannten App, „Trotzdem installieren“ antippen. Nur Android – auf dem iPhone geht es leider nicht.',
    s2t:'2. Was du brauchst',s2:'Die meisten Handys erkennen das Rad nur mit einem OTG-Adapter (USB-C-Stecker auf USB-A-Buchse). Daran kommt das Kabel, das zu deinem Rad passt. Beispiele bei Amazon:',
    otg:'OTG-Adapter USB-C auf USB-A (für beide Systeme)',b2:'Kabel USB-A auf Micro-USB für BES2 (Kiox, Nyon, Intuvia)',b3:'Kabel USB-A auf USB-C für das Smart System (BES3)',
    noaff:'Keine Affiliate-Links – ich verdiene daran nichts. Wer so etwas schon hat, kann es einfach nehmen.',
    s3t:'3. Verbinden',s3:'Rad einschalten, Handy → OTG-Adapter → Kabel → Display bzw. Bedieneinheit. App öffnen, dein System wählen und „Verbinden“ tippen. Android fragt einmal, ob die App auf das USB-Gerät zugreifen darf.',
    nt:'Neu: BES2 am Handy – bitte testen',np:'Damit BES2 am Handy funktioniert, bringt die App die dafür nötige USB-Schnittstelle (WebHID) selbst mit – Chrome auf dem Handy kann das meist noch nicht. Ich habe gerade kein BES2-Rad zum Testen. Wenn du eins hast: Probier es bitte aus und schreib mir, ob die Verbindung klappt – am besten mit Handy-Modell, Display und dem Protokoll an',
    btn:'APK herunterladen'},
  en:{info:'Android app guide',t:'SelfBike for Android',
    intro:'The app shows the same website as the browser and also brings the USB connection for both systems – including older bikes with BES2 (Kiox, Nyon, Intuvia). New SelfBike versions arrive automatically; an internet connection is needed.',
    s1t:'1. Install',s1:'Download and open the APK. Android asks once whether apps from this source may be installed. If Play Protect warns about an unknown app, tap “Install anyway”. Android only – it does not work on iPhone.',
    s2t:'2. What you need',s2:'Most phones only detect the bike with an OTG adapter (USB-C plug to USB-A socket). The cable that fits your bike goes into it. Examples on Amazon:',
    otg:'OTG adapter USB-C to USB-A (for both systems)',b2:'Cable USB-A to Micro-USB for BES2 (Kiox, Nyon, Intuvia)',b3:'Cable USB-A to USB-C for the Smart System (BES3)',
    noaff:'No affiliate links – I earn nothing from them. If you already have these, just use them.',
    s3t:'3. Connect',s3:'Turn on the bike, phone → OTG adapter → cable → display or control unit. Open the app, pick your system and tap “Connect”. Android asks once whether the app may access the USB device.',
    nt:'New: BES2 on the phone – please test',np:'To make BES2 work on the phone, the app brings the required USB interface (WebHID) itself – Chrome on phones mostly cannot do this yet. I have no BES2 bike to test with right now. If you have one: please try it and tell me whether it connects – ideally with phone model, display and the log, to',
    btn:'Download APK'},
  fr:{info:'Guide de l’appli Android',t:'SelfBike pour Android',
    intro:'L’appli affiche le même site que le navigateur et apporte en plus la connexion USB pour les deux systèmes – y compris les vélos plus anciens en BES2 (Kiox, Nyon, Intuvia). Les nouvelles versions de SelfBike arrivent automatiquement ; une connexion Internet est nécessaire.',
    s1t:'1. Installer',s1:'Télécharge et ouvre l’APK. Android demande une fois si les applis de cette source peuvent être installées. Si Play Protect signale une appli inconnue, touche « Installer quand même ». Android uniquement – pas sur iPhone.',
    s2t:'2. Ce qu’il te faut',s2:'La plupart des téléphones ne détectent le vélo qu’avec un adaptateur OTG (fiche USB-C vers prise USB-A). On y branche le câble adapté à ton vélo. Exemples sur Amazon :',
    otg:'Adaptateur OTG USB-C vers USB-A (pour les deux systèmes)',b2:'Câble USB-A vers Micro-USB pour BES2 (Kiox, Nyon, Intuvia)',b3:'Câble USB-A vers USB-C pour le Smart System (BES3)',
    noaff:'Pas de liens d’affiliation – je ne gagne rien. Si tu as déjà ce matériel, utilise-le simplement.',
    s3t:'3. Connecter',s3:'Allume le vélo, téléphone → adaptateur OTG → câble → écran ou unité de commande. Ouvre l’appli, choisis ton système et touche « Connecter ». Android demande une fois l’accès à l’appareil USB.',
    nt:'Nouveau : BES2 sur téléphone – merci de tester',np:'Pour que BES2 fonctionne sur téléphone, l’appli apporte elle-même l’interface USB nécessaire (WebHID) – Chrome sur mobile ne le sait pas encore faire la plupart du temps. Je n’ai pas de vélo BES2 pour tester en ce moment. Si tu en as un : essaie et dis-moi si la connexion fonctionne – idéalement avec le modèle de téléphone, l’écran et le journal, à',
    btn:'Télécharger l’APK'},
  it:{info:'Guida all’app Android',t:'SelfBike per Android',
    intro:'L’app mostra lo stesso sito del browser e in più porta la connessione USB per entrambi i sistemi – anche per le bici più vecchie con BES2 (Kiox, Nyon, Intuvia). Le nuove versioni di SelfBike arrivano automaticamente; serve una connessione Internet.',
    s1t:'1. Installare',s1:'Scarica e apri l’APK. Android chiede una volta se le app da questa fonte possono essere installate. Se Play Protect avvisa di un’app sconosciuta, tocca «Installa comunque». Solo Android – su iPhone non funziona.',
    s2t:'2. Cosa ti serve',s2:'La maggior parte dei telefoni riconosce la bici solo con un adattatore OTG (spina USB-C su presa USB-A). Lì si collega il cavo adatto alla tua bici. Esempi su Amazon:',
    otg:'Adattatore OTG USB-C su USB-A (per entrambi i sistemi)',b2:'Cavo USB-A su Micro-USB per BES2 (Kiox, Nyon, Intuvia)',b3:'Cavo USB-A su USB-C per lo Smart System (BES3)',
    noaff:'Nessun link di affiliazione – non ci guadagno nulla. Se hai già questi pezzi, usali pure.',
    s3t:'3. Collegare',s3:'Accendi la bici, telefono → adattatore OTG → cavo → display o unità di comando. Apri l’app, scegli il tuo sistema e tocca «Connetti». Android chiede una volta l’accesso al dispositivo USB.',
    nt:'Novità: BES2 sul telefono – per favore prova',np:'Perché BES2 funzioni sul telefono, l’app porta con sé l’interfaccia USB necessaria (WebHID) – Chrome sul telefono di solito non la supporta ancora. Al momento non ho una bici BES2 per i test. Se ne hai una: provala e scrivimi se la connessione funziona – meglio con modello di telefono, display e protocollo, a',
    btn:'Scarica l’APK'},
  es:{info:'Guía de la app de Android',t:'SelfBike para Android',
    intro:'La app muestra la misma web que el navegador y además trae la conexión USB para ambos sistemas – también para bicis más antiguas con BES2 (Kiox, Nyon, Intuvia). Las nuevas versiones de SelfBike llegan automáticamente; hace falta conexión a Internet.',
    s1t:'1. Instalar',s1:'Descarga y abre el APK. Android pregunta una vez si se pueden instalar apps de esta fuente. Si Play Protect avisa de una app desconocida, toca «Instalar de todos modos». Solo Android – en iPhone no funciona.',
    s2t:'2. Qué necesitas',s2:'La mayoría de los móviles solo detectan la bici con un adaptador OTG (clavija USB-C a toma USB-A). Ahí va el cable que corresponde a tu bici. Ejemplos en Amazon:',
    otg:'Adaptador OTG USB-C a USB-A (para ambos sistemas)',b2:'Cable USB-A a Micro-USB para BES2 (Kiox, Nyon, Intuvia)',b3:'Cable USB-A a USB-C para el Smart System (BES3)',
    noaff:'Sin enlaces de afiliado – no gano nada con ellos. Si ya tienes esto, úsalo sin más.',
    s3t:'3. Conectar',s3:'Enciende la bici, móvil → adaptador OTG → cable → pantalla o unidad de mando. Abre la app, elige tu sistema y toca «Conectar». Android pregunta una vez si la app puede acceder al dispositivo USB.',
    nt:'Novedad: BES2 en el móvil – por favor, prueba',np:'Para que BES2 funcione en el móvil, la app trae ella misma la interfaz USB necesaria (WebHID) – Chrome en el móvil normalmente aún no puede. Ahora mismo no tengo una bici BES2 para probar. Si tienes una: pruébala y dime si conecta – mejor con modelo de móvil, pantalla y el registro, a',
    btn:'Descargar APK'},
  pt:{info:'Guia da app Android',t:'SelfBike para Android',
    intro:'A app mostra o mesmo site do navegador e traz ainda a ligação USB para ambos os sistemas – também para bicicletas mais antigas com BES2 (Kiox, Nyon, Intuvia). As novas versões do SelfBike chegam automaticamente; é necessária ligação à Internet.',
    s1t:'1. Instalar',s1:'Transfere e abre o APK. O Android pergunta uma vez se podem ser instaladas apps desta origem. Se o Play Protect avisar sobre uma app desconhecida, toca em «Instalar mesmo assim». Só Android – no iPhone não funciona.',
    s2t:'2. O que precisas',s2:'A maioria dos telemóveis só deteta a bicicleta com um adaptador OTG (ficha USB-C para tomada USB-A). Nele liga-se o cabo adequado à tua bicicleta. Exemplos na Amazon:',
    otg:'Adaptador OTG USB-C para USB-A (para ambos os sistemas)',b2:'Cabo USB-A para Micro-USB para BES2 (Kiox, Nyon, Intuvia)',b3:'Cabo USB-A para USB-C para o Smart System (BES3)',
    noaff:'Sem links de afiliado – não ganho nada com isto. Se já tens este material, usa-o.',
    s3t:'3. Ligar',s3:'Liga a bicicleta, telemóvel → adaptador OTG → cabo → ecrã ou unidade de comando. Abre a app, escolhe o teu sistema e toca em «Ligar». O Android pergunta uma vez se a app pode aceder ao dispositivo USB.',
    nt:'Novo: BES2 no telemóvel – por favor testa',np:'Para o BES2 funcionar no telemóvel, a app traz ela própria a interface USB necessária (WebHID) – o Chrome no telemóvel ainda não a suporta na maioria dos casos. Neste momento não tenho uma bicicleta BES2 para testar. Se tens uma: experimenta e diz-me se a ligação funciona – de preferência com modelo do telemóvel, ecrã e o registo, para',
    btn:'Transferir APK'},
  nl:{info:'Handleiding Android-app',t:'SelfBike voor Android',
    intro:'De app toont dezelfde website als de browser en brengt daarnaast de USB-verbinding voor beide systemen mee – ook voor oudere fietsen met BES2 (Kiox, Nyon, Intuvia). Nieuwe SelfBike-versies komen automatisch; een internetverbinding is nodig.',
    s1t:'1. Installeren',s1:'APK downloaden en openen. Android vraagt één keer of apps uit deze bron geïnstalleerd mogen worden. Waarschuwt Play Protect voor een onbekende app, tik dan op „Toch installeren”. Alleen Android – op de iPhone werkt het niet.',
    s2t:'2. Wat je nodig hebt',s2:'De meeste telefoons herkennen de fiets alleen met een OTG-adapter (USB-C-stekker naar USB-A-bus). Daarin komt de kabel die bij je fiets past. Voorbeelden bij Amazon:',
    otg:'OTG-adapter USB-C naar USB-A (voor beide systemen)',b2:'Kabel USB-A naar Micro-USB voor BES2 (Kiox, Nyon, Intuvia)',b3:'Kabel USB-A naar USB-C voor het Smart System (BES3)',
    noaff:'Geen affiliate-links – ik verdien er niets aan. Heb je dit al, gebruik het dan gewoon.',
    s3t:'3. Verbinden',s3:'Fiets aanzetten, telefoon → OTG-adapter → kabel → display of bedieningseenheid. App openen, je systeem kiezen en op „Verbinden” tikken. Android vraagt één keer of de app het USB-apparaat mag gebruiken.',
    nt:'Nieuw: BES2 op de telefoon – graag testen',np:'Om BES2 op de telefoon te laten werken, brengt de app de benodigde USB-interface (WebHID) zelf mee – Chrome op de telefoon kan dat meestal nog niet. Ik heb op dit moment geen BES2-fiets om te testen. Heb jij er een: probeer het en laat me weten of de verbinding lukt – het liefst met telefoonmodel, display en het logboek, naar',
    btn:'APK downloaden'},
  pl:{info:'Instrukcja aplikacji na Androida',t:'SelfBike na Androida',
    intro:'Aplikacja pokazuje tę samą stronę co przeglądarka i dodatkowo zapewnia połączenie USB dla obu systemów – także dla starszych rowerów z BES2 (Kiox, Nyon, Intuvia). Nowe wersje SelfBike przychodzą automatycznie; potrzebne jest połączenie z internetem.',
    s1t:'1. Instalacja',s1:'Pobierz i otwórz plik APK. Android raz zapyta, czy można instalować aplikacje z tego źródła. Jeśli Play Protect ostrzega przed nieznaną aplikacją, stuknij „Zainstaluj mimo to”. Tylko Android – na iPhonie to nie działa.',
    s2t:'2. Czego potrzebujesz',s2:'Większość telefonów wykrywa rower tylko z adapterem OTG (wtyk USB-C na gniazdo USB-A). Do niego podłączasz kabel pasujący do roweru. Przykłady na Amazonie:',
    otg:'Adapter OTG USB-C na USB-A (dla obu systemów)',b2:'Kabel USB-A na Micro-USB dla BES2 (Kiox, Nyon, Intuvia)',b3:'Kabel USB-A na USB-C dla Smart System (BES3)',
    noaff:'To nie są linki afiliacyjne – nic na nich nie zarabiam. Jeśli już to masz, po prostu użyj.',
    s3t:'3. Połączenie',s3:'Włącz rower, telefon → adapter OTG → kabel → wyświetlacz lub jednostka sterująca. Otwórz aplikację, wybierz system i stuknij „Połącz”. Android raz zapyta, czy aplikacja może korzystać z urządzenia USB.',
    nt:'Nowość: BES2 na telefonie – prośba o testy',np:'Aby BES2 działał na telefonie, aplikacja sama zapewnia potrzebny interfejs USB (WebHID) – Chrome na telefonie zwykle jeszcze tego nie potrafi. Nie mam teraz roweru BES2 do testów. Jeśli masz: wypróbuj i napisz, czy połączenie działa – najlepiej z modelem telefonu, wyświetlaczem i protokołem, na adres',
    btn:'Pobierz APK'},
  cs:{info:'Návod k aplikaci pro Android',t:'SelfBike pro Android',
    intro:'Aplikace zobrazuje stejný web jako prohlížeč a navíc přináší USB připojení pro oba systémy – i pro starší kola s BES2 (Kiox, Nyon, Intuvia). Nové verze SelfBike přicházejí automaticky; je potřeba připojení k internetu.',
    s1t:'1. Instalace',s1:'Stáhni a otevři APK. Android se jednou zeptá, zda smí instalovat aplikace z tohoto zdroje. Pokud Play Protect varuje před neznámou aplikací, klepni na „Přesto nainstalovat“. Jen Android – na iPhonu to nejde.',
    s2t:'2. Co potřebuješ',s2:'Většina telefonů rozpozná kolo jen s OTG adaptérem (konektor USB-C na zásuvku USB-A). Do něj se zapojí kabel, který pasuje ke tvému kolu. Příklady na Amazonu:',
    otg:'OTG adaptér USB-C na USB-A (pro oba systémy)',b2:'Kabel USB-A na Micro-USB pro BES2 (Kiox, Nyon, Intuvia)',b3:'Kabel USB-A na USB-C pro Smart System (BES3)',
    noaff:'Žádné affiliate odkazy – nic na tom nevydělávám. Kdo to už má, použije prostě své.',
    s3t:'3. Připojení',s3:'Zapni kolo, telefon → OTG adaptér → kabel → displej nebo ovládací jednotka. Otevři aplikaci, vyber svůj systém a klepni na „Připojit“. Android se jednou zeptá, zda aplikace smí používat USB zařízení.',
    nt:'Novinka: BES2 na telefonu – prosím otestuj',np:'Aby BES2 fungoval na telefonu, přináší aplikace potřebné USB rozhraní (WebHID) sama – Chrome v telefonu to většinou ještě neumí. Momentálně nemám kolo s BES2 na testování. Pokud ho máš: vyzkoušej to a napiš mi, zda se připojení podaří – nejlépe s modelem telefonu, displejem a protokolem, na',
    btn:'Stáhnout APK'},
  da:{info:'Vejledning til Android-appen',t:'SelfBike til Android',
    intro:'Appen viser den samme hjemmeside som browseren og har desuden USB-forbindelsen til begge systemer med – også til ældre cykler med BES2 (Kiox, Nyon, Intuvia). Nye SelfBike-versioner kommer automatisk; der skal være internetforbindelse.',
    s1t:'1. Installér',s1:'Download og åbn APK-filen. Android spørger én gang, om apps fra denne kilde må installeres. Advarer Play Protect om en ukendt app, så tryk „Installer alligevel“. Kun Android – på iPhone virker det ikke.',
    s2t:'2. Det skal du bruge',s2:'De fleste telefoner genkender kun cyklen med en OTG-adapter (USB-C-stik til USB-A-bøsning). I den sætter du kablet, der passer til din cykel. Eksempler på Amazon:',
    otg:'OTG-adapter USB-C til USB-A (til begge systemer)',b2:'Kabel USB-A til Micro-USB til BES2 (Kiox, Nyon, Intuvia)',b3:'Kabel USB-A til USB-C til Smart System (BES3)',
    noaff:'Ingen affiliate-links – jeg tjener ikke noget på dem. Har du det allerede, så brug bare det.',
    s3t:'3. Forbind',s3:'Tænd cyklen, telefon → OTG-adapter → kabel → display eller betjeningsenhed. Åbn appen, vælg dit system og tryk „Forbind“. Android spørger én gang, om appen må bruge USB-enheden.',
    nt:'Nyt: BES2 på telefonen – test gerne',np:'For at BES2 virker på telefonen, har appen selv den nødvendige USB-grænseflade (WebHID) med – Chrome på telefonen kan det som regel ikke endnu. Jeg har ingen BES2-cykel at teste med lige nu. Har du en: prøv det og skriv, om forbindelsen virker – helst med telefonmodel, display og loggen, til',
    btn:'Download APK'},
  sv:{info:'Guide till Android-appen',t:'SelfBike för Android',
    intro:'Appen visar samma webbplats som webbläsaren och har dessutom USB-anslutningen för båda systemen – även för äldre cyklar med BES2 (Kiox, Nyon, Intuvia). Nya SelfBike-versioner kommer automatiskt; en internetanslutning behövs.',
    s1t:'1. Installera',s1:'Ladda ner och öppna APK-filen. Android frågar en gång om appar från den här källan får installeras. Varnar Play Protect för en okänd app, tryck på ”Installera ändå”. Endast Android – på iPhone fungerar det inte.',
    s2t:'2. Det här behöver du',s2:'De flesta telefoner känner bara igen cykeln med en OTG-adapter (USB-C-kontakt till USB-A-uttag). I den sätter du kabeln som passar din cykel. Exempel på Amazon:',
    otg:'OTG-adapter USB-C till USB-A (för båda systemen)',b2:'Kabel USB-A till Micro-USB för BES2 (Kiox, Nyon, Intuvia)',b3:'Kabel USB-A till USB-C för Smart System (BES3)',
    noaff:'Inga affiliatelänkar – jag tjänar inget på dem. Har du redan sådant, använd det.',
    s3t:'3. Anslut',s3:'Slå på cykeln, telefon → OTG-adapter → kabel → display eller styrenhet. Öppna appen, välj ditt system och tryck på ”Anslut”. Android frågar en gång om appen får använda USB-enheten.',
    nt:'Nytt: BES2 i telefonen – testa gärna',np:'För att BES2 ska fungera i telefonen har appen själv med det USB-gränssnitt som behövs (WebHID) – Chrome i telefonen klarar det oftast inte än. Jag har ingen BES2-cykel att testa med just nu. Har du en: prova och skriv om anslutningen fungerar – helst med telefonmodell, display och loggen, till',
    btn:'Ladda ner APK'},
  fi:{info:'Android-sovelluksen ohje',t:'SelfBike Androidille',
    intro:'Sovellus näyttää saman sivuston kuin selain ja tuo lisäksi USB-yhteyden molemmille järjestelmille – myös vanhemmille BES2-pyörille (Kiox, Nyon, Intuvia). Uudet SelfBike-versiot tulevat automaattisesti; internetyhteys tarvitaan.',
    s1t:'1. Asennus',s1:'Lataa ja avaa APK. Android kysyy kerran, saako tästä lähteestä asentaa sovelluksia. Jos Play Protect varoittaa tuntemattomasta sovelluksesta, napauta ”Asenna silti”. Vain Android – iPhonessa tämä ei toimi.',
    s2t:'2. Mitä tarvitset',s2:'Useimmat puhelimet tunnistavat pyörän vain OTG-sovittimella (USB-C-pistoke USB-A-liitäntään). Siihen kytketään pyörääsi sopiva kaapeli. Esimerkkejä Amazonissa:',
    otg:'OTG-sovitin USB-C – USB-A (molemmille järjestelmille)',b2:'Kaapeli USB-A – Micro-USB BES2:lle (Kiox, Nyon, Intuvia)',b3:'Kaapeli USB-A – USB-C Smart Systemille (BES3)',
    noaff:'Ei kumppanilinkkejä – en ansaitse niistä mitään. Jos sinulla on nämä jo, käytä niitä.',
    s3t:'3. Yhdistäminen',s3:'Kytke pyörä päälle, puhelin → OTG-sovitin → kaapeli → näyttö tai ohjausyksikkö. Avaa sovellus, valitse järjestelmäsi ja napauta ”Yhdistä”. Android kysyy kerran, saako sovellus käyttää USB-laitetta.',
    nt:'Uutta: BES2 puhelimessa – testaa, kiitos',np:'Jotta BES2 toimisi puhelimessa, sovellus tuo itse tarvittavan USB-rajapinnan (WebHID) – puhelimen Chrome ei yleensä vielä osaa sitä. Minulla ei ole juuri nyt BES2-pyörää testattavaksi. Jos sinulla on: kokeile ja kerro, toimiiko yhteys – mieluiten puhelinmallin, näytön ja lokin kanssa, osoitteeseen',
    btn:'Lataa APK'},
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
    `<div class="new"><h4>${escH(x.nt)}</h4><p>${escH(x.np)} <a href="mailto:info@selfcoder.de?subject=SelfBike%20App%20BES2%20Test">info@selfcoder.de</a>.</p></div>` +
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
  $('apkInfo').onclick = () => { $('apkModal').classList.add('open'); const b = $('apkBody'); if (b) b.scrollTop = 0; };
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
