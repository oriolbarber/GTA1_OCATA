/* Top 10 públic, estil recreativa. Les puntuacions es guarden en un full de Google amb el guió top10/Codi.gs.
   ADRECA és la de la implementació del guió (acaba en /exec); buida, el joc només ensenya la puntuació pròpia.
   Només s'envien les tres inicials, els punts i un codi a l'atzar de la partida, i no pas abans que el jugador hi posi les inicials.
   A la web i a l'app també s'hi compten les visites, les partides i el temps jugat de cada dia, sense cap codi ni res que digui qui juga.
   Una visita porta tres sí o no: si és la primera del dispositiu, si és la primera del dia i si és un mòbil. Un dispositiu no compta si s'ha obert un cop amb ?meu=1 (amb ?meu=0 torna a comptar) o tocant set cops seguits el títol del Top 10.
   Desat a S.rq: {id: codi de la partida, ini: inicials, mes: millor puntuació, env: última puntuació que ha arribat al rànquing}. */
const Top10=(()=>{
'use strict';
const ADRECA='https://script.google.com/macros/s/AKfycbxtY44UVEK7NsRMH5xmcoYmsBJIsi7cRH9dRCV43EKWpcCt9GdsJumywigt7q8LzTXI/exec';
const WEB='https://oriolbarber.github.io/GTA1_OCATA/',CLAU='gto1.top10',CADA=3e5; // CADA: mil·lisegons entre enviaments mentre es juga
// Lletra de màquina recreativa, de 5 × 7 punts: cinc columnes per caràcter, en hexadecimal
const LL={0:'3e5149453e',1:'00427f4000',2:'4261514946',3:'2141454b31',4:'1814127f10',5:'2745454539',6:'3c4a494930',7:'0171090503',8:'3649494936',9:'064949291e',
 A:'7e1111117e',B:'7f49494936',C:'3e41414122',D:'7f4141221c',E:'7f49494941',F:'7f09090901',G:'3e4149497a',H:'7f0808087f',I:'00417f4100',J:'2040413f01',K:'7f08142241',L:'7f40404040',M:'7f020c027f',
 N:'7f0408107f',O:'3e4141413e',P:'7f09090906',Q:'3e4151215e',R:'7f09192946',S:'4649494931',T:'01017f0101',U:'3f4040403f',V:'1f2040201f',W:'3f4038403f',X:'6314081463',Y:'0708700807',Z:'6151494543','.':'0000600000','-':'0808080808'};
function punts(t){let d='',x=0;for(const c of String(t)){const g=LL[c];if(g)for(let i=0;i<5;i++){const v=parseInt(g.substr(i*2,2),16);for(let y=0;y<7;y++)if(v>>y&1)d+=`M${x+i} ${y}h1v1h-1z`}x+=c=='.'?4:c==' '?4:6}
 return`<svg class="px" viewBox="0 0 ${Math.max(1,x-1)} 7" style="--n:${Math.max(1,x-1)}" shape-rendering="crispEdges" aria-hidden="true"><path d="${d}" fill="currentColor"/></svg>`}
const llegeix=k=>{try{return localStorage.getItem(k)}catch{return null}},escriu=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch{}};
// Dispositius propis, que no compten
const MEU='gto1.meu',VIST='gto1.visita',DIA='gto1.comptat',DESCANS=18e5; // DESCANS: fins que no fa mitja hora de l'última activitat, continua sent la mateixa visita
const dirMeu=v=>v?'Aquest dispositiu ja no compta a les visites':'Aquest dispositiu torna a comptar a les visites';
const posaMeu=v=>{escriu(MEU,v?'1':'');return!!llegeix(MEU)===v?dirMeu(v):'Aquest navegador no deixa desar-ho'};
const xifra=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,'.'),BE=/^[A-Z]{3}$/;

return function(K){
 let llista=null,pos=0,ultim=0,enviant=null,avisat=false,mirat=false;
 const neta=l=>Array.isArray(l)?l.filter(q=>Array.isArray(q)&&BE.test(q[0])&&Number.isFinite(q[1])).slice(0,10):null;
 try{llista=neta(JSON.parse(localStorage.getItem(CLAU)))}catch{}
 // Cada partida té el seu codi: una partida nova és una fila nova, i la mateixa partida passada a un altre dispositiu continua la seva
 const rq=()=>{const s=K.S,r=s.rq||(s.rq={id:'',ini:'',mes:0,env:0});if(!/^p[0-9a-f]{16}$/.test(r.id))r.id='p'+Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('');if(!BE.test(r.ini))r.ini='';return r};
 const total=()=>Math.max(0,Math.round(K.parts().reduce((a,p)=>a+p[1],0)));
 const mesura=()=>{const r=rq();r.mes=Math.max(r.mes||0,total());return r};
 async function demana(cos){
  const o=cos?{method:'POST',body:JSON.stringify(cos),keepalive:true}:{}; // text pla: així el navegador no fa cap consulta prèvia, que el guió no sap respondre
  const r=await fetch(ADRECA,{...o,credentials:'omit',signal:AbortSignal.timeout(20000)}),d=await r.json();
  if(d.error)throw Object.assign(Error(d.error),{motiu:d.error});
  const l=neta(d.top);if(!l)throw Error('resposta');llista=l;pos=d.pos||0;try{localStorage.setItem(CLAU,JSON.stringify(l))}catch{}return d}
 // Envia la millor puntuació si hi ha inicials; si no, només llegeix la llista. Mai no n'hi ha dos alhora
 function sincronitza(){if(!ADRECA)return Promise.reject(Error('sense'));if(enviant)return enviant;const r=mesura(),n=r.mes;ultim=Date.now();
  return enviant=demana(r.ini?{p:r.id,i:r.ini,n}:null).then(()=>{if(r.ini)r.env=n}).finally(()=>{enviant=null})}
 const pendent=()=>{const r=mesura();return!!(ADRECA&&r.ini&&r.mes>r.env)};
 const enSilenci=()=>sincronitza().catch(()=>{});
 setInterval(()=>{if(!K.G.on||document.hidden)return;const r=mesura();if(!ADRECA)return;
  if(pendent()&&Date.now()-ultim>CADA)return enSilenci();
  if(!r.ini&&!mirat){mirat=true;return enSilenci()}
  if(!r.ini&&!avisat&&!K.G.pausa&&!K.G.est&&llista&&r.mes>=2e4&&(llista.length<10||r.mes>llista[9][1])){avisat=true;K.avis('Ja entres al top 10! Posa-hi les inicials al menú')}},5000);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&K.G.on&&pendent())enSilenci()});

 // Visites i partides. Des de l'enllaç de Claude, en local o amb un navegador de proves no es compta res
 const comptable=()=>ADRECA&&(location.hostname=='oriolbarber.github.io'||window.AppJoc)&&!navigator.webdriver&&!llegeix(MEU);
 const compta=async o=>{if(!comptable())return false;try{return!!(await(await fetch(ADRECA,{method:'POST',body:JSON.stringify(o),keepalive:true,credentials:'omit'})).json()).ok}catch{return false}};
 const visita=()=>{const ara=Date.now(),fa=ara-(+llegeix(VIST)||0);escriu(VIST,String(ara));if(!comptable()||fa>=0&&fa<=DESCANS)return;
  const avui=new Date().toDateString(),dia=llegeix(DIA);compta({v:'visita',nou:!dia,dia:dia!=avui,mobil:matchMedia('(pointer:coarse)').matches}).then(ok=>{if(ok)escriu(DIA,avui)})/* si no ha arribat al full, el dispositiu encara és nou */};
 {const m=/[?&]meu=([01])(?:&|$)/.exec(location.search);
  if(m){const t=posaMeu(m[1]=='1');history.replaceState(null,'',location.pathname+location.hash);setTimeout(()=>K.plafo(`<h2>Fet</h2><p>${t}.</p>`),0)}}
 visita();
 // Temps jugat: amb el joc en marxa i a la vista, i si s'ha tocat alguna cosa en els últims dos minuts. S'envia cada cinc minuts i en sortir
 let jugant=false,segons=0,toc=0;const PAS=5;
 for(const e of['pointerdown','pointermove','keydown'])addEventListener(e,()=>{toc=Date.now()},{capture:true,passive:true});
 const comandament=()=>[...navigator.getGamepads?.()||[]].some(g=>g&&(g.buttons.some(b=>b.pressed)||g.axes.some(x=>Math.abs(x)>.3)));
 const enviaTemps=min=>{if(segons>=min){compta({v:'temps',s:segons});segons=0}};
 setInterval(()=>{if(document.hidden)return;visita();if(!K.G.on)return;if(!jugant){jugant=true;compta({v:'partida'})}
  if(comandament())toc=Date.now();if(!K.G.pausa&&Date.now()-toc<12e4)segons+=PAS;enviaTemps(300)},PAS*1000);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)enviaTemps(PAS)});

 function obre(){
  const r=mesura(),q=K.plafo(`<h2 class="tt" aria-label="Top 10">${punts('TOP 10')}</h2><ol class="tl10"></ol><p class="est" role="status"></p><details><summary><span>La teva puntuació</span><b>${xifra(total())}</b></summary>${K.parts().map(([n,v])=>`<div><span>${n}</span><b>${v<0?'−':''}${xifra(Math.abs(v))}</b></div>`).join('')}${r.mes>total()?`<div><span>La millor d'aquesta partida, la que compta</span><b>${xifra(r.mes)}</b></div>`:''}</details>`,
   [[r.ini?'Canvia les inicials':'Posa-hi les teves inicials',inicials]]);
  q.classList.add('top');const ol=q.querySelector('ol'),est=q.querySelector('.est');
  const pinta=()=>{const l=llista||[];let jo=pos-1;if(jo<0&&r.ini)jo=l.findIndex(o=>o[0]==r.ini&&o[1]==r.env);
   ol.innerHTML=Array.from({length:10},(_,i)=>{const o=l[i];return`<li class="${o?'':'buit'}${i==jo&&o?' jo':''}" aria-label="${o?`${i+1}: ${o[0]}, ${xifra(o[1])} punts`:`${i+1}: lliure`}">${punts(String(i+1))}${punts(o?o[0]:'---')}${punts(o?xifra(o[1]):'-')}</li>`}).join('')};
  const diu=t=>{est.textContent=t;est.hidden=!t};pinta();
  let tocs=0,ultimToc=0;q.querySelector('.tt').onclick=()=>{const ara=Date.now();tocs=ara-ultimToc<800?tocs+1:1;ultimToc=ara;if(tocs==7){tocs=0;K.avis(posaMeu(!llegeix(MEU)))}};
  if(!ADRECA)return diu('El top 10 públic encara no està connectat. De moment, aquí tens la teva puntuació.');
  diu('Connectant…');
  sincronitza().then(()=>{if(!q.isConnected)return;K.desa();pinta();diu(!r.ini?'Posa-hi tres inicials i la teva puntuació sortirà aquí.':pos>10?`Ets al lloc ${pos}. Fes més punts per entrar al top 10.`:pos?'':'Aquesta partida no surt al rànquing.')})
  .catch(e=>{if(!q.isConnected)return;if(e.motiu=='inicials'){r.ini='';K.desa();return diu('Aquestes inicials no s\'hi poden posar. Tria\'n unes altres.')}
   if(e.motiu=='punts')return diu('El rànquing no accepta una puntuació tan alta.');
   if(/claude/.test(location.hostname)){est.innerHTML=`Des d'aquí no es pot connectar. Per sortir al top 10, juga a la web: <b>${WEB.slice(8)}</b>. T'hi pots endur la partida amb ⋮ › Passa la partida.`;return}
   diu(navigator.onLine===false?'Sense connexió. La puntuació s\'enviarà quan en tinguis.':'Ara no es pot connectar. Es tornarà a provar mentre jugues.')})}

 function inicials(){
  const r=rq(),v=[...(r.ini||'AAA')],A='ABCDEFGHIJKLMNOPQRSTUVWXYZ';let k=0;
  const q=K.plafo(`<h2>Les teves inicials</h2><div class="ini">${[0,1,2].map(i=>`<div role="spinbutton" tabindex="0" aria-label="Lletra ${i+1}" data-i="${i}"><button tabindex="-1" data-d="1" aria-label="Lletra següent">▲</button><span></span><button tabindex="-1" data-d="-1" aria-label="Lletra anterior">▼</button></div>`).join('')}</div><p>Tothom qui juga veurà les inicials i la puntuació. No s'envia cap altra dada teva. El joc també compta visites i temps jugat, sense saber de qui són.</p>`,
   [['Fet',()=>{r.ini=v.join('');K.desa();K.nota(523,659,784,1046);obre()}],['Enrere',obre]]);
  q.classList.add('top');const c=[...q.querySelectorAll('[data-i]')];
  const pinta=()=>c.forEach((e,i)=>{e.querySelector('span').innerHTML=punts(v[i]);e.setAttribute('aria-valuetext',v[i]);e.classList.toggle('ara',i==k)});
  const mou=(i,d)=>{k=i;v[i]=A[(A.indexOf(v[i])+d+26)%26];K.nota(660);pinta()};
  c.forEach((e,i)=>{e.onfocus=()=>{k=i;pinta()};
   e.onkeydown=o=>{const t=o.key.toUpperCase();if(o.key=='ArrowUp')mou(i,1);else if(o.key=='ArrowDown')mou(i,-1);else if(o.key=='ArrowRight')c[Math.min(2,i+1)].focus();else if(o.key=='ArrowLeft'||o.key=='Backspace')c[Math.max(0,i-1)].focus();else if(t.length==1&&A.includes(t)){v[i]=t;pinta();c[Math.min(2,i+1)].focus()}else return;o.preventDefault()};
   // Mantenint premuda la fletxa, les lletres van passant
   e.querySelectorAll('button').forEach(b=>{let t;const para=()=>clearTimeout(t),d=+b.dataset.d,seguit=()=>{if(!b.isConnected)return;mou(i,d);t=setTimeout(seguit,110)};
    b.onpointerdown=o=>{o.preventDefault();b.setPointerCapture(o.pointerId);mou(i,d);t=setTimeout(seguit,420)};b.onpointerup=b.onpointercancel=para;b.onclick=o=>{if(!o.detail)mou(i,d)}})});
  pinta();if(!matchMedia('(pointer:coarse)').matches)c[0].focus()}

 return{obre,inicials,total,mesura,sincronitza,acomiada:()=>{if(pendent())enSilenci()}}}
})();
