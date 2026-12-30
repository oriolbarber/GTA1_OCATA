/* L'helicòpter de la mansió. Es roba a l'heliport (PAD), s'hi vola per damunt del poble i s'hi aterra on hi hagi lloc.
   Al cap d'una estona de vol (CEL.busca) surten les cinc estrelles i ve l'helicòpter de la Guàrdia Civil; més tard (CEL.caca), un caça que bombardeja.
   Les tres primeres passades es poden esquivar canviant de rumb; la quarta és un míssil que no falla. Aterrar i sortir corrent és l'única escapatòria.
   P.vol és l'helicòpter mentre s'hi va a dalt. index.html crida lliga, pas, accions, hud i surt; mon3d.js, pinta3D i marques */
const HELI=(()=>{'use strict';
const PAD={x:2346,y:1512,a:-1.88},CEL={z:300,v:390,km:230,engega:3.2,avis:52,busca:70,caca:94,entre:6.5,torna:180},R=30,ESC=.74;
const{PI,sin,cos,hypot,atan2,min,max,abs,exp,random,floor}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,norm=a=>atan2(sin(a),cos(a));
const ZONA={k:'heli',id:'heli',n:'Heliport',x:PAD.x,y:PAD.y,r:44,col:'#7a3fb0'};
let K,h,C=null,espC=0,foc=[],bales=[],trossos=[],dit={};
const nou=()=>({x:PAD.x,y:PAD.y,a:PAD.a,z:0,vx:0,vy:0,f:'parat',rpm:0,gir:0,incl:0,rl:0,hp:100,tv:0,t:0,fora:0});
// f: 'parat' a terra · 'engega' · 'vol' · 'baixa' aterrant · 'cau' abatut · 'res' destruït
const lliga=k=>{K=k;h=nou();K.ZONES.push(ZONA)};
const dalt=()=>!!K&&K.P.vol===h,volant=()=>dalt()&&h.z>25;
const lliure=(x,y)=>{if(K.topa(x,y,R)||K.prohibit(x,y))return false;for(let i=0;i<8;i++)if(K.aigua(x+cos(i*PI/4)*R,y+sin(i*PI/4)*R))return false;return!K.cotxes().some(c=>!c.sub&&hypot(c.x-x,c.y-y)<R+c.m.L*.5)};
const prop=()=>h.f=='parat'&&hypot(K.P.x-h.x,K.P.y-h.y)<50;
function puja(){const{P,G}=K;if(G.cursa)return;if(K.feina())return K.avis('Primer acaba la feina que tens a mitges');
 P.vol=h;P.v=P.vx=P.vy=0;P.salt=0;P.x=h.x;P.y=h.y;h.f='engega';h.t=0;h.fora=0;K.neteja();if(!h.robat){h.robat=1;K.nota(440,660)}K.avis("Engegant l'helicòpter…")}
function baixa(){const{P}=K;if(!dalt()||h.z>1)return;let q=[h.x,h.y+R];for(let i=0;i<16;i++){const a=h.a+PI/2+(i%2?1:-1)*(i+1>>1)*PI/8,x=h.x+cos(a)*26,y=h.y+sin(a)*26;if(!K.topa(x,y,5)&&!K.aigua(x,y)){q=[x,y];break}}
 [P.x,P.y]=q;deixa();h.f='parat';h.fora=0;
 // Si el caça ja era aquí, bombardeja l'helicòpter: hi ha uns segons per allunyar-se'n
 if(h.tv>=CEL.caca){C=passada(5,4.2);C.b=[-90,0,90].map(d=>({x:h.x+cos(C.a)*d,y:h.y+sin(C.a)*d,z:0,r:115}));K.avis("Corre, allunya-te'n! El caça bombardeja l'helicòpter")}}
function deixa(){const{P}=K;if(P.vol){P.vol=null;P.vx=P.vy=P.v=0;P.sub=P.bo=0}h.vx=h.vy=0}
// Ho deixa tot com al principi: t'han atrapat o és una partida nova
function surt(){if(!K)return;if(dalt())deixa();h=nou();C=null;espC=0;foc=[];bales=[];trossos=[];dit={}}
function aterra(){if(!lliure(h.x,h.y))return K.avis('Aquí no hi cap. Busca un lloc pla i sense res');h.f='baixa'}
const esclata=(x,y,z,r)=>{foc.push({x,y,z,r,t:0,g:random()*6});const d=hypot(x-K.P.x,y-K.P.y);if(d<1500){const v=1-d/1700;K.cop(v,150);K.cop(.7*v,900);K.sotrac(13*v)}};
function abat(k){const d=dalt();esclata(h.x,h.y,h.z,95);for(let i=0;i<7;i++){const a=random()*6.3,v=60+random()*150;trossos.push({x:h.x,y:h.y,z:h.z+4,vx:cos(a)*v+h.vx*.3,vy:sin(a)*v+h.vy*.3,vz:60+random()*110,a,t:0})}
 const vx=h.vx,vy=h.vy;if(d)deixa();h.vx=vx*.35;h.vy=vy*.35;h.f=h.z>8?'cau':'res';h.vz=0;h.fora=0;h.incl=h.rl=0;if(d){K.mor(k);if(K.G.mort)K.G.mort.vol=1}}
/* Una passada del caça. t: segons que falten perquè passi per damunt de l'objectiu; b: on cauen les bombes, decidit CEL.mira segons abans */
const VC=950,MIRA=1.6,passada=(n,t)=>{const v=hypot(h.vx,h.vy),a=(v>60?atan2(h.vy,h.vx):random()*6.3)+(random()<.5?-1:1)*(.35+random()*.5);return{n,t,a,b:null,x:h.x,y:h.y,z:max(h.z,190)+70}};
function pasCaca(dt){const{P}=K;
 if(!C){if(!dalt()||h.tv<CEL.caca||(espC-=dt)>0)return;dit.n=(dit.n||0)+1;C=passada(min(4,dit.n),3.4);if(dit.n==1)K.avis('Un caça! Canvia de rumb per esquivar les bombes');return}
 const t0=C.t;C.t-=dt;if(!C.b&&C.n<4){C.x=h.x;C.y=h.y}
 if(!C.b&&C.t<MIRA&&C.n<4&&dalt()){const k=[.65,.95,1][C.n-1],x=h.x+h.vx*MIRA*k,y=h.y+h.vy*MIRA*k;C.x=x;C.y=y;C.b=(C.n==1?[0]:C.n==2?[-140,0,140]:[-250,-125,0,125,250]).map(d=>({x:x+cos(C.a)*d,y:y+sin(C.a)*d,z:h.z,r:C.n==3?125:115}))}
 // El míssil: surt del caça quan ja t'ha passat pel damunt i et segueix
 if(C.n==4&&dalt()){if(C.t>.2){C.x=h.x;C.y=h.y}if(t0>=.2&&C.t<.2){C.m={t:0,x:h.x,y:h.y,z:C.z};K.avis('Míssil! Aquest no el pots esquivar');K.crit(.5,1.6,1500)}}
 if(C.m){C.m.t+=dt/1.5;if(C.m.t>=1){C.m=null;if(dalt())abat('caca')}}
 if(t0>=1.1&&C.t<1.1){K.crit(.85,2.4,620);K.crit(.5,2,1700)}
 if(C.b)for(const b of C.b){const d=((b.x-C.x)*cos(C.a)+(b.y-C.y)*sin(C.a))/VC;b.t=C.t+d;if(b.fet||b.t>0)continue;b.fet=1;esclata(b.x,b.y,b.z,b.r*.8);
  const e=hypot(h.x-b.x,h.y-b.y);if(h.f!='res'&&h.f!='cau'&&abs(h.z-b.z)<90){if(e<b.r)abat('caca');else if(e<b.r*2){h.hp-=18;if(dalt())K.avis("T'ha anat de poc! L'helicòpter està tocat");if(h.hp<=0)abat('caca')}}
  if(b.z<20&&!P.vol&&!K.G.mort&&!P.sub){const q=hypot(P.x-b.x,P.y-b.y);if(q<b.r*(P.car?.8:1)){if(P.car){P.car.hp=0}else K.mor('bomba',(P.x-b.x)/q*260||0,(P.y-b.y)/q*260||0)}}}
 if(C.t<-3.2&&!C.m){C=null;espC=CEL.entre-3}}
// L'helicòpter de la Guàrdia Civil dispara ràfegues quan et té a prop
function pasBales(dt){const g=K.G.heli;for(const b of bales)b.t+=dt*3.2;bales=bales.filter(b=>b.t<1);if(!volant()||!g||g.fora||h.tv<CEL.busca)return;const d=hypot(g.x-h.x,g.y-h.y);if(d>360){h.raf=1.2;return}
 h.raf=(h.raf??1.5)-dt;if(h.raf<0){const n=floor((-h.raf-dt)/.09),m=floor(-h.raf/.09);if(m>n){bales.push({x:g.x,y:g.y,z:g.z||150,t:0,dx:(random()-.5)*46,dy:(random()-.5)*46});K.cop(.22,2600)}if(h.raf<-.62){h.raf=2.4;h.hp-=5;if(!dit.bala){dit.bala=1;K.avis("T'estan disparant!")}if(h.hp<=0)abat('caca')}}}
function pas(dt){const{P,G,IN}=K;
 for(const f of foc)f.t+=dt;foc=foc.filter(f=>f.t<1.7);for(const o of trossos){o.t+=dt;o.vz-=190*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt}trossos=trossos.filter(o=>o.z>0);
 pasCaca(dt);pasBales(dt);
 if(h.f=='cau'){h.vz-=170*dt;h.z+=h.vz*dt;h.x+=h.vx*dt;h.y+=h.vy*dt;h.a+=5*dt;h.gir+=9*dt;if(h.z<=0){h.z=0;h.f='res';esclata(h.x,h.y,4,110)}return}
 h.rpm=clamp(h.rpm+(dalt()?dt/CEL.engega:-dt/4),0,1);h.gir+=h.rpm*22*dt;
 if(!dalt()){h.incl=h.rl=0;
  // Destruït o abandonat, al cap d'una estona torna a ser a l'heliport, si no es veu
  const net=h.f=='res'||h.robat;if(net&&(h.fora+=dt)>CEL.torna&&hypot(P.x-h.x,P.y-h.y)>1400&&hypot(P.x-PAD.x,P.y-PAD.y)>1400){h=nou();dit={}}return}
 let x=IN.r-IN.l,y=IN.b-IN.g;if(IN.j){x=IN.jx;y=IN.jy}let m=min(1,hypot(x,y));if(m<.15||h.f!='vol')m=0;const a=m?norm(atan2(y,x)-K.GIR.a):h.a,al=clamp((h.z-20)/90,0,1),V=CEL.v*m*al,k=1-exp(-(h.f=='baixa'?2.4:m?1.25:.8)*dt),ax=(cos(a)*V-h.vx)*k,ay=(sin(a)*V-h.vy)*k;
 h.vx+=ax;h.vy+=ay;if(m&&al){const g=norm(a-h.a);h.a=norm(h.a+clamp(g*3,-2.4,2.4)*al*dt)}
 {const c=cos(h.a),s=sin(h.a),vf=h.vx*c+h.vy*s,vl=h.vy*c-h.vx*s,q=1-exp(-4*dt);h.incl+=(clamp(-.20*vf/CEL.v-(ax*c+ay*s)/dt*.0002,-.26,.2)-h.incl)*q;h.rl+=(clamp(vl/CEL.v*.4+(m?norm(a-h.a)*.16:0),-.4,.4)-h.rl)*q}
 h.x+=h.vx*dt;h.y+=h.vy*dt;{const X=clamp(h.x,80,K.WW-80),Y=clamp(h.y,80,K.WH-80);if(X!=h.x||Y!=h.y){if(X!=h.x)h.vx=0;if(Y!=h.y)h.vy=0;h.x=X;h.y=Y}}
 if(h.f=='engega'){if(h.rpm>=1){h.f='vol';if(!dit.vol){dit.vol=1;K.avis(K.tactil()?'El joystick diu cap on voles':'Vola amb les fletxes')}}}
 else if(h.f=='vol'){h.z+=clamp((CEL.z-h.z)*.9,-90,90)*dt;if(h.z>25)h.tv+=dt}
 else if(h.f=='baixa'){h.tv+=dt;h.z-=clamp(h.z*.9,16,120)*dt;if(h.z<60&&!lliure(h.x,h.y)){h.f='vol';K.avis('Hi ha alguna cosa a sota: tornes a pujar')}if(h.z<=0){h.z=0;h.f='terra';h.vx=h.vy=0;K.cop(.3,220)}}
 if(h.rpm>.4&&h.z<70&&random()<dt*16){const g=random()*6.3,r=34+random()*30;K.fum({x:h.x+cos(g)*r,y:h.y+sin(g)*r,t:.35,p:1})}
 if((h.so=(h.so||0)-dt)<0){h.so=.105/max(.35,h.rpm);if(!K.gravat())K.cop(.17*h.rpm+.03,130)}
 P.x=h.x;P.y=h.y;P.a=h.a;P.vx=h.vx;P.vy=h.vy;P.v=0;P.sub=P.bo=0;
 if(h.tv>=CEL.avis&&!dit.avis){dit.avis=1;K.avis("Torre de control: identifica't o aterra!")}
 if(h.tv>=CEL.busca&&h.z>25){if(G.est<5){G.refred=0;G.hesp=0;K.delicte(5,'Has envaït l\'espai aeri: et busquen per terra i aire')}G.perd=0}}
const text=()=>h.tv>=CEL.caca?'Caça! Esquiva les bombes o aterra i fuig':h.tv>=CEL.busca?'Et busquen per terra i aire':'Pilotant l\'helicòpter';
function accions(A){const{P,G}=K;if(dalt()){A.length=0;if(h.f=='terra')A.push(['Enlairar-se',()=>{h.f='vol'}],['Baixar',baixa]);else if(h.f=='engega')A.push(['Baixar',baixa]);else if(h.f=='vol'&&h.z>120)A.push(['Aterrar',aterra]);else if(h.f=='baixa')A.push(['Pujar',()=>{h.f='vol'}]);return}
 if(!P.car&&!P.pati&&!P.rob&&!P.va&&!P.ab&&!P.abr&&!P.cul&&!P.aig&&!(P.terra>0)&&!(P.salt>0)&&!G.cursa&&!G.mort&&prop())A.unshift([h.robat?'Pujar':'Robar',puja])}
// Mateix marcador que els cotxes: velocitat i com està. No gasta benzina
function hud($){const d=dalt();$('#dip').hidden=d;if(!d)return;$('#vel').hidden=false;$('#kmh').textContent=String(Math.round(hypot(h.vx,h.vy)/CEL.v*CEL.km));$('#vida').style.width=max(0,h.hp)+'%';$('#pdt').hidden=true}
const posC=()=>C&&{x:C.x-cos(C.a)*VC*C.t,y:C.y-sin(C.a)*VC*C.t,z:C.z,a:C.a};
// Cercles vermells on cauran les bombes
const marques=()=>C?.b?C.b.filter(b=>!b.fet).map(b=>({x:b.x,y:b.y,z:max(1,b.z-6),r:b.r,k:clamp((MIRA+.4-(b.t??1))/.4,.3,1)})):[];
function malles({nova,LLUENT,MAT,VIDRE,FAR}){
 const B=[238,240,243],G=[122,28,44],F=[38,42,48];
 // Helicòpter privat, de luxe: blanc i granat, amb la cabina de vidre
 nova('heli_l',M=>{M.bola(6,0,1,40,17,16,B,LLUENT,255,18,10);M.bola(24,0,3.5,23,15,12.5,[24,36,48],VIDRE,0,14,8);M.capsa(8,0,11,34,6,7,0,G,LLUENT,255,.9);for(const s of[-1,1]){M.capsa(4,16.2*s,-1,44,1.4,4,0,G,LLUENT);M.capsa(3,13.4*s,5,13,5,6,0,[24,36,48],VIDRE,0,.9)}
  M.capsa(-12,0,12,26,13,9,0,G,LLUENT,255,.7);M.capsa(-60,0,2,72,7,7,0,B,LLUENT,255,.75);M.capsa(-58,0,8.6,60,2.4,1,0,G,LLUENT);M.capsa(-96,0,1,15,2.6,27,-0,G,LLUENT,255,.7);M.capsa(-84,0,7,9,34,1.8,0,B,LLUENT);for(const s of[-1,1])M.capsa(-84,17*s,3,11,1.6,9,0,G,LLUENT);
  M.tub(-97,2,16,1.4,1,1,F,MAT,0,8);for(let i=0;i<4;i++){const a=i*PI/2;M.capsa(-97+cos(a)*5,3,16+sin(a)*5,abs(cos(a))*10+1.6,.8,abs(sin(a))*10+1.6,0,F)}
  for(const s of[-1,1]){M.capsa(6,17*s,-23,74,2.6,2.4,0,F,LLUENT);M.capsa(44,17*s,-22,5,2.6,3.6,0,F,LLUENT);for(const x of[-10,24])M.capsa(x,14.5*s,-22,2.2,5,13,0,F)}});
 nova('heli_r',M=>{M.tub(0,0,14,11,3.6,2.6,F,MAT,0,10);M.bola(0,0,25,6,6,2.6,[90,94,100],LLUENT,0,10,5);for(let i=0;i<4;i++){const a=i*PI/2;M.capsa(cos(a)*44,sin(a)*44,24.6,82,5.6,.9,a,F);M.capsa(cos(a)*82,sin(a)*82,24.7,7,5.7,.95,a,[236,196,60])}});
 // Restes cremades
 nova('heli_x',M=>{const N=[30,28,28];M.bola(4,0,2,36,16,10,N,MAT,0,10,6);M.capsa(-46,9,1,52,7,6,-.35,N);M.capsa(-84,22,0,14,3,18,-.6,N);M.capsa(20,-26,1,70,5,1.6,.9,N);M.capsa(-10,30,1,58,5,1.6,-.5,N);M.bola(18,-3,6,14,11,6,[52,46,42],MAT,0,8,5)});
 nova('heli_t',M=>{M.capsa(0,0,-2,15,6,1.6,.3,[44,40,40]);M.capsa(4,2,-1,8,9,1.4,-.4,[120,34,44])});
 // El caça, estil F-18: ales en fletxa, dues derives i dues toveres
 nova('caca',M=>{const g=[122,132,142],d=[98,108,119],ala=(p,z,c)=>{for(const s of[-1,1]){const q=p.map(([x,y])=>[x,y*s,z]);M.q(s>0?q:[...q].reverse(),[0,0,1],null,c,LLUENT)}};
  M.capsa(-8,0,0,92,15,11,0,g,LLUENT,0,.82);M.bola(38,0,5,46,7.4,6,g,LLUENT,0,14,8);M.bola(36,0,9.5,17,4.6,5.4,[22,32,44],VIDRE,0,12,7);M.capsa(2,0,10,56,6,3,0,d,LLUENT,0,.7);
  ala([[34,6],[12,12],[-34,58],[-48,58],[-42,7]],5,g);ala([[34,6],[34,6],[8,16],[2,7]],5.4,d);ala([[-46,7],[-66,32],[-76,32],[-68,7]],4.4,g);
  for(const s of[-1,1]){M.capsa(-52,10*s,9,24,1.6,20,0,d,LLUENT,0,.7);M.tub(-60,5.4*s,5,.1,5,5,d,MAT,0,10);M.capsa(-60,5.4*s,1,12,8,8,0,[52,54,58],MAT,0,.9);M.capsa(-66.2,5.4*s,2.4,.8,5.6,5.6,0,[255,170,70],FAR);M.capsa(-38,58*s,4,24,1.8,1.8,0,[230,232,234],LLUENT);M.capsa(-14,30*s,.6,26,3,3,0,[206,210,206],LLUENT);
   // Escarapel·la
   for(const[r,c,z]of[[7,[190,30,40],5.3],[5,[244,196,50],5.4],[2.7,[190,30,40],5.5]])for(let i=0;i<10;i++){const a=i*PI/5,b=a+PI/5;M.t([[-28,36*s,z],[-28+cos(a)*r,36*s+sin(a)*r,z],[-28+cos(b)*r,36*s+sin(b)*r,z]],[0,0,1],null,c)}}});
 nova('bomba',M=>{M.bola(0,0,0,13,3.4,3.4,[74,84,70],LLUENT,0,9,6);M.capsa(-13,0,-.5,7,9,1,0,[60,66,58]);M.capsa(-13,0,-4.5,7,1,9,0,[60,66,58]);M.capsa(5,0,2.6,2,3,.8,0,[236,196,60])});
 nova('bala',M=>M.capsa(0,0,0,16,1.5,1.5,0,[255,226,130],FAR));
 // Heliport: base de formigó, anell i H
 nova('heliport',M=>{const disc=(r0,r1,z,c)=>{for(let i=0;i<40;i++){const a=i*PI/20,b=a+PI/20,p=(r,t)=>[cos(t)*r,sin(t)*r,z];M.q([p(r0,a),p(r1,a),p(r1,b),p(r0,b)],[0,0,1],null,c)}};M.tub(0,0,0,1.6,54,53,[142,138,130],MAT,0,40);disc(0,53,1.6,[94,98,102]);disc(43,46,1.75,[236,234,226]);disc(50,52.5,1.75,[222,178,44]);for(const s of[-1,1])M.capsa(0,13*s,1.6,36,6,.35,0,[240,238,230]);M.capsa(0,0,1.6,6,24,.35,0,[240,238,230])});
 nova('mànega',M=>{M.tub(0,0,0,40,1.2,.8,[214,216,218],MAT,0,7);for(let i=0;i<5;i++)M.tub(3+i*4.4,0,37,4,.01,.01,[0,0,0],MAT,0,3);for(let i=0;i<5;i++)M.capsa(3+i*4.6,i*1.1,36.2,4.7,6.4-i*.8,6.4-i*.8,.22,i%2?[244,244,240]:[232,92,32],MAT)})}
function pinta3D(g){const{inst,pt,B1,B2,B3,PL,dins,n,temps,calm}=g;if(!PL.heli_l)malles(g);
 const fum=h.f=='cau'?[86,76,72]:undefined,posa=(p,x,y,z,a,s,in_,rl)=>{inst(p,x,y,z,a,s,s,s,fum);if(in_||rl)p.d[p.k*12-1]=1+clamp(in_,-1.5,1.5)+4*Math.round(rl*50)};
 if(dins(PAD,90)){inst(PL.heliport,PAD.x,PAD.y,0,PAD.a,1,1,1);inst(PL['mànega'],PAD.x+48,PAD.y-46,0,.5+(calm?0:sin(temps*1.4)*.25),1,1,1);if(n>.05)for(let i=0;i<10;i++){const a=i*PI/5,x=PAD.x+cos(a)*51,y=PAD.y+sin(a)*51;pt(B3,x,y,3,8,.15*n,.75*n,.35*n)}}
 if(dins(h,260)){if(h.f=='res'){inst(PL.heli_x,h.x,h.y,0,h.a,ESC,ESC,ESC);for(let i=0;i<5;i++){const k=((calm?0:temps*.5)+i/5)%1,A=.5*(1-k);pt(B1,h.x+k*22+sin(i*3)*6,h.y-k*26,8+k*60,10+k*22,.05*A,.05*A,.055*A,A,i,10+k*22,2)}}
  else{const z=h.z+23*ESC+1.6*(h.z<2?1:0);posa(PL.heli_l,h.x,h.y,z,h.a,ESC,h.incl,h.rl);posa(PL.heli_r,h.x,h.y,z,calm&&h.rpm?.6:h.gir,ESC,0,0);
   if(h.rpm>.3||n>.1){const c=cos(h.a),s=sin(h.a),q=.35+.65*n;for(const[v,r,g_,b]of[[1,.1,.8,.25],[-1,.85,.1,.08]])pt(B3,h.x+4*c-s*13*v,h.y+4*s+c*13*v,z+2,9,r*q,g_*q,b*q);if(calm||temps%1<.12)pt(B3,h.x-70*c,h.y-70*s,z+16,14,.8,.8,.8);if(n>.05&&h.z>2)pt(B2,h.x+c*40,h.y+s*40,0,190,.7*n,.68*n,.55*n)}
   if(h.hp<60||h.f=='cau')for(let i=0;i<7;i++){const k=((calm?0:temps*1.3)+i/7)%1,A=(h.f=='cau'?.75:.42)*(1-k),r=7+k*20;pt(B1,h.x-h.vx*k*.5+sin(i*4)*4,h.y-h.vy*k*.5,z+6+k*(h.f=='cau'?70:14),r,.06*A,.06*A,.065*A,A,i,r,2)}}}
 for(const o of trossos)if(dins(o,40))inst(PL.heli_t,o.x,o.y,o.z,o.a+o.t*7,1,1,1);
 for(const b of bales){const x=lerp(b.x,h.x+b.dx,b.t),y=lerp(b.y,h.y+b.dy,b.t),z=lerp(b.z,h.z+10,b.t);inst(PL.bala,x,y,z,atan2(h.y+b.dy-b.y,h.x+b.dx-b.x),1,1,1);pt(B3,x,y,z,7,.7,.5,.15)}
 const c=posC();if(c&&dins(c,300)){inst(PL.caca,c.x,c.y,c.z,c.a,1.15,1.15,1.15);const C0=cos(c.a),S0=sin(c.a);for(const s of[-1,1])for(let i=0;i<4;i++){const u=-80-i*13;pt(B3,c.x+C0*u-S0*6*s,c.y+S0*u+C0*6*s,c.z+6,13-i*2,.9-i*.15,.5-i*.12,.2-i*.03)}for(let i=0;i<8;i++){const u=-130-i*34,A=.22*(1-i/8);pt(B1,c.x+C0*u,c.y+S0*u,c.z+4,10+i*2.4,A,A,A,A,i,10+i*2.4,2)}}
 if(C?.b)for(const b of C.b)if(!b.fet&&b.t<.55){const u=1-b.t/.55,x=b.x-cos(C.a)*VC*b.t*.8,y=b.y-sin(C.a)*VC*b.t*.8;inst(PL.bomba,x,y,lerp(C.z,b.z,u*u),C.a,1.3,1.3,1.3)}
 if(C?.m){const u=C.m.t,a0=C.a,sx=C.x+cos(a0)*620,sy=C.y+sin(a0)*620,w=sin(u*PI)*170,q=(1-u),x=h.x+(sx-h.x)*q-sin(a0)*w,y=h.y+(sy-h.y)*q+cos(a0)*w,z=lerp(C.m.z,h.z+8,u),a=C.m.px!=null&&hypot(x-C.m.px,y-C.m.py)>.5?atan2(y-C.m.py,x-C.m.px):C.m.a??a0;C.m.px=x;C.m.py=y;C.m.a=a;inst(PL.bomba,x,y,z,a,1.5,1.1,1.1);pt(B3,x-cos(a)*22,y-sin(a)*22,z,22,.95,.55,.2);for(let i=1;i<9;i++){const A=.5*(1-i/9);pt(B1,x-cos(a)*(18+i*15),y-sin(a)*(18+i*15),z,6+i*2.2,.85*A,.85*A,.87*A,A,i,6+i*2.2,2)}}
 for(const f of foc)if(dins(f,220)){const t=f.t/1.7,k=max(0,1-f.t/.55),r=f.r;if(k>0){pt(B3,f.x,f.y,f.z+10,r*(1.1+f.t*2),1*k,.62*k,.25*k);pt(B2,f.x,f.y,0,r*3.4,.95*k,.5*k,.18*k)}
  for(let i=0;i<13;i++){const a=f.g+i*2.4,d=r*(.18+.62*sin(i*7.3)**2)*Math.sqrt(t)*1.35,q=clamp(f.t/.5-(i%4)*.12,0,1),A=.92*(1-t)**.7,s=r*(.24+.4*t)*(.8+.4*sin(i*3)**2);pt(B1,f.x+cos(a)*d,f.y+sin(a)*d,f.z+8+f.t*30+i%3*7,s,lerp(1,.09,q)*A,lerp(.55+.3*(i%3==0),.08,q)*A,lerp(.12,.085,q)*A,A,a,s,2)}}}
// Reserva sense WebGL2
function pinta2D(X){X.save();X.translate(PAD.x,PAD.y);X.fillStyle='#5e6266';X.beginPath();X.arc(0,0,52,0,7);X.fill();X.strokeStyle='#eceae2';X.lineWidth=3;X.beginPath();X.arc(0,0,44,0,7);X.stroke();X.restore();
 const cos_=(x,y,a,s,c,L)=>{X.save();X.translate(x,y);X.rotate(a);X.scale(s,s);X.fillStyle=c;X.fillRect(-L,-4,L*1.6,8);X.beginPath();X.ellipse(6,0,30,15,0,0,7);X.fill();X.restore()};
 cos_(h.x,h.y,h.a,1+h.z/900,h.f=='res'?'#222':'#eef0f3',72);const c=posC();if(c)cos_(c.x,c.y,c.a,1.4,'#7a848e',60);
 for(const b of marques()){X.strokeStyle='#ff3b2f';X.lineWidth=5;X.beginPath();X.arc(b.x,b.y,b.r,0,7);X.stroke()}for(const f of foc){X.globalAlpha=max(0,1-f.t/1.7);X.fillStyle=f.t<.5?'#ff8a2a':'#333';X.beginPath();X.arc(f.x,f.y,f.r*(.5+f.t*.4),0,7);X.fill();X.globalAlpha=1}}
return{lliga,pas,puja,baixa,surt,text,accions,hud,marques,pinta3D,pinta2D,dalt,volant,PAD,CEL,get h(){return h},get C(){return C},get caca(){return posC()}}})();
