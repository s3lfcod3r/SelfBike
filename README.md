<div align="center">

<img src="assets/logo.png" width="240" alt="SelfBike logo" />

**Read out your Bosch e-bike in the browser — the Smart System (BES3) and the older BES2 (Gen 2–4) — and change a few settings safely. WebUSB, no install, no account.**<br>
*Dein Bosch-E-Bike im Browser auslesen — Smart System (BES3) und das ältere BES2 (Gen 2–4) — und wenige Einstellungen sicher ändern. WebUSB, ohne Installation, ohne Konto.*

![Version](https://img.shields.io/badge/version-1.12.0-33A78C)
[![Live](https://img.shields.io/badge/live-bike.selfcoder.de-33A78C?logo=githubpages&logoColor=white)](https://bike.selfcoder.de)
[![License](https://img.shields.io/badge/license-All%20rights%20reserved-8A9CAA)](LICENSE)
![Web](https://img.shields.io/badge/web-HTML%20%2B%20JS-43D3AD)
![WebUSB](https://img.shields.io/badge/WebUSB-Chrome%20%7C%20Edge-9DBDD0)
![Deploy](https://img.shields.io/badge/deploy-GitHub%20Pages-6F95AD)


**[🇬🇧 English](#-english) · [🇩🇪 Deutsch](#-deutsch)**

📰 **What's new / Neuigkeiten** → [CHANGELOG.md](CHANGELOG.md)

</div>

---

<a id="-english"></a>

## 🇬🇧 English

SelfBike reads your **own Bosch e-bike** over USB and lets you change a handful of settings safely — directly in the browser. It covers two systems: the current **Smart System (BES3)** and the older **BES2 (Gen 2–4)** — a start page lets you pick. No install, no server, no account: everything runs locally on your PC. Live at **[bike.selfcoder.de](https://bike.selfcoder.de)** (Chrome or Edge on a PC).

Part of the **Self** family (SelfMailer, SelfStorm, SelfPoolTracker …) — same design system; deployed as a static site on GitHub Pages.

> **TL;DR** — motor · battery health · charge cycles · fault memory (read & clear) · diagnostics scan · ride stats · safe settings with backup & read-back · PDF report · demo mode · 13 languages · no install

> **⚠️ Unofficial project:** SelfBike has no connection to Robert Bosch GmbH or any bike manufacturer. Use at your own risk — changes to e-bike electronics can affect warranty and road safety.

### 📑 Table of contents

[Features](#en-features) · [Not included](#en-not-included) · [Usage](#en-usage) · [Architecture](#en-architecture) · [Quick start](#en-quick-start) · [Security](#en-security) · [Tech stack](#en-tech-stack) · [Development](#en-development) · [Roadmap](#en-roadmap) · [Support](#en-support)

<a id="en-features"></a>

### ✨ Features

**🔍 Read out**
- **Overview** — motor, battery, display/remote, ABS, eShift, odometer
- **Battery** — state of charge, health, charge cycles, battery check with rules of thumb, range estimate
- **Ride data** — ride statistics, distance and energy per assist mode, history over time (stored in your browser)
- **Fault memory** — read and clear (verified on the bike for motor, control unit and battery); every code gets SelfBike's own area and a general tip (e.g. "Battery – temperature")
- **Fast Charger (BES2)** — if a Bosch fast charger is plugged in, it is read too as its own unit: product code, hardware/software version, build date, lifetime energy and its own fault memory (confirmed against the Bosch tool on two chargers)

**🩺 Diagnostics & export**
- **Quick scan** of the known address ranges (battery, motor, display, Connect …) in about a minute — reads every answering value without touching the ~30,000 noise addresses, so the bike doesn't hit its ~10-minute auto-off mid-scan
- **Full scan** of all addresses when you really want everything
- **Resumable** — remembers progress and continues from the last address after a dropout; a keep-awake reminder helps keep the bike on
- **Text export** with the bike model in the file name; serial numbers and unknown values are redacted (allowlist-based, no raw hex)

**⚙️ Change (only what the manufacturer allows)**
- Light, service interval, start mode, display language, units, clock, walk assist on/off and speed (2 km/h up to the manufacturer limit, beta)
- **Walk assist on/off for BES2 (beta)** — on or off only, that system has no adjustable speed
- **Power ports (beta)** — low/high power port on/off, only where the manufacturer allows it; locked ports are shown, never written

**💾 Data & reports**
- **Backup before every change** — as a JSON file plus a copy in the browser (last 20); restore at any time
- **Compare** two states (backup or data export)
- **PDF report** in light or dark, in the chosen language — via "Print → Save as PDF", no extra library
- **Wear diary** for parts and maintenance

**🌍 Platform**
- **One button to connect** — detects the Smart System (BES3) or BES2 by itself; choosing by hand still works
- **Two looks** — classic or “Studio” (beta) with a large bike photo; your own photo and the points stay in your browser
- **Demo mode** without a bike — the whole app incl. changes with read-back, answered from demo data
- **13 languages** (de, en, cs, da, es, fi, fr, hu, it, nl, pl, pt, sv)

<a id="en-not-included"></a>

### 🚫 Not included — on purpose

Tuning · changing the speed limit or region · bypassing licences or dealer approvals.

<a id="en-usage"></a>

### 🚲 Usage

1. Switch the e-bike on, connect a USB **data** cable to the display/remote and the PC.
2. Close the Bosch software and any other SelfBike tabs.
3. Open the page, tap **Connect bike**, select the device and confirm the notice.

No bike at hand? Click **"View demo without bike"**.

<a id="en-architecture"></a>

### 🧭 Architecture

```text
Browser (bike.selfcoder.de, Chrome/Edge)
┌─────────────────────────────────────────────────────────────┐
│ index.html              start page — pick your system       │
│                                                             │
│ smart.html + app.js          Smart System (BES3) app        │
│  └ lib/messagebus · mcsp-usb · bike-reader · bike-writer    │
│ gen2-gen4.html + …-engine.js      BES2 (Gen 2–4) app        │
│  └ UDS over the display gateway · own fault texts (faults/) │
│ lib/demo-usb.js         same interface, answers from demo   │
└──────────────────────────────┬──────────────────────────────┘
                               │ WebUSB
                               ▼
      Display / remote (Kiox, Nyon, Intuvia, Purion …) → e-bike
```

Reads are allowed for any address; every **write** (Smart System only) goes through **one** guard right before sending, allowing only the addresses and payloads in `WRITE_RULES`.

<a id="en-quick-start"></a>

### 🚀 Quick start

Open **[bike.selfcoder.de](https://bike.selfcoder.de)** in Chrome or Edge → connect → done.

**Android app:** [download the APK](https://github.com/s3lfcod3r/SelfBike/releases/latest/download/SelfBike.apk) (also linked at the top of the start page). It shows the same website and adds the USB connection for both systems. Most phones need a USB-C OTG adapter. Once opened with internet, the Smart System works offline, and the app points to a newer version when one is out. Not available for iPhone.

To run it yourself: plain HTML/JS, no build — WebUSB needs `localhost` or HTTPS, so serve the folder:

```powershell
.\start-server.ps1
```

Open `http://localhost:8080` → SelfBike runs locally. Any other static server works too (e.g. `python -m http.server 8080`).

<a id="en-security"></a>

### 🛡️ Security

- **Backup first** — before every change a full read-out is saved
- **Preview** — you see every value before → after and confirm it
- **Step by step with read-back** — before each step: same bike, value unchanged since the backup; after each step the value is read back, any mismatch aborts
- **Never retried automatically**; an interrupted change is remembered
- **Manufacturer approval** — only values the bike reports as changeable
- **Hard limits** — assist speed never above 25 km/h, no region / speed-limit writes; the fault memory is only cleared by the entries you pick, with a readable snapshot saved first
- **No server, no account** — data stays in your browser (`localStorage` / IndexedDB); in exports and scans serial numbers and unknown values are redacted (allowlist-based, no raw hex)
- Bosch fault texts are **not shipped** — SelfBike shows its own classification (area + general tip) instead

Security update history → [CHANGELOG.md](CHANGELOG.md) (entries marked 🔒).

<a id="en-tech-stack"></a>

### 🧱 Tech stack

| Part | Tech |
|---|---|
| Web | Plain HTML · CSS · JavaScript modules (no build) · Self brand tokens · Orbitron and Geist (self-hosted) · Phosphor icons |
| Bike | WebUSB · MCSP transport · Bosch Smart System MessageBus (protobuf-style fields) |
| Storage | `localStorage` · IndexedDB · JSON backups |
| Report | Print-ready HTML → PDF via the browser |
| Deploy | GitHub Pages (`bike.selfcoder.de`) |

<a id="en-development"></a>

### 🛠️ Development

No build step, no dependencies — edit the files and reload. Start the local server (WebUSB needs `localhost` or HTTPS):

```powershell
.\start-server.ps1
```

- `index.html` — the start page (system chooser); the apps are `smart.html` and `gen2-gen4.html`, shared logic lives in `lib/` (ES modules)
- `data/fault-texts.csv` — own fault-code texts (`code;lang;title;hint`), loaded automatically; write them yourself, never copy Bosch texts
- `lib/i18n/<lang>*.js` — translations, German is the source; missing keys fall back to German
- `smart.html` — Bosch Smart System app (Gen5 / BES3)
- `gen2-gen4.html` — Bosch BES2 app (Gen2–Gen4): reading is stable, changing settings is marked **Beta**; clearing the fault memory is built into the app's fault page (a readable snapshot is downloaded first). Own fault-code texts live in `faults/` (German embedded, other languages lazy-loaded)
- Without a bike: demo mode (`lib/demo-usb.js` + `lib/demo-data.js`) runs the full app including the safety guard

<a id="en-roadmap"></a>

### 🗺️ Roadmap

- [x] Read out motor, battery, display, ABS, eShift and ride data over WebUSB
- [x] Safe changes with backup, preview, step-by-step read-back
- [x] Fault memory (read & clear by selection), diagnostics quick/full scan, PDF report, history, compare, demo mode, 13 languages
- [ ] Next steps — tell me what you'd like to see via [Issues](https://github.com/s3lfcod3r/SelfBike/issues)

Trademarks belong to their owners and are only named to describe compatibility.

<a id="en-support"></a>

### ☕ Support

SelfBike is free. If it helps you and you'd like to support further development:

[☕ Support SelfBike on Ko-fi](https://ko-fi.com/s3lfcod3r)

<p align="right"><a href="#-english">⬆ back to top</a></p>

---

<a id="-deutsch"></a>

## 🇩🇪 Deutsch

SelfBike liest dein **eigenes Bosch-E-Bike** per USB aus und ändert wenige Einstellungen sicher — direkt im Browser. Es deckt zwei Systeme ab: das aktuelle **Smart System (BES3)** und das ältere **BES2 (Gen 2–4)** — eine Startseite lässt dich wählen. Ohne Installation, ohne Server, ohne Konto: Alles läuft lokal auf deinem PC. Live unter **[bike.selfcoder.de](https://bike.selfcoder.de)** (Chrome oder Edge am PC).

Teil der **Self**-Familie (SelfMailer, SelfStorm, SelfPoolTracker …) — gleiches Design-System; läuft als statische Seite auf GitHub Pages.

> **Kurz** — Motor · Akku-Gesundheit · Ladezyklen · Fehlerspeicher (lesen & löschen) · Diagnose-Scan · Fahrstatistik · sichere Einstellungen mit Backup und Rücklesen · PDF-Bericht · Demo-Modus · 13 Sprachen · keine Installation

> **⚠️ Inoffizielles Projekt:** SelfBike hat keine Verbindung zur Robert Bosch GmbH oder zu Fahrradherstellern. Nutzung auf eigene Gefahr — Änderungen an der E-Bike-Elektronik können Garantie und Verkehrssicherheit betreffen.

### 📑 Inhaltsverzeichnis

[Funktionen](#de-funktionen) · [Nicht enthalten](#de-nicht-enthalten) · [Benutzung](#de-benutzung) · [Architektur](#de-architektur) · [Schnellstart](#de-schnellstart) · [Sicherheit](#de-sicherheit) · [Tech-Stack](#de-tech-stack) · [Entwicklung](#de-entwicklung) · [Roadmap](#de-roadmap) · [Unterstützen](#de-unterstuetzen)

<a id="de-funktionen"></a>

### ✨ Funktionen

**🔍 Auslesen**
- **Übersicht** — Motor, Akku, Bedieneinheit, ABS, eShift, Kilometer
- **Akku** — Ladezustand, Gesundheit, Ladezyklen, Akku-Check mit Faustregeln, Reichweiten-Schätzung
- **Fahrdaten** — Fahrstatistik, Strecke und Energie je Fahrmodus, Verlauf über die Zeit (im Browser gespeichert)
- **Fehlerspeicher** — lesen und löschen (am Rad belegt für Motor, Bedieneinheit und Akku); jeder Code bekommt eine eigene Einordnung mit Bereich und allgemeinem Hinweis (z. B. „Akku – Temperatur“)
- **Fast Charger (BES2)** — ist ein Bosch Fast Charger angesteckt, wird er als eigenes Steuergerät mitgelesen: Produktcode, Hard-/Software-Version, Baudatum, abgegebene Lebenszeit-Energie und sein eigener Fehlerspeicher (gegen das Bosch-Tool an zwei Chargern bestätigt)

**🩺 Diagnose & Export**
- **Schnell-Scan** der bekannten Adressbereiche (Akku, Motor, Display, Connect …) in etwa einer Minute — liest jeden antwortenden Wert, ohne die ~30.000 Rausch-Adressen abzuklappern, damit das E-Bike nicht mitten im Scan nach ~10 Minuten abschaltet
- **Kompletter Scan** aller Adressen, wenn du wirklich alles willst
- **Abbruchsicher** — merkt sich den Fortschritt und macht nach einem Abbruch an der letzten Adresse weiter; eine Erinnerung hilft, das Rad wach zu halten
- **Text-Export** mit dem Fahrradmodell im Dateinamen; Seriennummern und unbekannte Werte werden geschwärzt (Allowlist-basiert, kein Roh-Hex)

**⚙️ Ändern (nur was der Hersteller freigibt)**
- Änderungen sind **flag-gesteuert, nicht pauschal gesperrt**: Wo das Hersteller-„änderbar"-Flag `true` meldet, funktioniert das Schreiben nachweislich (am Rad belegt: Licht geschrieben und zurückgelesen, Performance Line CX Gen5 / BDU3843 über IBD ohne Zertifikat). Gesperrt sind **einzelne** Felder (z. B. High-Power-Port, Geschwindigkeitsquelle), die dann nur angezeigt werden. Jede Einstellung wirkt erst, wenn du das E-Bike einmal aus- und wieder einschaltest.
- Licht, Service-Intervall, Startmodus, Display-Sprache, Einheiten, Uhrzeit, Schiebehilfe an/aus und Geschwindigkeit (2 km/h bis zur Herstellergrenze, Beta)
- **Schiebehilfe an/aus bei BES2 (Beta)** — nur an oder aus, eine einstellbare Geschwindigkeit gibt es dort nicht
- **Power Ports (Beta)** — Low/High Power Port an/aus, nur wenn der Hersteller es freigibt; gesperrte Ports werden nur angezeigt, nie geschrieben

**💾 Daten & Berichte**
- **Backup vor jeder Änderung** — als JSON-Datei plus Kopie im Browser (letzte 20); jederzeit wiederherstellbar
- **Vergleichen** zweier Stände (Backup oder Daten-Export)
- **PDF-Bericht** hell oder dunkel, in der gewählten Sprache — über „Drucken → Als PDF speichern“, ohne Zusatzbibliothek
- **Verschleiß-Tagebuch** für Teile und Wartung

**🌍 Plattform**
- **Ein Knopf zum Verbinden** — erkennt selbst, ob Smart System (BES3) oder BES2; Auswahl von Hand geht weiterhin
- **Zwei Designs** — klassisch oder „Studio“ (Beta) mit großem Radfoto; eigenes Foto und Punkte bleiben in deinem Browser
- **Demo-Modus** ohne Fahrrad — die ganze App inkl. Änderungen mit Rücklesen, beantwortet aus Demo-Daten
- **13 Sprachen** (de, en, cs, da, es, fi, fr, hu, it, nl, pl, pt, sv)

<a id="de-nicht-enthalten"></a>

### 🚫 Bewusst nicht enthalten

Tuning · Änderungen an Tempolimit oder Region · Umgehen von Lizenzen oder Händlerfreigaben.

<a id="de-benutzung"></a>

### 🚲 Benutzung

1. E-Bike einschalten, USB-**Daten**kabel an die Bedieneinheit und den PC.
2. Bosch-Software und andere SelfBike-Tabs schließen.
3. Seite öffnen, **Rad verbinden** antippen, das Gerät auswählen und den Hinweis bestätigen.

Kein Fahrrad zur Hand? **„Demo ohne Fahrrad ansehen“** klicken.

<a id="de-architektur"></a>

### 🧭 Architektur

```text
Browser (bike.selfcoder.de, Chrome/Edge)
┌─────────────────────────────────────────────────────────────┐
│ index.html              Startseite — System auswählen       │
│                                                             │
│ smart.html + app.js          Smart-System-App (BES3)        │
│  └ lib/messagebus · mcsp-usb · bike-reader · bike-writer    │
│ gen2-gen4.html + …-engine.js      BES2-App (Gen 2–4)        │
│  └ UDS über das Display-Gateway · eigene Fehlertexte (faults/) │
│ lib/demo-usb.js         gleiche Schnittstelle, Demo-Antworten │
└──────────────────────────────┬──────────────────────────────┘
                               │ WebUSB
                               ▼
   Bedieneinheit (Kiox, Nyon, Intuvia, Purion …) → E-Bike
```

Lesen ist für jede Adresse erlaubt; jedes **Schreiben** (nur Smart System) läuft durch **eine** Prüfstelle direkt vor dem Senden und lässt nur die Adressen und Nutzlasten aus `WRITE_RULES` zu.

<a id="de-schnellstart"></a>

### 🚀 Schnellstart

**[bike.selfcoder.de](https://bike.selfcoder.de)** in Chrome oder Edge öffnen → verbinden → fertig.

**Android-App:** [APK herunterladen](https://github.com/s3lfcod3r/SelfBike/releases/latest/download/SelfBike.apk) (auch oben auf der Startseite verlinkt). Sie zeigt dieselbe Webseite und bringt die USB-Verbindung für beide Systeme mit. Die meisten Handys brauchen einen USB-C-OTG-Adapter. Einmal mit Internet geöffnet, läuft das Smart System auch offline, und die App weist auf neue Versionen hin. Für das iPhone nicht verfügbar.

Selbst betreiben: reines HTML/JS, kein Build — WebUSB braucht `localhost` oder HTTPS, also den Ordner ausliefern:

```powershell
.\start-server.ps1
```

`http://localhost:8080` öffnen → SelfBike läuft lokal. Jeder andere statische Webserver geht auch (z. B. `python -m http.server 8080`).

<a id="de-sicherheit"></a>

### 🛡️ Sicherheit

- **Erst Backup** — vor jeder Änderung wird der komplette Lesestand gesichert
- **Vorschau** — du siehst jeden Wert vorher → nachher und bestätigst ihn
- **Schritt für Schritt mit Rücklesen** — vor jedem Schritt: gleiches Fahrrad, Wert unverändert seit dem Backup; nach jedem Schritt wird zurückgelesen, bei Abweichung Abbruch
- **Nie automatisch wiederholt**; eine unterbrochene Änderung wird gemerkt
- **Herstellerfreigabe** — nur Werte, die das Fahrrad als „änderbar“ meldet
- **Harte Grenzen** — Unterstützung nie über 25 km/h, kein Schreiben von Region/Tempolimit; der Fehlerspeicher wird nur für die von dir ausgewählten Einträge gelöscht, vorher wird ein lesbarer Stand gesichert
- **Kein Server, kein Konto** — Daten bleiben in deinem Browser (`localStorage` / IndexedDB); in Export und Scan werden Seriennummern und unbekannte Werte geschwärzt (Allowlist-basiert, kein Roh-Hex)
- Bosch-Fehlertexte werden **nicht mitgeliefert** — SelfBike zeigt stattdessen eine eigene Einordnung (Bereich + allgemeiner Hinweis)

Verlauf der Sicherheitsupdates → [CHANGELOG.md](CHANGELOG.md) (Einträge mit 🔒).

<a id="de-tech-stack"></a>

### 🧱 Tech-Stack

| Teil | Technik |
|---|---|
| Web | Reines HTML · CSS · JavaScript-Module (kein Build) · Self-Marken-Tokens · Orbitron und Geist (selbst gehostet) · Phosphor-Symbole |
| Fahrrad | WebUSB · MCSP-Transport · Bosch-Smart-System-MessageBus (Protobuf-artige Felder) |
| Speicher | `localStorage` · IndexedDB · JSON-Backups |
| Bericht | Druckfertiges HTML → PDF über den Browser |
| Deploy | GitHub Pages (`bike.selfcoder.de`) |

<a id="de-entwicklung"></a>

### 🛠️ Entwicklung

Kein Build, keine Abhängigkeiten — Dateien ändern und neu laden. Lokalen Server starten (WebUSB braucht `localhost` oder HTTPS):

```powershell
.\start-server.ps1
```

- `index.html` — die Startseite (System-Auswahl); die Apps sind `smart.html` und `gen2-gen4.html`, gemeinsame Logik liegt in `lib/` (ES-Module)
- `data/fault-texts.csv` — eigene Fehlertexte (`code;lang;title;hint`), werden automatisch geladen; selbst formulieren, keine Bosch-Texte kopieren
- `lib/i18n/<sprache>*.js` — Übersetzungen, Deutsch ist die Quelle; fehlende Texte fallen auf Deutsch zurück
- `smart.html` — Bosch-Smart-System-App (Gen5 / BES3)
- `gen2-gen4.html` — Bosch-BES2-App (Gen2–Gen4): Auslesen ist stabil, das Ändern von Einstellungen ist als **Beta** gekennzeichnet; das Löschen des Fehlerspeichers ist in die Fehler-Seite der App integriert (vorher wird ein lesbarer Export heruntergeladen). Eigene Fehlertexte liegen in `faults/` (Deutsch eingebettet, andere Sprachen bei Bedarf nachgeladen)
- Ohne Fahrrad: Demo-Modus (`lib/demo-usb.js` + `lib/demo-data.js`) fährt die ganze App samt Sicherheits-Guard

<a id="de-roadmap"></a>

### 🗺️ Roadmap

- [x] Motor, Akku, Bedieneinheit, ABS, eShift und Fahrdaten per WebUSB auslesen
- [x] Sichere Änderungen mit Backup, Vorschau und Rücklesen Schritt für Schritt
- [x] Fehlerspeicher (lesen & gezielt löschen), Diagnose Schnell-/Komplett-Scan, PDF-Bericht, Verlauf, Vergleich, Demo-Modus, 13 Sprachen
- [ ] Nächste Schritte — Wünsche gern über [Issues](https://github.com/s3lfcod3r/SelfBike/issues)

Marken gehören ihren Inhabern und werden nur genannt, um die Kompatibilität zu beschreiben.

<a id="de-unterstuetzen"></a>

### ☕ Unterstützen

SelfBike ist kostenlos. Wenn es dir hilft und du die Weiterentwicklung unterstützen möchtest:

[☕ SelfBike auf Ko-fi unterstützen](https://ko-fi.com/s3lfcod3r)

<p align="right"><a href="#-deutsch">⬆ nach oben</a></p>

---

## ☕ Support / Unterstützen

**🇬🇧** SelfBike is free and built in my spare time. If it helps you, a coffee keeps the next update coming. No pressure, a ⭐ on the repo helps too!

**🇩🇪** SelfBike ist kostenlos und entsteht in meiner Freizeit. Wenn es dir hilft, hält ein Kaffee das nächste Update am Laufen. Kein Muss, ein ⭐ auf dem Repo hilft auch!

<a href="https://ko-fi.com/s3lfcod3r"><img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="Support me on Ko-fi" /></a>

---

## ⚖️ Lizenz / License

**🇩🇪 Alle Rechte vorbehalten.** © 2026 s3lfcod3r / SelfCoder

Du darfst die Software **privat und nicht-kommerziell** benutzen.

**Ohne schriftliche Erlaubnis verboten:** kommerzielle Nutzung · Kopieren · Verändern · Weitergeben · Einbauen in eigene Projekte (auch Closed Source) · Verkaufen.

Komponenten Dritter (siehe [data/ATTRIBUTION.md](data/ATTRIBUTION.md)) bleiben unter ihren eigenen Lizenzen. Einzelne Adress-/Typangaben stammen aus [bosch-bes3-reader](https://github.com/rweijnen/bosch-bes3-reader) von Remko Weijnen (CC BY 4.0).

Details: [LICENSE](LICENSE)

**🇬🇧 All rights reserved.** © 2026 s3lfcod3r / SelfCoder

You may use the software **privately and non-commercially**.

**Not permitted without written permission:** commercial use · copying · modifying · redistributing · incorporating into other projects (including closed source) · selling.

Third-party components (see [data/ATTRIBUTION.md](data/ATTRIBUTION.md)) remain under their own licenses. Some address/type facts come from [bosch-bes3-reader](https://github.com/rweijnen/bosch-bes3-reader) by Remko Weijnen (CC BY 4.0).

Details: [LICENSE](LICENSE)

---

<div align="center">

**SelfBike** · part of the Self family · Teil der Self-Familie<br>
made with 🚲 for riders who like to look under the hood

</div>
