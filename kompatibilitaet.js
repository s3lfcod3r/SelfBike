// Seiten-Logik von kompatibilitaet.html (früher inline; ausgelagert wegen CSP – Änderungen HIER, nicht im HTML).
import { LANGS, detectLang } from './lib/i18n.js';

// Alle Seitentexte in 13 Sprachen. Hardware-Codes (BDU…, BBP…, BUI…) bleiben sprachneutral.
var TR = {
  de:{ title:'Was SelfBike schon ausliest', sub:'Diese Liste zeigt die Hardware, die mit SelfBike bereits erfolgreich ausgelesen wurde – nach echten Protokollen aus der Community. Sie wächst mit jedem eingeschickten Protokoll.', sSys:'Systeme', sMot:'Motoren', sComp:'Smart-Teile', sFault:'Fehlerspeicher', bTitle:'Räder, die schon dabei sind', readsLabel:'Was gelesen wird', cta:'Deins fehlt? Lies dein Rad aus und tippe danach auf „Zur Liste beitragen" – oder schick dein Protokoll an {a}. Je mehr Räder, desto vollständiger die Liste – danke!', back:'Zur Startseite', asof:'Stand 24.11.2026', catMotors:'Motoren', catBatteries:'Akkus', catDisplays:'Displays & Bedienteile', catUnits:'Steuergeräte, die abgefragt werden', bes2Note:'* COBI (Fremd-Display): Motor & Akku lesbar, Display selbst nicht.', bes2Reads:'Alle Motor-, Akku- und Display-Werte, Fehlerspeicher, Service-Historie, Fahrstatistik, Schaltungs-/eShift-Daten (z. B. Rohloff) – plus sichere Einstellungen (Beta). Kein Tuning.', smartNote:'An echten Rädern bestätigt, u. a. Cannondale (BDU3741 Cargo Line, Akku PowerPack 800, HeadUnit BHU3600, LED Remote BRC3600, eShift). Nicht verbaute Teile (z. B. Connect-Modul, ABS, Zweitakku) werden übersprungen.', smartReads:'Pro Steuergerät Produktcode + Software/Hardware; Akkuwerte für beide Akkus; Fehlerspeicher je Gerät (lesen; löschen wo erlaubt); Backup, Verlauf, PDF-Bericht.', uMotor:'Motor', uBattery:'Akku', uBattery2:'Zweitakku', uDisplay:'Display / HeadUnit', uRemote:'LED Remote', uConnect:'Connect-Modul', uAbs:'ABS', uGearing:'Schaltung / eShift' },
  en:{ title:'What SelfBike already reads', sub:'This list shows the hardware SelfBike has already read out successfully – based on real reports from the community. It grows with every report sent in.', sSys:'Systems', sMot:'Motors', sComp:'Smart parts', sFault:'Fault memory', bTitle:'Bikes already on the list', readsLabel:'What is read', cta:'Yours missing? Read out your bike and tap “Contribute to the list” afterwards – or send your report to {a}. The more bikes, the more complete the list – thanks!', back:'Back to start', asof:'As of 2026-11-24', catMotors:'Motors', catBatteries:'Batteries', catDisplays:'Displays & controls', catUnits:'Units that are queried', bes2Note:'* COBI (third-party display): motor & battery readable, the display itself not.', bes2Reads:'All motor, battery and display values, fault memory, service history, ride stats, gearing/eShift data (e.g. Rohloff) – plus safe settings (beta). No tuning.', smartNote:'Confirmed on real bikes incl. Cannondale (BDU3741 Cargo Line, PowerPack 800 battery, HeadUnit BHU3600, LED Remote BRC3600, eShift). Parts that are not installed (e.g. ConnectModule, ABS, 2nd battery) are skipped.', smartReads:'Per unit product code + software/hardware; battery values for both batteries; fault memory per unit (read; clear where allowed); backup, history, PDF report.', uMotor:'Motor', uBattery:'Battery', uBattery2:'2nd battery', uDisplay:'Display / HeadUnit', uRemote:'LED Remote', uConnect:'Connect module', uAbs:'ABS', uGearing:'Gearing / eShift' },
  fr:{ title:'Ce que SelfBike lit déjà', sub:"Cette liste montre le matériel que SelfBike a déjà lu avec succès – d'après de vrais rapports de la communauté. Elle s'enrichit à chaque rapport envoyé.", sSys:'Systèmes', sMot:'Moteurs', sComp:'Éléments Smart', sFault:'Mémoire de défauts', bTitle:'Vélos déjà dans la liste', readsLabel:'Ce qui est lu', cta:'Le tien manque ? Lis ton vélo puis touche « Contribuer à la liste » – ou envoie ton rapport à {a}. Plus il y a de vélos, plus la liste est complète – merci !', back:'Accueil', asof:'Au 24.11.2026', catMotors:'Moteurs', catBatteries:'Batteries', catDisplays:'Écrans & commandes', catUnits:'Calculateurs interrogés', bes2Note:"* COBI (écran tiers) : moteur et batterie lisibles, pas l'écran lui-même.", bes2Reads:"Toutes les valeurs moteur, batterie et écran, mémoire de défauts, historique d'entretien, statistiques, données de transmission/eShift (p. ex. Rohloff) – plus réglages sûrs (bêta). Pas de tuning.", smartNote:'Confirmé sur de vrais vélos, dont Cannondale (BDU3741 Cargo Line, batterie PowerPack 800, HeadUnit BHU3600, LED Remote BRC3600, eShift). Les éléments non installés (p. ex. ConnectModule, ABS, 2e batterie) sont ignorés.', smartReads:'Par calculateur : code produit + logiciel/matériel ; valeurs des deux batteries ; mémoire de défauts par appareil (lecture ; effacement si autorisé) ; sauvegarde, historique, rapport PDF.', uMotor:'Moteur', uBattery:'Batterie', uBattery2:'2e batterie', uDisplay:'Écran / HeadUnit', uRemote:'LED Remote', uConnect:'Module Connect', uAbs:'ABS', uGearing:'Transmission / eShift' },
  it:{ title:'Cosa legge già SelfBike', sub:"Questo elenco mostra l'hardware che SelfBike ha già letto con successo – in base a protocolli reali della community. Cresce con ogni protocollo inviato.", sSys:'Sistemi', sMot:'Motori', sComp:'Parti Smart', sFault:'Memoria errori', bTitle:'Bici già nella lista', readsLabel:'Cosa viene letto', cta:"Manca la tua? Leggi la bici e poi tocca «Contribuisci alla lista» – oppure invia il protocollo a {a}. Più bici ci sono, più l'elenco è completo – grazie!", back:'Alla home', asof:'Al 24.11.2026', catMotors:'Motori', catBatteries:'Batterie', catDisplays:'Display e comandi', catUnits:'Centraline interrogate', bes2Note:'* COBI (display di terzi): motore e batteria leggibili, non il display stesso.', bes2Reads:'Tutti i valori di motore, batteria e display, memoria errori, cronologia assistenza, statistiche, dati cambio/eShift (es. Rohloff) – più impostazioni sicure (beta). Niente tuning.', smartNote:'Confermato su bici reali, tra cui Cannondale (BDU3741 Cargo Line, batteria PowerPack 800, HeadUnit BHU3600, LED Remote BRC3600, eShift). Le parti non installate (es. ConnectModule, ABS, 2ª batteria) vengono saltate.', smartReads:'Per ogni centralina codice prodotto + software/hardware; valori di entrambe le batterie; memoria errori per dispositivo (lettura; cancellazione dove consentito); backup, cronologia, report PDF.', uMotor:'Motore', uBattery:'Batteria', uBattery2:'2ª batteria', uDisplay:'Display / HeadUnit', uRemote:'LED Remote', uConnect:'Modulo Connect', uAbs:'ABS', uGearing:'Cambio / eShift' },
  es:{ title:'Lo que SelfBike ya lee', sub:'Esta lista muestra el hardware que SelfBike ya ha leído con éxito, según protocolos reales de la comunidad. Crece con cada protocolo enviado.', sSys:'Sistemas', sMot:'Motores', sComp:'Piezas Smart', sFault:'Memoria de fallos', bTitle:'Bicis que ya están en la lista', readsLabel:'Qué se lee', cta:'¿Falta la tuya? Lee tu bici y pulsa luego «Contribuir a la lista» – o envía tu protocolo a {a}. Cuantas más bicis, más completa la lista. ¡Gracias!', back:'A la página de inicio', asof:'A fecha 24.11.2026', catMotors:'Motores', catBatteries:'Baterías', catDisplays:'Pantallas y mandos', catUnits:'Unidades consultadas', bes2Note:'* COBI (pantalla de terceros): motor y batería legibles, la pantalla no.', bes2Reads:'Todos los valores de motor, batería y pantalla, memoria de fallos, historial de servicio, estadísticas, datos de cambio/eShift (p. ej. Rohloff), más ajustes seguros (beta). Sin tuning.', smartNote:'Confirmado en bicis reales, incl. Cannondale (BDU3741 Cargo Line, batería PowerPack 800, HeadUnit BHU3600, LED Remote BRC3600, eShift). Las piezas no instaladas (p. ej. ConnectModule, ABS, 2.ª batería) se omiten.', smartReads:'Por unidad: código de producto + software/hardware; valores de ambas baterías; memoria de fallos por dispositivo (leer; borrar cuando se permite); copia, historial, informe PDF.', uMotor:'Motor', uBattery:'Batería', uBattery2:'2.ª batería', uDisplay:'Pantalla / HeadUnit', uRemote:'LED Remote', uConnect:'Módulo Connect', uAbs:'ABS', uGearing:'Cambio / eShift' },
  pt:{ title:'O que o SelfBike já lê', sub:'Esta lista mostra o hardware que o SelfBike já leu com sucesso – com base em protocolos reais da comunidade. Cresce a cada protocolo enviado.', sSys:'Sistemas', sMot:'Motores', sComp:'Peças Smart', sFault:'Memória de falhas', bTitle:'Bicicletas que já estão na lista', readsLabel:'O que é lido', cta:'Falta a tua? Lê a tua bicicleta e toca depois em «Contribuir para a lista» – ou envia o teu protocolo para {a}. Quantas mais bicicletas, mais completa a lista – obrigado!', back:'Para a página inicial', asof:'Em 24.11.2026', catMotors:'Motores', catBatteries:'Baterias', catDisplays:'Ecrãs e comandos', catUnits:'Unidades consultadas', bes2Note:'* COBI (ecrã de terceiros): motor e bateria legíveis, o ecrã em si não.', bes2Reads:'Todos os valores de motor, bateria e ecrã, memória de falhas, histórico de serviço, estatísticas, dados de transmissão/eShift (p. ex. Rohloff) – mais definições seguras (beta). Sem tuning.', smartNote:'Confirmado em bicicletas reais, incl. Cannondale (BDU3741 Cargo Line, bateria PowerPack 800, HeadUnit BHU3600, LED Remote BRC3600, eShift). As peças não instaladas (p. ex. ConnectModule, ABS, 2.ª bateria) são ignoradas.', smartReads:'Por unidade: código de produto + software/hardware; valores das duas baterias; memória de falhas por dispositivo (ler; apagar quando permitido); cópia, histórico, relatório PDF.', uMotor:'Motor', uBattery:'Bateria', uBattery2:'2.ª bateria', uDisplay:'Ecrã / HeadUnit', uRemote:'LED Remote', uConnect:'Módulo Connect', uAbs:'ABS', uGearing:'Transmissão / eShift' },
  nl:{ title:'Wat SelfBike al uitleest', sub:'Deze lijst toont de hardware die SelfBike al met succes heeft uitgelezen – op basis van echte protocollen uit de community. Hij groeit met elk ingestuurd protocol.', sSys:'Systemen', sMot:'Motoren', sComp:'Smart-onderdelen', sFault:'Foutgeheugen', bTitle:'Fietsen die er al in staan', readsLabel:'Wat wordt uitgelezen', cta:'Mist de jouwe? Lees je fiets uit en tik daarna op “Bijdragen aan de lijst” – of stuur je protocol naar {a}. Hoe meer fietsen, hoe vollediger de lijst – bedankt!', back:'Naar de startpagina', asof:'Per 24-11-2026', catMotors:'Motoren', catBatteries:"Accu's", catDisplays:'Displays & bediening', catUnits:'Bevraagde regeleenheden', bes2Note:'* COBI (display van derden): motor en accu leesbaar, het display zelf niet.', bes2Reads:'Alle motor-, accu- en displaywaarden, foutgeheugen, servicehistorie, ritstatistiek, versnellings-/eShift-gegevens (bijv. Rohloff) – plus veilige instellingen (bèta). Geen tuning.', smartNote:'Bevestigd op echte fietsen, o.a. Cannondale (BDU3741 Cargo Line, accu PowerPack 800, HeadUnit BHU3600, LED Remote BRC3600, eShift). Niet-gemonteerde onderdelen (bijv. ConnectModule, ABS, 2e accu) worden overgeslagen.', smartReads:"Per regeleenheid productcode + software/hardware; accuwaarden voor beide accu's; foutgeheugen per apparaat (lezen; wissen waar toegestaan); back-up, historie, pdf-rapport.", uMotor:'Motor', uBattery:'Accu', uBattery2:'2e accu', uDisplay:'Display / HeadUnit', uRemote:'LED Remote', uConnect:'Connect-module', uAbs:'ABS', uGearing:'Versnelling / eShift' },
  pl:{ title:'Co SelfBike już odczytuje', sub:'Ta lista pokazuje sprzęt, który SelfBike już pomyślnie odczytał – na podstawie prawdziwych protokołów od społeczności. Rośnie z każdym przysłanym protokołem.', sSys:'Systemy', sMot:'Silniki', sComp:'Części Smart', sFault:'Pamięć błędów', bTitle:'Rowery, które już są na liście', readsLabel:'Co jest odczytywane', cta:'Brakuje Twojego? Odczytaj rower i dotknij potem „Dodaj do listy” – albo wyślij protokół na {a}. Im więcej rowerów, tym pełniejsza lista – dzięki!', back:'Do strony startowej', asof:'Stan na 24.11.2026', catMotors:'Silniki', catBatteries:'Akumulatory', catDisplays:'Wyświetlacze i sterowniki', catUnits:'Odpytywane sterowniki', bes2Note:'* COBI (wyświetlacz innej firmy): silnik i akumulator czytelne, sam wyświetlacz nie.', bes2Reads:'Wszystkie wartości silnika, akumulatora i wyświetlacza, pamięć błędów, historia serwisu, statystyki, dane przerzutki/eShift (np. Rohloff) – plus bezpieczne ustawienia (beta). Bez tuningu.', smartNote:'Potwierdzone na prawdziwych rowerach, m.in. Cannondale (BDU3741 Cargo Line, akumulator PowerPack 800, HeadUnit BHU3600, LED Remote BRC3600, eShift). Niezamontowane części (np. ConnectModule, ABS, 2. akumulator) są pomijane.', smartReads:'Dla każdego sterownika kod produktu + oprogramowanie/sprzęt; wartości obu akumulatorów; pamięć błędów na urządzenie (odczyt; kasowanie, gdzie dozwolone); kopia, historia, raport PDF.', uMotor:'Silnik', uBattery:'Akumulator', uBattery2:'2. akumulator', uDisplay:'Wyświetlacz / HeadUnit', uRemote:'LED Remote', uConnect:'Moduł Connect', uAbs:'ABS', uGearing:'Przerzutka / eShift' },
  cs:{ title:'Co SelfBike už načítá', sub:'Tento seznam ukazuje hardware, který SelfBike už úspěšně načetl – podle skutečných protokolů od komunity. Roste s každým zaslaným protokolem.', sSys:'Systémy', sMot:'Motory', sComp:'Díly Smart', sFault:'Paměť závad', bTitle:'Kola, která už jsou v seznamu', readsLabel:'Co se načítá', cta:'Chybí to tvoje? Načti kolo a pak klepni na „Přispět do seznamu“ – nebo pošli protokol na {a}. Čím víc kol, tím úplnější seznam – díky!', back:'Na úvodní stránku', asof:'Stav k 24.11.2026', catMotors:'Motory', catBatteries:'Baterie', catDisplays:'Displeje a ovladače', catUnits:'Dotazované jednotky', bes2Note:'* COBI (displej jiného výrobce): motor a baterie čitelné, samotný displej ne.', bes2Reads:'Všechny hodnoty motoru, baterie a displeje, paměť závad, historie servisu, statistiky, data řazení/eShift (např. Rohloff) – plus bezpečná nastavení (beta). Žádný tuning.', smartNote:'Potvrzeno na skutečných kolech, mj. Cannondale (BDU3741 Cargo Line, baterie PowerPack 800, HeadUnit BHU3600, LED Remote BRC3600, eShift). Nenainstalované díly (např. ConnectModule, ABS, 2. baterie) se přeskočí.', smartReads:'U každé jednotky kód produktu + software/hardware; hodnoty obou baterií; paměť závad po zařízeních (čtení; mazání, kde je povoleno); záloha, historie, PDF report.', uMotor:'Motor', uBattery:'Baterie', uBattery2:'2. baterie', uDisplay:'Displej / HeadUnit', uRemote:'LED Remote', uConnect:'Modul Connect', uAbs:'ABS', uGearing:'Řazení / eShift' },
  da:{ title:'Hvad SelfBike allerede læser', sub:'Denne liste viser den hardware, SelfBike allerede har aflæst – ud fra rigtige protokoller fra fællesskabet. Den vokser med hver indsendt protokol.', sSys:'Systemer', sMot:'Motorer', sComp:'Smart-dele', sFault:'Fejlhukommelse', bTitle:'Cykler, der allerede er på listen', readsLabel:'Hvad der læses', cta:'Mangler din? Aflæs din cykel og tryk derefter på „Bidrag til listen“ – eller send protokollen til {a}. Jo flere cykler, jo mere komplet liste – tak!', back:'Til forsiden', asof:'Pr. 24.11.2026', catMotors:'Motorer', catBatteries:'Batterier', catDisplays:'Display & betjening', catUnits:'Forespurgte styreenheder', bes2Note:'* COBI (tredjepartsdisplay): motor og batteri kan aflæses, selve displayet ikke.', bes2Reads:'Alle motor-, batteri- og displayværdier, fejlhukommelse, servicehistorik, kørestatistik, gear-/eShift-data (f.eks. Rohloff) – plus sikre indstillinger (beta). Ingen tuning.', smartNote:'Bekræftet på rigtige cykler, bl.a. Cannondale (BDU3741 Cargo Line, batteri PowerPack 800, HeadUnit BHU3600, LED Remote BRC3600, eShift). Dele, der ikke er monteret (f.eks. ConnectModule, ABS, 2. batteri), springes over.', smartReads:'Pr. styreenhed produktkode + software/hardware; batteriværdier for begge batterier; fejlhukommelse pr. enhed (læs; slet hvor tilladt); backup, historik, PDF-rapport.', uMotor:'Motor', uBattery:'Batteri', uBattery2:'2. batteri', uDisplay:'Display / HeadUnit', uRemote:'LED Remote', uConnect:'Connect-modul', uAbs:'ABS', uGearing:'Gear / eShift' },
  sv:{ title:'Vad SelfBike redan läser', sub:'Den här listan visar hårdvaran som SelfBike redan har läst av – utifrån riktiga protokoll från communityn. Den växer med varje inskickat protokoll.', sSys:'System', sMot:'Motorer', sComp:'Smart-delar', sFault:'Felminne', bTitle:'Cyklar som redan finns med', readsLabel:'Vad som läses', cta:'Saknas din? Läs av din cykel och tryck sedan på ”Bidra till listan” – eller skicka protokollet till {a}. Ju fler cyklar, desto mer komplett lista – tack!', back:'Till startsidan', asof:'Per 2026-11-24', catMotors:'Motorer', catBatteries:'Batterier', catDisplays:'Displayer & reglage', catUnits:'Förfrågade styrenheter', bes2Note:'* COBI (tredjepartsdisplay): motor och batteri kan läsas, inte själva displayen.', bes2Reads:'Alla motor-, batteri- och displayvärden, felminne, servicehistorik, åkstatistik, växel-/eShift-data (t.ex. Rohloff) – plus säkra inställningar (beta). Ingen trimning.', smartNote:'Bekräftat på riktiga cyklar, bl.a. Cannondale (BDU3741 Cargo Line, batteri PowerPack 800, HeadUnit BHU3600, LED Remote BRC3600, eShift). Delar som inte är monterade (t.ex. ConnectModule, ABS, 2:a batteri) hoppas över.', smartReads:'Per styrenhet produktkod + programvara/hårdvara; batterivärden för båda batterierna; felminne per enhet (läs; radera där det tillåts); säkerhetskopia, historik, PDF-rapport.', uMotor:'Motor', uBattery:'Batteri', uBattery2:'2:a batteri', uDisplay:'Display / HeadUnit', uRemote:'LED Remote', uConnect:'Connect-modul', uAbs:'ABS', uGearing:'Växel / eShift' },
  fi:{ title:'Mitä SelfBike jo lukee', sub:'Tämä lista näyttää laitteiston, jonka SelfBike on jo lukenut onnistuneesti – yhteisön oikeiden pöytäkirjojen perusteella. Se kasvaa jokaisella lähetetyllä pöytäkirjalla.', sSys:'Järjestelmät', sMot:'Moottorit', sComp:'Smart-osat', sFault:'Vikamuisti', bTitle:'Pyörät, jotka ovat jo listalla', readsLabel:'Mitä luetaan', cta:'Puuttuuko omasi? Lue pyöräsi ja napauta sitten ”Osallistu listaan” – tai lähetä pöytäkirja osoitteeseen {a}. Mitä enemmän pyöriä, sitä täydellisempi lista – kiitos!', back:'Etusivulle', asof:'Tilanne 24.11.2026', catMotors:'Moottorit', catBatteries:'Akut', catDisplays:'Näytöt ja ohjaimet', catUnits:'Kysellyt ohjainlaitteet', bes2Note:'* COBI (kolmannen osapuolen näyttö): moottori ja akku luettavissa, ei itse näyttö.', bes2Reads:'Kaikki moottorin, akun ja näytön arvot, vikamuisti, huoltohistoria, ajotilastot, vaihteiston/eShiftin tiedot (esim. Rohloff) – sekä turvalliset asetukset (beta). Ei virittelyä.', smartNote:'Vahvistettu oikeilla pyörillä, mm. Cannondale (BDU3741 Cargo Line, akku PowerPack 800, HeadUnit BHU3600, LED Remote BRC3600, eShift). Osat, joita ei ole asennettu (esim. ConnectModule, ABS, 2. akku), ohitetaan.', smartReads:'Kutakin ohjainlaitetta kohden tuotekoodi + ohjelmisto/laitteisto; molempien akkujen arvot; vikamuisti laitekohtaisesti (luku; tyhjennys sallittaessa); varmuuskopio, historia, PDF-raportti.', uMotor:'Moottori', uBattery:'Akku', uBattery2:'2. akku', uDisplay:'Näyttö / HeadUnit', uRemote:'LED Remote', uConnect:'Connect-moduuli', uAbs:'ABS', uGearing:'Vaihteisto / eShift' },
  hu:{ title:'Amit a SelfBike már kiolvas', sub:'Ez a lista azt a hardvert mutatja, amit a SelfBike már sikeresen kiolvasott – a közösség valódi protokolljai alapján. Minden beküldött protokollal bővül.', sSys:'Rendszerek', sMot:'Motorok', sComp:'Smart-alkatrészek', sFault:'Hibatár', bTitle:'Kerékpárok, amelyek már szerepelnek', readsLabel:'Mit olvas ki', cta:'A tiéd hiányzik? Olvasd ki a kerékpárod, majd koppints a „Hozzáadás a listához” gombra – vagy küldd el a protokollod ide: {a}. Minél több kerékpár, annál teljesebb a lista – köszönöm!', back:'A kezdőoldalra', asof:'Állapot: 2026.11.24.', catMotors:'Motorok', catBatteries:'Akkumulátorok', catDisplays:'Kijelzők és kezelőegységek', catUnits:'Lekérdezett vezérlőegységek', bes2Note:'* COBI (idegen kijelző): a motor és az akkumulátor olvasható, maga a kijelző nem.', bes2Reads:'Minden motor-, akkumulátor- és kijelzőérték, hibatár, szervizelőzmények, menetstatisztika, váltó-/eShift-adatok (pl. Rohloff) – plusz biztonságos beállítások (béta). Semmi tuning.', smartNote:'Valódi kerékpárokon megerősítve, többek között Cannondale (BDU3741 Cargo Line, PowerPack 800 akkumulátor, HeadUnit BHU3600, LED Remote BRC3600, eShift). A be nem szerelt alkatrészeket (pl. Connect-modul, ABS, második akkumulátor) kihagyja.', smartReads:'Vezérlőegységenként termékkód + szoftver/hardver; mindkét akkumulátor értékei; hibatár eszközönként (olvasás; törlés, ahol engedélyezett); mentés, előzmények, PDF-jelentés.', uMotor:'Motor', uBattery:'Akkumulátor', uBattery2:'Második akkumulátor', uDisplay:'Kijelző / HeadUnit', uRemote:'LED Remote', uConnect:'Connect-modul', uAbs:'ABS', uGearing:'Váltó / eShift' }
};

var SYS = [
  { sys:'bes2', icon:'🔧', acc:'var(--self-teal)', name:'BES2', k:'Kiox · Nyon · Intuvia · Purion',
    cats:[
      { tKey:'catMotors', kind:'motors', chips:['BDU250PCX (Performance Line CX, Gen 2)','BDU350 (Performance Line)','BDU365 (Performance Line)','BDU450CX (Performance Line CX)'] },
      { tKey:'catBatteries', kind:'batteries', chips:['BBP281 (PowerTube 500)','BBP290 (PowerTube 625)','BBP291 (PowerTube 625)','BBS275 (PowerPack 500)','PowerPack 400'] },
      { tKey:'catDisplays', kind:'displays', chips:['Intuvia (BUI255)','Kiox (BUI330)','Nyon (BUI350)','Nyon 1 1GB (BUI270)','Nyon 1 8GB (BUI275)','Purion (BUI215)','COBI *'] },
      { tKey:'catExtras', kind:'extras', chips:[] }
    ],
    noteKey:'bes2Note', noteIn:'displays', readsKey:'bes2Reads'
  },
  { sys:'smart', icon:'⚡', acc:'var(--self-teal-bright)', name:'Smart System (BES3)', k:'Kiox 300/500 · LED Remote',
    cats:[
      { tKey:'catMotors', kind:'motors', chips:['BDU3740 (Performance Line CX)','BDU3741 (Performance Line CX / Cargo Line)','BDU3840 (Performance Line CX, Gen 5)','BDU3143 (Performance Line SX)','BDU3360 (Performance Line)'] },
      { tKey:'catBatteries', kind:'batteries', chips:['BBP3580 (PowerPack 800)','BBP3760 (PowerTube 625)','BBP3770 (PowerTube 750)','BBP3771 (PowerTube 750)','BBP3551 (PowerPack 545)','BBP3880 (PowerTube 800)','BBP3570 (PowerPack 725)','BBP3242 (CompactTube 400)'] },
      { tKey:'catDisplays', kind:'displays', chips:['BHU3600 (Kiox 300)','BHU3700 (Kiox 500)','BHU3500 (Purion 400)','BHU3210 (Intuvia 200)','BRC3200 (Kiox 400C)','BRC3100 (System Controller)','BRC3800 (Purion 200)','BRC3600 (LED Remote)','BRC3300 (Mini Remote)'] },
      { tKey:'catUnits', plain:true, uchips:['uMotor','uBattery','uBattery2','uDisplay','uRemote','uConnect','uAbs','uGearing'] },
      { tKey:'catExtras', kind:'extras', chips:[] }
    ],
    noteKey:'smartNote', readsKey:'smartReads'
  }
];

// Freigegebene Community-Beiträge (nur Modell-Codes) werden hier eingemischt.
var LIST_WORKER = 'https://bike-list.s3lfcod3r.workers.dev';
var COMM = { bes2:{motors:[],batteries:[],displays:[],extras:[]}, smart:{motors:[],batteries:[],displays:[],extras:[]}, bikes:[] };
// Label „Zubehör" (die Kategorie-Überschriften stehen sonst in TR; Extras kommen nur aus Beiträgen).
var CE = { de:'Zubehör', en:'Accessories', fr:'Accessoires', it:'Accessori', es:'Accesorios', pt:'Acessórios', nl:'Accessoires', pl:'Akcesoria', cs:'Příslušenství', da:'Tilbehør', sv:'Tillbehör', fi:'Lisävarusteet', hu:'Tartozékok' };
function normKey(s){
  var str = String(s);
  // Gleiches Bauteil zusammenfassen, egal ob „BRC3200 (Kiox 400C)" (statisch) oder
  // „Kiox 400C · BRC3200" (Community) – der Bosch-Code ist der eindeutige Schlüssel.
  var m = str.match(/\bB[A-Z]{2}\d{3,4}[A-Z]*\b/i);
  if (m) return m[0].toLowerCase();
  return str.split('(')[0].replace(/\s+/g,' ').trim().toLowerCase();
}
// Vereinigung ohne Dubletten (nach Code-Teil vor der Klammer), erste Schreibweise gewinnt.
function union(base, extra){
  var out = base.slice(), seen = {};
  out.forEach(function(x){ seen[normKey(x)] = 1; });
  (extra||[]).forEach(function(x){ var k = normKey(x); if (k && !seen[k]) { seen[k] = 1; out.push(x); } });
  return out;
}
// Wie union, aber für Rad-Objekte {name,sys}: entdoppelt nach Name, übernimmt das System (bes2/smart).
function unionBikes(base, extra){
  var out = [], seen = {};
  base.concat(extra||[]).forEach(function(x){
    var k = normKey(x.name); if (!k) return;
    if (!seen[k]) { seen[k] = { name: x.name, sys: x.sys || '' }; out.push(seen[k]); }
    else if (!seen[k].sys && x.sys) seen[k].sys = x.sys;
  });
  return out;
}
var BIKES = ['Cube Reaction Hybrid Pro 2021','Cube Nutrail Hybrid 2016','Radon ZR Team 2021','Radon Relate 8.0 2021','Winora Sinus R5 2023','HNF UD4 (Rohloff) 2023','Nicolai G16 EBOXX 2020','Victoria eTrekking 7.8 2021','Focus Thron² 6.7 2023','Riese & Müller Delite 2017','Cannondale (Smart Cargo) 2024','Riese & Müller Charger4 GT Rohloff 2024','Diamant Zing Deluxe 2023','Radon Render 8.0 625 2023','Radon Solution Hybrid 2023','Cube Stereo Hybrid ONE77 2025','Cube Editor Hybrid 2024','Scor 6080Z GX 2023'];

var cur = detectLang(); if (!TR[cur]) cur = 'en';
function T(k){ return (TR[cur] && TR[cur][k]) || TR.en[k] || TR.de[k] || k; }
function esc(s){ return String(s).replace(/[&<>]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]; }); }
// Räder nach Marke bündeln. Die Marke steht vorn im Namen; mehrteilige Marken und Schreibweisen stehen in BRANDS.
var BRANDS = { 'riese & müller':'Riese & Müller', 'riese&müller':'Riese & Müller', 'riese und müller':'Riese & Müller',
  'riese müller':'Riese & Müller', 'r&m':'Riese & Müller', 'riese':'Riese & Müller',
  'santa cruz':'Santa Cruz', 'urban arrow':'Urban Arrow', 'urban jungle':'Urban Jungle', 'tour de suisse':'Tour de Suisse',
  'hnf nicolai':'HNF Nicolai', 'vsf fahrradmanufaktur':'VSF Fahrradmanufaktur', 'moustache bikes':'Moustache', 'rock machine':'Rock Machine',
  'cube':'Cube', 'ktm':'KTM', 'hnf':'HNF', 'bmc':'BMC', 'qio':'QIO', 'bulls':'Bulls', 'haibike':'Haibike', 'tern':'Tern',
  'pegasus':'Pegasus', 'velodeville':'VELOdeVILLE', 'scott':'Scott', 'i:sy':'i:SY' };
var BRAND_KEYS = Object.keys(BRANDS).sort(function(a,b){ return b.length - a.length; });
function splitBrand(name){
  var s = String(name).replace(/\s+/g,' ').trim(), low = s.toLowerCase();
  for (var i = 0; i < BRAND_KEYS.length; i++) {
    var k = BRAND_KEYS[i];
    if (low === k || low.indexOf(k + ' ') === 0) return { brand: BRANDS[k], rest: s.slice(k.length).trim() };
  }
  var sp = s.indexOf(' '), first = sp < 0 ? s : s.slice(0, sp);
  return { brand: first.charAt(0).toUpperCase() + first.slice(1), rest: sp < 0 ? '' : s.slice(sp + 1).trim() };
}
function brandGroups(list){
  var map = {}, out = [];
  list.forEach(function(b){
    var p = splitBrand(b.name), key = p.brand.toLowerCase();
    if (!map[key]) { map[key] = { name: p.brand, items: [], seen: {} }; out.push(map[key]); }
    var label = p.rest || p.brand, lk = label.toLowerCase();
    if (!map[key].seen[lk]) { map[key].seen[lk] = { label: label, sys: b.sys || '' }; map[key].items.push(map[key].seen[lk]); }
    else if (!map[key].seen[lk].sys && b.sys) map[key].seen[lk].sys = b.sys;
  });
  // Hat eine Marke echte Modellnamen, werden ihre Einträge mit nur einem Baujahr („2023") ausgeblendet.
  // Gibt es bei einer Marke nur Baujahre, bleiben diese stehen, damit die Marke sichtbar bleibt.
  out.forEach(function(g){
    var yearOnly = function(x){ return /^(19|20)\d{2}$/.test(x.label) || x.label.toLowerCase() === g.name.toLowerCase(); };
    if (g.items.some(function(x){ return !yearOnly(x); })) g.items = g.items.filter(function(x){ return !yearOnly(x); });
  });
  out.forEach(function(g){ g.items.sort(function(a,b){
    var ya = (a.label.match(/((?:19|20)\d{2})$/) || [])[1] || '0', yb = (b.label.match(/((?:19|20)\d{2})$/) || [])[1] || '0';
    if (ya !== yb) return yb.localeCompare(ya);
    return a.label.localeCompare(b.label, undefined, { numeric: true, sensitivity: 'base' });
  }); });
  return out.sort(function(a,b){ return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }); });
}
function chip(txt, plain){ return '<span class="chip'+(plain?' plain':'')+'">'+esc(txt)+'</span>'; }

// Räder-Liste: Suche + Auf-/Zuklappen (Texte in allen 13 Sprachen)
var SRCH = {
  de:{ ph:'Marke oder Modell suchen …', none:'Keine Treffer.', count:'{b} Marken · {m} Räder', open:'Alle aufklappen', close:'Alle zuklappen' },
  en:{ ph:'Search brand or model …', none:'No matches.', count:'{b} brands · {m} bikes', open:'Expand all', close:'Collapse all' },
  fr:{ ph:'Rechercher une marque ou un modèle …', none:'Aucun résultat.', count:'{b} marques · {m} vélos', open:'Tout déplier', close:'Tout replier' },
  it:{ ph:'Cerca marca o modello …', none:'Nessun risultato.', count:'{b} marche · {m} bici', open:'Espandi tutto', close:'Comprimi tutto' },
  es:{ ph:'Buscar marca o modelo …', none:'Sin resultados.', count:'{b} marcas · {m} bicis', open:'Desplegar todo', close:'Plegar todo' },
  pt:{ ph:'Procurar marca ou modelo …', none:'Sem resultados.', count:'{b} marcas · {m} bicicletas', open:'Expandir tudo', close:'Recolher tudo' },
  nl:{ ph:'Merk of model zoeken …', none:'Geen resultaten.', count:'{b} merken · {m} fietsen', open:'Alles uitklappen', close:'Alles inklappen' },
  pl:{ ph:'Szukaj marki lub modelu …', none:'Brak wyników.', count:'Marki: {b} · rowery: {m}', open:'Rozwiń wszystko', close:'Zwiń wszystko' },
  cs:{ ph:'Hledat značku nebo model …', none:'Žádné výsledky.', count:'Značky: {b} · kola: {m}', open:'Rozbalit vše', close:'Sbalit vše' },
  da:{ ph:'Søg mærke eller model …', none:'Ingen resultater.', count:'{b} mærker · {m} cykler', open:'Fold alle ud', close:'Fold alle sammen' },
  sv:{ ph:'Sök märke eller modell …', none:'Inga träffar.', count:'{b} märken · {m} cyklar', open:'Fäll ut alla', close:'Fäll ihop alla' },
  fi:{ ph:'Hae merkkiä tai mallia …', none:'Ei tuloksia.', count:'{b} merkkiä · {m} pyörää', open:'Avaa kaikki', close:'Sulje kaikki' },
  hu:{ ph:'Márka vagy modell keresése …', none:'Nincs találat.', count:'{b} márka · {m} kerékpár', open:'Összes kinyitása', close:'Összes becsukása' }
};
function SR(k){ return (SRCH[cur] && SRCH[cur][k]) || SRCH.en[k]; }
var bikesAllOpen = false;
// Filtert nach Marke ODER Modell: passende Marken bleiben sichtbar und klappen auf, passende Modelle werden gezeigt.
function applyBikeSearch(){
  var q = (el('b-search').value || '').trim().toLowerCase();
  var any = false;
  [].forEach.call(document.querySelectorAll('#b-chips .brand'), function(d){
    var brandHit = !q || d.getAttribute('data-brand').indexOf(q) >= 0;
    var hits = 0;
    [].forEach.call(d.querySelectorAll('.model'), function(c){
      var show = brandHit || c.getAttribute('data-m').indexOf(q) >= 0;
      c.style.display = show ? '' : 'none'; if (show) hits++;
    });
    d.style.display = hits ? '' : 'none';
    var cnt = d.querySelector('.cnt'); if (cnt) cnt.textContent = hits; // bei Suche: Treffer statt Gesamtzahl
    if (hits) any = true;
    d.open = q ? hits > 0 : bikesAllOpen;
  });
  el('b-none').style.display = any ? 'none' : 'block';
  el('b-toggle').style.display = q ? 'none' : '';
  el('b-toggle').textContent = bikesAllOpen ? SR('close') : SR('open');
}
el('b-search').addEventListener('input', applyBikeSearch);
el('b-toggle').addEventListener('click', function(){ bikesAllOpen = !bikesAllOpen; applyBikeSearch(); });
function el(id){ return document.getElementById(id); }

function render(){
  document.documentElement.lang = cur;
  el('h-title').textContent = T('title');
  el('h-sub').textContent = T('sub');
  el('s-sys').textContent = T('sSys');
  el('s-mot').textContent = T('sMot');
  el('s-comp').textContent = T('sComp');
  el('s-fault').textContent = T('sFault');
  el('b-title').textContent = T('bTitle');
  var groups = brandGroups(unionBikes(BIKES.map(function(n){ return { name: n, sys: '' }; }), COMM.bikes));
  var CHEV = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>';
  el('b-chips').innerHTML = groups.map(function(g){
    return '<details class="brand" data-brand="'+esc(g.name.toLowerCase())+'"><summary><span class="bn">'+esc(g.name)+'</span><span class="cnt">'+g.items.length+'</span>'+CHEV+'</summary><div class="models">'
      + g.items.map(function(b){ var ym = b.label.match(/\s((?:19|20)\d{2})$/); var yr = ym ? ym[1] : ''; var nm = yr ? b.label.slice(0, b.label.length - 5).trim() : b.label; var sb = b.sys === 'smart' ? '<span class="ms s-smart">Smart</span>' : (b.sys === 'bes2' ? '<span class="ms s-bes2">BES2</span>' : ''); return '<span class="model" data-m="'+esc(b.label.toLowerCase())+'"><span class="mn">'+esc(nm)+'</span>'+sb+(yr ? '<span class="my">'+esc(yr)+'</span>' : '')+'</span>'; }).join('') + '</div></details>';
  }).join('');
  var models = groups.reduce(function(n, g){ return n + g.items.length; }, 0);
  el('b-count').textContent = SR('count').replace('{b}', groups.length).replace('{m}', models);
  el('b-search').placeholder = SR('ph');
  el('b-none').textContent = SR('none');
  applyBikeSearch();
  el('cta-text').innerHTML = esc(T('cta')).replace('{a}', '<a href="mailto:info@selfcoder.de">info@selfcoder.de</a>');
  el('f-back').textContent = T('back');
  el('f-asof').textContent = T('asof');

  var motorSet = {};
  // Was schon aufgeklappt ist, bleibt es auch nach Sprachwechsel oder nachgeladenen Beiträgen.
  var openCats = {};
  [].forEach.call(document.querySelectorAll('#systems details[open]'), function(d){ openCats[d.getAttribute('data-k')] = 1; });
  function fold(key, label, count, inner){
    return '<details class="brand" data-k="'+key+'"'+(openCats[key] ? ' open' : '')+'><summary><span class="bn">'+esc(label)+'</span>'
      + (count == null ? '' : '<span class="cnt">'+count+'</span>') + CHEV + '</summary>' + inner + '</details>';
  }
  el('systems').innerHTML = SYS.map(function(sy){
    var note = sy.noteKey ? '<p class="foot-note">'+esc(T(sy.noteKey))+'</p>' : '';
    var cats = sy.cats.map(function(c){
      var key = sy.sys + ':' + (c.kind || c.tKey);
      if (c.uchips) {
        var uh = c.uchips.map(function(k){ return chip(T(k), true); }).join('');
        return fold(key, T(c.tKey), c.uchips.length, '<div class="chips">'+uh+'</div>');
      }
      var merged = c.kind ? union(c.chips, (COMM[sy.sys]||{})[c.kind]) : c.chips;
      if (!merged.length) return '';
      if (c.kind === 'motors') merged.forEach(function(m){ motorSet[normKey(m)] = 1; });
      var chipHtml = merged.map(function(ch){ return chip(ch, !!c.plain); }).join('');
      var label = c.kind === 'extras' ? (CE[cur] || CE.en) : T(c.tKey);
      // Die Fußnote steht bei der Kategorie, zu der sie gehört (BES2: COBI bei den Displays).
      return fold(key, label, merged.length, '<div class="chips">'+chipHtml+'</div>' + (sy.noteIn === c.kind ? note : ''));
    }).join('');
    var reads = fold(sy.sys + ':reads', T('readsLabel'), null,
      '<p class="reads">'+esc(T(sy.readsKey))+'</p>' + (sy.noteIn ? '' : note));
    return '<div class="sys" style="--acc:'+sy.acc+'">'
      + '<div class="sys-h"><div class="sys-ic">'+sy.icon+'</div><div><h2>'+esc(sy.name)+'</h2><div class="k">'+esc(sy.k)+'</div></div></div>'
      + '<div class="sys-b">'+cats+reads+'</div></div>';
  }).join('');

  var mn = el('s-mot-n'); if (mn) mn.textContent = Object.keys(motorSet).length || '7';
}

// Freigegebene Beiträge vom Worker holen und einmischen; ohne Worker bleibt die statische Liste.
async function loadCommunity(){
  try {
    var ctrl = new AbortController(); var tm = setTimeout(function(){ ctrl.abort(); }, 8000);
    var r = await fetch(LIST_WORKER + '/list', { signal: ctrl.signal }); clearTimeout(tm);
    if (!r.ok) return;
    var j = await r.json(); var entries = (j && j.entries) || [];
    entries.forEach(function(e){
      var sys = e.sys === 'smart' ? 'smart' : 'bes2'; var tgt = COMM[sys];
      if (e.motor) tgt.motors.push(e.motor);
      if (e.battery) tgt.batteries.push(e.battery);
      if (e.battery2) tgt.batteries.push(e.battery2);
      if (e.display) tgt.displays.push(e.display);
      if (sys === 'smart' && e.remote) tgt.displays.push(e.remote);
      if (Array.isArray(e.extras)) e.extras.forEach(function(x){ if (x) tgt.extras.push(x); });
      var bike = [e.brand, e.model].filter(Boolean).join(' ').trim();
      if (bike) COMM.bikes.push({ name: bike, sys: sys });
    });
    render();
  } catch (e) { /* ohne Worker: statische Liste */ }
}

(function initLang(){
  var sel = el('lang');
  sel.innerHTML = Object.entries(LANGS).map(function(e){ return '<option value="'+e[0]+'">'+esc(e[1])+'</option>'; }).join('');
  sel.value = cur;
  sel.addEventListener('change', function(){
    cur = sel.value; if (!TR[cur]) cur = 'en';
    try { localStorage.setItem('selfbike-lang', cur); } catch (e) {}
    render();
  });
})();
render();
loadCommunity();
