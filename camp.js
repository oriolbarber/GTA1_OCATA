/* El camp de futbol del costat oest del poble, a la vora de la carretera d'Alella: la grada, la barana, les banquetes i el partit que s'hi juga
   a la missió del maletí (missions.js en porta el fil; aquí hi ha el lloc, els jugadors i la càmera).
   index.html crida treuCasa i treuTanca en llegir el mapa, lliga(K) quan ja hi ha tot, i camera(), accions(A), figures() i xerres().
   mon3d.js crida pinta3D(g).

   Coordenades del camp: u al llarg (negatiu, cap al nord) i v a través (negatiu, cap a la grada, a l'est), des del centre. 8 unitats són un metre. */
const CAMP=(()=>{
'use strict';
const{sin,cos,hypot,atan2,PI,min,max,abs,floor,random,exp}=Math;
const X=5747,Y=13791,A=1.366,C=cos(A),S=sin(A),CL=800,CW=477,H=CL/2,B=CW/2;
const mon=(u,v)=>[X+u*C-v*S,Y+u*S+v*C],local=(x,y)=>[(x-X)*C+(y-Y)*S,(y-Y)*C-(x-X)*S];
const lerp=(a,b,t)=>a+(b-a)*t,lim=(v,a,b)=>v<a?a:v>b?b:v,suau=t=>(t=lim(t,0,1))*t*(3-2*t),lluny=(a,b)=>hypot(a.u-b.u,a.v-b.v),tria=l=>l[floor(random()*l.length)];
let K=null;

/* ---------- El lloc ---------- */
// La grada, en dues meitats amb el pas al mig: u on comença i on s'acaba. Cinc files de 9 unitats que pugen en allunyar-se del camp
const GRADA=[[-207,18],[82,307]],FILES=5,FV=-272,FD=9,alt=i=>3+i*4.2,PORTA={u:50,v:-352},LLOC={u:50,v:-268};
// Al mapa la grada és una casa amb teulada, i una tanca de xiprers la separava del camp: totes dues fora
const treuCasa=p=>{const q=p.map(a=>local(...a));return q.every(([u,v])=>u>-225&&u<325&&v>-330&&v<-255)};
const treuTanca=p=>{const q=p[0].map(a=>local(...a));return q.every(([u,v])=>abs(u)<500&&v<-205&&v>-360)};
// El dibuix de les tanques va a part, en línies (les mateixes coordenades codificades que a mapa.js): se'n treuen els trams que passen per la grada
const treuMurs=(l,dec)=>l.flatMap(r=>{const q=dec(r);if(!q.some(dinsG))return[r];const o=[];let t=[];const tanca=()=>{if(t.length>1){let[x,y]=t[0];const k=[x,y];for(const[a,b]of t.slice(1)){k.push(a-x,b-y);x=a;y=b}o.push(k)}t=[]};for(const a of q)dinsG(a)?tanca():t.push(a);tanca();return o}),dinsG=a=>{const[u,v]=local(...a);return abs(u)<440&&v<-205&&v>-350};
// Barana al voltant del camp. S'hi entra pel costat de la grada
const RU=H+24,RV=B+24,BARANA=[[-RU,-RV,18,-RV],[82,-RV,RU,-RV],[-RU,RV,RU,RV],[-RU,-RV,-RU,RV],[RU,-RV,RU,RV]],BANQ=[-78,170];
// Qui dona el maletí, vora el caixer de Maricel, i l'àrbitre, a l'entrada del camp
const HOME={nom:'El del maletí',x:0,y:0,a:0,v:0,ph:0,n:.62,roba:'#23262e',pan:'#1b1d24',pell:'#e0b48c',cab:'#1d1815',man:7.3,extres:{cap:['ulleres_s'],pit:['corbata'],ma:[null,'maleti']}};
const ARBITRE={nom:'Àrbitre',x:0,y:0,a:0,v:0,ph:0,vel:0,n:.71,roba:'#f2d21c',pan:'#15171c',pell:'#d9a27c',cab:'#4a3626',baix:6.1,man:2.7,extres:{pit:['xiulet']}};
[ARBITRE.x,ARBITRE.y]=mon(ARBITRE.u=PORTA.u,ARBITRE.v=PORTA.v);ARBITRE.a=ARBITRE.a0=A-PI/2;

/* ---------- Els jugadors ---------- */
// e: 0 el Masnou, de blanc i vermell, que ataca cap al nord (u negatiu); 1 els visitants, de blau. i: posició, 0 és el porter
const LLOC11=[[-49,0],[-31,-22],[-35,-8],[-35,8],[-31,22],[-13,-14],[-17,0],[-13,14],[8,-21],[13,0],[8,21]].map(([x,y])=>[x*8,y*7.4]);
const PELL=['#e5b48c','#d9a27c','#b97a56','#f0c4a0','#8a5a3a'],CAB=['#2a1c14','#17120f','#6b4426','#c69a55','#3a2a1e'];
let J=[],LIN=[],GENT=[],pil={u:0,v:0,z:0};
const seu=(e,i)=>{const s=e?1:-1,[x,y]=LLOC11[i];return[x*s,y*s]};
function fesGent(){if(J.length)return;
 for(const e of[0,1])for(let i=0;i<11;i++){const[u,v]=seu(e,i);J.push({e,i,u,v,tu:u,tv:v,vel:0,k:random()*6,x:0,y:0,a:0,n:.5+((e*11+i)*.381%1)*.499,v0:0,roba:i?e?'#2457b8':'#f4f2ec':e?'#e07a1c':'#2f9e57',pan:i?e?'#f4f2ec':'#c8202c':'#15171c',baix:6.1,man:i?2.7:7.3,pell:PELL[(e*3+i*2)%5],cab:CAB[(e+i*3)%5],extres:i&&!e?{pit:['ratlles_m']}:undefined})}
 for(const s of[-1,1])LIN.push({s,u:s*180,v:s*(B+7),roba:'#f2d21c',pan:'#15171c',baix:6.1,man:2.7,pell:PELL[s+1],cab:CAB[s+1],n:.8+s*.1,extres:{ma:[null,'bandera_l']},x:0,y:0,a:0});
 // El públic: famílies de blanc i vermell i algú de blau, amb seients buits entremig
 for(const[u0,u1]of GRADA)for(let f=0;f<FILES;f++)for(let u=u0+8;u<u1-6;u+=8){const h=random();if(h>.34)continue;const[x,y]=mon(u+random()*2,FV-FD*(f+.35)),k=GENT.length;GENT.push({x,y,z:alt(f)+.2,a:A+PI/2+(random()-.5)*.3,n:(k*.618+.13)%1,mv:k%3,ph:k,roba:['#f4f2ec','#c8202c','#c8202c','#f4f2ec','#3d4a5c','#2457b8','#d8b24a'][k*5%7],pell:PELL[k%5],cab:CAB[k*3%5]})}}

/* ---------- El partit ---------- */
// Un partit resumit i sempre igual: es juga una estona, el davanter del Masnou entra a l'àrea, el fan caure, penal i gol. Dura uns 45 segons
// FASES: segons de cadascuna. A la falta el temps va més lent, perquè es vegi bé
const FASES={joc:12,atac:4.6,falta:3,xiula:4.6,prepara:4.6,xut:2.2,gol:5,final:3.4},ORDRE=Object.keys(FASES),FALTA={u:-H+92,v:-34},PUNT=-H+88,NOU=9,DEF=11+3,POR=11;
// p: el partit que es mira. pas: 0 encara no hi ha ningú, 1 s'escalfen, 2 l'àrbitre ja és al mig i es pot començar
let p=null,pas=0,punts=[0,0],diu='',tDiu=0,caixa=null;
const parla=t=>{diu=t;tDiu=0};
const xiula=n=>{for(let i=0;i<(n||1);i++)setTimeout(()=>K.xiulet(),i*430)};
function comenca(){fesGent();p={f:'joc',t:0,g:0,qui:6,pas:null,seg:.5,z:1.25};punts=[0,0];for(const o of J){[o.u,o.v]=seu(o.e,o.i);if(o.e==0&&o.i==NOU)o.u=-14,o.v=6;o.fa=null;o.e_=null;o.mort=0;posa(o)}Object.assign(pil,{u:0,v:0,z:0});Object.assign(ARBITRE,{u:40,v:-30,vel:0,fa:null});posa(ARBITRE);K.G.camp=1;K.P.v=0;K.P.a=A+PI/2;K.P.cul={camp:1};xiula();K.crit(.12,2,500);parla('Últims minuts, i encara 0 a 0')}
function fase(f){p.f=f;p.t=0;
 if(f=='atac'){p.pas=null;p.qui=NOU;parla('Pilota per al 9 del Masnou…')}
 if(f=='falta'){p.b0={...pil};parla('Se\'n va sol cap a porteria…')}
 if(f=='xiula'){xiula();K.crit(.4,2.4,700);K.sotrac(3);parla('PENAL! Claríssim, l\'ha fet caure dins l\'àrea')}
 if(f=='prepara'){J[NOU].fa=J[DEF].fa=null;parla('El 9 agafa la pilota. El tirarà ell mateix')}
 if(f=='xut'){xiula();parla('Agafa carrera…')}
 if(f=='gol'){punts=[1,0];K.crit(.5,3.4,950);K.sotrac(4);K.nota(784,988,1175,1568);K.gros('GOOOOL!');parla('Gol del Masnou, de penal!')}
 if(f=='final'){K.gros('');xiula(3);K.crit(.3,3,800);parla('Final! El Masnou guanya 1 a 0')}}
// Deixa el camp: fi, si s'ha vist sencer
function plega(fi){if(!p)return;p=null;K.G.camp=0;K.P.cul=null;K.P.fa=null;K.gros('');if(caixa)caixa.hidden=true;for(const o of J){o.fa=o.e_=null}J.forEach(o=>[o.u,o.v]=seu(o.e,o.i));ARBITRE.fa=null;ARBITRE.extres.ma=null;GENT.forEach(anima(false));K.partitVist(fi)}
const anima=salta=>o=>{const e=salta?'pop':'seu';if(o.est!=e){o.est=e;o.massa=null;if(salta){o.mv0=o.mv;delete o.mv}else o.mv=o.mv0??o.mv}};
// Porta algú cap on ha d'anar. vm: velocitat màxima. Quieta, mira la pilota
function mou(o,dt,vm){if(o.fa&&o.quiet){return}const x=o.tu-o.u,y=o.tv-o.v,d=hypot(x,y),v=min(vm,d*2.4);o.vel+=(v-o.vel)*(1-exp(-6*dt));if(d>.6&&o.vel>1.5){const q=min(o.vel*dt,d);o.u+=x/d*q;o.v+=y/d*q}gira(o,o.vel>9&&d>3?atan2(y,x):atan2(pil.v-o.v,pil.u-o.u),8*dt)}
function gira(o,g,k){let d=g-(o.g??g);d-=2*PI*Math.round(d/2/PI);o.g=(o.g??g)+lim(d,-k,k)}
const posa=o=>{[o.x,o.y]=mon(o.u,o.v);o.a=(o.g||0)+A};
// L'àrbitre: a prop de la jugada, però sense destorbar
function arbitre(dt,u,v,vm=44){ARBITRE.tu=u;ARBITRE.tv=v;mou(ARBITRE,dt,vm)}
function separa(){for(let i=0;i<22;i++)for(let j=i+1;j<22;j++){const a=J[i],b=J[j],x=b.u-a.u,y=b.v-a.v;if(abs(x)>8||abs(y)>8||a.quiet||b.quiet)continue;const d=hypot(x,y)||1;if(d<8){const k=(8-d)/2/d;a.u-=x*k;a.v-=y*k;b.u+=x*k;b.v+=y*k}}}
const JUGADES=['Toca, toca, que no hi arriben','Quin partit més travat!','La mou el Masnou de banda a banda','La grada empeny'];
// On va cadascú mentre la pilota corre: la seva posició, desplaçada amb la pilota; el rival més proper hi va a sobre
function coloca(dt,atac){const te=p.pas?J[p.pas.a]:J[p.qui];for(const o of J){const s=o.e?1:-1;let[u,v]=seu(o.e,o.i);
  if(o.i){if(o==J[NOU]&&!atac)u=0;u+=pil.u*.5+(te.e==o.e?90:-10)*s+sin(p.g*.7+o.k)*16;v+=(pil.v-v)*.2+cos(p.g*.6+o.k*2)*16;if(te.e!=o.e&&lluny(o,pil)<90){u=pil.u+(te.e?1:-1)*15;v=pil.v+(o.i%2-.5)*20}if(o==J[NOU]&&!atac)u=max(u,-120)}else{u=s*(-H+14);v=lim(pil.v*.18,-26,26)}
  o.tu=lim(u,-H+8,H-8);o.tv=lim(v,-B+8,B-8);if(o!=te&&!(atac&&o==J[DEF]))mou(o,dt,o.i?58:30)}}
function peus(o,dt,vm){mou(o,dt,vm);const g=o.g||0;pil.u+=(o.u+cos(g)*7-pil.u)*(1-exp(-12*dt));pil.v+=(o.v+sin(g)*7-pil.v)*(1-exp(-12*dt));pil.z=0}
function pasPartit(dt0){const f=p.f;p.t+=dt0;p.g+=dt0;tDiu+=dt0;
 // A la falta, càmera lenta des que li entra el defensa
 const dt=f=='falta'&&!K.calm&&p.t<2.2?dt0*.42:dt0,t=p.t;let arb=[pil.u+70,pil.v*.7-40];
 if(f=='joc'){if(tDiu>3.6)parla(tria(JUGADES));const d=J[p.qui];
  if(p.pas){const o=p.pas,r=J[o.a];o.t+=dt;const u=min(1,o.t/o.T);pil.u=lerp(o.u,r.u,u);pil.v=lerp(o.v,r.v,u);pil.z=o.alt*sin(u*PI);if(u>=1){p.qui=o.a;p.pas=null;p.seg=.45+random()*.8}}
  else{d.tu=lim(d.u-30*(d.e?-1:1),-H+140,H-140);d.tv=d.v;peus(d,dt,34);if((p.seg-=dt)<0){d.fa='xuta';d.ft=.45;d.tf=.35;// els darrers passis són tots del Masnou
    const l=J.filter(o=>o.i&&o!=d&&(o.e==d.e||random()<.12&&t<7)&&(t<7||o.e==0)&&lluny(o,d)<250&&lluny(o,d)>45),r=tria(l.length?l:J.filter(o=>o.i>4&&o.e==0&&o!=d)),D=lluny(r,d);p.pas={a:J.indexOf(r),t:0,T:.25+D/300,u:pil.u,v:pil.v,alt:D>180?26:1.5}}}
  coloca(dt);if(t>FASES.joc&&!p.pas)fase('atac')}
 else if(f=='atac'){const n=J[NOU],z=J[DEF];
  if(!p.va){// primer li arriba la passada, llarga i a l'esquena de la defensa
   p.va={u:pil.u,v:pil.v,t:0};p.d0={u:n.u,v:n.v}}
  const w=p.va;w.t+=dt;n.tu=FALTA.u-60;n.tv=FALTA.v;const r=suau(w.t/1.1);
  if(w.t<1.1){mou(n,dt,80);pil.u=lerp(w.u,n.u-8,r);pil.v=lerp(w.v,n.v,r);pil.z=30*sin(r*PI)}else peus(n,dt,n.u>FALTA.u+190?96:78);
  z.tu=max(n.u-6,FALTA.u);z.tv=n.v+46-34*suau((FALTA.u+150-n.u)/150);mou(z,dt,92);coloca(dt,1);arb=[n.u+70,n.v-34];
  if(n.u<FALTA.u+17)fase('falta')}
 else if(f=='falta'){const n=J[NOU],z=J[DEF],k=t*(K.calm?1:.42);
  if(!p.toc){p.toc={n:{u:n.u,v:n.v},z:{u:z.u,v:z.v}};n.quiet=z.quiet=1;n.g=PI;z.g=atan2(n.v-z.v,n.u-10-z.u);z.fa='entrada'}
  const a=suau(k/.32),T=p.toc;z.ft=lim(k/.2,0,1);z.u=lerp(T.z.u,T.n.u-13,a);z.v=lerp(T.z.v,T.n.v+9,a);
  if(k<.26){n.u=T.n.u-42*k;pil.u=n.u-8;pil.v=n.v}else{const q=(k-.26)/.62;if(!p.cop){p.cop=1;K.cop(.5,170);K.crit(.2,1.2,420);parla('I el fan caure!')}n.u=T.n.u-11-30*suau(q);n.fa='vola';n.ft=lim(q,0,1);if(q>=1){n.fa=null;n.e_='terra'}pil.u=T.n.u-19-70*suau(q*.7);pil.v=T.n.v-52*suau(q*.7)}
  for(const o of J)if(!o.quiet){o.tu=o.u;o.tv=o.v;if(o!=J[POR])mou(o,dt,40)}arb=[FALTA.u+42,FALTA.v-22];if(t>FASES.falta)fase('xiula')}
 else if(f=='xiula'){const n=J[NOU],z=J[DEF];n.e_=t<3?'terra':null;z.fa=t<1.1?'entrada':t<3.8?'renya1':null;z.ft=1;z.g=atan2(ARBITRE.v-z.v,ARBITRE.u-z.u);
  arb=[FALTA.u+30,FALTA.v-14];ARBITRE.fa=t<.9?'xiula':t<2.5?'assenyala':t<4.3?'targeta':null;ARBITRE.extres.ma=t>2.6&&t<4.3?[null,'targeta_g']:null;
  // Els companys del defensa protesten; els del Masnou, no
  J.forEach((o,j)=>{if(o.quiet)return;if(o.e&&o.i&&o.i<7){const g=j*1.05;o.tu=arb[0]+cos(g)*(22+j%3*6);o.tv=arb[1]+sin(g)*(22+j%3*6);if(lluny(o,ARBITRE)<44)o.fa=j%2?'renya1':'renya0'}mou(o,dt,o.i?56:20)});
  ARBITRE.g0=t<2.5?PI:atan2(z.v-ARBITRE.v,z.u-ARBITRE.u);if(t>2.9&&tDiu>2.4)parla('I targeta groga per al defensa');if(t>FASES.xiula){ARBITRE.g0=null;fase('prepara')}}
 else if(f=='prepara'||f=='xut'){const n=J[NOU],g=J[POR];n.quiet=J[DEF].quiet=0;n.e_=null;ARBITRE.fa=f=='xut'&&t<.5?'xiula':null;ARBITRE.extres.ma=null;
  for(const o of J){if(o==n||o==g)continue;o.fa=null;if(!o.i){o.tu=H-60;o.tv=0}else{const j=o.i-1;o.tu=-H+148+(o.e?0:9)+j%3*13+(o.i>7?120:0);o.tv=(j-4.5)*40+(o.e?-9:9)}mou(o,dt,78)}
  g.tu=-H+6;g.tv=0;
  if(f=='prepara'){mou(g,dt,60);n.tu=PUNT+44;n.tv=9;mou(n,dt,46);if(t>1.1){pil.u=PUNT;pil.v=0;pil.z=0}if(t>FASES.prepara)fase('xut')}
  else{const x=.95,k=(t-x)/.42;if(t<x){n.tu=PUNT+7;n.tv=2.5;mou(n,dt,62);if(t>x-.22){n.fa='xuta';n.ft=(t-x+.22)/.44}}else{if(!p.xu){p.xu=1;K.cop(.5,240)}n.ft=lim((t-x+.22)/.44,0,1);if(n.ft>=1)n.fa=null;const q=min(1,k);pil.u=lerp(PUNT,-H-9,q);pil.v=lerp(0,17,q);pil.z=lerp(1,11,q);
     // El porter es llança a l'altra banda
     g.quiet=1;g.g=0;g.fa='estira';g.cs=-1;g.ft=lim(k,0,1);g.v=-20*suau(k)}
   if(!p.xu)mou(g,dt,30);if(k>=1)fase('gol')}
  arb=[PUNT+16,-62]}
 else if(f=='gol'){const n=J[NOU];pil.u=-H-9;pil.v=17-3*suau(t);pil.z=max(1.7,11-30*t*t);n.tu=-H+70;n.tv=-B+26;n.quiet=0;const hi=lluny(n,{u:n.tu,v:n.tv})<14;n.fa=hi?'contenta':null;mou(n,dt,74);if(hi)gira(n,-PI/2,.2);
  for(const o of J){if(o==n)continue;if(!o.e&&o.i){const g=o.i*.62;o.tu=n.tu+20+cos(g)*16;o.tv=n.tv+4+sin(g)*20;const q=lluny(o,{u:o.tu,v:o.tv})<16;o.fa=q?'contenta':null;mou(o,dt,70)}else{o.tu=o.u;o.tv=o.v;if(o!=J[POR])mou(o,dt,20)}}
  if(t>1.8)K.gros('');K.P.fa='contenta';arb=[-H+170,40];if(t>FASES.gol){J[POR].fa=null;J[POR].quiet=0;fase('final')}}
 else{K.P.fa=t<2?'contenta':null;for(const o of J){o.fa=o.e?null:o.i%2?'contenta':null;if(o.e){o.tu=o.u+20;o.tv=o.v;mou(o,dt,16)}}ARBITRE.fa=t<1.4?'xiula':null;arb=[ARBITRE.u,ARBITRE.v];if(t>FASES.final)return plega(true)}
 for(const o of J)if(f=='joc'&&o.fa=='xuta'&&(o.tf-=dt)<=0)o.fa=null;else if(o.fa=='xuta'&&f=='joc')o.ft=min(1,o.ft+dt*2);
 if(f!='final')arbitre(dt,...arb,f=='joc'?58:86);if(ARBITRE.g0!=null&&ARBITRE.vel<14)gira(ARBITRE,ARBITRE.g0,9*dt);
 for(const l of LIN){l.tu=lim(pil.u,l.s<0?-H+20:0,l.s<0?0:H-20);l.tv=l.v;mou(l,dt,54);posa(l)}
 separa();for(const o of J)posa(o);posa(ARBITRE);GENT.forEach(anima(f=='gol'||f=='final'||f=='xiula'&&t<2.2));pintaCaixa()}
// El marcador i el que diu qui ho explica
function pintaCaixa(){if(!caixa){const s=document.createElement('style');s.textContent='#marcamp{position:absolute;left:50%;bottom:calc(92px + env(safe-area-inset-bottom));transform:translateX(-50%);width:max-content;max-width:calc(100vw - 20px);color:#fff;pointer-events:none;text-align:center;border-radius:14px;overflow:hidden;background:#0c1220e6;border:1px solid #ffffff2e;box-shadow:0 12px 34px #0009}#marcamp[hidden]{display:none}#marcamp .m{display:flex;align-items:stretch;justify-content:center;font-weight:700;font-size:1.35rem;line-height:1}#marcamp .m>*{padding:9px 13px}#marcamp .m b{background:#fff;color:#0c1220;font-variant-numeric:tabular-nums}#marcamp .m span:first-child{border-left:7px solid #c8202c}#marcamp .m span:nth-child(3){border-right:7px solid #2457b8}#marcamp .m i{font-style:normal;color:#ffd23f}#marcamp p{margin:0;padding:8px 14px 9px;font-size:1.2rem;border-top:1px solid #ffffff24}@media(max-height:430px){#marcamp{bottom:10px}}body.mirant #avis{top:64px!important;bottom:auto!important}body.mirant #joy,body.mirant #zona,body.mirant #pedals{visibility:hidden}';document.head.append(s);caixa=document.createElement('div');caixa.id='marcamp';caixa.setAttribute('role','status');document.querySelector('#avis').before(caixa)}
 caixa.hidden=false;const i=ORDRE.indexOf(p.f),m=min(90,85+floor((i+min(1,p.t/FASES[p.f]))*.72)),h=`<div class="m"><span>EL MASNOU</span><b>${punts[0]} - ${punts[1]}</b><span>VISITANTS</span><i>${m}'</i></div><p>${diu}</p>`;if(caixa._h!=h)caixa.innerHTML=caixa._h=h}
// L'estona d'abans: els jugadors s'escalfen, cada equip a la seva meitat, i l'àrbitre entra amb el maletí
let tE=0;function escalfa(dt){tE+=dt;for(const o of J){if((o.te=(o.te||0)-dt)<0){o.te=2+random()*4;const[u,v]=seu(o.e,o.i);o.tu=lim(u*.8+(random()-.5)*110,-H+8,H-8);o.tv=lim(v+(random()-.5)*90,-B+8,B-8)}mou(o,dt,o.i%3?30:52)}separa();for(const o of J)posa(o);for(const l of LIN){l.tu=l.u;l.tv=l.v;mou(l,dt,10);posa(l)}pil.u=pil.v=0;pil.z=0;GENT.forEach(anima(false))}

/* ---------- El que en fan servir els altres fitxers ---------- */
// que: 0 no hi ha missió, 1 tens el maletí o l'has d'anar a buscar, 2 l'àrbitre ja el té
let ultim=-1;function pasCamp(dt,que){const P=K.P,d=hypot(P.x-X,P.y-Y);if(que!=ultim){if(que<2){ARBITRE.u=PORTA.u;ARBITRE.v=PORTA.v;ARBITRE.g=-PI/2;ARBITRE.extres.ma=null;ARBITRE.fa=null;posa(ARBITRE)}ultim=que}
 pas=0;if(d>1500&&!p)return;if(que)fesGent();
 if(p){if(P.car||P.terra>0||K.G.est||!P.cul)return plega(false);const n=min(3,Math.ceil(dt/.034));for(let i=0;i<n&&p;i++)pasPartit(dt/n);return}
 if(!que)return;pas=1;escalfa(dt);
 if(que==2){// entra al camp pel pas de la grada
  const o=ARBITRE,dins=o.v>-B-30;o.extres.ma=dins?null:[null,'maleti'];o.tu=dins?0:PORTA.u;o.tv=dins?0:-B-20;if(!o.fa)mou(o,dt,62);posa(o)}
 else{const o=ARBITRE;if(!o.fa&&d<900){let g=hypot(P.x-o.x,P.y-o.y)<140?atan2(P.y-o.y,P.x-o.x)-A:-PI/2;gira(o,g,5*dt);posa(o)}}}
const prop=o=>hypot(K.P.x-o[0],K.P.y-o[1]);
// Es pot veure el partit des de la barana, al pas de la grada
const potMirar=()=>!p&&ultim==2&&!K.P.car&&!K.P.rob&&!K.P.cul&&!K.G.est&&prop(mon(LLOC.u,LLOC.v))<46;
// Què enquadra la càmera durant el partit: z multiplica el zoom de la pantalla
let cam=null;function camera(){if(!p){cam=null;document.body.classList.remove('mirant');return null}document.body.classList.add('mirant');const f=p.f,n=J[NOU];let u=pil.u*.95,v=pil.v*.85,z=2;
 if(f=='atac'){u=n.u-26;v=n.v+6;z=2.7}if(f=='falta'){u=n.u-6;v=n.v;z=5.6}if(f=='xiula'){u=FALTA.u+26;v=FALTA.v;z=4.4}if(f=='prepara'){u=-H+78;v=0;z=2.7}if(f=='xut'){u=-H+50;v=0;z=3.8}if(f=='gol'){u=p.t<1.3?-H+22:n.u+12;v=p.t<1.3?0:n.v+12;z=p.t<1.3?4.2:4}if(f=='final'){u=-H+150;v=-30;z=1.5}
 const[x,y]=mon(u,v);cam=cam||{};return Object.assign(cam,{x,y,z,vx:0,vy:0})}
function accions(L){if(p)L.push(['Marxar',()=>plega(false)]);else if(potMirar())L.unshift(['Veure el partit',comenca])}
const figures=()=>pas||p?[ARBITRE,...J.map(q=>(q.e_?q.terra=1:q.terra=0,q)),...LIN]:[];
function xerres(){const l=[];if(!K)return l;if(ultim==1&&!p){if(prop([ARBITRE.x,ARBITRE.y])<260)l.push({q:ARBITRE,t:K.maleti()?'Això és per a mi?':'El partit és a punt de començar'})};
 if(p?.f=='xiula'&&p.t>.8&&p.t<2.6)l.push({q:ARBITRE,t:'Penal!'});if(p?.f=='xiula'&&p.t>2.8&&p.t<4.3)l.push({q:J[DEF],t:'Però si l\'he tocat just!'});if(p?.f=='final'&&p.t>1.5)l.push({q:ARBITRE,t:'Jo només xiulo el que veig'});return l}

function lliga(k){K=k;const o=(a,b,c,d)=>K.obstacle({x:X,y:Y,a:A},a,b,c,d);for(const[a,b,c,d]of BARANA)o(min(a,c)-1,min(b,d)-1,max(a,c)+1,max(b,d)+1);for(const[a,b]of GRADA)o(a,FV-FILES*FD-3,b,FV);for(const u of BANQ)o(u-24,-B-19,u+24,-B-8);for(const u of[17,83])o(u-2,-323,u+2,-319);
 // El del maletí espera a la vora del caixer, en un tros de façana lliure
 const q=K.caixer;if(q){const l=hypot(q.x-q.bx,q.y-q.by)||1,nx=(q.x-q.bx)/l,ny=(q.y-q.by)/l;for(const[a,b]of[[30,10],[-26,10],[36,14],[-34,16],[24,18],[0,40]]){const x=q.bx+nx*b-ny*a,y=q.by+ny*b+nx*a;if(!K.topa(x,y,7)&&!K.enTanca(x,y)){Object.assign(HOME,{x,y,a:atan2(ny,nx)});break}}}}

/* ---------- Dibuix ---------- */
const LLETRES={A:'010101111101101',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',L:'100100100100111',N:'1001110110111001',O:'010101101101010',P:'110101110100100',S:'011100010001110',T:'111010010010010',U:'101101101101011',B:'110101110101110'},M5='1000111011101011000110001',N4='10011101101110011001';
// Escriu amb peces quadrades: f(columna, fila, 0 dalt de tot)
function escriu(t,f){let x=0;for(const c of t){const g=c=='M'?[M5,5]:c=='N'?[N4,4]:c==' '?['',2]:[LLETRES[c],3];for(let i=0;i<g[0].length;i++)if(g[0][i]=='1')f(x+i%g[1],floor(i/g[1]));x+=g[1]+1}return x-1}
function malles({nova,MAT,LLUENT,malla}){const FO=[186,184,176],V=[200,32,44],W=[242,240,234],AC=[176,182,186];
 nova('camp_grada',M=>{for(const[a,b]of GRADA){const L=b-a,m=(a+b)/2;
   for(let i=0;i<FILES;i++){const v=FV-FD*(i+.5);M.capsa(m,v,0,L,FD,alt(i),0,i%2?FO:[176,174,166])}
   // Seients: vermells, i en blanc el nom del poble, que es llegeix des del camp
   const N=54,W1=(L-8)/N,bl=new Set();escriu('MASNOU',(x,y)=>{for(const k of[1,2])bl.add((x*2+k)+','+(FILES-1-y))});
   for(let i=0;i<FILES;i++)for(let k=0;k<N;k++){const u=a+4+(k+.5)*W1,v=FV-FD*(i+.5),c=bl.has(k+','+i)?W:V;M.capsa(u,v+.4,alt(i),W1*.95,6.6,1.5,0,c,LLUENT);M.capsa(u,v-3.2,alt(i)+1.5,W1*.95,.9,2.6,0,c,LLUENT)}
   // Passadissos, barana de darrere i laterals
   M.capsa(m,FV-FILES*FD-1.2,0,L,2.2,alt(FILES-1)+10,0,W);M.capsa(m,FV-FILES*FD-1.2,alt(FILES-1)+10,L,3,1,0,V);
   for(const u of[a+.6,b-.6])for(let i=0;i<FILES;i++)M.capsa(u,FV-FD*(i+.5),alt(i),1.2,FD,6,0,AC,LLUENT)}});
 nova('camp_barana',M=>{for(const[a,b,c,d]of BARANA){const L=hypot(c-a,d-b),n=Math.round(L/25),h=abs(c-a)>1;for(let i=0;i<=n;i++)M.capsa(lerp(a,c,i/n),lerp(b,d,i/n),0,1,1,9,0,W);M.capsa((a+c)/2,(b+d)/2,8.4,h?L:1.2,h?1.2:L,1.1,0,W,LLUENT);
   // Plafons, també de colors del club
   for(let i=0;i<n;i++){const t=(i+.5)/n;if(i%4==3)continue;const cc=[V,W,[36,87,184],W][i%4];M.capsa(lerp(a,c,t),lerp(b,d,t),1,h?L/n-2:.7,h?.7:L/n-2,6,0,cc)}}
  // Banquetes, amb el sostre corbat de plàstic
  for(const[u,c]of[[BANQ[0],V],[BANQ[1],[36,87,184]]]){M.capsa(u,-B-17.5,0,48,1.2,15,0,[214,224,228]);M.capsa(u,-B-13.5,15,48,9,1,0,[214,224,228],LLUENT);for(const s of[-1,1])M.capsa(u+s*24,-B-13.5,0,1,9,15,0,[214,224,228]);for(let i=0;i<9;i++)M.capsa(u-20+i*5,-B-14.5,3,4,4,1.4,0,c,LLUENT)}
  // Pals de les xarxes de darrere les porteries
  for(const s of[-1,1])for(const v of[-120,-60,0,60,120])M.tub(s*(H+34),v,0,44,.9,.7,[120,130,134],MAT,0,6)});
 nova('f_camp_xarxa',M=>{for(const s of[-1,1])M.q([[s*(H+34),-120,2],[s*(H+34),120,2],[s*(H+34),120,43],[s*(H+34),-120,43]],[1,0,0],[[0,0],[30,0],[30,5],[0,5]],[70,84,80],malla,255)});
 // L'entrada: paviment, dos pilars i la biga amb el nom, que es llegeix des de dalt
 nova('camp_porta',M=>{const G=[200,194,182];M.capsa(50,-295,0,62,58,.35,0,G);M.capsa(50,-268,0,514,9,.35,0,G);M.capsa(-46,-342,0,760,38,.35,0,G);for(const u of[17,83])M.capsa(u,-321,0,5,5,40,0,W);M.capsa(50,-321,40,72,13,3,0,V);const k=1.22,l=escriu('CAMP DE FUTBOL',()=>{});escriu('CAMP DE FUTBOL',(x,y)=>M.capsa(50+(x-l/2+.5)*k,-321-(2-y)*k*1.9,43,k,k*1.9,.5,0,W,LLUENT))});
 const MA=[58,36,22];
 nova('maleti',M=>{M.capsa(0,0,-8.4,9.4,2.5,6.6,0,MA,LLUENT);M.capsa(0,0,-5.4,9.7,2.7,.35,0,[30,20,14]);for(const s of[-1,1]){M.capsa(s*2.8,0,-3.4,1.2,2.9,1.1,0,[232,190,84],LLUENT);M.capsa(s*1.5,0,-1.9,.5,.6,1.7,0,[30,20,14])}M.capsa(0,0,-.5,3.6,.7,.55,0,[30,20,14])});
 nova('targeta_g',M=>M.capsa(.3,0,-.4,.35,2,3,0,[255,214,20],LLUENT));
 nova('bandera_l',M=>{M.tub(0,0,-6,6,.18,.18,W,MAT,0,5);M.capsa(1.6,0,-6,3,.2,2.6,0,[255,120,30],LLUENT)});
 nova('xiulet',M=>{M.capsa(1.75,0,-2.4,.3,.12,2.6,0,[30,30,34]);M.bola(1.95,0,-2.6,.4,.3,.35,[236,236,240],LLUENT,0,7,4);M.capsa(1.7,1,-2.3,.25,1,1.2,0,[20,22,26])});
 nova('corbata',M=>{M.capsa(1.62,0,-4.4,.25,.9,4,0,V,LLUENT);M.capsa(1.52,0,-1.6,.25,1.9,1.3,0,W)});
 nova('ulleres_s',M=>{for(const s of[-1,1]){M.capsa(1.5,s*.62,-1.35,.35,1,.62,0,[14,15,18],LLUENT);M.capsa(.6,s*1.25,-1.15,1.8,.18,.2,0,[14,15,18])}M.capsa(1.55,0,-1.1,.25,.5,.2,0,[14,15,18])});
 nova('ratlles_m',M=>{for(const s of[-1,1]){for(const y of[-1.45,0,1.45])M.capsa(s*(1.62-abs(y)*.16),y,-5.4,.34,.72,5.9,0,V);for(const y of[.75,2.05])M.capsa(-.05,s*y,1.05-y*.2,2.3,.62,.62,0,V)}});
 nova('pilota_f',M=>{M.bola(0,0,0,1.6,1.6,1.6,[248,248,246],LLUENT,0,12,8);for(const[a,b]of[[0,.2],[1.3,.5],[2.5,.1],[3.8,.45],[5,.15],[.6,1.1],[3.2,1.2]]){const c=cos(b);M.bola(cos(a)*c*1.32,sin(a)*c*1.32,sin(b)*1.32,.46,.46,.46,[24,26,32],LLUENT,0,7,5)}})}
function pinta3D(g){const{inst,pt,PL,PER,B1,B2,n,dins,nivell}=g;if(!PL.camp_grada)malles(g);if(!dins({x:X,y:Y},620))return;
 for(const k of['camp_grada','camp_barana','camp_porta','f_camp_xarxa'])inst(PL[k],X,Y,0,A,1,1,1);
 if(!(pas||p))return;GENT.forEach((o,i)=>{if((nivell||i%2)&&dins(o,20))PER.massa(o,o.est||'seu')});
 const[x,y]=mon(pil.u,pil.v);inst(PL.pilota_f,x,y,1.7+max(0,pil.z),A,1,1,1);
 // De nit, els focus il·luminen la gespa
 if(n>.05)for(const u of[-270,0,270])for(const v of[-110,110]){const q=mon(u,v);pt(B2,q[0],q[1],0,230,.55*n,.56*n,.5*n)}}
return{HOME,ARBITRE,LLOC,treuCasa,treuTanca,treuMurs,lliga,mon,pas:pasCamp,camera,accions,figures,xerres,pinta3D,comenca,plega,mirant:()=>!!p,get partit(){return p},J:()=>J,pil,X,Y}})();
