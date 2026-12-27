/* Les nits del port: quan es fa fosc, les terrasses dels locals s'omplen de gent que balla, amb música i llums. De dia són terrasses normals.
   La posició dels locals surt de la numeració del port (de llevant a ponent), d'Overture i de l'ortofoto de l'ICGC. La Sal és el local 13 i té la terrassa a l'altra banda del carrer, a tocar de l'aigua; El Último, el 93.
   Es carrega abans que index.html i mon3d.js:
     Nits.LLOCS          les terrasses. Local de cadascuna: u, de la barra cap a fora; v, de costat. L'origen és el mig de la barra
     Nits.dins(x,y,m)    si un punt cau en una terrassa (hi deixen lloc els arbres i el mobiliari del carrer)
     Nits(K)             la posa en marxa: retorna {l, pas(dt), so(o), zones}. missions.js hi fa ballar la protagonista, com als festivals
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
 {id:'europa',nom:'Karaoke Europa',mus:'pop',x:10983,y:17310,a:F,d:64,w:120,mena:'copa',que:'Una copa i una cançó',preu:6,fel:12,col:[[.2,.6,1],[1,.85,.3]],tn:[44,92,170],roba:'#24527a'},
 {id:'oliver',nom:'New Oliver',mus:'pop',x:13740,y:16329,a:M,d:130,w:32,moll:1,mena:'copa',que:'Una copa vora els vaixells',preu:6,fel:12,col:[[.25,1,.6],[.3,.5,1]],tn:[52,110,86],roba:'#1f6b4c'}];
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
   if(canvi)llista(f)}primer=0}
 // Quant se sent cada música des d'on és el jugador (o). Només sona el local més proper de cada mena, i el més proper de tots mana
 function so(o){const n=K.nit(),R={};if(n<.12)return R;let m=null;for(const f of l){const d=hypot(f.o.cx-o.x,f.o.cy-o.y);if(d<2000&&(!m||d<m.d))m={f,d}}if(!m)return R;
  for(const f of l){const d=hypot(f.o.cx-o.x,f.o.cy-o.y);if(d>2000||R[f.o.mus]&&R[f.o.mus].d<d)continue;R[f.o.mus]={d,x:f.o.cx,y:f.o.cy,vol:.8*min(1,(n-.1)/.4)*max(0,min(1,(620-d)/520))**1.7*(f==m.f||f.o.mus==m.f.o.mus?1:.35)}}return R}
 return{l,zones,pas,so,nit:()=>K.nit()}}
Nits.LLOCS=LLOCS;Nits.dins=dins;return Nits})();
