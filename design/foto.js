// Eigenes Radfoto: alles passiert im Browser, nichts wird übertragen. Aufbewahrt in IndexedDB.
import { dialog, ic } from './dialog.js';
import { T } from './sprache.js';
export const TEILPT={Akku:[.505,.44],Motor:[.445,.63],Licht:[.61,.215],ABS:[.653,.615],Bedienteil:[.54,.235],Schaltung:[.325,.665]};
let roh=null;
const FB=1646,FH=926;
const klemm=(v,a,b)=>Math.min(b,Math.max(a,v));
const db=f=>new Promise((ja,nein)=>{const o=indexedDB.open('selfbike-design',1);o.onupgradeneeded=()=>o.result.createObjectStore('foto');o.onerror=()=>nein(o.error);
 o.onsuccess=()=>{const t=o.result.transaction('foto','readwrite'),r=f(t.objectStore('foto'));t.oncomplete=()=>{o.result.close();ja(r.result)};t.onerror=t.onabort=()=>{o.result.close();nein(t.error)}}});
const stufe=(l,x,y)=>{let i=1;while(i<x.length-1&&l>x[i])i++;return y[i-1]+(y[i]-y[i-1])*Math.min(1,Math.max(0,(l-x[i-1])/(x[i]-x[i-1])))};
const LX=[0,.09,.2,.4,.7,1],LR=[.012,.03,.07,.15,.36,.8],LG=[.02,.06,.17,.34,.58,.9],LB=[.03,.07,.16,.295,.53,.88];
const TAB=Array.from({length:256},(_,i)=>[LR,LG,LB].map(k=>stufe(i/255,LX,k)*255));
// Ausschnitt zeichnen: k = Zoom, x/y = Verschiebung in Bildpunkten der Bühne
function legHin(c,e,b=FB){const q=c.getContext('2d',{willReadFrequently:true}),h=b*FH/FB;c.width=b;c.height=Math.round(h);const s=Math.min(FB/roh.width,FH/roh.height)*e.k*b/FB,w=roh.width*s,g=roh.height*s;
q.drawImage(roh,(b-w)/2+e.x*b/FB,(h-g)/2+e.y*b/FB,w,g);if(e.look==='self')ton(q,c.width,c.height);
 const l=(b-w)/2+e.x*b/FB,o=(h-g)/2+e.y*b/FB;rand(c,Math.max(0,l),Math.max(0,o),Math.min(c.width,l+w),Math.min(c.height,o+g))}
// SelfBike-Look: Helligkeit angleichen, in Teal tönen, warme Farben (Gold, Rot, Orange) behalten
function ton(q,w,h){const d=q.getImageData(0,0,w,h),a=d.data,H=new Uint32Array(256);let n=0;
 for(let i=0;i<a.length;i+=16)if(a[i+3]){H[(a[i]*.3+a[i+1]*.59+a[i+2]*.11)|0]++;n++}
 const an=p=>{let s=0;for(let i=0;i<256;i++){s+=H[i];if(s>=n*p)return i}return 255},t=an(.02),m=an(.5),o=Math.max(an(.985),t+125),mm=klemm((m-t)/(o-t),.08,.92),ex=klemm(Math.log(.3)/Math.log(mm),.72,1.9);
 const T=Array.from({length:256},(_,i)=>TAB[Math.round(255*Math.pow(klemm((i-t)/(o-t),0,1),ex))]);
 for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;const l=(a[i]*.3+a[i+1]*.59+a[i+2]*.11)|0,z=T[l],s=Math.max(a[i],a[i+1],a[i+2])-Math.min(a[i],a[i+1],a[i+2]),f=a[i]>=a[i+2]?klemm((s-45)/60,0,1)*.8:0;
  for(let j=0;j<3;j++)a[i+j]=z[j]*(1-f)+a[i+j]*f}q.putImageData(d,0,0)}
// Fotokanten weich ins Dunkle auslaufen lassen, damit jedes Bild auf die Bühne passt
function rand(c,l,o,r,u){const q=c.getContext('2d');if(r-l<4||u-o<4)return;q.globalCompositeOperation='destination-in';
 for(const v of [[l,0,r,0],[0,o,0,u]]){const g=q.createLinearGradient(...v);for(const [p,s] of [[0,0],[.05,.2],[.1,.65],[.16,1],[.84,1],[.9,.65],[.95,.2],[1,0]])g.addColorStop(p,`rgba(0,0,0,${s})`);q.fillStyle=g;q.fillRect(0,0,c.width,c.height)}q.globalCompositeOperation='source-over'}

const alsBlob=c=>new Promise((ja,nein)=>c.toBlob(b=>b?ja(b):nein(Error('leer')),'image/webp',.88));
export const ladeFoto=()=>db(s=>s.get('rad')).then(x=>x&&x.blob&&x.pts?x:null).catch(()=>null);

export const ladePunkte=()=>db(s=>s.get('punkte')).then(x=>x&&Object.keys(TEILPT).every(k=>Array.isArray(x[k]))?x:null).catch(()=>null);

// Fenster in drei Schritten: Bild, Ausschnitt, Punkte. fertig(foto|null) meldet das Ergebnis zurück.
// Ohne eigenes Foto lassen sich die Punkte auf dem Beispielfoto verschieben (std), gespeichert nur im Browser.
export function fotoFenster({eigen,std,nurPunkte,teile,name,fertig,punkteFertig}){
 let e=null,vor='';const d=dialog();const aus=()=>{if(vor.startsWith('blob:'))URL.revokeObjectURL(vor);roh=null};d.addEventListener('close',aus,{once:true});
 const kopf=t=>`<div class="d-kopf"><h2 tabindex="-1">${t}</h2><button class="d-zu" data-x="zu" aria-label="${T('zu')}">${ic('x')}</button></div>`;
 const zeig=(h,breit)=>{d.classList.toggle('d-breit',!!breit);d.innerHTML=h;d.scrollTop=0;d.querySelector('h2').focus()};
 const melde=t=>{let p=d.querySelector('.d-melde');if(!p){p=document.createElement('p');p.className='d-melde';p.setAttribute('role','alert');d.append(p)}p.textContent=t};
 const bild=()=>zeig(kopf(T('bildTitel'))+`<p>${T(eigen?'bildIst':'bildNeu')} ${T('bildBleibt')}</p><p>${T('bildTipp')}</p><div class="d-tasten"><input class="d-datei" id="dDatei" type="file" accept="image/*"><label class="d-haupt" for="dDatei">${ic('camera')}${T(eigen?'fotoAnderes':'fotoEigen')}</label>${eigen?`<button class="d-neben" data-x="punkte">${T('punkte')}</button><button class="d-neben rot" data-x="weg">${T('fotoWeg')}</button>`:''}</div>`);
 const waehle=async f=>{if(!f)return;if(f.size>40e6)return melde(T('zuGross'));
  let b;try{b=await createImageBitmap(f,{imageOrientation:'from-image'})}catch(x){return melde(T('nichtLesbar'))}
  const s=Math.min(1,2400/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close();
  roh=c;e={k:c.width/c.height<1.25?.62*FB/(c.width*Math.min(FB/c.width,FH/c.height)):1,x:0,y:0,look:'self',pts:structuredClone(TEILPT)};rahmen()};
 function rahmen(){zeig(kopf(T('mitte'))+`<canvas class="d-box" tabindex="0" role="img" aria-label="${T('canvas')}"></canvas><label class="d-zoom">${ic('minus')}<input type="range" min=".5" max="6" step=".01" value="${e.k}" aria-label="${T('groesse')}">${ic('plus')}</label><div class="d-look" role="group" aria-label="${T('farben')}"><button data-x="look" data-look="self" aria-pressed="true">${T('look')}</button><button data-x="look" data-look="echt" aria-pressed="false">${T('echt')}</button></div><div class="d-tasten"><button class="d-haupt" data-x="weiter">${T('weiter')}</button></div>`,1);
  const c=d.querySelector('canvas'),r=d.querySelector('input');let wart=0;const jetzt=()=>legHin(c,e,820),mal=()=>{if(!wart)wart=requestAnimationFrame(()=>{wart=0;jetzt()})};d.mal=mal;jetzt();
  const zoome=k=>{k=klemm(k,.5,6);const f=k/e.k;e.x*=f;e.y*=f;e.k=k},finger=new Map();let ab=0;
  c.onpointerdown=v=>{c.setPointerCapture(v.pointerId);finger.set(v.pointerId,[v.clientX,v.clientY]);ab=0};
  c.onpointerup=c.onpointercancel=v=>{finger.delete(v.pointerId);ab=0};
  c.onpointermove=v=>{const p=finger.get(v.pointerId);if(!p)return;const m=FB/c.clientWidth;
   if(finger.size===1){e.x=klemm(e.x+(v.clientX-p[0])*m,-FB*1.5,FB*1.5);e.y=klemm(e.y+(v.clientY-p[1])*m,-FH*1.5,FH*1.5)}
   finger.set(v.pointerId,[v.clientX,v.clientY]);
   if(finger.size===2){const [a,q]=[...finger.values()],n=Math.hypot(a[0]-q[0],a[1]-q[1]);if(ab)zoome(e.k*n/ab);ab=n;r.value=e.k}mal()};
  r.oninput=()=>{zoome(+r.value);mal()};
  c.onkeydown=v=>{const s={ArrowLeft:[-20,0],ArrowRight:[20,0],ArrowUp:[0,-20],ArrowDown:[0,20]}[v.key];if(!s)return;v.preventDefault();e.x+=s[0];e.y+=s[1];mal()}}
 function nurPkt(){if(eigen){e={blob:eigen.blob,pts:structuredClone(eigen.pts)};vor=URL.createObjectURL(e.blob)}else{e={pts:structuredClone(std.pts)};vor=std.url}punkte()}
 function punkte(){const A=e.blob?{x:0,y:0,s:1}:{x:.12,y:.13,s:.74},zu=(v,i)=>(v-(i?A.y:A.x))/A.s*100+'%',zeige=Object.keys(TEILPT).filter(k=>!nurPunkte||teile.includes(k));zeig(kopf(T('ziehen'))+`<div class="d-box"><div class="d-aus"><img src="${vor}" alt="${T('deinRad')}" style="position:absolute;max-width:none;width:${100/A.s}%;height:${100/A.s}%;left:${zu(0,0)};top:${zu(0,1)}"></div>${zeige.map(k=>`<button class="d-zieh" data-pt="${k}" style="left:${zu(e.pts[k][0],0)};top:${zu(e.pts[k][1],1)}" aria-label="${T('teilSchieb',name(k))}"><i></i><span>${name(k)}</span></button>`).join('')}</div><div class="d-tasten" style="margin-top:34px"><button class="d-haupt" data-x="fertig">${T('fertig')}</button><button class="d-neben" data-x="anfang">${T('reset')}</button></div>`,1);
  for(const b of d.querySelectorAll('.d-zieh')){const n=b.dataset.pt,box=b.parentNode,setz=(x,y)=>{e.pts[n]=[klemm(x,A.x+.04*A.s,A.x+.96*A.s),klemm(y,A.y+.05*A.s,A.y+.95*A.s)];b.style.left=zu(e.pts[n][0],0);b.style.top=zu(e.pts[n][1],1)};let v=null;
   b.setz=setz;b.onpointerdown=p=>{b.setPointerCapture(p.pointerId);v=[p.clientX,p.clientY,...e.pts[n]];b.classList.add('an')};
   b.onpointermove=p=>{if(v)setz(v[2]+(p.clientX-v[0])/box.clientWidth*A.s,v[3]+(p.clientY-v[1])/box.clientHeight*A.s)};
   b.onpointerup=b.onpointercancel=()=>{v=null;b.classList.remove('an')};
   b.onkeydown=p=>{const s={ArrowLeft:[-.01,0],ArrowRight:[.01,0],ArrowUp:[0,-.01],ArrowDown:[0,.01]}[p.key];if(!s)return;p.preventDefault();setz(e.pts[n][0]+s[0],e.pts[n][1]+s[1])}}}
 // Kein Nachrollen nach dem Schieben, sonst verschluckt der Browser das nächste Tippen
 for(const x of ['touchstart','touchmove'])d.addEventListener(x,v=>{if(v.target.closest('canvas,.d-zieh'))v.preventDefault()},{passive:false});
 d.addEventListener('change',v=>{if(v.target.type==='file'){waehle(v.target.files[0]);v.target.value=''}});
 d.addEventListener('click',async v=>{const b=v.target.closest('[data-x]');if(!b)return;const x=b.dataset.x;
  try{if(x==='zu')d.close();
  else if(x==='look'){e.look=b.dataset.look;for(const y of b.parentNode.children)y.setAttribute('aria-pressed',y===b);d.mal()}
  else if(x==='weiter'){b.disabled=true;const c=document.createElement('canvas');legHin(c,e);e.blob=await alsBlob(c);vor=URL.createObjectURL(e.blob);punkte()}
  else if(x==='punkte')nurPkt();
  else if(x==='anfang'){for(const p of d.querySelectorAll('.d-zieh'))p.setz(...TEILPT[p.dataset.pt])}
  else if(x==='fertig'&&!e.blob){b.disabled=true;const p=e.pts;await db(s=>s.put(p,'punkte')).catch(()=>{});punkteFertig(p);d.close()}
  else if(x==='fertig'){b.disabled=true;const f={blob:e.blob,pts:e.pts};let ok=1;try{await db(s=>s.put(f,'rad'))}catch(y){ok=0}fertig(f);if(ok)d.close();else{bild();melde(T('nurJetzt'))}}
  else if(x==='weg'&&confirm(T('wegFrage'))){await db(s=>s.delete('rad'));fertig(null);d.close()}}
  catch(y){b.disabled=false;melde(T('kaputt'))}});
 if(nurPunkte)nurPkt();else bild()}
