/* Les nits del port: quan es fa fosc, les terrasses dels locals s'omplen de gent que balla, amb música i llums. De dia són terrasses normals.
   La posició dels locals surt de la numeració del port (de llevant a ponent), d'Overture i de l'ortofoto de l'ICGC. La Sal és el local 13 i té la terrassa a l'altra banda del carrer, a tocar de l'aigua; El Último, el 93.
   Es carrega abans que index.html i mon3d.js:
     Nits.LLOCS          les terrasses. Local de cadascuna: u, de la barra cap a fora; v, de costat. L'origen és el mig de la barra
     Nits.dins(x,y,m)    si un punt cau en una terrassa (hi deixen lloc els arbres i el mobiliari del carrer)
     Nits(K)             la posa en marxa: retorna {l, pas(dt), so(o), zones, ali}, amb l'Ali, que hi ven roses i barrets. missions.js hi fa ballar la protagonista, com als festivals
   Per afegir un local n'hi ha prou amb una fila a LOCALS. */
const Nits=(()=>{
'use strict';
const{PI,sin,cos,hypot,atan2,min,max,abs,round,floor,random}=Math;
/* id, nom, mena de música (pop o llati, de musica.js) · lo, la: el mig de la terrassa · a: cap on mira la barra (0 = est, PI/2 = sud) · d, w: fondària i amplada, en unitats (8 per metre)
   moll: terrassa allargada a la vora de l'aigua; si no, davant de la façana · què s'hi pren, preu de l'any 2000 i felicitat · col: llums · tn: color de les taules */
const GIR=-.297,F=GIR+PI/2,M=GIR+PI;
const LOCALS=[
 {id:'sal',nom:'La Sal',mus:'llati',x:13075,y:16533,a:M,d:165,w:32,moll:1,mena:'tapes',que:'Unes tapes vora els vaixells',preu:9,fel:15,col:[[1,.62,.22],[.25,.8,.95]],tn:[242,240,232],roba:'#f1ead8'},
 {id:'ultimo',nom:'El Último',mus:'pop',x:9576,y:17530,a:F,d:50,w:112,mena:'copa',que:'Una copa amb música dels vuitanta',preu:6,fel:12,col:[[1,.22,.62],[.35,.4,1]],tn:[60,62,70],roba:'#1b1b1f'},
 {id:'nitreal',nom:'La Nit Real',mus:'pop',x:9676,y:17499,a:F,d:50,w:84,mena:'copa',que:'Un còctel a la terrassa',preu:7,fel:12,col:[[.62,.25,1],[1,.75,.25]],tn:[104,52,120],roba:'#5b2a86'},
 {id:'sebaila',nom:'Se Baila',mus:'llati',x:10396,y:17279,a:F,d:50,w:110,mena:'tapes',que:'Un sopar amb ball',preu:12,fel:16,col:[[1,.3,.18],[1,.78,.2]],tn:[190,44,48],roba:'#b3261e'},
 {id:'europa',nom:'Karaoke Europa',mus:'pop',x:10936,y:17324,a:F,d:64,w:120,mena:'copa',que:'Una copa i una cançó',preu:6,fel:12,col:[[.2,.6,1],[1,.85,.3]],tn:[44,92,170],roba:'#24527a'}];
const PELL=['#f0c9a4','#c98f62','#8a5a3a','#e5b48c'],CAB=['#1a1310','#3a2418','#6a4526','#c79a4b','#111111','#8c3a1c'],ROBA=['#e8e4da','#c2185b','#1f6fb2','#e0a81f','#2a2d36','#3fa07a','#d8482f','#7a4fb0','#f2b5c4','#20252e'];
const atzar=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,s|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const LLOCS=LOCALS.map((o,k)=>{const c=cos(o.a),s=sin(o.a),bx=o.x-c*o.d/2,by=o.y-s*o.d/2,L={...o,cx:o.x,cy:o.y,x:bx,y:by,c,s,al:(u,v)=>[bx+c*u-s*v,by+s*u+c*v],lc:(x,y)=>[(x-bx)*c+(y-by)*s,(y-by)*c-(x-bx)*s]},w=o.w/2;
 // Taules: a les dues puntes davant d'una façana; al moll, en filera a tocar de l'aigua, i la vora del carrer queda lliure per passar
 L.taules=[];if(o.moll)for(let u=o.d*.6;u<o.d-8;u+=18)L.taules.push([u,-w+8,u*.37]);else for(const e of[-1,1])for(const u of[o.d*.34,o.d*.76])L.taules.push([u,e*(w-11),u+e]);
 // La pista: des de quin punt fins a quin altre i mitja amplada
 L.pista=o.moll?[13,o.d*.6-10,w-2]:[13,o.d-3,w-21];
 // Per on entra i surt la gent
 L.porta=o.moll?[2,w+3]:[-1,w*.5];L.barra=o.moll?[2,0,w*2-6]:[2,0,min(46,o.w*.44)];return L});
const dins=(x,y,m=0)=>LLOCS.some(o=>{if(abs(x-o.cx)>140||abs(y-o.cy)>140)return false;const[u,v]=o.lc(x,y);return u>-m-4&&u<o.d+m&&abs(v)<o.w/2+m});

// Colors dels barrets que ven l'Ali: peces 'barret0'… i 'barrets' de mon3d.js
const COLB=[[214,40,48],[244,186,36],[38,132,214],[52,160,84],[226,86,160],[240,240,232]];
/* ---------- L'Ali ---------- */
// Ven roses i barrets de terrassa en terrassa, de nit. Porta els barrets al cap, un dins l'altre, i el ram a la mà. Quan li compren alguna cosa, va a la barra a prendre alguna cosa i balla una estona
// v: unitats per segon · rosa i barret: euros · fel: felicitat de regalar la rosa, i felPoc si ja se n'ha regalat una fa menys de descans segons · felB: d'estrenar un barret · ven: a quina distància ven · beu i balla: segons que hi està · espera: segons que es queda després de vendre, per si es vol res més
const ALI={v:20,rosa:2,barret:6,fel:15,felPoc:5,felB:6,descans:240,ven:30,beu:7,balla:20,espera:4,regala:20};
const CRITS=['Roses! Roses boniques!','','Una rosa per a algú?','','Barrets de tots colors!',''],MERCIS=['Per a mi? Gràcies!','Que maca! Gràcies!','Oh, quin detall!','M\'has alegrat la nit!'];
function Ali(K,l){const{P,G}=K,lluny=(a,b)=>hypot(a.x-b.x,a.y-b.y),q={x:0,y:0,a:0,v:0,n:.71,roba:'#2f6f8f',pan:'#2c364e',pell:'#c98f62',cab:'#111111',man:7.3,ram:1,hi:0,bx:0,by:0,ox:0,oy:0,cami:[],t:0,i:0,fase:'volta',cansat:0,extres:{cap:['barrets'],ma:['ram',null]}};
 let f=null,dona=null,regals=[],crit=0;
 const gira=(o,a,k)=>{let g=a-o.a;g-=2*PI*round(g/2/PI);o.a+=max(-k,min(k,g))};
 // Per on passa a cada terrassa, en coordenades seves (u, v). Davant d'una façana, els dos passadissos entre la pista i les taules, units per davant; al moll, la vora del carrer i el costat lliure de les taules. parades: [u, v, cap on mira]
 for(const h of l){const o=h.o,w=o.w/2,m=o.moll,A=m?w+3:w-20.5,F=o.d+6;h.ali=m?{A,F,parades:[[o.d-12,7,-PI/2],[o.d*.74,7,-PI/2],[o.d*.5,A,-PI/2],[o.d*.24,A,-PI/2]],barra:[[13,A],[12.5,-3.9],[9.5,-3.9]],pista:[o.d*.36,A,-PI/2]}
  :{A,F,parades:[[o.d*.34,-A,-PI/2],[o.d*.76,-A,-PI/2],[F,-w*.3,PI],[F,w*.3,PI],[o.d*.76,A,PI/2],[o.d*.34,A,PI/2]],barra:[[13,A],[12.5,o.barra[2]*.26],[9.5,o.barra[2]*.26]],pista:[o.d+4,w*.45,PI]}}
 const loc=h=>h.o.lc(q.bx,q.by),mon=(h,p)=>h.o.al(p[0],p[1]);
 // Camí fins a un punt: primer surt cap a la vora lliure, i d'allà hi va
 const ruta=(h,p)=>{const[u,v]=loc(h),A=h.ali.A,F=h.ali.F,c=[];if(h.o.moll){const X=h.o.d*.6-3,dalt=v>12;if(dalt!=p[1]>12&&p[1]>0){if(dalt)c.push([X,h.ali.A]);c.push([X,7]);if(!dalt)c.push([X,h.ali.A])}}
  else if(abs(v-p[1])>4){if(u<F-3)c.push([F,v]);c.push([F,p[1]])}c.push(p);return c.map(p=>mon(h,p))};
 const barra=h=>{const b=h.ali.barra;return[...ruta(h,b[0]),mon(h,b[1]),mon(h,b[2])]},torna=h=>{const b=h.ali.barra;return[mon(h,b[1]),mon(h,b[0])]};
 const posa=(x,y)=>{q.x=q.bx=x;q.y=q.by=y;q.ox=q.oy=0};
 function vesA(h,sobtat){f=h;q.hi=1;q.fase='volta';q.fa=q.balla=null;q.extres.ma[1]=null;q.t=0;if(sobtat){q.i=floor(random()*h.ali.parades.length);const p=h.ali.parades[q.i];posa(...mon(h,p));q.a=h.o.a+p[2];q.cami=[];q.fase='para';q.t=2}else{posa(...mon(h,[h.ali.F+2,h.o.moll?h.ali.A:h.o.w/2-4]));q.i=0;q.cami=ruta(h,h.ali.parades[0])}}
 const lliure=()=>!(P.car||P.pati||P.vol||P.sub||P.aig||P.rob||P.va||P.abr||P.ab||P.cul||P.fa||dona||P.terra>0||P.salt>0||G.cursa||G.est||G.gar);
 const ven=()=>q.hi&&(q.fase=='volta'||q.fase=='para'||q.fase=='espera')&&lliure()&&lluny(q,P)<ALI.ven;
 function venut(){K.nota(659,988);if(q.fase!='espera')q.t=ALI.espera;q.fase='espera';K.desa()}
 function compra(que){const S=K.S,p=ALI[que];if(!K.cobra(p,que=='rosa'?'Rosa de l\'Ali':'Barret de l\'Ali'))return K.avis(`Et falten diners: val ${K.euros(p)}`);
  if(que=='rosa'){S.rosa=1;K.avis('Tens una rosa. Regala-la a algú')}else{let c;do c=floor(random()*COLB.length);while(c==P.barret);P.barret=c;const n=S.gus?.barret>0?0:round(K.alegra(ALI.felB));(S.gus||(S.gus={})).barret=ALI.descans;K.avis('Barret nou!'+(n>0?` + ${n} de felicitat`:''))}venut()}
 // A qui es pot regalar: la gent de les terrasses, la que passa pel carrer i els personatges del port
 function aQui(){if(!K.S.rosa||!lliure()||P.balla)return null;let m=null,D=ALI.regala;const mira=o=>{const d=lluny(o,P);if(d<D&&!o.regal){D=d;m=o}};for(const h of l)if(h.d<200)for(const o of h.hi)if(!o.va)mira(o);for(const g of K.gent())if(!g.ferit&&!g.robat&&g.e=='va')mira(g);for(const o of K.figures())mira(o);return m}
 function regala(o){dona={o,t:0};P.v=0;P.fa='dona';P.a=atan2(o.y-P.y,o.x-P.x);o.regal={t:0,x:o.x,y:o.y,a0:o.a,e0:o.extres,mus:l.find(h=>h.tots.includes(o))?.o.mus,dit:MERCIS[floor(random()*MERCIS.length)]};regals.push(o)}
 const accions=()=>{const r=[],o=aQui();if(o)r.push(['Regalar la rosa',()=>{const o=aQui();if(o)regala(o)}]);if(ven()){if(!K.S.rosa)r.push([`Rosa · ${K.euros(ALI.rosa)}`,()=>ven()&&compra('rosa')]);r.push([`Barret · ${K.euros(ALI.barret)}`,()=>ven()&&compra('barret')])}return r};
 function pasRegals(dt){
  if(dona){dona.t+=dt;if(dona.t>1){P.fa=null;const o=dona.o;dona=null;const S=K.S,g=S.gus||(S.gus={});S.rosa=0;o.regal.t=1;const n=round(K.alegra(g.rosa>0?ALI.felPoc:ALI.fel));g.rosa=ALI.descans;K.alegra(0,'Li ha encantat la rosa!'+(n>0?` + ${n} de felicitat`:''));K.desa()}}
  // Qui l'ha rebuda: salta de contenta i es queda la rosa una estona
  regals=regals.filter(o=>{const r=o.regal,meva=dona?.o==o;if(!meva)r.t+=dt;const c=!o.seu&&r.t<3.4;if(meva||r.t<3.4){if(!o.cer){o.x=r.x;o.y=r.y}if(!o.seu)gira(o,atan2(P.y-o.y,P.x-o.x),7*dt);o.fa=c?meva?'dona':'contenta':null}else{if(!r.fi){r.fi=1;o.fa=null}if(o.balla1&&!o.cer)o.balla={estil:r.mus,mv:o.mv}}
   if(!meva)o.extres={...r.e0,ma:['rosa',null]};if(r.t<40&&(o.hi!==0||r.t<4))return true;o.extres=r.e0;o.fa=o.balla=null;if(o.a0!=null&&!o.cer&&!o.va)o.a=o.a0;o.regal=null;return false})}
 function pas(dt){const n=K.nit();pasRegals(dt);if(P.barret!=null&&n<.05)P.barret=null;
  let m=null;for(const h of l)if(!m||h.d<m.d)m=h;const D=q.hi?lluny(q,P):1e9,L=P.car?640:400;/* més enllà de L no es veu: pot aparèixer o desaparèixer de cop */
  if(n<.12){if(!q.hi)return;if(D>L){q.hi=0;return}if(q.fase!='marxa'){q.fase='marxa';q.fa=q.balla=null;q.extres.ma[1]=null;q.cami=[...ruta(f,[f.ali.F,f.ali.A]),mon(f,f.o.porta)]}}
  else if((!q.hi||f!=m&&D>L)&&m.d<1500)vesA(m,m.d>L);if(!q.hi||D>1500)return;if(q.fase=='marxa'&&n>=.12)vesA(f,false);
  // Si t'hi atures a la vora, s'atura i t'ofereix el que porta; al cap d'una estona, continua
  const prop=ven()&&P.v<10&&D<ALI.ven-2;let va=true;if(prop&&q.cansat<14&&q.fase!='espera'){q.cansat+=dt;va=false;gira(q,atan2(P.y-q.y,P.x-q.x),6*dt);q.fa='dona'}else{if(!prop)q.cansat=max(0,q.cansat-dt);if(q.fase=='volta'||q.fase=='marxa')q.fa=null}
  if(va){q.t-=dt;
   if(q.fase=='espera'){q.fa=null;gira(q,atan2(P.y-q.y,P.x-q.x),6*dt);if(q.t<=0){q.fase='barra';q.cami=barra(f)}}
   else if(q.fase=='beu'){gira(q,f.o.a+PI,5*dt);if(q.t<ALI.beu-1.4){q.fa='beu';q.extres.ma[1]='got'}else q.fa='dona';if(q.t<=0){q.fa=null;q.extres.ma[1]=null;q.fase='aballar';q.cami=[...torna(f),...((()=>{const x=q.bx,y=q.by,b=mon(f,f.ali.barra[0]);q.bx=b[0];q.by=b[1];const c=ruta(f,f.ali.pista);q.bx=x;q.by=y;return c})())]}}
   else if(q.fase=='balla'){q.balla={estil:f.o.mus,mv:floor((ALI.balla-q.t)/5)%4};if(q.t<=0){q.balla=null;q.fase='volta';q.cami=ruta(f,f.ali.parades[q.i])}}
   else if(q.fase=='para'){const p=f.ali.parades[q.i];gira(q,f.o.a+p[2],5*dt);q.fa=q.t<2.6&&q.t>.4?'dona':null;if(q.t<=0){q.fa=null;q.fase='volta';
     // Acabada la volta, canvia de terrassa si n'hi ha una a tocar
     if(++q.i>=f.ali.parades.length){q.i=0;const h=l.find(h=>h!=f&&hypot(h.o.cx-f.o.cx,h.o.cy-f.o.cy)<250);if(h){const[u,v]=loc(f),c=u<f.ali.F-3?[mon(f,[f.ali.F,v])]:[];f=h;const p=h.ali.parades[0];q.cami=[...c,mon(h,[h.ali.F,p[1]]),mon(h,p)];return}}
     q.cami=ruta(f,f.ali.parades[q.i])}}
   else{const c=q.cami[0];if(c){const x=c[0]-q.bx,y=c[1]-q.by,d=hypot(x,y),v=min(d,ALI.v*dt);if(d<.5)q.cami.shift();else{gira(q,atan2(y,x),7*dt);q.bx+=x/d*v;q.by+=y/d*v}}
    if(!q.cami.length){if(q.fase=='marxa'){q.hi=0;return}q.fase=q.fase=='barra'?'beu':q.fase=='aballar'?'balla':'para';q.t={beu:ALI.beu,balla:ALI.balla,para:4}[q.fase]}}}
  // S'aparta una mica de la gent i dels cotxes, i després torna al seu camí
  let X=0,Y=0;const aparta=(o,r)=>{const x=q.bx+q.ox-o.x,y=q.by+q.oy-o.y,d=hypot(x,y);if(d<r&&d>.01){X+=x/d*(r-d);Y+=y/d*(r-d)}};for(const o of f.hi)if(!o.seu)aparta(o,5.4);if(!P.car)aparta(P,7);let cot=0;for(const c of K.cotxes())if(!c.sub&&abs(c.x-q.x)<40&&abs(c.y-q.y)<40){aparta(c,30);cot=1}
  const k=min(1,8*dt),M=cot?26:4.5;q.ox+=X*k-q.ox*k*.25;q.oy+=Y*k-q.oy*k*.25;const r=hypot(q.ox,q.oy);if(r>M){q.ox*=M/r;q.oy*=M/r}const x=q.bx+q.ox,y=q.by+q.oy;if(!K.topa(x,y,2)||q.fase=='beu'){q.x=x;q.y=y}else if(!K.topa(q.bx,q.by,2)){q.ox*=.8;q.oy*=.8;q.x=q.bx+q.ox;q.y=q.by+q.oy}else{q.x=q.bx;q.y=q.by}
 }
 // Per a mon3d.js: qui s'ha de dibuixar, què diuen, els cors de qui rep una rosa i què porta ella
 const figures=()=>q.hi?[q]:[];
 function xerres(){const r=[];if(q.hi&&lluny(q,P)<700){const c=CRITS[floor(K.temps()/2.6)%CRITS.length];r.push({q,nom:'Ali',col:'#b0123c',cos:1,t:cors().length?null:q.fase=='espera'?'Moltes gràcies!':q.fase=='beu'?'Una de fresca!':q.fase=='balla'||q.fase=='barra'||q.fase=='aballar'||q.fase=='marxa'?null:c||null})}
  for(const o of regals)if(o.regal.t>1&&o.regal.t<4.2)r.push({q:o,nom:'',t:o.regal.dit});return r}
 const cors=()=>regals.filter(o=>o.regal.t>1&&o.regal.t<4),duu=()=>{const r=K.S.rosa,b=P.barret;return r||b!=null?{ram:r?1:0,extres:{cap:b!=null?['barret'+b]:[],ma:[r?'rosa':null,null]}}:null};
 return{ali:q,pas,accions,figures,xerres,cors,duu,get f(){return f}}}
function Nits(K){
 const{P}=K,lluny=(a,b)=>hypot(a.x-b.x,a.y-b.y),l=[],zones=[];let primer=1;
 for(const[k,o]of LLOCS.entries()){const r=atzar(91+k*17),[u0,u1,pw]=o.pista,tots=[],qui=(u,v,a,x)=>{const[X,Y]=o.al(u,v),i=tots.length;return{x:X,y:Y,x0:X,y0:Y,a,a0:a,v:0,n:(i*.618+k*.21)%1,ph:i,lli:.1+.6*r(),roba:ROBA[floor(r()*10)],pell:PELL[floor(r()*4)],cab:CAB[floor(r()*6)],...x}};
  // Qui balla. Amb música llatina, moltes parelles, cara a cara
  const lliure=(u,v,s=6.4)=>u>u0&&u<u1&&abs(v)<pw&&!tots.some(q=>{const[a,b]=o.lc(q.x0,q.y0);return hypot(a-u,b-v)<s})&&!K.topa(...o.al(u,v),3);
  for(let i=0;i<1500&&tots.length<(o.moll?46:40);i++){const u=u0+(u1-u0)*r(),v=(r()*2-1)*pw,g=r()*2*PI;if(!lliure(u,v))continue;
   if(o.mus=='llati'&&r()<.6){const a=u+cos(g)*5.2,b=v+sin(g)*5.2;if(!lliure(a,b,5))continue;const lli=.1+.6*r();tots.push(qui(u,v,o.a+g,{mv:5,lli}));tots.push(qui(a,b,o.a+g+PI,{mv:5,lli}));continue}
   tots.push(qui(u,v,o.a+PI+(r()-.5)*2.4,{mv:floor(r()*5)}))}
  const ballen=tots.length;
  // Qui seu: de dia, una taula de cada tres. Les cadires són les de la peça 'taula' de mon3d.js
  o.taules.forEach(([u,v,g],t)=>{const [X,Y]=o.al(u,v);K.obstacle(X,Y,3);for(let i=0;i<4;i++){const b=i*PI/2+.5+g;if(r()<.3)continue;tots.push(qui(u+cos(b)*5.4,v+sin(b)*5.4,o.a+b+PI,{mv:i%3,seu:1,lli:(t+k)%3?.05+.4*r():-1}))}});
  // Barra: qui serveix hi és sempre; qui s'hi repenja i qui punxa, de nit
  const[bu,bv,bw]=o.barra,fix=[qui(bu-5,bv+bw*.28,o.a,{mv:3,bar:1,lli:-1,roba:o.roba})];
  for(const y of[-.42,.12,.4])tots.push(qui(bu+7,bv+bw*y,o.a+PI,{mv:floor(r()*3),bar:1,lli:.1+.4*r()}));
  tots.push(qui(bu-5,bv-bw*.2,o.a,{mv:3,bar:1,lli:.04,roba:'#20252e'}));tots.push(...fix);
  K.obstacle(...o.al(bu,bv-bw*.25),bw*.2);K.obstacle(...o.al(bu,bv+bw*.25),bw*.2);
  // El mateix que necessita la pista d'un festival, a missions.js: esc, zonaBall, public, parro
  const f={id:'nit_'+o.id,estil:o.mus,fel:25,s:1,o,tots,public:[],parro:[],hi:[],esc:{x:o.x,y:o.y,a:o.a},zonaBall:[u0-4,u1+4,pw+4],muntat:false,torn:0};l.push(f);tots.forEach((q,i)=>{q.balla1=i<ballen});
  // On s'hi demana alguna cosa
  const[zx,zy]=o.al(o.moll?o.d-6:o.d-4,o.moll?6:0);zones.push({x:zx,y:zy,r:24,k:'gust',id:'nit_'+o.id,n:o.nom,ro:o.nom.toUpperCase(),sep:60,col:'#8a2c8f',qui:fix[0],gust:{id:'nit_'+o.id,mena:o.mena,que:o.que,preu:o.preu,fel:o.fel,fora:1}});}
 // Qui hi ha ara. Arriben i marxen caminant des de la porta, d'un en un; si no els veu ningú, de cop
 const llista=f=>{f.hi=f.tots.filter(q=>q.hi);f.public=f.hi.filter(q=>q.balla1&&!q.va);f.parro=f.hi.filter(q=>!q.balla1&&!q.va)};
 function pas(dt){const n=K.nit(),pocs=K.pocs();
  for(const f of l){const o=f.o,d=lluny({x:o.cx,y:o.cy},P);f.nit=n;f.muntat=n>.12;f.d=d;if(d>2200&&!primer)continue;let canvi=0;f.torn-=dt;
   for(const[i,q]of f.tots.entries()){if(q.cer)continue;const vol=n>q.lli&&!(pocs&&q.balla1&&(q.mv==5?i%4>1:i%2));
    if(q.va){const x=q.va[0]-q.x,y=q.va[1]-q.y,D=hypot(x,y),v=min(D,26*dt);if(D<.6){q.x=q.va[0];q.y=q.va[1];q.a=q.a0;if(!vol)q.hi=0;q.va=null;canvi=1}else{q.a=atan2(y,x);q.x+=x/D*v;q.y+=y/D*v}continue}
    if(vol==!!q.hi)continue;if(d>640||primer){q.hi=vol?1:0;q.x=q.x0;q.y=q.y0;q.a=q.a0;canvi=1;continue}
    if(f.torn>0)continue;f.torn=.35;canvi=1;const p=o.al(...o.porta);if(vol){q.hi=1;[q.x,q.y]=p;q.va=[q.x0,q.y0]}else q.va=p}
   if(canvi)llista(f)}primer=0;ali.pas(dt)}
 // Quant se sent cada música des d'on és el jugador (o). Només sona el local més proper de cada mena, i el més proper de tots mana
 function so(o){const n=K.nit(),R={};if(n<.12)return R;let m=null;for(const f of l){const d=hypot(f.o.cx-o.x,f.o.cy-o.y);if(d<2000&&(!m||d<m.d))m={f,d}}if(!m)return R;
  for(const f of l){const d=hypot(f.o.cx-o.x,f.o.cy-o.y);if(d>2000||R[f.o.mus]&&R[f.o.mus].d<d)continue;R[f.o.mus]={d,x:f.o.cx,y:f.o.cy,vol:.8*min(1,(n-.1)/.4)*max(0,min(1,(620-d)/520))**1.7*(f==m.f||f.o.mus==m.f.o.mus?1:.35)}}return R}
 const ali=Ali(K,l);
 return{l,zones,pas,so,ali,nit:()=>K.nit()}}
Nits.LLOCS=LLOCS;Nits.COLB=COLB;Nits.dins=dins;return Nits})();
