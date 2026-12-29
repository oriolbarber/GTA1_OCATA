/* Escenes 3D: petits jocs o interiors en 3D que s'obren a pantalla completa dins del joc i, en sortir, hi tornen amb un resultat.
   Cada escena és una pàgina a part (petanca/index.html, per exemple) en un marc: només es baixa quan s'hi entra i, en sortir-ne, es treu del tot i allibera la memòria.
   Mentre n'hi ha una d'oberta, la ciutat no es mou ni es dibuixa i el seu so s'atura.

   Per obrir-ne una:   ESCENES.obre('petanca/index.html',{nom:'La petanca',dades:{...}}).then(r=>{...})
     dades   el que necessita l'escena (només dades, es passen amb postMessage)
     r       el que torna l'escena en sortir, o null si no s'ha pogut obrir o s'ha tancat des d'aquí

   Dins de l'escena, js/pont.js (còpia a petanca/js/pont.js): PONT.dins diu si s'ha obert des del joc, await PONT.inici són les dades,
   PONT.surt(r) torna al joc i PONT.enrere=fn rep la tecla Esc o el botó Enrere de l'Android.

   Una escena nova: la carpeta, a la llista ESCENES de publica.py i d'android/munta.py, i al patró d'escenes de web/sw.js.
   Les escenes comparteixen three.js, que és a tres/. */
const ESCENES=(()=>{
'use strict';
let K=null,o=null;
const lliga=k=>{K=k};
// En sortir, primer es torna el control al joc (teclat, dits i ratolí) i l'escena, ja amagada, es treu un moment després: treure-la de cop amb el focus o el ratolí encara a dins pot deixar el joc sense resposta
function tanca(r){if(!o)return;const q=o;o=null;clearTimeout(q.t);try{q.m.blur();document.pointerLockElement&&document.exitPointerLock()}catch{}
 q.d.style.display='none';document.body.classList.remove('escena');K.G.pausa=false;torna();K.so(true);setTimeout(()=>{q.m.src='about:blank';q.d.remove();if(!o)torna()},350);q.fi(r??null)}
// dispatchEvent('blur') oblida tecles i dits que hagin quedat a mig prémer
function torna(){window.focus();K.neteja();dispatchEvent(new Event('blur'))}
// Dins d'un altre marc (l'artefacte), el teclat torna al joc al primer toc o clic
addEventListener('pointerdown',()=>{if(!o&&!document.hasFocus())window.focus()},true);
const diu=x=>o?.m.contentWindow?.postMessage(x,'*');
function obre(url,{nom='',dades={}}={}){if(o||!K)return Promise.resolve(null);
 return new Promise(fi=>{K.neteja();K.G.pausa=true;K.so(false);
  const d=document.createElement('div'),m=document.createElement('iframe'),p=document.createElement('p'),b=document.createElement('button');
  d.id='escena';d.setAttribute('role','dialog');d.setAttribute('aria-label',nom);m.title=nom;m.allow='autoplay; fullscreen; gamepad';p.textContent='Carregant…';b.type='button';b.textContent='Torna al joc';b.hidden=true;b.onclick=()=>tanca(null);
  d.append(p,b,m);document.body.append(d);document.body.classList.add('escena');
  o={d,m,p,b,fi,dades,t:setTimeout(()=>{if(!o)return;p.textContent='Costa de carregar. Hi ha connexió?';b.hidden=false},12000)};
  m.onload=()=>m.focus();m.src=url})}
addEventListener('message',e=>{if(!o||e.source!==o.m.contentWindow||!e.data)return;const g=e.data.gto;
 if(g=='hola'){clearTimeout(o.t);o.d.classList.add('llesta');diu({gto:'inici',dades:o.dades});o.m.focus()}
 else if(g=='surt')tanca(e.data.r)});
// Esc, també el botó Enrere de l'Android, va a l'escena. La resta de tecles tampoc no han de moure la ciutat
for(const k of['keydown','keyup'])addEventListener(k,e=>{if(!o)return;e.stopImmediatePropagation();if(k=='keydown'&&e.key=='Escape'){if(o.d.classList.contains('llesta'))diu({gto:'enrere'});else tanca(null)}},true);
document.addEventListener('visibilitychange',()=>{if(o&&!document.hidden)setTimeout(()=>o&&K.so(false),0)});
return{lliga,obre,oberta:()=>!!o}})();
