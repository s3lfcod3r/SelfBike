// Hinweis-Fenster vor dem Verbinden: PC am einfachsten, Handy braucht OTG-Adapter,
// immer ein echtes Datenkabel. Einmalig mit „nicht mehr anzeigen". Erscheint VOR dem
// Rechtshinweis, in BES3 (app.js) und BES2 (gen2-gen4.js). Texte & Links wie im
// APK-Guide (chooser.js) – nur Beispiele, keine Affiliate-Links.
import { detectLang } from './i18n.js';

const OFF = 'selfbike-connhint-off';
const SHOP = {
  otg: 'https://www.amazon.de/dp/B0872VN39L',
  bes2: 'https://www.amazon.de/dp/B08HSBZW75',
  bes3: 'https://www.amazon.de/dp/B07DD5YHMH',
};

const T = {
  de: { title:"So klappt die Verbindung", sub:"Kurz checken, bevor's losgeht", easiest:"Am einfachsten",
    pcTitle:"Am PC oder Laptop", pcText:"Chrome oder Edge, Kabel direkt einstecken. Wird zuverlässig erkannt.",
    phoneTitle:"Am Android-Handy", phoneText:"Die meisten Handys erkennen das Rad nur mit einem OTG-Adapter (USB-C-Stecker auf USB-A-Buchse). Daran kommt das Kabel, das zu deinem Rad passt. Beispiele bei Amazon:",
    otg:"OTG-Adapter USB-C auf USB-A (für beide Systeme)", bes2:"Kabel USB-A auf Micro-USB für BES2 (Kiox, Nyon, Intuvia)", bes3:"Kabel USB-A auf USB-C für das Smart System (BES3)",
    warn:"Wichtig: ein echtes Datenkabel, kein reines Ladekabel.", go:"Alles klar – verbinden", dontShow:"Nicht mehr anzeigen", help:"Hilfe & FAQ" },
  en: { title:"This is how to connect", sub:"A quick check before you start", easiest:"Easiest",
    pcTitle:"On a PC or laptop", pcText:"Chrome or Edge, plug the cable in directly. Detected reliably.",
    phoneTitle:"On an Android phone", phoneText:"Most phones only detect the bike with an OTG adapter (USB-C plug to USB-A socket). The cable that fits your bike goes into it. Examples on Amazon:",
    otg:"OTG adapter USB-C to USB-A (for both systems)", bes2:"Cable USB-A to Micro-USB for BES2 (Kiox, Nyon, Intuvia)", bes3:"Cable USB-A to USB-C for the Smart System (BES3)",
    warn:"Important: a real data cable, not a charge-only one.", go:"Got it – connect", dontShow:"Don't show again", help:"Help & FAQ" },
  fr: { title:"Comment établir la connexion", sub:"Un petit check avant de commencer", easiest:"Le plus simple",
    pcTitle:"Sur PC ou portable", pcText:"Chrome ou Edge, branche le câble directement. Reconnu de façon fiable.",
    phoneTitle:"Sur téléphone Android", phoneText:"La plupart des téléphones ne détectent le vélo qu’avec un adaptateur OTG (fiche USB-C vers prise USB-A). On y branche le câble adapté à ton vélo. Exemples sur Amazon :",
    otg:"Adaptateur OTG USB-C vers USB-A (pour les deux systèmes)", bes2:"Câble USB-A vers Micro-USB pour BES2 (Kiox, Nyon, Intuvia)", bes3:"Câble USB-A vers USB-C pour le Smart System (BES3)",
    warn:"Important : un vrai câble de données, pas un simple câble de charge.", go:"C'est bon – connecter", dontShow:"Ne plus afficher", help:"Aide & FAQ" },
  it: { title:"Come stabilire la connessione", sub:"Un controllo veloce prima di iniziare", easiest:"Più semplice",
    pcTitle:"Su PC o laptop", pcText:"Chrome o Edge, collega il cavo direttamente. Riconosciuto in modo affidabile.",
    phoneTitle:"Su telefono Android", phoneText:"La maggior parte dei telefoni riconosce la bici solo con un adattatore OTG (spina USB-C su presa USB-A). Lì si collega il cavo adatto alla tua bici. Esempi su Amazon:",
    otg:"Adattatore OTG USB-C su USB-A (per entrambi i sistemi)", bes2:"Cavo USB-A su Micro-USB per BES2 (Kiox, Nyon, Intuvia)", bes3:"Cavo USB-A su USB-C per lo Smart System (BES3)",
    warn:"Importante: un vero cavo dati, non solo di ricarica.", go:"Tutto chiaro – connetti", dontShow:"Non mostrare più", help:"Aiuto & FAQ" },
  es: { title:"Así se conecta", sub:"Una comprobación rápida antes de empezar", easiest:"Lo más fácil",
    pcTitle:"En PC o portátil", pcText:"Chrome o Edge, conecta el cable directamente. Se detecta de forma fiable.",
    phoneTitle:"En móvil Android", phoneText:"La mayoría de los móviles solo detectan la bici con un adaptador OTG (clavija USB-C a toma USB-A). Ahí va el cable que corresponde a tu bici. Ejemplos en Amazon:",
    otg:"Adaptador OTG USB-C a USB-A (para ambos sistemas)", bes2:"Cable USB-A a Micro-USB para BES2 (Kiox, Nyon, Intuvia)", bes3:"Cable USB-A a USB-C para el Smart System (BES3)",
    warn:"Importante: un cable de datos de verdad, no solo de carga.", go:"Entendido – conectar", dontShow:"No volver a mostrar", help:"Ayuda & FAQ" },
  pt: { title:"Como estabelecer a ligação", sub:"Uma verificação rápida antes de começar", easiest:"Mais fácil",
    pcTitle:"Em PC ou portátil", pcText:"Chrome ou Edge, liga o cabo diretamente. Detetado de forma fiável.",
    phoneTitle:"Em telemóvel Android", phoneText:"A maioria dos telemóveis só deteta a bicicleta com um adaptador OTG (ficha USB-C para tomada USB-A). Nele liga-se o cabo adequado à tua bicicleta. Exemplos na Amazon:",
    otg:"Adaptador OTG USB-C para USB-A (para ambos os sistemas)", bes2:"Cabo USB-A para Micro-USB para BES2 (Kiox, Nyon, Intuvia)", bes3:"Cabo USB-A para USB-C para o Smart System (BES3)",
    warn:"Importante: um cabo de dados a sério, não só de carga.", go:"Entendido – ligar", dontShow:"Não mostrar de novo", help:"Ajuda & FAQ" },
  nl: { title:"Zo maak je verbinding", sub:"Even checken voor je begint", easiest:"Het makkelijkst",
    pcTitle:"Op pc of laptop", pcText:"Chrome of Edge, kabel direct insteken. Wordt betrouwbaar herkend.",
    phoneTitle:"Op een Android-telefoon", phoneText:"De meeste telefoons herkennen de fiets alleen met een OTG-adapter (USB-C-stekker naar USB-A-bus). Daarin komt de kabel die bij je fiets past. Voorbeelden bij Amazon:",
    otg:"OTG-adapter USB-C naar USB-A (voor beide systemen)", bes2:"Kabel USB-A naar Micro-USB voor BES2 (Kiox, Nyon, Intuvia)", bes3:"Kabel USB-A naar USB-C voor het Smart System (BES3)",
    warn:"Belangrijk: een echte datakabel, geen oplaadkabel.", go:"Duidelijk – verbinden", dontShow:"Niet meer tonen", help:"Help & FAQ" },
  pl: { title:"Tak nawiążesz połączenie", sub:"Szybki sprawdzian, zanim zaczniesz", easiest:"Najprościej",
    pcTitle:"Na PC lub laptopie", pcText:"Chrome lub Edge, podłącz kabel bezpośrednio. Wykrywane niezawodnie.",
    phoneTitle:"Na telefonie z Androidem", phoneText:"Większość telefonów wykrywa rower tylko z adapterem OTG (wtyk USB-C na gniazdo USB-A). Do niego podłączasz kabel pasujący do roweru. Przykłady na Amazonie:",
    otg:"Adapter OTG USB-C na USB-A (dla obu systemów)", bes2:"Kabel USB-A na Micro-USB dla BES2 (Kiox, Nyon, Intuvia)", bes3:"Kabel USB-A na USB-C dla Smart System (BES3)",
    warn:"Ważne: prawdziwy kabel do danych, nie tylko do ładowania.", go:"Jasne – połącz", dontShow:"Nie pokazuj ponownie", help:"Pomoc & FAQ" },
  cs: { title:"Takto se připojíš", sub:"Rychlá kontrola, než začneš", easiest:"Nejsnazší",
    pcTitle:"Na PC nebo notebooku", pcText:"Chrome nebo Edge, zapoj kabel přímo. Spolehlivě rozpoznáno.",
    phoneTitle:"Na telefonu s Androidem", phoneText:"Většina telefonů rozpozná kolo jen s OTG adaptérem (konektor USB-C na zásuvku USB-A). Do něj se zapojí kabel, který pasuje ke tvému kolu. Příklady na Amazonu:",
    otg:"OTG adaptér USB-C na USB-A (pro oba systémy)", bes2:"Kabel USB-A na Micro-USB pro BES2 (Kiox, Nyon, Intuvia)", bes3:"Kabel USB-A na USB-C pro Smart System (BES3)",
    warn:"Důležité: opravdový datový kabel, ne jen nabíjecí.", go:"Jasné – připojit", dontShow:"Příště nezobrazovat", help:"Nápověda & FAQ" },
  da: { title:"Sådan opretter du forbindelse", sub:"Et hurtigt tjek, før du går i gang", easiest:"Nemmest",
    pcTitle:"På pc eller laptop", pcText:"Chrome eller Edge, sæt kablet direkte i. Genkendes pålideligt.",
    phoneTitle:"På en Android-telefon", phoneText:"De fleste telefoner genkender kun cyklen med en OTG-adapter (USB-C-stik til USB-A-bøsning). I den sætter du kablet, der passer til din cykel. Eksempler på Amazon:",
    otg:"OTG-adapter USB-C til USB-A (til begge systemer)", bes2:"Kabel USB-A til Micro-USB til BES2 (Kiox, Nyon, Intuvia)", bes3:"Kabel USB-A til USB-C til Smart System (BES3)",
    warn:"Vigtigt: et rigtigt datakabel, ikke kun et ladekabel.", go:"Forstået – forbind", dontShow:"Vis ikke igen", help:"Hjælp & FAQ" },
  sv: { title:"Så här ansluter du", sub:"En snabb koll innan du börjar", easiest:"Enklast",
    pcTitle:"På dator eller laptop", pcText:"Chrome eller Edge, anslut kabeln direkt. Känns igen tillförlitligt.",
    phoneTitle:"På en Android-telefon", phoneText:"De flesta telefoner känner bara igen cykeln med en OTG-adapter (USB-C-kontakt till USB-A-uttag). I den sätter du kabeln som passar din cykel. Exempel på Amazon:",
    otg:"OTG-adapter USB-C till USB-A (för båda systemen)", bes2:"Kabel USB-A till Micro-USB för BES2 (Kiox, Nyon, Intuvia)", bes3:"Kabel USB-A till USB-C för Smart System (BES3)",
    warn:"Viktigt: en riktig datakabel, inte bara en laddkabel.", go:"Okej – anslut", dontShow:"Visa inte igen", help:"Hjälp & FAQ" },
  fi: { title:"Näin muodostat yhteyden", sub:"Pikatarkistus ennen aloitusta", easiest:"Helpoin",
    pcTitle:"Tietokoneella tai läppärillä", pcText:"Chrome tai Edge, kytke kaapeli suoraan. Tunnistetaan luotettavasti.",
    phoneTitle:"Android-puhelimella", phoneText:"Useimmat puhelimet tunnistavat pyörän vain OTG-sovittimella (USB-C-pistoke USB-A-liitäntään). Siihen kytketään pyörääsi sopiva kaapeli. Esimerkkejä Amazonissa:",
    otg:"OTG-sovitin USB-C – USB-A (molemmille järjestelmille)", bes2:"Kaapeli USB-A – Micro-USB BES2:lle (Kiox, Nyon, Intuvia)", bes3:"Kaapeli USB-A – USB-C Smart Systemille (BES3)",
    warn:"Tärkeää: oikea datakaapeli, ei pelkkä latauskaapeli.", go:"Selvä – yhdistä", dontShow:"Älä näytä uudelleen", help:"Ohje & FAQ" },
  hu: { title:"Így hozod létre a kapcsolatot", sub:"Egy gyors ellenőrzés, mielőtt kezded", easiest:"Legegyszerűbb",
    pcTitle:"PC-n vagy laptopon", pcText:"Chrome vagy Edge, dugd be közvetlenül a kábelt. Megbízhatóan felismeri.",
    phoneTitle:"Android-telefonon", phoneText:"A legtöbb telefon csak OTG-adapterrel (USB-C csatlakozó USB-A aljzatra) ismeri fel a kerékpárt. Ebbe jön a kerékpárodhoz illő kábel. Példák az Amazonon:",
    otg:"OTG-adapter USB-C – USB-A (mindkét rendszerhez)", bes2:"Kábel USB-A – Micro-USB a BES2-höz (Kiox, Nyon, Intuvia)", bes3:"Kábel USB-A – USB-C a Smart Systemhez (BES3)",
    warn:"Fontos: valódi adatkábel, ne csak töltőkábel.", go:"Rendben – csatlakozás", dontShow:"Ne jelenjen meg újra", help:"Súgó és GYIK" },
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const SVG_LAPTOP = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M2 20h20"/></svg>';
const SVG_PHONE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/></svg>';
const SVG_WARN = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.01"/></svg>';
const SVG_LINK = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="M7 17L17 7M17 7H8M17 7v9"/></svg>';

function pickLang() {
  try { const s = localStorage.getItem('selfbike-lang'); if (s && T[s]) return s; } catch (e) {}
  const d = detectLang();
  return T[d] ? d : 'en';
}

// Zeigt den Hinweis einmalig. onContinue() läuft beim Fortfahren (dann folgt der Rechtshinweis).
export function showConnectHint(onContinue) {
  let off = false;
  try { off = localStorage.getItem(OFF) === '1'; } catch (e) {}
  if (off || document.getElementById('connHint')) { onContinue(); return; }
  const x = T[pickLang()];
  const row = (label, url) => `<a href="${esc(url)}" target="_blank" rel="noopener" style="display:flex;align-items:center;gap:8px;padding:7px 9px;background:var(--self-bg-3);border-radius:9px;text-decoration:none;color:var(--self-teal-bright);font-size:12px;line-height:1.35">${SVG_LINK}<span>${esc(label)}</span></a>`;

  const ov = document.createElement('div');
  ov.id = 'connHint';
  ov.style.cssText = 'position:fixed;inset:0;z-index:2000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px';
  ov.innerHTML = `
  <div role="dialog" aria-modal="true" style="width:100%;max-width:380px;max-height:92vh;overflow:auto;background:var(--self-bg-0);border:1px solid var(--self-line-strong);border-radius:18px">
    <div style="padding:18px 18px 4px;text-align:center">
      <div style="color:var(--self-text);font-size:18px;font-weight:600">${esc(x.title)}</div>
      <div style="color:var(--self-text-3);font-size:13px;margin-top:3px">${esc(x.sub)}</div>
    </div>
    <div style="padding:12px 16px 4px;display:flex;flex-direction:column;gap:10px">
      <div style="position:relative;background:var(--self-bg-2);border:1.5px solid var(--self-teal);border-radius:12px;padding:12px 13px;display:flex;gap:11px">
        <div style="position:absolute;top:-9px;left:13px;background:var(--self-teal);color:#04130f;font-size:11px;font-weight:600;padding:2px 9px;border-radius:6px">${esc(x.easiest)}</div>
        <span style="color:var(--self-teal-bright);flex:none;margin-top:1px">${SVG_LAPTOP}</span>
        <div><div style="color:var(--self-text);font-size:14px;font-weight:600">${esc(x.pcTitle)}</div><div style="color:var(--self-text-2);font-size:12.5px;line-height:1.45;margin-top:2px">${esc(x.pcText)}</div></div>
      </div>
      <div style="background:var(--self-bg-2);border:1px solid var(--self-line);border-radius:12px;padding:12px 13px">
        <div style="display:flex;gap:11px"><span style="color:var(--self-text-3);flex:none;margin-top:1px">${SVG_PHONE}</span>
        <div><div style="color:var(--self-text);font-size:14px;font-weight:600">${esc(x.phoneTitle)}</div><div style="color:var(--self-text-2);font-size:12.5px;line-height:1.45;margin-top:2px">${esc(x.phoneText)}</div></div></div>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:9px">${row(x.otg, SHOP.otg)}${row(x.bes2, SHOP.bes2)}${row(x.bes3, SHOP.bes3)}</div>
      </div>
      <div style="background:#1a1708;border:1px solid rgba(229,163,59,.35);border-radius:12px;padding:11px 13px;display:flex;gap:10px">
        <span style="color:var(--self-yellow);flex:none;margin-top:1px">${SVG_WARN}</span>
        <div style="color:#d7cfb9;font-size:12.5px;line-height:1.45">${esc(x.warn)}</div>
      </div>
    </div>
    <div style="padding:14px 16px 16px">
      <button type="button" data-go style="display:block;width:100%;background:var(--self-teal);color:#fff;font-size:17px;font-weight:600;text-align:center;padding:14px;border:0;border-radius:13px;cursor:pointer">${esc(x.go)}</button>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:12px">
        <label style="display:flex;align-items:center;gap:7px;color:var(--self-text-3);font-size:12.5px;cursor:pointer"><input type="checkbox" id="connHintDont" checked style="width:15px;height:15px;accent-color:var(--self-teal)">${esc(x.dontShow)}</label>
        <a href="hilfe.html" style="color:var(--self-teal-bright);font-size:12.5px;text-decoration:none">${esc(x.help)}</a>
      </div>
    </div>
  </div>`;

  document.body.appendChild(ov);
  const close = () => { try { ov.remove(); } catch (e) {} };
  ov.querySelector('[data-go]').onclick = () => {
    if (document.getElementById('connHintDont')?.checked) { try { localStorage.setItem(OFF, '1'); } catch (e) {} }
    close();
    onContinue();
  };
  // Klick auf den abgedunkelten Rand bricht ab (verbindet nicht).
  ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
}
