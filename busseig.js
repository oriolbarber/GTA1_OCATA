/* El tresor enfonsat: la barca del port, el mapa vell i la immersió.
   La missió (què s'ha de fer i què es cobra) és a missions.js, LLISTA.tresor. Aquí hi ha tot el que passa a l'aigua:
     1. La barca, que es veu a la ciutat com la resta (mon3d.js crida pinta3D). P.vol és la barca mentre s'hi va a dalt
     2. El mapa i la sonda, per trobar el punt exacte
     3. La immersió: una escena 3D a part, amb la càmera darrere, en un canvas propi (WebGL2) que es crea en submergir-se i es llença en sortir.
        La protagonista hi és la mateixa de sempre: persones.js amb una altra càmera
   index.html crida lliga, pas, accions, hud, surt i pinta */
const BUSSEIG=(()=>{'use strict';
const{PI,sin,cos,hypot,atan2,min,max,abs,exp,random,floor,round,sqrt}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,norm=a=>atan2(sin(a),cos(a)),suau=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},azar=(i,j=0)=>{const s=sin(i*127.1+j*311.7)*43758.5453;return s-floor(s)};
/* v: velocitat de la barca, en unitats per segon · lluny: fins on pot anar, en milles (el tauró surt a .405, 750 m, però només si es neda o es va en patí) · aqui: a quina distància del punt es pot baixar
   aire: segons d'ampolla · fons: metres d'aigua · R: radi de l'escena, en unitats (10 = 1 metre) */
const BAR={v:235,lluny:.38,aqui:105,aire:180,fons:15,R:470};
// On és amarrada la barca (x, y, rumb), on s'hi puja i on espera l'antiquari. Al moll de dins, a la vora del carrer del port
const MOLL={x:10262,y:18972,a:-.262,px:10274,py:19016},ANT={x:10352,y:19000,a:-.3,a0:-.3,v:0,ph:0,n:.72,roba:'#6b4a2f',pan:'#3a3430',pell:'#ecc3a0',cab:'#d8d6ce',man:7.3,extres:{cap:['barba']}},BOTIGA=[8249,17495];
// El camí pel moll fins a la barca, que és un carrer de servei: des de la rotonda del port i des de l'altra punta
const CUES=[[[8988,17775],[9387,19077],[9430,19174],[9475,19219],[9537,19252],[9583,19255],[9703,19226],[10262,19060]],[[11460,18703],[10290,19052]]];
const alPort=()=>b.y<20050&&b.x>9900;
// Rutes per mar: una quadrícula d'aigua navegable al voltant del port (GR: origen, pas i mida; fora d'aquí és mar obert). Des de cada destí es calcula un cop la distància a totes les caselles, i la barca només ha de seguir-la avall. Així surt i entra per la bocana, sense travessar molls ni esculleres
const GR={x:8200,y:17600,p:40,w:136,h:96,m:30};let aigL=null,camps={};
const casa=(x,y)=>[clamp(round((x-GR.x)/GR.p),0,GR.w-1),clamp(round((y-GR.y)/GR.p),0,GR.h-1)];
function navegable(){if(aigL)return aigL;aigL=new Uint8Array(GR.w*GR.h);for(let j=0;j<GR.h;j++)for(let i=0;i<GR.w;i++){const x=GR.x+i*GR.p,y=GR.y+j*GR.p;aigL[j*GR.w+i]=K.mar(x,y)&&!K.topa(x,y,GR.m)?1:0}return aigL}
function propera(x,y){const A=navegable(),[a,c]=casa(x,y);let n=-1,b=1e9;for(let r=0;r<14&&n<0;r++)for(let j=max(0,c-r);j<=min(GR.h-1,c+r);j++)for(let i=max(0,a-r);i<=min(GR.w-1,a+r);i++)if(A[j*GR.w+i]){const d=hypot(GR.x+i*GR.p-x,GR.y+j*GR.p-y);if(d<b){b=d;n=j*GR.w+i}}return n}
function camp(d){const c=round(d.x)+','+round(d.y);if(camps[c])return camps[c];const A=navegable(),D=new Float32Array(GR.w*GR.h).fill(1e9),n=propera(d.x,d.y);if(Object.keys(camps).length>5)camps={};camps[c]=D;if(n<0)return D;D[n]=0;let l=[n];while(l.length){const s=new Set();for(const u of l){const i=u%GR.w,j=(u-i)/GR.w;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const X=i+x,Y=j+y,v=Y*GR.w+X;if(!x&&!y||X<0||Y<0||X>=GR.w||Y>=GR.h||!A[v]||x&&y&&!(A[j*GR.w+X]&&A[Y*GR.w+i]))continue;const q=D[u]+(x&&y?1.414:1);if(q<D[v]-.001){D[v]=q;s.add(v)}}}l=[...s]}return D}
// Es veuen, per aigua? Fora de la quadrícula, sí
function net(a,c){const A=navegable(),L=hypot(c[0]-a[0],c[1]-a[1]),n=max(1,round(L/18));for(let k=0;k<=n;k++){const x=lerp(a[0],c[0],k/n),y=lerp(a[1],c[1],k/n),i=round((x-GR.x)/GR.p),j=round((y-GR.y)/GR.p);if(i>=0&&j>=0&&i<GR.w&&j<GR.h&&!A[j*GR.w+i])return false}return true}
// Punts des de (x,y) fins a d si és a l'aigua, o fins al lloc d'amarrar si és a terra
function cami(x,y,d){if(!K.mar(d.x,d.y)||hypot(d.x-MOLL.x,d.y-MOLL.y)<90)d=MOLL;const fi=[d.x,d.y],p=[[x,y]];if(net(p[0],fi))return[...p,fi];const D=camp(d);let n=propera(x,y),q=[];for(let k=0;k<900&&n>=0&&D[n]<1e9;k++){const i=n%GR.w,j=(n-i)/GR.w;q.push([GR.x+i*GR.p,GR.y+j*GR.p]);if(!D[n])break;let m=n;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const X=i+x,Y=j+y,v=Y*GR.w+X;if(X<0||Y<0||X>=GR.w||Y>=GR.h||x&&y&&!(D[j*GR.w+X]<1e9&&D[Y*GR.w+i]<1e9))continue;if(D[v]<D[m])m=v}if(m==n)break;n=m}
 q.push(fi);for(let i=0;i<q.length;){let k=i;for(let j=min(q.length-1,i+70);j>i;j--)if(net(p.at(-1),q[j])){k=j;break}p.push(q[k]);i=k+1}return p}
const ruta=d=>cami(b.x,b.y,d);
// Zones on hi pot haver el derelicte. El punt exacte es tria a l'atzar a dins
const ZONES_MAR=[[9700,22300],[12900,21700],[7300,21200]],RZ=340;
let b0;// quan ha fet feliç navegar per últim cop
let K,b,fons=null,I=null,el=null,vel=null;
const nova=()=>({x:MOLL.x,y:MOLL.y,a:MOLL.a,vx:0,vy:0,v:0,f:'moll',t:0,cofre:0,estela:[],so:0,ping:0,text:()=>text()});
const lliga=k=>{K=k;b=nova()};
const dalt=()=>!!K&&K.P.vol===b,sota=()=>!!I;
const missio=()=>{const m=K.missio();return m?.id=='tresor'?m:null};
// Es posa el neoprè en pujar a la barca; fins aleshores, porta la bossa amb l'equip a la mà
const duu=()=>{const m=K&&missio();return m&&!m.f&&!dalt()?1:0};
const tria=()=>{const z=ZONES_MAR[floor(random()*3)],a=random()*2*PI,d=90+random()*220;return{z:{x:z[0],y:z[1]},p:{x:round(z[0]+cos(a)*d),y:round(z[1]+sin(a)*d)}}};
// Amb el tresor venut un cop, l'antiquari regala la barca: queda sempre al moll i s'hi pot anar a passejar quan es vulgui
const meva=()=>!!K?.S.mis?.fets?.tresor;
const dist=()=>{const m=missio();return m&&m.f==1?hypot(m.lloc.p.x-b.x,m.lloc.p.y-b.y):1e9};

/* ---------- 1. La barca ---------- */
const lliure=()=>{const{P,G}=K;return!(P.car||P.pati||P.vol||P.aig||P.rob||P.va||P.ab||P.abr||P.cul||P.sub||P.terra>0||P.salt>0||G.cursa||G.mort)};
const espera=()=>{const m=K&&missio();return m&&m.f<2&&b.f=='moll'?b:null};
const aProp=()=>b.f=='moll'&&lliure()&&hypot(K.P.x-MOLL.px,K.P.y-MOLL.py)<44;
function puja(){const{P,G}=K,m=missio();if(m?m.f>1:!meva())return;if(G.est)return K.avis('Primer despista la policia');if(!m&&K.rellotge())return K.avis('Amb el temps corrent no pots sortir a navegar');P.vol=b;P.v=P.vx=P.vy=0;P.x=b.x;P.y=b.y;b.f='va';b.t=0;K.neteja();K.cop(.5,180);if(m&&!m.f)m.f=1;K.refes();K.desa();
 if(!m)return K.avis('La teva barca! '+(K.tactil()?'El joystick diu cap on va':'Es porta amb les fletxes'));K.avis(K.tactil()?'El joystick diu cap on va la barca. Mira el mapa vell':'Fletxes per portar la barca. Mira el mapa vell')}
function amarra(){const{P}=K;if(!dalt())return;const m=missio();Object.assign(b,nova(),{cofre:0});P.vol=null;P.x=MOLL.px;P.y=MOLL.py;P.vx=P.vy=P.v=0;P.a=.9;P.sub=P.bo=0;K.cop(.3,240);K.refes();K.desa();if(m?.f==2)K.avis("L'Annie t'espera al moll")}
// Ho deixa tot com al principi: detinguda, morta o partida nova
function surt(){if(!K)return;if(I)tanca();fosc(0);if(dalt()){K.P.vol=null;K.P.vx=K.P.vy=K.P.v=0}b=nova()}
const joc=()=>{const{IN}=K;let x=IN.r-IN.l,y=IN.b-IN.g;if(IN.j){x=IN.jx;y=IN.jy}const m=min(1,hypot(x,y));return{x,y,m:m<.15?0:m}};
function pas(dt){const{P,G}=K;if(I)return pasFons(dt);if(!dalt())return;const m=missio();b.t+=dt;
 if(b.f=='cau'){b.v*=exp(-3*dt);const t0=b.t-dt,cau=q=>t0<q&&b.t>=q;if(cau(1.72)){const p=costat(17);K.cop(.9,900);K.cop(.6,200);for(const r of[20,34,50])K.ona(p,r);K.esquitx(p,46,70)}if(cau(1.95))fosc(1);if(b.t>2.5){try{obre()}catch(e){console.error(e);I=null;fons=null;sense()}}}
 else{const j=joc(),k=1-exp(-(j.m?.9:1.5)*dt);if(j.m){const a=norm(atan2(j.y,j.x)-K.GIR.a),g=norm(a-b.a);b.a=norm(b.a+clamp(g*2.2,-1.7,1.7)*dt*(.35+.65*min(1,b.v/90)));b.v+=(BAR.v*j.m*(abs(g)>1.9?.35:1)-b.v)*k}else b.v-=b.v*k;
  const c=cos(b.a),s=sin(b.a);let vx=c*b.v,vy=s*b.v;b.x+=vx*dt;b.y+=vy*dt;
  let toc=null;for(const q of[20,0,-20]){const o=K.topa(b.x+c*q,b.y+s*q,13);if(o&&(!toc||o.f>toc.f))toc=o}if(toc){b.x+=toc.nx*toc.f;b.y+=toc.ny*toc.f;const f=-(c*toc.nx+s*toc.ny);if(f>0){if(b.v>60&&b.t>(b.cop||0)){b.cop=b.t+1;K.cop(.5,260)}b.v*=1-.7*f}}
  // Més enllà mana el tauró: la barca dona la volta
  {const r=K.riberaP(b.x,b.y),d=r.d/K.MILLA;if(d>BAR.lluny){const a=atan2(r.y-b.y,r.x-b.x),q=(d-BAR.lluny)*K.MILLA;b.x+=cos(a)*q;b.y+=sin(a)*q;b.v*=1-min(1,2*dt);if(b.t>(b.av||0)){b.av=b.t+5;K.avis('Més enllà mana el tauró gegant'+(missio()?'. El tresor és més a prop':''))}}}
  P.vx=vx;P.vy=vy;
  if(b.v>18&&(b.e=(b.e||0)+b.v*dt)>7){b.e=0;for(const q of[-1,1])b.estela.push({x:b.x-c*30-s*7*q,y:b.y-s*30+c*7*q,vx:-s*9*q,vy:c*9*q,t:b.t,k:min(1,b.v/170)});if(b.estela.length>150)b.estela.splice(0,2)}
  if((b.so-=dt)<0){b.so=lerp(.17,.075,min(1,b.v/BAR.v));K.cop(.05+.11*b.v/BAR.v,lerp(110,190,b.v/BAR.v))}
  if(!missio()&&meva()&&b.v>40&&(b.nav=(b.nav||0)+dt)>30&&b.nav-dt<=30){const n=K.temps()-(b0??-999)>240?round(K.alegra(8)):0;if(n>0){b0=K.temps();K.avis(`Quin gust, navegar! + ${n} de felicitat`)}}
  // La sonda: com més a prop, més de pressa i més agut
  const d=dist();if(d<420&&(b.ping-=dt)<0){b.ping=clamp(d/230,.28,1.8);K.nota(d<BAR.aqui?1320:d<150?990:d<280?740:520)}}
 P.x=b.x;P.y=b.y;P.a=b.a;P.v=0;P.sub=P.bo=0;P.ale=min(1,P.ale+dt/12)}
// L'antiquari, només mentre hi ha tresor per portar-li. El primer cop no se sap que ho és fins que ho diu l'Annie (pasAnnie, a missions.js)
const figures=()=>ANT.hi?[ANT]:[],xerres=()=>{const m=K&&missio();return ANT.hi&&hypot(ANT.x-K.P.x,ANT.y-K.P.y)<700?[{q:ANT,nom:m&&!meva()&&m.f<2?'El de la barca':"L'antiquari",col:'#7a4a1e',cos:1,t:ANT.cel>0?'Això va directe a la vitrina!':ANT.diu?K.temps()%7<4?ANT.diu:null:m?.f==2?dalt()?'Què hi portes, a la barca?':'Ensenya-m\'ho, ensenya-m\'ho!':!m?.f&&!dalt()&&K.temps()%7<4?'La vermella és la teva barca!':K.temps()%7<4?'Diuen que hi ha un vaixell, allà baix...':null}]:[]};
const costat=q=>({x:b.x-sin(b.a)*q,y:b.y+cos(b.a)*q});
function submergeix(){if(K.G.est)return K.avis('Primer despista la policia');b.f='cau';b.t=0;b.v=min(b.v,90);K.neteja();K.avis('Màscara, regulador… i d\'esquena a l\'aigua!')}
// Sense WebGL2 no hi ha escena: es troba el cofre sense veure-ho
function sense(){fosc(0);b.f='va';b.t=0;const m=missio();if(m?.f==1){m.f=2;b.cofre=1;K.refes();K.desa()}K.avis('Has trobat el cofre! Torna al port')}
const text=()=>{const m=missio();if(I)return I.f=='ofega'?'Sense aire: puges a la superfície':I.te?'Tens el cofre: torna a la barca':I.obert?'Agafa el tresor':aCofre()<120&&I.cof.z+30<I.z?'El cofre és més avall':'Busca el derelicte i el cofre';if(b.f=='cau')return'A l\'aigua!';if(!m){if(!meva())return'Torna la barca al port';return hypot(b.x-MOLL.x,b.y-MOLL.y)<120&&b.t>4?'La pots amarrar aquí mateix':'Un tomb amb la teva barca. Per deixar-la, torna al moll'}if(m.f==2)return'Tens el tresor: segueix la línia rosa i entra al port per la bocana';if(alPort())return'Surt del port: ressegueix el moll cap a la dreta';const d=dist();return d<BAR.aqui?'El tresor és aquí sota!':d<190?'Sonda: molt calent':d<290?'Sonda: calent':d<RZ+60?'Sonda: tebi. Busca el punt del mapa':'Ves cap a la creu del mapa vell'};
function accions(A){if(I){A.length=0;accionsFons(A);return}if(dalt()){A.length=0;if(b.f!='va')return;const m=missio();if(hypot(b.x-MOLL.x,b.y-MOLL.y)<120&&b.v<120&&(b.t>4||m?.f==2))A.push(['Amarrar',amarra]);if(m?.f==1){if(dist()<BAR.aqui)A.unshift(['Submergir-te',submergeix]);A.push(['Mapa vell',mapa])}return}
 const m=missio();if((m?m.f<2:meva())&&aProp())A.unshift(['Agafar la barca',puja])}

/* ---------- 2. El mapa vell ---------- */
// Un pergamí amb la costa i una creu. Les referències són el far de l'escullera i les dues boques del port
function mapa(){const m=missio();if(!m)return;K.plafo('<h2>El mapa vell</h2><canvas id="pergami" width="720" height="560" role="img" aria-label="Mapa dibuixat a mà del port i de la costa, amb una creu vermella mar endins" style="width:100%;border-radius:10px;display:block"></canvas><p>La creu diu on és el tresor. Quan hi siguis a prop, fes cas de la sonda.</p>',[['Torna a la barca',K.tanca]]);
 const g=document.querySelector('#pergami').getContext('2d'),W=720,H=560,k=.062,cx=10500,cy=20300,[ux,uy]=[K.GIR.c,K.GIR.s],p=(x,y)=>{const a=(x-cx)*k,q=(y-cy)*k;return[W/2+a*ux-q*uy,H/2+a*uy+q*ux]};
 const f=g.createRadialGradient(W/2,H/2,80,W/2,H/2,460);f.addColorStop(0,'#ecd7a4');f.addColorStop(.7,'#dcbf82');f.addColorStop(1,'#a87f45');g.fillStyle=f;g.fillRect(0,0,W,H);
 for(let i=0;i<240;i++){g.fillStyle=`rgba(96,60,22,${.03+azar(i)*.05})`;g.beginPath();g.ellipse(azar(i,1)*W,azar(i,2)*H,2+azar(i,3)*26,2+azar(i,4)*14,azar(i,5)*3,0,7);g.fill()}
 g.lineJoin='round';for(const t of K.TERRA){g.beginPath();t.forEach((q,i)=>g[i?'lineTo':'moveTo'](...p(...q)));g.closePath();g.fillStyle='#8f6128a0';g.fill();for(const[w,c]of[[7,'#6a42182e'],[2.4,'#4a2c10']]){g.lineWidth=w;g.strokeStyle=c;g.stroke()}}
 g.strokeStyle='#4a2c1066';g.lineWidth=1.6;for(let i=0;i<46;i++){const x=azar(i,8)*W,y=azar(i,9)*H,[X,Y]=[(x-W/2)/k,(y-H/2)/k],wx=cx+X*ux+Y*uy,wy=cy-X*uy+Y*ux;if(!K.mar(wx,wy)||hypot(wx-m.lloc.p.x,wy-m.lloc.p.y)<700)continue;g.beginPath();g.moveTo(x-11,y);g.quadraticCurveTo(x-6,y-6,x,y);g.quadraticCurveTo(x+6,y-6,x+11,y);g.stroke()}
 g.fillStyle='#4a2c10';g.font='italic 600 23px Georgia,serif';g.textAlign='center';{const[x,y]=p(11000,16650);g.fillText('El Masnou',x,y)}{const[x,y]=p(11900,20000);g.fillText('Escullera',x,y)}
 // El camí de punts des de la boca del port, i la creu
 const B=p(m.lloc.p.x,m.lloc.p.y);g.strokeStyle='#7c1f12';g.lineWidth=3.4;g.setLineDash([9,8]);g.beginPath();cami(MOLL.x,MOLL.y,m.lloc.p).forEach((q,i,l)=>{const n=l[i+1];if(!i)g.moveTo(...p(...q));else if(n)g.quadraticCurveTo(...p(...q),...p((q[0]+n[0])/2,(q[1]+n[1])/2))});g.lineTo(...B);g.stroke();g.setLineDash([]);g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(B[0]-15,B[1]-15);g.lineTo(B[0]+15,B[1]+15);g.moveTo(B[0]+15,B[1]-15);g.lineTo(B[0]-15,B[1]+15);g.stroke();
 // Rosa dels vents
 g.save();g.translate(78,H-82);g.rotate(K.GIR.a);for(let i=0;i<8;i++){g.rotate(PI/4);const l=i%2?26:44;g.fillStyle=i==7?'#7c1f12':'#4a2c10';g.beginPath();g.moveTo(0,-l);g.lineTo(6,-7);g.lineTo(-6,-7);g.fill()}g.font='700 21px Georgia,serif';g.fillStyle='#4a2c10';g.fillText('N',0,-48);g.restore()}

/* ---------- Dibuix a la ciutat ---------- */
// El buc: seccions de popa a proa. Serveix també per a l'escena de sota l'aigua (s'hi veu la panxa)
const ample=t=>12.4*(t<.55?.86+.14*sin(t/.55*PI/2):sqrt(max(0,1-((t-.55)/.45)**2.3)));
function buc(M){const N=16,L=62,X=t=>-31+L*t,S=t=>1+1.9*max(0,t-.5)**2*4,B=[222,42,34],C=[138,24,24],F=[196,150,96];
 for(let i=0;i<N;i++){const a=i/N,c=(i+1)/N,A=ample(a),D=ample(c);for(const k of[-1,1]){const n=[0,k*.92,.3];
   M.q([[X(a),k*A*.35,-4.5],[X(c),k*D*.35,-4.5+S(c)*.6],[X(c),k*D*.94,3],[X(a),k*A*.94,3]],[0,k*.8,-.5],null,C);M.q([[X(a),k*A*.94,3],[X(c),k*D*.94,3],[X(c),k*D,8+S(c)],[X(a),k*A,8+S(a)]],n,null,B);
   M.q([[X(a),k*A,8+S(a)],[X(c),k*D,8+S(c)],[X(c),k*max(0,D-4),8.2+S(c)],[X(a),k*max(0,A-4),8.2+S(a)]],[0,0,1],null,B);M.q([[X(a),k*max(0,A-4),8.2+S(a)],[X(c),k*max(0,D-4),8.2+S(c)],[X(c),k*max(0,D-4.6),3.2],[X(a),k*max(0,A-4.6),3.2]],[0,-k*.95,.2],null,[214,216,212])}
  M.q([[X(a),-A*.35,-4.5],[X(c),-D*.35,-4.5+S(c)*.6],[X(c),D*.35,-4.5+S(c)*.6],[X(a),A*.35,-4.5]],[0,0,-1],null,C);M.q([[X(a),-max(0,A-4.2),3.2],[X(c),-max(0,D-4.2),3.2],[X(c),max(0,D-4.2),3.2],[X(a),max(0,A-4.2),3.2]],[0,0,1],null,i>11?B:i%2?[236,226,204]:[222,210,184])}
 M.capsa(-30.6,0,-3,1.4,20,12,0,B);M.capsa(-12,0,3.2,6,19,4,0,F);M.capsa(8,0,3.2,6,20,4,0,F);
 // Fora borda
 M.capsa(-34.5,0,3,6.5,6,9,0,[40,44,52]);M.capsa(-34.5,0,12,7,6.6,1.6,0,[206,58,44]);M.capsa(-34.5,0,-10,2.4,2,13,0,[60,64,72]);M.capsa(-28,0,9.6,9,1.2,1.2,0,[34,36,42])}
function cofreM(M,tapa){const F=[122,74,36],D=[92,54,26],O=[232,160,56];if(tapa){// x: eix de la frontissa
  for(let i=0;i<8;i++){const a=i/8*PI,c=(i+1)/8*PI,P=(t,y)=>[7-7*cos(t)*1,y,6*sin(t)],n=[-cos((a+c)/2),0,sin((a+c)/2)],q=i%2?F:D;M.q([P(a,-11),P(c,-11),P(c,11),P(a,11)],n,null,q);for(const y of[-8,8])M.q([P(a,y-1.1),P(c,y-1.1),P(c,y+1.1),P(a,y+1.1)].map(p=>[7+(p[0]-7)*1.05,p[1],p[2]*1.05]),n,null,O);for(const s of[-1,1])M.t([[7,s*11,0],P(a,s*11),P(c,s*11)],[0,s,0],null,D)}return}
 for(const[x,y,w,d]of[[-6.4,0,1.2,22],[6.4,0,1.2,22],[0,-10.4,14,1.2],[0,10.4,14,1.2]])M.capsa(x,y,0,w,d,9,0,F);M.capsa(0,0,0,14,22,1.4,0,D);for(const y of[-8,8])for(const s of[-1,1])M.capsa(s*7.1,y,0,.5,2.2,9.1,0,O);for(const s of[-1,1])for(const e of[-1,1])M.capsa(s*6.6,e*10.6,0,1.6,1.6,9.1,0,O);M.capsa(7.3,0,4.6,.8,3.4,4.2,0,O)}
function orM(M){const G=[255,204,70];M.bola(0,0,5.6,5.9,9.7,4.2,G,undefined,0,10,4,0);for(let i=0;i<34;i++){const a=azar(i,31)*6.28,d=sqrt(azar(i,32)),x=cos(a)*d*5.2,y=sin(a)*d*9;M.tub(x,y,6+4*(1-d*d)-.2,.55,1.25,1.25,i%7==3?[230,60,70]:i%7==5?[70,200,150]:i%2?[255,222,110]:[240,176,40],undefined,0,7)}}
let gM=null;// g de mon3d.js: hi ha la classe Malla, que també serveix per a l'escena de sota
function pinta3D(g){gM=g;const{inst,pt,B1,PL,PER,nova,LLUENT,MAT,dins,n,temps,calm}=g;if(!K)return;
 if(!PL.bus_barca){nova('bus_barca',buc);nova('bus_cofre',M=>cofreM(M));nova('bus_tapa',M=>cofreM(M,1));nova('bus_amp',M=>{M.tub(0,0,0,15,2.7,2.7,[242,190,36],LLUENT,0,12);M.bola(0,0,15,2.7,2.7,2,[242,190,36],LLUENT,0,12,4,0);M.tub(0,0,16.6,1.8,.8,.8,[120,124,130],LLUENT,0,8)});
  nova('bus_sac',M=>{M.capsa(0,0,-8,15,7,8,0,[24,70,120],MAT,0,.9);M.capsa(0,0,-7.8,15.3,1.6,8.2,0,[240,190,40]);M.capsa(8,2,-5,9,1.2,3.4,.1,[240,200,50]);M.capsa(8,-1.4,-5,9,1.2,3.4,-.1,[240,200,50])});
  nova('bus_band',M=>{M.tub(0,0,0,26,.5,.4,[230,232,230],MAT,0,6);M.capsa(5.5,0,17,10,.35,8,0,[214,34,38]);M.capsa(5.5,0,20,10.2,.42,2,0,[250,250,248])});
  nova('bus_aparador',M=>{for(const[x,c,h]of[[-15,[240,96,40],30],[-8.5,[250,250,244],33],[-2,[38,150,190],31]]){M.bola(x,0,h/2,3.1,.8,h/2,c,LLUENT,0,12,10);M.capsa(x,.5,3,.7,.7,h-7,0,[36,40,46])}M.capsa(10,0,0,20,7,1.4,0,[150,110,70]);for(let i=0;i<3;i++){M.tub(4+i*6,0,1.4,13,2.2,2.2,[[242,190,36],[60,130,190],[242,190,36]][i],LLUENT,0,10);M.bola(4+i*6,0,14.4,2.2,2.2,1.5,[90,94,100],LLUENT,0,10,3,0)}})}
 {const z=K.botiga();if(z&&dins(z,90))inst(PL.bus_aparador,z.ax,z.ay,0,z.aa,1,1,1)}
 {const m=missio();if(dins(b,90)){const t=calm?0:temps,va=dalt()&&b.f=='va',c=cos(b.a),s=sin(b.a),z=.9+sin(t*1.6)*.35+min(1.6,b.v/150),P2=(u,v)=>[b.x+c*u-s*v,b.y+s*u+c*v],roba={roba:'#17212c',pan:'#17212c',pell:'#e5b48c',cab:'#181212',mena:'prota'};if(!m)Object.assign(roba,{roba:'#ff5a36',pan:undefined});
  inst(PL.bus_barca,b.x,b.y,z,b.a+sin(t*1.1)*.012,1,1,1);{const q=P2(-23,8.4);inst(PL.bus_band,...q,z+6,-.35,1,1,1)}if(m&&m.f<2&&b.f!='cau')for(const v of[-3,3]){const q=P2(-3,v);inst(PL.bus_amp,...q,z+3.2,0,.8,.8,.8)}
  if(b.cofre){const q=P2(17,0),s=COF.s*.85;inst(PL.bus_cofre,...q,z+3.4,b.a,s,s,s);const w=P2(17-6.9*s,0);inst(PL.bus_tapa,...w,z+3.4+8.9*s,b.a,s,s,s)}
  if(va){const q=P2(-19,0);b.p={x:q[0],y:q[1],a:b.a,seu:1};PER.posa(b.pers=Object.assign(b.pers||{},b.p,{fa:null}),{...roba,z:z+1.6})}
  else if(dalt()&&b.f=='cau'){const u=suau(.95,1.75,b.t),q=P2(-1,10+15*u*u);if(b.t<1.86)PER.posa(b.pers=Object.assign(b.pers||{},{x:q[0],y:q[1],a:b.a-PI/2,seu:b.t<.95?1:0,fa:b.t<.95?null:'capgira',ft:u}),{...roba,z:z+lerp(3.4,-14,u*u)});const w=P2(-1,10+15*u*u+3.6*(1-u));if(b.t<1.6)inst(PL.bus_amp,...w,z+lerp(5.5,-6,u*u),b.a,.75,.75,.6);
   if(b.t>1.72){const e=b.t-1.72,p=costat(25);for(let i=0;i<16;i++){const h=azar(i,3)*6.28,d=sqrt(azar(i,4))*(10+e*26);pt(B1,p.x+cos(h)*d,p.y+sin(h)*d,.8,5+e*7,.6,.66,.7,.7,i,5+e*7,2)}}}}}
 for(const e of b.estela){const t=b.t-e.t,u=t/3.6;if(u<1&&u>=0){const A=.42*e.k*(1-u)**1.4*(1-n*.4);pt(B1,e.x+e.vx*t,e.y+e.vy*t,.6,5+u*12,.9*A,.97*A,A,A,e.x,5+u*12,2)}}
 const m=missio();if(m?.f==2&&!dalt()){/* el cofre, als peus, mentre es parla amb l'antiquari */const s=COF.s*.85;inst(PL.bus_cofre,ANT.x-14,ANT.y+14,0,.6,s,s,s);inst(PL.bus_tapa,ANT.x-14-cos(.6)*7*s,ANT.y+14-sin(.6)*7*s,9*s,.6,s,s,s)}}
function pinta2D(X){X.save();X.translate(b.x,b.y);X.rotate(b.a);X.fillStyle='#f6f7f4';X.beginPath();X.ellipse(0,0,31,12,0,0,7);X.fill();X.fillStyle='#c49660';X.beginPath();X.ellipse(-2,0,25,8,0,0,7);X.fill();X.restore()}

/* ---------- 3. La immersió ----------
   Unitats: 10 = 1 metre. El derelicte és al (0,0); la z és l'alçada sobre el fons i la superfície és a SUP */
const SUP=BAR.fons*10,INI={x:-330,y:-150},COF={x:-46,y:-5,s:.46};
const terreny=(x,y)=>{const r=hypot(x,y),w=suau(60,170,r);return 4+w*(5*sin(x*.0125+1)*cos(y*.0105)+3*sin(x*.031+y*.026)+1.2*sin(x*.07-y*.06))+suau(390,620,r)*70+6*exp(-r*r/9000)};
// El vaixell, ajagut de costat (tomb) i mig colgat. u: -1 popa, 1 proa · t: 0 quilla, 1 coberta
const VX={L:98,W:27,H:36,tomb:.27,z:-3},mitja=u=>VX.W*(u>0?(1-u**2.4)**.8:(1-.45*(-u)**3)),seccio=(u,t)=>[mitja(u)*sin(min(1,t*1.08)*PI/2)**.75,VX.H*(1-cos(t*PI/2))*.92+VX.H*.32*abs(u)**2.4];
const FORAT=(u,t,s)=>s>0&&u>-.18&&u<.3&&t>.28||azar(floor(u*14)+40,floor(t*7)+s*9)<.10+.22*suau(.6,1,t);
const alMon=(x,y,z)=>{const c=cos(VX.tomb),s=sin(VX.tomb);return[x,y*c-z*s,y*s+z*c+VX.z+terreny(0,0)]},alVaixell=(x,y,z)=>{const c=cos(VX.tomb),s=sin(VX.tomb);z-=VX.z+terreny(0,0);return[x,y*c+z*s,z*c-y*s]};
const terra=(x,y)=>{let h=terreny(x,y);const[u,v,w]=alVaixell(x,y,h);if(abs(u)<VX.L*.86&&abs(v)<16)h=max(h,alMon(u,v,VX.H*.13)[2]);return h};
// Les nou monedes d'or escampades i la clau d'or de Sant Pere, a la popa
const PECES=[[118,64],[-150,58],[74,-122],[-64,150],[212,-34],[-196,-118],[24,118],[-72,-88],[172,112]],CLAU=[-124,6],teClau=()=>{const m=missio();return!!(m?.clau||K.S.mis?.fets?.clauPere)};
const zPeca=(x,y)=>terreny(x,y)+8;
// Mida de les monedes i de la clau (1 = 62 cm i 1,5 m). El destell no s'encongeix amb la distància: de prop és petit, de lluny diu on són
const MIDAP={moneda:.32,clau:.34},llum=(d,k,a,b)=>clamp(d*k,a,b);
function fosc(v){if(!vel){vel=document.createElement('div');vel.style.cssText='position:fixed;inset:0;background:#04263a;opacity:0;pointer-events:none;transition:opacity .45s';document.querySelector('#hud').before(vel)}vel.style.opacity=v}

/* --- Programes --- */
const CAP=`#version 300 es
precision highp float;precision highp int;uniform mat4 uVP;uniform vec3 uCam,uLot;uniform float uT;uniform vec4 uC,uOmR;uniform vec3 uSol,uSolC,uCel,uTer;uniform vec2 uGir;vec2 gir(vec2 p){return p;}
const float SUP=${SUP}.;`,PROJ='vec4 pr(vec3 w){return uVP*vec4(w,1.);}';
const AIGUA=`vec3 blau(float z){return mix(vec3(.004,.075,.135),vec3(.045,.36,.47),smoothstep(-.75,.95,z));}
float caus(vec2 p){p*=.052;vec2 i=p;float c=0.,t=uT*.55;for(int n=0;n<3;n++){float q=t*(1.-.35*float(n));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)*90.+.001),p.y/(cos(i.y+q)*90.+.001))+.0001)*0.+pow(abs(sin(i.x*1.3+q)*cos(i.y*1.1-q)),3.);}return c*.62;}
vec3 to(vec3 c){c=(c*(2.3*c+.10))/(c*(2.1*c+.60)+.12);return pow(clamp(c,0.,1.),vec3(.4545));}
vec3 llum(vec3 a,vec3 n,vec3 W,float br){float d=max(0.,SUP-W.z);vec3 ab=exp(-d*vec3(.0052,.0014,.0008));float nl=max(dot(n,uSol),0.);vec3 L=ab*(vec3(1.,1.05,1.02)*nl*(.42+1.25*caus(W.xy+W.z*.4))+vec3(.26,.50,.58)*(.72+.38*n.z));
 vec3 l=uLot-W;float q=dot(l,l);L+=vec3(1.15,1.0,.78)*(.35+.65*max(dot(n,normalize(l)),0.))/(1.+q*.0016)*.34;return a*L+a*br;}
vec3 boira(vec3 c,vec3 W){vec3 v=W-uCam;float d=length(v);vec3 f=exp(-d*vec3(.0080,.0034,.0028));return mix(blau(v.z/d),c,f);}`;
const LLUM=`${AIGUA}float ombra(vec3 p){return 1.;}float nuvol(vec2 p){return .55+1.1*caus(p);}vec3 bany(){return vec3(.30,.27,.21);}
vec3 fi(vec3 c){float d=1./gl_FragCoord.w;return to(mix(blau(-.1),c*vec3(.80,1.,1.02),exp(-d*vec3(.0080,.0034,.0028))));}`;
const VS=`${CAP}${PROJ}layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=4)in vec4 aK;layout(location=5)in vec4 a0;layout(location=6)in vec4 a1;layout(location=7)in vec4 a2;layout(location=8)in vec4 aC;
out vec3 W,N;out vec4 K0;flat out float M;void main(){float m=floor(aC.w/10.),f=aC.w-m*10.;vec3 p=aP;if(m==1.)p.y+=sin(uT*(7.+f)+f*9.-p.x*.55)*(1.6-p.x)*.085;if(m==2.){p.z*=mix(.12,1.,smoothstep(34.,66.,length(vec2(a0.w,a1.w)-uCam.xy)));float k=p.z*p.z*.012;p.x+=sin(uT*1.1+f+a0.w*.03)*k;p.y+=cos(uT*.8+f*2.+a1.w*.03)*k*.7;}if(m==4.){float s=1.+.16*sin(uT*2.4+f*6.);p.xy*=p.z>-.5?s:mix(s,1.,clamp(-p.z*.1,0.,1.));p.xy+=sin(uT*1.6+f*3.+p.z*.4)*min(0.,p.z)*.05;}
 vec4 v=vec4(p,1.);W=vec3(dot(a0,v),dot(a1,v),dot(a2,v));N=vec3(dot(a0.xyz,aN),dot(a1.xyz,aN),dot(a2.xyz,aN));K0=vec4(mix(aK.rgb,aK.rgb*aC.rgb,aK.a),aK.a);M=m;if(m==2.)K0.rgb*=mix(vec3(.38,.52,.45),vec3(1.25,1.15,.95),clamp(aP.z/14.,0.,1.));gl_Position=pr(W);}`;
const FS=`${CAP}${AIGUA}in vec3 W,N;in vec4 K0;flat in float M;out vec4 o;float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float so(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 n=normalize(N),V=normalize(uCam-W);if(M!=5.&&dot(n,V)<0.)n=-n;vec3 a=K0.rgb;float br=0.,al=1.;
 if(M==5.){float r=sin(W.x*.42+W.y*.16+2.6*so(W.xy*.045));float g=so(W.xy*.9)*.5+so(W.xy*.12)*.5;a*=.80+.34*g+.05*r;n=normalize(n+vec3(r*.10,r*.03,0.));}
 else if(M==0.||M==6.){float g=so(W.xy*.55+W.z*.4);a*=.82+.36*g;if(M==6.)a=mix(a,vec3(.20,.30,.20),smoothstep(.52,.8,so(W.xy*.11+W.z*.17))*.65*smoothstep(-.2,.7,n.z));}
 if(M==3.)br=.55;if(M==4.){br=.35;al=.62;}if(M==6.||M==2.){vec3 q=uLot-uCam;float t=dot(W-uCam,q)/dot(q,q);if(t<.8&&(length(W-uCam-q*t)<12.+4.*h2(floor(gl_FragCoord.xy))||length(W-uCam)<22.))discard;}a*=a;vec3 c=llum(a,n,W,br);if(M==1.||M==3.||M==7.)c+=pow(max(dot(reflect(-V,n),uSol),0.),18.)*vec3(.5,.62,.62);o=vec4(to(boira(c,W)),al);}`;
// Fons: el blau, i la superfície vista des de sota
const VF=`${CAP}out vec2 U;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;U=q;gl_Position=vec4(q,.9999,1.);}`,FF=`${CAP}${AIGUA}uniform mat4 uIV;in vec2 U;out vec4 o;void main(){vec4 q=uIV*vec4(U,1.,1.);vec3 d=normalize(q.xyz/q.w-uCam),c=blau(d.z);if(d.z>.02){float t=(SUP-uCam.z)/d.z;vec2 p=uCam.xy+d.xy*t;float w=caus(p*.7);vec2 g=vec2(caus(p*.7+vec2(2.,0.))-w,caus(p*.7+vec2(0.,2.))-w);float z=clamp(d.z+dot(g,vec2(.35)),0.,1.),s=smoothstep(.56,.76,z);
 vec3 e=mix(vec3(.02,.20,.27)+w*.10,vec3(.50,.86,.92)+w*.35,s);e+=vec3(1.4,1.3,1.)*pow(max(dot(normalize(d+vec3(g*.5,0.)),uSol),0.),60.);c=mix(c,e,exp(-t*.0042));}o=vec4(to(c),1.);}`;
// Bombolles (0), partícules (1), lluïssors (2) i rajos de sol
const VB=`${CAP}${PROJ}uniform float uPx;layout(location=0)in vec4 aP;layout(location=1)in vec4 aC;out vec4 C;void main(){C=aC;gl_Position=pr(aP.xyz);gl_PointSize=clamp(aP.w*uPx/gl_Position.w,1.,160.);}`,FB=`${CAP}in vec4 C;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q),a;vec3 c=C.rgb;if(C.w<1.){a=smoothstep(1.,.86,r)*(.16+.75*pow(r,5.))+smoothstep(.34,.1,length(q-vec2(-.34,-.4)))*.9;a*=C.w*1.6;}else if(C.w<2.){a=smoothstep(1.,.0,r)*(C.w-1.);}else{float s=max(0.,1.-abs(q.x)*8.)*max(0.,1.-abs(q.y))+max(0.,1.-abs(q.y)*8.)*max(0.,1.-abs(q.x));a=(s+pow(max(0.,1.-r),3.))*(C.w-2.);}o=vec4(c*a,C.w<2.?a:0.);}`;
const VR=`${CAP}${PROJ}layout(location=0)in vec4 aP;layout(location=1)in vec4 aC;out vec4 C;void main(){C=aC;gl_Position=pr(aP.xyz);}`,FR=`${CAP}in vec4 C;out vec4 o;void main(){float x=1.-abs(C.x);o=vec4(vec3(.42,.78,.80)*x*x*C.y*C.z,0.);}`;

/* --- Peces de l'escena --- */
function vaixell(M){const F=[[168,124,82],[146,108,74],[184,140,92],[130,100,72]],N=30,T=9,P=(u,t,s,k=1)=>{const[y,z]=seccio(u,t);return alMon(u*VX.L,s*y*k,z)};const dirN=(a,c,d)=>{const u=c.map((v,i)=>v-a[i]),w=d.map((v,i)=>v-a[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=hypot(...n)||1;return n.map(v=>v/l)};
 for(const s of[-1,1])for(let j=0;j<T;j++)for(let i=0;i<N;i++){const u0=-1+2*i/N,u1=-1+2*(i+1)/N,t0=j/T,t1=(j+.93)/T;if(FORAT((u0+u1)/2,(t0+t1)/2,s))continue;const q=[P(u0,t0,s),P(u1,t0,s),P(u1,t1,s),P(u0,t1,s)],n=dirN(q[0],q[1],q[3]),c=F[(j*3+floor(i/5)+(s>0?1:0))%4];M.q(q,n,null,c);M.q([P(u0,t0,s,.955),P(u1,t0,s,.955),P(u1,t1,s,.955),P(u0,t1,s,.955)],n,null,c.map(v=>v*.7))}
 // Quadernes: se'n veuen les costelles on falten taulons
 for(let i=1;i<15;i++){const u=-1+2*i/15;for(const s of[-1,1])for(let j=0;j<10;j++){if(azar(i,s*3+7)<.25&&j>6)break;const a=P(u,j/10,s,.94),c=P(u,(j+1)/10,s,.94),w=1.5;for(const[dx,k]of[[-w,.94],[w,.94]]){const e=P(u,j/10,s,.84),f=P(u,(j+1)/10,s,.84);M.q([[a[0]+dx,a[1],a[2]],[c[0]+dx,c[1],c[2]],[f[0]+dx,f[1],f[2]],[e[0]+dx,e[1],e[2]]],[dx>0?1:-1,0,0],null,[78,58,40])}const e=P(u,j/10,s,.84),f=P(u,(j+1)/10,s,.84);M.q([[e[0]-w,e[1],e[2]],[e[0]+w,e[1],e[2]],[f[0]+w,f[1],f[2]],[f[0]-w,f[1],f[2]]],[0,-s,.2],null,[88,66,46])}}
 // Quilla, roda, trossos de coberta a proa i a popa, i les bites
 const tau=(x0,y0,z0,x1,y1,z1,w,h,c)=>{const A=alMon(x0,y0,z0),B=alMon(x1,y1,z1),d=B.map((v,i)=>v-A[i]),l=hypot(...d)||1,u=d.map(v=>v/l);let r=[-u[1],u[0],0];const rl=hypot(...r)||1;r=rl<.01?[0,1,0]:r.map(v=>v/rl);const v=[u[1]*r[2]-u[2]*r[1],u[2]*r[0]-u[0]*r[2],u[0]*r[1]-u[1]*r[0]],p=(o,a,b)=>o.map((q,i)=>q+r[i]*a*w/2+v[i]*b*h/2);for(const[a,b,c2,d2,n]of[[1,1,-1,1,v],[-1,-1,1,-1,v.map(q=>-q)],[1,-1,1,1,r],[-1,1,-1,-1,r.map(q=>-q)]])M.q([p(A,a,b),p(B,a,b),p(B,c2,d2),p(A,c2,d2)],n,null,c);for(const[O,s]of[[A,-1],[B,1]])M.q([p(O,1,1),p(O,-1,1),p(O,-1,-1),p(O,1,-1)],u.map(q=>q*s),null,c)};
 tau(-VX.L*.9,0,1,VX.L*.9,0,1,5,5,[70,52,38]);tau(VX.L*.93,0,4,VX.L*1.12,0,VX.H*1.5,5,5,[84,62,42]);
 for(let i=0;i<13;i++){const y=-22+i*3.6,k=abs(y);for(const[a,c]of[[.42,.92],[-.96,-.62]]){let u0=a,u1=c;while(u1>u0&&mitja(u1)<k+2)u1-=.03;while(u0<u1&&mitja(u0)<k+2)u0+=.03;if(u1-u0<.08||azar(i,a*9)<.2)continue;tau(u0*VX.L,y,VX.H*.93+(a>0?4:7),(u1-azar(i,5)*.12)*VX.L,y,VX.H*.93+(a>0?7:9),3.1,1,F[i%4])}}
 // Pal trencat: el tros dret i el que va caure a fora, amb la verga
 tau(22,0,4,19,-1,58,5.4,5.4,[104,78,50]);tau(10,30,40,-70,96,-4,4.6,4.6,[98,74,48]);tau(-52,58,12,-24,104,-6,3,3,[92,70,46]);
 // Bótes, àmfores i dos canons
 return M}
const amfora=M=>{const C=[196,120,74],r=[[0,.6],[2,2],[6,4],[11,4.4],[14,2.6],[16,1.5],[19,1.4],[20,2.1]];for(let j=0;j<r.length-1;j++){const[z0,a]=r[j],[z1,c]=r[j+1];M.tub(0,0,z0,z1-z0,a,c,C,undefined,0,10)}for(const s of[-1,1]){M.capsa(s*2.8,0,17.6,3,1,1,0,C);M.capsa(s*4.1,0,12.5,1,1,5.6,0,C)}};
const PEIX=(c0,c1,c2,h=1)=>M=>{// morro a +x; llargada 10
 const X=[-4,-3,-1.5,.2,2,3.6,4.8,5.3],R=[.35,.75,1.45,1.8,1.7,1.25,.6,.05],N=10,p=(i,k)=>{const a=k/N*2*PI;return[X[i],cos(a)*R[i]*.42,sin(a)*R[i]*h]};for(let i=0;i<X.length-1;i++)for(let k=0;k<N;k++){const z=sin((k+.5)/N*2*PI),q=[p(i,k),p(i+1,k),p(i+1,k+1),p(i,k+1)];M.q(q,[(R[i]-R[i+1])*.4,cos((k+.5)/N*2*PI)*1,z*.6].map(v=>v*.8),null,z>.35?c1:i==1&&c2||(abs(z)<.35&&i%2&&c2)||c0,undefined,255)}
 M.t([[-3.6,0,0],[-6.6,0,2*h],[-5.6,0,0]],[0,1,0],null,c1,undefined,255);M.t([[-3.6,0,0],[-5.6,0,0],[-6.6,0,-2*h]],[0,1,0],null,c1,undefined,255);M.t([[2,0,1.5*h],[-2,0,1.2*h],[-1.4,0,2.7*h]],[0,1,0],null,c1,undefined,255);M.t([[1,0,-1.4*h],[-2,0,-1.1*h],[-1,0,-2.3*h]],[0,1,0],null,c1,undefined,255);for(const s of[-1,1])M.bola(4,s*.42,.35,.32,.2,.32,[16,18,22],undefined,0,6,4)};
// La clau: l'anella amb la creu, la tija i les dents. Dreta, 15 d'alçada
const clauM=M=>{const O=[255,206,72],D=[226,160,44];for(let i=0;i<14;i++){const a=i/14*2*PI;M.capsa(cos(a)*3.1,0,11.5+sin(a)*3.1-.75,1.6,1.5,1.5,0,O)}M.capsa(0,0,8.6,1,1.1,5.8,0,D);M.capsa(0,0,11,5,1.1,1,0,D);M.tub(0,0,-1,9.4,.8,.8,O,undefined,0,8);M.tub(0,0,7,1.2,1.4,1.4,D,undefined,0,10);M.capsa(2,0,-.6,3.4,1,1.3,0,O);M.capsa(1.7,0,1.7,2.8,1,1.3,0,O);M.capsa(3.2,0,.2,1,1,1.4,0,O)};
const monedaM=M=>{const O=[255,206,72],D=[214,146,34],N=18,R=3.1,G=.42,p=(a,r,y)=>[cos(a)*r,y,sin(a)*r];for(let i=0;i<N;i++){const a=i/N*2*PI,c=(i+1)/N*2*PI,m=(a+c)/2;M.q([p(a,R,-G),p(c,R,-G),p(c,R,G),p(a,R,G)],[cos(m),0,sin(m)],null,D);for(const s of[-1,1]){M.q([p(a,R,s*G),p(c,R,s*G),p(c,R*.8,s*G),p(a,R*.8,s*G)],[0,s,0],null,O);M.t([p(a,R*.8,s*G*.6),p(c,R*.8,s*G*.6),[0,s*G*.6,0]],[0,s,0],null,D)}}for(const s of[-1,1]){M.capsa(0,s*G*.8,-1.5,.7,.4,3,0,O);M.capsa(0,s*G*.8,-.1,2,.4,.7,0,O)}};
const PECA={
 moneda:monedaM,clau:clauM,
 vaixell,amfora,cofre:M=>cofreM(M),tapa:M=>cofreM(M,1),or:orM,barca:buc,
 terra(M){const N=64,L=1500,h=(i,j)=>{const g=t=>{const u=t/N*2-1;return u*(.35+.65*u*u)*L/2*1.0},x=g(i),y=g(j);return[x,y,terreny(x,y)]},n=([x,y])=>{const a=terreny(x+2,y)-terreny(x-2,y),c=terreny(x,y+2)-terreny(x,y-2),l=hypot(a,c,4);return[-a/l,-c/l,4/l]};for(let i=0;i<N;i++)for(let j=0;j<N;j++){const q=[h(i,j),h(i+1,j),h(i+1,j+1),h(i,j+1)],r=hypot(q[0][0],q[0][1]),c=r>560?[150,150,128]:[196,176,136];M.q(q,q.map(n),null,c)}},
 roca(M){const f=(a,e)=>1+.22*sin(a*3+e*4)+.13*sin(a*7-e*5)+.1*sin(e*9),N=12,Q=7,p=(i,j)=>{const a=(i%N)/N*2*PI,e=(j/Q-.25)*PI*.66,r=f(a,e);return[cos(a)*cos(e)*r,sin(a)*cos(e)*r,sin(e)*r*.8]};for(let i=0;i<N;i++)for(let j=0;j<Q;j++){const q=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)];M.q(q,q.map(v=>{const l=hypot(...v)||1;return v.map(x=>x/l)}),null,[134,126,112],undefined,255)}},
 posi(M){for(let i=0;i<8;i++){const a=i*2.4,d=1+i%3*1.6,x=cos(a)*d,y=sin(a)*d,h=8+azar(i,2)*7,w=.62,c=cos(a+1),s=sin(a+1);let z0=0,k0=0;for(let j=0;j<3;j++){const z=h*(j+1)/3,k=((j+1)/3)**2*3.2,W=w*(1-j*.22),V=w*(1-(j+1)*.24),q=(z,k,r)=>[[x+cos(a)*k-s*r,y+sin(a)*k+c*r,z],[x+cos(a)*k+s*r,y+sin(a)*k-c*r,z]],A=q(z0,k0,W),B=q(z,k,V);M.q([A[0],A[1],B[1],B[0]],[c*.4,s*.4,.8],null,[92,136,58],undefined,255);z0=z;k0=k}}},
 sard:PEIX([198,208,214],[126,140,150],[60,64,72],1.15),salpa:PEIX([206,212,200],[150,160,140],[226,184,52],.8),casta:PEIX([58,52,62],[36,32,42],null,1.1),anfos:PEIX([128,92,66],[96,70,54],[168,136,100],1.05),
 medusa(M){const C=[236,176,214];for(let j=0;j<5;j++)for(let i=0;i<14;i++){const p=(i,j)=>{const a=i/14*2*PI,e=j/5*PI/2;return[cos(a)*cos(e)*6,sin(a)*cos(e)*6,sin(e)*4.6]},q=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)];M.q(q,q.map(v=>v.map(x=>x/6)),null,j<1?[176,92,170]:C)}for(let i=0;i<9;i++){const a=i*.698,r=i%3?3.4:1.2,L=i%3?17:12;for(let k=0;k<4;k++){const z0=-k*L/4,z1=-(k+1)*L/4,w=.7*(1-k/5);M.q([[cos(a)*r-w,sin(a)*r,z0],[cos(a)*r+w,sin(a)*r,z0],[cos(a)*r+w*.8,sin(a)*r,z1],[cos(a)*r-w*.8,sin(a)*r,z1]],[0,.7,.7],null,[226,160,206])}}},
 estel(M){for(let i=0;i<5;i++){const a=i*2*PI/5,b=a+PI/5,c=a-PI/5;for(const e of[b,c])M.t([[cos(a)*4,sin(a)*4,.3],[cos(e)*1.5,sin(e)*1.5,.3],[0,0,1.5]],[cos(e)*.4,sin(e)*.4,.85],null,[222,84,44])}},
 bota(M){for(let j=0;j<4;j++){const r=[3.6,4.6,4.8,4.6,3.6];M.tub(0,0,j*3,3,r[j],r[j+1],j%3?[116,84,54]:[70,66,62],undefined,0,12)}},
 cano(M){M.tub(0,0,0,26,3.4,2.2,[74,84,82],undefined,0,12);M.tub(0,0,-2,2,1.4,3.6,[74,84,82],undefined,0,12);M.tub(0,0,25,1.6,3,3,[66,76,74],undefined,0,12)},
 globus(M){M.bola(0,0,14,7.5,7.5,9,[248,206,40],undefined,0,14,8);M.tub(0,0,2,5,1.4,5,[232,180,30],undefined,0,12);for(const s of[-1,1])M.capsa(s*3,0,-9,.4,.4,13,0,[60,60,60])},
 corda(M){M.tub(0,0,0,SUP,.35,.35,[230,226,210],undefined,0,5);M.capsa(0,0,0,2,9,1.4,.3,[70,74,80]);M.capsa(0,0,0,1.4,1.4,8,0,[70,74,80])},
 // Equip: cada peça, en coordenades del cos de persones.js (24 unitats = 1,75 m)
 equip(M){const G=[246,196,38],N=[26,30,36];M.tub(-2.55,0,13.2,5.6,.98,.98,G,undefined,0,14);M.bola(-2.55,0,18.8,.98,.98,.8,G,undefined,0,14,4,0);M.bola(-2.55,0,13.2,.98,.98,.4,[40,44,50],undefined,0,14,4);M.tub(-2.55,0,19.4,.9,.32,.32,[170,174,180],undefined,0,8);M.capsa(-2.4,0,20,.7,1.5,.45,0,[120,124,130]);
  // Armilla
  for(let i=0;i<14;i++){const a=i/14*2*PI,c=(i+1)/14*2*PI,p=(t,z,k)=>[cos(t)*1.72*k-.05+.12,sin(t)*2.32*k,z];for(const[z0,z1,k0,k1,q]of[[13.9,15.2,.93,.92,N],[15.2,17.4,.92,1.02,[30,104,170]],[17.4,18.9,1.02,.86,N]]){if(cos((a+c)/2)>.86&&z0<17)continue;M.q([p(a,z0,k0),p(c,z0,k0),p(c,z1,k1),p(a,z1,k1)],[cos((a+c)/2),sin((a+c)/2),.1],null,q)}}},
 cara(M){const N=[22,24,28];M.capsa(1.36,0,21.98,.6,1.95,.98,0,N);M.capsa(1.66,0,22.1,.1,1.66,.74,0,[96,190,222]);M.capsa(0,1.2,22.3,2.6,.12,.32,0,N);M.capsa(0,-1.2,22.3,2.6,.12,.32,0,N);M.capsa(1.62,0,21.02,.72,.92,.62,0,N);M.tub(2.0,0,21.33,.02,.4,.4,[226,60,40],undefined,0,8);
  for(let i=0;i<6;i++){const a=i/6*PI*.5,c=(i+1)/6*PI*.5,p=(t,s)=>[1.5-3.6*(1-cos(t))*.9,1.0*sin(t)+.45,21.3-1.0*sin(t)+s];M.q([p(a,-.14),p(c,-.14),p(c,.14),p(a,.14)],[0,1,.2],null,N)}M.tub(.2,1.32,22,4,.13,.13,[250,120,40],undefined,0,6)},
 aleta(M){const C=[246,196,38],N=[30,34,40];M.capsa(.4,0,-.05,3.6,1.7,1.1,0,N);const X=[1.8,3.4,6,8.6],w=[.85,1.05,1.35,1.5];for(let i=0;i<3;i++)for(const s of[-1,1]){M.q([[X[i],0,.42],[X[i+1],0,.42],[X[i+1],s*w[i+1],.34],[X[i],s*w[i],.34]],[0,0,1],null,C);M.q([[X[i],s*w[i],.5],[X[i+1],s*w[i+1],.5],[X[i+1],s*(w[i+1]-.2),.7],[X[i],s*(w[i]-.2),.7]],[0,0,1],null,N)}}};

/* --- Escena --- */
// Matriu d'una instància: posició, rumb, capcineig, tomb i mida. Files de 4
const mat=(x,y,z,a=0,p=0,r=0,s=1,sz=s)=>{const ca=cos(a),sa=sin(a),cp=cos(p),sp=sin(p),cr=cos(r),sr=sin(r);return[ca*cp*s,(ca*sp*sr-sa*cr)*s,(-ca*sp*cr-sa*sr)*sz,x,sa*cp*s,(sa*sp*sr+ca*cr)*s,(-sa*sp*cr+ca*sr)*sz,y,sp*s,-cp*sr*s,cp*cr*sz,z]};
function escena(){const c=document.createElement('canvas');c.id='bus3';c.setAttribute('aria-label','Sota l\'aigua');c.style.cssText='position:fixed;inset:0;width:100%;height:100%;display:block';const gl=c.getContext('webgl2',{antialias:true,powerPreference:'high-performance'});if(!gl||!gM)throw Error('Sense WebGL2');document.querySelector('#hud').before(c);vel?.before(c);
 const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);const U={p},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;U[a]=gl.getUniformLocation(p,a)}return U};
 const E={c,gl,pM:prog(VS,FS),pF:prog(VF,FF),pB:prog(VB,FB),pR:prog(VR,FR),lots:{},buit:gl.createVertexArray()};
 E.PER=Persones3D(gl,{prog,CAP,PROJ,LLUM,ZM:400,rgb:h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),nomes:['prota']});
 for(const k in PECA){const M=new gM.Malla(1024);PECA[k](M);const va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(M.b,0,M.n*28),gl.STATIC_DRAW);for(const[i,n,t,q,o]of[[0,3,gl.FLOAT,0,0],[1,3,gl.BYTE,1,12],[4,4,gl.UNSIGNED_BYTE,1,24]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,!!q,28,o)}
  const ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);for(let i=0;i<4;i++){gl.enableVertexAttribArray(5+i);gl.vertexAttribPointer(5+i,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(5+i,1)}E.lots[k]={va,ib,n:M.n,d:[],k:0}}
 gl.bindVertexArray(null);E.punts=[1,2].map(()=>{const va=gl.createVertexArray(),vb=gl.createBuffer();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,vb);for(const i of[0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16)}gl.bindVertexArray(null);return{va,vb}});
 // El que no es mou es puja un sol cop
 E.posa=(k,m,c=[1,1,1],w=0)=>E.lots[k].d.push(...m,...c,w);E.puja=k=>{const l=E.lots[k];gl.bindBuffer(gl.ARRAY_BUFFER,l.ib);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(l.d),gl.DYNAMIC_DRAW);l.k=l.d.length/16;l.d=[]};
 const p=E.posa,T=terreny;p('terra',mat(0,0,0),undefined,50);p('vaixell',[1,0,0,0,0,1,0,0,0,0,1,0],undefined,60);p('corda',mat(INI.x+24,INI.y+10,T(INI.x+24,INI.y+10)));p('barca',mat(INI.x,INI.y,SUP+1,.4));
 for(let i=0;i<52;i++){const a=azar(i,1)*2*PI,r=110+sqrt(azar(i,2))*400,x=cos(a)*r,y=sin(a)*r,s=(r>380?14:5)+azar(i,3)**2*(r>380?44:17);if(hypot(x-INI.x,y-INI.y)<60||[...PECES,CLAU].some(q=>hypot(x-q[0],y-q[1])<s+16))continue;const c=.75+azar(i,4)*.4;p('roca',mat(x,y,T(x,y)-s*.2,azar(i,5)*6,0,0,s,s*(.6+azar(i,6)*.6)),[c,c*.98,c*.94],60)}
 for(let q=0;q<11;q++){const a=q*2.4+.5,r=150+q%4*75,X=cos(a)*r,Y=sin(a)*r,R=34+azar(q,7)*42;for(let i=0;i<62;i++){const g=azar(i,q+11)*2*PI,d=sqrt(azar(i,q+31))*R,x=X+cos(g)*d,y=Y+sin(g)*d,s=.75+azar(i,q)*.7,v=.8+azar(i,q+3)*.4;if([...PECES,CLAU].some(o=>hypot(x-o[0],y-o[1])<12)||abs(y)<34&&abs(x)<112)continue;p('posi',mat(x,y,T(x,y)-.6,g,0,0,s,s*1.15),[v,v,v],20+azar(i,q)*6.28)}}
 for(let i=0;i<16;i++){const a=i*2.4,r=60+i*20,x=cos(a)*r,y=sin(a)*r;p('estel',mat(x,y,T(x,y)+.2,a,0,0,.7+azar(i)*.5))}
 for(const[x,y,a,r]of[[60,46,.4,1.5],[74,38,2,1.45],[-104,40,1,1.3],[36,60,3,1.5]])p('bota',mat(x,y,T(x,y)+3.5,a,0,r),undefined,60);{const q=alMon(8,-4,VX.H*.13);p('bota',mat(...q,1,0,VX.tomb),undefined,60)}for(const[x,y,a]of[[52,72,.5],[-30,64,2.1]])p('cano',mat(x,y,T(x,y)+3,a,-1.5,0),undefined,60);
 for(const[x,y,a]of[[88,24,1],[96,34,2.5],[-120,-30,.3]])p('amfora',mat(x,y,T(x,y)+3,a,0,1.35),undefined,60);
 for(const k of['terra','vaixell','corda','barca','roca','posi','estel','bota','cano','amfora'])E.puja(k);return E}
const VIUS=()=>({bancs:[['sard',24,[120,30],150,62,1,.16],['salpa',26,[-60,-80],190,38,.85,-.13],['casta',34,[0,0],52,74,.5,.3],['sard',12,[-230,90],90,30,.8,.2]].map(([k,n,c,r,z,s,v],i)=>({k,c,r,z,s,v,i,p:Array.from({length:n},(_,j)=>({u:(azar(j,i)-.5)*46,v:(azar(j,i+9)-.5)*34,w:(azar(j,i+19)-.5)*22,f:azar(j,i+29)*6.28,dx:0,dy:0,dz:0}))})),
 meduses:Array.from({length:9},(_,i)=>{const a=i*2.4+1,r=85+i*30;return{x:cos(a)*r,y:sin(a)*r,z:46+azar(i,4)*66,f:azar(i,5)*6.28,t:0}})});
function obre(){const m=missio();if(!fons)fons=escena();const a=atan2(-INI.y,-INI.x)+.55;I={f:'entra',t:0,T:0,aire:BAR.aire,x:INI.x+22,y:INI.y-6,z:SUP-6,a,vx:0,vy:0,vz:-34,pit:0,ca:a,cx:0,cy:0,cz:0,te:0,obert:0,ob:0,bom:[],V:VIUS(),pers:{x:0,y:0,a,n:.1},ph:0,cof:{x:0,y:0,z:0},al:0,cou:0,first:1};
 for(let i=0;i<90;i++)bombolla(I.x+(random()-.5)*26,I.y+(random()-.5)*26,SUP-random()*40,1+random()*2.6,-10-random()*30);document.body.classList.add('sota');const z=alMon(COF.x,COF.y,VX.H*.16);I.cof={x:z[0],y:z[1],z:z[2]};if(m.obert)I.obert=I.ob=1;mida();fosc(0);K.neteja();for(const r of[1,.6])K.cop(r,320*r)}
function tanca(){if(!I)return;I=null;document.body.classList.remove('sota');if(fons){fons.c.remove();fons.gl.getExtension('WEBGL_lose_context')?.loseContext();fons=null}K.neteja()}
function mida(){const c=fons.c,d=min(devicePixelRatio||1,K.tactil()?1.4:1.6),w=round(innerWidth*d*(I.q||1)),h=round(innerHeight*d*(I.q||1));if(c.width!=w||c.height!=h){c.width=w;c.height=h}}
const bombolla=(x,y,z,r,vz=0)=>{if(I.bom.length<420)I.bom.push({x,y,z,r,vz,f:random()*6})};
// Torna a la barca
function emergeix(){const m=missio(),te=I.te,sense=I.aire<=0;fosc(1);I.f='surt';I.t=0;setTimeout(()=>{if(!I)return;tanca();fosc(0);if(!dalt())return;b.f='va';b.t=0;b.v=0;K.ona(b,40);K.esquitx(costat(15),30,50);K.cop(.6,700);if(te&&m&&missio()==m){m.f=2;b.cofre=1;K.refes();K.desa();K.alegra(15);K.nota(523,659,784,1046);K.avis('El cofre ja és a la barca! Porta\'l al moll')}else K.avis(sense?"T'has quedat sense aire. A la barca hi ha una altra ampolla":'Pots tornar a baixar quan vulguis')},520)}
// Ajuda amb la profunditat, quan no es toca ni Puja ni Baixa: en entrar, baixa sola fins a prop del fons, i si es neda cap a una cosa, hi va a la seva alçada
function ajuda(v){if(I.cau){if(I.te||I.z<terra(I.x,I.y)+44)I.cau=0;else return-24}if(!v||I.T-(I.man??-9)<.9)return 0;const m=missio(),l=[];if(I.te)l.push([INI.x,INI.y,SUP-8,190]);else l.push([I.cof.x,I.cof.y,I.cof.z+9,150]);PECES.forEach(([x,y],i)=>{if(!m.or.includes(i))l.push([x,y,zPeca(x,y),110])});if(!teClau())l.push([...CLAU,zPeca(...CLAU)+2,110]);
 let o=null,b=1e9;for(const q of l){const d=hypot(q[0]-I.x,q[1]-I.y);if(d<q[3]&&d<b&&(d<14||abs(norm(atan2(q[1]-I.y,q[0]-I.x)-I.a))<.75)){b=d;o=q}}if(!o)return 0;let z=o[2];
 // El cofre és dins del casc: s'hi entra per dalt
 if(o[0]==I.cof.x&&!I.te&&b>17)z+=max(0,min(34,(b-17)*1.6));return clamp((z-I.z)*2.2/max(.7,b/max(v,20)*.8),-40,40)}
function pasFons(dt){const{P,IN}=K,m=missio();if(!m||!dalt()){tanca();fosc(0);b.f='va';b.t=0;return}
 P.x=b.x;P.y=b.y;P.v=0;P.vx=P.vy=0;const t0=I.T;I.T+=dt;I.t+=dt;b.t+=dt;const T=I.T,j=joc(),viu=I.f=='busca';let v=0,vz=0;
 // Moviment: endavant i cap als costats respecte de la càmera; amunt i avall amb els botons
 if(viu){if(j.m){const a=norm(I.ca-atan2(j.x,-j.y))/* en aquesta escena, la dreta de la pantalla és cap als angles petits */,g=norm(a-I.a);I.a=norm(I.a+clamp(g*4,-2.6,2.6)*dt);v=(I.te?44:52)*j.m*(abs(g)>1.6?.3:1)}vz=((IN.h||IN.up?1:0)-(IN.w||IN.dn?1:0))*40;
  if(IN.h||IN.up)I.vp=1;if(IN.w||IN.dn)I.vb=1;if(vz){I.man=T;I.cau=0}else vz=ajuda(j.m?v:0);
  if(I.z<SUP-14)I.aire-=dt;if(I.aire<=0){I.aire=0;I.f='ofega';I.t=0;K.avis('No et queda aire!');K.neteja()}else for(const q of[60,30,15])if(I.aire<=q&&I.aire+dt>q){K.avis(`Queden ${q} segons d'aire`);K.nota(880,660)}}
 else if(I.f=='entra'){vz=-30*exp(-I.t*.9);if(I.t>2.2){I.f='busca';I.cau=1;K.avis(K.mando?.()?'Joystick per nedar, R1 puja i L1 baixa':K.tactil()?'Joystick per nedar i, a la dreta, Puja i Baixa':'Fletxes per nedar, Espai puja i C baixa')}}
 else if(I.f=='ofega'){vz=46;if(I.z>SUP-16&&I.t>.6)return emergeix()}
 else if(I.f=='obre'){/* se situa davant del pany */const q=I.cof,X=q.x+13,Y=q.y,a=atan2(q.y-I.y,q.x-I.x),e=1-exp(-3*dt);I.a=norm(I.a+norm(a-I.a)*min(1,6*dt));I.x+=(X-I.x)*e;I.y+=(Y-I.y)*e;v=0;I.vx=I.vy=0;vz=(q.z+8.5-I.z)*2.2;I.ob=suau(.9,2.3,I.t);if(t0<9e9&&I.t-dt<1&&I.t>=1){K.cop(.5,180);K.cop(.3,90)}if(I.t-dt<1.9&&I.t>=1.9){K.nota(523,659,784,1046,1318);for(let i=0;i<26;i++)bombolla(q.x+(random()-.5)*14,q.y+(random()-.5)*14,q.z+8,.6+random()*1.6)}if(I.t>3.1){I.f='busca';I.obert=1;m.obert=1;K.desa();K.avis("Ple d'or! Lliga-hi el globus i emporta-te'l")}}
 const k=1-exp(-2.1*dt);I.vx+=(cos(I.a)*v-I.vx)*k;I.vy+=(sin(I.a)*v-I.vy)*k;I.vz+=(vz-I.vz)*(1-exp(-2.8*dt));let x=I.x+I.vx*dt,y=I.y+I.vy*dt,z=I.z+I.vz*dt;
 // Xocs: el casc (menys pel forat), el fons, la superfície i la vora
 if(I.f!='obre'){const[u,w,h]=alVaixell(x,y,z),q=u/VX.L;if(abs(q)<1&&h<VX.H*1.25&&h>-4){let t=0;for(let i=0;i<=10;i++)if(seccio(q,i/10)[1]<=h)t=i/10;const s=w>0?1:-1,Y=seccio(q,t)[0],e=abs(w)-Y;if(h<seccio(q,1)[1]&&abs(e)<8&&!(s>0&&q>-.17&&q<.29&&t>.25)){const[u0,w0]=alVaixell(I.x,I.y,I.z),f=abs(w0)>seccio(clamp(u0/VX.L,-1,1),t)[0]?1:-1,r=alMon(u,s*max(0,Y+f*8),h);x=r[0];y=r[1];z=max(z,r[2]);/* topa amb el casc: hi passa per sobre, si no es prem Baixa */if(viu&&j.m&&!IN.w&&!IN.dn&&I.vz<34)I.vz+=150*dt,I.man=T}}}
 {const r=hypot(x,y);if(r>BAR.R){x*=BAR.R/r;y*=BAR.R/r;if(T>(I.av||0)){I.av=T+6;K.avis('El derelicte és cap a l\'altra banda: segueix la fletxa')}}}const zt=terra(x,y)+8;if(z<zt){z=zt;I.vz=max(0,I.vz)}if(z>SUP-7){z=SUP-7;I.vz=min(0,I.vz)}I.x=x;I.y=y;I.z=z;
 const vh=hypot(I.vx,I.vy),va=hypot(vh,I.vz);I.mi=lerp(I.mi||0,I.f=='obre'?1:0,1-exp(-5*dt));I.pit+=(clamp(atan2(I.vz,max(vh,16)),-1.1,1.1)-I.pit)*(1-exp(-3*dt));I.nk=lerp(I.nk||0,min(1,va/42),1-exp(-3*dt));I.ph+=dt*(2.2+4.6*I.nk);
 // Respira: inspira, i en treure l'aire surten bombolles
 if((I.al-=dt)<0){I.al=I.nk>.5?2.7:3.4;I.buf=.9;K.crit(.05,.9,1500)}if(I.buf>0){if((I.buf-=dt)<.75&&random()<dt*34){const c=cap();bombolla(c[0],c[1],c[2],.5+random()*1.3)}if(I.buf<.7&&I.buf+dt>=.7)K.cop(.22,420)}
 I.bom=I.bom.filter(o=>{o.vz+=(26+o.r*5-o.vz)*min(1,3*dt);o.z+=o.vz*dt;o.x+=sin(T*5+o.f)*5*dt;o.y+=cos(T*4+o.f)*5*dt;o.r*=1+.12*dt;return o.z<SUP});
 // Peces d'or escampades
 PECES.forEach(([X,Y],i)=>{if(m.or.includes(i))return;if(hypot(X-x,Y-y)<17&&abs(zPeca(X,Y)-z)<22){m.or.push(i);K.desa();K.nota(988,1318);for(let k=0;k<10;k++)bombolla(X+(random()-.5)*6,Y+(random()-.5)*6,zPeca(X,Y),.4+random());K.avis(m.or.length==PECES.length?`Les ${PECES.length} monedes d'or! + ${K.euros(m.peca)}`:`Una moneda d'or! + ${K.euros(m.peca)} (${m.or.length} de ${PECES.length})`)}});
 if(!teClau()&&hypot(CLAU[0]-x,CLAU[1]-y)<18&&abs(zPeca(...CLAU)-z)<24){m.clau=1;K.desa();K.nota(784,988,1175,1568);for(let k=0;k<24;k++)bombolla(CLAU[0]+(random()-.5)*10,CLAU[1]+(random()-.5)*10,zPeca(...CLAU),.5+random()*1.4);K.avis("La clau d'or de Sant Pere!")}
 // Meduses
 I.cou=max(0,I.cou-dt);for(const o of I.V.meduses){o.t+=dt;o.z0??=o.z;o.z=o.z0+sin(o.t*.5+o.f)*9;o.X=o.x+sin(o.t*.17+o.f)*26;o.Y=o.y+cos(o.t*.13+o.f)*26;if(viu&&I.cou<=0&&hypot(o.X-x,o.Y-y,o.z-z)<12){I.cou=2.6;I.aire=max(4,I.aire-14);const e=atan2(y-o.Y,x-o.X);I.vx+=cos(e)*60;I.vy+=sin(e)*60;K.crit(.3,.5,1200);K.sotrac(5);K.avis('Una medusa! Amb l\'ensurt has gastat aire')}}
 // El cofre penja del globus i et segueix
 if(I.te){const q=I.cof,w=dret()?11:16,X=x+cos(I.a)*5-sin(I.a)*w,Y=y+sin(I.a)*5+cos(I.a)*w,e=1-exp(-7*dt);q.x+=(X-q.x)*e;q.y+=(Y-q.y)*e;q.z+=(max(z-11,terreny(q.x,q.y)+1)-q.z)*e;if(I.z>SUP-20&&hypot(x-INI.x,y-INI.y)<80&&viu)return emergeix()}
 // Càmera: darrere i una mica amunt
 I.ca=norm(I.ca+norm(I.a-I.ca)*(1-exp(-(I.f=='obre'?.4:1.5)*dt*(viu&&!j.m?.35:1))));{const D=I.te?56:44,p=I.pit*.55,e=1-exp(-5*dt),A=I.ca,o=I.f=='obre',g=dret()?1.45:1,X=o?I.cof.x+6*g+13-I.t*2.4:x-cos(A)*D*cos(p),Y=o?I.cof.y-15*g+I.t*1.6:y-sin(A)*D*cos(p);let Z=o?I.cof.z+30*g-I.t*1.6:z+13-sin(p)*D*.8;Z=clamp(Z,terreny(X,Y)+7,SUP-4);if(I.first){I.cx=X;I.cy=Y;I.cz=Z;I.first=0}I.cx+=(X-I.cx)*e;I.cy+=(Y-I.cy)*e;I.cz+=(Z-I.cz)*e}
 for(const B of I.V.bancs)for(const o of B.p){const q=peix(B,o,T),d=hypot(q[0]-x,q[1]-y,q[2]-z),f=d<46?(46-d)*1.5:0,e=1-exp(-(f?5:.8)*dt);o.dx+=((q[0]-x)/(d||1)*f-o.dx)*e;o.dy+=((q[1]-y)/(d||1)*f-o.dy)*e}}
const dret=()=>innerHeight>innerWidth;// mòbil dret
const peix=(B,o,T)=>{const g=T*B.v+B.i*2,X=B.c[0]+cos(g)*B.r,Y=B.c[1]+sin(g)*B.r*.8,h=g+(B.v>0?PI/2:-PI/2),c=cos(h),s=sin(h),u=o.u+sin(T*.6+o.f)*5,v=o.v+cos(T*.5+o.f)*4;const x=X+c*u-s*v+o.dx,y=Y+s*u+c*v+o.dy;return[x,y,max(terreny(x,y)+6,B.z+o.w+sin(T*.4+o.f)*3),h+sin(T*.7+o.f)*.16]};
// El cap, per saber d'on surten les bombolles
const cap=()=>{const c=cos(I.pit*.8);return[I.x+cos(I.a)*8*c,I.y+sin(I.a)*8*c,I.z+7*sin(I.pit)+3]};
const aCofre=()=>hypot(I.cof.x-I.x,I.cof.y-I.y,I.cof.z+6-I.z);
function accionsFons(A){if(I.f!='busca')return;if(!I.te&&aCofre()<34)A.push(I.obert?['Agafar el tresor',()=>{I.te=1;I.f='busca';K.cop(.5,500);K.nota(660,880,1320);for(let i=0;i<20;i++)bombolla(I.cof.x+(random()-.5)*8,I.cof.y+(random()-.5)*8,I.cof.z+14,.8+random()*1.8);K.avis('El globus aixeca el cofre. Amunt, cap a la barca!')}]:['Obrir el cofre',()=>{I.f='obre';I.t=0;K.neteja()}]);
 else if(I.z>SUP-24&&hypot(I.x-INI.x,I.y-INI.y)<80&&I.T>4)A.push(['Pujar a la barca',emergeix])}

/* --- Pintar --- */
const mul=(a,c)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*c[i*4+k];o[i*4+j]=s}return o};
function camera(ex,ey,ez,tx,ty,tz,f,as){let z=[ex-tx,ey-ty,ez-tz],l=hypot(...z);z=z.map(v=>v/l);let x=[-z[1],z[0],0];l=hypot(...x)||1;x=x.map(v=>v/l);const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]],d=(u)=>-(u[0]*ex+u[1]*ey+u[2]*ez),V=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,d(x),d(y),d(z),1],n=2,F=1600,t=1/Math.tan(f/2),Pm=[t/as,0,0,0,0,t,0,0,0,0,(F+n)/(n-F),-1,0,0,2*F*n/(n-F),0];
 // Inversa de la vista-projecció, per saber cap on mira cada píxel del fons
 const R=(px,py)=>[0,1,2].map(i=>-z[i]+x[i]*px*as/t+y[i]*py/t);const iv=new Float32Array(16);const c=R(0,0),a=R(1,0).map((v,i)=>v-c[i]),e=R(0,1).map((v,i)=>v-c[i]);iv.set([...a,0,...e,0,0,0,0,0,c[0]+ex,c[1]+ey,c[2]+ez,1]);return{VP:mul(Pm,V),IV:iv}}
let tP=0,lent=0;
function pinta(){if(!I||!fons)return;const E=fons,gl=E.gl;if(gl.isContextLost()){I.f=='surt'||emergeix();return}const ara=performance.now(),dms=ara-tP;tP=ara;if(dms<250){lent=lerp(lent,dms,.04);if(lent>30&&(I.q||1)>.6&&I.T>3){I.q=(I.q||1)-.15;lent=18}}mida();
 const{c}=E,W=c.width,H=c.height,as=W/H,T=I.T,m=missio(),sol=[.36,.2,.91],f=as<1?1.22:1.02,la=16*(1-(I.mi||0)),tx=lerp(I.x,I.cof.x,.6*(I.mi||0))+cos(I.a)*la,ty=lerp(I.y,I.cof.y,.6*(I.mi||0))+sin(I.a)*la,tz=I.z+(3+I.pit*9)*(1-(I.mi||0))-3*(I.mi||0),s=I.cou>2?(I.cou-2)*4:0,{VP,IV}=camera(I.cx+sin(T*50)*s,I.cy,I.cz+cos(T*43)*s,tx,ty,tz,f,as);
 const U=h=>{gl.useProgram(h.p);const u=(k,...v)=>h[k]&&gl['uniform'+v.length+'f'](h[k],...v);h.uVP&&gl.uniformMatrix4fv(h.uVP,false,VP);h.uIV&&gl.uniformMatrix4fv(h.uIV,false,IV);u('uCam',I.cx,I.cy,I.cz);u('uLot',I.x+cos(I.a)*14,I.y+sin(I.a)*14,I.z+6);u('uT',T%600);u('uC',I.cx,I.cy,1,1);u('uSol',...sol);u('uSolC',1.15,1.35,1.3);u('uCel',.30,.52,.58);u('uTer',.12,.24,.26);u('uPx',H/2/Math.tan(f/2));return h};
 // El que es mou
 const p=E.posa,L=E.lots;for(const B of I.V.bancs)for(const o of B.p){const q=peix(B,o,T);p(B.k,mat(q[0],q[1],q[2],q[3],0,0,B.s),[1,1,1],10+o.f)}{const g=T*.09;p('anfos',mat(70+cos(g)*34,-44+sin(g)*18,20+sin(g*3)*3,g+PI/2,0,0,2.6),[1,1,1],11)}
 for(const o of I.V.meduses)p('medusa',mat(o.X??o.x,o.Y??o.y,o.z,o.f,0,sin(o.t*.3+o.f)*.2,1),[1,1,1],40+o.f);
 PECES.forEach(([x,y],i)=>{if(!m?.or.includes(i))p('moneda',mat(x,y,zPeca(x,y)-2+sin(T*1.6+i)*.5,T*1.5+i,0,0,MIDAP.moneda),[1,1,1],30)});if(!teClau())p('clau',mat(CLAU[0],CLAU[1],zPeca(...CLAU)-3+sin(T*1.3)*.6,T*.9,0,0,MIDAP.clau),[1,1,1],30);
 {const q=I.cof,r=I.te?0:VX.tomb,a=I.te?I.a:PI/2*0+.12,z=q.z;p('cofre',mat(q.x,q.y,z,a,0,r,COF.s),undefined,0);const o=I.te?.12:I.ob*1.9,hx=-6.8,hz=9,C=mat(q.x,q.y,z,a,0,r,COF.s),V=(x,y,z)=>[C[0]*x+C[1]*y+C[2]*z+C[3],C[4]*x+C[5]*y+C[6]*z+C[7],C[8]*x+C[9]*y+C[10]*z+C[11]],h=V(hx,0,hz);p('tapa',mat(...h,a,o,r,COF.s),undefined,0);if(I.ob>.02||I.te)p('or',C,undefined,30);if(I.te)p('globus',mat(q.x,q.y,z+12.5,a,sin(T*1.3)*.06,cos(T*1.1)*.06,.66),undefined,0)}
 // La submarinista
 const B=E.PER,o=I.pers,Z=40,MI=17.5/24*.97;Object.assign(o,{x:I.x,y:I.y,a:I.a,pit:I.pit,nk:I.nk,ph:I.ph,te:I.te,fa:I.f=='obre'?'cofre':'bussa',aig:{f:I.f=='obre'?'fa_cofre':'fa_bussa',t:9}});B.nou(T+10);B.posa(o,{roba:'#33424f',pan:'#33424f',pell:'#ffd0a4',cab:'#2e2624',mena:'prota',z:I.z+Z*MI});B.puja();
 {const d=B.ossos(),os=(i,k,q)=>{const r=Array.from(d.subarray(i*12,i*12+12));r[3]+=I.x;r[7]+=I.y;r[11]+=.1+I.z+Z*MI;if(q){for(const e of[0,4,8])r[e+3]+=r[e]*q[0]+r[e+1]*q[1]+r[e+2]*q[2]}p(k,r,undefined,70)};os(1,'equip');os(2,'cara');os(11,'aleta',[0,-1.35,0]);os(12,'aleta',[0,1.35,0])}
 gl.viewport(0,0,W,H);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.clear(gl.DEPTH_BUFFER_BIT);
 U(E.pM);for(const k in L){const l=L[k];if(l.d.length)E.puja(k);else if(DIN.has(k))l.k=0;if(!l.k||k=='medusa')continue;gl.bindVertexArray(l.va);gl.drawArraysInstanced(gl.TRIANGLES,0,l.n,l.k)}gl.bindVertexArray(null);
 U(B.pG);B.pinta(B.pG,h=>U(h));
 U(E.pF);gl.bindVertexArray(E.buit);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);U(E.pM);if(L.medusa.k){gl.bindVertexArray(L.medusa.va);gl.drawArraysInstanced(gl.TRIANGLES,0,L.medusa.n,L.medusa.k)}
 // Rajos de sol, bombolles, partícules i lluïssors
 gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);{const v=[],rx=-sin(I.ca),ry=cos(I.ca);for(let i=0;i<16;i++){const X=floor(I.cx/150)*150+(azar(i,51)-.5)*620,Y=floor(I.cy/150)*150+(azar(i,52)-.5)*620,w=9+azar(i,53)*24,A=.10*max(0,sin(T*(.25+azar(i,54)*.3)+i*2))*suau(40,120,hypot(X-I.cx,Y-I.cy)),h=SUP/sol[2],P0=[X,Y,SUP],P1=[X-sol[0]*h,Y-sol[1]*h,0],q=(P,s,a)=>[P[0]+rx*w*s,P[1]+ry*w*s,P[2],1,s,A,a,0];if(A>.004)v.push(...q(P0,-1,1),...q(P0,1,1),...q(P1,1,.05),...q(P0,-1,1),...q(P1,1,.05),...q(P1,-1,.05))}if(v.length){const l=E.punts[0];gl.bindVertexArray(l.va);gl.bindBuffer(gl.ARRAY_BUFFER,l.vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);U(E.pR);gl.drawArrays(gl.TRIANGLES,0,v.length/8)}}
 {const v=[];for(let i=0;i<150;i++){const S=170,X=((azar(i,61)*S+T*1.2-I.cx)%S+S)%S-S/2+I.cx,Y=((azar(i,62)*S-I.cy)%S+S)%S-S/2+I.cy,z=((azar(i,63)*S-T*1.5-I.cz)%S+S)%S-S/2+I.cz;if(z<SUP)v.push(X,Y,z,.5,.65,.8,.78,1.22)}
  for(const q of I.bom)v.push(q.x,q.y,q.z,q.r,.72,.93,.98,.6);
  const lluny=(x,y,z)=>hypot(x-I.cx,y-I.cy,z-I.cz),vt=[],llu=(x,y,z,s,k,f=.0035)=>{const d=lluny(x,y,z),q=.95*k*exp(-d*f);v.push(x,y,z,s*k,1,.82,.35,2+q);/* els de les monedes i la clau, de lluny, es veuen una mica a través de l'herba i de les roques */if(f<.003&&d>70)vt.push(x,y,z,s*k,1,.82,.35,2+q*.5*suau(70,110,d))};PECES.forEach(([x,y],i)=>{if(!m?.or.includes(i)){const z=zPeca(x,y)-1.4;llu(x,y,z,llum(lluny(x,y,z),.11,5,26),.42+.58*max(0,sin(T*2.4+i*2))**4,.0022)}});if(!teClau()){const z=zPeca(...CLAU)+.6,d=lluny(CLAU[0],CLAU[1],z);llu(CLAU[0],CLAU[1],z,llum(d,.15,8,34),.3+.7*sin(T*2)**4,.0022);v.push(CLAU[0],CLAU[1],z,llum(d,.12,7,28),1,.86,.45,1.12)}const q=I.cof;if(!I.te&&!I.obert)llu(q.x,q.y,q.z+9,17,.3+.7*max(0,sin(T*1.7))**2);
  if(I.ob>.1||I.te)for(let i=0;i<9;i++)llu(q.x+(azar(i,71)-.5)*6,q.y+(azar(i,72)-.5)*9,q.z+6+azar(i,73)*2.4,5.5,I.ob?max(0,sin(T*(2+azar(i,74)*2)+i*2.1))**4:0);if(I.ob>.05&&!I.te)v.push(q.x,q.y,q.z+8,24*I.ob,1,.72,.25,1.16*1);
  const l=E.punts[1];gl.bindVertexArray(l.va);gl.bindBuffer(gl.ARRAY_BUFFER,l.vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);U(E.pB);gl.drawArrays(gl.POINTS,0,v.length/8);if(vt.length){gl.disable(gl.DEPTH_TEST);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vt),gl.DYNAMIC_DRAW);gl.drawArrays(gl.POINTS,0,vt.length/8);gl.enable(gl.DEPTH_TEST)}}gl.bindVertexArray(null);gl.depthMask(true);gl.disable(gl.BLEND)}
const DIN=new Set(['sard','salpa','casta','anfos','medusa','moneda','clau','cofre','tapa','or','globus','equip','cara','aleta']);

/* --- Marcador --- */
function hud($){if(!el){el=document.createElement('div');el.id='bush';el.hidden=true;el.innerHTML='<div class="xip" id="busi"><svg viewBox="-20 -20 40 40" aria-hidden="true"><path d="M0 14V-9M-8-2 0-14 8-2" fill="none" stroke="#ffd34d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><div><b></b><span class="barra"><i></i></span></div><small></small></div><div class="xip" id="busm"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffce48" stroke="#a86a10" stroke-width="2"/><path d="M12 7v10M9 10h6" stroke="#a86a10" stroke-width="2.4"/></svg><b></b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10.500 9.500l10 10-1.500 1.500-1.500-1.500-2 2-2-2 2-2-6.500-6.500z" fill="#ffce48"/></svg></div><div id="busb"><div id="buse" aria-hidden="true"><span>0 m</span><i class="ob"></i><i class="jo"></i></div>'+[['Puja','M12 5 3 18h18z','Espai','R1'],['Baixa','M12 19 3 6h18z','C','L1']].map(([n,p,k,q])=>`<button class="bt" aria-label="${n}"><svg viewBox="0 0 24 24" fill="currentColor"><path d="${p}"/></svg><span>${n}</span><kbd data-m="${q}">${k}</kbd></button>`).join('')+'</div>';$('#hud').append(el);
  const e=document.createElement('style');e.textContent='#bush[hidden]{display:none}#busi{position:absolute;left:50%;top:12px;transform:translateX(-50%);display:flex;gap:10px;align-items:center;white-space:nowrap}#busi svg{width:36px;height:36px;flex:none}#busi b{display:block;font-size:1.1rem;line-height:1.15;margin-bottom:4px;font-variant-numeric:tabular-nums}#busi .barra{display:block;width:112px}#busi .barra i{background:linear-gradient(90deg,#5ec8ff,#c9f0ff)}#busi.poc .barra i{background:#ff5a36}#busi.poc b{color:#ff9d80}#busi small{font-size:1rem}#busm{position:absolute;left:50%;top:66px;transform:translateX(-50%);display:flex;gap:7px;align-items:center;font-variant-numeric:tabular-nums}#busm svg{width:22px;height:22px;flex:none}#busm svg:last-child{opacity:.28;margin-left:6px}#busm.clau svg:last-child{opacity:1}#busb{position:absolute;right:16px;bottom:22px;display:grid;grid-template-columns:auto auto;gap:10px}#busb .bt{width:calc(var(--t,1)*78px);height:calc(var(--t,1)*76px);align-content:center;gap:1px;font-size:1rem;line-height:1.1}#busb .bt svg{width:26px;height:26px}#busb kbd{display:none;margin:0}#buse{grid-row:1/3;width:12px;position:relative;border-radius:7px;border:2px solid #ffffffb0;background:linear-gradient(#7fe3f2,#0c5f82 45%,#04263a)}#buse i{position:absolute;left:50%;transform:translate(-50%,-50%);border-radius:50%}#buse .jo{width:20px;height:20px;background:#fff;border:3px solid #ff5a36}#buse .ob{width:14px;height:14px;background:#ffce48;border:2px solid #7a4a00;border-radius:3px}#buse span{position:absolute;right:20px;transform:translateY(-50%);white-space:nowrap;font-weight:700;font-size:1rem;line-height:1.3;color:#fff;background:#0d131dc8;border-radius:6px;padding:0 6px}#busb .bt.crida{animation:buscr .7s ease-in-out infinite alternate}@keyframes buscr{to{border-color:#ffce48;box-shadow:0 0 0 5px #ffce4866}}@media(prefers-reduced-motion:reduce){#busb .bt.crida{animation:none;border-color:#ffce48}}body:not(.tactil) #busb,body.mando #busb{bottom:auto;top:50%;transform:translateY(-50%)}body:not(.tactil) #busb .bt,body.mando #busb .bt{width:84px;height:86px}body:not(.tactil) #busb kbd,body.mando #busb kbd{display:inline-block;font-size:.95rem}body.sota #mini,body.sota #btel,body.sota #car,body.sota #ale,body.sota #fel,body.sota #zn{display:none}body.sota.tactil #acc{right:calc(var(--t,1)*78px + 30px);bottom:34px}@media(orientation:portrait){body.tactil #busi{top:122px}body.tactil #busm{top:174px}body.sota.tactil #avis{top:222px!important}body.sota.tactil #acc{right:16px;bottom:calc(var(--t,1)*152px + 48px)}}';document.head.append(e);
  el.querySelectorAll('.bt').forEach((q,i)=>{const k=i?'dn':'up',f=v=>e=>{e.preventDefault();K.IN[k]=v;q.classList.toggle('on',!!v)};q.onpointerdown=e=>{try{q.setPointerCapture(e.pointerId)}catch{}f(1)(e)};q.onpointerup=q.onpointercancel=q.onlostpointercapture=f(0)})}
 el.hidden=!I;if(!I||I.f=='surt')return;const o=I.te||I.aire<25?INI:I.cof,a=norm(I.ca-atan2(o.y-I.y,o.x-I.x)),d=hypot(o.x-I.x,o.y-I.y)/10,q=$('#busi'),t=floor(I.aire);q.querySelector('svg').style.transform=`rotate(${round(a*180/PI)}deg)`;q.classList.toggle('poc',t<30);
 const x=(e,v)=>{if(e.textContent!=v)e.textContent=v};x(q.querySelector('b'),`Aire ${floor(t/60)}:${String(t%60).padStart(2,'0')}`);q.querySelector('i').style.width=I.aire/BAR.aire*100+'%';x(q.querySelector('small'),`${o==INI?'Barca':'Cofre'} a ${round(d)} m`);
 const m=missio(),M=$('#busm'),n=m?.or.length||0;x(M.querySelector('b'),`${n} de ${PECES.length}`);M.classList.toggle('clau',teClau());M.setAttribute('aria-label',`${n} monedes d'or de ${PECES.length}${teClau()?' i la clau de Sant Pere':''}`);
 // La sonda de fondària: on és ella (blanc) i on és el que busca (groc)
 const E=$('#buse'),zo=o==INI?SUP-7:I.cof.z+9,y=z=>clamp((SUP-z)/SUP,.03,.97)*100+'%',s=E.firstChild;s.style.top=E.querySelector('.jo').style.top=y(I.z);E.querySelector('.ob').style.top=y(zo);x(s,`${round((SUP-I.z)/10)} m`);
 const B=el.querySelectorAll('#busb .bt'),dz=zo-I.z,c=I.f=='busca'&&d<12&&abs(dz)>24;B[0].classList.toggle('crida',c&&dz>0);B[1].classList.toggle('crida',c&&dz<0);B[0].classList.toggle('on',!!(K.IN.h||K.IN.up));B[1].classList.toggle('on',!!(K.IN.w||K.IN.dn));for(const b of B){const k=b.querySelector('kbd');k.t??=k.textContent;x(k,K.mando?.()?k.dataset.m:k.t)}q.setAttribute('aria-label',`${o==INI?'Barca':'Cofre'} a ${round(d)} metres`)}
return{meva,CLAU,CUES,espera,ruta,cami,lliga,pas,surt,text,accions,hud,pinta,pinta3D,pinta2D,dalt,sota,duu,tria,puja,amarra,submergeix,obre,emergeix,mapa,MOLL,ANT,BOTIGA,figures,xerres,BAR,RZ,PECES,COF,INI,SUP,terra,get b(){return b},get I(){return I},get E(){return fons}}})();
