/* Vehicles que no són cotxes: motos, quads, camions, autobús, escombraries, excavadores i tractor.
   Es carrega després de cotxes.js. Exposa VEH: {tipus, malla, MOTOS, transit(), punts(c), arrossega(c,...), ...}
   Per afegir-ne un: una línia a LLISTA, una a COM (com es condueix), una forma a MODEL i una de so a MOTOR (motors.js).
   Mides de les formes en decímetres reals, que al joc fan una unitat justa (8 per metre i un 25 % més). x endavant, y de costat, z amunt. */
const VEH=(()=>{
'use strict';
const PI=Math.PI,{sin,cos,hypot,max,min,abs,atan2,random}=Math,norm=a=>atan2(sin(a),cos(a)),lim=(v,a,b)=>v<a?a:v>b?b:v;
/* id|nom|any|mena|llarg|ample|alt (mm)|CV|km/h|kg|0-100 s|tracció|preu de segona mà l’any 2000 (€, orientatiu)|freqüència al trànsit */
const LLISTA=`
vesp|Vespa PX 200|1990|moto|1760|700|1110|12|105|110|22|P|1500|6
aero|Yamaha Aerox 50|1997|moto|1740|690|1140|5|75|88|30|P|1200|6
endu|Gas Gas EC 250|1996|moto|2170|820|1250|45|130|105|6.5|P|2700|2
mons|Ducati Monster 600|1994|moto|2090|770|1060|53|177|174|5|P|3900|3
fire|Honda CBR 900 RR|1992|moto|2030|690|1130|122|258|185|3.1|P|5400|2
quad|Yamaha Banshee 350|1990|quad|1850|1100|1080|35|105|175|6|P|3000|0
euro|Iveco EuroCargo|1992|camio|7200|2350|3200|130|100|7500|28|P|15000|6
aboc|Iveco EuroTrakker|1993|camio|7600|2500|3150|300|90|16000|34|P|26000|2
trai|Pegaso Troner|1990|camio|6100|2500|3700|360|95|15000|40|P|24000|0
bros|Renault Midliner d'escombraries|1993|camio|7900|2400|3250|210|85|12000|36|P|18000|2
busu|Mercedes O 405|1991|bus|11500|2500|3000|213|90|11000|32|P|22000|2
retr|JCB 3CX|1993|maquina|7100|2350|3400|80|40|7600|0|4|21000|0
exca|Caterpillar 312|1995|maquina|7600|2500|2850|90|6|12500|0|C|34000|0
trac|John Deere 5500 N|1997|tractor|3800|1550|2450|80|38|2900|0|4|14000|0`.trim().split('\n');
const MENES={moto:'Moto',quad:'Quad',camio:'Camió',bus:'Autobús',maquina:'Màquina d’obra',tractor:'Tractor vinyater'};
/* Com es condueix. t: segons per arribar a la velocitat de carrer · max: velocitat màxima si no surt dels km/h · grip: adherència · gir: com gira respecte d'un cotxe (1)
   terra: 0-1, que bé va fora de l'asfalt · dany: què li fa un cop (cotxe .055, camió .02) · gas: consum · oc: places de garatge (0 no hi cap; més d'1, només a les naus)
   tall: 1 si entra als tallers · pes: quilos amb qui el porta · zoom · vt: velocitat al trànsit · cols: colors de sèrie
   seu: com hi seu qui el porta: x, z dels malucs, esquena, cuixa, genoll, braç, colze, cames obertes */
const M4=['#c22f26','#1f1f24','#e8e8e2','#2a5fa8','#e0a020','#3a7a56'];
const COM={
 vesp:{t:1.5,grip:7.6,gir:1.3,terra:.1,seu:[-1.8,9.4,4,72,78,44,34,9],cols:['#d8d2bc','#b8322a','#7fb0a4','#24364f','#e8e6df']},
 aero:{t:1.7,grip:7.8,gir:1.4,terra:.1,seu:[-1.6,9.4,8,70,76,46,34,9],cols:['#d9a514','#1f4fa8','#c22f26','#22242a']},
 endu:{t:.85,grip:7.2,gir:1.35,terra:.9,seu:[-1.4,11.2,14,62,74,54,34,14],cols:['#c8281f','#e8e8e2','#2f62b0']},
 mons:{t:.72,grip:8.2,gir:1.15,terra:.15,seu:[-2,9.7,24,72,92,58,20,16],cols:['#b81f1a','#d9a81c','#1c1d21']},
 fire:{t:.5,grip:8.8,gir:1.05,terra:0,seu:[-3,9.9,42,80,108,62,26,14],cols:['#d02a24','#f0f0ea','#20242b']},
 quad:{t:.8,grip:6,gir:1.25,terra:1,dany:.05,seu:[-2.2,9.6,12,74,78,52,34,24],cols:['#1f4fa8','#c8281f','#e8e8e2','#2f8f5b']},
 euro:{t:1.8,grip:5.6,gir:.66,vt:125,cols:['#e8e8e2','#2a5fa8','#c22f26','#3a7a56']},
 aboc:{t:2.2,grip:5.2,gir:.6,terra:.6,vt:110,cols:['#d9811c','#c22f26','#e8e8e2']},
 trai:{t:2.5,grip:5.2,gir:.62,oc:0,tall:0,zoom:.76,cols:['#24508f','#b8281f','#e8e8e2','#2f6f4f']},
 bros:{t:2.3,grip:5.2,gir:.6,vt:95,cols:['#2f8f5b','#e8e8e2']},
 busu:{t:2.2,grip:5.2,gir:.52,oc:0,tall:0,zoom:.84,vt:112,cols:['#c8322a','#2a6fb0']},
 retr:{t:1.6,grip:6,gir:.8,terra:.85,max:128,cols:['#e8b01a']},
 exca:{t:.7,grip:14,gir:1,terra:1,max:62,pivot:1.05,oc:0,tall:0,cols:['#e2a412']},
 trac:{t:1.4,grip:6.4,gir:1.1,terra:.95,max:122,seu:[-9,13.6,2,74,72,50,34,14],cols:['#2f7a32']}};
const PER_MENA={moto:{dany:.075,gas:.4,oc:.5,pes:240,zoom:1.08},quad:{gas:.5,oc:.5,pes:300},camio:{dany:.02,gas:1.3,oc:2,zoom:.92},bus:{dany:.02,gas:1.3},maquina:{dany:.012,gas:.8,oc:2,zoom:.95},tractor:{dany:.03,gas:.6,oc:1}};
// El remolc del camió gros. ganxo: on s'enganxa, des del centre de la tractora · cap: del ganxo a la punta del remolc · eix: del ganxo a les rodes
const REMOLC={id:'remolc',n:'Remolc',L:122,W:25,H:38,ve:'peca',ganxo:-15,cap:10,eix:82,os:[-3,12,28,44,60,76,92,102]};
const tipus={remolc:{...REMOLC,c:{n:'Remolc'},forma:'remolc',tr:'P'}},FQ={};
for(const r of LLISTA){let[id,nom,any,ve,l,w,h,cv,km,kg,s,tr,val,fq]=r.split('|');const q={...PER_MENA[ve],...COM[id]},L=l/100,W=w/100,mx=q.max||(km>131?215+(km-131)*1.12:215-(131-km)),v=min(140,mx*.65);
 // Els cossos llargs es cobreixen amb més cercles que un cotxe, que en té tres
 const R=W/2,o=L/2-R,n=max(3,Math.ceil(2*o/(R*1.25))+1),os=Array.from({length:n},(_,i)=>-o+2*o*i/(n-1));
 tipus[id]={id,n:nom,L,W,max:Math.round(mx),acc:Math.round(-Math.log(1-v/mx)*mx/q.t),grip:q.grip,val:+val,luxe:false,fq:+fq,any:+any,forma:ve,c:{n:MENES[ve]},fars:'q',mm:[+l,+w,+h],cv:+cv,km:+km,kg:+kg,s:+s,tr,
  ve,H:h/100,os,gir:q.gir,terra:q.terra||0,dany:q.dany,gas:q.gas,oc:q.oc??0,tall:q.tall??1,pes:q.pes||+kg,zoom:q.zoom||1,vt:q.vt,cols:q.cols,seu:q.seu,pivot:q.pivot,
  gran:ve=='camio'||ve=='bus',mg:max(0,L/2-25),bip:ve=='camio'||ve=='bus'||ve=='maquina'};
 FQ[id]=+fq}
tipus.trai.rem=REMOLC;tipus.trai.mg=135;
const TOTS=Object.keys(COM),MOTOS=TOTS.filter(k=>tipus[k].ve=='moto'),tria=(l,r=random())=>{let q=r*l.reduce((a,k)=>a+FQ[k],0);for(const k of l)if((q-=FQ[k])<0)return k;return l[0]};
const GRANS=['euro','aboc','bros'];
// Què surt al trànsit en lloc d'un cotxe: null si toca un cotxe
const transit=()=>{const r=random();return r<.13?tria(MOTOS):r<.19?tria(GRANS):r<.21?'busu':null};
// Tot el tuning és per a cotxes; aquí només hi ha rodes, escapament i turbo
const TUN={pn:1,es:1,tu:1};
// El que pot demanar la ferralla, i on se'n troba
const ENC=['vesp','mons','fire','endu','quad','euro','aboc','retr','trac'],ON={vesp:'Mira les motos aparcades',quad:'Mira a la platja',euro:'Mira als polígons',trac:'Mira a les vinyes'};for(const k of ENC)tipus[k].on=ON[k]||(MOTOS.includes(k)?ON.vesp:ON.euro);

/* ---- Cossos llargs i remolc ---- */
// Centres dels cercles que ocupa un vehicle, amb el remolc si en porta
const punts=c=>{const C=cos(c.a),S=sin(c.a),l=c.os.map(p=>[c.x+C*p,c.y+S*p]),R=c.m.rem;if(R){const x=c.x+C*R.ganxo,y=c.y+S*R.ganxo,A=c.ra??c.a,D=cos(A),E=sin(A);for(const p of R.os)l.push([x-D*p,y-E*p])}return l};
// On és i cap on mira el remolc, per dibuixar-lo
const remolc=c=>{const R=c.m.rem,A=c.ra??c.a,k=R.L/2-R.cap;return{x:c.x+cos(c.a)*R.ganxo-cos(A)*k,y:c.y+sin(c.a)*R.ganxo-sin(A)*k,a:A}};
// Un pas del remolc: les rodes de darrere segueixen el ganxo. Marxa enrere s'alinea sol, perquè es pugui aparcar sense saber-ne. topa(x,y,r): xoc amb la ciutat
function arrossega(c,dt,topa){const R=c.m.rem,x=c.x+cos(c.a)*R.ganxo,y=c.y+sin(c.a)*R.ganxo,vf=c.vx*cos(c.a)+c.vy*sin(c.a);let A=c.ra??c.a;
 if(c.gx!=null&&hypot(x-c.gx,y-c.gy)<60){if(vf>=0){const tx=c.gx-cos(A)*R.eix,ty=c.gy-sin(A)*R.eix;A=atan2(y-ty,x-tx)}else A+=norm(c.a-A)*min(1,-vf*dt/45)}
 const d=norm(A-c.a),g=lim(d,-1.25,1.25);A=c.a+g;
 let F=0;for(const p of R.os){if(p<8)continue;const h=topa(x-cos(A)*p,y-sin(A)*p,R.W/2);if(!h)continue;
  // El que empeny de costat el fa girar; el que empeny de llarg frena tot el conjunt
  const l=-(h.nx*-sin(A)+h.ny*cos(A)),u=h.nx*cos(A)+h.ny*sin(A);A+=lim(l*h.f/p,-.12,.12);c.x+=cos(A)*u*h.f*.6;c.y+=sin(A)*u*h.f*.6;const vn=c.vx*h.nx+c.vy*h.ny;if(vn<0&&abs(u)>.25){c.vx-=h.nx*vn;c.vy-=h.ny*vn;F=max(F,-vn)}else{c.vx*=.985;c.vy*=.985}}
 c.ra=norm(A);c.gx=x;c.gy=y;return F}

/* ---- Formes ----
   Cada vèrtex: x,y,z, normal, color (0-1) i material: 0 pintura, 1 mat, 2 brillant, 3 vidre, 4 far, 5 llum de darrere */
const hx=(h,m=1)=>{const n=parseInt(h.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255,m]};
const P=[1,1,1,0],P2=[.8,.8,.8,0],NE=hx('#1a1b1e'),GO=hx('#202124'),GR=hx('#54585e'),AL=hx('#b9bec4',2),CR=hx('#d8dce0',2),NB=hx('#17181b',2),BL=hx('#e9e9e4',2),VI=hx('#2c3d4b',3),FA=hx('#fff4d2',4),VE=hx('#c81e14',5),AM=hx('#e88a18',2),MR=hx('#5a4030');
function Taller(){const d=[];
 const tri=(a,b,c,Q,o,n)=>{let u;if(n)u=n;else{const p=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];u=[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];const l=hypot(...u)||1,g=[(a[0]+b[0]+c[0])/3-o[0],(a[1]+b[1]+c[1])/3-o[1],(a[2]+b[2]+c[2])/3-o[2]],s=u[0]*g[0]+u[1]*g[1]+u[2]*g[2]<0?-1:1;u=u.map(v=>v*s/l);u=[u,u,u]}[a,b,c].forEach((p,i)=>d.push(...p,...u[i],...Q))};
 const q4=(a,b,c,e,Q,o,n)=>{tri(a,b,c,Q,o,n&&[n[0],n[1],n[2]]);tri(a,c,e,Q,o,n&&[n[0],n[2],n[3]])};
 const T={d,tri,q4,
  // Capsa: centre a la base. t, u: estretament de dalt al llarg i de costat · dx: dalt desplaçat · g: girada · dreta sense base
  capsa(x,y,z,l,w,h,Q,{t=1,u=1,dx=0,g=0}={}){const C=cos(g),S=sin(g),p=(i,j,k)=>{const a=i*l/2*(k?t:1)+(k?dx:0),b=j*w/2*(k?u:1);return[x+a*C-b*S,y+a*S+b*C,z+k*h]},o=[x+dx/2,y,z+h/2];for(const[a,b]of[[1,0],[0,1],[-1,0],[0,-1]])q4(p(a-b,b+a,0),p(a+b,b-a,0),p(a+b,b-a,1),p(a-b,b+a,1),Q,o);q4(p(1,1,1),p(-1,1,1),p(-1,-1,1),p(1,-1,1),Q,o)},
  // Perfil vist de costat [[x,z],...] convex, estès w a cada banda del centre y. b: quant s'estreny per dalt
  perfil(l,w,Q,{y=0,b=0}={}){const zs=l.map(p=>p[1]),z0=min(...zs),z1=max(...zs),W=p=>w-b*(p[1]-z0)/(z1-z0||1),o=[l.reduce((a,p)=>a+p[0],0)/l.length,y,(z0+z1)/2],V=(p,s)=>[p[0],y+s*W(p),p[1]];for(const s of[-1,1])for(let i=1;i<l.length-1;i++)tri(V(l[0],s),V(l[i],s),V(l[i+1],s),Q,o);l.forEach((p,i)=>{const r=l[(i+1)%l.length];q4(V(p,-1),V(r,-1),V(r,1),V(p,1),Q,o)})},
  bola(x,y,z,a,b,c,Q,N=10,K=6){const p=(i,j)=>{const t=i/N*2*PI,s=(j/K-.5)*PI,n=[cos(t)*cos(s),sin(t)*cos(s),sin(s)],m=[n[0]/a,n[1]/b,n[2]/c],l=hypot(...m);return[[x+n[0]*a,y+n[1]*b,z+n[2]*c],m.map(v=>v/l)]};for(let i=0;i<N;i++)for(let j=0;j<K;j++){const v=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)];q4(...v.map(e=>e[0]),Q,0,v.map(e=>e[1]))}},
  // Tub entre dos punts
  barra(a,b,r,Q,N=6,r2=r){const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...e)||1,D=e.map(v=>v/l),k=abs(D[2])<.9?[0,0,1]:[1,0,0];let u=[D[1]*k[2]-D[2]*k[1],D[2]*k[0]-D[0]*k[2],D[0]*k[1]-D[1]*k[0]];const m=hypot(...u);u=u.map(v=>v/m);const v=[D[1]*u[2]-D[2]*u[1],D[2]*u[0]-D[0]*u[2],D[0]*u[1]-D[1]*u[0]],n=i=>{const t=i/N*2*PI;return[0,1,2].map(j=>u[j]*cos(t)+v[j]*sin(t))},c=(p,i,R)=>{const q=n(i);return[0,1,2].map(j=>p[j]+q[j]*R)},no=D.map(v=>-v);
   for(let i=0;i<N;i++){const A=n(i),B=n(i+1);q4(c(a,i,r),c(a,i+1,r),c(b,i+1,r2),c(b,i,r2),Q,0,[A,B,B,A]);tri(b,c(b,i,r2),c(b,i+1,r2),Q,0,[D,D,D]);tri(a,c(a,i,r),c(a,i+1,r),Q,0,[no,no,no])}},
  roda(x,y,r,w,N=14,ll=AL){const C=(s,k)=>[x,y+s*w/2*k,r];T.barra(C(-1,1),C(1,1),r,GO,N);T.barra(C(-1,1.06),C(1,1.06),r*.6,ll,10);T.barra(C(-1,1.14),C(1,1.14),r*.2,GR,6)},
  parell(f){f(-1);f(1)}};
 return T}
const manillar=(T,x,z,w,r=.32)=>{T.barra([x,-w,z],[x,w,z],r,NE);T.parell(s=>{T.barra([x-.4,s*w*.72,z],[x-.6,s*(w+.4),z],.42,NE);T.barra([x+.2,s*w*.7,z],[x+1,s*w*.95,z+2],.14,NE,4);T.bola(x+1,s*w*1.0,z+2.200,.35,.95,.65,AL,8,4)})};
// Bastidor comú de les motos amb marxes: forquilla, basculant i motor
const chassis=(T,xf,xr,r,wf,wr,alt,ll)=>{T.roda(xf,0,r,wf,14,ll);T.roda(xr,0,r,wr,14,ll);T.parell(s=>{T.barra([xf,s*1,r],[xf-3,s*1,alt],.3,CR);T.barra([xr,s*1.1,r],[xr+6,s*1,r+.6],.38,GR)});T.capsa(.2,0,2,5,3,3.800,GR,{t:.8});for(let i=0;i<3;i++)T.capsa(.4,0,2.800+i*.9,4.400,3.500,.3,AL);T.barra([xr+6,0,r+1],[xf-3.200,0,alt-1.500],.55,NE)};
// Camió: cabina quadrada amb parabrisa, porta, miralls i fars. x0: darrere de la cabina, x1: morro
function cabina(T,x0,x1,w,z0,h,Q=P){const l=x1-x0,H=z0+h;T.perfil([[x0,z0],[x1,z0],[x1,z0+h*.42],[x1-1.500,H-1.200],[x1-3,H],[x0,H]],w,Q,{b:.8});
 const zp=z0+h*.46,zd=H-3.200;T.q4([x1+.05,-w+1.800,zp],[x1+.05,w-1.800,zp],[x1-1.250,w-2.100,zd],[x1-1.250,-w+2.100,zd],VI,[x0,0,zp]);T.parell(s=>{const y=s*(w-.3);T.capsa(x1-l*.42,y,zp,l*.44,.5,h*.32,VI,{t:.88});T.capsa(x1-l*.42,s*(w+.02),z0+1.200,l*.5,.1,.3,NE);T.barra([x1-1.500,s*w,zd+1],[x1+1,s*(w+1.800),zd+.5],.18,NE,4);T.capsa(x1+.8,s*(w+2),zp+1,.8,1.800,5,NE);T.capsa(x1+.1,s*(w-3),z0+1.800,.5,3.600,2,FA);T.capsa(x1+.1,s*(w-.8),z0+1.900,.5,1.200,1.800,AM)});
 T.capsa(x1,0,z0+h*.22,.3,w*1.300,h*.16,NE);T.capsa(x1-.2,0,z0-3,2.200,w*2,3.400,NB);T.capsa(x1-2.600,0,H,1.500,w*1.700,1,NB)}
const rodes=(T,l,w,r,g=3)=>{for(const x of l)T.parell(s=>T.roda(x,s*(w-g/2),r,g,14,BL))};
const xassis=(T,x0,x1,w)=>{T.parell(s=>T.capsa((x0+x1)/2,s*3.800,6,x1-x0,1.200,2.600,NE));T.capsa(x0,0,5,.8,w*1.900,1.600,NE);T.parell(s=>T.capsa(x0-.3,s*(w-2),5.400,.5,2.800,1.500,VE))};
const MODEL={
 vesp(T){T.roda(6,0,2.200,1.100,12);T.roda(-5.600,0,2.200,1.200,12);
  T.bola(6,0,3.300,3,1.200,2.200,P,12,6);T.perfil([[1.400,3],[3.800,3],[5.200,8.600],[4.600,8.800]],2.900,P,{b:.9});T.capsa(-.4,0,2.500,5,3.700,.9,P);T.capsa(-.4,0,3.400,4.600,2.600,.12,NE);
  T.perfil([[-8.200,4.400],[-2.500,3],[-2.300,7.400],[-7.800,7.400]],1.700,P,{b:.5});T.parell(s=>T.bola(-5.600,s*1.900,4.800,3,1.500,2.100,P,10,6));
  T.perfil([[-8.300,7.400],[-1.800,7.400],[-2.100,8.500],[-4.800,8.400],[-8.200,8.900]],1.500,NE,{b:.3});T.barra([5,0,6],[4.200,0,10],.7,P,7);T.bola(4.700,0,10.300,1.300,1.500,1,P,9,5);T.bola(5.800,0,10.300,.5,.8,.7,FA,8,4);manillar(T,4.200,10.300,3.100);T.capsa(-8.500,0,5.700,.5,1.500,.9,VE);T.capsa(-8.600,0,3.600,.2,2,1.500,BL);T.barra([-3,-1.800,1.600],[-8,-1.800,1.600],.5,GR)},
 aero(T){T.roda(6,0,2.400,1.300,12);T.roda(-5.800,0,2.400,1.500,12);
  T.perfil([[4.300,4.400],[8.300,4.100],[7.900,5.200],[5,6]],1.100,P,{b:.4});T.perfil([[2.200,3],[4,3.200],[6.700,7.300],[5.300,10],[3.800,9.700]],2.500,P,{b:1});T.perfil([[5.700,7.600],[6.650,7.400],[5.500,9.700],[5,9.600]],1.700,FA,{b:.7});
  T.capsa(-.2,0,2.600,5.600,3.200,1,NE);T.perfil([[-8.800,8],[-3,3.800],[-1.800,7.400],[-8.400,9]],1.700,P,{b:.2});T.perfil([[-8,7],[-6,5],[-3,4],[-3,6.500]],1.900,P2);T.perfil([[-8.600,8.700],[-1.700,7.300],[-2,8.500],[-5,8.900],[-8.700,9.900]],1.500,NE,{b:.3});
  T.capsa(-9,0,8,.5,2.200,.9,VE);T.barra([-2,-1.900,2.200],[-8.300,-2,4],.7,GR);manillar(T,3.900,10.300,3)},
 endu(T){chassis(T,7.300,-7.200,3.350,.9,1.200,10.500,GR);T.perfil([[5,7.300],[10.300,7.600],[9.200,8.200],[5.200,8.200]],.9,P);T.perfil([[-.5,7.200],[4,6.200],[4.800,9.800],[.8,10.200]],1.700,P,{b:.7});T.parell(s=>T.perfil([[1.500,6.200],[4.800,5.600],[5.600,9],[3,9.500]],.3,BL,{y:s*1.900}));
  T.perfil([[-7,9.200],[2.800,9],[2.600,9.800],[-7,10.100]],.95,NE,{b:.2});T.perfil([[-10.400,9.600],[-5.500,8.200],[-5.500,9.600],[-10.200,10.200]],1.100,P);T.perfil([[4.800,8.600],[6.200,8.600],[5.400,11.600],[4.700,11.400]],1.500,BL,{b:.4});T.bola(6,0,9.600,.4,.8,.9,FA,8,4);manillar(T,3.900,11.700,4);T.barra([2,1.700,4],[-4,1.900,7.500],.5,GR);T.barra([-4,1.900,7.500],[-8,1.700,8.700],.8,AL);T.capsa(-10,0,9.400,.4,1,.6,VE)},
 mons(T){chassis(T,7,-6.900,3,1.200,1.700,9.500,NE);T.perfil([[5.400,5.700],[8.800,5.200],[8.200,6.300],[6,6.600]],.95,P);T.bola(1.300,0,8.300,3.300,1.900,1.700,P,12,7);T.parell(s=>{for(const[a,b]of[[[4,7.500],[1,4.500]],[[1,4.500],[-1,7.400]],[[-1,7.400],[-3.500,4.600]],[[4,5.500],[1,7.500]]])T.barra([a[0],s*1.700,a[1]],[b[0],s*1.700,b[1]],.3,hx('#b0201a',2),5)});
  T.perfil([[-7,8.200],[-1.500,7.300],[-1.300,8.200],[-7,9.200]],1.350,NE,{b:.3});T.perfil([[-8.800,8.500],[-5,7.600],[-5.500,8.900],[-8.600,9.400]],1.100,P,{b:.2});T.bola(5.600,0,8.900,1.200,1.250,1.250,CR,10,6);T.bola(6.500,0,8.900,.4,1,1,FA,10,4);manillar(T,3.800,10,3.600);T.parell(s=>T.barra([-2,s*1.900,3],[-8,s*2.200,5.300],.75,AL,8));T.capsa(-8.900,0,8.400,.4,1.500,.7,VE)},
 fire(T){chassis(T,6.900,-6.800,3,1.300,1.900,9,BL);T.perfil([[5.200,5.700],[8.700,5.200],[8.200,6.300],[6,6.600]],1,P);T.perfil([[-1,3],[4.600,2.600],[7.400,7],[8,8.300],[5.600,9.900],[1.500,8]],2.300,P,{b:.8});T.perfil([[4.900,9.200],[7.400,8.500],[5.200,11.200],[4.500,11]],1.500,VI,{b:.8});T.parell(s=>T.bola(7.500,s*.95,7.900,.6,.75,.6,FA,8,4));T.parell(s=>T.perfil([[-.8,3.200],[4,2.900],[5,5],[-.8,5.200]],.12,BL,{y:s*2.320}));
  T.bola(.5,0,8.700,3,1.900,1.400,P,12,6);T.perfil([[-5,8.500],[-1.700,8],[-1.600,8.700],[-5,9.200]],1.500,NE);T.perfil([[-9.400,10.200],[-3.800,7],[-4.400,9],[-9,10.700]],1.500,P,{b:.4});T.capsa(-9.300,0,9.900,.4,1.700,.6,VE);T.barra([4.300,-2.600,9],[4.300,2.600,9],.32,NE);T.parell(s=>T.bola(5.400,s*3,10.300,.5,.9,.6,P,8,4));T.barra([-2,-1.900,3.400],[-7.400,-2.200,5.800],.85,CR,8)},
 quad(T){for(const x of[5.700,-5.700])T.parell(s=>T.roda(x,s*(x<0?4.100:4.200),x<0?2.700:2.600,x<0?2.800:2.200,12));T.barra([5.700,-4,2.600],[5.700,4,2.600],.35,GR);T.barra([-5.700,-4,2.700],[-5.700,4,2.700],.45,GR);T.capsa(0,0,2.500,9,2.800,2.600,GR);
  T.parell(s=>{T.perfil([[3,5.600],[8.600,5.300],[8,6.200],[4,7.200],[2.200,6.800]],1.500,P,{y:s*3.700});T.perfil([[-8.600,5.900],[-2.700,5.600],[-3,7],[-6,7.200],[-8.300,6.700]],1.600,P,{y:s*3.700});T.capsa(-.2,s*3.300,2.800,5.600,1.600,.4,GR);T.bola(8.300,s*1.500,6.300,.5,.8,.7,FA,8,4)});
  T.perfil([[1.500,5],[8.400,5.200],[7.400,7],[3.800,8.800],[1.500,8.300]],1.700,P,{b:.5});T.perfil([[-7,6.500],[2,6.300],[1.600,8.300],[-3,8],[-7,8.700]],1.300,NE,{b:.2});manillar(T,3.300,10,3.700);T.barra([3.800,0,8],[3.300,0,10],.5,NE);T.barra([9.100,-2.300,3.800],[9.100,2.300,3.800],.3,AL);T.parell(s=>T.barra([9.100,s*2,3.800],[7,s*1.500,5.600],.3,AL));T.capsa(-8.500,0,6.700,.4,2,.6,VE);T.barra([-3,1.900,4],[-8.200,2,6],.6,CR)},
 euro(T){xassis(T,-35.500,30,11);rodes(T,[23,-20],11.500,4.200,3.200);cabina(T,18.500,35.500,11,7.500,16.500);T.capsa(-10.500,0,9,50,23,22.600,BL);T.capsa(-10.500,0,31.600,49,22,.4,hx('#d6d8d6'));T.parell(s=>{T.capsa(-10.500,s*11.560,13,50,.12,3.600,P);T.capsa(-10.500,s*11.560,11.600,50,.12,.6,P2);T.capsa(-4,s*10,4.500,16,1,3.200,GR)});T.perfil([[14.500,24],[24,24],[15,31]],8.500,P,{b:1});T.capsa(-35.600,0,10,.3,.4,20,GR);T.parell(s=>T.barra([-35.800,s*4,10],[-35.800,s*4,30],.25,CR,4))},
 aboc(T){xassis(T,-36,30,11);rodes(T,[24,-13,-25],12.300,5.200,3.400);cabina(T,20,37.500,12,9,17.500);
  const b=hx('#7d5836'),x0=-37,x1=16;T.capsa((x0+x1)/2,0,10.500,x1-x0,23,1.200,P2);T.parell(s=>{T.capsa((x0+x1)/2,s*11.900,11.500,x1-x0,1,10.500,P);for(let i=0;i<7;i++)T.capsa(x0+4+i*7.600,s*12.500,11.500,1.100,.5,10.500,P2)});T.capsa(x1,0,11.500,1.200,24.500,13,P);T.capsa(x0+.4,0,11.500,.9,23.500,9.500,P);T.perfil([[x1,24],[x1,25],[27,27.500],[27,26.700]],11.500,P);
  T.perfil([[x0+1,18.500],[x0+12,21.500],[x1-12,22.500],[x1-.6,19.500],[x1-.6,12],[x0+1,12]],11.300,b,{b:3});for(let i=0;i<14;i++)T.bola(x0+8+i*2.900,((i*7)%15)-7,20.500+(i%3)*.5,1.500,1.700,1.200,i%2?b:hx('#96714a'),6,4)},
 trai(T){xassis(T,-29.500,24,11);rodes(T,[17,-15],12.300,5,3.200);cabina(T,6,30,12.400,9,22);T.perfil([[8,31],[22,31],[14,37],[8,37]],11,P,{b:1.500});T.capsa(-15,0,9.500,9,9,1.100,GR);T.parell(s=>{T.barra([1,s*8,4.500],[-7,s*8,4.500],3,AL,12);T.capsa(6,s*11.500,6,10,1.500,3,P);T.capsa(18,s*12.300,13,20,.2,1.500,BL);T.barra([4.500,s*10.500,10],[4.500,s*10.500,34],.7,CR,8)});for(let i=-2;i<3;i++)T.capsa(23.500,i*4,32,.8,1.400,.9,AM)},
 remolc(T){const L=61;T.parell(s=>{T.capsa(0,s*4,8,118,1.200,3,NE);T.capsa(0,s*12.450,11.600,L*2,.2,2.600,P);T.capsa(22,s*7,0,1.200,1.200,8,GR);T.capsa(-8,s*11,5,30,.4,3,AL);T.capsa(-L-.2,s*10,5.500,.5,3,1.600,VE)});for(const x of[-21,-34,-47])T.parell(s=>T.roda(x,s*10.600,5,3.400,14,BL));
  T.capsa(0,0,11,L*2,24.800,26,BL);T.capsa(0,0,37,L*2-1,24,.4,hx('#cfd3d6'));for(let i=0;i<9;i++)T.capsa(-54+i*13.500,0,37.300,.6,24.600,.35,GR);T.parell(s=>{T.capsa(6,s*12.480,18,64,.12,9,P);for(let i=0;i<9;i++)T.capsa(-54+i*13.500,s*12.500,11,.5,.15,26,hx('#c6cacd'))});T.capsa(-L-.1,0,12,.2,.4,24,GR)},
 bros(T){xassis(T,-36,34,11);rodes(T,[26,-17],11.900,4.900,3.200);cabina(T,23,39,11.800,8,15.500);const x0=-26,x1=20;T.perfil([[x0,10],[x1,10],[x1,28],[x1-3,31],[x0+2,31.500],[x0,30]],11.700,P,{b:.9});T.parell(s=>{for(let i=0;i<5;i++)T.capsa(x0+4+i*9.500,s*11.700,10.500,1,.7,18,P2);T.capsa(-3,s*11.900,15,20,.1,6,BL)});
  T.perfil([[x0,7],[x0,31.500],[-35,28],[-39,17],[-38,8]],11.300,P2,{b:.5});T.q4([-38.400,-9,10],[-38.400,9,10],[-38.900,9,17],[-38.900,-9,17],NE,[0,0,10]);T.parell(s=>{T.capsa(-37,s*11.400,6,3,1,14,hx('#e8b820'));T.bola(-33,s*9,29.500,.9,.9,1,AM,8,4);T.capsa(-38,s*10,3.500,3.500,3,.4,GR)});T.capsa(28,0,24,3,8,1.200,AM)},
 busu(T){const L=57.500,w=12.500;rodes(T,[30,-27],13,4.900,3);T.perfil([[-L,3.500],[L,3.500],[L,14],[L-1.500,28.500],[L-2.600,29.500],[-L+1,29.500],[-L,28]],w,BL,{b:.7});T.parell(s=>{T.capsa(0,s*(w-.02),4,L*2-2,.2,8,P);T.capsa(-2,s*(w-.35),13.500,L*2-8,.5,10,VI);for(let i=0;i<9;i++)T.capsa(-48+i*12,s*(w-.3),13.500,1,.6,10,NE);T.capsa(L,s*8.800,6,.4,3.600,2.200,FA);T.capsa(-L-.1,s*9.800,7,.4,2.600,4,VE);T.capsa(L+1,s*(w+1.500),17,1,1.800,6,NE);T.barra([L-2,s*w,26],[L+1,s*(w+1.500),23],.2,NE,4)});for(const x of[44,-2])T.capsa(x,-w+.1,4.500,11,.6,20,VI);
  T.q4([L+.1,-w+1.200,13],[L+.1,w-1.200,13],[L-1.200,w-1.600,24.500],[L-1.200,-w+1.600,24.500],VI,[0,0,18]);T.capsa(L-1.600,0,25.300,1,16,3,NB);T.capsa(L-1,0,26,.6,12,1.600,FA);T.q4([-L-.1,-9,16],[-L-.1,9,16],[-L-.1,9,25],[-L-.1,-9,25],VI,[0,0,18]);for(const x of[24,-6,-38])T.capsa(x,0,29.400,12,13,1.600,hx("#d2d4d2"),{t:.9,u:.9});for(const x of[-50,14,46])T.capsa(x,0,29.500,7,21,.3,P);T.capsa(L,0,3.500,1.200,w*2-1,3,NB)},
 retr(T){for(const s of[-1,1]){T.roda(12,s*8.800,4.500,3,14,BL);T.roda(-10,s*8.900,7,4.200,16,BL);T.perfil([[-17,12],[-14,15],[-6,15],[-3,12]],2.200,P,{y:s*9.500})}T.capsa(1,0,5.500,36,8,3,NE);T.perfil([[4,8],[20,8],[20,14],[17,16],[4,17]],4.600,P,{b:.5});T.capsa(20.200,0,9,.4,7,5,NE);
  T.perfil([[-13,12],[4,12],[4,18],[2.500,31],[-12,31]],7.200,VI,{b:.5});for(const x of[-12.500,3])T.parell(s=>T.barra([x+(x>0?1:0),s*7,12],[x-(x>0?.6:-.4),s*6.700,31],.45,P));T.capsa(-4.800,0,31,17.500,15,1.500,P);T.bola(-9,4,33.300,1,1,1,AM,8,4);T.parell(s=>T.capsa(3.200,s*5.500,32,.8,2,1.200,FA));
  T.parell(s=>{T.barra([2,s*6,15],[22,s*6,8],1.100,P,5);T.barra([22,s*6,8],[28,s*6,5],1,P,5);T.barra([8,s*6,10],[24,s*6,8.500],.6,CR)});T.perfil([[28,2],[35.500,1.200],[35.500,1.900],[31,3],[29.500,9],[28,9]],11.500,P2);T.parell(s=>T.perfil([[28,2],[35.500,1.200],[30,9],[28,9]],.3,P2,{y:s*11.400}));for(let i=-4;i<5;i++)T.capsa(35.800,i*2.600,1,1.600,.7,.7,GR);
  T.capsa(-19,0,6,2,18,4,NE);T.barra([-20,0,9],[-27,0,28],1.700,P,5);T.barra([-27,0,28],[-32,0,13],1.300,P,5);T.barra([-22,0,17],[-29,0,25],.6,CR);T.perfil([[-33.500,14],[-30,13],[-28.500,8],[-32,6],[-35,9]],2.800,P2);T.parell(s=>{T.barra([-19,s*9,9],[-20,s*10,1],.9,P,5);T.capsa(-20,s*10,0,3.500,3,.7,NE);T.capsa(-18.200,s*7,13,.4,1.600,1.200,VE)})},
 exca(T){const x=-10;for(const s of[-1,1]){T.perfil([[x-20,2],[x-17,0],[x+17,0],[x+20,2],[x+20,6],[x+17,8],[x-17,8],[x-20,6]],2.700,NE,{y:s*9.700});T.capsa(x,s*9.700,2.600,30,5.800,2.800,GR);for(let i=0;i<14;i++)T.capsa(x-17+i*2.600,s*9.700,7.900,1,5.500,.4,GR)}T.capsa(x,0,3.500,20,14,4,NE);T.barra([x,0,7],[x,0,9.500],7,GR,14);
  T.perfil([[-37,10],[8,10],[8,14],[-10,17],[-34,18],[-37,16]],11.600,P,{b:.4});T.perfil([[-38,10],[-31,10],[-31,19],[-36,19],[-38,16]],11.400,P2,{b:.6});T.capsa(-22,-3,18,12,12,.5,NE);T.barra([-26,-8,18],[-26,-8,22],.8,GR,8);
  T.perfil([[-8,14],[9,14],[9,20],[6,28],[-7,28]],3.800,VI,{y:6.800,b:.4});T.capsa(-.8,6.800,28,14.500,7.600,.7,P);for(const[a,b]of[[-7.800,-6.800],[8.800,6]])for(const y of[3,10.600])T.barra([a,y,14],[b,y,28],.4,P);
  T.barra([5,-1.500,13],[22,-1.500,29],2.300,P,5);T.barra([22,-1.500,29],[31,-1.500,25],2.100,P,5);T.barra([33,-1.500,28],[29.500,-1.500,9],1.500,P,5);T.barra([7,-3.600,11],[19,-3.600,24],.7,CR);T.barra([7,.6,11],[19,.6,24],.7,CR);T.barra([20,-1.500,32],[32.500,-1.500,30],.7,CR);
  T.perfil([[27,9],[32,10],[36.500,6],[36,1.500],[31,.4],[27,4]],4.600,P2,{y:-1.500});for(let i=-2;i<3;i++)T.capsa(27,-1.500+i*2,2.600,2,.8,.7,AL);T.capsa(9,-6,14.500,.5,2.500,1.500,FA)},
 trac(T){for(const s of[-1,1]){T.roda(11.500,s*5.500,4,2,12,hx('#e8c81c',2));T.roda(-8.500,s*5.700,6.300,3,16,hx('#e8c81c',2));T.perfil([[-14.500,11.500],[-12,13.600],[-5,13.600],[-2.500,10]],1.600,P,{y:s*5.700});T.barra([-14,s*4,12],[-14,s*4,24],.5,NE)}T.capsa(1,0,4.500,27,4,4,NE);T.perfil([[-1,8],[16,8],[16.500,12],[14.500,14.300],[-1,15]],3,P,{b:.6});T.capsa(16.500,0,8.500,.4,4.500,3.500,NE);T.parell(s=>{T.capsa(16.600,s*1.500,12,.4,1.700,1.200,FA);T.capsa(7,s*2.950,9.500,14,.12,1,hx('#e8c81c',2));T.capsa(-15.500,s*5,12,.4,1.200,1,VE)});
  T.barra([-14,-4,24],[-14,4,24],.5,NE);T.capsa(-10.500,0,11.600,4.500,4.200,1.200,hx('#e8c81c'));T.capsa(-12.500,0,12.500,1,4.200,3.800,hx('#e8c81c'));T.barra([-1,0,14],[-4,0,17],.4,NE);T.capsa(-4.200,0,16.800,2.600,3.800,.35,NE);T.barra([9,1.800,14],[9,1.800,21],.45,NE);T.capsa(-17,0,5,3,7,2,GR);T.capsa(17.800,0,5,2.400,5,3.500,GR)}};
const FET={};
// Malla per al joc i per a la fitxa, en el format de Visor3D.mallaJoc
const malla=id=>{if(!FET[id]){const T=Taller();MODEL[id](T);FET[id]=new Float32Array(T.d)}return FET[id]};
return{tipus,TOTS,MOTOS,GRANS,TUN,ENC,REMOLC,tria,transit,punts,remolc,arrossega,malla}})();
