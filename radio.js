/* La ràdio del cotxe: un aparell com els de l'any 2000, amb pantalla lluminosa, volum, anterior i següent, un botó per estil i la llista de cançons.
   No atura el joc. Al mòbil es plega sola quan fa una estona que no es toca. Les cançons i els estils són a musica.js (Musica.RADIO i Musica.ESTILS); els títols, a sons.js.
   const RADIO=Radio(K);   K: el que li passa index.html · un cop per fotograma: RADIO.pas()
   CFG.rad engegada o no · CFG.restil estil triat · CFG.rvol volum, 0-10 */
const Radio=(()=>{
'use strict';
const{ESTILS}=Musica,{max,min,abs,PI,sin,cos}=Math,PLEGA=11e3;
const ic=d=>`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d}</svg>`;
return K=>{const{$,CFG,P}=K,caixa=$('#radio'),btn=$('#brad');let obert=false,llista=false,toc=0,velVol=-1e9,vist='',vistL='',gx=null,arr=null;
 // La rodeta: onze llums en arc
 const LL=Array.from({length:11},(_,i)=>{const a=(-225+27*i)*PI/180;return`<circle cx="${(40+35*cos(a)).toFixed(1)}" cy="${(40+35*sin(a)).toFixed(1)}" r="2.6"/>`}).join('');
 caixa.innerHTML=`<button type="button" class="pom"><svg viewBox="0 0 80 80" aria-hidden="true"><g class="ll">${LL}</g></svg><i><u></u>${ic('<path d="M12 2.500v8.500M6.700 6a8 8 0 1 0 10.600 0" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>')}</i></button>
<div class="lcd"><p><b></b><span></span></p><div class="tit"><span></span></div><small></small><canvas aria-hidden="true"></canvas><div class="prog"><i></i></div></div>
<div class="tec"><button type="button" class="ant" aria-label="Cançó anterior">${ic('<path d="M5 5h2.800v14H5zM20 5v14L9 12z"/>')}</button><button type="button" class="seg" aria-label="Cançó següent">${ic('<path d="M16.200 5H19v14h-2.800zM4 5l11 7-11 7z"/>')}</button><button type="button" class="lli" aria-label="Totes les cançons" aria-expanded="false">${ic('<path d="M3 5h12v2.600H3zM3 10.700h12v2.600H3zM3 16.400h7V19H3zM18 5h2.600v10.500a2.800 2.800 0 1 1-2.600-2.800z"/>')}</button></div>
<button type="button" class="tancat" aria-label="Tanca la ràdio">×</button>
<div class="pre" role="tablist" aria-label="Estils">${Object.entries(ESTILS).filter(([k])=>Musica.deEstil(k).length).map(([k,[n,c]])=>`<button type="button" role="tab" data-p="${k}" style="--c:${c}">${n}</button>`).join('')}</div><div class="tot" hidden></div>`;
 const q=s=>caixa.querySelector(s),pom=q('.pom'),lcd=q('.lcd'),est=q('.lcd p b'),num=q('.lcd p span'),tit=q('.tit'),aut=q('small'),cv=q('canvas'),prog=q('.prog i'),tot=q('.tot'),x=cv.getContext('2d');
 const F=()=>K.mot()?.F,engegada=()=>CFG.so&&CFG.mus&&CFG.rad,posa=(e,t)=>{if(e._t!=t)e.textContent=e._t=t};
 // Tocar la ràdio enmig d'una persecució fa que mani ella fins que s'acabi
 const meva=()=>{const m=K.mot();if(m)m.meva=true};
 const engega=v=>{meva();if(v&&!(CFG.so&&CFG.mus)){CFG.so=CFG.mus=true;K.aplica()}CFG.rad=v;K.desa()};
 function salta(d){if(!F())return;const id=(engegada()||(engega(true),0),meva(),F().salta(d));if(!obert)K.avis('♪ '+Sons.titol(id))}
 function estil(k){if(!F())return;engega(true);CFG.restil=k;F().tria(k);K.desa()}
 function canco(id){if(!F())return;engega(true);CFG.restil=F().tria(null,id);K.desa()}
 function volum(v){v=max(0,min(10,v));if(v!=CFG.rvol){CFG.rvol=v;K.desa()}velVol=performance.now()}
 function obre(){if(!P.car)return;K.TEL.tanca();obert=true;toc=performance.now();llista=false;caixa.hidden=false;btn.setAttribute('aria-expanded','true');vist=vistL='';K.nota(660)}
 function tanca(){if(!obert)return;obert=false;arr=null;caixa.hidden=true;btn.setAttribute('aria-expanded','false')}
 const commuta=()=>obert?tanca():obre(),enrere=()=>{if(llista)llista=false;else tanca()};

 // Amb el ratolí, els botons no es queden el focus: si no, l'espai (fre de mà) els tornaria a prémer
 for(const e of[btn,caixa]){e.addEventListener('mousedown',e=>e.preventDefault());e.addEventListener('pointerdown',()=>{toc=performance.now()})}
 btn.onclick=commuta;q('.tancat').onclick=tanca;q('.ant').onclick=()=>salta(-1);q('.seg').onclick=()=>salta(1);q('.lli').onclick=()=>{llista=!llista};
 q('.pre').onclick=e=>{const b=e.target.closest('button');if(b)estil(b.dataset.p)};tot.onclick=e=>{const b=e.target.closest('button');if(b)canco(b.dataset.id)};
 // La rodeta: un toc engega o apaga; girant-la al voltant del centre, volum
 {const ang=e=>{const r=pom.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)};
  pom.addEventListener('pointerdown',e=>{pom.setPointerCapture?.(e.pointerId);arr={a:ang(e),s:0,v:CFG.rvol,x:e.clientX,y:e.clientY,mou:false}});
  pom.addEventListener('pointermove',e=>{if(!arr)return;toc=performance.now();if(!arr.mou&&Math.hypot(e.clientX-arr.x,e.clientY-arr.y)<7)return;arr.mou=true;const a=ang(e);let d=a-arr.a;if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;arr.a=a;arr.s+=d;volum(Math.round(arr.v+arr.s/.47))});
  pom.addEventListener('pointerup',()=>{if(arr?.mou)pom._no=performance.now();arr=null});pom.addEventListener('pointercancel',()=>{arr=null});
  pom.onclick=()=>{if(performance.now()-(pom._no??-1e9)<80)return;engega(!engegada())};
  caixa.addEventListener('wheel',e=>{if(!e.target.closest('.tot')){toc=performance.now();volum(CFG.rvol-Math.sign(e.deltaY))}},{passive:true})}

 function pantalla(s){const on=engegada(),ara=performance.now(),caca=on&&s?.mena=='caca',id=on&&s?.id,[,color]=ESTILS[on&&s?.estilC||'barreja'];
  const nou=[on,id,caca,CFG.restil,CFG.rvol].join();if(nou!=vist){vist=nou;caixa.classList.toggle('off',!on);caixa.style.setProperty('--c',caca?'#ff6b5e':color);posa(est,!on?'':caca?'Persecució o missió':ESTILS[CFG.restil][0]);posa(tit.firstChild,!on?'Ràdio apagada':id?Sons.CANCONS[id][0]:'GTO1');posa(aut,!on?'Toca la rodeta o un estil':id?Sons.CANCONS[id][1].replace(/ \(.*/,''):'');
   pom.setAttribute('aria-label',(on?'Apaga':'Engega')+` la ràdio. Volum ${CFG.rvol} de 10. Gira-la per canviar-lo`);pom.style.setProperty('--g',(CFG.rvol-5)*27+'deg');[...q('.ll').children].forEach((c,i)=>c.classList.toggle('on',on&&i<=CFG.rvol));
   for(const b of q('.pre').children)b.setAttribute('aria-selected',on&&!caca&&b.dataset.p==CFG.restil);tit.classList.remove('corre');const d=tit.firstChild.offsetWidth-tit.clientWidth;if(d>4){tit.style.setProperty('--d',-d-6+'px');tit.classList.add('corre')}}
  const m=s?floorT(s.pos):'';posa(num,ara-velVol<1500?'Volum '+CFG.rvol:!on?'':s?.err?'Sense senyal':s?.tapa?'Mana la música d’aquí':!id||s.carrega?'Sintonitzant…':m);prog.style.transform=`scaleX(${on&&s?.T?min(1,s.pos/s.T):0})`;
  const L=[llista,llista&&id].join();if(L!=vistL){const nova=!vistL.startsWith('true');vistL=L;tot.hidden=!llista;q('.pre').hidden=llista;q('.lli').setAttribute('aria-expanded',llista);
   if(llista){tot.innerHTML=Object.keys(ESTILS).filter(k=>k!='barreja').flatMap(k=>Musica.deEstil(k).map(i=>{const[t,a]=Sons.CANCONS[i];return`<button type="button" data-id="${i}" style="--c:${ESTILS[k][1]}" ${i==id?'aria-current="true"':''}><b>${t}</b><small>${ESTILS[k][0]} · ${a.replace(/ \(.*/,'')}</small></button>`})).join('');if(nova)tot.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'})}}}
 const floorT=t=>`${t/60|0}:${String(t%60|0).padStart(2,'0')}`;
 // Barres de l'espectre, amb el pic que cau a poc a poc
 const N=22,alt=new Float32Array(N),pic=new Float32Array(N);let dades=null;
 function barres(s){const dpr=min(2,devicePixelRatio||1),w=cv.clientWidth*dpr|0,h=cv.clientHeight*dpr|0;if(!w||!h)return;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h;gx=null}
  const an=F()?.an;if(an){dades||=new Uint8Array(an.frequencyBinCount);an.getByteFrequencyData(dades)}const sona=engegada()&&s?.sona&&dades,nq=an?an.context.sampleRate/2:1;
  x.clearRect(0,0,w,h);if(!gx||gx.c!=caixa.style.getPropertyValue('--c')){const c=caixa.style.getPropertyValue('--c')||'#8ff5e6',g=x.createLinearGradient(0,h,0,0);g.addColorStop(0,c);g.addColorStop(.6,c);g.addColorStop(1,'#fff');gx={g,c}}
  const bw=w/N,k=max(3,Math.round(h/dpr/4)),un=h/k;for(let i=0;i<N;i++){let v=0;if(sona){const a=55*(12000/55)**(i/N)/nq*dades.length,b=max(a+1,55*(12000/55)**((i+1)/N)/nq*dades.length);for(let j=a|0;j<b;j++)v=max(v,dades[j]||0);v=max(0,(v/255-.3+i*.009)/.75)}
   alt[i]+=(v-alt[i])*(v>alt[i]?.55:.16);pic[i]=max(alt[i],pic[i]-.012);const n=min(k,Math.round(alt[i]*k)),p=min(k-1,Math.round(pic[i]*k));
   for(let j=0;j<k;j++){const y=h-(j+1)*un;x.globalAlpha=j<n?1:j==p&&p>0?.85:.1;x.fillStyle=gx.g;x.fillRect(i*bw+bw*.12,y+un*.16,bw*.76,un*.68)}}x.globalAlpha=1}

 function pas(){const hi=!!P.car;if(!hi||K.TEL.obert())tanca();const s=F()?.estat(),on=engegada();if(s)s.tapa=(K.mot().tapa||0)>.35;
  const son=on&&s?.sona;btn.classList.toggle('sona',!!son);btn.classList.toggle('no',!on);if(son)btn.style.setProperty('--c',ESTILS[s.estilC||'barreja'][1]);
  if(!obert)return;if(document.body.classList.contains('tactil')&&!llista&&!arr&&performance.now()-toc>PLEGA){tanca();return}pantalla(s);barres(s)}
 // Teclat: R obre i tanca, N passa de cançó i, amb la ràdio oberta, els números trien l'estil
 function tecla(k){if(!P.car)return false;if(k=='r'){commuta();return true}if(k=='n'){salta(1);return true}if(obert&&/^[1-9]$/.test(k)){const b=q('.pre').children[k-1];if(b){toc=performance.now();estil(b.dataset.p)}return true}return false}
 return{pas,tecla,obre,tanca,enrere,commuta,salta,obert:()=>obert}}})();
