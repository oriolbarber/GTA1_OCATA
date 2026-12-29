/* Les pistes de petanca del passeig de Pau Claris i l'Encarna. La partida és una escena 3D a part (carpeta petanca/, s'obre amb escenes.js) i la feina de proposar-la i cobrar-la és a missions.js, LLISTA.petanca */
const PETANCA=(()=>{
'use strict';
// Les dues pistes, en unitats del joc (8 per metre) i seguint les tanques del mapa: centre, llargada, amplada i angle
const A=-.249,PISTES=[{x:10544,y:8748,L:113,W:134},{x:10418,y:8780,L:122,W:134}],BB={x:10330,y:8655,w:300,h:225};
// L'Encarna, a la banda de la plaça, mirant la pista
const ENCARNA={x:10590,y:8752,a:Math.PI-.25,a0:Math.PI-.25,v:0,ph:0,n:.44,roba:'#a34a72',pan:'#262c52',pell:'#e6b99a',cab:'#60402b',afro:2,man:2.7,gran:.86};
// Premi en euros segons com juga l'Encarna (nivells 1 a 5) i felicitat per guanyar i per jugar
const PREMI=[100,150,200,300,500],FEL=[30,10],NOMS=['fa la siesta','està desperta','està inspirada','juga com als vint anys','és campiona de Catalunya'];
// La tanca de la banda de la plaça no hi és: s'hi entra caminant
const treuMurs=(l,dec)=>l.filter(r=>{const q=dec(r);return!q.every(([x,y])=>x>10575&&x<10620&&y>8660&&y<8800)});
function pinta(g,sorra){for(const[i,p]of PISTES.entries()){g.save();g.translate(p.x,p.y);g.rotate(A);const w=p.L/2,h=p.W/2;
  g.fillStyle='#cdb189';g.fillRect(-w,-h,p.L,p.W);g.globalAlpha=.55;g.fillStyle=sorra;g.fillRect(-w,-h,p.L,p.W);g.globalAlpha=1;
  // Zona trepitjada, solcs de boles i vores de fusta
  const G=g.createRadialGradient(0,0,10,0,0,h);G.addColorStop(0,'#fff3d533');G.addColorStop(1,'#fff3d500');g.fillStyle=G;g.fillRect(-w,-h,p.L,p.W);
  g.lineCap='round';for(let k=0;k<26;k++){const s=Math.sin(k*12.9+i*7)*43758.5,f=s-Math.floor(s),t=Math.sin(k*78.2+i*3)*9631.7,q=t-Math.floor(t),x=(f-.5)*p.L*.62,y=(q-.5)*p.W*.5,l=10+f*26;g.strokeStyle=k%3?'#7d5f3c30':'#fff2d640';g.lineWidth=.8;g.beginPath();g.moveTo(x,y-l);g.quadraticCurveTo(x+(q-.5)*7,y,x+(q-.5)*4,y+l);g.stroke()}
  g.strokeStyle='#5f452c';g.lineWidth=2.4;g.strokeRect(-w,-h,p.L,p.W);g.strokeStyle='#8d6b47';g.lineWidth=1.1;g.strokeRect(-w,-h,p.L,p.W);
  g.strokeStyle='#efe8d6b0';g.lineWidth=.45;g.strokeRect(-w+4,-h+4,p.L-8,p.W-8);
  if(!i){g.strokeStyle='#5a4028a0';g.lineWidth=.5;g.beginPath();g.arc(0,h-15,2.2,0,7);g.stroke();for(const[x,y,c]of[[3,-22,'#e8edf0'],[-6,-17,'#5d5148'],[9,-29,'#5d5148'],[-1,-31,'#e8edf0'],[14,-12,'#e8edf0'],[1,-26,'#f2a62c']]){const r=c=='#f2a62c'?.5:.85;g.fillStyle='#2a1c1066';g.beginPath();g.arc(x+.6,y+.6,r,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}}
  g.restore()}}
return{PISTES,A,BB,ENCARNA,PREMI,FEL,NOMS,treuMurs,pinta}})();
