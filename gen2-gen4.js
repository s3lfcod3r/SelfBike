// Seiten-Logik der BES2-Seite (früher inline in gen2-gen4.html; ausgelagert wegen CSP – Änderungen HIER, nicht im HTML).
import { LANGS, t, setLang, detectLang, applyStatic, fmtDateTime } from './lib/i18n.js';
import { VERSION, CHANGELOG_URL } from './lib/version.js';
import { showConnectHint } from './lib/connect-hint.js';
import { meldung } from './lib/bes2-meldungen.js';
window.__sbver=VERSION; // Version für den Listen-Beitrag (contribute.js)
(function(){
  const DECODE_WORKER='https://bike-decode.s3lfcod3r.workers.dev';
  const el=id=>document.getElementById(id);
  // Demo-Datenpfad: liefert Rohwerte für die Einstellungen ohne echtes Rad, damit der Demo alles zeigt
  const DEMO_RAW={
    M0113:[1], M0211:[1,1], M0301:[2],                 // Licht: möglich, auto an, von Hand erlaubt, 12 V
    M0225:[2],                                          // Schaltung: Start-Gang 2
    M0217:[...'4711347'].map(c=>c.charCodeAt(0)).concat(Array(24).fill(0)), // Schlüsselnummer Akkuschloss (31 Byte, Rest 0)
    M0280:[0,30],                                       // Licht-Leistung 3,0 W (Rohwert ÷ 10)
    M01a8:[1], M0266:[0],                               // Power Port (12 V) an, kein ABS
    M0125:[1],                                          // Schiebehilfe an
    M024d:[26,6,1,0x00,0x2d,0xc6,0xc0],                 // Service fällig: 01.06.2026, bei 3000 km
    D024d:[0,5], D024f:[0,2], D024b:[0], D024a:[0], D024c:[80], D0250:[30], D0251:[50], D0243:[2], D0244:[2], D0252:[0], D0253:[0] // Anzeige
  };
  const DEMO_API={
    async readFieldRaw(tk,did){ const v=DEMO_RAW[tk+did]; if(!v) throw new Error('im Demo nicht vorhanden'); return v.slice(); },
    async writeField(tk,did,pos,bytes){ const k=tk+did, buf=(DEMO_RAW[k]||[]).slice(); for(let i=0;i<bytes.length;i++){ if(pos+i<buf.length) buf[pos+i]=bytes[i]&0xff; } DEMO_RAW[k]=buf; return {before:buf,after:buf}; },
    async writeFieldMulti(tk,did,patches){ const k=tk+did, buf=(DEMO_RAW[k]||[]).slice(); for(const p of (patches||[])){ const bs=p.bytes||[]; for(let i=0;i<bs.length;i++){ if((p.pos|0)+i<buf.length) buf[(p.pos|0)+i]=bs[i]&0xff; } } DEMO_RAW[k]=buf; return {before:buf,after:buf}; },
    async restoreField(tk,did,bytes){ DEMO_RAW[tk+did]=Array.from(bytes).map(x=>x&0xff); return {after:DEMO_RAW[tk+did]}; },
    async logServiceDone(){ await new Promise(r=>setTimeout(r,500)); return {ok:true, odoKm:2140, date:new Date().toLocaleDateString('de-DE')}; },
    async resetRideStatistics(){ await new Promise(r=>setTimeout(r,500)); return {ok:true, odoKept:true}; },
    async readDTC(){ return { M:[], A:[], D:[] }; },
    async clearFaults(){ return ['Demo: nichts zu löschen']; }
  };
  const api=()=>((window.__model&&window.__model.__demo)?DEMO_API:(window.__bikeWrite||{}));
  // --- Mehrsprachigkeit: Smart-Übersetzungen (lib/i18n.js) + BES2-eigene Wörter ---
  const L=(de,en,fr,it,es,pt,nl,pl,cs,da,sv,fi,hu)=>({de,en,fr,it,es,pt,nl,pl,cs,da,sv,fi,hu});
  const BES={
    "sub":L("BES2","BES2","BES2","BES2","BES2","BES2","BES2","BES2","BES2","BES2","BES2","BES2","BES2"),
    "chgModel":L("Modell","Model","Modèle","Modello","Modelo","Modelo","Model","Model","Model","Model","Modell","Malli","Modell"),
    "chgBuilt":L("Baudatum","Build date","Date de fabrication","Data di produzione","Fecha de fabricación","Data de fabrico","Bouwdatum","Data produkcji","Datum výroby","Byggedato","Tillverkningsdatum","Valmistuspäivä","Gyártási dátum"),
    "chgEnergy":L("Abgegebene Energie","Energy delivered","Énergie fournie","Energia erogata","Energía suministrada","Energia fornecida","Geleverde energie","Dostarczona energia","Dodaná energie","Leveret energi","Levererad energi","Luovutettu energia","Leadott energia"),
    "chgNote":L("Nur sichtbar, wenn ein Fast Charger angesteckt war.","Only shown when a Fast Charger was plugged in.","Visible uniquement si un Fast Charger était branché.","Visibile solo se era collegato un Fast Charger.","Solo visible si había un Fast Charger conectado.","Só visível se um Fast Charger estava ligado.","Alleen zichtbaar als er een Fast Charger was aangesloten.","Widoczne tylko, gdy podłączono Fast Charger.","Zobrazí se jen, když byl připojen Fast Charger.","Vises kun, når en Fast Charger var tilsluttet.","Visas bara när en Fast Charger var ansluten.","Näkyy vain, kun Fast Charger oli kytkettynä.","Csak akkor látható, ha Fast Charger volt csatlakoztatva."),
    "pdf.overview":L("Übersicht","Overview","Aperçu","Panoramica","Resumen","Visão geral","Overzicht","Przegląd","Přehled","Oversigt","Översikt","Yleiskatsaus","Áttekintés"),
    "pdf.info":L("E-Bike-Informationen","eBike information","Informations eBike","Informazioni eBike","Información de la eBike","Informações da eBike","eBike-informatie","Informacje o eBike","Informace o eBike","eBike-information","eBike-information","eBike-tiedot","eBike-információk"),
    "pdf.byMode":L("Fahrstrecke nach Modus","Distance by mode","Distance par mode","Distanza per modalità","Distancia por modo","Distância por modo","Afstand per modus","Dystans według trybu","Vzdálenost podle režimu","Distance pr. tilstand","Sträcka per läge","Matka tilan mukaan","Táv mód szerint"),
    "pdf.components":L("Komponenten","Components","Composants","Componenti","Componentes","Componentes","Componenten","Komponenty","Komponenty","Komponenter","Komponenter","Komponentit","Alkatrészek"),
    "pdf.distance":L("Gesamtstrecke","Total distance","Distance totale","Distanza totale","Distancia total","Distância total","Totale afstand","Całkowity dystans","Celková vzdálenost","Samlet distance","Total sträcka","Kokonaismatka","Teljes táv"),
    "pdf.swMotor":L("Software (Motor)","Software (motor)","Logiciel (moteur)","Software (motore)","Software (motor)","Software (motor)","Software (motor)","Oprogramowanie (silnik)","Software (motor)","Software (motor)","Programvara (motor)","Ohjelmisto (moottori)","Szoftver (motor)"),
    "pdf.manip":L("Manipulation","Tampering","Manipulation","Manomissione","Manipulación","Manipulação","Manipulatie","Manipulacja","Manipulace","Manipulation","Manipulation","Peukalointi","Manipuláció"),
    "pdf.manipNo":L("keine erkannt","none detected","aucune détectée","nessuna rilevata","no detectada","nenhuma detetada","geen gedetecteerd","nie wykryto","nezjištěna","ingen registreret","ingen upptäckt","ei havaittu","nincs észlelve"),
    "pdf.manipYes":L("erkannt","detected","détectée","rilevata","detectada","detetada","gedetecteerd","wykryto","zjištěna","registreret","upptäckt","havaittu","észlelve"),
    "pdf.faultsTile":L("Fehlerspeicher","Fault memory","Mémoire de défauts","Memoria errori","Memoria de fallos","Memória de falhas","Foutgeheugen","Pamięć błędów","Paměť závad","Fejlhukommelse","Felminne","Vikamuisti","Hibatár"),
    "pdf.faultsNone":L("keine Fehler","no faults","aucun défaut","nessun errore","sin fallos","sem falhas","geen fouten","brak błędów","žádné závady","ingen fejl","inga fel","ei vikoja","nincs hiba"),
    "pdf.faultsN":L("{n} Fehler","{n} faults","{n} défauts","{n} errori","{n} fallos","{n} falhas","{n} fouten","{n} błędów","{n} závad","{n} fejl","{n} fel","{n} vikaa","{n} hiba"),
    "pdf.prodMotor":L("Produktlinie / Motor","Product line / motor","Gamme / moteur","Linea di prodotto / motore","Línea de producto / motor","Linha de produto / motor","Productlijn / motor","Linia produktu / silnik","Produktová řada / motor","Produktlinje / motor","Produktlinje / motor","Tuotelinja / moottori","Termékvonal / motor"),
    "pdf.bike":L("Fahrrad","Bike","Vélo","Bici","Bicicleta","Bicicleta","Fiets","Rower","Kolo","Cykel","Cykel","Pyörä","Kerékpár"),
    "pdf.maxAssist":L("Max. Unterstützung","Max. assistance","Assistance max.","Assistenza max.","Asistencia máx.","Assistência máx.","Max. ondersteuning","Maks. wspomaganie","Max. podpora","Maks. understøttelse","Max. assistans","Enimmäisavustus","Max. támogatás"),
    "pdf.motorYear":L("Motor Baujahr","Motor year","Année du moteur","Anno del motore","Año del motor","Ano do motor","Bouwjaar motor","Rok silnika","Rok výroby motoru","Motorårgang","Motorårsmodell","Moottorin vuosimalli","Motor gyártási éve"),
    "pdf.wheelCirc":L("Laufrad-Umfang","Wheel circumference","Circonférence de roue","Circonferenza ruota","Circunferencia de la rueda","Circunferência da roda","Wielomtrek","Obwód koła","Obvod kola","Hjulomkreds","Hjulomkrets","Pyörän ympärysmitta","Kerékkerület"),
    "pdf.motorRt":L("Motor-Laufzeit","Motor runtime","Temps de fonctionnement moteur","Ore di funzionamento motore","Horas de funcionamiento del motor","Tempo de funcionamento do motor","Looptijd motor","Czas pracy silnika","Doba provozu motoru","Motordriftstid","Motorns drifttid","Moottorin käyttöaika","Motor üzemideje"),
    "pdf.sysRt":L("System-Laufzeit","System runtime","Temps de fonctionnement système","Ore di funzionamento sistema","Horas de funcionamiento del sistema","Tempo de funcionamento do sistema","Looptijd systeem","Czas pracy systemu","Doba provozu systému","Systemdriftstid","Systemets drifttid","Järjestelmän käyttöaika","Rendszer üzemideje"),
    "pdf.code":L("Code","Code","Code","Codice","Código","Código","Code","Kod","Kód","Kode","Kod","Koodi","Kód"),
    "pdf.capacity":L("Kapazität","Capacity","Capacité","Capacità","Capacidad","Capacidade","Capaciteit","Pojemność","Kapacita","Kapacitet","Kapacitet","Kapasiteetti","Kapacitás"),
    "pdf.cycles":L("Ladezyklen","Charge cycles","Cycles de charge","Cicli di carica","Ciclos de carga","Ciclos de carga","Laadcycli","Cykle ładowania","Nabíjecí cykly","Opladningscyklusser","Laddningscykler","Latausjaksot","Töltési ciklusok"),
    "pdf.svcAt":L("bei {v} km","at {v} km","à {v} km","a {v} km","a {v} km","a {v} km","bij {v} km","przy {v} km","při {v} km","ved {v} km","vid {v} km","{v} km:n kohdalla","{v} km-nél"),
    "pdf.svcUnset":L("nicht gesetzt","not set","non défini","non impostato","no establecido","não definido","niet ingesteld","nie ustawiono","nenastaveno","ikke angivet","ej inställt","ei asetettu","nincs beállítva"),
    "pdf.notRead":L("nicht gelesen","not read","non lu","non letto","no leído","não lido","niet gelezen","nie odczytano","nenačteno","ikke aflæst","ej avläst","ei luettu","nincs kiolvasva"),
    "pdf.faultsOk":L("keine Fehler gespeichert","no faults stored","aucun défaut enregistré","nessun errore memorizzato","sin fallos almacenados","nenhuma falha armazenada","geen fouten opgeslagen","brak zapisanych błędów","žádné uložené závady","ingen fejl gemt","inga fel lagrade","ei tallennettuja vikoja","nincs tárolt hiba"),
    "pdf.active":L("aktiv","active","actif","attivo","activo","ativo","actief","aktywny","aktivní","aktiv","aktiv","aktiivinen","aktív"),
    "pdf.stored":L("gespeichert","stored","enregistré","memorizzato","almacenado","armazenado","opgeslagen","zapisany","uloženo","gemt","lagrat","tallennettu","tárolva"),
    "pdf.faultWord":L("Fehler","Fault","Défaut","Errore","Fallo","Falha","Fout","Błąd","Závada","Fejl","Fel","Vika","Hiba"),
    "pdf.noModeData":L("keine Modus-Daten","no mode data","aucune donnée de mode","nessun dato modalità","sin datos de modo","sem dados de modo","geen modusgegevens","brak danych o trybie","žádná data režimu","ingen tilstandsdata","inga lägesdata","ei tilatietoja","nincs módadat"),
    "pdf.created":L("Erstellt","Created","Créé le","Creato il","Creado","Criado","Aangemaakt","Utworzono","Vytvořeno","Oprettet","Skapad","Luotu","Készült"),
    "pdf.note":L("Für diesen Bericht hat SelfBike die Werte per USB nur ausgelesen, nichts verändert. Werte wie vom E-Bike-System gemeldet. Der Bericht ersetzt keine mechanische Prüfung oder Wartung.","For this report, SelfBike only read the values via USB and changed nothing. Values as reported by the e-bike system. The report does not replace a mechanical inspection or service.","Pour ce rapport, SelfBike a uniquement lu les valeurs via USB, sans rien modifier. Valeurs telles que signalées par le système eBike. Ce rapport ne remplace pas un contrôle mécanique ni un entretien.","Per questo rapporto SelfBike ha solo letto i valori via USB, senza modificare nulla. Valori come segnalati dal sistema eBike. Il rapporto non sostituisce un controllo meccanico o la manutenzione.","Para este informe, SelfBike solo leyó los valores por USB y no modificó nada. Valores según los indica el sistema de la eBike. El informe no sustituye una inspección mecánica ni un mantenimiento.","Para este relatório, o SelfBike apenas leu os valores via USB e não alterou nada. Valores conforme indicados pelo sistema da eBike. O relatório não substitui uma inspeção mecânica nem a manutenção.","Voor dit rapport heeft SelfBike de waarden alleen via USB uitgelezen en niets gewijzigd. Waarden zoals gemeld door het eBike-systeem. Het rapport vervangt geen mechanische inspectie of onderhoud.","Na potrzeby tego raportu SelfBike tylko odczytał wartości przez USB i niczego nie zmienił. Wartości zgodnie ze wskazaniami systemu eBike. Raport nie zastępuje przeglądu mechanicznego ani serwisu.","Pro tuto zprávu SelfBike hodnoty pouze načetl přes USB a nic nezměnil. Hodnoty dle hlášení systému eBike. Zpráva nenahrazuje mechanickou kontrolu ani servis.","Til denne rapport har SelfBike kun aflæst værdierne via USB og ikke ændret noget. Værdier som rapporteret af eBike-systemet. Rapporten erstatter ikke et mekanisk eftersyn eller service.","För den här rapporten har SelfBike endast läst av värdena via USB och inte ändrat något. Värden enligt eBike-systemets rapportering. Rapporten ersätter inte en mekanisk kontroll eller service.","Tätä raporttia varten SelfBike vain luki arvot USB:n kautta eikä muuttanut mitään. Arvot eBike-järjestelmän ilmoittamina. Raportti ei korvaa mekaanista tarkastusta tai huoltoa.","Ehhez a jelentéshez a SelfBike az értékeket USB-n keresztül csak kiolvasta, semmit nem módosított. Az értékek úgy, ahogy az e-bike-rendszer jelenti őket. A jelentés nem helyettesíti a mechanikai vizsgálatot vagy karbantartást."),
    "temp":L("Temperatur","Temperature","Température","Temperatura","Temperatura","Temperatura","Temperatuur","Temperatura","Teplota","Temperatur","Temperatur","Lämpötila","Hőmérséklet"),
    "akkuDetail":L("Akku im Detail","Battery in detail","Batterie en détail","Batteria in dettaglio","Batería en detalle","Bateria em detalhe","Accu in detail","Akumulator szczegółowo","Baterie podrobně","Batteri i detaljer","Batteri i detalj","Akku yksityiskohtaisesti","Akkumulátor részletesen"),
    "akkuDetailSub":L("Spannung, Zellen, Ladezyklen","Voltage, cells, charge cycles","Tension, cellules, cycles","Tensione, celle, cicli","Tensión, celdas, ciclos","Tensão, células, ciclos","Spanning, cellen, laadcycli","Napięcie, ogniwa, cykle","Napětí, články, cykly","Spænding, celler, cyklusser","Spänning, celler, cykler","Jännite, kennot, lataussyklit","Feszültség, cellák, töltési ciklusok"),
    "statsTitle":L("Fahr-Statistik","Ride statistics","Statistiques","Statistiche","Estadísticas","Estatísticas","Ritstatistiek","Statystyki jazdy","Statistika jízdy","Køre­statistik","Körstatistik","Ajotilastot","Menetstatisztika"),
    "statsSub":L("Strecke pro Modus","Distance per mode","Distance par mode","Distanza per modalità","Distancia por modo","Distância por modo","Afstand per modus","Dystans na tryb","Vzdálenost na režim","Distance pr. tilstand","Sträcka per läge","Matka tilaa kohti","Táv módonként"),
    "antriebSub":L("Motor, Rahmen, Unterstützung","Motor, frame, assistance","Moteur, cadre, assistance","Motore, telaio, assistenza","Motor, cuadro, asistencia","Motor, quadro, assistência","Motor, frame, ondersteuning","Silnik, rama, wspomaganie","Motor, rám, podpora","Motor, stel, hjælp","Motor, ram, hjälp","Moottori, runko, avustus","Motor, váz, támogatás"),
    "faultsSub":L("Fehlerspeicher","Fault memory","Mémoire de défauts","Memoria errori","Memoria de fallos","Memória de falhas","Foutgeheugen","Pamięć błędów","Paměť závad","Fejlhukommelse","Felminne","Vikamuisti","Hibatár"),
    "minCell":L("min. Zelle","min. cell","cellule min.","cella min.","celda mín.","célula mín.","min. cel","min. ogniwo","min. článek","min. celle","min. cell","min. kenno","min. cella"),
    "noSoc":L("Akku meldet keinen Ladestand","Battery reports no charge level","La batterie n’indique pas sa charge","La batteria non comunica la carica","La batería no indica la carga","A bateria não indica a carga","Accu meldt geen laadniveau","Akumulator nie podaje poziomu naładowania","Baterie nehlásí stav nabití","Batteriet melder ingen ladestand","Batteriet anger ingen laddnivå","Akku ei ilmoita varaustasoa","Az akkumulátor nem jelzi a töltöttséget"),
    "maxCell":L("max. Zelle","max. cell","cellule max.","cella max.","celda máx.","célula máx.","max. cel","maks. ogniwo","max. článek","max. celle","max. cell","maks. kenno","max. cella"),
    "frame":L("Rahmen/Typ","Frame/type","Cadre/type","Telaio/tipo","Cuadro/tipo","Quadro/tipo","Frame/type","Rama/typ","Rám/typ","Stel/type","Ram/typ","Runko/tyyppi","Váz/típus"),
    "modelId":L("Modell-ID","Model ID","ID du modèle","ID modello","ID de modelo","ID do modelo","Model-ID","ID modelu","ID modelu","Model-ID","Modell-ID","Mallitunnus","Modell-azonosító"),
    "motorNr":L("Motor-Nr.","Motor no.","N° moteur","N. motore","N.º motor","N.º motor","Motornr.","Nr silnika","Č. motoru","Motornr.","Motornr.","Moottorinro","Motorszám"),
    "modeOff":L("Ohne Unterstützung","Without assistance","Sans assistance","Senza assistenza","Sin asistencia","Sem assistência","Zonder ondersteuning","Bez wspomagania","Bez podpory","Uden hjælp","Utan hjälp","Ilman avustusta","Támogatás nélkül"),
    "modeUser":L("Eigener Modus {n}","Custom mode {n}","Mode perso {n}","Modalità personalizzata {n}","Modo propio {n}","Modo próprio {n}","Eigen modus {n}","Własny tryb {n}","Vlastní režim {n}","Egen tilstand {n}","Eget läge {n}","Oma tila {n}","Egyéni mód {n}"),
    "saveProto":L("Protokoll speichern","Save report","Enregistrer le rapport","Salva rapporto","Guardar informe","Guardar relatório","Rapport opslaan","Zapisz raport","Uložit protokol","Gem rapport","Spara rapport","Tallenna raportti","Jelentés mentése"),
    "reading":L("E-Bike wird ausgelesen …","Reading e-bike …","Lecture du vélo …","Lettura e-bike …","Leyendo e-bike …","A ler e-bike …","E-bike wordt uitgelezen …","Odczyt e-bike …","Načítání e-bike …","Læser e-bike …","Läser e-bike …","Luetaan e-bikeä …","eBike kiolvasása …"),
    "deepScan":L("Vollscan — alle Bereiche abfragen (gründlich, dauert länger)","Full scan — query all areas (thorough, takes longer)","Scan complet — interroger toutes les zones (approfondi, plus long)","Scansione completa — interroga tutte le aree (approfondita, più lenta)","Escaneo completo — consultar todas las áreas (exhaustivo, tarda más)","Leitura completa — consultar todas as áreas (minuciosa, demora mais)","Volledige scan — alle gebieden opvragen (grondig, duurt langer)","Pełny skan — odpytaj wszystkie obszary (dokładny, trwa dłużej)","Úplný sken — dotázat se všech oblastí (důkladné, trvá déle)","Fuld scanning — forespørg alle områder (grundig, tager længere)","Fullständig skanning — fråga alla områden (grundlig, tar längre)","Täysi skannaus — kysele kaikki alueet (perusteellinen, kestää kauemmin)","Teljes vizsgálat — minden terület lekérdezése (alapos, tovább tart)"),
    "back":L("← Auswahl","← Back","← Retour","← Indietro","← Volver","← Voltar","← Terug","← Wstecz","← Zpět","← Tilbage","← Tillbaka","← Takaisin","← Választás"),
    "betaFoot":L("deine Daten bleiben im Browser.","your data stays in the browser.","tes données restent dans le navigateur.","i tuoi dati restano nel browser.","tus datos se quedan en el navegador.","os teus dados ficam no navegador.","je gegevens blijven in de browser.","Twoje dane zostają w przeglądarce.","tvá data zůstávají v prohlížeči.","dine data bliver i browseren.","dina data stannar i webbläsaren.","tietosi pysyvät selaimessa.","az adataid a böngészőben maradnak."),
    "helpLink":L("Verbindung klappt nicht? → Hilfe & FAQ","Connection not working? → Help & FAQ","La connexion ne marche pas ? → Aide & FAQ","La connessione non funziona? → Aiuto & FAQ","¿La conexión no funciona? → Ayuda & FAQ","A ligação não funciona? → Ajuda & FAQ","Verbinding lukt niet? → Help & FAQ","Połączenie nie działa? → Pomoc & FAQ","Připojení nefunguje? → Nápověda & FAQ","Virker forbindelsen ikke? → Hjælp & FAQ","Funkar inte anslutningen? → Hjälp & FAQ","Eikö yhteys toimi? → Ohje & FAQ","Nem sikerül a csatlakozás? → Súgó és GYIK"),
    "pcHint":L("Am PC/Laptop mit Chrome oder Edge – oder am Android-Handy mit der SelfBike-App (APK) über einen OTG-Adapter. Vor dem Auslesen: Kiox/Nyon aus → 15 Sek. → ein. Nur Lesen & sichere Einstellungen, kein Tuning.","On a PC/laptop with Chrome or Edge – or on an Android phone with the SelfBike app (APK) via an OTG adapter. Before reading: Kiox/Nyon off → 15 s → on. Reading & safe settings only, no tuning.","Sur PC/portable avec Chrome ou Edge – ou sur un téléphone Android avec l’appli SelfBike (APK) via un adaptateur OTG. Avant la lecture : Kiox/Nyon éteint → 15 s → allumé. Lecture et réglages sûrs uniquement, pas de tuning.","Su PC/laptop con Chrome o Edge – oppure su uno smartphone Android con l’app SelfBike (APK) tramite un adattatore OTG. Prima della lettura: Kiox/Nyon off → 15 s → on. Solo lettura e impostazioni sicure, niente tuning.","En PC/portátil con Chrome o Edge – o en un móvil Android con la app SelfBike (APK) mediante un adaptador OTG. Antes de leer: Kiox/Nyon apagado → 15 s → encendido. Solo lectura y ajustes seguros, sin tuning.","Em PC/portátil com Chrome ou Edge – ou num telemóvel Android com a app SelfBike (APK) através de um adaptador OTG. Antes de ler: Kiox/Nyon desligado → 15 s → ligado. Apenas leitura e definições seguras, sem tuning.","Op pc/laptop met Chrome of Edge – of op een Android-telefoon met de SelfBike-app (APK) via een OTG-adapter. Voor het uitlezen: Kiox/Nyon uit → 15 s → aan. Alleen lezen en veilige instellingen, geen tuning.","Na PC/laptopie z Chrome lub Edge – albo na telefonie z Androidem w aplikacji SelfBike (APK) przez adapter OTG. Przed odczytem: Kiox/Nyon wył. → 15 s → wł. Tylko odczyt i bezpieczne ustawienia, bez tuningu.","Na PC/notebooku s Chrome nebo Edge – nebo na telefonu s Androidem v aplikaci SelfBike (APK) přes OTG adaptér. Před čtením: Kiox/Nyon vyp → 15 s → zap. Jen čtení a bezpečná nastavení, žádný tuning.","På pc/laptop med Chrome eller Edge – eller på en Android-telefon med SelfBike-appen (APK) via en OTG-adapter. Før aflæsning: Kiox/Nyon slukket → 15 s → tændt. Kun læsning og sikre indstillinger, ingen tuning.","På dator/laptop med Chrome eller Edge – eller på en Android-telefon med SelfBike-appen (APK) via en OTG-adapter. Före avläsning: Kiox/Nyon av → 15 s → på. Endast läsning och säkra inställningar, ingen trimning.","Tietokoneella/läppärillä Chromella tai Edgellä – tai Android-puhelimella SelfBike-sovelluksella (APK) OTG-sovittimen kautta. Ennen lukemista: Kiox/Nyon pois → 15 s → päälle. Vain luku ja turvalliset asetukset, ei virittelyä.","PC-n/laptopon Chrome-mal vagy Edge-dzsel – vagy Android-telefonon a SelfBike-appal (APK) egy OTG-adapteren keresztül. Olvasás előtt: Kiox/Nyon ki → 15 mp → be. Csak olvasás és biztonságos beállítások, semmi tuning."),
    "statsNote":L("„Ohne Unterstützung\" = alles über 25 km/h und ohne aktiven Motor — zählt nach tatsächlicher Unterstützung, nicht nach eingestelltem Modus.","\"Without assistance\" = everything above 25 km/h and without active motor — counted by actual assistance, not by the selected mode.","« Sans assistance » = tout au-dessus de 25 km/h et sans moteur actif — compté selon l’assistance réelle, pas selon le mode choisi.","\"Senza assistenza\" = tutto oltre 25 km/h e senza motore attivo — conteggiato in base all’assistenza effettiva, non alla modalità impostata.","\"Sin asistencia\" = todo por encima de 25 km/h y sin motor activo — se cuenta por la asistencia real, no por el modo seleccionado.","\"Sem assistência\" = tudo acima de 25 km/h e sem motor ativo — contado pela assistência real, não pelo modo selecionado.","\"Zonder ondersteuning\" = alles boven 25 km/h en zonder actieve motor — geteld op werkelijke ondersteuning, niet op de ingestelde modus.","„Bez wspomagania\" = wszystko powyżej 25 km/h i bez aktywnego silnika — liczone wg rzeczywistego wspomagania, nie wg wybranego trybu.","„Bez podpory\" = vše nad 25 km/h a bez aktivního motoru — počítá se podle skutečné podpory, ne podle nastaveného režimu.","\"Uden hjælp\" = alt over 25 km/h og uden aktiv motor — tælles efter faktisk hjælp, ikke efter den valgte tilstand.","\"Utan hjälp\" = allt över 25 km/h och utan aktiv motor — räknas efter faktisk hjälp, inte efter valt läge.","\"Ilman avustusta\" = kaikki yli 25 km/h ja ilman aktiivista moottoria — lasketaan todellisen avustuksen mukaan, ei valitun tilan mukaan.","„Támogatás nélkül\" = minden 25 km/h felett és aktív motor nélkül — a tényleges támogatás szerint számolva, nem a beállított mód szerint."),
    "demoFehler":L("Im Demo-Modus nicht verfügbar. Am echten Rad stehen hier gespeicherte Fehler aus Motor und Akku in Klartext.","Not available in demo mode. On a real bike, stored faults from motor and battery appear here in plain text.","Non disponible en mode démo. Sur un vélo réel, les défauts enregistrés du moteur et de la batterie apparaissent ici en clair.","Non disponibile in modalità demo. Su una bici reale, qui compaiono gli errori memorizzati di motore e batteria in chiaro.","No disponible en modo demo. En una bici real, aquí aparecen los fallos guardados del motor y la batería en texto claro.","Não disponível no modo demo. Numa bicicleta real, aparecem aqui as falhas guardadas do motor e da bateria em texto claro.","Niet beschikbaar in demomodus. Op een echte fiets staan hier opgeslagen fouten van motor en accu in gewone taal.","Niedostępne w trybie demo. Na prawdziwym rowerze pojawią się tu zapisane błędy silnika i akumulatora otwartym tekstem.","Není k dispozici v režimu demo. Na skutečném kole se zde zobrazí uložené závady motoru a baterie v čitelné podobě.","Ikke tilgængelig i demotilstand. På en rigtig cykel vises gemte fejl fra motor og batteri her i klartekst.","Inte tillgängligt i demoläge. På en riktig cykel visas sparade fel från motor och batteri här i klartext.","Ei käytettävissä demotilassa. Oikeassa pyörässä tässä näkyvät moottorin ja akun tallennetut viat selkokielellä.","Demó módban nem elérhető. Valódi kerékpáron itt a motor és az akkumulátor tárolt hibái jelennek meg közérthetően."),
    "backupSave":L("Backup speichern","Save backup","Enregistrer la sauvegarde","Salva backup","Guardar copia","Guardar cópia","Back-up opslaan","Zapisz kopię","Uložit zálohu","Gem backup","Spara säkerhetskopia","Tallenna varmuuskopio","Biztonsági mentés"),
    "backupDone":L("Backup gespeichert ✓","Backup saved ✓","Sauvegarde enregistrée ✓","Backup salvato ✓","Copia guardada ✓","Cópia guardada ✓","Back-up opgeslagen ✓","Kopia zapisana ✓","Záloha uložena ✓","Backup gemt ✓","Säkerhetskopia sparad ✓","Varmuuskopio tallennettu ✓","Biztonsági mentés kész ✓"),
    "backupNone":L("Bitte zuerst das Rad auslesen.","Please read the bike first.","Lis d’abord le vélo.","Leggi prima la bici.","Primero lee la bici.","Lê primeiro a bicicleta.","Lees eerst de fiets uit.","Najpierw odczytaj rower.","Nejprve načti kolo.","Aflæs cyklen først.","Läs av cykeln först.","Lue pyörä ensin.","Kérlek, először olvasd ki a kerékpárt."),
    "settingsBetaT":L("Beta","Beta",undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined,"Béta"),
    "settingsBeta":L("Das Ändern von Einstellungen ist noch nicht an allen Rädern getestet. Auslesen ist sicher. Wenn etwas nicht klappt, erstelle unten ein Support-Paket.","Changing settings is not yet tested on every bike. Reading is safe. If something goes wrong, create a support package below.","La modification des réglages n’est pas encore testée sur tous les vélos. La lecture est sûre. En cas de problème, crée un paquet d’assistance ci-dessous.","La modifica delle impostazioni non è ancora testata su tutte le bici. La lettura è sicura. Se qualcosa non va, crea un pacchetto di supporto qui sotto.","Cambiar los ajustes aún no está probado en todas las bicis. La lectura es segura. Si algo falla, crea un paquete de soporte abajo.","A alteração de definições ainda não foi testada em todas as bicicletas. A leitura é segura. Se algo correr mal, cria um pacote de suporte abaixo.","Het wijzigen van instellingen is nog niet op elke fiets getest. Uitlezen is veilig. Als er iets misgaat, maak hieronder een supportpakket.","Zmiana ustawień nie jest jeszcze przetestowana na każdym rowerze. Odczyt jest bezpieczny. Jeśli coś się nie uda, utwórz poniżej pakiet pomocy.","Změna nastavení zatím není otestována na všech kolech. Čtení je bezpečné. Když něco nevyjde, vytvoř níže balíček podpory.","Ændring af indstillinger er endnu ikke testet på alle cykler. Aflæsning er sikker. Hvis noget går galt, opret en supportpakke nedenfor.","Att ändra inställningar är ännu inte testat på alla cyklar. Avläsning är säker. Om något går fel, skapa ett supportpaket nedan.","Asetusten muuttamista ei ole vielä testattu kaikilla pyörillä. Lukeminen on turvallista. Jos jokin ei toimi, luo tukipaketti alta.","A beállítások módosítása még nincs minden kerékpáron tesztelve. Az olvasás biztonságos. Ha valami nem sikerül, hozz létre lent egy támogatási csomagot."),
    "st.backupSaveT":L("Backup jetzt speichern","Save backup now","Sauvegarder maintenant","Salva backup ora","Guardar copia ahora","Guardar backup agora","Back-up nu opslaan","Zapisz kopię teraz","Uložit zálohu nyní","Gem backup nu","Spara backup nu","Tallenna varmuuskopio nyt","Mentés most"),
    "st.backupSaveS":L("Alle Werte als Datei sichern","Save all values as a file","Enregistrer toutes les valeurs dans un fichier","Salva tutti i valori come file","Guardar todos los valores como archivo","Guardar todos os valores num ficheiro","Alle waarden als bestand opslaan","Zapisz wszystkie wartości jako plik","Uložit všechny hodnoty jako soubor","Gem alle værdier som fil","Spara alla värden som fil","Tallenna kaikki arvot tiedostoon","Összes érték mentése fájlba"),
    "st.protoT":L("Protokoll","Log","Journal","Registro","Registro","Registo","Logboek","Dziennik","Protokol","Log","Logg","Loki","Napló"),
    "st.protoS":L("Auslese-Protokoll speichern","Save the read-out log","Enregistrer le journal de lecture","Salva il registro di lettura","Guardar el registro de lectura","Guardar o registo de leitura","Uitleeslogboek opslaan","Zapisz dziennik odczytu","Uložit protokol o načtení","Gem udlæsningsloggen","Spara avläsningsloggen","Tallenna lukuloki","Olvasási napló mentése"),
    "st.pdfT":L("PDF-Bericht erstellen","Create PDF report","Créer un rapport PDF","Crea un rapporto PDF","Crear informe PDF","Criar relatório PDF","PDF-rapport maken","Utwórz raport PDF","Vytvořit PDF report","Opret PDF-rapport","Skapa PDF-rapport","Luo PDF-raportti","PDF-jelentés készítése"),
    "st.pdfS":L("Übersicht zum Ausdrucken / Speichern","Overview to print / save","Aperçu à imprimer / enregistrer","Panoramica da stampare / salvare","Resumen para imprimir / guardar","Resumo para imprimir / guardar","Overzicht om af te drukken / op te slaan","Przegląd do wydruku / zapisu","Přehled k vytištění / uložení","Oversigt til udskrift / gem","Översikt att skriva ut / spara","Yhteenveto tulostettavaksi / tallennettavaksi","Áttekintés nyomtatáshoz / mentéshez"),
    "st.viewBackupT":L("Backup ansehen","View backup","Voir la sauvegarde","Visualizza backup","Ver copia de seguridad","Ver backup","Back-up bekijken","Pokaż kopię zapasową","Zobrazit zálohu","Se backup","Visa backup","Näytä varmuuskopio","Mentés megtekintése"),
    "st.viewBackupS":L("Eine Backup-Datei laden und anzeigen","Load and show a backup file","Charger et afficher un fichier de sauvegarde","Carica e mostra un file di backup","Cargar y mostrar un archivo de copia de seguridad","Carregar e mostrar um ficheiro de backup","Een back-upbestand laden en tonen","Wczytaj i pokaż plik kopii zapasowej","Načíst a zobrazit soubor zálohy","Indlæs og vis en backup-fil","Ladda och visa en backup-fil","Lataa ja näytä varmuuskopiotiedosto","Mentésfájl betöltése és megjelenítése"),
    "st.restoreT":L("Aus Backup wiederherstellen","Restore from backup","Restaurer depuis une sauvegarde","Ripristina da backup","Restaurar desde copia de seguridad","Restaurar a partir do backup","Herstellen vanuit back-up","Przywróć z kopii zapasowej","Obnovit ze zálohy","Gendan fra backup","Återställ från backup","Palauta varmuuskopiosta","Visszaállítás mentésből"),
    "st.restoreS":L("Einstellungen vom selben Rad zurückschreiben","Write settings back to the same bike","Réécrire les réglages sur le même vélo","Riscrivere le impostazioni sulla stessa bici","Volver a escribir los ajustes en la misma bici","Repor as definições na mesma bicicleta","Instellingen terugzetten op dezelfde fiets","Zapisz ustawienia z powrotem na tym samym rowerze","Zapsat nastavení zpět na stejné kolo","Skriv indstillinger tilbage til samme cykel","Skriv tillbaka inställningarna till samma cykel","Kirjoita asetukset takaisin samaan pyörään","Beállítások visszaírása ugyanarra a kerékpárra"),
    "st.changelogT":L("Änderungs-Protokoll","Change log","Journal des modifications","Registro delle modifiche","Registro de cambios","Registo de alterações","Wijzigingslogboek","Dziennik zmian","Protokol změn","Ændringslog","Ändringslogg","Muutosloki","Módosítási napló"),
    "st.changelogS":L("Alle Änderungen – speichern & schicken","All changes – save & send","Toutes les modifications – enregistrer & envoyer","Tutte le modifiche – salva e invia","Todos los cambios – guardar y enviar","Todas as alterações – guardar e enviar","Alle wijzigingen – opslaan & versturen","Wszystkie zmiany – zapisz i wyślij","Všechny změny – uložit a odeslat","Alle ændringer – gem & send","Alla ändringar – spara & skicka","Kaikki muutokset – tallenna ja lähetä","Minden módosítás – mentés és küldés"),
    "st.supportT":L("Support-Paket (.zip)","Support package (.zip)","Pack de support (.zip)","Pacchetto di supporto (.zip)","Paquete de soporte (.zip)","Pacote de suporte (.zip)","Supportpakket (.zip)","Pakiet wsparcia (.zip)","Balíček podpory (.zip)","Supportpakke (.zip)","Supportpaket (.zip)","Tukipaketti (.zip)","Támogatási csomag (.zip)"),
    "st.supportS":L("Bei Problemen: alles gebündelt zum Schicken","Having trouble? Everything bundled to send","En cas de problème : tout regroupé à envoyer","In caso di problemi: tutto raccolto da inviare","¿Problemas? Todo junto para enviar","Com problemas? Tudo reunido para enviar","Bij problemen: alles gebundeld om te versturen","W razie problemów: wszystko w jednym do wysłania","Při potížích: vše pohromadě k odeslání","Ved problemer: alt samlet til afsendelse","Vid problem: allt samlat att skicka","Ongelmatilanteessa: kaikki koottuna lähetettäväksi","Probléma esetén: minden egybecsomagolva küldéshez"),
    "st.showMore":L("Mehr anzeigen","Show more","Afficher plus","Mostra altro","Mostrar más","Mostrar mais","Meer tonen","Pokaż więcej","Zobrazit více","Vis mere","Visa mer","Näytä lisää","Több megjelenítése"),
    "st.showLess":L("Weniger anzeigen","Show less","Afficher moins","Mostra meno","Mostrar menos","Mostrar menos","Minder tonen","Pokaż mniej","Zobrazit méně","Vis mindre","Visa mindre","Näytä vähemmän","Kevesebb megjelenítése"),
    "st.showMoreS":L("Protokoll, Wiederherstellen, Backup-Datei","Protocol, restore, backup file","Protocole, restaurer, fichier de sauvegarde","Protocollo, ripristino, file di backup","Protocolo, restaurar, archivo de copia","Protocolo, restaurar, ficheiro de cópia","Protocol, herstellen, back-upbestand","Protokół, przywracanie, plik kopii","Protokol, obnovení, soubor zálohy","Protokol, gendan, backup-fil","Protokoll, återställ, backup-fil","Loki, palautus, varmuustiedosto","Napló, visszaállítás, mentésfájl"),
    "st.svcHistT":L("Service-Historie","Service history","Historique d'entretien","Storico degli interventi","Historial de servicio","Histórico de manutenção","Servicegeschiedenis","Historia serwisowa","Historie servisu","Servicehistorik","Servicehistorik","Huoltohistoria","Szervizelőzmények"),
    "st.svcHistS":L("Vergangene Wartungen","Past maintenance","Entretiens passés","Manutenzioni passate","Mantenimientos anteriores","Manutenções anteriores","Eerdere onderhoudsbeurten","Poprzednie przeglądy","Minulé údržby","Tidligere eftersyn","Tidigare underhåll","Aiemmat huollot","Korábbi karbantartások"),
    "st.catLicht":L("Licht","Light","Éclairage","Luce","Luz","Luz","Licht","Światło","Světlo","Lys","Ljus","Valo","Világítás"),
    "st.catPorts":L("Power Port (12 V)","Power Port (12 V)","Power Port (12 V)","Power Port (12 V)","Power Port (12 V)","Power Port (12 V)","Power Port (12 V)","Power Port (12 V)","Power Port (12 V)","Power Port (12 V)","Power Port (12 V)","Power Port (12 V)","Power Port (12 V)"),
    "st.catPortsS":L("Strom für Zubehör am Motor ein/aus","Power for accessories at the motor on/off","Alimentation des accessoires sur le moteur on/off","Alimentazione accessori sul motore on/off","Alimentación de accesorios en el motor on/off","Alimentação de acessórios no motor on/off","Stroom voor accessoires aan de motor aan/uit","Zasilanie akcesoriów przy silniku wł./wył.","Napájení příslušenství u motoru zap/vyp","Strøm til tilbehør ved motoren til/fra","Ström till tillbehör vid motorn på/av","Lisävarusteiden virta moottorissa päälle/pois","Áram a tartozékokhoz a motoron be/ki"),
    "st.catWalk":L("Schiebehilfe","Walk assist","Assistance à la poussée","Aiuto alla spinta","Asistencia de empuje","Assistência de empurrar","Loophulp","Wspomaganie prowadzenia","Asistence při vedení","Trækhjælp","Gånghjälp","Taluttamisavustin","Tolássegítő"),
    "st.catWalkS":L("Ein- oder ausschalten","Switch on or off","Activer ou désactiver","Attivare o disattivare","Activar o desactivar","Ligar ou desligar","In- of uitschakelen","Włączyć lub wyłączyć","Zapnout nebo vypnout","Slå til eller fra","Slå på eller av","Kytke päälle tai pois","Be- vagy kikapcsolás"),
    "st.walkD":L("Schaltet die Schiebehilfe ein oder aus. Die Geschwindigkeit lässt sich bei diesem System nicht einstellen. Beta: noch an keinem echten Rad getestet.","Switches the walk assist on or off. The speed cannot be set on this system. Beta: not yet tested on a real bike.","Active ou désactive l’assistance à la poussée. La vitesse n’est pas réglable sur ce système. Bêta : pas encore testé sur un vrai vélo.","Attiva o disattiva l’aiuto alla spinta. Su questo sistema la velocità non è regolabile. Beta: non ancora provato su una bici reale.","Activa o desactiva la asistencia de empuje. En este sistema no se puede ajustar la velocidad. Beta: aún no probado en una bici real.","Liga ou desliga a assistência de empurrar. Neste sistema não é possível ajustar a velocidade. Beta: ainda não testado numa bicicleta real.","Schakelt de loophulp in of uit. De snelheid is bij dit systeem niet instelbaar. Bèta: nog niet op een echte fiets getest.","Włącza lub wyłącza wspomaganie prowadzenia. W tym systemie nie można ustawić prędkości. Beta: jeszcze nie sprawdzone na prawdziwym rowerze.","Zapíná nebo vypíná asistenci při vedení. Rychlost u tohoto systému nelze nastavit. Beta: zatím nevyzkoušeno na skutečném kole.","Slår trækhjælpen til eller fra. Hastigheden kan ikke indstilles på dette system. Beta: endnu ikke testet på en rigtig cykel.","Slår på eller av gånghjälpen. Hastigheten går inte att ställa in på det här systemet. Beta: ännu inte testat på en riktig cykel.","Kytkee taluttamisavustimen päälle tai pois. Nopeutta ei voi säätää tässä järjestelmässä. Beeta: ei vielä testattu oikealla pyörällä.","Be- vagy kikapcsolja a tolássegítőt. Ennél a rendszernél a sebesség nem állítható. Béta: valódi kerékpáron még nem teszteltük."),
    "st.walkRejected":L("Das Rad hat die Änderung nicht angenommen. SelfBike kann das nicht freischalten.","The bike did not accept the change. SelfBike cannot unlock this.","Le vélo n’a pas accepté la modification. SelfBike ne peut pas la débloquer.","La bici non ha accettato la modifica. SelfBike non può sbloccarla.","La bici no ha aceptado el cambio. SelfBike no puede desbloquearlo.","A bicicleta não aceitou a alteração. O SelfBike não a pode desbloquear.","De fiets heeft de wijziging niet geaccepteerd. SelfBike kan dit niet ontgrendelen.","Rower nie przyjął zmiany. SelfBike nie może tego odblokować.","Kolo změnu nepřijalo. SelfBike to nemůže odemknout.","Cyklen accepterede ikke ændringen. SelfBike kan ikke låse den op.","Cykeln godtog inte ändringen. SelfBike kan inte låsa upp den.","Pyörä ei hyväksynyt muutosta. SelfBike ei voi avata sitä.","A kerékpár nem fogadta el a módosítást. A SelfBike ezt nem tudja feloldani."),
    "st.portT":L("Power Port (12 V) eingeschaltet","Power Port (12 V) switched on","Power Port (12 V) activé","Power Port (12 V) attivo","Power Port (12 V) activado","Power Port (12 V) ligado","Power Port (12 V) ingeschakeld","Power Port (12 V) włączony","Power Port (12 V) zapnutý","Power Port (12 V) tændt","Power Port (12 V) påslagen","Power Port (12 V) päällä","Power Port (12 V) bekapcsolva"),
    "st.portD":L("Der 12-V-Anschluss am Motor für Zubehör, z. B. eSuspension, Ladebuchse oder Schaltung (max. 12 V, 1 A). Nur ausschalten, wenn dort nichts Wichtiges hängt. Bei eBike-ABS ist das Schalten gesperrt.","The 12 V connector at the motor for accessories, e.g. eSuspension, charging socket or gear shifting (max. 12 V, 1 A). Only switch it off if nothing important is connected. Switching is blocked when eBike ABS is fitted.","La prise 12 V du moteur pour les accessoires, p. ex. eSuspension, prise de charge ou changement de vitesse (max. 12 V, 1 A). Ne la couper que si rien d’important n’y est branché. Avec l’ABS eBike, la commutation est bloquée.","La presa 12 V sul motore per accessori, ad es. eSuspension, presa di ricarica o cambio (max. 12 V, 1 A). Spegnerla solo se non è collegato nulla di importante. Con l’ABS eBike la commutazione è bloccata.","La toma de 12 V del motor para accesorios, p. ej. eSuspension, toma de carga o cambio (máx. 12 V, 1 A). Apágala solo si no hay nada importante conectado. Con ABS eBike el cambio está bloqueado.","A ligação de 12 V no motor para acessórios, p. ex. eSuspension, tomada de carga ou mudanças (máx. 12 V, 1 A). Desliga só se não estiver nada importante ligado. Com ABS eBike a comutação está bloqueada.","De 12V-aansluiting aan de motor voor accessoires, bijv. eSuspension, laadaansluiting of schakeling (max. 12 V, 1 A). Alleen uitschakelen als er niets belangrijks op zit. Bij eBike-ABS is schakelen geblokkeerd.","Złącze 12 V przy silniku do akcesoriów, np. eSuspension, gniazdo ładowania lub przerzutka (maks. 12 V, 1 A). Wyłączaj tylko, gdy nic ważnego nie jest podłączone. Przy eBike ABS przełączanie jest zablokowane.","12V přípojka u motoru pro příslušenství, např. eSuspension, nabíjecí zásuvku nebo řazení (max. 12 V, 1 A). Vypínej jen tehdy, když na ní nic důležitého není. S eBike ABS je přepínání zablokované.","12 V-tilslutningen ved motoren til tilbehør, f.eks. eSuspension, ladestik eller gear (maks. 12 V, 1 A). Sluk kun, hvis der ikke sidder noget vigtigt på. Med eBike ABS er omskiftning spærret.","12 V-anslutningen vid motorn för tillbehör, t.ex. eSuspension, laddningsuttag eller växling (max 12 V, 1 A). Stäng bara av om inget viktigt är anslutet. Med eBike ABS är omkoppling spärrad.","Moottorin 12 V:n liitäntä lisävarusteille, esim. eSuspension, latausliitäntä tai vaihteisto (enint. 12 V, 1 A). Kytke pois vain, jos siihen ei ole kytketty mitään tärkeää. eBike ABS:n kanssa kytkentä on estetty.","A motor 12 V-os csatlakozója tartozékokhoz, pl. eSuspension, töltőaljzat vagy váltó (max. 12 V, 1 A). Csak akkor kapcsold ki, ha nincs rajta semmi fontos. eBike-ABS esetén a kapcsolás zárolva van."),
    "st.portOn":L("An","On","Activé","Acceso","Encendido","Ligado","Aan","Wł.","Zap.","Til","På","Päällä","Be"),
    "st.portOff":L("Aus","Off","Désactivé","Spento","Apagado","Desligado","Uit","Wył.","Vyp.","Fra","Av","Pois","Ki"),
    "st.portAbs":L("Dein Rad meldet eBike-ABS (oder der ABS-Status ist nicht lesbar). Am Power Port kann das ABS hängen – deshalb lässt SelfBike ihn hier nicht schalten.","Your bike reports eBike ABS (or the ABS status cannot be read). The ABS can be connected to the Power Port – so SelfBike does not switch it here.","Ton vélo signale un ABS eBike (ou l’état de l’ABS est illisible). L’ABS peut être branché sur le Power Port – SelfBike ne le commute donc pas ici.","La tua bici segnala l’ABS eBike (o lo stato ABS non è leggibile). L’ABS può essere collegato al Power Port, quindi SelfBike non lo commuta qui.","Tu bici indica ABS eBike (o el estado del ABS no se puede leer). El ABS puede estar conectado al Power Port, por eso SelfBike no lo conmuta aquí.","A tua bicicleta indica ABS eBike (ou o estado do ABS não é legível). O ABS pode estar ligado ao Power Port – por isso o SelfBike não o comuta aqui.","Je fiets meldt eBike-ABS (of de ABS-status is niet leesbaar). Het ABS kan op de Power Port zitten – daarom schakelt SelfBike hem hier niet.","Twój rower zgłasza eBike ABS (lub stanu ABS nie da się odczytać). ABS może być podłączony do Power Portu – dlatego SelfBike go tu nie przełącza.","Tvoje kolo hlásí eBike ABS (nebo stav ABS nelze přečíst). ABS může být připojené k Power Portu – proto ho tu SelfBike nepřepíná.","Din cykel melder eBike ABS (eller ABS-status kan ikke læses). ABS kan sidde på Power Port – derfor skifter SelfBike den ikke her.","Din cykel rapporterar eBike ABS (eller ABS-status kan inte läsas). ABS kan vara anslutet till Power Port – därför kopplar SelfBike inte om den här.","Pyöräsi ilmoittaa eBike ABS:n (tai ABS-tilaa ei voi lukea). ABS voi olla kytketty Power Portiin, joten SelfBike ei kytke sitä tässä.","A kerékpárod eBike-ABS-t jelez (vagy az ABS-állapot nem olvasható). A Power Porton az ABS lóghat – ezért a SelfBike itt nem engedi kapcsolni."),
    "st.lightPowT":L("Leistung der Beleuchtung","Lighting power","Puissance de l’éclairage","Potenza dell’illuminazione","Potencia de la iluminación","Potência da iluminação","Vermogen van de verlichting","Moc oświetlenia","Výkon osvětlení","Lysets effekt","Belysningens effekt","Valaistuksen teho","A világítás teljesítménye"),
    "st.lightPowD":L("Wie viel Leistung deine Lampen ziehen (3–18 W). Danach hält das System genug Akku für das Licht zurück. Die echte Leistung der Lampen ändert das nicht – stell am besten die Summe deiner Lampen ein.","How much power your lamps draw (3–18 W). The system keeps enough battery back for the light based on this. It does not change the actual lamp power – best set the total of your lamps.","La puissance consommée par tes lampes (3–18 W). Le système garde assez de batterie pour l’éclairage en fonction de cette valeur. La puissance réelle des lampes ne change pas – indique de préférence le total de tes lampes.","Quanta potenza assorbono le tue luci (3–18 W). In base a questo il sistema riserva abbastanza batteria per le luci. La potenza reale delle luci non cambia – imposta preferibilmente la somma delle tue luci.","Cuánta potencia consumen tus luces (3–18 W). Con esto el sistema reserva suficiente batería para la luz. La potencia real de las luces no cambia: lo mejor es indicar la suma de tus luces.","Quanta potência as tuas luzes consomem (3–18 W). Com isto o sistema reserva bateria suficiente para a luz. A potência real das luzes não muda – indica de preferência a soma das tuas luzes.","Hoeveel vermogen je lampen gebruiken (3–18 W). Op basis daarvan houdt het systeem genoeg accu achter voor het licht. Het echte vermogen van de lampen verandert niet – stel bij voorkeur het totaal van je lampen in.","Ile mocy pobierają twoje lampy (3–18 W). Na tej podstawie system zostawia wystarczająco akumulatora na światło. Rzeczywista moc lamp się nie zmienia – najlepiej ustaw sumę swoich lamp.","Kolik výkonu odebírají tvoje světla (3–18 W). Podle toho systém ponechá dost akumulátoru pro světlo. Skutečný výkon světel se nemění – nejlépe nastav součet svých světel.","Hvor meget effekt dine lygter bruger (3–18 W). Ud fra det holder systemet nok batteri tilbage til lyset. Lygternes faktiske effekt ændres ikke – indstil helst summen af dine lygter.","Hur mycket effekt dina lampor drar (3–18 W). Utifrån det håller systemet tillbaka tillräckligt med batteri för ljuset. Lampornas verkliga effekt ändras inte – ställ helst in summan av dina lampor.","Kuinka paljon tehoa valosi ottavat (3–18 W). Sen perusteella järjestelmä varaa riittävästi akkua valoille. Valojen todellinen teho ei muutu – aseta mieluiten valojesi yhteenlaskettu teho.","Mennyi teljesítményt vesznek fel a lámpáid (3–18 W). Ez alapján a rendszer elegendő akkumulátort tartalékol a világításhoz. A lámpák tényleges teljesítményét ez nem módosítja – legjobb a lámpáid összteljesítményét beállítani."),
    "st.catKey":L("Akku-Schlüssel","Battery key","Clé de batterie","Chiave della batteria","Llave de la batería","Chave da bateria","Accusleutel","Klucz akumulatora","Klíč akumulátoru","Batterinøgle","Batterinyckel","Akun avain","Akkumulátorkulcs"),
    "st.catKeyS":L("Schlüsselnummer des Akkuschlosses","Key number of the battery lock","Numéro de clé de la serrure de batterie","Numero della chiave del blocco batteria","Número de llave de la cerradura de la batería","Número da chave da fechadura da bateria","Sleutelnummer van het accuslot","Numer klucza zamka akumulatora","Číslo klíče zámku akumulátoru","Nøglenummer til batterilåsen","Nyckelnummer till batterilåset","Akkulukon avaimen numero","Az akkumulátorzár kulcsszáma"),
    "st.keyQ":L("Schlüsselnummer Akkuschloss","Battery lock key number","Numéro de clé de la serrure de batterie","Numero chiave blocco batteria","Número de llave de la cerradura","Número da chave da fechadura","Sleutelnummer accuslot","Numer klucza zamka akumulatora","Číslo klíče zámku akumulátoru","Nøglenummer batterilås","Nyckelnummer batterilås","Akkulukon avaimen numero","Akkumulátorzár kulcsszáma"),
    "st.keyDesc":L("Die Nummer, die auf deinem Akku-Schlüssel eingraviert ist. Sie wird nur als Info im Motor gespeichert (z. B. für einen Ersatzschlüssel) und entsperrt nichts. Erlaubt: Buchstaben, Ziffern, Leerzeichen und Bindestrich, höchstens 30 Zeichen.","The number engraved on your battery key. It is only stored as information in the motor (e.g. for a spare key) and does not unlock anything. Allowed: letters, digits, spaces and hyphens, up to 30 characters.","Le numéro gravé sur ta clé de batterie. Il est seulement enregistré comme information dans le moteur (p. ex. pour une clé de rechange) et ne déverrouille rien. Autorisé : lettres, chiffres, espaces et tirets, 30 caractères max.","Il numero inciso sulla chiave della batteria. Viene solo memorizzato come informazione nel motore (ad es. per una chiave di ricambio) e non sblocca nulla. Consentiti: lettere, cifre, spazi e trattini, max 30 caratteri.","El número grabado en tu llave de la batería. Solo se guarda como información en el motor (p. ej., para una llave de repuesto) y no desbloquea nada. Permitido: letras, cifras, espacios y guiones, máx. 30 caracteres.","O número gravado na chave da bateria. Fica apenas guardado como informação no motor (p. ex. para uma chave suplente) e não desbloqueia nada. Permitido: letras, algarismos, espaços e hífenes, até 30 caracteres.","Het nummer dat in je accusleutel is gegraveerd. Het wordt alleen als info in de motor opgeslagen (bijv. voor een reservesleutel) en ontgrendelt niets. Toegestaan: letters, cijfers, spaties en streepjes, max. 30 tekens.","Numer wygrawerowany na kluczu akumulatora. Jest tylko zapisywany jako informacja w silniku (np. do klucza zapasowego) i niczego nie odblokowuje. Dozwolone: litery, cyfry, spacje i myślniki, maks. 30 znaków.","Číslo vyryté na klíči od akumulátoru. Ukládá se jen jako informace v motoru (např. pro náhradní klíč) a nic neodemyká. Povoleno: písmena, číslice, mezery a pomlčky, max. 30 znaků.","Nummeret, der er indgraveret på din batterinøgle. Det gemmes kun som information i motoren (f.eks. til en reservenøgle) og låser ikke noget op. Tilladt: bogstaver, tal, mellemrum og bindestreg, højst 30 tegn.","Numret som är ingraverat på din batterinyckel. Det sparas bara som information i motorn (t.ex. för en reservnyckel) och låser inte upp något. Tillåtet: bokstäver, siffror, mellanslag och bindestreck, högst 30 tecken.","Akun avaimeen kaiverrettu numero. Se tallennetaan moottoriin vain tiedoksi (esim. vara-avainta varten), eikä se avaa mitään. Sallittu: kirjaimet, numerot, välilyönnit ja yhdysmerkit, enintään 30 merkkiä.","Az akkumulátorkulcsodba gravírozott szám. Csak információként tárolódik a motorban (pl. pótkulcshoz), és nem old fel semmit. Megengedett: betűk, számjegyek, szóköz és kötőjel, legfeljebb 30 karakter."),
    "st.dualReadyL":L("Dual-Battery (ab Werk)","Dual battery (factory)","Double batterie (usine)","Doppia batteria (di fabbrica)","Batería doble (de fábrica)","Bateria dupla (de fábrica)","Dubbele accu (af fabriek)","Podwójny akumulator (fabrycznie)","Duální baterie (z výroby)","Dobbeltbatteri (fra fabrik)","Dubbelbatteri (fabrik)","Kaksoisakku (tehtaalta)","Dual-Battery (gyárilag)"),
    "st.dualReadyYes":L("bereit","ready","prêt","pronta","listo","pronto","gereed","gotowe","připraveno","klar","redo","valmis","kész"),
    "st.dualReadyNo":L("nicht vorgesehen","not enabled","non prévu","non previsto","no previsto","não previsto","niet voorzien","nieprzewidziane","není určeno","ikke forudset","ej förberett","ei käytössä","nincs előirányozva"),
    "st.statsResetBtn":L("Fahrstatistik zurücksetzen","Reset ride statistics","Réinitialiser les statistiques","Azzerare le statistiche di guida","Restablecer estadísticas","Repor estatísticas de utilização","Ritstatistiek resetten","Zresetuj statystyki jazdy","Vynulovat statistiku jízd","Nulstil kørestatistik","Nollställ körstatistik","Nollaa ajotilastot","Menetstatisztika nullázása"),
    "st.statsResetNote":L("Setzt nur die Fahrstatistik je Fahrmodus zurück (Strecke und Energie). Der Gesamt-Kilometerstand und die Betriebsstunden bleiben unverändert – kein Tacho-Reset. Händler-Weg.","Resets only the ride statistics per assist mode (distance and energy). The total odometer and operating hours stay unchanged – not an odometer reset. The dealer way.","Réinitialise seulement les statistiques par mode (distance et énergie). Le kilométrage total et les heures de service restent inchangés – pas de remise à zéro du compteur. Voie du revendeur.","Azzera solo le statistiche per modalità (distanza ed energia). Il chilometraggio totale e le ore di esercizio restano invariati – non è un reset del contachilometri. Via rivenditore.","Restablece solo las estadísticas por modo (distancia y energía). El cuentakilómetros total y las horas de servicio no cambian – no es un reinicio del cuentakilómetros. Vía distribuidor.","Repor só as estatísticas por modo (distância e energia). A quilometragem total e as horas de serviço mantêm-se – não é um reset do conta-quilómetros. Via revendedor.","Reset alleen de ritstatistiek per modus (afstand en energie). De totale kilometerstand en bedrijfsuren blijven ongewijzigd – geen kilometerteller-reset. Vakhandel-weg.","Resetuje tylko statystyki jazdy na tryb (dystans i energia). Całkowity przebieg i godziny pracy pozostają bez zmian – to nie reset licznika. Droga serwisowa.","Vynuluje jen statistiku jízd podle režimu (vzdálenost a energie). Celkový stav kilometrů a provozní hodiny zůstanou beze změny – není to reset tachometru. Cesta prodejce.","Nulstiller kun kørestatistikken pr. køretilstand (distance og energi). Den samlede kilometerstand og driftstimer forbliver uændret – ingen nulstilling af kilometertæller. Forhandlervejen.","Nollställer bara körstatistiken per körläge (sträcka och energi). Den totala mätarställningen och driftstimmarna är oförändrade – ingen vägmätarnollställning. Återförsäljarvägen.","Nollaa vain ajotilastot ajotilaa kohti (matka ja energia). Kokonaiskilometrit ja käyttötunnit säilyvät – ei matkamittarin nollausta. Jälleenmyyjän tapa.","Csak a menetmódonkénti menetstatisztikát nullázza (táv és energia). A teljes kilométeróra-állás és az üzemórák változatlanok maradnak – nem sebességmérő-nullázás. A kereskedői megoldás."),
    "st.statsResetConfirm":L("Fahrstatistik wirklich zurücksetzen? Der Gesamt-Kilometerstand bleibt erhalten, nur die Statistik pro Fahrmodus wird genullt.","Really reset the ride statistics? The total odometer stays, only the per-mode statistics are cleared.","Réinitialiser vraiment les statistiques ? Le kilométrage total reste, seules les stats par mode sont effacées.","Azzerare davvero le statistiche? Il chilometraggio totale resta, solo le statistiche per modalità vengono cancellate.","¿Restablecer de verdad las estadísticas? El cuentakilómetros total se mantiene, solo se borran las de cada modo.","Repor mesmo as estatísticas? A quilometragem total mantém-se, só as por modo são apagadas.","Ritstatistiek echt resetten? De totale kilometerstand blijft, alleen de stats per modus worden gewist.","Na pewno zresetować statystyki? Całkowity przebieg pozostaje, kasowane są tylko statystyki na tryb.","Opravdu vynulovat statistiku? Celkový stav kilometrů zůstane, smažou se jen statistiky podle režimu.","Vil du virkelig nulstille kørestatistikken? Den samlede kilometerstand bevares, kun statistik pr. tilstand ryddes.","Vill du verkligen nollställa körstatistiken? Totala mätarställningen behålls, bara statistik per läge rensas.","Nollataanko ajotilastot varmasti? Kokonaiskilometrit säilyvät, vain tilakohtaiset tilastot tyhjennetään.","Biztosan nullázod a menetstatisztikát? A teljes kilométeróra-állás megmarad, csak a módonkénti statisztika lesz nullázva."),
    "st.statsResetDoing":L("Statistik wird zurückgesetzt …","Resetting statistics …","Réinitialisation …","Azzeramento in corso …","Restableciendo …","A repor …","Bezig met resetten …","Resetowanie …","Nuluji …","Nulstiller …","Nollställer …","Nollataan …","Statisztika nullázása …"),
    "st.statsResetOk":L("Fahrstatistik zurückgesetzt","Ride statistics reset","Statistiques réinitialisées","Statistiche azzerate","Estadísticas restablecidas","Estatísticas repostas","Ritstatistiek gereset","Statystyki zresetowane","Statistika vynulována","Kørestatistik nulstillet","Körstatistik nollställd","Ajotilastot nollattu","Menetstatisztika nullázva"),
    "st.statsResetOkKept":L("Erledigt. Gesamt-km und Betriebsstunden sind unverändert.","Done. Total km and operating hours are unchanged.","Terminé. Kilométrage total et heures de service inchangés.","Fatto. Chilometraggio totale e ore di esercizio invariati.","Listo. Kilómetros totales y horas de servicio sin cambios.","Concluído. Quilometragem total e horas de serviço inalteradas.","Klaar. Totale km en bedrijfsuren ongewijzigd.","Gotowe. Całkowity przebieg i godziny pracy bez zmian.","Hotovo. Celkové km a provozní hodiny beze změny.","Færdig. Samlet km og driftstimer uændret.","Klart. Totala km och driftstimmar oförändrade.","Valmis. Kokonaiskilometrit ja käyttötunnit ennallaan.","Kész. A teljes km és az üzemórák változatlanok."),
    "st.statsResetWarnOdo":L("Zurückgesetzt – aber Achtung: Gesamt-km oder Betriebsstunden haben sich geändert. Bitte prüfen.","Reset – but note: total km or operating hours changed. Please check.","Réinitialisé – attention : le kilométrage ou les heures ont changé. Vérifie.","Azzerato – attenzione: chilometraggio o ore sono cambiati. Controlla.","Restablecido – atención: los km u horas cambiaron. Compruébalo.","Reposto – atenção: a quilometragem ou as horas mudaram. Verifica.","Gereset – let op: totale km of bedrijfsuren zijn veranderd. Controleer.","Zresetowano – uwaga: przebieg lub godziny się zmieniły. Sprawdź.","Vynulováno – pozor: km nebo hodiny se změnily. Zkontroluj.","Nulstillet – bemærk: km eller timer har ændret sig. Tjek det.","Nollställt – obs: km eller timmar har ändrats. Kontrollera.","Nollattu – huom: kilometrit tai tunnit muuttuivat. Tarkista.","Nullázva – de figyelem: a teljes km vagy az üzemórák megváltoztak. Kérlek, ellenőrizd."),
    "st.keyBad":L("Bitte nur Buchstaben, Ziffern, Leerzeichen oder Bindestrich (1–30 Zeichen).","Please use only letters, digits, spaces or hyphens (1–30 characters).","Uniquement lettres, chiffres, espaces ou tirets (1–30 caractères).","Solo lettere, cifre, spazi o trattini (1–30 caratteri).","Solo letras, cifras, espacios o guiones (1–30 caracteres).","Apenas letras, algarismos, espaços ou hífenes (1–30 caracteres).","Alleen letters, cijfers, spaties of streepjes (1–30 tekens).","Tylko litery, cyfry, spacje lub myślniki (1–30 znaków).","Jen písmena, číslice, mezery nebo pomlčky (1–30 znaků).","Kun bogstaver, tal, mellemrum eller bindestreg (1–30 tegn).","Endast bokstäver, siffror, mellanslag eller bindestreck (1–30 tecken).","Vain kirjaimia, numeroita, välilyöntejä tai yhdysmerkkejä (1–30 merkkiä).","Kérlek, csak betűket, számjegyeket, szóközt vagy kötőjelet (1–30 karakter)."),
    "st.catLichtS":L("Lichtverhalten und Lampen","Light behaviour and lamps","Comportement de l'éclairage et lampes","Comportamento della luce e lampade","Comportamiento de la luz y lámparas","Comportamento da luz e lâmpadas","Lichtgedrag en lampen","Zachowanie światła i lampy","Chování světla a lampy","Lysets opførsel og lygter","Ljusets beteende och lampor","Valon toiminta ja lamput","Világítás viselkedése és lámpák"),
    "st.catService":L("Service-Erinnerung","Service reminder","Rappel d'entretien","Promemoria di servizio","Recordatorio de servicio","Lembrete de manutenção","Serviceherinnering","Przypomnienie o serwisie","Připomínka servisu","Servicepåmindelse","Servicepåminnelse","Huoltomuistutus","Szerviz-emlékeztető"),
    "st.catServiceS":L("Nächsten Service festlegen","Set the next service","Définir le prochain entretien","Imposta il prossimo servizio","Fijar el próximo servicio","Definir a próxima manutenção","Volgende service instellen","Ustaw następny serwis","Nastavit příští servis","Angiv næste service","Ange nästa service","Aseta seuraava huolto","A következő szerviz beállítása"),
    "st.catAnzeige":L("Anzeige und Start","Display and start","Affichage et démarrage","Display e avvio","Pantalla e inicio","Ecrã e arranque","Scherm en start","Wyświetlacz i start","Displej a start","Display og start","Display och start","Näyttö ja käynnistys","Megjelenítés és indítás"),
    "st.catAnzeigeS":L("Sprache, Einheit, Helligkeit …","Language, unit, brightness …","Langue, unité, luminosité …","Lingua, unità, luminosità …","Idioma, unidad, brillo …","Idioma, unidade, brilho …","Taal, eenheid, helderheid …","Język, jednostka, jasność …","Jazyk, jednotka, jas …","Sprog, enhed, lysstyrke …","Språk, enhet, ljusstyrka …","Kieli, yksikkö, kirkkaus …","Nyelv, mértékegység, fényerő …"),
    "st.catSchaltung":L("Schaltung","Gears","Vitesses","Cambio","Cambio","Mudanças","Versnelling","Przerzutka","Řazení","Gear","Växel","Vaihteisto","Váltó"),
    "st.catSchaltungS":L("Elektronische Schaltung (eShift)","Electronic shifting (eShift)","Changement de vitesses électronique (eShift)","Cambio elettronico (eShift)","Cambio electrónico (eShift)","Mudança eletrónica (eShift)","Elektronisch schakelen (eShift)","Elektroniczna zmiana biegów (eShift)","Elektronické řazení (eShift)","Elektronisk gearskift (eShift)","Elektronisk växling (eShift)","Elektroninen vaihteisto (eShift)","Elektronikus váltó (eShift)"),
    "st.catFehler":L("Fehler","Faults","Erreurs","Errori","Errores","Erros","Fouten","Błędy","Chyby","Fejl","Fel","Virheet","Hibák"),
    "st.catFehlerS":L("Fehlerspeicher löschen","Clear the fault memory","Effacer la mémoire des défauts","Cancella la memoria errori","Borrar la memoria de fallos","Apagar a memória de falhas","Foutgeheugen wissen","Wyczyść pamięć błędów","Vymazat paměť chyb","Ryd fejlhukommelsen","Rensa felminnet","Tyhjennä vikamuisti","Hibatár törlése"),
    "st.reading":L("Werte werden gelesen …","Reading values …","Lecture des valeurs …","Lettura dei valori …","Leyendo los valores …","A ler os valores …","Waarden worden gelezen …","Odczyt wartości …","Načítání hodnot …","Læser værdier …","Läser värden …","Luetaan arvoja …","Értékek olvasása …"),
    "st.nothingHere":L("Für dieses Rad gibt es hier nichts einzustellen.","There's nothing to set here for this bike.","Il n'y a rien à régler ici pour ce vélo.","Per questa bici qui non c'è nulla da impostare.","Para esta bici no hay nada que ajustar aquí.","Para esta bicicleta não há nada a definir aqui.","Voor deze fiets valt hier niets in te stellen.","Dla tego roweru nie ma tu nic do ustawienia.","Pro toto kolo zde není co nastavovat.","For denne cykel er der intet at indstille her.","För den här cykeln finns inget att ställa in här.","Tälle pyörälle ei ole täällä mitään säädettävää.","Ehhez a kerékpárhoz itt nincs mit beállítani."),
    "st.saveToBike":L("Ins Rad speichern","Save to the bike","Enregistrer sur le vélo","Salva sulla bici","Guardar en la bici","Guardar na bicicleta","Opslaan op de fiets","Zapisz w rowerze","Uložit do kola","Gem til cyklen","Spara till cykeln","Tallenna pyörään","Mentés a kerékpárra"),
    "st.confirmWrite":L("Änderungen ins Rad schreiben? Die Originalwerte werden gesichert. Nur am eigenen Rad.","Write changes to the bike? The original values are backed up. Only on your own bike.","Écrire les modifications sur le vélo ? Les valeurs d'origine sont sauvegardées. Uniquement sur votre propre vélo.","Scrivere le modifiche sulla bici? I valori originali vengono salvati. Solo sulla propria bici.","¿Escribir los cambios en la bici? Los valores originales se guardan. Solo en tu propia bici.","Escrever as alterações na bicicleta? Os valores originais são guardados. Apenas na sua própria bicicleta.","Wijzigingen naar de fiets schrijven? De originele waarden worden opgeslagen. Alleen op je eigen fiets.","Zapisać zmiany w rowerze? Oryginalne wartości zostaną zabezpieczone. Tylko we własnym rowerze.","Zapsat změny do kola? Původní hodnoty se zálohují. Jen na vlastním kole.","Skriv ændringerne til cyklen? De oprindelige værdier gemmes. Kun på din egen cykel.","Skriva ändringarna till cykeln? Originalvärdena säkerhetskopieras. Endast på din egen cykel.","Kirjoitetaanko muutokset pyörään? Alkuperäiset arvot varmuuskopioidaan. Vain omaan pyörään.","Beírod a módosításokat a kerékpárba? Az eredeti értékek mentésre kerülnek. Csak saját kerékpáron."),
    "st.writing":L("schreibe …","writing …","écriture …","scrittura …","escribiendo …","a escrever …","schrijven …","zapisywanie …","zapisuji …","skriver …","skriver …","kirjoitetaan …","írás …"),
    "st.errPrefix":L("Fehler","Error","Erreur","Errore","Error","Erro","Fout","Błąd","Chyba","Fejl","Fel","Virhe","Hiba"),
    "st.savedN":L("Gespeichert ✓ ({n} geändert)","Saved ✓ ({n} changed)","Enregistré ✓ ({n} modifié)","Salvato ✓ ({n} modificati)","Guardado ✓ ({n} cambiados)","Guardado ✓ ({n} alterados)","Opgeslagen ✓ ({n} gewijzigd)","Zapisano ✓ ({n} zmieniono)","Uloženo ✓ ({n} změněno)","Gemt ✓ ({n} ændret)","Sparat ✓ ({n} ändrade)","Tallennettu ✓ ({n} muutettu)","Mentve ✓ ({n} módosítva)"),
    "st.savedBikeNote":L("Die Änderung ist im Rad gespeichert.","The change is saved in the bike.","La modification est enregistrée dans le vélo.","La modifica è salvata nella bici.","El cambio está guardado en la bici.","A alteração está guardada na bicicleta.","De wijziging is opgeslagen in de fiets.","Zmiana jest zapisana w rowerze.","Změna je uložena v kole.","Ændringen er gemt i cyklen.","Ändringen är sparad i cykeln.","Muutos on tallennettu pyörään.","A módosítás a kerékpárban van mentve."),
    "st.nothingChanged":L("Nichts geändert.","Nothing changed.","Rien n'a été modifié.","Nulla è cambiato.","No se cambió nada.","Nada foi alterado.","Niets gewijzigd.","Nic nie zmieniono.","Nic se nezměnilo.","Intet ændret.","Inget ändrat.","Mitään ei muutettu.","Semmi nem módosult."),
    "st.svcIntro":L("Das Display erinnert dich, wenn der Service fällig ist.","The display reminds you when the service is due.","L'écran te rappelle quand l'entretien est dû.","Il display ti ricorda quando è il momento del servizio.","La pantalla te avisa cuando toca el servicio.","O ecrã lembra-te quando a manutenção está prevista.","Het scherm herinnert je wanneer de service nodig is.","Wyświetlacz przypomni ci, gdy nadejdzie czas serwisu.","Displej ti připomene, až bude čas na servis.","Displayet minder dig, når servicen skal udføres.","Displayen påminner dig när servicen ska göras.","Näyttö muistuttaa, kun huolto on ajankohtainen.","A kijelző emlékeztet, amikor a szerviz esedékes."),
    "st.reading2":L("lese …","reading …","lecture …","lettura …","leyendo …","a ler …","lezen …","odczyt …","načítám …","læser …","läser …","luetaan …","olvasás …"),
    "st.svcCurrent":L("Jetzt eingestellt","Currently set","Actuellement réglé","Impostato ora","Ajustado ahora","Definido agora","Nu ingesteld","Obecnie ustawione","Nyní nastaveno","Aktuelt indstillet","Inställt nu","Nyt asetettu","Jelenleg beállítva"),
    "st.svcNew":L("Neue Erinnerung","New reminder","Nouveau rappel","Nuovo promemoria","Nuevo recordatorio","Novo lembrete","Nieuwe herinnering","Nowe przypomnienie","Nová připomínka","Ny påmindelse","Ny påminnelse","Uusi muistutus","Új emlékeztető"),
    "st.svcByKm":L("Nach Kilometern","By kilometres","Selon les kilomètres","In base ai chilometri","Por kilómetros","Por quilómetros","Op basis van kilometers","Według kilometrów","Podle kilometrů","Efter kilometer","Efter kilometer","Kilometrien mukaan","Kilométer szerint"),
    "st.svcInHowManyKm":L("In wie vielen km","In how many km","Dans combien de km","Tra quanti km","En cuántos km","Em quantos km","Over hoeveel km","Za ile km","Za kolik km","Om hvor mange km","Om hur många km","Monenko km:n päästä","Hány km múlva"),
    "st.svcCurrentKm":L("→ aktuell {v} km Motor-km","→ currently {v} km motor km","→ actuellement {v} km de moteur","→ attualmente {v} km motore","→ actualmente {v} km de motor","→ atualmente {v} km do motor","→ momenteel {v} km motor-km","→ obecnie {v} km silnika","→ aktuálně {v} km motoru","→ aktuelt {v} km motor-km","→ för närvarande {v} km motor-km","→ tällä hetkellä {v} km moottorin km","→ jelenleg {v} km motor-km"),
    "st.svcByDate":L("An einem Datum","On a date","À une date","In una data","En una fecha","Numa data","Op een datum","W określonym dniu","K určitému datu","På en dato","På ett datum","Tiettynä päivänä","Egy adott napon"),
    "st.svcDate":L("Datum","Date","Date","Data","Fecha","Data","Datum","Data","Datum","Dato","Datum","Päivämäärä","Dátum"),
    "st.svcDeleteReminder":L("Erinnerung löschen","Delete reminder","Supprimer le rappel","Elimina promemoria","Eliminar recordatorio","Eliminar lembrete","Herinnering verwijderen","Usuń przypomnienie","Smazat připomínku","Slet påmindelse","Ta bort påminnelse","Poista muistutus","Emlékeztető törlése"),
    "st.svcDoneNote":L("Trägt eine Wartung mit heutigem Datum und aktuellem km-Stand ein – das Rad setzt die „Service fällig\"-Anzeige damit zurück. Das ist der Weg, den auch der Händler nutzt. Es ist aber kein Nachweis, dass ein Service durchgeführt wurde.","Logs a maintenance with today's date and the current km reading – this resets the bike's „Service due\" message. That's also the way the dealer does it. It is not proof that a service was carried out.","Enregistre un entretien avec la date du jour et le kilométrage actuel – le vélo réinitialise ainsi l'affichage « Entretien dû ». C'est aussi la méthode du revendeur. Ce n'est pas une preuve qu'un entretien a été effectué.","Registra una manutenzione con la data odierna e i km attuali – così la bici azzera la segnalazione „Servizio dovuto\". È anche il metodo usato dal rivenditore. Non è però una prova che un servizio sia stato eseguito.","Registra un mantenimiento con la fecha de hoy y los km actuales – así la bici reinicia el aviso „Servicio pendiente\". Es también la forma que usa el distribuidor. No es una prueba de que se haya realizado un servicio.","Regista uma manutenção com a data de hoje e os km atuais – assim a bicicleta repõe o aviso „Manutenção devida\". É também o método que o revendedor usa. Não é prova de que foi feito um serviço.","Registreert een onderhoudsbeurt met de datum van vandaag en de huidige km-stand – zo zet de fiets de melding „Service nodig\" terug. Dit is ook de manier die de dealer gebruikt. Het is geen bewijs dat er een service is uitgevoerd.","Zapisuje przegląd z dzisiejszą datą i aktualnym przebiegiem – dzięki temu rower resetuje komunikat „Serwis wymagany\". Tak robi też sprzedawca. Nie jest to dowód, że serwis został wykonany.","Zapíše údržbu s dnešním datem a aktuálním stavem km – kolo tím vynuluje hlášení „Servis nutný\". Tak to dělá i prodejce. Není to doklad, že servis proběhl.","Registrerer et eftersyn med dagens dato og den aktuelle km-stand – så nulstiller cyklen meldingen „Service påkrævet\". Det er også den måde, forhandleren bruger. Det er ikke et bevis for, at et service er udført.","Registrerar ett underhåll med dagens datum och aktuell km-ställning – så nollställer cykeln meddelandet „Service krävs\". Det är också sättet som återförsäljaren använder. Det är inget bevis på att en service har utförts.","Kirjaa huollon tämän päivän päivämäärällä ja nykyisellä km-lukemalla – näin pyörä nollaa „Huolto tarpeen\" -ilmoituksen. Näin tekee myös jälleenmyyjä. Se ei ole todiste siitä, että huolto on tehty.","Beír egy karbantartást a mai dátummal és az aktuális km-állással – a kerékpár ezzel visszaállítja a „Szerviz esedékes\" jelzést. Ezt az utat használja a kereskedő is. Nem bizonyítja, hogy a szervizt elvégezték."),
    "st.svcDoneBtn":L("✓ Service als erledigt eintragen","✓ Log service as done","✓ Marquer l'entretien comme effectué","✓ Registra il servizio come eseguito","✓ Registrar el servicio como realizado","✓ Registar a manutenção como feita","✓ Service als voltooid registreren","✓ Oznacz serwis jako wykonany","✓ Zapsat servis jako provedený","✓ Registrer service som udført","✓ Registrera service som utförd","✓ Merkitse huolto tehdyksi","✓ Szerviz megjelölése elvégzettként"),
    "st.svcOrDirect":L("— oder Fälligkeit direkt setzen (klappt nicht auf allen Motoren) —","— or set the due point directly (doesn't work on all motors) —","— ou définir l'échéance directement (ne fonctionne pas sur tous les moteurs) —","— oppure imposta direttamente la scadenza (non funziona su tutti i motori) —","— o fijar directamente el vencimiento (no funciona en todos los motores) —","— ou definir diretamente o vencimento (não funciona em todos os motores) —","— of de vervaldatum direct instellen (werkt niet op alle motoren) —","— albo ustaw termin bezpośrednio (nie działa na wszystkich silnikach) —","— nebo nastavit termín přímo (nefunguje na všech motorech) —","— eller angiv forfaldet direkte (virker ikke på alle motorer) —","— eller ställ in förfallot direkt (fungerar inte på alla motorer) —","— tai aseta eräpäivä suoraan (ei toimi kaikissa moottoreissa) —","— vagy állítsd be közvetlenül az esedékességet (nem minden motoron működik) —"),
    "st.svcDoneConfirm":L("Eine Wartung mit heutigem Datum und aktuellem km-Stand ins Rad eintragen? Das setzt die Service-Erinnerung zurück. Nur am eigenen Rad.","Log a maintenance with today's date and the current km reading in the bike? This resets the service reminder. Only on your own bike.","Enregistrer un entretien avec la date du jour et le kilométrage actuel dans le vélo ? Cela réinitialise le rappel d'entretien. Uniquement sur votre propre vélo.","Registrare nella bici una manutenzione con la data odierna e i km attuali? Questo azzera il promemoria di servizio. Solo sulla propria bici.","¿Registrar en la bici un mantenimiento con la fecha de hoy y los km actuales? Esto reinicia el recordatorio de servicio. Solo en tu propia bici.","Registar na bicicleta uma manutenção com a data de hoje e os km atuais? Isto repõe o lembrete de manutenção. Apenas na sua própria bicicleta.","Een onderhoudsbeurt met de datum van vandaag en de huidige km-stand in de fiets registreren? Dit zet de serviceherinnering terug. Alleen op je eigen fiets.","Zapisać w rowerze przegląd z dzisiejszą datą i aktualnym przebiegiem? To zresetuje przypomnienie o serwisie. Tylko we własnym rowerze.","Zapsat do kola údržbu s dnešním datem a aktuálním stavem km? Tím se vynuluje připomínka servisu. Jen na vlastním kole.","Registrere et eftersyn med dagens dato og den aktuelle km-stand i cyklen? Det nulstiller servicepåmindelsen. Kun på din egen cykel.","Registrera ett underhåll med dagens datum och aktuell km-ställning i cykeln? Det nollställer servicepåminnelsen. Endast på din egen cykel.","Kirjataanko pyörään huolto tämän päivän päivämäärällä ja nykyisellä km-lukemalla? Tämä nollaa huoltomuistutuksen. Vain omaan pyörään.","Beírsz egy karbantartást a mai dátummal és az aktuális km-állással a kerékpárba? Ez visszaállítja a szerviz-emlékeztetőt. Csak saját kerékpáron."),
    "st.svcEntering":L("trage ein …","entering …","enregistrement …","registrazione …","registrando …","a registar …","invoeren …","zapisywanie …","zapisuji …","registrerer …","registrerar …","kirjataan …","beírás …"),
    "st.svcResetting":L("Erinnerung zurücksetzen …","Resetting reminder …","Réinitialisation du rappel …","Ripristino del promemoria …","Reiniciando el recordatorio …","A repor o lembrete …","Herinnering terugzetten …","Resetowanie przypomnienia …","Resetování připomínky …","Nulstiller påmindelse …","Återställer påminnelse …","Nollataan muistutusta …","Emlékeztető visszaállítása …"),
    "st.svcDoneNoAck":L("Dein Motor hat den Service-Eintrag nicht bestätigt (keine Antwort).","Your motor didn't confirm the service entry (no response).","Ton moteur n'a pas confirmé l'enregistrement du service (aucune réponse).","Il tuo motore non ha confermato la registrazione del servizio (nessuna risposta).","Tu motor no confirmó el registro del servicio (sin respuesta).","O teu motor não confirmou o registo da manutenção (sem resposta).","Je motor heeft de serviceregistratie niet bevestigd (geen antwoord).","Twój silnik nie potwierdził wpisu serwisowego (brak odpowiedzi).","Tvůj motor nepotvrdil zápis servisu (bez odpovědi).","Din motor bekræftede ikke serviceregistreringen (intet svar).","Din motor bekräftade inte serviceregistreringen (inget svar).","Moottorisi ei vahvistanut huoltomerkintää (ei vastausta).","A motorod nem erősítette meg a szervizbejegyzést (nincs válasz)."),
    "st.svcDoneOk":L("Service eingetragen ✓","Service logged ✓","Entretien enregistré ✓","Servizio registrato ✓","Servicio registrado ✓","Manutenção registada ✓","Service geregistreerd ✓","Serwis zapisany ✓","Servis zapsán ✓","Service registreret ✓","Service registrerad ✓","Huolto kirjattu ✓","Szerviz beírva ✓"),
    "st.svcDoneOkNote":L("Die „Service fällig\"-Anzeige ist damit zurückgesetzt.","The „Service due\" display is now reset.","L'affichage « Entretien dû » est désormais réinitialisé.","La segnalazione „Servizio dovuto\" è ora azzerata.","El aviso „Servicio pendiente\" queda así reiniciado.","O aviso „Manutenção devida\" fica assim reposto.","De melding „Service nodig\" is daarmee teruggezet.","Komunikat „Serwis wymagany\" został tym samym zresetowany.","Hlášení „Servis nutný\" je tím vynulováno.","Meldingen „Service påkrævet\" er dermed nulstillet.","Meddelandet „Service krävs\" är därmed nollställt.","„Huolto tarpeen\" -ilmoitus on nyt nollattu.","A „Szerviz esedékes\" jelzés ezzel visszaállt."),
    "st.svcSaveConfirm":L("Service-Erinnerung ins Rad schreiben? Nur am eigenen Rad.","Write the service reminder to the bike? Only on your own bike.","Écrire le rappel d'entretien sur le vélo ? Uniquement sur votre propre vélo.","Scrivere il promemoria di servizio sulla bici? Solo sulla propria bici.","¿Escribir el recordatorio de servicio en la bici? Solo en tu propia bici.","Escrever o lembrete de manutenção na bicicleta? Apenas na sua própria bicicleta.","De serviceherinnering naar de fiets schrijven? Alleen op je eigen fiets.","Zapisać przypomnienie o serwisie w rowerze? Tylko we własnym rowerze.","Zapsat připomínku servisu do kola? Jen na vlastním kole.","Skrive servicepåmindelsen til cyklen? Kun på din egen cykel.","Skriva servicepåminnelsen till cykeln? Endast på din egen cykel.","Kirjoitetaanko huoltomuistutus pyörään? Vain omaan pyörään.","Beírod a szerviz-emlékeztetőt a kerékpárba? Csak saját kerékpáron."),
    "st.svcAtKm":L("bei {v} km","at {v} km","à {v} km","a {v} km","a {v} km","aos {v} km","bij {v} km","przy {v} km","při {v} km","ved {v} km","vid {v} km","{v} km:n kohdalla","{v} km-nél"),
    "st.svcOnDate":L("am {v}","on {v}","le {v}","il {v}","el {v}","em {v}","op {v}","dnia {v}","dne {v}","den {v}","den {v}","{v}","ekkor: {v}"),
    "st.svcNotSet":L("nicht eingestellt","not set","non défini","non impostato","no configurado","não definido","niet ingesteld","nie ustawiono","nenastaveno","ikke indstillet","inte inställt","ei asetettu","nincs beállítva"),
    "st.svcSavedOk":L("Service-Erinnerung gespeichert ✓","Service reminder saved ✓","Rappel d'entretien enregistré ✓","Promemoria di servizio salvato ✓","Recordatorio de servicio guardado ✓","Lembrete de manutenção guardado ✓","Serviceherinnering opgeslagen ✓","Przypomnienie o serwisie zapisane ✓","Připomínka servisu uložena ✓","Servicepåmindelse gemt ✓","Servicepåminnelse sparad ✓","Huoltomuistutus tallennettu ✓","Szerviz-emlékeztető mentve ✓"),
    "st.svcSavedNote":L("Die Erinnerung ist im Rad gespeichert.","The reminder is saved in the bike.","Le rappel est enregistré dans le vélo.","Il promemoria è salvato nella bici.","El recordatorio está guardado en la bici.","O lembrete está guardado na bicicleta.","De herinnering is opgeslagen in de fiets.","Przypomnienie jest zapisane w rowerze.","Připomínka je uložena v kole.","Påmindelsen er gemt i cyklen.","Påminnelsen är sparad i cykeln.","Muistutus on tallennettu pyörään.","Az emlékeztető a kerékpárban van mentve."),
    "st.svcSaveNoAck":L("Dein Motor hat die Service-Erinnerung nicht bestätigt (keine Antwort). Bei manchen Modellen klappt das direkte Ändern leider nicht – ich schau mir das an.","Your motor didn't confirm the service reminder (no response). On some models the direct change unfortunately doesn't work – I'll look into it.","Ton moteur n'a pas confirmé le rappel d'entretien (aucune réponse). Sur certains modèles, la modification directe ne fonctionne hélas pas – je regarde ça.","Il tuo motore non ha confermato il promemoria di servizio (nessuna risposta). Su alcuni modelli la modifica diretta purtroppo non funziona – ci do un'occhiata.","Tu motor no confirmó el recordatorio de servicio (sin respuesta). En algunos modelos el cambio directo lamentablemente no funciona – lo voy a mirar.","O teu motor não confirmou o lembrete de manutenção (sem resposta). Em alguns modelos a alteração direta infelizmente não funciona – vou ver isso.","Je motor heeft de serviceherinnering niet bevestigd (geen antwoord). Bij sommige modellen werkt het direct wijzigen helaas niet – ik ga ernaar kijken.","Twój silnik nie potwierdził przypomnienia o serwisie (brak odpowiedzi). W niektórych modelach bezpośrednia zmiana niestety nie działa – przyjrzę się temu.","Tvůj motor nepotvrdil připomínku servisu (bez odpovědi). U některých modelů přímá změna bohužel nefunguje – podívám se na to.","Din motor bekræftede ikke servicepåmindelsen (intet svar). På nogle modeller virker den direkte ændring desværre ikke – jeg kigger på det.","Din motor bekräftade inte servicepåminnelsen (inget svar). På vissa modeller fungerar den direkta ändringen tyvärr inte – jag tittar på det.","Moottorisi ei vahvistanut huoltomuistutusta (ei vastausta). Joissakin malleissa suora muuttaminen ei valitettavasti onnistu – selvitän asiaa.","A motorod nem erősítette meg a szerviz-emlékeztetőt (nincs válasz). Egyes modelleknél a közvetlen módosítás sajnos nem működik – megnézem."),
    "st.svcDelConfirm":L("Service-Erinnerung löschen?","Delete the service reminder?","Supprimer le rappel d'entretien ?","Eliminare il promemoria di servizio?","¿Eliminar el recordatorio de servicio?","Eliminar o lembrete de manutenção?","Serviceherinnering verwijderen?","Usunąć przypomnienie o serwisie?","Smazat připomínku servisu?","Slette servicepåmindelsen?","Ta bort servicepåminnelsen?","Poistetaanko huoltomuistutus?","Törlöd a szerviz-emlékeztetőt?"),
    "st.deleting":L("lösche …","deleting …","suppression …","eliminazione …","eliminando …","a eliminar …","verwijderen …","usuwanie …","mažu …","sletter …","tar bort …","poistetaan …","törlés …"),
    "st.svcDelOk":L("Service-Erinnerung gelöscht ✓","Service reminder deleted ✓","Rappel d'entretien supprimé ✓","Promemoria di servizio eliminato ✓","Recordatorio de servicio eliminado ✓","Lembrete de manutenção eliminado ✓","Serviceherinnering verwijderd ✓","Przypomnienie o serwisie usunięte ✓","Připomínka servisu smazána ✓","Servicepåmindelse slettet ✓","Servicepåminnelse borttagen ✓","Huoltomuistutus poistettu ✓","Szerviz-emlékeztető törölve ✓"),
    "st.svcDelNote":L("Die Erinnerung ist entfernt.","The reminder is removed.","Le rappel est supprimé.","Il promemoria è rimosso.","El recordatorio se ha eliminado.","O lembrete foi removido.","De herinnering is verwijderd.","Przypomnienie zostało usunięte.","Připomínka je odstraněna.","Påmindelsen er fjernet.","Påminnelsen är borttagen.","Muistutus on poistettu.","Az emlékeztető eltávolítva."),
    "st.svcDelNoAck":L("Dein Motor hat das Löschen der Service-Erinnerung nicht bestätigt (keine Antwort). Bei manchen Modellen klappt das direkte Ändern leider nicht – ich schau mir das an.","Your motor didn't confirm the deletion of the service reminder (no response). On some models the direct change unfortunately doesn't work – I'll look into it.","Ton moteur n'a pas confirmé la suppression du rappel d'entretien (aucune réponse). Sur certains modèles, la modification directe ne fonctionne hélas pas – je regarde ça.","Il tuo motore non ha confermato l'eliminazione del promemoria di servizio (nessuna risposta). Su alcuni modelli la modifica diretta purtroppo non funziona – ci do un'occhiata.","Tu motor no confirmó la eliminación del recordatorio de servicio (sin respuesta). En algunos modelos el cambio directo lamentablemente no funciona – lo voy a mirar.","O teu motor não confirmou a eliminação do lembrete de manutenção (sem resposta). Em alguns modelos a alteração direta infelizmente não funciona – vou ver isso.","Je motor heeft het verwijderen van de serviceherinnering niet bevestigd (geen antwoord). Bij sommige modellen werkt het direct wijzigen helaas niet – ik ga ernaar kijken.","Twój silnik nie potwierdził usunięcia przypomnienia o serwisie (brak odpowiedzi). W niektórych modelach bezpośrednia zmiana niestety nie działa – przyjrzę się temu.","Tvůj motor nepotvrdil smazání připomínky servisu (bez odpovědi). U některých modelů přímá změna bohužel nefunguje – podívám se na to.","Din motor bekræftede ikke sletningen af servicepåmindelsen (intet svar). På nogle modeller virker den direkte ændring desværre ikke – jeg kigger på det.","Din motor bekräftade inte borttagningen av servicepåminnelsen (inget svar). På vissa modeller fungerar den direkta ändringen tyvärr inte – jag tittar på det.","Moottorisi ei vahvistanut huoltomuistutuksen poistoa (ei vastausta). Joissakin malleissa suora muuttaminen ei valitettavasti onnistu – selvitän asiaa.","A motorod nem erősítette meg a szerviz-emlékeztető törlését (nincs válasz). Egyes modelleknél a közvetlen módosítás sajnos nem működik – megnézem."),
    "st.motorRetry":L("Motor antwortet nicht – zweiter Versuch …","Motor isn't responding – second attempt …","Le moteur ne répond pas – deuxième essai …","Il motore non risponde – secondo tentativo …","El motor no responde – segundo intento …","O motor não responde – segunda tentativa …","Motor reageert niet – tweede poging …","Silnik nie odpowiada – druga próba …","Motor neodpovídá – druhý pokus …","Motoren svarer ikke – andet forsøg …","Motorn svarar inte – andra försöket …","Moottori ei vastaa – toinen yritys …","A motor nem válaszol – második próbálkozás …"),
    "st.faultsReading":L("Fehlerspeicher wird gelesen …","Reading the fault memory …","Lecture de la mémoire des défauts …","Lettura della memoria errori …","Leyendo la memoria de fallos …","A ler a memória de falhas …","Foutgeheugen wordt gelezen …","Odczyt pamięci błędów …","Načítání paměti chyb …","Læser fejlhukommelsen …","Läser felminnet …","Luetaan vikamuistia …","A hibatár olvasása …"),
    "st.faultsUnreadable":L("Fehlerspeicher nicht lesbar:","Fault memory not readable:","Mémoire des défauts illisible :","Memoria errori non leggibile:","Memoria de fallos no legible:","Memória de falhas ilegível:","Foutgeheugen niet leesbaar:","Pamięć błędów nie do odczytu:","Paměť chyb nelze přečíst:","Fejlhukommelsen kan ikke læses:","Felminnet kan inte läsas:","Vikamuistia ei voi lukea:","A hibatár nem olvasható:"),
    "st.faultsIntro":L("Gespeicherte Fehler aus Motor und Akku, in Klartext. Tippe „Was tun?\" für Hinweise.","Stored faults from motor and battery, in plain language. Tap „What to do?\" for tips.","Erreurs enregistrées du moteur et de la batterie, en clair. Touche « Que faire ? » pour des conseils.","Errori memorizzati di motore e batteria, in chiaro. Tocca „Cosa fare?\" per i suggerimenti.","Fallos guardados del motor y la batería, en lenguaje claro. Toca „¿Qué hacer?\" para ver consejos.","Falhas guardadas do motor e da bateria, em linguagem simples. Toca em „O que fazer?\" para dicas.","Opgeslagen fouten van motor en accu, in gewone taal. Tik op „Wat te doen?\" voor tips.","Zapisane błędy silnika i akumulatora, w prostym języku. Dotknij „Co robić?\", aby zobaczyć wskazówki.","Uložené chyby z motoru a baterie, srozumitelně. Klepni na „Co dělat?\" pro rady.","Gemte fejl fra motor og batteri, i klar tale. Tryk på „Hvad gør man?\" for tips.","Sparade fel från motor och batteri, i klartext. Tryck på „Vad gör man?\" för tips.","Tallennetut virheet moottorista ja akusta, selkokielellä. Napauta „Mitä tehdä?\" saadaksesi vinkkejä.","A motor és az akkumulátor tárolt hibái, közérthetően. Koppints a „Mi a teendő?\" gombra tippekért."),
    "st.faultsWhatToDo":L("Was tun?","What to do?","Que faire ?","Cosa fare?","¿Qué hacer?","O que fazer?","Wat te doen?","Co robić?","Co dělat?","Hvad gør man?","Vad gör man?","Mitä tehdä?","Mi a teendő?"),
    "st.faultsClear":L("Fehlerspeicher löschen","Clear the fault memory","Effacer la mémoire des défauts","Cancella la memoria errori","Borrar la memoria de fallos","Apagar a memória de falhas","Foutgeheugen wissen","Wyczyść pamięć błędów","Vymazat paměť chyb","Ryd fejlhukommelsen","Rensa felminnet","Tyhjennä vikamuisti","Hibatár törlése"),
    "st.faultsNoneStored":L("Keine Fehler gespeichert","No faults stored","Aucune erreur enregistrée","Nessun errore memorizzato","No hay fallos guardados","Nenhuma falha guardada","Geen fouten opgeslagen","Brak zapisanych błędów","Žádné uložené chyby","Ingen fejl gemt","Inga fel sparade","Ei tallennettuja virheitä","Nincs tárolt hiba"),
    "st.faultsTimeout":L("nicht lesbar (Timeout)","not readable (timeout)","illisible (délai dépassé)","non leggibile (timeout)","no legible (tiempo agotado)","ilegível (tempo esgotado)","niet leesbaar (time-out)","nie do odczytu (przekroczono czas)","nečitelné (vypršel čas)","ikke læsbar (timeout)","inte läsbar (timeout)","ei luettavissa (aikakatkaisu)","nem olvasható (időtúllépés)"),
    "st.faultNoText":L("Für diesen Code liegt uns noch kein Klartext vor — bitte Protokoll speichern und einschicken.","We don't have a plain-text description for this code yet — please save the log and send it in.","Nous n'avons pas encore de description en clair pour ce code — enregistre le journal et envoie-le.","Per questo codice non abbiamo ancora una descrizione in chiaro — salva il registro e invialo.","Todavía no tenemos una descripción en texto claro para este código — guarda el registro y envíalo.","Ainda não temos uma descrição em texto claro para este código — guarda o registo e envia-o.","We hebben nog geen begrijpelijke tekst voor deze code — sla het logboek op en stuur het in.","Nie mamy jeszcze opisu tego kodu w prostym języku — zapisz dziennik i wyślij go.","Pro tento kód zatím nemáme srozumitelný popis — ulož protokol a pošli ho.","Vi har endnu ikke en forklaring i klar tale for denne kode — gem loggen og send den ind.","Vi har ännu ingen klartextbeskrivning för den här koden — spara loggen och skicka in den.","Tälle koodille ei ole vielä selkokielistä kuvausta — tallenna loki ja lähetä se.","Ehhez a kódhoz még nincs közérthető leírásunk — kérlek, mentsd el a naplót, és küldd be."),
    "st.faultsClearConfirm":L("Fehlerspeicher wirklich löschen? Gespeicherte Fehler gehen verloren, aktive erscheinen wieder. Nur am eigenen Rad.","Really clear the fault memory? Stored faults are lost, active ones reappear. Only on your own bike.","Vraiment effacer la mémoire des défauts ? Les défauts enregistrés sont perdus, les actifs réapparaissent. Uniquement sur votre propre vélo.","Cancellare davvero la memoria errori? Gli errori memorizzati vanno persi, quelli attivi riappaiono. Solo sulla propria bici.","¿Borrar realmente la memoria de fallos? Los fallos guardados se pierden, los activos reaparecen. Solo en tu propia bici.","Apagar mesmo a memória de falhas? As falhas guardadas perdem-se, as ativas voltam a aparecer. Apenas na sua própria bicicleta.","Foutgeheugen echt wissen? Opgeslagen fouten gaan verloren, actieve verschijnen weer. Alleen op je eigen fiets.","Na pewno wyczyścić pamięć błędów? Zapisane błędy zostaną utracone, aktywne pojawią się ponownie. Tylko we własnym rowerze.","Opravdu vymazat paměť chyb? Uložené chyby se ztratí, aktivní se objeví znovu. Jen na vlastním kole.","Vil du virkelig rydde fejlhukommelsen? Gemte fejl går tabt, aktive dukker op igen. Kun på din egen cykel.","Vill du verkligen rensa felminnet? Sparade fel går förlorade, aktiva dyker upp igen. Endast på din egen cykel.","Haluatko varmasti tyhjentää vikamuistin? Tallennetut virheet katoavat, aktiiviset tulevat takaisin. Vain omaan pyörään.","Biztosan törlöd a hibatárat? A tárolt hibák elvesznek, az aktívak újra megjelennek. Csak saját kerékpáron."),
    "st.faultsCleared":L("Fehlerspeicher gelöscht ✓","Fault memory cleared ✓","Mémoire des défauts effacée ✓","Memoria errori cancellata ✓","Memoria de fallos borrada ✓","Memória de falhas apagada ✓","Foutgeheugen gewist ✓","Pamięć błędów wyczyszczona ✓","Paměť chyb vymazána ✓","Fejlhukommelse ryddet ✓","Felminnet rensat ✓","Vikamuisti tyhjennetty ✓","Hibatár törölve ✓"),
    "st.faultsClearedNote":L("Die gespeicherten Fehler sind gelöscht.","The stored faults are cleared.","Les défauts enregistrés sont effacés.","Gli errori memorizzati sono cancellati.","Los fallos guardados se han borrado.","As falhas guardadas foram apagadas.","De opgeslagen fouten zijn gewist.","Zapisane błędy zostały usunięte.","Uložené chyby jsou vymazány.","De gemte fejl er ryddet.","De sparade felen är rensade.","Tallennetut virheet on tyhjennetty.","A tárolt hibák törölve."),
    "st.faultsPartlyRejected":L("Teilweise abgelehnt — {ok} ok, {rej} abgelehnt (siehe Support-Paket)","Partly rejected — {ok} ok, {rej} rejected (see support package)","Partiellement refusé — {ok} ok, {rej} refusés (voir le pack de support)","Parzialmente rifiutato — {ok} ok, {rej} rifiutati (vedi pacchetto di supporto)","Parcialmente rechazado — {ok} ok, {rej} rechazados (ver paquete de soporte)","Parcialmente rejeitado — {ok} ok, {rej} rejeitados (ver pacote de suporte)","Deels geweigerd — {ok} ok, {rej} geweigerd (zie supportpakket)","Częściowo odrzucono — {ok} ok, {rej} odrzucono (zob. pakiet wsparcia)","Částečně odmítnuto — {ok} ok, {rej} odmítnuto (viz balíček podpory)","Delvist afvist — {ok} ok, {rej} afvist (se supportpakke)","Delvis avvisat — {ok} ok, {rej} avvisade (se supportpaket)","Osittain hylätty — {ok} ok, {rej} hylätty (ks. tukipaketti)","Részben elutasítva — {ok} ok, {rej} elutasítva (lásd a támogatási csomagot)"),
    "st.readFirst":L("Bitte zuerst „Verbinden & Auslesen\" (Tab „Mein E-Bike\").","Please „Connect & read\" first (tab „My eBike\").","Fais d'abord « Connecter & lire » (onglet « Mon eBike »).","Prima „Collega e leggi\" (scheda „Il mio eBike\").","Primero „Conectar y leer\" (pestaña „Mi eBike\").","Primeiro „Ligar e ler\" (separador „O meu eBike\").","Eerst „Verbinden & uitlezen\" (tabblad „Mijn eBike\").","Najpierw „Połącz i odczytaj\" (zakładka „Mój eBike\").","Nejprve „Připojit a načíst\" (záložka „Můj eBike\").","Først „Forbind & udlæs\" (fanen „Min eBike\").","Först „Anslut & läs av\" (fliken „Min eBike\").","Ensin „Yhdistä ja lue\" (välilehti „Oma eBike\").","Kérlek, először „Csatlakozás és olvasás\" (az „Az e-bike-om\" fül)."),
    "k.unread":L("nicht lesbar","not readable","illisible","non leggibile","no legible","ilegível","niet leesbaar","nie do odczytania","nelze přečíst","kan ikke læses","går inte att läsa","ei luettavissa","nem olvasható"),
    "k.unset":L("nicht gesetzt","not set","non défini","non impostato","no configurado","não definido","niet ingesteld","nie ustawiono","nenastaveno","ikke indstillet","inte inställt","ei asetettu","nincs beállítva"),
    "k.dueAt":L("fällig bei {v}","due at {v}","prévu à {v}","previsto a {v}","previsto a los {v}","prevista aos {v}","bij {v}","przy {v}","při {v}","ved {v}","vid {v}","kun ajettu {v}","esedékes: {v}"),
    "k.auto":L("Automatik","Automatic","Automatique","Automatica","Automático","Automático","Automatisch","Automatycznie","Automaticky","Automatisk","Automatiskt","Automaattinen","Automatikus"),
    "k.manual":L("Manuell","Manual","Manuel","Manuale","Manual","Manual","Handmatig","Ręcznie","Ručně","Manuelt","Manuellt","Manuaalinen","Kézi"),
    "k.handYes":L("von Hand Ja","by hand: yes","à la main : oui","a mano: sì","a mano: sí","à mão: sim","met de hand: ja","ręcznie: tak","ručně: ano","manuelt: ja","för hand: ja","käsin: kyllä","kézzel: igen"),
    "k.handNo":L("von Hand Nein","by hand: no","à la main : non","a mano: no","a mano: no","à mão: não","met de hand: nee","ręcznie: nie","ručně: ne","manuelt: nej","för hand: nej","käsin: ei","kézzel: nem"),
    "k.shows":L("Anzeige {v}","display {v}","affichage {v}","display {v}","pantalla {v}","ecrã {v}","display {v}","wyświetlacz {v}","displej {v}","display {v}","display {v}","näyttö {v}","kijelző: {v}"),
    "k.tamper":L("Manipulation!","Tampering!","Manipulation !","Manipolazione!","¡Manipulación!","Manipulação!","Manipulatie!","Manipulacja!","Manipulace!","Manipulation!","Manipulation!","Manipulointi!","Manipuláció!"),
    "k.good2":L("sehr gut","very good","très bon","molto buono","muy bueno","muito bom","zeer goed","bardzo dobry","velmi dobrý","meget god","mycket bra","erittäin hyvä","nagyon jó"),
    "k.good1":L("gut","good","bon","buono","bueno","bom","goed","dobry","dobrý","god","bra","hyvä","jó"),
    "k.good0":L("mäßig","fair","moyen","discreto","regular","razoável","matig","średni","průměrný","middel","måttligt","kohtalainen","közepes"),
    "k.rest":L("Rest {v}","{v} left","reste {v}","restano {v}","quedan {v}","restam {v}","nog {v}","zostało {v}","zbývá {v}","{v} tilbage","{v} kvar","jäljellä {v}","maradt {v}"),
    "k.built":L("Baujahr","Year of manufacture","Année de fabrication","Anno di produzione","Año de fabricación","Ano de fabrico","Bouwjaar","Rok produkcji","Rok výroby","Produktionsår","Tillverkningsår","Valmistusvuosi","Gyártási év"),
    "k.bat2":L("Zweiter Akku (DualBattery)","Second battery (DualBattery)","Deuxième batterie (DualBattery)","Seconda batteria (DualBattery)","Segunda batería (DualBattery)","Segunda bateria (DualBattery)","Tweede accu (DualBattery)","Drugi akumulator (DualBattery)","Druhá baterie (DualBattery)","Andet batteri (DualBattery)","Andra batteriet (DualBattery)","Toinen akku (DualBattery)","Második akkumulátor (DualBattery)"),
    "k.at":L("bei {v}","at {v}","à {v}","a {v}","a los {v}","aos {v}","bij {v}","przy {v}","při {v}","ved {v}","vid {v}","{v} kohdalla","{v}-nél"),
    "k.hist":L("Vergangene Wartungen, wie im Rad gespeichert.","Past services as stored in the bike.","Entretiens passés, tels qu’enregistrés dans le vélo.","Interventi passati, come salvati nella bici.","Mantenimientos anteriores, tal como están guardados en la bici.","Revisões anteriores, tal como guardadas na bicicleta.","Eerdere onderhoudsbeurten, zoals opgeslagen in de fiets.","Poprzednie przeglądy zapisane w rowerze.","Minulé servisy, jak jsou uložené v kole.","Tidligere service, som gemt i cyklen.","Tidigare service, som den är sparad i cykeln.","Aiemmat huollot pyörään tallennettuina.","Korábbi szervizek, ahogy a kerékpár tárolja."),
    "k.noHist":L("Keine Service-Historie im Rad gespeichert.","No service history stored in the bike.","Aucun historique d’entretien enregistré dans le vélo.","Nessuno storico assistenza salvato nella bici.","No hay historial de servicio guardado en la bici.","Nenhum histórico de revisões guardado na bicicleta.","Geen onderhoudsgeschiedenis in de fiets opgeslagen.","Brak historii serwisowej w rowerze.","V kole není uložená žádná historie servisu.","Ingen servicehistorik gemt i cyklen.","Ingen servicehistorik sparad i cykeln.","Pyörään ei ole tallennettu huoltohistoriaa.","A kerékpárban nincs tárolt szerviztörténet."),
    "st.noLight":L("Kein Licht","No light","Pas d'éclairage","Nessuna luce","Sin luz","Sem luz","Geen licht","Brak światła","Žádné světlo","Intet lys","Inget ljus","Ei valoa","Nincs világítás"),
    "st.restoreConfirm":L("Einstellungen aus dem Backup wiederherstellen? {n} gespeicherte Werte (Licht, Service, Anzeige, Schaltung) werden ins Rad geschrieben. Nur am eigenen Rad.","Restore settings from the backup? {n} saved values (light, service, display, gears) will be written to the bike. Only on your own bike.","Restaurer les réglages depuis la sauvegarde ? {n} valeurs enregistrées (éclairage, entretien, affichage, vitesses) seront écrites sur le vélo. Uniquement sur votre propre vélo.","Ripristinare le impostazioni dal backup? {n} valori salvati (luce, servizio, display, cambio) verranno scritti sulla bici. Solo sulla propria bici.","¿Restaurar los ajustes desde la copia de seguridad? {n} valores guardados (luz, servicio, pantalla, cambio) se escribirán en la bici. Solo en tu propia bici.","Restaurar as definições a partir do backup? {n} valores guardados (luz, manutenção, ecrã, mudanças) serão escritos na bicicleta. Apenas na sua própria bicicleta.","Instellingen herstellen vanuit de back-up? {n} opgeslagen waarden (licht, service, scherm, versnelling) worden naar de fiets geschreven. Alleen op je eigen fiets.","Przywrócić ustawienia z kopii zapasowej? {n} zapisanych wartości (światło, serwis, wyświetlacz, przerzutka) zostanie zapisanych w rowerze. Tylko we własnym rowerze.","Obnovit nastavení ze zálohy? Do kola se zapíše {n} uložených hodnot (světlo, servis, displej, řazení). Jen na vlastním kole.","Gendanne indstillinger fra backup? {n} gemte værdier (lys, service, display, gear) skrives til cyklen. Kun på din egen cykel.","Återställa inställningar från backup? {n} sparade värden (ljus, service, display, växel) skrivs till cykeln. Endast på din egen cykel.","Palautetaanko asetukset varmuuskopiosta? {n} tallennettua arvoa (valo, huolto, näyttö, vaihteet) kirjoitetaan pyörään. Vain omaan pyörään.","Visszaállítod a beállításokat a mentésből? {n} mentett érték (világítás, szerviz, kijelző, váltó) íródik a kerékpárba. Csak saját kerékpáron."),
    "st.clearChangelogConfirm":L("Änderungs-Protokoll wirklich leeren?","Really clear the change log?","Vraiment vider le journal des modifications ?","Svuotare davvero il registro delle modifiche?","¿Vaciar realmente el registro de cambios?","Esvaziar mesmo o registo de alterações?","Wijzigingslogboek echt wissen?","Na pewno wyczyścić dziennik zmian?","Opravdu vyprázdnit protokol změn?","Vil du virkelig rydde ændringsloggen?","Vill du verkligen tömma ändringsloggen?","Haluatko varmasti tyhjentää muutoslokin?","Biztosan kiüríted a módosítási naplót?"),
    "st.faultsClearNote":L("ℹ️ Löscht nur gespeicherte, behebbare Einträge — genau wie das Bosch-Diagnosetool. Ein Fehler, dessen Ursache noch besteht, wird sofort wieder eingetragen. Richtig weg ist er erst, wenn die Ursache behoben ist.","ℹ️ Only clears stored, fixable entries — just like the Bosch diagnostic tool. A fault whose cause still exists is logged again right away. It only truly goes away once the cause is fixed.","ℹ️ N'efface que les entrées enregistrées et réparables — comme l'outil de diagnostic Bosch. Un défaut dont la cause persiste est réenregistré aussitôt. Il ne disparaît vraiment qu'une fois la cause corrigée.","ℹ️ Cancella solo le voci memorizzate e risolvibili — proprio come lo strumento diagnostico Bosch. Un errore la cui causa è ancora presente viene registrato di nuovo subito. Sparisce davvero solo quando la causa è risolta.","ℹ️ Solo borra entradas guardadas y solucionables — igual que la herramienta de diagnóstico Bosch. Un fallo cuya causa persiste se vuelve a registrar enseguida. Solo desaparece de verdad cuando se corrige la causa.","ℹ️ Só apaga entradas guardadas e corrigíveis — tal como a ferramenta de diagnóstico Bosch. Uma falha cuja causa ainda existe é registada de novo logo. Só desaparece de vez quando a causa é corrigida.","ℹ️ Wist alleen opgeslagen, oplosbare meldingen — net als de Bosch-diagnosetool. Een fout waarvan de oorzaak nog bestaat, wordt meteen weer vastgelegd. Hij is pas echt weg als de oorzaak is verholpen.","ℹ️ Usuwa tylko zapisane, naprawialne wpisy — tak jak narzędzie diagnostyczne Bosch. Błąd, którego przyczyna nadal istnieje, zostaje od razu zapisany ponownie. Zniknie dopiero po usunięciu przyczyny.","ℹ️ Maže jen uložené, odstranitelné záznamy — stejně jako diagnostický nástroj Bosch. Chyba, jejíž příčina stále trvá, se hned zapíše znovu. Zmizí teprve po odstranění příčiny.","ℹ️ Rydder kun gemte, afhjælpelige poster — ligesom Bosch-diagnoseværktøjet. En fejl, hvis årsag stadig findes, registreres straks igen. Den forsvinder først helt, når årsagen er udbedret.","ℹ️ Rensar bara sparade, åtgärdbara poster — precis som Bosch diagnosverktyg. Ett fel vars orsak kvarstår loggas genast igen. Det försvinner helt först när orsaken är åtgärdad.","ℹ️ Tyhjentää vain tallennetut, korjattavissa olevat merkinnät — aivan kuten Boschin diagnostiikkatyökalu. Virhe, jonka syy on yhä olemassa, kirjataan heti uudelleen. Se häviää lopullisesti vasta, kun syy on korjattu.","ℹ️ Csak a tárolt, javítható bejegyzéseket törli — pontosan úgy, mint a Bosch-diagnosztikai eszköz. Egy olyan hiba, amelynek oka még fennáll, azonnal újra bekerül. Véglegesen csak akkor tűnik el, ha az okot elhárították."),
    "st.akku2Title":L("Zweiten Akku suchen","Search for a second battery","Rechercher une deuxième batterie","Cerca una seconda batteria","Buscar una segunda batería","Procurar uma segunda bateria","Zoeken naar een tweede accu","Szukaj drugiego akumulatora","Hledat druhou baterii","Søg efter et andet batteri","Sök efter ett andra batteri","Etsi toista akkua","Második akkumulátor keresése"),
    "st.akku2Btn":L("🔎 Jetzt nach zweitem Akku suchen","🔎 Search for a second battery now","🔎 Rechercher maintenant une deuxième batterie","🔎 Cerca ora una seconda batteria","🔎 Buscar ahora una segunda batería","🔎 Procurar agora uma segunda bateria","🔎 Nu naar een tweede accu zoeken","🔎 Szukaj teraz drugiego akumulatora","🔎 Hledat nyní druhou baterii","🔎 Søg efter et andet batteri nu","🔎 Sök efter ett andra batteri nu","🔎 Etsi toista akkua nyt","🔎 Második akkumulátor keresése most"),
    "st.akku2Hint":L("Experiment für Räder mit zwei Akkus (DualBattery). Sucht nur lesend nach einem zweiten Akku-Knoten, versucht ihn freizuschalten und seine Eckdaten zu lesen, und speichert ein kleines Protokoll zum Einschicken. Es wird nichts geschrieben oder verändert. Bitte vorher im Tab „Mein E-Bike\" verbinden und auslesen.","Experiment for bikes with two batteries (DualBattery). Only reads: it searches for a second battery node, tries to unlock it and read its key data, and saves a small log to send in. Nothing is written or changed. Please connect and read out first in the „My eBike\" tab.","Expérience pour les vélos à deux batteries (DualBattery). Recherche uniquement en lecture un deuxième nœud de batterie, tente de le déverrouiller et de lire ses données clés, puis enregistre un petit journal à envoyer. Rien n'est écrit ni modifié. Merci de te connecter et de lire d'abord dans l'onglet « Mon eBike ».","Esperimento per bici con due batterie (DualBattery). Cerca solo in lettura un secondo nodo batteria, prova a sbloccarlo e a leggere i suoi dati principali, e salva un piccolo registro da inviare. Non viene scritto né modificato nulla. Prima collega e leggi nella scheda „Il mio eBike\".","Experimento para bicis con dos baterías (DualBattery). Solo busca en modo lectura un segundo nodo de batería, intenta desbloquearlo y leer sus datos básicos, y guarda un pequeño registro para enviar. No se escribe ni se cambia nada. Primero conecta y lee en la pestaña „Mi eBike\".","Experiência para bicicletas com duas baterias (DualBattery). Apenas procura em modo de leitura um segundo nó de bateria, tenta desbloqueá-lo e ler os seus dados principais, e guarda um pequeno registo para enviar. Nada é escrito ou alterado. Liga e lê primeiro no separador „O meu eBike\".","Experiment voor fietsen met twee accu's (DualBattery). Zoekt alleen lezend naar een tweede accuknooppunt, probeert deze te ontgrendelen en de kerngegevens te lezen, en slaat een klein logboek op om op te sturen. Er wordt niets geschreven of gewijzigd. Maak eerst verbinding en lees uit op het tabblad „Mijn eBike\".","Eksperyment dla rowerów z dwoma akumulatorami (DualBattery). Tylko w trybie odczytu szuka drugiego węzła akumulatora, próbuje go odblokować i odczytać jego podstawowe dane oraz zapisuje mały dziennik do wysłania. Nic nie jest zapisywane ani zmieniane. Najpierw połącz się i odczytaj w zakładce „Mój eBike\".","Experiment pro kola se dvěma bateriemi (DualBattery). Pouze čte – hledá druhý uzel baterie, pokusí se jej odemknout a přečíst jeho základní údaje a uloží malý protokol k odeslání. Nic se nezapisuje ani nemění. Nejprve se připoj a načti v záložce „Můj eBike\".","Eksperiment for cykler med to batterier (DualBattery). Søger kun læsende efter en anden batteriknude, forsøger at låse den op og læse dens nøgledata, og gemmer en lille log til afsendelse. Der skrives eller ændres intet. Forbind og udlæs først i fanen „Min eBike\".","Experiment för cyklar med två batterier (DualBattery). Söker endast läsande efter en andra batterinod, försöker låsa upp den och läsa dess nyckeldata, och sparar en liten logg att skicka in. Inget skrivs eller ändras. Anslut och läs av först på fliken „Min eBike\".","Kokeilu kahden akun pyörille (DualBattery). Etsii vain lukutilassa toista akkusolmua, yrittää avata sen lukituksen ja lukea sen keskeiset tiedot, ja tallentaa pienen lokin lähetettäväksi. Mitään ei kirjoiteta eikä muuteta. Yhdistä ja lue ensin välilehdellä „Oma eBike\".","Kísérlet két akkumulátoros kerékpárokhoz (DualBattery). Csak olvas: megkeres egy második akkumulátor-csomópontot, megpróbálja feloldani és beolvasni az alapadatait, és elment egy kis naplót beküldéshez. Semmi nem íródik vagy módosul. Kérlek, előbb csatlakozz és olvass ki az „Az e-bike-om\" fülön."),
    "st.lightIntro":L("Hier geht es ums Licht: freischalten, Automatik, Hand-Schaltung und Lichtleistung. Wenn Lampen dran sind, aber nichts leuchtet, ist das Licht oft nur noch nicht freigeschaltet.","Everything about the light: unlock it, automatic, manual switching and light power. If lamps are connected but nothing lights up, the light is often just not unlocked yet.","Tout sur l’éclairage : déverrouillage, automatique, commande manuelle et puissance. Si des lampes sont branchées mais rien ne s’allume, l’éclairage n’est souvent pas encore déverrouillé.","Tutto sulla luce: sblocco, automatico, accensione manuale e potenza. Se ci sono lampade collegate ma non si accende nulla, spesso la luce non è ancora sbloccata.","Todo sobre la luz: desbloqueo, automático, encendido manual y potencia. Si hay lámparas conectadas pero no se enciende nada, a menudo la luz solo no está desbloqueada todavía.","Tudo sobre a luz: desbloqueio, automático, ligar à mão e potência. Se há lâmpadas ligadas mas nada acende, muitas vezes a luz só ainda não está desbloqueada.","Alles over het licht: vrijschakelen, automatisch, met de hand schakelen en lichtvermogen. Als er lampen aangesloten zijn maar er brandt niets, is het licht vaak alleen nog niet vrijgeschakeld.","Wszystko o świetle: odblokowanie, automatyka, ręczne przełączanie i moc światła. Jeśli lampy są podłączone, ale nic nie świeci, światło często jest po prostu jeszcze nieodblokowane.","Vše o světle: odemknutí, automatika, ruční spínání a výkon světla. Pokud jsou lampy připojené, ale nic nesvítí, světlo často jen ještě není odemčené.","Alt om lyset: lås op, automatik, manuel tænding og lyseffekt. Hvis der er lygter tilsluttet, men intet lyser, er lyset ofte bare ikke låst op endnu.","Allt om ljuset: lås upp, automatik, manuell tändning och ljuseffekt. Om lampor är anslutna men inget lyser är ljuset ofta bara inte upplåst ännu.","Kaikki valosta: avaa käyttöön, automatiikka, käsin kytkentä ja valoteho. Jos lamput on kytketty mutta mikään ei syty, valoa ei usein ole vielä avattu käyttöön.","Minden a világításról: feloldás, automatika, kézi kapcsolás és fényteljesítmény. Ha vannak lámpák csatlakoztatva, de semmi nem világít, a világítás gyakran csak még nincs feloldva."),
    "st.lightEnableT":L("Licht freischalten","Unlock the light","Déverrouiller l’éclairage","Sblocca la luce","Desbloquear la luz","Desbloquear a luz","Licht vrijschakelen","Odblokuj światło","Odemknout světlo","Lås lyset op","Lås upp ljuset","Avaa valo käyttöön","Világítás feloldása"),
    "st.lightEnableD":L("Schaltet frei, ob dein Rad das Licht ansteuern darf. An = freigeschaltet (Licht funktioniert), Aus = gesperrt (bleibt dunkel). Wenn Lampen dran sind, aber nichts leuchtet, ist es oft nur hier nicht freigeschaltet.","Unlocks whether your bike may drive the light. On = unlocked (light works), off = blocked (stays dark). If lamps are connected but nothing lights up, it is often just not unlocked here.","Autorise ou non ton vélo à piloter l’éclairage. Activé = déverrouillé (l’éclairage marche), désactivé = bloqué (reste éteint). Si des lampes sont branchées mais rien ne s’allume, c’est souvent juste non déverrouillé ici.","Sblocca se la tua bici può gestire la luce. Acceso = sbloccato (la luce funziona), spento = bloccato (resta al buio). Se ci sono lampade ma non si accende nulla, spesso è solo non sbloccato qui.","Desbloquea si tu bici puede controlar la luz. Activado = desbloqueado (la luz funciona), desactivado = bloqueado (queda oscuro). Si hay lámparas pero no se enciende nada, a menudo solo no está desbloqueado aquí.","Desbloqueia se a tua bicicleta pode controlar a luz. Ligado = desbloqueado (a luz funciona), desligado = bloqueado (fica escuro). Se há lâmpadas mas nada acende, muitas vezes só não está desbloqueado aqui.","Schakelt vrij of je fiets het licht mag aansturen. Aan = vrijgeschakeld (licht werkt), uit = geblokkeerd (blijft donker). Als er lampen zijn maar niets brandt, is het vaak alleen hier niet vrijgeschakeld.","Odblokowuje, czy rower może sterować światłem. Wł = odblokowane (światło działa), wył = zablokowane (ciemno). Jeśli lampy są, ale nic nie świeci, często po prostu nie jest tu odblokowane.","Odemyká, zda smí kolo ovládat světlo. Zap = odemčeno (světlo funguje), vyp = blokováno (zůstane tma). Pokud jsou lampy, ale nic nesvítí, často jen není odemčeno zde.","Låser op for, om din cykel må styre lyset. Til = låst op (lyset virker), fra = blokeret (forbliver mørkt). Hvis der er lygter, men intet lyser, er det ofte bare ikke låst op her.","Låser upp om din cykel får styra ljuset. På = upplåst (ljuset fungerar), av = blockerat (förblir mörkt). Om det finns lampor men inget lyser är det ofta bara inte upplåst här.","Avaa, saako pyöräsi ohjata valoa. Päällä = avattu (valo toimii), pois = estetty (pysyy pimeänä). Jos lamppuja on mutta mikään ei syty, sitä ei usein ole avattu täällä.","Feloldja, hogy a kerékpárod vezérelheti-e a világítást. Be = feloldva (a világítás működik), ki = tiltva (sötét marad). Ha vannak lámpák, de semmi nem világít, gyakran csak itt nincs feloldva."),
    "st.lightAutoT":L("Licht automatisch schalten","Switch light automatically","Allumage automatique","Accensione automatica","Encendido automático","Ligar automaticamente","Licht automatisch schakelen","Automatyczne światło","Automatické světlo","Tænd lys automatisk","Tänd ljus automatiskt","Sytytä valo automaattisesti","Automatikus világítás"),
    "st.lightAutoD":L("Wenn an, kümmert sich das System selbst ums Licht.","When on, the system handles the light itself.","Si activé, le système gère l’éclairage lui-même.","Se acceso, il sistema gestisce la luce da solo.","Si está activado, el sistema gestiona la luz por sí mismo.","Se ligado, o sistema trata da luz sozinho.","Als aan, regelt het systeem het licht zelf.","Gdy włączone, system sam steruje światłem.","Když je zapnuto, o světlo se stará systém sám.","Når til, styrer systemet selv lyset.","När på sköter systemet ljuset själv.","Kun päällä, järjestelmä hoitaa valon itse.","Ha be van kapcsolva, a rendszer maga kezeli a világítást."),
    "st.lightHandT":L("Licht von Hand schaltbar","Manual light switching","Commande manuelle de l’éclairage","Accensione manuale della luce","Encendido manual de la luz","Ligar a luz à mão","Licht met de hand schakelbaar","Ręczne przełączanie światła","Ruční spínání světla","Manuel tænding af lys","Manuell tändning av ljus","Valon käsinkytkentä","Világítás kézi kapcsolása"),
    "st.lightHandD":L("Ob du das Licht selbst am Display ein- und ausschalten darfst.","Whether you may switch the light on and off yourself on the display.","Si tu peux allumer et éteindre l’éclairage toi-même sur l’écran.","Se puoi accendere e spegnere la luce tu stesso dal display.","Si puedes encender y apagar la luz tú mismo en la pantalla.","Se podes ligar e desligar a luz tu mesmo no ecrã.","Of je het licht zelf op het display aan en uit mag zetten.","Czy możesz sam włączać i wyłączać światło na wyświetlaczu.","Zda smíš světlo sám zapínat a vypínat na displeji.","Om du selv må tænde og slukke lyset på displayet.","Om du själv får tända och släcka ljuset på displayen.","Saatko itse sytyttää ja sammuttaa valon näytöltä.","Be- és kikapcsolhatod-e magad a világítást a kijelzőn."),
    "st.lightVoltT":L("Licht-Spannung","Light voltage","Tension d’éclairage","Tensione luce","Tensión de la luz","Tensão da luz","Lichtspanning","Napięcie światła","Napětí světla","Lysspænding","Ljusspänning","Valon jännite","Világítás feszültsége"),
    "st.lightVoltD":L("Versorgungsspannung für deine Lampen. 6 V für ältere, 12 V für neuere Lampen – muss zu deinen Lampen passen. Falscher Wert: Licht bleibt dunkel.","Supply voltage for your lamps. 6 V for older, 12 V for newer lamps – must match your lamps. Wrong value: the light stays dark.","Tension d’alimentation de tes lampes. 6 V pour les anciennes, 12 V pour les récentes – doit correspondre à tes lampes. Mauvaise valeur : l’éclairage reste éteint.","Tensione di alimentazione delle tue lampade. 6 V per le più vecchie, 12 V per le più recenti – deve corrispondere alle tue lampade. Valore errato: la luce resta spenta.","Tensión de alimentación de tus lámparas. 6 V para las antiguas, 12 V para las nuevas – debe coincidir con tus lámparas. Valor incorrecto: la luz queda oscura.","Tensão de alimentação das tuas lâmpadas. 6 V para as antigas, 12 V para as mais recentes – tem de corresponder às tuas lâmpadas. Valor errado: a luz fica escura.","Voedingsspanning voor je lampen. 6 V voor oudere, 12 V voor nieuwere lampen – moet bij je lampen passen. Verkeerde waarde: het licht blijft donker.","Napięcie zasilania twoich lamp. 6 V dla starszych, 12 V dla nowszych – musi pasować do lamp. Zła wartość: światło pozostaje ciemne.","Napájecí napětí tvých lamp. 6 V pro starší, 12 V pro novější – musí odpovídat tvým lampám. Špatná hodnota: světlo zůstane tmavé.","Forsyningsspænding til dine lygter. 6 V til ældre, 12 V til nyere – skal passe til dine lygter. Forkert værdi: lyset forbliver mørkt.","Matningsspänning för dina lampor. 6 V för äldre, 12 V för nyare – måste passa dina lampor. Fel värde: ljuset förblir mörkt.","Lamppujesi syöttöjännite. 6 V vanhemmille, 12 V uudemmille – täytyy sopia lamppuihisi. Väärä arvo: valo pysyy pimeänä.","A lámpáid tápfeszültsége. 6 V a régebbiekhez, 12 V az újabbakhoz – illenie kell a lámpáidhoz. Rossz érték: a világítás sötét marad."),
    "st.current":L("aktuell","current","actuel","attuale","actual","atual","huidig","obecnie","aktuálně","nuværende","nuvarande","nykyinen","jelenleg"),
    "st.lightGenFixed":L("🔒 Bei deiner Motor-Generation (BDU{gen}xx, Gen{gen}) ist die Licht-Spannung fest 12 V und lässt sich nicht umstellen. Nur Gen2-Motoren (BDU2xx) haben 6 V / 12 V zur Wahl.","🔒 On your motor generation (BDU{gen}xx, Gen{gen}) the light voltage is fixed at 12 V and cannot be changed. Only Gen2 motors (BDU2xx) offer a 6 V / 12 V choice.","🔒 Sur ta génération de moteur (BDU{gen}xx, Gen{gen}), la tension d’éclairage est fixée à 12 V et non modifiable. Seuls les moteurs Gen2 (BDU2xx) proposent 6 V / 12 V.","🔒 Sulla tua generazione di motore (BDU{gen}xx, Gen{gen}) la tensione luce è fissa a 12 V e non modificabile. Solo i motori Gen2 (BDU2xx) offrono 6 V / 12 V.","🔒 En tu generación de motor (BDU{gen}xx, Gen{gen}) la tensión de la luz es fija de 12 V y no se puede cambiar. Solo los motores Gen2 (BDU2xx) ofrecen 6 V / 12 V.","🔒 Na tua geração de motor (BDU{gen}xx, Gen{gen}) a tensão da luz é fixa de 12 V e não se pode alterar. Só os motores Gen2 (BDU2xx) oferecem 6 V / 12 V.","🔒 Bij jouw motorgeneratie (BDU{gen}xx, Gen{gen}) is de lichtspanning vast 12 V en niet instelbaar. Alleen Gen2-motoren (BDU2xx) hebben 6 V / 12 V.","🔒 W twojej generacji silnika (BDU{gen}xx, Gen{gen}) napięcie światła jest stałe 12 V i nie można go zmienić. Tylko silniki Gen2 (BDU2xx) mają wybór 6 V / 12 V.","🔒 U tvé generace motoru (BDU{gen}xx, Gen{gen}) je napětí světla pevně 12 V a nelze změnit. Jen motory Gen2 (BDU2xx) nabízejí 6 V / 12 V.","🔒 På din motorgeneration (BDU{gen}xx, Gen{gen}) er lysspændingen fast 12 V og kan ikke ændres. Kun Gen2-motorer (BDU2xx) har 6 V / 12 V.","🔒 På din motorgeneration (BDU{gen}xx, Gen{gen}) är ljusspänningen fast 12 V och går inte att ändra. Bara Gen2-motorer (BDU2xx) har 6 V / 12 V.","🔒 Moottorisukupolvessasi (BDU{gen}xx, Gen{gen}) valon jännite on kiinteä 12 V eikä sitä voi muuttaa. Vain Gen2-moottoreissa (BDU2xx) on 6 V / 12 V.","🔒 A te motorgenerációdnál (BDU{gen}xx, Gen{gen}) a világítás feszültsége fix 12 V, nem állítható. Csak a Gen2 motorok (BDU2xx) kínálnak 6 V / 12 V-ot."),
    "st.lightGen2Old":L("ℹ️ Dein Antrieb ist von {year}. Gen2-Antriebe vor ~2017 sind meist fest 6 V. Stell 12 V nur um, wenn du sicher weißt, dass dein Antrieb das kann – sonst bleibt das Licht dunkel.","ℹ️ Your motor is from {year}. Gen2 motors before ~2017 are mostly fixed at 6 V. Only switch to 12 V if you are sure your motor can do it – otherwise the light stays dark.","ℹ️ Ton moteur date de {year}. Les moteurs Gen2 d’avant ~2017 sont le plus souvent fixés à 6 V. Ne passe à 12 V que si tu es sûr que ton moteur le permet – sinon l’éclairage reste éteint.","ℹ️ Il tuo motore è del {year}. I motori Gen2 prima del ~2017 sono per lo più fissi a 6 V. Passa a 12 V solo se sei sicuro che il tuo motore lo supporti – altrimenti la luce resta spenta.","ℹ️ Tu motor es de {year}. Los motores Gen2 anteriores a ~2017 suelen ser fijos de 6 V. Cambia a 12 V solo si estás seguro de que tu motor puede – si no, la luz queda oscura.","ℹ️ O teu motor é de {year}. Os motores Gen2 antes de ~2017 são quase sempre fixos de 6 V. Só muda para 12 V se tiveres a certeza de que o teu motor consegue – caso contrário a luz fica escura.","ℹ️ Je motor is van {year}. Gen2-motoren van vóór ~2017 zijn meestal vast 6 V. Schakel alleen naar 12 V als je zeker weet dat je motor dat kan – anders blijft het licht donker.","ℹ️ Twój silnik jest z {year}. Silniki Gen2 sprzed ~2017 są zwykle stałe 6 V. Przełącz na 12 V tylko, gdy masz pewność, że silnik to obsłuży – inaczej światło pozostanie ciemne.","ℹ️ Tvůj motor je z {year}. Motory Gen2 před ~2017 jsou většinou pevně 6 V. Na 12 V přepni jen tehdy, víš-li jistě, že to tvůj motor zvládne – jinak zůstane světlo tmavé.","ℹ️ Din motor er fra {year}. Gen2-motorer før ~2017 er for det meste fast 6 V. Skift kun til 12 V, hvis du er sikker på, at din motor kan det – ellers forbliver lyset mørkt.","ℹ️ Din motor är från {year}. Gen2-motorer före ~2017 är oftast fasta 6 V. Byt bara till 12 V om du är säker på att din motor klarar det – annars förblir ljuset mörkt.","ℹ️ Moottorisi on vuodelta {year}. Ennen ~2017 valmistetut Gen2-moottorit ovat useimmiten kiinteästi 6 V. Vaihda 12 V:iin vain, jos tiedät varmasti moottorisi osaavan sen – muuten valo pysyy pimeänä.","ℹ️ A motorod {year}-ból való. A ~2017 előtti Gen2 motorok többnyire fix 6 V-osak. Csak akkor válts 12 V-ra, ha biztosan tudod, hogy a motorod képes rá – különben a világítás sötét marad."),
    "st.lightGen2New":L("ℹ️ Dein Antrieb ist von {year} – ab ~2017 können die meisten Gen2-Antriebe 6 V oder 12 V. Wähle die Spannung, die zu deinen Lampen passt.","ℹ️ Your motor is from {year} – from ~2017 most Gen2 motors can do 6 V or 12 V. Pick the voltage that matches your lamps.","ℹ️ Ton moteur date de {year} – à partir de ~2017, la plupart des moteurs Gen2 gèrent 6 V ou 12 V. Choisis la tension adaptée à tes lampes.","ℹ️ Il tuo motore è del {year} – dal ~2017 la maggior parte dei motori Gen2 gestisce 6 V o 12 V. Scegli la tensione adatta alle tue lampade.","ℹ️ Tu motor es de {year} – desde ~2017 la mayoría de los motores Gen2 pueden 6 V o 12 V. Elige la tensión que coincida con tus lámparas.","ℹ️ O teu motor é de {year} – a partir de ~2017 a maioria dos motores Gen2 consegue 6 V ou 12 V. Escolhe a tensão que corresponde às tuas lâmpadas.","ℹ️ Je motor is van {year} – vanaf ~2017 kunnen de meeste Gen2-motoren 6 V of 12 V. Kies de spanning die bij je lampen past.","ℹ️ Twój silnik jest z {year} – od ~2017 większość silników Gen2 obsługuje 6 V lub 12 V. Wybierz napięcie pasujące do twoich lamp.","ℹ️ Tvůj motor je z {year} – od ~2017 většina motorů Gen2 zvládá 6 V nebo 12 V. Vyber napětí, které odpovídá tvým lampám.","ℹ️ Din motor er fra {year} – fra ~2017 kan de fleste Gen2-motorer 6 V eller 12 V. Vælg den spænding, der passer til dine lygter.","ℹ️ Din motor är från {year} – från ~2017 klarar de flesta Gen2-motorer 6 V eller 12 V. Välj den spänning som passar dina lampor.","ℹ️ Moottorisi on vuodelta {year} – vuodesta ~2017 useimmat Gen2-moottorit osaavat 6 V tai 12 V. Valitse lamppuihisi sopiva jännite.","ℹ️ A motorod {year}-ból való – ~2017-től a legtöbb Gen2 motor tud 6 V-ot vagy 12 V-ot. Válaszd a lámpáidhoz illő feszültséget."),
    "st.lightGenUnknown":L("ℹ️ 6 V / 12 V gibt es nur bei Gen2-Antrieben, und ob beides geht, hängt vom Baujahr ab (vor ~2017 meist nur 6 V). Stell den Wert nur um, wenn du die Spannung deiner Lampen kennst – falsch bleibt das Licht dunkel.","ℹ️ 6 V / 12 V only exists on Gen2 motors, and whether both work depends on the year (before ~2017 mostly 6 V only). Only change the value if you know your lamps’ voltage – wrong and the light stays dark.","ℹ️ Le 6 V / 12 V n’existe que sur les moteurs Gen2, et selon l’année (avant ~2017 souvent 6 V seulement). Ne change la valeur que si tu connais la tension de tes lampes – sinon l’éclairage reste éteint.","ℹ️ 6 V / 12 V esiste solo sui motori Gen2, e se funzionano entrambi dipende dall’anno (prima del ~2017 spesso solo 6 V). Cambia il valore solo se conosci la tensione delle tue lampade – altrimenti la luce resta spenta.","ℹ️ 6 V / 12 V solo existe en los motores Gen2, y que funcionen ambos depende del año (antes de ~2017 a menudo solo 6 V). Cambia el valor solo si conoces la tensión de tus lámparas – si no, la luz queda oscura.","ℹ️ 6 V / 12 V só existe nos motores Gen2, e se ambos funcionam depende do ano (antes de ~2017 muitas vezes só 6 V). Só muda o valor se souberes a tensão das tuas lâmpadas – caso contrário a luz fica escura.","ℹ️ 6 V / 12 V bestaat alleen bij Gen2-motoren, en of beide werkt hangt af van het bouwjaar (vóór ~2017 meestal alleen 6 V). Wijzig de waarde alleen als je de spanning van je lampen kent – verkeerd en het licht blijft donker.","ℹ️ 6 V / 12 V występuje tylko w silnikach Gen2, a czy działa jedno i drugie, zależy od rocznika (przed ~2017 zwykle tylko 6 V). Zmień wartość tylko, gdy znasz napięcie swoich lamp – inaczej światło pozostanie ciemne.","ℹ️ 6 V / 12 V je jen u motorů Gen2 a zda fungují obě, závisí na roce (před ~2017 většinou jen 6 V). Hodnotu změň jen, znáš-li napětí svých lamp – jinak zůstane světlo tmavé.","ℹ️ 6 V / 12 V findes kun på Gen2-motorer, og om begge virker afhænger af årgangen (før ~2017 oftest kun 6 V). Skift kun værdien, hvis du kender dine lygters spænding – ellers forbliver lyset mørkt.","ℹ️ 6 V / 12 V finns bara på Gen2-motorer, och om båda fungerar beror på årsmodellen (före ~2017 oftast bara 6 V). Ändra värdet bara om du vet dina lampors spänning – annars förblir ljuset mörkt.","ℹ️ 6 V / 12 V on vain Gen2-moottoreissa, ja toimiiko molemmat, riippuu vuosimallista (ennen ~2017 useimmiten vain 6 V). Muuta arvoa vain, jos tiedät lamppujesi jännitteen – muuten valo pysyy pimeänä.","ℹ️ 6 V / 12 V csak Gen2 motoroknál van, és hogy mindkettő működik-e, a gyártási évtől függ (~2017 előtt többnyire csak 6 V). Csak akkor változtasd meg, ha ismered a lámpáid feszültségét – különben a világítás sötét marad."),
  };
  let curLang=detectLang();
  const tb=(k,v)=>{ const o=BES[k]; let s=(o&&(o[curLang]??o.de))||k; return v?s.replace(/\{(\w+)\}/g,(m,x)=>v[x]??m):s; };
  // Deutsche Meldung (auch aus der Engine) in der aktuellen Sprache anzeigen; Protokolle behalten den deutschen Text.
  const mx=s=>meldung(s,curLang);
  window.__mx=mx;
  function applyBes(root=document){ for(const e of root.querySelectorAll('[data-bes]')) e.textContent=tb(e.dataset.bes); const av=el('appVersion'); if(av){ av.href=CHANGELOG_URL; av.textContent='SelfBike v'+VERSION+' · '+t('ui.whatsNew'); } }
  function fillLangs(){ const s=el('lang'); if(!s)return; s.innerHTML=Object.entries(LANGS).map(([c,n])=>'<option value="'+c+'" title="'+esc(n)+'">'+c.toUpperCase()+'</option>').join(''); s.value=curLang; }
  // Geschlossen nur das Kürzel (schmal), aufgeklappt „Kürzel · Name" – wie beim Smart-System
  function langLabels(full){ const s=el('lang'); if(!s)return; s.style.width=full?s.offsetWidth+'px':''; for(const o of s.options) o.textContent=full?(o.value.toUpperCase()+' · '+LANGS[o.value]):o.value.toUpperCase(); }
  // Erklär-Modus: Text zu einem data-tip-Schlüssel in der aktuellen Sprache.
  function tipResolve(k){ const o=window.__bes2Tips&&window.__bes2Tips[k]; if(o) return o[curLang]||o.de||''; try{ return tb(k); }catch(e){ return ''; } }
  function applyAll(){ applyStatic(); applyBes();
    const ht=el('helpToggle'); if(ht) ht.title=tipResolve('tip.helpToggle');
    if(!readDone()){ el('pageTitle').textContent=t('ui.home'); el('pageSub').textContent=tb('sub'); el('conn').className='conn'; el('connText').textContent=t('conn.off'); }
    else { buildHome(); if(el('tab-settings')&&!el('tab-settings').classList.contains('hidden')){ settingsBuilt=false; ensureSettings(); } } }
  async function initI18n(){ await setLang(curLang); await loadBes2Lang(curLang); fillLangs(); applyAll(); const s=el('lang'); if(s){ s.addEventListener('pointerdown',()=>langLabels(true)); s.addEventListener('keydown',()=>langLabels(true)); s.addEventListener('blur',()=>langLabels(false)); s.onchange=async e=>{ langLabels(false); curLang=e.target.value; await setLang(curLang); await loadBes2Lang(curLang); applyAll(); }; } }
  const M=()=>window.__model||{};
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const cq=s=>String(s).replace(/"/g,'\\"');
  const beInt=a=>{let n=0;for(const b of a)n=n*256+b;return n;};
  function pick(tk,did,i){ const d=M()[tk]&&M()[tk].dids&&M()[tk].dids[did]; return d&&d.dec?d.dec.parts[i||0]:null; }
  const num=(tk,did,i)=>{ const p=pick(tk,did,i); return p&&p.num!=null?p.num:null; };
  const str=(tk,did,i)=>{ const p=pick(tk,did,i); return p?p.val:null; };
  // Ersatz-Name für Dateien/Protokolle ohne eingetippten Rad-Namen: Motor-Typ + km-Stand.
  // NIE die Rad-Kennung (DID 0181) – die darf in keinem Dateinamen oder Export stehen.
  const autoBikeName=()=>{ const t=str('M','5b7c')||''; const o=num('M','0167'); return t?(t+(o!=null?' '+Math.round(o)+' km':'')):''; };
  // Merker für den vom Nutzer getippten Rad-Namen (Marke & Modell) – pro Rad (Rahmennr./Seriennr.), damit er nur einmal getippt werden muss.
  const bikeNameKey=()=>'selfbike-bikename-'+((str('M','0181')||str('M','0150')||'bes2').replace(/[^a-z0-9]+/gi,'').toLowerCase());
  // Ladezustand robust: manche (ältere Gen2-)Akkus liefern bei 0510 den Sentinel 255 (0xFF = nicht verfügbar) –
  // das zeigte SelfBike früher als „255 %". Nur 0..100 gilt; sonst nächste Quelle: Akku 0415.
  // Akku-Gesundheit in %: volle Kapazität (0250) ÷ Nennkapazität (0227). 0250 ist die Vollkapazität, nicht die aktuelle Ladung.
  function batSoh(tk){ const r=num(tk||'A','0250'), n=num(tk||'A','0227'); if(!(r>0&&n>0)) return null; const p=r/n*100; return p>120?null:Math.min(100,p); }
  // Ladung NUR aus dem Akku (0510 echter SoC, 0415 Spannung-basiert). Der Display-Wert 0004 ist bei älteren
  // Akkus (z. B. BBP281) unzuverlässig (meldet teils 99 %, obwohl der Akku z. B. 37 % hat) → NICHT verwenden.
  function batSoc(){ for(const [tk,did] of [['A','0510'],['A','0415']]){ const v=num(tk,did); if(v!=null&&v>=0&&v<=100) return v; } return null; }
  const nf=(v,d=1)=>v==null?'—':v.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});
  const ni=v=>v==null?'—':Math.round(v).toLocaleString('de-DE');
  // Smart-Icon-Set (gleiche SVG-Glyphen wie das Smart-System) für einheitliche blaue Buttons
  const SICON={ backup:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', protocol:'<path d="M9 4h6a1 1 0 0 1 1 1v1h2v14H6V6h2V5a1 1 0 0 1 1-1zM8 10h8M8 14h8M8 18h5"/>', pdf:'<path d="M7 3h7l5 5v13H7zM14 3v5h5"/>', export:'<path d="M12 3v12M8 11l4 4 4-4M5 21h14"/>', refresh:'<path d="M20 11A8 8 0 0 0 5.6 6.6L4 8M4 4v4h4M4 13a8 8 0 0 0 14.4 4.4L20 16M20 20v-4h-4"/>' };
  const svgIco=n=>'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(SICON[n]||'')+'</svg>';
  const readDone=()=>{ const m=M(); return m&&Object.keys(m).length; };

  /* ---------- Tabs ---------- */
  // Anzahl Gänge der elektronischen Schaltung (DID 0223 NumberOfGears, sonst 0175 MaxNumberOfGears); 0 = keine eShift
  function gearCount(){ const a=num('M','0223'), b=num('M','0175'); return (a>0?a:(b>0?b:0)); }
  async function openLightSettings(){
    showTab('settings'); try{ await ensureSettings(); }catch(e){}
    // Die Einstellungsliste lädt im Hintergrund – auf die Zeile „Licht" warten (max. 10 s) und sie öffnen.
    // Gibt es keine Zeile (Rad liefert keine Licht-Werte), bleibt man einfach in den Einstellungen.
    for(let i=0;i<50;i++){ const row=document.querySelector('#settingsList [data-tip="tip.cat_licht"]'); if(row){ row.click(); return; } if(!readDone()) return; await new Promise(r=>setTimeout(r,200)); }
  }
  function showTab(name){
    el('tab-home').classList.toggle('hidden',name!=='home');
    el('tab-settings').classList.toggle('hidden',name!=='settings');
    document.querySelectorAll('.tabbar button').forEach(b=>b.classList.toggle('on',b.dataset.tab===name));
    if(name==='settings') ensureSettings();
    window.scrollTo(0,0);
  }
  document.querySelectorAll('.tabbar button').forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
  // „Zurück" oben links: aus den Einstellungen erst zu „Mein E-Bike" wechseln. Die App (und damit die
  // Verbindung zum Rad) wird nur von „Mein E-Bike" aus verlassen.
  { const bb=document.querySelector('.backbtn'); if(bb) bb.addEventListener('click',e=>{ if(!el('tab-settings').classList.contains('hidden')){ e.preventDefault(); showTab('home'); } }); }

  /* ---------- Verbinden ---------- */
  async function doScan(){ if(!window.__scan){ alert(mx('Engine nicht geladen.')); return; } try{ await window.__scan(); }catch(e){} if(readDone()) buildHome(); }
  function discAccepted(){ try{ const d=JSON.parse(localStorage.getItem('selfbike-disclaimer')); return !!(d&&d.v===1); }catch(e){ return false; } }
  function openDisc(readOnly){ el('discGate').style.display=readOnly?'none':''; el('discCheck').checked=false; el('discAccept').disabled=true; el('discSheet').classList.add('open'); const b=el('discSheet').querySelector('.dbody'); if(b)b.scrollTop=0; }
  function closeDisc(){ el('discSheet').classList.remove('open'); }
  function connect(){ showConnectHint(()=>openDisc()); } /* Kabel-Hinweis (einmalig) → Rechtshinweis bei JEDEM Verbinden */
  el('connect').onclick=connect;
  el('discCheck').onchange=e=>{ el('discAccept').disabled=!e.target.checked; };
  el('discAccept').onclick=()=>{ closeDisc(); doScan(); }; /* nichts speichern – immer neu zustimmen */
  el('discSheet').onclick=e=>{ if(e.target===el('discSheet')) closeDisc(); };
  el('demoStart').onclick=()=>{ showConnectHint(()=>runDemo()); };
  function runDemo(){
    const m=el('prog'); if(!m){ window.__model=DEMO(); window.__readTs=Date.now(); buildHome(); return; }
    const arc=el('progArc'), pct=el('progPct'), RC=326.7;
    el('progTitle').textContent=tb('reading');
    el('progKofi').classList.remove('show'); el('progDone').style.display='none';
    if(arc){ arc.style.stroke='var(--self-teal-bright)'; arc.style.strokeDashoffset=RC; }
    if(pct) pct.textContent='0%';
    el('progStat').textContent='';
    m.classList.add('open');
    const steps=[[t('reg.DriveUnit'),25],[t('reg.Battery'),60],[t('reg.RemoteControl'),85],['',100]];
    let i=0;
    const tmr=setInterval(()=>{
      const s=steps[i], p=s[1];
      if(arc) arc.style.strokeDashoffset=(RC*(1-p/100)).toFixed(1);
      if(pct) pct.textContent=p+'%';
      if(s[0]) el('progStat').textContent=s[0]+' …';
      if(++i>=steps.length){ clearInterval(tmr); setTimeout(()=>{ window.__model=DEMO(); window.__readTs=Date.now(); buildHome();
        // Wie beim echten Auslesen abschließen: „fertig ✓" + Ko-fi-Karte + „Fertig"-Knopf. Fenster bleibt offen,
        // der Nutzer schließt es mit „Fertig" (progDone → progClose). Vorher wurde hier nur geschlossen → keine Ko-fi-Karte.
        if(typeof window.__progFinish==='function'){ window.__progFinish('ok','Auslesen fertig ✓', true); if(typeof window.__progMsg==='function') window.__progMsg('Alle Werte stehen bereit. Protokoll kannst du unten speichern.'); }
        else { m.classList.remove('open'); } }, 420); }
    }, 420);
  }
  el('showLegal').onclick=()=>openDisc(true);

  /* ---------- Dashboard ---------- */
  function tile(k,n,unit,cls,x){ x=x||{}; return '<div class="tile'+(x.wide?' wide':'')+'"><div class="k">'+esc(k)+'</div><div class="n'+(cls?' '+cls:'')+'"'+(x.id?' id="'+x.id+'"':'')+'>'+n+(unit?'<small>'+unit+'</small>':'')+'</div>'+(x.meter!=null?'<div class="meter"><i style="width:'+Math.max(0,Math.min(100,x.meter||0))+'%'+(cls==='bad'?';background:var(--self-red)':cls==='warn'?';background:var(--self-yellow)':'')+'"></i></div>':'')+((x.c||x.cid)?'<div class="c"'+(x.cid?' id="'+x.cid+'"':'')+'>'+(x.c||'')+'</div>':'')+'</div>'; }
  const kv=(k,v)=>'<div class="row static"><span class="t">'+esc(k)+'</span><span class="v">'+v+'</span></div>';
  // Zusatz-Kacheln (Fehler-Anzahl, nächster Service, Licht) – lesen je Steuergerät nach, Ergebnis pro Auslesung gecacht
  let enrichCache=null, enrichFor=null;
  async function readEnrich(){
    const r={faults:null, serviceKm:null, light:null};
    try{ const d=await api().readDTC(); let n=0,bad=false,anyRead=false; for(const k of ['M','A']){ const l=d&&d[k]; if(Array.isArray(l)){ anyRead=true; n+=l.length; if(l.some(x=>(x.status&0x01)||(x.status&0x08))) bad=true; (r.je=r.je||{})[k]=l.some(x=>(x.status&0x01)||(x.status&0x08)); } } r.faults=anyRead?{n,bad}:{unreadable:true}; }catch(e){}
    // Service-Fälligkeit aus dem bereits ausgelesenen 024d (Jahr·Monat·Tag·Kilometer) nehmen – nicht per
    // separatem Re-Read, der an manchen Rädern nach dem großen Auslesen unvollständig zurückkommt und dann
    // fälschlich „nicht gesetzt" ergab. Fallback auf den Roh-Read, falls der Scan 024d nicht hatte (z. B. Demo).
    { let km=num('M','024d',3); if(km==null){ try{ const raw=Uint8Array.from(await api().readFieldRaw('M','024d')); km=beInt(raw.slice(3,7))*0.001; }catch(e){} } r.serviceKm=(km!=null&&km>0)?km:0; }
    try{ const cap=Uint8Array.from(await api().readFieldRaw('M','0113'))[0];
      let auto=0,hand=0,volt=0;
      try{ const sw=Uint8Array.from(await api().readFieldRaw('M','0211')); auto=sw[0]; hand=sw[1]; }catch(e){}
      try{ volt=Uint8Array.from(await api().readFieldRaw('M','0301'))[0]; }catch(e){}
      r.light={cap,auto,hand,volt}; }catch(e){}
    return r;
  }
  async function enrichTiles(odo){
    const mdl=window.__model;
    if(enrichFor!==mdl || !enrichCache){ try{ enrichCache=await readEnrich(); enrichFor=mdl; }catch(e){ return; } }
    const e=enrichCache; if(!e) return;
    window.dispatchEvent(new Event('sb-neu'));
    const f=el('tFaults');
    if(f){ if(e.faults&&e.faults.unreadable){ f.textContent=tb('k.unread'); f.className='n warn'; f.style.fontSize='17px'; } else if(e.faults){ f.textContent=e.faults.n; f.className='n '+(e.faults.n===0?'good':e.faults.bad?'bad':'warn'); } else f.textContent='—'; }
    const s=el('tService'), ssub=el('tServiceSub');
    if(s){ if(e.serviceKm==null){ s.textContent='—'; if(ssub)ssub.textContent=''; }
      else if(e.serviceKm===0){ s.textContent=tb('k.unset'); s.style.fontSize='20px'; if(ssub)ssub.textContent=''; }
      else { const rem=Math.max(0,Math.round(e.serviceKm-(odo||0))); s.innerHTML=nf(rem,0)+'<small> km</small>'; if(ssub)ssub.textContent=tb('k.dueAt',{v:nf(e.serviceKm,0)+' km'}); } }
    const li=el('tLight'), lsub=el('tLightSub');
    if(li){ if(!e.light){ li.textContent='—'; if(lsub)lsub.textContent=''; }
      else if(e.light.cap===0){ li.textContent=tb('st.noLight'); li.style.fontSize='20px'; if(lsub)lsub.textContent=''; }
      else { li.textContent=tb(e.light.auto?'k.auto':'k.manual'); li.style.fontSize='22px';
        if(lsub)lsub.textContent=[e.light.volt===2?'12 V':e.light.volt===1?'6 V':null, tb(e.light.hand?'k.handYes':'k.handNo')].filter(Boolean).join(' · '); } }
  }
  function buildHome(){
    const soc=batSoc(), odo=num('M','0167'), cap=num('A','02a0'), volt=num('A','0413'), temp=num('A','0433');
    const cyc=(num('A','0312')||0)+(num('A','0313')||0), mcell=num('A','07a1'), mcellMax=num('A','0610');
    const assist=num('M','0143'), dmax=num('M','0210'), manip=num('M','0272');
    const bike=str('M','5b7c')||str('M','0181')||'Dein E-Bike';
    el('pageTitle').textContent=bike; el('pageSub').textContent=window.__readTs?t('ui.lastRead',{time:fmtDateTime(window.__readTs)}):t('ui.homeSub');
    el('conn').className='conn on'; el('connText').textContent=t('conn.on');
    el('demoBadge').classList.toggle('hidden', !M().__demo);
    const ok=(manip===0||manip==null);
    let h='';
    const rest=(soc!=null&&cap)?soc/100*cap:null;
    const zust=(cyc!=null)?(cyc<300?tb('k.good2'):cyc<600?tb('k.good1'):tb('k.good0')):null; const soh=batSoh('A');
    // Zweiter Akku (DualBattery) in die Akku-Kachel falten („Zusatz X %", wie bei Smart), damit die
    // Kachel-Anordnung bei beiden Systemen identisch bleibt. Volle Werte stehen unter „Akku im Detail".
    let bat2=null; if(M()['A2']){ let s2=num('A2','0510'); if(s2!=null&&s2<255) bat2=t('tile.extra',{soc:Math.round(s2)}); }
    h+=tile(t('tile.battery')+' · '+t('bat.soc'), soc==null?'—':Math.round(soc), soc==null?'':'%', soc==null?'':soc>50?'good':soc>20?'warn':'bad', {meter:soc, c:[soc==null?tb('noSoc'):null, soh!=null?t('tile.health',{health:Math.round(soh)+' %'}):(zust?t('tile.health',{health:zust}):null), rest!=null?tb('k.rest',{v:ni(rest)+' Wh'}):null, bat2, cyc?t('tile.cycles',{n:Math.round(cyc)}):null].filter(Boolean).join(' · ')});
    h+=tile(t('tile.check'), ok?t('check.ok'):t('check.warn'), '', ok?'good':'bad', {c:[t('check.speed',{v:nf(assist!=null?assist:dmax,1)+' km/h'}).trim(), dmax!=null?tb('k.shows',{v:nf(dmax,1)+' km/h'}):null, ok?t('tuning.none'):tb('k.tamper')].filter(Boolean).join(' · ')});
    h+=tile(t('ui.km'), odo==null?'—':nf(odo,0), ' km');
    h+=tile(t('ui.faults'), '…', '', '', {id:'tFaults'});
    h+=tile(t('dp.serviceDue'), '…', '', '', {id:'tService', cid:'tServiceSub'});
    h+=tile(t('light.title'), '…', '', '', {id:'tLight', cid:'tLightSub'});
    el('tiles').innerHTML=h;
    // Licht-Kachel führt direkt zu Einstellungen → Licht (vorher nur Anzeige – Antippen tat nichts)
    { const lt=el('tLight'), tw=lt&&lt.closest('.tile'); if(tw){ tw.style.cursor='pointer'; tw.setAttribute('role','button'); tw.setAttribute('data-tip','tip.cat_licht'); tw.onclick=openLightSettings; } }
    enrichTiles(odo);
    // Daten für die Detail-Seiten (Aufklappen wie beim Smart System)
    const dA=M()['A']&&M()['A'].dids&&M()['A'].dids['0120']; const dpA=dA&&dA.dec&&dA.dec.parts;
    const dateA=(dpA&&dpA.length>=3&&dpA[2].num!=null)?(String(dpA[0].num).padStart(2,'0')+'.'+String(dpA[1].num).padStart(2,'0')+'.'+dpA[2].num):null;
    window.__akkuHtml='<div class="group noico">'
      +kv(t('more.voltage'),nf(volt,2)+' V')+kv(tb('temp'),nf(temp,1)+' °C')+kv(t('more.capacity'),ni(cap)+' Wh')
      +(soh!=null?kv(t('bat.soh'),Math.round(soh)+' %'):'')+kv(t('bat.cycles'),nf(cyc,1))+(mcell!=null?kv(tb('minCell'),nf(mcell,2)+' V'):'')+(mcellMax!=null?kv(tb('maxCell'),nf(mcellMax,2)+' V'):'')
      +(num('A','01a4')!=null?kv(tb('st.dualReadyL'),num('A','01a4')?tb('st.dualReadyYes'):tb('st.dualReadyNo')):'')
      +(dateA?kv(tb('k.built'),esc(dateA)):'')+'</div>';
    // Zweiter Akku (DualBattery) – nur wenn ein zweiter Akku-Knoten gelesen wurde.
    if(M()['A2']){
      const cap2=num('A2','02a0'); let soc2=num('A2','0510'); if(soc2==null||soc2>=255) soc2=null;
      const volt2=num('A2','0413'), cyc2=(num('A2','0312')||0)+(num('A2','0313')||0);
      const d2=M()['A2'].dids['0120'], dp2=d2&&d2.dec&&d2.dec.parts;
      const date2=(dp2&&dp2.length>=3)?(String(dp2[0].num).padStart(2,'0')+'.'+String(dp2[1].num).padStart(2,'0')+'.'+dp2[2].num):null;
      window.__akkuHtml+='<p class="gh" style="margin:16px 0 6px">'+esc(tb('k.bat2'))+'</p><div class="group noico">'
        +kv(t('bat.model'),esc(str('A2','5b7c')||'—'))
        +(cap2?kv(t('more.capacity'),ni(cap2)+' Wh'):'')
        +(soc2!=null?kv(t('bat.soc'),Math.round(soc2)+' %'):'')
        +(batSoh('A2')!=null?kv(t('bat.soh'),Math.round(batSoh('A2'))+' %'):'')
        +(volt2!=null?kv(t('more.voltage'),nf(volt2,2)+' V'):'')
        +(cyc2?kv(t('bat.cycles'),nf(cyc2,1)):'')
        +(date2?kv(tb('k.built'),esc(date2)):'')
        +'</div>';
    }
    window.__antriebHtml='<div class="group noico">'
      +kv(tb('frame'),esc(str('M','0181')||'—'))+kv(tb('modelId'),esc(str('M','0180')||'—'))
      +kv(tb('motorNr'),esc(str('M','014a')||'—'))+kv(t('check.speed',{v:''}).trim(),nf(assist!=null?assist:dmax,1)+' km/h')
      // Elektronische Schaltung (eShift): Gänge und Schaltungs-Software aus dem Motor – nur wenn das Rad Gänge meldet
      +(gearCount()>0?kv(t('more.eshift')+' · '+t('more.gears'),String(gearCount()))+kv(t('more.eshift')+' · Software',esc(pdfVer('M','0221'))):'')+'</div>';
    // Fast Charger (nur wenn beim Auslesen ein Charger angesteckt war)
    window.__chargerHtml=null;
    if(M().C){
      const cd=M().C.dids['0120'], dp=cd&&cd.dec&&cd.dec.parts; const energyWh=num('C','4420');
      const verOf=(did)=>{ const o=M().C.dids[did], q=o&&o.dec&&o.dec.parts; return (q&&q.length>=3)?q.slice(0,4).map(x=>x.num!=null?x.num:x.val).join('.'):'—'; };
      const dateStr=dp&&dp.length>=3?String(dp[0].num).padStart(2,'0')+'.'+String(dp[1].num).padStart(2,'0')+'.'+dp[2].num:'—';
      window.__chargerHtml='<div class="group noico">'
        +kv(tb('chgModel'),esc(str('C','5b7c')||'—'))
        +kv('SW',esc(verOf('0103')))+kv('HW',esc(verOf('0104')))
        +kv(tb('chgBuilt'),dateStr)
        +kv(tb('chgEnergy'),energyWh!=null?nf(energyWh/1000,1)+' kWh':'—')
        +'</div><p class="foot">'+esc(tb('chgNote'))+'</p>';
    }
    // Fahr-Statistik pro Modus (Strecke; Werte sind Meter → km)
    // Nur die Werks-Modi (wie im Bosch-Bericht); User-Modi 1–4 + nicht zugeordnete km fallen in „Andere".
    const MODES=[['022a',tb('modeOff')],['0226','Eco'],['0227','Tour'],['0228','Sport / eMTB'],['0247','Turbo']];
    const stats=MODES.map(([did,name])=>({name,km:(num('M',did)||0)/1000})).filter(x=>x.km>=0.5).sort((a,b)=>b.km-a.km);
    const statOdoKm=num('M','0167'), statShown=stats.reduce((s,x)=>s+x.km,0);
    const statOther=(statOdoKm!=null)?statOdoKm-statShown:null;
    if(stats.length && statOther!=null && statOther>=0.1) stats.push({name:((window.SBReport&&SBReport.t)?SBReport.t('modeOther',null,curLang):'Andere')||'Andere', km:statOther});
    let sh='';
    if(stats.length){ const tot=(statOdoKm!=null&&statOdoKm>0)?statOdoKm:(stats.reduce((s,x)=>s+x.km,0)||1);
      sh='<div class="group noico">';
      stats.forEach(x=>{ const pct=Math.round(x.km/tot*100);
        sh+='<div class="statrow"><div class="sr-top"><span>'+esc(x.name)+'</span><span class="sr-km">'+nf(x.km,0)+' km · '+pct+'%</span></div><div class="meter"><i style="width:'+Math.max(2,pct)+'%;background:var(--self-teal-bright)"></i></div></div>';
      });
      sh+='</div><p class="foot">'+esc(tb('statsNote'))+'</p>';
    } else sh='<p class="foot">'+esc(t('ride.noStats'))+'</p>';
    // Fahrstatistik zurücksetzen (Beta): Bosch-Routine 0x0352, setzt NUR die Statistik je Fahrmodus zurück,
    // NICHT den Gesamt-km-Stand oder die Betriebsstunden (Engine prüft das zusätzlich als Rohbytes).
    sh+='<p class="foot" style="margin-top:16px">'+esc(tb('st.statsResetNote'))+'</p>'
      +'<button class="btn-big" id="statsResetBtn">'+esc(tb('st.statsResetBtn'))+'</button>'
      +'<p class="desc" id="statsResetRes" style="text-align:center;margin-top:8px"></p>';
    window.__statsHtml=sh;
    // Service-Historie: vergangene Wartungen, rein lesend aus den 03-60-Routinen des Motors.
    const svcHist=[];
    for(const r of ((M().M&&M().M.rc)||[])){
      if(r.rid!=='0360' || (r.dec&&r.dec.empty)) continue;
      const p=(r.dec&&r.dec.parts)||[]; if(!p.length) continue;
      const g=(n)=>p.find(q=>new RegExp(n,'i').test(q.name||''));
      const y=g('year'), mo=g('month'), d=g('day'), od=g('odometer');
      if(!y||y.num==null||y.num===0) continue;
      const date=(d&&d.num!=null?String(d.num).padStart(2,'0')+'.':'')+(mo&&mo.num!=null?String(mo.num).padStart(2,'0')+'.':'')+y.num;
      const km=(od&&od.num!=null)?nf(od.num/1000,0)+' km':'';
      svcHist.push({date,km});
    }
    window.__serviceHistHtml = svcHist.length
      ? '<div class="group noico">'+svcHist.map((e,i)=>kv('Service '+(i+1), esc(e.date)+(e.km?' · '+tb('k.at',{v:e.km}):''))).join('')+'</div><p class="foot">'+esc(tb('k.hist'))+'</p>'
      : '<p class="foot">'+esc(tb('k.noHist'))+'</p>';
    const drow=(ico,bg,title,sub,act)=>'<button class="row" data-info="'+act+'" data-tip="tip.'+act+'"><span class="ico" style="background:'+bg+'">'+ico+'</span><span class="t">'+esc(title)+(sub?'<small>'+esc(sub)+'</small>':'')+'</span><span class="chev">›</span></button>';
    let g='<div class="group" style="margin-top:14px">'+drow(svgIco('refresh'),'#0ea5e9',t('ui.refresh'),'','rescan')+'</div>';
    g+='<div class="gh">'+esc(t('tile.battery'))+'</div><div class="group">'+drow('🔋','#22a35a',tb('akkuDetail'),tb('akkuDetailSub'),'akku')+'</div>';
    g+='<div class="gh">'+esc(t('nav.ride'))+'</div><div class="group">'+drow('📊','#3b82f6',tb('statsTitle'),tb('statsSub'),'stats')+'</div>';
    g+='<div class="gh">'+esc(t('ui.groupBike'))+'</div><div class="group">'+drow('⚙️','#64748b',t('grp.Antrieb'),tb('antriebSub'),'antrieb')+(svcHist.length?drow('🔧','#33a78c',tb('st.svcHistT'),tb('st.svcHistS'),'servicehist'):'')+drow('⚠️','#e5534b',t('ui.faults'),tb('faultsSub'),'fehler')+(M().C?drow('⚡','#f0a500','Fast Charger',str('C','5b7c')||'','charger'):'')+'</div>';
    const contribT=(window.SelfBikeContribute?window.SelfBikeContribute.t(curLang,'button'):'Dein Fahrrad eintragen');
    const contribS=(window.SelfBikeContribute?window.SelfBikeContribute.t(curLang,'consent'):'');
    // Alltag sichtbar: Backup sichern · PDF · Support-Paket · Zur Liste beitragen
    g+='<div class="gh">'+esc(t('ui.groupSafe'))+'</div><div class="group">'
      +drow(svgIco('pdf'),'#8b5cf6',tb('st.pdfT'),tb('st.pdfS'),'pdf')
      +drow(svgIco('export'),'#e5534b',tb('st.supportT'),tb('st.supportS'),'support')
      +drow(svgIco('export'),'#33a78c',contribT,contribS,'contribute')
      +'</div>';
    // Umschalter + eingeklappter Bereich: Backup ansehen · Wiederherstellen · Protokoll · Änderungs-Protokoll
    g+='<div class="group"><button class="row" id="moreToggle" data-tip="tip.moreToggle"><span class="ico" style="background:#64748b">'+svgIco('protocol')+'</span><span class="t">'+esc(tb('st.showMore'))+'<small>'+esc(tb('st.showMoreS'))+'</small></span><span class="chev">›</span></button></div>';
    g+='<div class="group hidden" id="moreAdvanced">'
      +drow(svgIco('backup'),'#0ea5e9',tb('st.backupSaveT'),tb('st.backupSaveS'),'backup')
      +drow(svgIco('protocol'),'#0ea5e9',tb('st.viewBackupT'),tb('st.viewBackupS'),'viewbackup')
      +drow(svgIco('refresh'),'#0ea5e9',tb('st.restoreT'),tb('st.restoreS'),'restore')
      +drow(svgIco('protocol'),'#0ea5e9',tb('st.protoT'),tb('st.protoS'),'save')
      +drow(svgIco('protocol'),'#0ea5e9',tb('st.changelogT'),tb('st.changelogS'),'changelog')
      +'</div>';
    el('moreList').innerHTML=g;
    el('moreList').querySelectorAll('[data-info]').forEach(b=>b.onclick=()=>onInfo(b.dataset.info));
    const mt=el('moreToggle'), ma=el('moreAdvanced');
    if(mt&&ma) mt.onclick=()=>{ const hidden=ma.classList.toggle('hidden'); mt.querySelector('.t').firstChild.textContent = hidden?tb('st.showMore'):tb('st.showLess'); const cv=mt.querySelector('.chev'); if(cv)cv.textContent = hidden?'›':'⌄'; };
    el('connectCard').classList.add('hidden'); el('home').classList.remove('hidden');
    window.dispatchEvent(new Event('sb-neu'));
  }
  function openInfo(title,html){ el('sheetTitle').textContent=title; el('sheetBody').innerHTML=html; el('sheet').classList.add('open'); el('sheetBody').scrollTop=0; }
  // Fahrstatistik-Reset (Beta) im Statistik-Fenster verdrahten. Schreibt NUR die Fahrstatistik (Routine 0x0352),
  // Gesamt-km/Betriebsstunden bleiben (Engine prüft es). Kein Inline-Handler (CSP) – nach dem Rendern anhängen.
  function wireStatsReset(){
    const b=el('statsResetBtn'); if(!b) return; const res=el('statsResetRes');
    b.onclick=async()=>{
      if(!M().__demo && !readDone()){ toast(tb('st.readFirst'),'warn'); return; }
      if(!confirm(tb('st.statsResetConfirm'))) return;
      b.disabled=true; if(res) res.textContent=tb('st.statsResetDoing');
      try{
        const r=await api().resetRideStatistics();
        try{ logChange('Motor','Fahrstatistik','—','zurückgesetzt'); }catch(_){}
        const kept = !(r&&r.odoKept===false);
        if(res) res.textContent = kept?tb('st.statsResetOkKept'):tb('st.statsResetWarnOdo');
        doneKofi(tb('st.statsResetOk'), kept?tb('st.statsResetOkKept'):tb('st.statsResetWarnOdo'));
      }catch(e){ if(res) res.textContent=''; toast(tb('st.errPrefix')+': '+mx(e.message),'err'); try{ if(window.recordError) window.recordError('statistik-reset',e); }catch(_){} }
      finally{ b.disabled=false; }
    };
  }
  function onInfo(key){
    window.dispatchEvent(new CustomEvent('sb-seite',{detail:key}));
    if(key==='akku') return openInfo(tb('akkuDetail'), window.__akkuHtml||'');
    if(key==='antrieb') return openInfo(t('grp.Antrieb'), window.__antriebHtml||'');
    if(key==='charger') return openInfo('Fast Charger', window.__chargerHtml||'');
    if(key==='servicehist') return openInfo(tb('st.svcHistT'), window.__serviceHistHtml||'');
    if(key==='stats'){ openInfo(tb('statsTitle'), window.__statsHtml||''); wireStatsReset(); return; }
    if(key==='pdf') return openReport();
    if(key==='changelog') return openChangeLog();
    if(key==='support') return openSupport();
    if(key==='save') return saveProto();
    if(key==='contribute') return window.contributeBES2?window.contributeBES2():null;
    if(key==='backup') return saveBackup();
    if(key==='viewbackup') return viewBackup();
    if(key==='restore') return restoreFromBackup();
    if(key==='rescan'){ (async()=>{ try{ await window.__scan(); }catch(e){} if(readDone())buildHome(); })(); return; }
    if(key==='fehler'){ if(M().__demo) return openInfo(t('ui.faults'),'<p class="foot" style="text-align:center">'+esc(tb('demoFehler'))+'</p>'); openInfo(t('ui.faults'),''); renderFehler(el('sheetBody')); }
  }
  window.__buildHome=buildHome;
  function saveProto(){ const n=prompt(mx('Dein Fahrrad (Marke & Modell):'),''); if(n===null)return; let bi=el('bikeName'); if(!bi){ bi=document.createElement('input'); bi.id='bikeName'; bi.style.display='none'; document.body.appendChild(bi);} bi.value=n; if(window.saveReport)window.saveReport(); }
  /* ---------- Backup: alle ausgelesenen Werte als Datei sichern ---------- */
  const bkHex=a=>{ try{ return Array.from(a).map(x=>x.toString(16).padStart(2,'0')).join(''); }catch(e){ return ''; } };
  function makeBackup(){
    const m=M(); const NAMES={M:'Motor',A:'Akku',A2:'Akku 2',D:'Display',C:'Fast Charger'};
    const out={ tool:'SelfBike · BES2 (Gen2–4)', version:VERSION, erstellt:new Date().toISOString(), demo:!!m.__demo, fahrrad:(str('M','5b7c')||''), systeme:{} };
    for(const tk of ['M','A','A2','D','C']){ const tgt=m[tk]; if(!tgt)continue; const sys={ werte:{}, routinen:[] };
      for(const did in (tgt.dids||{})){ const o=tgt.dids[did]; if(!o)continue; const e={ name:(o.dec&&o.dec.n)||'', parts:((o.dec&&o.dec.parts)||[]).map(p=>({name:p.name,wert:p.val,zahl:p.num})) }; if(o.raw)e.hex=bkHex(o.raw); sys.werte[did]=e; }
      for(const r of (tgt.rc||[])){ const e={ req:(r.req?Array.from(r.req).map(x=>x.toString(16).padStart(2,'0')).join(' '):''), parts:((r.dec&&r.dec.parts)||[]).map(p=>({name:p.name,wert:p.val})) }; if(r.raw)e.hex=bkHex(r.raw); sys.routinen.push(e); }
      out.systeme[NAMES[tk]]=sys;
    }
    return out;
  }
  // Schreibbare Einstell-Werte (Licht/Service/Anzeige/Schaltung) als Roh-Hex lesen – nur diese lassen sich später zurückschreiben
  async function readConfigForBackup(){
    const cfg={}; const seen=new Set();
    for(const s of (SPECS||[])){ const k=s.t+':'+s.did; if(seen.has(k))continue; seen.add(k);
      try{ const raw=Uint8Array.from(await api().readFieldRaw(s.t,s.did)); cfg[k]=Array.from(raw).map(x=>x.toString(16).padStart(2,'0')).join(''); }catch(e){} }
    return cfg;
  }
  async function saveBackup(){
    if(!readDone()){ toast(tb('backupNone'),'warn'); return; }
    try{ await loadSpecs(); }catch(e){}
    const out=makeBackup();
    try{ out.einstellungen=await readConfigForBackup(); }catch(e){ out.einstellungen={}; }
    const blob=new Blob([JSON.stringify(out,null,2)],{type:'application/json'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
    const bike=((str('M','5b7c')||'bes2').replace(/[^a-z0-9]+/gi,'-').toLowerCase().replace(/^-+|-+$/g,''))||'bes2';
    a.download='selfbike-bes2-backup-'+bike+'-'+new Date().toISOString().slice(0,10)+'.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),2000);
    toast(tb('backupDone'),'ok');
  }
  // ---------- Backup ansehen: eine Backup-Datei laden und NUR anzeigen (schreibt nichts ans Rad) ----------
  function viewBackup(){
    let inp=el('viewBackupInp');
    if(!inp){ inp=document.createElement('input'); inp.type='file'; inp.accept='.json,application/json'; inp.id='viewBackupInp'; inp.style.display='none'; document.body.appendChild(inp);
      inp.onchange=async()=>{ const f=inp.files&&inp.files[0]; inp.value=''; if(f) await showBackup(f); }; }
    inp.click();
  }
  async function showBackup(file){
    let bk; try{ bk=JSON.parse(await file.text()); }catch(e){ toast('Backup-Datei nicht lesbar.','err'); return; }
    if(!bk || typeof bk!=='object' || !bk.systeme){ toast('Das ist keine gültige SelfBike-Backup-Datei.','warn'); return; }
    let h=''; const meta=[];
    if(bk.fahrrad) meta.push(kv(mx('Fahrrad'), esc(bk.fahrrad)));
    if(bk.erstellt){ const d=new Date(bk.erstellt); meta.push(kv(mx('Erstellt'), isNaN(d.getTime())?esc(String(bk.erstellt)):esc(d.toLocaleString(curLang)))); }
    if(bk.version) meta.push(kv(mx('SelfBike-Version'), esc(String(bk.version))));
    if(bk.demo) meta.push(kv(mx('Hinweis'), mx('Demo-Backup (keine echten Raddaten)')));
    if(meta.length) h+='<div class="group noico">'+meta.join('')+'</div>';
    for(const sys in (bk.systeme||{})){ const s=bk.systeme[sys]||{}; const rows=[];
      for(const did in (s.werte||{})){ const e=s.werte[did]||{}; const label=esc(e.name||did);
        let val='';
        if(e.parts&&e.parts.length) val=e.parts.map(p=>esc(((p.name?p.name+': ':'')+(p.wert!=null?mx(p.wert):(p.zahl!=null?p.zahl:''))).trim())).filter(Boolean).join(' · ');
        if(!val&&e.hex) val='hex '+esc(String(e.hex));
        rows.push(kv(label, val||'—'));
      }
      if(rows.length) h+='<div class="gh">'+esc(mx(sys))+'</div><div class="group noico">'+rows.join('')+'</div>';
    }
    const nEin=(bk.einstellungen&&typeof bk.einstellungen==='object')?Object.keys(bk.einstellungen).length:0;
    h+='<p class="foot">'+esc(mx('Nur-Ansicht – es wird nichts ans Rad geschrieben.'))+(nEin?(' '+esc(mx('Enthält '+nEin+' wiederherstellbare Einstell-Werte (über „Aus Backup wiederherstellen").'))):'')+'</p>';
    openInfo(tb('st.viewBackupT'), h);
  }
  // ---------- Wiederherstellen: nur schreibbare Einstell-Werte, nur gleiches Rad, mit Bestätigung + Protokoll ----------
  function restoreFromBackup(){
    let inp=el('restoreFileInp');
    if(!inp){ inp=document.createElement('input'); inp.type='file'; inp.accept='.json,application/json'; inp.id='restoreFileInp'; inp.style.display='none'; document.body.appendChild(inp);
      inp.onchange=async()=>{ const f=inp.files&&inp.files[0]; inp.value=''; if(f) await doRestore(f); }; }
    inp.click();
  }
  async function doRestore(file){
    if(!readDone()){ toast(tb('st.readFirst'),'warn'); return; }
    let bk; try{ bk=JSON.parse(await file.text()); }catch(e){ toast('Backup-Datei nicht lesbar.','err'); return; }
    const cfg=bk.einstellungen||bk.config||null;
    if(!cfg||!Object.keys(cfg).length){ toast('Dieses Backup enthält keine Einstell-Werte zum Wiederherstellen. Bitte ein neueres Backup verwenden.','warn'); return; }
    const cur=(str('M','5b7c')||'').toUpperCase(), was=String(bk.fahrrad||'').toUpperCase();
    if(was && cur && was!==cur){ toast('Backup gehört zu einem anderen Rad ('+esc(bk.fahrrad)+'). Wiederherstellung abgebrochen.','err'); return; }
    const keys=Object.keys(cfg);
    if(!confirm(tb('st.restoreConfirm',{n:keys.length}))) return;
    let done=0; const errs=[];
    for(const k of keys){ const i=k.indexOf(':'); if(i<0)continue; const tk=k.slice(0,i), did=k.slice(i+1); const hex=cfg[k];
      if(!tk||!did||!hex||typeof api().restoreField!=='function'){ continue; }
      const m=String(hex).match(/../g); if(!m)continue; const bytes=m.map(h=>parseInt(h,16));
      try{ await api().restoreField(tk,did,bytes); done++; logChange(SYSNAME[tk]||tk,'Wiederhergestellt · '+did,'',hex); }
      catch(e){ errs.push(did+': '+e.message); }
    }
    enrichFor=null; if(readDone()){ settingsBuilt=false; buildHome(); }
    if(errs.length) toast('Teilweise wiederhergestellt: '+done+' ok · Fehler bei '+errs.length,'warn');
    else doneKofi('Wiederhergestellt ✓ ('+done+' Werte)','Die Originalwerte sind zurück im Rad.');
  }

  /* ---------- Support-Paket (.zip): alles Wichtige für die Fehlersuche, Seriennummern bleiben ausgeblendet ---------- */
  function crc32(bytes){ let c=~0>>>0; for(let i=0;i<bytes.length;i++){ c^=bytes[i]; for(let k=0;k<8;k++) c=(c>>>1)^(0xEDB88320&-(c&1)); } return (~c)>>>0; }
  function zipStore(files){ // files: [{name, data:Uint8Array}] – ZIP ohne Kompression
    const enc=new TextEncoder(), parts=[], central=[]; let off=0;
    const u16=n=>[n&255,(n>>8)&255], u32=n=>[n&255,(n>>8)&255,(n>>16)&255,(n>>24)&255];
    for(const f of files){ const name=enc.encode(f.name), data=f.data, crc=crc32(data);
      const lh=[0x50,0x4b,0x03,0x04,...u16(20),...u16(0),...u16(0),...u16(0),...u16(0),...u32(crc),...u32(data.length),...u32(data.length),...u16(name.length),...u16(0)];
      parts.push(new Uint8Array(lh),name,data); central.push({name,crc,size:data.length,off}); off+=lh.length+name.length+data.length; }
    const cdStart=off; let cdSize=0;
    for(const c of central){ const h=[0x50,0x4b,0x01,0x02,...u16(20),...u16(20),...u16(0),...u16(0),...u16(0),...u16(0),...u32(c.crc),...u32(c.size),...u32(c.size),...u16(c.name.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(c.off)];
      parts.push(new Uint8Array(h),c.name); cdSize+=h.length+c.name.length; }
    parts.push(new Uint8Array([0x50,0x4b,0x05,0x06,...u16(0),...u16(0),...u16(central.length),...u16(central.length),...u32(cdSize),...u32(cdStart),...u16(0)]));
    let total=0; for(const p of parts) total+=p.length; const out=new Uint8Array(total); let o=0; for(const p of parts){ out.set(p,o); o+=p.length; }
    return out;
  }
  /* ---------- Protokoll-Archiv (Browser): jedes ausgelesene/gespeicherte Protokoll sammeln.
     Serien/IDs sind im Text bereits ausgeblendet (buildReport). Beide Systeme teilen denselben Browser-Speicher. ---------- */
  const PROTO_KEY='selfbike-protos';
  function protoLoad(){ try{ return JSON.parse(localStorage.getItem(PROTO_KEY)||'[]'); }catch(e){ return []; } }
  function protoSave(list){ try{ localStorage.setItem(PROTO_KEY, JSON.stringify(list.slice(-60))); }catch(e){} }
  function archiveProto(system,bike,text){
    if(!text) return; let list=protoLoad();
    const day=new Date().toISOString().slice(0,10), b=String(bike||'').trim();
    list=list.filter(p=>!(p.system===system && String(p.bike||'').trim()===b && String(p.ts||'').slice(0,10)===day));
    list.push({ts:new Date().toISOString(), system, bike:b, text:String(text)});
    while(JSON.stringify(list).length>3000000 && list.length>1) list.shift();
    protoSave(list);
  }
  function protoFiles(){ const enc=new TextEncoder(), out=[], seen={};
    for(const p of protoLoad()){ const d=(String(p.ts||'').slice(0,10))||'datum'; const sys=p.system==='smart'?'smart':'bes2';
      // Ältere BES2-Einträge können als Namen noch die Rad-Kennung tragen. Der Name kommt nur in den Dateinamen,
      // wenn er auch im (bereits geschwärzten) Protokolltext als „Fahrrad: …" steht – also selbst eingetippt wurde.
      const pb=String(p.bike||'').trim();
      const typed=p.system!=='bes2' || String(p.text||'').indexOf('Fahrrad: '+pb+'\n')>=0 || / \d+ km$/.test(pb);
      let b=((String((typed&&p.bike)||'rad')).replace(/[^a-z0-9]+/gi,'-').toLowerCase().replace(/^-+|-+$/g,''))||'rad';
      let nm='protokolle/'+d+'_'+sys+'_'+b+'.txt'; if(seen[nm]){ nm='protokolle/'+d+'_'+sys+'_'+b+'-'+(++seen[nm])+'.txt'; } else seen[nm]=1;
      out.push({name:nm, data:enc.encode(p.text)}); }
    return out;
  }
  window.archiveProto=archiveProto;
  // Automatisch nach jedem Auslesen archivieren (Fehlerspeicher best-effort), ohne die Oberfläche zu blockieren
  window.__afterRead=function(){ try{ if(M()&&M().__demo) return; (async()=>{ let dtc={}; try{ dtc=await api().readDTC(); }catch(e){}
    const bike=(el('bikeName')?el('bikeName').value.trim():'')||autoBikeName()||'';
    try{ if(typeof window.__buildReport==='function') archiveProto('bes2',bike,window.__buildReport(dtc)); }catch(e){} })();
    try{ window.sbReadStat&&window.sbReadStat('bes2',curLang); }catch(e){}
    // Hinweis: Zwei Akkus + Fast Charger gleichzeitig – dabei bleibt ein Akku oft unvollständig (Bosch IBD verweigert die Kombi sogar).
    try{ const m=M(); if(m && m['A2'] && m['C']) toast('Zwei Akkus + Fast Charger erkannt – dabei kann ein Akku unvollständig ausgelesen werden. Für vollständige Werte den Fast Charger abziehen und neu auslesen.','warn'); }catch(e){}
    // Kein Auto-Angebot mehr nach dem Auslesen – Beitragen läuft nur noch über den Button „Dein Fahrrad eintragen".
    window.__afterReadContrib=null; }catch(e){} };
  function supportInfoText(){ const n=protoLoad().length; return ['SelfBike · BES2 (Gen2–4) — Support-Paket','Erstellt: '+new Date().toLocaleString('de-DE'),'Rad: '+(str('M','5b7c')||'?')+' / '+(str('A','5b7c')||'?')+' / '+(str('D','5b7c')||'?'),'Gesamt-km: '+(num('M','0167')!=null?nf(num('M','0167'),1):'—'),'','Enthalten: alle im Browser gespeicherten Auslese-Protokolle ('+n+') mit ausgeblendeten Seriennummern/IDs, Änderungs-Protokoll'+(CHANGELOG.length?' ('+CHANGELOG.length+' Einträge)':' (leer)')+', Fehler-Protokoll'+(ERRLOG.length?' ('+ERRLOG.length+')':'')+', ggf. deine Anhänge.','Kontakt: info@selfcoder.de','','Erstellt mit SelfBike · bike.selfcoder.de'].join('\n'); }
  function openSupport(){
    const n=protoLoad().length;
    openInfo(mx('Support-Paket'),
      '<p class="desc">'+mx('Packt automatisch alles zusammen, was bei einem Problem hilft — <b>alle im Browser gespeicherten Auslese-Protokolle</b> ('+n+', Seriennummern bleiben ausgeblendet) und das <b>Änderungs-Protokoll</b> — als eine <b>.zip</b> zum Schicken an info@selfcoder.de. <b>Du musst nichts anhängen.</b> Screenshots oder Fotos sind optional.')+'</p>'
      +'<div class="gh">'+esc(t('sup.problem'))+'</div><div class="group noico" style="padding:10px"><textarea id="supProblem" rows="4" placeholder="'+esc(t('sup.problemPh'))+'" style="width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid var(--self-line-strong);background:transparent;color:var(--self-text);font:inherit;resize:vertical"></textarea></div>'
      +'<div class="gh">'+esc(mx('Anhänge (optional)'))+'</div><div class="group noico" style="padding:10px"><input type="file" id="supAtt" multiple accept="image/*,.txt,.json,.pdf,.log"></div>'
      +'<button class="btn-big" id="supMake" style="margin-top:14px" data-tip="tip.supMake">'+esc(mx('Support-Paket (.zip) erstellen'))+'</button>');
    const b=el('supMake'); if(b) b.onclick=()=>{ const problem=((el('supProblem')&&el('supProblem').value)||'').trim(); if(problem.length<3){ toast(t('sup.problemReq'),'warn'); el('supProblem')&&el('supProblem').focus(); return; } buildSupportZip(Array.from((el('supAtt')&&el('supAtt').files)||[]), problem); };
  }
  async function buildSupportZip(attachments, problemText){
    if(!readDone()){ toast(tb('st.readFirst'),'warn'); return; }
    const enc=new TextEncoder(); const files=[];
    let dtc={}; try{ dtc=await api().readDTC(); }catch(e){}
    // aktuelles Protokoll archivieren, dann ALLE gespeicherten Protokolle (beider Systeme) beilegen
    try{ if(!(M()&&M().__demo)){ const bike=(el('bikeName')?el('bikeName').value.trim():'')||autoBikeName()||''; if(typeof window.__buildReport==='function') archiveProto('bes2',bike,window.__buildReport(dtc)); } }catch(e){}
    for(const f of protoFiles()) files.push(f);
    files.push({name:'aenderungs-protokoll.txt', data:enc.encode(changeLogText())});
    files.push({name:'fehler-log.txt', data:enc.encode(errLogText())});
    files.push({name:'uebertragungs-log.txt', data:enc.encode((typeof window.__diagLog==='function'?window.__diagLog():'')||'(kein Übertragungs-Log)')});
    files.push({name:'info.txt', data:enc.encode(supportInfoText())});
    if(problemText) files.push({name:'was-ging-nicht.txt', data:enc.encode(t('sup.problem')+'\n\n'+problemText)});
    for(const f of (attachments||[])){ try{ const buf=new Uint8Array(await f.arrayBuffer()); files.push({name:'anhaenge/'+String(f.name).replace(/[^\w.\- ]+/g,'_'), data:buf}); }catch(e){} }
    try{
      const zip=zipStore(files); const blob=new Blob([zip],{type:'application/zip'});
      const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
      const bike=((str('M','5b7c')||'bes2').replace(/[^a-z0-9]+/gi,'-').toLowerCase().replace(/^-+|-+$/g,''))||'bes2';
      a.download='selfbike-support-'+bike+'-'+new Date().toISOString().slice(0,10)+'.zip';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),2000);
      toast('Support-Paket erstellt ✓ ('+files.length+' Dateien)','ok');
    }catch(e){ toast(tb('st.errPrefix')+': '+mx(e.message),'err'); }
  }

  /* ---------- SelfBike-Bericht (druckbar → PDF), Struktur angelehnt an den Bosch-Händlerbericht, aber SelfBike-Marke ---------- */
  function pdfVer(tk,did){ const d=M()[tk]&&M()[tk].dids&&M()[tk].dids[did]; const p=d&&d.dec&&d.dec.parts; if(!p||!p.length)return '—'; return [p[0],p[1],p[2]].map(x=>(x&&x.num!=null)?x.num:0).join('.'); }
  function pdfMDate(tk,did){ const d=M()[tk]&&M()[tk].dids&&M()[tk].dids[did]; const p=d&&d.dec&&d.dec.parts; if(!p)return '—'; const g=n=>{const f=p.find(x=>x&&x.name&&x.name.toLowerCase().includes(n));return f&&f.num!=null?f.num:null;}; let y=g('year'),mo=g('month'),da=g('day'); if(y==null)return '—'; if(y<100)y+=2000; return String(da||0).padStart(2,'0')+'.'+String(mo||0).padStart(2,'0')+'.'+y; }
  let reportTheme='dark';
  async function openReport(){
    if(!readDone()){ toast(tb('st.readFirst'),'warn'); return; }
    let dtc={}; try{ dtc=await api().readDTC(); }catch(e){}
    // Service-Fälligkeit aus den bereits ausgelesenen Daten nehmen (wie die Startseite seit 1.9.31). Der
    // frühere zweite Live-Read lief auf manchen Rädern in den Timeout und zeigte dann fälschlich „nicht gesetzt".
    let serviceKm=num('M','024d',3);
    if(serviceKm==null){ try{ const r=Uint8Array.from(await api().readFieldRaw('M','024d')); serviceKm=beInt(r.slice(3,7))*0.001; }catch(e){} }
    if(!(serviceKm>0)) serviceKm=0;
    // Lichtleistung (DID 0280, 2 Byte, Rohwert ÷ 10 = Watt) für den Bericht live lesen – steht auch im Bosch-Service-Bericht.
    let lightW=null;
    try{ const rl=Uint8Array.from(await api().readFieldRaw('M','0280')); if(rl.length>=2){ const v=(rl[0]<<8)|rl[1]; if(v>=30&&v<=180) lightW=v/10; } }catch(e){}
    let ov=el('reportOverlay');
    if(!ov){
      const st=document.createElement('style'); st.textContent=
        '#reportOverlay{position:fixed;inset:0;z-index:999;background:#555;display:none;flex-direction:column}'
        +'#reportOverlay.open{display:flex}'
        +'#reportOverlay .rtop{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;background:var(--self-bg-1);color:var(--self-text);border-bottom:1px solid #000}'
        +'#reportOverlay .rtop button{background:var(--self-teal);color:#042;border:0;border-radius:8px;padding:8px 14px;font:inherit;font-weight:700;cursor:pointer}'
        +'#reportOverlay .rtop button#rClose,#reportOverlay .rtop button#rTheme{background:transparent;color:var(--self-text);border:1px solid var(--self-line-strong)}'
        +'#reportOverlay .rtop input#bikeName{flex:1;min-width:80px;max-width:420px;background:var(--self-bg-2,#fff);color:var(--self-text);border:1px solid var(--self-line-strong);border-radius:8px;padding:8px 10px;font:inherit}'
        +'#reportOverlay iframe{flex:1;width:100%;border:0;background:#fff}';
      document.head.appendChild(st);
      ov=document.createElement('div'); ov.id='reportOverlay';
      ov.innerHTML='<div class="rtop"><button id="rClose" data-tip="tip.rClose"></button><input id="bikeName" maxlength="80" autocomplete="off"><button id="rTheme" data-tip="tip.rTheme"></button><button id="rPrint" data-tip="tip.rPrint"></button></div><iframe id="rFrame"></iframe>';
      document.body.appendChild(ov);
      el('rClose').onclick=()=>ov.classList.remove('open');
      el('rTheme').onclick=()=>{ reportTheme=reportTheme==='dark'?'light':'dark'; renderReport(); };
      const bn=el('bikeName'); if(bn && !bn._rptWired){ bn._rptWired=1; bn.placeholder=(window.SBReport?SBReport.t('brandModel',null,curLang):'')||'Marke / Modell'; bn.addEventListener('input', ()=>{ try{ localStorage.setItem(bikeNameKey(), bn.value); }catch(e){} if(ov.classList.contains('open')) renderReport(); }); } // Name tippen → Bericht aktualisiert Marke/Modell, Merker pro Rad
      el('rPrint').onclick=()=>{ const f=el('rFrame'); const prev=document.title;
        const nm=((el('bikeName')&&el('bikeName').value.trim())||str('M','5b7c')||'').trim();
        document.title=('SelfBike '+(nm?nm+' ':'')+new Date().toISOString().slice(0,10)).trim();
        try{ f.contentWindow.focus(); f.contentWindow.print(); }catch(e){}
        setTimeout(()=>{ document.title=prev; },1500); };
    }
    el('rClose').textContent=t('ui.close'); el('rPrint').textContent=mx('Als PDF speichern'); el('rFrame').title=mx('Bericht');
    ov._dtc=dtc; ov._svc=serviceKm; ov._lightW=lightW;
    { const bn=el('bikeName'); if(bn){ bn.placeholder=(window.SBReport?SBReport.t('brandModel',null,curLang):'')||'Marke / Modell'; if(!bn.value){ try{ const s=localStorage.getItem(bikeNameKey()); if(s) bn.value=s; }catch(e){} } } }
    try{ if(!(M()&&M().__demo)){ const bike=(el('bikeName')?el('bikeName').value.trim():'')||autoBikeName()||''; if(typeof window.__buildReport==='function') archiveProto('bes2',bike,window.__buildReport(dtc)); } }catch(e){}
    renderReport();
    ov.classList.add('open');
  }
  function renderReport(){ const ov=el('reportOverlay'); if(!ov)return; el('rFrame').srcdoc=buildPdfHtml(ov._dtc,ov._svc,reportTheme,ov._lightW); const b=el('rTheme'); if(b) b.textContent=(reportTheme==='dark'?'☀ '+mx('Hell'):'🌙 '+mx('Dunkel')); }
  // Bericht: BES2-Werte → normalisierte Fakten → gemeinsame Vorlage (lib/report-unified.js, auch für Smart).
  // Nur gelesene Werte; was fehlt, bleibt null und erscheint im Bericht als „nicht prüfbar" bzw. entfällt.
  const BES2_DISPLAY_NAMES={BUI255:'Intuvia',BUI330:'Kiox',BUI350:'Nyon',BUI270:'Nyon 1 1GB',BUI275:'Nyon 1 8GB',BUI215:'Purion'};
  function pdfDate(tk,did){
    const d=M()[tk]&&M()[tk].dids&&M()[tk].dids[did]; const p=d&&d.dec&&d.dec.parts; if(!p||!p.length) return null;
    const g=(...names)=>{ const f=p.find(x=>x&&x.name&&names.some(n=>x.name.toLowerCase().includes(n))); return f&&f.num!=null?f.num:null; };
    let y=g('year','jahr'), m=g('month','monat');
    if(y==null){ const s=p.map(x=>x&&x.val).join(' '); const mm=String(s).match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/); if(mm){ m=+mm[2]; y=+mm[3]; } }
    if(y==null||y===0) return null; if(y<100) y+=2000; if(y<2005||y>2100) return null;
    return {y, m:(m>=1&&m<=12)?m:null};
  }
  function buildPdfHtml(dtc,serviceKm,theme,lightW){
    const R=window.SBReport; const L=curLang; const T=(k,v)=>R.t(k,v,L); const nf=(v,d)=>{ R.setLang(L); return R.nf(v,d); };
    dtc=dtc||{};
    // Marke/Modell steht NICHT im Motor (5b7c = Motortyp wie BDU450CX, kein Rad-Name). Nur der vom Nutzer
    // getippte Name zählt; sonst „—". Kein Rückfall auf autoBikeName(), das sonst den Motortyp als Marke ausgäbe.
    const typed=(el('bikeName')?el('bikeName').value.trim():'')||'';
    const km=num('M','0167');
    const motorCode=str('M','5b7c')||null, akkuCode=str('A','5b7c')||null, dispCode=str('D','5b7c')||null;
    const hasA2=!!(M()['A2']);
    // 1 Manipulation: Merker 0272, Zähler 0274, Bosch-Prüfungen 0271 (Beschleunigung/GPS/Energie)
    const m272=num('M','0272'), m274=num('M','0274');
    const d271=M().M&&M().M.dids&&M().M.dids['0271']; const p271=d271&&d271.dec&&d271.dec.parts||[];
    const FLAG={AccelerationTuningDetected:'Tempo',GpsTuningDetected:'GPS',EnergyTuningDetected:'Energie'};
    const flags=p271.filter(x=>x&&FLAG[x.name]&&x.num).map(x=>FLAG[x.name]);
    const manip=(m272==null&&m274==null&&!p271.length)?{detected:null}:{detected:!!(m272||m274||flags.length), count:m274, flags, checked:p271.length>0};
    // 2–3 Tempo und Radumfang
    const speed={assist:num('M','0143'), disp:num('M','0210')};
    const wheel={oem:num('M','0172'), user:num('M','0170')};
    // 4 Akku
    const sohRaw=num('A','027c'); const cyc=(num('A','0312')!=null||num('A','0313')!=null)?(num('A','0312')||0)+(num('A','0313')||0):null;
    const soc=batSoc();
    const sohP=batSoh('A'); const bat={sohOk:sohRaw==null?null:sohRaw===1, sohPct:sohP!=null?Math.round(sohP):null, soc, cycles:cyc, nominalWh:num('A','02a0')};
    // Zusatzakku-Gesundheit (nur bei 2 Akkus): dieselben Werte wie Akku 1, aus den bereits gelesenen A2-DIDs.
    const sohP2=hasA2?batSoh('A2'):null;
    const cyc2=(hasA2&&(num('A2','0312')!=null||num('A2','0313')!=null))?(num('A2','0312')||0)+(num('A2','0313')||0):null;
    // 5 Baujahre
    const dates=[{k:'cBike',v:pdfDate('M','0182')},{k:'cMotor',v:pdfDate('M','014c')},{k:'cBattery',v:pdfDate('A','0120')},{k:'cDisplay',v:pdfDate('D','0222')}];
    // 6 Akku-km gegen Motor-km (nur mit genau einem Akku aussagekräftig)
    const batM=num('A','0520'); const match=hasA2?{kind:'dual'}:((batM!=null&&km!=null)?{kind:'km', motor:km, battery:batM/1000}:null);
    // 7 Akku-Schloss: nur die letzten 3 Ziffern
    const keyRaw=String(str('M','0217')||'').replace(/\D/g,''); const theft={kind:'key', last3:(keyRaw&&+keyRaw>0)?keyRaw.slice(-3):null};
    // 8 Fehlerspeicher
    const NAMES={M:t('fault.Motor'),A:t('fault.Akku'),C:'Fast Charger'};
    const list=[]; let readable=0;
    for(const tk of ['M','A','C']){ if(tk==='C'&&!M().C) continue; const l=dtc[tk]; if(!Array.isArray(l)) continue; readable++;
      for(const d of l){ const info=(typeof faultText==='function')?faultText(tk,d.code):null; const act=!!((d.status&0x01)||(d.status&0x08));
        list.push({part:NAMES[tk], code:d.code, title:info&&info.d||'', help:info&&info.a||'', active:act, sev:act?'f':'i', count:null, last:null}); } }
    // Service
    const svcY=num('M','024d',0), svcM=num('M','024d',1), svcD=num('M','024d',2);
    const svcDate=(svcY>0)?(String(svcD||1).padStart(2,'0')+'.'+String(svcM||1).padStart(2,'0')+'.'+(svcY<100?2000+svcY:svcY)):null;
    const hist=((M().M&&M().M.rc)||[]).filter(r=>r&&r.rid==='0360'&&r.dec&&!r.dec.empty&&r.dec.parts&&r.dec.parts.length).length;
    const gen=R.motorGeneration(motorCode);
    const val=(tk,did,i)=>{ const v=str(tk,did,i); return (v==null||v==='')?null:v; };
    const lightCap=val('M','0113');
    const lightWatt=(lightW!=null)?lightW:num('M','0280'); // Scan-Wert als Rückfall, falls der Live-Zweit-Read fehlschlug
    // Nutzung je Fahrmodus wie im Bosch-BES2-Händlerbericht: nur die Werks-Modi OFF/ECO/TOUR/eMTB/TURBO
    // als eigene Zeile; alles andere (User-Modi 1–4 + nicht zugeordnete km vor Zählbeginn) fällt in „Andere".
    // So summieren sich die Zeilen genau auf Tacho (Strecke) bzw. Gesamt-Motor-Energie 016a (Energie).
    // Strecke in Metern; Energie-Rohwert in 100-Joule-Einheiten (ODX distance_m_t / energy_100J_t) → Wh = Roh×100/3600.
    const NAMED_MODES=[['OFF','022a','0251'],['Eco','0226','0243'],['Tour','0227','0244'],['Sport/eMTB','0228','0245'],['Turbo','0247','0246']];
    const whR=(r)=>r!=null?r*100/3600:null;                    // 100-J-Rohwert → Wh
    const fmtE2=(wh)=>wh==null?null:(wh>=1000?nf(wh/1000,2)+' kWh':nf(Math.round(wh),0)+' Wh');
    const whkm2=(wh,m)=>(m>=100&&wh!=null)?nf(wh/(m/1000),2):null;
    const useRows=[]; let shownD=0, shownER=0;                 // Summe der angezeigten Modi (Meter / Energie-Roh)
    NAMED_MODES.forEach(([l,dD,eD])=>{ const m=num('M',dD)||0; if(m<500)return; const r=num('M',eD); const wh=whR(r);
      useRows.push([l, nf(m/1000,m<1000000?1:0)+' km', fmtE2(wh), whkm2(wh,m)]); shownD+=m; if(r!=null)shownER+=r; });
    // „Andere" = Rest zur echten Gesamtsumme (= User-Modi 1–4 + nicht zugeordnete km). Strecke aus Tacho 0167 (km),
    // Energie aus Gesamt-Motor-Energie 016a (beide bereits gelesen). Negative Energie-Reste auf 0 begrenzen.
    const odoM=(num('M','0167')!=null)?Math.round(num('M','0167')*1000):null;
    const totER=num('M','016a');                              // Gesamt-Motor-Energie (100-J-Roh)
    const otherM=(odoM!=null)?odoM-shownD:null;
    const otherER=(totER!=null)?totER-shownER:null;
    if(useRows.length && otherM!=null && otherM>=100){ const owh=whR(otherER==null?null:(otherER>0?otherER:0));
      useRows.push([T('modeOther'), nf(otherM/1000,otherM<1000000?1:0)+' km', fmtE2(owh), whkm2(owh,otherM)]); }
    // Fuß = echte Gesamtsummen (Tacho bzw. 016a), nicht nur die Summe der gezeigten Zeilen.
    const totD=(odoM!=null)?odoM:shownD, totEwh=whR((totER!=null)?totER:shownER);
    const useTable2=useRows.length?{head:[T('mode'),T('colDist'),T('colEnergy'),T('colCons')], rows:useRows, foot:[T('totalModes'), nf(totD/1000,totD<1000000?1:0)+' km', fmtE2(totEwh), whkm2(totEwh,totD)]}:null;
    const n={
      sys:'bes2', bike:typed||null, created:new Date(), km, motorHours:num('M','016b'),
      manip, speed, wheel, bat, dates, match, theft, faults:{list, unread:readable===0}, service:{km:serviceKm>0?serviceKm:null, date:(svcY>0)?new Date(svcY<100?2000+svcY:svcY,(svcM||1)-1,svcD||1).getTime():null},
      bikeL:[[T('brandModel'), typed||'—'], [T('built'), dates[0].v?R.ym(dates[0].v):null], gen?[T('motorGen'), gen]:null, [T('assistTo'), speed.assist!=null?nf(speed.assist,speed.assist%1?1:0)+' km/h':null]],
      bikeR:[[T('wheel'), (wheel.oem&&wheel.user)?nf(wheel.oem)+' / '+nf(wheel.user)+' mm':null, (wheel.oem&&wheel.user&&wheel.user<wheel.oem*0.995)?'warn':''], [T('powerNom'), num('M','014e')!=null?nf(num('M','014e'))+' W':null], [T('walk'), num('M','0125')!=null?(num('M','0125')?T('on'):T('off')):null], [T('bikeNo'), val('M','0181')]],
      comps:[
        {t:T('cMotor'), code:motorCode, name:gen||'', rows:[[T('software'),pdfVer('M','0103')], [T('hardware'),pdfVer('M','0104')], [T('serial'),val('M','0150')], [T('built'),dates[1].v?R.ym(dates[1].v):null], [T('kmL'),km!=null?nf(km)+' km':null], [T('runtime'),(num('M','016b')!=null&&num('M','016c')!=null)?nf(num('M','016b'))+' / '+nf(num('M','016c'))+' h':null]]},
        {t:T('cBattery'), code:akkuCode, name:bat.nominalWh!=null?nf(bat.nominalWh)+' Wh':'', rows:[[T('software'),pdfVer('A','0103')], [T('serial'),val('A','0150')], [T('built'),dates[2].v?R.ym(dates[2].v):null], [T('cyclesOnOff'),(num('A','0312')!=null&&num('A','0313')!=null)?nf(num('A','0312'),1)+' / '+nf(num('A','0313'),1):(cyc!=null?nf(cyc,1):null)], [T('kmBat'),batM!=null?nf(batM/1000)+' km':null, (match&&match.kind==='km')?(Math.abs(match.battery-match.motor)<=Math.max(5,match.motor*0.02)?'ok':'warn'):''], [T('tSoc'),soc!=null?nf(soc)+' %':null]]},
        hasA2?{t:T('battery2'), code:str('A2','5b7c'), name:num('A2','02a0')!=null?nf(num('A2','02a0'))+' Wh':'', rows:[[T('software'),pdfVer('A2','0103')], [T('serial'),val('A2','0150')], [T('built'),pdfDate('A2','0120')?R.ym(pdfDate('A2','0120')):null], [T('cyclesL'),(num('A2','0312')!=null)?nf((num('A2','0312')||0)+(num('A2','0313')||0),1):null], [T('tBat'),batSoh('A2')!=null?nf(Math.round(batSoh('A2')))+' %':null], [T('tSoc'),num('A2','0510')!=null&&num('A2','0510')<=100?nf(num('A2','0510'))+' %':null]]}:null,
        {t:T('cDisplay'), code:dispCode, name:BES2_DISPLAY_NAMES[dispCode]||'', rows:[[T('software'),pdfVer('D','0220')], [T('hardware'),pdfVer('D','0221')], [T('serial'),val('D','0242')], [T('built'),dates[3].v?R.ym(dates[3].v):null], [T('language'),val('D','0252')||val('D','024a')], [T('unit'),val('D','0253')||val('D','024b')]]},
        gearCount()>0?{t:T('cShift'), code:'', name:gearCount()+' '+T('gears'), rows:[[T('gears'),String(gearCount())], [T('software'),pdfVer('M','0221')], [T('startGear'),num('M','0225')>0?String(num('M','0225')):null]]}:null,
        M().C?{t:T('cCharger'), code:str('C','5b7c'), name:'', rows:[[T('software'),pdfVer('C','0103')], [T('hardware'),pdfVer('C','0104')], [T('built'),pdfDate('C','0120')?R.ym(pdfDate('C','0120')):null]]}:null,
        lightCap?{t:T('light'), code:'', name:lightCap, rows:[[T('lightAuto'),val('M','0211',0)]]}:null,
      ],
      usage:{note:useTable2?T('useModeTbl'):T('useModes'), table:useTable2, bars:[['Off','022a'],['Eco','0226'],['Tour','0227'],['Sport/eMTB','0228'],['Turbo','0247']].map(([l,d])=>[l,(num('M',d)||0)/1000]).filter(x=>x[1]>=0.5),
        rows:[[T('runtime'),(num('M','016b')!=null&&num('M','016c')!=null)?nf(num('M','016b'))+' / '+nf(num('M','016c'))+' h':null], [T('maxTorque'),num('M','0165')!=null?nf(num('M','0165'))+' Nm':null], [T('emergency'),num('M','0179')!=null?nf(num('M','0179'))+' h':null], [T('derate'),num('M','0270')!=null?nf(num('M','0270'))+' h':null]]},
      batRows:[bat.sohPct!=null?[T('tBat'),nf(bat.sohPct)+' %',bat.sohPct>=80?'ok':bat.sohPct>=70?'warn':'bad']:[T('tBat'),bat.sohOk==null?null:(bat.sohOk?T('okWord'):T('notOk')),bat.sohOk==null?'':(bat.sohOk?'ok':'bad')], [T('cyclesL'),cyc!=null?nf(cyc,1):null], [T('tempMM'),(num('A','0224')!=null&&num('A','0222')!=null)?nf(num('A','0224'))+' / '+nf(num('A','0222'))+' °C':null], [T('minCell'),num('A','07a0')!=null?nf(num('A','07a0'),2)+' V':null], [T('cellDiff'),num('A','da10')!=null?nf(num('A','da10'),3)+' V':null], [T('capacity'),bat.nominalWh!=null?nf(bat.nominalWh)+' Wh':null], [tb('st.dualReadyL'),num('A','01a4')==null?null:(num('A','01a4')?tb('st.dualReadyYes'):tb('st.dualReadyNo')),num('A','01a4')?'ok':'']],
      // Zusatzakku-Gesundheit (nur bei 2 Akkus): dieselben Zeilen wie Akku 1 (ohne Dual-Ready). Fehlt ein Wert → entfällt.
      batRows2:hasA2?[sohP2!=null?[T('tBat'),nf(Math.round(sohP2))+' %',sohP2>=80?'ok':sohP2>=70?'warn':'bad']:null, [T('cyclesL'),cyc2!=null?nf(cyc2,1):null], [T('tempMM'),(num('A2','0224')!=null&&num('A2','0222')!=null)?nf(num('A2','0224'))+' / '+nf(num('A2','0222'))+' °C':null], [T('minCell'),num('A2','07a0')!=null?nf(num('A2','07a0'),2)+' V':null], [T('cellDiff'),num('A2','da10')!=null?nf(num('A2','da10'),3)+' V':null], [T('capacity'),num('A2','02a0')!=null?nf(num('A2','02a0'))+' Wh':null]].filter(Boolean):[],
      setRows:[[T('light'),lightCap], [T('lightAuto'),val('M','0211',0)], [T('lightPow'),lightWatt!=null?nf(lightWatt,1)+' W':null], [T('language'),val('D','0252')||val('D','024a')], [T('unit'),val('D','0253')||val('D','024b')], [T('clock'),val('D','0243')], [T('autoOff'),num('D','024d')!=null?nf(num('D','024d'))+' min':null], [T('startGear'),num('M','0225')?nf(num('M','0225')):null]],
      svcRows:[[T('svcNext'),[serviceKm>0?T('svcAt',{k:nf(serviceKm)}):null, svcDate?T('svcOn',{d:svcDate}):null].filter(Boolean).join(' · ')||T('tSvcNoneSub')], [T('svcHist'),hist?T('svcHistN',{n:hist}):T('svcHistNone')]],
    };
    const html=R.build(n,{lang:L, theme, ver:VERSION, logo:new URL('brand/favicon-192.png',location.href).href,
      fileTitle:'SelfBike '+(typed?typed+' ':'')+new Date().toISOString().slice(0,10)});
    return html;
  }

  /* ---------- Änderungs-Protokoll: jede Schreib-Änderung mitloggen (lokal gesichert, speicherbar) ---------- */
  const SYSNAME={M:'Motor',A:'Akku',D:'Display'};
  let CHANGELOG=(function(){ try{ return JSON.parse(localStorage.getItem('selfbike-changelog')||'[]'); }catch(e){ return []; } })();
  function saveLog(){ try{ localStorage.setItem('selfbike-changelog', JSON.stringify(CHANGELOG.slice(-500))); }catch(e){} }
  function logChange(sys,feld,von,nach){ CHANGELOG.push({ts:new Date().toISOString(), rad:(str('M','5b7c')||''), sys:sys||'', feld:feld||'', von:(von==null?'':String(von)), nach:(nach==null?'':String(nach))}); saveLog(); }
  function changeLogText(){
    const L=['SelfBike · BES2 — Änderungs-Protokoll','Erstellt: '+new Date().toLocaleString('de-DE'),''];
    if(!CHANGELOG.length) L.push('Noch keine Änderungen aufgezeichnet.');
    else for(const e of CHANGELOG) L.push(new Date(e.ts).toLocaleString('de-DE')+'  ['+(e.rad||'?')+']  '+(e.sys?e.sys+' · ':'')+e.feld+': '+(e.von||'—')+'  →  '+e.nach);
    L.push(''); L.push('Erstellt mit SelfBike · bike.selfcoder.de');
    return L.join('\n');
  }
  function saveChangeLog(){
    const blob=new Blob([changeLogText()],{type:'text/plain;charset=utf-8'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
    const bike=((str('M','5b7c')||'bes2').replace(/[^a-z0-9]+/gi,'-').toLowerCase().replace(/^-+|-+$/g,''))||'bes2';
    a.download='selfbike-aenderungen-'+bike+'-'+new Date().toISOString().slice(0,10)+'.txt';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),2000);
    toast('Änderungs-Protokoll gespeichert ✓','ok');
  }
  function openChangeLog(){
    const rows=CHANGELOG.length
      ? CHANGELOG.slice().reverse().map(e=>'<div class="fault"><b>'+esc((e.sys?mx(e.sys)+' · ':'')+mx(e.feld))+'</b><span>'+esc(mx(e.von)||'—')+' → '+esc(mx(e.nach))+'<br><small style="color:var(--self-text-3)">'+esc(new Date(e.ts).toLocaleString(curLang))+(e.rad?' · '+esc(e.rad):'')+'</small></span></div>').join('')
      : '<p class="desc" style="text-align:center">'+esc(mx('Noch keine Änderungen aufgezeichnet.'))+'</p>';
    openInfo(tb('st.changelogT'),'<p class="desc">'+esc(mx('Jede Änderung, die du ins Rad schreibst, wird hier festgehalten — zum Speichern und Schicken, falls mal etwas ist.'))+'</p><div class="group noico">'+rows+'</div>'
      +'<button class="btn-big" id="logSave" style="margin-top:14px" data-tip="tip.logSave">'+esc(mx('Protokoll speichern'))+'</button>'
      +(CHANGELOG.length?'<button class="btn-text" id="logClear" style="color:var(--self-red)" data-tip="tip.logClear">'+esc(mx('Protokoll leeren'))+'</button>':''));
    const s=el('logSave'); if(s) s.onclick=saveChangeLog;
    const c=el('logClear'); if(c) c.onclick=()=>{ if(confirm(tb('st.clearChangelogConfirm'))){ CHANGELOG=[]; saveLog(); openChangeLog(); } };
  }

  /* ---------- Einstellungen (Schreiben) ---------- */
  const CATS=[
    {key:'licht',   ic:'💡', bg:'rgba(210,153,34,.95)',  tk:'st.catLicht',   sk:'st.catLichtS'},
    {key:'service', ic:'🔧', bg:'rgba(124,92,236,.95)',   tk:'st.catService', sk:'st.catServiceS'},
    {key:'anzeige', ic:'📱', bg:'rgba(99,120,150,1)',     tk:'st.catAnzeige', sk:'st.catAnzeigeS'},
    {key:'schaltung',ic:'⚙️', bg:'rgba(45,170,120,.95)',  tk:'st.catSchaltung', sk:'st.catSchaltungS'},
    {key:'walk',    ic:'🚶', bg:'rgba(51,167,140,.95)',  tk:'st.catWalk',    sk:'st.catWalkS'},
    {key:'ports',   ic:'🔌', bg:'rgba(45,140,180,.95)',   tk:'st.catPorts',   sk:'st.catPortsS'},
    {key:'schluessel',ic:'🔑', bg:'rgba(51,167,140,.95)',  tk:'st.catKey',     sk:'st.catKeyS'},
    {key:'fehler',  ic:'⚠️', bg:'rgba(248,81,73,.95)',    tk:'st.catFehler',  sk:'st.catFehlerS'},
  ];
  // Felder, die eigentlich zur Schaltung (eShift) gehören, nicht zur Anzeige
  const SHIFT_FIELDS=['DU_DefaultStartGear'];
  const catOfField=(s,f)=>SHIFT_FIELDS.includes(f.name)?'schaltung':s.cat;
  function fieldsForCat(key){ const out=[]; for(const s of (SPECS||[])) for(const f of (s.fields||[])) if(catOfField(s,f)===key) out.push({s,f}); return out; }
  // Freundliche Beschreibung je Feld (Titel/Erklärung/Steuerung)
  const META={
    LightCapability:       {get t(){return tb('st.lightEnableT');}, get d(){return tb('st.lightEnableD');}, c:'toggle'},
    AutoSwitching:         {get t(){return tb('st.lightAutoT');}, get d(){return tb('st.lightAutoD');}, c:'toggle'},
    DriverSwitchingAllowed:{get t(){return tb('st.lightHandT');}, get d(){return tb('st.lightHandD');}, c:'toggle'},
    LightPowerReserve:     {get t(){ return tb('st.lightPowT'); }, get d(){ return tb('st.lightPowD'); }, c:'step', u:'W', min:3, max:18, step:0.5},
    PowerPort12V:          {get t(){ return tb('st.portT'); }, get d(){ return tb('st.portD'); }, c:'choice', optLabel:(v)=>tb(Number(v)?'st.portOn':'st.portOff')},
    WalkAssist:            {get t(){ return tb('st.catWalk'); }, get d(){ return tb('st.walkD'); }, c:'choice', optLabel:(v)=>tb(Number(v)?'st.portOn':'st.portOff')},
    LightPowerSupplyLevel: {get t(){return tb('st.lightVoltT');}, get d(){return tb('st.lightVoltD');}, c:'choice'},
    DistanceUnit:          {t:'Einheit',                 d:'Ob Strecken in Kilometern oder Meilen angezeigt werden.', c:'choice'},
    language:              {t:'Sprache',                 d:'Anzeigesprache des Displays.', c:'choice'},
    AutoPowerOffTime:      {t:'Automatisch ausschalten', d:'So viele Minuten ohne Nutzung, dann schaltet sich das Display selbst aus.', c:'step', u:'Min', min:0, max:60},
    AutoSleepTime:         {t:'Standby-Zeit',            d:'So viele Minuten, dann geht das Display in den Ruhezustand.', c:'step', u:'Min', min:0, max:60},
    DisplayBrightness_Day: {t:'Helligkeit bei Tag',      d:'Wie hell das Display tagsüber leuchtet.', c:'slide', u:'%', min:10, max:100},
    DisplayBrightness_Night:{t:'Helligkeit bei Nacht',   d:'Wie hell das Display nachts leuchtet.', c:'slide', u:'%', min:10, max:100},
    DisplayContrast:       {t:'Kontrast',               d:'Kontrast des Displays.', c:'slide', u:'', min:10, max:100},
    ClockDisplayFormat:    {t:'Uhrzeit-Format',          d:'12- oder 24-Stunden-Anzeige.', c:'choice'},
    DateDisplayMode:       {t:'Datum-Format',            d:'Reihenfolge von Tag, Monat und Jahr.', c:'choice'},
    DU_DefaultStartGear:   {t:'Start-Gang',              d:'Mit welchem Gang die elektronische Schaltung (eShift, z. B. Rohloff E-14) nach dem Anhalten startet.', c:'step', u:'', min:1, max:30},
    year:                  {t:'Jahr',  c:'step', u:'', min:2015, max:2035},
    month:                 {t:'Monat', c:'step', u:'', min:1, max:12},
    day:                   {t:'Tag',   c:'step', u:'', min:1, max:31},
    odometer:              {t:'Service fällig bei',      d:'Bei welchem Kilometerstand die nächste Service-Erinnerung kommt.', c:'step', u:'km', min:0, max:100000, step:100},
  };
  // Anzeige-Einstellungen, die an einem echten Rad bestätigt wurden – alle anderen tragen noch „Beta".
  const CONFIRMED_FIELDS=['language','DistanceUnit','ClockDisplayFormat','AutoPowerOffTime'];
  const metaOf=(f,label)=>META[f.name]||{t:label||f.name, d:'', c:(f.type==='enum'?'choice':'step'), u:'', min:0, max:255};
  // Schiebehilfe an/aus (Motor 0125, 1 Byte: 0 = aus, 1 = an). Eine Geschwindigkeit gibt es bei BES2 nicht.
  const WALK_SPEC={ t:'M', did:'0125', cat:'walk', label:'Schiebehilfe', local:true,
    fields:[{ name:'WalkAssist', pos:0, len:1, type:'enum', options:[{v:1,get label(){return tb('st.portOn');}},{v:0,get label(){return tb('st.portOff');}}] }] };
  let SPECS=null, settingsBuilt=false;
  // Kategorien, die nur erscheinen, wenn das Rad die Werte wirklich liefert
  const GATED_CATS=['licht','schaltung','walk','ports'];
  let catAvail={};
  async function probeAvail(){
    catAvail={};
    for(const key of GATED_CATS){
      catAvail[key]=false; const seen=new Set();
      for(const {s} of fieldsForCat(key)){ const id=s.t+s.did; if(seen.has(id)) continue; seen.add(id);
        try{ await api().readFieldRaw(s.t,s.did); catAvail[key]=true; break; }catch(e){} }
    }
    // Akku-Schlüssel: nur zeigen, wenn der Motor die Schlüsselnummer (0217) wirklich liefert
    catAvail.schluessel=false;
    try{ const r=await api().readFieldRaw('M','0217'); catAvail.schluessel=Array.isArray(r)&&r.length>0; }catch(e){}
  }
  async function loadSpecs(){ if(SPECS)return SPECS; const r=await fetch(DECODE_WORKER,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'spec'})}); const j=await r.json().catch(()=>({})); SPECS=j.specs?[...j.specs,WALK_SPEC]:[]; return SPECS; }
  function decodeField(f,raw){ const seg=raw.slice(f.pos,f.pos+(f.len||1)); const c=beInt(seg); if(f.type==='enum'){ const o=(f.options||[]).find(o=>o.v===c); return {coded:c,label:o?o.label:('0x'+c.toString(16))}; } const phys=(c+(f.off||0))*(f.mult||1); return {coded:c,phys,label:String(Math.round(phys*1000)/1000)}; }
  function renderSettings(){
    const host=el('settingsList'); host.innerHTML='';
    const grp=document.createElement('div'); grp.className='group';
    CATS.forEach(c=>{
      if(c.key==='fehler'){}
      else if(c.key==='service'){ if(!(SPECS||[]).some(s=>s.cat==='service')) return; }
      else if(GATED_CATS.includes(c.key)){ if(!catAvail[c.key]) return; }
      else if(c.key==='schluessel'){ if(!catAvail.schluessel) return; }
      else if(fieldsForCat(c.key).length===0) return;
      const row=document.createElement('button'); row.className='row'; row.setAttribute('data-tip','tip.cat_'+c.key);
      row.innerHTML='<span class="ico" style="background:'+c.bg+'">'+c.ic+'</span>'
        +'<span class="t">'+tb(c.tk)+'<small>'+tb(c.sk)+'</small></span><span class="chev">›</span>';
      row.onclick=()=>openSheet(c); grp.appendChild(row);
    });
    host.appendChild(grp);
  }
  async function ensureSettings(){
    if(!readDone()){ el('settingsList').innerHTML='<p class="foot">'+tb('st.readFirst')+'</p>'; settingsBuilt=false; return; }
    if(settingsBuilt)return; settingsBuilt=true;
    el('settingsList').innerHTML='<p class="foot">'+tb('st.reading2')+'</p>';
    try{ await loadSpecs(); }catch(e){}
    try{ await probeAvail(); }catch(e){}
    renderSettings();
  }

  /* ---------- Blatt (iPhone-Stil): Frage, Auswahl mit Häkchen, Stepper/Schieber, Erklärung ---------- */
  function toast(msg,kind){ const t=el('toast'); t.textContent=mx(msg); t.className='toast show'+(kind?' '+kind:''); clearTimeout(toast._t); toast._t=setTimeout(()=>t.classList.remove('show'),4000); }
  // Eine Aktion abschließen wie das Auslesen: „erledigt“ + Ko-fi-Unterstützen im Fortschritts-Fenster
  // (liegt über der Detailseite). Fällt auf einen Toast zurück, falls die Engine (noch) nicht geladen ist.
  function doneKofi(title,msg){ if(window.__progOpen){ window.__progOpen(title); window.__progFinish('ok',title,true); if(msg)window.__progMsg(msg); } else { toast(title,'ok'); } }

  /* ---------- Fehler auffangen → Hilfe-Banner + alles ins Support-Paket ---------- */
  const ERRLOG_KEY='selfbike-errlog';
  let ERRLOG=(function(){ try{ return JSON.parse(localStorage.getItem(ERRLOG_KEY)||'[]'); }catch(e){ return []; } })();
  function errSave(){ try{ localStorage.setItem(ERRLOG_KEY, JSON.stringify(ERRLOG.slice(-200))); }catch(e){} }
  function errLogText(){ const L=['SelfBike · BES2 (Gen2–4) — Fehler-Protokoll','Erstellt: '+new Date().toLocaleString('de-DE'),'']; if(!ERRLOG.length) L.push('Keine Fehler aufgezeichnet.'); else for(const e of ERRLOG) L.push(new Date(e.ts).toLocaleString('de-DE')+'  ['+(e.where||'?')+']  '+e.msg); L.push(''); L.push('Browser: '+(navigator.userAgent||'?')); return L.join('\n'); }
  function recordError(where,msg){ try{ msg=String(msg==null?'':msg).slice(0,500); if(!msg) return; ERRLOG.push({ts:new Date().toISOString(), where:where||'', msg}); errSave(); showErrBanner(); }catch(e){} }
  window.recordError=recordError;
  function showErrBanner(){
    if(el('errBanner')) return;
    const b=document.createElement('div'); b.id='errBanner';
    b.style.cssText='position:fixed;left:12px;right:12px;bottom:72px;z-index:1200;background:var(--self-bg-1,#161b22);border:1px solid var(--self-red,#f85149);border-radius:12px;padding:12px 14px;display:flex;gap:10px;align-items:center;justify-content:space-between;box-shadow:0 8px 30px rgba(0,0,0,.45);color:var(--self-text)';
    b.innerHTML='<span style="font-size:13px;line-height:1.35">⚠️ '+t('err.banner')+'</span>'
      +'<span style="display:flex;gap:6px;flex-shrink:0"><button id="errSup" data-tip="tip.errSup" style="background:var(--self-red,#f85149);color:#fff;border:0;border-radius:8px;padding:8px 12px;font:inherit;font-weight:700;cursor:pointer">'+t('err.pack')+'</button>'
      +'<button id="errX" aria-label="'+t('ui.close')+'" data-tip="tip.close" style="background:transparent;color:var(--self-text-3,#8a9caa);border:0;font-size:18px;line-height:1;cursor:pointer;padding:0 4px">×</button></span>';
    document.body.appendChild(b);
    el('errSup').onclick=()=>{ b.remove(); openSupport(); };
    el('errX').onclick=()=>b.remove();
  }
  window.addEventListener('error',e=>recordError('js',(e&&e.message)||t('err.generic')));
  window.addEventListener('unhandledrejection',e=>recordError('promise',(e&&e.reason&&(e.reason.message||e.reason))||t('err.generic')));
  const closeSheet=()=>el('sheet').classList.remove('open');
  el('sheetBack').onclick=closeSheet;
  el('sheet').onclick=e=>{ if(e.target===el('sheet'))closeSheet(); };

  function buildBlock(s,f,m){
    const wrap=document.createElement('div'); wrap.className='setblock';
    const q=document.createElement('p'); q.className='q'; q.textContent=mx(m.t); wrap.appendChild(q);
    // Beta nur noch je Einstellung: Anzeige-Felder, die noch niemand am echten Rad bestätigt hat (Sprache ist bestätigt).
    if((catOfField(s,f)==='anzeige' && !CONFIRMED_FIELDS.includes(f.name)) || f.name==='PowerPort12V' || f.name==='WalkAssist'){ const bp=document.createElement('span'); bp.className='beta-pill'; bp.textContent='Beta'; q.appendChild(bp); }
    const blk={el:wrap,s,f,m};
    const binaryToggle=m.c==='toggle' && (f.options||[]).length===2;
    if(binaryToggle){
      const opts=f.options||[];
      const offOpt=opts.find(o=>Number(o.v)===0)||opts[0];
      const onOpt=opts.find(o=>o!==offOpt)||opts[opts.length-1];
      const offV=offOpt?Number(offOpt.v):0, onV=onOpt?Number(onOpt.v):1;
      const g=document.createElement('div'); g.className='group noico';
      const row=document.createElement('label'); row.className='row'; row.style.cursor='pointer';
      row.innerHTML='<span class="t">'+esc(mx(m.t))+'</span>';
      const sw=document.createElement('input'); sw.type='checkbox'; sw.className='sw';
      row.appendChild(sw); g.appendChild(row); wrap.appendChild(g);
      blk.get=()=>sw.checked?onV:offV;
      blk.set=v=>{ sw.checked=Number(v)===onV; };
    } else if(m.c==='choice'||m.c==='toggle'){
      const g=document.createElement('div'); g.className='group noico'; wrap.appendChild(g);
      (f.options||[]).forEach(o=>{
        const r=document.createElement('button'); r.className='row'; r.dataset.v=o.v;
        const lbl=m.optLabel?m.optLabel(o.v,o.label):mx(o.label);
        r.innerHTML='<span class="t">'+esc(lbl)+'</span><span class="check">✓</span>';
        r.onclick=()=>{ g.querySelectorAll('.row').forEach(x=>x.classList.remove('sel')); r.classList.add('sel'); };
        g.appendChild(r);
      });
      blk.get=()=>{ const sel=g.querySelector('.row.sel'); return sel?Number(sel.dataset.v):null; };
      blk.set=v=>g.querySelectorAll('.row').forEach(x=>x.classList.toggle('sel',Number(x.dataset.v)===Number(v)));
    } else if(m.c==='slide'){
      const g=document.createElement('div'); g.className='group';
      g.innerHTML='<div class="slider"><div class="top"><span>'+esc(mx(m.t))+'</span><span class="val">—</span></div>'
        +'<input type="range" min="'+(m.min||0)+'" max="'+(m.max||100)+'" step="'+(m.step||1)+'">'
        +'<div class="ends"><span>'+(m.min||0)+(m.u?' '+m.u:'')+'</span><span>'+(m.max||100)+(m.u?' '+m.u:'')+'</span></div></div>';
      wrap.appendChild(g); const inp=g.querySelector('input'), val=g.querySelector('.val');
      inp.oninput=()=>val.textContent=inp.value+(m.u?' '+m.u:'');
      blk.get=()=>Number(inp.value); blk.set=v=>{ inp.value=v; val.textContent=v+(m.u?' '+m.u:''); };
    } else {
      const g=document.createElement('div'); g.className='group';
      g.innerHTML='<div class="steprow"><span class="t">'+esc(mx(m.t))+'</span><div class="stepper">'
        +'<button type="button" class="dn" data-tip="tip.dec">−</button><input class="numin" type="number" min="'+(m.min||0)+'" max="'+(m.max!=null?m.max:99999)+'" step="'+(m.step||1)+'">'
        +'<button type="button" class="up" data-tip="tip.inc">+</button></div><span class="u">'+(m.u||'')+'</span></div>';
      wrap.appendChild(g); const inp=g.querySelector('input');
      g.querySelector('.dn').onclick=()=>inp.value=Math.max(m.min||0,(Number(inp.value)||0)-(m.step||1));
      g.querySelector('.up').onclick=()=>inp.value=Math.min(m.max!=null?m.max:99999,(Number(inp.value)||0)+(m.step||1));
      blk.get=()=>Number(inp.value); blk.set=v=>inp.value=v;
    }
    if(m.d){ const d=document.createElement('p'); d.className='desc'; d.textContent=mx(m.d); wrap.appendChild(d); }
    if(binaryToggle){ blk.curEl=document.createElement('b'); } // Schalter zeigt den Zustand selbst – keine „aktuell"-Zeile
    else { const cur=document.createElement('p'); cur.className='desc'; cur.style.margin='8px 4px 0'; cur.innerHTML=esc(tb('st.current'))+': <b></b>';
      wrap.appendChild(cur); blk.curEl=cur.querySelector('b'); }
    return blk;
  }
  // Liest den Wert einer Zeile. Antwortet die erste DID nicht (z. B. Nyon kennt 024A nicht, wohl aber 0252),
  // wird die nächste gleichnamige DID zur Haupt-DID der Zeile – sonst bliebe das Blatt fälschlich leer.
  async function readBlockRaw(blk){
    try{ return await api().readFieldRaw(blk.s.t,blk.s.did); }
    catch(e){
      const sibs=blk.sibs||[];
      for(let i=0;i<sibs.length;i++){ const sib=sibs[i];
        try{ const raw=await api().readFieldRaw(sib.t,sib.did);
          blk.s=sib.s; blk.f=sib.f; blk.sibs=sibs.slice(i+1); return raw; }catch(e2){} }
      throw e;
    }
  }
  async function loadBlock(blk){
    try{
      const raw=Uint8Array.from(await readBlockRaw(blk));
      const cur=decodeField(blk.f,raw); blk.cur=cur;
      if(blk.f.type==='enum'){ blk.set(cur.coded); blk.curEl.textContent=mx(cur.label); }
      else { blk.set(cur.phys); blk.curEl.textContent=cur.label+(blk.m.u?' '+blk.m.u:''); }
      blk.ok=true;
      // Unbekannter Schiebehilfe-Wert (weder 0 noch 1) → nicht anbieten
      if(blk.s.local && !(blk.f.options||[]).some(o=>o.v===cur.coded)) throw new Error('unbekannter Wert');
    }catch(e){ blk.ok=false; blk.el.style.display='none'; } // Feld gibt's auf diesem Bedienteil nicht → ausblenden
  }
  // Motor-Generation aus der Motornummer (BDU2xx=Gen2, BDU3xx=Gen3, BDU4xx=Gen4)
  function motorGen(){ const m=(str('M','5b7c')||'').toUpperCase(); const mm=m.match(/BDU\s*([2-4])/); return mm?Number(mm[1]):null; }
  // Baujahr des Antriebs aus dem Produktions-/Erstregistrierungs-Eintrag der Motor-Historie (odo===0)
  function motorYear(){ const rc=(M().M&&M().M.rc)||[]; for(const r of rc){ const d=r&&r.dec; if(d&&!d.empty&&d.parts&&d.parts.length>=4){ const o=d.parts[3].num, y=d.parts[0].num; if(o===0&&y>2000&&y<2100) return y; } } return null; }
  // Licht-Spannung 6V/12V gibt es laut Bosch nur bei Gen2; Gen3/4 sind fest 12 V.
  function applyLightGen(blocks){
    const blk=blocks.find(b=>b.f&&b.f.name==='LightPowerSupplyLevel'); if(!blk||blk.ok===false) return;
    const gen=motorGen();
    const info=document.createElement('p'); info.className='desc'; info.style.cssText='margin:6px 4px 0';
    if(gen&&gen>=3){
      const g=blk.el.querySelector('.group'); if(g) g.style.display='none';
      blk.ok=false; // nicht mitschreiben
      info.textContent=tb('st.lightGenFixed',{gen});
    } else {
      const yr=(gen===2)?motorYear():null;
      if(gen===2&&yr&&yr<2017){
        info.textContent=tb('st.lightGen2Old',{year:yr});
      } else if(gen===2&&yr){
        info.textContent=tb('st.lightGen2New',{year:yr});
      } else {
        info.textContent=tb('st.lightGenUnknown');
      }
    }
    blk.el.appendChild(info);
  }
  async function openSheet(c){
    el('sheetTitle').textContent=tb(c.tk); el('sheet').classList.add('open');
    const body=el('sheetBody');
    if(c.key==='fehler'){ renderFehler(body); return; }
    if(c.key==='service'){ renderService(body); return; }
    if(c.key==='schluessel'){ renderKey(body); return; }
    body.innerHTML='<p class="desc" style="text-align:center">'+tb('st.reading')+'</p>';
    const items=fieldsForCat(c.key), blocks=[], frag=document.createDocumentFragment();
    // Manche Einstellungen gibt es als mehrere DIDs mit gleichem Feldnamen (z. B. Sprache 024A+0252,
    // Einheit 024B+0253). Nur EINE Zeile zeigen; beim Speichern alle gleichnamigen DIDs schreiben,
    // damit die Display-Kopien nicht auseinanderlaufen.
    const byName=new Map(), uniq=[];
    for(const it of items){ const e=byName.get(it.f.name);
      if(e){ e.sibs.push({t:it.s.t,did:it.s.did,s:it.s,f:it.f}); } else { const u={s:it.s,f:it.f,sibs:[]}; byName.set(it.f.name,u); uniq.push(u); } }
    for(const {s,f,sibs} of uniq){ const blk=buildBlock(s,f,metaOf(f,s.label)); blk.sibs=sibs; frag.appendChild(blk.el); blocks.push(blk); }
    body.innerHTML=''; body.appendChild(frag);
    if(c.key==='licht'){ const intro=document.createElement('p'); intro.className='desc'; intro.style.cssText='margin:2px 4px 12px'; intro.textContent=tb('st.lightIntro'); body.insertBefore(intro, body.firstChild); }
    for(const blk of blocks){ await loadBlock(blk); } // streng nacheinander
    if(c.key==='licht') applyLightGen(blocks);
    // Power Port (12 V): Am Port kann das eBike-ABS hängen → bei ABS (oder unbekanntem Status) nur anzeigen, nicht schalten
    if(c.key==='ports'){ let abs=null; try{ abs=Uint8Array.from(await api().readFieldRaw('M','0266'))[0]; }catch(e){}
      if(abs!==0){ const w=document.createElement('p'); w.className='desc'; w.style.cssText='color:var(--self-yellow,#d29922);margin:10px 4px'; w.textContent='⚠️ '+tb('st.portAbs'); body.appendChild(w);
        blocks.forEach(b=>{ b.ok=false; b.el.querySelectorAll('button,input').forEach(x=>x.disabled=true); }); return; } }
    if(!blocks.some(b=>b.ok!==false)){ body.innerHTML='<p class="desc" style="text-align:center">'+tb('st.nothingHere')+'</p>'; return; }
    const btn=document.createElement('button'); btn.className='btn-big'; btn.textContent=tb('st.saveToBike'); btn.setAttribute('data-tip','tip.saveToBike');
    const res=document.createElement('p'); res.className='desc'; res.style.textAlign='center';
    btn.onclick=()=>saveBlocks(blocks,btn,res); body.appendChild(btn); body.appendChild(res);
  }
  // Schlüsselnummer Akkuschloss (Motor 0217): freier Text, fest 31 Byte. Nur Buchstaben/Ziffern/Leerzeichen/Bindestrich,
  // max. 30 Zeichen. Rest wird mit dem Füllbyte aufgefüllt, das der Motor selbst benutzt (sonst 0x00).
  const KEY_RE=/^[A-Za-z0-9 \-]{1,30}$/;
  const keyText=(raw)=>{ let s=''; for(const b of raw){ if(b===0||b===0xff) break; s+=String.fromCharCode(b); } return s.trim(); };
  async function renderKey(body){
    body.innerHTML='<p class="desc" style="text-align:center">'+tb('st.reading')+'</p>';
    let raw; try{ raw=Uint8Array.from(await api().readFieldRaw('M','0217')); }catch(e){ body.innerHTML='<p class="desc" style="text-align:center">'+tb('st.nothingHere')+'</p>'; return; }
    const cur=keyText(raw);
    body.innerHTML='';
    const wrap=document.createElement('div'); wrap.className='setblock';
    wrap.innerHTML='<p class="q">'+esc(tb('st.keyQ'))+'<span class="beta-pill">Beta</span></p>'
      +'<div class="group"><div class="steprow"><input id="keyIn" type="text" maxlength="30" autocomplete="off" autocapitalize="characters" spellcheck="false" style="flex:1;min-width:0;background:transparent;border:0;color:var(--self-text);font:inherit;font-size:16px;padding:6px 4px;outline:none"></div></div>'
      +'<p class="desc">'+esc(tb('st.keyDesc'))+'</p>'
      +'<p class="desc" style="margin:8px 4px 0">aktuell: <b id="keyCur"></b></p>';
    body.appendChild(wrap);
    const inp=wrap.querySelector('#keyIn'); inp.value=cur; wrap.querySelector('#keyCur').textContent=cur||'—';
    const btn=document.createElement('button'); btn.className='btn-big'; btn.textContent=tb('st.saveToBike'); btn.setAttribute('data-tip','tip.saveToBike');
    const res=document.createElement('p'); res.className='desc'; res.style.textAlign='center';
    body.appendChild(btn); body.appendChild(res);
    btn.onclick=async()=>{
      const want=inp.value.trim();
      if(!KEY_RE.test(want)){ toast(tb('st.keyBad'),'err'); return; }
      if(want===cur){ toast(tb('st.nothingChanged')); return; }
      if(!confirm(tb('st.confirmWrite'))) return;
      btn.disabled=true; res.textContent=tb('st.writing');
      try{
        // Füllbyte vom Motor übernehmen: das Byte direkt hinter dem bisherigen Text (falls vorhanden), sonst 0x00
        const fill=(raw.length>cur.length && (raw[cur.length]===0||raw[cur.length]===0x20||raw[cur.length]===0xff))?raw[cur.length]:0;
        const bytes=Array.from({length:raw.length},(_,i)=>i<want.length?want.charCodeAt(i):fill);
        const r=await api().writeField('M','0217',0,bytes);
        const after=keyText(Uint8Array.from((r&&r.after)||await api().readFieldRaw('M','0217')));
        if(after!==want) throw new Error('Rad hat den Wert nicht übernommen');
        logChange(SYSNAME.M||'M', tb('st.keyQ'), cur||'—', want);
        doneKofi(tb('st.savedN',{n:1}),tb('st.savedBikeNote'));
        renderKey(body);
      }catch(e){ toast(tb('st.errPrefix')+': '+mx(e.message),'err'); btn.disabled=false; res.textContent=''; }
    };
  }
  async function saveBlocks(blocks,btn,res){
    if(!confirm(tb('st.confirmWrite'))) return;
    btn.disabled=true; res.textContent=tb('st.writing'); let done=0; const errs=[];
    for(const blk of blocks){
      if(blk.ok===false) continue;
      const want=blk.get(); if(want==null||Number.isNaN(want)) continue;
      const cur=blk.f.type==='enum'?(blk.cur&&blk.cur.coded):(blk.cur&&blk.cur.phys);
      if(cur!=null && Number(cur)===Number(want)) continue;
      try{
        const enc=blk.s.local?{pos:0,bytes:[Number(want)]}:await fetch(DECODE_WORKER,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'encode',t:blk.s.t,did:blk.s.did,field:blk.f.name,value:want})}).then(r=>r.json());
        if(enc.error) throw new Error(enc.error);
        const vonL=blk.f.type==='enum'?((blk.cur&&blk.cur.label)||'—'):(((blk.cur&&blk.cur.label)||'—')+(blk.m.u?' '+blk.m.u:''));
        let nachL; if(blk.f.type==='enum'){ const o=(blk.f.options||[]).find(o=>Number(o.v)===Number(want)); nachL=o?o.label:String(want); } else { nachL=String(want)+(blk.m.u?' '+blk.m.u:''); }
        if(blk.s.local){ // Schiebehilfe: Ablehnung klar melden und den zurückgelesenen Wert prüfen
          let r; try{ r=await api().writeField(blk.s.t,blk.s.did,enc.pos,enc.bytes); }catch(e){ throw e.nrc?new Error(tb('st.walkRejected')):e; }
          if(Number(r&&r.after&&r.after[0])!==Number(want)) throw new Error(tb('st.walkRejected'));
        } else await api().writeField(blk.s.t,blk.s.did,enc.pos,enc.bytes);
        // Gleichnamige Geschwister-DIDs mit demselben Wert nachziehen (z. B. HMI-Kopie der Sprache/Einheit)
        for(const sib of (blk.sibs||[])){ try{ const e2=await fetch(DECODE_WORKER,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'encode',t:sib.t,did:sib.did,field:blk.f.name,value:want})}).then(r=>r.json()); if(!e2.error && e2.bytes) await api().writeField(sib.t,sib.did,e2.pos,e2.bytes); }catch(_){ } }
        done++; logChange(SYSNAME[blk.s.t]||blk.s.t, blk.m.t, vonL, nachL); await loadBlock(blk);
      }catch(e){ errs.push(mx(blk.m.t)+': '+mx(e.message)); }
    }
    btn.disabled=false; res.textContent='';
    if(errs.length) toast(tb('st.errPrefix')+': '+errs[0],'err');
    else if(done) doneKofi(tb('st.savedN',{n:done}),tb('st.savedBikeNote'));
    else toast(tb('st.nothingChanged'));
  }
  async function renderService(body){
    body.innerHTML='<p class="desc">'+tb('st.svcIntro')+'</p><p class="desc" style="text-align:center">'+tb('st.reading2')+'</p>';
    const spec=(SPECS||[]).find(s=>s.t==='M'&&s.did==='024d');
    let cy=0,cm=0,cd=0,codo=0;
    try{ const raw=Uint8Array.from(await api().readFieldRaw('M','024d'));
      (spec?spec.fields:[]).forEach(f=>{ const d=decodeField(f,raw); const v=(f.type==='enum'?d.coded:d.phys);
        if(f.name==='year')cy=v; else if(f.name==='month')cm=v; else if(f.name==='day')cd=v; else if(f.name==='odometer')codo=v; }); }catch(e){}
    const motorKm=num('M','0167');
    const fullY=cy>0?(cy<100?cy+2000:cy):0;
    const curKmTxt=codo>0?nf(codo,1):null;
    const curDateTxt=(cy&&cm&&cd)?(String(cd).padStart(2,'0')+'.'+String(cm).padStart(2,'0')+'.'+fullY):null;
    const jetzt=[curKmTxt?tb('st.svcAtKm',{v:curKmTxt}):null, curDateTxt?tb('st.svcOnDate',{v:curDateTxt}):null].filter(Boolean).join(' · ')||tb('st.svcNotSet');

    body.innerHTML='';
    const intro=document.createElement('p'); intro.className='desc'; intro.textContent=tb('st.svcIntro'); body.appendChild(intro);
    const g0=document.createElement('div'); g0.className='group noico'; g0.innerHTML='<div class="inrow"><span class="t">'+tb('st.svcCurrent')+'</span><span class="t" style="flex:0 0 auto;color:var(--self-text-2)">'+esc(jetzt)+'</span></div>'; body.appendChild(g0);
    // „Erinnerung löschen" oben und als sichtbarer Knopf – das wollen die meisten (lästige Anzeige weg),
    // ohne einen Service ins Rad einzutragen. (Vorschlag aus dem Forum / Aric)
    const del=document.createElement('button'); del.className='btn-big'; del.style.cssText='background:transparent;border:1px solid var(--self-red);color:var(--self-red);margin-top:4px'; del.textContent=tb('st.svcDeleteReminder'); body.appendChild(del);
    const lab=document.createElement('div'); lab.className='gh'; lab.textContent=tb('st.svcNew'); body.appendChild(lab);
    const g=document.createElement('div'); g.className='group noico';
    g.innerHTML='<label class="swrow"><span class="t">'+tb('st.svcByKm')+'</span><input type="checkbox" class="sw" id="svcKmOn"></label>'
      +'<div class="inrow"><span class="t">'+tb('st.svcInHowManyKm')+(motorKm!=null?'<small>'+tb('st.svcCurrentKm',{v:nf(motorKm,0)})+'</small>':'')+'</span><input class="numin" type="number" id="svcKm" min="0" max="100000" step="100" value="1500"></div>'
      +'<label class="swrow"><span class="t">'+tb('st.svcByDate')+'</span><input type="checkbox" class="sw" id="svcDateOn"></label>'
      +'<div class="inrow"><span class="t">'+tb('st.svcDate')+'</span><input class="numin" type="date" id="svcDate"></div>';
    body.appendChild(g);
    el('svcKmOn').checked=curKmTxt!=null; el('svcDateOn').checked=curDateTxt!=null;
    if(curDateTxt) el('svcDate').value=fullY+'-'+String(cm).padStart(2,'0')+'-'+String(cd).padStart(2,'0');
    const save=document.createElement('button'); save.className='btn-big'; save.textContent=tb('st.saveToBike');
    const res=document.createElement('p'); res.className='desc'; res.style.textAlign='center';
    // Zuverlässiger Weg: „Service als erledigt eintragen" nutzt die Bosch-Service-Routine (wie der Händler) und
    // setzt die „Service fällig"-Anzeige zurück. Das direkte Setzen/Löschen (unten) nehmen viele Motoren nicht an.
    const doneNote=document.createElement('p'); doneNote.className='desc';
    doneNote.textContent=tb('st.svcDoneNote');
    const done=document.createElement('button'); done.className='btn-big'; done.textContent=tb('st.svcDoneBtn');
    const sep=document.createElement('p'); sep.className='desc'; sep.style.cssText='text-align:center;margin-top:18px'; sep.textContent=tb('st.svcOrDirect');
    body.appendChild(doneNote); body.appendChild(done); body.appendChild(sep); body.appendChild(save); body.appendChild(res);
    done.onclick=async()=>{
      if(!confirm(tb('st.svcDoneConfirm')))return;
      done.disabled=true; res.textContent=tb('st.svcEntering');
      try{ const r=await api().logServiceDone();
        logChange('Motor','Service','—','als erledigt eingetragen'+(r&&r.odoKm?(' ('+nf(r.odoKm,0)+' km)'):''));
        // Zweiter Schritt: die „Service fällig"-Erinnerung direkt zurücksetzen. Auf manchen Rädern räumt der
        // Historie-Eintrag allein die Anzeige NICHT weg (KKes Test) – dann hilft dieses direkte Nullsetzen.
        // Best-Effort: scheitert es (manche Motoren nehmen das direkte Setzen nicht an), bleibt der Eintrag gültig.
        res.textContent=tb('st.svcResetting');
        try{ await wfAll([{field:'odometer',value:0},{field:'year',value:0},{field:'month',value:0},{field:'day',value:0}]); }catch(e2){}
        renderService(body); doneKofi(tb('st.svcDoneOk'),tb('st.svcDoneOkNote'));
      }catch(e){ res.textContent=''; toast(/timeout/i.test(e.message)?tb('st.svcDoneNoAck'):tb('st.errPrefix')+': '+mx(e.message),'err'); try{ if(window.recordError) window.recordError('service-erledigt', e.message); }catch(_){} }
      finally{ done.disabled=false; }
    };
    // Alle Teilfelder EINMAL kodieren und in EINER Sitzung ins Rad schreiben (robust, kein Timeout durch
    // vier getrennte Freischalt-/Schreibvorgänge wie bisher). list: [{field,value}, …].
    async function wfAll(list){
      const patches=[];
      for(const it of list){
        const enc=await fetch(DECODE_WORKER,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'encode',t:'M',did:'024d',field:it.field,value:it.value})}).then(r=>r.json());
        if(enc.error)throw new Error(it.field+': '+enc.error);
        patches.push({pos:enc.pos,bytes:enc.bytes});
      }
      const a=api();
      if(typeof a.writeFieldMulti==='function'){
        // Manche Motoren (z. B. Karls BDU350) quittieren den Service-Write beim ersten Mal nicht
        // (keine Antwort → Timeout). Ein zweiter Versuch ist ungefährlich: ohne Quittung wurde nichts
        // geschrieben. Darum bei Timeout einmal mit etwas mehr Zeit wiederholen.
        try{ return await a.writeFieldMulti('M','024d',patches,6000); }
        catch(e){ if(!/timeout/i.test(e.message||'')) throw e;
          res.textContent=tb('st.motorRetry'); await new Promise(r=>setTimeout(r,800));
          return await a.writeFieldMulti('M','024d',patches,9000); }
      }
      for(const p of patches) await a.writeField('M','024d',p.pos,p.bytes); // Fallback (alter Pfad)
    }
    save.onclick=async()=>{
      if(!confirm(tb('st.svcSaveConfirm')))return;
      save.disabled=true; res.textContent=tb('st.writing');
      try{
        const list=[];
        if(el('svcKmOn').checked){ const iv=Number(el('svcKm').value)||0; list.push({field:'odometer',value:(motorKm||0)+iv}); } else list.push({field:'odometer',value:0});
        if(el('svcDateOn').checked && el('svcDate').value){ const d=new Date(el('svcDate').value); list.push({field:'year',value:d.getFullYear()-2000},{field:'month',value:d.getMonth()+1},{field:'day',value:d.getDate()}); }
        else { list.push({field:'year',value:0},{field:'month',value:0},{field:'day',value:0}); }
        await wfAll(list);
        const neu=[el('svcKmOn').checked?tb('st.svcAtKm',{v:nf((motorKm||0)+(Number(el('svcKm').value)||0),0)}):null,(el('svcDateOn').checked&&el('svcDate').value)?tb('st.svcOnDate',{v:new Date(el('svcDate').value).toLocaleDateString('de-DE')}):null].filter(Boolean).join(' · ')||tb('st.svcNotSet');
        logChange('Motor','Service-Erinnerung',jetzt,neu);
        renderService(body); doneKofi(tb('st.svcSavedOk'),tb('st.svcSavedNote'));
      }catch(e){ res.textContent=''; toast(/timeout/i.test(e.message)?tb('st.svcSaveNoAck'):tb('st.errPrefix')+': '+mx(e.message),'err'); try{ if(window.recordError) window.recordError('service-schreiben', e.message); }catch(_){} } finally{ save.disabled=false; }
    };
    del.onclick=async()=>{
      if(!confirm(tb('st.svcDelConfirm')))return; del.disabled=true; res.textContent=tb('st.deleting');
      try{ await wfAll([{field:'odometer',value:0},{field:'year',value:0},{field:'month',value:0},{field:'day',value:0}]); logChange('Motor','Service-Erinnerung',jetzt,'gelöscht'); renderService(body); doneKofi(tb('st.svcDelOk'),tb('st.svcDelNote')); }
      catch(e){ res.textContent=''; toast(/timeout/i.test(e.message)?tb('st.svcDelNoAck'):tb('st.errPrefix')+': '+mx(e.message),'err'); try{ if(window.recordError) window.recordError('service-loeschen', e.message); }catch(_){} } finally{ del.disabled=false; }
    };
  }
  const FAULT_PREF={M:['BDU','DU'],A:['BBP','BMS','BCT','BCS'],D:['HMI'],C:['BCS']}, ECUNAME={M:'Motor',A:'Akku',D:'Display',C:'Fast Charger'};
  function faultText(tk,code){ const L=(window.__bes2lang||'de'); const F=(L!=='de' && window['BES2_FAULTS_'+L.toUpperCase()]) || window.BES2_FAULTS || {}; for(const p of (FAULT_PREF[tk]||[])){ if(F[p]&&F[p][code]) return F[p][code]; } return null; }
  // Fehlertexte je Sprache: Deutsch ist eingebettet (bes2-faults.js), andere Sprachen werden bei Bedarf nachgeladen.
  window.__bes2lang='de';
  async function loadBes2Lang(lang){ window.__bes2lang=lang||'de'; const U=(lang||'de').toUpperCase();
    if(!lang || lang==='de' || window['BES2_FAULTS_'+U]) return;
    try{ await new Promise((res,rej)=>{ const sc=document.createElement('script'); sc.src='faults/bes2-faults-'+lang+'.js'+location.search; sc.onload=res; sc.onerror=rej; document.head.appendChild(sc); }); }catch(e){ /* Fallback: Deutsch */ } }
  async function renderFehler(body){
    body.innerHTML='<p class="desc" style="text-align:center">'+tb('st.faultsReading')+'</p>';
    let dtc={};
    try{ dtc=await api().readDTC(); }catch(e){ body.innerHTML='<p class="desc">'+tb('st.faultsUnreadable')+' '+esc(mx(e.message))+'</p>'; }
    body.innerHTML='';
    const intro=document.createElement('p'); intro.className='desc'; intro.textContent=tb('st.faultsIntro'); body.appendChild(intro);
    let total=0;
    const ecus=['M','A'].concat(dtc.C!==undefined?['C']:[]); // Display hat keinen nutzbaren Fehlerspeicher; Fast Charger nur, wenn angesteckt gelesen
    ecus.forEach(tk=>{
      const list=dtc[tk];
      const gh=document.createElement('div'); gh.className='gh'; gh.textContent=mx(ECUNAME[tk]); body.appendChild(gh);
      const grp=document.createElement('div'); grp.className='group noico'; body.appendChild(grp);
      if(!list || list.error){ grp.innerHTML='<div class="fault"><span>'+(list&&list.error?esc(tb('k.unread'))+' ('+esc(mx(list.error))+')':'—')+'</span></div>'; return; }
      if(!list.length){ grp.innerHTML='<div class="fault"><b style="color:var(--self-green)">✓ '+tb('st.faultsNoneStored')+'</b></div>'; return; }
      list.forEach(d=>{ total++;
        const info=faultText(tk,d.code); const active=(d.status&0x01)||(d.status&0x08);
        const div=document.createElement('div'); div.className='fault';
        div.innerHTML='<b><i class="sevtag'+(active?' sev-ERROR':'')+'">'+(active?tb('pdf.active'):tb('pdf.stored'))+'</i>'+tb('pdf.faultWord')+' '+d.code+'</b>'
          +'<span>'+esc(info&&info.d?info.d:tb('st.faultNoText'))+'</span>'
          +(info&&info.a?'<details><summary>'+tb('st.faultsWhatToDo')+'</summary><span>'+esc(info.a)+'</span></details>':'');
        grp.appendChild(div);
      });
    });
    const warn=document.createElement('p'); warn.className='desc'; warn.style.cssText='margin:16px 4px 0';
    warn.textContent=tb('st.faultsClearNote');
    body.appendChild(warn);
    const btn=document.createElement('button'); btn.className='btn-big'; btn.style.cssText='background:var(--self-red);margin-top:18px'; btn.textContent=tb('st.faultsClear');
    const res=document.createElement('p'); res.className='desc'; res.style.textAlign='center';
    btn.onclick=async()=>{ if(!confirm(tb('st.faultsClearConfirm')))return; btn.disabled=true; res.textContent=tb('st.deleting'); try{
        const r=await api().clearFaults();
        const lines=Array.isArray(r)?r:[];
        // Echtes Ergebnis pro Steuergerät (0x54 ✓ / abgelehnt) dauerhaft ins Änderungs-Protokoll —
        // so landet es im Support-Paket, auch wenn die Seite danach neu geladen wird. Das flüchtige
        // TX/RX-Log (uebertragungs-log.txt) ist nach einem Reload weg; das hier bleibt erhalten.
        if(lines.length) lines.forEach(m=>logChange('—','Fehlerspeicher löschen','',m));
        else logChange('—','Fehlerspeicher löschen','','ausgeführt');
        const okN=lines.filter(m=>/✓/.test(m)).length;
        const rejN=lines.filter(m=>/abgelehnt/i.test(m)).length;
        renderFehler(body);
        if(rejN) toast(tb('st.faultsPartlyRejected',{ok:okN,rej:rejN}),'warn');
        else doneKofi(tb('st.faultsCleared'),tb('st.faultsClearedNote'));
      }catch(e){ res.textContent=''; toast(tb('st.errPrefix')+': '+mx(e.message),'err'); } finally{ btn.disabled=false; } };
    body.appendChild(btn); body.appendChild(res);
  }

  /* ---------- Demo (ohne Rad) ---------- */
  function P(n){ return {dec:{parts:[{num:n,val:String(n)}]}}; }
  function S(s){ return {dec:{parts:[{val:s}]}}; }
  // Demo-Hilfen: Version (Major.Minor.Bugfix), Datum (Jahr/Monat/Tag), mehrteilige Werte
  function V(a,b,c){ return {dec:{parts:[{name:'Major',num:a,val:String(a)},{name:'Minor',num:b,val:String(b)},{name:'Bugfix',num:c,val:String(c)},{name:'Internal',num:0,val:'0'}]}}; }
  function DT(y,m,d){ return {dec:{parts:[{name:'Manufacturing_year',num:y,val:String(y)},{name:'Manufacturing_month',num:m,val:String(m)},{name:'Manufacturing_day',num:d,val:String(d)}]}}; }
  function PP(...a){ return {dec:{parts:a.map(([name,num,val])=>({name,num,val:val!=null?val:String(num)}))}}; }
  function DEMO(){ return { __demo:true,
    M:{dids:{'0510':null,'0167':P(2140),'0181':S('WCU21A0471'),'0180':S('CBX-2021-0815'),'014a':S('••••••••'),'0143':P(27.5),'0210':P(25),'0272':P(0),'0274':P(0),'5b7c':S('BDU450CX'),
      '0243':P(138600),'0244':P(122400),'0245':P(51840),'0246':P(55080),'0251':P(0),'016a':P(578520),'0280':P(5.5),
      '0271':PP(['AccelerationTuningDetected',0],['GpsTuningDetected',0],['EnergyTuningDetected',0]),
      '0172':P(2290),'0170':P(2290),'014e':P(250),'0125':P(1),'016b':P(84),'016c':P(196),'0165':P(118),'0179':P(0),'0270':P(0),
      '0103':V(1,1,5),'0104':V(0,0,6),'0150':S('4CX7Z00042'),'014c':DT(21,3,12),'0182':DT(21,4,20),'0113':S('Licht möglich'),'0223':P(14),'0221':V(1,2,0),'0217':S('4711347'),'0211':PP(['AutoSwitching',1,'An'],['DriverSwitchingAllowed',1,'Ja']),'0225':P(0),
      '024d':PP(['year',2027,'2027'],['month',3,'3'],['day',1,'1'],['odometer',3000,'3000']),
      '022a':P(380000),'0226':P(700000),'0227':P(400000),'0228':P(120000),'0247':P(90000),'0229':P(300000),'0240':P(150000)},
      rc:[{req:[3,0x60,0],rid:'0360',dec:{parts:[{name:'year',num:2023,val:'2023'},{name:'month',num:5,val:'5'},{name:'day',num:14,val:'14'},{name:'odometer',num:1500000,val:'1500000'}]}},
          {req:[3,0x60,1],rid:'0360',dec:{parts:[{name:'year',num:2021,val:'2021'},{name:'month',num:4,val:'4'},{name:'day',num:3,val:'3'},{name:'odometer',num:600000,val:'600000'}]}}]},
    A:{dids:{'01a4':P(1),'0318':P(1),'0227':P(13.8),'0250':P(12.8),'0510':P(81),'0413':P(36.2),'0433':P(24),'02a0':P(597),'0312':P(120),'0313':P(8),'07a1':P(3.78),'0610':P(3.81),'5b7c':S('PowerPack 400'),
      '027c':P(1),'0120':PP(['Day',9,'9'],['Month',2,'2'],['Year',2021,'2021']),'0103':V(1,10,0),'0150':S('4PT1B00815'),'0520':P(2139500),'0224':P(-3),'0222':P(41),'07a0':P(2.95),'da10':P(0.018)}, rc:[]},
    A2:{dids:{'0227':P(11.0),'0250':P(10.6),'02a0':P(500),'0510':P(64),'0413':P(39.0),'0433':P(22),'0121':P(5),'0312':P(60),'0313':P(5),'5b7c':S('PowerPack 500'),'027c':P(1),'0224':P(2),'0222':P(38),'07a0':P(3.65),'da10':P(0.012),
      '0120':{dec:{parts:[{name:'Tag',num:11,val:'11'},{name:'Monat',num:9,val:'9'},{name:'Jahr',num:2021,val:'2021'}]}},
      '0103':{dec:{parts:[{name:'Major',num:1,val:'1'},{name:'Minor',num:8,val:'8'},{name:'Bugfix',num:0,val:'0'},{name:'Internal',num:0,val:'0'}]}},
      '0110':P(151338680)}, rc:[]},
    D:{dids:{'5b7c':S('Nyon'),'0220':V(4,0,4),'0221':V(1,0,0),'0242':S('KX0123456'),'0222':S('09.01.2021'),'0252':S('Deutsch'),'0253':S('Kilometer'),'0243':S('24 Stunden')}, rc:[]},
    C:{dids:{'5b7c':S('Fast Charger · BCS250'),
      '0103':{dec:{parts:[{name:'Major',num:1,val:'1'},{name:'Minor',num:0,val:'0'},{name:'Bugfix',num:5,val:'5'},{name:'Internal',num:0,val:'0'}]}},
      '0104':{dec:{parts:[{name:'Major',num:2,val:'2'},{name:'Minor',num:1,val:'1'},{name:'Bugfix',num:1,val:'1'},{name:'Internal',num:2,val:'2'}]}},
      '0120':{dec:{parts:[{name:'Tag',num:12,val:'12'},{name:'Monat',num:3,val:'3'},{name:'Jahr',num:2022,val:'2022'}]}},
      '4420':{dec:{parts:[{name:'Wh',num:275108.3,val:'275.108,3'}]}}}, rc:[]} }; }

  // ---------- Werte für das Studio-Design (nur lesen) ----------
  // Läuft im Fortschritts-Fenster gerade das Auslesen (und nicht Speichern, Löschen oder die Suche nach dem zweiten Akku)?
  window.sbLiest=()=>[tb('reading'),window.__mx('E-Bike wird ausgelesen …')].includes(el('progTitle').textContent);
  window.sbDaten=()=>{
    if(!readDone()||el('home').classList.contains('hidden')) return null;
    const soc=batSoc(), cap=num('A','02a0'), soh=batSoh('A'), n=(enrichFor===window.__model&&enrichCache&&enrichCache.je)||{};
    const licht=enrichFor===window.__model&&enrichCache&&enrichCache.light;
    const wort=k=>t(k);
    const teile=[
      M().A&&{id:'Akku',name:wort('tile.battery'),warnt:!!n.A,auf:()=>onInfo('akku')},
      M().M&&{id:'Motor',name:wort('comp.motor'),warnt:!!n.M,auf:()=>onInfo('antrieb')},
      licht&&licht.cap!==0&&{id:'Licht',name:wort('light.title'),warnt:false,auf:openLightSettings},
      gearCount()>0&&{id:'Schaltung',name:wort('comp.shift'),warnt:false,auf:()=>onInfo('antrieb')},
    ].filter(Boolean);
    return { name:str('M','5b7c')||t('ui.home'), soc:soc==null?null:Math.round(soc), akku:t('tile.battery'),
      zustand:soh!=null?t('tile.health',{health:Math.round(soh)+' %'}):'', art:soh==null?'':soh>=80?'good':'warn',
      neben:soc!=null&&cap?[ni(soc/100*cap)+' Wh',t('bat.remaining')]:null, fehler:t('ui.faults'), teile,
      namen:{Akku:t('tile.battery'),Motor:t('comp.motor'),Licht:t('light.title'),ABS:t('fault.ABS'),Bedienteil:t('comp.controller'),Schaltung:t('comp.shift')},
      akkuAuf:()=>onInfo('akku'), fehlerAuf:()=>onInfo('fehler') };
  };

  showTab('home');
  initI18n();
  // Winter-Hinweis (Akkupflege): automatisch 1. Okt–31. März, pro Saison wegklickbar (gleicher Merker wie Smart-Seite).
  (function initWinterTip(){
    const wt=el('winterTip'); if(!wt) return;
    const d=new Date(), mo=d.getMonth()+1;
    const season = mo>=10 ? d.getFullYear() : (mo<=3 ? d.getFullYear()-1 : null); // Apr–Sep: keine Saison
    let dismissed=null; try{ dismissed=localStorage.getItem('selfbike-winter-dismissed'); }catch(e){}
    wt.classList.toggle('hidden', !(season!=null && String(dismissed)!==String(season)));
    const hide=()=>{ try{ localStorage.setItem('selfbike-winter-dismissed', String(season)); }catch(e){} wt.classList.add('hidden'); };
    el('winterClose')?.addEventListener('click', hide);
    el('winterDismiss')?.addEventListener('click', hide);
  })();
  // Erklär-Modus (Tooltips) starten
  if(window.SelfBikeTips){ window.SelfBikeTips.init({ resolve: tipResolve }); const ht=el('helpToggle'); if(ht) window.SelfBikeTips.registerToggle(ht); }
  { const q=new URLSearchParams(location.search); if(q.has('auto')){ window.__sbAuto=true; history.replaceState(null,'',location.pathname); openDisc(); } }
  if(new URLSearchParams(location.search).has('demo')) el('demoStart').onclick();
})();
