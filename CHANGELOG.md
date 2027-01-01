# 📰 Changelog

Newest version first.
Neueste Version zuerst.

---

## 1.12.1 · Januar 2027
- 🇬🇧 If your browser uses a language SelfBike does not have yet (for example Norwegian or Slovak), the page now starts in English instead of German on your first visit. A language already set stays as it is.
- 🇩🇪 Ist dein Browser auf eine Sprache eingestellt, die es bei SelfBike noch nicht gibt (zum Beispiel Norwegisch oder Slowakisch), startet die Seite beim ersten Besuch jetzt auf Englisch statt auf Deutsch. Eine bereits eingestellte Sprache bleibt, wie sie ist.

## 1.12.0 · Januar 2027
- 🇬🇧 One button for every Bosch bike: “Connect bike” detects whether it is the Smart System (BES3) or BES2 and opens the right page. Choosing the system yourself is still possible. Tested with simulated devices, not yet on a real bike.
- 🇬🇧 New look “Studio” (beta), to be switched on with the “Design” button at the top; the classic look stays the default. It shows a large bike photo with points to tap. You can use your own photo and move the points. Photo and points are stored only in your browser and are never uploaded.
- 🇬🇧 Studio: while reading, the progress counts from 0 to 100 % right at the bike. Light, ABS, control unit and shifting have their own page if the bike reports them.
- 🇬🇧 BES2: the remaining German texts are now translated too: messages while reading, backup, support package, change log and the display settings. They appear in all 13 languages.
- 🇩🇪 Ein Knopf für alle Bosch-Räder: „Rad verbinden“ erkennt selbst, ob es das Smart System (BES3) oder BES2 ist, und öffnet die passende Seite. Von Hand auswählen geht weiterhin. Mit nachgestellten Geräten getestet, noch nicht am echten Rad.
- 🇩🇪 Neues Aussehen „Studio“ (Beta), einschaltbar über den Knopf „Design“ oben; das klassische Aussehen bleibt die Vorgabe. Es zeigt ein großes Radfoto mit Punkten zum Antippen. Du kannst dein eigenes Foto nehmen und die Punkte verschieben. Foto und Punkte liegen nur in deinem Browser und werden nie hochgeladen.
- 🇩🇪 Studio: Beim Auslesen zählt der Fortschritt direkt am Rad von 0 bis 100 %. Licht, ABS, Bedienteil und Schaltung haben eine eigene Seite, wenn das Rad sie meldet.
- 🇩🇪 BES2: Auch die restlichen deutschen Texte sind jetzt übersetzt: Meldungen beim Auslesen, Backup, Support-Paket, Änderungs-Protokoll und die Anzeige-Einstellungen. Sie erscheinen in allen 13 Sprachen.

## 1.11.83 · Januar 2027
- 🇬🇧 BES2: the tiles for service, light and bike check, the battery details and the service history were shown in German in every language. They now appear in all 13 languages. Smart System: the "no tampering detected" line now changes right away when you switch the language.
- 🇩🇪 BES2: Die Kacheln für Service, Licht und Fahrrad-Check, die Akku-Details und die Service-Historie standen in jeder Sprache auf Deutsch. Sie erscheinen jetzt in allen 13 Sprachen. Smart System: Die Zeile „keine Manipulation erkannt“ wechselt beim Umschalten der Sprache jetzt sofort mit.

## 1.11.82 · Dezember 2026
- 🇬🇧 README: removed a dead link to the Android folder.
- 🇩🇪 README: toten Link auf den Android-Ordner entfernt.

## 1.11.81 · Dezember 2026
- 🇬🇧 Smart System: walk assist now has its own entry in the settings instead of being hidden under "Display and start". The list shows the current speed right away.
- 🇬🇧 BES2 (Gen 2–4): walk assist can now be switched on or off, if the motor provides the value. There is no adjustable speed on this system. Beta, not yet tested on a real bike.
- 🇩🇪 Smart System: Die Schiebehilfe hat jetzt einen eigenen Punkt in den Einstellungen und steckt nicht mehr unter „Anzeige und Start“. Die aktuelle Geschwindigkeit steht gleich in der Liste.
- 🇩🇪 BES2 (Gen 2–4): Die Schiebehilfe lässt sich jetzt ein- und ausschalten, wenn der Motor den Wert liefert. Eine einstellbare Geschwindigkeit gibt es bei diesem System nicht. Beta, noch an keinem echten Rad getestet.

## 1.11.80 · Dezember 2026
- 🇬🇧 Smart System: the walk assist speed can now be set, from 2.0 km/h up to the limit stored in the bike by the manufacturer (4.0 km/h on all bikes we have data from), never above it. If the setting is greyed out, the manufacturer has locked it; SelfBike now explains that and cannot unlock it. Beta, not yet tested on a real bike. All 13 languages.
- 🇩🇪 Smart System: Die Geschwindigkeit der Schiebehilfe lässt sich jetzt einstellen, von 2,0 km/h bis zur Grenze, die der Hersteller im Rad hinterlegt hat (bei allen Rädern, von denen wir Daten haben, 4,0 km/h), nie darüber. Ist die Einstellung ausgegraut, hat der Hersteller sie gesperrt; SelfBike erklärt das jetzt und kann es nicht freischalten. Beta, noch an keinem echten Rad getestet. Alle 13 Sprachen.

## 1.11.79 · Dezember 2026
- 🇬🇧 BES2: some older batteries do not report their charge level. SelfBike now says so instead of showing a red dash, and also asks for a second charge value. For battery software 1.7, the highest cell voltage is now converted correctly; impossible cell voltages are hidden, also in the PDF and the log.
- 🇩🇪 BES2: Manche älteren Akkus melden keinen Ladestand. SelfBike schreibt das jetzt hin, statt einen roten Strich zu zeigen, und fragt zusätzlich einen zweiten Ladewert ab. Bei Akku-Software 1.7 wird die höchste Zellspannung jetzt richtig umgerechnet; unmögliche Zellspannungen werden ausgeblendet, auch im PDF und im Protokoll.

## 1.11.78 · Dezember 2026
- 🇬🇧 New separate test page for e-scooters at /e-scooter/ (not linked from SelfBike): search the official German approval list, read the scooter via Bluetooth (Segway-Ninebot, Navee, ePowerFun, Streetbooster, Hiboy, iScooter, SoFlow, first Xiaomi M365; other brands general details only) and go through a checklist before buying. Read-only, shows signs of tuning, no proof that a scooter is legal. Not yet tested on a real scooter. All 13 languages.
- 🇩🇪 Neue, eigene Testseite für E-Scooter unter /e-scooter/ (von SelfBike aus nicht verlinkt): amtliche Zulassungsliste durchsuchen, Scooter per Bluetooth auslesen (Segway-Ninebot, Navee, ePowerFun, Streetbooster, Hiboy, iScooter, SoFlow, erster Xiaomi M365; bei anderen Marken nur allgemeine Angaben) und Checkliste vor dem Kauf. Nur lesend, zeigt Hinweise auf Tuning, kein Beweis, dass ein Scooter legal ist. Noch an keinem echten Scooter geprüft. Alle 13 Sprachen.

## 1.11.77 · Dezember 2026
- 🇬🇧 Yamaha test page: the full scan now shows far more – cadence, battery voltage and motor temperature for stored errors, kilometres per charge cycle, a separate section with suspected values (riding time, charging time, battery temperature extremes, distance per assist level) and all raw data to expand. All 13 languages.
- 🇩🇪 Yamaha-Testseite: Der Komplett-Scan zeigt jetzt deutlich mehr – Trittfrequenz, Akkuspannung und Motortemperatur zu gespeicherten Fehlern, Kilometer pro Ladezyklus, einen eigenen Bereich mit vermuteten Werten (Fahrzeit, Ladezeit, höchste und tiefste Akku-Temperatur, Strecke je Fahrstufe) und alle Rohdaten zum Aufklappen. Alle 13 Sprachen.

## 1.11.76 · Dezember 2026
- 🇬🇧 New separate test page for Yamaha motors at /yamaha/ (not linked from SelfBike): connect via the display’s USB port, see a short overview, run a full scan, then save the report or send it by e-mail. Read-only and experimental – so far only confirmed on one bike by another project. All 13 languages.
- 🇩🇪 Neue, eigene Testseite für Yamaha-Motoren unter /yamaha/ (von SelfBike aus nicht verlinkt): über den USB-Anschluss am Display verbinden, kurzer Überblick, Komplett-Scan, danach Protokoll speichern oder per E-Mail schicken. Nur lesend und experimentell – bisher nur von einem anderen Projekt an einem Rad bestätigt. Alle 13 Sprachen.

## 1.11.75 · Dezember 2026
- 🇬🇧 Start page: added a holiday notice that only appears from 20 December to 8 January — support is paused over the holidays. It shows automatically within that window, can be dismissed, and stays hidden the rest of the year. In all 13 languages.
- 🇩🇪 Startseite: Feiertags-Hinweis ergänzt, der nur vom 20. Dezember bis 8. Januar erscheint — über die Feiertage pausiert der Support. Er wird in diesem Zeitfenster automatisch angezeigt, lässt sich wegklicken und bleibt den Rest des Jahres ausgeblendet. In allen 13 Sprachen.

## 1.11.74 · Dezember 2026
- 🇬🇧 Statistics: fixed overlapping text in the ride-mode stats (mode name and values collided when the system font was enlarged, e.g. on Samsung). The line now wraps cleanly.
- 🇩🇪 Statistik: Überlappung in der Fahrmodus-Statistik behoben – Modus-Name und Werte liefen bei vergrößerter Systemschrift ineinander (z. B. auf Samsung). Die Zeile bricht jetzt sauber um.

## 1.11.73 · Dezember 2026
- 🇬🇧 Compatibility list: battery BBP3242 now shown with its plain name – CompactTube 400 (Smart System).
- 🇩🇪 Kompatibilitätsliste: Akku BBP3242 wird jetzt mit Klarnamen angezeigt – CompactTube 400 (Smart System).

## 1.11.72 · Dezember 2026
- 🇬🇧 Compatibility list: removed a non-existent "Riese & Müller Cargo Line (Purion 200)" entry — that's a motor plus control unit, not a bike model. Motor and battery chips are now consistent: every Bosch code shows its plain name where known (e.g. BDU350 → Performance Line, BBP3760 → PowerTube 625). Thanks for the forum feedback.
- 🇩🇪 Kompatibilitätsliste: ein nicht existierendes „Riese & Müller Cargo Line (Purion 200)" entfernt — das ist Motor plus Bedieneinheit, kein Rad-Modell. Motor- und Akku-Angaben jetzt einheitlich: Jeder Bosch-Code zeigt, wo bekannt, seinen Klarnamen (z. B. BDU350 → Performance Line, BBP3760 → PowerTube 625). Danke für den Forum-Hinweis.

## 1.11.71 · Dezember 2026
- 🇬🇧 Contribute: added a clear "Model not listed? Just type it here." button in the dialog, so it's obvious you can add an unlisted model yourself (it goes to review). All 13 languages.
- 🇩🇪 Beitragen: Im Fenster gibt es jetzt einen klaren Button „Modell nicht dabei? Einfach hier eintippen", damit sofort klar ist, dass man ein fehlendes Modell selbst eintragen kann (geht zur Freigabe). Alle 13 Sprachen.

---

## 1.11.70 · Dezember 2026
- 🇬🇧 Model list: more fixes — Canyon Pathlite:ON, Rose Mayor Plus, Winora Sinus iX10, and the "Urban Jungle" entries merged into Granville Jungle Barrio.
- 🇩🇪 Modell-Liste: weitere Korrekturen – Canyon Pathlite:ON, Rose Mayor Plus, Winora Sinus iX10, und die „Urban Jungle"-Einträge mit Granville Jungle Barrio zusammengelegt.

---

## 1.11.69 · Dezember 2026
- 🇬🇧 Model list overhaul: went through every brand, verified model names and fixed misspellings and duplicates (e.g. e-Omnia, Jam2, Topstone, E-Teru, Life S, Vitality Eco, Sonic Evo), merged "HNF" into "HNF Nicolai" and dropped non-models. List cleaned to 221 entries.
- 🇩🇪 Modell-Liste überarbeitet: alle Marken durchgegangen, Modellnamen verifiziert, Tippfehler und Doppel korrigiert (z. B. e-Omnia, Jam2, Topstone, E-Teru, Life S, Vitality Eco, Sonic Evo), „HNF" mit „HNF Nicolai" zusammengelegt und Nicht-Modelle entfernt. Liste auf 221 Einträge bereinigt.

---

## 1.11.68 · Dezember 2026
- 🇬🇧 Model list: corrected wrong model names from community feedback — "Gisela" → Centurion E-Fire 960i; removed a few unconfirmed entries (Pegasus Savino, Rose Mayor, Lapierre e-Urban, VELOdeVILLE CEB).
- 🇩🇪 Modell-Liste: falsche Modellnamen korrigiert (Community-Hinweise) – „Gisela" → Centurion E-Fire 960i; ein paar unbestätigte Einträge entfernt (Pegasus Savino, Rose Mayor, Lapierre e-Urban, VELOdeVILLE CEB).

---

## 1.11.67 · Dezember 2026
- 🇬🇧 Fault catalog: Bosch code 532001 (communication fault between motor and battery) now has a plain-text meaning in all 13 languages, instead of showing up blank. (523001 = speed sensor was already covered.)
- 🇩🇪 Fehlerkatalog: Der Bosch-Code 532001 (Kommunikationsfehler zwischen Motor und Akku) hat jetzt in allen 13 Sprachen einen Klartext – statt nur einen Strich zu zeigen. (523001 = Geschwindigkeitssensor war schon drin.)

---

## 1.11.66 · Dezember 2026
- 🇬🇧 Contribute to the list: the model field is now a per-brand pick-list — curated model names plus the models already approved by the community, so new entries stay consistent. Not listed? Just type it; it's added to the list after review. The compatibility list now also shows a BES2/Smart badge per bike.
- 🇩🇪 Zur Liste beitragen: Das Modell-Feld ist jetzt eine Auswahl je Marke – kuratierte Modellnamen plus die bereits freigegebenen Community-Modelle, damit neue Einträge einheitlich bleiben. Nicht dabei? Einfach eintippen; nach der Freigabe wird es in die Liste aufgenommen. Die Kompatibilitätsliste zeigt außerdem ein BES2/Smart-Badge je Rad.

---

## 1.11.65 · Dezember 2026
- 🇬🇧 Compatibility list view: bikes per brand are now shown as a clean list — model name with the year as a badge, newest first — instead of a cloud of pills. Easier to scan, especially for brands with many models.
- 🇩🇪 Kompatibilitätslisten-Ansicht: Räder je Marke erscheinen jetzt als übersichtliche Liste – Modellname mit dem Jahr als Badge, neueste zuerst – statt als Pillen-Wolke. Besser lesbar, gerade bei Marken mit vielen Modellen.

---

## 1.11.64 · Dezember 2026
- 🇬🇧 Compatibility list cleaned up: removed 75 duplicates and 141 brand-only entries without a model, corrected brand spellings and split brand/model/year — 449 → 291 clean, unique bikes. Added brands: Carver, E-Bike Manufaktur, Pole, Rose, Ruff Cycles, Wanderer, Whyte.
- 🇩🇪 Kompatibilitätsliste aufgeräumt: 75 Dubletten und 141 reine „Marke+Jahr"-Einträge ohne Modell entfernt, Marken-Schreibweisen korrigiert, Marke/Modell/Jahr getrennt — 449 → 291 saubere, eindeutige Räder. Neue Marken: Carver, E-Bike Manufaktur, Pole, Rose, Ruff Cycles, Wanderer, Whyte.

---

## 1.11.63 · Dezember 2026
- 🇬🇧 Contribute to the list: an entry now needs a real model name — brand + year alone (e.g. "Cube 2022") or just a component name (Kiox, Nyon, Active Line …) is no longer accepted, and stray component names are stripped from the model. Cleaner list data (client and server).
- 🇩🇪 Zur Liste beitragen: Es muss jetzt ein echter Modellname dastehen — nur Marke + Jahr (z. B. „Cube 2022") oder nur ein Bauteilname (Kiox, Nyon, Active Line …) wird nicht mehr angenommen, und Bauteil-Namen werden aus dem Modell gestrichen. Sauberere Listendaten (Client und Server).

---

## 1.11.62 · Dezember 2026
- 🇬🇧 Connection hint ("This is how to connect"): the "Don't show again" box is no longer pre-checked — the hint now shows before every connect until you tick it yourself. Earlier dismissals are reset once, so the hint reappears for everyone.
- 🇩🇪 Verbindungs-Hinweis („So klappt die Verbindung"): Die „Nicht mehr anzeigen"-Box ist nicht mehr vorangehakt — der Hinweis kommt jetzt vor jedem Verbinden, bis du selbst anhakst. Frühere Abschaltungen werden einmalig zurückgesetzt, damit der Hinweis bei allen nochmal kommt.

---

## 1.11.61 · Dezember 2026
- 🇬🇧 Bike-list contribution is now opt-in via the "Add your bike" button only — no more automatic pop-up after a read-out. The dialog shows a clear note (brand and model only; no display/Kiox, battery or accessories; no personal name). The Smart "Log" button is now called "Session log". All 13 languages.
- 🇩🇪 Der Listen-Beitrag läuft jetzt nur noch über den Button „Dein Fahrrad eintragen" – kein automatisches Popup mehr nach dem Auslesen. Im Fenster steht ein klarer Hinweis (nur Marke und Modell; kein Display/Kiox, kein Akku, kein Zubehör; kein privater Name). Der Smart-Button „Protokoll" heißt jetzt „Sitzungs-Protokoll". Alle 13 Sprachen.

---

## 1.11.60 · Dezember 2026
- 🇬🇧 BES2 readout: signed values are now shown correctly — e.g. the battery's max. charge current reads −6.2 A instead of 4294961.1, and the current lookup table shows negative currents properly. Matrix/histogram rows (X0…X5) now carry a row number ([1], [2] …) so they can be told apart.
- 🇩🇪 BES2-Auslesung: Werte mit Vorzeichen werden jetzt richtig angezeigt – z. B. der max. Ladestrom des Akkus als −6,2 A statt 4294961,1, und die Strom-Tabelle zeigt negative Ströme korrekt. Matrix-/Histogramm-Zeilen (X0…X5) haben jetzt eine Zeilennummer ([1], [2] …), damit man sie unterscheiden kann.

---

## 1.11.59 · Dezember 2026
- 🇬🇧 Smart System light: the light test (6172) is now greyed out when the mode is "Always on"/"Always off", with a note explaining the mode forces the state — so the test no longer looks broken. All 13 languages.
- 🇩🇪 Smart-System-Licht: Der Lichttest (6172) ist jetzt ausgegraut, wenn der Modus auf „Immer an"/„Immer aus" steht, mit Hinweis, dass der Modus den Zustand vorgibt – so wirkt der Test nicht mehr kaputt. Alle 13 Sprachen.

---

## 1.11.58 · Dezember 2026
- 🇬🇧 BES2 light menu: the light settings (unlock, automatic, manual switching) are now real on/off toggles like the Smart System, and the whole light menu is translated into all 13 languages. No new write targets — same values as before.
- 🇩🇪 BES2-Licht-Menü: Die Licht-Einstellungen (Freischalten, Automatik, Hand-Schaltung) sind jetzt echte Ein/Aus-Umschalter wie beim Smart System, und das ganze Licht-Menü ist in alle 13 Sprachen übersetzt. Keine neuen Schreibziele – dieselben Werte wie zuvor.

---

## 1.11.57 · Dezember 2026
- 🇬🇧 BES2 light menu: the light setting is now worded as a clear "unlock the light" control with a short intro — same idea as the Smart System. The dealer-config field (0113) stays a read/write choice; no new write targets.
- 🇩🇪 BES2-Licht-Menü: Die Licht-Einstellung ist jetzt klar als „Licht freischalten" benannt, mit kurzem Intro – gleiche Idee wie beim Smart System. Das Feld (0113) bleibt eine Lese/Schreib-Auswahl; keine neuen Schreibziele.

---

## 1.11.56 · Dezember 2026
- 🇬🇧 Smart System (BES3) report now has the editable "Brand / model" field too (like BES2): type the real name, it shows in the report and PDF file name and is remembered per bike. Handy when the bike only reports a code.
- 🇩🇪 Der Smart-System-Bericht (BES3) hat jetzt auch das Eingabefeld „Marke / Modell" (wie BES2): echten Namen eintippen, er erscheint im Bericht und im PDF-Dateinamen und wird pro Rad gemerkt. Praktisch, wenn das Rad nur einen Code liefert.

---

## 1.11.55 · Dezember 2026
- 🇬🇧 The "APK" button at the top now always opens the Android guide first (what you need: OTG adapter, cables, install steps) — the download happens only via the button inside. No more direct download without the info.
- 🇩🇪 Der „APK"-Knopf oben öffnet jetzt immer zuerst die Android-Anleitung (was man braucht: OTG-Adapter, Kabel, Installation) – heruntergeladen wird nur noch über den Button darin. Kein Direkt-Download mehr ohne die Infos.

---

## 1.11.54 · Dezember 2026
- 🇬🇧 Support package now asks "What didn't work?" as a required field, so a problem description is always included (file `was-ging-nicht.txt`) alongside the logs. Both systems (Smart & BES2), all 13 languages.
- 🇩🇪 Das Support-Paket fragt jetzt „Was hat nicht funktioniert?" als Pflichtfeld – so liegt immer eine Problem-Beschreibung bei (Datei `was-ging-nicht.txt`), zusätzlich zu den Protokollen. Beide Systeme (Smart & BES2), alle 13 Sprachen.

---

## 1.11.53 · Dezember 2026
- 🇬🇧 Clearer wording: the direct light switch is now called "Light test (on/off)" and explains it's for checking the lamps actually light up. Power Ports now state they have nothing to do with the normal bike light (which has its own connectors). All 13 languages.
- 🇩🇪 Klarere Texte: Der Direkt-Schalter heißt jetzt „Lichttest (ein/aus)" und erklärt, dass man damit prüft, ob die Lampen wirklich leuchten. Die Power Ports sagen jetzt klar, dass sie mit dem normalen Fahrradlicht nichts zu tun haben (das hat eigene Anschlüsse). Alle 13 Sprachen.

---

## 1.11.52 · Dezember 2026
- 🇬🇧 Light (Smart System): "Light enabled" is now a switch — you can enable the light and also deactivate it again (test, with a warning; disabling isn't verified on a bike yet). Added a short intro to the light screen. Power Ports now explain the Low and High Power Port in plain words (what they do, ~1 A/12 W, typical accessories). All 13 languages.
- 🇩🇪 Licht (Smart System): „Licht freigeschaltet" ist jetzt ein Schalter — du kannst das Licht freischalten und auch wieder deaktivieren (Test, mit Warnung; das Deaktivieren ist am Rad noch nicht belegt). Dazu eine kurze Einführung im Licht-Fenster. Die Power Ports erklären jetzt den Low und High Power Port in einfachen Worten (wozu, ~1 A/12 W, typisches Zubehör). Alle 13 Sprachen.

---

## 1.11.51 · Dezember 2026
- 🇬🇧 Light settings (Smart System): the light's "enabled" status is now shown (Light enabled: yes/no), with a dedicated "Enable light" button and a hint for when lamps are connected but the light doesn't work yet. The direct switch is clearer now ("Light on/off now") and is greyed out until the light is enabled. All 13 languages.
- 🇩🇪 Licht-Einstellungen (Smart System): Der Freischalt-Status wird jetzt angezeigt (Licht freigeschaltet: ja/nein), mit eigenem „Licht freischalten"-Knopf und einem Hinweis, wenn Lampen angeschlossen sind, aber das Licht noch nicht geht. Der Direkt-Schalter heißt jetzt klarer „Licht jetzt ein/aus" und ist bis zur Freischaltung ausgegraut. Alle 13 Sprachen.

---

## 1.11.50 · Dezember 2026
- 🇬🇧 Light settings (Smart System): new "Light on/off" switch that writes the light state directly (test — Bosch marks the address writable; whether your bike accepts it shows after the write). Greyed out with a note when the bike doesn't allow it. All 13 languages.
- 🇩🇪 Licht-Einstellungen (Smart System): neuer „Licht an/aus"-Schalter, der den Lichtzustand direkt schreibt (Test — Bosch meldet die Adresse als schreibbar; ob dein Rad es annimmt, zeigt der Schreibversuch). Bei gesperrten Rädern ausgegraut mit Hinweis. Alle 13 Sprachen.

---

## 1.11.49 · Dezember 2026
- 🇬🇧 Read-complete screen: the support box now stands out — accent-highlighted card, "Done" becomes the secondary button, a warm one-line prompt ("Did SelfBike help you? Buy me a coffee ☕") and a gentle pulse on the Ko-fi button. All 13 languages.
- 🇩🇪 Erfolgs-Fenster nach dem Auslesen: Die Unterstützen-Box fällt jetzt auf — hervorgehobene Karte, „Fertig" wird zur Nebenaktion, eine warme Zeile („Hat dir SelfBike geholfen? Spendier mir einen Kaffee ☕") und ein dezentes Pulsieren am Ko-fi-Knopf. Alle 13 Sprachen.

---

## 1.11.48 · Dezember 2026
- 🇬🇧 Start page: "Which system do you have?" heading now matches the top heading size; hint shortened to "Check the charging plug: oval = BES2, square = Smart System". All 13 languages.
- 🇩🇪 Startseite: Überschrift „Welches System hast du?" jetzt so groß wie die obere Überschrift; Hinweis gekürzt auf „Schau auf den Ladestecker: oval = BES2, eckig = Smart System". Alle 13 Sprachen.

---

## 1.11.47 · Dezember 2026
- 🇬🇧 Start page: clearer one-line hint under "Which system do you have?" – check the charging plug: oval = BES2 (older bikes), square = Smart System (replaces the demo hint); tighter gap above the system cards. All 13 languages.
- 🇩🇪 Startseite: klarerer Einzeiler unter „Welches System hast du?" – Ladestecker ansehen: oval = BES2 (ältere Räder), eckig = Smart System (statt Demo-Hinweis); kleinerer Abstand über den System-Karten. Alle 13 Sprachen.

---

## 1.11.46 · Dezember 2026
- 🇬🇧 Start page: the intro text under the heading is now about half as short – same message (maintenance, no tuning, handy for used bikes), fewer words, in all 13 languages.
- 🇩🇪 Startseite: Der Einleitungstext unter der Überschrift ist jetzt rund halb so lang – gleiche Aussage (Wartung, kein Tuning, gut beim Gebrauchtrad), weniger Worte, in allen 13 Sprachen.

---

## 1.11.45 · Dezember 2026
- 🇬🇧 Start page: the APK button now shows the green Android robot instead of a small download arrow, so the Android app is easier to spot.
- 🇩🇪 Startseite: Der APK-Knopf zeigt jetzt das grüne Android-Männchen statt des kleinen Download-Pfeils – so findet man die Android-App leichter.

---

## 1.11.44 · Dezember 2026
- 🇬🇧 Fixed: the in-app Android APK link and the update hint now point to the latest app version (1.0.2) instead of 1.0.1 – re-downloading gives the current app, and older app users see the update hint again.
- 🇩🇪 Fehler behoben: Der In-App-Link zur Android-APK und der Update-Hinweis zeigen jetzt auf die neueste App-Version (1.0.2) statt 1.0.1 – beim Neu-Laden gibt's die aktuelle App, und ältere App-Nutzer sehen wieder den Update-Hinweis.

---

## 1.11.43 · Dezember 2026
- 🇬🇧 The connect hint now also appears once when you tap "Try without a bike" (demo), not only on Connect – so the guidance is seen even when just trying things out.
- 🇩🇪 Der Verbinden-Hinweis erscheint jetzt einmalig auch beim Tippen auf „Ohne Fahrrad ausprobieren" (Demo), nicht nur beim Verbinden – so sieht man die Anleitung auch beim bloßen Ausprobieren.

---

## 1.11.42 · Dezember 2026
- 🇬🇧 Before connecting, a one-time hint now explains how to connect: a PC/laptop is easiest, a phone needs an OTG adapter, and always use a real data cable – with example links for the adapter and cables. Both systems, 13 languages, dismissible.
- 🇩🇪 Vor dem Verbinden erklärt jetzt ein einmaliger Hinweis, wie man sich verbindet: PC/Laptop am einfachsten, am Handy braucht man einen OTG-Adapter, und immer ein echtes Datenkabel – mit Beispiel-Links für Adapter und Kabel. Beide Systeme, 13 Sprachen, ausblendbar.

---

## 1.11.41 · Dezember 2026
- 🇬🇧 Help & FAQ is now available in Hungarian too – it was the only language still missing, so the whole FAQ is now in all 13 languages.
- 🇩🇪 Hilfe & FAQ gibt es jetzt auch auf Ungarisch – es war die einzige noch fehlende Sprache, damit ist die komplette FAQ jetzt in allen 13 Sprachen.

---

## 1.11.40 · Dezember 2026
- 🇬🇧 Help & FAQ: new entry "The connection drops in the middle of reading out" (disconnect the phone app's Bluetooth, use a short good data cable, plug directly into a USB port, keep the display awake) plus a more detailed cable recommendation. 12 languages.
- 🇩🇪 Hilfe & FAQ: neuer Punkt „Die Verbindung bricht mitten im Auslesen ab" (Bluetooth der Handy-App trennen, kurzes gutes Datenkabel, direkt an einen USB-Port, Display wach lassen) und eine ausführlichere Kabel-Empfehlung. 12 Sprachen.

---

## 1.11.39 · Dezember 2026
- 🇬🇧 When connecting or reading out fails (or the browser isn't supported), the connect/progress screen now shows a clear note linking to the Help & FAQ, so fewer people get stuck (both systems, all 13 languages).
- 🇩🇪 Wenn das Verbinden oder Auslesen fehlschlägt (oder der Browser nicht unterstützt wird), zeigt der Verbinden-/Fortschritts-Bildschirm jetzt einen klaren Hinweis mit Link zur Hilfe & FAQ, damit weniger Leute hängenbleiben (beide Systeme, alle 13 Sprachen).

---

## 1.11.38 · Dezember 2026
- 🇬🇧 Connect screen now adds a tip to disconnect the phone app's Bluetooth link to the bike before reading, so the readout doesn't stall (both systems, all 13 languages). Prompted by a forum report on a COBI bike.
- 🇩🇪 Verbinden-Bildschirm weist jetzt darauf hin, vor dem Auslesen die Bluetooth-Verbindung der Handy-App zum Rad zu trennen, damit das Auslesen nicht stockt (beide Systeme, alle 13 Sprachen). Angeregt durch eine Forum-Rückmeldung zu einem COBI-Bike.

---

## 1.11.37 · Dezember 2026
- 🇬🇧 Service page now clearly notes that entering a service only resets the service reminder in the display and is not proof that a service was carried out (both systems, all 13 languages).
- 🇩🇪 Die Service-Seite weist jetzt klar darauf hin, dass das Eintragen eines Service nur die Service-Erinnerung im Display zurücksetzt und kein Nachweis für einen durchgeführten Service ist (beide Systeme, alle 13 Sprachen).

---

## 1.11.36 · Dezember 2026
- 🇬🇧 Consistency: German generic references now consistently spelled "E-Bike" in both systems (BES2 and BES3); Bosch product names (eBike Lock, eBike ABS, Bosch eBike Systems) keep their original spelling. Other languages unchanged.
- 🇩🇪 Konsistenz: Generische Erwähnungen heißen im Deutschen jetzt durchgängig „E-Bike" in beiden Systemen (BES2 und BES3); Bosch-Produktnamen (eBike Lock, eBike ABS, Bosch eBike Systems) bleiben in ihrer Schreibweise. Andere Sprachen unverändert.

---

## 1.11.35 · Dezember 2026
- 🇬🇧 The header now shows "Last read: <date/time>" after a readout, in both systems (BES2 and BES3), in all 13 languages. Added a release-time i18n check (tools/check-i18n.mjs) that verifies every language is complete.
- 🇩🇪 Der Kopf zeigt jetzt „Zuletzt gelesen: <Datum/Uhrzeit>" nach dem Auslesen, in beiden Systemen (BES2 und BES3), in allen 13 Sprachen. i18n-Vollständigkeits-Check fürs Release ergänzt (tools/check-i18n.mjs).

---

## 1.11.34 · Dezember 2026
- 🇬🇧 Error banner now uses the language system in both systems (message, "support package" button, aria-label) instead of hardcoded German. Long bike names in the header wrap to two lines instead of being cut off. Filled a localisation gap: 84 previously German-only strings (fault-memory clearing, ride modes, bike categories, session log and more) are now translated in all 13 languages.
- 🇩🇪 Fehler-Banner läuft jetzt in beiden Systemen übers Sprachsystem (Meldung, „Support-Paket"-Knopf, aria-label) statt fest auf Deutsch. Lange Fahrradnamen im Kopf brechen auf zwei Zeilen um, statt abgeschnitten zu werden. Übersetzungslücke geschlossen: 84 bisher nur deutsche Texte (Fehlerspeicher löschen, Fahrmodi, Fahrrad-Kategorien, Protokoll u. a.) sind jetzt in allen 13 Sprachen übersetzt.

---

## 1.11.33 · Dezember 2026
- 🇬🇧 Service tile in the PDF report now also shows a service due by date only: if only a date is set (no kilometres), the tile shows the date and "in X days" / "X days overdue" instead of "none, not set". Affects both systems (BES2 and BES3). All 13 languages.
- 🇩🇪 Service-Kachel im PDF-Bericht zeigt jetzt auch einen reinen Datums-Service: Ist nur ein Datum gesetzt (keine Kilometer), steht in der Kachel das Datum und „in X Tagen" / „seit X Tagen fällig" statt „keiner, nicht eingestellt". Betrifft beide Systeme (BES2 und BES3). Alle 13 Sprachen.

---

## 1.11.32 · Dezember 2026
- 🇬🇧 PDF report now flags an ID conflict even when the control unit returns no valid bike ID: if the control unit responds but is not paired to this bike (swapped or retrofitted), the report shows "parts do not match" instead of staying silent. Until now this only showed on screen, not in the PDF. All 13 languages.
- 🇩🇪 PDF-Bericht meldet den ID-Konflikt jetzt auch, wenn die Bedieneinheit keine gültige Bike-ID liefert: Antwortet die Bedieneinheit, ist aber nicht zu diesem Rad eingelernt (getauscht oder nachgerüstet), steht im Bericht „Teile passen nicht zusammen" statt bisher nichts. Vorher war das nur am Bildschirm sichtbar, nicht im PDF. Alle 13 Sprachen.

---

## 1.11.31 · Dezember 2026
- 🇬🇧 Winter battery tip rewritten with more precise advice: cool & dry storage is fine (even light frost down to about −10 °C does no harm), charge to 30–60 %, let a cold battery acclimatise 2–3 h before charging, and the risky direction is warm→cold, not cold→warm. The tip now also appears on the BES2 page, in all 13 languages.
- 🇩🇪 Winter-Akkutipp mit genaueren Infos überarbeitet: kühl & trocken lagern ist in Ordnung (auch leichter Frost bis etwa −10 °C schadet nicht), auf 30–60 % laden, kalten Akku vor dem Laden 2–3 h akklimatisieren lassen, und heikel ist warm→kalt, nicht kalt→warm. Der Tipp erscheint jetzt auch auf der BES2-Seite, in allen 13 Sprachen.

---

## 1.11.30 · Dezember 2026
- 🇬🇧 Security: all pages (start, BES2, help, compatibility list) now have a strict Content Security Policy like the Smart page – only SelfBike's own scripts may run and data may only go to SelfBike's own services. Page scripts moved from the HTML into separate files for this. No visible change.
- 🇩🇪 Sicherheit: Alle Seiten (Start, BES2, Hilfe, Kompatibilitätsliste) haben jetzt eine strenge Sicherheitsrichtlinie (CSP) wie die Smart-Seite – nur SelfBikes eigene Skripte dürfen laufen und Daten nur an SelfBikes eigene Dienste gehen. Die Seiten-Skripte stehen dafür jetzt in eigenen Dateien statt im HTML. Optisch ändert sich nichts.

---

## 1.11.29 · Dezember 2026
- 🇬🇧 Smart System: the ride-mode settings table in the report now also shows Traction control (off/low/medium/high) and Drivetrain Tensioner (on/off) for CX Gen5 motors – matched against the Bosch Flow app. Columns appear only when the bike reports these values.
- 🇩🇪 Smart System: Die Fahrmodus-Einstellungen im Report zeigen jetzt auch Traktionskontrolle (Aus/Niedrig/Mittel/Hoch) und Drivetrain Tensioner (An/Aus) für CX-Gen5-Motoren – abgeglichen mit der Bosch-Flow-App. Die Spalten erscheinen nur, wenn das Rad die Werte liefert.

---

## 1.11.28 · Dezember 2026
- 🇬🇧 Smart System: new seasonal winter tip on the start page (1 Oct–31 Mar) with Bosch-based battery care – store at 30–60 %, keep it out of the cold at room temperature, charge only at 0–40 °C. Dismissible per season, in all 13 languages.
- 🇩🇪 Smart System: neuer saisonaler Winter-Hinweis auf der Startseite (1. Okt–31. März) mit Akkupflege nach Bosch – bei 30–60 % lagern, nicht in der Kälte (Zimmertemperatur), nur bei 0–40 °C laden. Pro Saison schließbar, in allen 13 Sprachen.

---

## 1.11.27 · Dezember 2026
- 🇬🇧 Smart System: removed the "current campaign" box from the support card – leaner and more compact.
- 🇩🇪 Smart System: Den „Aktuelle Aktion"-Kasten aus der Unterstützungs-Karte entfernt – schlanker und kompakter.

---

## 1.11.26 · Dezember 2026
- 🇬🇧 Smart System: tidier support card in the "done" window (reading and changes) – smaller ring, shorter wording, colored Ko-fi cup on the button, with the live donation bar and the Instagram/TikTok icons kept.
- 🇩🇪 Smart System: aufgeräumtere Unterstützungs-Karte im „Fertig"-Fenster (Auslesen und Ändern) – kleinerer Ring, kürzerer Text, farbiger Ko-fi-Becher auf dem Button; der Live-Spendenbalken und die Instagram-/TikTok-Icons bleiben.

---

## 1.11.25 · Dezember 2026
- 🇬🇧 Smart System: the diagnostic export now also contains the raw per-ride-mode settings (address 4240), including the not-yet-decoded CX Gen5 fields (traction control / drivetrain tensioner) – so they can be added verified later. Plus a gentler connect (short settle delay) and a fix against a crash when the connection drops mid-read.
- 🇩🇪 Smart System: Der Diagnose-Export enthält jetzt auch die rohen Fahrmodus-Einstellungen (Adresse 4240), inklusive der noch nicht gedeuteten CX-Gen5-Felder (Traktionskontrolle / Drivetrain Tensioner) – damit sie später gesichert ergänzt werden können. Dazu ein sanfterer Verbindungsaufbau (kurze Einschwing-Pause) und ein Fix gegen einen Absturz, wenn die Verbindung mitten im Lesen abbricht.

---

## 1.11.24 · Dezember 2026
- 🇬🇧 Battery health report: the second battery (range extender / PowerMore) now also shows deep discharges and time in overheat protection – the same six lines as the main battery. Thanks to the forum contributor for the complete scan.
- 🇩🇪 Akku-Report: Der Zusatzakku (Range-Extender / PowerMore) zeigt jetzt auch Tiefentladungen und Zeit im Überhitzungsschutz – dieselben sechs Zeilen wie der Hauptakku. Danke an den Forum-Nutzer für den Komplett-Scan.

---

## 1.11.23 · Dezember 2026
- 🇬🇧 BES2 readout: the saved protocol now shows the current cell voltage (lowest/highest cell + imbalance) as a clear line – not only in the on-screen overview. Thanks to the forum contributor for the suggestion.
- 🇩🇪 BES2-Auslesung: Das gespeicherte Protokoll zeigt jetzt die aktuelle Zellspannung (niedrigste/höchste Zelle + Abweichung) als klare Zeile – nicht mehr nur in der Bildschirm-Übersicht. Danke an den Forum-Nutzer für den Hinweis.

---

## 1.11.22 · Dezember 2026
- 🇬🇧 Added 106 more BES2 / Classic Line fault codes to the error catalogue in all 13 languages, so fewer codes appear as "—" when reading the error memory. Thanks to the forum contributor who shared the list.
- 🇩🇪 106 weitere BES2-/Classic-Line-Fehlercodes in den Fehlerkatalog aufgenommen, in allen 13 Sprachen – so erscheinen beim Auslesen des Fehlerspeichers weniger Codes als „—". Danke an den Forum-Nutzer, der die Liste geschickt hat.

---

## 1.11.21 · Dezember 2026
- 🇬🇧 Removed the "no advertising" wording from the privacy notice and the README (there are no ads; this just keeps options open). "No cookies / no tracking" stays.
- 🇩🇪 Formulierung „ohne Werbung" aus dem Datenschutz-Hinweis und der README entfernt (es gibt keine Werbung; das hält nur Optionen offen). „Keine Cookies / kein Tracking" bleibt.

---

## 1.11.20 · Dezember 2026
- 🇬🇧 Added an anonymous page-view counter (visits per session + total hits, by country), shown only in the admin view. No IP, no cookies. Privacy policy updated accordingly.
- 🇩🇪 Anonyme Seitenaufruf-Zählung ergänzt (Besuche pro Sitzung + Aufrufe gesamt, nach Land) – nur in der Admin-Ansicht sichtbar. Keine IP, keine Cookies. Datenschutz entsprechend angepasst.

---

## 1.11.19 · Dezember 2026
- 🇬🇧 The PDF report now also shows the statistics reset date next to the per-mode usage table (previously it only appeared in the fallback view).
- 🇩🇪 Der PDF-Bericht zeigt das Datum des Statistik-Resets jetzt auch an der Fahrmodus-Tabelle (vorher nur in der Ersatzansicht).

---

## 1.11.18 · Dezember 2026
- 🇬🇧 Distance per riding mode is now identical in the app and the PDF report: both show OFF, the modes and "Other". "Other" is no longer dropped from the PDF when its energy rounds slightly negative – so no kilometres go missing and the total adds up again.
- 🇩🇪 Strecke je Fahrmodus ist jetzt in App und PDF-Bericht identisch: beide zeigen OFF, die Modi und „Andere". „Andere" fällt im PDF nicht mehr weg, wenn seine Energie minimal negativ ist – so gehen keine Kilometer verloren und das Gesamt stimmt wieder.

---

## 1.11.17 · November 2026
- 🇬🇧 Used-bike check: corrected the eBike Lock tip. With the Smart System the display is the key, so a bike isn't simply "locked" — the point is that the seller must remove it from their Flow account, otherwise they keep control (can lock it or report it stolen). In all 13 languages.
- 🇩🇪 Gebrauchtrad-Check: eBike-Lock-Hinweis korrigiert. Beim Smart System ist das Display der Schlüssel, das Rad bleibt also nicht einfach „gesperrt" — wichtig ist, dass der Verkäufer es aus seinem Flow-Konto entfernt, sonst behält er die Kontrolle (kann sperren oder als gestohlen melden). In allen 13 Sprachen.

---

## 1.11.16 · November 2026
- 🇬🇧 After every read-out, the "support the project" box now also invites you to follow SelfBike for free on Instagram (@selfcod3r) and TikTok (@s3lfcod3r) — with coloured brand icons. In Smart (BES3) and Classic (BES2), all 13 languages.
- 🇩🇪 Nach jedem Auslesen lädt der „Projekt unterstützen"-Block jetzt auch ein, SelfBike kostenlos auf Instagram (@selfcod3r) und TikTok (@s3lfcod3r) zu folgen — mit farbigen Marken-Icons. In Smart (BES3) und Classic (BES2), alle 13 Sprachen.

---

## 1.11.15 · November 2026
- 🇬🇧 Help & FAQ: new "Good to know" section with 7 entries — which system (BES2/BES3, incl. display + charging-port shape), missing km in the usage table, what "Other" means, connection drop when opening the PDF, third-party displays (COBI/SmartphoneHub), dual battery, and iPhone/Mac support. In all 12 FAQ languages.
- 🇩🇪 Hilfe & FAQ: neuer Abschnitt „Gut zu wissen" mit 7 Einträgen — welches System (BES2/BES3, inkl. Display + Steckerform), fehlende km in der Nutzung, was „Andere" bedeutet, Verbindungsabbruch beim PDF, Fremd-Displays (COBI/SmartphoneHub), Zusatzakku und iPhone/Mac. In allen 12 FAQ-Sprachen.

---

## 1.11.14 · November 2026
- 🇬🇧 Start page footer: tidier 3-line layout (links · legal · version) and the Instagram + TikTok icons now show in their brand colours.
- 🇩🇪 Startseiten-Fußzeile: aufgeräumtes 3-Zeilen-Layout (Links · Rechtliches · Version) und die Instagram- + TikTok-Icons jetzt in Markenfarben.

---

## 1.11.13 · November 2026
- 🇬🇧 Start page footer: added Instagram and TikTok links (with icons) to the SelfBike channels.
- 🇩🇪 Startseiten-Fußzeile: Instagram- und TikTok-Links (mit Icon) zu den SelfBike-Kanälen ergänzt.

---

## 1.11.12 · November 2026
- 🇬🇧 Report (components): the second battery now lists its rows in the same order as the main battery (charge cycles, then state of health) — before it looked swapped. Cosmetic only, same for BES2 and Smart.
- 🇩🇪 Bericht (Komponenten): der Zusatzakku listet seine Zeilen jetzt in derselben Reihenfolge wie der Hauptakku (Ladungen verbraucht, dann Gesundheit/SOH) — vorher wirkte es vertauscht. Nur optisch, bei BES2 und Smart gleich.

---

## 1.11.11 · November 2026
- 🇬🇧 Start page: the two system cards are now row-aligned — each line (Displays / Motors / Model year / Connection) sits at the same height in both cards, even when one line wraps to more rows. Measured synchronously so it also works when the tab is in the background.
- 🇩🇪 Startseite: die beiden System-Karten stehen jetzt Zeile für Zeile exakt nebeneinander — jede Zeile (Displays / Motoren / Baujahr / Verbindung) auf gleicher Höhe in beiden Karten, auch wenn eine Zeile mehr umbricht. Synchron gemessen, damit es auch im Hintergrund-Tab klappt.

---

## 1.11.10 · November 2026
- 🇬🇧 Start page: the BES2 and BES3 cards are cleaner and consistent. Each now shows an "On the handlebar: …" box (the displays you recognise), the motor lines, the model year (BES2 from 2014, BES3 from 2022) and one identical connection line. Icons and buttons unchanged. All 13 languages.
- 🇩🇪 Startseite: die BES2- und BES3-Karten sind aufgeräumter und einheitlich. Jede zeigt jetzt eine „Am Lenker: …"-Box (die Displays, die du erkennst), die Motorlinien, das Baujahr (BES2 ab 2014, BES3 ab 2022) und eine identische Verbindungszeile. Icons und Buttons unverändert. In allen 13 Sprachen.

---

## 1.11.9 · November 2026
- 🇬🇧 Report layout (BES2 + Smart): with two batteries, the second battery's health block now sits directly beneath the first one in the same column, instead of stretching across the full width below.
- 🇩🇪 Bericht-Layout (BES2 + Smart): bei zwei Akkus steht der Gesundheits-Block des Zusatzakkus jetzt direkt unter dem von Akku 1 in derselben Spalte, statt als breiter Block über die volle Breite darunter.

---

## 1.11.8 · November 2026
- 🇬🇧 Smart report (Gen 5): the second battery now gets its own full "Battery health" section — state of health, charge cycles, temperature min/max and capacity, the same as on BES2. Previously it was shown as a single line only.
- 🇩🇪 Smart-Bericht (Gen 5): der Zusatzakku bekommt jetzt einen eigenen vollen „Akku-Gesundheit"-Block — Zustand, Ladezyklen, Temperatur min/max und Kapazität, genau wie bei BES2. Vorher stand er nur als einzelne Zeile da.

---

## 1.11.7 · November 2026
- 🇬🇧 BES2 demo (Gen 2–4): the demo read now ends with the same "done ✓ + Ko-fi support" card as a real readout and as the Smart system. On a real BES2 readout this card already appeared — only the demo had closed the window too early.
- 🇩🇪 BES2-Demo (Gen 2–4): der Demo-Auslesevorgang endet jetzt mit derselben „fertig ✓ + Ko-fi-Unterstützen"-Karte wie ein echtes Auslesen und wie beim Smart System. Beim echten BES2-Auslesen kam die Karte schon immer — nur die Demo hatte das Fenster zu früh geschlossen.

---

## 1.11.6 · November 2026
- 🇬🇧 BES2 report (Gen 2–4): the second battery now gets its own full "Battery health" section — state of health, charge cycles, min/max temperature, lowest cell voltage, cell imbalance and capacity, the same detail as the main battery. The values are already read, so there is nothing extra to scan.
- 🇩🇪 BES2-Bericht (Gen 2–4): der Zusatzakku bekommt jetzt einen eigenen vollen „Akku-Gesundheit"-Block — Zustand, Ladezyklen, Temperatur min/max, niedrigste Zellspannung, Zellabweichung und Kapazität, dieselbe Tiefe wie der Hauptakku. Die Werte werden schon gelesen, es braucht keine zusätzliche Abfrage.

---

## 1.11.5 · November 2026
- 🇬🇧 BES2 report & ride stats (Gen 2–4): riding modes now match Bosch's own dealer report — OFF/ECO/TOUR/eMTB/TURBO plus an "Other" row that gathers the user modes 1–4 and any untracked kilometres. The rows now add up exactly to the total distance (odometer) and the total motor energy.
- 🇩🇪 BES2-Bericht & Fahr-Statistik (Gen 2–4): die Fahrmodi sind jetzt wie in Boschs eigenem Händlerbericht — OFF/ECO/TOUR/eMTB/TURBO plus eine Zeile „Andere", die die User-Modi 1–4 und nicht zugeordnete Kilometer zusammenfasst. Die Zeilen summieren sich jetzt exakt auf die Gesamtstrecke (Tacho) und die Gesamt-Motor-Energie.

---

## 1.11.4 · November 2026
- 🇬🇧 BES2 PDF report (Gen 2–4): you can now type the bike's brand & model right in the report bar – it's saved per bike and appears in the report and the PDF file name. Until you enter it, "Brand/model" stays empty ("—") instead of wrongly showing the motor type (e.g. BDU450CX) as the bike name. Energy per riding mode now adds up exactly to the total distance.
- 🇩🇪 BES2-PDF-Bericht (Gen 2–4): Marke & Modell des Rads lassen sich jetzt direkt in der Bericht-Leiste eintippen – pro Rad gespeichert, im Bericht und im PDF-Dateinamen. Bis du es einträgst, bleibt „Marke/Modell" leer („—"), statt fälschlich den Motortyp (z. B. BDU450CX) als Radnamen zu zeigen. Die Energie je Fahrmodus summiert sich jetzt exakt zur Gesamtstrecke.

---

## 1.11.3 · November 2026
- 🇬🇧 BES2 PDF report (Gen 2–4) – several fixes: (1) the light power (W) shows reliably again; (2) energy per riding mode and Wh/km are now included – the unit was verified from Bosch's own ODX (energy is stored in 100-joule units, so Wh = raw × 100 ÷ 3600); (3) the empty "Battery health" section is hidden on older batteries that report no health data, and the display's unreliable charge reading is no longer shown as a wrong percentage; (4) brand/model now updates live when you type the bike name.
- 🇩🇪 BES2-PDF-Bericht (Gen 2–4) – mehrere Korrekturen: (1) die Lichtleistung (W) wird wieder zuverlässig angezeigt; (2) Energie je Fahrmodus und Wh/km sind jetzt enthalten – die Einheit ist aus Boschs eigener ODX belegt (Energie in 100-Joule-Einheiten, also Wh = Rohwert × 100 ÷ 3600); (3) der leere „Akku-Gesundheit"-Block wird bei älteren Akkus ohne Gesundheitsdaten ausgeblendet, und der unzuverlässige Display-Ladewert wird nicht mehr als falscher Prozentwert gezeigt; (4) Marke/Modell aktualisiert sich jetzt live beim Eintippen des Radnamens.

---

## 1.11.2 · November 2026
- 🇬🇧 Smart System ride stats (in the app): the "Other" category is back – riding modes you used earlier that are no longer active are summed up and shown as "Other" (as in the Bosch report), with a short note explaining it. The PDF report already showed it.
- 🇩🇪 Smart-System-Fahrstatistik (in der App): Die Kategorie „Andere" ist wieder da – früher genutzte, nicht mehr aktive Fahrmodi werden zusammengerechnet und als „Andere" angezeigt (wie im Bosch-Bericht), mit einem kurzen erklärenden Hinweis. Im PDF-Bericht war sie schon.

---

## 1.11.1 · November 2026
- 🇬🇧 Contribute to the list: new entries are now tidied automatically the same way – the year is moved to the end and capitalisation is normalised per word – so the tested-bikes list stays clean going forward.
- 🇩🇪 Zur Liste beitragen: Neue Einträge werden jetzt automatisch genauso aufgeräumt – Baujahr ans Ende, Schreibweise pro Wort vereinheitlicht – damit die Getestete-Räder-Liste dauerhaft sauber bleibt.

---

## 1.11.0 · November 2026
- 🇬🇧 Tested-bikes list: the bike names are tidier now – the year always comes at the end (not sometimes in front), odd capitalisation is fixed (e.g. "2024 reaction" → "Reaction 2024", "EDITOR HYBRID" → "Editor Hybrid"), and more multi-word brands (Tern, Tour de Suisse, HNF Nicolai, Urban Jungle …) group correctly.
- 🇩🇪 Getestete-Räder-Liste: Die Rad-Namen sind aufgeräumt – das Baujahr steht jetzt immer hinten (nicht mal vorne), schiefe Groß-/Kleinschreibung ist korrigiert (z. B. „2024 reaction" → „Reaction 2024", „EDITOR HYBRID" → „Editor Hybrid"), und mehr mehrwortige Marken (Tern, Tour de Suisse, HNF Nicolai, Urban Jungle …) werden richtig gruppiert.

---

## 1.10.99 · November 2026
- 🇬🇧 Contribute to the list: the bike is now entered as brand + model separately. The brand comes from a suggestion list (pick or type), prefilled from the bike where possible. If your brand isn't listed yet, just type it — a note says it will be reviewed and added by the admin.
- 🇩🇪 Zur Liste beitragen: Das Rad wird jetzt als Marke + Modell getrennt eingegeben. Die Marke kommt aus einer Vorschlagsliste (auswählen oder tippen), wo möglich aus dem Rad vorausgefüllt. Ist deine Marke noch nicht dabei, tipp sie einfach – ein Hinweis sagt, dass der Admin sie prüft und ergänzt.

---

## 1.10.98 · November 2026
- 🇬🇧 Smart System fault list: the obsolete-code block list now also covers codes whose number contains hex letters (e.g. 1B0000) — before, only all-digit codes were hidden (264). All 340 obsolete "old codes" from Bosch's catalog are now reliably hidden.
- 🇩🇪 Smart-System-Fehlerliste: Die Sperrliste für veraltete Codes erfasst jetzt auch Codes mit Buchstaben in der Nummer (z. B. 1B0000) — vorher nur reine Ziffern-Codes (264). Alle 340 veralteten „alten Codes" aus dem Bosch-Katalog werden jetzt zuverlässig ausgeblendet.

---

## 1.10.97 · November 2026
- 🇬🇧 Smart System fault list: the obsolete "old codes" that Bosch marks as no longer used (e.g. 120112, 542001) are actually hidden again. A mismatch (the codes are shown in hex but were compared as decimal) had let them slip through the filter despite being on the hide list. They can't be cleared on the bike and only caused confusion.
- 🇩🇪 Smart-System-Fehlerliste: Die veralteten „alten Codes", die Bosch als nicht mehr verwendet führt (z. B. 120112, 542001), werden jetzt wieder wirklich ausgeblendet. Ein Vergleichsfehler (die Codes werden als Hex angezeigt, wurden aber dezimal verglichen) hatte sie trotz Sperrliste durchrutschen lassen. Sie sind am Rad nicht löschbar und sorgten nur für Verwirrung.

---

## 1.10.96 · November 2026
- 🇬🇧 Compatibility list: known brand spellings are unified on contribution now (e.g. "R&M"/"Riese Müller" → "Riese & Müller", "Ktm" → "KTM", "Isy" → "i:SY"), so new entries stay consistent.
- 🇩🇪 Kompatibilitätsliste: Bekannte Marken-Schreibweisen werden beim Beitragen jetzt vereinheitlicht (z. B. „R&M"/„Riese Müller" → „Riese & Müller", „Ktm" → „KTM", „Isy" → „i:SY"), damit neue Einträge einheitlich bleiben.

---

## 1.10.95 · November 2026
- 🇬🇧 Compatibility list: contributed bike names are tidied up automatically now — article/order numbers are stripped from the model field (brand + year kept) and all-lowercase names are capitalised. Real model names (e.g. R960i, ONE77, 920) are preserved. Keeps the public list clean.
- 🇩🇪 Kompatibilitätsliste: Beigetragene Rad-Namen werden jetzt automatisch aufgeräumt — Artikel-/Bestellnummern werden aus dem Modellfeld entfernt (Marke + Jahr bleiben), komplett klein getippte Namen groß geschrieben. Echte Modellkürzel (z. B. R960i, ONE77, 920) bleiben erhalten. Hält die öffentliche Liste sauber.

---

## 1.10.94 · November 2026
- 🇬🇧 Riding modes (Smart System): only the currently active modes are now shown by name (in the app and the PDF report). Old/unconfigured mode slots that the bike only keeps statistics for – but gives no name for – are no longer listed as a cryptic code; in the PDF their distance is counted under "Other", so the totals still add up.
- 🇩🇪 Fahrmodi (Smart System): Es werden nur noch die aktuell aktiven Modi mit Namen angezeigt (in der App und im PDF-Bericht). Alte/nicht konfigurierte Modus-Slots, für die das Rad nur noch eine Statistik, aber keinen Namen hat, erscheinen nicht mehr als kryptischer Code; im PDF zählt ihre Strecke unter „Andere", damit die Summen weiter stimmen.

---

## 1.10.93 · November 2026
- 🇬🇧 Saving changes now works on the phone again: the backup before a change no longer uses the desktop-only "Save as" dialog (which Android rejects instantly with "aborted", so nothing could be changed). On Android the backup is now saved straight to Downloads/SelfBike, like the support package and the PDF report.
- 🇩🇪 Ändern am Handy geht wieder: Das Backup vor einer Änderung nutzt nicht mehr den reinen Desktop-Dialog „Speichern unter" (den Android sofort mit „abgebrochen" ablehnt, sodass gar nichts geändert werden konnte). Auf Android wird das Backup jetzt direkt nach Downloads/SelfBike gespeichert – wie Support-Paket und PDF-Bericht.
- 🇬🇧 Light: when the light is locked by the manufacturer, a short note now explains why (e.g. speed pedelecs, where the light must stay on at all times).
- 🇩🇪 Licht: Wenn das Licht vom Hersteller gesperrt ist, erklärt jetzt ein kurzer Hinweis warum (z. B. S-Pedelecs, wo durchgehend Licht Pflicht ist).

---

## 1.10.92 · November 2026
- 🇬🇧 USB connection hardened (especially on Android): all device operations now run strictly one after another (no overlapping transfers that Android rejects), no transfers are attempted after the connection closes, and a briefly lost USB interface is re-claimed once automatically before giving up – fewer crashes and error floods on flaky connections.
- 🇩🇪 USB-Verbindung gehärtet (vor allem auf Android): Alle Geräte-Operationen laufen jetzt strikt nacheinander (keine überlappenden Transfers, die Android ablehnt), nach dem Schließen werden keine Transfers mehr versucht, und eine kurz verlorene USB-Schnittstelle wird einmal automatisch neu beansprucht, bevor aufgegeben wird – weniger Abstürze und Fehlerfluten bei wackeligen Verbindungen.

---

## 1.10.91 · November 2026
- 🇬🇧 More robust connection: only one keepalive runs at a time and it times out faster (no pile-up if the bike is slow or unresponsive), the keepalive timer stops immediately when the connection drops, and „Read again" after a lost connection no longer crashes – it cleanly leads back to reconnecting.
- 🇩🇪 Robustere Verbindung: Es läuft nur noch ein Lebenszeichen gleichzeitig und mit kürzerem Timeout (kein Stau bei langsamem/stummem Rad), der Keepalive-Timer stoppt sofort beim Abbruch, und „Neu auslesen" nach Verbindungsverlust stürzt nicht mehr ab – es führt sauber zum Neu-Verbinden.

---

## 1.10.90 · November 2026
- 🇬🇧 Fixed: riding modes showed as internal codes instead of their names in the PDF report (regression from 1.10.88). Names come from the bike's mode-name list again, and the settings table no longer lists unnamed, unused modes.
- 🇩🇪 Behoben: Fahrmodi wurden im PDF-Bericht als interne Kennungen statt mit ihren Namen angezeigt (Regression aus 1.10.88). Die Namen kommen wieder aus der Modus-Namensliste des Rads, und die Einstellungstabelle listet keine namenlosen, ungenutzten Modi mehr.

---

## 1.10.89 · November 2026
- 🇬🇧 Outdated BES3 fault codes that Bosch marks as „no longer used / can be ignored" (e.g. 120112) are no longer shown – they also appear on current software and can't be cleared on the bike, so they only caused confusion.
- 🇩🇪 Veraltete BES3-Fehlercodes, die Bosch als „nicht mehr verwendet / kann ignoriert werden" führt (z. B. 120112), werden nicht mehr angezeigt – sie tauchen auch mit aktueller Software auf und sind am Rad nicht löschbar, sorgten also nur für Verwirrung.

---

## 1.10.88 · November 2026
- 🇬🇧 Ride-mode usage in the PDF report now covers all available riding modes, not only the active ones – modes you used earlier (e.g. Tour+, Sport) now appear with their distance instead of going missing.
- 🇩🇪 Die Fahrmodus-Nutzung im PDF-Bericht deckt jetzt alle verfügbaren Fahrmodi ab, nicht nur die aktiven – früher genutzte Modi (z. B. Tour+, Sport) erscheinen so mit ihrer Strecke, statt zu fehlen.

---

## 1.10.87 · November 2026
- 🇬🇧 PDF service report: the riding-mode settings column is now labelled „Extended Boost" (Bosch's official term) instead of „Boost".
- 🇩🇪 PDF-Servicebericht: Die Fahrmodus-Spalte heißt jetzt „Extended Boost" (offizielle Bosch-Bezeichnung) statt „Boost".

---

## 1.10.86 · November 2026
- 🇬🇧 Fixed the BES2/BES3 system icons on the start page not showing in the installed app – they were missing from the offline cache (service worker precache).
- 🇩🇪 BES2/BES3-System-Icons auf der Startseite, die in der installierten App nicht angezeigt wurden, behoben – sie fehlten im Offline-Cache (Service-Worker-Precache).

---

## 1.10.85 · November 2026
- 🇬🇧 Hungarian added as the 13th language – the whole app, start page, PDF report, fault-code catalog, explain-mode tips, tested-bikes list and contribute dialog are now fully translated.
- 🇩🇪 Ungarisch als 13. Sprache ergänzt – die ganze App, Startseite, PDF-Bericht, Fehlercode-Katalog, Erklär-Tipps, Getestete-Räder-Liste und der Beitragen-Dialog sind jetzt vollständig übersetzt.

---

## 1.10.84 · November 2026
- 🇬🇧 Start page now mentions buying/selling used bikes: read the bike out before buying, or print a PDF report to include when selling.
- 🇩🇪 Startseite weist jetzt auf Gebrauchtkauf/Verkauf hin: vor dem Kauf auslesen oder beim Verkauf ein PDF-Protokoll zum Beilegen drucken.

---

## 1.10.83 · November 2026
- 🇬🇧 The bosch-bes3-reader credit in the footer is now shown in all 12 languages.
- 🇩🇪 Der bosch-bes3-reader-Credit im Footer wird jetzt in allen 12 Sprachen angezeigt.

---

## 1.10.82 · November 2026
- 🇬🇧 The bosch-bes3-reader credit now appears only on the Smart/BES3 page (where its data is used), with the full wording; removed from the start page.
- 🇩🇪 Der bosch-bes3-reader-Credit steht jetzt nur noch auf der Smart/BES3-Seite (wo seine Daten genutzt werden), im vollen Wortlaut; von der Startseite entfernt.

---

## 1.10.81 · November 2026
- 🇬🇧 Compatibility list: Riese & Müller spellings (R&M, Riese, Riese Müller) are now grouped under one brand instead of showing as separate entries.
- 🇩🇪 Kompatibilitätsliste: Riese-&-Müller-Schreibweisen (R&M, Riese, Riese Müller) werden jetzt unter einer Marke zusammengefasst statt als getrennte Einträge.

---

## 1.10.80 · November 2026
- 🇬🇧 BES2: the PDF report now also shows the lighting power in watts (like the Bosch service report).
- 🇩🇪 BES2: Der PDF-Bericht zeigt jetzt auch die Lichtleistung in Watt (wie im Bosch-Service-Bericht).

---

## 1.10.79 · November 2026
- 🇬🇧 BES2: the lighting power setting is no longer marked "Beta" (now confirmed working on a real bike), and "Delete reminder" in the service section is now a clear button near the top (most people just want the reminder gone, without logging a service).
- 🇩🇪 BES2: Die Einstellung „Leistung der Beleuchtung" trägt kein „Beta" mehr (am echten Rad bestätigt), und „Erinnerung löschen" im Service-Bereich ist jetzt ein deutlicher Knopf weiter oben (die meisten wollen nur die Erinnerung weg, ohne einen Service einzutragen).

---

## 1.10.78 · November 2026
- 🇬🇧 The bosch-bes3-reader credit now only shows where its data is actually used (Smart/BES3 and start page); removed from the BES2 footer, since BES2 is fully our own work.
- 🇩🇪 Der bosch-bes3-reader-Credit erscheint jetzt nur dort, wo seine Daten wirklich genutzt werden (Smart/BES3 und Startseite); aus dem BES2-Footer entfernt, da BES2 komplett eigene Arbeit ist.

---

## 1.10.77 · November 2026
- 🇬🇧 Added a small credit in the page footer for the open address registry from bosch-bes3-reader (Remko Weijnen, CC BY 4.0) – visible on the site and in the app, not just in the repo.
- 🇩🇪 Kleiner Credit im Seitenfußbereich für das offene Adressverzeichnis aus bosch-bes3-reader (Remko Weijnen, CC BY 4.0) ergänzt – sichtbar auf der Seite und in der App, nicht nur im Repo.

---

## 1.10.76 · November 2026
- 🇬🇧 When the bike locks the start mode or walk assist (set by the manufacturer), SelfBike now shows "locked by the manufacturer" instead of just greying the field out – so it's clear it's the bike, not a glitch.
- 🇩🇪 Wenn das Rad den Startmodus oder die Schiebehilfe sperrt (Herstellervorgabe), zeigt SelfBike jetzt „vom Hersteller gesperrt" an, statt das Feld nur auszugrauen – so ist klar, dass es am Rad liegt und kein Fehler ist.

---

## 1.10.75 · November 2026
- 🇬🇧 The "Support SelfBike" button after a read is a filled green button again, so it's easy to spot how to support the project.
- 🇩🇪 Der „SelfBike unterstützen"-Knopf nach dem Auslesen ist wieder ein gefüllter grüner Button, damit gut sichtbar ist, wo man das Projekt unterstützen kann.

---

## 1.10.74 · November 2026
- 🇬🇧 After a read, the "Done" button now sits right under the result (above the support card) instead of below it, so you no longer have to scroll to find how to continue – on smaller phones it was easy to think the app was stuck. The BES2 progress window also scrolls now.
- 🇩🇪 Nach dem Auslesen steht der „Fertig"-Knopf jetzt direkt unter dem Ergebnis (über der Unterstützen-Karte) statt darunter – man muss nicht mehr scrollen, um weiterzukommen; auf kleineren Handys wirkte die App sonst wie „hängen geblieben". Das BES2-Fortschrittsfenster scrollt jetzt außerdem.

---

## 1.10.73 · November 2026
- 🇬🇧 BES2: fixed "My e-bike" still showing the demo after a real read when you had opened the demo first – a real read-out now always replaces the demo view.
- 🇩🇪 BES2: behoben, dass „Mein E-Bike" nach dem Auslesen noch die Demo zeigte, wenn man vorher die Demo geöffnet hatte – ein echtes Auslesen ersetzt jetzt immer die Demo-Ansicht.

---

## 1.10.72 · November 2026
- 🇬🇧 The in-app update banner now downloads the version-named file (SelfBike-1.0.2.apk) instead of the generic SelfBike.apk, so you can tell the versions apart.
- 🇩🇪 Der In-App-Update-Hinweis lädt jetzt die versionierte Datei (SelfBike-1.0.2.apk) statt des allgemeinen SelfBike.apk, damit man die Versionen auseinanderhalten kann.

---

## 1.10.71 · November 2026
- 🇬🇧 Fixed the app/PWA sometimes getting stuck on an old cached version: the service worker now reliably detects a new version, reloads fresh content and clears the old cache – so updates (and the new-version banner) actually reach everyone.
- 🇩🇪 Behoben, dass die App/PWA manchmal auf einer alten, zwischengespeicherten Version hängen blieb: Der Service Worker erkennt jetzt zuverlässig eine neue Fassung, lädt frischen Inhalt und wirft den alten Cache weg – so kommen Updates (und der Neue-Version-Hinweis) wirklich bei allen an.

---

## 1.10.70 · November 2026
- 🇬🇧 App users now get an in-app banner when a newer SelfBike app version is available, with a direct download link – so even people without the SelfStore see updates (e.g. the new PDF export).
- 🇩🇪 App-Nutzer sehen jetzt einen Hinweis in der App, wenn eine neuere SelfBike-App-Version da ist – mit direktem Download-Link, damit auch Leute ohne SelfStore Updates mitbekommen (z. B. den neuen PDF-Export).

---

## 1.10.69 · November 2026
- 🇬🇧 Android app: "Save as PDF" now writes a real PDF straight to Downloads/SelfBike (no printer dialog), so the report is a readable file that's still there after unplugging the bike — like the support package. App version 1.0.2.
- 🇩🇪 Android-App: „Als PDF speichern" schreibt jetzt eine echte PDF direkt nach Downloads/SelfBike (ohne Drucker-Dialog), damit der Bericht eine lesbare Datei ist, die auch nach dem Abstecken noch da ist – wie das Support-Paket. App-Version 1.0.2.

---

## 1.10.68 · November 2026
- 🇬🇧 Start page: refined the BES2 / BES3 connector icons (cleaner shapes) in exact SelfBike colors.
- 🇩🇪 Startseite: Die BES2-/BES3-Stecker-Icons überarbeitet (sauberere Form) in echten SelfBike-Farben.

---

## 1.10.67 · November 2026
- 🇬🇧 Start page: the system titles (BES2 / BES3) are now centered and a bit larger, and the BES3 connector icon got its lower-right mounting hole.
- 🇩🇪 Startseite: Die System-Titel (BES2 / BES3) sind jetzt zentriert und etwas größer, und das BES3-Stecker-Icon hat das Loch unten rechts bekommen.

---

## 1.10.66 · November 2026
- 🇬🇧 Start page: both system cards now lead with the big code name — "BES2" (instead of "Kiox · Nyon · Intuvia") and "BES3" (instead of "Smart System") — and use an icon of the real connector face in SelfBike colors (round connector for BES2, rectangular for BES3).
- 🇩🇪 Startseite: Beide System-Karten zeigen jetzt groß den Code — „BES2" (statt „Kiox · Nyon · Intuvia") und „BES3" (statt „Smart System") — und nutzen als Icon die echte Stecker-Front in SelfBike-Farben (runder Stecker für BES2, eckiger für BES3).

---

## 1.10.65 · November 2026
- 🇬🇧 Support: the contact note now clearly asks for the support package (the "Support" button creates it) instead of a vague "read-out log" — on the start page and the help page — so it's obvious what to send.
- 🇩🇪 Support: Der Kontakt-Hinweis bittet jetzt klar um das Support-Paket (erstellt der „Support"-Knopf) statt um ein vages „Auslese-Protokoll" — auf Start- und Hilfe-Seite — damit klar ist, was zu schicken ist.

---

## 1.10.64 · November 2026
- 🇬🇧 Support: the help page now asks you to include your read-out log, and the "Support package" dialog is finally translated into all 12 languages (it used to be German-only) — so everyone gets the hint to send the diagnostic file.
- 🇩🇪 Support: Die Hilfe-Seite bittet jetzt darum, das Auslese-Protokoll mitzuschicken, und der „Support-Paket"-Dialog ist endlich in alle 12 Sprachen übersetzt (vorher nur Deutsch) — so bekommt jeder den Hinweis, die Diagnose-Datei zu senden.

---

## 1.10.63 · November 2026
- 🇬🇧 Start page: the BES2 year now reads "from ~2014" instead of "~2014–2021" — Bosch kept building BES2 alongside the Smart System well into 2023+ (e.g. Winora Sinus R5 2023).
- 🇩🇪 Startseite: Das BES2-Baujahr steht jetzt „ab ~2014" statt „~2014–2021" — Bosch hat BES2 noch lange parallel zum Smart System gebaut, bis 2023+ (z. B. Winora Sinus R5 2023).

---

## 1.10.62 · November 2026
- 🇬🇧 Contribute to the list: the hint now also covers "only brand + year" (e.g. "Cube 2022"), not just a number/code – clearer why the model name is needed.
- 🇩🇪 Beitragen zur Liste: Der Hinweis deckt jetzt auch „nur Marke + Jahr" ab (z. B. „Cube 2022"), nicht nur Nummer/Code – klarer, warum der Modellname gebraucht wird.

---

## 1.10.61 · November 2026
- 🇬🇧 Contribute to the list: you can only submit with a real model name now — brand + year alone (e.g. "Cube 2022") or just the internal number (e.g. "KTM 023310103") no longer goes through. The send button stays off and a hint asks for the real name, so the list needs far less cleanup.
- 🇩🇪 Beitragen zur Liste: Abschicken geht jetzt nur noch mit echtem Modellnamen — nur Marke + Jahr (z. B. „Cube 2022") oder die interne Nummer (z. B. „KTM 023310103") wird nicht mehr durchgelassen. Der Senden-Knopf bleibt aus und ein Hinweis bittet um den echten Namen, das spart viel Aufräumen.

---

## 1.10.60 · November 2026
- 🇬🇧 Compatibility list: added the Scor 6080Z GX (Smart System) from a reader's readout, and the Connect Module BCM3100 now shows its name.
- 🇩🇪 Kompatibilitätsliste: Scor 6080Z GX (Smart System) aus einem Leser-Protokoll ergänzt, und das Connect Module BCM3100 wird jetzt mit Namen angezeigt.

---

## 1.10.59 · November 2026
- 🇬🇧 README: the campaign banner now shows the live amount raised (drawn by the self-goal service), just like the badge and the bar in the app.
- 🇩🇪 README: Das Aktionsbanner zeigt jetzt den Live-Stand (vom Dienst self-goal gezeichnet), genau wie das Badge und der Balken in der App.

---

## 1.10.58 · November 2026
- 🇬🇧 Smart System: the ride-statistics reset is confirmed working on a real bike and is no longer marked beta.
- 🇩🇪 Smart System: Das Zurücksetzen der Fahrstatistik ist auf einem echten Rad bestätigt und nicht mehr als Beta markiert.

---

## 1.10.57 · November 2026
- 🇬🇧 After a successful read ("Read successful", 100%) and after clearing faults, SelfBike now shows the same friendly confirmation with the campaign goal — the gentle "the project is free, support it if you like" note, just like the window after saving a change.
- 🇩🇪 Nach erfolgreichem Auslesen („Auslesen erfolgreich", 100 %) und nach dem Fehler-Löschen zeigt SelfBike jetzt dieselbe freundliche Bestätigung mit dem Aktions-Ziel — der dezente „Das Projekt ist kostenlos, unterstütze es, wenn du magst"-Hinweis, genau wie im Fenster nach einer Änderung.

---

## 1.10.56 · November 2026
- 🇬🇧 The campaign bar in the "Done" window and the README badge now update automatically with every Ko-fi contribution – no new version needed for each new total.
- 🇩🇪 Der Aktionsbalken im „Erledigt“-Fenster und das README-Badge aktualisieren sich jetzt automatisch bei jedem Ko-fi-Beitrag – kein neues Update mehr für jeden neuen Stand.

---

## 1.10.55 · November 2026
- 🇬🇧 Smart System: you can now reset the ride statistics per assist mode (distance and energy) — the total odometer and operating hours stay untouched. Still a beta that needs confirming on a real Smart System bike. The BES2 button of the same name is confirmed working and no longer marked beta.
- 🇩🇪 Smart System: Die Fahrstatistik je Fahrmodus (Strecke und Energie) lässt sich jetzt zurücksetzen — Gesamt-Kilometerstand und Betriebsstunden bleiben unberührt. Noch Beta, muss auf einem echten Smart-System-Rad bestätigt werden. Der gleichnamige BES2-Knopf ist bestätigt und nicht mehr als Beta markiert.

---

## 1.10.54 · November 2026
- 🇬🇧 Campaign progress updated: 28 € of 4,600 € for the AI server – thank you!
- 🇩🇪 Stand der Aktion aktualisiert: 28 € von 4.600 € für den KI-Server – danke!

---

## 1.10.53 · November 2026
- 🇬🇧 README: banner and badge for the current campaign (AI server for the Self projects), and the Sponsor button on GitHub is now switched on for SelfBike too.
- 🇩🇪 README: Banner und Badge für die aktuelle Aktion (KI-Server für die Self-Projekte), außerdem ist der Sponsor-Knopf auf GitHub jetzt auch bei SelfBike eingeschaltet.

---

## 1.10.52 · November 2026
- 🇬🇧 The "Done" window now shows the current campaign: an AI server for the Self projects, with a progress bar (amount raised of €4,600). Voluntary – SelfBike stays free and fully usable.
- 🇩🇪 Im „Erledigt“-Fenster steht jetzt die aktuelle Aktion: ein KI-Server für die Self-Projekte, mit Fortschrittsbalken (Stand von 4.600 €). Freiwillig – SelfBike bleibt kostenlos und voll nutzbar.

---

## 1.10.52 · November 2026
- 🇬🇧 Offline fix: the demo (smart.html?demo=1 / gen2-gen4.html?demo=1) now also loads offline – the cache now ignores the query, so a page opened with ?demo=1 matches the preloaded page.
- 🇩🇪 Offline-Fix: Auch die Demo (smart.html?demo=1 / gen2-gen4.html?demo=1) lädt jetzt offline – der Cache ignoriert die Query, sodass eine mit ?demo=1 geöffnete Seite die vorgeladene Seite trifft.

---

## 1.10.51 · November 2026
- 🇬🇧 BES2: reset ride statistics (beta) via the Bosch routine 0x0352 – clears only the per-mode statistics (distance/energy), NOT the total odometer or operating hours (the app verifies they stay unchanged). In the ride-data window.
- 🇩🇪 BES2: Fahrstatistik zurücksetzen (Beta) über die Bosch-Routine 0x0352 – setzt nur die Statistik je Fahrmodus (Strecke/Energie) zurück, NICHT den Gesamt-km-Stand oder die Betriebsstunden (die App prüft, dass sie gleich bleiben). Im Fahrdaten-Fenster.

---

## 1.10.50 · November 2026
- 🇬🇧 Offline fix: on the first open with internet the app now preloads everything (all pages, scripts, languages, images), so it also works offline when you start on a page you hadn’t opened before – the earlier version only cached what you had already visited.
- 🇩🇪 Offline-Fix: Beim ersten Öffnen mit Internet lädt die App jetzt alles vor (alle Seiten, Skripte, Sprachen, Bilder), damit sie auch offline funktioniert, wenn man auf einer vorher nicht geöffneten Seite startet – vorher wurde nur das Besuchte gecacht.

---

## 1.10.49 · November 2026
- 🇬🇧 Docs: README now mentions the Android app’s offline mode and the in-app update hint; small repo housekeeping.
- 🇩🇪 Doku: README erwähnt jetzt den Offline-Modus der Android-App und den In-App-Update-Hinweis; kleines Repo-Aufräumen.

---

## 1.10.48 · November 2026
- 🇬🇧 BES2: new read-only line “Dual battery (factory): ready / not enabled” from the bike’s factory flags, so you can see whether a bike is prepared for a second battery. No activation – enabling DualBattery is a Bosch dealer/online operation, not a local write.
- 🇩🇪 BES2: neue Nur-Lese-Zeile „Dual-Battery (ab Werk): bereit / nicht vorgesehen“ aus den Werks-Flags des Rads – so sieht man, ob ein Rad für einen zweiten Akku vorbereitet ist. Keine Aktivierung – das Freischalten läuft über Bosch (Händler/online), nicht lokal.

---

## 1.10.47 · November 2026
- 🇬🇧 Fix: the start page could show up empty (a duplicate variable broke the script) – fixed. The offline cache now always loads the newest version when online, and the app updates itself without getting stuck on an old copy.
- 🇩🇪 Fix: Die Startseite konnte leer erscheinen (eine doppelte Variable brach das Skript ab) – behoben. Der Offline-Cache lädt mit Internet jetzt immer die neueste Version, die App bleibt nicht mehr auf einer alten Fassung hängen.

---

## 1.10.46 · November 2026
- 🇬🇧 APK download and the update button now fetch the file with the version in its name (SelfBike-1.0.1.apk), so versions are distinguishable on the device.
- 🇩🇪 APK-Download und der Update-Knopf laden jetzt die Datei mit Version im Namen (SelfBike-1.0.1.apk), damit man die Versionen am Gerät unterscheiden kann.

---

## 1.10.45 · November 2026
- 🇬🇧 Android app 1.0.1: offline-safe. After the first open with internet it starts without a connection, and the Smart System (BES3) is fully usable offline. Tested on a real device. App users on an older version now see an update hint on the start page.
- 🇩🇪 Android-App 1.0.1: offline-sicher. Nach dem ersten Öffnen mit Internet startet sie auch ohne Verbindung, und das Smart System (BES3) ist komplett offline nutzbar. Am echten Gerät getestet. App-Nutzer mit älterer Version sehen jetzt oben einen Update-Hinweis.

---

## 1.10.44 · November 2026
- 🇬🇧 Offline mode: after the first open with internet, SelfBike is cached and starts without a connection; it updates itself in the background when online again. The Smart System (BES3) is fully usable offline (it decodes locally); BES2 still needs internet to translate values.
- 🇩🇪 Offline-Modus: Nach dem ersten Öffnen mit Internet wird SelfBike zwischengespeichert und startet ohne Verbindung; bei Internet aktualisiert es sich im Hintergrund. Das Smart System (BES3) ist komplett offline nutzbar (lokale Dekodierung); BES2 braucht fürs Übersetzen weiter Internet.

---

## 1.10.43 · November 2026
- 🇬🇧 FAQ: the privacy answer is now accurate – BES2 values are decoded via a server, after a read-out an anonymous ping counts usage and country, and list contributions store model codes only. No account, no serial numbers.
- 🇩🇪 FAQ: Die Datenschutz-Antwort ist jetzt korrekt – BES2-Werte werden über einen Server dekodiert, nach dem Auslesen zählt ein anonymer Ping Nutzung und Land, und Listen-Beiträge speichern nur Modell-Codes. Kein Konto, keine Seriennummern.

---

## 1.10.42 · November 2026
- 🇬🇧 Start-page header: Help is now a proper oval button (icon + “Help”) like the APK button; the language selector shows the short code (DE, EN …) to keep the row tidy.
- 🇩🇪 Startseiten-Kopfzeile: Hilfe ist jetzt ein richtiger ovaler Button (Symbol + „Hilfe“) wie der APK-Button; das Sprachfeld zeigt das Kürzel (DE, EN …), damit die Zeile aufgeräumt bleibt.

---

## 1.10.41 · November 2026
- 🇬🇧 Help & FAQ now reachable from a “?” button in the start-page header (more visible than the footer link).
- 🇩🇪 Hilfe & FAQ jetzt über einen „?“-Button oben in der Kopfzeile der Startseite erreichbar (sichtbarer als der Fußzeilen-Link).

---

## 1.10.40 · November 2026
- 🇬🇧 New Help & FAQ page (hilfe.html) with the most common questions and fixes, especially connection problems (wrong cable, charger instead of OTG, Micro-USB vs USB-C, Android permission). Linked from the start page and the connect screen, all 12 languages.
- 🇩🇪 Neue Hilfe- & FAQ-Seite (hilfe.html) mit den häufigsten Fragen und Lösungen, vor allem zu Verbindungsproblemen (falsches Kabel, Netzteil statt OTG, Micro-USB vs. USB-C, Android-Erlaubnis). Verlinkt von der Startseite und vom Verbinden-Bildschirm, in allen 12 Sprachen.

---

## 1.10.39 · November 2026
- 🇬🇧 Smart System: more control units now recognised by name – Purion 400 (BHU3500), plus LED Remote and Mini Remote variants. Compatibility list rounded out. Naming only, no new access.
- 🇩🇪 Smart System: mehr Bedienteile werden jetzt mit Namen erkannt – Purion 400 (BHU3500) sowie LED-Remote- und Mini-Remote-Varianten. Kompatibilitätsliste ergänzt. Nur Benennung, kein neuer Zugriff.

---

## 1.10.38 · November 2026
- 🇬🇧 Contribute to list: when the bike name is only an internal code (e.g. „Focus D644518402“), a hint now asks you to enter the real model name before sending – so the list stays readable (12 languages).
- 🇩🇪 Zur-Liste-beitragen: Wenn der Rad-Name nur ein interner Code ist (z. B. „Focus D644518402“), bittet dich jetzt ein Hinweis, vor dem Senden den echten Modellnamen einzutragen – damit die Liste lesbar bleibt (12 Sprachen).

---

## 1.10.37 · November 2026
- 🇬🇧 BES2: fault tips no longer point to the Flow app (it is only for the Smart System) – now: switch the bike off and on, otherwise see a dealer, who can also install a software update. The settings tab is now called "Bike settings" with a highlighted icon, so it is not mistaken for app settings (Smart and BES2).
- 🇩🇪 BES2: Die Fehler-Tipps verweisen nicht mehr auf die Flow-App (die gibt es nur für das Smart System) – jetzt: Rad aus- und einschalten, sonst zum Fachhändler, der auch ein Software-Update aufspielen kann. Der Einstellungs-Reiter heißt jetzt „Rad-Einstellungen“ mit hervorgehobenem Symbol, damit man ihn nicht für App-Einstellungen hält (Smart und BES2).

---

## 1.10.36 · November 2026
- 🇬🇧 BES2: battery health is now shown in percent (full capacity ÷ nominal capacity, both read from the battery) – on the battery tile, in the battery details and in the PDF report, also for a second battery. Idea and calculation from the forum (Zimmi999).
- 🇩🇪 BES2: Die Akku-Gesundheit wird jetzt in Prozent angezeigt (volle Kapazität ÷ Nennkapazität, beides vom Akku gelesen) – in der Akku-Kachel, im Akku-Detail und im PDF-Bericht, auch für einen zweiten Akku. Idee und Rechnung aus dem Forum (Zimmi999).

---

## 1.10.35 · November 2026
- 🇬🇧 BES2 (e.g. BDU450 CX): new setting "Power Port (12 V)" – switch the 12 V accessory connector at the motor on or off (beta, found by comparing two real-bike scans). Blocked when the bike reports eBike ABS or the ABS status cannot be read.
- 🇩🇪 BES2 (z. B. BDU450 CX): neue Einstellung „Power Port (12 V)“ – den 12-V-Zubehöranschluss am Motor ein- oder ausschalten (Beta, durch Vergleich von zwei echten Rad-Scans gefunden). Gesperrt, wenn das Rad eBike-ABS meldet oder der ABS-Status nicht lesbar ist.

---

## 1.10.34 · November 2026
- 🇬🇧 Compatibility list: new battery BBP3770 (PowerTube 750) from a community report.
- 🇩🇪 Kompatibilitätsliste: neuer Akku BBP3770 (PowerTube 750) aus einem Community-Protokoll.

---

## 1.10.33 · November 2026
- 🇬🇧 BES2: new setting "Lighting power" (3–18 W) under Light, as in the dealer tool – the system keeps enough battery back for the light based on it (beta, value checked against a real bike: raw value ÷ 10 = watts).
- 🇩🇪 BES2: neue Einstellung „Leistung der Beleuchtung“ (3–18 W) unter Licht, wie im Händler-Werkzeug – danach hält das System genug Akku für das Licht zurück (Beta, Wert am echten Rad abgeglichen: Rohwert ÷ 10 = Watt).

---

## 1.10.32 · November 2026
- 🇬🇧 Compatibility list: if a brand has real model names, entries with only a model year (e.g. "Cube 2023") are hidden. Brands that only have years keep them, so the brand stays visible.
- 🇩🇪 Kompatibilitätsliste: Hat eine Marke echte Modellnamen, werden Einträge mit nur einem Baujahr (z. B. „Cube 2023“) ausgeblendet. Marken, die nur Baujahre haben, behalten diese, damit die Marke sichtbar bleibt.

---

## 1.10.31 · November 2026
- 🇬🇧 Smart System, second battery: the battery page now also shows charges used and the highest/lowest temperature for the second battery, and the PDF report shows "Charges used" for it too.
- 🇩🇪 Smart System, Zweitakku: Die Akku-Seite zeigt beim Zweitakku jetzt auch die verbrauchten Ladungen und die höchste/niedrigste Temperatur, und im PDF-Bericht steht beim Zweitakku ebenfalls „Ladungen verbraucht“.

---

## 1.10.30 · November 2026
- 🇬🇧 BES2 and Smart pages: on narrow phones the page title (e.g. "My e-bike") is no longer cut off – back button shows only the arrow, connection only the dot, smaller logo.
- 🇩🇪 BES2- und Smart-Seite: Auf schmalen Handys wird der Seitentitel (z. B. „Mein E-Bike“) nicht mehr abgeschnitten – Zurück nur als Pfeil, Verbindung nur als Punkt, kleineres Logo.

---

## 1.10.29 · November 2026
- 🇬🇧 BES2 page: the yellow hint now says clearly that BES2 also works on an Android phone with the SelfBike app (APK) via an OTG adapter.
- 🇩🇪 BES2-Seite: Der gelbe Hinweis sagt jetzt klar, dass BES2 auch am Android-Handy mit der SelfBike-App (APK) über einen OTG-Adapter funktioniert.

---

## 1.10.28 · November 2026
- 🇬🇧 BES2 works on the phone with the Android app (confirmed, e.g. Poco X3 + Nyon 2 with OTG adapter): the call for testers is gone from the app guide, and the start page and BES2 page now say "PC/laptop (Chrome/Edge) or Android app" instead of "PC only".
- 🇩🇪 BES2 läuft mit der Android-App am Handy (bestätigt, z. B. Poco X3 + Nyon 2 mit OTG-Adapter): Der Testaufruf ist aus der App-Anleitung raus, Startseite und BES2-Seite sagen jetzt „PC/Laptop (Chrome/Edge) oder Android-App“ statt „nur am PC“.

---

## 1.10.27 · November 2026
- 🇬🇧 BES2: new setting "Battery key" – enter the key number of the battery lock in the motor (as in the dealer tool). Information only, it unlocks nothing; letters, digits, spaces and hyphens, up to 30 characters. Read back after saving (beta).
- 🇩🇪 BES2: neue Einstellung „Akku-Schlüssel“ – die Schlüsselnummer des Akkuschlosses im Motor eintragen (wie im Händler-Werkzeug). Nur Info, entsperrt nichts; Buchstaben, Ziffern, Leerzeichen und Bindestrich, höchstens 30 Zeichen. Wird nach dem Speichern zurückgelesen (Beta).

---

## 1.10.26 · November 2026
- 🇬🇧 Compatibility list: new motor BDU3360 (Performance Line, Smart System) from a community report, read with the Android app.
- 🇩🇪 Kompatibilitätsliste: neuer Motor BDU3360 (Performance Line, Smart System) aus einem Community-Protokoll, ausgelesen mit der Android-App.

---

## 1.10.25 · November 2026
- 🇬🇧 Android app guide: the "Download APK" button now has dark, easy-to-read text instead of teal on teal.
- 🇩🇪 Anleitung zur Android-App: Der Knopf „APK herunterladen“ hat jetzt dunkle, gut lesbare Schrift statt Türkis auf Türkis.

---

## 1.10.24 · November 2026
- 🇬🇧 Start page: new "i" button next to "APK" with a guide to the Android app – installing, the OTG adapter and cables you need (example links, no affiliate links), connecting, and a call for BES2 testers.
- 🇩🇪 Startseite: Neuer Knopf „i“ neben „APK“ mit einer Anleitung zur Android-App – Installieren, welcher OTG-Adapter und welches Kabel nötig sind (Beispiel-Links, keine Affiliate-Links), Verbinden und ein Aufruf an BES2-Tester.

---

## 1.10.23 · November 2026
- 🇬🇧 New: SelfBike Android app 1.0 (APK). It shows the same website and brings the USB connection for both systems (Smart System and BES2), plus PDF, saving files and restore. Download button at the top of the start page; most phones need a USB-C OTG adapter. Source in `android/`.
- 🇩🇪 Neu: SelfBike-Android-App 1.0 (APK). Sie zeigt dieselbe Webseite und bringt die USB-Verbindung für beide Systeme mit (Smart System und BES2), dazu PDF, Dateien speichern und Wiederherstellen. Download-Knopf oben auf der Startseite; die meisten Handys brauchen einen USB-C-OTG-Adapter. Quellcode in `android/`.

---

## 1.10.22 · November 2026
- 🇬🇧 Smart report: torque in the riding mode settings is now correct (85 Nm instead of 8 Nm). Usage table now also lists OFF and "Other" like the Bosch report, consumption with two decimals, plus energy for accessories and total energy. Battery card shows voltage, total energy delivered and the battery key number.
- 🇩🇪 Smart-Bericht: Das Drehmoment in den Fahrmodus-Einstellungen stimmt jetzt (85 Nm statt 8 Nm). Die Nutzungstabelle zeigt wie der Bosch-Bericht auch OFF und „Andere“, den Verbrauch mit zwei Nachkommastellen sowie Energie für Zubehör und Energie gesamt. Die Akku-Karte zeigt Spannung, abgegebene Energie gesamt und die Akku-Schlüsselnummer.

---

## 1.10.21 · November 2026
- 🇬🇧 Smart report: usage per riding mode is now a clear table (distance, energy and Wh/km per mode plus a total). New section with the current riding mode settings (assistance, dynamics, torque, power, speed, boost), read only, so you can set them again in the Flow app after an update.
- 🇩🇪 Smart-Bericht: Die Nutzung je Fahrmodus ist jetzt eine klare Tabelle (Strecke, Energie und Wh/km pro Modus plus Summe). Neuer Abschnitt mit den aktuellen Fahrmodus-Einstellungen (Unterstützung, Dynamik, Drehmoment, Leistung, Tempo, Boost), nur gelesen, damit man sie nach einem Update in der Flow-App wieder einstellen kann.

---

## 1.10.20 · November 2026
- 🇬🇧 Compatibility list: motors, batteries, displays and "What is read" now fold open one by one for both systems, each with its count. Slimmer layout; the older system is simply called "BES2".
- 🇩🇪 Kompatibilitätsliste: Motoren, Akkus, Displays und „Was gelesen wird" klappen jetzt bei beiden Systemen einzeln auf, jeweils mit Anzahl. Schmaleres Layout; das ältere System heißt nur noch „BES2".

---

## 1.10.19 · November 2026
- 🇬🇧 Compatibility list: each brand now folds open on tap, with the number of bikes next to it. New search field for brand or model, plus "Expand all".
- 🇩🇪 Kompatibilitätsliste: Jede Marke klappt jetzt beim Antippen auf, mit der Anzahl der Räder daneben. Neues Suchfeld für Marke oder Modell, dazu „Alle aufklappen".

---

## 1.10.18 · November 2026
- 🇬🇧 Older system (BES2): tapping the light tile now opens Settings → Light directly (before, nothing happened). An electronic gear hub (eShift, e.g. Alfine Di2 or Rohloff E-14) now appears with gear count and software on the drive page and as a component in the PDF report.
- 🇩🇪 Älteres System (BES2): Die Licht-Kachel öffnet jetzt direkt Einstellungen → Licht (vorher passierte beim Antippen nichts). Eine elektronische Schaltung (eShift, z. B. Alfine Di2 oder Rohloff E-14) erscheint jetzt mit Gängen und Software auf der Antriebs-Seite und als Komponente im PDF-Bericht.

---

## 1.10.17 · November 2026
- 🇬🇧 Smart System: distance and energy per riding mode are back – in the statistics and in the PDF report, just like on the older system. Read-only: the bike's riding-mode settings stay locked. The report no longer wrongly claims that the Smart System doesn't count km per mode.
- 🇩🇪 Smart System: Strecke und Energie je Fahrmodus sind zurück – in der Statistik und im PDF-Bericht, wie beim älteren System. Nur lesen: Die Fahrmodus-Einstellungen des Rads bleiben gesperrt. Der Bericht behauptet nicht mehr fälschlich, das Smart System zähle keine km je Modus.

---

## 1.10.16 · November 2026
- 🇬🇧 PDF report (Smart System): the power ports were wrongly labelled as "USB ports". They are now called "Power ports (accessory power)" – the power outputs on the motor for accessories such as lights.
- 🇩🇪 PDF-Bericht (Smart System): Die Power Ports waren fälschlich als „USB-Anschlüsse" beschriftet. Sie heißen jetzt „Power Ports (Strom für Zubehör)" – die Stromausgänge am Motor für Zubehör wie Licht.

---

## 1.10.15 · November 2026
- 🇬🇧 PDF report: the manufacturer bike number stored by the bike maker now appears under "Bike", with a note to compare it with the number on the frame (not every maker enters the frame number there).
- 🇩🇪 PDF-Bericht: Die vom Radhersteller hinterlegte Hersteller-Fahrradnummer steht jetzt unter „Fahrrad", mit dem Hinweis, sie mit der Nummer am Rahmen zu vergleichen (nicht jeder Hersteller trägt dort die Rahmennummer ein).

---

## 1.10.14 · November 2026
- 🇬🇧 PDF report: shows the full serial numbers of motor, battery, display and control unit (useful for buyers, workshops and insurance) with a clear note not to post the report publicly. New box at the end with optional Ko-fi support.
- 🇩🇪 PDF-Bericht: zeigt die vollständigen Seriennummern von Motor, Akku, Display und Bedieneinheit (wichtig für Käufer, Werkstatt und Versicherung), mit deutlichem Hinweis, den Bericht nicht öffentlich zu posten. Neuer Kasten am Ende zur freiwilligen Unterstützung über Ko-fi.

---

## 1.10.13 · November 2026
- 🇬🇧 New PDF report for both systems: one shared layout with a used-bike check (tampering, speed limit, wheel size, battery condition, build dates, matching parts, eBike Lock / battery lock, fault memory), six overview tiles, component cards, usage, battery health, settings and service. Values the bike doesn't provide are shown as "not checkable", never as OK. No serial numbers, no raw-data appendix; diagonal watermark with the current year.
- 🇩🇪 Neuer PDF-Bericht für beide Systeme: ein gemeinsames Layout mit Gebrauchtrad-Check (Manipulation, Tempo-Grenze, Radumfang, Akku-Zustand, Baujahre, Teile gehören zusammen, eBike Lock / Akku-Schloss, Fehlerspeicher), sechs Übersichts-Kacheln, Komponenten-Karten, Nutzung, Akku-Gesundheit, Einstellungen und Service. Werte, die das Rad nicht liefert, stehen als „nicht prüfbar" da, nie als in Ordnung. Keine Seriennummern, kein Rohdaten-Anhang; schräges Wasserzeichen mit dem aktuellen Jahr.

---

## 1.10.12 · November 2026
- 🇬🇧 BES2 settings: the display's auto power-off time is no longer beta — confirmed on a real bike (Intuvia).
- 🇩🇪 BES2-Einstellungen: „Automatisch ausschalten" ist nicht mehr Beta — an einem echten Rad bestätigt (Intuvia).

---

## 1.10.11 · November 2026
- 🇬🇧 Start page: a short intro above the system choice explains what SelfBike is for — reading out and maintenance settings (light, service reminder, language, unit, fault memory), no tuning.
- 🇩🇪 Startseite: Eine kurze Einleitung über der System-Auswahl erklärt, wofür SelfBike da ist — Auslesen und Wartungs-Einstellungen (Licht, Service-Erinnerung, Sprache, Einheit, Fehlerspeicher), kein Tuning.

---

## 1.10.10 · November 2026
- 🇬🇧 BES2 settings: distance unit and clock format are no longer beta — both confirmed on a real bike (Performance Line with Intuvia).
- 🇩🇪 BES2-Einstellungen: Einheit und Uhrzeit-Format sind nicht mehr Beta — beide an einem echten Rad bestätigt (Performance Line mit Intuvia).

---

## 1.10.9 · November 2026
- 🇬🇧 BES2 privacy fix: if no bike name was entered, the bike's ID number could end up in the file names inside a support package. File names now use the motor type and mileage instead; older stored reports are renamed when a package is built.
- 🇩🇪 BES2-Datenschutz-Fix: War kein Rad-Name eingetragen, konnte die Rad-Kennung in den Dateinamen im Support-Paket landen. Dateinamen nutzen jetzt Motor-Typ und km-Stand; ältere gespeicherte Protokolle werden beim Erstellen des Pakets umbenannt.

---

## 1.10.8 · November 2026
- 🇬🇧 Compatibility list: the bikes are now grouped by brand in alphabetical order, with the models sorted within each brand.
- 🇩🇪 Kompatibilitätsliste: Die Räder sind jetzt nach Marke gebündelt und alphabetisch sortiert, die Modelle innerhalb jeder Marke ebenfalls.

---

## 1.10.7 · November 2026
- 🇬🇧 BES2: the "Beta" badge on the settings tab is gone. Only the individual, still untested display settings keep their beta mark.
- 🇩🇪 BES2: Das „Beta"-Schild am Reiter „Einstellungen" ist weg. Nur die einzelnen, noch ungetesteten Anzeige-Einstellungen behalten ihre Beta-Markierung.

---

## 1.10.6 · November 2026
- 🇬🇧 BES2 settings: the display language is no longer beta — confirmed on a real bike (Nyon). The beta mark moved from the whole "Display and start" group to the individual settings that are still untested.
- 🇩🇪 BES2-Einstellungen: Die Display-Sprache ist nicht mehr Beta — an einem echten Rad bestätigt (Nyon). Die Beta-Markierung steht nicht mehr an der ganzen Gruppe „Anzeige und Start", sondern nur noch an den einzelnen, noch ungetesteten Einstellungen.

---

## 1.10.5 · November 2026
- 🇬🇧 "Back" in the settings now returns to "My e-bike" first instead of leaving the app and dropping the connection (BES2 and Smart System). BES2 fault list: the intro no longer promises display faults — only motor and battery are read. The yellow beta notice above the BES2 settings is gone; the beta mark stays on "Display and start".
- 🇩🇪 „Zurück" in den Einstellungen führt jetzt erst zu „Mein E-Bike", statt die App zu verlassen und die Verbindung zu trennen (BES2 und Smart System). BES2-Fehlerliste: Der Einleitungstext verspricht keine Display-Fehler mehr — gelesen werden nur Motor und Akku. Der gelbe Beta-Hinweis über den BES2-Einstellungen ist weg; die Beta-Markierung bleibt an „Anzeige und Start".

---

## 1.10.4 · November 2026
- 🇬🇧 BES2 settings: light and gearing are no longer marked beta — both were confirmed on a real bike (BDU450CX with Nyon). "Display and start" stays beta for now.
- 🇩🇪 BES2-Einstellungen: Licht und Schaltung sind nicht mehr als Beta markiert — beide wurden an einem echten Rad bestätigt (BDU450CX mit Nyon). „Anzeige und Start" bleibt vorerst Beta.

---

## 1.10.3 · November 2026
- 🇬🇧 BES2 settings: the gearing section is now labelled "Electronic shifting (eShift)" — the start gear also exists without automatic mode (e.g. Rohloff E-14).
- 🇩🇪 BES2-Einstellungen: Der Bereich Schaltung heißt jetzt „Elektronische Schaltung (eShift)" — den Start-Gang gibt es auch ohne Automatikmodus (z. B. Rohloff E-14).

---

## 1.10.2 · November 2026
- 🇬🇧 BES2 settings: "Display and start" no longer stays empty on Nyon (language/unit are stored under a different address there), and light/gearing settings now also appear on motors that only release these values after unlocking (e.g. BDU450CX).
- 🇩🇪 BES2-Einstellungen: „Anzeige und Start" bleibt beim Nyon nicht mehr leer (Sprache/Einheit liegen dort unter einer anderen Adresse), und Licht/Schaltung erscheinen jetzt auch bei Motoren, die diese Werte erst nach Freischaltung herausgeben (z. B. BDU450CX).

---

## 1.10.1 · November 2026
- 🇬🇧 Impressum and privacy policy corrected and completed: second contact channel added, hosting described correctly, BES2 decoding service and SelfStorm location data now covered; footer links also work without JavaScript.
- 🇩🇪 Impressum und Datenschutzerklärung korrigiert und ergänzt: zweiter Kontaktweg ergänzt, Hosting richtig beschrieben, BES2-Entschlüsselungsdienst und SelfStorm-Standortdaten jetzt abgedeckt; Footer-Links funktionieren auch ohne JavaScript.

---

## 1.10.0 · November 2026
- 🇬🇧 Compatibility list: BES2 Nyon 1 variants added — Nyon 1 1GB (BUI270) and Nyon 1 8GB (BUI275).
- 🇩🇪 Kompatibilitätsliste: BES2-Nyon-1-Varianten ergänzt — Nyon 1 1GB (BUI270) und Nyon 1 8GB (BUI275).

---

## 1.9.99 · November 2026
- 🇬🇧 Compatibility list extended from new read-outs: motor BDU3143 (Performance Line SX), batteries BBP3570 (PowerPack 725) and BBP3242, control units BRC3100 (System Controller) and BRC3800 (Purion 200); Cube Editor Hybrid and a Riese & Müller Cargo Line added.
- 🇩🇪 Kompatibilitätsliste aus neuen Protokollen erweitert: Motor BDU3143 (Performance Line SX), Akkus BBP3570 (PowerPack 725) und BBP3242, Bedieneinheiten BRC3100 (System Controller) und BRC3800 (Purion 200); Cube Editor Hybrid und ein Riese & Müller Cargo Line ergänzt.

---

## 1.9.98 · November 2026
- 🇬🇧 Readme and brand file tidied up (project list updated).
- 🇩🇪 Readme und Markendatei aufgeräumt (Projektliste aktualisiert).

---

## 1.9.97 · November 2026
- 🇬🇧 Privacy policy extended with a section on external services (e.g. SelfStorm weather/postcode APIs).
- 🇩🇪 Datenschutzerklärung um einen Abschnitt zu externen Diensten ergänzt (z. B. SelfStorm Wetter-/PLZ-Dienste).

---

## 1.9.96 · November 2026
- 🇬🇧 Added Impressum and privacy policy (Datenschutz) as on-brand pop-ups, reachable from the footer on every page — one shared source, no external requests.
- 🇩🇪 Impressum und Datenschutzerklärung als Popups im Self-Design ergänzt, über den Footer auf jeder Seite erreichbar — zentral gepflegt, ohne externe Requests.

---

## 1.9.95 · November 2026
- 🇬🇧 Compatibility list extended from a new Smart System read-out (Cube Stereo Hybrid ONE77 2025): motor BDU3840 (Performance Line CX Gen5), battery BBP3880 (PowerTube 800) and control unit BRC3200 (Kiox 400C) added.
- 🇩🇪 Kompatibilitätsliste aus einem neuen Smart-System-Protokoll erweitert (Cube Stereo Hybrid ONE77 2025): Motor BDU3840 (Performance Line CX Gen5), Akku BBP3880 (PowerTube 800) und Bedieneinheit BRC3200 (Kiox 400C) ergänzt.

---

## 1.9.94 · November 2026
- 🇬🇧 "Contribute to the list" prompt improved: it no longer slides over the "Done/Connected" window right after reading — it appears only once that window is closed. And it is now remembered per bike: a different bike is offered again, the same bike never nags twice.
- 🇩🇪 „Zur Liste beitragen"-Angebot verbessert: Es schiebt sich nicht mehr direkt nach dem Auslesen über das „Fertig/Verbunden"-Fenster, sondern erscheint erst, wenn dieses geschlossen ist. Außerdem jetzt pro Rad gemerkt: Ein anderes Rad wird wieder gefragt, dasselbe Rad nie doppelt.

---

## 1.9.93 · November 2026
- 🇬🇧 Clearing the fault memory (BES2) is no longer marked beta — it has been confirmed working on several bikes.
- 🇩🇪 Fehlerspeicher löschen (BES2) ist nicht mehr als Beta markiert — an mehreren Rädern erfolgreich bestätigt.

---

## 1.9.92 · November 2026
- 🇬🇧 Explain mode (BES2): the settings categories (light, service, display, gearing, faults) now also show a note on hover/tap. All five in 12 languages.
- 🇩🇪 Erklär-Modus (BES2): die Einstellungs-Kategorien (Licht, Service, Anzeige, Schaltung, Fehler) zeigen jetzt auch einen Hinweis beim Drüberfahren/Antippen. Alle fünf in 12 Sprachen.

---

## 1.9.91 · November 2026
- 🇬🇧 Explain mode fix: on a computer, buttons now still work normally while explain mode is on (hover shows the note, click still acts) — including settings. On phones a tap still shows the note instead of acting, since there is no hover there.
- 🇩🇪 Erklär-Modus-Fix: Am PC funktionieren die Knöpfe jetzt auch bei aktivem Erklär-Modus normal (Maus drüber zeigt den Hinweis, Klick wirkt trotzdem) — auch die Einstellungen. Am Handy zeigt ein Tipp weiterhin nur den Hinweis, weil es dort kein Drüberfahren gibt.

---

## 1.9.90 · November 2026
- 🇬🇧 Explain mode (❓) now also in the Smart System app: hover (PC) or tap (phone) any button to see what it does, without triggering it. All notes in 12 languages. Both systems now have it.
- 🇩🇪 Erklär-Modus (❓) jetzt auch in der Smart-System-App: über einen Knopf fahren (PC) oder ihn antippen (Handy) zeigt, was er macht, ohne ihn auszulösen. Alle Hinweise in 12 Sprachen. Jetzt in beiden Systemen.

---

## 1.9.89 · November 2026
- 🇬🇧 New explain mode (BES2): tap the ❓ in the top bar, then hover (PC) or tap (phone) any button to see a short note on what it does — without triggering it. Tap ❓ again to turn it off. All notes in 12 languages.
- 🇩🇪 Neuer Erklär-Modus (BES2): oben auf das ❓ tippen, dann über einen Knopf fahren (PC) oder ihn antippen (Handy) – es erscheint ein kurzer Hinweis, was der Knopf macht, ohne ihn auszulösen. Nochmal ❓ = aus. Alle Hinweise in 12 Sprachen.

---

## 1.9.88 · November 2026
- 🇬🇧 Compatibility list extended from new read-outs: added bikes Diamant Zing Deluxe (Smart System), Radon Render 8.0 625 and Radon Solution Hybrid, plus the Smart battery BBP3551.
- 🇩🇪 Kompatibilitätsliste um neue Auslese-Protokolle erweitert: Räder Diamant Zing Deluxe (Smart System), Radon Render 8.0 625 und Radon Solution Hybrid aufgenommen, dazu der Smart-Akku BBP3551.

---

## 1.9.87 · November 2026
- 🇬🇧 The anonymous read-out ping now also sends the chosen interface language, so the admin overview can show which languages are actually used (together with the country, which Cloudflare provides without storing any IP). No personal data; counts from now on.
- 🇩🇪 Der anonyme Auslese-Ping schickt jetzt zusätzlich die gewählte Oberflächen-Sprache mit, damit die Admin-Übersicht zeigt, welche Sprachen tatsächlich genutzt werden (zusammen mit dem Land, das Cloudflare ohne IP-Speicherung liefert). Keine persönlichen Daten; zählt ab jetzt.

---

## 1.9.86 · November 2026
- 🇬🇧 Compatibility page footer now shows the correct "as of" date (22.11.2026).
- 🇩🇪 Fußzeile der Kompatibilitätsseite zeigt jetzt das richtige „Stand"-Datum (22.11.2026).

---

## 1.9.85 · November 2026
- 🇬🇧 Compatibility list updated from a new read-out: Riese & Müller Charger4 GT Rohloff (Smart System) added — first bike with eBike ABS confirmed on a real bike, plus HeadUnit BHU3700, battery BBP3771 and Rohloff E-14 eShift.
- 🇩🇪 Kompatibilitätsliste um ein neues Auslese-Protokoll erweitert: Riese & Müller Charger4 GT Rohloff (Smart System) aufgenommen — erstes Rad mit eBike ABS an echtem Rad bestätigt, dazu HeadUnit BHU3700, Akku BBP3771 und Rohloff-E-14-eShift.

---

## 1.9.84 · November 2026
- 🇬🇧 The home screen is now identical on both systems (BES2 and Smart System): same tile order (battery · check / distance · faults / service · light), the second battery on dual-battery bikes is folded into the battery tile as "+ X%" (like Smart) instead of its own tile, and "Read again" has more breathing room above it.
- 🇩🇪 Die Startseite ist jetzt bei beiden Systemen identisch (BES2 und Smart System): gleiche Kachel-Reihenfolge (Akku · Check / Gefahren · Fehler / Service · Licht), der zweite Akku bei Doppelakku-Rädern steht als „Zusatz X %" in der Akku-Kachel (wie bei Smart) statt in einer eigenen Kachel, und „Neu auslesen" hat mehr Abstand nach oben.

---

## 1.9.83 · November 2026
- 🇬🇧 Fixed the duplicate "Language" and "Unit" rows in "Display & Start": some displays expose each of these as two separate data points, which showed up as two identical rows. Now there is one row, and saving writes both copies together so they can't drift apart.
- 🇩🇪 Doppelte „Sprache"- und „Einheit"-Zeilen in „Anzeige und Start" behoben: manche Displays führen diese jeweils als zwei getrennte Datenpunkte, was als zwei identische Zeilen auftauchte. Jetzt gibt es eine Zeile, und beim Speichern werden beide Kopien zusammen geschrieben, damit sie nicht auseinanderlaufen.

---

## 1.9.82 · November 2026
- 🇬🇧 After cross-checking all Beta settings against the original Bosch definitions: display brightness (day/night) and contrast now start at 10 instead of 0 — Bosch rejects values below 10, so going lower just silently did nothing. Also, clearing the fault memory no longer addresses the Kiox/Nyon display (it has no fault memory), matching the read side. Light, gearing and fault-clear already write exactly like the Bosch tool — nothing to change there.
- 🇩🇪 Nach Abgleich aller Beta-Einstellungen mit den Original-Bosch-Definitionen: Display-Helligkeit (Tag/Nacht) und Kontrast beginnen jetzt bei 10 statt 0 — Bosch lehnt Werte unter 10 ab, darunter bewirkte der Regler ohnehin nichts. Außerdem spricht das Löschen des Fehlerspeichers die Kiox/Nyon nicht mehr an (sie hat keinen Fehlerspeicher), passend zur Lese-Seite. Licht, Schaltung und Fehler-Löschen schreiben bereits exakt wie das Bosch-Tool — dort war nichts zu ändern.

---

## 1.9.81 · November 2026
- 🇬🇧 Removed the experimental "Search for a second battery" button from the settings — the second battery (dual battery) is now read automatically during the normal readout, so the manual search is no longer needed.
- 🇩🇪 Den experimentellen Knopf „Zweiten Akku suchen" aus den Einstellungen entfernt — der zweite Akku (Doppelakku) wird jetzt beim normalen Auslesen automatisch mitgelesen, die manuelle Suche ist nicht mehr nötig.

---

## 1.9.80 · November 2026
- 🇬🇧 Fixed the "USB disconnected" sound and the "Display: not readable (timeout)" line on bikes with a Kiox/Nyon display: the display's fault memory is no longer queried. The display never returns a fault memory, and the repeated attempt (with a reconnect) was dropping the USB connection on some Kiox units. Motor and battery fault memory are unaffected — those are the ones that matter.
- 🇩🇪 Behoben: das „USB getrennt"-Geräusch und die Zeile „Display: nicht lesbar (Timeout)" bei Rädern mit Kiox-/Nyon-Display — der Display-Fehlerspeicher wird nicht mehr abgefragt. Das Display liefert ohnehin keinen Fehlerspeicher, und der wiederholte Versuch (mit Neu-Verbinden) hat bei manchen Kiox die USB-Verbindung abreißen lassen. Motor- und Akku-Fehlerspeicher bleiben unberührt — die sind die wichtigen.

---

## 1.9.79 · November 2026
- 🇬🇧 The "Backup" section in the settings is much tidier: the three everyday actions (PDF report, support package, contribute to the list) are shown directly with distinct colours, everything used rarely (save/view/restore backup, protocol, change log) is tucked behind a "Show more" toggle, and "Read again" moved to the top. Applies to both Smart System and Gen2–4. The "Support package" button is now also translated into all 12 languages (it was German only on Smart System).
- 🇩🇪 Der „Sichern"-Bereich in den Einstellungen ist viel aufgeräumter: die drei Alltags-Aktionen (PDF-Bericht, Support-Paket, Zur Liste beitragen) stehen direkt da mit eigenen Farben, alles Selten-Gebrauchte (Backup sichern/ansehen/wiederherstellen, Protokoll, Änderungs-Protokoll) steckt hinter „Mehr anzeigen", und „Neu auslesen" ist nach oben gewandert. Gilt für Smart System und Gen2–4. Der „Support-Paket"-Knopf ist jetzt zusätzlich in allen 12 Sprachen übersetzt (war bei Smart System nur Deutsch).

---

## 1.9.78 · November 2026
- 🇬🇧 Smart System support package: the saved read-out protocol now contains the actual values read when connecting, instead of the (usually empty) developer-scan buffer. Until now a normal Smart System support package came with an empty protocol unless you had run the hidden diagnostics scan first; now every session automatically saves the real data (serial numbers / IDs / frame number stay redacted).
- 🇩🇪 Smart-System-Support-Paket: Das gespeicherte Auslese-Protokoll enthält jetzt die beim Verbinden tatsächlich gelesenen Werte statt des (meist leeren) Entwickler-Scan-Speichers. Bisher kam ein normales Smart-System-Support-Paket mit leerem Protokoll, außer man hatte vorher den versteckten Diagnose-Scan laufen lassen; jetzt speichert jede Sitzung automatisch die echten Daten (Seriennummern / IDs / Rahmennummer bleiben geschwärzt).

---

## 1.9.77 · November 2026
- 🇬🇧 The whole settings area (BES2) is now translated into all 12 languages — the service reminder dialog, the settings cards, the "Save" section buttons, the fault-memory dialog and the second-battery search. Previously this part was German only, so non-German users saw German there.
- 🇩🇪 Der komplette Einstellungen-Bereich (BES2) ist jetzt in allen 12 Sprachen übersetzt — der Service-Dialog, die Einstellungs-Karten, die „Sichern"-Knöpfe, der Fehlerspeicher-Dialog und die Zweit-Akku-Suche. Bisher war dieser Teil nur auf Deutsch, daher sahen anderssprachige Nutzer dort Deutsch.

---

## 1.9.76 · November 2026
- 🇬🇧 "Mark service as done" now also resets the reminder directly as a second step — on some bikes the service-history entry alone didn't clear the "service due" display, so now both steps run (if the direct reset isn't accepted by the motor, the history entry still stands).
- 🇩🇪 „Service als erledigt eintragen" setzt jetzt zusätzlich die Erinnerung direkt zurück (zweiter Schritt) — auf manchen Rädern hat der Service-Historie-Eintrag allein die „Service fällig"-Anzeige nicht gelöscht, darum laufen jetzt beide Schritte (nimmt der Motor das direkte Zurücksetzen nicht an, bleibt der Historie-Eintrag trotzdem gültig).

---

## 1.9.75 · November 2026
- 🇬🇧 Saving a protocol no longer re-reads the fault memory from the bike — it reuses the result from the scan, so creating a protocol no longer runs into a timeout after the USB connection has dropped. Also, a timed-out multi-frame read is now cleaned up properly, so it can no longer block the background "keep in diagnostic mode" signal after a scan.
- 🇩🇪 Beim Speichern eines Protokolls wird der Fehlerspeicher nicht mehr neu vom Rad gelesen – es wird das Ergebnis aus dem Scan genutzt, damit das Protokoll-Erstellen nicht mehr in einen Timeout läuft, wenn die USB-Verbindung schon weg ist. Außerdem wird ein in den Timeout gelaufener Mehrfach-Lesevorgang jetzt sauber aufgeräumt, damit er das „im Diagnosemodus halten"-Signal nach dem Scan nicht mehr blockieren kann.

---

## 1.9.74 · November 2026
- 🇬🇧 Browser tab titles tidied up: BES2 page now just "Mein E-Bike · BES2" (dropped "(Gen2–4)"), and the Smart System page now shows "Mein E-Bike · BES3" instead of nothing specific.
- 🇩🇪 Browser-Tab-Titel aufgeräumt: BES2-Seite heißt jetzt nur „Mein E-Bike · BES2" (ohne „(Gen2–4)"), und die Smart-System-Seite zeigt jetzt „Mein E-Bike · BES3" statt nichts Eindeutigem.

---

## 1.9.73 · November 2026
- 🇬🇧 Battery detail: the first battery now also shows its build date ("Baujahr"), same as the second battery — it was only missing from the display, not from the data.
- 🇩🇪 Akku-Detail: Der erste Akku zeigt jetzt ebenfalls sein Baujahr an, genau wie der zweite – es hat nur in der Anzeige gefehlt, nicht in den Daten.

---

## 1.9.72 · November 2026
- 🇬🇧 Compatibility list corrected (thanks to community feedback): BUI350 is the Nyon, not a Kiox — fixed to "Nyon (BUI350)" (BUI330 = Kiox, BUI255 = Intuvia, BUI215 = Purion). The data is read the same way on every display; only the name differs.
- 🇩🇪 Kompatibilitätsliste korrigiert (danke für den Community-Hinweis): BUI350 ist das Nyon, nicht ein Kiox — zu „Nyon (BUI350)" berichtigt (BUI330 = Kiox, BUI255 = Intuvia, BUI215 = Purion). Ausgelesen wird bei allen Displays gleich, nur der Name unterscheidet sich.

---

## 1.9.71 · November 2026
- 🇬🇧 Fault memory is now read during the scan (while the bike is still connected) instead of afterwards — this fixes the "fault memory not readable / timeout" on bikes whose USB drops right after the scan. "Read again" now re-requests the device if the USB was unplugged in between (no more need to reload with F5). New hint when two batteries and a fast charger are connected at once (one battery can then read incomplete — unplug the fast charger for full data).
- 🇩🇪 Der Fehlerspeicher wird jetzt während des Scans gelesen (solange das Rad verbunden ist) statt danach – das behebt die „Fehlerspeicher nicht lesbar / Timeout"-Fälle bei Rädern, deren USB direkt nach dem Scan abgeht. „Erneut auslesen" fordert das Gerät neu an, falls das USB zwischendurch abgezogen wurde (kein F5 mehr nötig). Neuer Hinweis, wenn zwei Akkus und ein Fast Charger gleichzeitig dranhängen (dann kann ein Akku unvollständig sein – für volle Werte den Fast Charger abziehen).

---

## 1.9.70 · November 2026
- 🇬🇧 New "View backup" button: load one of your saved backup files and see its contents right inside the app (read-only – nothing is written to the bike).
- 🇩🇪 Neuer Knopf „Backup ansehen": Eine deiner gespeicherten Backup-Dateien laden und den Inhalt direkt im Programm ansehen (nur lesend – es wird nichts ans Rad geschrieben).

---

## 1.9.69 · November 2026
- 🇬🇧 "Reset service reminder" is out of beta — confirmed working on a real bike (BDU450CX). The beta tag now only stays on the settings that aren't fully tested yet.
- 🇩🇪 „Service-Erinnerung zurücksetzen" ist raus aus der Beta – an einem echten Rad bestätigt (BDU450CX). Der Beta-Hinweis bleibt nur noch auf den Einstellungen, die noch nicht überall getestet sind.

---

## 1.9.68 · November 2026
- 🇬🇧 Error memory (fault list) read: the bike now stays in diagnostic mode for the whole session via a continuous "tester present" signal (like the Bosch tool). Before, the session lapsed in the gaps (light came back on) and the fault-memory read timed out. Should fix the "fault memory not readable" timeouts.
- 🇩🇪 Fehlerspeicher-Auslesen: Das Rad bleibt jetzt die ganze Sitzung im Diagnosemodus – über ein laufendes „Tester-Present"-Signal (wie das Bosch-Tool). Vorher lief die Session in den Lücken aus (Licht ging wieder an) und der Fehlerspeicher lief ins Timeout. Sollte die „Fehlerspeicher nicht lesbar"-Timeouts beheben.

---

## 1.9.67 · November 2026
- 🇬🇧 Fixed service reminder reset: longer write commands (10–11 bytes) were sent as a single CAN frame, which a frame can't hold, so the motor never answered and you got a timeout. They now use proper multi-frame transfer — mark-as-done and setting date/km both go through.
- 🇩🇪 Service-Erinnerung-Reset gefixt: Längere Schreibbefehle (10–11 Byte) wurden als einzelner CAN-Rahmen gesendet, in den sie gar nicht passen – der Motor antwortete nie, es kam ein Timeout. Sie laufen jetzt korrekt über Mehrfach-Rahmen – „Als erledigt eintragen" und Datum/km-Setzen gehen beide durch.

---

## 1.9.66 · November 2026
- 🇬🇧 Service reminder: new "Mark service as done" button resets the "service due" display via the Bosch service routine (the method dealers use) — this works where directly setting the date/km did not (motors rejected that).
- 🇩🇪 Service-Erinnerung: neuer Knopf „Service als erledigt eintragen" setzt die „Service fällig"-Anzeige über die Bosch-Service-Routine zurück (der Händler-Weg) – das funktioniert, wo das direkte Setzen von Datum/km nicht ging (Motoren nahmen das nicht an).

---

## 1.9.65 · November 2026
- 🇬🇧 Service history: SelfBike now shows the past services stored on the bike (date + km) under "Your bike" — read-only.
- 🇩🇪 Service-Historie: SelfBike zeigt jetzt die im Rad gespeicherten vergangenen Wartungen (Datum + km) unter „Dein Rad" an – rein lesend.

---

## 1.9.64 · November 2026
- 🇬🇧 Dual-battery bikes (BES2): SelfBike now reads and shows the second battery when present — as its own tile, in the battery detail and in the protocol (read-only, via SecurityAccess on the second node).
- 🇩🇪 Doppelakku-Räder (BES2): SelfBike liest und zeigt jetzt auch den zweiten Akku, wenn vorhanden – als eigene Kachel, im Akku-Detail und im Protokoll (nur lesend, per SecurityAccess am zweiten Knoten).

---

## 1.9.63 · November 2026
- 🇬🇧 Service reminder: if the motor doesn't acknowledge the change (timeout), SelfBike now automatically retries once and shows a clear message instead of a bare "timeout".
- 🇩🇪 Service-Erinnerung: Wenn der Motor die Änderung nicht quittiert (Timeout), versucht SelfBike es jetzt automatisch ein zweites Mal und zeigt eine klare Meldung statt nur „Timeout".

---

## 1.9.62 · November 2026
- 🇬🇧 Service reminder: a failed write (e.g. timeout) is now recorded in the error log, so a support package pinpoints exactly where it went wrong.
- 🇩🇪 Service-Erinnerung: Ein fehlgeschlagener Schreibvorgang (z. B. Timeout) wird jetzt im Fehler-Protokoll erfasst – so zeigt das Support-Paket genau, wo es hakt.

---

## 1.9.61 · November 2026
- 🇬🇧 "Find second battery" experiment (dual-battery bikes) now also tries to unlock the found node (SecurityAccess) and read its product code, charge level and ID — still strictly read-only.
- 🇩🇪 Experiment „Zweiten Akku suchen" (Doppelakku-Räder) versucht den gefundenen Knoten jetzt auch freizuschalten (SecurityAccess) und Produktcode, Ladestand und Kennung zu lesen – weiterhin strikt nur lesend.

---

## 1.9.60 · November 2026
- 🇬🇧 "Contribute to the list" now also loads Display, second battery and Connect module reliably — they could be missing when contributing right after readout (auto-popup).
- 🇩🇪 „Zur Liste beitragen" lädt jetzt auch Display, Zweitakku und Connect-Modul zuverlässig – die konnten beim Beitragen direkt nach dem Auslesen (Auto-Popup) fehlen.

---

## 1.9.59 · November 2026
- 🇬🇧 "Contribute to the list": Smart System now reliably detects Bosch ABS (and eShift) and includes it in the contribution, even when the ABS product name can't be read.
- 🇩🇪 „Zur Liste beitragen": Smart System erkennt jetzt Bosch ABS (und eShift) zuverlässig und sendet es mit – auch wenn der ABS-Produktname nicht lesbar ist.

---

## 1.9.58 · November 2026
- 🇬🇧 Smart System fault list: obsolete codes now carry a clearer label, and two codes (seatpost software / battery software outdated) show their real meaning and severity instead of a vague note — in all 12 languages.
- 🇩🇪 Smart-System-Fehlerliste: veraltete Codes bekommen eine klarere Beschriftung, und zwei Codes (Sattelstützen-Software / Akkusoftware veraltet) zeigen jetzt ihre echte Bedeutung und Schwere statt eines vagen Hinweises – in allen 12 Sprachen.
- 🇬🇧 Header subtitle simplified to just "BES2" / "BES3".
- 🇩🇪 Kopf-Untertitel auf nur „BES2" bzw. „BES3" vereinfacht.

---

## 1.9.57 · November 2026
- 🇬🇧 Browser hint moved into the system cards: the device line now reads "… (Chrome/Edge)" on both cards, instead of a separate banner under the intro.
- 🇩🇪 Browser-Hinweis in die System-Karten verschoben: Die Geräte-Zeile zeigt jetzt bei beiden Karten „… (Chrome/Edge)" statt eines eigenen Banners unter dem Intro.

## 1.9.56 · November 2026
- 🇬🇧 The start page now shows a clear browser hint right up front ("To read out: Chrome or Edge"), so newcomers know which browser they need before they even try – thanks to community feedback.
- 🇩🇪 Die Startseite zeigt jetzt gleich oben einen klaren Browser-Hinweis („Zum Auslesen: Chrome oder Edge"), damit Neulinge direkt wissen, welchen Browser sie brauchen – dank Community-Feedback.

## 1.9.55 · November 2026
- 🇬🇧 Added an anonymous read-out counter: the admin review page now shows how often bikes have been read out (total, by system, last 7 days). Review polish: freshly approved entries no longer linger briefly in the queue.
- 🇩🇪 Anonymer Auslese-Zähler ergänzt: Die Admin-Seite zeigt jetzt, wie oft Räder ausgelesen wurden (gesamt, je System, letzte 7 Tage). Feinschliff: frisch freigegebene Einträge hängen nicht mehr kurz in der Warteliste nach.

## 1.9.54 · November 2026
- 🇬🇧 Fixed Smart System contributions: the motor is now the real drive unit (motorModel) instead of the control unit, the control unit is sent separately, and the manufacturing-date fields are loaded first so the build year is included.
- 🇩🇪 Smart-System-Beiträge korrigiert: als Motor kommt jetzt der echte Antrieb (motorModel) statt der Bedieneinheit, die Bedieneinheit wird separat geschickt, und die Herstelldatum-Felder werden vorher geladen, damit das Baujahr dabei ist.

## 1.9.53 · November 2026
- 🇬🇧 The compatibility list now shows an "Accessories" category per system with the confirmed extras from contributions (ABS, eShift, fast charger).
- 🇩🇪 Die Kompatibilitätsliste zeigt jetzt pro System eine „Zubehör"-Kategorie mit den bestätigten Extras aus den Beiträgen (ABS, eShift, Fast Charger).

## 1.9.52 · November 2026
- 🇬🇧 Contributing to the list is now blocked in demo mode, so the demo's placeholder data can no longer end up in the review queue.
- 🇩🇪 Beitragen zur Liste ist im Demo-Modus jetzt gesperrt, damit keine Demo-Platzhalterdaten mehr in der Warteliste landen.

## 1.9.51 · November 2026
- 🇬🇧 Found read-out protocols for the remaining example bikes too, so every listed bike now shows its year (Winora Sinus R5 2023, Focus Thron² 6.7 2023, Riese & Müller Delite 2017, Cannondale 2024).
- 🇩🇪 Auch für die übrigen Beispiel-Räder die Auslese-Protokolle gefunden – jetzt zeigt jedes gelistete Rad sein Baujahr (Winora Sinus R5 2023, Focus Thron² 6.7 2023, Riese & Müller Delite 2017, Cannondale 2024).

## 1.9.50 · November 2026
- 🇬🇧 Added the build year to the existing example bikes where a read-out protocol was on file (e.g. "Cube Reaction Hybrid Pro 2021"), so the motor generation is visible at a glance; bikes without a protocol stay as they are.
- 🇩🇪 Bei den bestehenden Beispiel-Rädern das Baujahr nachgetragen, wo ein Auslese-Protokoll vorlag (z. B. „Cube Reaction Hybrid Pro 2021"), damit die Motor-Generation sichtbar ist; Räder ohne Protokoll bleiben unverändert.

## 1.9.49 · November 2026
- 🇬🇧 Contribution now fills in the bike's year automatically from the read-out (motor production date from the motor history, battery date as fallback; Smart System from the components' "manufactured" dates) and appends it to the model name, e.g. "… Delite 2020" – so the motor generation is clear at a glance. The name-field example now includes a year too.
- 🇩🇪 Der Beitrag ergänzt jetzt automatisch das Baujahr aus dem Auslesen (Motor-Produktionsdatum aus der Motor-Historie, Akku-Datum als Fallback; Smart System aus den „hergestellt"-Daten der Komponenten) und hängt es an den Radnamen an, z. B. „… Delite 2020" – so ist die Motor-Generation auf einen Blick klar. Das Beispiel im Namensfeld nennt jetzt auch ein Baujahr.

## 1.9.48 · November 2026
- 🇬🇧 Compatibility list: removed the redundant "CX Gen 2" motor chip (it is the same motor as BDU250PCX); the dual-battery note now sits on BDU250PCX.
- 🇩🇪 Kompatibilitätsliste: doppelten Motor-Chip „CX Gen 2" entfernt (ist derselbe Motor wie BDU250PCX); der Doppelakku-Hinweis steht jetzt bei BDU250PCX.

## 1.9.47 · November 2026
- 🇬🇧 Compatibility list: the "bikes we have reports for" heading now reads "bikes already on the list", and the call-to-action points to the in-app "Contribute to the list" button (email still works as an alternative) – since riders now add their bike themselves.
- 🇩🇪 Kompatibilitätsliste: Die Überschrift „Räder, von denen schon Protokolle da sind" heißt jetzt „Räder, die schon dabei sind", und der Aufruf nennt den „Zur Liste beitragen"-Knopf in der App (Mail bleibt als Alternative) – weil Fahrer ihr Rad nun selbst eintragen.

## 1.9.46 · November 2026
- 🇬🇧 Security hardening of the contribution path: inputs are normalised and stripped of invisible/bidirectional characters, serial-/VIN-like runs are dropped, so the preview shows exactly what gets stored. (Server side adds a pending cap, auto-expiry, stronger de-duplication and clickjacking/no-index protection on the review page.)
- 🇩🇪 Sicherheits-Härtung des Beitrags-Wegs: Eingaben werden normalisiert und von unsichtbaren/umkehrenden Zeichen befreit, serien-/rahmennummern-artige Folgen verworfen – die Vorschau zeigt also genau, was gespeichert wird. (Serverseitig zusätzlich Warteschlangen-Obergrenze, Auto-Ablauf, stärkere Dedupe und Clickjacking-/No-Index-Schutz der Freigabeseite.)

## 1.9.45 · November 2026
- 🇬🇧 After a read-out a one-time popup now invites you to contribute your bike to the compatibility list (remembered per device, so it won't nag on every read). The popup has an editable "Bike (brand & model)" field so your model name is included, not just the codes. On BES2 the contribute entry now sits in the visible protocol list.
- 🇩🇪 Nach dem Auslesen lädt jetzt ein einmaliges Popup zum Beitragen zur Kompatibilitätsliste ein (pro Gerät gemerkt, nervt also nicht bei jedem Auslesen). Das Popup hat ein editierbares Feld „Rad (Marke & Modell)", damit auch der Modellname dabei ist, nicht nur die Codes. Bei BES2 sitzt der Beitrags-Eintrag jetzt in der sichtbaren Protokoll-Liste.

## 1.9.44 · November 2026
- 🇬🇧 New opt-in "Contribute to the list" button after a read-out: with one tap you can add your bike’s detected model codes (system, motor, battery, display, extras) to the compatibility list – anonymously, no serial numbers, no personal data. You see exactly what will be sent first; entries appear after a short review. The "Tested hardware" page now merges these community entries automatically.
- 🇩🇪 Neuer freiwilliger Knopf „Zur Liste beitragen" nach dem Auslesen: mit einem Tipp trägst du die erkannten Modell-Codes deines Rads (System, Motor, Akku, Display, Zubehör) zur Kompatibilitätsliste bei – anonym, ohne Seriennummern, ohne persönliche Daten. Du siehst vorher genau, was gesendet wird; Einträge erscheinen nach kurzer Prüfung. Die Seite „Getestete Hardware" mischt diese Community-Einträge automatisch ein.

## 1.9.43 · November 2026
- 🇬🇧 "Tested bikes" list extended: Smart System battery BBP3760 and the Focus Thron² 6.7 (Smart, BDU3741 Performance Line CX) added from a new community report.
- 🇩🇪 Liste „Getestete Räder" erweitert: Smart-System-Akku BBP3760 und das Focus Thron² 6.7 (Smart, BDU3741 Performance Line CX) aus einem neuen Community-Protokoll ergänzt.

## 1.9.42 · November 2026
- 🇬🇧 "Tested bikes" page is now fully multilingual (12 languages), with the same language selector as the rest of the app instead of just DE/EN. Headings, categories and notes are translated; hardware codes stay neutral.
- 🇩🇪 Seite „Getestete Räder" jetzt vollständig mehrsprachig (12 Sprachen), mit demselben Sprachumschalter wie der Rest der App statt nur DE/EN. Überschriften, Kategorien und Hinweise sind übersetzt; Hardware-Codes bleiben neutral.

## 1.9.41 · November 2026
- 🇬🇧 "Tested bikes" page: the Smart System card now uses the teal brand colour instead of a blue accent.
- 🇩🇪 Seite „Getestete Räder": die Smart-System-Karte nutzt jetzt das Teal der Marke statt eines blauen Akzents.

## 1.9.40 · November 2026
- 🇬🇧 "Tested bikes" list extended with new confirmed hardware from community reports: BES2 motor BDU250PCX, batteries BBP291 / PowerPack 400, Purion (BUI215) display, and the Smart System now confirmed on a real Cannondale (BDU3741 Cargo Line, PowerPack 800 / BBP3580, HeadUnit BHU3600, LED Remote BRC3600, eShift). More example bikes added.
- 🇩🇪 Liste „Getestete Räder" um neue belegte Hardware aus Community-Protokollen erweitert: BES2-Motor BDU250PCX, Akkus BBP291 / PowerPack 400, Display Purion (BUI215), und das Smart System jetzt an einem echten Cannondale bestätigt (BDU3741 Cargo Line, PowerPack 800 / BBP3580, HeadUnit BHU3600, LED Remote BRC3600, eShift). Mehr Beispiel-Räder ergänzt.

## 1.9.39 · November 2026
- 🇬🇧 New "Tested bikes" page (linked from the start page) with a clean list of hardware SelfBike already reads out successfully – motors, batteries, displays and Smart System components, grouped by system, DE/EN. Plus a COMPATIBILITY.md as the source list. Grows with every report sent in.
- 🇩🇪 Neue Seite „Getestete Räder" (von der Startseite verlinkt) mit einer übersichtlichen Liste der Hardware, die SelfBike schon erfolgreich ausliest – Motoren, Akkus, Displays und Smart-System-Komponenten, nach System gruppiert, DE/EN. Dazu eine COMPATIBILITY.md als Quell-Liste. Wächst mit jedem eingeschickten Protokoll.

## 1.9.38 · November 2026
- 🇬🇧 New read-only experiment "Find second battery" (Settings tab) for dual-battery bikes: probes further CAN addresses for a second battery node and reads the battery's MULTIID, then saves a small report to send in. It only reads — nothing is written or changed.
- 🇩🇪 Neues read-only Experiment „Zweiten Akku suchen" (Tab Einstellungen) für Doppelakku-Räder: klopft weitere CAN-Adressen nach einem zweiten Akku-Knoten ab und liest die MULTIID des Akkus, dann wird ein kleines Protokoll zum Einschicken gespeichert. Es wird nur gelesen — nichts geschrieben oder verändert.

## 1.9.37 · November 2026
- 🇬🇧 Start page: fixed the footer note landing next to the card instead of below it on wide screens. The page centers its content with flexbox, so the note is now wrapped together with the card in one column — it sits directly under the card again.
- 🇩🇪 Startseite: der Fußzeilen-Hinweis landete auf breiten Bildschirmen neben dem Kasten statt darunter. Die Seite zentriert ihren Inhalt per Flexbox; der Hinweis steckt jetzt mit dem Kasten in einer gemeinsamen Spalte und steht wieder direkt darunter.

## 1.9.36 · November 2026
- 🇬🇧 Start page: the new contact / support note now sits below the card instead of inside it, matching the two tool pages.
- 🇩🇪 Startseite: der neue Kontakt-/Unterstützen-Hinweis steht jetzt unter dem Kasten statt darin – genau wie auf den beiden Tool-Seiten.

## 1.9.35 · November 2026
- 🇬🇧 Footer: clearer, friendlier note on both tool pages and the start page. It now says where to go with questions or problems (by mail, best with your read-out log) and that SelfBike runs on its own servers and stays free — with a soft, no-pressure note that Ko-fi support keeps the servers running and development going. In all 12 languages.
- 🇩🇪 Fußzeile: klarerer, freundlicherer Hinweis auf beiden Tool-Seiten und der Startseite. Sie sagt jetzt, wohin man sich bei Fragen oder Problemen wendet (per Mail, am besten mit dem Auslese-Protokoll) und dass SelfBike auf eigenen Servern läuft und kostenlos bleibt — mit einem ruhigen, unaufdringlichen Hinweis, dass Ko-fi-Unterstützung die Server am Laufen und die Weiterentwicklung in Gang hält. In allen 12 Sprachen.

## 1.9.34 · November 2026
- 🇬🇧 BES2: the PDF report no longer contradicts the read-out. If the fault memory can't be read (e.g. a timeout), the overview now says "not readable" instead of a green "no faults", and the next service is taken from the already-scanned data instead of a second live read that sometimes timed out and wrongly showed "not set". The fault memory also gets a longer time window when reading, which helps on bikes where it timed out right after a full scan.
- 🇩🇪 BES2: Der PDF-Bericht widerspricht nicht mehr dem Auslesen. Lässt sich der Fehlerspeicher nicht lesen (z. B. Timeout), steht in der Übersicht jetzt „nicht lesbar" statt einem grünen „keine Fehler", und der nächste Service wird aus den schon ausgelesenen Daten genommen statt aus einem zweiten Live-Read, der manchmal in den Timeout lief und fälschlich „nicht gesetzt" zeigte. Außerdem bekommt das Fehlerlesen ein längeres Zeitfenster – das hilft an Rädern, wo es direkt nach einem Vollscan in den Timeout lief.

## 1.9.33 · November 2026
- 🇬🇧 BES2: the read-out no longer gets stuck at 82 % on bikes with a non-Bosch / accessory display (e.g. COBI). If the display doesn't answer the Bosch identifiers, SelfBike now skips it after a few tries and finishes with motor and battery fully read, instead of hanging. The service reminder also writes more reliably: all fields now go to the bike in a single session with a longer time window, which fixes the "timeout" some riders saw when resetting the service.
- 🇩🇪 BES2: Das Auslesen bleibt nicht mehr bei 82 % hängen, wenn ein Fremd-/Zubehör-Display (z. B. COBI) verbaut ist. Antwortet das Display nicht auf die Bosch-Kennungen, überspringt SelfBike es jetzt nach wenigen Versuchen und liefert Motor und Akku vollständig, statt festzuhängen. Außerdem schreibt die Service-Erinnerung zuverlässiger: alle Felder gehen jetzt in einer Sitzung mit längerem Zeitfenster ins Rad – das behebt den „Timeout" beim Service-Zurücksetzen.

## 1.9.32 · November 2026
- 🇬🇧 BES2: fixed the state of charge showing "255 %" on some (older Gen2) batteries. 255 is the sentinel for "value not available" — it's now ignored, and SelfBike falls back to another charge source (battery or display) or shows "—". Affects both the start screen and the PDF report.
- 🇩🇪 BES2: Ladezustand „255 %" auf manchen (älteren Gen2-)Akkus behoben. 255 ist der Platzhalter für „Wert nicht verfügbar" – er wird jetzt ignoriert, und SelfBike nimmt eine andere Ladestands-Quelle (Akku oder Display) oder zeigt „—". Betrifft Startseite und PDF-Bericht.

## 1.9.31 · November 2026
- 🇬🇧 BES2: two display fixes on the start screen. If the fault memory can't be read (e.g. a timeout), the tile now says "not readable" instead of a green "0" that looked like "no faults". And the "Next service" tile now reads the service date/kilometres from the data already scanned, instead of a second read that sometimes came back incomplete and wrongly showed "not set".
- 🇩🇪 BES2: zwei Anzeige-Fixes auf der Startseite. Lässt sich der Fehlerspeicher nicht lesen (z. B. Timeout), zeigt die Kachel jetzt „nicht lesbar" statt einer grünen „0", die wie „keine Fehler" aussah. Und die Kachel „Nächster Service" nimmt Datum/Kilometer aus den schon ausgelesenen Daten, statt aus einem zweiten Lesevorgang, der manchmal unvollständig zurückkam und fälschlich „nicht gesetzt" zeigte.

## 1.9.30 · November 2026
- 🇬🇧 BES2: clearing the fault memory now also works on bikes with a BUI350 display. These displays expect a different security key than the older ones, so until now the display refused the clear ("key doesn't match") while motor and battery cleared fine. SelfBike now recognises the display model (via its product code, read without unlocking) and uses the right key — no extra unlock attempt, so the lockout counter stays untouched.
- 🇩🇪 BES2: Das Löschen des Fehlerspeichers klappt jetzt auch an Rädern mit BUI350-Display. Diese Displays erwarten einen anderen Freischalt-Schlüssel als die älteren – darum hat das Display das Löschen bisher abgelehnt („Schlüssel passt nicht"), während Motor und Akku sauber gelöscht wurden. SelfBike erkennt jetzt das Display-Modell (am Produktcode, ohne Freischaltung lesbar) und nimmt den passenden Schlüssel – ohne Zusatzversuch, der Sperrzähler bleibt unberührt.

## 1.9.29 · November 2026
- 🇬🇧 BES2: every change on the bike now ends the same way as a read-out — a clear "done ✓" screen with a thank-you and the Ko-fi support button. Until now, clearing the fault memory, saving settings, the service reminder and restoring a backup only showed a short toast without the support note. Now they all match.
- 🇩🇪 BES2: Jede Änderung am Rad endet jetzt genauso wie das Auslesen — mit einem klaren „erledigt ✓"-Fenster samt Dank und Ko-fi-Unterstützen-Knopf. Bisher zeigten Fehlerspeicher löschen, Einstellungen speichern, die Service-Erinnerung und das Wiederherstellen nur einen kurzen Hinweis ohne Unterstützen-Teil. Jetzt sind alle gleich.

## 1.9.28 · November 2026
- 🇬🇧 Housekeeping: the 12 BES2 fault-text files moved from the root into a `faults/` folder (tidier repo, same behaviour). README brought up to date — it now covers both systems (BES2 + Smart System), the Fast Charger, and a corrected architecture diagram.
- 🇩🇪 Aufräumen: die 12 BES2-Fehlertext-Dateien aus dem Wurzelverzeichnis in einen `faults/`-Ordner verschoben (aufgeräumteres Repo, gleiches Verhalten). README aktualisiert — deckt jetzt beide Systeme (BES2 + Smart System), den Fast Charger und ein korrigiertes Architektur-Diagramm ab.

## 1.9.27 · November 2026
- 🇬🇧 Start page: fixed the two cards being misaligned. The system labels are now short (BES2 / BES3) so the headers are the same height and both checkmark lists start at the same line.
- 🇩🇪 Startseite: die beiden Karten waren verschoben. Die System-Label sind jetzt kurz (BES2 / BES3), damit die Köpfe gleich hoch sind und beide Häkchen-Listen auf derselben Höhe beginnen.

## 1.9.26 · November 2026
- 🇬🇧 Start page: corrected the system labels. BES2 is now "before Smart System" and Smart System is "BES3" (the old "Gen 2–4" / "Gen 5" tags were misleading — Gen 3/4 motors exist in both systems, and there is no "Gen 5"). Thanks to the pedelec forum for the hint.
- 🇩🇪 Startseite: System-Beschriftung korrigiert. BES2 heißt jetzt „vor Smart System", Smart System ist „BES3" (die alten „Gen 2–4" / „Gen 5"-Label waren irreführend — Gen-3/4-Motoren gibt es in beiden Systemen, und „Gen 5" gibt es nicht). Danke ans Pedelecforum für den Hinweis.

## 1.9.25 · November 2026
- 🇬🇧 Fast Charger: the lifetime energy value now matches the Bosch tool. The correct scale turned out to be ÷36 (the ODX's ×0.1 is wrong for this field), confirmed on two real BCS250 chargers. Raw-byte diagnostic removed again.
- 🇩🇪 Fast Charger: der Lebenszeit-Energiewert stimmt jetzt mit dem Bosch-Tool überein. Die richtige Skala ist ÷36 (die ×0,1 aus dem ODX passt für dieses Feld nicht), an zwei echten BCS250-Chargern bestätigt. Roh-Byte-Diagnose wieder entfernt.

## 1.9.24 · November 2026
- 🇬🇧 Fast Charger: the fault memory and all values read correctly on a real bike. The lifetime energy value needs a scale check (differs from the Bosch tool), so the protocol now also prints its raw bytes for diagnosis.
- 🇩🇪 Fast Charger: Fehlerspeicher und alle Werte am echten Rad korrekt gelesen. Der Lebenszeit-Energiewert braucht noch eine Skalen-Prüfung (weicht vom Bosch-Tool ab); das Protokoll zeigt dafür jetzt zusätzlich die Rohbytes.

## 1.9.23 · November 2026
- 🇬🇧 Applied the 4K/VRR anti-flicker background layer to the two app pages (Smart System and Gen 2–4) as well, not just the start page.
- 🇩🇪 Den 4K/VRR-Anti-Flacker-Hintergrundlayer auch auf die beiden App-Seiten (Smart System und Gen 2–4) angewendet, nicht nur auf die Startseite.

## 1.9.22 · November 2026
- 🇬🇧 Start page: fixed flickering on 4K screens with variable refresh rate (VRR). The large, flat dark background is now its own GPU-composited layer, which keeps the image stable. No layout change.
- 🇩🇪 Startseite: Flackern auf 4K-Bildschirmen mit variabler Bildwiederholrate (VRR) behoben. Der große, flache dunkle Hintergrund liegt jetzt in einem eigenen GPU-Layer, der das Bild stabil hält. Keine Layout-Änderung.

## 1.9.21 · November 2026
- 🇬🇧 Gen 2–4: reads the **Fast Charger** too (BCS250) when it is plugged in — product code, HW/SW version, build date, energy delivered over its lifetime, and its own fault memory. The charger is a separate control unit; if none is attached it is silently skipped. Shown as its own card, in the full table, the report and the support package.
- 🇩🇪 Gen 2–4: liest jetzt auch den **Fast Charger** (BCS250), wenn er angesteckt ist — Produktcode, HW-/SW-Version, Baudatum, über die Lebenszeit abgegebene Energie und seinen eigenen Fehlerspeicher. Der Charger ist ein eigenes Steuergerät; ist keiner dran, wird er stillschweigend übersprungen. Als eigene Karte, in der Volltabelle, im Protokoll und im Support-Paket.

## 1.9.20 · November 2026
- 🇬🇧 Gen 2–4: clearing the fault memory now records the real per-ECU result (cleared ✓ / rejected + NRC) in the persistent change log, so the support package always shows what actually happened — even after a page reload. The live TX/RX log is lost on reload; this is not.
- 🇩🇪 Gen 2–4: beim Löschen des Fehlerspeichers wird jetzt das echte Ergebnis pro Steuergerät (gelöscht ✓ / abgelehnt + NRC) dauerhaft im Änderungs-Protokoll gespeichert — so zeigt das Support-Paket immer, was wirklich passiert ist, auch nach einem Neuladen. Das Live-TX/RX-Log geht beim Neuladen verloren, dies nicht.

## 1.9.19 · November 2026
- 🇬🇧 Gen 2–4: the PDF report now follows the app language as well — headings, labels and the note (it was German only before; the fault plain-text already followed the language). 32 report labels translated into all 12 languages.
- 🇩🇪 Gen 2–4: der PDF-Bericht folgt jetzt auch der App-Sprache — Überschriften, Labels und der Hinweis (vorher nur Deutsch; der Fehler-Klartext folgte schon). 32 Bericht-Labels in alle 12 Sprachen übersetzt.

## 1.9.18 · November 2026
- 🇬🇧 Gen 2–4: the fault plain-text explanations are now available in all 12 languages (376 codes with description and "what to do"). They used to be German only; now they follow the app language, with German as the fallback. The matching language pack loads on demand.
- 🇩🇪 Gen 2–4: die Fehler-Klartexte gibt es jetzt in allen 12 Sprachen (376 Codes mit Beschreibung und „Was tun?"). Vorher nur Deutsch; jetzt folgen sie der App-Sprache, Deutsch bleibt Rückfall. Das passende Sprachpaket wird bei Bedarf geladen.

## 1.9.17 · November 2026
- 🇬🇧 Updates arrive faster: the "new version – reload" button now forces a genuinely fresh load instead of possibly showing the cached (old) page. On Gen 2–4 the scripts reload fresh too. (The site is hosted on GitHub Pages, which caches files for about 10 minutes; this works around it.)
- 🇩🇪 Updates kommen schneller an: der „neue Version – neu laden"-Knopf lädt jetzt wirklich frisch, statt evtl. die gecachte (alte) Seite zu zeigen. Bei Gen 2–4 werden auch die Skripte frisch geladen. (Die Seite liegt auf GitHub Pages, das Dateien ~10 Minuten cacht; das umgeht es.)

## 1.9.16 · November 2026
- 🇬🇧 Languages: filled in missing translations (second battery, Connect Module, display and gears labels) that previously fell back to German in 10 languages. The Gen 2–4 PDF's "free / support" footer now follows the app language too.
- 🇬🇧 Support: Gen 2–4 now shows the thank-you + Ko-fi card after a successful read (it was empty before). The donation note now gently says SelfBike runs on its own servers in the background and still stays free — in all languages.
- 🇩🇪 Sprachen: fehlende Übersetzungen ergänzt (Zusatzakku, Connect Module, Display- und Gang-Labels), die in 10 Sprachen vorher auf Deutsch zurückfielen. Der „kostenlos / unterstützen"-Fuß im Gen-2-4-PDF folgt jetzt auch der App-Sprache.
- 🇩🇪 Unterstützen: Gen 2–4 zeigt nach erfolgreichem Auslesen jetzt die Danke-+-Ko-fi-Karte (vorher leer). Der Spenden-Hinweis sagt jetzt freundlich, dass SelfBike im Hintergrund auf eigenen Servern läuft und trotzdem kostenlos bleibt — in allen Sprachen.

## 1.9.15 · November 2026
- 🇬🇧 Gen 2–4: fixed fault reading on control units with many stored faults. Asking for all faults at once made the control unit answer "response too long" (so it showed as unreadable). Now, in that case, SelfBike asks per status group and merges the results — the faults come through. (Found via a real bike's transmission log.)
- 🇩🇪 Gen 2–4: Fehlerlesen bei Steuergeräten mit vielen gespeicherten Fehlern repariert. Die Abfrage „alle Fehler auf einmal" beantwortete das Steuergerät mit „Antwort zu lang" (darum „nicht lesbar"). SelfBike fragt jetzt in dem Fall gruppenweise ab und führt zusammen — die Fehler kommen durch. (Über den Übertragungs-Log eines echten Rads gefunden.)

## 1.9.14 · November 2026
- 🇬🇧 Gen 2–4: new optional "full scan" — a checkbox on the start screen. On top of the known values it sweeps the address ranges of each control unit and keeps everything that answers, so the protocol is more complete (e.g. shows multi-battery flags). Takes longer; the normal read stays fast. Unknown entries are shown as raw values instead of breaking the report.
- 🇩🇪 Gen 2–4: neuer optionaler „Vollscan" — Häkchen auf der Startseite. Zusätzlich zu den bekannten Werten fährt er die Adressbereiche jedes Steuergeräts ab und behält alles, was antwortet, für ein vollständigeres Protokoll (z. B. Mehrakku-Kennungen). Dauert länger; das normale Auslesen bleibt schnell. Unbekannte Einträge werden als Rohwert gezeigt, statt den Bericht abstürzen zu lassen.

## 1.9.13 · November 2026
- 🇬🇧 Gen 2–4: the support package now also includes the transmission log (TX/RX), so when the fault memory can't be read we can see exactly where it stalls. Helps diagnose the "fault memory unreadable" reports.
- 🇩🇪 Gen 2–4: das Support-Paket enthält jetzt auch den Übertragungs-Log (TX/RX) — so sehen wir bei „Fehlerspeicher nicht lesbar" genau, wo es hängt. Hilft bei der Fehlersuche.

## 1.9.12 · November 2026
- 🇬🇧 PDF export: the saved file is named after the bike and date again ("SelfBike <bike> <date>") instead of just "SelfBike". Some browsers use the parent page's title when printing the report frame, so the title is now set correctly right before printing (both Smart and Gen 2–4).
- 🇩🇪 PDF-Export: die gespeicherte Datei heißt wieder nach Rad und Datum („SelfBike <Rad> <Datum>") statt nur „SelfBike". Manche Browser nehmen beim Drucken des Bericht-Frames den Titel der Elternseite — der wird jetzt direkt vor dem Druck korrekt gesetzt (Smart und Gen 2–4).

## 1.9.11 · November 2026
- 🇬🇧 Support package: fixed the .zip. The central directory header had one field too many, so Windows called the file "corrupt" and Gmail couldn't scan it ("virus"). The zip is now valid (verified). Please create and send a fresh support package.
- 🇬🇧 Smart System: the demo now lists faults again (the demo's canned faults still used the old addresses after the fix). This also confirms the whole fault-read chain works end to end.
- 🇩🇪 Support-Paket: die .zip repariert. Im zentralen Verzeichnis-Header war ein Feld zu viel, deshalb nannte Windows die Datei „beschädigt" und Gmail konnte sie nicht scannen („Virus"). Die Zip ist jetzt gültig (geprüft). Bitte ein neues Support-Paket erstellen und schicken.
- 🇩🇪 Smart System: die Demo listet wieder Fehler (die Demo-Fehler lagen nach dem Fix noch auf den alten Adressen). Das bestätigt zugleich die ganze Fehlerlese-Kette end-to-end.

## 1.9.10 · November 2026
- 🇬🇧 Smart System: fixed a regression from 1.9.9. The new fault-read addresses were blocked by SelfBike's internal safety check (its allowlist still had the old addresses), so every control unit showed "unreadable". The allowlist is now tied directly to the fault sources, and the fault read works. Verified byte-for-byte against a real bike.
- 🇩🇪 Smart System: Regression aus 1.9.9 behoben. Die neuen Fehler-Adressen wurden von SelfBikes interner Sicherheitsprüfung blockiert (die Freigabeliste hatte noch die alten Adressen), deshalb stand bei jedem Steuergerät „nicht lesbar". Die Liste hängt jetzt direkt an den Fehlerquellen, das Lesen funktioniert. Byte-für-byte gegen ein echtes Rad geprüft.

## 1.9.9 · November 2026
- 🇬🇧 Smart System: fixed fault reading. The fault memory was queried at the wrong address for every control unit, so SelfBike reported "no faults" even when faults were stored (this is why some bikes stayed green while a dealer reader found entries). Corrected against a real bike — stored faults now show up, including the ones the Flow app/display hide. Also reads the second battery and the connect module now.
- 🇬🇧 Gen 2–4: more robust fault reading — if the USB connection drops right before the fault memory is read ("device closed"/timeout), SelfBike reopens it and retries once per control unit instead of giving up.
- 🇩🇪 Smart System: Fehlerlesen repariert. Der Fehlerspeicher wurde bei jedem Steuergerät an der falschen Adresse abgefragt, deshalb meldete SelfBike „keine Fehler", obwohl welche gespeichert waren (daher blieb manches Rad grün, während ein Händler-Reader Einträge fand). An einem echten Rad korrigiert — gespeicherte Fehler tauchen jetzt auf, auch die, die Flow-App/Display verstecken. Liest jetzt auch Zweitakku und Connect-Modul.
- 🇩🇪 Gen 2–4: robusteres Fehlerlesen — bricht die USB-Verbindung kurz vor dem Fehlerspeicher ab („device closed"/Timeout), öffnet SelfBike sie neu und versucht es je Steuergerät einmal erneut, statt aufzugeben.

## 1.9.8 · November 2026
- 🇬🇧 Gen 2–4: fault codes now show readable plain text instead of just a hex number. 376 codes across drive unit, battery and display are explained in our own words with a "What to do?" hint — restart, check for an update, see a dealer. Codes we don't have text for yet still show up with the note to save and send in the protocol.
- 🇩🇪 Gen 2–4: Fehlercodes zeigen jetzt lesbaren Klartext statt nur einer Hex-Zahl. 376 Codes aus Antrieb, Akku und Display sind in eigenen Worten erklärt, mit „Was tun?"-Hinweis — neu starten, auf Update prüfen, zum Händler. Codes ohne Text erscheinen weiter mit dem Hinweis, das Protokoll zu speichern und einzuschicken.

## 1.9.7 · November 2026
- 🇬🇧 Smart System: the fault memory is now read until the control unit signals the end of the list, instead of stopping at a reported count. Some bikes report no count but still have stored faults — those were missed before (the bike looked "clean"). Now they show up. (Same method as the reference BES3 reader.)
- 🇩🇪 Smart System: der Fehlerspeicher wird jetzt bis zum Listenende des Steuergeräts gelesen, statt bei einer gemeldeten Anzahl aufzuhören. Manche Räder melden keine Anzahl, haben aber gespeicherte Fehler — die wurden vorher übersehen (Rad sah „sauber" aus). Jetzt tauchen sie auf.

## 1.9.6 · November 2026
- 🇬🇧 Smart System: reworded the "rarely used / obsolete" fault codes (346 codes, 12 languages). They are no longer dismissed as "not a defect" — instead: usually harmless, but if the counter keeps rising it can point to a real problem, so save the protocol/screenshots (e.g. when assist cuts out) for your dealer. Added 3 new codes.
- 🇩🇪 Smart System: die „selten genutzten / veralteten" Fehlercodes neu formuliert (346 Codes, 12 Sprachen). Sie werden nicht mehr als „kein Defekt" abgetan — stattdessen: meist harmlos, aber wenn der Zähler steigt, kann ein echtes Problem dahinterstecken; dann Protokoll/Screenshots sichern (z. B. wenn die Unterstützung aussetzt). 3 neue Codes ergänzt.

## 1.9.5 · November 2026
- 🇬🇧 Gen 2–4 footer now matches Smart: version as a "What's new?" link, "SelfBike stays free" note, and the full "nobody may charge for SelfBike" text with contact.
- 🇩🇪 Gen 2–4-Fußzeile sieht jetzt aus wie bei Smart: Version als „Was ist neu?"-Link, „SelfBike bleibt kostenlos"-Hinweis und der volle „niemand darf für SelfBike Geld verlangen"-Text mit Kontakt.

## 1.9.4 · November 2026
- 🇬🇧 Version is now shown consistently everywhere as "SelfBike v1.9.4" — the Gen 2–4 footer was missing it and the Smart footer lacked the "v". All read from `lib/version.js`.
- 🇩🇪 Die Version steht jetzt überall einheitlich als „SelfBike v1.9.4" — in der Gen 2–4-Fußzeile fehlte sie, bei Smart fehlte das „v". Alles aus `lib/version.js`.

## 1.9.3 · November 2026
- 🇬🇧 Start page now shows the current version from `lib/version.js` (it was stuck at v1.8.6).
- 🇩🇪 Startseite zeigt jetzt die aktuelle Version aus `lib/version.js` (sie hing fest auf v1.8.6).

## 1.9.2 · November 2026
- 🇬🇧 Gen 2–4 now reads more battery-health and motor values (state-of-health flag, current/nominal capacity, measured-capacity test, internal resistance, charge/discharge hours; motor generation, total riding time, PCB/motor temperatures) so they show up in the protocol. Values a bike doesn't have are simply skipped.
- 🇩🇪 Gen 2–4 liest jetzt mehr Akku-Gesundheits- und Motor-Werte (SOH-Flag, aktuelle/nominale Kapazität, Kapazitätstest, Innenwiderstand, Lade-/Entladestunden; Motor-Generation, Gesamt-Fahrzeit, Platinen-/Motor-Temperaturen) — sie erscheinen jetzt im Protokoll. Werte, die ein Rad nicht hat, werden einfach übersprungen.
- 🇬🇧 (Smart already read these values — no change needed there.)
- 🇩🇪 (Smart hat diese Werte schon gelesen — dort keine Änderung nötig.)

## 1.9.1 · November 2026
- 🇬🇧 Gen 2–4 PDF report now has the same footer as Smart (disclaimer note, full "nobody may charge for SelfBike" text, version line).
- 🇩🇪 Gen 2–4 PDF-Bericht hat jetzt denselben Footer wie Smart (Hinweis-Satz, voller „niemand darf für SelfBike Geld verlangen"-Text, Versionszeile).
- 🇬🇧 Browsers without WebHID (Firefox, Safari, phones) now get a clear "use Chrome/Edge on a PC" message instead of a generic error.
- 🇩🇪 Browser ohne WebHID (Firefox, Safari, Handy) bekommen jetzt eine klare „nutze Chrome/Edge am PC"-Meldung statt eines allgemeinen Fehlers.
- 🇬🇧 The error → support-package banner now appears only on real failures, not on expected messages (no device, unsupported browser, invalid file).
- 🇩🇪 Das Fehler-→-Support-Paket-Banner erscheint jetzt nur bei echten Fehlern, nicht bei erwarteten Hinweisen (kein Gerät, nicht unterstützter Browser, unlesbare Datei).

## 1.9.0 · November 2026
- 🇬🇧 Support package (.zip) now gathers **all** read protocols saved in the browser automatically (both systems), serial numbers hidden — nothing to attach by hand.
- 🇩🇪 Support-Paket (.zip) sammelt jetzt **alle** im Browser gespeicherten Auslese-Protokolle automatisch (beide Systeme), Seriennummern ausgeblendet — nichts mehr von Hand anhängen.
- 🇬🇧 When something goes wrong, a one-tap **"Support package"** button appears; an error log is included in the package.
- 🇩🇪 Wenn etwas schiefläuft, erscheint ein **„Support-Paket"**-Knopf; ein Fehler-Protokoll liegt dem Paket bei.
- 🇬🇧 PDF report: full-screen preview with a light/dark toggle, in both systems.
- 🇩🇪 PDF-Bericht: Vollbild-Vorschau mit Hell/Dunkel-Umschalter, in beiden Systemen.
- 🇬🇧 Gen 2–4: "Beta" now appears only on the settings-change area — reading stays stable.
- 🇩🇪 Gen 2–4: „Beta" steht jetzt nur noch beim Ändern von Einstellungen — das Auslesen bleibt stabil.

## 1.8.6 · November 2026
- 🇬🇧 Empty values (e.g. missing Bosch product codes on older hardware) now show "unbekannt" instead of a blank, including the "Typ:" line.
- 🇩🇪 Leere Werte (z. B. fehlende Bosch-Produktcodes bei älterer Hardware) zeigen jetzt „unbekannt" statt leer — auch in der „Typ:"-Zeile.

## 1.8.5 · November 2026
- 🇬🇧 Non-standard SecurityAccess seeds (e.g. a Nyon display's 4-byte seed) are now logged and written into the saved protocol for analysis; an all-zero seed is treated as already unlocked.
- 🇩🇪 Nicht-standardmäßige SecurityAccess-Seeds (z. B. der 4-Byte-Seed eines Nyon-Displays) werden jetzt protokolliert und ins gespeicherte Protokoll geschrieben (zur Analyse); ein Seed aus lauter Nullen gilt als bereits freigeschaltet.

## 1.8.4 · November 2026
- 🇬🇧 Fixed the read-out aborting with "Seed 4 Byte" when a control unit (e.g. a Nyon display) returns a different SecurityAccess seed. Unlock failures are now skipped per control unit, so motor, battery and the rest are still read.
- 🇩🇪 Behoben, dass das Auslesen mit „Seed 4 Byte" abbrach, wenn ein Steuergerät (z. B. ein Nyon-Display) einen anderen SecurityAccess-Seed liefert. Freischaltungs-Fehler werden jetzt pro Steuergerät übersprungen — Motor, Akku und der Rest werden trotzdem ausgelesen.

## 1.8.3 · November 2026
- 🇬🇧 Added a bilingual FAQ (supported systems, why PC-only / WebHID vs WebUSB, head units & device detection, read-only / no tuning, data privacy) and linked it from the README.
- 🇩🇪 Zweisprachige FAQ ergänzt (unterstützte Systeme, warum nur am PC / WebHID vs. WebUSB, Bedienteile & Geräteerkennung, nur Lesen / kein Tuning, Datenschutz) und im README verlinkt.

## 1.8.2 · November 2026
- 🇬🇧 Renamed "Classic Line" to "BES2 (Gen2–4)" throughout — the Bosch name "Classic Line / Classic+ Line" officially refers to the 2011 first-generation drive, not this system. This tool reads BES2: Active Line, Active Line Plus, Performance Line and Performance Line CX Gen2–Gen4.
- 🇩🇪 „Classic Line" überall in „BES2 (Gen2–4)" umbenannt — der Bosch-Name „Classic Line / Classic+ Line" meint offiziell den 2011er-Erstantrieb, nicht dieses System. Dieses Tool liest BES2: Active Line, Active Line Plus, Performance Line und Performance Line CX Gen2–Gen4.

## 1.8.1 · November 2026
- 🇬🇧 Device picker now matches by Bosch vendor only (no fixed product id), so a Nyon or Intuvia head unit shows up too — not just the Kiox. The selected unit's USB id is logged to help identify other displays.
- 🇩🇪 Die Geräteauswahl filtert jetzt nur noch nach der Bosch-Hersteller-Kennung (ohne feste Produkt-ID), damit auch ein Nyon oder Intuvia erscheint — nicht nur der Kiox. Die USB-Kennung des gewählten Bedienteils wird protokolliert, um andere Displays zu erkennen.

## 1.8.0 · November 2026
- 🇬🇧 Added a progress dial (0→100 %) shown while reading out the eBike and after saving the protocol, with a "Done" button and a friendly Ko-fi note — SelfBike is free and lives on support. Read-only only, no tuning.
- 🇩🇪 Fortschritts-Ring (0→100 %) beim Auslesen des eBikes und nach dem Speichern des Protokolls ergänzt, mit „Fertig"-Knopf und einem freundlichen Ko-fi-Hinweis — SelfBike ist kostenlos und lebt von Unterstützung. Nur Lesen, kein Tuning.

## 1.7.3 · November 2026
- 🇬🇧 Saving the protocol now asks for your bike (make & model) — it's written at the top of the file so submitted protocols can be matched to a bike (serial numbers stay blurred). The bike name is also used in the file name.
- 🇩🇪 Beim Speichern des Protokolls wird jetzt nach dem Fahrrad (Marke & Modell) gefragt — es steht oben in der Datei, damit eingeschickte Protokolle einem Rad zugeordnet werden können (Seriennummern bleiben ausgeblendet). Der Fahrrad-Name steckt auch im Dateinamen.

## 1.7.2 · November 2026
- 🇬🇧 Removed the old Gen2–Gen4 log-recording page (gen2-gen4-log.html) as well — superseded by the Classic-Line diagnosis.
- 🇩🇪 Auch die alte Gen2–Gen4-Log-Aufzeichnungsseite (gen2-gen4-log.html) entfernt — wird von der Classic-Line-Diagnose abgelöst.

## 1.7.1 · November 2026
- 🇬🇧 Removed the old non-working Gen2–Gen4 reader page (gen2-gen4-read.html) and pointed the start page at the new Classic-Line diagnosis. Added a clear note that it only works on a PC/laptop with Chrome or Edge — not on a phone (mobile browsers have no WebUSB/WebHID).
- 🇩🇪 Die alte, nicht funktionierende Gen2–Gen4-Leseseite (gen2-gen4-read.html) entfernt und die Startseite auf die neue Classic-Line-Diagnose verlinkt. Klarer Hinweis ergänzt, dass es nur am PC/Laptop mit Chrome oder Edge geht — nicht am Handy (Handy-Browser haben kein WebUSB/WebHID).

## 1.7.0 · November 2026
- 🇬🇧 **Classic-Line full diagnosis page (gen2-gen4-diagnose.html).** Reads motor, battery and display completely and shows every value in plain text, decoded from the Bosch diagnostic data: total km, battery state of charge / voltage / temperature / charge cycles / capacity, **min and max cell voltage with balancing delta**, motor runtime, mode distances, service-history timeline and the full identifier table. The SecurityAccess unlock runs through a protected key service — the keys never reach the browser or the repo. Read-only, no tuning. Save the protocol (serial numbers blurred) and send it to info@selfcoder.de.
- 🇩🇪 **Classic-Line-Voll-Diagnose (gen2-gen4-diagnose.html).** Liest Motor, Akku und Display komplett und zeigt jeden Wert in Klartext, dekodiert aus den Bosch-Diagnosedaten: Gesamt-km, Ladezustand / Spannung / Temperatur / Ladezyklen / Kapazität, **min. und max. Zellspannung mit Balancing-Delta**, Motor-Laufzeit, Fahrstrecke nach Modus, Service-Historie-Timeline und die volle Kennungs-Tabelle. Die Freischaltung läuft über einen geschützten Schlüssel-Dienst — die Keys landen nie im Browser oder im Repo. Nur Lesen, kein Tuning. Protokoll speichern (Seriennummern ausgeblendet) und an info@selfcoder.de senden.

## 1.6.0 · November 2026
- 🇬🇧 **CAN tap tools for the locked live values (listen-only).** The eight SecurityAccess-locked values (odometer, voltage, temperature, charge cycles …) are broadcast unencrypted on the Bosch CAN bus. New: an ESP32 listen-only sniffer firmware (can-tap/esp32-listen-only.ino) and a Web Serial capture page (can-read.html) that maps the byte layout — mark idle values, change one thing on the bike, the moving byte is highlighted. No writing, no SecurityAccess; just listening to open broadcasts.
- 🇩🇪 **CAN-Abgriff-Werkzeuge für die gesperrten Live-Werte (Listen-Only).** Die acht per SecurityAccess gesperrten Werte (Kilometerstand, Spannung, Temperatur, Ladezyklen …) laufen unverschlüsselt als Broadcast über den Bosch-CAN-Bus. Neu: eine ESP32-Listen-Only-Sniffer-Firmware (can-tap/esp32-listen-only.ino) und eine Web-Serial-Mitschnitt-Seite (can-read.html), die die Byte-Belegung kartiert — Ruhewerte merken, eine Sache am Rad ändern, das wandernde Byte wird hervorgehoben. Kein Schreiben, kein SecurityAccess; nur Mithören offener Broadcasts.

## 1.5.4 · November 2026
- 🇬🇧 **Gen2-Gen4: clearer locked label.** Protected values are now labelled 'locked (SecurityAccess) - deliberately not included' instead of '... unlock not implemented', to state honestly that the unlock is a deliberate non-goal, not a pending to-do.
- 🇩🇪 **Gen2-Gen4: klareres Sperr-Label.** Geschuetzte Werte heissen jetzt 'gesperrt (SecurityAccess) - bewusst nicht enthalten' statt '... Freischaltung nicht implementiert', um ehrlich zu sagen, dass die Freischaltung eine bewusste Entscheidung ist, kein offenes To-do.

## 1.5.3 · November 2026
- 🇬🇧 **Gen2-Gen4 multiframe corrected + reader finished.** Frame payload length now comes from byte 3 (FF = byte3-2, CF = byte3-1), the trailing NUL terminator is stripped, and the declared length is treated as an upper bound - so the part number reads correctly across firmware variants (verified against two real captures). Consecutive frames are only accepted during an open reassembly (hard rule), the multiframe read runs last, discarded CF bytes are logged, fault codes show their ISO status byte (active/confirmed) with known-code text, an empty value has its own state, and read/locked/not-read are counted separately.
- 🇩🇪 **Gen2-Gen4-Multiframe korrigiert + Leser fertig.** Die Nutzlast-Länge kommt jetzt aus Byte 3 (FF = byte3-2, CF = byte3-1), der angehängte NUL-Terminator wird abgeschnitten, und die deklarierte Länge ist Obergrenze - damit stimmt die Teilenummer variantenfest (gegen zwei echte Mitschnitte geprüft). Folgeframes gelten nur bei offener Reassembly (harte Regel), der Multiframe-Read läuft zuletzt, verworfene CF-Bytes werden geloggt, Fehlercodes zeigen ihr ISO-Statusbyte (aktiv/bestätigt) mit Klartext bei bekannten Codes, ein leerer Wert hat einen eigenen Zustand, und gelesen/gesperrt/nicht-gelesen werden getrennt gezählt.

## 1.5.2 · November 2026
- 🇬🇧 **Gen2-Gen4 multiframe fixed against real frames.** The Kiox First Frame carries 7 payload bytes (not the textbook 6); fixing the alignment makes the part number read correctly (e.g. 027 5007543). Trailer bytes after the declared length are buffer garbage (not CRC) and are dropped. The protocol log now shows enough bytes (was cut at 16). Verified by the self-test against the captured FF+CF frames.
- 🇩🇪 **Gen2-Gen4-Multiframe gegen echte Frames korrigiert.** Der Kiox-First-Frame traegt 7 Nutzbytes (nicht die ueblichen 6); mit der korrigierten Ausrichtung stimmt die Teilenummer (z. B. 027 5007543). Anhang-Bytes hinter der deklarierten Laenge sind Puffermuell (kein CRC) und werden verworfen. Das Protokoll zeigt jetzt genug Bytes (war auf 16 gekappt). Per Selbsttest gegen die mitgeschnittenen FF+CF-Frames geprueft.

## 1.5.1 · November 2026
- 🇬🇧 **Gen2-Gen4 reader polish.** Separate counts for read / locked / not-read instead of one total; a tip to close the tab after reading (keep-alive holds the session); fixture now documents DTC 430013 (on-board computer backup battery low) and the observed Kiox First-Frame layout (7 payload bytes) to fix later against raw frames.
- 🇩🇪 **Gen2-Gen4-Leser Feinschliff.** Getrennte Zaehlung gelesen / gesperrt / nicht gelesen statt einer Summe; Hinweis, den Tab nach dem Auslesen zu schliessen (Keep-alive haelt die Sitzung); Fixture dokumentiert jetzt DTC 430013 (Pufferbatterie Bordcomputer schwach) und das beobachtete Kiox-First-Frame-Layout (7 Nutzbytes) zur spaeteren Fixierung an Rohframes.

## 1.5.0 · November 2026
- 🇬🇧 **Gen2-Gen4 reader works on real hardware.** Fault memory (DTC) reads successfully over Kiox-USB without any unlock (verified on a real Gen4 bike). Added ISO-TP multiframe reassembly (First Frame + Flow Control 30 10 05 + Consecutive Frames) so long values like the part number come through complete, an explicit CAN address map, strict length bounds, and a graceful enum/hex fallback. New: anonymised BES2/Kiox-USB protocol fixture under docs/. SecurityAccess-protected values stay honestly marked; live values via a CAN tap remain a separate future step.
- 🇩🇪 **Gen2-Gen4-Leser laeuft an echter Hardware.** Der Fehlerspeicher (DTC) wird ueber Kiox-USB ohne jede Freischaltung gelesen (an einem echten Gen4-Rad bestaetigt). Neu: ISO-TP-Multiframe-Zusammensetzung (First Frame + Flow Control 30 10 05 + Consecutive Frames), damit lange Werte wie die Teilenummer vollstaendig ankommen, eine explizite CAN-Adresskarte, strikte Laengenbegrenzung und ein sauberer Enum/Hex-Rueckfall. Neu: anonymisierte BES2/Kiox-USB-Protokoll-Fixture unter docs/. SecurityAccess-geschuetzte Werte bleiben ehrlich gekennzeichnet; Live-Werte ueber CAN-Abgriff bleiben ein spaeterer Schritt.

## 1.4.99 · November 2026
- 🇬🇧 **Gen2-Gen4: fault memory (DTC) and status, no unlock.** The reader now requests the fault memory (UDS 19 02) from motor, battery and display, reads the free status identifier (0x0501), keeps the session alive with TesterPresent, and labels SecurityAccess-protected values honestly. Parser verified against a real capture (DTC records, status). The free set needs no unlock; live values via CAN remain a separate future step.
- 🇩🇪 **Gen2-Gen4: Fehlerspeicher (DTC) und Status, ohne Freischaltung.** Der Leser fragt jetzt den Fehlerspeicher (UDS 19 02) von Motor, Akku und Display ab, liest die freie Status-Kennung (0x0501), haelt die Sitzung mit TesterPresent offen und kennzeichnet SecurityAccess-geschuetzte Werte ehrlich. Parser gegen echten Mitschnitt geprueft (DTC-Eintraege, Status). Das freie Set braucht keine Freischaltung; Live-Werte ueber CAN bleiben ein spaeterer Schritt.

## 1.4.98 · November 2026
- 🇬🇧 **Gen2-Gen4: clearer locked wording.** Values behind Bosch SecurityAccess are now labelled 'locked - unlock not implemented' instead of just 'locked', to show it is a not-yet-built feature, not a hard limit.
- 🇩🇪 **Gen2-Gen4: klarere Sperr-Anzeige.** Werte hinter Boschs SecurityAccess heissen jetzt 'gesperrt - Freischaltung nicht implementiert' statt nur 'gesperrt', um zu zeigen, dass es eine noch nicht gebaute Funktion ist, keine harte Grenze.

## 1.4.97 · November 2026
- 🇬🇧 **Gen2-Gen4: read identifiers, mark locked values.** On the real bike every read is answered, but the diagnostic values are protected by Bosch SecurityAccess (negative response 0x33). The page now reads the freely available identifiers (display type, battery type, part numbers, software versions) and clearly labels the protected values as locked. No attempt is made to defeat the security lock.
- 🇩🇪 **Gen2-Gen4: Kennungen lesen, gesperrte Werte kennzeichnen.** Am echten Rad wird jede Anfrage beantwortet, die Diagnosewerte sind aber durch Boschs SecurityAccess geschuetzt (Negativantwort 0x33). Die Seite liest jetzt die frei verfuegbaren Kennungen (Display-Typ, Akku-Typ, Teilenummern, Softwarestaende) und zeigt die geschuetzten Werte klar als gesperrt an. Die Sperre wird nicht umgangen.

## 1.4.96 · November 2026
- 🇬🇧 **Gen2-Gen4 handshake fix.** The PC hello frame had one leading zero too many, so the display never answered. Corrected to the exact on-wire bytes from the capture (00 00 01 01 for Legacy); verified by the self-test.
- 🇩🇪 **Gen2-Gen4-Handschlag korrigiert.** Das PC-Hallo hatte eine fuehrende Null zu viel, darum antwortete das Display nie. Auf die exakten Leitungs-Bytes aus dem Mitschnitt korrigiert (00 00 01 01 fuer Legacy); per Selbsttest geprueft.

## 1.4.95 · November 2026
- 🇬🇧 **Gen2-Gen4 reader: more robust connection.** The handshake is now retried several times (like the official tool), the read page listens continuously for responses, and it logs the device HID structure and every frame to help diagnose a real bike.
- 🇩🇪 **Gen2-Gen4-Leser: robustere Verbindung.** Der Handschlag wird jetzt mehrfach versucht (wie das Original-Tool), die Leseseite lauscht durchgehend auf Antworten und schreibt die HID-Struktur des Geraets sowie jedes Frame ins Protokoll - zur Fehlersuche am echten Rad.

## 1.4.94 · November 2026
- 🇬🇧 **Experimental read support for older Bosch systems (Gen2–Gen4).** New page `gen2-gen4-read.html` reads battery, motor and display values from the classic Bosch systems over WebHID (handshake, diagnostic read requests only – nothing is written). Early test stage.
- 🇩🇪 **Experimentelles Auslesen älterer Bosch-Systeme (Gen2–Gen4).** Neue Seite `gen2-gen4-read.html` liest Akku-, Motor- und Display-Werte der klassischen Bosch-Systeme über WebHID (Handschlag, nur Diagnose-Leseanfragen – es wird nichts geschrieben). Frühes Teststadium.

## 1.4.93 · November 2026
- 🇬🇧 **Gen2–Gen4 hint in all languages and highlighted.** The start-page hint for riders of older Bosch systems is now translated into all 12 languages and stands out in yellow so it is not overlooked.
- 🇩🇪 **Gen2–Gen4-Hinweis in allen Sprachen und hervorgehoben.** Der Hinweis auf der Startseite für Fahrer älterer Bosch-Systeme ist jetzt in alle 12 Sprachen übersetzt und gelb abgesetzt, damit er nicht übersehen wird.

## 1.4.92 · November 2026
- 🇬🇧 **Start page points to the Gen2–Gen4 log page.** Below the connect button there is now a short hint for riders of older Bosch systems that leads to the listen-only log page. Nothing changes for Smart System bikes.
- 🇩🇪 **Startseite verweist auf die Gen2–Gen4-Log-Seite.** Unter dem Verbinden-Knopf steht jetzt ein kurzer Hinweis für Fahrer älterer Bosch-Systeme, der zur reinen Mitlese-Log-Seite führt. Für Smart-System-Räder ändert sich nichts.

## 1.4.91 · November 2026
- 🇬🇧 **Log page for older Bosch systems (Gen2–Gen4).** New page `gen2-gen4-log.html`: owners of older Bosch drives can connect their display (Intuvia, Kiox, Nyon, Purion) via micro-USB, record what the display reports and save it as a file to send in. The page only listens – nothing is sent to the bike and nothing is changed. The logs are the basis for possibly supporting these generations later.
- 🇩🇪 **Log-Seite für ältere Bosch-Systeme (Gen2–Gen4).** Neue Seite `gen2-gen4-log.html`: Wer einen älteren Bosch-Antrieb fährt, kann sein Display (Intuvia, Kiox, Nyon, Purion) per Micro-USB anschließen, aufzeichnen, was das Display meldet, und das als Datei speichern und einschicken. Die Seite liest nur mit – es wird nichts an das Fahrrad gesendet und nichts verändert. Die Logs sind die Grundlage, um diese Generationen später eventuell zu unterstützen.

## 1.4.90 · November 2026
- 🇬🇧 **Update hint when a tab has gone stale.** A browser tab left open for a long time never reloads SelfBike's modules, so it keeps running an old version – and a PDF report made from it then carries an outdated version number (a user saw 1.4.25 instead of the current one). SelfBike now checks the server for a newer version on start and shows a small bar at the top with an "Update now" button when the open tab is behind. The PDF footer itself always used the running version correctly; this makes sure that running version is the current one.
- 🇩🇪 **Update-Hinweis bei veraltetem Tab.** Ein lange geöffneter Browser-Tab lädt die SelfBike-Module nie neu und läuft dann auf einer alten Version weiter – ein daraus erzeugter PDF-Bericht trägt dann eine veraltete Versionsnummer (ein Nutzer sah 1.4.25 statt der aktuellen). SelfBike prüft beim Start jetzt am Cache vorbei, ob auf dem Server eine neuere Version liegt, und blendet oben einen kleinen Balken mit Knopf „Jetzt aktualisieren" ein, wenn der offene Tab hinterherhinkt. Der PDF-Footer nutzte die laufende Version immer korrekt; dieser Fix sorgt dafür, dass die laufende auch die aktuelle ist.

## 1.4.89 · November 2026
- 🇬🇧 **Second battery read out in full + start-mode fix, from real diagnostic scans.** From complete scans of bikes with a real second battery (PowerMore / extra battery), its data points sit +512 behind the main battery – so the second battery now shows its full detail too: health (SOH), voltage, cell/electronics temperature, charge cycles, delivered charge/energy and max charge current, not just charge level and model. Its serial number is marked private like the main one. The start-mode selector was off by one (it labelled the modes one position too low, because position 0 is always "OFF") – setting e.g. "ECO" ended up on "TOUR"; fixed, empty mode slots are skipped. And bike makes/models with umlauts (e.g. "Riese & Müller") now show as text in the export instead of raw hex.
- 🇩🇪 **Zweitakku vollständig ausgelesen + Startmodus-Fix, aus echten Diagnose-Scans.** Aus Komplett-Scans von Rädern mit echtem Zweitakku (PowerMore / Zusatzakku) zeigt sich: dessen Datenpunkte liegen +512 hinter dem Hauptakku – darum zeigt der Zweitakku jetzt ebenfalls seine vollen Details: Gesundheit (SOH), Spannung, Zell-/Elektronik-Temperatur, Ladezyklen, abgegebene Ladung/Energie und max. Ladestrom, nicht nur Ladezustand und Modell. Seine Seriennummer wird wie beim Hauptakku ausgeblendet. Der Startmodus-Auswahl war um eins verschoben (sie benannte die Modi eine Position zu niedrig, weil Position 0 immer „OFF" ist) – „ECO" einstellen landete auf „TOUR"; behoben, leere Modus-Plätze werden übersprungen. Und Marken/Modelle mit Umlaut (z. B. „Riese & Müller") erscheinen im Export jetzt als Text statt als Roh-Hex.

## 1.4.88 · November 2026
- 🇬🇧 **README updated for the new features**. The GitHub README now lists what was added recently: the diagnostics page with quick scan (known areas, ~1 min, avoids the bike's auto-off) and full scan, the resumable scan, the text export with the bike model in the file name, clearing the fault memory by selection from the main app, and the stricter export redaction (serial numbers and unknown values blacked out, no raw hex). No app code changed – documentation only.
- 🇩🇪 **README an die neuen Funktionen angepasst**. Das GitHub-README listet jetzt, was zuletzt dazugekommen ist: die Diagnose-Seite mit Schnell-Scan (bekannte Bereiche, ~1 Min, umgeht das Auto-Off des Rads) und Komplett-Scan, den abbruchsicheren Scan, den Text-Export mit Fahrradmodell im Dateinamen, das gezielte Löschen des Fehlerspeichers aus der Haupt-App und die schärfere Export-Schwärzung (Seriennummern und unbekannte Werte geschwärzt, kein Roh-Hex). Kein App-Code geändert – nur Dokumentation.

## 1.4.87 · November 2026
- 🇬🇧 **PDF report & component pages now fully translated too**. The remaining 35 labels that still appeared in German in the ten non-German/English languages – the data-point names of the newer components (second battery, display, Connect module, charge window, assist modes, motor power/torque limits, etc.) and their group headings – are now translated in every language. With this, the whole app and the PDF report are fully localised in all 12 languages; nothing falls back to German anymore.
- 🇩🇪 **PDF-Report & Bauteil-Seiten jetzt ebenfalls komplett übersetzt**. Die letzten 35 Bezeichnungen, die in den zehn Nicht-DE/EN-Sprachen noch auf Deutsch standen – die Datenpunkt-Namen der neueren Bauteile (Zusatzakku, Display, Connect-Modul, Ladefenster, Fahrmodi, Motorleistung/-drehmoment-Grenze usw.) und ihre Gruppen-Überschriften – sind jetzt in jeder Sprache übersetzt. Damit sind die gesamte App und der PDF-Report in allen 12 Sprachen vollständig lokalisiert; nichts fällt mehr auf Deutsch zurück.

## 1.4.86 · November 2026
- 🇬🇧 **Diagnostics / Export page fully translated into all languages**. Until now the whole Diagnostics page only existed in German and English; the other ten languages (French, Italian, Spanish, Portuguese, Dutch, Polish, Czech, Danish, Swedish, Finnish) fell back to German. All 44 texts of that page are now translated into every language, so the quick scan, complete scan, component scan, hints and messages show in the app's language.
- 🇩🇪 **Diagnose/Export-Seite vollständig in alle Sprachen übersetzt**. Bisher gab es die ganze Diagnose-Seite nur auf Deutsch und Englisch; die übrigen zehn Sprachen (Französisch, Italienisch, Spanisch, Portugiesisch, Niederländisch, Polnisch, Tschechisch, Dänisch, Schwedisch, Finnisch) fielen auf Deutsch zurück. Alle 44 Texte dieser Seite sind jetzt in jede Sprache übersetzt – Schnell-Scan, Komplettscan, Bauteil-Scan, Hinweise und Meldungen erscheinen nun in der Sprache der App.

## 1.4.85 · November 2026
- 🇬🇧 **Bike model in the export filename**. The saved diagnostic file now starts with the bike's make and model, e.g. "Canyon 50020630 - selfbike-diagnose-1.4.85.txt", so files people send in are easy to tell apart. Only make and model – no personal data.
- 🇩🇪 **Fahrrad-Modell im Dateinamen des Exports**. Die gespeicherte Diagnose-Datei beginnt jetzt mit Marke und Modell des Rads, z. B. „Canyon 50020630 - selfbike-diagnose-1.4.85.txt", damit zugeschickte Dateien leicht auseinanderzuhalten sind. Nur Marke und Modell – keine persönlichen Daten.

## 1.4.84 · November 2026
- 🇬🇧 **Export no longer lists the "refused" addresses**. On a real bike almost every address answers "refused" (rejected 6) – tens of thousands of pure-noise lines that made the file huge and hard to read. Those are now left out entirely (not even stored). What stays: addresses with real data, "no receiver" (an empty device slot, which is actually informative) and the hidden personal ones. A real export shrinks from ~32,000 lines to a few hundred.
- 🇩🇪 **Export listet die „verweigert"-Adressen nicht mehr**. Am echten Rad antwortet fast jede Adresse mit „verweigert" (rejected 6) – zehntausende reine Lärm-Zeilen, die die Datei riesig und unübersichtlich gemacht haben. Die fallen jetzt komplett weg (werden gar nicht erst gespeichert). Drin bleibt: Adressen mit echten Daten, „kein Empfänger" (ein leerer Geräteplatz, der ist ja aussagekräftig) und die ausgeblendeten persönlichen. Ein echter Export schrumpft so von ~32.000 Zeilen auf ein paar Hundert.

## 1.4.83 · November 2026
- 🇬🇧 **Clearer saving after a scan**. A scan does not save a file on its own – you save it afterwards. That wasn't obvious, so now: when a scan finishes, the page jumps to the save buttons and shows a note ("save it below with Save export; on a PC it usually lands straight in your Downloads folder"), and the **Save export** button is now a big green button so it stands out.
- 🇩🇪 **Deutlicheres Speichern nach dem Scan**. Ein Scan speichert nicht von selbst eine Datei – das macht man danach. Das war nicht klar, deshalb jetzt: Wenn ein Scan fertig ist, springt die Seite zu den Speichern-Knöpfen und zeigt einen Hinweis („unten mit Export speichern sichern; am PC landet die Datei meist direkt im Downloads-Ordner"), und der **Export speichern**-Knopf ist jetzt ein großer grüner Button, damit er auffällt.

## 1.4.82 · November 2026
- 🇬🇧 **New quick scan over the known areas – the recommended way now**. Looking at real exports, of ~32,000 addresses only ~270–290 actually carry data; everything else just answers "refused". So instead of grinding through all 32,768 (which takes ~10 min and runs into the bike's auto-off), the new green **Scan known areas** button only scans the spots where real devices sit (battery, motor, ABS, Connect, display, control unit, extra battery). It's done in about a minute, gets practically all the useful data, and finishes well before the bike switches off. The complete brute-force scan is still there below it, just for hunting a completely unknown device. Also widened the control-unit area to ~9100 so additional controller addresses (seen in real exports) are included.
- 🇩🇪 **Neuer Schnell-Scan über die bekannten Bereiche – ab jetzt der empfohlene Weg**. Ein Blick in echte Exporte zeigt: Von ~32.000 Adressen tragen nur ~270–290 wirklich Daten, der ganze Rest antwortet nur „verweigert". Statt also alle 32.768 abzuklappern (dauert ~10 Min und läuft ins Auto-Off des Bikes), scannt der neue grüne Knopf **Bekannte Bereiche scannen** nur die Stellen, wo echte Geräte sitzen (Akku, Motor, ABS, Connect, Display, Bedieneinheit, Zusatzakku). Das ist in etwa einer Minute durch, holt praktisch alle nützlichen Daten und ist fertig, lange bevor das Bike abschaltet. Der komplette Scan über alle Adressen steht weiterhin darunter – nur noch für die Suche nach einem ganz unbekannten Gerät. Außerdem den Bedieneinheit-Bereich bis ~9100 erweitert, damit zusätzliche Adressen (in echten Exporten gesehen) mitgescannt werden.

## 1.4.81 · November 2026
- 🇬🇧 **Complete scan can now be continued after a drop + "press a button" reminder**. The bike's Bosch system switches off on its own after ~10 minutes without riding activity, which kills USB and stops a long scan. Two things against it: (1) SelfBike now remembers the complete scan's progress per bike — if it stops (bike off, cable, USB power), just reconnect and tap "Complete scan" again; it asks "continue from address X?" and carries on from there, so the whole scan can be done in a few short sessions. (2) During a complete scan a reminder shows in the popup to press a button on the bike every few minutes (with a vibrate on mobile), which actually resets the bike's auto-off timer and keeps it awake.
- 🇩🇪 **Komplettscan lässt sich nach einem Abbruch fortsetzen + „Taste drücken"-Erinnerung**. Das Bosch-System am Bike schaltet sich nach ~10 Min ohne Fahr-Aktivität selbst ab, das kappt USB und stoppt einen langen Scan. Zwei Dinge dagegen: (1) SelfBike merkt sich jetzt den Fortschritt des Komplettscans pro Rad — bricht er ab (Bike aus, Kabel, USB-Strom), einfach wieder verbinden und erneut auf „Kompletter Scan" tippen; es fragt „ab Adresse X weitermachen?" und läuft dort weiter, sodass der ganze Scan in ein paar kurzen Etappen durchläuft. (2) Während eines Komplettscans erinnert ein Hinweis im Fenster daran, alle paar Minuten eine Taste am Bike zu drücken (mit Vibration am Handy) — das setzt den Auto-Off-Timer wirklich zurück und hält das Bike wach.

## 1.4.80 · November 2026
- 🇬🇧 **Scan now records why it stopped (for connection-drop troubleshooting)**: a scan logs its start and end time, and if the connection drops mid-scan it writes a clear line to the log with the exact address and time — either "USB device disconnected (bike off, cable out or USB power lost)" or "connection lost at address X". It also stops cleanly instead of churning through thousands of dead reads after a drop. Open "Log" under Save, copy it, and you can see exactly when and where it broke.
- 🇩🇪 **Scan protokolliert jetzt, warum er endet (zur Abbruch-Fehlersuche)**: Ein Scan schreibt Start- und Endzeit ins Protokoll, und wenn die Verbindung mittendrin abreißt, kommt eine klare Zeile mit genauer Adresse und Uhrzeit dazu – entweder „USB-Gerät getrennt (Bike aus, Kabel ab oder USB-Strom weg)" oder „Verbindung verloren bei Adresse X". Außerdem stoppt der Scan dann sauber, statt nach einem Abbruch noch tausende tote Leseversuche durchzurödeln. „Protokoll" unter Sichern öffnen, kopieren – dann sieht man genau, wann und wo es abgebrochen ist.

## 1.4.79 · November 2026
- 🇬🇧 **Privacy fix: no more serial numbers in the diagnostic export**. A complete scan reads thousands of unknown addresses, and some of those held serial numbers / IDs / the frame number in plain text — which ended up in the exported file. Now the export only shows text values for addresses SelfBike actually knows and has classified as harmless (component model, version, build date); every unknown address has its text/byte values replaced by a length placeholder (e.g. «10 B»). Numbers stay (they're the useful diagnostic data), and the raw hex column is gone entirely. Known serial/ID fields were already hidden; this closes the gap for unknown ones.
- 🇩🇪 **Datenschutz-Fix: keine Seriennummern mehr im Diagnose-Export**. Ein Komplettscan liest Tausende unbekannte Adressen, und in einigen standen Seriennummern / IDs / die Rahmennummer im Klartext – die landeten dann in der Export-Datei. Jetzt zeigt der Export Textwerte nur noch für Adressen, die SelfBike wirklich kennt und als unbedenklich eingestuft hat (Bauteil-Modell, Version, Baudatum); bei jeder unbekannten Adresse wird der Text-/Byte-Inhalt durch einen Längen-Platzhalter ersetzt (z. B. «10 B»). Zahlen bleiben (das sind die nützlichen Diagnosewerte), und die rohe Hex-Spalte ist komplett raus. Bekannte Serien-/ID-Felder waren schon ausgeblendet; das schließt die Lücke für die unbekannten.

## 1.4.78 · November 2026
- 🇬🇧 **Screen stays awake during scan & connect (phone) + the scan log now actually shows something**: while reading or scanning, the screen is kept awake (Wake Lock) so the phone doesn't drop into standby and cut the USB connection mid-scan — if you switch away and back while a scan is still running, it re-acquires automatically. (Reading on with the screen fully off isn't possible in a browser — the connection always drops.) And the "Log" inside the scan popup was empty before; it now lists every value found live (address, name, data), scrolls along, and stays readable.
- 🇩🇪 **Bildschirm bleibt beim Scannen & Verbinden an (Handy) + das Scan-Protokoll zeigt jetzt wirklich etwas**: Während des Auslesens/Scannens wird der Bildschirm wachgehalten (Wake Lock), damit das Handy nicht in den Standby geht und mitten im Scan die USB-Verbindung abreißt — wechselst du weg und wieder zurück, während der Scan noch läuft, wird er automatisch neu angefordert. (Weiterlesen bei ganz ausgeschaltetem Display geht im Browser nicht — die Verbindung bricht dann immer ab.) Und das „Protokoll" im Scan-Popup war vorher leer; es listet jetzt jeden gefundenen Wert live auf (Adresse, Name, Daten), scrollt mit und bleibt lesbar.

## 1.4.77 · November 2026
- 🇬🇧 **Honest wording for the complete scan**: the "several hours" warning was overstated. The hint and confirmation now just say it takes a while — noticeably longer in a desktop browser than on a phone (with a USB-OTG adapter) — and that you should try it yourself. You can still stop anytime; what's read stays.
- 🇩🇪 **Ehrlicher Text beim Komplett-Scan**: Der Hinweis „mehrere Stunden" war übertrieben. Hinweis und Bestätigung sagen jetzt nur noch, dass es eine Weile dauert — im PC-Browser spürbar länger als am Handy (mit USB-OTG-Adapter) — und dass man es am besten selbst ausprobiert. Stoppen geht weiterhin jederzeit, das Gelesene bleibt erhalten.

## 1.4.76 · November 2026
- 🇬🇧 **Diagnose / Export simplified**: the redundant "Read known values" button is gone — connecting to the bike already reads those. The green **Complete scan (all addresses)** button now sits at the top, and below it each component (battery, ABS, Connect, display …) can still be scanned on its own with a tap.
- 🇩🇪 **Diagnose / Export aufgeräumt**: Der doppelte Knopf „Bekannte Werte auslesen" ist weg — das passiert ohnehin schon beim Verbinden. Der grüne **Kompletter Scan (alle Adressen)** steht jetzt oben, und darunter lässt sich weiterhin jedes Bauteil (Akku, ABS, Connect, Display …) mit einem Tipp einzeln scannen.

## 1.4.75 · November 2026
- 🇬🇧 **Diagnostic scan now uses the progress ring**: the scan under "Diagnose / Export" (known addresses, a single component band, or the complete scan) now shows the same round progress ring in a popup as connecting and saving — with the live address count, a percentage, and a **Stop** button right in the ring. Replaces the inline bar from 1.4.74; it closes on its own when the scan is done or stopped.
- 🇩🇪 **Diagnose-Scan läuft jetzt über den Fortschrittskreis**: Der Scan unter „Diagnose / Export" (bekannte Adressen, ein einzelnes Bauteil oder der vollständige Scan) zeigt jetzt denselben runden Fortschrittskreis im Pop-up wie Verbinden und Speichern — mit der live mitlaufenden Adresszählung, einer Prozentanzeige und einer **Stopp**-Taste direkt im Kreis. Ersetzt den Balken aus 1.4.74 und schließt sich von selbst, wenn der Scan fertig oder gestoppt ist.

## 1.4.74 · November 2026
- 🇬🇧 **Progress bar for the diagnostic scan**: running a scan under "Diagnose / Export" — known addresses, a single component band, or the complete scan — now shows a progress bar filling 0–100% on the page (same feel as the connect progress), so you can see how far a complete scan has gotten. Stop button and the live results stay visible next to it.
- 🇩🇪 **Fortschrittsbalken für den Diagnose-Scan**: Ein Scan unter „Diagnose / Export" — bekannte Adressen, ein einzelnes Bauteil oder der vollständige Scan — zeigt jetzt einen Fortschrittsbalken, der auf der Seite von 0 auf 100 % läuft (gleiches Gefühl wie der Verbinden-Fortschritt), damit man bei einem Komplettscan sieht, wie weit er ist. Stopp-Taste und die live auflaufenden Treffer bleiben daneben sichtbar.

## 1.4.73 · November 2026
- 🇬🇧 **Extra battery shown + eShift no longer falsely reported** (from a Kalkhoff user's report): a second battery (e.g. PowerMore 250) now appears on the home tile ("· Extra X %", next to the main charge, not mixed into it), in "Battery in detail" (its own block with charge, health, capacity, model) and under component age in "More details". And electronic shifting (eShift/Di2) is only shown when an actual gear count is read — bikes without eShift no longer get a wrong "electronic (eShift/Di2)" line on the Components page.
- 🇩🇪 **Zusatzakku angezeigt + eShift nicht mehr falsch gemeldet** (aus der Rückmeldung eines Kalkhoff-Fahrers): Ein zweiter Akku (z. B. PowerMore 250) erscheint jetzt auf der Startseiten-Kachel („· Zusatz X %", neben dem Hauptakku, nicht hineingerechnet), unter „Akku im Detail" (eigener Block mit Ladezustand, Gesundheit, Kapazität, Modell) und beim Bauteil-Alter unter „Mehr Details". Und die elektronische Schaltung (eShift/Di2) wird nur noch angezeigt, wenn wirklich eine Gangzahl gelesen wird — Räder ohne eShift bekommen auf der Komponenten-Seite keine falsche „elektronisch (eShift/Di2)"-Zeile mehr.

## 1.4.72 · November 2026
- 🇬🇧 **Log is now a copyable console**: the "Log" under Save is now the raw technical session log — a command-line style, monospace view of every action with its time and the write/read-back lines (“WRITE … → …”, “OK … read back …”), with a **Copy log** button (handy for a support question). Replaces the formatted cards from 1.4.71. It lives in the browser only and is gone after disconnecting.
- 🇩🇪 **Protokoll ist jetzt eine kopierbare Konsole**: Das „Protokoll" unter Sichern ist jetzt das rohe technische Sitzungs-Log – eine Kommandozeilen-Ansicht in Festbreitenschrift mit jeder Aktion samt Zeit und den Schreib-/Rücklese-Zeilen („SCHREIBE … → …“, „OK … zurückgelesen …“), mit einem **Protokoll-kopieren**-Knopf (praktisch für eine Rückfrage). Ersetzt die formatierten Karten aus 1.4.71. Lebt nur im Browser und ist nach dem Trennen weg.

## 1.4.71 · November 2026
- 🇬🇧 **Change log + PDF rechecked**: a new "Change log" under Save shows what you changed and whether the bike accepted it — each entry has the title and time, the steps (before → after) and a result badge (accepted / not applied / aborted, with the reason on failure). It reads from the saved backups (last 20) plus this session's changes, so it also fills up in demo mode (those stay in memory only). The PDF report was rechecked against all the recent removals (modes, battery care, charge window) and the new lazy loading: it loads every value first, so it stays complete, and nothing is left dangling.
- 🇩🇪 **Protokoll + PDF geprüft**: Ein neues „Protokoll" unter Sichern zeigt, was du geändert hast und ob das Rad es übernommen hat – jeder Eintrag mit Titel und Zeit, den Schritten (vorher → nachher) und einem Ergebnis (angenommen / nicht übernommen / abgebrochen, bei Fehlschlag mit Grund). Es liest aus den gespeicherten Backups (letzte 20) plus den Änderungen dieser Sitzung, füllt sich also auch im Demo-Modus (die bleiben nur im Speicher). Der PDF-Bericht wurde gegen alle jüngsten Entfernungen (Fahrmodi, Akkuschonung, Ladefenster) und das neue Lazy-Laden geprüft: Er lädt vorher alle Werte, bleibt also vollständig, und nichts hängt in der Luft.

## 1.4.70 · November 2026
- 🇬🇧 **Fault list: hide not-installed units and the non-clearable ABS**: control units that aren't installed (status "not installed", e.g. the display/head unit when a Kiox runs as the control unit) and ABS when it doesn't answer the clear channel on this system (a known, harmless state, "shown only, not clearable") are no longer listed — they have no real faults and only added noise. An installed, readable ABS with actual faults still shows (and stays non-clearable only where that was already the case).
- 🇩🇪 **Fehlerliste: nicht verbaute Geräte und das nicht löschbare ABS ausgeblendet**: Steuergeräte, die nicht verbaut sind (Status „nicht verbaut", z. B. Display/HeadUnit, wenn ein Kiox als Bedieneinheit läuft) und ABS, das auf diesem System nicht auf den Löschkanal antwortet (bekannter, harmloser Zustand, „nur anzeigen, nicht löschbar"), stehen nicht mehr in der Liste – sie haben keine echten Fehler und waren nur Rauschen. Ein verbautes, lesbares ABS mit echten Fehlern wird weiter angezeigt.

## 1.4.69 · November 2026
- 🇬🇧 **Connect progress ring + fault memory in Settings**: connecting now shows a round 0–100% progress popup (the same style as saving a change), filling up over the core read and the fault memory, then closing by itself when done — no extra click. And the fault memory now also has its own entry in the Settings tab (it is a setting, after all), in addition to "Your bike → Faults".
- 🇩🇪 **Verbinden-Fortschrittskreis + Fehlerspeicher in den Einstellungen**: Beim Verbinden kommt jetzt ein rundes 0–100%-Fortschritts-Popup (gleicher Stil wie beim Speichern einer Änderung), das sich über den Kern-Lesevorgang und den Fehlerspeicher füllt und am Ende von selbst schließt – ohne Extra-Klick. Und der Fehlerspeicher hat jetzt zusätzlich einen eigenen Eintrag im Einstellungen-Tab (ist ja eine Einstellungssache), neben „Dein Rad → Fehler".

## 1.4.68 · November 2026
- 🇬🇧 **Charge window (SoC 162/163) checked and dropped (dead end)**: the battery charge-window beta (addresses 162 lower / 163 upper) would have shifted when the system treats the battery as "full". It is the **same dead end as battery care (229)**: the same battery denies it with status 6, the same blind write with no read-back and no confirmation. The battery is the blocker, not the address. Verdict: **checked and dropped**. Removed the page, `planSoc` and its "upper limit above current charge" rule, the write rules 162/163, the read entries and demo values, and the now-unused `unverifiable` write path in the apply engine (no feature uses it after 229 and 162/163 are gone). Self-test down to 12 write addresses.
- 🇩🇪 **Ladefenster (SoC 162/163) geprüft und verworfen (Sackgasse)**: Die Akku-Ladefenster-Beta (Adressen 162 unten / 163 oben) hätte verschoben, ab wann das System den Akku als „voll" behandelt. Es ist **dieselbe Sackgasse wie die Akkuschonung (229)**: derselbe Akku verweigert mit Status 6, dasselbe unbestätigte Blindschreiben ohne Rücklesen. Der Akku ist der Bremser, nicht die Adresse. Bewertung: **geprüft und verworfen**. Entfernt: die Seite, `planSoc` samt Regel „Obergrenze über aktuellem Ladestand", die Schreibregeln 162/163, die Lese-Einträge und Demo-Werte sowie der jetzt ungenutzte `unverifiable`-Schreibpfad in der Ausführung (nach dem Wegfall von 229 und 162/163 nutzt ihn keine Funktion mehr). Selbsttest runter auf 12 Schreibadressen.
- 🇬🇧 **Faster connect: read plan split into core + lazy diagnostics**: connecting used to read all 112 data points up front. Now it reads only the ~54 the screens need to work (identity, flags, editable fields, the values on the home screen) — roughly half, so the interface is usable sooner. The read-only detail/diagnostic values (~58) load per page when you open it (battery detail, range, stats, components, more details), with a short "loading detail values" note, and are cached so a second visit doesn't re-read. The fault memory is unchanged, and the PDF report loads everything first so it stays complete.
- 🇩🇪 **Schnelleres Verbinden: Leseplan in Kern + lazy Diagnose geteilt**: Beim Verbinden wurden bisher alle 112 Datenpunkte vorab gelesen. Jetzt läuft nur noch der Kern von ~54, den die Seiten zum Arbeiten brauchen (Identität, Flags, bedienbare Felder, die Werte der Startseite) – etwa die Hälfte, die Oberfläche ist also früher benutzbar. Die reinen Anzeige-/Detailwerte (~58) lädt jede Seite beim Öffnen selbst nach (Akku-Detail, Reichweite, Statistik, Komponenten, Mehr Details), mit kurzem Hinweis „Detailwerte werden geladen", und sie werden gecacht, sodass ein zweiter Aufruf nicht neu liest. Der Fehlerspeicher bleibt unverändert, und der PDF-Bericht lädt vorher alles nach, damit er vollständig bleibt.

## 1.4.67 · November 2026
- 🇬🇧 **Battery care checked on the bike and dropped (dead end)**: the ChargingSettings feature (address 229, reset 230) would have set a charging mode (battery-lifetime vs. charge-time) and a charge limit. On the bike it is denied (status 6) not only on read but on **write too** — the battery does not release the setting, exactly like the SoC window (162/163). So the cause is the **battery itself**, not the address or the frame; there is nothing the app can do here. Verdict: **checked and dropped**. The whole section, the 229/230 write rules, the read entry, the demo and all of its texts are removed again (self-test back to 14 write addresses). The read-only diagnostic view still shows 229 as any other address. The decisive point: the setting does not exist in the Flow app at all — it can only be set with **BDT 3** (Bosch's dealer diagnostic tool) via **Bosch server access**, because the release is bound to the signed session. Without that server it cannot be reproduced.
- 🇩🇪 **Akkuschonung am Rad geprüft und verworfen (Sackgasse)**: Die ChargingSettings-Funktion (Adresse 229, Reset 230) hätte einen Lademodus (Akku-Lebensdauer statt Ladezeit) und ein Ladelimit gesetzt. Am Rad wird sie nicht nur beim Lesen, sondern **auch beim Schreiben** verweigert (Status 6) — der Akku gibt die Einstellung nicht frei, genau wie beim Ladefenster (162/163). Die Ursache ist also der **Akku selbst**, nicht die Adresse oder der Rahmen; die App kann hier nichts ausrichten. Bewertung: **geprüft und verworfen**. Der ganze Abschnitt, die Schreibregeln 229/230, der Lese-Eintrag, die Demo und alle zugehörigen Texte fliegen wieder raus (Selbsttest wieder 14 Schreibadressen). Die reine Diagnose-Ansicht zeigt 229 weiter wie jede andere Adresse. Der entscheidende Punkt: Die Einstellung gibt es in der Flow-App gar nicht — sie lässt sich ausschließlich über **BDT 3** (Bosch-Händlerdiagnose) mit **Bosch-Serverzugang** setzen, weil die Freigabe an die signierte Sitzung gebunden ist. Ohne diesen Server nicht nachbildbar.

## 1.4.65 · November 2026
- 🇬🇧 **Assist modes removed for now**: the assist-mode block (mode list, sliders, write button and adjustability check) did not work as intended on the bike, so it has been pulled entirely for now. The diagnostic view with raw values and the general read-back check stay. It may come back once the write path is actually confirmed to take effect on the bike.
- 🇩🇪 **Fahrmodi vorerst entfernt**: Der Fahrmodus-Block (Modusliste, Slider, Schreibknopf und Änderbarkeits-Prüfung) funktionierte am Rad nicht wie gewollt und fliegt daher vorerst ganz raus. Die Diagnose-Ansicht mit Rohwerten und die allgemeine Rücklese-Prüfung bleiben. Kommt evtl. wieder, sobald der Schreibweg am Rad nachweislich wirkt.

## 1.4.54 · November 2026
- 🇬🇧 **Display marked as a latent clear target**: the display is present in the code and on the same clear channel as motor and control unit, but on this bike a Kiox runs as the control unit and there is no separate head unit, so the display reads "not installed". The docs now say so, so it no longer reads like an available, confirmed target – it only applies to bikes with a second display/head unit.
- 🇩🇪 **Display als latentes Löschziel gekennzeichnet**: Das Display ist im Code vorhanden und auf demselben Löschkanal wie Motor und Bedieneinheit, auf diesem Rad läuft aber ein Kiox als Bedieneinheit und es gibt keine separate HeadUnit, also meldet das Display „nicht verbaut". Die Doku sagt das jetzt, damit es sich nicht wie ein verfügbares, bestätigtes Ziel liest – es gilt nur für Räder mit zweitem Display/HeadUnit.

## 1.4.53 · November 2026
- 🇬🇧 **ABS removed from the clear targets (checked and dropped)**: after answering the clear channel once, ABS stayed "not readable" across a bike restart, riding and a direct retry, so the channel is unreliable here. ABS is no longer a clear target – no checkbox, no self-test link – but stays in the fault list for viewing. Its "not readable" line is now marked as a known state, not an acute fault, and the demo rejects an ABS clear again so demo and reality match. Clearable units: battery, motor, control unit and display.
- 🇩🇪 **ABS aus den Löschzielen entfernt (geprüft und verworfen)**: Nach einer einmaligen Antwort blieb ABS über Rad-Neustart, Radbewegung und direkten Wiederholversuch „nicht lesbar", der Kanal ist hier also nicht zuverlässig. ABS ist kein Löschziel mehr – kein Häkchen, kein Selbsttest-Link – bleibt aber zur Ansicht in der Fehlerliste. Die „nicht lesbar"-Zeile ist jetzt als bekannter Zustand gekennzeichnet, nicht als akuter Fehler, und die Demo lehnt einen ABS-Clear wieder ab, damit Demo und Realität übereinstimmen. Löschbar: Akku, Motor, Bedieneinheit und Display.

## 1.4.52 · November 2026
- 🇬🇧 **Self-test link where it's needed**: the clear-path self-test now appears for every clearable control unit whose status isn't "not installed" – including one that reads "not readable" (e.g. ABS). That's exactly where the test helps, and it now reports itself: a unit that doesn't answer is reported as "not readable / no success" instead of a generic error. Button label is neutral now ("Check clear path").
- 🇩🇪 **Selbsttest-Link dort, wo er gebraucht wird**: Der Löschpfad-Selbsttest erscheint jetzt bei jedem löschbaren Steuergerät, dessen Status nicht „nicht verbaut" ist – auch bei einem, das „nicht lesbar" meldet (z. B. ABS). Genau da hilft der Test, und er berichtet jetzt selbst: Ein Gerät, das nicht antwortet, wird als „nicht lesbar / kein Erfolg" gemeldet statt als allgemeiner Fehler. Die Beschriftung ist jetzt neutral („Löschpfad prüfen").

## 1.4.51 · November 2026
- 🇬🇧 **Self-test read-back now waits and retries**: some control units (e.g. ABS) go briefly quiet right after the clear command and then answer with an empty frame – reading back immediately looked like "not readable". The read-back now waits ~1.5 s and retries once (the pre-read retries too), so a short absence is no longer mistaken for an unreachable channel. ABS stays a target for now; if it still reads "not readable" even in a fresh session, its channel is unusable there and it should be dropped.
- 🇩🇪 **Selbsttest-Rücklesen wartet und wiederholt**: Manche Steuergeräte (z. B. ABS) sind direkt nach dem Löschbefehl kurz still und antworten dann mit einem leeren Rahmen – sofortiges Rücklesen sah wie „nicht lesbar" aus. Das Rücklesen wartet jetzt ~1,5 s und wiederholt einmal (auch das Vorab-Lesen), sodass eine kurze Abwesenheit nicht mehr für einen unerreichbaren Kanal gehalten wird. ABS bleibt vorerst Ziel; meldet es auch in einer neuen Sitzung weiter „nicht lesbar", ist der Kanal dort unbrauchbar und sollte entfernt werden.

## 1.4.50 · November 2026
- 🇬🇧 **Self-test wording refined**: on a non-empty memory the self-test is now clearly just a read – it deletes nothing and points to the normal (selection-based) clear instead. Count wording is back where it helps, with correct singular/plural ("one entry" / "N entries"). The transport already distinguishes "frame received" from "no answer" (a missing answer is a timeout at the root), so the proto3 default of return value 0 stays correct and the read-back remains the second safety.
- 🇩🇪 **Selbsttest-Formulierung geschärft**: Bei nicht leerem Speicher ist der Selbsttest jetzt klar nur ein Lesevorgang – er löscht nichts und verweist stattdessen auf die normale (auswahlbasierte) Löschfunktion. Die Zahl steht wieder da, wo sie hilft, mit korrektem Singular/Plural („ein Eintrag" / „N Einträge"). Der Transport unterscheidet „Rahmen angekommen" von „keine Antwort" (fehlende Antwort ist ein Timeout an der Wurzel) bereits sauber, also bleibt der proto3-Default von Rückgabewert 0 richtig und das Rücklesen die zweite Sicherung.

## 1.4.49 · November 2026
- 🇬🇧 **Self-test made safe and honest (important fix)**: the pipeline self-test no longer deletes anything on a non-empty memory – it now re-reads the state while blocked and, if entries are present, deletes nothing and refreshes the (stale) display instead of silently clearing real faults. Success is now derived from the operation RETURN_VALUE plus a consistent read-back (still readable and empty), not from the transport status or a defaulted value – so a control unit that reads "not readable" after the run is no longer reported as success. Every step (block/delete/read-back/unblock + status) is logged. ABS counts as not proven until a clean self-test run.
- 🇩🇪 **Selbsttest sicher und ehrlich gemacht (wichtiger Fix)**: Der Pipeline-Selbsttest löscht auf einem nicht leeren Speicher nichts mehr – er liest den Stand jetzt im blockierten Zustand erneut und löscht bei vorhandenen Einträgen nicht, sondern aktualisiert die (veraltete) Anzeige, statt echte Fehler still zu löschen. Der Erfolg kommt jetzt aus dem Operation-RETURN_VALUE plus einem konsistenten Rücklesen (weiter lesbar und leer), nicht aus dem Transport-Status oder einem Default-Wert – ein Steuergerät, das nach dem Lauf „nicht lesbar" meldet, gilt nicht mehr als Erfolg. Jeder Schritt (Block/Löschen/Rücklesen/Unblock + Status) wird protokolliert. ABS gilt bis zu einem sauberen Selbsttest-Lauf als nicht bewiesen.

## 1.4.48 · November 2026
- 🇬🇧 **Per-unit self-test + honest evidence levels**: the clear-pipeline self-test now appears for every clearable control unit with an empty memory (not just the battery) – same block→delete-all→unblock, SUCCESS with 0 expected – so ABS becomes provable without waiting for a real fault. Clearing evidence is now stated in three levels, not a blanket "verified": motor and control unit proven by real deletes, battery by self-test, ABS derived from its count reply. The battery key-lock number (6195) is now read as text (read-only; it's a theft-protection field).
- 🇩🇪 **Selbsttest je Gerät + ehrliche Evidenzstufen**: Der Pipeline-Selbsttest erscheint jetzt bei jedem löschbaren Steuergerät mit leerem Speicher (nicht nur Akku) – gleicher Block→Alles-löschen→Unblock, SUCCESS mit 0 erwartet – so wird ABS belegbar, ohne auf einen echten Fehler zu warten. Die Lösch-Evidenz steht jetzt in drei Stufen statt pauschal „verifiziert": Motor und Bedieneinheit durch echtes Löschen bewiesen, Akku per Selbsttest, ABS aus der Zählantwort abgeleitet. Die Akku-Schlüsselnummer (6195) wird jetzt als Text gelesen (nur lesend; Diebstahlschutz-Feld).

## 1.4.47 · November 2026
- 🇬🇧 **ABS is clearable after all**: on the bike, ABS (2337) answered the clear channel (status "ok"/no entries, not "no receiver"), so it now joins the clearable control units. The missing 1.2.3 message-bus entry was a tool gap, not proof – the parameter class is generic, payload `[08 02]` with block/unblock like the others. Only the ConnectModule stays non-clearable. The "no receiver" (none) vs "no entries" (ok) distinction is now load-bearing for the clearable flag.
- 🇩🇪 **ABS ist doch löschbar**: Am Rad hat ABS (2337) den Löschkanal beantwortet (Status „ok"/keine Einträge, nicht „kein Empfänger"), also gehört es jetzt zu den löschbaren Steuergeräten. Der fehlende 1.2.3-MessageBus-Eintrag war eine Tool-Lücke, kein Beweis – die Parameterklasse ist generisch, Nutzlast `[08 02]` mit Block/Unblock wie überall. Nur das ConnectModule bleibt nicht löschbar. Die Unterscheidung „kein Empfänger" (none) gegen „keine Einträge" (ok) ist jetzt tragend für das Löschbar-Kennzeichen.

## 1.4.46 · November 2026
- 🇬🇧 **More read-only diagnostics**: added (read-only) the regio-speed application required/available (6204/6205, showing the region identifier e.g. "25kmh_EU-AU"), the eBike-Lock configuration (6197, shown conservatively without over-interpreting the Gen5 structure) and the available assist modes, kept as two separate upper/lower lists (6159/6248).
- 🇩🇪 **Mehr Nur-Lese-Diagnose**: neu (nur lesend) die benötigte/verfügbare Regio-Speed-Anwendung (6204/6205, zeigt die Regionskennung z. B. „25kmh_EU-AU"), die eBike-Lock-Konfiguration (6197, bewusst ohne Überdeutung der Gen5-Struktur) und die verfügbaren Fahrmodi als zwei getrennte Listen oben/unten (6159/6248).

## 1.4.45 · November 2026
- 🇬🇧 **Restart note bound to settings only + fault-export fixes**: the "takes effect after off/on" note now shows only for configuration writes, never for clearing the fault memory (which needs no restart). In the fault-memory export, `clearable` is now derived, not assumed – true only when the control unit supports clearing (ABS and ConnectModule have no channel → false) *and* actually responds, so a non-installed/unreadable unit (e.g. a display reporting "none") is no longer wrongly marked clearable.
- 🇩🇪 **Neustart-Hinweis nur noch bei Einstellungen + Export-Korrekturen**: Der Hinweis „wirkt nach Aus/Ein" erscheint jetzt nur bei Konfigurations-Schreibvorgängen, nie beim Fehlerspeicher-Löschen (das braucht keinen Neustart). Im Fehlerspeicher-Export wird `clearable` jetzt abgeleitet statt angenommen – true nur, wenn das Steuergerät das Löschen unterstützt (ABS und ConnectModule haben keinen Kanal → false) *und* tatsächlich antwortet, sodass ein nicht verbautes/nicht lesbares Gerät (z. B. Display mit „kein Empfänger") nicht mehr fälschlich als löschbar markiert ist.

## 1.4.44 · November 2026
- 🇬🇧 **Write chain confirmed + restart note everywhere**: writing was tested on the bike in the *allow* direction too – light power 6177/6178 written and read back as 2.0 W on Gen5 / BDU3843 over IBD without a certificate. So configuration is **flag-controlled, not blanket-gated**: where the manufacturer's "configurable" flag is true, writing demonstrably works; only individual fields stay locked (here high power port, speed source). Every write screen now notes that a value takes effect only after switching the e-bike off and on, and the verified-hardware references read BDU3843.
- 🇩🇪 **Schreibkette bestätigt + Neustart-Hinweis überall**: Schreiben ist am Rad auch in *Erlaubnisrichtung* getestet – Lichtleistung 6177/6178 geschrieben und als 2,0 W zurückgelesen, auf Gen5 / BDU3843 über IBD ohne Zertifikat. Konfiguration ist damit **flag-gesteuert, nicht pauschal gesperrt**: wo das Hersteller-„änderbar"-Flag true ist, funktioniert Schreiben nachweislich; nur einzelne Felder bleiben gesperrt (hier High-Power-Port, Geschwindigkeitsquelle). Jede Schreib-UI weist jetzt darauf hin, dass ein Wert erst nach Aus- und Einschalten greift; die Verifiziert-Angaben nennen BDU3843.

## 1.4.43 · November 2026
- 🇬🇧 **Self-test hardened**: the write-guard self-test now collects every offending address at once and reports each in plain text (address + what's missing) via `console.error` before it stops the app, instead of a bare stack trace, so a misconfiguration can't start silently. A runnable `tools/selftest.mjs` checks the guard (and that every flag reference points at a real data point) and is wired as a pre-commit check.
- 🇩🇪 **Selbsttest gehärtet**: Der Schreib-Guard-Selbsttest sammelt jetzt alle betroffenen Adressen auf einmal und meldet jede im Klartext (Adresse + was fehlt) über `console.error`, bevor er die App stoppt – kein nackter Stacktrace mehr, keine unbemerkte Fehlkonfiguration. Ein ausführbares `tools/selftest.mjs` prüft den Guard (und dass jede Flag-Referenz auf einen echten Datenpunkt zeigt) und läuft als Pre-Commit-Prüfung.

## 1.4.42 · November 2026
- 🇬🇧 **Write guard made auditable + sharper charge window**: every entry in the static write-allowlist now carries an explicit manufacturer-flag reference (or a documented "no OEM gate" for Flow-app settings and the charge window), and a self-test refuses to let the app start if any writable address lacks that classification – the previously blind second lock is now self-checking. The charge window now requires the upper limit to sit above the current charge (otherwise the shift is imperceptible) and the README documents that on this hardware it writes without confirmation. The high power port stays available and is shown locked-with-reason where the manufacturer forbids it, never hidden.
- 🇩🇪 **Schreib-Guard prüfbar gemacht + schärferes Ladefenster**: Jeder Eintrag der statischen Schreib-Freigabeliste trägt jetzt eine ausdrückliche Hersteller-Flag-Referenz (oder ein dokumentiertes „keine OEM-Sperre" für Flow-App-Einstellungen und das Ladefenster), und ein Selbsttest lässt die App gar nicht erst starten, wenn eine schreibbare Adresse diese Einordnung nicht hat – das bisher blinde zweite Schloss prüft sich jetzt selbst. Das Ladefenster verlangt die Obergrenze über dem aktuellen Ladestand (sonst ist die Wirkung unmerklich), und die README hält fest, dass es auf dieser Hardware ohne Bestätigung schreibt. Der High-Power-Port bleibt erhalten und wird dort, wo der Hersteller ihn sperrt, gesperrt mit Grund angezeigt statt ausgeblendet.

## 1.4.41 · November 2026
- 🇬🇧 **Honest charge window**: the charge-window text no longer claims it stops the charger – the limit shifts the system's "full" assessment, and whether the charger cuts off earlier is explicitly marked unconfirmed. On bikes that even refuse to read the limits, you can still send new ones; the result is then reported as "sent, not confirmed" instead of being falsely verified or hidden. Manufacturer flags read on the bike confirm the write guard: each write stays bound to its "configurable" flag (light, walk-assist, low power port, start mode), while high power port and speed source are locked and stay read-only.
- 🇩🇪 **Ehrliches Ladefenster**: Der Ladefenster-Text behauptet nicht mehr, das Laden zu stoppen – die Grenze verschiebt die Systembewertung „voll", ob das Ladegerät früher abschaltet, ist ausdrücklich als unbestätigt markiert. Rädern, die schon das Lesen der Grenzen verweigern, kann man trotzdem neue senden; das Ergebnis wird dann als „gesendet, nicht bestätigt" gemeldet statt fälschlich als verifiziert. Am Rad gelesene Hersteller-Flags bestätigen den Schreib-Guard: Jedes Schreiben bleibt an sein „änderbar"-Flag gebunden (Licht, Schiebehilfe, Low-Power-Port, Startmodus); High-Power-Port und Geschwindigkeitsquelle sind gesperrt und bleiben nur lesbar.

## 1.4.40 · November 2026
- 🇬🇧 **Honest units + more OEM read-outs**: motor cut-off distance and speed-display tolerance have no documented scale in the 1.2.3 data, so they now show the raw value marked "unit unknown" instead of a made-up unit. Bike category falls back to the raw number for values newer firmware may report (Gen5). Added the read-only manufacturer speed-source flag (configurable by IBD). The existing light / walk-assist / power-port read-outs already carry their "configurable" flags.
- 🇩🇪 **Ehrliche Einheiten + mehr OEM-Auslesewerte**: Motor-Abschaltdistanz und Tempo-Anzeige-Toleranz haben im 1.2.3-Datensatz keine belegte Skalierung – sie zeigen jetzt den Rohwert mit „Einheit unbekannt" statt einer erfundenen Einheit. Die Fahrradklasse fällt auf die Rohzahl zurück, falls neuere Firmware (Gen5) unbekannte Werte liefert. Neu: das Nur-Lese-Herstellerflag für die Geschwindigkeitsquelle (per IBD änderbar). Die vorhandenen Licht-/Schiebehilfe-/Power-Port-Werte führen ihre „änderbar"-Flags bereits mit.

## 1.4.39 · November 2026
- 🇬🇧 **Motor generation corrected + more read-outs**: the motor is **Performance Line CX Gen5 (BDU3840)**, not Gen 4 – corrected in docs and the in-code note (clearing stays verified; reading/clearing and configuration are separate – configuration can still be gated). The components/details view now also reads bike category, max. gear ratio, motor cut-off distance and speed-display tolerance. ABS faults in the fault-memory export are marked "not clearable" instead of being dropped.
- 🇩🇪 **Motor-Generation korrigiert + mehr Auslesewerte**: Der Motor ist **Performance Line CX Gen5 (BDU3840)**, nicht Gen 4 – in Doku und Code-Hinweis richtiggestellt (Löschen bleibt verifiziert; Lesen/Löschen und Konfiguration sind getrennt – Konfiguration kann weiter gesperrt sein). Die Komponenten-/Details-Ansicht liest jetzt zusätzlich Fahrradklasse, max. Übersetzung, Motor-Abschaltdistanz und Tempo-Anzeige-Toleranz. ABS-Fehler im Fehlerspeicher-Export sind als „nicht löschbar" markiert statt weggelassen.

## 1.4.38 · November 2026
- 🇬🇧 **Fault clearing confirmed verified on the bike**: documentation and the in-code note now say "verified on the bike" (Bosch Smart System / Gen 4, protocol 1.2.3, delete by issue id, ABS and ConnectModule excluded), after real deletion on motor and control unit. New optional battery pipeline self-test: when the battery has no faults, a clear against its empty memory must return SUCCESS – confirming the command path without touching anything.
- 🇩🇪 **Fehler-Löschen als am Rad verifiziert dokumentiert**: Doku und der Hinweis im Code sagen jetzt „am Rad verifiziert" (Bosch Smart System / Gen 4, Protokoll 1.2.3, Löschen per Issue-ID, ABS und ConnectModule ausgenommen), nach echtem Löschen an Motor und Bedieneinheit. Neuer optionaler Akku-Pipeline-Selbsttest: hat der Akku keine Fehler, muss ein Löschen gegen den leeren Speicher SUCCESS liefern – bestätigt den Befehlsweg, ohne etwas anzufassen.

## 1.4.37 · November 2026
- 🇬🇧 **Clearer fault-delete feedback** (beta): faults deleted on the control unit now carry a note that this also clears the LED fault display. The result message distinguishes a fault that was actually deleted but comes straight back as active. (Demo now models the real block/unblock behaviour so this is visible.)
- 🇩🇪 **Klareres Feedback beim Fehler-Löschen** (Beta): Fehler an der Bedieneinheit tragen jetzt den Hinweis, dass dabei auch die LED-Fehleranzeige gelöscht wird. Die Ergebnismeldung unterscheidet einen wirklich gelöschten, aber sofort wieder aktiven Fehler. (Der Demo-Modus bildet das Block-/Unblock-Verhalten jetzt echt ab, damit das sichtbar ist.)

## 1.4.36 · November 2026
- 🇬🇧 **Speed-manipulation status shown** (read-only): the components page now also shows the bike's own speed-manipulation flag (SPEED_MANIPULATION_STATUS) next to the tuning detection, instead of only inferring "no tuning".
- 🇩🇪 **Geschwindigkeits-Manipulations-Status angezeigt** (nur lesen): Die Komponenten-Seite zeigt jetzt zusätzlich das herstellereigene Manipulations-Flag des Rads (SPEED_MANIPULATION_STATUS) neben der Tuning-Erkennung, statt nur „kein Tuning" abzuleiten.

## 1.4.35 · November 2026
- 🇬🇧 **Fault deletion: always unblocks** (beta fix): if a delete is interrupted (timeout/abort), the control unit is now reliably unblocked again in a cleanup step – so the bike never silently stops recording new faults. Deleting targets a fault by its stable id, so re-ordering of entries can't misfire.
- 🇩🇪 **Fehler-Löschen: entblockt immer** (Beta-Fix): Wird ein Löschvorgang unterbrochen (Timeout/Abbruch), wird das Steuergerät jetzt zuverlässig in einem Aufräumschritt wieder entblockt – das Rad hört also nie heimlich auf, neue Fehler aufzuzeichnen. Gelöscht wird über die stabile Fehler-ID, Verschiebungen der Einträge können daher nicht danebengreifen.

## 1.4.34 · November 2026
- 🇬🇧 **More reliable fault deletion** (beta): the result is now checked while reporting is still blocked (block → delete → read back blocked → unblock), so a fault that was really deleted but comes straight back as "active" is reported as that, not as a failure. The message now distinguishes deleted, active-again, refused and encoding error.
- 🇩🇪 **Zuverlässigeres Fehler-Löschen** (Beta): Das Ergebnis wird jetzt im noch blockierten Zustand geprüft (Block → Löschen → blockiert rücklesen → Unblock), damit ein wirklich gelöschter, aber sofort wieder „aktiv" meldender Fehler als genau das angezeigt wird und nicht als Fehlschlag. Die Meldung unterscheidet jetzt gelöscht, wieder aktiv, verweigert und Kodierungsfehler.

## 1.4.33 · November 2026
- 🇬🇧 **Fault delete: only where supported** (beta): ABS and the ConnectModule have no clear command (verified from the official diagnostic data, v1.2.3), so their faults no longer get a checkbox – they show "deleting not supported for this control unit" instead of silently doing nothing. Clearing now targets only the control units that actually support it (battery, motor, display, control unit). Also corrected the fault return-code texts to match the official enum (`NO_ACCESS` = the operation-level gate, separate from the transport status).
- 🇩🇪 **Fehler löschen: nur wo unterstützt** (Beta): ABS und das ConnectModule haben keinen Löschbefehl (verifiziert aus den offiziellen Diagnosedaten, v1.2.3) – ihre Fehler bekommen kein Häkchen mehr und zeigen „Löschen für dieses Steuergerät nicht unterstützt", statt stumm nichts zu tun. Gelöscht wird nur noch an Steuergeräten, die es wirklich können (Akku, Motor, Display, Bedieneinheit). Außerdem die Rückgabe-Code-Texte an die offizielle Enum angeglichen (`NO_ACCESS` = Gate auf Operationsebene, getrennt vom Transport-Status).

## 1.4.32 · November 2026
- 🇬🇧 **Simpler fault deletion** (beta): the fault memory page now works by selection – tick the faults you want gone (or "Select all"), then one button "Delete N" with a quick two-tap confirm. Replaces the old mix of an acknowledgement checkbox plus separate all/single buttons. Snapshot is still saved first; active faults still come back.
- 🇩🇪 **Einfacheres Fehler-Löschen** (Beta): Die Fehler-Seite läuft jetzt über Auswahl – Häkchen bei den Fehlern setzen, die weg sollen (oder „Alle auswählen"), dann ein Knopf „X löschen" mit kurzer Doppel-Tipp-Bestätigung. Ersetzt die alte Mischung aus Bestätigungshaken plus getrennten Alle-/Einzel-Knöpfen. Gesichert wird weiterhin vorher; aktive Fehler kommen weiterhin zurück.

## 1.4.31 · November 2026
- 🇬🇧 **Delete a single fault** (beta): every entry on the fault memory page now has a "Delete" button that removes just that one code (verified `DELETE_ISSUE` command with the issue id, wrapped in block→delete→unblock), instead of clearing everything. Uses the same confirmation checkbox and saves a snapshot first. Active/permanent faults come back.
- 🇩🇪 **Einzelnen Fehler löschen** (Beta): Jeder Eintrag auf der Fehler-Seite hat jetzt einen „Löschen"-Knopf, der nur diesen einen Code entfernt (verifizierter `DELETE_ISSUE`-Befehl mit der Issue-ID, umschlossen von Block→Löschen→Unblock), statt alles zu löschen. Nutzt denselben Bestätigungshaken und sichert vorher. Aktive/permanente Fehler kommen zurück.

## 1.4.30 · November 2026
- 🇬🇧 **Clear fault memory, now in the app** (beta): the fault memory page has a button to clear the stored messages of all control units (battery first, motor last), with a confirmation checkbox and a saved snapshot first. Verified against the real bike. Only control units with entries are touched; active/permanent faults come back, and a unit that refuses simply keeps its entries.
- 🇩🇪 **Fehlerspeicher löschen, jetzt in der App** (Beta): Die Fehler-Seite hat einen Knopf, der die gespeicherten Meldungen aller Steuergeräte löscht (Akku zuerst, Motor zuletzt), mit Bestätigungshaken und vorheriger Sicherung. Am echten Rad bestätigt. Nur Geräte mit Einträgen werden angefasst; aktive/permanente Fehler kommen zurück, und ein Steuergerät, das verweigert, behält einfach seine Einträge.

## 1.4.29 · November 2026
- 🇬🇧 **Fault-clear now covers all control units** (`fault-clear.html`, beta): after the battery confirmed the bike accepts the command, the clear now sweeps every control unit that has entries – battery first, motor last – each with the block→delete→unblock sequence, and sorts every code into done / still present / rejected per unit. Only units with stored faults are touched; a snapshot is still saved first and the confirmation is still mandatory.
- 🇩🇪 **Fehlerspeicher-Löschen jetzt für alle Steuergeräte** (`fault-clear.html`, Beta): nachdem der Akku bestätigt hat, dass das Rad den Befehl annimmt, löscht die Funktion jetzt jedes Steuergerät mit Einträgen – Akku zuerst, Motor zuletzt – je mit der Sequenz Block→Löschen→Unblock, und sortiert jeden Code je Gerät in erledigt / weiterhin vorhanden / abgelehnt. Nur Geräte mit gespeicherten Fehlern werden angefasst; vorher wird weiterhin gesichert und die Bestätigung bleibt Pflicht.

## 1.4.28 · November 2026
- 🇬🇧 **Fault-clear expert page: verified command, battery trial** (`fault-clear.html`, beta, still not part of the main app): the clear command is now decompiled from the official Bosch diagnostic software – `DELETE_ALL_ISSUES` (command 2) on the information-manager channel, sent as the sequence block→delete→unblock so active faults don't refill during the clear. Only the **battery** trial is enabled, with a full fault-memory snapshot first, a mandatory confirmation (the whole history is lost, warnings and hints included), and clear status handling (0 SUCCESS, 6 DENIED, 3 NOT_READY, 7 INVALID_VALUE, anything else aborts). Whether the bike accepts it or gates it is what the trial reveals.
- 🇩🇪 **Fehlerspeicher-Expertseite: verifizierter Befehl, Akku-Probelauf** (`fault-clear.html`, Beta, weiterhin nicht Teil der Haupt-App): Der Löschbefehl ist jetzt aus der offiziellen Bosch-Diagnosesoftware dekompiliert – `DELETE_ALL_ISSUES` (Befehl 2) auf dem Information-Manager-Kanal, gesendet als Sequenz Block→Löschen→Unblock, damit sich der Speicher während des Löschens nicht durch aktive Fehler nachfüllt. Freigegeben ist nur der **Akku**-Probelauf, mit kompletter Sicherung des Fehlerspeichers vorab, Pflichtbestätigung (die ganze Historie geht verloren, auch Warnungen und Hinweise) und Status-Auswertung (0 SUCCESS, 6 DENIED, 3 NOT_READY, 7 INVALID_VALUE, alles andere bricht ab). Ob das Rad ihn annimmt oder sperrt, zeigt der Lauf.

## 1.4.27 · November 2026
- 🇬🇧 **Experimental expert page "clear fault memory"** (`fault-clear.html`, not part of the main app): reads the fault memory of all control units, then clears per ECU (battery first, motor last) and sorts every code into *done* (historical, gone), *still present* (active/permanent, comes back) or *rejected* (the ECU refuses). The actual clear call is **not confirmed against real hardware** – the command runs fully in demo mode, but is blocked against a real bike until the verified call (IBD channel address + command number) is entered. Nothing in the main app changes; a fault snapshot is saved before anything is cleared.
- 🇩🇪 **Experimentelle Expertseite „Fehlerspeicher löschen"** (`fault-clear.html`, nicht Teil der Haupt-App): liest den Fehlerspeicher aller Steuergeräte und löscht je Steuergerät (Akku zuerst, Motor zuletzt), wobei jeder Code getrennt einsortiert wird in *erledigt* (historisch, weg), *weiterhin vorhanden* (aktiv/permanent, kommt zurück) oder *abgelehnt* (die ECU verweigert). Der eigentliche Löschaufruf ist **nicht gegen echte Hardware bestätigt** – im Demo-Modus läuft alles, gegen ein echtes Rad ist das Senden gesperrt, bis der verifizierte Aufruf (IBD-Kanaladresse + Befehlsnummer) eingetragen ist. An der Haupt-App ändert sich nichts; vor dem Löschen wird der Fehlerspeicher gesichert.

## 1.4.26 · November 2026
- 🇬🇧 **Battery charge window (SoC limits, beta)**: a new settings page lets you shift where the system treats the battery as "full" and "empty" (lower/upper limit in %) – e.g. charge only to 80 % to protect the battery, or back to 100 % before a long ride. It comes with care tips (storage at 30–60 %, never store full or deeply discharged) and requires you to confirm you've read the notes before writing. As always: backup first, read-back after, and if the bike doesn't accept the values it aborts cleanly. No tuning, no speed or region changes.
- 🇩🇪 **Akku-Ladefenster (SoC-Grenzen, Beta)**: Eine neue Einstellseite verschiebt, wo das System „voll" und „leer" ansetzt (Unter-/Obergrenze in %) – z. B. nur bis 80 % laden zum Schonen, oder vor einer langen Tour wieder auf 100 %. Mit Pflege-Tipps (Lagerung bei 30–60 %, nie voll oder tiefentladen lagern) und einer Pflichtbestätigung, dass die Hinweise gelesen wurden, bevor geschrieben wird. Wie immer: erst Backup, danach Rücklesen, und nimmt das Rad die Werte nicht an, bricht SelfBike sauber ab. Kein Tuning, keine Tempo- oder Region-Änderung.

## 1.4.25 · November 2026
- 🇬🇧 **Riding-mode editing removed**: changing riding modes (assistance, power, dynamics, speed) is gone – the bike reports these as read-only and blocks writing them, so the setting never actually worked. SelfBike stays a read-out and maintenance tool, not a replacement for the Flow app. The general ride statistics (total distance, riding without motor, operating hours) stay.
- 🇩🇪 **Fahrmodus-Einstellungen entfernt**: Das Ändern der Fahrmodi (Unterstützung, Leistung, Dynamik, Tempo) ist raus – das Rad meldet diese Werte schreibgeschützt und lässt das Schreiben nicht zu, das Einstellen hat also nie wirklich funktioniert. SelfBike bleibt ein Auslese- und Wartungswerkzeug, kein Ersatz für die Flow-App. Die allgemeine Fahrstatistik (Gesamtstrecke, Fahren ohne Motor, Betriebszeit) bleibt erhalten.

## 1.4.24 · November 2026
- 🇬🇧 **Browser without WebUSB flagged right away**: browsers that can't do WebUSB at all (e.g. Firefox and anything on its engine, on Windows, Linux, Android or macOS) now show the hint on load with the connect button disabled – the same as the iPhone/iPad case – instead of only after tapping "Connect". Thanks to the forum for the suggestion.
- 🇩🇪 **Browser ohne WebUSB sofort erkannt**: Browser, die kein WebUSB können (z. B. Firefox und alles mit seiner Engine, unter Windows, Linux, Android oder macOS), zeigen den Hinweis jetzt schon beim Laden mit gesperrtem Verbinden-Button – genau wie bei iPhone/iPad – statt erst nach dem Tippen auf „Verbinden". Danke ans Forum für den Vorschlag.

## 1.4.23 · November 2026
- 🇬🇧 **Clear message on iPhone and iPad**: SelfBike now detects iOS/iPadOS and says plainly that USB read-out is impossible there – Apple blocks USB in every iOS browser, Chrome and Edge included. Instead of the misleading "use Chrome or Edge" it now points to a computer (Windows, Mac, Linux, ChromeOS) or an Android phone. Thanks to the forum for the hint.
- 🇩🇪 **Klare Meldung auf iPhone und iPad**: SelfBike erkennt jetzt iOS/iPadOS und sagt direkt, dass das Auslesen per USB dort nicht geht – Apple sperrt USB in jedem iOS-Browser, auch in Chrome und Edge. Statt des irreführenden „bitte Chrome oder Edge" verweist es nun auf einen Computer (Windows, Mac, Linux, ChromeOS) oder ein Android-Handy. Danke ans Forum für den Hinweis.

## 1.4.22 · November 2026
- 🇬🇧 **Traction control, Extended Boost and drivetrain tensioner now adjustable too**: in each riding mode these three can now be set as well (where the motor offers them) – the same as in the Flow app's "Advanced" tab. Traction control as a level (Off / Low / Medium / High), Extended Boost as a value, drivetrain tensioner off / on. The bike caps all of them to its own limits.
- 🇩🇪 **Traktionskontrolle, Extended Boost und Kettenspanner jetzt auch einstellbar**: In jedem Fahrmodus lassen sich nun auch diese drei einstellen (sofern der Motor sie bietet) – genau wie im „Erweitert“-Tab der Flow-App. Traktionskontrolle als Stufe (Aus / Niedrig / Mittel / Hoch), Extended Boost als Wert, Kettenspanner aus / an. Das Rad deckelt alle auf seine eigenen Grenzen.

## 1.4.21 · November 2026
- 🇬🇧 **Two more batteries recognised by name**: PowerPack 400 (BBP3340) and PowerPack 500 (BBP3350) are now shown with their sales name instead of the bare part number. Thanks to the forum for the hint.
- 🇩🇪 **Zwei weitere Akkus mit Namen erkannt**: PowerPack 400 (BBP3340) und PowerPack 500 (BBP3350) werden jetzt mit ihrem Verkaufsnamen statt der nackten Teilenummer angezeigt. Danke ans Forum für den Hinweis.

## 1.4.20 · November 2026
- 🇬🇧 **Max. torque and max. motor power now adjustable**: in each riding mode you can now also set max. torque (Nm) and max. motor power (W) – the same values the Flow app exposes under "Custom riding modes", and adjustable on every Smart System motor. The bike itself caps them to its own limits (speed and region stay untouched). A note warns that high torque can increase drivetrain wear. Extended Boost, traction control and drivetrain tensioner stay view-only for now (motor-dependent).
- 🇩🇪 **Max. Drehmoment und max. Motorleistung jetzt einstellbar**: In jedem Fahrmodus lassen sich nun auch max. Drehmoment (Nm) und max. Motorleistung (W) einstellen – dieselben Werte, die die Flow-App unter „Individuelle Fahrmodi“ freigibt, und bei jedem Smart-System-Motor einstellbar. Das Rad deckelt sie auf seine eigenen Grenzen (Tempo und Region bleiben unberührt). Ein Hinweis warnt, dass hohes Drehmoment den Verschleiß erhöhen kann. Extended Boost, Traktionskontrolle und Kettenspanner bleiben vorerst nur zur Ansicht (motorabhängig).

## 1.4.19 · November 2026
- 🇬🇧 **More riding-mode values shown (view only)**: each riding mode now also shows max. torque, max. motor power, Extended Boost, traction control and drivetrain tensioner. These are read-only on purpose — adjustable are still only the same three the Flow app exposes under "Custom riding modes" (assistance, dynamics, top speed).
- 🇩🇪 **Mehr Fahrmodi-Werte sichtbar (nur Ansicht)**: Jeder Fahrmodus zeigt jetzt zusätzlich max. Drehmoment, max. Motorleistung, Extended Boost, Traktionskontrolle und Kettenspanner. Die sind bewusst nur zum Ansehen – einstellbar bleiben nur dieselben drei wie in der Flow-App unter „Individuelle Fahrmodi“ (Unterstützung, Dynamik, Höchstgeschwindigkeit).

## 1.4.18 · November 2026
- 🇬🇧 **Electronic shifting (eShift / Di2) now shown under Components and in the report**: if the bike has electronic shifting, it now appears in the component list and the PDF report with the number of gears (and the current gear / target cadence where available). It was already read under "More details" before, but was missing from Components and the report. Bikes with a mechanical derailleur are unchanged.
- 🇩🇪 **Elektronische Schaltung (eShift / Di2) jetzt unter Bauteile und im Bericht**: Hat das Rad eine elektronische Schaltung, erscheint sie jetzt in der Bauteilliste und im PDF-Bericht mit der Gangzahl (und aktuellem Gang / Ziel-Trittfrequenz, soweit vorhanden). Gelesen wurde das vorher schon unter „Mehr Details", in Bauteilen und im Bericht fehlte es aber. Räder mit mechanischer Schaltung bleiben unverändert.

## 1.4.17 · November 2026
- 🇬🇧 **Retrofitted parts now in the PDF report too**: second battery / range extender (PowerMore 250), Connect Module (BCM3101) and the display (Kiox 500) now get their own sections in the printable report — with model and software/hardware version — just as they already appear under Components. The raw-data appendix lists their addresses as well. Bikes without these parts stay unchanged: a part that is not fitted is left out entirely instead of showing up as "unreadable".
- 🇩🇪 **Nachgerüstete Teile jetzt auch im PDF-Bericht**: Zweitakku / Range-Extender (PowerMore 250), Connect Module (BCM3101) und das Display (Kiox 500) bekommen im druckbaren Bericht eigene Abschnitte – mit Modell und Software-/Hardware-Version – genau wie sie schon unter Bauteile erscheinen. Auch im Rohdaten-Anhang stehen ihre Adressen. Räder ohne diese Teile bleiben unverändert: Ein nicht verbautes Teil wird ganz weggelassen und nicht als „nicht lesbar" aufgeführt.

## 1.4.16 · November 2026
- 🇬🇧 **Retrofitted parts now recognised**: second battery / range extender (PowerMore 250), Connect Module (BCM3101) and a second display (Kiox 500) are now read and shown under Components, including their model and software/hardware version — they sit in address ranges SelfBike did not read before. Diagnostics / Export also gained matching component buttons (second battery ~600–760, Connect Module ~2800–2900, display ~3300–3480), so a missing part can be scanned directly.
- 🇩🇪 **Nachgerüstete Teile werden jetzt erkannt**: Zweitakku / Range-Extender (PowerMore 250), Connect Module (BCM3101) und ein zweites Display (Kiox 500) werden jetzt ausgelesen und unter Bauteile angezeigt – mit Modell und Software-/Hardware-Version. Sie liegen in Adressbereichen, die SelfBike vorher nicht gelesen hat. Diagnose / Export hat dazu passende Bauteil-Knöpfe bekommen (Zusatzakku ~600–760, Connect Module ~2800–2900, Display ~3300–3480), damit man ein fehlendes Teil gezielt scannen kann.

## 1.4.15 · November 2026
- 🇬🇧 **Diagnostics / Export easier to understand**: instead of a bare "0–300" field, there are now clearly named buttons per component, each with its address range shown — Battery (0–300), Brakes / ABS (2300–2400), Motor, riding modes & light (6100–6400), Control unit & service (8200–8600). So if a certain part is missing you scan exactly that one instead of guessing. The known read is marked as step 1, the full scan is for unknown/retrofitted parts, and a manual range stays available for experts.
- 🇩🇪 **Diagnose / Export verständlicher**: Statt eines nackten „0–300"-Feldes gibt es jetzt klar benannte Knöpfe pro Bauteil mit angezeigtem Adressbereich — Akku (0–300), Bremsen / ABS (2300–2400), Motor, Fahrmodi & Licht (6100–6400), Bedieneinheit & Service (8200–8600). Fehlt ein bestimmtes Teil, scannt man gezielt genau dieses, statt zu raten. Das bekannte Auslesen ist als Schritt 1 markiert, der komplette Scan ist für unbekannte/nachgerüstete Teile, und ein eigener Bereich bleibt für Profis.

## 1.4.14 · November 2026
- 🇬🇧 **Full scan in Diagnostics / Export**: in addition to the known addresses and a manual range, there is now a "Full scan" button that checks every address (0–32767), so even unknown retrofitted devices (Connect module, range extender) are found. A clear notice explains that this takes several hours and that the bike and cable must stay connected; it can be stopped at any time and everything read so far is kept. Still read only, personal data stays out of the file.
- 🇩🇪 **Kompletter Scan in Diagnose / Export**: Zusätzlich zu den bekannten Adressen und einem manuellen Bereich gibt es jetzt einen Knopf „Kompletter Scan", der jede Adresse abfragt (0–32767) – so werden auch unbekannte nachgerüstete Geräte (Connect-Modul, Zusatz-Akku) gefunden. Ein deutlicher Hinweis erklärt, dass das mehrere Stunden dauert und Rad und Kabel verbunden bleiben müssen; man kann jederzeit stoppen, das bereits Gelesene bleibt erhalten. Weiterhin nur lesen, persönliche Daten bleiben aus der Datei.

## 1.4.13 · November 2026
- 🇬🇧 **New "Diagnostics / Export" (read only)**: under SafeBike you can now read out your bike and save the result as a text file to send to the developer — for example when a retrofitted part (range extender, Connect module) is shown on the display and the Flow app but not yet in SelfBike. It reads the known addresses and can optionally scan an address range to capture unknown devices. Nothing is written to the bike, and personal data (serial numbers, IDs, frame number) is deliberately left out of the file.
- 🇩🇪 **Neu „Diagnose / Export" (nur lesen)**: Unter SafeBike kannst du dein Rad jetzt auslesen und das Ergebnis als Textdatei speichern, um sie dem Entwickler zu schicken — z. B. wenn ein nachgerüstetes Teil (Zusatz-Akku, Connect-Modul) zwar auf Display und in der Flow-App, aber noch nicht in SelfBike erscheint. Es liest die bekannten Adressen und kann zusätzlich einen Adressbereich scannen, um unbekannte Geräte zu erfassen. Es wird nichts ans Rad geschrieben, und persönliche Daten (Seriennummern, IDs, Rahmennummer) bleiben bewusst aus der Datei heraus.

## 1.4.12 · November 2026
- 🇬🇧 **Bike check no longer flags legal S-pedelecs**: a factory 45 km/h S-pedelec with no manipulation detected now shows "unremarkable" instead of "flagged". The check used to mark every bike with a legal limit above 25 km/h as flagged, which was a false alarm for genuine S-pedelecs. It now only flags a bike when a manipulation is detected or when the assistance reaches more than 10 % above the bike's own class limit.
- 🇩🇪 **Fahrrad-Check meldet legale S-Pedelecs nicht mehr als auffällig**: Ein ab Werk legales 45-km/h-S-Pedelec ohne erkannte Manipulation zeigt jetzt „unauffällig" statt „auffällig". Vorher wurde jedes Rad mit einer gesetzlichen Grenze über 25 km/h als auffällig markiert — ein Fehlalarm für echte S-Pedelecs. Jetzt gilt „auffällig" nur noch bei erkannter Manipulation oder wenn die Unterstützung mehr als 10 % über der eigenen Klassengrenze liegt.

## 1.4.11 · November 2026
- 🇬🇧 **Fixed "Invalid riding-mode identifier" error**: on bikes that don't have all four riding modes filled in, SelfBike could stop with "Connection failed: Invalid riding-mode identifier" — for example when resetting the service, because the safety backup reads every riding mode first. Empty or unused mode slots are now skipped instead of aborting the whole action. The bike was never at risk, and nothing was changed on it when this happened.
- 🇩🇪 **Fehler „Ungültige Fahrmodus-Kennung" behoben**: Bei Rädern, die nicht alle vier Fahrmodi belegt haben, konnte SelfBike mit „Verbindung fehlgeschlagen: Ungültige Fahrmodus-Kennung" abbrechen — z. B. beim Service-Zurücksetzen, weil das Sicherheits-Backup zuvor alle Fahrmodi ausliest. Leere oder ungenutzte Modus-Slots werden jetzt übersprungen, statt die ganze Aktion abzubrechen. Das Rad war nie in Gefahr, und es wurde dabei nichts daran verstellt.

## 1.4.10 · November 2026
- 🇬🇧 **Riding-mode speed limit per bike class**: the max-speed slider now follows the limit the bike reports for the mode (25 km/h bike → 25, 45 km/h S-pedelec → 45) instead of a fixed 25 km/h, capped absolutely at 45 km/h. This fixes a display bug on S-pedelecs where the slider jumped from 45 to 24, 23, 22… and could lower a legal 45 bike to 25 by mistake. SelfBike still never goes beyond the limit the bike itself allows, and the safety check uses only the limit read directly from the bike, never a value from the browser.
- 🇩🇪 **Fahrmodus-Tempo je Radklasse**: Der Geschwindigkeits-Regler richtet sich jetzt nach der Grenze, die das Rad für den Modus meldet (25er → 25, 45er → 45), statt nach festen 25 km/h, absolut gedeckelt auf 45 km/h. Das behebt einen Anzeigefehler bei S-Pedelecs, bei dem der Regler von 45 auf 24, 23, 22 … sprang und ein legales 45er versehentlich auf 25 hätte senken können. SelfBike geht weiterhin nie über die Grenze hinaus, die das Rad selbst erlaubt, und die Sicherheitsprüfung nutzt nur die direkt vom Rad gelesene Grenze, nie einen Wert aus dem Browser.

## 1.4.9 · November 2026
- 🇬🇧 **PDF report corrected**: the note no longer claims SelfBike is a read-only program – it now says that for this report the values were only read. In the battery section the calculated "battery charges used" (with the calculation) and the battery's own cycle counter now appear together, explained in simple words: "Used so far: 650 Wh. A full battery holds 802 Wh. That makes 0.8 full battery charges." The battery probably includes charging as well, which is why its own number is higher. Same explanation in the app. eBike Lock entries are named in full ("eBike Lock Enabled"), and fault tips no longer show a duplicate "Tip:" label.
- 🇩🇪 **PDF-Bericht korrigiert**: Der Hinweis behauptet nicht mehr, SelfBike sei ein rein lesendes Programm – er sagt jetzt, dass für diesen Bericht nur gelesen wurde. Im Akku-Abschnitt stehen die berechneten „Akkuladungen verbraucht“ (mit Rechnung) und der eigene Zyklenzähler des Akkus jetzt zusammen, einfach erklärt: „Bisher verbraucht: 650 Wh. Ein voller Akku hat 802 Wh. Das sind 0,8 volle Akkuladungen.“ Der Akku rechnet vermutlich das Aufladen mit ein, darum ist seine eigene Zahl höher. Gleiche Erklärung auch in der App. Die Einträge zum eBike Lock heißen vollständig („eBike Lock aktiviert“), und bei Fehlertipps steht kein doppeltes „Hinweis:“ mehr.

## 1.4.8 · November 2026
- 🇬🇧 **Battery usage explained**: the battery check now says "0.8 full battery charges used" instead of just a number, with an example: what counts is the energy used, not how often you charge – riding from 100 % to 30 % adds 0.7 per ride, charging in between costs nothing extra. The PDF report uses the same wording.
- 🇩🇪 **Akku-Nutzung verständlich erklärt**: Der Akku-Check zeigt jetzt „0,8 volle Akkuladungen verbraucht“ statt nur einer Zahl, mit Beispiel: Gezählt wird die verbrauchte Energie, nicht wie oft geladen wurde – wer von 100 % auf 30 % fährt, kommt pro Fahrt auf 0,7, Zwischendurch-Laden kostet nichts extra. Der PDF-Bericht verwendet dieselbe Bezeichnung.

## 1.4.7 · November 2026
- 🇬🇧 **Exact charge cycles**: full charge cycles are now calculated from the energy the battery has delivered in total, divided by its size (capacity × 36 V) – e.g. 650 Wh ÷ 802 Wh = 0.8. The calculation is shown, plus a rating (hardly / little / well / heavily used) instead of "tip". The battery's own counter, which usually shows a higher value, is still listed. **Language menu** shows the language names when opened (e.g. "CS · Čeština"), and all drop-down lists now have light text on a dark background. Unused texts of the former Flow app import were removed.
- 🇩🇪 **Genaue Ladezyklen**: Volle Ladezyklen werden jetzt aus der insgesamt abgegebenen Energie des Akkus geteilt durch seine Größe (Kapazität × 36 V) berechnet – z. B. 650 Wh ÷ 802 Wh = 0,8. Die Rechnung steht dabei, dazu eine Einstufung (kaum / wenig / gut / viel genutzt) statt „Tipp“. Der eigene Zähler des Akkus, der meist höher liegt, wird weiterhin genannt. Die **Sprachauswahl** zeigt beim Aufklappen die Sprachnamen (z. B. „CS · Čeština“), und alle Auswahllisten haben jetzt helle Schrift auf dunklem Grund. Ungenutzte Texte des früheren Flow-App-Imports sind entfernt.

## 1.4.6 · November 2026
- 🇬🇧 **Version shown in the app**: the start page now shows the SelfBike version at the bottom ("SelfBike 1.4.6 · What's new?"), linking to this list of changes. The PDF report also names the version it was created with.
- 🇩🇪 **Version in der App sichtbar**: Unten auf der Startseite steht jetzt die SelfBike-Version („SelfBike 1.4.6 · Was ist neu?“) mit Link zu dieser Liste der Änderungen. Auch der PDF-Bericht nennt die Version, mit der er erstellt wurde.

## 1.4.5 · November 2026
- 🇬🇧 **Clear message when the connection is lost**: if the connection to the bike drops (bike switched off, cable moved), SelfBike no longer starts a change with outdated values but shows "Connection lost. Please reconnect." Nothing is written in that case.
- 🇩🇪 **Klare Meldung bei Verbindungsabbruch**: Bricht die Verbindung zum Rad ab (Rad aus, Kabel bewegt), startet SelfBike keine Änderung mehr mit veralteten Werten, sondern zeigt „Verbindung verloren. Bitte neu verbinden.“ Geschrieben wird dann nichts.

## 1.4.4 · November 2026
- 🇬🇧 **SelfBike is free – clearly stated**: the PDF report, the PDF page and the start page now say that nobody may charge money for SelfBike (a workshop may only charge for its own work), with a contact address in case someone did. The Ko-fi link is marked as voluntary.
- 🇩🇪 **SelfBike ist kostenlos – jetzt deutlich sichtbar**: PDF-Bericht, PDF-Seite und Startseite sagen jetzt, dass niemand Geld für SelfBike verlangen darf (eine Werkstatt darf nur ihre eigene Arbeit berechnen), mit Kontaktadresse, falls es doch passiert ist. Der Ko-fi-Link ist als freiwillig gekennzeichnet.

## 1.4.3 · November 2026
- 🇬🇧 **Light power explained correctly**: the wattage is used by the bike to keep a battery reserve for the light – a higher value makes the motor stop assisting earlier when the battery is almost empty, it does not damage the lamps. The "Wattage checked" confirmation now only appears when you actually change the wattage; changing just the light mode no longer asks for it.
- 🇩🇪 **Lichtleistung richtig erklärt**: Nach der Watt-Angabe berechnet das Rad die Akku-Reserve fürs Licht – ein höherer Wert lässt den Motor bei fast leerem Akku früher aufhören, kaputt geht dadurch nichts. Die Abfrage „Watt-Angaben geprüft“ erscheint nur noch, wenn man die Watt-Zahl wirklich ändert; wer nur den Lichtmodus umstellt, wird nicht mehr gefragt.

## 1.4.2 · November 2026
- 🇬🇧 **Product names**: battery and control unit now show their name next to the part number, e.g. "PowerTube 800 · BBP3880" or "Kiox 400C · BRC3200" (app and PDF report). **Faults sorted by severity**: critical first, then errors, warnings and info. Backup on Android: if the file cannot be written completely, SelfBike offers it as a download instead. Clearer texts for obsolete fault codes; the "Area" line was removed.
- 🇩🇪 **Produktnamen**: Akku und Bedieneinheit zeigen jetzt ihren Namen neben der Teilenummer, z. B. „PowerTube 800 · BBP3880“ oder „Kiox 400C · BRC3200“ (App und PDF-Bericht). **Fehler nach Schwere sortiert**: zuerst kritisch, dann Fehler, Warnungen und Info. Backup auf Android: Lässt sich die Datei nicht vollständig schreiben, bietet SelfBike sie als Download an. Klarere Texte bei veralteten Fehlercodes; die Zeile „Bereich“ ist entfernt.

## 1.4.1 · November 2026
- 🇬🇧 **Fault texts in all 12 languages**: titles and tips for all fault codes are now translated; SelfBike shows the language selected at the top.
- 🇩🇪 **Fehlertexte in allen 12 Sprachen**: Titel und Hinweise zu allen Fehlercodes sind jetzt übersetzt; SelfBike zeigt die oben eingestellte Sprache.

## 1.4.0 · November 2026
- 🇬🇧 **Fault codes explained for all codes**: every one of the ~1100 fault codes now has its own short title, what it means for you and what to do – written in our own words. A coloured label shows how serious it is: 🔴 critical, 🟠 error, 🟡 warning, 🟢 info (also in the PDF report). The demo now shows sample faults from all areas. Translations follow; until then the texts are shown in German.
- 🇩🇪 **Alle Fehlercodes erklärt**: Jeder der rund 1100 Fehlercodes hat jetzt einen eigenen kurzen Titel, was er für dich bedeutet und was zu tun ist – in eigenen Worten. Ein farbiges Etikett zeigt, wie ernst es ist: 🔴 kritisch, 🟠 Fehler, 🟡 Warnung, 🟢 Info (auch im PDF-Bericht). Die Demo zeigt jetzt Beispiel-Meldungen aus allen Bereichen. Übersetzungen folgen; bis dahin erscheinen die Texte auf Deutsch.

## 1.3.0 · November 2026
- 🇬🇧 **Own fault texts**: `data/fault-texts.csv` holds self-written titles and tips per fault code (per language or for all), loaded automatically and shown in the app and PDF report. The import of fault texts from the Flow app has been removed. Changes now finish faster: after writing, only the changed values are read again.
- 🇩🇪 **Eigene Fehlertexte**: In `data/fault-texts.csv` stehen selbst formulierte Titel und Hinweise pro Fehlercode (pro Sprache oder für alle), werden automatisch geladen und in App und PDF-Bericht gezeigt. Der Import von Fehlertexten aus der Flow-App ist entfernt. Änderungen sind schneller fertig: Nach dem Schreiben werden nur die geänderten Werte neu gelesen.

## 1.2.0 · November 2026
- 🇬🇧 **Power ports (beta)**: switch the low and high power port on the motor on or off — only if your bike's manufacturer allows it. Locked ports are shown but never written. Tested on one bike so far; whether yours allows it depends on the manufacturer.
- 🇩🇪 **Power Ports (Beta)**: Low und High Power Port am Motor ein- und ausschalten — nur wenn der Hersteller deines Rads es freigibt. Gesperrte Ports werden angezeigt, aber nie geschrieben. Bisher an einem Rad getestet; ob deins es zulässt, hängt vom Hersteller ab.

## 1.1.0 · November 2026
- 🇬🇧 **Fault codes explained**: every stored code now shows its area (e.g. drive unit, battery temperature, ABS wheel sensors) and a general tip on what to check — SelfBike's own wording in all 12 languages, also in the PDF report.
- 🇩🇪 **Fehlercodes erklärt**: Jeder gespeicherte Code zeigt jetzt seinen Bereich (z. B. Antriebseinheit, Akku-Temperatur, ABS-Radsensoren) und einen allgemeinen Hinweis, was man prüfen kann — eigene Formulierung in allen 12 Sprachen, auch im PDF-Bericht.

## 1.0.0 · November 2026
- 🇬🇧 **First public release**: read out Bosch Smart System e-bikes over **WebUSB**, safe changes with **backup and read-back**, assist modes (max. 25 km/h), fault memory, **PDF report** (light or dark), history, compare, demo mode and **12 languages** — live at **bike.selfcoder.de**.
- 🇩🇪 **Erste öffentliche Version**: Bosch-Smart-System-E-Bikes per **WebUSB** auslesen, sichere Änderungen mit **Backup und Rücklesen**, Fahrmodi (max. 25 km/h), Fehlerspeicher, **PDF-Bericht** (hell oder dunkel), Verlauf, Vergleich, Demo-Modus und **12 Sprachen** — live unter **bike.selfcoder.de**.
