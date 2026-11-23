/* SelfBike – einheitlicher E-Bike-Bericht für BES2 und Smart System.
 * EINE Vorlage, EINE Prüf-Logik: Beide Seiten liefern nur Fakten (normalisiert, null = vom Rad nicht geliefert),
 * hier werden daraus der Gebrauchtrad-Check, die Kacheln und alle Abschnitte gebaut.
 * Regel: Was nicht gelesen werden konnte, wird nie „grün" – es erscheint grau als „nicht prüfbar".
 * Klassisches Skript (kein Modul), damit gen2-gen4.html und app.js es gleich nutzen: window.SBReport.build(n, opts). */
(function () {
  'use strict';
  const LANGS = ['de', 'en', 'fr', 'it', 'es', 'pt', 'nl', 'pl', 'cs', 'da', 'sv', 'fi'];
  // Je Schlüssel 12 Sprachen, getrennt durch „|" (Reihenfolge wie LANGS).
  const D = {
    title: 'E-Bike-Bericht|E-bike report|Rapport du vélo électrique|Rapporto e-bike|Informe de la e-bike|Relatório da e-bike|E-bike-rapport|Raport e-roweru|Zpráva o elektrokole|E-cykel-rapport|Elcykelrapport|Sähköpyöräraportti',
    created: 'Erstellt|Created|Créé le|Creato il|Creado|Criado em|Gemaakt|Utworzono|Vytvořeno|Oprettet|Skapad|Luotu',
    totalKm: 'Gesamtstrecke|Total distance|Distance totale|Distanza totale|Distancia total|Distância total|Totale afstand|Łączny dystans|Celková vzdálenost|Samlet distance|Total sträcka|Kokonaismatka',
    secCheck: 'Gebrauchtrad-Check|Used-bike check|Contrôle d’occasion|Controllo usato|Revisión de segunda mano|Verificação de usada|Tweedehands-check|Kontrola używanego|Kontrola ojetého kola|Brugtcykel-tjek|Begagnad-kontroll|Käytetyn tarkistus',
    secCheckSub: 'automatische Plausibilitätsprüfung|automatic plausibility check|contrôle automatique de cohérence|verifica automatica di plausibilità|comprobación automática de coherencia|verificação automática de coerência|automatische plausibiliteitscontrole|automatyczna kontrola spójności|automatická kontrola věrohodnosti|automatisk plausibilitetskontrol|automatisk rimlighetskontroll|automaattinen uskottavuustarkistus',
    vOk: 'Unauffällig|Nothing unusual|Rien d’anormal|Nulla di anomalo|Sin anomalías|Nada de anormal|Niets opvallends|Bez zastrzeżeń|Bez nálezu|Intet usædvanligt|Inget anmärkningsvärt|Ei huomautettavaa',
    vWarn: 'Bitte prüfen|Please check|À vérifier|Da verificare|Revisar|Verificar|Graag controleren|Do sprawdzenia|Prosím zkontrolovat|Bør tjekkes|Bör kontrolleras|Tarkista',
    vBad: 'Auffällig|Conspicuous|Anomalie|Anomalia|Anomalía|Anomalia|Opvallend|Nieprawidłowości|Podezřelé|Påfaldende|Avvikande|Poikkeava',
    vOkN: '{ok} von {n} Prüfungen ohne Befund|{ok} of {n} checks without findings|{ok} contrôles sur {n} sans remarque|{ok} controlli su {n} senza rilievi|{ok} de {n} comprobaciones sin hallazgos|{ok} de {n} verificações sem reparos|{ok} van {n} controles zonder bevinding|{ok} z {n} kontroli bez uwag|{ok} z {n} kontrol bez nálezu|{ok} af {n} tjek uden fund|{ok} av {n} kontroller utan anmärkning|{ok}/{n} tarkistusta ilman huomautuksia',
    vHint: 'Hinweise: {n}|Notes: {n}|Remarques : {n}|Avvisi: {n}|Avisos: {n}|Avisos: {n}|Opmerkingen: {n}|Uwagi: {n}|Upozornění: {n}|Bemærkninger: {n}|Anmärkningar: {n}|Huomioita: {n}',
    vNa: 'nicht prüfbar: {n}|not checkable: {n}|non vérifiable : {n}|non verificabile: {n}|no comprobable: {n}|não verificável: {n}|niet te controleren: {n}|nie do sprawdzenia: {n}|nelze ověřit: {n}|kan ikke tjekkes: {n}|kan inte kontrolleras: {n}|ei tarkistettavissa: {n}',
    na: 'nicht prüfbar|not checkable|non vérifiable|non verificabile|no comprobable|não verificável|niet te controleren|nie do sprawdzenia|nelze ověřit|kan ikke tjekkes|kan inte kontrolleras|ei tarkistettavissa',
    naD: 'Dieses Rad liefert dafür keine Werte|This bike does not provide the values|Ce vélo ne fournit pas ces valeurs|Questa bici non fornisce i valori|Esta bici no proporciona los valores|Esta bicicleta não fornece os valores|Deze fiets levert de waarden niet|Ten rower nie podaje tych wartości|Toto kolo hodnoty neposkytuje|Cyklen leverer ikke værdierne|Cykeln levererar inte värdena|Pyörä ei anna näitä arvoja',
    naDual: 'Bei zwei Akkus nicht vergleichbar – jeder Akku zählt nur seine eigenen km|Not comparable with two batteries – each battery only counts its own km|Non comparable avec deux batteries – chacune ne compte que ses propres km|Non confrontabile con due batterie – ognuna conta solo i propri km|No comparable con dos baterías – cada una solo cuenta sus propios km|Não comparável com duas baterias – cada uma só conta os seus km|Niet te vergelijken bij twee accu’s – elke accu telt alleen eigen km|Przy dwóch akumulatorach nie do porównania – każdy liczy tylko swoje km|U dvou baterií nelze porovnat – každá počítá jen své km|Kan ikke sammenlignes med to batterier – hvert tæller kun egne km|Går inte att jämföra med två batterier – varje batteri räknar bara sina km|Ei vertailukelpoinen kahdella akulla – kumpikin laskee vain omat km',
    // 1 Manipulation
    manipOk: 'Keine Manipulation|No tampering|Aucune manipulation|Nessuna manomissione|Sin manipulación|Sem manipulação|Geen manipulatie|Brak manipulacji|Bez manipulace|Ingen manipulation|Ingen manipulation|Ei peukalointia',
    manipBad: 'Manipulation erkannt|Tampering detected|Manipulation détectée|Manomissione rilevata|Manipulación detectada|Manipulação detetada|Manipulatie gedetecteerd|Wykryto manipulację|Zjištěna manipulace|Manipulation registreret|Manipulation upptäckt|Peukalointi havaittu',
    manipCnt: 'Motor zählt {n} erkannte Eingriffe|Motor counts {n} detected interventions|Le moteur compte {n} interventions détectées|Il motore conta {n} interventi rilevati|El motor cuenta {n} intervenciones detectadas|O motor conta {n} intervenções detetadas|Motor telt {n} gedetecteerde ingrepen|Silnik liczy {n} wykrytych ingerencji|Motor počítá {n} zjištěných zásahů|Motoren tæller {n} registrerede indgreb|Motorn räknar {n} upptäckta ingrepp|Moottori laskee {n} havaittua puuttumista',
    manipChk: 'Bosch-Prüfungen (Tempo, GPS, Energie) ohne Befund|Bosch checks (speed, GPS, energy) clear|Contrôles Bosch (vitesse, GPS, énergie) sans remarque|Controlli Bosch (velocità, GPS, energia) senza rilievi|Comprobaciones Bosch (velocidad, GPS, energía) sin hallazgos|Verificações Bosch (velocidade, GPS, energia) sem reparos|Bosch-controles (snelheid, gps, energie) zonder bevinding|Kontrole Bosch (prędkość, GPS, energia) bez uwag|Kontroly Bosch (rychlost, GPS, energie) bez nálezu|Bosch-tjek (fart, GPS, energi) uden fund|Bosch-kontroller (fart, GPS, energi) utan anmärkning|Boschin tarkistukset (nopeus, GPS, energia) kunnossa',
    manipChkBad: 'Bosch-Prüfung schlägt an: {x}|Bosch check triggered: {x}|Contrôle Bosch déclenché : {x}|Controllo Bosch attivato: {x}|Comprobación Bosch activada: {x}|Verificação Bosch ativada: {x}|Bosch-controle slaat aan: {x}|Kontrola Bosch zadziałała: {x}|Kontrola Bosch zareagovala: {x}|Bosch-tjek slår ud: {x}|Bosch-kontroll slår till: {x}|Boschin tarkistus hälyttää: {x}',
    manipSmart: 'Tuning-Erkennung und Tempo-Prüfung von Bosch ohne Befund|Bosch tuning detection and speed check clear|Détection de tuning et contrôle de vitesse Bosch sans remarque|Rilevamento tuning e controllo velocità Bosch senza rilievi|Detección de tuning y control de velocidad de Bosch sin hallazgos|Deteção de tuning e verificação de velocidade Bosch sem reparos|Bosch-tuningdetectie en snelheidscontrole zonder bevinding|Wykrywanie tuningu i kontrola prędkości Bosch bez uwag|Detekce tuningu a kontrola rychlosti Bosch bez nálezu|Boschs tuning-registrering og fartkontrol uden fund|Boschs trimningsdetektering och fartkontroll utan anmärkning|Boschin viritystunnistus ja nopeustarkistus kunnossa',
    manipSmartBad: 'Bosch meldet: {x}|Bosch reports: {x}|Bosch signale : {x}|Bosch segnala: {x}|Bosch informa: {x}|A Bosch indica: {x}|Bosch meldt: {x}|Bosch zgłasza: {x}|Bosch hlásí: {x}|Bosch melder: {x}|Bosch rapporterar: {x}|Bosch ilmoittaa: {x}',
    // 2 Tempo
    speedOk: 'Tempo-Grenze im Werkszustand|Speed limit as delivered|Limite de vitesse d’origine|Limite di velocità di fabbrica|Límite de velocidad de fábrica|Limite de velocidade de fábrica|Snelheidsgrens af fabriek|Limit prędkości fabryczny|Rychlostní limit z výroby|Hastighedsgrænse som fra fabrik|Hastighetsgräns som från fabrik|Nopeusraja tehdasasetuksella',
    speedBad: 'Tempo-Grenze zu hoch|Speed limit too high|Limite de vitesse trop élevée|Limite di velocità troppo alto|Límite de velocidad demasiado alto|Limite de velocidade demasiado alto|Snelheidsgrens te hoog|Limit prędkości za wysoki|Rychlostní limit příliš vysoký|Hastighedsgrænse for høj|Hastighetsgräns för hög|Nopeusraja liian korkea',
    speedD: 'Unterstützung bis {a} km/h · Klasse {c} km/h (Bosch-Toleranz +10 %)|Assist up to {a} km/h · class {c} km/h (Bosch tolerance +10 %)|Assistance jusqu’à {a} km/h · classe {c} km/h (tolérance Bosch +10 %)|Assistenza fino a {a} km/h · classe {c} km/h (tolleranza Bosch +10 %)|Asistencia hasta {a} km/h · clase {c} km/h (tolerancia Bosch +10 %)|Assistência até {a} km/h · classe {c} km/h (tolerância Bosch +10 %)|Ondersteuning tot {a} km/u · klasse {c} km/u (Bosch-tolerantie +10 %)|Wspomaganie do {a} km/h · klasa {c} km/h (tolerancja Bosch +10 %)|Podpora do {a} km/h · třída {c} km/h (tolerance Bosch +10 %)|Hjælp op til {a} km/t · klasse {c} km/t (Bosch-tolerance +10 %)|Assistans upp till {a} km/h · klass {c} km/h (Bosch-tolerans +10 %)|Avustus {a} km/h asti · luokka {c} km/h (Bosch-toleranssi +10 %)',
    // 3 Radumfang
    wheelOk: 'Radumfang im Werkszustand|Wheel size as delivered|Circonférence de roue d’origine|Circonferenza ruota di fabbrica|Circunferencia de rueda de fábrica|Perímetro da roda de fábrica|Wielomtrek af fabriek|Obwód koła fabryczny|Obvod kola z výroby|Hjulomkreds som fra fabrik|Hjulomkrets som från fabrik|Pyörän kehä tehdasasetuksella',
    wheelSmall: 'Radumfang verkleinert|Wheel size reduced|Circonférence de roue réduite|Circonferenza ruota ridotta|Circunferencia de rueda reducida|Perímetro da roda reduzido|Wielomtrek verkleind|Obwód koła zmniejszony|Obvod kola zmenšen|Hjulomkreds formindsket|Hjulomkrets minskad|Pyörän kehää pienennetty',
    wheelBig: 'Radumfang vergrößert|Wheel size increased|Circonférence de roue augmentée|Circonferenza ruota aumentata|Circunferencia de rueda aumentada|Perímetro da roda aumentado|Wielomtrek vergroot|Obwód koła zwiększony|Obvod kola zvětšen|Hjulomkreds forøget|Hjulomkrets ökad|Pyörän kehää suurennettu',
    wheelD: 'Werk {o} mm · eingestellt {u} mm ({p} %)|Factory {o} mm · set {u} mm ({p} %)|Usine {o} mm · réglé {u} mm ({p} %)|Fabbrica {o} mm · impostato {u} mm ({p} %)|Fábrica {o} mm · ajustado {u} mm ({p} %)|Fábrica {o} mm · definido {u} mm ({p} %)|Fabriek {o} mm · ingesteld {u} mm ({p} %)|Fabryka {o} mm · ustawiono {u} mm ({p} %)|Výroba {o} mm · nastaveno {u} mm ({p} %)|Fabrik {o} mm · indstillet {u} mm ({p} %)|Fabrik {o} mm · inställt {u} mm ({p} %)|Tehdas {o} mm · asetettu {u} mm ({p} %)',
    wheelSmallD: 'Tacho zeigt dadurch weniger an – nachfragen|Speedometer then shows less – ask the seller|Le compteur affiche alors moins – demander|Il tachimetro mostra di meno – chiedere|El velocímetro muestra menos – preguntar|O velocímetro mostra menos – perguntar|Snelheidsmeter toont dan minder – navragen|Licznik pokazuje wtedy mniej – zapytać|Tachometr pak ukazuje méně – zeptat se|Speedometeret viser så mindre – spørg|Hastighetsmätaren visar då mindre – fråga|Nopeusmittari näyttää vähemmän – kysy',
    // 4 Akku
    batOk: 'Akku in Ordnung|Battery OK|Batterie en ordre|Batteria in ordine|Batería en buen estado|Bateria em ordem|Accu in orde|Akumulator w porządku|Baterie v pořádku|Batteri i orden|Batteri i ordning|Akku kunnossa',
    batWarn: 'Akku gealtert|Battery aged|Batterie vieillie|Batteria invecchiata|Batería envejecida|Bateria envelhecida|Accu verouderd|Akumulator zużyty|Baterie zestárlá|Batteri ældet|Batteri åldrat|Akku ikääntynyt',
    batBad: 'Akku nicht in Ordnung|Battery not OK|Batterie défaillante|Batteria non in ordine|Batería en mal estado|Bateria com problemas|Accu niet in orde|Akumulator niesprawny|Baterie není v pořádku|Batteri ikke i orden|Batteri inte i ordning|Akku ei kunnossa',
    batSohD: 'Gesundheit (SOH) {p} % laut Bosch|State of health (SOH) {p} % according to Bosch|État de santé (SOH) {p} % selon Bosch|Stato di salute (SOH) {p} % secondo Bosch|Estado de salud (SOH) {p} % según Bosch|Estado de saúde (SOH) {p} % segundo a Bosch|Gezondheid (SOH) {p} % volgens Bosch|Kondycja (SOH) {p} % według Bosch|Stav (SOH) {p} % podle Bosch|Sundhed (SOH) {p} % ifølge Bosch|Hälsa (SOH) {p} % enligt Bosch|Kunto (SOH) {p} % Boschin mukaan',
    batFlagOk: 'Akku meldet „Zustand in Ordnung"|Battery reports "condition OK"|La batterie indique « état correct »|La batteria segnala «stato OK»|La batería indica «estado correcto»|A bateria indica «estado OK»|Accu meldt „toestand in orde"|Akumulator zgłasza „stan OK"|Baterie hlásí „stav v pořádku"|Batteriet melder „tilstand OK"|Batteriet rapporterar ”skick OK”|Akku ilmoittaa ”kunto OK”',
    batFlagBad: 'Akku meldet „Zustand nicht in Ordnung"|Battery reports "condition not OK"|La batterie indique « état incorrect »|La batteria segnala «stato non OK»|La batería indica «estado incorrecto»|A bateria indica «estado não OK»|Accu meldt „toestand niet in orde"|Akumulator zgłasza „stan nie OK"|Baterie hlásí „stav není v pořádku"|Batteriet melder „tilstand ikke OK"|Batteriet rapporterar ”skick inte OK”|Akku ilmoittaa ”kunto ei OK”',
    // 5 Baujahre
    dateOk: 'Baujahre passen zusammen|Build dates match|Dates de fabrication cohérentes|Date di produzione coerenti|Fechas de fabricación coherentes|Datas de fabrico coerentes|Bouwdata passen bij elkaar|Daty produkcji pasują|Data výroby odpovídají|Produktionsdatoer passer sammen|Tillverkningsdatum stämmer|Valmistusajat täsmäävät',
    dateWarn: 'Baujahre weichen ab|Build dates differ|Dates de fabrication divergentes|Date di produzione diverse|Fechas de fabricación distintas|Datas de fabrico diferentes|Bouwdata wijken af|Daty produkcji się różnią|Data výroby se liší|Produktionsdatoer afviger|Tillverkningsdatum skiljer sig|Valmistusajat poikkeavat',
    dateWarnD: '{y} Jahre Abstand – ein Teil wurde wohl getauscht|{y} years apart – a part was probably replaced|{y} ans d’écart – une pièce a sans doute été changée|{y} anni di differenza – probabilmente un pezzo è stato sostituito|{y} años de diferencia – probablemente se cambió una pieza|{y} anos de diferença – provavelmente uma peça foi trocada|{y} jaar verschil – een onderdeel is waarschijnlijk vervangen|{y} lat różnicy – część była zapewne wymieniana|{y} let rozdíl – díl byl nejspíš vyměněn|{y} års forskel – en del er nok udskiftet|{y} års skillnad – en del har troligen bytts|{y} vuoden ero – osa on luultavasti vaihdettu',
    // 6 Teile
    matchOk: 'Teile gehören zusammen|Parts belong together|Les pièces vont ensemble|I componenti sono abbinati|Las piezas coinciden|As peças pertencem juntas|Onderdelen horen bij elkaar|Części do siebie pasują|Díly k sobě patří|Delene hører sammen|Delarna hör ihop|Osat kuuluvat yhteen',
    matchWarn: 'Teile passen nicht zusammen|Parts do not match|Les pièces ne correspondent pas|I componenti non corrispondono|Las piezas no coinciden|As peças não correspondem|Onderdelen passen niet bij elkaar|Części do siebie nie pasują|Díly k sobě nepasují|Delene passer ikke sammen|Delarna stämmer inte|Osat eivät täsmää',
    matchKmOk: 'Akku zählt {b} km – wie der Motor|Battery counts {b} km – same as the motor|La batterie compte {b} km – comme le moteur|La batteria conta {b} km – come il motore|La batería cuenta {b} km – igual que el motor|A bateria conta {b} km – como o motor|Accu telt {b} km – net als de motor|Akumulator liczy {b} km – jak silnik|Baterie počítá {b} km – stejně jako motor|Batteriet tæller {b} km – som motoren|Batteriet räknar {b} km – som motorn|Akku laskee {b} km – kuten moottori',
    matchKmLess: 'Akku zählt {b} km, Motor {m} km – Akku kam später ans Rad|Battery counts {b} km, motor {m} km – battery was fitted later|Batterie {b} km, moteur {m} km – batterie montée plus tard|Batteria {b} km, motore {m} km – batteria montata dopo|Batería {b} km, motor {m} km – la batería se montó después|Bateria {b} km, motor {m} km – a bateria foi montada depois|Accu {b} km, motor {m} km – accu kwam later op de fiets|Akumulator {b} km, silnik {m} km – akumulator zamontowano później|Baterie {b} km, motor {m} km – baterie přibyla později|Batteri {b} km, motor {m} km – batteriet kom på senere|Batteri {b} km, motor {m} km – batteriet kom till senare|Akku {b} km, moottori {m} km – akku vaihdettu myöhemmin',
    matchKmMore: 'Akku zählt {b} km, Motor {m} km – Akku war vorher an einem anderen Rad|Battery counts {b} km, motor {m} km – battery was on another bike before|Batterie {b} km, moteur {m} km – batterie déjà utilisée sur un autre vélo|Batteria {b} km, motore {m} km – batteria già usata su un’altra bici|Batería {b} km, motor {m} km – la batería estuvo antes en otra bici|Bateria {b} km, motor {m} km – a bateria esteve noutra bicicleta|Accu {b} km, motor {m} km – accu zat eerder op een andere fiets|Akumulator {b} km, silnik {m} km – akumulator był wcześniej w innym rowerze|Baterie {b} km, motor {m} km – baterie byla předtím na jiném kole|Batteri {b} km, motor {m} km – batteriet sad før på en anden cykel|Batteri {b} km, motor {m} km – batteriet satt tidigare på en annan cykel|Akku {b} km, moottori {m} km – akku oli aiemmin toisessa pyörässä',
    matchIdOk: 'Motor und Bedieneinheit tragen dieselbe Bike-ID|Motor and control unit carry the same bike ID|Moteur et commande portent le même ID vélo|Motore e comando hanno lo stesso ID bici|Motor y mando tienen el mismo ID de bici|Motor e comando têm o mesmo ID da bicicleta|Motor en bediening hebben dezelfde fiets-ID|Silnik i sterownik mają ten sam identyfikator roweru|Motor a ovladač mají stejné ID kola|Motor og betjening har samme cykel-ID|Motor och manöverenhet har samma cykel-ID|Moottorilla ja ohjaimella on sama pyörän tunnus',
    matchIdBad: 'Motor und Bedieneinheit tragen verschiedene Bike-IDs – Teile stammen aus verschiedenen Rädern|Motor and control unit carry different bike IDs – parts come from different bikes|Moteur et commande ont des ID différents – pièces de vélos différents|Motore e comando hanno ID diversi – parti di bici diverse|Motor y mando tienen ID distintos – piezas de bicis distintas|Motor e comando têm ID diferentes – peças de bicicletas diferentes|Motor en bediening hebben verschillende ID’s – onderdelen van verschillende fietsen|Silnik i sterownik mają różne identyfikatory – części z różnych rowerów|Motor a ovladač mají různá ID – díly z různých kol|Motor og betjening har forskellige ID’er – dele fra forskellige cykler|Motor och manöverenhet har olika ID – delar från olika cyklar|Moottorilla ja ohjaimella eri tunnukset – osat eri pyöristä',
    // 7 Diebstahlschutz
    lockOn: 'eBike Lock aktiv|eBike Lock active|eBike Lock actif|eBike Lock attivo|eBike Lock activo|eBike Lock ativo|eBike Lock actief|eBike Lock aktywny|eBike Lock aktivní|eBike Lock aktiv|eBike Lock aktivt|eBike Lock päällä',
    lockOnD: 'Rad ist an ein Konto gebunden → Verkäufer muss es vor der Übergabe lösen|Bike is linked to an account → seller must remove it before handover|Vélo lié à un compte → le vendeur doit le retirer avant la remise|Bici legata a un account → il venditore deve scollegarla prima della consegna|Bici vinculada a una cuenta → el vendedor debe desvincularla antes de entregarla|Bicicleta ligada a uma conta → o vendedor deve desligá-la antes da entrega|Fiets is aan een account gekoppeld → verkoper moet die vóór overdracht ontkoppelen|Rower przypisany do konta → sprzedawca musi go odłączyć przed przekazaniem|Kolo je vázané na účet → prodejce ho musí před předáním odpojit|Cyklen er knyttet til en konto → sælgeren skal fjerne den før overdragelse|Cykeln är kopplad till ett konto → säljaren måste ta bort den före överlämning|Pyörä on sidottu tiliin → myyjän on irrotettava se ennen luovutusta',
    lockOff: 'eBike Lock nicht aktiv|eBike Lock not active|eBike Lock inactif|eBike Lock non attivo|eBike Lock inactivo|eBike Lock inativo|eBike Lock niet actief|eBike Lock nieaktywny|eBike Lock neaktivní|eBike Lock ikke aktiv|eBike Lock inte aktivt|eBike Lock pois päältä',
    lockOffD: 'Rad ist an kein Konto gebunden|Bike is not linked to an account|Vélo lié à aucun compte|Bici non legata ad alcun account|Bici no vinculada a ninguna cuenta|Bicicleta não ligada a nenhuma conta|Fiets is aan geen account gekoppeld|Rower nie jest przypisany do konta|Kolo není vázané na účet|Cyklen er ikke knyttet til en konto|Cykeln är inte kopplad till ett konto|Pyörää ei ole sidottu tiliin',
    keyT: 'Akku-Schloss|Battery lock|Antivol de batterie|Serratura batteria|Cerradura de batería|Fechadura da bateria|Accuslot|Zamek akumulatora|Zámek baterie|Batterilås|Batterilås|Akkulukko',
    keyD: 'Schlüsselnummer endet auf {k} → mit dem Schlüssel vergleichen|Key number ends in {k} → compare with the key|Le numéro de clé finit par {k} → comparer avec la clé|Il numero chiave finisce con {k} → confrontare con la chiave|El número de llave termina en {k} → comparar con la llave|O número da chave termina em {k} → comparar com a chave|Sleutelnummer eindigt op {k} → met de sleutel vergelijken|Numer klucza kończy się na {k} → porównać z kluczem|Číslo klíče končí na {k} → porovnat s klíčem|Nøglenummeret ender på {k} → sammenlign med nøglen|Nyckelnumret slutar på {k} → jämför med nyckeln|Avainnumero päättyy {k} → vertaa avaimeen',
    // 8 Fehler
    fOk: 'Keine Fehler gespeichert|No faults stored|Aucun défaut enregistré|Nessun errore memorizzato|Sin fallos guardados|Sem erros guardados|Geen fouten opgeslagen|Brak zapisanych błędów|Žádné uložené chyby|Ingen fejl gemt|Inga fel sparade|Ei tallennettuja vikoja',
    fOkD: 'Fehlerspeicher ist leer|Fault memory is empty|Mémoire des défauts vide|Memoria errori vuota|Memoria de fallos vacía|Memória de erros vazia|Foutgeheugen is leeg|Pamięć błędów jest pusta|Paměť chyb je prázdná|Fejlhukommelsen er tom|Felminnet är tomt|Vikamuisti on tyhjä',
    fInfo: 'Nur Hinweise gespeichert|Only notices stored|Seulement des remarques|Solo avvisi memorizzati|Solo avisos guardados|Apenas avisos guardados|Alleen meldingen opgeslagen|Tylko komunikaty|Jen upozornění|Kun meddelelser gemt|Endast meddelanden sparade|Vain ilmoituksia',
    fWarn: '{n} Meldungen im Fehlerspeicher|{n} entries in the fault memory|{n} entrées en mémoire|{n} voci in memoria|{n} entradas en la memoria|{n} entradas na memória|{n} meldingen in het foutgeheugen|{n} wpisów w pamięci błędów|{n} záznamů v paměti chyb|{n} poster i fejlhukommelsen|{n} poster i felminnet|{n} merkintää vikamuistissa',
    fBad: 'Kritischer Fehler gespeichert|Critical fault stored|Défaut critique enregistré|Errore critico memorizzato|Fallo crítico guardado|Erro crítico guardado|Kritieke fout opgeslagen|Zapisano błąd krytyczny|Uložena kritická chyba|Kritisk fejl gemt|Kritiskt fel sparat|Kriittinen vika tallennettu',
    fD: '{a} aktiv · {s} gespeichert · Details unten|{a} active · {s} stored · details below|{a} actifs · {s} enregistrés · détails plus bas|{a} attivi · {s} memorizzati · dettagli sotto|{a} activos · {s} guardados · detalles abajo|{a} ativos · {s} guardados · detalhes abaixo|{a} actief · {s} opgeslagen · details hieronder|{a} aktywne · {s} zapisane · szczegóły niżej|{a} aktivní · {s} uložené · podrobnosti níže|{a} aktive · {s} gemt · detaljer nedenfor|{a} aktiva · {s} sparade · detaljer nedan|{a} aktiivista · {s} tallennettua · tiedot alla',
    fDsev: '{e} Fehler · {w} Warnungen · {i} Info · Details unten|{e} errors · {w} warnings · {i} info · details below|{e} erreurs · {w} avertissements · {i} info · détails plus bas|{e} errori · {w} avvisi · {i} info · dettagli sotto|{e} errores · {w} advertencias · {i} info · detalles abajo|{e} erros · {w} avisos · {i} info · detalhes abaixo|{e} fouten · {w} waarschuwingen · {i} info · details hieronder|{e} błędy · {w} ostrzeżenia · {i} info · szczegóły niżej|{e} chyby · {w} varování · {i} info · podrobnosti níže|{e} fejl · {w} advarsler · {i} info · detaljer nedenfor|{e} fel · {w} varningar · {i} info · detaljer nedan|{e} vikaa · {w} varoitusta · {i} info · tiedot alla',
    fUnread: 'Fehlerspeicher nicht gelesen|Fault memory not read|Mémoire des défauts non lue|Memoria errori non letta|Memoria de fallos no leída|Memória de erros não lida|Foutgeheugen niet gelezen|Pamięć błędów nie odczytana|Paměť chyb nenačtena|Fejlhukommelse ikke læst|Felminnet inte läst|Vikamuistia ei luettu',
    // Kacheln
    secGlance: 'Auf einen Blick|At a glance|En bref|In sintesi|De un vistazo|Resumo|In één oogopslag|W skrócie|Přehled|Kort overblik|I korthet|Yhdellä silmäyksellä',
    tKmSub: '{h} h mit Motor|{h} h with motor|{h} h avec moteur|{h} h con motore|{h} h con motor|{h} h com motor|{h} u met motor|{h} h z silnikiem|{h} h s motorem|{h} t med motor|{h} h med motor|{h} h moottorilla',
    tBat: 'Akku-Zustand|Battery condition|État de la batterie|Stato batteria|Estado de la batería|Estado da bateria|Accutoestand|Stan akumulatora|Stav baterie|Batteritilstand|Batteriets skick|Akun kunto',
    okWord: 'in Ordnung|OK|en ordre|OK|correcto|OK|in orde|OK|v pořádku|i orden|i ordning|kunnossa',
    notOk: 'nicht in Ordnung|not OK|défaillant|non OK|incorrecto|não OK|niet in orde|nie OK|není v pořádku|ikke i orden|inte i ordning|ei kunnossa',
    tCycles: '{n} Ladezyklen|{n} charge cycles|{n} cycles de charge|{n} cicli di ricarica|{n} ciclos de carga|{n} ciclos de carga|{n} laadcycli|{n} cykli ładowania|{n} nabíjecích cyklů|{n} ladecyklusser|{n} laddcykler|{n} latausjaksoa',
    tCharges: '{n} Ladungen verbraucht|{n} charges used|{n} charges consommées|{n} cariche consumate|{n} cargas consumidas|{n} cargas gastas|{n} ladingen verbruikt|{n} zużytych ładowań|{n} spotřebovaných nabití|{n} opladninger brugt|{n} laddningar förbrukade|{n} latausta käytetty',
    tSoc: 'Ladung|Charge|Charge|Carica|Carga|Carga|Lading|Naładowanie|Nabití|Opladning|Laddning|Varaus',
    tRest: 'Rest ca. {w} Wh|about {w} Wh left|reste env. {w} Wh|circa {w} Wh residui|quedan unos {w} Wh|restam cerca de {w} Wh|nog ca. {w} Wh|zostało ok. {w} Wh|zbývá asi {w} Wh|ca. {w} Wh tilbage|ca. {w} Wh kvar|noin {w} Wh jäljellä',
    tNominal: 'Nennenergie {w} Wh|nominal energy {w} Wh|énergie nominale {w} Wh|energia nominale {w} Wh|energía nominal {w} Wh|energia nominal {w} Wh|nominale energie {w} Wh|energia nominalna {w} Wh|jmenovitá energie {w} Wh|nominel energi {w} Wh|nominell energi {w} Wh|nimellisenergia {w} Wh',
    tSvc: 'Nächster Service|Next service|Prochain entretien|Prossimo tagliando|Próximo servicio|Próxima revisão|Volgende onderhoudsbeurt|Następny serwis|Další servis|Næste service|Nästa service|Seuraava huolto',
    tSvcNone: 'keiner|none|aucun|nessuno|ninguno|nenhuma|geen|brak|žádný|ingen|ingen|ei asetettu',
    tSvcNoneSub: 'nicht eingestellt|not set|non réglé|non impostato|no configurado|não definida|niet ingesteld|nie ustawiono|nenastaveno|ikke indstillet|inte inställd|ei asetettu',
    tSvcIn: 'in {k} km|in {k} km|dans {k} km|tra {k} km|dentro de {k} km|dentro de {k} km|over {k} km|za {k} km|za {k} km|om {k} km|om {k} km|{k} km päästä',
    tSvcOver: 'seit {k} km fällig|due for {k} km|dépassé de {k} km|scaduto da {k} km|vencido hace {k} km|vencida há {k} km|{k} km over tijd|po terminie o {k} km|po termínu o {k} km|overskredet med {k} km|försenad {k} km|myöhässä {k} km',
    cntShort: 'Zähler {n}|counter {n}|compteur {n}|contatore {n}|contador {n}|contador {n}|teller {n}|licznik {n}|počítadlo {n}|tæller {n}|räknare {n}|laskuri {n}',
    tManip: 'Manipulation|Tampering|Manipulation|Manomissione|Manipulación|Manipulação|Manipulatie|Manipulacja|Manipulace|Manipulation|Manipulation|Peukalointi',
    tNone: 'keine|none|aucune|nessuna|ninguna|nenhuma|geen|brak|žádná|ingen|ingen|ei',
    tDetected: 'erkannt|detected|détectée|rilevata|detectada|detetada|gedetecteerd|wykryto|zjištěna|registreret|upptäckt|havaittu',
    tFaults: 'Fehler|Faults|Défauts|Errori|Fallos|Erros|Fouten|Błędy|Chyby|Fejl|Fel|Viat',
    tFaultsNone: 'nichts gespeichert|nothing stored|rien d’enregistré|nulla memorizzato|nada guardado|nada guardado|niets opgeslagen|nic nie zapisano|nic uloženo|intet gemt|inget sparat|ei mitään tallennettu',
    // Abschnitte
    secBike: 'Fahrrad|Bike|Vélo|Bici|Bici|Bicicleta|Fiets|Rower|Kolo|Cykel|Cykel|Pyörä',
    secComp: 'Komponenten|Components|Composants|Componenti|Componentes|Componentes|Onderdelen|Podzespoły|Komponenty|Komponenter|Komponenter|Komponentit',
    compN: '{n} Teile erkannt|{n} parts detected|{n} pièces détectées|{n} parti rilevate|{n} piezas detectadas|{n} peças detetadas|{n} onderdelen herkend|wykryto części: {n}|rozpoznáno dílů: {n}|{n} dele fundet|{n} delar hittade|{n} osaa tunnistettu',
    secUse: 'Nutzung|Usage|Utilisation|Utilizzo|Uso|Utilização|Gebruik|Użytkowanie|Používání|Brug|Användning|Käyttö',
    useModes: 'Strecke je Fahrmodus (zählt der Motor)|Distance per riding mode (counted by the motor)|Distance par mode (comptée par le moteur)|Distanza per modalità (contata dal motore)|Distancia por modo (contada por el motor)|Distância por modo (contada pelo motor)|Afstand per rijmodus (telt de motor)|Dystans w trybach (liczy silnik)|Vzdálenost podle režimu (počítá motor)|Distance pr. køretilstand (tælles af motoren)|Sträcka per körläge (räknas av motorn)|Matka ajotiloittain (moottori laskee)',
    useSmart: 'Strecke mit und ohne Motor{since}|Distance with and without motor{since}|Distance avec et sans moteur{since}|Distanza con e senza motore{since}|Distancia con y sin motor{since}|Distância com e sem motor{since}|Afstand met en zonder motor{since}|Dystans z silnikiem i bez{since}|Vzdálenost s motorem a bez{since}|Distance med og uden motor{since}|Sträcka med och utan motor{since}|Matka moottorilla ja ilman{since}',
    since: ' seit {d}| since {d}| depuis le {d}| dal {d}| desde {d}| desde {d}| sinds {d}| od {d}| od {d}| siden {d}| sedan {d}| {d} alkaen',
    sinceReset: ' seit dem letzten Zurücksetzen| since the last reset| depuis la dernière remise à zéro| dall’ultimo azzeramento| desde el último reinicio| desde a última reposição| sinds de laatste reset| od ostatniego zerowania| od posledního vynulování| siden sidste nulstilling| sedan senaste nollställning| viimeisestä nollauksesta',
    withMotor: 'mit Motor|with motor|avec moteur|con motore|con motor|com motor|met motor|z silnikiem|s motorem|med motor|med motor|moottorilla',
    noMotor: 'ohne Motor|without motor|sans moteur|senza motore|sin motor|sem motor|zonder motor|bez silnika|bez motoru|uden motor|utan motor|ilman moottoria',
    modesAvail: 'Fahrmodi am Rad|Riding modes on the bike|Modes sur le vélo|Modalità sulla bici|Modos en la bici|Modos na bicicleta|Rijmodi op de fiets|Tryby w rowerze|Režimy na kole|Køretilstande på cyklen|Körlägen på cykeln|Ajotilat pyörässä',
    secBat: 'Akku-Gesundheit|Battery health|Santé de la batterie|Salute batteria|Salud de la batería|Saúde da bateria|Accugezondheid|Kondycja akumulatora|Stav baterie|Batterisundhed|Batterihälsa|Akun kunto',
    secSet: 'Einstellungen|Settings|Réglages|Impostazioni|Ajustes|Definições|Instellingen|Ustawienia|Nastavení|Indstillinger|Inställningar|Asetukset',
    secSetSub: 'mit SelfBike änderbar|changeable with SelfBike|modifiables avec SelfBike|modificabili con SelfBike|modificables con SelfBike|alteráveis com o SelfBike|aan te passen met SelfBike|do zmiany w SelfBike|lze změnit v SelfBike|kan ændres med SelfBike|kan ändras med SelfBike|muutettavissa SelfBikellä',
    secSvc: 'Service|Service|Entretien|Assistenza|Servicio|Revisão|Onderhoud|Serwis|Servis|Service|Service|Huolto',
    secFault: 'Fehlerspeicher|Fault memory|Mémoire des défauts|Memoria errori|Memoria de fallos|Memória de erros|Foutgeheugen|Pamięć błędów|Paměť chyb|Fejlhukommelse|Felminne|Vikamuisti',
    faultSub: '{n} Einträge · in Klartext|{n} entries · in plain language|{n} entrées · en clair|{n} voci · in chiaro|{n} entradas · en lenguaje claro|{n} entradas · em linguagem simples|{n} meldingen · in gewone taal|{n} wpisów · prostym językiem|{n} záznamů · srozumitelně|{n} poster · i klartekst|{n} poster · i klartext|{n} merkintää · selkokielellä',
    colPart: 'Teil|Part|Pièce|Parte|Pieza|Peça|Onderdeel|Część|Díl|Del|Del|Osa',
    colCode: 'Code|Code|Code|Codice|Código|Código|Code|Kod|Kód|Kode|Kod|Koodi',
    colMean: 'Bedeutung · was tun|Meaning · what to do|Signification · que faire|Significato · cosa fare|Significado · qué hacer|Significado · o que fazer|Betekenis · wat te doen|Znaczenie · co zrobić|Význam · co dělat|Betydning · hvad gøres|Betydelse · vad göra|Merkitys · mitä tehdä',
    colCount: 'Anz.|No.|Nb|N.|N.º|N.º|Aantal|Ile|Počet|Antal|Antal|Kpl',
    colLast: 'zuletzt|last|dernière|ultima|última|última|laatst|ostatnio|naposledy|senest|senast|viimeksi',
    sActive: 'aktiv|active|actif|attivo|activo|ativo|actief|aktywny|aktivní|aktiv|aktiv|aktiivinen',
    sStored: 'gespeichert|stored|enregistré|memorizzato|guardado|guardado|opgeslagen|zapisany|uložený|gemt|sparad|tallennettu',
    sevK: 'kritisch|critical|critique|critico|crítico|crítico|kritiek|krytyczny|kritická|kritisk|kritiskt|kriittinen',
    sevF: 'Fehler|error|erreur|errore|error|erro|fout|błąd|chyba|fejl|fel|vika',
    sevW: 'Warnung|warning|avertissement|avviso|advertencia|aviso|waarschuwing|ostrzeżenie|varování|advarsel|varning|varoitus',
    sevI: 'Info|info|info|info|info|info|info|info|info|info|info|info',
    secBuy: 'Beim Kauf selbst vergleichen|Check yourself when buying|À vérifier soi-même à l’achat|Da verificare all’acquisto|Comprobar uno mismo al comprar|Verificar ao comprar|Zelf controleren bij aankoop|Sprawdź sam przy zakupie|Při koupi zkontrolovat sám|Tjek selv ved køb|Kontrollera själv vid köp|Tarkista itse ostaessa',
    buyIntro: 'Das kann SelfBike nicht prüfen – dafür braucht es das Rad und den Verkäufer:|SelfBike cannot check this – it needs the bike and the seller:|SelfBike ne peut pas le vérifier – il faut le vélo et le vendeur :|SelfBike non può verificarlo – servono la bici e il venditore:|SelfBike no puede comprobarlo – hacen falta la bici y el vendedor:|O SelfBike não pode verificar isto – é preciso a bicicleta e o vendedor:|Dit kan SelfBike niet controleren – daarvoor zijn de fiets en de verkoper nodig:|Tego SelfBike nie sprawdzi – potrzebny jest rower i sprzedawca:|To SelfBike nezkontroluje – je potřeba kolo a prodejce:|Det kan SelfBike ikke tjekke – det kræver cyklen og sælgeren:|Det kan SelfBike inte kontrollera – det kräver cykeln och säljaren:|Tätä SelfBike ei voi tarkistaa – tarvitaan pyörä ja myyjä:',
    buyLock: '<b>eBike Lock lösen lassen:</b> Der Verkäufer muss das Rad in der Flow-App aus seinem Konto entfernen – sonst bleibt es gesperrt.|<b>Have the eBike Lock removed:</b> the seller must remove the bike from their account in the Flow app – otherwise it stays locked.|<b>Faire retirer l’eBike Lock :</b> le vendeur doit retirer le vélo de son compte dans l’app Flow – sinon il reste bloqué.|<b>Far rimuovere l’eBike Lock:</b> il venditore deve togliere la bici dal suo account nell’app Flow – altrimenti resta bloccata.|<b>Pedir que quite el eBike Lock:</b> el vendedor debe quitar la bici de su cuenta en la app Flow; si no, sigue bloqueada.|<b>Pedir para retirar o eBike Lock:</b> o vendedor tem de remover a bicicleta da sua conta na app Flow – caso contrário continua bloqueada.|<b>eBike Lock laten opheffen:</b> de verkoper moet de fiets in de Flow-app uit zijn account verwijderen – anders blijft hij vergrendeld.|<b>Zlecić zdjęcie eBike Lock:</b> sprzedawca musi usunąć rower ze swojego konta w aplikacji Flow – inaczej zostanie zablokowany.|<b>Nechat zrušit eBike Lock:</b> prodejce musí kolo odebrat ze svého účtu v aplikaci Flow – jinak zůstane zamčené.|<b>Få eBike Lock fjernet:</b> sælgeren skal fjerne cyklen fra sin konto i Flow-appen – ellers forbliver den låst.|<b>Låt ta bort eBike Lock:</b> säljaren måste ta bort cykeln från sitt konto i Flow-appen – annars förblir den låst.|<b>Pyydä poistamaan eBike Lock:</b> myyjän on poistettava pyörä tililtään Flow-sovelluksessa – muuten se pysyy lukittuna.',
    buyKey: '<b>Akku-Schlüssel:</b> Nummer auf dem Schlüssel mit der Angabe oben vergleichen – ein fremder Schlüssel ist ein Warnzeichen.|<b>Battery key:</b> compare the number on the key with the one above – a different key is a warning sign.|<b>Clé de batterie :</b> comparer le numéro de la clé avec celui ci-dessus – une autre clé est un signal d’alerte.|<b>Chiave batteria:</b> confrontare il numero sulla chiave con quello sopra – una chiave diversa è un segnale d’allarme.|<b>Llave de la batería:</b> comparar el número de la llave con el de arriba; una llave distinta es una señal de alarma.|<b>Chave da bateria:</b> comparar o número na chave com o indicado acima – uma chave diferente é um sinal de alerta.|<b>Accusleutel:</b> nummer op de sleutel vergelijken met de waarde hierboven – een andere sleutel is een waarschuwing.|<b>Klucz akumulatora:</b> porównaj numer na kluczu z podanym wyżej – inny klucz to sygnał ostrzegawczy.|<b>Klíč baterie:</b> porovnej číslo na klíči s údajem výše – jiný klíč je varovný signál.|<b>Batterinøgle:</b> sammenlign nummeret på nøglen med tallet ovenfor – en anden nøgle er et advarselstegn.|<b>Batterinyckel:</b> jämför numret på nyckeln med uppgiften ovan – en annan nyckel är en varningssignal.|<b>Akun avain:</b> vertaa avaimen numeroa yllä olevaan – eri avain on varoitusmerkki.',
    buyFrame: '<b>Rahmennummer</b> am Rahmen mit Kaufbeleg und Angaben des Verkäufers vergleichen.|<b>Frame number</b> on the frame: compare with the receipt and the seller’s details.|<b>Numéro de cadre</b> : comparer avec la facture et les indications du vendeur.|<b>Numero di telaio</b>: confrontare con lo scontrino e i dati del venditore.|<b>Número de cuadro</b>: comparar con la factura y los datos del vendedor.|<b>Número do quadro</b>: comparar com a fatura e os dados do vendedor.|<b>Framenummer</b> op het frame vergelijken met de bon en de gegevens van de verkoper.|<b>Numer ramy</b> porównaj z dowodem zakupu i danymi sprzedawcy.|<b>Výrobní číslo rámu</b> porovnej s dokladem a údaji prodejce.|<b>Stelnummer</b> på rammen: sammenlign med kvittering og sælgerens oplysninger.|<b>Ramnummer</b> på ramen: jämför med kvitto och säljarens uppgifter.|<b>Runkonumero</b>: vertaa kuittiin ja myyjän tietoihin.',
    buyPlate: '<b>Typenschild</b> (Baujahr, Modell) mit den Baujahren in diesem Bericht vergleichen.|<b>Type plate</b> (year, model): compare with the build dates in this report.|<b>Plaque signalétique</b> (année, modèle) : comparer avec les dates de ce rapport.|<b>Targhetta</b> (anno, modello): confrontare con le date di questo rapporto.|<b>Placa de características</b> (año, modelo): comparar con las fechas de este informe.|<b>Placa de identificação</b> (ano, modelo): comparar com as datas deste relatório.|<b>Typeplaatje</b> (bouwjaar, model) vergelijken met de bouwdata in dit rapport.|<b>Tabliczka znamionowa</b> (rok, model): porównaj z datami w tym raporcie.|<b>Typový štítek</b> (rok, model) porovnej s daty v této zprávě.|<b>Typeskilt</b> (årgang, model): sammenlign med datoerne i denne rapport.|<b>Typskylt</b> (årsmodell, modell): jämför med datumen i denna rapport.|<b>Tyyppikilpi</b> (vuosi, malli): vertaa tämän raportin päivämääriin.',
    buyProof: '<b>Kaufbeleg</b> und Service-Nachweise zeigen lassen, Rad bei einem Diebstahl-Register abfragen.|Ask for the <b>receipt</b> and service records, check the bike in a theft register.|Demander la <b>facture</b> et les justificatifs d’entretien, vérifier le vélo dans un registre de vols.|Chiedere lo <b>scontrino</b> e i documenti di assistenza, verificare la bici in un registro furti.|Pedir la <b>factura</b> y los justificantes de servicio, consultar la bici en un registro de robos.|Pedir a <b>fatura</b> e os comprovativos de revisão, consultar a bicicleta num registo de furtos.|Vraag de <b>aankoopbon</b> en onderhoudsbewijzen, controleer de fiets in een diefstalregister.|Poproś o <b>dowód zakupu</b> i historię serwisu, sprawdź rower w rejestrze kradzieży.|Nech si ukázat <b>doklad o koupi</b> a servisní záznamy, ověř kolo v registru krádeží.|Få vist <b>kvittering</b> og servicebevis, tjek cyklen i et tyveriregister.|Be om <b>kvitto</b> och serviceintyg, kontrollera cykeln i ett stöldregister.|Pyydä <b>kuitti</b> ja huoltotodistukset, tarkista pyörä varkausrekisteristä.',
    note: 'SelfBike hat die Werte per USB nur ausgelesen und nichts verändert. Alle Werte stammen vom E-Bike-System selbst. Der Gebrauchtrad-Check ist eine Plausibilitätsprüfung, kein Gutachten: Er ersetzt weder eine mechanische Prüfung noch einen Eigentumsnachweis.|SelfBike only read the values via USB and changed nothing. All values come from the e-bike system itself. The used-bike check is a plausibility check, not an expert report: it replaces neither a mechanical inspection nor proof of ownership.|SelfBike a seulement lu les valeurs par USB, sans rien modifier. Toutes les valeurs proviennent du système du vélo. Le contrôle d’occasion est un contrôle de cohérence, pas une expertise : il ne remplace ni un contrôle mécanique ni une preuve de propriété.|SelfBike ha solo letto i valori via USB senza modificare nulla. Tutti i valori provengono dal sistema della bici. Il controllo usato è una verifica di plausibilità, non una perizia: non sostituisce un controllo meccanico né una prova di proprietà.|SelfBike solo ha leído los valores por USB sin cambiar nada. Todos los valores proceden del propio sistema de la bici. La revisión de segunda mano es una comprobación de coherencia, no un peritaje: no sustituye una revisión mecánica ni una prueba de propiedad.|O SelfBike apenas leu os valores por USB e não alterou nada. Todos os valores vêm do próprio sistema da bicicleta. A verificação de usada é uma verificação de coerência, não uma peritagem: não substitui uma inspeção mecânica nem uma prova de propriedade.|SelfBike heeft de waarden alleen via USB uitgelezen en niets veranderd. Alle waarden komen van het e-bikesysteem zelf. De tweedehands-check is een plausibiliteitscontrole, geen expertise: hij vervangt geen mechanische controle en geen eigendomsbewijs.|SelfBike tylko odczytał wartości przez USB i niczego nie zmienił. Wszystkie wartości pochodzą z systemu roweru. Kontrola używanego to sprawdzenie spójności, nie ekspertyza: nie zastępuje przeglądu mechanicznego ani dowodu własności.|SelfBike hodnoty jen načetl přes USB a nic nezměnil. Všechny hodnoty pocházejí ze systému kola. Kontrola ojetého kola je kontrola věrohodnosti, ne posudek: nenahrazuje mechanickou kontrolu ani doklad o vlastnictví.|SelfBike har kun læst værdierne via USB og intet ændret. Alle værdier kommer fra cyklens eget system. Brugtcykel-tjekket er en plausibilitetskontrol, ikke en vurdering: det erstatter hverken et mekanisk eftersyn eller et ejerbevis.|SelfBike har bara läst värdena via USB och inte ändrat något. Alla värden kommer från cykelns eget system. Begagnad-kontrollen är en rimlighetskontroll, inget utlåtande: den ersätter varken en mekanisk kontroll eller ett äganderättsbevis.|SelfBike vain luki arvot USB:n kautta eikä muuttanut mitään. Kaikki arvot tulevat pyörän omasta järjestelmästä. Käytetyn tarkistus on uskottavuustarkistus, ei lausunto: se ei korvaa mekaanista tarkastusta eikä omistustodistusta.',
    free: '<b>SelfBike ist kostenlos.</b> Für das Auslesen, diesen Bericht oder Änderungen darf niemand Geld verlangen – eine Werkstatt darf nur ihre eigene Arbeit berechnen. Hast du für SelfBike bezahlt? Dann melde dich bitte: info@selfcoder.de|<b>SelfBike is free.</b> Nobody may charge for reading out, this report or changes – a workshop may only charge for its own work. Did you pay for SelfBike? Please let me know: info@selfcoder.de|<b>SelfBike est gratuit.</b> Personne ne peut facturer la lecture, ce rapport ou des modifications – un atelier ne peut facturer que son propre travail. Tu as payé pour SelfBike ? Écris-moi : info@selfcoder.de|<b>SelfBike è gratuito.</b> Nessuno può farsi pagare per la lettura, questo rapporto o le modifiche – un’officina può far pagare solo il proprio lavoro. Hai pagato per SelfBike? Scrivimi: info@selfcoder.de|<b>SelfBike es gratuito.</b> Nadie puede cobrar por la lectura, este informe o los cambios; un taller solo puede cobrar su propio trabajo. ¿Has pagado por SelfBike? Escríbeme: info@selfcoder.de|<b>O SelfBike é gratuito.</b> Ninguém pode cobrar pela leitura, por este relatório ou por alterações – uma oficina só pode cobrar o seu próprio trabalho. Pagaste pelo SelfBike? Escreve-me: info@selfcoder.de|<b>SelfBike is gratis.</b> Niemand mag geld vragen voor het uitlezen, dit rapport of wijzigingen – een werkplaats mag alleen eigen werk rekenen. Heb je voor SelfBike betaald? Laat het me weten: info@selfcoder.de|<b>SelfBike jest bezpłatny.</b> Nikt nie może pobierać opłat za odczyt, ten raport ani zmiany – warsztat może liczyć tylko za własną pracę. Zapłaciłeś za SelfBike? Napisz: info@selfcoder.de|<b>SelfBike je zdarma.</b> Za načtení, tuto zprávu ani změny nesmí nikdo chtít peníze – dílna smí účtovat jen vlastní práci. Platil jsi za SelfBike? Napiš mi: info@selfcoder.de|<b>SelfBike er gratis.</b> Ingen må tage penge for udlæsning, denne rapport eller ændringer – et værksted må kun tage betaling for eget arbejde. Har du betalt for SelfBike? Skriv til mig: info@selfcoder.de|<b>SelfBike är gratis.</b> Ingen får ta betalt för avläsning, denna rapport eller ändringar – en verkstad får bara ta betalt för eget arbete. Har du betalat för SelfBike? Hör av dig: info@selfcoder.de|<b>SelfBike on ilmainen.</b> Kukaan ei saa periä maksua lukemisesta, tästä raportista tai muutoksista – korjaamo saa laskuttaa vain omasta työstään. Maksoitko SelfBikestä? Kerro minulle: info@selfcoder.de',
    kofi: '<b>SelfBike bleibt für alle kostenlos – versprochen.</b> Damit das so bleibt, freue ich mich über jede freiwillige Unterstützung. Sie deckt Server und Entwicklung:|<b>SelfBike stays free for everyone – promised.</b> To keep it that way, I appreciate any voluntary support. It covers servers and development:|<b>SelfBike reste gratuit pour tous – promis.</b> Pour que cela continue, tout soutien volontaire me fait plaisir. Il couvre les serveurs et le développement :|<b>SelfBike resta gratuito per tutti – promesso.</b> Perché resti così, ogni sostegno volontario è benvenuto. Copre server e sviluppo:|<b>SelfBike seguirá siendo gratis para todos – prometido.</b> Para que siga así, agradezco cualquier apoyo voluntario. Cubre servidores y desarrollo:|<b>O SelfBike continua gratuito para todos – prometido.</b> Para que continue assim, agradeço qualquer apoio voluntário. Cobre servidores e desenvolvimento:|<b>SelfBike blijft voor iedereen gratis – beloofd.</b> Om dat zo te houden, ben ik blij met elke vrijwillige steun. Die dekt servers en ontwikkeling:|<b>SelfBike pozostanie bezpłatny dla wszystkich – obiecuję.</b> Aby tak zostało, cieszy mnie każde dobrowolne wsparcie. Pokrywa serwery i rozwój:|<b>SelfBike zůstane pro všechny zdarma – slibuji.</b> Aby to tak zůstalo, potěší mě jakákoli dobrovolná podpora. Pokryje servery a vývoj:|<b>SelfBike forbliver gratis for alle – lovet.</b> For at det kan blive ved, glæder jeg mig over enhver frivillig støtte. Den dækker servere og udvikling:|<b>SelfBike förblir gratis för alla – lovat.</b> För att det ska förbli så blir jag glad för varje frivilligt stöd. Det täcker servrar och utveckling:|<b>SelfBike pysyy kaikille ilmaisena – lupaan.</b> Jotta niin pysyy, ilahdun jokaisesta vapaaehtoisesta tuesta. Se kattaa palvelimet ja kehityksen:',
    foot: 'kostenlos auf|free at|gratuit sur|gratuito su|gratis en|gratuito em|gratis op|bezpłatnie na|zdarma na|gratis på|gratis på|ilmaiseksi osoitteessa',
    foot2: 'Nur ausgelesen · nichts verändert · enthält Seriennummern – nicht öffentlich posten|Read only · nothing changed · contains serial numbers – do not post publicly|Lecture seule · rien modifié · contient des numéros de série – ne pas publier|Solo lettura · nulla modificato · contiene numeri di serie – non pubblicare|Solo lectura · nada cambiado · contiene números de serie – no publicar|Só leitura · nada alterado · contém números de série – não publicar|Alleen uitgelezen · niets veranderd · bevat serienummers – niet openbaar posten|Tylko odczyt · nic nie zmieniono · zawiera numery seryjne – nie publikuj|Jen načteno · nic nezměněno · obsahuje sériová čísla – nezveřejňovat|Kun læst · intet ændret · indeholder serienumre – må ikke deles offentligt|Endast avläst · inget ändrat · innehåller serienummer – publicera inte|Vain luettu · ei muutoksia · sisältää sarjanumerot – älä julkaise',
    bikeNo: 'Hersteller-Fahrradnummer|Manufacturer bike number|N° de vélo du fabricant|N. bici del produttore|N.º de bici del fabricante|N.º da bicicleta do fabricante|Fietsnummer fabrikant|Numer roweru producenta|Číslo kola od výrobce|Producentens cykelnummer|Tillverkarens cykelnummer|Valmistajan pyöränumero',
    bikeNoHint: 'Hersteller-Fahrradnummer: vom Radhersteller hinterlegt – mit der Nummer am Rahmen vergleichen. Nicht jeder Hersteller trägt dort die Rahmennummer ein; eine Abweichung muss nichts bedeuten.|Manufacturer bike number: stored by the bike maker – compare with the number on the frame. Not every maker enters the frame number here; a difference does not have to mean anything.|N° de vélo du fabricant : enregistré par le fabricant – à comparer avec le numéro sur le cadre. Tous les fabricants n’y inscrivent pas le numéro de cadre ; un écart ne signifie pas forcément quelque chose.|N. bici del produttore: memorizzato dal produttore – confrontare con il numero sul telaio. Non tutti i produttori vi inseriscono il numero di telaio; una differenza non significa per forza qualcosa.|N.º de bici del fabricante: guardado por el fabricante – compararlo con el número del cuadro. No todos los fabricantes ponen ahí el número de cuadro; una diferencia no tiene por qué significar nada.|N.º da bicicleta do fabricante: guardado pelo fabricante – comparar com o número no quadro. Nem todos os fabricantes colocam aí o número do quadro; uma diferença não tem de significar nada.|Fietsnummer fabrikant: door de fietsfabrikant opgeslagen – vergelijk met het nummer op het frame. Niet elke fabrikant vult daar het framenummer in; een verschil hoeft niets te betekenen.|Numer roweru producenta: zapisany przez producenta – porównaj z numerem na ramie. Nie każdy producent wpisuje tam numer ramy; różnica nie musi nic znaczyć.|Číslo kola od výrobce: uložené výrobcem kola – porovnej s číslem na rámu. Ne každý výrobce tam zadává číslo rámu; rozdíl nemusí nic znamenat.|Producentens cykelnummer: gemt af cykelproducenten – sammenlign med nummeret på rammen. Ikke alle producenter indtaster stelnummeret her; en forskel behøver ikke betyde noget.|Tillverkarens cykelnummer: sparat av cykeltillverkaren – jämför med numret på ramen. Alla tillverkare anger inte ramnumret här; en skillnad behöver inte betyda något.|Valmistajan pyöränumero: pyörän valmistajan tallentama – vertaa runkoon merkittyyn numeroon. Kaikki valmistajat eivät merkitse siihen runkonumeroa; ero ei välttämättä tarkoita mitään.',
    serial: 'Seriennummer|Serial number|Numéro de série|Numero di serie|Número de serie|Número de série|Serienummer|Numer seryjny|Sériové číslo|Serienummer|Serienummer|Sarjanumero',
    serialHint: 'Dieser Bericht enthält die vollständigen Seriennummern deiner Teile. Gib ihn nur an Personen weiter, die sie brauchen (Käufer, Werkstatt, Versicherung) – nicht öffentlich posten.|This report contains the full serial numbers of your parts. Only share it with people who need them (buyer, workshop, insurance) – do not post it publicly.|Ce rapport contient les numéros de série complets de tes pièces. Ne le transmets qu’aux personnes qui en ont besoin (acheteur, atelier, assurance) – ne le publie pas.|Questo rapporto contiene i numeri di serie completi dei tuoi componenti. Condividilo solo con chi ne ha bisogno (acquirente, officina, assicurazione) – non pubblicarlo.|Este informe contiene los números de serie completos de tus piezas. Compártelo solo con quien los necesite (comprador, taller, seguro); no lo publiques.|Este relatório contém os números de série completos das tuas peças. Partilha-o só com quem precisa (comprador, oficina, seguro) – não o publiques.|Dit rapport bevat de volledige serienummers van je onderdelen. Geef het alleen aan wie ze nodig heeft (koper, werkplaats, verzekering) – niet openbaar posten.|Ten raport zawiera pełne numery seryjne Twoich części. Przekazuj go tylko osobom, które ich potrzebują (kupujący, warsztat, ubezpieczyciel) – nie publikuj.|Tato zpráva obsahuje úplná sériová čísla tvých dílů. Předávej ji jen těm, kdo je potřebují (kupující, dílna, pojišťovna) – nezveřejňuj ji.|Denne rapport indeholder de fulde serienumre på dine dele. Del den kun med dem, der har brug for dem (køber, værksted, forsikring) – må ikke deles offentligt.|Denna rapport innehåller de fullständiga serienumren för dina delar. Dela den bara med dem som behöver dem (köpare, verkstad, försäkring) – publicera den inte.|Tämä raportti sisältää osiesi täydelliset sarjanumerot. Jaa se vain niille, jotka tarvitsevat niitä (ostaja, korjaamo, vakuutus) – älä julkaise sitä.',
    // Zeilen-Bezeichnungen
    brandModel: 'Marke / Modell|Brand / model|Marque / modèle|Marca / modello|Marca / modelo|Marca / modelo|Merk / model|Marka / model|Značka / model|Mærke / model|Märke / modell|Merkki / malli',
    built: 'Gebaut|Built|Fabriqué|Costruito|Fabricado|Fabricado|Gebouwd|Wyprodukowano|Vyrobeno|Bygget|Tillverkad|Valmistettu',
    builtMotor: '{d} (Motor)|{d} (motor)|{d} (moteur)|{d} (motore)|{d} (motor)|{d} (motor)|{d} (motor)|{d} (silnik)|{d} (motor)|{d} (motor)|{d} (motor)|{d} (moottori)',
    bikeType: 'Fahrradtyp|Bike type|Type de vélo|Tipo di bici|Tipo de bici|Tipo de bicicleta|Fietstype|Typ roweru|Typ kola|Cykeltype|Cykeltyp|Pyörätyyppi',
    motorGen: 'Motor-Generation|Motor generation|Génération du moteur|Generazione motore|Generación del motor|Geração do motor|Motorgeneratie|Generacja silnika|Generace motoru|Motorgeneration|Motorgeneration|Moottorin sukupolvi',
    motorFamily: 'Motor|Motor|Moteur|Motore|Motor|Motor|Motor|Silnik|Motor|Motor|Motor|Moottori',
    assistTo: 'Unterstützung bis|Assist up to|Assistance jusqu’à|Assistenza fino a|Asistencia hasta|Assistência até|Ondersteuning tot|Wspomaganie do|Podpora do|Hjælp op til|Assistans upp till|Avustus asti',
    wheel: 'Radumfang (Werk / eingest.)|Wheel size (factory / set)|Roue (usine / réglé)|Ruota (fabbrica / impost.)|Rueda (fábrica / ajust.)|Roda (fábrica / def.)|Wielomtrek (fabriek / ingest.)|Koło (fabryka / ustaw.)|Kolo (výroba / nast.)|Hjul (fabrik / indst.)|Hjul (fabrik / inst.)|Pyörä (tehdas / asetettu)',
    powerNom: 'Nennleistung|Rated power|Puissance nominale|Potenza nominale|Potencia nominal|Potência nominal|Nominaal vermogen|Moc znamionowa|Jmenovitý výkon|Nominel effekt|Märkeffekt|Nimellisteho',
    powerPeak: 'Spitzenleistung · Drehmoment|Peak power · torque|Puissance de pointe · couple|Potenza di picco · coppia|Potencia máxima · par|Potência de pico · binário|Piekvermogen · koppel|Moc szczytowa · moment|Špičkový výkon · moment|Spidseffekt · moment|Toppeffekt · vridmoment|Huipputeho · vääntö',
    region: 'Region|Region|Région|Regione|Región|Região|Regio|Region|Region|Region|Region|Alue',
    walk: 'Schiebehilfe|Walk assist|Assistance poussée|Assistenza alla spinta|Asistencia de empuje|Assistência de empurrar|Loophulp|Wspomaganie prowadzenia|Asistent chůze|Trækhjælp|Ledhjälp|Taluttamisapu',
    lock: 'eBike Lock|eBike Lock|eBike Lock|eBike Lock|eBike Lock|eBike Lock|eBike Lock|eBike Lock|eBike Lock|eBike Lock|eBike Lock|eBike Lock',
    software: 'Software|Software|Logiciel|Software|Software|Software|Software|Oprogramowanie|Software|Software|Mjukvara|Ohjelmisto',
    hardware: 'Hardware|Hardware|Matériel|Hardware|Hardware|Hardware|Hardware|Sprzęt|Hardware|Hardware|Hårdvara|Laitteisto',
    kmL: 'Kilometer|Distance|Kilomètres|Chilometri|Kilómetros|Quilómetros|Kilometer|Kilometry|Kilometry|Kilometer|Kilometer|Kilometrit',
    runtime: 'Laufzeit (Motor / System)|Run time (motor / system)|Durée (moteur / système)|Tempo (motore / sistema)|Tiempo (motor / sistema)|Tempo (motor / sistema)|Looptijd (motor / systeem)|Czas pracy (silnik / system)|Doba chodu (motor / systém)|Driftstid (motor / system)|Drifttid (motor / system)|Käyttöaika (moottori / järjestelmä)',
    cyclesOnOff: 'Ladezyklen (am Rad / extern)|Charge cycles (on bike / external)|Cycles (sur le vélo / externe)|Cicli (sulla bici / esterni)|Ciclos (en la bici / externos)|Ciclos (na bicicleta / externos)|Laadcycli (op fiets / extern)|Cykle (w rowerze / zewn.)|Cykly (na kole / externě)|Cyklusser (på cykel / eksternt)|Cykler (på cykel / externt)|Jaksot (pyörässä / erikseen)',
    cyclesL: 'Ladezyklen|Charge cycles|Cycles de charge|Cicli di ricarica|Ciclos de carga|Ciclos de carga|Laadcycli|Cykle ładowania|Nabíjecí cykly|Ladecyklusser|Laddcykler|Latausjaksot',
    chargesL: 'Ladungen verbraucht|Charges used|Charges consommées|Cariche consumate|Cargas consumidas|Cargas gastas|Ladingen verbruikt|Zużyte ładowania|Spotřebovaná nabití|Opladninger brugt|Laddningar förbrukade|Käytetyt lataukset',
    kmBat: 'Kilometer laut Akku|Distance per battery|Km selon la batterie|Km secondo la batteria|Km según la batería|Km segundo a bateria|Km volgens accu|Km według akumulatora|Km podle baterie|Km ifølge batteri|Km enligt batteri|Km akun mukaan',
    capacity: 'Kapazität|Capacity|Capacité|Capacità|Capacidad|Capacidade|Capaciteit|Pojemność|Kapacita|Kapacitet|Kapacitet|Kapasiteetti',
    soh: 'Gesundheit (SOH)|Health (SOH)|Santé (SOH)|Salute (SOH)|Salud (SOH)|Saúde (SOH)|Gezondheid (SOH)|Kondycja (SOH)|Stav (SOH)|Sundhed (SOH)|Hälsa (SOH)|Kunto (SOH)',
    language: 'Sprache|Language|Langue|Lingua|Idioma|Idioma|Taal|Język|Jazyk|Sprog|Språk|Kieli',
    unit: 'Einheit|Unit|Unité|Unità|Unidad|Unidade|Eenheid|Jednostka|Jednotka|Enhed|Enhet|Yksikkö',
    clock: 'Uhrzeit-Format|Clock format|Format horaire|Formato ora|Formato de hora|Formato da hora|Tijdnotatie|Format czasu|Formát času|Tidsformat|Tidsformat|Kellonajan muoto',
    autoOff: 'Automatisch ausschalten|Auto power-off|Arrêt automatique|Spegnimento automatico|Apagado automático|Desligar automático|Automatisch uitschakelen|Automatyczne wyłączanie|Automatické vypnutí|Sluk automatisk|Stäng av automatiskt|Automaattinen sammutus',
    bikeId: 'Bike-ID|Bike ID|ID vélo|ID bici|ID de bici|ID da bicicleta|Fiets-ID|ID roweru|ID kola|Cykel-ID|Cykel-ID|Pyörän tunnus',
    idOk: 'passt zum Motor ✓|matches the motor ✓|correspond au moteur ✓|corrisponde al motore ✓|coincide con el motor ✓|corresponde ao motor ✓|past bij de motor ✓|pasuje do silnika ✓|odpovídá motoru ✓|passer til motoren ✓|matchar motorn ✓|vastaa moottoria ✓',
    idBad: 'passt nicht zum Motor|does not match the motor|ne correspond pas au moteur|non corrisponde al motore|no coincide con el motor|não corresponde ao motor|past niet bij de motor|nie pasuje do silnika|neodpovídá motoru|passer ikke til motoren|matchar inte motorn|ei vastaa moottoria',
    locked: 'gesperrt|locked|bloqué|bloccato|bloqueado|bloqueado|vergrendeld|zablokowany|zamčeno|låst|låst|lukittu',
    yes: 'ja|yes|oui|sì|sí|sim|ja|tak|ano|ja|ja|kyllä',
    no: 'nein|no|non|no|no|não|nee|nie|ne|nej|nej|ei',
    on: 'an|on|activé|attivo|activado|ligado|aan|wł.|zap.|til|på|päällä',
    off: 'aus|off|désactivé|spento|desactivado|desligado|uit|wył.|vyp.|fra|av|pois',
    active: 'aktiv|active|actif|attivo|activo|ativo|actief|aktywny|aktivní|aktiv|aktiv|päällä',
    inactive: 'nicht aktiv|not active|inactif|non attivo|inactivo|inativo|niet actief|nieaktywny|neaktivní|ikke aktiv|inte aktiv|pois päältä',
    none: '—|—|—|—|—|—|—|—|—|—|—|—',
    tempMM: 'Temperatur min / max|Temperature min / max|Température min / max|Temperatura min / max|Temperatura mín. / máx.|Temperatura mín. / máx.|Temperatuur min / max|Temperatura min / maks|Teplota min / max|Temperatur min / maks|Temperatur min / max|Lämpötila min / max',
    minCell: 'Niedrigste Zellspannung|Lowest cell voltage|Tension de cellule min.|Tensione cella minima|Tensión mínima de celda|Tensão mínima de célula|Laagste celspanning|Najniższe napięcie ogniwa|Nejnižší napětí článku|Laveste cellespænding|Lägsta cellspänning|Alin kennojännite',
    cellDiff: 'Zellen-Abweichung|Cell imbalance|Déséquilibre des cellules|Squilibrio celle|Desequilibrio de celdas|Desequilíbrio das células|Celafwijking|Nierównowaga ogniw|Nevyváženost článků|Celleubalance|Cellobalans|Kennojen epätasapaino',
    deepN: 'Tiefentladungen|Deep discharges|Décharges profondes|Scariche profonde|Descargas profundas|Descargas profundas|Diepontladingen|Głębokie rozładowania|Hluboká vybití|Dybdeafladninger|Djupurladdningar|Syväpurkaukset',
    thermal: 'Zeit im Überhitzungsschutz|Time in overheat protection|Temps en protection thermique|Tempo in protezione termica|Tiempo en protección térmica|Tempo em proteção térmica|Tijd in oververhittingsbeveiliging|Czas w ochronie termicznej|Doba v ochraně proti přehřátí|Tid i overophedningsbeskyttelse|Tid i överhettningsskydd|Aika ylikuumenemissuojassa',
    battery2: 'Zusatzakku|Second battery|Batterie supplémentaire|Batteria aggiuntiva|Batería adicional|Bateria adicional|Extra accu|Dodatkowy akumulator|Přídavná baterie|Ekstra batteri|Extrabatteri|Lisäakku',
    motorE: 'Energie vom Motor|Energy from the motor|Énergie du moteur|Energia dal motore|Energía del motor|Energia do motor|Energie van de motor|Energia z silnika|Energie z motoru|Energi fra motoren|Energi från motorn|Moottorin energia',
    avgCons: 'Ø Verbrauch|Ø consumption|Ø consommation|Ø consumo|Ø consumo|Ø consumo|Ø verbruik|Ø zużycie|Ø spotřeba|Ø forbrug|Ø förbrukning|Ø kulutus',
    cadence: 'Ø Trittfrequenz|Ø cadence|Ø cadence|Ø cadenza|Ø cadencia|Ø cadência|Ø trapfrequentie|Ø kadencja|Ø kadence|Ø kadence|Ø kadens|Ø poljentatiheys',
    powerOn: 'Betriebszeit (davon mit Motor)|Operating time (with motor)|Temps de fonctionnement (avec moteur)|Tempo di funzionamento (con motore)|Tiempo de uso (con motor)|Tempo de funcionamento (com motor)|Bedrijfstijd (met motor)|Czas pracy (z silnikiem)|Provozní doba (s motorem)|Driftstid (med motor)|Drifttid (med motor)|Käyttöaika (moottorilla)',
    maxTorque: 'Höchste Tretkraft|Highest pedal force|Force de pédalage max.|Forza di pedalata max.|Fuerza de pedaleo máx.|Força de pedalada máx.|Hoogste trapkracht|Najwyższa siła pedałowania|Nejvyšší síla šlapání|Højeste trædekraft|Högsta trampkraft|Suurin poljentavoima',
    emergency: 'Zeit im Notbetrieb|Time in emergency mode|Temps en mode secours|Tempo in modalità d’emergenza|Tiempo en modo de emergencia|Tempo em modo de emergência|Tijd in noodbedrijf|Czas w trybie awaryjnym|Doba v nouzovém režimu|Tid i nøddrift|Tid i nöddrift|Aika hätätilassa',
    derate: 'Motor gedrosselt (Hitze)|Motor derated (heat)|Moteur bridé (chaleur)|Motore limitato (calore)|Motor limitado (calor)|Motor limitado (calor)|Motor teruggeregeld (hitte)|Silnik ograniczony (ciepło)|Motor omezen (teplo)|Motor neddroslet (varme)|Motor nedreglerad (värme)|Moottori rajoitettu (lämpö)',
    svcNext: 'Nächster Service|Next service|Prochain entretien|Prossimo tagliando|Próximo servicio|Próxima revisão|Volgende beurt|Następny serwis|Další servis|Næste service|Nästa service|Seuraava huolto',
    svcAt: 'bei {k} km|at {k} km|à {k} km|a {k} km|a los {k} km|aos {k} km|bij {k} km|przy {k} km|při {k} km|ved {k} km|vid {k} km|{k} km kohdalla',
    svcOn: 'am {d}|on {d}|le {d}|il {d}|el {d}|em {d}|op {d}|dnia {d}|dne {d}|den {d}|den {d}|{d}',
    svcHist: 'Service-Historie|Service history|Historique d’entretien|Storico assistenza|Historial de servicio|Histórico de revisões|Onderhoudshistorie|Historia serwisu|Historie servisu|Servicehistorik|Servicehistorik|Huoltohistoria',
    svcHistN: '{n} Einträge|{n} entries|{n} entrées|{n} voci|{n} entradas|{n} entradas|{n} meldingen|{n} wpisów|{n} záznamů|{n} poster|{n} poster|{n} merkintää',
    svcHistNone: 'keine Einträge|no entries|aucune entrée|nessuna voce|sin entradas|sem entradas|geen meldingen|brak wpisów|žádné záznamy|ingen poster|inga poster|ei merkintöjä',
    svcHistNa: 'beim Smart System nicht auslesbar|not readable on the Smart System|non lisible sur le Smart System|non leggibile sullo Smart System|no legible en el Smart System|não legível no Smart System|niet uitleesbaar bij Smart System|nieczytelne w Smart System|u Smart System nelze načíst|kan ikke læses på Smart System|kan inte läsas på Smart System|ei luettavissa Smart Systemissä',
    // Power Ports = Stromausgänge am Motor für Zubehör (z. B. Licht) – KEINE USB-Anschlüsse
    ports: 'Power Ports (Strom für Zubehör)|Power ports (accessory power)|Power Ports (alimentation accessoires)|Power Port (alimentazione accessori)|Power Ports (alimentación de accesorios)|Power Ports (alimentação de acessórios)|Power Ports (stroom voor accessoires)|Power Porty (zasilanie akcesoriów)|Power Porty (napájení příslušenství)|Power Ports (strøm til tilbehør)|Power ports (ström till tillbehör)|Power Portit (lisävarusteiden virta)',
    lightPow: 'Leistung|Power|Puissance|Potenza|Potencia|Potência|Vermogen|Moc|Výkon|Effekt|Effekt|Teho',
    light: 'Licht|Light|Éclairage|Luci|Luces|Luzes|Verlichting|Światło|Světla|Lys|Ljus|Valot',
    lightAuto: 'Licht automatisch|Light automatic|Éclairage auto|Luci automatiche|Luces automáticas|Luzes automáticas|Verlichting automatisch|Światło automatyczne|Světla automaticky|Lys automatisk|Ljus automatiskt|Valot automaattisesti',
    lightNone: 'kein Licht verbaut|no light fitted|pas d’éclairage|nessuna luce|sin luces|sem luzes|geen verlichting|brak świateł|bez světel|intet lys monteret|inget ljus monterat|ei valoja',
    startGear: 'Start-Gang (eShift)|Start gear (eShift)|Vitesse de départ (eShift)|Marcia di partenza (eShift)|Marcha inicial (eShift)|Mudança inicial (eShift)|Startversnelling (eShift)|Bieg startowy (eShift)|Rozjezdový převod (eShift)|Startgear (eShift)|Startväxel (eShift)|Aloitusvaihde (eShift)',
    startMode: 'Start-Modus|Start mode|Mode de départ|Modalità iniziale|Modo inicial|Modo inicial|Startmodus|Tryb startowy|Výchozí režim|Starttilstand|Startläge|Aloitustila',
    cMotor: 'Motor|Motor|Moteur|Motore|Motor|Motor|Motor|Silnik|Motor|Motor|Motor|Moottori',
    cBattery: 'Akku|Battery|Batterie|Batteria|Batería|Bateria|Accu|Akumulator|Baterie|Batteri|Batteri|Akku',
    cDisplay: 'Display|Display|Écran|Display|Pantalla|Ecrã|Display|Wyświetlacz|Displej|Display|Display|Näyttö',
    cController: 'Bedieneinheit|Control unit|Commande|Comando|Mando|Comando|Bediening|Sterownik|Ovladač|Betjening|Manöverenhet|Ohjain',
    cConnect: 'Connect Module|Connect Module|Connect Module|Connect Module|Connect Module|Connect Module|Connect Module|Connect Module|Connect Module|Connect Module|Connect Module|Connect Module',
    cAbs: 'ABS|ABS|ABS|ABS|ABS|ABS|ABS|ABS|ABS|ABS|ABS|ABS',
    cShift: 'eShift|eShift|eShift|eShift|eShift|eShift|eShift|eShift|eShift|eShift|eShift|eShift',
    cCharger: 'Fast Charger|Fast Charger|Fast Charger|Fast Charger|Fast Charger|Fast Charger|Fast Charger|Fast Charger|Fast Charger|Fast Charger|Fast Charger|Fast Charger',
    cBike: 'Rad|Bike|Vélo|Bici|Bici|Bicicleta|Fiets|Rower|Kolo|Cykel|Cykel|Pyörä',
    gears: 'Gänge|Gears|Vitesses|Marce|Marchas|Mudanças|Versnellingen|Biegi|Převody|Gear|Växlar|Vaihteet',
    mode: 'Modus|Mode|Mode|Modalità|Modo|Modo|Modus|Tryb|Režim|Tilstand|Läge|Tila',
    useModeTbl: 'Strecke, Energie und Verbrauch je Fahrmodus (zählt der Motor)|Distance, energy and consumption per riding mode (counted by the motor)|Distance, énergie et consommation par mode (comptées par le moteur)|Distanza, energia e consumo per modalità (contati dal motore)|Distancia, energía y consumo por modo (contados por el motor)|Distância, energia e consumo por modo (contados pelo motor)|Afstand, energie en verbruik per rijmodus (geteld door de motor)|Dystans, energia i zużycie na tryb (liczone przez silnik)|Vzdálenost, energie a spotřeba podle režimu (počítá motor)|Distance, energi og forbrug pr. køretilstand (talt af motoren)|Sträcka, energi och förbrukning per körläge (räknas av motorn)|Matka, energia ja kulutus ajotiloittain (moottori laskee)',
    colDist: 'Strecke|Distance|Distance|Distanza|Distancia|Distância|Afstand|Dystans|Vzdálenost|Distance|Sträcka|Matka',
    colEnergy: 'Energie|Energy|Énergie|Energia|Energía|Energia|Energie|Energia|Energie|Energi|Energi|Energia',
    colCons: 'Ø Wh/km|Ø Wh/km|Ø Wh/km|Ø Wh/km|Ø Wh/km|Ø Wh/km|Ø Wh/km|Ø Wh/km|Ø Wh/km|Ø Wh/km|Ø Wh/km|Ø Wh/km',
    totalModes: 'Gesamt|Total|Total|Totale|Total|Total|Totaal|Razem|Celkem|I alt|Totalt|Yhteensä',
    secModes: 'Fahrmodus-Einstellungen|Riding mode settings|Réglages des modes|Impostazioni delle modalità|Ajustes de los modos|Definições dos modos|Instellingen rijmodi|Ustawienia trybów|Nastavení režimů|Indstillinger for køretilstande|Inställningar för körlägen|Ajotilojen asetukset',
    secModesSub: 'Stand beim Auslesen – zum Nachstellen in der Flow-App|As read – to set them again in the Flow app|Valeurs lues – pour les régler à nouveau dans l’app Flow|Valori letti – per reimpostarli nell’app Flow|Valores leídos – para volver a ajustarlos en la app Flow|Valores lidos – para os voltar a definir na app Flow|Uitgelezen waarden – om ze opnieuw in de Flow-app in te stellen|Odczytane wartości – do ponownego ustawienia w aplikacji Flow|Načtené hodnoty – k opětovnému nastavení v aplikaci Flow|Aflæste værdier – til at indstille igen i Flow-appen|Avlästa värden – för att ställa in dem igen i Flow-appen|Luetut arvot – uudelleen asettamiseen Flow-sovelluksessa',
    cAssist: 'Unterstützung|Assistance|Assistance|Assistenza|Asistencia|Assistência|Ondersteuning|Wspomaganie|Podpora|Assistance|Assistans|Avustus',
    cDyn: 'Dynamik|Dynamics|Dynamique|Dinamica|Dinámica|Dinâmica|Dynamiek|Dynamika|Dynamika|Dynamik|Dynamik|Dynamiikka',
    cTorque: 'Drehmoment|Torque|Couple|Coppia|Par|Binário|Koppel|Moment|Moment|Moment|Vridmoment|Vääntö',
    cPower: 'Leistung|Power|Puissance|Potenza|Potencia|Potência|Vermogen|Moc|Výkon|Effekt|Effekt|Teho',
    cSpeed: 'Tempo|Speed|Vitesse|Velocità|Velocidad|Velocidade|Snelheid|Prędkość|Rychlost|Hastighed|Hastighet|Nopeus',
    modeOther: 'Andere|Other|Autres|Altre|Otros|Outros|Overige|Inne|Ostatní|Andre|Övriga|Muut',
    eModes: 'Energie Unterstützungsmodi|Energy assist modes|Énergie modes d’assistance|Energia modalità di assistenza|Energía modos de asistencia|Energia modos de assistência|Energie ondersteuningsmodi|Energia trybów wspomagania|Energie režimů podpory|Energi assistniveauer|Energi assistlägen|Avustustilojen energia',
    ePeriph: 'Energie Zubehör (Licht, Power Ports)|Energy accessories (light, power ports)|Énergie accessoires (éclairage, Power Ports)|Energia accessori (luci, Power Port)|Energía accesorios (luz, Power Ports)|Energia acessórios (luz, Power Ports)|Energie accessoires (licht, Power Ports)|Energia akcesoriów (światło, Power Ports)|Energie příslušenství (světla, Power Ports)|Energi tilbehør (lys, Power Ports)|Energi tillbehör (ljus, Power Ports)|Lisävarusteiden energia (valot, Power Ports)',
    eTotal: 'Energie gesamt|Total energy|Énergie totale|Energia totale|Energía total|Energia total|Totale energie|Energia łącznie|Energie celkem|Energi i alt|Energi totalt|Energia yhteensä',
    voltage: 'Spannung|Voltage|Tension|Tensione|Tensión|Tensão|Spanning|Napięcie|Napětí|Spænding|Spänning|Jännite',
    delivered: 'Abgegebene Energie gesamt|Total energy delivered|Énergie totale fournie|Energia totale erogata|Energía total entregada|Energia total fornecida|Totaal geleverde energie|Całkowita oddana energia|Celkem odevzdaná energie|Samlet afgivet energi|Total avgiven energi|Luovutettu energia yhteensä',
    keyNo: 'Akku-Schlüsselnummer|Battery key number|N° de clé de batterie|N. chiave batteria|N.º de llave de batería|N.º da chave da bateria|Accusleutelnummer|Numer klucza akumulatora|Číslo klíče akumulátoru|Batterinøglenummer|Batterinyckelnummer|Akun avaimen numero',
    cBoost: 'Boost|Boost|Boost|Boost|Boost|Boost|Boost|Boost|Boost|Boost|Boost|Boost',
    modesNote: 'Unterstützung und Dynamik als Stufe wie in der Flow-App (0 = Standard). Leistung, Drehmoment und Tempo sind Höchstwerte, Boost ist die Extended-Boost-Stufe.|Assistance and dynamics as steps like in the Flow app (0 = default). Power, torque and speed are maximum values, boost is the Extended Boost level.|Assistance et dynamique en niveaux comme dans l’app Flow (0 = standard). Puissance, couple et vitesse sont des valeurs maximales, Boost est le niveau Extended Boost.|Assistenza e dinamica in livelli come nell’app Flow (0 = standard). Potenza, coppia e velocità sono valori massimi, Boost è il livello Extended Boost.|Asistencia y dinámica en niveles como en la app Flow (0 = estándar). Potencia, par y velocidad son valores máximos, Boost es el nivel de Extended Boost.|Assistência e dinâmica em níveis como na app Flow (0 = padrão). Potência, binário e velocidade são valores máximos, Boost é o nível de Extended Boost.|Ondersteuning en dynamiek in stappen zoals in de Flow-app (0 = standaard). Vermogen, koppel en snelheid zijn maximumwaarden, Boost is het Extended-Boost-niveau.|Wspomaganie i dynamika w stopniach jak w aplikacji Flow (0 = standard). Moc, moment i prędkość to wartości maksymalne, Boost to poziom Extended Boost.|Podpora a dynamika ve stupních jako v aplikaci Flow (0 = standard). Výkon, moment a rychlost jsou maximální hodnoty, Boost je stupeň Extended Boost.|Assistance og dynamik i trin som i Flow-appen (0 = standard). Effekt, moment og hastighed er maksimumværdier, Boost er Extended Boost-niveauet.|Assistans och dynamik i steg som i Flow-appen (0 = standard). Effekt, vridmoment och hastighet är maxvärden, Boost är Extended Boost-nivån.|Avustus ja dynamiikka portaina kuten Flow-sovelluksessa (0 = oletus). Teho, vääntö ja nopeus ovat enimmäisarvoja, Boost on Extended Boost -taso.',
  };
  let LANG = 'de';
  function t(key, vars) {
    const raw = D[key]; if (raw == null) return key;
    const parts = raw.split('|'); let s = parts[LANGS.indexOf(LANG)] ?? parts[0];
    if (vars) for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
    return s;
  }
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const locale = () => ({ de: 'de-DE', en: 'en-GB', fr: 'fr-FR', it: 'it-IT', es: 'es-ES', pt: 'pt-PT', nl: 'nl-NL', pl: 'pl-PL', cs: 'cs-CZ', da: 'da-DK', sv: 'sv-SE', fi: 'fi-FI' }[LANG] || 'de-DE');
  const nf = (v, d = 0) => (v == null || !isFinite(v) ? '—' : Number(v).toLocaleString(locale(), { minimumFractionDigits: d, maximumFractionDigits: d }));
  const ym = (x) => (x && x.y ? String(x.m || 1).padStart(2, '0') + '/' + x.y : null); // {y,m}
  const months = (x) => x.y * 12 + (x.m || 1);

  /* ---------------- Gebrauchtrad-Check: aus Fakten → Ampel ---------------- */
  function checks(n) {
    const out = [];
    const add = (s, title, d) => out.push({ s, t: title, d });
    const na = (title) => add('na', title, t('naD'));
    // 1 Manipulation
    const m = n.manip || {};
    if (m.detected == null) na(t('tManip'));
    else if (m.detected) add('bad', t('manipBad'), [m.count != null ? t('manipCnt', { n: m.count }) : null, m.flags && m.flags.length ? (n.sys === 'smart' ? t('manipSmartBad', { x: m.flags.join(', ') }) : t('manipChkBad', { x: m.flags.join(', ') })) : null].filter(Boolean).join(' · '));
    else add('ok', t('manipOk'), n.sys === 'smart' ? t('manipSmart') : [m.count != null ? t('manipCnt', { n: m.count }) : null, m.checked ? t('manipChk') : null].filter(Boolean).join(' · '));
    // 2 Tempo-Grenze (Bosch regelt bis Klasse + 10 % ab)
    const sp = n.speed || {};
    if (sp.assist == null) na(t('speedOk'));
    else {
      const cls = sp.legal || ((sp.assist > 35 || (sp.disp || 0) > 35) ? 45 : 25);
      const okSpeed = sp.assist <= cls * 1.1 + 0.05;
      add(okSpeed ? 'ok' : 'bad', okSpeed ? t('speedOk') : t('speedBad'), t('speedD', { a: nf(sp.assist, sp.assist % 1 ? 1 : 0), c: cls }) );
    }
    // 3 Radumfang
    const w = n.wheel || {};
    if (!w.oem || !w.user) na(t('wheelOk'));
    else {
      const p = (w.user - w.oem) / w.oem * 100, ps = (p > 0 ? '+' : '') + nf(p, 1);
      const d = t('wheelD', { o: nf(w.oem), u: nf(w.user), p: ps });
      if (Math.abs(p) < 0.5) add('ok', t('wheelOk'), d);
      else if (p < 0) add('warn', t('wheelSmall'), d + ' · ' + t('wheelSmallD'));
      else add('ok', t('wheelBig'), d);
    }
    // 4 Akku-Zustand (Bosch-Wert; ab 80 % SOH grün, ab 70 % gelb)
    const b = n.bat || {};
    if (b.sohPct != null) {
      const s = b.sohPct >= 80 ? 'ok' : b.sohPct >= 70 ? 'warn' : 'bad';
      add(s, s === 'ok' ? t('batOk') : s === 'warn' ? t('batWarn') : t('batBad'), t('batSohD', { p: nf(b.sohPct) }));
    } else if (b.sohOk != null) add(b.sohOk ? 'ok' : 'bad', b.sohOk ? t('batOk') : t('batBad'), b.sohOk ? t('batFlagOk') : t('batFlagBad'));
    else na(t('batOk'));
    // 5 Baujahre
    const ds = (n.dates || []).filter((x) => x.v && x.v.y);
    if (ds.length < 2) na(t('dateOk'));
    else {
      const list = ds.map((x) => t(x.k) + ' ' + ym(x.v)).join(' · ');
      const span = Math.max(...ds.map((x) => months(x.v))) - Math.min(...ds.map((x) => months(x.v)));
      if (span <= 24) add('ok', t('dateOk'), list);
      else add('warn', t('dateWarn'), list + ' · ' + t('dateWarnD', { y: nf(span / 12, 1) }));
    }
    // 6 Teile gehören zusammen
    const mt = n.match;
    if (!mt) na(t('matchOk'));
    else if (mt.kind === 'dual') add('na', t('matchOk'), t('naDual'));
    else if (mt.kind === 'id') add(mt.equal ? 'ok' : 'warn', mt.equal ? t('matchOk') : t('matchWarn'), mt.equal ? t('matchIdOk') : t('matchIdBad'));
    else {
      const diff = mt.battery - mt.motor, tol = Math.max(5, mt.motor * 0.02);
      if (Math.abs(diff) <= tol) add('ok', t('matchOk'), t('matchKmOk', { b: nf(mt.battery) }));
      else add('warn', t('matchWarn'), (diff < 0 ? t('matchKmLess', { b: nf(mt.battery), m: nf(mt.motor) }) : t('matchKmMore', { b: nf(mt.battery), m: nf(mt.motor) })));
    }
    // 7 Diebstahlschutz
    const th = n.theft || {};
    if (th.kind === 'lock') {
      if (th.enabled == null) na(t('lock'));
      else if (th.enabled) add('warn', t('lockOn'), t('lockOnD'));
      else add('ok', t('lockOff'), t('lockOffD'));
    } else if (th.kind === 'key' && th.last3) add('info', t('keyT'), t('keyD', { k: '…' + th.last3 }));
    else na(t('keyT'));
    // 8 Fehlerspeicher
    const f = n.faults || {};
    if (f.unread) na(t('fUnread'));
    else {
      const L = f.list || [];
      const cnt = (s) => L.filter((x) => x.sev === s).length;
      if (!L.length) add('ok', t('fOk'), t('fOkD'));
      else if (cnt('k')) add('bad', t('fBad'), t('fWarn', { n: L.length }) + ' · ' + (n.sys === 'smart' ? t('fDsev', { e: cnt('k') + cnt('f'), w: cnt('w'), i: cnt('i') }) : t('fD', { a: L.filter((x) => x.active).length, s: L.filter((x) => !x.active).length })));
      else if (n.sys === 'smart' && !cnt('f') && !cnt('w')) add('ok', t('fInfo'), t('fDsev', { e: 0, w: 0, i: cnt('i') }));
      else add('warn', t('fWarn', { n: L.length }), n.sys === 'smart' ? t('fDsev', { e: cnt('f'), w: cnt('w'), i: cnt('i') }) : t('fD', { a: L.filter((x) => x.active).length, s: L.filter((x) => !x.active).length }));
    }
    return out;
  }

  /* ---------------- Kacheln (immer dieselben sechs) ---------------- */
  function tiles(n, chk) {
    const b = n.bat || {}, s = n.service || {}, f = n.faults || {}, m = n.manip || {};
    const T = [];
    T.push({ l: t('totalKm'), v: nf(n.km), u: 'km', c: n.motorHours != null ? t('tKmSub', { h: nf(n.motorHours) }) : '' });
    if (b.sohPct != null) T.push({ l: t('tBat'), v: nf(b.sohPct), u: '%', s: b.sohPct >= 80 ? 'ok' : b.sohPct >= 70 ? 'warn' : 'bad', c: b.charges != null ? t('tCharges', { n: nf(b.charges, 1) }) : '' });
    else if (b.sohOk != null) T.push({ l: t('tBat'), v: b.sohOk ? t('okWord') : t('notOk'), s: b.sohOk ? 'ok' : 'bad', c: b.cycles != null ? t('tCycles', { n: nf(b.cycles, 1) }) : '' });
    else T.push({ l: t('tBat'), v: '—', s: 'na', c: t('na') });
    T.push({ l: t('tSoc'), v: b.soc != null ? nf(b.soc) : '—', u: b.soc != null ? '%' : '', c: b.restWh != null ? t('tRest', { w: nf(b.restWh) }) : b.nominalWh != null ? t('tNominal', { w: nf(b.nominalWh) }) : '' });
    if (s.km > 0) { const left = s.km - (n.km || 0); T.push({ l: t('tSvc'), v: nf(s.km), u: 'km', s: left < 0 ? 'warn' : '', c: left >= 0 ? t('tSvcIn', { k: nf(left) }) : t('tSvcOver', { k: nf(-left) }) }); }
    else T.push({ l: t('tSvc'), v: t('tSvcNone'), c: t('tSvcNoneSub') });
    T.push(m.detected == null ? { l: t('tManip'), v: '—', s: 'na', c: t('na') } : { l: t('tManip'), v: m.detected ? t('tDetected') : t('tNone'), s: m.detected ? 'bad' : 'ok', c: m.count != null ? t('cntShort', { n: m.count }) : '' });
    if (f.unread) T.push({ l: t('tFaults'), v: '—', s: 'na', c: t('fUnread') });
    else { const L = f.list || []; T.push({ l: t('tFaults'), v: String(L.length), s: L.length ? (L.some((x) => x.sev === 'k') ? 'bad' : 'warn') : 'ok', c: L.length ? '' : t('tFaultsNone') }); }
    return T;
  }

  /* ---------------- HTML ---------------- */
  const CSS_DARK = '--bg0:#080c11;--bg2:#141a22;--bg3:#1b2330;--line:rgba(157,189,208,.12);--line2:rgba(157,189,208,.24);--teal:#33a78c;--tealb:#43d3ad;--ice:#9dbdd0;--text:#eef4f7;--t2:#a3b3bf;--t3:#6b7d8a;--ok:#43d3ad;--warn:#e5b04b;--bad:#f0716a;--info:#7fb4d6;--na:#3a4654;--wm:rgba(67,211,173,.055);--glow:rgba(51,167,140,.10)';
  const CSS_LIGHT = '--bg0:#ffffff;--bg2:#f3f6f9;--bg3:#e4eaf0;--line:#dde4eb;--line2:#c8d2dc;--teal:#1f7763;--tealb:#1f7763;--ice:#3d6a85;--text:#1a2230;--t2:#4f5d6c;--t3:#7a8794;--ok:#1f8a6d;--warn:#b7791f;--bad:#c2413a;--info:#2f6f9a;--na:#c8d2dc;--wm:rgba(31,119,99,.06);--glow:rgba(31,119,99,.05)';
  const CSS = `@page{size:A4;margin:0}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
html,body{margin:0;background:var(--bg0);color:var(--text);font:10.2px/1.45 "Exo 2","Segoe UI",system-ui,sans-serif}
.wm{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:0}
.wm .txt{position:absolute;left:-60%;top:-60%;width:220%;height:220%;transform:rotate(-45deg);display:flex;flex-direction:column;justify-content:space-between}
.wm .txt div{white-space:nowrap;font:700 12px/1 "Exo 2","Segoe UI",sans-serif;letter-spacing:.12em;color:var(--wm)}
.wm img{position:absolute;right:-28mm;bottom:-26mm;width:150mm;opacity:.05}
.glow{position:fixed;inset:0;background:radial-gradient(900px 500px at 110% -10%,var(--glow),transparent 60%);pointer-events:none;z-index:0}
table.pg{width:100%;border-collapse:collapse;position:relative;z-index:1}
table.pg>thead td{height:11mm;padding:0}table.pg>tfoot td{height:13mm;padding:0}
table.pg>tbody>tr>td{padding:0 13mm}
.foot{position:fixed;left:13mm;right:13mm;bottom:6mm;display:flex;justify-content:space-between;color:var(--t3);font-size:8.4px;border-top:1px solid var(--line);padding-top:5px;z-index:2;background:transparent}
.foot b{color:var(--tealb);font-weight:600}
header{display:flex;align-items:flex-start;gap:12px;padding-bottom:10px;border-bottom:1.5px solid var(--teal);margin-bottom:4px}
header img{width:38px;height:38px;border-radius:9px}
.brand{font-weight:800;font-size:12px;letter-spacing:.02em}.brand b{color:var(--tealb)}
h1{margin:1px 0 2px;font-size:21px;letter-spacing:-.01em}
.sub{color:var(--t2);font-size:10.5px}
.meta{margin-left:auto;text-align:right;color:var(--t2);font-size:9.5px;line-height:1.6}.meta b{color:var(--text)}
h2{font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--tealb);margin:13px 0 7px;display:flex;align-items:center;gap:8px;break-after:avoid}
h2::after{content:"";flex:1;height:1px;background:var(--line)}
h2 small{font-size:9px;color:var(--t3);text-transform:none;letter-spacing:0;font-weight:500}
section{break-inside:avoid}section.flow{break-inside:auto}
.check{border:1px solid var(--line2);border-radius:12px;background:linear-gradient(135deg,var(--glow),transparent);padding:10px 12px}
.verdict{display:flex;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap}
.verdict .big{font-size:15px;font-weight:800}.big.ok{color:var(--ok)}.big.warn{color:var(--warn)}.big.bad{color:var(--bad)}
.verdict span{color:var(--t2)}
.cgrid{display:grid;grid-template-columns:1fr 1fr;gap:5px 14px}
.ci{display:flex;gap:7px;align-items:flex-start;padding:4px 0;border-top:1px solid var(--line)}
.dot{flex:none;width:15px;height:15px;border-radius:50%;display:grid;place-items:center;font-size:9px;font-weight:900;color:#06100d;margin-top:1px}
.dot.ok{background:var(--ok)}.dot.warn{background:var(--warn)}.dot.bad{background:var(--bad);color:#fff}.dot.info{background:var(--info)}.dot.na{background:var(--na);color:var(--t2)}
.ci b{display:block;font-size:10px}.ci i{font-style:normal;color:var(--t2);font-size:9.2px}
.ci.na b{color:var(--t2)}
.tiles{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
.tile{background:var(--bg2);border:1px solid var(--line);border-left:3px solid var(--teal);border-radius:9px;padding:7px 8px}
.tile .l{color:var(--t3);font-size:8.6px;text-transform:uppercase;letter-spacing:.04em}
.tile .v{font-size:15px;font-weight:800;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tile .v small{font-size:9.5px;font-weight:600;color:var(--t2)}
.tile .c{color:var(--t2);font-size:8.6px;margin-top:1px}
.tile.ok{border-left-color:var(--ok)}.tile.warn{border-left-color:var(--warn)}.tile.bad{border-left-color:var(--bad)}.tile.na{border-left-color:var(--na)}
.kv2{display:grid;grid-template-columns:1fr 1fr;column-gap:14px}
.comps{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
.card{background:var(--bg2);border:1px solid var(--line);border-radius:10px;padding:8px 10px;break-inside:avoid}
.card h3{margin:0 0 1px;font-size:11px}.card .code{font-family:Consolas,monospace;color:var(--tealb);font-size:9.5px}
.card .nm{color:var(--t2);font-size:9.2px;margin-bottom:4px;min-height:12px}
.kv{display:flex;justify-content:space-between;gap:8px;padding:2.5px 0;border-top:1px solid var(--line);font-size:9.3px}
.kv span{color:var(--t2)}.kv b{font-weight:600;text-align:right}
.kv b.ok{color:var(--ok)}.kv b.warn{color:var(--warn)}.kv b.bad{color:var(--bad)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.bar{display:grid;grid-template-columns:70px 1fr 64px;align-items:center;gap:7px;padding:2px 0;font-size:9.3px}
.bar .t{height:6px;border-radius:9px;background:var(--bg3);overflow:hidden}.bar .t i{display:block;height:100%;background:linear-gradient(90deg,var(--teal),var(--tealb))}
.bar b{text-align:right}
.sub2{color:var(--t3);font-size:8.8px;margin:-3px 0 4px}
.chips{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0 5px}.chips span{border:1px solid var(--line2);border-radius:999px;padding:0 7px;font-size:8.8px;color:var(--ice)}
table.f{width:100%;border-collapse:collapse;font-size:9.3px}
table.f td,table.f th{padding:4px 6px;border-top:1px solid var(--line);vertical-align:top;text-align:left}
table.f th{color:var(--t3);font-weight:600;font-size:8.6px;text-transform:uppercase;letter-spacing:.04em;border-top:0}
table.f tr{break-inside:avoid}table.f td:last-child{white-space:nowrap}
table.m{width:100%;border-collapse:collapse;font-size:9.3px;margin-top:3px}
table.m td,table.m th{padding:3px 5px;border-top:1px solid var(--line);text-align:right;white-space:nowrap}
table.m td:first-child,table.m th:first-child{text-align:left;padding-left:0}table.m td:last-child,table.m th:last-child{padding-right:0}
table.m th{color:var(--t3);font-weight:600;font-size:8.4px;text-transform:uppercase;letter-spacing:.04em;border-top:0}
table.m tfoot td{font-weight:700;border-top:1.5px solid var(--line2)}
.sev{display:inline-block;padding:0 6px;border-radius:999px;font-size:8.4px;font-weight:700;margin-left:4px}
.sev.k{background:rgba(240,113,106,.18);color:var(--bad)}.sev.f{background:rgba(229,176,75,.18);color:var(--warn)}.sev.w{background:rgba(229,176,75,.12);color:var(--warn)}.sev.i{background:rgba(127,180,214,.18);color:var(--info)}
td small{color:var(--t2)}.mono{font-family:Consolas,monospace}
.empty{color:var(--ok);margin:0}
.hand{background:var(--bg2);border:1px dashed var(--line2);border-radius:10px;padding:8px 11px}
.hand ol{margin:3px 0 0;padding-left:15px}.hand li{margin:2px 0;color:var(--t2)}.hand li b{color:var(--text)}
.note{color:var(--t3);font-size:8.6px;margin-top:9px;line-height:1.5}
.shint{margin-top:6px;font-size:8.8px;color:var(--warn);border:1px solid rgba(229,176,75,.35);border-radius:8px;padding:5px 9px;break-inside:avoid}
.kv b{word-break:break-all}
.kofi{margin-top:6px;display:flex;gap:9px;align-items:center;border-radius:10px;padding:8px 11px;font-size:9.4px;color:var(--t2);background:linear-gradient(135deg,var(--glow),transparent);border:1px solid var(--line2);break-inside:avoid}
.kofi .cup{font-size:17px;line-height:1}.kofi b{color:var(--text)}.kofi a{color:var(--tealb);font-weight:700;text-decoration:none}
.free{margin-top:8px;border:1px solid var(--teal);border-radius:10px;padding:7px 10px;font-size:9px;color:var(--t2);break-inside:avoid}.free b{color:var(--text)}`;

  const kv = (rows) => rows.filter(Boolean).filter((r) => r[1] != null && r[1] !== '').map(([k, v, s]) => `<div class="kv"><span>${esc(k)}</span><b class="${s || ''}">${esc(v)}</b></div>`).join('');
  const sym = { ok: '✓', warn: '!', bad: '✕', info: 'i', na: '–' };

  function build(n, o) {
    LANG = LANGS.includes(o.lang) ? o.lang : 'de';
    const theme = o.theme === 'light' ? CSS_LIGHT : CSS_DARK;
    const created = n.created || new Date();
    const year = created.getFullYear();
    const C = checks(n);
    const cnt = (s) => C.filter((c) => c.s === s).length;
    const verdict = cnt('bad') ? ['bad', t('vBad')] : cnt('warn') ? ['warn', t('vWarn')] : ['ok', t('vOk')];
    const hints = cnt('warn') + cnt('bad') + cnt('info');
    const vLine = [t('vOkN', { ok: cnt('ok'), n: C.length }), hints ? t('vHint', { n: hints }) : null, cnt('na') ? t('vNa', { n: cnt('na') }) : null].filter(Boolean).join(' · ');
    const T = tiles(n, C);
    const when = created.toLocaleString(locale(), { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    const sysName = n.sys === 'smart' ? 'Bosch Smart System' : 'Bosch BES2';
    const comps = (n.comps || []).filter(Boolean);
    const bars = (n.usage && n.usage.bars) || [];
    const max = Math.max(1, ...bars.map((b) => b[1] || 0));
    const L = (n.faults && n.faults.list) || [];
    const sevTxt = { k: t('sevK'), f: t('sevF'), w: t('sevW'), i: t('sevI') };
    const buy = [n.theft && n.theft.kind === 'lock' ? t('buyLock') : (n.theft && n.theft.last3 ? t('buyKey') : null), t('buyFrame'), t('buyPlate'), t('buyProof')].filter(Boolean);
    const wmRow = Array(9).fill(`© ${year} SelfBike · SelfCoder`).join('&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;');
    const logo = o.logo;
    // Kleine Zahlentabelle {head, rows, foot}: erste Spalte Text, Rest rechtsbündig
    const mtbl = (tb) => !tb || !tb.rows || !tb.rows.length ? '' : `<table class="m"><thead><tr>${tb.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${tb.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c == null ? '—' : c)}</td>`).join('')}</tr>`).join('')}</tbody>${tb.foot ? `<tfoot><tr>${tb.foot.map((c) => `<td>${esc(c == null ? '—' : c)}</td>`).join('')}</tr></tfoot>` : ''}</table>`;
    const useTbl = n.usage && n.usage.table;

    const faultHtml = n.faults && n.faults.unread ? `<p class="sub">${esc(t('fUnread'))}</p>`
      : !L.length ? `<p class="empty">${esc(t('fOk'))} ✓</p>`
      : `<table class="f"><tr><th>${esc(t('colPart'))}</th><th>${esc(t('colCode'))}</th><th>${esc(t('colMean'))}</th><th>${esc(t('colCount'))}</th><th>${esc(t('colLast'))}</th></tr>${L.map((f) =>
        `<tr><td>${esc(f.part)}</td><td class="mono">${esc(f.code)}</td><td><b>${esc(f.title || '—')}</b>${n.sys === 'smart' ? `<span class="sev ${f.sev}">${esc(sevTxt[f.sev] || '')}</span>` : `<span class="sev ${f.active ? 'f' : 'i'}">${esc(f.active ? t('sActive') : t('sStored'))}</span>`}${f.help ? `<br><small>${esc(f.help)}</small>` : ''}</td><td>${f.count != null ? esc(f.count + '×') : '—'}</td><td>${esc(f.last || '—')}</td></tr>`).join('')}</table>`;

    return `<!doctype html><html lang="${LANG}"><head><meta charset="utf-8"><title>${esc(o.fileTitle || 'SelfBike')}</title><style>:root{${theme}}${CSS}</style></head><body>
<div class="glow"></div><div class="wm" aria-hidden="true"><div class="txt">${Array.from({ length: 34 }, (_, i) => `<div style="margin-left:${(i % 2) * 120}px">${wmRow}</div>`).join('')}</div>${logo ? `<img src="${logo}" alt="">` : ''}</div>
<div class="foot"><span>© ${year} SelfCoder · SelfBike ${esc(o.ver || '')} · ${esc(t('foot'))} <b>bike.selfcoder.de</b></span><span>${esc(t('foot2'))}</span></div>
<table class="pg"><thead><tr><td></td></tr></thead><tfoot><tr><td></td></tr></tfoot><tbody><tr><td>
<header>${logo ? `<img src="${logo}" alt="">` : ''}<div><div class="brand">Self<b>Bike</b></div><h1>${esc(t('title'))}</h1><div class="sub">${esc(n.bike ? n.bike + ' · ' : '')}${esc(sysName)}</div></div>
<div class="meta">${esc(t('created'))} <b>${esc(when)}</b><br>${esc(t('totalKm'))} <b>${nf(n.km)} km</b></div></header>
<section><h2>${esc(t('secCheck'))} <small>${esc(t('secCheckSub'))}</small></h2><div class="check"><div class="verdict"><span class="big ${verdict[0]}">${esc(verdict[1])}</span><span>${esc(vLine)}</span></div>
<div class="cgrid">${C.map((c) => `<div class="ci ${c.s}"><span class="dot ${c.s}">${sym[c.s]}</span><div><b>${esc(c.t)}</b><i>${esc(c.d)}</i></div></div>`).join('')}</div></div></section>
<section><h2>${esc(t('secGlance'))}</h2><div class="tiles">${T.map((x) => `<div class="tile ${x.s || ''}"><div class="l">${esc(x.l)}</div><div class="v">${esc(x.v)}${x.u ? `<small> ${esc(x.u)}</small>` : ''}</div><div class="c">${esc(x.c || '')}</div></div>`).join('')}</div></section>
<section><h2>${esc(t('secBike'))}</h2><div class="kv2"><div>${kv(n.bikeL || [])}</div><div>${kv(n.bikeR || [])}</div></div>${[...(n.bikeL || []), ...(n.bikeR || [])].some((r) => r && r[0] === t('bikeNo') && r[1]) ? `<div class="sub2" style="margin-top:5px">ⓘ ${esc(t('bikeNoHint'))}</div>` : ''}</section>
<h2>${esc(t('secComp'))} <small>${esc(t('compN', { n: comps.filter((c) => c.present !== false).length }))}</small></h2>
<div class="comps">${comps.map((c) => `<div class="card"><h3>${esc(c.t)}</h3>${c.code ? `<div class="code">${esc(c.code)}</div>` : ''}<div class="nm">${esc(c.name || '')}</div>${kv(c.rows || [])}</div>`).join('')}</div>
${comps.some((c) => (c.rows || []).some((r) => r && r[0] === t('serial') && r[1])) ? `<div class="shint">⚠ ${esc(t('serialHint'))}</div>` : ''}
<div class="two"><section><h2>${esc(t('secUse'))}</h2><div class="sub2">${esc(n.usage && n.usage.note || '')}</div>${useTbl ? mtbl(useTbl) : ''}${(useTbl ? [] : bars).map(([l, v]) => `<div class="bar"><span>${esc(l)}</span><div class="t"><i style="width:${(Math.max(0, v) / max * 100).toFixed(1)}%"></i></div><b>${nf(v, v < 100 ? 1 : 0)} km</b></div>`).join('')}${n.usage && n.usage.modes && n.usage.modes.length ? `<div class="sub2" style="margin-top:6px">${esc(t('modesAvail'))}</div><div class="chips">${n.usage.modes.map((m) => `<span>${esc(m)}</span>`).join('')}</div>` : ''}<div style="margin-top:4px">${kv((n.usage && n.usage.rows) || [])}</div></section>
<section><h2>${esc(t('secBat'))}</h2>${kv(n.batRows || [])}</section></div>
<div class="two"><section><h2>${esc(t('secSet'))} <small>${esc(t('secSetSub'))}</small></h2>${kv(n.setRows || [])}</section>
<section><h2>${esc(t('secSvc'))}</h2>${kv(n.svcRows || [])}</section></div>
${n.modeSet && n.modeSet.rows && n.modeSet.rows.length ? `<section><h2>${esc(t('secModes'))} <small>${esc(t('secModesSub'))}</small></h2>${mtbl(n.modeSet)}<div class="sub2" style="margin-top:5px">ⓘ ${esc(t('modesNote'))}</div></section>` : ''}
<section class="flow"><h2>${esc(t('secFault'))}${L.length ? ` <small>${esc(t('faultSub', { n: L.length }))}</small>` : ''}</h2>${faultHtml}</section>
<section><h2>${esc(t('secBuy'))}</h2><div class="hand">${esc(t('buyIntro'))}<ol>${buy.map((h) => `<li>${h}</li>`).join('')}</ol></div></section>
<section><div class="note">${esc(t('note'))}</div><div class="free">${t('free')}</div><div class="kofi"><span class="cup">☕</span><span>${t('kofi')} <a href="https://ko-fi.com/s3lfcod3r">ko-fi.com/s3lfcod3r</a></span></div></section>
</td></tr></tbody></table></body></html>`;
  }

  // Motor-Generation nur aus eindeutig belegten Bosch-Codes; sonst null (Zeile entfällt).
  function motorGeneration(code) {
    const c = String(code || '').toUpperCase();
    if (/^BDU2\d\d/.test(c)) return 'Gen 2';
    if (/^BDU3\d\d(?!\d)/.test(c)) return 'Gen 3';
    if (/^BDU4\d\d/.test(c)) return 'Gen 4';
    if (/^BDU374\d/.test(c)) return 'Performance Line CX Gen 4';
    if (/^BDU384\d/.test(c)) return 'Performance Line CX Gen 5';
    return null;
  }

  window.SBReport = { build, t: (k, v, lang) => { const old = LANG; if (lang) LANG = LANGS.includes(lang) ? lang : 'de'; const s = t(k, v); LANG = old; return s; }, setLang: (l) => { LANG = LANGS.includes(l) ? l : 'de'; }, nf: (v, d) => nf(v, d), ym, motorGeneration };
})();
