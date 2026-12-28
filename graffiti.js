/* El graffiti de la corba de Bob Marley: el dibuix de la paret i el quadre on es pinta.
   GRAFFITI.pinta(g,estat) dibuixa la paret sencera (W × H) en un llenç. El fan servir el quadre i mon3d.js, que en fa la textura del mur.
   estat: '' o res = descolorit i guixat · 1 = acabat de repintar · text de NC × NF zeros i uns = quines caselles ja s'han repintat
   const Q=QuadreGraffiti(K): Q.obre(estat), Q.pas(dt,x,y) i Q.tanca(). La missió és a missions.js ("El graffiti de Bob Marley"). */
const GRAFFITI=(()=>{
'use strict';
const W=1024,H=256,NC=24,NF=6,{random,floor,min,max,sin,abs}=Math;
const llenc=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
// Sempre la mateixa paret: soroll amb llavor
const atzar=s=>()=>{let t=s=s+0x6D2B79F5|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
// Les lletres del mural de debò, resseguides de la foto: contorn i forats, en una quadrícula de 1000 × 250. rodo: cantonades arrodonides
const LL=[
 {rodo:1,p:[[[3,70],[30,25],[70,8],[110,14],[125,50],[126,95],[137,135],[122,190],[95,241],[22,244],[22,212],[30,182],[42,172],[42,102],[28,128],[12,138],[3,95]],[[72,76],[82,76],[82,96],[74,100]],[[76,140],[85,138],[84,160],[75,166]]]},
 {rodo:1,p:[[[124,55],[150,12],[186,28],[194,80],[198,150],[191,215],[165,236],[140,222],[126,190],[130,140]],[[160,76],[170,76],[173,130],[161,132]]]},
 {rodo:1,p:[[[193,50],[218,14],[265,8],[286,50],[280,92],[296,112],[297,160],[276,236],[196,243],[192,210],[198,90]],[[227,74],[241,70],[241,90],[229,98]],[[232,132],[250,122],[243,164]]]},
 {p:[[[288,35],[322,3],[346,118],[358,3],[396,8],[402,40],[402,120],[416,195],[384,239],[373,215],[368,92],[360,183],[342,185],[318,92],[318,150],[334,235],[298,241],[292,200],[298,130]]]},
 {p:[[[404,35],[435,8],[471,8],[468,150],[453,148],[450,210],[424,236],[415,190],[408,110]],[[432,52],[443,45],[443,98],[432,102]],[[433,149],[446,147],[437,196],[430,192]]]},
 {p:[[[468,50],[500,5],[545,8],[561,45],[546,105],[576,150],[607,190],[582,226],[530,152],[541,215],[526,241],[475,243],[460,190],[463,110]],[[505,65],[521,60],[525,92],[512,109]]]},
 {p:[[[564,30],[598,6],[600,150],[613,188],[612,206],[592,239],[576,226],[597,195],[575,148],[570,90]]]},
 {p:[[[603,22],[650,3],[698,3],[697,45],[656,64],[656,90],[669,88],[664,130],[648,140],[645,166],[697,132],[697,200],[620,241],[611,208],[626,180],[630,128],[608,144],[606,112],[622,84],[606,90]]]},
 {p:[[[700,5],[722,5],[750,105],[756,5],[790,3],[782,60],[780,130],[793,225],[775,245],[759,235],[750,152],[745,200],[730,236],[704,230],[699,130],[712,75]]]}];
// La quadrícula de la foto, amb lloc a l'esquerra per al pergamí, en un llenç de W × H
const K0=1024/1096,posa=g=>{g.save();g.scale(K0,H/250);g.translate(94,0)};
const camins=LL.map(l=>{const c=new Path2D();for(const q of l.p){const n=q.length,m=i=>[(q[i%n][0]+q[(i+1)%n][0])/2,(q[i%n][1]+q[(i+1)%n][1])/2];if(l.rodo){c.moveTo(...m(0));for(let i=1;i<=n;i++)c.quadraticCurveTo(...q[i%n],...m(i))}else q.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath()}return c});
function paret(g){const r=atzar(9);g.fillStyle='#b9b09c';g.fillRect(0,0,W,H);for(let i=0;i<900;i++){g.fillStyle=r()<.5?'rgba(70,60,44,.05)':'rgba(255,250,235,.07)';g.beginPath();g.ellipse(r()*W,r()*H,8+r()*46,5+r()*22,r()*3,0,7);g.fill()}
 // Regalims i humitat de baix
 for(let i=0;i<34;i++){const x=r()*W,l=40+r()*150,q=g.createLinearGradient(0,0,0,l);q.addColorStop(0,'rgba(50,46,38,.28)');q.addColorStop(1,'rgba(50,46,38,0)');g.fillStyle=q;g.fillRect(x,0,2+r()*7,l)}
 const q=g.createLinearGradient(0,H-46,0,H);q.addColorStop(0,'rgba(74,84,48,0)');q.addColorStop(1,'rgba(74,84,48,.55)');g.fillStyle=q;g.fillRect(0,H-46,W,46);esquerdes(g,.35)}
// Esquerdes de la pedra: polígons irregulars per tota la paret
function esquerdes(g,a){const r=atzar(77),N=22,M=6,P=[];for(let j=0;j<=M;j++)for(let i=0;i<=N;i++)P.push([(i+(j%2)*.5+(r()-.5)*.7)*W/N,(j+(r()-.5)*.6)*H/M]);g.strokeStyle=`rgba(34,28,22,${a})`;g.lineWidth=1.6;g.beginPath();const l=(p,q)=>{if(!p||!q)return;g.moveTo(...p);g.lineTo((p[0]+q[0])/2+(r()-.5)*10,(p[1]+q[1])/2+(r()-.5)*10);g.lineTo(...q)};
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const k=j*(N+1)+i;if((i+j)%2&&i<N)l(P[k],P[k+1]);if(j<M){l(P[k],P[k+N+1]);if(r()<.2)l(P[k],P[k+N+2])}}g.stroke()}
// Banda de color amb la vora de sota irregular, com feta amb esprai
const banda=(g,c,y0,y1,s,x0=-100,x1=1010)=>{const r=atzar(s);g.fillStyle=c;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y0);for(let x=x1;x>=x0;x-=9)g.lineTo(x,y1+(r()-.5)*11);g.fill()};
// El mural: cel blau i terra verdosa, les lletres verdes, grogues i taronja amb ombra negra, el pergamí de «Songs of Freedom» i la dedicatòria dels 25 anys
function mural(g){posa(g);g.lineCap=g.lineJoin='round';const r=atzar(21);banda(g,'#b3bb4e',0,251,1);banda(g,'#8ea8e2',0,158,2);for(let i=0;i<70;i++){g.fillStyle=r()<.5?'rgba(255,255,255,.10)':'rgba(60,80,150,.08)';g.beginPath();g.ellipse(r()*1090-94,r()*150,10+r()*40,5+r()*14,r()*3,0,7);g.fill()}
 for(const c of camins){g.fillStyle=g.strokeStyle='#14130f';g.lineWidth=7;for(const d of[8,5,2]){g.save();g.translate(d,d*.7);g.fill(c,'evenodd');g.stroke(c);g.restore()}g.save();g.clip(c,'evenodd');banda(g,'#ef7834',0,252,3);banda(g,'#f7c650',0,142,4);banda(g,'#2f9560',0,82,5);
  for(let i=0;i<260;i++){g.fillStyle=['rgba(255,255,255,.10)','rgba(0,0,0,.06)'][i%2];g.beginPath();g.arc(r()*1000,r()*250,1+r()*7,0,7);g.fill()}g.restore();g.strokeStyle='#14130f';g.lineWidth=4.5;g.stroke(c);g.save();g.clip(c,'evenodd');g.translate(-3,2.4);g.strokeStyle='rgba(255,250,235,.55)';g.lineWidth=1.6;g.stroke(c);g.restore()}
 // La fulla de la Y
 g.fillStyle='#1f7a44';for(let i=-3;i<=3;i++){g.save();g.translate(718,200);g.rotate(i*.52);g.beginPath();g.moveTo(0,4);g.quadraticCurveTo(-6,-16+abs(i)*2,0,-(i?36-abs(i)*5:66));g.quadraticCurveTo(6,-16+abs(i)*2,0,4);g.fill();g.restore()}
 // Pergamí
 g.fillStyle='#d9d3c0';g.strokeStyle='#14130f';g.lineWidth=4;g.beginPath();g.moveTo(-82,62);g.quadraticCurveTo(-50,40,-18,18);g.quadraticCurveTo(-28,90,-8,160);g.quadraticCurveTo(-30,196,-72,226);g.quadraticCurveTo(-84,214,-70,176);g.quadraticCurveTo(-84,120,-82,62);g.fill();g.stroke();
 const t=(s,x,y,m,a)=>{g.save();g.translate(x,y);g.rotate(a);g.font=`italic 700 ${m}px "Comic Sans MS","Segoe Print","Barlow Condensed",sans-serif`;g.textAlign='center';g.fillStyle='#14130f';g.fillText(s,0,0);g.restore()};
 t('Songs',-50,92,24,-.35);t('of',-48,118,22,-.3);t('Freedom',-46,144,23,-.3);g.lineWidth=2.4;g.beginPath();g.arc(-58,194,9,0,7);g.moveTo(-58,185);g.lineTo(-58,203);g.moveTo(-58,194);g.lineTo(-65,200);g.moveTo(-58,194);g.lineTo(-51,200);g.stroke();
 t('25',832,72,34,-.1);t('ANIVERSARI',888,90,30,-.08);t('REVOLT',908,126,34,-.06);t('BOB MARLEY',900,164,30,-.08);g.restore();esquerdes(g,.5)}
let nou=null,vell=null;
function fes(){if(nou)return;nou=llenc();let g=nou.getContext('2d');paret(g);mural(g);
 vell=llenc();g=vell.getContext('2d');paret(g);const m=llenc(),k=m.getContext('2d'),r=atzar(33);mural(k);
 // Descolorit: s'ha escrostonat, el sol se n'ha menjat el color i hi han guixat a sobre
 k.globalCompositeOperation='destination-out';for(let i=0;i<620;i++){k.globalAlpha=.25+r()*.75;k.beginPath();k.ellipse(r()*W,r()*H,2+r()**3*34,2+r()**3*17,r()*3,0,7);k.fill()}
 g.globalAlpha=.5;g.filter='saturate(.5)';g.drawImage(m,0,0);g.filter='none';g.globalAlpha=1;g.lineCap='round';
 for(const[x,y,c,s]of[[150,150,'#2b2f38',1],[520,80,'#5b3a78',1.3],[800,170,'#2b2f38',1.1]]){g.strokeStyle=c;g.globalAlpha=.7;g.lineWidth=5;g.beginPath();g.moveTo(x,y);for(let i=1;i<10;i++)g.quadraticCurveTo(x+(i*15-8)*s,y+(i%2?-46:34)*s,x+i*15*s,y+sin(i*2)*12*s);g.stroke()}g.globalAlpha=1}
// Taca d'esprai: el pinzell que destapa el mural nou
const taca=(k,x,y,R)=>{const q=k.createRadialGradient(x,y,R*.45,x,y,R);q.addColorStop(0,'#000');q.addColorStop(1,'rgba(0,0,0,0)');k.fillStyle=q;k.fillRect(x-R,y-R,R*2,R*2)};
const CW=W/NC,CH=H/NF,R=46;
function mascara(k,e){for(let i=0;i<NC*NF;i++)if(e[i]=='1')taca(k,(i%NC+.5)*CW,(floor(i/NC)+.5)*CH,R)}
function compon(g,mk,tmp){const k=tmp.getContext('2d');k.globalCompositeOperation='copy';k.drawImage(mk,0,0);k.globalCompositeOperation='source-in';k.drawImage(nou,0,0);g.drawImage(vell,0,0);g.drawImage(tmp,0,0)}
function pinta(g,e){fes();if(e===1)return g.drawImage(nou,0,0);if(!e)return g.drawImage(vell,0,0);const m=llenc();mascara(m.getContext('2d'),e);compon(g,m,llenc())}
// On és la paret, en unitats del mapa: index.html en treu els murs i les bardisses que hi hauria al mateix lloc i els arbres que la taparien
const ARC=[[7471,15649],[7450,15630],[7434,15608],[7426,15581],[7427,15553],[7433,15526],[7446,15501]];
const prop=(x,y,m)=>ARC.some(([a,b],i)=>{if(!i)return false;const[c,d]=ARC[i-1],u=a-c,v=b-d,t=max(0,min(1,((x-c)*u+(y-d)*v)/(u*u+v*v)));return Math.hypot(x-c-u*t,y-d-v*t)<m});
const treuMurs=(l,dec)=>l.flatMap(r=>{const q=dec(r);if(!q.some((a,i)=>i&&prop((a[0]+q[i-1][0])/2,(a[1]+q[i-1][1])/2,26+Math.hypot(a[0]-q[i-1][0],a[1]-q[i-1][1])/2)))return[r];
 // Es parteix en trossos curts i se'n queden els de fora
 const p=[q[0]];q.forEach((a,i)=>{if(!i)return;const b=q[i-1],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/8);for(let k=1;k<=n;k++)p.push([b[0]+(a[0]-b[0])*k/n,b[1]+(a[1]-b[1])*k/n])});
 const o=[];let t=[];const tanca=()=>{if(t.length>1){let[x,y]=t[0];const k=[x,y];for(const[a,b]of t.slice(1)){k.push(a-x,b-y);x=a;y=b}o.push(k)}t=[]};for(const a of p)prop(a[0],a[1],26)?tanca():t.push(a);tanca();return o});
return{prop,treuMurs,W,H,NC,NF,CW,CH,R,pinta,taca,mascara,compon,llenc,fes}})();

/* El quadre: la paret de cara. El pot va sol, i amb el dit, el ratolí, les fletxes o el joystick es porta on es vol, que és més ràpid */
function QuadreGraffiti(K){
'use strict';
const{W,H,NC,NF,CW,CH}=GRAFFITI,{hypot,min,max,floor,random,sin}=Math,V={sol:300,ma:640,espera:.9};
const el=K.$('#graf'),cv=el.querySelector('canvas'),g=cv.getContext('2d'),barra=el.querySelector('i');cv.width=W;cv.height=H;
let e=null,mk=null,tmp=null,pot={x:0,y:0},dit=null,quiet=9,so=0;
const lloc=ev=>{const b=cv.getBoundingClientRect();return{x:(ev.clientX-b.left)/b.width*W,y:(ev.clientY-b.top)/b.height*H}};
cv.addEventListener('pointerdown',ev=>{if(!e)return;ev.preventDefault();cv.setPointerCapture(ev.pointerId);dit=lloc(ev)});
cv.addEventListener('pointermove',ev=>{if(dit)dit=lloc(ev)});for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,()=>{dit=null});
el.querySelector('button').onclick=()=>K.plega();
const seguent=()=>{const f0=max(0,min(NF-1,floor(pot.y/CH)));for(let k=0;k<NF;k++){const f=(f0+k)%NF;let m=-1,b=1e9;for(let c=0;c<NC;c++)if(e[f*NC+c]!='1'){const d=Math.abs((c+.5)*CW-pot.x);if(d<b){b=d;m=c}}if(m>=0)return{x:(m+.5)*CW,y:(f+.5)*CH}}return null};
function dib(){GRAFFITI.compon(g,mk,tmp);const{x,y}=pot,c=['#2f9560','#f7c650','#ef7834'][min(2,floor(y/H*3))];
 // Boira d'esprai i el pot
 for(let i=0;i<26;i++){g.globalAlpha=.5*random();g.fillStyle=c;g.beginPath();g.arc(x+(random()-.5)*62,y+(random()-.5)*62,1+random()*3,0,7);g.fill()}g.globalAlpha=1;
 g.save();g.translate(x+26,y+22);g.rotate(-.35);g.fillStyle='#15130f';g.fillRect(-15,-3,30,68);g.fillStyle=c;g.fillRect(-12,0,24,62);g.fillStyle='#fbf6e6';g.fillRect(-12,18,24,18);g.fillStyle='#d8dadc';g.fillRect(-8,-12,16,12);g.fillStyle='#15130f';g.fillRect(-5,-19,10,8);g.restore()}
return{obre(s){e=[...(s&&s.length==NC*NF?s:'0'.repeat(NC*NF))];GRAFFITI.fes();mk=GRAFFITI.llenc();tmp=GRAFFITI.llenc();GRAFFITI.mascara(mk.getContext('2d'),e);const p=e.indexOf('0');pot={x:(max(0,p)%NC+.5)*CW,y:(floor(max(0,p)/NC)+.5)*CH};dit=null;quiet=9;el.hidden=false;this.pas(0,0,0)},
 tanca(){el.hidden=true;e=dit=mk=tmp=null},
 // x, y: cap on porta el pot el teclat o el joystick (-1 a 1). Retorna {e: estat, k: part feta, x: on és el pot al llarg de la paret (0 a 1), y}
 pas(dt,x,y){if(!e)return null;const m=hypot(x,y);let vx=0,vy=0,o=null,v=V.ma;quiet+=dt;if(dit){o=dit;quiet=0}else if(m>.2){vx=x/max(1,m);vy=y/max(1,m);quiet=0}else if(quiet>V.espera){o=seguent();v=V.sol}
  if(o){const d=hypot(o.x-pot.x,o.y-pot.y),q=min(d,v*dt);if(d>0){vx=(o.x-pot.x)/d;vy=(o.y-pot.y)/d}pot.x+=vx*q;pot.y+=vy*q}else{pot.x+=vx*v*dt;pot.y+=vy*v*dt}pot.x=max(0,min(W,pot.x));pot.y=max(0,min(H,pot.y));
  if(dt){GRAFFITI.taca(mk.getContext('2d'),pot.x,pot.y,GRAFFITI.R);for(let i=0;i<NC*NF;i++)if(e[i]!='1'&&hypot((i%NC+.5)*CW-pot.x,(floor(i/NC)+.5)*CH-pot.y)<28)e[i]='1';if((so-=dt)<=0){so=.13;K.psst()}}
  const k=e.filter(c=>c=='1').length/e.length;barra.style.width=Math.round(k*100)+'%';if(k==1)mk.getContext('2d').fillRect(0,0,W,H);dib();return{e:e.join(''),k,x:pot.x/W,y:pot.y/H}}}}
