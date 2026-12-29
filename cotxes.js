/* Catàleg de cotxes de 1990 a 2000, dibuix des de dalt i preus del tuning.
   Es carrega abans del joc. Exposa CATALEG. Les dades reals (CV, km/h, kg, 0-100) són orientatives. */
const CATALEG=(()=>{
'use strict';
/* Formes: posicions al llarg del cotxe (0 = davant, 1 = darrere) i alçades (part de l'alçada total).
   hf morro, xc/hc base del parabrisa, r1/r2 inici i final del sostre, d/hd final del vidre de darrere, ht cua, ef/er eixos, rr radi de roda (m) */
const FORMES={
 util:   {n:'Utilitari',     hf:.50,xc:.25,hc:.66,r1:.43,r2:.83,d:.965,hd:.68,ht:.66,ef:.175,er:.83,rr:.285,portes:1},
 compacte:{n:'Compacte',     hf:.48,xc:.27,hc:.65,r1:.43,r2:.82,d:.965,hd:.68,ht:.66,ef:.19,er:.81,rr:.30,portes:2},
 berlina:{n:'Berlina',       hf:.48,xc:.29,hc:.64,r1:.43,r2:.69,d:.83,hd:.70,ht:.68,ef:.185,er:.795,rr:.31,portes:2},
 familiar:{n:'Familiar',     hf:.48,xc:.28,hc:.64,r1:.42,r2:.90,d:.975,hd:.68,ht:.66,ef:.185,er:.78,rr:.31,portes:2},
 coupe:  {n:'Cupè',          hf:.47,xc:.31,hc:.66,r1:.47,r2:.66,d:.87,hd:.74,ht:.72,ef:.19,er:.79,rr:.315,portes:1},
 descap: {n:'Descapotable',  hf:.50,xc:.34,hc:.70,r1:.47,r2:.60,d:.74,hd:.73,ht:.70,ef:.20,er:.79,rr:.305,portes:1,obert:1},
 morro:  {n:'Gran turisme',  hf:.46,xc:.37,hc:.67,r1:.50,r2:.65,d:.85,hd:.73,ht:.70,ef:.19,er:.79,rr:.33,portes:1},
 central:{n:'Superesportiu', hf:.42,xc:.25,hc:.64,r1:.42,r2:.58,d:.82,hd:.78,ht:.76,ef:.20,er:.79,rr:.33,portes:1},
 p911:   {n:'Esportiu',      hf:.48,xc:.27,hc:.66,r1:.43,r2:.58,d:.90,hd:.62,ht:.58,ef:.21,er:.76,rr:.32,portes:1},
 mono:   {n:'Monovolum',     hf:.46,xc:.17,hc:.58,r1:.38,r2:.90,d:.975,hd:.58,ht:.56,ef:.18,er:.83,rr:.31,portes:2},
 furgo:  {n:'Furgoneta',     hf:.48,xc:.18,hc:.56,r1:.32,r2:.965,d:.99,hd:.58,ht:.56,ef:.18,er:.80,rr:.31,portes:1,cega:1},
 tot:    {n:'Tot terreny',   hf:.56,xc:.27,hc:.62,r1:.35,r2:.90,d:.965,hd:.63,ht:.62,ef:.18,er:.79,rr:.365,portes:1,alt:.12},
 pick:   {n:'Pick-up',       hf:.54,xc:.27,hc:.62,r1:.38,r2:.55,d:.60,hd:.62,ht:.62,ef:.18,er:.78,rr:.345,portes:1,alt:.1,caixa:1}};
/* id|nom|any|forma|llarg|ample|alt (mm)|CV|km/h|kg|0-100 s|tracció|preu de segona mà l’any 2000 (€, orientatiu)|freqüència|fars|canvis de forma */
const LLISTA=`
pand|SEIENT Mar Vella|1990|util|3475|1510|1445|40|131|680|20|D|700|3|q|hf:.55,hc:.66,r1:.36
twin|Renou Bingo|1993|util|3433|1630|1423|55|150|790|14.5|D|3500|4|r|xc:.17,hc:.6,r1:.38
clio|Renou Cric|1991|util|3709|1616|1395|75|173|830|12.5|D|2500|5|q|
ibiz|SEIENT Formentera|1993|util|3813|1640|1408|75|170|950|13|D|3000|6|q|
cors|Pèl Curt|1993|util|3729|1608|1420|60|155|865|15|D|3000|5|r|
fies|Fort Migdiada|1996|util|3828|1634|1334|75|170|940|12.5|D|3800|4|r|
punt|Fia't Poc|1993|util|3760|1625|1450|75|170|880|12|D|3000|4|q|
p106|Pegot 106 Ral·li|1994|util|3564|1605|1360|100|190|810|9.6|D|4500|2|q|
saxo|Cítric Saxofó|1996|util|3718|1620|1360|120|205|935|8|D|7000|2|q|
golf|Volsvaga Gol GTI|1992|compacte|4020|1695|1405|115|198|1035|9.8|D|4800|4|r|
golv|Volsvaga Golàs VR6|1992|compacte|4020|1695|1405|174|225|1155|7.6|D|7500|1|r|
p306|Pegot 306|1993|compacte|3995|1689|1380|90|180|1020|12|D|4200|4|q|
mega|Renou Mecàgum Cupè|1996|coupe|3967|1698|1366|150|215|1095|8.6|D|8000|2|r|hf:.5
astr|Pèl Astrós GSi|1991|compacte|4051|1691|1395|150|217|1100|8|D|4000|3|q|
xsar|Cítric Xarrup|1997|compacte|4167|1698|1405|90|182|1100|12|D|6500|3|q|
focu|Fort Desenfocat|1998|compacte|4152|1699|1440|115|198|1150|10.3|D|10000|3|q|hf:.5,xc:.25
leon|SEIENT Lleganya|1999|compacte|4184|1742|1439|180|229|1300|7.8|D|17000|2|q|
aud3|Àudio Mono|1996|compacte|4152|1735|1423|125|200|1165|9.6|D|12500|3|q|portes:1
civi|Fonda Cínic VTi|1996|util|4180|1695|1375|160|208|1130|8|D|8500|2|q|
esco|Fort Escorxat RS|1992|compacte|4211|1734|1425|227|232|1275|6.1|4|17000|1|q|portes:1,ales:3
delt|Llança Dieta Integral|1991|compacte|3900|1770|1365|210|220|1300|5.7|4|16000|1|d|ales:1,hf:.52
impr|Suborn Empresa GT|1994|berlina|4340|1690|1405|211|231|1235|6|4|14000|1|q|ales:2,presa:1
lanc|Mitjabici Llançada VI|1999|berlina|4350|1770|1415|280|241|1360|4.7|4|29000|1|q|ales:3,presa:1
tole|SEIENT Tolerant|1991|berlina|4321|1662|1424|90|181|1030|12|D|2800|4|q|r2:.72,d:.9
pass|Volsvaga Passadet|1996|berlina|4675|1740|1460|125|206|1250|10.9|D|11500|3|q|
aud4|Àudio Estèreo|1994|berlina|4479|1733|1415|125|205|1210|10.5|D|10500|3|q|
bmw3|Bemoll Menor|1991|berlina|4433|1698|1393|150|214|1310|9.8|P|8500|3|d|
bmm3|Bemoll Major|1992|coupe|4433|1710|1335|286|250|1460|6|P|19000|1|d|
mbcc|Mercè Cosina|1993|berlina|4487|1720|1424|122|193|1290|12|P|11000|3|q|
vect|Pèl Recte|1995|berlina|4477|1707|1425|115|203|1190|11|D|6000|3|q|
lagu|Renou Llagosta|1994|berlina|4508|1752|1433|115|200|1260|11|D|5000|3|q|r2:.72,d:.9
xant|Cítric Xancleta|1993|berlina|4444|1755|1380|123|205|1220|10.5|D|4300|3|q|r2:.71,d:.9
mond|Fort Mondongo|1993|berlina|4481|1749|1428|115|205|1240|10.5|D|4300|3|q|
v850|Bolet 850 T|1995|familiar|4709|1760|1430|240|250|1470|6.9|D|13000|1|q|
p406|Pegot 406 Cupè|1997|coupe|4615|1780|1354|194|235|1415|7.9|D|16500|1|q|
cali|Pèl de Cabra|1990|coupe|4492|1688|1320|150|223|1200|8.5|D|4500|2|q|r2:.68,d:.9
mx5|Masia Mixeta 5|1990|descap|3970|1675|1230|115|195|955|8.8|P|7500|2|n|
z3|Bemoll Zzz|1996|descap|4025|1692|1288|140|205|1160|9.5|P|17000|1|q|xc:.4,r1:.52,r2:.64,d:.76
audt|Àudio Tutut|1998|coupe|4041|1764|1346|225|243|1395|6.4|4|29000|1|q|hf:.53,r2:.64,d:.86
supr|Totjota Sopera|1993|morro|4514|1811|1265|330|250|1570|5.1|P|22000|1|q|ales:3
espa|Renou Espès|1997|mono|4517|1810|1690|115|178|1520|12.5|D|15000|3|q|
sceni|Renou Histriònic|1996|mono|4134|1719|1615|110|183|1250|11.7|D|8500|3|q|xc:.2
kang|Renou Cangur|1997|furgo|3995|1663|1827|65|146|1040|16|D|7500|4|r|
berl|Cítric Berenar|1996|furgo|4108|1719|1802|70|150|1130|16|D|6500|4|q|
vita|Suquet Vitamina|1990|tot|3565|1635|1665|80|140|1020|14.5|4|5000|3|r|
defe|Llauna Rovellada|1990|tot|3883|1790|1990|107|130|1695|17|4|11000|2|r|xc:.29,r1:.33,hf:.58,hc:.6
hilu|Totjota Pijolux|1997|pick|4690|1690|1750|90|145|1500|17|4|12000|3|q|
lx:f355|Ferreret 355|1994|central|4250|1900|1170|380|295|1350|4.7|P|78000|4|n|
lx:p911|Porxo 112|1993|p911|4245|1735|1300|272|270|1370|5.6|P|42000|5|r|
lx:boxs|Porxo Boxa|1996|descap|4315|1780|1290|204|240|1250|6.9|P|34000|5|r|xc:.30,r1:.43,r2:.57,d:.70
lx:diab|Llamborda Dimoni|1990|central|4460|2040|1105|492|325|1576|4.1|P|105000|1|n|hf:.40,xc:.18,r1:.40
lx:nsx|Fonda No Sé Què|1990|central|4430|1810|1170|274|270|1370|5.9|P|40000|4|n|
lx:xk8|Jagut i Quiet 8|1996|morro|4760|1829|1296|294|250|1615|6.7|P|42000|4|r|
lx:sl50|Mercè Sol 500|1990|descap|4470|1812|1293|326|250|1770|6.2|P|30000|5|q|
lx:s500|Mercè Senyora 500|1991|berlina|5113|1886|1486|326|250|1890|7.3|P|22000|5|q|
lx:db7|Astut Martí 7|1994|morro|4646|1830|1238|335|254|1750|5.8|P|62000|3|r|
lx:vipr|Dotze Escurçons|1992|morro|4448|1924|1118|406|266|1490|4.6|P|45000|2|q|xc:.42,r1:.53,r2:.62,d:.78,obert:1
lx:mcf1|Maquillaren F1|1993|central|4287|1820|1140|627|386|1140|3.2|P|750000|1|q|`.trim().split('\n');
const lim=(v,a,b)=>v<a?a:v>b?b:v,tipus={};
for(const r of LLISTA){let[id,nom,any,f,l,w,h,cv,km,kg,s,tr,val,fq,fars,ex]=r.split('|');const luxe=id.startsWith('lx:');if(luxe)id=id.slice(3);
 const n=k=>+k,c={...FORMES[f]};(ex||'').split(',').filter(Boolean).forEach(q=>{const[k,v]=q.split(':');c[k]=+v});
 tipus[id]={id,n:nom,L:mida(l),W:mida(w),...marxa(+km,+s),
  grip:+(6.1+(tr=='4'?.7:0)+(luxe?.8:cv>140?.5:0)).toFixed(1),val:n(val),luxe,fq:n(fq),any:n(any),forma:f,c,fars,mm:[n(l),n(w),n(h)],cv:n(cv),km:n(km),kg:n(kg),s:n(s),tr}}
/* Alarma antirobatori: model:zona verda de la barra (% de l'amplada). Com més estreta, més difícil. Els que no hi són no en porten */
const ALARMES='golv:24 esco:20 impr:21 lanc:18 bmm3:19 bmw3:25 aud4:23 aud3:24 leon:22 v850:22 p406:21 audt:18 z3:20 supr:17 espa:25 mbcc:23 gt:21 sup:12 s500:16 sl50:15 boxs:15 xk8:14 nsx:14 p911:13 vipr:13 db7:11 f355:10 diab:9 mcf1:8';
// w: amplada de la zona (0-1) · t: segons que triga la marca a anar d'una punta a l'altra
const alarma=id=>{const m=ALARMES.match('(?:^| )'+id+':(\\d+)');return m?{w:m[1]/100,t:+(1.02+m[1]*.024).toFixed(2)}:null};
for(const k in tipus)tipus[k].ala=alarma(k);
// Segons que costa obrir un vehicle aparcat: segons el preu i com de modern és. L'utilitari més senzill, 1,3; un compacte esportiu, 1,9; una berlina cara, 2,6; un superesportiu, 4,9
const obrir=m=>{const t=.9+.42*Math.sqrt((m.val||2500)/1000)+Math.max(0,(m.any||1990)-1990)*.08;return+(lim(t,1.1,6)*(m.seu?.7:1)).toFixed(1)};
// Models de la primera versió: es mantenen perquè surten a les partides desades
// Mides en unitats del mapa: 8 per metre, i un 25 % més (GRAN) perquè a la pantalla es vegin bé. Les persones van igual (MIDA, a persones.js)
function mida(mm){return Math.round(mm*.08*1.25)/10}
// De les dades reals (km/h i segons de 0 a 100) a la velocitat màxima i l'acceleració del joc, en unitats per segon.
// max: 215 un cotxe de 130 km/h, 400 un superesportiu. acc: la que cal per arribar a 140, la velocitat de carrer, en t segons: 2,2 l'utilitari més lent, 0,75 un superesportiu
function marxa(km,s){const max=Math.max(205,215+(km-131)*1.12),t=.3+.095*s;return{max:Math.round(max),acc:Math.round(-Math.log(1-140/max)*max/t)}}
// Passa un dibuix pla fet a L×W unitats (amb 5 de marge) a la mida del model T, amb el mateix marge
const escala=(dib,L,W,T)=>{const s=5,c=document.createElement('canvas');c.width=Math.round((T.L+10)*s);c.height=Math.round((T.W+10)*s);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.translate(c.width/2,c.height/2);g.scale(s*T.L/L,s*T.W/W);g.drawImage(dib,-L/2-5,-W/2-5,L+10,W+10);return c};
const VELLS={pop:['util','r',3700,1600,1400,60,155,850,15],ber:['berlina','q',4500,1730,1420,110,195,1200,11],taxi:['berlina','q',4500,1730,1430,90,185,1250,13],fur:['furgo','q',4900,1900,2100,90,150,1700,17],pick:['pick','q',4700,1750,1700,100,160,1500,15],gt:['coupe','q',4500,1780,1330,220,235,1350,7],sup:['central','n',4350,1880,1160,380,290,1400,4.9],poli:['berlina','q',4500,1740,1420,170,220,1300,8.5]};
const vells=T=>{for(const k in VELLS)if(T[k]){const[f,fars,l,w,h,cv,km,kg,s]=VELLS[k];T[k]={...T[k],...marxa(km,s),id:k,L:mida(l),W:mida(w),forma:f,c:{...FORMES[f]},fars,mm:[l,w,h],cv,km,kg,s,ala:alarma(k),tr:f=='pick'?'4':f=='central'||f=='coupe'?'P':'D',vell:1}}return T};
const total=l=>l.reduce((a,k)=>a+tipus[k].fq,0),NORMALS=Object.keys(tipus).filter(k=>!tipus[k].luxe),LUXE=Object.keys(tipus).filter(k=>tipus[k].luxe);
const atzar=(l,r=Math.random())=>{let q=r*total(l);for(const k of l)if((q-=tipus[k].fq)<0)return k;return l[0]};
const TRAC={D:'davant',P:'darrere','4':'4x4'};

/* ---- Tuning ----  c.tun = {ll,al,su,fa,vi,ne,ba,es,pn,tu,ac}. 0 o absent = de sèrie. El motor continua a c.motor. */
const TUNING=[
 {k:'ll',g:'rodes',n:'Llantes',ops:[['De sèrie',0],['Cinc radis',480],['Estrella',600],['Reixeta',750],['Turbina',900]]},
 {k:'pn',g:'rodes',n:'Pneumàtics',ops:[['De sèrie',0],['Esportius',350],['Semi-slick',700]]},
 {k:'su',g:'rodes',n:'Suspensió',ops:[['De sèrie',0],['Rebaixada',450],['Arran de terra',900]]},
 {k:'al',g:'fora',n:'Aleró',ops:[['Sense',0],['Llavi',150],['Esportiu',300],['Gran',550]]},
 {k:'fa',g:'fora',n:'Faldons',ops:[['Sense',0],['Baixos',400],['Ample',900]]},
 {k:'ba',g:'fora',n:'Vinils',ops:[['Sense',0],['Franges',200],['Franja lateral',200],['Flames',350],['Ral·li',350]]},
 {k:'vi',g:'fora',n:'Vidres',ops:[['Normals',0],['Fumats',200],['Miralls',350]]},
 {k:'ne',g:'fora',n:'Neó',ops:[['Sense',0],['Blau',250],['Verd',250],['Lila',250],['Taronja',250]]},
 {k:'es',g:'motor',n:'Escapament',ops:[['De sèrie',0],['Doble',350],['Esportiu',800]]},
 {k:'tu',g:'motor',n:'Turbo',ops:[['De sèrie',0],['Turbo',3500]]},
 {k:'ac',g:'pint',n:'Acabat',ops:[['Llis',0],['Metal·litzat',200],['Perlat',450],['Mat',350]]}];
const NEO=[null,'#2f7dff','#2bff7a','#c04bff','#ff8a1f'];
const t=(c,k)=>c.tun?.[k]||0;
const rend=c=>({max:c.m.max*(1+.09*c.motor+.02*t(c,'es')+.05*t(c,'tu')),acc:c.m.acc*(1+.16*c.motor+.05*t(c,'es')+.12*t(c,'tu')),grip:c.m.grip*(1+.09*t(c,'pn')+.05*t(c,'su')+.02*t(c,'al'))});
const cavalls=c=>Math.round((c.m.cv||100)*(1+.12*c.motor+.04*t(c,'es')+.18*t(c,'tu'))/5)*5||0;
const valorTun=c=>TUNING.reduce((a,g)=>a+(g.ops[t(c,g.k)]?.[1]||0),0);

/* ---- Dibuix des de dalt ---- */
const to=(hex,f)=>{const n=parseInt(hex.slice(1),16),c=k=>lim(Math.round((n>>k&255)*f),0,255);return`rgb(${c(16)},${c(8)},${c(0)})`};
const SPR=new Map();
function sprite(id,T,col,tun){tun=tun||{};const k=id+col+(tun.al||0)+(tun.ba||0)+(tun.ll||0)+(tun.vi||0)+(tun.fa||0);if(SPR.has(k))return SPR.get(k);if(SPR.size>260)SPR.delete(SPR.keys().next().value);
 const{c}=T,L=Math.round(T.L*1.55),W=Math.round(T.W*1.95),s=3,cv=document.createElement('canvas');cv.width=(L+10)*s;cv.height=(W+10)*s;const g=cv.getContext('2d');g.scale(s,s);g.translate(L/2+5,W/2+5);
 const l=L/2,w=W/2,X=u=>l-u*L,rr=(x,y,a,b,r)=>{g.beginPath();g.roundRect(x,y,a,b,r)},vid=tun.vi==2?'#7f93a6':tun.vi==1?'#0c1117':'#1d2a38';
 g.fillStyle='#15171b';for(const u of[c.ef,c.er])for(const y of[-w-.7,w-3.3]){rr(X(u)-5,y,10,4,1.5);g.fill()}
 if(tun.fa){g.fillStyle=to(col,.5);rr(X(c.er)+4,-w-.9,X(c.ef)-X(c.er)-8,W+1.8,1);g.fill()}
 const gr=g.createLinearGradient(0,-w,0,w);[[0,.68],[.18,1.08],[.5,1],[.8,.95],[1,.55]].forEach(q=>gr.addColorStop(q[0],to(col,q[1])));
 const p={central:7,morro:6,coupe:4.5,p911:7,descap:5.5,furgo:2,tot:1.5,pick:2}[T.forma]??3.5,cua=T.forma=='p911'?5:T.forma=='tot'||T.forma=='furgo'||T.forma=='pick'?1:3;
 const cos=()=>{g.beginPath();g.moveTo(-l+4,-w+.5);g.lineTo(l-11,-w+.5);g.quadraticCurveTo(l-3,-w+1,l-.6,-w+p+3);g.quadraticCurveTo(l+1.6,0,l-.6,w-p-3);g.quadraticCurveTo(l-3,w-1,l-11,w-.5);g.lineTo(-l+4,w-.5);g.quadraticCurveTo(-l+.4,w-1,-l,w-cua-3);g.lineTo(-l,-w+cua+3);g.quadraticCurveTo(-l+.4,-w+1,-l+4,-w+.5);g.closePath()};
 g.fillStyle=gr;g.strokeStyle='#0d1014';g.lineWidth=1;cos();g.fill();g.stroke();
 // Vinils (sota els vidres)
 g.save();cos();g.clip();if(tun.ba==1||T.fr){g.fillStyle=col=='#f2f2ee'?'#1f62c9':'#f7f4ea';g.fillRect(-l,-4.2,L,2.9);g.fillRect(-l,1.3,L,2.9)}
 if(tun.ba==3){for(const[f,q]of[['#ff7a1a',1],['#ffd23a',.6]]){g.fillStyle=f;for(let i=-3;i<=3;i++){const y=i*w/3.4;g.beginPath();g.moveTo(l,y-w/5);g.lineTo(l-L*.34*q*(i%2?.7:1),y);g.lineTo(l,y+w/5);g.fill()}}}
 if(tun.ba==4){g.fillStyle='#1f62c9';g.beginPath();g.moveTo(l,-w);g.lineTo(X(.16),-w);g.lineTo(X(.42),w);g.lineTo(X(.2),w);g.fill();g.fillStyle='#f0b51f';g.fillRect(X(1),-w,L*.12,W)}g.restore();
 const a=X(c.d),r2=X(c.r2),r1=X(c.r1),b=X(c.xc),q1=w-2.6,q2=w-4.6,tra=(x0,h0,x1,h1)=>{g.beginPath();g.moveTo(x0,-h0);g.lineTo(x1,-h1);g.quadraticCurveTo(x1+(x1>0?2:0),0,x1,h1);g.lineTo(x0,h0);g.closePath();g.fill()};
 if(c.obert){g.fillStyle='#17191d';rr(a,-q1+.6,b-a,2*q1-1.2,4);g.fill();g.fillStyle=vid;tra(b-4,q1-1,b+2,q1-.4);g.fillStyle='#7a4a2e';for(const y of[-w*.62,w*.1]){rr(a+(b-a)*.28,y,(b-a)*.3,w*.52,2);g.fill()}}
 else{g.fillStyle=vid;g.beginPath();g.moveTo(a,-q2);g.lineTo(r2,-q1);g.lineTo(r1,-q1);g.lineTo(b,-q1-.3);g.quadraticCurveTo(b+3,0,b,q1+.3);g.lineTo(r1,q1);g.lineTo(r2,q1);g.lineTo(a,q2);g.closePath();g.fill();
  g.fillStyle='#5e7f98aa';g.beginPath();g.moveTo(b-1.5,-q1+2);g.quadraticCurveTo(b+1.4,-3,b+1.2,0);g.lineTo(lim((b+r1)/2,-l,b-2),-1);g.lineTo(r1+1.5,-q1+3);g.fill();
  g.fillStyle=to(col,1.12);rr(r2,-q2,Math.max(4,r1-r2),2*q2,2.4);g.fill();if(tun.ba==1||T.fr){g.fillStyle=col=='#f2f2ee'?'#1f62c9':'#f7f4ea';g.fillRect(r2,-4.2,r1-r2,2.9);g.fillRect(r2,1.3,r1-r2,2.9)}
  if(c.cega){g.strokeStyle='#0003';g.lineWidth=.8;for(let x=r2+5;x<r1-4;x+=7){g.beginPath();g.moveTo(x,-q2+1);g.lineTo(x,q2-1);g.stroke()}}}
 if(c.caixa){g.fillStyle='#2a2c30';rr(-l+2,-w+3,a+l-3,W-6,1.5);g.fill();g.strokeStyle='#44474d';g.lineWidth=1;for(let y=-w+6;y<w-4;y+=4){g.beginPath();g.moveTo(-l+3,y);g.lineTo(a-2,y);g.stroke()}}
 if(T.forma=='tot'){g.fillStyle='#15171b';g.beginPath();g.arc(-l-.5,0,4.6,0,7);g.fill()}
 g.strokeStyle='#0004';g.lineWidth=.8;if(!c.cega&&T.forma!='mono'){g.beginPath();g.moveTo(b+4,-w+4);g.lineTo(l-4,-w+p+3);g.moveTo(b+4,w-4);g.lineTo(l-4,w-p-3);g.stroke()}
 if(c.presa){g.fillStyle='#15171b';rr((b+l)/2-3,-4,6,8,1.5);g.fill()}
 if(T.forma=='central'){g.strokeStyle='#0008';g.lineWidth=1.1;for(let x=a+2;x<r2-1;x+=3){g.beginPath();g.moveTo(x,-w*.45);g.lineTo(x,w*.45);g.stroke()}}
 const al=tun.al||c.ales||0;if(al){g.fillStyle=al==1?to(col,.7):al==2?to(col,.85):'#15171b';rr(-l-(al>1?1.6:.6),-w+1.4,al==1?2.4:al==2?4:5.4,W-2.8,1);g.fill();if(al>1){g.strokeStyle='#0d1014';g.lineWidth=.7;g.stroke()}}
 g.fillStyle='#fff3c4';const fy=-w+p;for(const e of[-1,1]){g.save();g.scale(1,e);if(T.fars=='r'){g.beginPath();g.ellipse(l-3.6,fy+2.2,2.2,2.3,0,0,7);g.fill()}else if(T.fars=='n'){rr(l-9,fy+.6,5,3.6,.8);g.fillStyle=to(col,.86);g.fill();g.fillStyle='#fff3c4';g.fillRect(l-1.8,fy+3,1.6,2.6)}else{rr(l-4.4,fy,3.4,4.4,1);g.fill()}g.restore()}
 g.fillStyle='#d3261c';for(const y of[-w+cua,w-cua-4.4]){rr(-l+.2,y,2.3,4.4,.8);g.fill()}
 g.fillStyle=to(col,.8);for(const y of[-w-1.7,w-.8]){rr(b-4,y,3.2,2.5,1);g.fill()}
 const r=escala(cv,L,W,T);SPR.set(k,r);return r}
return{FORMES,tipus,vells,NORMALS,LUXE,atzar,TRAC,TUNING,NEO,rend,cavalls,valorTun,sprite,escala,marxa,obrir}})();
