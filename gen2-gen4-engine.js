'use strict';
/* SelfBike · BES2 (Gen2–4) Diagnose (öffentlich).
   Liest Motor/Akku/Display über WebHID aus. Freischalt-Schlüssel UND die ODX-Decode-Tabelle
   liegen geschützt in Cloudflare-Workern — der Browser schickt nur Seed bzw. Rohbytes hin und
   bekommt den Key bzw. die fertigen Klartext-Werte zurück. Kein Schlüssel, keine Tabelle im Code. */

const VID = 0x108c, PID = 0x193;
// SF_MAX = max. Nutzbytes in einem ISO-TP-Einzelrahmen. MUSS 7 sein: ein CAN-Einzelrahmen fasst
// 1 PCI-Byte + 7 Datenbytes. Längere PDUs (8+ B, z. B. Service-Writes 2e 02 4d… = 10 B oder die
// Service-Routine 31 01 03 61… = 11 B) MÜSSEN über FirstFrame+ConsecutiveFrame laufen (siehe sendPdu),
// sonst sendet der Browser einen ungültigen Überlang-Einzelrahmen, den kein Motor quittiert → Timeout.
const SF_MAX = 7, FF_MAX = 6, CF_MAX = 7, KSTORE = 'bes2.slots';
const T = { SESSION_GAP:25, CONTEXT_GAP:20, KEY_GAP:15, DID_GAP:28, RESPONSE_TIMEOUT:1500,
            PENDING_EXTEND:40000, KEEPALIVE:1500, FC_TIMEOUT:1500, LOCKOUT:12000, DTC_TIMEOUT:3000 };
const SID_REPLY = {0x10:0x50,0x11:0x51,0x14:0x54,0x19:0x59,0x22:0x62,0x27:0x67,0x28:0x68,0x2e:0x6e,0x31:0x71,0x3e:0x7e};

// Schlüssel UND Decode-Tabelle liegen NICHT im Browser/Repo — sie kommen von geschützten Cloudflare-Workern.
const KEY_WORKER = 'https://bike-key.s3lfcod3r.workers.dev';
const DECODE_WORKER = 'https://bike-decode.s3lfcod3r.workers.dev';

const TARGETS = [
  { key:'M', id:'motor', name:'Motor', tx:0x20, rx:0x21, slot:0, kontext:[0x22,0x05,0x01], shortKey:false,
    routines:[[3,0x60,0],[3,0x60,1],[3,0x60,2],[3,0x60,3],[3,0x60,4],[3,0x60,5],[3,0x60,6],[3,0x60,7],[3,0x60,8],[3,0x60,9]],
    dids:[[1,3],[1,4],[1,5],[1,6],[1,0x13],[1,0x25],[1,0x43],[1,0x49],[1,0x4a],[1,0x4b],[1,0x4c],[1,0x4f],[1,0x50],[1,0x57],[1,0x58],[1,0x59],[1,0x67],[1,0x6b],[1,0x6c],[1,0x70],[1,0x72],[1,0x73],[1,0x74],[1,0x80],[1,0x81],[1,0x82],[1,0x85],[2,0x10],[2,0x11],[2,0x14],[2,0x16],[2,0x17],[2,0x18],[2,0x19],[2,0x20],[2,0x21],[2,0x24],[2,0x25],[2,0x26],[2,0x27],[2,0x28],[2,0x29],[2,0x2a],[2,0x2b],[2,0x2d],[2,0x40],[2,0x41],[2,0x42],[2,0x43],[2,0x44],[2,0x45],[2,0x46],[2,0x47],[2,0x48],[2,0x49],[2,0x4a],[2,0x4b],[2,0x4c],[2,0x4d],[2,0x51],[2,0x65],[2,0x67],[2,0x68],[2,0x72],[2,0x74],[2,0x80],[1,0x60],[1,0x61],[1,0x62],[1,0x63],[1,0x6a],[1,0x6d],[1,0xa0],[2,0x66],[5,1],[0x11,0x72],[0x5b,0x7c],[0xde,0x82],[0xde,0x95]] },
  { key:'A', id:'akku', name:'Akku', tx:0x22, rx:0x23, slot:1, kontext:[0x22,0x05,0x01], shortKey:false,
    routines:[],
    dids:[[1,3],[1,4],[1,5],[1,6],[1,0x20],[1,0x21],[1,0x22],[1,0xa4],[1,0x50],[2,0x22],[2,0x24],[2,0x2e],[2,0x2f],[2,0x36],[2,0x64],[2,0x73],[2,0xa0],[3,0x12],[3,0x13],[3,0x18],[3,0x19],[4,0x13],[4,0x33],[4,0x50],[4,0x15],[5,1],[5,0x10],[6,0x10],[6,0],[7,0xa1],[7,0xa0],[0xda,0x10],[0xda,0x15],[0xda,0x16],[3,0x70],[2,0x1c],[2,0x27],[2,0x26],[2,0x39],[2,0x50],[2,0x7c],[2,0x82],[3,0x11],[3,0x14],[3,0x16],[3,0x17],[0x42,1],[0x5b,0x7c],[0xde,0x82],[0xde,0x95]] },
  { key:'D', id:'display', name:'Display', tx:0x3a, rx:0x3d, slot:5, kontext:null, shortKey:false, soft:true, routines:[],
    dids:[[0,4],[2,0x20],[2,0x21],[2,0x22],[2,0x30],[2,0x31],[2,0x32],[2,0x3a],[2,0x42],[2,0x43],[2,0x45],[2,0x52],[2,0x53],[2,0x60],[2,0x70],[2,0x71],[2,0x72],[2,0x88],[0x5b,0x7c],[0xde,0x95]] },
  // Fast Charger (BCS, Adresse aus Bosch-ODX: tx 0x6E / rx 0x6F). Optional: nur vorhanden, wenn der
  // Charger angesteckt ist — antwortet er nicht, wird das Ziel sauber übersprungen. Keine Freischaltung
  // nötig (slot:null → kein SecurityAccess). Dekodierung lokal in decodeCharger().
  { key:'C', id:'charger', name:'Fast Charger', tx:0x6e, rx:0x6f, slot:null, kontext:null, shortKey:false, optional:true, routines:[],
    dids:[[1,3],[1,4],[1,7],[1,0x20],[1,0x22],[1,0x23],[0x44,0x20],[0x5b,0x7c]] },
];
// Zweiter Akku (DualBattery): eigener Knoten tx 0x24 / rx 0x25, gleiche Freischaltung (Akku-Key, Slot 1) und
// dieselben DIDs wie Akku 1. Optional → bei Einzelakku-Rädern antwortet 0x25 nicht und wird sauber übersprungen.
// Bewiesen an Jörgs Delite DualAkku (0x25 per SecurityAccess freigeschaltet + ausgelesen, 21.11.2026).
{ const A1=TARGETS.find((t)=>t.key==='A');
  if(A1) TARGETS.push({ key:'A2', id:'akku2', name:'Akku 2', tx:0x24, rx:0x25, slot:1, kontext:A1.kontext, shortKey:false, optional:true, routines:[], dids:A1.dids }); }

/* ---------- Schlüssel über den geschützten Worker (Keys bleiben serverseitig) ---------- */
const toHexStr=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join('');
async function keyFor(slot,seed){
  const r=await fetch(KEY_WORKER,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slot,seed:toHexStr(seed)})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok||!j.key)throw new Error('Schlüssel-Dienst: '+(j.error||('HTTP '+r.status)));
  return fromHex(j.key);
}
async function keyServiceOk(){
  try{ const r=await fetch(KEY_WORKER,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slot:5,seed:'06B4C94ECAE6C689540EE03D705C17BF'})}); const j=await r.json(); return j.key==='966F1978E3180DEBF576F9441C467F68'; }catch(e){ return false; }
}

/* ---------- Helfer ---------- */
const hex=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join(' ');
const pad=b=>b.toString(16).padStart(2,'0').toUpperCase();
const fromHex=s=>Uint8Array.from(s.replace(/\s/g,'').match(/../g).map(h=>parseInt(h,16)));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const concat=list=>{const n=list.reduce((a,x)=>a+x.length,0),o=new Uint8Array(n);let f=0;for(const a of list){o.set(a,f);f+=a.length;}return o;};
const asciiOf=b=>[...b].filter(x=>x>=0x20&&x<0x7f).map(x=>String.fromCharCode(x)).join('').trim();
const beInt=seg=>{let n=0;for(const b of seg)n=n*256+b;return n;};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- Zustand + Log ---------- */
let device=null, busy=0, pending=null, fcWait=null, sendingMF=false, DTC_CACHE=null;
let PROG={t:0,d:0};
const SEEDS=[]; // nicht-standardmäßige SecurityAccess-Seeds (z. B. Nyon 4 Byte) fürs Protokoll
const assembly=new Map();
let logEl=null;
let DEEP=false; // Vollscan: nach der festen Liste zusätzlich die DID-Bereiche je Steuergerät abfahren
let SNIFF=null; // Akku-2-Suche: wenn gesetzt (Array), werden ALLE Antwort-Frames (src+Nutzbytes) mitgeschrieben,
                // unabhängig von pending — so sehen wir auch Antworten von unbekannten Adressen (zweiter Akku-Knoten).
function log(msg,cls){ if(!logEl)return; const d=document.createElement('div'); if(cls)d.className=cls; d.textContent=new Date().toLocaleTimeString()+'  '+msg; logEl.appendChild(d); logEl.scrollTop=logEl.scrollHeight; }
function setStatus(text,state){ const dot=el('dot'),st=el('statustext'); if(st)st.textContent=text; if(dot)dot.className='dot'+(state?' '+state:''); }

/* ---------- Transport (identisch zur geprüften unlock.js) ---------- */
function frame(dst,payload){const f=new Uint8Array(64);f[0]=1;f[1]=0;f[2]=dst;f[3]=8;f.set(payload,4);return f;}
function buiFrame(dst,pdu){const f=new Uint8Array(64);f[0]=1;f[1]=0;f[2]=dst;f[3]=pdu.length<=SF_MAX?8:0x13;f[4]=pdu.length&0xff;f.set(pdu,5);return f;}
async function rawWrite(f){log('TX '+hex(f.subarray(2,5+f[4])),'tx');await device.sendReport(0,f);}
function waitFc(t,ms){return new Promise((res,rej)=>{const tm=setTimeout(()=>{fcWait=null;rej(new Error('kein Flow Control'));},ms);fcWait={rx:t.rx,done:fc=>{clearTimeout(tm);fcWait=null;res(fc);}};});}
async function sendPdu(t,pdu){
  if(!device)throw new Error('kein Gerät');
  if(t.rx===0x3d)return rawWrite(buiFrame(t.tx,pdu));
  if(pdu.length<=SF_MAX)return rawWrite(frame(t.tx,concat([Uint8Array.of(pdu.length),pdu])));
  sendingMF=true;
  try{
    const head=Uint8Array.of(0x10|((pdu.length>>8)&0x0f),pdu.length&0xff);
    await rawWrite(frame(t.tx,concat([head,pdu.subarray(0,FF_MAX)])));
    const fc=await waitFc(t,T.FC_TIMEOUT); const stmin=Math.max(fc.stmin||20,10);
    let off=FF_MAX,seq=1;
    while(off<pdu.length){const ch=pdu.subarray(off,off+CF_MAX);await rawWrite(frame(t.tx,concat([Uint8Array.of(0x20|(seq++&0x0f)),ch])));off+=ch.length;if(off<pdu.length)await sleep(stmin);}
  } finally { sendingMF=false; }
}
function request(t,pdu,ms){return new Promise((res,rej)=>{const sid=pdu[0];const tm=setTimeout(()=>{pending=null;try{assembly.clear();}catch(_){}rej(new Error('Timeout'));},ms||T.RESPONSE_TIMEOUT);pending={rx:t.rx,sid,want:SID_REPLY[sid]||0,timer:tm,resolve:d=>{clearTimeout(tm);pending=null;res(d);},reject:e=>{clearTimeout(tm);pending=null;try{assembly.clear();}catch(_){}rej(e);},rearm:()=>{clearTimeout(pending.timer);pending.timer=setTimeout(()=>{pending=null;try{assembly.clear();}catch(_){}rej(new Error('Timeout'));},T.PENDING_EXTEND);}};sendPdu(t,pdu).catch(e=>{if(pending)pending.reject(e);});});}
function deliver(d){if(pending)pending.resolve(d);}
function onReport(ev){
  if(ev.reportId!==0)return;
  const d=new Uint8Array(ev.data.buffer,ev.data.byteOffset,ev.data.byteLength);
  if(d.length>=4&&d[0]===0&&d[1]===1){log('Handshake quittiert','ok');return;}
  if(d.length<5)return;
  const src=d[2],hdr=d[4];
  if(src===0x3d){const len=d[4],data=d.slice(5,5+len);if(!data.length)return;if(SNIFF)SNIFF.push({src,bytes:[...data]});log('RX 3d '+hex(data),'rx');handlePdu(src,data);return;}
  if((hdr&0xf0)===0x30){const fc={bs:d[5],stmin:d[6]};if(fcWait&&fcWait.rx===src)fcWait.done(fc);return;}
  if((hdr&0xf0)===0x10){const total=((hdr&0x0f)<<8)|d[5];const first=d.slice(6,6+FF_MAX);assembly.set(src,{buf:[...first],total});rawWrite(frame(src-1,Uint8Array.of(0x30,0,0))).catch(()=>{});return;}
  if((hdr&0xf0)===0x20){const a=assembly.get(src);if(!a)return;const take=Math.min(CF_MAX,a.total-a.buf.length);for(let i=0;i<take;i++)a.buf.push(d[5+i]);if(a.buf.length>=a.total){assembly.delete(src);handlePdu(src,Uint8Array.from(a.buf));}return;}
  const data=d.slice(5,5+hdr);if(!data.length)return;if(SNIFF)SNIFF.push({src,bytes:[...data]});log('RX '+hex(data),'rx');handlePdu(src,data);
}
function handlePdu(src,pdu){
  if(!pending)return;
  if(src!==pending.rx)return;
  if(pdu.length===2&&pdu[0]===0x7e)return;
  if(pdu[0]===0x7f){if(pdu[2]===0x78){pending.rearm();return;}deliver(pdu);return;}
  if(pending.want&&pdu[0]!==pending.want)return;
  deliver(pdu);
}
async function hello(){const f=new Uint8Array(64);f[2]=1;f[3]=1;log('Handshake gesendet','lock');await device.sendReport(0,f);await sleep(500);}
let tick=null;
// Dauerhaftes TesterPresent (3E 80, suppressPositiveResponse → das Steuergerät antwortet NICHT), damit das
// Rad die GANZE Sitzung im Diagnosemodus bleibt – so macht es auch das Bosch-Tool (FunctionalTesterPresentTask).
// Ohne das lief die Session in den Lücken (Charger-Probe, langsame Nachbau-Akkus) aus, das Rad fiel in den
// Normalbetrieb (Licht an) und der Fehlerspeicher (19 02, mehrteilige Antwort) brach weg → Timeout.
// Läuft AUCH während des Auslesens, aber nie mitten in einen Mehrfachrahmen-Versand (sendingMF/fcWait),
// nie während eine Mehrfach-Antwort einläuft (assembly), und nicht an den Knoten, dessen Antwort wir gerade
// erwarten (pending.rx) – so kann das TesterPresent kein laufendes Request/Response stören.
async function sendTP(t){ try{ if(device) await device.sendReport(0,frame(t.tx,Uint8Array.of(0x02,0x3e,0x80))); }catch(_){ } }
function attach(){device.addEventListener('inputreport',onReport);tick=setInterval(()=>{ if(!device||sendingMF||fcWait||assembly.size>0)return; for(const t of TARGETS){ if(pending&&t.rx===pending.rx)continue; sendTP(t); } },T.KEEPALIVE);}
async function pause(ms){busy--;await sleep(ms);busy++;}
async function checkBus(){let n=0;for(const t of TARGETS){try{const r=await request(t,Uint8Array.of(0x10,3),1200);if(r[0]===0x50){n++;log(t.name+': 50 03','ok');}else log(t.name+': '+hex(r),'warn');}catch(e){log(t.name+': '+e.message,'no');}await sleep(300);}return n;}
async function openSession(t){const r=await request(t,Uint8Array.of(0x10,3));if(r[0]!==0x50)throw new Error('Sitzung 03 abgelehnt');await sleep(T.SESSION_GAP);}
async function precheck(t){if(!t.kontext)return;await sleep(T.CONTEXT_GAP);const r=await request(t,Uint8Array.from(t.kontext));if(r[0]!==0x62)throw new Error('Kontext '+hex(r));}
async function getSeed(t,sub){const r=await request(t,Uint8Array.of(0x27,sub));if(r[0]===0x7f){const e=new Error('27'+pad(sub)+' NRC '+pad(r[2]));e.nrc=r[2];throw e;}if(r[0]!==0x67)throw new Error('27'+pad(sub)+' '+hex(r));const s=r.subarray(2);log(t.name+': Seed '+s.length+' Byte: '+hex(s),'lock');if(s.length!==16&&s.length>1)SEEDS.push(t.name+' (27'+pad(sub)+', '+s.length+' Byte): '+hex(s));if(s.length===0||s.every(x=>x===0))return new Uint8Array(16);if(s.length<16)throw new Error('Seed '+s.length+' Byte ('+hex(s)+')');return Uint8Array.from(s.subarray(0,16));}
async function sendKey(t,sub,slot){
  let seed;
  try{seed=await getSeed(t,sub);}catch(e){if(e.nrc===0x37){log(t.name+': Wartezeit – 12 s','warn');await pause(T.LOCKOUT);await openSession(t);await precheck(t);seed=await getSeed(t,sub);}else throw e;}
  let ans=await keyFor(slot,seed);
  if(t.shortKey){const sh=new Uint8Array(16);sh.set(ans.subarray(0,4));ans=sh;}
  await sleep(T.KEY_GAP);
  const r=await request(t,concat([Uint8Array.of(0x27,sub+1),ans]));
  if(r[0]===0x67){log(t.name+': freigeschaltet','ok');return true;}
  if(r[0]===0x7f){const n=r[2];log(t.name+': NRC '+pad(n)+(n===0x36?' (Zähler voll – Kiox aus/15s/ein)':n===0x35?' (Schlüssel passt nicht)':''),'no');const e=new Error('NRC'+pad(n));e.nrc=n;throw e;}
  throw new Error('unerwartet '+hex(r));
}

/* ---------- Decode über den geschützten Worker (ODX-Tabelle bleibt serverseitig) ---------- */
async function decodeAll(){
  try{ decodeCharger(); }catch(e){}
  const items=[], refs=[];
  for(const tk of ['M','A','D','A2']){ const m=model[tk]; if(!m)continue;
    const wt = tk==='A2' ? 'A' : tk; // 2. Akku wie Akku dekodieren (Worker kennt nur Motor/Akku/Display)
    for(const did in m.dids){ items.push({t:wt,did,b:[...m.dids[did].raw]}); refs.push(m.dids[did]); }
    for(const r of m.rc){ items.push({t:wt,rid:r.rid,b:[...r.raw]}); refs.push(r); }
  }
  if(!items.length)return;
  const res=await fetch(DECODE_WORKER,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items})});
  const j=await res.json().catch(()=>({}));
  if(!res.ok||!Array.isArray(j.results))throw new Error('Decode-Dienst: '+(j.error||('HTTP '+res.status)));
  // Pro Kennung absichern: der Vollscan findet auch DIDs, die die Decode-Tabelle nicht kennt.
  // Solche bekommen die Rohbytes als Wert statt den Bericht abstürzen zu lassen.
  const norm=(ref,dec)=>{ const d=(dec&&typeof dec==='object')?dec:{}; if(!Array.isArray(d.parts))d.parts=[];
    if(d.parts.length===0 && ref.raw && ref.raw.length) d.parts=[{name:'',val:'0x'+hex(ref.raw)}];
    if(!d.n)d.n='unbekannte Kennung'; ref.dec=d; };
  j.results.forEach((dec,i)=>{ if(refs[i]) norm(refs[i],dec); });
  refs.forEach((ref)=>{ if(!ref.dec) norm(ref,null); }); // falls der Worker weniger Ergebnisse liefert
  for(const tk of ['A','A2']) cleanBattery(tk);
}
// Akkuwerte bereinigen, die der Akku selbst als „nicht verfügbar" (0xFF) meldet, und die Zellspannung
// älterer Akkus richtig umrechnen. Akku-Software 1.7 liefert bei 0610/0600 nur das untere Byte der höchsten
// Zellspannung in mV statt Schritten von 20 mV (belegt an 5 Auslesungen eines PowerPack 400, 11/12.2026: das
// Ergebnis lag je höchstens 4 mV neben Gesamtspannung ÷ 10). Das fehlende obere Byte ergibt sich aus der
// Gesamtspannung. Passt das Ergebnis nicht dazu, wird nichts angezeigt statt etwas Falschem.
const CELLS_IN_SERIES=10, CELL_TOLERANCE_MV=30, NO_VALUE='nicht verfügbar';
const CELL_DIDS=['0610','0600','07a1','07a0'];
function legacyCellVolt(byte,packVolt){
  if(byte==null||!(packVolt>0)) return null;
  const avg=packVolt*1000/CELLS_IN_SERIES, mv=Math.round((avg-byte)/256)*256+byte;
  return Math.abs(mv-avg)<=CELL_TOLERANCE_MV ? mv/1000 : null;
}
function cleanBattery(tk){
  const D=model[tk]&&model[tk].dids; if(!D) return;
  const set=(did,v)=>{ const d=D[did], p=d&&d.dec&&d.dec.parts&&d.dec.parts[0]; if(!p) return;
    d.dec={...d.dec,parts:[{...p,num:v,val:v==null?NO_VALUE:String(v)}]}; };
  const isNone=did=>!!(D[did]&&D[did].raw&&D[did].raw.length===1&&D[did].raw[0]===0xff);
  for(const did of ['0510','0415',...CELL_DIDS]) if(isNone(did)) set(did,null);
  if(num(tk,'0103',0)!==1||num(tk,'0103',1)!==7) return;
  const maxRaw=D['0610']&&D['0610'].raw;
  set('0610',maxRaw&&maxRaw.length===1?legacyCellVolt(maxRaw[0],num(tk,'0413')):null);
  // Lebenszeit-Höchst-/Tiefstwert und niedrigste Zelle sind bei dieser Software nicht brauchbar.
  for(const did of ['0600','07a1','07a0']) set(did,null);
}
// Fast Charger lokal dekodieren (Byte-Layout aus dem Bosch-ODX BCS.odx-gt, nicht geraten). Der Decode-Worker
// kennt nur Motor/Akku/Display; den Charger machen wir hier selbst, mit eigenen Feldnamen (kein Bosch-Verbatim).
function decodeCharger(){
  const m=model.C; if(!m)return; const D=m.dids;
  const put=(did,n,parts)=>{ if(D[did]) D[did].dec={n,parts}; };
  const raw=did=>(D[did]?D[did].raw:null);
  const ver=(did,n)=>{ const r=raw(did); if(!r||r.length<4)return; put(did,n,[{name:'Major',num:r[0],val:''+r[0]},{name:'Minor',num:r[1],val:''+r[1]},{name:'Bugfix',num:r[2],val:''+r[2]},{name:'Internal',num:r[3],val:''+r[3]}]); };
  ver('0103','BCS_SW_Version'); ver('0104','BCS_HW_Version'); ver('0107','FBL_SW_Version');
  if(D['5b7c']) put('5b7c','BCS_BoschProductCode',[{val:asciiOf(raw('5b7c'))||'—'}]);
  { const r=raw('0120'); if(r&&r.length>=4){ const y=(r[2]<<8)|r[3]; put('0120','BCS_ManufacturingDate',[{name:'Tag',num:r[0],val:''+r[0]},{name:'Monat',num:r[1],val:''+r[1]},{name:'Jahr',num:y,val:''+y}]); } }
  // Abgegebene Energie über die Lebenszeit. Das ODX nennt ×0,1 Wh, das stimmt für dieses Feld aber NICHT:
  // an zwei echten BCS250-Chargern (Zimmi, 18.11.2026) ergab der Rohwert u32 ÷ 36 exakt den Bosch-IBD-Wert
  // (9.904.277/36 ≈ 275.118,8 vs. IBD 275.120,4 · 2.134.016/36 ≈ 59.278,2 vs. IBD 59.279,6; Restdifferenz =
  // Weiterladen zwischen den Messungen). Also ÷36.
  { const r=raw('4420'); if(r&&r.length>=4){ const u=((r[0]<<24)|(r[1]<<16)|(r[2]<<8)|r[3])>>>0; const wh=u/36; put('4420','BCS_ProvidedEnergyLifetime',[{name:'Wh',num:wh,val:nf(wh,1)}]); } }
  // Serien-/Teilenummer als String markiert → wird im Protokoll ausgeblendet (wie bei den anderen Steuergeräten)
  if(D['0122']) put('0122','BCS_PartNumber',[{name:'PartNumber',str:true,val:asciiOf(raw('0122'))||'—'}]);
  if(D['0123']) put('0123','BCS_SerialNumber',[{name:'SerialNumber',str:true,val:asciiOf(raw('0123'))||'—'}]);
}

/* ---------- Auslesen ---------- */
const model={};
window.__model=model; window.__render=()=>render();
/* ---------- Display-Key-Slot nach Modell ---------- */
// BUI35x-Displays (z. B. Michaels BUI350) nutzen SecurityAccess-Key-Slot 6, BUI33x/BUI330 dagegen Slot 5.
// Der Produktcode (DID 5b 7c) ist OHNE Freischaltung lesbar → vorher lesen und den Slot bestimmen, damit
// kein falscher Freischalt-Versuch den Sperrzähler hochzählt. Alle anderen Displays bleiben wie bisher auf Slot 5.
// (asciiOf ist weiter oben definiert.)
function slotOf(t){ return t._slot!=null?t._slot:t.slot; }
async function detectDisplaySlot(t){
  if(t.key!=='D'||t._slot!=null)return;
  t._slot=t.slot;
  try{ const r=await request(t,Uint8Array.of(0x22,0x5b,0x7c)); if(r[0]===0x62 && /BUI35/i.test(asciiOf(r.subarray(3)))){ t._slot=6; log(t.name+': BUI35x erkannt – Key-Slot 6','lock'); } }catch(e){}
}
async function scanTarget(t){
  busy++;
  try{
    setStatus(t.name+' – Sitzung …','busy'); progMsg(t.name+' – Sitzung & Freischaltung …');
    await openSession(t); await precheck(t);
    let unlocked=false;
    if(t.slot!=null){ await detectDisplaySlot(t); try{ unlocked=await sendKey(t,0x11,slotOf(t)); }catch(e){ log(t.name+': Freischaltung übersprungen ('+e.message+')','warn'); } }
    const tm={unlocked,dids:{},rc:[]};
    // Routinen
    for(const r of t.routines){
      try{ const res=await request(t,concat([Uint8Array.of(0x31,0x01),Uint8Array.from(r)]));
        if(res[0]===0x71){ const rid=r.slice(0,2).map(x=>x.toString(16).padStart(2,'0')).join(''); tm.rc.push({req:r,rid,raw:res.subarray(3)}); }
      }catch(e){}
      await sleep(T.DID_GAP); if(PROG.t){PROG.d++;progTick();}
    }
    // DIDs
    setStatus(t.name+' – lese Kennungen …','busy'); progMsg(t.name+' – Kennungen lesen …');
    let miss=0, got=0;
    for(const did of t.dids){
      const didhex=did.map(x=>x.toString(16).padStart(2,'0')).join('');
      let ok=false;
      try{ const res=await request(t,Uint8Array.of(0x22,did[0],did[1]));
        if(res[0]===0x62){ tm.dids[didhex]={raw:res.subarray(3)}; ok=true; }
      }catch(e){}
      if(ok){ got++; miss=0; } else { miss++; }
      // Weiches Ziel (Display): ein Fremd-/Zubehör-Display wie COBI antwortet nicht auf die Bosch-Kennungen.
      // Nach einigen Fehlversuchen am Stück ohne einen einzigen Treffer dieses Ziel zügig überspringen,
      // statt bei ~82 % hängen zu bleiben — Motor und Akku sind dann trotzdem vollständig.
      if(t.soft && got===0 && miss>=6) throw new Error('antwortet nicht (Fremd-/Zubehör-Display?)');
      await sleep(T.DID_GAP); if(PROG.t){PROG.d++;progTick();}
    }
    // Vollscan: Seiten (erste DID-Bytes der ECU ∪ 0x00–0x07) × Index 0x00–0xAF abfahren, Treffer behalten.
    // Früh-Stopp nach vielen Fehlschlägen am Stück, damit leere/dünne Seiten nicht ewig dauern. Nur Lesen (0x22).
    if(DEEP){
      setStatus(t.name+' – Vollscan …','busy');
      const pages=[...new Set([0,1,2,3,4,5,6,7,...t.dids.map(d=>d[0])])].sort((a,b)=>a-b);
      const MAXI=0xaf, MISS_STOP=48;
      if(PROG.t) PROG.t+=pages.length*(MAXI+1);
      for(const pg of pages){
        let miss=0;
        for(let ix=0; ix<=MAXI; ix++){
          if(PROG.t){PROG.d++; if((ix&7)===0)progTick();}
          const didhex=pg.toString(16).padStart(2,'0')+ix.toString(16).padStart(2,'0');
          if(!tm.dids[didhex]){
            let hit=false;
            try{ const res=await request(t,Uint8Array.of(0x22,pg,ix),700); if(res[0]===0x62){ tm.dids[didhex]={raw:res.subarray(3)}; hit=true; } }catch(e){}
            miss = hit ? 0 : miss+1;
            progMsg(t.name+' – Vollscan Seite 0x'+pg.toString(16)+' · '+Object.keys(tm.dids).length+' gefunden');
            await sleep(T.DID_GAP);
            if(miss>=MISS_STOP) break;
          }
        }
      }
    }
    model[t.key]=tm;
  }finally{ busy--; }
}
async function scan(){
  DEEP=!!(el('deepScan') && el('deepScan').checked); // Vollscan-Haken auswerten
  if(typeof navigator==='undefined' || !navigator.hid){
    setStatus('Browser unterstützt WebHID nicht','err');
    try{ progOpen('Nicht unterstützt'); progFinish('err','Browser wird nicht unterstützt',false); progMsg('Bitte Chrome oder Edge am PC/Laptop verwenden — nicht Firefox, Safari oder Handy.'); }catch(e){}
    try{ alert(mx('Dieser Browser kann nicht mit dem E-Bike reden (WebHID fehlt).\n\nBitte am PC/Laptop mit Chrome oder Edge öffnen — nicht mit Firefox, Safari oder am Handy.')); }catch(e){}
    reEnable(); return;
  }
  try{
    // „Demo ansehen" hat window.__model auf das Demo-Objekt umgehängt – vor einem echten Auslesen wieder
    // aufs echte Engine-Modell zeigen, sonst zeigte „Mein E-Bike" nach dem Lesen weiter die Demo.
    window.__model=model;
    el('scan').disabled=true; const s2d=el('scan2'); if(s2d)s2d.disabled=true;
    PROG.t=0; PROG.d=0; SEEDS.length=0; DTC_CACHE=null; progOpen('E-Bike wird ausgelesen …');
    progMsg('Schlüssel-Dienst prüfen …'); setStatus('Schlüssel-Dienst prüfen …','busy');
    if(!(await keyServiceOk())) throw new Error('Schlüssel-Dienst nicht erreichbar');
    // „Erneut auslesen" nach USB-Abgang: alten, toten Geräte-Zugriff erkennen und verwerfen → unten frisch anfordern
    // (sonst scheitert jeder Rescan am abgezogenen Handle, und nur ein F5 + USB-Neu-Erlauben half).
    if(device){ let alive=false; try{ alive=(await navigator.hid.getDevices()).includes(device) && device.opened!==false; }catch(_){ alive=false; }
      if(!alive){ try{ if(tick){clearInterval(tick); tick=null;} }catch(_){ } try{ device.removeEventListener('inputreport',onReport); }catch(_){ } try{ if(device.opened) await device.close(); }catch(_){ } pending=null; fcWait=null; try{ assembly.clear(); }catch(_){ } device=null; log('USB-Gerät war weg – fordere neu an','warn'); } }
    if(!device){
      progMsg('Gerät auswählen …'); setStatus('Geräteauswahl …','busy');
      // Nur Hersteller-Kennung (Bosch), ohne feste PID: so erscheinen auch Nyon/Intuvia, nicht nur der Kiox.
      const schon=window.__sbAuto?(await navigator.hid.getDevices()).filter(x=>x.vendorId===VID):[]; // schon freigegeben: kein zweites Fenster
      const [d]=schon.length?schon:await navigator.hid.requestDevice({filters:[{vendorId:VID}]});
      if(!d){setStatus('abgebrochen'); progClose(); reEnable();return;}
      await d.open(); device=d; attach();
      log('Gerät: '+(d.productName||'?')+' VID=0x'+(d.vendorId||0).toString(16)+' PID=0x'+(d.productId||0).toString(16),'ok');
      progMsg('Gerät: '+(d.productName||'Bosch')+' · PID 0x'+(d.productId||0).toString(16));
    }
    progMsg('Handschlag …'); setStatus('Handschlag …','busy'); await hello();
    progMsg('Bus prüfen …'); const n=await checkBus();
    if(!n){ setStatus('kein Gerät im Diagnosemodus – Kiox aus/15s/ein','err');
      progFinish('err','Kein Gerät gefunden',false); progMsg('Kiox aus → 15 Sek. warten → ein, dann erneut auslesen.'); reEnable(); return; }
    PROG.t=TARGETS.reduce((a,t)=>a+t.routines.length+t.dids.length,0)+1; PROG.d=0; progTick();
    // Motor/Akku sind Pflicht; Display (soft) und Fast Charger (optional) dürfen fehlen/nicht antworten,
    // ohne das ganze Auslesen abzubrechen — sonst bleibt der Lauf bei einem Fremd-Display (COBI) hängen.
    for(const t of TARGETS){ try{ await scanTarget(t); }catch(e){ if(!t.optional && !t.soft) throw e; log(t.name+': übersprungen ('+e.message+')','warn'); } await sleep(T.SESSION_GAP); }
    // Fehlerspeicher NOCH IN der laufenden Sitzung lesen (Rad sicher verbunden + im Diagnosemodus), nicht erst
    // nachgelagert in __afterRead – dort geht bei manchen Rädern das USB ab und die Abfrage läuft ins Timeout.
    progMsg('Fehlerspeicher lesen …'); setStatus('Fehlerspeicher lesen …','busy');
    try{ DTC_CACHE = await readDTC(); }catch(e){ DTC_CACHE=null; }
    progMsg('Werte dekodieren …'); setStatus('Werte dekodieren …','busy'); await decodeAll();
    PROG.d=PROG.t; progTick();
    window.__readTs=Date.now(); setStatus('fertig ✓','on'); render();
    try{ if(typeof window.__afterRead==='function') window.__afterRead(); }catch(e){}
    progFinish('ok','Auslesen fertig ✓', true); progMsg('Alle Werte stehen bereit. Protokoll kannst du unten speichern.');
  }catch(e){ setStatus('Fehler: '+e.message,'err'); log(e.message,'no'); try{ if(typeof window.recordError==='function') window.recordError('auslesen', e.message); }catch(_){ } progFinish('err','Fehler beim Auslesen',false); progMsg(e.message); }
  finally{ reEnable(); }
}
function reEnable(){ el('scan').disabled=false; const s2=el('scan2'); if(s2)s2.disabled=false; el('scan').textContent='Neu auslesen'; }

/* ---------- Darstellung ---------- */
function el(id){return document.getElementById(id);}
/* ---------- Fortschritt + Unterstützung (Ko-fi) ---------- */
const PROG_RC=2*Math.PI*52;
function progSet(frac,kind){ const f=Math.max(0,Math.min(1,frac||0)); const a=el('progArc'); if(a){ a.style.strokeDashoffset=(PROG_RC*(1-f)).toFixed(1); a.style.stroke=kind==='err'?'var(--self-red)':kind==='warn'?'var(--self-yellow)':'var(--self-teal-bright)'; } const p=el('progPct'); if(p)p.textContent=Math.round(f*100)+'%'; }
function progTick(){ if(PROG.t)progSet(PROG.d/PROG.t); }
// Anzeige in der gewählten Sprache (Übersetzung kommt aus gen2-gen4.js); Protokolle bleiben deutsch.
const mx=s=>window.__mx?window.__mx(s):s;
function progMsg(txt){ const s=el('progStat'); if(s)s.textContent=mx(txt)||''; }
function progOpen(title){ const m=el('prog'); if(!m)return; el('progTitle').textContent=mx(title||'Auslesen …'); progMsg(''); el('progKofi').classList.remove('show'); el('progDone').style.display='none'; { const h=el('progHelp'); if(h) h.style.display='none'; } progSet(0); m.classList.add('open'); }
function progFinish(kind,title,kofi){ if(title&&el('progTitle'))el('progTitle').textContent=mx(title); progSet(kind==='err'?(PROG.t?PROG.d/PROG.t:0):1,kind); if(el('progKofi'))el('progKofi').classList.toggle('show',!!kofi); if(el('progDone')){el('progDone').style.display=''; el('progDone').classList.toggle('plain',!!kofi);} { const h=el('progHelp'); if(h) h.style.display=(kind==='err')?'':'none'; } }
function progClose(){ const m=el('prog'); if(m)m.classList.remove('open'); var f=window.__afterReadContrib; if(f){ window.__afterReadContrib=null; setTimeout(function(){ try{ f(); }catch(e){} }, 250); } }
// Für die Aktions-Handler in gen2-gen4.html (eigenes Skript), damit auch Schreiben/Löschen/Wiederherstellen
// mit demselben „erledigt + Ko-fi“-Abschluss enden wie das Auslesen, statt nur mit einem kurzen Toast.
window.__progOpen=progOpen; window.__progFinish=progFinish; window.__progMsg=progMsg;
function pick(tk,didhex,i=0){ const d=model[tk]&&model[tk].dids[didhex]; if(!d)return null; return d.dec.parts[i]||null; }
function num(tk,didhex,i=0){ const p=pick(tk,didhex,i); return p&&p.num!=null?p.num:null; }
function str(tk,didhex,i=0){ const p=pick(tk,didhex,i); return p?p.val:null; }
// Ersatz-Name für Dateien/Protokolle, wenn kein Rad-Name eingetippt wurde: Motor-Typ + km-Stand.
// NIE die Rad-Kennung (DID 0181, Rahmen-/Fahrzeugnummer) – die darf in keinem Dateinamen oder Export stehen.
function autoBikeName(){ const t=str('M','5b7c')||''; const o=num('M','0167'); return t?(t+(o!=null?' '+Math.round(o)+' km':'')):''; }
window.autoBikeName=autoBikeName;
const km=m=>m==null?null:(m/1000);
const nf=(v,d=1)=>v==null?'—':v.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});
const ni=v=>v==null?'—':Math.round(v).toLocaleString('de-DE');

function gauge(pct){
  const p=Math.max(0,Math.min(100,pct||0)); const r=62,c=2*Math.PI*r, off=c*(1-p/100);
  const col=p>50?'var(--acc)':p>20?'var(--warn)':'var(--danger)';
  return `<div class="gauge"><svg width="148" height="148" viewBox="0 0 148 148">
    <circle cx="74" cy="74" r="${r}" fill="none" stroke="#1c2634" stroke-width="12"/>
    <circle cx="74" cy="74" r="${r}" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round"
      stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" style="transition:stroke-dashoffset 1s cubic-bezier(.16,1,.3,1)"/>
  </svg><div class="lbl"><div><div class="p">${p==null?'—':Math.round(p)}<span style="font-size:16px">%</span></div><div class="t">Ladung</div></div></div></div>`;
}
function metric(k,v,cls){ return `<div class="metric"><div class="m-k">${esc(k)}</div><div class="m-v${cls?' '+cls:''}">${v}</div></div>`; }

function render(){
  const stage=el('stage'); stage.innerHTML=''; stage.classList.add('show');
  const intro=el('intro'); if(intro)intro.style.display='none';

  // Werte ziehen
  const frame=str('M','0181')||'—';
  const odo=num('M','0167'); // DID 0167 ist bereits km (×0,001)
  const soc=num('A','0510');
  const volt=num('A','0413'), temp=num('A','0433'), cap=num('A','02a0');
  const cyc=(num('A','0312')||0)+(num('A','0313')||0);
  const ah=num('A','0319'), mcell=num('A','07a1'), mcellMax=num('A','0610'), debal=num('A','da10');
  const delta=debal!=null?debal*1000:(mcellMax!=null&&mcell!=null?(mcellMax-mcell)*1000:null);
  const bd=model.A&&model.A.dids['0120']; const mfg=bd?bd.dec.parts:null;
  const rtM=num('M','016b'), rtS=num('M','016c');
  const assist=num('M','0143'), disp=num('M','0210');
  const manip=num('M','0272');

  let h='';

  // Aktionsleiste
  h+=`<div class="actions"><input id="bikeName" class="bikein" maxlength="80" placeholder="Dein Fahrrad – Marke &amp; Modell (z. B. Cube Stereo Hybrid 2021)"><button class="btn-save" onclick="saveReport()">⬇ Protokoll speichern</button><span class="actions-note">Fahrrad eingeben, Seriennummern werden ausgeblendet · senden an <a href="mailto:info@selfcoder.de">info@selfcoder.de</a></span></div>`;

  // Banner
  h+=`<div class="banner">`;
  h+=`
    <div class="eyebrow">${esc(str('M','5b7c')||'E-Bike')} · ${esc(str('A','5b7c')||'')} · ${esc(str('D','5b7c')||'')}</div>
    <div class="frame">${esc(frame)}</div>
    <div class="sub">Modell-ID ${esc(str('M','0180')||'—')} · Motor-Nr. ${esc(str('M','014a')||'—')}</div>
    <div class="odo"><div class="num">${odo==null?'—':nf(odo,1)}</div><div class="unit">km Gesamtlaufleistung</div></div>
  </div>`;

  // Akku + Motor
  h+='<div class="grid">';
  h+=`<div class="card"><h3><span class="ico">▰</span> Akku</h3><p class="cardsub">${esc(str('A','5b7c')||'')} · ${cap?ni(cap)+' Wh':''}</p>
    <div class="batt">${gauge(soc)}
      <div class="battstats">
        ${metric('Spannung',nf(volt,2)+' <small>V</small>')}
        ${metric('Temperatur',nf(temp,1)+' <small>°C</small>', temp>45?'bad':temp<0?'warn':'')}
        ${metric('Nennkapazität',ni(cap)+' <small>Wh</small>')}
        ${metric('Ladezyklen',nf(cyc,1), cyc<300?'good':cyc<600?'warn':'bad')}
        ${metric('Entnommen',nf(ah,1)+' <small>Ah</small>')}
        ${metric('min. Zelle',nf(mcell,2)+' <small>V</small>')}
        ${metric('max. Zelle',nf(mcellMax,2)+' <small>V</small>')}
        ${metric('Zell-Delta',delta!=null?ni(delta)+' <small>mV</small>':'—', delta!=null&&delta>50?'warn':'good')}
      </div>
    </div>
    <div class="divider"></div>
    <div class="chips">
      <div class="chip"><span>Serie</span> <b>${esc(str('A','0122')||'—')}</b></div>
      ${mfg?`<div class="chip"><span>Baujahr</span> <b>${mfg[0].num}.${mfg[1].num}.${mfg[2].num}</b></div>`:''}
      <div class="chip"><span>SW</span> <b>${esc(verStr('A','0103'))}</b></div>
    </div>
  </div>`;

  // Zweiter Akku (DualBattery) – nur anzeigen, wenn wirklich ein zweiter Knoten gelesen wurde.
  if(model['A2'] && (num('A2','02a0')!=null || str('A2','0103'))){
    const cap2=num('A2','02a0'); let soc2=num('A2','0510'); if(soc2==null||soc2>=255) soc2=null;
    const vr2=num('A2','0121');
    const d2=model['A2'].dids['0120'] && model['A2'].dids['0120'].dec && model['A2'].dids['0120'].dec.parts;
    const date2=(d2&&d2.length>=3)?(d2[0].num+'.'+d2[1].num+'.'+d2[2].num):null;
    const id2=str('A2','0110');
    h+=`<div class="card"><h3><span class="ico">▰</span> Akku 2</h3>
      <p class="cardsub">${esc(str('A2','5b7c')||'Zweiter Akku (DualBattery)')}${cap2?' · '+ni(cap2)+' Wh':''}</p>
      <div class="chips">
        ${cap2?`<div class="chip"><span>Nennkapazität</span> <b>${ni(cap2)} Wh</b></div>`:''}
        ${soc2!=null?`<div class="chip"><span>Ladestand</span> <b>${ni(soc2)} %</b></div>`:''}
        ${date2?`<div class="chip"><span>Baujahr</span> <b>${esc(date2)}</b></div>`:''}
        ${vr2!=null?`<div class="chip"><span>Variante</span> <b>${vr2}</b></div>`:''}
        <div class="chip"><span>SW</span> <b>${esc(verStr('A2','0103'))}</b></div>
        ${id2?`<div class="chip"><span>Kennung</span> <b>${esc(id2)}</b></div>`:''}
      </div>
    </div>`;
  }

  h+=`<div class="card"><h3><span class="ico">⚙</span> Motor</h3><p class="cardsub">${esc(str('M','5b7c')||'')} · ${esc(str('M','0150')||'')}</p>
    <div class="battstats" style="grid-template-columns:1fr 1fr">
      ${metric('Motor-Laufzeit',nf(rtM,1)+' <small>h</small>')}
      ${metric('System an',nf(rtS,1)+' <small>h</small>')}
      ${metric('HW / SW',esc(verStr('M','0104'))+' / '+esc(verStr('M','0103')))}
      ${metric('Laufrad',(num('M','0170')||'—')+' <small>mm</small>')}
    </div>
    <div class="divider"></div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <span style="color:var(--mut);font-size:12.5px">Geschwindigkeit</span>
      ${manip===0?'<span class="flag ok">✓ keine Manipulation erkannt</span>':manip?'<span class="flag hot">⚠ Manipulation erkannt</span>':''}
    </div>
    <div class="speed">
      <div class="speedbox${assist>25.3?' hot':''}"><div class="s-v">${nf(assist,1)}</div><div class="s-k">Unterstützung km/h</div></div>
      <div class="speedbox"><div class="s-v">${nf(disp,1)}</div><div class="s-k">Anzeige max km/h</div></div>
    </div>
  </div>`;
  h+='</div>';

  // Mode-Distanzen
  const modes=[['Eco','0226'],['Tour','0227'],['Sport','0228'],['Turbo','0247'],['Off','022a']];
  const md=modes.map(([n,d])=>({n,km:km(num('M',d))||0}));
  const maxkm=Math.max(1,...md.map(x=>x.km));
  h+=`<div class="card"><h3><span class="ico">▤</span> Fahrstrecke nach Modus</h3><p class="cardsub">Summe entspricht dem Gesamtkilometerstand</p>
    <div class="bars">${md.map(x=>`<div class="bar"><div class="b-k">${x.n}</div><div class="b-track"><div class="b-fill" style="width:${(x.km/maxkm*100).toFixed(1)}%"></div></div><div class="b-v">${nf(x.km,1)} km</div></div>`).join('')}</div>
  </div>`;

  // Service-Historie
  const hist=(model.M&&model.M.rc||[]).map(r=>r.dec).filter(d=>d&&!d.empty&&d.parts.length>=4);
  if(hist.length){
    h+=`<div class="card"><h3><span class="ico">◷</span> Service-Historie</h3><p class="cardsub">Datum und Kilometerstand je Eintrag</p>
      <div class="timeline">${hist.map((d,i)=>{const y=d.parts[0].num,m=d.parts[1].num,day=d.parts[2].num,o=d.parts[3].num;return `<div class="tl${o===0?' first':''}"><div class="d">${String(day).padStart(2,'0')}.${String(m).padStart(2,'0')}.${y}</div><div class="k">${o===0?'Erstregistrierung / Produktion':(o/1000).toFixed(1)+' km'}</div></div>`;}).join('')}</div>
    </div>`;
  }

  // Display-Karte
  h+=`<div class="card"><h3><span class="ico">▣</span> Display</h3><p class="cardsub">${esc(str('D','5b7c')||'')}</p>
    <div class="chips">
      <div class="chip"><span>Serie</span> <b>${esc(str('D','0242')||'—')}</b></div>
      <div class="chip"><span>Teilenr.</span> <b>${esc(str('D','0232')||'—')}</b></div>
      <div class="chip"><span>SW</span> <b>${esc(verStr('D','0220'))}</b></div>
      <div class="chip"><span>HW</span> <b>${esc(verStr('D','0221'))}</b></div>
    </div>
  </div>`;

  // Fast-Charger-Karte – nur wenn ein Fast Charger angesteckt war (sonst gar nicht gelesen)
  if(model.C){
    const energy=num('C','4420');
    h+=`<div class="card"><h3><span class="ico">⚡</span> Fast Charger</h3><p class="cardsub">${esc(str('C','5b7c')||'angeschlossen')}</p>
    <div class="chips">
      <div class="chip"><span>SW</span> <b>${esc(verStr('C','0103'))}</b></div>
      <div class="chip"><span>HW</span> <b>${esc(verStr('C','0104'))}</b></div>
      ${energy!=null?`<div class="chip"><span>Abgegeben</span> <b>${nf(energy/1000,1)} <small>kWh</small></b></div>`:''}
    </div>
  </div>`;
  }

  stage.innerHTML=h;

  // Volltabellen + Log anhängen
  stage.appendChild(fullTables());
  const logWrap=document.createElement('details');
  logWrap.innerHTML='<summary>Protokoll <span class="arr">▾</span></summary>';
  const ld=document.createElement('div'); ld.id='log'; logWrap.appendChild(ld); stage.appendChild(logWrap);
  // altes Log übernehmen
  if(logEl){ ld.innerHTML=logEl.innerHTML; } logEl=ld;
}
function verStr(tk,didhex){ const p=model[tk]&&model[tk].dids[didhex]; if(!p)return '—'; const q=p.dec.parts; if(q.length>=3)return q.slice(0,4).map(x=>x.num!=null?x.num:x.val).join('.'); return q[0]?q[0].val:'—'; }

function fullTables(){
  const names={M:'Motor',A:'Akku',A2:'Akku 2',D:'Display',C:'Fast Charger'};
  const det=document.createElement('details');
  let h='<summary>Alle Werte ('+Object.values(model).reduce((a,m)=>a+Object.keys(m.dids).length,0)+' Kennungen) <span class="arr">▾</span></summary>';
  for(const tk of ['M','A','D','C']){
    const m=model[tk]; if(!m)continue;
    h+=`<table class="tbl"><thead><tr><th colspan="3">${names[tk]}</th></tr></thead><tbody>`;
    for(const [did,o] of Object.entries(m.dids)){
      const lbl=did.slice(0,2)+' '+did.slice(2);
      const dec=o.dec.parts.map(p=>p.name?`${esc(p.name)}: ${esc(p.val)}`:esc(p.val)).join(' · ');
      h+=`<tr><td class="did">${lbl}</td><td class="svc">${esc(o.dec.n||'')}</td><td class="val">${dec}</td></tr>`;
    }
    for(const r of (m.rc||[])){
      const lbl=r.req.map(x=>x.toString(16).padStart(2,'0')).join(' ');
      const dec=r.dec.empty?'leer':r.dec.parts.map(p=>`${esc(p.name)}: ${esc(/odometer/i.test(p.name||'')&&p.num!=null?nf(p.num/1000,1)+' km':(p.val||'unbekannt'))}`).join(' · ');
      h+=`<tr><td class="did">${lbl}</td><td class="svc">${esc(r.dec.n||'')}</td><td class="val">${dec}</td></tr>`;
    }
    h+='</tbody></table>';
  }
  det.innerHTML=h; return det;
}

/* ---------- Protokoll speichern (Seriennummern/IDs ausgeblendet) ---------- */
const BLUR=/serial|seriennumm|partnumber|teilenumm|idnumber|keynumber|rahmennumm|bike_id|number|label/i;
function blurVal(name,svc,val,isStr){ if(!isStr)return val; if(BLUR.test(name||'')||BLUR.test(svc||''))return '•••••••• (ausgeblendet)'; return val; }
const FAULT_PREF={M:['BDU','DU'],A:['BBP','BMS','BCT','BCS'],D:['HMI']};
function faultTextEng(tk,code){ const L=(window.__bes2lang||'de'); const F=(L!=='de' && window['BES2_FAULTS_'+L.toUpperCase()]) || window.BES2_FAULTS || {}; for(const p of (FAULT_PREF[tk]||[])){ if(F[p]&&F[p][code]) return F[p][code]; } return null; }
function buildReport(dtc){
  dtc=dtc||{};
  const names={M:'Motor',A:'Akku',A2:'Akku 2',D:'Display',C:'Fast Charger'};
  const bike=(el('bikeName')?el('bikeName').value.trim():'')||'—';
  // Zellspannung (aktuell): niedrigste/höchste Zelle + Abweichung – als klare Zeile ins Protokoll (bisher nur in der Übersicht).
  const _mc=num('A','07a1'), _mcx=num('A','0610'), _deb=num('A','da10');
  const _cd=_deb!=null?_deb*1000:(_mcx!=null&&_mc!=null?(_mcx-_mc)*1000:null);
  const L=['SelfBike · BES2 (Gen2–4) — Auslese-Protokoll','Fahrrad: '+bike,'Datum: '+new Date().toLocaleString('de-DE'),
    'Seriennummern/IDs sind zum Schutz ausgeblendet. Senden an: info@selfcoder.de','',
    'Typ: '+(str('M','5b7c')||'unbekannt')+' / '+(str('A','5b7c')||'unbekannt')+' / '+(str('D','5b7c')||'unbekannt'),
    'Gesamt-km: '+(num('M','0167')!=null?nf(num('M','0167'),1):'—'),''];
  if(_mc!=null||_mcx!=null) L.splice(7,0,'Zellspannung aktuell: min '+(_mc!=null?nf(_mc,2)+' V':'—')+' · max '+(_mcx!=null?nf(_mcx,2)+' V':'—')+(_cd!=null?' · Delta '+Math.round(_cd)+' mV':''));
  for(const tk of ['M','A','A2','D','C']){ const m=model[tk]; if(!m)continue;
    L.push('=== '+names[tk]+' ===');
    for(const [did,o] of Object.entries(m.dids)){
      const parts=o.dec.parts.map(p=>(p.name?p.name+': ':'')+blurVal(p.name,o.dec.n,p.val,p.str)).join(' · ');
      L.push(('  '+did.slice(0,2)+' '+did.slice(2)).padEnd(8)+(o.dec.n||'').padEnd(40)+' '+parts);
    }
    for(const r of (m.rc||[])){ const lbl=r.req.map(x=>x.toString(16).padStart(2,'0')).join(' ');
      const dec=r.dec.empty?'leer':r.dec.parts.map(p=>p.name+': '+(/odometer/i.test(p.name||'')&&p.num!=null?nf(p.num/1000,1)+' km':(p.val||'unbekannt'))).join(' · ');
      L.push(('  '+lbl).padEnd(8)+(r.dec.n||'').padEnd(40)+' '+dec); }
    L.push('');
  }
  L.push('=== Fehlerspeicher ===');
  for(const tk of ['M','A','C']){ if(tk==='C' && !model.C) continue; const list=dtc[tk];
    if(list==null){ L.push('  '+names[tk]+': nicht gelesen'); continue; }
    if(list.error){ L.push('  '+names[tk]+': nicht lesbar ('+list.error+')'); continue; }
    if(!list.length){ L.push('  '+names[tk]+': keine Fehler gespeichert'); continue; }
    for(const d of list){ const act=(d.status&0x01)||(d.status&0x08); const info=faultTextEng(tk,d.code);
      L.push('  '+names[tk]+': Fehler '+d.code+' ('+(act?'aktiv':'gespeichert')+')'+(info&&info.d?' — '+info.d:'')); } }
  L.push('');
  if(SEEDS.length){ L.push('=== SecurityAccess-Seeds (für Analyse, keine persönlichen Daten) ==='); SEEDS.forEach(x=>L.push('  '+x)); L.push(''); }
  L.push('Erstellt mit SelfBike · bike.selfcoder.de');
  return L.join('\n');
}
async function saveReport(){
  if(!Object.keys(model).length){ alert(mx('Erst auslesen.')); return; }
  const f=el('bikeName'); const bike=(f?f.value:'').trim();
  if(bike.length<3){ alert(mx('Bitte gib dein Fahrrad ein (Marke und Modell) — damit wir das eingeschickte Protokoll zuordnen können.')); if(f){f.focus();f.style.borderColor='var(--self-red)';} return; }
  if(f)f.style.borderColor='';
  const slug=bike.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'rad';
  progOpen('Protokoll wird erstellt …');
  // Fehlerspeicher NICHT neu vom Rad lesen – das im Scan zwischengespeicherte Ergebnis nehmen.
  // (Nach dem Scan ist die USB-Verbindung evtl. schon weg → ein Neu-Lesen hier lief sonst in den Timeout.)
  let dtc=DTC_CACHE||{}; if(DTC_CACHE==null){ progMsg('Fehlerspeicher wird gelesen …'); try{ dtc=await readDTC(); }catch(e){} }
  const rpt=buildReport(dtc);
  try{ if(!(model&&model.__demo) && typeof window.archiveProto==='function') window.archiveProto('bes2',bike,rpt); }catch(e){}
  const blob=new Blob([rpt],{type:'text/plain;charset=utf-8'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
  a.download='selfbike-protokoll-'+slug+'-'+new Date().toISOString().slice(0,10)+'.txt';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  progFinish('ok','Protokoll gespeichert ✓', true); progMsg('Danke! Schick uns die Datei gern an info@selfcoder.de.');
}
window.saveReport=saveReport;
// Opt-in: erkannte Modell-Codes (keine Seriennummern) zur Kompatibilitätsliste beitragen.
function contributeBES2(opts){
  opts=opts||{};
  if(model&&model.__demo){ if(opts.auto)return; if(window.SelfBikeContribute)alert(window.SelfBikeContribute.demoMsg(window.__bes2lang||'de')); return; }
  if(!Object.keys(model).length){ if(opts.auto)return; alert(mx('Erst auslesen.')); return; }
  const bike=(el('bikeName')?el('bikeName').value.trim():'');
  const extras=[];
  if(model.C){ const cc=str('C','5b7c'); extras.push(cc?('Fast Charger '+cc):'Fast Charger'); }
  // Baujahr: aus dem Produktions-Eintrag der Motor-Historie (odo===0), sonst aus dem Akku-Herstelldatum (DID 0120).
  let year=null;
  try{ const rc=(model.M&&model.M.rc)||[]; for(const r of rc){ const d=r&&r.dec; if(d&&!d.empty&&d.parts&&d.parts.length>=4&&d.parts[3].num===0){ const y=d.parts[0].num; if(y>2000&&y<2100){ year=y; break; } } }
    if(!year){ const bd=model.A&&model.A.dids&&model.A.dids['0120']; const p=bd&&bd.dec&&bd.dec.parts; if(p&&p.length>=3&&p[2].num>2000&&p[2].num<2100) year=p[2].num; }
  }catch(e){}
  const payload={ sys:'bes2', model:bike, motor:str('M','5b7c'), battery:str('A','5b7c'),
    battery2:(str('A2','5b7c') || (model['A2']?'2. Akku (DualBattery)':'')), display:str('D','5b7c'),
    extras, year, ver:(window.__sbver||''), lang:(window.__bes2lang||'de') };
  if(typeof window.openContribute==='function') window.openContribute(payload, payload.lang, opts);
  else if(!opts.auto) alert(mx('Beitragen ist gerade nicht verfügbar.'));
}
window.contributeBES2=contributeBES2;
window.__buildReport=(dtc)=>buildReport(dtc); // Protokoll-Text (Seriennummern ausgeblendet) für das Support-Paket

/* ---------- Schreiben (Beta – nur sichere Wartung, Erlaubnis-Liste). KEIN Tuning, KEINE Akku-/BMS-Werte. ---------- */
async function clearFaults(onLog){
  if(!device) throw new Error('Nicht verbunden – bitte zuerst „Verbinden & Auslesen".');
  const out=[]; busy++;
  try{
    for(const t of TARGETS){
      if(t.optional && !model[t.key]) continue; // Charger nur, wenn er beim Auslesen da war
      if(t.soft) continue; // Display (Kiox/Nyon) hat keinen Fehlerspeicher – nicht löschen (sonst 14 FF… ins Leere, evtl. USB-Abbruch wie beim Lesen)
      try{
        await openSession(t);
        // ClearDiagnosticInformation: 0x14 FF FF FF (alle gespeicherten Fehler)
        let r=await request(t,Uint8Array.of(0x14,0xff,0xff,0xff));
        if(r[0]===0x7f && (r[2]===0x33||r[2]===0x22||r[2]===0x7f)){
          try{ await detectDisplaySlot(t); await precheck(t); await sendKey(t,0x11,slotOf(t)); r=await request(t,Uint8Array.of(0x14,0xff,0xff,0xff)); }catch(e){}
        }
        let msg;
        if(r[0]===0x54) msg=t.name+': Fehlerspeicher gelöscht ✓';
        else if(r[0]===0x7f) msg=t.name+': abgelehnt (NRC 0x'+pad(r[2])+')';
        else msg=t.name+': '+hex(r);
        out.push(msg); if(onLog)onLog(msg);
      }catch(e){ const m=t.name+': '+e.message; out.push(m); if(onLog)onLog(m); }
      await sleep(T.SESSION_GAP);
    }
  } finally { busy--; }
  return out;
}
// Engine-Allowlist (doppelter Boden – unabhängig vom Worker): nur diese DIDs dürfen geschrieben werden. KEIN Tuning/BMS.
const WRITE_OK={ D:['024d','024f','024b','024a','024c','0250','0251','0243','0244','0252','0253'], M:['0225','0113','0211','0301','024d','0217','0280','01a8','0125'] }; // 0217 = Schlüsselnummer Akkuschloss (reiner Info-Text, entsperrt nichts); 0280 = Licht-Leistung für die Akkureserve; 01a8 = Power Port (12 V) an/aus; 0125 = Schiebehilfe an/aus
function writeAllowed(tk,didHex){ return !!(WRITE_OK[tk] && WRITE_OK[tk].includes(didHex)); }
// Zusätzliche Bereichsprüfung: Licht-Leistung nur 3,0–18,0 W (Rohwert 30–180, 2 Byte Big-Endian), wie im Händler-Werkzeug
function valueAllowed(tk,didHex,pos,bytes){
  if(tk==='M'&&didHex==='0280'){ if(pos!==0||bytes.length!==2) return false; const v=(bytes[0]<<8)|bytes[1]; return v>=30&&v<=180; }
  if(tk==='M'&&(didHex==='01a8'||didHex==='0125')){ return pos===0&&bytes.length===1&&(bytes[0]===0||bytes[0]===1); }
  return true;
}
function tgtOf(tk){ const t=TARGETS.find(x=>x.key===tk); if(!t)throw new Error('Ziel unbekannt'); return t; }
function didArr(h){ return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16)]; }
async function readRaw(t,did){ const r=await request(t,Uint8Array.of(0x22,did[0],did[1])); if(r[0]!==0x62){ const e=new Error('Lesen abgelehnt ('+hex(r)+')'); if(r[0]===0x7f) e.nrc=r[2]; throw e; } return r.subarray(3); }
async function writeRawPdu(t,did,raw,ms){ const r=await request(t,concat([Uint8Array.of(0x2e,did[0],did[1]),raw]),ms); if(r[0]===0x6e)return true; if(r[0]===0x7f){ const e=new Error('NRC 0x'+pad(r[2])); e.nrc=r[2]; throw e; } throw new Error('unerwartet '+hex(r)); }
async function ensureUnlock(t){ try{ await detectDisplaySlot(t); await sendKey(t,0x11,slotOf(t)); }catch(e){ if(!e.nrc) throw e; } }
// Manche Motoren (z. B. BDU450CX) geben Einstell-Werte nur nach Freischaltung heraus (NRC 0x33). Jede neue
// Sitzung (10 03) setzt die Freischaltung zurück → bei 0x33 einmal freischalten und erneut lesen.
async function readFieldRaw(tk,didHex){ const t=tgtOf(tk); const did=didArr(didHex); busy++; try{ await openSession(t); await precheck(t);
  try{ return [...await readRaw(t,did)]; }
  catch(e){ if(e.nrc!==0x33) throw e; await ensureUnlock(t); return [...await readRaw(t,did)]; }
} finally{ busy--; } }
async function writeField(tk,didHex,pos,bytes){
  if(!writeAllowed(tk,didHex)) throw new Error('Diese Einstellung ist gesperrt (kein Tuning/BMS).');
  if(!valueAllowed(tk,didHex,pos,bytes)) throw new Error('Wert außerhalb des erlaubten Bereichs.');
  if(!device) throw new Error('Nicht verbunden – bitte zuerst „Verbinden & Auslesen".');
  const t=tgtOf(tk), did=didArr(didHex); busy++;
  try{
    await openSession(t); await precheck(t); await ensureUnlock(t);
    // Power Port (12 V): Daran kann das eBike-ABS hängen → bei aktivem ABS niemals schalten.
    // Lässt sich der ABS-Status nicht lesen, wird ebenfalls nicht geschrieben.
    if(tk==='M'&&didHex==='01a8'){ let abs; try{ abs=(await readRaw(t,[0x02,0x66]))[0]; }catch(_){ abs=null; }
      if(abs!==0) throw new Error('Power Port gesperrt: Das Rad meldet ABS oder der ABS-Status ist unbekannt.'); }
    const before=await readRaw(t,did); const buf=Uint8Array.from(before);
    for(let i=0;i<bytes.length;i++){ if(pos+i<buf.length) buf[pos+i]=bytes[i]&0xff; }
    await writeRawPdu(t,did,buf);
    const after=await readRaw(t,did);
    return { before:[...before], after:[...after] };
  } finally{ busy--; }
}
// Service als erledigt eintragen: legt über die Bosch-Routine 0x0361 (DU_NewServiceHistoryEntry) einen
// Service-Eintrag mit heutigem Datum + aktuellem Kilometerstand an. Das Steuergerät berechnet die nächste
// Fälligkeit neu → die „Service fällig"-Anzeige verschwindet. Das ist der Händler-Weg; das direkte Schreiben
// von 024d (0x2e) nehmen die BES2-Motoren nicht an. Kodierung aus der ODX (BDU250): 31 01 03 61
// (Jahr-2000) Monat Tag <odometer in Metern = km*1000, 4-Byte Big-Endian>. Nur dieser EINE Eintrag, read-safe.
async function logServiceDone(){
  if(!device) throw new Error('Nicht verbunden – bitte zuerst „Verbinden & Auslesen".');
  const t=tgtOf('M'); busy++;
  try{
    await openSession(t); await precheck(t); await ensureUnlock(t);
    const now=new Date();
    const yr=(now.getFullYear()-2000)&0xff, mo=(now.getMonth()+1)&0xff, dy=now.getDate()&0xff;
    const odoKm=num('M','0167')||0; const odoM=(Math.max(0,Math.round(odoKm*1000)))>>>0;
    const req=Uint8Array.of(0x31,0x01,0x03,0x61, yr, mo, dy, (odoM>>>24)&0xff,(odoM>>>16)&0xff,(odoM>>>8)&0xff,odoM&0xff);
    const r=await request(t,req,6000);
    if(r[0]===0x71) return { ok:true, odoKm, date:dy+'.'+mo+'.'+now.getFullYear() };
    if(r[0]===0x7f){ const e=new Error('NRC 0x'+pad(r[2])); e.nrc=r[2]; throw e; }
    throw new Error('unerwartet '+hex(r));
  } finally{ busy--; }
}
// Fahrstatistik zurücksetzen über die Bosch-Routine 0x0352 (DU_ResetAllStatistics, aus der ODX BDU250:
// 31 01 03 52). Setzt NUR die Fahr-/Nutzungsstatistik je Fahrmodus (Strecke + Energie) zurück, NICHT den
// Gesamt-Kilometerstand (0167) oder die Betriebsstunden (016b). Zur Sicherheit werden odo + Motorstunden
// als Rohbytes vorher/nachher verglichen: ändern sie sich, gilt der Reset als unsicher und wird gemeldet.
// Händler-Weg (slot 0 / Motor-Freischaltung, wie der Service-Reset). Read-safe für die Betriebsdaten.
async function resetRideStatistics(){
  if(!device) throw new Error('Nicht verbunden – bitte zuerst „Verbinden & Auslesen".');
  const t=tgtOf('M'); busy++;
  try{
    await openSession(t); await precheck(t); await ensureUnlock(t);
    const eq=(a,b)=>a&&b&&a.length===b.length&&a.every((x,i)=>x===b[i]);
    let odoBefore=null,hBefore=null;
    try{ odoBefore=[...await readRaw(t,[0x01,0x67])]; }catch(_){}
    try{ hBefore=[...await readRaw(t,[0x01,0x6b])]; }catch(_){}
    const r=await request(t,Uint8Array.of(0x31,0x01,0x03,0x52),6000);
    if(r[0]===0x7f){ const e=new Error('NRC 0x'+pad(r[2])); e.nrc=r[2]; throw e; }
    if(r[0]!==0x71) throw new Error('unerwartet '+hex(r));
    // Betriebsdaten nachlesen – Gesamt-km + Motorstunden MÜSSEN gleich bleiben.
    let odoSafe=null,hSafe=null;
    try{ if(odoBefore) odoSafe=eq(odoBefore,[...await readRaw(t,[0x01,0x67])]); }catch(_){}
    try{ if(hBefore) hSafe=eq(hBefore,[...await readRaw(t,[0x01,0x6b])]); }catch(_){}
    const odoKept = odoSafe!==false && hSafe!==false; // nur false, wenn nachweislich geändert
    return { ok:true, odoKept };
  } finally{ busy--; }
}
window.resetRideStatistics=resetRideStatistics;
// Mehrere Teilfelder EINER Kennung in EINER Sitzung + Freischaltung schreiben (statt pro Feld neu
// öffnen/freischalten/lesen/schreiben). Robuster und ohne die Timeouts beim Service-Reset, wo bisher
// vier Felder nacheinander je eigene Sitzung brauchten. patches: [{pos,bytes}, …]. ms: längeres Zeitfenster.
async function writeFieldMulti(tk,didHex,patches,ms){
  if(!writeAllowed(tk,didHex)||didHex==='0125') throw new Error('Diese Einstellung ist gesperrt (kein Tuning/BMS).');
  if(!device) throw new Error('Nicht verbunden – bitte zuerst „Verbinden & Auslesen".');
  const t=tgtOf(tk), did=didArr(didHex); busy++;
  try{
    await openSession(t); await precheck(t); await ensureUnlock(t);
    const before=await readRaw(t,did); const buf=Uint8Array.from(before);
    for(const p of (patches||[])){ const pos=p.pos|0; const bs=p.bytes||[]; for(let i=0;i<bs.length;i++){ if(pos+i<buf.length) buf[pos+i]=bs[i]&0xff; } }
    await writeRawPdu(t,did,buf,ms);
    const after=await readRaw(t,did);
    return { before:[...before], after:[...after] };
  } finally{ busy--; }
}
async function restoreField(tk,didHex,rawBytes){
  if(!writeAllowed(tk,didHex)) throw new Error('Gesperrt.');
  if(didHex==='0125'&&!valueAllowed(tk,didHex,0,[...rawBytes])) throw new Error('Wert außerhalb des erlaubten Bereichs.'); // Schiebehilfe: auch aus einem Backup nur 0 oder 1
  const t=tgtOf(tk), did=didArr(didHex); busy++;
  try{ await openSession(t); await precheck(t); await ensureUnlock(t); await writeRawPdu(t,did,Uint8Array.from(rawBytes)); return { after:[...await readRaw(t,did)] }; }
  finally{ busy--; }
}
// Fehlerspeicher lesen (UDS 0x19 0x02, ReportDtcByStatusMask) – je Steuergerät, read-only.
// Bei „alle Status" (0xFF) antworten Steuergeräte mit SEHR vielen Fehlern NRC 0x14 (ResponseTooLong);
// dann je Status-Bit einzeln abfragen und zusammenführen (s. u.).
async function reopenIfClosed(){ try{ if(device && device.opened===false) await device.open(); }catch(_){ } }
async function readDTC(){
  const out={};
  for(const t of TARGETS){
    if(t.optional && !model[t.key]) continue; // Charger nur, wenn er beim Auslesen da war
    // Display (Kiox/Nyon, soft) hat keinen nutzbaren Fehlerspeicher: 19 02 wird nie beantwortet,
    // läuft in 2×3 s Timeout und das reopenIfClosed/Retry reißt bei manchen Kiox die USB-Verbindung
    // ab ("USB getrennt"-Geräusch). Motor- und Akku-Fehler reichen → Display-Fehlerspeicher überspringen.
    if(t.soft) continue;
    busy++;
    try{
      // USB kann zwischen dem langen Auslesen und hier zumachen ("device closed"/Timeout):
      // einmal neu öffnen + erneut versuchen, bevor wir für dieses Steuergerät aufgeben.
      let r;
      await reopenIfClosed();
      try{ await openSession(t); r=await request(t,Uint8Array.of(0x19,0x02,0xff),T.DTC_TIMEOUT); }
      catch(e1){ await reopenIfClosed(); await sleep(T.SESSION_GAP); await openSession(t); r=await request(t,Uint8Array.of(0x19,0x02,0xff),T.DTC_TIMEOUT); }
      const list=[];
      const absorb=(resp)=>{ if(!(resp[0]===0x59 && resp[1]===0x02))return; for(let i=3;i+3<resp.length;i+=4){ const code=(resp[i]<<16)|(resp[i+1]<<8)|resp[i+2]; const status=resp[i+3]; if(code===0)continue; const h=code.toString(16).toUpperCase().padStart(6,'0'); if(!list.some(x=>x.code===h)) list.push({code:h,status}); } };
      if(r[0]===0x59 && r[1]===0x02){ absorb(r); out[t.key]=list; }
      else if(r[0]===0x7f && r[2]===0x14){
        // ResponseTooLong: zu viele Fehler für „alle Status" (0xFF) auf einmal. Je Status-Bit einzeln
        // abfragen (kleinere Antworten) und zusammenführen; Doppelte werden verworfen.
        for(const m of [0x01,0x02,0x04,0x08,0x10,0x20,0x40,0x80]){
          try{ const rr=await request(t,Uint8Array.of(0x19,0x02,m),T.DTC_TIMEOUT); absorb(rr); }catch(e){}
          await sleep(T.DID_GAP);
        }
        out[t.key]=list;
      }
      else if(r[0]===0x7f){ out[t.key]={error:'NRC 0x'+pad(r[2])}; busy--; await sleep(T.SESSION_GAP); continue; }
      else out[t.key]=list;
    }catch(e){ out[t.key]={error:e.message}; }
    finally{ busy--; }
    await sleep(T.SESSION_GAP);
  }
  return out;
}
/* ---------- Experiment: Zweiten Akku suchen (read-only) ----------
   Doppelakku-Räder (DualBattery) haben einen zweiten Akku, der über eine eigene CAN-Adresse
   redet. Der normale Auslese-Lauf fragt nur Motor 0x20 / Akku 0x22 / Display 0x3a ab und sieht
   deshalb immer nur EINEN Akku. Diese Suche macht NUR LESENDE Dinge:
     1) Adress-Sonde: an eine Reihe weiterer CAN-Adressen ein harmloses „10 03" (Sitzung öffnen)
        schicken und JEDE Antwort (auch negative 7F) mitschneiden. Antwortet eine unbekannte
        Adresse, ist das ein Kandidat für den zweiten Akku-Knoten.
     2) MULTIID des erkannten Akkus mitlesen (22 01 10 / 22 01 11) — die 29-Bit-Kennung, über die
        Doppelakkus sich unterscheiden. Dient als Vergleichswert.
   Es wird nichts geschrieben, nichts freigeschaltet, nichts verändert. */
function probeOne(tx,uds,ms){
  return new Promise(async resolve=>{
    SNIFF=[];
    try{ await rawWrite(frame(tx,concat([Uint8Array.of(uds.length),Uint8Array.from(uds)]))); }catch(e){}
    setTimeout(()=>{ const got=SNIFF||[]; SNIFF=null;
      const seen=new Set(), out=[];
      for(const g of got){ if(seen.has(g.src))continue; seen.add(g.src); out.push(g); }
      resolve(out);
    }, ms||260);
  });
}
// Einen DID read-only abfragen; liefert {hex, ascii, ok} (ok = positive 0x62-Antwort).
async function tryDid(t,did){
  try{ const r=await request(t,Uint8Array.of(0x22,did[0],did[1]));
    return { hex:hex(r), ascii:(r[0]===0x62?asciiOf(r.subarray(3)):''), ok:r[0]===0x62 }; }
  catch(e){ return { hex:e.message, ascii:'', ok:false }; }
}
// Einen neu gefundenen Knoten (Kandidat 2. Akku) auslesen: Sitzung → SecurityAccess (Slot 1 = Akku,
// Seed→Key wie beim Haupt-Akku) → Produktcode/Ladestand/MULTIID. NUR LESEN, keine Writes.
async function akku2ReadNode(tx,rx){
  const out=[]; const add=(s,cls)=>{ out.push(s); log(s,cls||''); };
  const t2={ name:'Akku-2-Knoten 0x'+pad(rx), tx, rx, slot:1, kontext:[0x22,0x05,0x01] };
  add('');
  add('=== Akku-2-Suche · Knoten 0x'+pad(rx)+' auslesen (SecurityAccess, nur gelesen) ===');
  try{
    await reopenIfClosed(); await openSession(t2);
    try{ await precheck(t2); }catch(e){ add('  Kontext (01 05 01): '+e.message,'warn'); }
    const pc0=await tryDid(t2,[0x5b,0x7c]);
    add('  Produktcode (5b 7c) ohne Freischaltung: '+pc0.hex+(pc0.ok&&pc0.ascii?' = '+pc0.ascii:''), pc0.ok?'ok':'warn');
    let unlocked=false;
    try{ unlocked=await sendKey(t2,0x11,1); add('  SecurityAccess (Slot 1 = Akku): '+(unlocked?'freigeschaltet ✓':'abgelehnt'), unlocked?'ok':'warn'); }
    catch(e){ add('  SecurityAccess (Slot 1) fehlgeschlagen: '+e.message,'no'); }
    const fields=[
      ['Produktcode (5b 7c)',[0x5b,0x7c],true],
      ['Software-Version (01 03)',[0x01,0x03],false],
      ['Herstelldatum (01 20)',[0x01,0x20],false],
      ['Akku-Variante (01 21)',[0x01,0x21],false],
      ['Nennenergie (02 a0)',[0x02,0xa0],false],
      ['Ladestand % (05 10)',[0x05,0x10],false],
      ['MULTIID 29-Bit (01 10)',[0x01,0x10],false],
      ['MULTIID LastWorking (01 11)',[0x01,0x11],false],
    ];
    for(const [lbl,did,ascii] of fields){
      const r=await tryDid(t2,did);
      add('  '+lbl+': '+r.hex+(ascii&&r.ok&&r.ascii?' = '+r.ascii:''), r.ok?'ok':'warn');
      await sleep(T.DID_GAP);
    }
  }catch(e){ add('  Knoten-Sitzung fehlgeschlagen: '+e.message,'no'); }
  return out;
}
async function akku2Probe(){
  const lines=[]; const add=(s,cls)=>{ lines.push(s); log(s,cls||''); };
  busy++; // Keepalive (3e 00 an alle Ziele) während der Sonde aussetzen – sonst Querantworten
  try{
    await reopenIfClosed();
    add('=== Akku-2-Suche · Adress-Sonde (nur gelesen: 10 03 = Sitzung öffnen) ===');
    const known=new Set([0x20,0x21,0x22,0x23,0x3a,0x3d,0x6e,0x6f]); // Motor/Akku/Display/Charger TX+RX
    const addrs=[]; for(let a=0x10;a<=0x4e;a+=2){ if(!known.has(a)) addrs.push(a); }
    let hits=0, news=0; const newHits=[];
    for(const tx of addrs){
      progMsg('Adress-Sonde … 0x'+pad(tx));
      const got=await probeOne(tx,[0x10,0x03]);
      for(const g of got){
        const isNew=!known.has(g.src); if(isNew){ news++; if(!newHits.some(h=>h.src===g.src)) newHits.push({tx,src:g.src}); } hits++;
        add('  TX 0x'+pad(tx)+' → Antwort von Adresse 0x'+pad(g.src)+': '+hex(Uint8Array.from(g.bytes))+(isNew?'   << NEUE ADRESSE':'   (bekannt)'), isNew?'ok':'rx');
      }
      await sleep(40);
    }
    add('Adress-Sonde fertig: '+hits+' Antwort(en), davon '+news+' von neuer Adresse'
        +(news?' — vielversprechend, hier könnte der zweite Akku sitzen.':' — über USB ist kein zweiter Knoten sichtbar.'));
    add('');
    add('=== Akku-2-Suche · MULTIID des erkannten Akkus (nur gelesen) ===');
    const akku=TARGETS.find(x=>x.key==='A');
    try{
      await reopenIfClosed(); await openSession(akku);
      const fields=[['Unique29BitCanIdentifier (22 01 10)',[1,0x10]],['LastWorkingIdentity (22 01 11)',[1,0x11]]];
      for(const [lbl,did] of fields){
        try{ const r=await request(akku,Uint8Array.of(0x22,did[0],did[1]));
          add('  '+lbl+': '+hex(r), r[0]===0x62?'ok':'warn'); }
        catch(e){ add('  '+lbl+': '+e.message,'no'); }
        await sleep(T.DID_GAP);
      }
    }catch(e){ add('  Akku-Sitzung fehlgeschlagen: '+e.message,'no'); }
    // Jeden neu gefundenen Knoten auslesen (Kandidat für den 2. Akku) – SecurityAccess + Lesen, read-only.
    for(const h of newHits){
      try{ const r=await akku2ReadNode(h.tx,h.src); for(const s of r) lines.push(s); }
      catch(e){ add('  Knoten 0x'+pad(h.src)+': '+e.message,'no'); }
    }
    return lines.join('\n');
  } finally { busy--; }
}
async function runAkku2(){
  const bikeEl=el('bikeName'); const bike=(bikeEl&&bikeEl.value.trim())||autoBikeName()||'—';
  if(!device){ try{ alert(mx('Bitte zuerst im Tab „Mein E-Bike" auf „Verbinden" tippen und das Rad auslesen. Danach hier die Suche starten.')); }catch(e){} return; }
  progOpen('Zweiten Akku suchen …');
  try{
    progMsg('Suche läuft … (nur gelesen)'); setStatus('Akku-2-Suche …','busy');
    const body=await akku2Probe();
    const hdr=[
      'SelfBike · BES2 (Gen2–4) — Experiment: Zweiten Akku suchen',
      'Fahrrad: '+bike,
      'Datum: '+new Date().toLocaleString('de-DE'),
      'Hinweis: Es wurde nur gelesen/gesucht — nichts geschrieben oder verändert.',
      'Bitte diese Datei an info@selfcoder.de senden.',
      ''
    ].join('\n');
    const txt=hdr+body+'\n\nErstellt mit SelfBike · bike.selfcoder.de';
    const slug=(String(bike).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'rad');
    const blob=new Blob([txt],{type:'text/plain;charset=utf-8'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
    a.download='selfbike-akku2-'+slug+'-'+new Date().toISOString().slice(0,10)+'.txt';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),2000);
    try{ if(typeof window.archiveProto==='function') window.archiveProto('bes2-akku2',bike,txt); }catch(e){}
    setStatus('Akku-2-Suche fertig ✓','on');
    progFinish('ok','Suche fertig ✓', false);
    progMsg('Ergebnis gespeichert. Schick die Datei bitte an info@selfcoder.de.');
  }catch(e){
    setStatus('Fehler: '+e.message,'err'); log(e.message,'no');
    progFinish('err','Fehler bei der Suche',false); progMsg(e.message);
    try{ if(typeof window.recordError==='function') window.recordError('akku2',e.message); }catch(_){}
  }
}
window.runAkku2=runAkku2;

window.__bikeWrite={ clearFaults, readFieldRaw, writeField, writeFieldMulti, restoreField, readDTC:()=>(DTC_CACHE!=null?Promise.resolve(DTC_CACHE):readDTC()), logServiceDone, resetRideStatistics };
window.__scan=scan; // damit die „Mein E-Bike"-Hülle den Scan starten und abwarten kann
// TX/RX-Übertragungsverlauf als Text (für das Support-Paket, damit man sieht, wo z. B. das Fehlerlesen hängt).
window.__diagLog=()=>{ try{ return logEl ? Array.from(logEl.children).map(d=>d.textContent).join('\n') : ''; }catch(e){ return ''; } };

/* ---------- Init ---------- */
function init(){
  logEl=document.createElement('div'); logEl.style.display='none'; document.body.appendChild(logEl);
  el('scan').onclick=scan; const s2=el('scan2'); if(s2)s2.onclick=scan;
  const a2=el('akku2'); if(a2)a2.onclick=runAkku2; // Experiment „Zweiten Akku suchen" (read-only)
  const pd=el('progDone'); if(pd)pd.onclick=progClose;
  const pm=el('prog'); if(pm)pm.addEventListener('click',e=>{ if(e.target===pm && el('progDone').style.display!=='none') progClose(); });
}
init();
