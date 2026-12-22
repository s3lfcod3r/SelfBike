// Yamaha-Testseite: Weg, Radliste und Quellen. Räder nur mit nachgelesenem Motor – nichts geraten.
import { starteSeite } from '../marken/seite.js';
import { SerielleLeitung } from '../marken/kern.js';
import { VERBINDUNG, YamahaLeser } from './protokoll.js';
import { BeispielRad } from './beispiel.js';

starteSeite({
  id: 'yamaha', name: 'Yamaha',
  wege: [{
    id: 'display-usb', schritte: ['y1', 'y2', 'y3'], verbindung: VERBINDUNG,
    moeglich: SerielleLeitung.moeglich,
    waehle: async () => new SerielleLeitung(await navigator.serial.requestPort()),
    beispiel: () => new BeispielRad(),
    leser: (...a) => new YamahaLeser(...a),
  }],
  raeder: [
    { stand: 'ok', nameKey: 'y_px' },
    { stand: 'offen', name: 'Haibike SDURO AllMtn 7.0, 8.0', motor: 'PW-X', jahr: '2017' },
    { stand: 'offen', name: 'Haibike SDURO FullSeven 7.0, HardSeven 7.0', motor: 'PW-X', jahr: '2017' },
    { stand: 'offen', name: 'Haibike SDURO NDURO 7.0, 8.0', motor: 'PW-X', jahr: '2017' },
    { stand: 'offen', name: 'Haibike SDURO AllMtn 5.0, 6.0', motor: 'PW', jahr: '2017' },
    { stand: 'offen', name: 'Haibike SDURO Trekking 5.0, Cross 4.0', motor: 'PW', jahr: '2017' },
    { stand: 'offen', name: 'Haibike SDURO FullSeven LT 8.0, 10.0', motor: 'PW-X', jahr: '2018' },
    { stand: 'offen', name: 'Haibike SDURO FullSeven LT 4.0, 5.0, 6.0', motor: 'PW-SE', jahr: '2018' },
    { stand: 'nein', name: 'Giant, Liv (SyncDrive)', infoKey: 'y_giant' },
  ],
  geht: ['y_ja1', 'y_ja2', 'y_ja3', 'y_ja4'],
  gehtNicht: ['y_no1', 'y_no2', 'y_no3', 'y_no4', 'no_schreib'],
  quellen: [
    ['jagheterfredrik/yamaha-ebike-diag (MIT)', 'https://github.com/jagheterfredrik/yamaha-ebike-diag'],
    ['Yamaha X3W-F819D-E0', 'https://cdn2.yamaha-motor.eu/prod/owner-manuals/eBikes/X3W-F819D-E0.pdf'],
    ['Yamaha X94 Service Manual', 'https://sklepebike.pl/public/assets/Yamaha_X94_instrukcja_serwiowap.pdf'],
    ['EMTB Forums: Yamaha e-Bike diagnostic software Ver.2', 'https://www.emtbforums.com/threads/yamaha-e-bike-diagnostic-software-ver-2.23857/'],
    ['Haibike 2017', 'https://www.fullycharged.com/the-haibike-2017-uk-range/'],
    ['Haibike 2018', 'https://ebike-mtb.com/en/haibike-e-mtb-line-up-2018/5/'],
  ],
});
