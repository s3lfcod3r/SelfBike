/* SelfBike – Beitrag zur Kompatibilitätsliste (Opt-in).
   Der Nutzer sagt selbst „ich will beitragen"; es werden NUR die erkannten Modell-Codes
   (System, Rad, Motor, Akku, Display, Zubehör) gesendet – KEINE Seriennummern, KEINE
   persönlichen Daten. Der Eintrag erscheint erst nach Freigabe auf der Liste.

   Klassisches Script (kein ES-Modul), damit es sowohl in der BES2-Seite (klassisch) als
   auch in der Smart-App (Modul) über <script src="lib/contribute.js"> nutzbar ist.
   Stellt window.openContribute(payload, lang) bereit. */
(function () {
  'use strict';

  var WORKER = 'https://bike-list.s3lfcod3r.workers.dev';

  // Modell-Auswahl je Marke: kuratierte Liste (lib/models.json) + schon freigegebene Community-Modelle.
  // Wächst über Admin-Freigaben automatisch mit (freigegebene Räder stehen in /list).
  var MODELS = {};
  var modelsLoaded = false;
  function addModel(brand, model) {
    if (!brand || !model) return;
    var k = String(brand).toLowerCase(), m = String(model).replace(/\s+/g, ' ').trim();
    if (!m) return; var a = MODELS[k] || (MODELS[k] = []);
    if (a.indexOf(m) === -1) a.push(m);
  }
  function loadModels() {
    if (modelsLoaded) return; modelsLoaded = true;
    try {
      fetch('lib/models.json', { cache: 'force-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (j) for (var b in j) { if (Array.isArray(j[b])) j[b].forEach(function (m) { addModel(b, m); }); }
      }).catch(function () {});
    } catch (e) {}
    try {
      fetch(WORKER + '/list', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        ((j && j.entries) || []).forEach(function (e) {
          var m = String(e.model || '').replace(/\s*\b(19|20)\d{2}\b\s*/g, ' ').replace(/\s+/g, ' ').trim();
          if (e.brand && m) addModel(e.brand, m);
        });
      }).catch(function () {});
    } catch (e) {}
  }

  // Werte, die „nichts gelesen" bedeuten und nicht gesendet werden.
  var EMPTY = { '': 1, '—': 1, '–': 1, '-': 1, '?': 1, 'n/a': 1, 'na': 1, 'unbekannt': 1, 'unknown': 1 };

  var MAXLEN = { brand: 60, model: 80 };
  var DEFLEN = 48;

  var SYSNAME = { bes2: 'BES2 (Gen 2–4)', smart: 'Smart System (BES3)' };

  // Kuratierte Marken-Vorschläge (Räder, die u. a. Bosch verbauen). KEINE offizielle Gesamtliste –
  // nur Hilfe beim Eintragen; wer seine Marke nicht findet, tippt sie und sie wird vom Admin geprüft.
  var BRANDS = ['Axess', 'Batavus', 'Bergamont', 'Bianchi', 'BMC', 'Bulls', 'Cannondale', 'Canyon', 'Carver',
    'Centurion', 'Conway', 'Corratec', 'Cortina', 'Cube', 'Diamant', 'E-Bike Manufaktur', 'Falter', 'Flyer', 'Focus',
    'Gazelle', 'Ghost', 'Granville', 'Gudereit', 'Haibike', 'Hase', 'Hercules', 'HNF Nicolai',
    'Husqvarna', 'i:SY', 'Infront', 'Kalkhoff', 'Kettler', 'KOGA', 'Kreidler', 'KTM', 'Lapierre',
    'Mondraker', 'Moustache', 'Nicolai', 'Norta', 'Orbea', 'Ortler', 'Pegasus', 'Pivot', 'Pole', 'QIO',
    'Rabeneick', 'Radon', 'Raymon', 'Riese & Müller', 'Rose', 'Rotwild', 'Ruff Cycles', 'Santa Cruz', 'Scott', 'Simplon',
    'Sparta', 'Stevens', 'Tern', 'Tour de Suisse', 'Trek', 'Urban Arrow', 'Urban Jungle',
    'VELOdeVILLE', 'Victoria', 'VSF Fahrradmanufaktur', 'Wanderer', 'Whyte', 'Wilier', 'Winora', 'Zemo'];
  var BRANDSET = {}; BRANDS.forEach(function (b) { BRANDSET[b.toLowerCase()] = 1; });

  var TR = {
    de: { title: 'Zur Liste beitragen', button: 'Dein Fahrrad eintragen', rule: 'Bitte nur Marke und Modell. Ist die Marke schon erkannt, reicht das Modell. Kein Display/Kiox, kein Akku, kein Zubehör – und bitte keinen privaten Namen.', intro: 'Du hast SelfBike genutzt – hilf dem Nächsten! Dein anonymer Beitrag zeigt, welche Räder laufen, und trägt das Projekt mit. Nur Typen, keine Seriennummern.', codeHint: 'Tipp: Steht im Feld nur die Marke und das Baujahr (z. B. „Cube 2022“) oder nur eine Nummer/ein Code (z. B. „D644518402“), trag bitte den echten Modellnamen ein (z. B. „Focus Jam² 6.8“). Das hilft allen in der Liste.', consent: 'Nach kurzer Prüfung erscheint es auf der Liste.', preview: 'Das wird gesendet:', send: 'Beitragen', cancel: 'Abbrechen', sending: 'Wird gesendet …', thanks: 'Danke! Nach der Prüfung erscheint dein Rad auf der Liste.', error: 'Senden hat gerade nicht geklappt. Bitte später nochmal versuchen.', retry: 'Nochmal', close: 'Schließen', empty: 'Es wurde noch nichts ausgelesen, das beigetragen werden könnte.', lSystem: 'System', lBike: 'Rad', lMotor: 'Motor', lBattery: 'Akku', lBattery2: 'Zweitakku', lDisplay: 'Display', lRemote: 'Bedienteil', lConnect: 'Connect-Modul', lExtras: 'Mehr' },
    en: { title: 'Contribute to the list', button: 'Add your bike', rule: 'Please enter only brand and model. If the brand is already detected, the model is enough. No display/Kiox, no battery, no accessories – and please no personal name.', intro: 'You’ve used SelfBike – now help the next person! Your anonymous contribution shows which bikes work and keeps the project going. Only the types, no serial numbers.', codeHint: 'Tip: If the field only shows the brand and year (e.g. “Cube 2022”) or just a number/code (e.g. “D644518402”), please enter the real model name (e.g. “Focus Jam² 6.8”). It helps everyone in the list.', consent: 'After a quick review it appears on the list.', preview: 'This will be sent:', send: 'Contribute', cancel: 'Cancel', sending: 'Sending …', thanks: 'Thanks! After review your bike appears on the list.', error: 'Sending didn’t work just now. Please try again later.', retry: 'Try again', close: 'Close', empty: 'Nothing read out yet to contribute.', lSystem: 'System', lBike: 'Bike', lMotor: 'Motor', lBattery: 'Battery', lBattery2: '2nd battery', lDisplay: 'Display', lRemote: 'Remote', lConnect: 'Connect module', lExtras: 'More' },
    fr: { title: 'Contribuer à la liste', button: 'Ajouter ton vélo', rule: 'Indique uniquement la marque et le modèle. Si la marque est déjà détectée, le modèle suffit. Pas d’écran/Kiox, pas de batterie, pas d’accessoires – et pas de nom personnel.', intro: 'Tu as utilisé SelfBike – aide le prochain ! Ta contribution anonyme montre quels vélos fonctionnent et soutient le projet. Seulement les types, aucun numéro de série.', codeHint: 'Astuce : si le champ n’affiche que la marque et l’année (p. ex. « Cube 2022 ») ou juste un numéro/code (p. ex. « D644518402 »), saisis le vrai nom du modèle (p. ex. « Focus Jam² 6.8 »). Ça aide tout le monde dans la liste.', consent: 'Après une courte vérification, il apparaît dans la liste.', preview: 'Ceci sera envoyé :', send: 'Contribuer', cancel: 'Annuler', sending: 'Envoi …', thanks: 'Merci ! Après vérification, ton vélo apparaît dans la liste.', error: "L'envoi n'a pas fonctionné. Réessaie plus tard.", retry: 'Réessayer', close: 'Fermer', empty: 'Rien à contribuer pour l’instant.', lSystem: 'Système', lBike: 'Vélo', lMotor: 'Moteur', lBattery: 'Batterie', lBattery2: '2e batterie', lDisplay: 'Écran', lRemote: 'Commande', lConnect: 'Module Connect', lExtras: 'Plus' },
    it: { title: 'Contribuisci alla lista', button: 'Aggiungi la tua bici', rule: 'Inserisci solo marca e modello. Se la marca è già riconosciuta, basta il modello. Niente display/Kiox, niente batteria, niente accessori – e nessun nome personale.', intro: 'Hai usato SelfBike – aiuta il prossimo! Il tuo contributo anonimo mostra quali bici funzionano e sostiene il progetto. Solo i tipi, nessun numero di serie.', codeHint: 'Consiglio: se il campo mostra solo la marca e l’anno (es. «Cube 2022») o solo un numero/codice (es. «D644518402»), inserisci il vero nome del modello (es. «Focus Jam² 6.8»). Aiuta tutti nella lista.', consent: 'Dopo una breve verifica appare nella lista.', preview: 'Questo verrà inviato:', send: 'Contribuisci', cancel: 'Annulla', sending: 'Invio …', thanks: 'Grazie! Dopo la verifica la tua bici appare nella lista.', error: 'L’invio non è riuscito. Riprova più tardi.', retry: 'Riprova', close: 'Chiudi', empty: 'Niente ancora da contribuire.', lSystem: 'Sistema', lBike: 'Bici', lMotor: 'Motore', lBattery: 'Batteria', lBattery2: '2ª batteria', lDisplay: 'Display', lRemote: 'Comando', lConnect: 'Modulo Connect', lExtras: 'Altro' },
    es: { title: 'Contribuir a la lista', button: 'Añade tu bici', rule: 'Introduce solo marca y modelo. Si la marca ya se reconoce, basta el modelo. Sin pantalla/Kiox, sin batería, sin accesorios – y sin nombre personal.', intro: 'Has usado SelfBike – ¡ahora ayuda al siguiente! Tu aportación anónima muestra qué bicis funcionan y apoya el proyecto. Solo los tipos, sin números de serie.', codeHint: 'Consejo: si el campo solo muestra la marca y el año (p. ej. «Cube 2022») o solo un número/código (p. ej. «D644518402»), escribe el nombre real del modelo (p. ej. «Focus Jam² 6.8»). Ayuda a todos en la lista.', consent: 'Tras una breve revisión aparece en la lista.', preview: 'Esto se enviará:', send: 'Contribuir', cancel: 'Cancelar', sending: 'Enviando …', thanks: '¡Gracias! Tras la revisión tu bici aparece en la lista.', error: 'El envío no funcionó. Inténtalo más tarde.', retry: 'Reintentar', close: 'Cerrar', empty: 'Nada que contribuir todavía.', lSystem: 'Sistema', lBike: 'Bici', lMotor: 'Motor', lBattery: 'Batería', lBattery2: '2.ª batería', lDisplay: 'Pantalla', lRemote: 'Mando', lConnect: 'Módulo Connect', lExtras: 'Más' },
    pt: { title: 'Contribuir para a lista', button: 'Adiciona a tua bicicleta', rule: 'Indica só a marca e o modelo. Se a marca já for reconhecida, basta o modelo. Sem ecrã/Kiox, sem bateria, sem acessórios – e sem nome pessoal.', intro: 'Usaste o SelfBike – ajuda o próximo! A tua contribuição anónima mostra que bicicletas funcionam e apoia o projeto. Apenas os tipos, sem números de série.', codeHint: 'Dica: se o campo mostrar apenas a marca e o ano (p. ex. «Cube 2022») ou só um número/código (p. ex. «D644518402»), escreve o nome real do modelo (p. ex. «Focus Jam² 6.8»). Ajuda toda a gente na lista.', consent: 'Após uma breve verificação aparece na lista.', preview: 'Isto será enviado:', send: 'Contribuir', cancel: 'Cancelar', sending: 'A enviar …', thanks: 'Obrigado! Após a verificação a tua bicicleta aparece na lista.', error: 'O envio não funcionou. Tenta mais tarde.', retry: 'Tentar de novo', close: 'Fechar', empty: 'Ainda nada para contribuir.', lSystem: 'Sistema', lBike: 'Bicicleta', lMotor: 'Motor', lBattery: 'Bateria', lBattery2: '2.ª bateria', lDisplay: 'Ecrã', lRemote: 'Comando', lConnect: 'Módulo Connect', lExtras: 'Mais' },
    nl: { title: 'Bijdragen aan de lijst', button: 'Je fiets toevoegen', rule: 'Vul alleen merk en model in. Is het merk al herkend, dan volstaat het model. Geen display/Kiox, geen accu, geen accessoires – en geen persoonlijke naam.', intro: 'Je hebt SelfBike gebruikt – help nu de volgende! Je anonieme bijdrage laat zien welke fietsen werken en steunt het project. Alleen de types, geen serienummers.', codeHint: 'Tip: toont het veld alleen het merk en bouwjaar (bijv. “Cube 2022”) of alleen een nummer/code (bijv. “D644518402”), vul dan de echte modelnaam in (bijv. “Focus Jam² 6.8”). Dat helpt iedereen in de lijst.', consent: 'Na een korte controle verschijnt het op de lijst.', preview: 'Dit wordt verstuurd:', send: 'Bijdragen', cancel: 'Annuleren', sending: 'Versturen …', thanks: 'Bedankt! Na controle verschijnt je fiets op de lijst.', error: 'Versturen lukte nu niet. Probeer het later opnieuw.', retry: 'Opnieuw', close: 'Sluiten', empty: 'Nog niets om bij te dragen.', lSystem: 'Systeem', lBike: 'Fiets', lMotor: 'Motor', lBattery: 'Accu', lBattery2: '2e accu', lDisplay: 'Display', lRemote: 'Bediening', lConnect: 'Connect-module', lExtras: 'Meer' },
    pl: { title: 'Dodaj do listy', button: 'Dodaj swój rower', rule: 'Podaj tylko markę i model. Jeśli marka jest już rozpoznana, wystarczy model. Bez wyświetlacza/Kiox, bez akumulatora, bez akcesoriów – i bez prywatnej nazwy.', intro: 'Użyłeś SelfBike – pomóż następnemu! Twój anonimowy wkład pokazuje, które rowery działają, i wspiera projekt. Tylko typy, bez numerów seryjnych.', codeHint: 'Wskazówka: jeśli w polu jest tylko marka i rok (np. „Cube 2022”) albo tylko numer/kod (np. „D644518402”), wpisz prawdziwą nazwę modelu (np. „Focus Jam² 6.8”). Pomaga to wszystkim na liście.', consent: 'Po krótkiej weryfikacji pojawi się na liście.', preview: 'To zostanie wysłane:', send: 'Dodaj', cancel: 'Anuluj', sending: 'Wysyłanie …', thanks: 'Dzięki! Po weryfikacji Twój rower pojawi się na liście.', error: 'Wysyłka się nie powiodła. Spróbuj później.', retry: 'Ponów', close: 'Zamknij', empty: 'Nie ma jeszcze nic do dodania.', lSystem: 'System', lBike: 'Rower', lMotor: 'Silnik', lBattery: 'Akumulator', lBattery2: '2. akumulator', lDisplay: 'Wyświetlacz', lRemote: 'Sterownik', lConnect: 'Moduł Connect', lExtras: 'Więcej' },
    cs: { title: 'Přispět do seznamu', button: 'Přidej své kolo', rule: 'Zadej jen značku a model. Pokud je značka už rozpoznaná, stačí model. Žádný displej/Kiox, žádná baterie, žádné příslušenství – a žádné osobní jméno.', intro: 'Použil jsi SelfBike – pomoz dalšímu! Tvůj anonymní příspěvek ukazuje, která kola fungují, a podporuje projekt. Jen typy, žádná sériová čísla.', codeHint: 'Tip: pokud je v poli jen značka a rok (např. „Cube 2022“) nebo jen číslo/kód (např. „D644518402“), napiš prosím skutečný název modelu (např. „Focus Jam² 6.8“). Pomůže to všem v seznamu.', consent: 'Po krátké kontrole se objeví v seznamu.', preview: 'Toto se odešle:', send: 'Přispět', cancel: 'Zrušit', sending: 'Odesílání …', thanks: 'Díky! Po kontrole se tvé kolo objeví v seznamu.', error: 'Odeslání se teď nepovedlo. Zkus to později.', retry: 'Zkusit znovu', close: 'Zavřít', empty: 'Zatím není co přispět.', lSystem: 'Systém', lBike: 'Kolo', lMotor: 'Motor', lBattery: 'Baterie', lBattery2: '2. baterie', lDisplay: 'Displej', lRemote: 'Ovladač', lConnect: 'Modul Connect', lExtras: 'Více' },
    da: { title: 'Bidrag til listen', button: 'Tilføj din cykel', rule: 'Angiv kun mærke og model. Er mærket allerede genkendt, er modellen nok. Ingen skærm/Kiox, intet batteri, intet tilbehør – og intet privat navn.', intro: 'Du har brugt SelfBike – hjælp den næste! Dit anonyme bidrag viser, hvilke cykler der virker, og støtter projektet. Kun typerne, ingen serienumre.', codeHint: 'Tip: Hvis feltet kun viser mærke og årgang (f.eks. „Cube 2022“) eller kun et nummer/en kode (f.eks. „D644518402“), så skriv det rigtige modelnavn (f.eks. „Focus Jam² 6.8“). Det hjælper alle i listen.', consent: 'Efter et kort tjek vises det på listen.', preview: 'Dette sendes:', send: 'Bidrag', cancel: 'Annuller', sending: 'Sender …', thanks: 'Tak! Efter tjek vises din cykel på listen.', error: 'Afsendelsen lykkedes ikke. Prøv igen senere.', retry: 'Prøv igen', close: 'Luk', empty: 'Endnu intet at bidrage med.', lSystem: 'System', lBike: 'Cykel', lMotor: 'Motor', lBattery: 'Batteri', lBattery2: '2. batteri', lDisplay: 'Display', lRemote: 'Betjening', lConnect: 'Connect-modul', lExtras: 'Mere' },
    sv: { title: 'Bidra till listan', button: 'Lägg till din cykel', rule: 'Ange bara märke och modell. Om märket redan känns igen räcker modellen. Ingen display/Kiox, inget batteri, inga tillbehör – och inget privat namn.', intro: 'Du har använt SelfBike – hjälp nästa person! Ditt anonyma bidrag visar vilka cyklar som fungerar och stöttar projektet. Bara typerna, inga serienummer.', codeHint: 'Tips: Om fältet bara visar märke och årsmodell (t.ex. ”Cube 2022”) eller bara ett nummer/en kod (t.ex. ”D644518402”), skriv det riktiga modellnamnet (t.ex. ”Focus Jam² 6.8”). Det hjälper alla i listan.', consent: 'Efter en kort granskning visas det i listan.', preview: 'Detta skickas:', send: 'Bidra', cancel: 'Avbryt', sending: 'Skickar …', thanks: 'Tack! Efter granskning visas din cykel i listan.', error: 'Det gick inte att skicka nu. Försök igen senare.', retry: 'Försök igen', close: 'Stäng', empty: 'Inget att bidra med ännu.', lSystem: 'System', lBike: 'Cykel', lMotor: 'Motor', lBattery: 'Batteri', lBattery2: '2:a batteri', lDisplay: 'Display', lRemote: 'Reglage', lConnect: 'Connect-modul', lExtras: 'Mer' },
    fi: { title: 'Osallistu listaan', button: 'Lisää pyöräsi', rule: 'Anna vain merkki ja malli. Jos merkki on jo tunnistettu, malli riittää. Ei näyttöä/Kiox, ei akkua, ei lisävarusteita – eikä henkilökohtaista nimeä.', intro: 'Käytit SelfBikeä – auta seuraavaa! Nimetön panoksesi näyttää, mitkä pyörät toimivat, ja tukee projektia. Vain tyypit, ei sarjanumeroita.', codeHint: 'Vinkki: Jos kentässä on vain merkki ja vuosi (esim. ”Cube 2022”) tai vain numero/koodi (esim. ”D644518402”), kirjoita todellinen mallinimi (esim. ”Focus Jam² 6.8”). Se auttaa kaikkia listalla.', consent: 'Lyhyen tarkistuksen jälkeen se näkyy listassa.', preview: 'Tämä lähetetään:', send: 'Osallistu', cancel: 'Peruuta', sending: 'Lähetetään …', thanks: 'Kiitos! Tarkistuksen jälkeen pyöräsi näkyy listassa.', error: 'Lähetys ei onnistunut nyt. Yritä myöhemmin uudelleen.', retry: 'Yritä uudelleen', close: 'Sulje', empty: 'Ei vielä mitään osallistuttavaa.', lSystem: 'Järjestelmä', lBike: 'Pyörä', lMotor: 'Moottori', lBattery: 'Akku', lBattery2: '2. akku', lDisplay: 'Näyttö', lRemote: 'Ohjain', lConnect: 'Connect-moduuli', lExtras: 'Lisää' },
    hu: { title: 'Hozzáadás a listához', button: 'Add hozzá a kerékpárod', rule: 'Csak a márkát és a modellt add meg. Ha a márka már felismerve, elég a modell. Nincs kijelző/Kiox, nincs akkumulátor, nincs tartozék – és ne adj meg személyes nevet.', intro: 'Használtad a SelfBike-ot – segíts a következőnek! A névtelen hozzájárulásod megmutatja, mely kerékpárok működnek, és támogatja a projektet. Csak típusok, sorozatszámok nélkül.', codeHint: 'Tipp: ha a mezőben csak a márka és a gyártási év szerepel (pl. „Cube 2022"), vagy csak egy szám/kód (pl. „D644518402"), kérlek, írd be a valódi modellnevet (pl. „Focus Jam² 6.8"). Ez mindenkinek segít a listán.', consent: 'Rövid ellenőrzés után megjelenik a listán.', preview: 'Ez kerül elküldésre:', send: 'Hozzáadás', cancel: 'Mégse', sending: 'Küldés …', thanks: 'Köszönöm! Az ellenőrzés után a kerékpárod megjelenik a listán.', error: 'A küldés most nem sikerült. Kérlek, próbáld újra később.', retry: 'Újra', close: 'Bezárás', empty: 'Még nincs semmi kiolvasva, amit hozzá lehetne adni.', lSystem: 'Rendszer', lBike: 'Kerékpár', lMotor: 'Motor', lBattery: 'Akkumulátor', lBattery2: 'Második akkumulátor', lDisplay: 'Kijelző', lRemote: 'Kezelőegység', lConnect: 'Connect-modul', lExtras: 'Több' }
  };

  function tr(lang) { return TR[lang] || TR.en; }
  var EG = { de: 'z. B.', en: 'e.g.', fr: 'p. ex.', it: 'es.', es: 'p. ej.', pt: 'p. ex.', nl: 'bijv.', pl: 'np.', cs: 'např.', da: 'f.eks.', sv: 't.ex.', fi: 'esim.', hu: 'pl.' };
  var YL = { de: 'Baujahr', en: 'Year', fr: 'Année', it: 'Anno', es: 'Año', pt: 'Ano', nl: 'Bouwjaar', pl: 'Rok', cs: 'Rok', da: 'Årgang', sv: 'Årsmodell', fi: 'Vuosimalli', hu: 'Gyártási év' };
  var DB = { de: 'Im Demo-Modus kann nichts beigetragen werden – bitte ein echtes Rad auslesen.', en: 'Not available in demo mode – please read out a real bike.', fr: 'Indisponible en mode démo – lis un vrai vélo.', it: 'Non disponibile in modalità demo – leggi una bici reale.', es: 'No disponible en modo demo – lee una bici real.', pt: 'Indisponível no modo demo – lê uma bicicleta real.', nl: 'Niet beschikbaar in demomodus – lees een echte fiets uit.', pl: 'Niedostępne w trybie demo – odczytaj prawdziwy rower.', cs: 'Není k dispozici v režimu demo – načti skutečné kolo.', da: 'Ikke muligt i demotilstand – aflæs en rigtig cykel.', sv: 'Inte tillgängligt i demoläge – läs av en riktig cykel.', fi: 'Ei käytettävissä demotilassa – lue oikea pyörä.', hu: 'Demó módban nem lehet hozzájárulni – kérlek, olvass ki egy valódi kerékpárt.' };
  var BL = { de: 'Marke', en: 'Brand', fr: 'Marque', it: 'Marca', es: 'Marca', pt: 'Marca', nl: 'Merk', pl: 'Marka', cs: 'Značka', da: 'Mærke', sv: 'Märke', fi: 'Merkki', hu: 'Márka' };
  var ML = { de: 'Modell', en: 'Model', fr: 'Modèle', it: 'Modello', es: 'Modelo', pt: 'Modelo', nl: 'Model', pl: 'Model', cs: 'Model', da: 'Model', sv: 'Modell', fi: 'Malli', hu: 'Modell' };
  var BP = { de: 'Marke wählen oder tippen', en: 'Choose or type a brand', fr: 'Choisis ou saisis une marque', it: 'Scegli o digita una marca', es: 'Elige o escribe una marca', pt: 'Escolhe ou escreve uma marca', nl: 'Kies of typ een merk', pl: 'Wybierz lub wpisz markę', cs: 'Vyber nebo napiš značku', da: 'Vælg eller skriv et mærke', sv: 'Välj eller skriv ett märke', fi: 'Valitse tai kirjoita merkki', hu: 'Válassz vagy írj be egy márkát' };
  var NB = { de: 'Marke noch nicht in der Liste – wird vom Admin geprüft und ergänzt.', en: 'Brand not in the list yet – it will be reviewed and added by the admin.', fr: 'Marque pas encore dans la liste – elle sera vérifiée et ajoutée par l’admin.', it: 'Marca non ancora in lista – verrà verificata e aggiunta dall’admin.', es: 'La marca aún no está en la lista – el admin la revisará y la añadirá.', pt: 'Marca ainda não está na lista – será verificada e adicionada pelo admin.', nl: 'Merk nog niet in de lijst – wordt door de admin gecontroleerd en toegevoegd.', pl: 'Marki nie ma jeszcze na liście – admin ją sprawdzi i doda.', cs: 'Značka zatím není v seznamu – admin ji ověří a doplní.', da: 'Mærket er ikke på listen endnu – admin tjekker og tilføjer det.', sv: 'Märket finns inte i listan än – admin granskar och lägger till det.', fi: 'Merkki ei ole vielä listalla – ylläpitäjä tarkistaa ja lisää sen.', hu: 'A márka még nincs a listában – az admin ellenőrzi és hozzáadja.' };
  var NLH = { de: 'Modell nicht dabei? Einfach hier eintippen.', en: 'Model not listed? Just type it here.', fr: 'Modèle absent ? Saisis-le ici.', it: 'Modello non in elenco? Scrivilo qui.', es: '¿Tu modelo no está? Escríbelo aquí.', pt: 'Modelo não listado? Escreve-o aqui.', nl: 'Model er niet bij? Typ het hier.', pl: 'Nie ma Twojego modelu? Wpisz go tutaj.', cs: 'Model není v seznamu? Napiš ho sem.', da: 'Model ikke på listen? Skriv den her.', sv: 'Modell saknas? Skriv in den här.', fi: 'Mallia ei listalla? Kirjoita se tähän.', hu: 'Nincs a listán a modell? Írd be ide.' };
  var reYear = /\b(19|20)\d{2}\b/;
  // Bauteil-/Zubehör-Namen – die werden ausgelesen und sind NIE der Rad-Modellname. Beim Beitragen weggestrichen,
  // damit „Kiox" & Co. nicht im Modell landen. Längere Varianten zuerst (sonst bleibt ein Rest stehen).
  var COMPONENTS = ['performance line cx', 'performance line speed', 'performance line', 'active line plus', 'active line',
    'cargo line', 'kiox 300', 'kiox 500', 'kiox', 'nyon', 'intuvia', 'purion 200', 'purion',
    'smartphone grip', 'smartphonegrip', 'smartphone hub', 'smartphonehub', 'powertube', 'power tube',
    'powerpack', 'power pack', 'dualbattery', 'dual battery', 'powermore', 'led remote', 'mini remote',
    'compact remote', 'system controller', 'connect module', 'connectmodule', 'e-shift', 'eshift', 'abs'];
  function stripComponents(s) {
    s = ' ' + String(s == null ? '' : s).replace(/\s+/g, ' ').trim() + ' ';
    COMPONENTS.forEach(function (w) {
      s = s.replace(new RegExp('\\s' + w.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&') + '(?=\\s)', 'gi'), ' ');
    });
    return s.replace(/\s+/g, ' ').trim();
  }
  // Steht nach Abzug von Marke, Jahr und Bauteil-Wörtern noch ein echtes Modellwort da? (sonst „nur Marke"/Bauteil)
  function hasRealModel(brand, model) {
    var b = String(brand || '').trim().toLowerCase();
    var m = String(model || '').replace(/\s+/g, ' ').trim();
    if (b && m.toLowerCase().indexOf(b + ' ') === 0) m = m.slice(b.length).trim();
    else if (b && m.toLowerCase() === b) m = '';
    m = stripComponents(m);
    return m.replace(/\b(19|20)\d{2}\b/g, ' ').trim().split(/\s+/).filter(Boolean).some(function (w) {
      if (reYear.test(w)) return false;
      if ((w.match(/\d/g) || []).length >= 5) return false;
      return /[A-Za-zÀ-ÿ]/.test(w);
    });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // Artikel-/Bestellnummer-Token erkennen (keine echten Modellnamen) – nur fürs Rad-/Marken-Feld.
  // Jahreszahlen und Modell-Kürzel (R960i, ONE77, 920, 140) bleiben erhalten.
  var ALLCAPS = { ktm: 'KTM', hnf: 'HNF', bmc: 'BMC', hsd: 'HSD', 'r&m': 'R&M' };
  function isPartNo(t) {
    if (/^(19|20)\d{2}$/.test(t)) return false;
    try { if (/^[\p{L}]{1,4}\d{5,}[\p{L}\d]*$/u.test(t)) return true; } catch (e) { if (/^[A-Za-z]{1,4}\d{5,}[A-Za-z\d]*$/.test(t)) return true; }
    return /^\d{5,}$/.test(t) || /^\d{1,3}\.\d{3,}$/.test(t) || /^\d{2}[A-Z]{2}\d{3,}$/.test(t) || /^[A-Z]{3,}\d{3,}$/.test(t) || /^\d[\d-]{7,}$/.test(t);
  }
  function fixCase(w) {
    var low = w.toLowerCase();
    if (ALLCAPS[low]) return ALLCAPS[low];
    if (/^one\d+$/i.test(w)) return 'ONE' + w.slice(3);
    if (/^[a-zà-ÿ]{2,}$/.test(w)) return w[0].toUpperCase() + w.slice(1);
    if (/^[A-ZÄÖÜ]{4,}$/.test(w) && /[AEIOUÄÖÜ]/.test(w)) return w[0] + w.slice(1).toLowerCase();
    return w;
  }
  // Bekannte Marken-Schreibweisen vereinheitlichen (nur am Namensanfang).
  function normBrand(s) {
    s = s.replace(/^(r\s*&\s*m|riese\s*&?\s*müller|riese\s*müller)\b/i, 'Riese & Müller');
    s = s.replace(/^Ktm\b/, 'KTM').replace(/^TREK\b/, 'Trek').replace(/^PEGASUS\b/, 'Pegasus');
    s = s.replace(/^i\s*sy\b/i, 'i:SY');
    s = s.replace(/^HSD\b/, 'Tern HSD');
    return s;
  }
  // Teilenummern raus; Jahr ans Ende; Schreibweise pro Wort vereinheitlichen; Marke normieren.
  function cleanName(s) {
    s = s.split(' ').filter(function (t) { return !isPartNo(t); }).join(' ').trim();
    var year = (s.match(/\b(19|20)\d{2}\b/) || [])[0];
    s = s.replace(/\b(19|20)\d{2}\b/g, '').replace(/\s+/g, ' ').trim();
    s = s.split(' ').map(fixCase).join(' ').trim();
    s = normBrand(s);
    return (year ? (s + ' ' + year) : s).replace(/\s+/g, ' ').trim();
  }

  // Einen Wert säubern: Steuerzeichen raus, Mehrfach-Leerzeichen zusammen, kürzen, „leere" Werte verwerfen.
  function clean(v, key) {
    if (v == null) return '';
    var s = String(v);
    try { s = s.normalize('NFKC'); } catch (e) {}
    // Steuer-, C1-, Zero-Width- und Bidi-Zeichen raus; nur erlaubte Zeichen behalten.
    s = s.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, ' ');
    try { s = s.replace(/[^\p{L}\p{N} .,+\-_/()·&]/gu, ' '); } catch (e) { s = s.replace(/[<>"'`=\\]/g, ' '); }
    s = s.replace(/\s+/g, ' ').trim();
    if (key === 'model' || key === 'brand') s = cleanName(s); // Teilenummern aus dem Rad-Namen strippen
    if (EMPTY[s.toLowerCase()]) return '';
    if (/[A-Za-z0-9]{12,}/.test(s)) return ''; // mögliche Serien-/Rahmennummer → verwerfen
    var max = MAXLEN[key] || DEFLEN;
    if (s.length > max) s = s.slice(0, max);
    return s;
  }

  // Aus der rohen Nutzlast (vom Aufrufer) eine saubere, anonyme Fassung bauen.
  function sanitize(p) {
    p = p || {};
    var out = { v: 1, sys: p.sys === 'smart' ? 'smart' : 'bes2' };
    ['brand', 'model', 'motor', 'battery', 'battery2', 'display', 'remote', 'connect'].forEach(function (k) {
      var c = clean(p[k], k);
      if (c) out[k] = c;
    });
    if (Array.isArray(p.extras)) {
      var seen = {}, ex = [];
      p.extras.forEach(function (e) {
        var c = clean(e, 'extras');
        if (c && !seen[c.toLowerCase()]) { seen[c.toLowerCase()] = 1; ex.push(c); }
      });
      if (ex.length) out.extras = ex.slice(0, 8);
    }
    out.ver = clean(p.ver, 'extras');
    out.lang = (p.lang && String(p.lang).slice(0, 5)) || '';
    return out;
  }

  // Hat der gesäuberte Beitrag überhaupt einen Inhalt außer System?
  function hasContent(c) {
    return !!(c.brand || c.model || c.motor || c.battery || c.battery2 || c.display || c.remote || c.connect || (c.extras && c.extras.length));
  }

  // Erkennungs-Signatur eines Rads aus den Modell-Codes – damit das Auto-Angebot pro
  // Rad einmal erscheint (ein ANDERES Rad fragt wieder, dasselbe nie wieder).
  function contribSig(c) {
    return [c.sys, c.brand, c.model, c.motor, c.battery, c.battery2, c.display, c.remote, c.connect]
      .map(function (x) { return (x || '').toLowerCase(); }).join('|');
  }

  function rowsFor(c, L) {
    var rows = [];
    rows.push([L.lSystem, SYSNAME[c.sys] || c.sys]);
    if (c.motor) rows.push([L.lMotor, c.motor]);
    if (c.battery) rows.push([L.lBattery, c.battery]);
    if (c.battery2) rows.push([L.lBattery2, c.battery2]);
    if (c.display) rows.push([L.lDisplay, c.display]);
    if (c.remote) rows.push([L.lRemote, c.remote]);
    if (c.connect) rows.push([L.lConnect, c.connect]);
    if (c.extras && c.extras.length) rows.push([L.lExtras, c.extras.join(' · ')]);
    return rows;
  }

  async function send(clean) {
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 10000);
    try {
      var r = await fetch(WORKER + '/contribute', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(clean), signal: ctrl.signal
      });
      return r.ok;
    } catch (e) {
      return false;
    } finally { clearTimeout(timer); }
  }

  var styled = false;
  function injectStyle() {
    if (styled) return; styled = true;
    var css = '' +
      '.sbc-ov{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;' +
      'background:rgba(3,7,12,.68);backdrop-filter:blur(3px);animation:sbc-f .18s ease}' +
      '@keyframes sbc-f{from{opacity:0}to{opacity:1}}' +
      '.sbc-card{width:100%;max-width:420px;max-height:86vh;overflow:auto;background:var(--self-bg-1,#161b22);' +
      'color:var(--self-text,#eef4f7);border:1px solid var(--self-line,rgba(157,189,208,.18));border-radius:18px;' +
      'box-shadow:0 30px 80px rgba(0,0,0,.6);font-family:var(--self-font-sans,system-ui,sans-serif)}' +
      '.sbc-hd{display:flex;align-items:center;gap:10px;padding:16px 18px 12px;border-bottom:1px solid var(--self-line,rgba(157,189,208,.18))}' +
      '.sbc-hd .sbc-ic{font-size:20px}.sbc-hd h3{margin:0;font-size:17px;letter-spacing:-.01em}' +
      '.sbc-bd{padding:14px 18px 4px}' +
      '.sbc-bd p{margin:0 0 12px;font-size:13.5px;line-height:1.55;color:var(--self-text-2,#8a9caa)}' +
      '.sbc-pv-t{font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--self-text-2,#8a9caa);margin:0 0 8px}' +
      '.sbc-tbl{width:100%;border-collapse:collapse;margin:0 0 12px;background:var(--self-bg-2,#0d1117);' +
      'border:1px solid var(--self-line,rgba(157,189,208,.18));border-radius:12px;overflow:hidden}' +
      '.sbc-tbl td{padding:8px 11px;font-size:13px;border-bottom:1px solid var(--self-line,rgba(157,189,208,.14));vertical-align:top}' +
      '.sbc-tbl tr:last-child td{border-bottom:0}' +
      '.sbc-tbl td.k{color:var(--self-text-2,#8a9caa);width:38%;font-weight:600}' +
      '.sbc-tbl td.v{font-family:var(--self-font-mono,ui-monospace,monospace);color:var(--self-text,#eef4f7)}' +
      '.sbc-ok{color:var(--self-teal-bright,#43d3ad)}.sbc-err{color:var(--self-red,#e5534b)}' +
      '.sbc-ft{display:flex;gap:9px;justify-content:flex-end;padding:8px 18px 16px}' +
      '.sbc-btn{appearance:none;border-radius:999px;padding:10px 18px;font-size:13.5px;font-weight:700;cursor:pointer;' +
      'border:1px solid var(--self-line-strong,rgba(157,189,208,.3));background:var(--self-bg-2,#0d1117);color:var(--self-text,#eef4f7)}' +
      '.sbc-btn.p{border-color:transparent;background:linear-gradient(135deg,var(--self-teal,#33a78c),var(--self-teal-bright,#43d3ad));color:#04110d}' +
      '.sbc-btn:disabled{opacity:.55;cursor:default}' +
      '.sbc-msg{padding:4px 18px 8px;font-size:13.5px;line-height:1.5}' +
      '.sbc-lab{display:block;font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--self-text-2,#8a9caa);margin:0 0 6px}' +
      '.sbc-in{width:100%;box-sizing:border-box;margin:0 0 14px;padding:10px 12px;border-radius:10px;border:1px solid var(--self-line-strong,rgba(157,189,208,.3));background:var(--self-bg-2,#0d1117);color:var(--self-text,#eef4f7);font:inherit;font-size:14px}' +
      '.sbc-in:focus{outline:none;border-color:var(--self-teal,#33a78c)}' +
      '.sbc-hint{font-size:12px;line-height:1.4;color:var(--self-teal,#33a78c);margin:-8px 0 14px}' +
      '.sbc-rule{font-size:12.5px;line-height:1.5;color:var(--self-text,#eef4f7);background:var(--self-bg-2,#0d1117);border:1px solid var(--self-line,rgba(157,189,208,.18));border-radius:10px;padding:9px 11px;margin:0 0 14px}' +
      '.sbc-notlist{display:inline-flex;align-items:center;gap:6px;margin:-8px 0 14px;padding:0;background:none;border:0;color:var(--self-teal-bright,#43d3ad);font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;text-decoration:underline;text-underline-offset:2px}' +
      '.sbc-notlist::before{content:"+";font-weight:800;text-decoration:none}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  }

  function openContribute(payload, lang, opts) {
    opts = opts || {};
    var code = lang || (payload && payload.lang) || 'en'; if (!TR[code]) code = 'en';
    var L = tr(code);
    var c = sanitize(payload || {});
    var year = (payload && /^(19|20)\d{2}$/.test(String(payload.year || ''))) ? String(payload.year) : '';

    // Auto-Popup (nach dem Auslesen): pro Rad nur einmal, und nur wenn es etwas zu teilen gibt.
    // Ein neues/anderes Rad bekommt wieder ein Angebot, dasselbe Rad nie wieder.
    if (opts.auto) {
      if (!hasContent(c) && !(c.brand || c.model)) return;
      var sig = contribSig(c);
      try {
        var raw = localStorage.getItem('selfbike-contrib-seen2');
        var seen = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(seen)) seen = [];
        if (seen.indexOf(sig) !== -1) return;       // dieses Rad wurde schon angeboten
        seen.push(sig);
        if (seen.length > 50) seen = seen.slice(-50); // nur die letzten 50 merken
        localStorage.setItem('selfbike-contrib-seen2', JSON.stringify(seen));
      } catch (e) {}
    }

    injectStyle();
    var ov = document.createElement('div');
    ov.className = 'sbc-ov';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');

    function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });

    if (!hasContent(c) && !(c.brand || c.model)) {
      ov.innerHTML = '<div class="sbc-card"><div class="sbc-hd"><span class="sbc-ic">✅</span><h3>' + esc(L.title) + '</h3></div>' +
        '<div class="sbc-msg">' + esc(L.empty) + '</div>' +
        '<div class="sbc-ft"><button class="sbc-btn" data-x>' + esc(L.close) + '</button></div></div>';
      document.body.appendChild(ov);
      ov.querySelector('[data-x]').onclick = close;
      return;
    }

    // Marke und Modell getrennt: Marke aus einer Vorschlagsliste wählen oder tippen, Modell als Text.
    // Firmware-Werte vorbelegen. Falls die Marke vorne im Modell doppelt steht, einmal entfernen.
    var brandVal = (c.brand || '').trim();
    var modelVal = (c.model || '').trim();
    if (brandVal && modelVal.toLowerCase().indexOf(brandVal.toLowerCase() + ' ') === 0) modelVal = modelVal.slice(brandVal.length).trim();
    var knownBrand = function (b) { return !!BRANDSET[String(b || '').trim().toLowerCase()]; };
    var yearRow = year ? '<tr><td class="k">' + esc(YL[code] || 'Year') + '</td><td class="v">' + esc(year) + '</td></tr>' : '';
    var tbl = rowsFor(c, L).map(function (r) {
      return '<tr><td class="k">' + esc(r[0]) + '</td><td class="v">' + esc(r[1]) + '</td></tr>';
    }).join('') + yearRow;
    var options = BRANDS.map(function (b) { return '<option value="' + esc(b) + '">'; }).join('');

    ov.innerHTML = '<div class="sbc-card">' +
      '<div class="sbc-hd"><span class="sbc-ic">✅</span><h3>' + esc(L.title) + '</h3></div>' +
      '<div class="sbc-bd">' +
      '<p>' + esc(L.intro) + '</p>' +
      (L.rule ? '<p class="sbc-rule">' + esc(L.rule) + '</p>' : '') +
      '<label class="sbc-lab" for="sbc-brand">' + esc(BL[code] || 'Brand') + '</label>' +
      '<input class="sbc-in" id="sbc-brand" list="sbc-brands" maxlength="60" autocomplete="off" value="' + esc(brandVal) + '" placeholder="' + esc(BP[code] || '') + '">' +
      '<datalist id="sbc-brands">' + options + '</datalist>' +
      '<p class="sbc-hint" data-nb style="display:none">' + esc(NB[code] || '') + '</p>' +
      '<label class="sbc-lab" for="sbc-model">' + esc(ML[code] || 'Model') + '</label>' +
      '<input class="sbc-in" id="sbc-model" list="sbc-models" autocomplete="off" maxlength="80" value="' + esc(modelVal) + '" placeholder="' + esc((EG[code] || 'e.g.') + ' Stereo Hybrid 140') + '">' +
      '<datalist id="sbc-models"></datalist>' +
      '<button type="button" class="sbc-notlist" data-notlist>' + esc(NLH[code] || '') + '</button>' +
      '<p class="sbc-hint" data-hint style="display:' + (hasRealModel(brandVal, modelVal) ? 'none' : 'block') + '">' + esc(L.codeHint || '') + '</p>' +
      '<p class="sbc-pv-t">' + esc(L.preview) + '</p>' +
      '<table class="sbc-tbl">' + tbl + '</table>' +
      '<p style="margin-bottom:10px">' + esc(L.consent) + '</p>' +
      '</div>' +
      '<div class="sbc-msg" data-msg style="display:none"></div>' +
      '<div class="sbc-ft">' +
      '<button class="sbc-btn" data-cancel>' + esc(L.cancel) + '</button>' +
      '<button class="sbc-btn p" data-send>' + esc(L.send) + '</button>' +
      '</div></div>';
    document.body.appendChild(ov);

    var btnSend = ov.querySelector('[data-send]');
    var btnCancel = ov.querySelector('[data-cancel]');
    var msg = ov.querySelector('[data-msg]');
    var brandInput = ov.querySelector('#sbc-brand');
    var modelInput = ov.querySelector('#sbc-model');
    var hintEl = ov.querySelector('[data-hint]');
    var nbEl = ov.querySelector('[data-nb]');
    var modelList = ov.querySelector('#sbc-models');
    loadModels();
    function fillModels(brand) {
      if (!modelList) return;
      var arr = MODELS[String(brand || '').trim().toLowerCase()] || [];
      modelList.innerHTML = arr.map(function (m) { return '<option value="' + esc(m) + '"></option>'; }).join('');
    }
    fillModels(brandVal);
    // Modelle laden evtl. kurz nach dem Öffnen – Liste dann nachfüllen, solange der Dialog offen ist.
    [400, 1200, 2600].forEach(function (ms) { setTimeout(function () { if (ov.parentNode) fillModels(brandInput ? brandInput.value : brandVal); }, ms); });
    var btnNotList = ov.querySelector('[data-notlist]');
    if (btnNotList && modelInput) btnNotList.onclick = function () { modelInput.value = ''; modelInput.focus(); if (typeof refreshSend === 'function') refreshSend(); };
    btnCancel.onclick = close;
    // Senden erst, wenn eine Marke dasteht UND das Modell einen echten Namen hat. „Neue Marke"-Hinweis
    // erscheint, wenn die Marke (noch) nicht in der Vorschlagsliste ist – blockiert NICHT (Admin prüft eh).
    function refreshSend() {
      var b = brandInput ? brandInput.value.trim() : '';
      var mOk = hasRealModel(brandInput ? brandInput.value : '', modelInput ? modelInput.value : '');
      btnSend.disabled = !(b && mOk);
      if (hintEl) hintEl.style.display = mOk ? 'none' : 'block';
      if (nbEl) nbEl.style.display = (b && !knownBrand(b)) ? 'block' : 'none';
    }
    if (brandInput) brandInput.addEventListener('input', function () { fillModels(brandInput.value); refreshSend(); });
    if (modelInput) modelInput.addEventListener('input', refreshSend);
    refreshSend();
    if (modelInput && !hasRealModel(brandVal, modelVal)) setTimeout(function () { try { (brandVal ? modelInput : brandInput).focus(); } catch (e) {} }, 60);

    btnSend.onclick = async function () {
      var b = brandInput ? brandInput.value.replace(/\s+/g, ' ').trim().slice(0, 60) : '';
      var m = modelInput ? modelInput.value.replace(/\s+/g, ' ').trim() : '';
      if (b && m.toLowerCase().indexOf(b.toLowerCase() + ' ') === 0) m = m.slice(b.length).trim(); // doppelte Marke vorne raus
      m = stripComponents(m); // Bauteile (Kiox, Nyon, Active Line …) raus – nur das Rad-Modell bleibt
      if (year && m && !reYear.test(m) && !reYear.test(b)) m = m + ' ' + year;
      c.brand = b; c.model = m.slice(0, 80);
      btnSend.disabled = true; btnCancel.disabled = true;
      msg.style.display = 'block'; msg.className = 'sbc-msg'; msg.textContent = L.sending;
      var ok = await send(c);
      if (ok) {
        msg.className = 'sbc-msg sbc-ok'; msg.textContent = L.thanks;
        btnSend.style.display = 'none';
        btnCancel.disabled = false; btnCancel.textContent = L.close;
      } else {
        msg.className = 'sbc-msg sbc-err'; msg.textContent = L.error;
        btnSend.disabled = false; btnCancel.disabled = false;
        btnSend.textContent = L.retry;
      }
    };
  }

  // Anonymer Ping nach einem echten Auslesen – zählt nur „wie oft ausgelesen" plus Land (serverseitig
  // über Cloudflare) und die gewählte Oberflächen-Sprache. Keine persönlichen Daten.
  function sendStat(sys, lang) {
    try {
      var body = { sys: sys === 'smart' ? 'smart' : 'bes2' };
      var lc = lang ? String(lang).slice(0, 5).replace(/[^a-z-]/gi, '').toLowerCase() : '';
      if (lc) body.lang = lc;
      fetch(WORKER + '/stat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body), keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }

  window.openContribute = openContribute;
  try { loadModels(); } catch (e) {}
  window.sbReadStat = sendStat;
  window.SelfBikeContribute = {
    open: openContribute, sanitize: sanitize, hasContent: hasContent,
    t: function (lang, key) { return tr(lang)[key]; },
    demoMsg: function (lang) { return DB[lang] || DB.en; }
  };
})();
