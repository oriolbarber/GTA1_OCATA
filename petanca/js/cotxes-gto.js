// Catàleg, carrosseries i textures dels cotxes de GTO1, tal com són al joc (cotxes.js i taller3d.js), ajuntats en un mòdul.
/* Catàleg de cotxes de 1990 a 2000, dibuix des de dalt i preus del tuning.
   Es carrega abans del joc. Exposa CATALEG. Les dades reals (CV, km/h, kg, 0-100) són orientatives. */
const CATALEG=(()=>{
'use strict';
const NOMS='reals'; // 'reals' o 'inventats': canvia tots els noms del joc de cop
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
/* id|marca i model reals|nom inventat|any|forma|llarg|ample|alt (mm)|CV|km/h|kg|0-100 s|tracció|preu de segona mà l’any 2000 (€, orientatiu)|freqüència|fars|canvis de forma */
const LLISTA=`
pand|SEAT Marbella|SOAT Marinada|1990|util|3475|1510|1445|40|131|680|20|D|700|3|q|hf:.55,hc:.66,r1:.36
twin|Renault Twingo|Renou Trinxat|1993|util|3433|1630|1423|55|150|790|14.5|D|3500|4|r|xc:.17,hc:.6,r1:.38
clio|Renault Clio|Renou Cleo|1991|util|3709|1616|1395|75|173|830|12.5|D|2500|5|q|
ibiz|SEAT Ibiza|SOAT Formentera|1993|util|3813|1640|1408|75|170|950|13|D|3000|6|q|
cors|Opel Corsa|Ospel Cursa|1993|util|3729|1608|1420|60|155|865|15|D|3000|5|r|
fies|Ford Fiesta|Fort Gresca|1996|util|3828|1634|1334|75|170|940|12.5|D|3800|4|r|
punt|Fiat Punto|Fial Coma|1993|util|3760|1625|1450|75|170|880|12|D|3000|4|q|
p106|Peugeot 106 Rallye|Pujol 106 Ral·li|1994|util|3564|1605|1360|100|190|810|9.6|D|4500|2|q|
saxo|Citroën Saxo VTS|Citró Trombó|1996|util|3718|1620|1360|120|205|935|8|D|7000|2|q|
golf|Volkswagen Golf GTI|Volta Minigolf GTI|1992|compacte|4020|1695|1405|115|198|1035|9.8|D|4800|4|r|
golv|Volkswagen Golf VR6|Volta Minigolf VR6|1992|compacte|4020|1695|1405|174|225|1155|7.6|D|7500|1|r|
p306|Peugeot 306|Pujol 306|1993|compacte|3995|1689|1380|90|180|1020|12|D|4200|4|q|
mega|Renault Mégane Coupé|Renou Migjorn Cupè|1996|coupe|3967|1698|1366|150|215|1095|8.6|D|8000|2|r|hf:.5
astr|Opel Astra GSi|Ospel Estel GSi|1991|compacte|4051|1691|1395|150|217|1100|8|D|4000|3|q|
xsar|Citroën Xsara|Citró Xaranga|1997|compacte|4167|1698|1405|90|182|1100|12|D|6500|3|q|
focu|Ford Focus|Fort Fogó|1998|compacte|4152|1699|1440|115|198|1150|10.3|D|10000|3|q|hf:.5,xc:.25
leon|SEAT León|SOAT Lleó|1999|compacte|4184|1742|1439|180|229|1300|7.8|D|17000|2|q|
aud3|Audi A3|Aldi Tres|1996|compacte|4152|1735|1423|125|200|1165|9.6|D|12500|3|q|portes:1
civi|Honda Civic VTi|Fonda Cívic VTi|1996|util|4180|1695|1375|160|208|1130|8|D|8500|2|q|
esco|Ford Escort RS Cosworth|Fort Escorta RS|1992|compacte|4211|1734|1425|227|232|1275|6.1|4|17000|1|q|portes:1,ales:3
delt|Lancia Delta Integrale|Llança Delta Integral|1991|compacte|3900|1770|1365|210|220|1300|5.7|4|16000|1|d|ales:1,hf:.52
impr|Subaru Impreza GT|Subirà Empresa GT|1994|berlina|4340|1690|1405|211|231|1235|6|4|14000|1|q|ales:2,presa:1
lanc|Mitsubishi Lancer Evo VI|Mitjabici Llancer VI|1999|berlina|4350|1770|1415|280|241|1360|4.7|4|29000|1|q|ales:3,presa:1
tole|SEAT Toledo|SOAT Talaia|1991|berlina|4321|1662|1424|90|181|1030|12|D|2800|4|q|r2:.72,d:.9
pass|Volkswagen Passat|Volta Passeig|1996|berlina|4675|1740|1460|125|206|1250|10.9|D|11500|3|q|
aud4|Audi A4|Aldi Quatre|1994|berlina|4479|1733|1415|125|205|1210|10.5|D|10500|3|q|
bmw3|BMW 320i|BMV Tres|1991|berlina|4433|1698|1393|150|214|1310|9.8|P|8500|3|d|
bmm3|BMW M3|BMV M Tres|1992|coupe|4433|1710|1335|286|250|1460|6|P|19000|1|d|
mbcc|Mercedes C 180|Mercè C|1993|berlina|4487|1720|1424|122|193|1290|12|P|11000|3|q|
vect|Opel Vectra|Ospel Vector|1995|berlina|4477|1707|1425|115|203|1190|11|D|6000|3|q|
lagu|Renault Laguna|Renou Llacuna|1994|berlina|4508|1752|1433|115|200|1260|11|D|5000|3|q|r2:.72,d:.9
xant|Citroën Xantia|Citró Xàntia|1993|berlina|4444|1755|1380|123|205|1220|10.5|D|4300|3|q|r2:.71,d:.9
mond|Ford Mondeo|Fort Mundial|1993|berlina|4481|1749|1428|115|205|1240|10.5|D|4300|3|q|
v850|Volvo 850 T5-R|Bolvo 850 T|1995|familiar|4709|1760|1430|240|250|1470|6.9|D|13000|1|q|
p406|Peugeot 406 Coupé|Pujol 406 Cupè|1997|coupe|4615|1780|1354|194|235|1415|7.9|D|16500|1|q|
cali|Opel Calibra|Ospel Calibre|1990|coupe|4492|1688|1320|150|223|1200|8.5|D|4500|2|q|r2:.68,d:.9
mx5|Mazda MX-5|Masdéu MX|1990|descap|3970|1675|1230|115|195|955|8.8|P|7500|2|n|
z3|BMW Z3|BMV Zeta 3|1996|descap|4025|1692|1288|140|205|1160|9.5|P|17000|1|q|xc:.4,r1:.52,r2:.64,d:.76
audt|Audi TT|Aldi Te Te|1998|coupe|4041|1764|1346|225|243|1395|6.4|4|29000|1|q|hf:.53,r2:.64,d:.86
supr|Toyota Supra|Tollota Suprema|1993|morro|4514|1811|1265|330|250|1570|5.1|P|22000|1|q|ales:3
espa|Renault Espace|Renou Espai|1997|mono|4517|1810|1690|115|178|1520|12.5|D|15000|3|q|
sceni|Renault Scénic|Renou Escènic|1996|mono|4134|1719|1615|110|183|1250|11.7|D|8500|3|q|xc:.2
kang|Renault Kangoo|Renou Cangur|1997|furgo|3995|1663|1827|65|146|1040|16|D|7500|4|r|
berl|Citroën Berlingo|Citró Birlonga|1996|furgo|4108|1719|1802|70|150|1130|16|D|6500|4|q|
vita|Suzuki Vitara|Suquet Vitamina|1990|tot|3565|1635|1665|80|140|1020|14.5|4|5000|3|r|
defe|Land Rover Defender|Terra Rovell|1990|tot|3883|1790|1990|107|130|1695|17|4|11000|2|r|xc:.29,r1:.33,hf:.58,hc:.6
hilu|Toyota Hilux|Tollota Turó|1997|pick|4690|1690|1750|90|145|1500|17|4|12000|3|q|
lx:f355|Ferrari F355|Ferreri 355|1994|central|4250|1900|1170|380|295|1350|4.7|P|78000|4|n|
lx:p911|Porsche 911|Porxo 911|1993|p911|4245|1735|1300|272|270|1370|5.6|P|42000|5|r|
lx:boxs|Porsche Boxster|Porxo Boxa|1996|descap|4315|1780|1290|204|240|1250|6.9|P|34000|5|r|xc:.30,r1:.43,r2:.57,d:.70
lx:diab|Lamborghini Diablo|Llamborda Dimoni|1990|central|4460|2040|1105|492|325|1576|4.1|P|105000|1|n|hf:.40,xc:.18,r1:.40
lx:nsx|Honda NSX|Fonda NS|1990|central|4430|1810|1170|274|270|1370|5.9|P|40000|4|n|
lx:xk8|Jaguar XK8|Jaguard XK|1996|morro|4760|1829|1296|294|250|1615|6.7|P|42000|4|r|
lx:sl50|Mercedes SL 500|Mercè SL|1990|descap|4470|1812|1293|326|250|1770|6.2|P|30000|5|q|
lx:s500|Mercedes S 500|Mercè S|1991|berlina|5113|1886|1486|326|250|1890|7.3|P|22000|5|q|
lx:db7|Aston Martin DB7|Àston Martí DB|1994|morro|4646|1830|1238|335|254|1750|5.8|P|62000|3|r|
lx:vipr|Dodge Viper|Dotze Escurçó|1992|morro|4448|1924|1118|406|266|1490|4.6|P|45000|2|q|xc:.42,r1:.53,r2:.62,d:.78,obert:1
lx:mcf1|McLaren F1|Maclarà F|1993|central|4287|1820|1140|627|386|1140|3.2|P|750000|1|q|`.trim().split('\n');
const lim=(v,a,b)=>v<a?a:v>b?b:v,tipus={};
for(const r of LLISTA){let[id,real,inv,any,f,l,w,h,cv,km,kg,s,tr,val,fq,fars,ex]=r.split('|');const luxe=id.startsWith('lx:');if(luxe)id=id.slice(3);
 const n=k=>+k,c={...FORMES[f]};(ex||'').split(',').filter(Boolean).forEach(q=>{const[k,v]=q.split(':');c[k]=+v});
 tipus[id]={id,n:NOMS=='reals'?real:inv,L:mida(l),W:mida(w),...marxa(+km,+s),
  grip:+(6.1+(tr=='4'?.7:0)+(luxe?.8:cv>140?.5:0)).toFixed(1),val:n(val),luxe,fq:n(fq),any:n(any),forma:f,c,fars,mm:[n(l),n(w),n(h)],cv:n(cv),km:n(km),kg:n(kg),s:n(s),tr}}
/* Alarma antirobatori: model:zona verda de la barra (% de l'amplada). Com més estreta, més difícil. Els que no hi són no en porten */
const ALARMES='golv:24 esco:20 impr:21 lanc:18 bmm3:19 bmw3:25 aud4:23 aud3:24 leon:22 v850:22 p406:21 audt:18 z3:20 supr:17 espa:25 mbcc:23 gt:21 sup:12 s500:16 sl50:15 boxs:15 xk8:14 nsx:14 p911:13 vipr:13 db7:11 f355:10 diab:9 mcf1:8';
// w: amplada de la zona (0-1) · t: segons que triga la marca a anar d'una punta a l'altra
const alarma=id=>{const m=ALARMES.match('(?:^| )'+id+':(\\d+)');return m?{w:m[1]/100,t:+(1.02+m[1]*.024).toFixed(2)}:null};
for(const k in tipus)tipus[k].ala=alarma(k);
// Segons que costa obrir un vehicle aparcat: segons el preu i com de modern és. Un Marbella, 1,3; un Golf GTI, 1,9; un A4, 2,6; un Ferrari, 4,9
const obrir=m=>{const t=.9+.42*Math.sqrt((m.val||2500)/1000)+Math.max(0,(m.any||1990)-1990)*.08;return+(lim(t,1.1,6)*(m.seu?.7:1)).toFixed(1)};
// Models de la primera versió: es mantenen perquè surten a les partides desades
// Mides en unitats del mapa: 8 per metre, i un 25 % més (GRAN) perquè a la pantalla es vegin bé. Les persones van igual (MIDA, a persones.js)
function mida(mm){return Math.round(mm*.08*1.25)/10}
// De les dades reals (km/h i segons de 0 a 100) a la velocitat màxima i l'acceleració del joc, en unitats per segon.
// max: 215 un cotxe de 130 km/h, 400 un Ferrari. acc: la que cal per arribar a 140, la velocitat de carrer, en t segons: 2,2 el Marbella, 0,75 el Ferrari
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
return{NOMS,FORMES,tipus,vells,NORMALS,LUXE,atzar,TRAC,TUNING,NEO,rend,cavalls,valorTun,sprite,escala,marxa,obrir}})();

/* Cotxes en 3D: forma de cada model, generador de carrosseries, textures, visor del taller i malla lleugera per al carrer. */
/* Forma pròpia de cada model, en centímetres.
 g:[batalla, voladís del davant, radi de la roda]  h:[vora del capó, base del parabrisa, base del vidre de darrere, cua, cintura davant, cintura darrere]
 v:[base parabrisa, inici del sostre, final del sostre, base del vidre de darrere] (al centre)
 a:[x baix, x dalt] vora davantera de les finestres · z: vora posterior · p:[[x,ample,inclinació]] muntants · cp:[baix,dalt] ample del muntant de darrere
 n:[exponent, fondària] cantonades de davant i darrere · ft/rt inclinació del morro i la cua · by/br fi del para-xocs · bm para-xocs de plàstic
 fr/re/co: peces dibuixades al davant, darrere i costat (lletra, punts, r=arrodonit) */
const FORMA={
/* ---- Utilitaris ---- */
pand:{g:[216,64,27],h:[86,97,98,96,92,94],v:[88,132,318,338],a:[116,146],z:[312,306],p:[[216,8,2]],cp:[16,16],n:[5,20,6,14],gn:[4,16,5,12],ft:3,rt:2,by:44,br:44,bm:2,bmc:'#4a4d51',zoc:40,zocc:'#4a4d51',st:[44,1],tu:3,ts:2,pz:.8,rw:61,cf:.98,ctr:.99,bb:4,ll:'forat8',lc:'#c9cccf',ri:.6,ny:82,nn:1,ye:70,fl:.5,mp:0,ex:[[-1,0]],
 fr:'S 0,58 70,58 72,82 0,82 r1;L 40,60 62,60 62,79 40,79 r1.5;D 0,61 37,61 37,79 0,79 r1;A 64,60 71,60 71,79 64,79 r1;C 0,69 5,69 5,72 0,72 r.5;I 0,31 30,31 30,37 0,37 r1',
 re:'R 52,58 72,58 72,76 52,76 r1;A 52,76 72,76 72,84 52,84 r1;W 40,60 50,60 50,68 40,68 r1;m 0'},
twin:{g:[235,56,27.5],h:[72,98,99,96,92,95],v:[72,150,302,330],a:[104,164],z:[296,294],p:[[200,8,2]],cp:[24,20],n:[3,44,3.8,28],gn:[2.6,34,3,24],ft:12,rt:3,by:47,br:49,bm:2,bmc:'#3d4146',zoc:32,ll:'tapa6',ye:55,ny:78,nn:1,rw:58,can:46,hx:14,
 fr:'l 38,54 58,54 66,57 69,64 60,70 48,71 39,68 r5;A 68,55 74,57 76,64 72,65 r2;S 0,60 30,60 30,62 0,62 r.5;X 6,64 30,64 30,65.6 6,65.6 r.6;E 0,68 3.4;I 0,28 34,28 34,34 0,34 r1',
 re:'R 60,54 74,54 75,78 62,78 r2;A 60,72 75,72 75,78 62,78 r2;m 0;H 0,88 50,88'},
clio:{g:[247,72,28],h:[72,97,97,92,90,95],v:[102,172,318,360],a:[140,186],z:[306,302],p:[[232,8,3]],cp:[42,34],n:[3.4,40,3.8,30],ft:9,rt:4,by:50,br:52,ye:58,bm:2,st:[46,6],ll:'tapa8',nn:1,
 fr:'S 0,63 34,63 34,68 0,69 r1;L 36,56 64,58 70,60 70,68 40,69 34,68 r2;A 70.500,60 77,61 77,67 70.500,68 r1;E 0,69 3.6;I 0,33 40,33 40,40 0,40 r1',
 re:'R 46,60 77,60 78,76 47,76 r2;W 46,66 60,66 60,70 46,70 r.5;S 0,60 45,60 45,76 0,76 r1;m 0'},
ibiz:{g:[244,78,28],h:[73,96,99,96,90,96],v:[108,172,320,366],a:[146,188],z:[318,306],p:[[232,8,3],[300,5,-3]],cp:[28,24],n:[4,34,4,28],ft:8,rt:4,by:50,br:50,ye:58,bm:1,st:[48,6],ll:'tapa7',nn:1,
 fr:'L 34,59 62,59 68,61 68,70 34,71 r2;D 3,61 31,61 31,69 3,70 r1.5;B 0,62 1,62 1,70 0,70 r.5;C 0,63 3,63 3,68 0,68 r1;A 69,61 75,62 75,69 69,70 r1;I 0,32 42,32 42,40 0,40 r1;A 50,38 62,38 62,42 50,42 r1',
 re:'R 46,64 78,64 79,80 48,80 r2;W 46,68 58,68 58,73 46,73 r.5;H 0,60 46,60;E 0,85 3.4;m 0'},
cors:{g:[244,74,28],h:[71,97,98,94,89,95],v:[100,168,312,352],a:[138,184],z:[306,300],p:[[226,8,3]],cp:[32,28],n:[2.8,50,3,38],gn:[2.4,34,2.5,30],ft:13,rt:6,by:49,br:51,ye:56,bm:2,st:[46,5],ll:'tapa9',nn:1,rw:55,
 fr:'l 38,56 58,55 66,58 69,64 62,69 46,70 38,66 r6;A 67,56 74,59 75,65 70,65 r2.5;I 0,58 24,58 28,61 24,63 0,63 r2;E 0,66 3.4;I 0,30 40,30 42,38 0,38 r3',
 re:'R 60,58 74,58 76,84 66,84 62,74 r3;A 61,68 76,68 76,74 61,74 r1;H 0,60 50,60;E 0,84 3.2;m 0'},
fies:{g:[245,79,28],h:[70,93,94,90,86,91],v:[106,168,316,362],a:[144,186],z:[306,300],p:[[230,8,3]],cp:[34,28],n:[2.9,48,3.2,36],gn:[2.4,34,2.5,30],ft:12,rt:5,by:49,br:50,ye:55,bm:2,st:[46,5],ll:'tapa7',nn:1,
 fr:'l 36,55 60,56 70,60 72,66 56,67 40,64 r4;I 0,52 20,52 27,56 20,61 0,61 r4;C 0,54.5 5,54.5 5,58.5 0,58.5 r2;I 0,30 38,30 40,38 0,38 r3;F 54,34 4;A 73,60 77,61 77,65 74,65 r1',
 re:'R 54,58 76,58 77,76 60,77 54,70 r4;W 55,60 66,60 66,65 55,65 r1;H 0,56 50,56;C 0,80 5,80 5,83 0,83 r1;m 0'},
punt:{g:[245,75,28],h:[70,98,102,98,90,98],v:[92,166,322,360],a:[130,182],z:[306,308],p:[[220,8,3]],cp:[30,26],n:[3,46,3.6,28],ft:12,rt:3,by:49,br:50,ye:56,bm:2,st:[47,5],ll:'tapa8',nn:1,
 fr:'l 36,58 62,59 70,62 70,67 38,66 r2.5;A 70.500,61 77,63 77,67 70.500,67 r1;C 0,65 11,65 11,67 0,67 r.5;I 0,30 40,30 40,38 0,38 r2;H 0,56 34,56',
 re:'H 0,64 60,64;C 0,88 10,88 10,90 0,90 r.5;m 0',zr2:'R .12,.02 .92,.02 .9,.9 .2,.9;A .12,.30 .92,.30 .92,.44 .14,.44'},
p106:{g:[238.5,68,27.5],h:[71,93,95,91,87,92],v:[100,162,300,340],a:[136,178],z:[288,284],p:[[220,8,3]],cp:[30,24],n:[3.6,38,3.8,28],ft:9,rt:4,by:48,br:50,ye:56,ll:'forat8',lc:'#f4f4f0',ri:.62,ny:76,nn:1,fl:1.5,arc:3,
 fr:'l 34,58 60,60 69,62 69,69 40,69 34,67 r2;A 69.500,62 75,63 75,69 69.500,69 r1;I 0,60 30,60 30,65 0,65 r1.5;C 0,66 3,66 3,70 0,70 r1;I 0,30 44,30 44,40 0,40 r2;C 40,50 0,50 0,50.500 40,50.500',
 re:'R 54,60 75,60 75,78 56,78 r2;W 56,62 66,62 66,67 56,67 r.5;H 0,57 50,57;m 0'},
saxo:{g:[238.5,74,28.5],h:[70,93,95,92,87,93],v:[106,168,312,356],a:[142,184],z:[302,296],p:[[226,8,3]],cp:[32,26],n:[3,46,3.4,34],ft:11,rt:5,by:48,br:50,ye:55,ll:'v5',fl:2.5,nn:0,ri:.68,al:0,
 fr:'l 34,56 58,56 70,61 71,67 48,68 34,63 r3;I 0,58 28,58 30,62 0,62 r2;C 0,64 4,64 4,66 0,66 r.5;I 0,28 44,28 48,40 0,40 r4;F 58,34 5',
 re:'R 52,59 76,59 77,78 56,78 r3;W 54,61 64,61 64,66 54,66 r1;H 0,56 48,56;m 0'},
/* ---- Compactes ---- */
golf:{g:[247.5,82,30],h:[75,96,95,91,89,93],v:[112,176,335,389],a:[150,192],z:[347,331],p:[[243,9,3]],cp:[30,26],n:[3.6,40,3.6,34],ft:7,rt:4,by:50,br:50,ye:58,bm:1,st:[47,6],ll:'v7',
 fr:'D 0,61.5 33,61.5 33,72 0,73 r1.5;L 36,61 62,62 70,64 71,71 62,73.5 36,72.5 r4;E 0,67 4.6;I 0,33 44,33 46,41 0,41 r2;A 50,53 66,53 66,57 50,57 r1;F 56,37 4',
 re:'R 47,62 78,62 80,77 47,77 r2;H 0,84 45,84;E 0,80 4;m 0'},
golv:{base:'golf',bm:0,st:[47,5],ll:'bbs',ri:.7,fl:1.2,tr:1,
 fr:'D 0,61.5 33,61.5 33,72 0,73 r1.5;l 36,61 62,62 70,64 71,71 62,73.5 36,72.5 r4;E 0,67 4.6;I 0,30 50,30 52,42 0,42 r2;F 60,36 4.5;A 52,53 66,53 66,56 52,56 r1',
 re:'R 47,62 78,62 80,77 47,77 r2;X 47,69 80,69 80,70 47,70;H 0,84 45,84;E 0,80 4;m 0',ex:[[-1,-4],[-1,4]]},
p306:{g:[258,78,29],h:[71,95,95,91,87,93],v:[112,178,322,378],a:[150,194],z:[340,322],p:[[238,8,3],[312,4,-4]],cp:[30,26],n:[3.4,44,3.4,36],ft:10,rt:6,by:50,br:50,ye:56,st:[47,5],ll:'tapa7',
 fr:'l 36,60 60,61 74,64 76,69 60,70 38,69 r2.5;I 0,61 32,61 32,65 0,65 r1.5;C 0,66 3.5,66 3.5,71 0,71 r1;I 0,30 46,30 48,40 0,40 r3;F 58,35 4',
 re:'R 48,63 80,63 81,78 50,78 r2.5;W 50,65 62,65 62,70 50,70 r1;H 0,58 48,58;m 0'},
mega:{g:[247,84,30],h:[70,94,93,92,88,93],v:[116,182,284,374],a:[156,202],z:[306,290],p:[],cp:[36,30],n:[2.8,54,2.8,46],gn:[2.3,34,2.2,46],ft:12,rt:4,by:49,br:52,ye:54,ll:'v5',ri:.67,bb:2.300,mw:56,mx:379,
 fr:'l 34,57 54,55 68,58 74,63 66,68 48,69 36,65 r6;I 0,56 27,56 30,61 0,66 r3;C 0,59 3,59 3,66 0,66 r1.5;I 0,28 48,28 52,40 0,40 r5;F 62,34 5',
 re:'R 44,64 60,63 74,65 78,72 66,78 48,77 r6;H 0,58 44,58;C 0,83 3,83 3,88 0,88 r1.5;m 0',al:1,ale:1},
astr:{g:[251.7,84,30],h:[71,96,96,93,88,94],v:[114,180,322,386],a:[152,198],z:[336,322],p:[[240,8,3]],cp:[38,32],n:[3.4,42,3.4,36],ft:9,rt:5,by:50,br:50,ye:56,st:[46,5],ll:'v5',fl:1.2,ale:1,
 fr:'l 34,60 58,60 72,63 73,70 36,70 r2.5;A 73.500,63 79,64 79,69 73.500,70 r1;I 0,60 31,60 31,67 0,68 r2;E 0,64 3.4;I 0,28 50,28 54,41 0,41 r3;F 62,35 5',
 re:'R 46,62 79,62 80,80 48,80 r2.5;A 48,75 80,75 80,80 48,80 r1;H 0,58 46,58;m 0',li:'X 60,28 82,28 82,46 60,46 r3'},
xsar:{g:[254,90,29.5],h:[70,95,99,96,87,95],v:[122,190,330,398],a:[160,206],z:[354,334],p:[[248,8,3],[322,4,-4]],cp:[28,24],n:[3,52,3,42],gn:[2.4,34,2.3,38],ft:12,rt:6,by:50,br:50,ye:54,st:[47,4],ll:'tapa7',
 fr:'l 34,57 60,57 74,62 75,68 52,69 34,64 r3;I 0,58 30,58 31,62 0,63 r2;C 0,64 4,64 4,68 0,68 r.8;I 0,28 46,28 48,39 0,39 r3;F 60,34 4',
 re:'R 52,62 80,62 81,78 58,79 r3;A 54,73 81,73 81,78 58,79 r2;H 0,58 50,58;m 0'},
focu:{g:[261.5,85,30],h:[70,99,104,97,89,99],v:[106,186,322,392],a:[146,202],z:[350,322],p:[[242,8,3],[318,4,-4]],cp:[26,22],n:[2.9,54,3.4,34],gn:[2.4,34,2.8,28],ft:14,rt:3,by:49,br:52,ye:54,st:[48,4],stc:'#2b2d30',ll:'v5',arc:3.500,fl:2,c:[[0,68.500],[14,73],[56,88],[106,99],[392,104],[409,97],[415,95]],
 fr:'l 40,54 62,56 74,64 76,72 66,69 46,62 r2.5;I 0,53 20,53 28,57 20,62 0,62 r4;C 0,55.5 5.500,55.5 5.500,59.5 0,59.5 r2;I 0,28 46,28 50,38 0,38 r3;F 60,33 5',
 re:'H 0,58 60,58;C 0,84 6,84 6,88 0,88 r2;m 0',zr2:'R .1,.02 .9,.02 .82,.86 .55,.86',rt2:1},
leon:{g:[251.3,89,31],h:[71,97,100,97,89,97],v:[120,188,334,400],a:[158,204],z:[358,338],p:[[246,8,3],[326,4,-4]],cp:[28,24],n:[3,52,3.2,38],gn:[2.4,34,2.5,32],ft:11,rt:5,by:49,br:52,ye:55,ll:'v5',ri:.7,fl:1.5,
 fr:'l 34,57 60,57 75,62 77,69 56,70 36,67 r3.5;D 3,57 30,57 32,66 3,67 r2.5;C 0,59 3.200,59 3.200,66 0,66 r1;I 0,28 50,28 54,41 0,41 r4;F 63,34 5',
 re:'R 50,66 80,65 82,80 60,82 50,77 r4;Q 62,73 5;H 0,58 52,58;C 0,84 4,84 4,89 0,89 r1;m 0'},
aud3:{g:[251.2,88,31],h:[72,97,98,94,90,96],v:[122,188,336,398],a:[160,204],z:[360,336],p:[[254,9,3]],cp:[34,30],n:[3,50,3.2,38],gn:[2.4,34,2.5,32],ft:9,rt:5,by:50,br:52,ye:56,ll:'d6',ri:.67,
 fr:'l 36,58 62,58 74,61 75,68 58,71 38,70 r4;V 0,57 27,57 31,70 0,71 r2.5 60;D 1,59 25,59 28,68 1,69 r1.500;C 0,57 27,57 27,58 0,58;J 0,64;I 0,28 50,28 54,40 0,40 r3;F 62,34 4.5',
 re:'R 50,64 82,64 83,80 54,81 r3.5;W 52,71 66,71 66,75 52,75 r1;H 0,58 50,58;J 0,87;m 0'},
civi:{g:[262,80,29],h:[68,91,94,92,84,91],v:[122,188,326,398],a:[158,204],z:[350,322],p:[[250,8,3]],cp:[34,30],n:[2.9,54,3.2,40],gn:[2.4,34,2.4,36],ft:13,rt:4,by:48,br:52,ye:52,st:[46,4],ll:'v7',ri:.68,al:0,
 fr:'l 32,55 58,56 73,60 74,66 46,66 32,62 r3;I 0,55 27,55 28,61 0,62 r2;C 0,57 3,57 3,60.500 0,60.500 r.6;I 0,28 42,28 46,38 0,38 r4;A 52,34 64,34 64,38 52,38 r1.500',
 re:'R 52,64 80,64 81,80 54,80 r2;A 54,75 81,75 81,80 54,80 r1;H 0,60 52,60;H 0,80 50,80;m 0'},
esco:{g:[255,82,31.5],h:[71,96,99,94,88,95],v:[116,182,330,398],a:[154,198],z:[346,330],p:[[246,8,3]],cp:[36,30],n:[3.2,46,3.2,40],ft:9,rt:6,by:50,br:51,ye:56,ll:'v5',ri:.71,fl:6,cosw:1,ny:80,
 fr:'l 36,59 62,60 72,63 72,69 38,69 r2;I 0,60 32,60 32,68 0,69 r1.5;C 0,62.5 5,62.5 5,66.5 0,66.5 r2;I 0,28 38,28 38,44 0,44 r2;A 44,42 62,42 62,47 44,47 r1;I 44,29 62,29 62,39 44,39 r2',
 re:'R 44,62 78,62 79,79 46,79 r2;W 46,64 58,64 58,69 46,69 r1;H 0,58 44,58;C 0,82 5,82 5,85 0,85 r2;m 0',li:'D 52,16 72,18 72,42 52,40 r2;D 88,16 104,17 104,40 88,38 r2',ez:44},
delt:{g:[248,78,30.5],h:[77,97,99,95,90,95],v:[106,158,320,368],a:[134,172],z:[314,304],p:[[216,8,2],[290,5,-3]],cp:[26,22],n:[4.5,30,4.5,26],gn:[3.400,24,3.4,22],ft:3,rt:3,by:49,br:49,ye:62,ll:'gir8',ri:.7,fl:8,tu:4,rw:60,ale:1,ny:80,c:[[0,75],[14,79],[52,92],[106,97],[368,99],[382,95],[390,93]],
 fr:'S 0,57 70,57 70,75 0,75 r1.5;O 60,66 8.500;O 41,66 7;D 0,58.500 32,58.500 32,73.500 0,73.500 r1;C 0,60 5,60 0,72 r.5;I 0,27 40,27 42,43 0,43 r2;F 58,34 6;A 46,46 66,46 66,49 46,49 r.5',
 re:'R 46,60 76,60 76,78 46,78 r1.5;A 62,72 76,72 76,78 62,78 r1;W 46,60 56,60 56,66 46,66 r.5;S 0,60 45,60 45,70 0,70 r1;m 0',li:'D 40,8 66,8 66,40 40,40 r2;B 74,0 100,0 100,34 74,30 r4',ez:46},
/* ---- Berlines ---- */
impr:{g:[252,84,30.5],h:[70,94,99,98,87,95],v:[122,184,290,352],a:[158,200],z:[322,298],p:[[236,8,3],[302,4,-4]],cp:[24,20],n:[3.4,44,3.6,34],ft:10,rt:5,by:49,br:54,ye:56,ll:'v5',ri:.68,fl:2.5,ale:2,pres:[88,62,8,46],
 fr:'l 36,57 62,58 73,61 73,67 38,67 r2;I 0,58 33,58 33,66 0,67 r2;C 0,60.5 5,60.5 5,64.5 0,64.5 r2;F 52,38 10;I 0,27 34,27 34,45 0,45 r3;A 64,48 74,48 74,51 64,51 r1',
 re:'R 42,68 78,68 79,84 44,84 r2;W 42,68 54,68 54,75 42,75 r1;H 0,64 40,64;m 0',ez:46,er:4.5},
lanc:{g:[251,92,31],h:[71,96,101,100,89,97],v:[126,186,294,354],a:[160,202],z:[326,302],p:[[238,8,3],[304,4,-4]],cp:[24,20],n:[3.8,40,3.8,32],ft:8,rt:4,by:48,br:54,ye:56,ll:'d5',ri:.72,fl:5,lc:'#e9ebec',ale:3,
 fr:'l 38,57 64,58 76,61 76,69 40,70 r2;I 0,57 34,57 34,66 0,68 r2;C 0,60 4,59 0,66 r.5;I 0,25 48,25 52,45 0,45 r4;F 63,36 8',
 re:'R 44,68 82,68 82,85 46,85 r2.5;W 46,70 58,70 58,76 46,76 r1;H 0,64 42,64;m 0',li:'D 50,10 66,10 66,40 50,38 r2;D 88,44 100,44 100,58 88,58 r2',ez:46,er:5},
tole:{g:[247,86,29],h:[74,98,102,99,90,97],v:[118,180,312,372],a:[156,196],z:[338,314],p:[[236,8,3],[306,5,-4]],cp:[26,22],n:[4.2,34,4.2,28],ft:7,rt:3,by:50,br:52,ye:60,bm:1,st:[48,7],ll:'tapa8',nn:1,rw:58,
 fr:'L 36,59 62,59 69,61 69,71 36,72 r1.5;D 0,60 34,60 34,71 0,72 r1;C 0,63 5,63 5,69 0,69 r1;A 69.500,61 76,62 76,70 69.500,71 r1;I 0,33 44,33 44,41 0,41 r1',
 re:'R 40,68 76,68 77,86 40,86 r1.5;A 40,80 77,80 77,86 40,86 r1;S 0,68 39,68 39,86 0,86 r1;m 0'},
pass:{g:[270,95,31.5],h:[72,98,104,99,92,99],v:[136,206,328,404],a:[176,222],z:[372,336],p:[[266,8,3],[338,8,-6]],cp:[26,22],n:[3,54,3,48],gn:[2.4,34,2.3,40],ft:11,rt:6,by:50,br:54,ye:56,st:[48,4],ll:'v7',ro:[[202,140],[228,144],[272,146],[318,143],[334,139]],
 fr:'l 34,59 62,59 76,63 77,69 58,71 36,70 r3;D 0,59 30,59 32,69 0,70 r2;C 0,59 30,59 30,60 0,60;E 0,64.500 4.6;I 0,29 52,29 54,39 0,39 r3;F 62,34 4',
 re:'R 42,69 82,68 84,82 46,85 r3;A 58,70 82,69 83,73 58,74 r1;H 0,64 42,64;E 0,89 4;m 0'},
aud4:{g:[261.7,92,31],h:[71,96,102,98,90,97],v:[134,200,310,382],a:[172,216],z:[352,318],p:[[256,8,3],[326,8,-6]],cp:[26,22],n:[3.2,50,3.2,44],gn:[2.4,34,2.3,38],ft:10,rt:5,by:50,br:54,ye:56,st:[48,4],ll:'d5',ri:.67,
 fr:'l 36,58 64,58 77,62 77,68 40,69 r2.5;V 0,57 31,57 34,69 0,70 r2 60;D 1,59 29,59 31,67.500 1,68.500 r1;J 0,63.500;I 0,29 46,29 50,39 0,39 r3;F 60,34 4.500;A 78,62 81,63 81,67 78,68 r.5',
 re:'R 44,69 82,69 83,84 44,84 r2;W 44,75 60,75 60,79 44,79 r.5;H 0,65 42,65;J 0,89;m 0'},
bmw3:{g:[270,72,31],h:[71,94,101,98,88,95],v:[132,196,296,358],a:[170,212],z:[318,304],p:[[250,8,3],[300,6,-5]],cp:[40,20],n:[3.8,40,3.8,36],gn:[2.7,30,2.6,28],ft:6,rt:3,by:50,br:53,ye:60,ll:'d7',ri:.66,zk:[328,.28],st:[47,4],
 fr:'S 14,60 70,60 70,71 14,71 r2;l 34,60.500 69,60.500 69,70.500 34,70.500 r2;O 42.500,65.500 4.800;O 59,65.500 4.800;D 14.500,61 32,61 32,70.500 14.500,70.500 r1;K 1.200,65.500 12.500 10.500;A 70.500,61 79,61 79,70.500 70.500,70.500 r1.500;I 0,29 44,29 44,38 0,38 r2;F 56,34 4.500',
 re:'R 40,72 78,72 78,86 40,86 r1.500;R 58,65 78,65 78,75 58,75 r1.500;A 58,80 78,80 78,86 58,86 r1;W 42,72 56,72 56,77 42,77 r.500;H 0,64 56,64;E 0,90 3.200;m 0'},
bmm3:{base:'bmw3',p:[[262,7,3]],z:[320,300],cp:[42,20],h:[70,92,100,97,86,94],v:[132,200,292,360],ll:'d5',ri:.72,fl:1.5,st:0,zk:[331,.27],dos:1,
 fr:'S 14,60 70,60 70,71 14,71 r2;l 34,60.500 69,60.500 69,70.500 34,70.500 r2;O 42.500,65.500 4.800;O 59,65.500 4.800;D 14.500,61 32,61 32,70.500 14.500,70.500 r1;K 1.200,65.500 12.500 10.500;A 70.500,61 79,61 79,70.500 70.500,70.500 r1.500;I 0,25 40,25 43,43 0,43 r3;I 47,27 68,28 70,40 49,41 r3',ex:[[-1,-4],[-1,4]],bs:2,y0:17,mk:.9},
mbcc:{g:[269,80,30.5],h:[74,97,103,99,91,97],v:[134,196,302,364],a:[172,212],z:[336,308],p:[[252,8,3],[320,5,-4]],cp:[30,26],n:[3.6,42,3.600,40],gn:[2.7,30,2.5,30],ft:7,rt:5,by:50,br:52,ye:60,zoc:44,zocc:'#5b6066',bm:2,bmc:'#5b6066',st:[45,5],stc:'#5b6066',ll:'tapa10',cr:0,
 fr:'V 0,58 24,58 27,72 0,74 r2 2.400;C 0,71.500 27,71.500 27,74 0,75.500 r1;L 31,60 60,60 60,72 33,72 r2.500;A 61,60 72,61 73,71 61,72 r2;I 0,30 46,30 46,38 0,38 r2;C 0,50 70,50 70,51.200 0,51.200',
 re:'R 42,64 78,64 79,82 44,82 r2.500;A 60,64 78,64 78,70 60,70 r1;H 0,62 42,62;C 0,82 30,82 30,84 0,84 r1;m 0;X 44,73 79,73 79,74 44,74'},
vect:{g:[264,90,30.5],h:[70,96,104,100,89,98],v:[128,198,308,376],a:[168,214],z:[348,314],p:[[252,8,3],[322,6,-5]],cp:[26,22],n:[2.9,54,3.2,44],gn:[2.4,34,2.4,34],ft:12,rt:5,by:49,br:54,ye:55,st:[48,4],ll:'tapa7',bb:2.3,
 fr:'l 34,57 60,57 74,62 76,68 54,69 36,65 r4;I 0,57 28,57 30,64 0,65 r2.500;C 0,57 28,57 28,58.200 0,58.200;E 0,61.5 3.4;I 0,29 46,29 50,38 0,38 r3;F 60,34 4',
 re:'R 46,68 80,68 82,86 56,87 48,80 r3.500;W 50,70 62,70 62,75 50,75 r1;H 0,64 44,64;C 0,89 4,89 4,92 0,92 r1.500;m 0'},
lagu:{g:[267,94,30.500],h:[71,97,104,99,90,97],v:[128,198,322,402],a:[168,214],z:[366,330],p:[[254,8,3],[326,6,-5]],cp:[26,22],n:[3,54,3.2,40],gn:[2.4,34,2.4,36],ft:12,rt:4,by:50,br:54,ye:55,st:[48,5],ll:'tapa7',
 fr:'l 32,61 62,61 78,64 78,69 34,69 r2;I 0,61 29,61 29,66 0,66 r1.500;C 0,62 4,64 0,71 r.500;I 0,28 50,28 52,41 0,41 r2;F 62,34 4',
 re:'S 0,70 80,69 82,84 0,85 r2;R 42,70 80,69 82,84 44,84 r2;X 42,76 82,76 82,77.500 42,77.500;C 0,88 3,88 3,93 0,93 r1;m 0'},
xant:{g:[274,92,30],h:[69,95,103,100,87,97],v:[130,198,312,396],a:[168,214],z:[362,322],p:[[254,8,3],[326,6,-5]],cp:[28,24],n:[3.2,50,3.600,36],gn:[2.500,34,2.4,34],ft:12,rt:5,by:49,br:54,ye:54,st:[48,5],ll:'tapa6',ro:[[194,132],[216,136],[256,138],[302,134],[318,130]],
 fr:'l 32,58 60,58 74,61 74,67 34,67 r1.500;A 74.500,61 80,62 80,66 74.500,67 r1;I 0,58 29,58 29,62 0,62 r1;C 0,64 4,64 4,68 0,68 r1;I 0,29 48,29 48,39 0,39 r2;F 60,34 4',
 re:'R 44,70 82,70 82,86 46,86 r2;A 46,81 82,81 82,86 46,86 r1;H 0,66 42,66;m 0'},
mond:{g:[270,88,30.500],h:[71,96,103,99,89,97],v:[126,196,312,384],a:[166,212],z:[352,318],p:[[252,8,3],[322,6,-5]],cp:[28,24],n:[2.9,54,3,46],gn:[2.4,34,2.4,34],ft:12,rt:6,by:50,br:53,ye:55,st:[48,5],ll:'tapa7',
 fr:'l 36,58 60,57 74,61 77,66 66,70 42,69 r4.500;I 0,57 22,57 28,61 22,65 0,65 r3;C 0,59 5,59 5,63 0,63 r2;A 77.500,63 82,64 82,67 77.500,68 r1;I 0,29 46,29 46,38 0,38 r3',
 re:'R 42,70 80,69 82,83 46,86 r3;W 46,71 60,71 60,76 46,76 r1;H 0,65 42,65;C 0,89 5,89 5,92.500 0,92.500 r2;m 0'},
v850:{g:[266.500,94,31],h:[76,98,102,98,93,97],v:[134,196,434,454],a:[172,212],z:[420,414],p:[[254,8,3],[330,8,-2]],cp:[13,13],n:[4,40,5,24],gn:[3,30,4,16],ft:6,rt:2,by:50,br:51,ye:62,st:[48,5],ll:'v5',ri:.69,rw:63,barres:1,tr:18,tu:4,ro:[[192,137],[214,141],[280,143],[420,141],[440,138]],
 fr:'l 32,62 60,62 68,63 68,73 32,73 r2;D 0,62 29,62 29,73 0,73 r1;C 0,62 29,62 29,63.200 0,63.200;C -3,73 2,73 22,62 17,62;C 0,72 29,72 29,73.200 0,73.200;A 68.500,63 76,64 76,73 68.500,73 r1.500;I 0,29 48,29 50,39 0,39 r2;F 60,34 4.500',
 re:'R 62,56 78,56 78,94 62,94 r2;A 62,74 78,74 78,82 62,82 r.500;W 62,66 78,66 78,72 62,72 r.500;H 0,56 58,56;C 0,88 16,88 16,90 0,90 r.500;m 0',zr2:'R .1,.02 .95,.02 .95,.9 .1,.9'},
/* ---- Cupès i descapotables ---- */
p406:{pz:3.5,g:[270,97,31.500],h:[67,90,99,97,84,93],v:[142,214,318,386],a:[182,230],z:[348,320],p:[[280,6,3]],cp:[32,28],n:[2.8,60,3,50],gn:[2.300,36,2.300,40],ft:14,rt:6,by:48,br:54,ye:52,ll:'v7',ri:.71,dos:1,cr:0,
 fr:'l 32,55 58,56 77,61 78,66 50,65 32,60 r3;I 0,27 50,27 56,43 0,43 r5;D 0,29 48,29 53,41 0,41 r4;C 0,56 3.500,56 3.500,62 0,62 r1;F 66,34 5',
 re:'R 42,72 82,71 84,82 46,84 r3;W 42,73 56,73 56,77 42,77 r1;H 0,64 60,64;C 0,88 3,88 3,93 0,93 r1;m 0'},
cali:{pz:3.5,g:[260,92,30.500],h:[65,88,98,96,82,92],v:[134,204,310,394],a:[172,220],z:[356,316],p:[[262,7,3]],cp:[30,26],n:[3,54,3.200,42],gn:[2.400,36,2.300,44],ft:14,rt:5,by:48,br:53,ye:50,st:[45,4],ll:'v5',ri:.68,dos:1,
 fr:'l 36,57 62,58 74,60 74,64.500 36,63 r1;I 0,56 32,57 32,62 0,62 r1;E 0,59.500 3.2;I 0,28 48,28 50,39 0,39 r3;A 54,46 68,46 68,49 54,49 r1;F 60,34 4.500',
 re:'R 42,68 79,68 80,82 42,82 r1.500;A 60,76 80,76 80,82 60,82 r1;H 0,64 42,64;E 0,87 3.200;m 0'},
mx5:{g:[226.500,76,29],h:[62,86,86,82,79,83],v:[118,0,0,0],obert:1,n:[2.500,62,2.600,56],ft:16,rt:9,by:46,br:50,ye:46,ll:'v7',ri:.64,ob:[150,262,58],pb:[126,170,121,61],s:[[0,56],[40,65],[76,70],[118,76],[200,79],[290,80],[350,78],[397,72]],c:[[0,59],[16,65],[60,77],[118,86],[262,86],[330,86],[384,81],[397,76]],caparra:'#17181a',cw:58,gwd:60,sh:0,pas:7,
 fr:'I 0,28 26,29 36,35 26,41 0,42 r6;A 44,44 62,45 64,49 46,49 r2;H 38,54 62,56;H 0,53 60,55',
 re:'R 38,62 62,62 71,66 71,72 58,76 40,75 r5;A 58,66 68,67 68,71 58,72 r2;H 0,52 60,53;m 0',li:'H 18,34 40,38 38,64 16,54'},
z3:{g:[244.600,70,31],h:[66,90,90,84,82,86],v:[162,0,0,0],obert:1,n:[3,50,3,44],ft:10,rt:7,by:47,br:51,ye:50,ll:'v5',ri:.69,ob:[196,288,58],pb:[168,210,125,62],s:[[0,60],[34,68],[70,76],[162,79],[230,80],[310,84],[360,82],[402,76]],c:[[0,63],[16,68],[80,82],[162,90],[288,89],[340,88],[390,83],[402,79]],caparra:'#17181a',fl:2.500,cw:60,
 fr:'l 38,55 58,54 72,59 72,66 58,67 40,64 r4;K 1.200,57 15 9;A 72.500,59 78,61 78,65 72.500,66 r1.500;I 0,27 42,27 44,39 0,39 r4;F 56,33 4.500',
 re:'R 44,63 64,62 74,65 74,74 60,76 58,70 44,70 r3;A 60,71 74,71 74,75 60,76 r1.500;H 0,55 60,55;E 0,79 3.200;m 0',co:'X 116,56 134,56 132,66 118,66 r1.500;C 116,60.500 134,60.500 134,61.500 116,61.500'},
audt:{g:[242,88,32],h:[72,94,95,86,88,92],v:[128,194,268,384],a:[166,212],z:[326,276],p:[[262,5,2]],cp:[38,30],n:[2.500,66,2.500,60],gn:[2.300,36,2.100,50],ft:12,rt:9,by:48,br:50,ye:54,ll:'v6',ri:.71,fl:3.500,dos:1,rw:56,mw:54,lw:4,
 fr:'l 38,54 58,54 71,60 70,68 54,69 40,64 r4;I 0,53 24,53 26,60 0,61 r2.500;J 0,57;I 0,27 26,27 28,42 0,42 r3;I 38,28 58,29 60,41 40,41 r3',
 re:'R 48,62 66,62 74,66 72,76 58,78 48,72 r4;W 54,68 64,68 64,73 54,73 r2;H 0,55 60,55;J 0,79;m 0',c:[[0,70],[16,75],[70,89],[128,94],[340,96],[384,86],[404,79]],pz:4.5,ro:[[190,126],[212,132.5],[236,134.6],[262,132],[284,126]]},
supr:{pz:4,g:[255,95,32],h:[62,84,95,92,79,89],v:[146,214,296,396],a:[186,232],z:[356,306],p:[[274,7,3]],cp:[32,28],n:[2.500,72,2.700,54],gn:[2.300,38,2.100,56],ft:18,rt:7,by:46,br:52,ye:46,ll:'v5',ri:.71,fl:3,dos:1,rw:56,ale:2,
 fr:'l 36,51 58,52 74,57 76,64 60,64 40,59 r4;O 52,57.500 4.500;O 64,60 4;I 0,25 30,25 34,40 0,41 r4;I 42,27 64,28 68,39 46,39 r4',
 re:'S 42,60 80,59 82,77 46,79 r5;Q 52,69 7;Q 67,69 6;q 77,69 3.500;H 0,56 42,56;m 0',ez:46,er:5,hx:20},
/* ---- Monovolums, furgonetes i tot terreny ---- */
espa:{g:[270,94,31],h:[76,108,104,100,98,101],v:[96,186,430,446],a:[142,202],z:[424,414],p:[[232,8,3],[332,8,0]],cp:[14,14],n:[2.900,56,4.500,26],gn:[2.400,40,4,18],ft:15,rt:2,by:52,br:54,ye:58,st:[52,5],ll:'tapa7',rw:68,ro:[[182,162],[206,167],[290,169],[410,166],[436,161]],sn:0,
 fr:'l 34,60 62,61 78,67 80,74 58,73 36,69 r3.500;I 0,61 30,61 31,68 0,69 r2;C 0,62 4,66 0,75 r.500;I 0,29 50,29 52,41 0,41 r3;F 62,35 4.500',
 re:'H 0,58 60,58;R 64,60 80,60 80,99 66,99 r2;A 64,74 80,74 80,82 64,82 r1;C 0,90 3,90 3,96 0,96 r1;m 0',zr2:'R .1,.02 .9,.02 .85,.5 .15,.5',barres:0},
sceni:{g:[258,82,30],h:[74,106,103,99,95,100],v:[88,176,376,402],a:[130,192],z:[378,366],p:[[222,8,3],[306,8,0]],cp:[18,18],n:[2.800,54,3.800,30],gn:[2.400,38,3.200,24],ft:14,rt:3,by:51,br:53,ye:56,st:[51,5],ll:'tapa6',rw:63,
 fr:'l 34,60 56,58 72,63 76,70 62,73 42,71 r5.500;I 0,60 28,60 31,66 0,70 r3;C 0,62 3.500,62 3.500,70 0,70 r1.500;I 0,29 46,29 48,40 0,40 r4;F 58,35 4.500',
 re:'R 54,58 78,58 79,82 64,83 56,74 r3;A 58,70 79,70 79,76 60,76 r1;H 0,56 52,56;C 0,88 3.500,88 3.500,94 0,94 r1;m 0'},
kang:{g:[260,77,30],h:[82,112,112,106,103,106],v:[92,160,388,394],a:[126,174],z:[372,370],p:[[220,9,2]],cega:1,cp:[12,12],n:[3,50,6,14],gn:[2.600,34,6,10],ft:12,rt:1,by:52,br:52,ye:62,bm:2,bmc:'#4a4e53',st:[54,8],ll:'forat8',lc:'#aeb3b7',ri:.6,rw:69,ner:5,tr:8,tf:20,ro:[[156,174],[180,181],[270,183],[372,181],[392,178]],nn:1,mk:1.2,pr:372,p4:1,
 fr:'l 34,64 58,63 70,68 73,75 58,79 38,77 r6;I 0,62 27,62 29,68 0,72 r3;C 0,66 3.500,66 3.500,74 0,74 r1.500;A 71,66 77,69 78,75 74,75 r2;I 0,31 44,31 44,40 0,40 r2',
 re:'R 68,60 80,60 80,100 68,100 r1.500;A 68,82 80,82 80,90 68,90 r.500;H 0,54 0,180;X 4,86 14,86 14,90 4,90 r1;m 0',co:'H 224,62 372,62 372,64 224,64'},
berl:{g:[269,84,30],h:[80,110,112,106,101,106],v:[100,164,398,404],a:[134,178],z:[384,380],p:[[228,9,2]],cega:1,cp:[12,12],n:[3,52,6,14],gn:[2.600,34,6,10],ft:13,rt:1,by:52,br:52,ye:60,bm:2,bmc:'#3c4045',st:[54,8],ll:'tapa6',rw:71,ner:4,tr:8,ro:[[160,172],[184,178.500],[270,180],[384,178],[402,175]],nn:1,mk:1.2,p4:1,pr:384,
 fr:'l 36,60 60,61 76,67 78,75 60,75 40,70 r3.500;I 0,62 32,62 33,68 0,68 r2;C 0,70 5,70 5,75 0,75 r1;I 0,31 46,31 46,41 0,41 r2;A 77,66 82,69 83,75 79,75 r1.500',
 re:'R 70,58 82,58 82,98 70,98 r1.500;A 70,80 82,80 82,88 70,88 r.500;W 70,66 82,66 82,71 70,71 r.500;H 0,54 0,178;X 4,86 14,86 14,90 4,90 r1;m 0'},
vita:{g:[220,62,34],h:[95,111,112,110,106,108],v:[104,140,322,338],a:[124,152],z:[322,316],p:[[214,9,1]],cp:[16,16],n:[5,20,6,14],gn:[4.500,14,5,10],ft:4,rt:1,by:58,br:58,ye:78,bm:2,bmc:'#33363a',y0:34,pas:16,tu:3,ts:2,pz:.8,rw:64,ll:'forat8',lc:'#f0f0ec',ri:.56,arc:8,fl:3,roda:92,bb:4,ny:95,yf:2,yr:2,ale:0,gir:1,
 fr:'S 0,72 71,72 71,91 0,91 r2;O 55,82 8.500;D 0,74 42,74 42,90 0,90 r1;A 40,60 62,60 62,65 40,65 r1',
 re:'R 60,62 76,62 76,72 60,72 r1;H 58,60 58,108;A 60,72 76,72 76,77 60,77 r1'},
defe:{g:[236,60,39],h:[112,122,124,122,116,118],v:[108,122,362,372],a:[116,130],z:[346,346],p:[[210,10,0],[232,1,0]],cp:[18,18],n:[8,8,8,8],gn:[8,6,8,6],ft:1,rt:1,by:62,br:58,ye:90,y0:42,pas:22,tu:2,ts:1,pz:.2,rw:69,ll:'forat6',lc:'#e9e7df',ri:.52,arc:9,fl:2,roda:104,rp:0,bb:7,ny:98,yf:0,yr:0,sn:'#f1efe8',def:54,cf:.86,ctr:.97,df:0,ro:[[120,190],[140,197],[240,199],[350,197],[366,192]],tf:8,tr:6,s:[[0,108],[30,112],[60,114],[110,116],[388,118]],c:[[0,109],[10,113],[60,119],[108,122],[372,124],[388,122]],mk:1.05,mn:1,c2:0,
 fr:'X 0,64 40,64 40,102 0,102 r1;D 0,66 38,66 38,100 0,100 r1 3.200;O 54,92 9.500;W 54,75 3.200;q 65,77 3.600;W 66,86 2.600;H 42,60 42,110',
 re:'Q 68,82 4.200;q 68,94 4.200;W 58,66 3.600;H 52,60 52,122;H 50,60 50,122'},
hilu:{g:[285,78,35],h:[92,108,108,104,101,104],v:[122,168,268,288],a:[148,180],z:[276,266],p:[[208,9,2]],cp:[20,18],n:[4.500,30,8,8],gn:[3.500,22,5,14],ft:6,rt:0,by:62,br:62,ye:74,y0:36,pas:12,tu:4,ts:2,pz:1.500,rw:62,ll:'v5',ri:.58,arc:5,fl:5,caixa:[300,462,40],bb:4,ny:88,p4:1,pr:276,ez:40,nm:1,
 fr:'l 38,68 62,68 70,70 70,82 38,82 r2;V 0,69 35,69 35,82 0,82 r1.500 50;D 1,70.500 33.500,70.500 33.500,80.500 1,80.500 r1;C 0,73 5,73 5,78 0,78 r2;A 70.500,70 78,71 78,81 70.500,82 r1.500;I 0,42 46,42 46,54 0,54 r2;F 58,50 5',
 re:'R 68,66 80,66 80,96 68,96 r1;A 68,84 80,84 80,90 68,90 r.500;C 0,48 74,48 74,60 0,60 r2;H 64,62 64,103;X -8,90 8,90 8,95 -8,95 r1;m 0',mr:54,co:'H 292,40 292,104'},
/* ---- Esportius i luxe ---- */
f355:{pz:3.5,g:[245,102,32],h:[56,85,92,84,79,86],v:[122,196,276,372],a:[160,210],z:[296,290],p:[[262,4,-4]],cp:[40,30],n:[2.7,62,3.4,34],ft:30,rt:3,by:44,br:46,ye:40,gw:73,rw:52,tu:8,ll:'v5',ri:.71,pas:9,cf:.9,yr:3,dos:1,
 fr:'I 0,27 46,27 48,37 0,38 r3;W 54,33 74,34 80,36 80,41 56,40 r2;E 0,46 2.6;F 62,28 4;H 26,54 60,58',
 re:'I 0,58 70,58 70,74 0,74 r3;Q 34,66 7;Q 54,66 7;S 0,20 82,20 82,33 0,33 r2;m 0',co:'X 262,42 292,44 288,64 254,58 r4',li:'H 26,34 52,38 50,66 24,58;D 376,6 408,6 406,56 376,60 r3',ex:[[1,-5],[1,5],[-1,-5],[-1,5]],ez:40,er:4,na:1},
p911:{g:[227,98,32],h:[66,88,88,72,82,84],v:[136,186,250,372],a:[170,202],z:[318,262],p:[[262,4,0]],cp:[34,26],n:[2.500,62,2.500,62],gn:[2.400,34,2.100,56],ft:12,rt:9,by:46,br:50,ye:46,gw:66,rw:50,tu:8,fl:4,ll:'v5',ri:.71,pas:10,dos:1,c:[[0,58],[16,63],[70,74],[136,88],[300,92],[372,82],[400,73],[424,64]],pz:5,ro:[[182,122],[202,128],[222,130],[246,127],[266,121]],s:[[0,58],[36,72],[70,77],[98,78],[170,81],[270,84],[330,82],[380,74],[424,62]],hx:16,cf:.88,ctr:.90,
 fr:'l 50,50 64,49 74,56 72,66 60,67 50,60 r7;I 0,27 28,27 30,35 0,35 r2;A 44,33 66,34 68,40 46,40 r3;F 38,31 3.500;H 0,48 60,50',
 re:'R 0,55 80,54 80,62 0,63 r1.500;A 60,55 79,54.500 79,61 60,62 r1;H 0,48 70,48;S 0,20 60,20 60,28 0,28 r2;C 0,66 12,66 12,67.500 0,67.500 r.500;m 0',mr:41,li:'D 379,0 402,0 400,46 379,48 r3',ex:[[1,0],[-1,0]],ez:52,er:4.500,na:1},
boxs:{g:[241.500,94,32],h:[62,86,88,78,80,84],v:[134,0,0,0],obert:1,n:[2.500,62,2.500,60],ft:15,rt:9,by:46,br:49,ye:46,ll:'v5',ri:.71,ob:[166,266,59],pb:[142,186,126,62],s:[[0,56],[50,68],[94,75],[150,79],[240,82],[330,82],[390,74],[431,64]],c:[[0,58],[16,63],[70,76],[134,86],[266,88],[330,86],[396,77],[431,68]],caparra:'#17181a',fl:3,arcs:20,arcp:1,cw:56,
 fr:'l 40,49 60,50 74,56 74,63 58,63 42,58 r5;A 42,49 56,48 64,53 56,55 44,53 r2.500;I 0,26 22,26 24,35 0,35 r3;I 34,27 58,28 62,37 38,37 r3;C 0,55 2.500,55 2.500,58.500 0,58.500 r1',
 re:'R 42,58 64,57 76,60 76,68 58,71 44,67 r4;A 62,60 76,60 76,66 64,67 r2;H 0,51 60,51;m 0;C 0,73 12,73 12,74.500 0,74.500',co:'X 270,46 290,46 286,62 268,58 r3',ex:[[0,0]],er:5,mr:43},
diab:{pz:3,g:[265,104,33.500],h:[52,82,90,84,74,84],v:[114,196,258,330],a:[160,214],z:[290,276],p:[],cp:[34,26],n:[3,62,4,28],ft:32,rt:4,by:42,br:44,ye:34,gw:74,rw:50,tu:10,ll:'v5',ri:.70,pas:14,fl:4,yr:2,cf:.86,dos:1,c:[[0,50],[20,56],[70,70],[114,82],[330,92],[420,88],[446,84]],s:[[0,46],[50,60],[104,79],[160,75],[250,82],[369,88],[446,82]],
 fr:'I 0,24 34,24 36,33 0,33 r2;A 46,32 72,33 74,38 48,38 r2;W 46,25 60,25 60,31 46,31 r2;H 36,48 70,50',
 re:'S 0,52 84,52 84,74 0,74 r3;Q 44,63 7;Q 62,63 7;q 77,63 4;D 0,54 34,54 34,72 0,72 r1;S 0,20 90,20 90,40 0,40 r4;m 0',mr:46,co:'X 268,36 300,38 296,60 262,50 r4;X 284,72 304,78 300,86 282,82 r3',li:'H 24,44 56,48 54,74 22,64;D 336,4 420,4 416,46 336,50 r3',ex:[[1,-14],[1,-4],[-1,14],[-1,4]],ez:12,er:4,na:1},
nsx:{pz:3.5,g:[253,100,32],h:[56,82,94,90,77,88],v:[124,194,270,346],a:[164,212],z:[306,288],p:[[262,4,2]],cp:[32,26],n:[2.700,64,3.400,40],ft:28,rt:4,by:44,br:50,ye:40,gw:73,rw:52,tu:8,ll:'v7',ri:.70,pas:13,sn:'#101113',cf:.9,dos:1,c:[[0,54],[20,60],[70,72],[124,82],[346,95],[420,92],[443,88]],s:[[0,50],[50,63],[100,77],[164,78],[260,82],[353,88],[443,86]],pc:0,
 fr:'I 0,25 34,25 36,34 0,34 r3;A 50,40 74,42 76,46 52,45 r1.500;W 44,27 62,28 62,34 46,34 r2;H 34,50 70,53',
 re:'R 0,66 82,66 83,78 0,78 r3;X 0,66 18,66 18,78 0,78 r1;W 20,68 34,68 34,76 20,76 r1;A 62,67 82,67 82,71 62,71 r1;S 0,22 70,22 70,32 0,32 r3;m 0',mr:44,co:'X 262,50 286,52 282,72 256,66 r3',li:'H 22,36 50,40 48,68 20,60;S 350,0 372,0 372,58 350,62 r3',ale:1,ex:[[1,0],[-1,0]],ez:44,er:4.500,na:1},
xk8:{pz:4,g:[259,96,32],h:[69,88,94,86,80,87],v:[168,238,322,398],a:[206,254],z:[352,320],p:[[290,5,3]],cp:[32,26],n:[2.500,72,2.600,64],gn:[2.300,36,2.200,48],ft:20,rt:12,by:48,br:52,ye:46,ll:'v5',ri:.70,cr:1,dos:1,rw:52,tu:8,c:[[0,64],[16,70],[80,81],[168,88],[398,94],[440,88],[476,78]],s:[[0,61],[50,72],[96,78],[180,79],[300,85],[380,85],[476,74]],hx:20,
 fr:'I 0,36 20,36 30,42 20,49 0,49 r6;C 0,42 26,42 26,43.200 0,43.200;l 44,51 60,50 73,55 74,62 60,63 45,58 r5.5;I 0,25 40,25 42,32 0,32 r3;F 54,33 4.500',
 re:'R 46,62 66,61 76,64 74,72 58,76 46,72 r5;W 48,64 58,64 58,68 48,68 r2;H 0,54 60,54;C 0,76 14,76 14,77.500 0,77.500 r.500;m 0',ex:[[1,0],[-1,0]],er:4},
sl50:{g:[251.500,88,31.500],h:[70,90,92,88,83,88],v:[158,0,0,0],obert:1,n:[3.400,46,3.600,44],ft:7,rt:5,by:49,br:52,ye:56,ll:'forat8',lc:'#c9ced2',ri:.68,ob:[192,300,64],pb:[164,210,128,68],s:[[0,66],[40,74],[88,80],[170,83],[300,88],[400,87],[447,82]],c:[[0,68],[16,73],[90,84],[158,90],[300,93],[400,91],[438,88],[447,85]],caparra:'#1c1d20',sc:0,zoc:42,zocc:'#6a7076',
 fr:'V 0,58 25,58 27,68 0,69 r2 60;D 1,59.500 24,59.500 25.500,67 1,67.500 r1 2.200;E 0,63 6;L 32,58 62,58 62,69 32,69 r2.500;A 63,58 76,59 76,69 63,69 r2;I 0,30 46,30 46,38 0,38 r2',
 re:'R 42,64 80,64 80,80 42,80 r1.500;X 42,69 80,69 80,70 42,70;X 42,74 80,74 80,75 42,75;H 0,60 42,60;E 0,84 3.200;C 0,79 24,79 24,81 0,81;m 0',ex:[[-1,-4],[-1,4]]},
s500:{g:[314,88,32.500],h:[79,100,106,102,95,101],v:[146,212,354,416],a:[186,228],z:[386,358],p:[[272,8,3],[362,7,-5]],cp:[30,26],n:[4,40,4,38],gn:[2.900,30,2.700,30],ft:6,rt:5,by:52,br:54,ye:62,st:[48,10],stc:'#5c6268',zoc:44,zocc:'#5c6268',ll:'forat8',lc:'#c4c9cd',ri:.66,cr:1,rw:66,
 fr:'V 0,60 26,60 30,77 0,80 r2 2.600;C 0,76.500 30,76.500 30,79 0,81.500 r1;L 34,62 66,62 66,76 36,76 r2.500;A 67,62 80,63 80,76 67,76 r2;I 0,30 50,30 50,38 0,38 r2;C 0,52 78,52 78,53.500 0,53.500',
 re:'R 46,66 86,66 86,86 46,86 r2;A 66,66 86,66 86,72 66,72 r1;X 46,76 86,76 86,77 46,77;H 0,64 44,64;E 0,96 3.800;C 0,86 34,86 34,88 0,88 r1;m 0',ex:[[1,0],[-1,0]]},
db7:{pz:4,g:[259,92,32.500],h:[69,86,93,87,78,86],v:[164,234,314,392],a:[202,250],z:[346,314],p:[[286,5,3]],cp:[32,26],n:[2.500,70,2.600,60],gn:[2.300,36,2.200,48],ft:18,rt:11,by:47,br:52,ye:46,ll:'v5',ri:.72,cr:1,dos:1,rw:52,tu:8,c:[[0,64],[16,70],[80,80],[164,86],[392,93],[436,88],[465,80]],s:[[0,61],[50,72],[92,78],[176,77],[290,82],[372,85],[465,76]],hx:20,
 fr:'D 0,37 22,37 32,42 24,49 12,51 0,52 r3;C 0,51 14,50.500 14,52 0,53 r.5;l 45,52 60,51 73,56 74,63 60,64 45,59 r5.5;I 0,25 38,25 42,33 0,33 r3;F 56,34 4.500;A 48,42 62,43 62,46 48,46 r1.500',
 re:'R 46,64 64,63 75,66 74,74 58,77 46,73 r4;A 62,66 74,67 74,71 62,72 r2;H 0,54 60,54;m 0',ex:[[1,0],[-1,0]],er:4,co:'X 140,50 156,50 154,62 142,62 r2;C 140,55.500 156,55.500 156,56.500 140,56.500'},
vipr:{pz:4,g:[244,80,33],h:[62,86,96,86,79,90],v:[178,234,288,392],a:[212,246],z:[326,286],p:[],cp:[34,28],n:[2.500,68,2.800,48],gn:[2.300,34,2.200,46],ft:18,rt:8,by:46,br:52,ye:46,ll:'v5',ri:.72,fl:5,dos:1,rw:52,tu:8,c:[[0,56],[16,64],[80,82],[178,86],[364,97],[410,91],[445,84]],s:[[0,54],[40,69],[80,80],[178,78],[290,86],[340,90],[445,80]],hx:20,can:0,lw:5,
 fr:'I 0,28 36,28 40,42 0,43 r4;S 0,34 40,34 40,36 0,36;H 0,34 0,43;l 44,50 58,49 72,56 74,64 60,64 46,58 r4;F 58,34 5;A 48,41 66,42 66,45 48,45 r1.500',
 re:'R 48,62 68,61 76,64 76,74 60,76 48,72 r4;A 66,64 76,65 76,69 66,70 r2;H 0,54 60,54;S 0,20 60,20 60,28 0,28 r2;m 0',co:'X 128,40 172,42 164,68 146,72 r5;C 178,31 292,31 292,27 178,27 r2',li:'X 96,8 112,8 112,30 96,34 r3',na:1,ex:[[1,-4],[1,4]],ez:12},
mcf1:{pz:4,g:[272,90,33],h:[56,84,96,86,78,88],v:[106,184,252,352],a:[148,204],z:[272,264],p:[],cp:[30,24],n:[2.700,62,3.200,40],gn:[2.200,44,2.100,60],ft:26,rt:5,by:44,br:50,ye:40,gw:68,rw:46,tu:9,ll:'v5',ri:.70,pas:13,dos:1,cf:.9,yr:2,c:[[0,54],[20,60],[60,74],[106,84],[352,97],[400,91],[429,84]],s:[[0,50],[50,66],[90,79],[150,77],[250,83],[362,90],[429,84]],
 fr:'I 14,26 36,26 38,35 14,35 r3;A 46,34 70,36 72,40 48,39 r1.500;H 0,44 60,46;E 0,47 2.200',
 re:'S 0,56 78,56 78,78 0,78 r3;D 0,58 30,58 30,76 0,76 r1;Q 44,67 7;Q 62,67 7;S 0,20 78,20 78,34 0,34 r3;m 0',mr:46,co:'X 262,46 292,50 286,72 254,62 r4;H 112,40 140,66',li:'l 22,30 48,42 52,58 36,60 20,44 r5;L 24,34 50,46 52,56 38,58 22,46 r4;D 330,30 390,34 388,48 330,46 r2;S 356,0 398,0 396,30 356,26 r4',ex:[[1,-10],[1,0],[-1,0],[-1,10]],ez:4,er:4,na:1},
/* ---- Serveis i cotxes antics de les partides desades ---- */
pop:{base:'ibiz',mm:[3813,1640,1408]},ber:{base:'bmw3',mm:[4433,1698,1393]},gt:{base:'cali',mm:[4492,1688,1320]},sup:{base:'f355',mm:[4250,1900,1170]},pick:{base:'hilu',mm:[4690,1690,1750]},
fur:{mm:[4860,1920,2080],g:[300,88,33],h:[94,120,122,114,112,114],v:[92,166,474,482],a:[130,182],z:[462,458],p:[[238,10,2]],cega:1,cp:[12,12],n:[3.4,46,7,14],gn:[2.8,34,7,10],ft:14,rt:1,by:56,br:54,ye:66,y0:26,bm:2,bmc:'#3c4045',st:[58,8],ll:'forat8',lc:'#aeb3b7',ri:.6,rw:80,ner:5,tr:8,tf:20,nn:1,mk:1.25,pr:300,p4:1,d0:128,
 fr:'l 36,68 62,68 76,72 78,82 60,83 38,80 r3;I 0,68 32,68 34,80 0,82 r2;C 0,72 5,72 5,78 0,78 r2;I 0,34 50,34 50,46 0,46 r2;A 77,72 83,74 83,82 78,82 r1',
 re:'R 76,62 90,62 90,100 76,100 r1.5;A 76,82 90,82 90,90 76,90 r.5;H 0,58 0,200;X 4,92 14,92 14,96 4,96 r1;m 0',co:'H 304,56 304,112;H 304,74 462,74'},
amb:{base:'fur',ro:[[162,200],[186,208],[280,208],[458,208],[478,204]],st:0,bmc:'#d8dad6',col:'#f4f5f2',ner:0,sir:1,co:'#e8671c 60,62 470,62 470,74 60,74;#f3d21b 60,76 470,76 470,82 60,82;H 304,56 304,112'},
taxi:{base:'tole',mm:[4321,1662,1424],bm:1,co:'#f2c012 152,28 324,28 330,96 152,94'},
poli:{base:'xsar',mm:[4167,1698,1405],bm:0,st:0}};
/* Els que tenen base n'hereten la forma i només canvien el que cal */
for(const k in FORMA){const b=FORMA[FORMA[k].base];if(b)FORMA[k]={...b,...FORMA[k]}}
/* Generador de carrosseries. Cada model surt de mides i corbes pròpies (formes.js), en centímetres:
   x = distància des del para-xocs del davant, y = alçada, z = distància al centre. */
const Carro=(()=>{
'use strict';
const PI=Math.PI,{min,max,abs,sin,cos,hypot,sqrt,sign,floor,round}=Math,lim=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,su=(a,b,x)=>{x=lim((x-a)/(b-a),0,1);return x*x*(3-2*x)};
// Corba suau que passa per punts [x,y] sense fer panxa (Hermite monòtona)
function corba(P){const n=P.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((P[i+1][1]-P[i][1])/((P[i+1][0]-P[i][0])||1e-6));for(let i=0;i<n;i++)m.push(i==0?d[0]:i==n-1?d[n-2]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));
 return x=>{if(x<=P[0][0])return P[0][1];if(x>=P[n-1][0])return P[n-1][1];let i=0;while(x>P[i+1][0])i++;const h=P[i+1][0]-P[i][0],t=(x-P[i][0])/h,a=t*t,b=a*t;return(2*b-3*a+1)*P[i][1]+(b-2*a+t)*h*m[i]+(3*a-2*b)*P[i+1][1]+(b-a)*h*m[i+1]}}
/* Planta tancada (mitja): davant arrodonit (superel·lipse d'exponent n i fondària d), costat i darrere */
function planta(x0,x1,w,dF,nF,dR,nR){return{x0,x1,dF,dR,
 f(k){const a=lim(k,0,1)*PI/2;return[x0+dF*(1-Math.pow(cos(a),2/nF)),w(x0+dF*(1-Math.pow(cos(a),2/nF)))*Math.pow(sin(a),2/nF)]},
 s(k){const x=lerp(x0+dF,x1-dR,k);return[x,w(x)]},
 r(k){const a=(1-lim(k,0,1))*PI/2,x=x1-dR*(1-Math.pow(cos(a),2/nR));return[x,w(x)*Math.pow(sin(a),2/nR)]}}}
const QF=k=>k<.5?k*.9:.45+(k-.5)*1.1; // més mostres a la cantonada
function forma(m){const F=FORMA[m.id]||FORMA.golf,mm=F.mm||m.mm,L=mm[0]/10,W=mm[1]/20,H=mm[2]/10,[wb,fo,r]=F.g;const [hl,hc,dk,tl,b0,b1]=F.h;const[gf,rf,rr,gr]=F.obert?[F.v[0],F.v[0]+60,L-120,F.ob[1]+16]:F.v;
 const [nf,df,nr,dr]=F.n||[3,48,3.2,42],xf=fo,xr=fo+wb,ra=r+(F.ra||4.5),y0=F.y0||20,cf=F.cf??.95,cr=F.ctr??.955;
 const w=corba([[0,W*cf],[df,W*lerp(cf,1,.55)],[xf+30,W*.995],[L*.5,W],[xr,W*.998],[L-dr,W*lerp(cr,1,.6)],[L,W*cr]]),C=planta(0,L,w,df,nf,dr,nr);
 const top=2*r+(F.pas||9),low=(y,x0)=>y;
 const c=corba(F.c||[[0,hl-1.5],[14,hl+1],[gf*.5,lerp(hl,hc,.62)],[gf,hc],[gr,dk],[L-6,tl],[L,tl-1.5]]);
 const s=corba(F.s||[[0,hl-3],[xf-34,max(lerp(hl,b0,.3),top-6)],[xf,max(lerp(hl,b0,.6),top)],[gf+34,b0],[xr-60,lerp(b0,b1,.8)],[xr,max(b1,top)],[L,tl-3]]);
 const sill=x=>y0+(F.yf||4)*su(xf,0,x)+(F.yr||8)*su(xr,L,x);
 // Quant s'endinsa la paret segons l'alçada, al costat, davant i darrere
 const ft=F.ft??9,rt=F.rt??6,bY=F.by||48,bs=F.bs??1.6,br=F.br||bY,ye=F.ye||50,tu=F.tu??5,ts=F.ts??5;
 const costat=(y,x)=>{const S=s(x),yw=F.yw||S*.62;let d=y>yw?tu*((y-yw)/(S-yw))**2:ts*((yw-y)/(yw-y0))**2;const q=max(0,(y-(S-7))/7);d+=3.2*(1-sqrt(max(0,1-q*q)));
  if(F.nerv){const e=(y-F.nerv)/3;d-=.7*Math.exp(-e*e)}return d};
 const davant=y=>{const t=max(0,(y-ye)/(hl-ye+.01)),b=max(0,(ye*.75-y)/(ye*.75-y0)),q=max(0,(y-(hl-9))/7);return ft*t**1.35+7*b*b+bs*su(bY-1,bY+2,y)+4*(1-sqrt(max(0,1-min(1,q)**2)))};
 const darrere=y=>{const t=max(0,(y-ye)/(tl-ye+.01)),b=max(0,(ye*.75-y)/(ye*.75-y0)),q=max(0,(y-(tl-9))/7);return rt*t**1.3+8*b*b+bs*su(br-1,br+2,y)+3.5*(1-sqrt(max(0,1-min(1,q)**2)))};
 const fl=F.fl||0,flare=(x,y)=>{let o=0;for(const X of[xf,xr]){const D=hypot(x-X,y-r)-ra;o=max(o,(fl+.8)*(1-su(0,fl>2?26:14,D))*(D>-4?1:0))}return o};
 // Punt de la paret: q = [zona,k], v de 0 (baix) a 1 (espatlla)
 const plan=u=>u<1?C.f(QF(u)):u<2?C.s(u-1):C.r(1-QF(3-u));
 const norm=u=>{const a=plan(max(0,u-.004)),b=plan(min(3,u+.004)),x=b[0]-a[0],z=b[1]-a[1],l=hypot(x,z)||1;return[-z/l,x/l]};
 const paret=(u,v)=>{const p=plan(u);let n=norm(u);if(u<=0)n=[-1,0];if(u>=3)n=[1,0];const S=s(p[0]),y=lerp(sill(p[0]),S,v),k=n[0]*n[0],D=n[0]<0?davant(min(y,hl)):darrere(min(y,tl)),d=lerp(costat(y,p[0]),D,k)-flare(p[0],y)*(1-k);return[p[0]-n[0]*d,y,max(0,p[1]-n[1]*d)]};
 // Tapa (capó i maleter)
 const vora=u=>paret(u,1),tapa=(u,q)=>{const e=vora(u),xs=lim(e[0],min(34,L*.1),L-22),x=lerp(e[0],xs,q),z=e[2]*(1-q),h=1-(1-q)**(F.bb||2.6);return[x,lerp(e[1],c(lerp(e[0],xs,min(1,q*1.6))),h),z]};
 const tapaY=(x,z)=>{const e=max(1,w(x)-tu-3),q=1-min(1,abs(z)/e);return lerp(s(x),c(x),1-(1-q)**(F.bb||2.6))};
 // Cabina
 const gw=F.gw||W-tu-6,rw=F.rw||W*.7,hr=corba(F.ro||[[rf-4,H-6],[rf+18,H-2.2],[lerp(rf,rr,.45),H],[rr-14,H-3],[rr+6,H-7]]),gn=F.gn||[2.5,30,2.6,26];
 const bw=x=>min(gw,w(x)-tu-(F.led||3.5)),Bp=planta(gf,gr,bw,gn[1],gn[0],gn[3],gn[2]),Tp=planta(rf,rr,x=>rw*(1-.05*su(lerp(rf,rr,.5),rr,x)-.03*su(rf+50,rf,x)),F.tf||20,gn[0]+.3,F.tr||18,gn[2]+.3);
 const pl=(P,u)=>u<1?P.f(QF(u)):u<2?P.s(u-1):P.r(1-QF(3-u)),pz=F.pz??2.2;
 const cab=(u,h)=>{const b=pl(Bp,u),t=pl(Tp,u),yb=tapaY(b[0],b[1])-1.2,yt=hr(t[0])-2.5;const q=max(0,(h-.9)/.1),k=lerp(h,1,0),bar=pz*4*h*(1-h);let x=lerp(b[0],t[0],k),z=lerp(b[1],t[1],k);const e=1.6*(1-sqrt(max(0,1-q*q)));const nz=u<1?u:u<2?1:3-u,nx=u<1?-(1-u):u>2?u-2:0;return[x+nx*(bar-e),lerp(yb,yt,h),max(0,z+nz*(bar-e))]};
 const sostre=(u,q)=>{const e=cab(u,1),xs=lim(e[0],rf+16,rr-16),x=lerp(e[0],xs,q),h=1-(1-q)**2.5;return[x,lerp(e[1],hr(lerp(e[0],xs,min(1,q*1.5)))+0,h),e[2]*(1-q)]};
 if(!F.obert&&F.a&&!F.lm){F.lm=1;F.a=[...F.a];F.z=[...F.z];for(const[e,u,d,g]of[[F.a,0,12,Math.max],[F.z,3,-13,Math.min]]){const l=h=>cab(u,h)[0]+d;e[1]=g(e[1],(l(.9)-.1*e[0])/.9);e[0]=g(e[0],l(.07))}const u=F.p&&F.p.at(-1);if(u&&!F.cega){F.p=F.p.map(q=>[...q]);const q=F.p.at(-1);q[2]=min(q[2]||0,F.z[1]-(F.p.length>1?17:30)-q[0])}}
 // Longituds desplegades per dibuixar-hi a sobre
 const taula=(f,N=360)=>{const T=[[0,0]];let l=0,a=f(0);for(let i=1;i<=N;i++){const u=i/N*3,b=f(u);l+=hypot(b[0]-a[0],b[1]-a[1]);T.push([u,l]);a=b}return{T,l,s(u){const i=lim(u/3*N,0,N-1e-6),k=floor(i);return lerp(T[k][1],T[k+1][1],i-k)}}};
 const SP=taula(plan),SC=taula(u=>pl(Bp,u)),deX=x=>{let a=1,b=2;if(x<df){a=0;b=1}else if(x>L-dr){a=2;b=3}for(let i=0;i<22;i++){const k=(a+b)/2;plan(k)[0]<x?a=k:b=k}return SP.s(a)};
 const aS=(d,y)=>{let a=0,b=3;for(let i=0;i<20;i++){const k=(a+b)/2;SP.s(k)<d?a=k:b=k}const x=plan(a)[0],S=s(x),l=sill(x);return paret(a,lim((y-l)/(S-l),0,1))};
 const cabS=(x,h)=>{let a=.35,b=2.65;for(let i=0;i<24;i++){const k=(a+b)/2;cab(k,h)[0]<x?a=k:b=k}return SC.s(a)};
 return{F,L,W,H,wb,r,ra,xf,xr,hl,hc,tl,dk,gf,gr,rf,rr,s,c,w,sill,plan,paret,tapa,tapaY,cab,sostre,vora,Bp,Tp,pl,SP,SC,deX,aS,cabS,costat,flare,hr,gw,rw,y0,df,dr,bY,br,b0,b1,obert:F.obert,ye,davant,darrere}}

/* ---- Malles ---- */
const E=.01;
function Malla(){const V=[],T=[];return{V,T,v(p,t,q){V.push([p[0],p[1],p[2],t?t[0]:0,t?t[1]:0,q]);return V.length-1},t(a,b,c){T.push(a,b,c)},q(a,b,c,d){T.push(a,b,c,a,c,d)},
 // Graella de punts f(i,j); costura suau entre graelles pel posicionament
 graella(n,k,f,q,gir){const I=[];for(let i=0;i<=n;i++){const R=[];for(let j=0;j<=k;j++){const[p,t]=f(i/n,j/k,i,j);R.push(this.v(p,t,q))}I.push(R)}for(let i=0;i<n;i++)for(let j=0;j<k;j++)gir?this.q(I[i][j],I[i][j+1],I[i+1][j+1],I[i+1][j]):this.q(I[i][j],I[i+1][j],I[i+1][j+1],I[i][j+1])},
 // [x,y,z, nx,ny,nz, u,v, r,g,b,mat]
 dades(ang=.5){const N=new Map(),key=p=>((round(p[0]*20)+65536)*131072+round(p[1]*20)+65536)*131072+round(p[2]*20)+65536,K=V.map(key),n=[];for(let i=0;i<T.length;i+=3){const a=V[T[i]],b=V[T[i+1]],c=V[T[i+2]],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],f=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...f);if(l<1e-7){n.push(null);continue}const g=[f[0]/l,f[1]/l,f[2]/l,min(l,60)];n.push(g);for(let j=0;j<3;j++){const k=K[T[i+j]],e=N.get(k);e?e.push(g):N.set(k,[g])}}
  const o=[];for(let i=0;i<T.length;i+=3){const f=n[i/3];if(!f)continue;for(let j=0;j<3;j++){const id=T[i+j],p=V[id],q=p[5],s=[0,0,0];const A=q[4]??ang;for(const g of N.get(K[id]))if(g[0]*f[0]+g[1]*f[1]+g[2]*f[2]>A){s[0]+=g[0]*g[3];s[1]+=g[1]*g[3];s[2]+=g[2]*g[3]}const l=hypot(...s)||1;o.push(p[0]*E,p[1]*E,p[2]*E,s[0]/l,s[1]/l,s[2]/l,p[3],p[4],q[0],q[1],q[2],q[3])}}return new Float32Array(o)}}}
return{corba,forma,Malla,E,lim,lerp,su}})();
/* Pell: pinta els detalls (finestres, fars, juntes...) en dues textures. A = color. M = [relleu (<.3 vidre), pintura, brillantor] */
const Pell=(()=>{
'use strict';
const PI=Math.PI,{min,max,abs,sin,cos}=Math,{lerp,lim}=Carro,N=2048;
const Z={PA:[0,0,2048,524],PB:[0,524,2048,524],GH:[0,1048,2048,300],LI:[0,1348,2048,400],RO:[0,1748,1100,292],MT:[1112,1752,430,94],BL:[1600,1760,60,60]},HG=50,Y0=8;
function zones(f){const S=f.SP.l,ym=max(f.b0,f.b1,f.hc,f.dk,f.tl,2*f.r+14)+6,sa=S/2+6;return{S,ym,sa,
 uvP(d,u,p){const s=f.SP.s(u),y=1-(p[1]-Y0)/(ym-Y0);return d<1?[s/sa*2048/N,(Z.PA[1]+y*524)/N]:[(S-s)/sa*2048/N,(Z.PB[1]+y*524)/N]},
 uvG:(u,h)=>[f.SC.s(u)/f.SC.l,(Z.GH[1]+(1-h)*300)/N],uvL:p=>[p[0]/f.L,(Z.LI[1]+lim(p[2]/f.W,0,1)*398+1)/N],uvR:p=>[lim((p[0]-f.rf+16)/(f.rr-f.rf+32),0,1)*1100/N,(Z.RO[1]+1+lim(p[2]/(f.rw+8),0,1)*290)/N],BL:[1630/N,1790/N],
 uvM:(x,y)=>[(Z.MT[0]+x*Z.MT[2])/N,(Z.MT[1]+y*Z.MT[3])/N]}}
function pinta(cA,cM,car,f){const F=f.F,m=car.m,t=car.tun||{},z=zones(f),A=cA.getContext('2d'),M=cM.getContext('2d'),R=(r,g,b)=>`rgb(${r*255|0},${g*255|0},${b*255|0})`;
 for(const g of[A,M]){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1}A.fillStyle='#fff';A.fillRect(0,0,N,N);M.fillStyle=R(.6,1,1);M.fillRect(0,0,N,N);
 let K=1;const zona=(n,a,b,c,d,e,g,fn)=>{for(const x of[A,M]){x.save();x.setTransform(1,0,0,1,0,0);x.beginPath();x.rect(...Z[n]);x.clip();x.setTransform(a,b,c,d,e,g)}fn();A.restore();M.restore()};
 const poly=(P,r=0)=>{const p=new Path2D(),n=P.length;if(!r){P.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q))}else{const l=P[n-1],a=P[0];p.moveTo((l[0]+a[0])/2,(l[1]+a[1])/2);for(let i=0;i<n;i++){const b=P[i],c=P[(i+1)%n];p.arcTo(b[0],b[1],c[0],c[1],r)}}p.closePath();return p},cerc=(x,y,r)=>{const p=new Path2D;p.arc(x,y,r,0,7);return p};
 const omple=(p,c,h,pt,b)=>{A.fillStyle=c;A.fill(p);M.fillStyle=R(h,pt,b);M.fill(p)},ratlla=(p,c,w,h,pt,b)=>{for(const g of[A,M]){g.lineWidth=w;g.lineJoin=g.lineCap='round'}A.strokeStyle=c;A.stroke(p);M.strokeStyle=R(h,pt,b);M.stroke(p)};
 const junta=(P,w=.85)=>{const p=new Path2D;P.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));ratlla(p,'#0b0c0e',w,.58,0,0)};
 const relleu=(p,h,ao=1)=>{M.fillStyle=R(h,1,ao);M.fill(p)};
 const PLA='#26282b',dins=(p,fn)=>{A.save();M.save();A.clip(p);M.clip(p);fn();A.restore();M.restore()};
 const caixaP=P=>{const x=P.map(q=>q[0]),y=P.map(q=>q[1]);return[min(...x),min(...y),max(...x),max(...y)]};
 /* fars */
 const far=(P,r,clar)=>{const p=poly(P,r),[a,b,c,d]=caixaP(P),w=c-a,h=d-b;omple(p,'#7c878f',.6,0,1);dins(p,()=>{const g=A.createLinearGradient(0,b,0,d);g.addColorStop(0,'#59636b');g.addColorStop(.35,'#c9d4db');g.addColorStop(.7,'#eef5f9');g.addColorStop(1,'#8b979f');A.fillStyle=g;A.fillRect(a,b,w,h);
   const n=w>h*2.1?2:1,q=h*.5;for(let i=0;i<n;i++){const x=n==1?a+w*.48:a+w*(.29+.42*i),y=(b+d)/2,G=A.createRadialGradient(x,y+q*.15,0,x,y,q*1.12);G.addColorStop(0,'#ffffff');G.addColorStop(.16,'#f7fbff');G.addColorStop(.3,'#6d7880');G.addColorStop(.62,'#dbe5eb');G.addColorStop(.86,'#a8b4bc');G.addColorStop(1,'rgba(70,80,88,.75)');A.fillStyle=G;A.beginPath();A.ellipse(x,y,q*1.05,q,0,0,7);A.fill()}
   if(!clar){A.lineWidth=.22;for(let x=a;x<c;x+=1.05){A.strokeStyle='#ffffff66';A.beginPath();A.moveTo(x,b);A.lineTo(x,d);A.stroke();A.strokeStyle='#3b454c59';A.beginPath();A.moveTo(x+.45,b);A.lineTo(x+.45,d);A.stroke()}}
   A.fillStyle='#10161b30';A.fillRect(a,d-h*.12,w,h*.12)});ratlla(p,'#101214',.8,.46,0,.4)};
 const farR=(x,y,r)=>{const p=cerc(x,y,r);omple(p,'#dfe7ec',.62,0,1);dins(p,()=>{const G=A.createRadialGradient(x,y+r*.12,0,x,y,r);G.addColorStop(0,'#fff');G.addColorStop(.17,'#f4f9fc');G.addColorStop(.3,'#66717a');G.addColorStop(.6,'#d9e3e9');G.addColorStop(.85,'#9aa7b0');G.addColorStop(1,'#4b555c');A.fillStyle=G;A.fillRect(x-r,y-r,2*r,2*r);A.lineWidth=.2;for(let k=-r;k<r;k+=1.1){A.strokeStyle='#ffffff55';A.beginPath();A.moveTo(x+k,y-r);A.lineTo(x+k,y+r);A.stroke()}});ratlla(p,'#15171a',.9,.46,0,.5)};
 const pilot=(P,r,c0,c1,c2)=>{const p=poly(P,r),[a,b,c,d]=caixaP(P);omple(p,c1,.63,0,1);dins(p,()=>{const g=A.createLinearGradient(0,b,0,d);g.addColorStop(0,c0);g.addColorStop(.5,c1);g.addColorStop(1,c2);A.fillStyle=g;A.fillRect(a,b,c-a,d-b);A.fillStyle='#0000002c';for(let y=b;y<d;y+=1.1)A.fillRect(a,y,c-a,.4);A.fillStyle='#ffffff18';for(let x=a;x<c;x+=1.4)A.fillRect(x,b,.5,d-b)});ratlla(p,'#0f1012',.7,.45,0,.3)};
 const RED=['#6d0705','#b0130d','#d92a1c'],AMB=['#a04a06','#e07f14','#ffab3d'],BLA=['#9aa3a8','#d5dcdf','#f4f7f8'];
 function peces(str,rear){if(!str)return;for(const it of str.split(';')){const[k,...ar]=it.trim().split(/\s+/);if(!k)continue;let r=1;const P=[],n=[];for(const a of ar)if(a[0]=='r')r=+a.slice(1);else if(a.includes(','))P.push(a.split(',').map(Number));else n.push(+a);const[p0]=P;
  if(p0&&P.length>2&&P.some(q=>q[0]==0)&&'DISGCBP'.includes(k)){for(const q of P)if(q[0]==0)q[0]=-3} // simètric pel centre
  const p=P.length>2?poly(P,r):null;
  if(k=='L'||k=='l')far(P,r,k=='l');else if(k=='O')farR(...p0,n[0]);else if(k=='A')pilot(P,r,...AMB);else if(k=='R')pilot(P,r,...RED);else if(k=='W')pilot(P,r,...BLA);
  else if(k=='Q'||k=='q'){const c=cerc(...p0,n[0]),C=k=='q'?AMB:RED;omple(c,C[1],.66,0,1);dins(c,()=>{const G=A.createRadialGradient(...p0,0,...p0,n[0]);G.addColorStop(0,C[2]);G.addColorStop(.55,C[1]);G.addColorStop(1,C[0]);A.fillStyle=G;A.fillRect(p0[0]-n[0],p0[1]-n[0],2*n[0],2*n[0])});ratlla(c,'#0d0e10',.9,.42,0,.3)}
  else if(k=='D'){omple(p,'#0c0d0f',.42,0,.1);dins(p,()=>{const[a,b,c,d]=caixaP(P),s=n[0]||2.6;for(let y=b+s*.55;y<d;y+=s){const q=new Path2D;q.rect(a,y,c-a,s*.42);omple(q,'#33363a',.62,0,.5)}});ratlla(p,'#0a0b0c',.7,.42,0,.2)}
  else if(k=='V'){omple(p,'#0c0d0f',.42,0,.1);dins(p,()=>{const[a,b,c,d]=caixaP(P),s=n[0]||3;for(let x=a+(P.some(q=>q[0]<=0)?1.5:s*.5);x<c;x+=s){const q=new Path2D;q.rect(x,b,s*.36,d-b);omple(q,'#c9ced2',.66,0,.95)}});ratlla(p,'#d5dadd',1.1,.68,0,1)}
  else if(k=='I'){omple(p,'#08090a',.4,0,.05);dins(p,()=>{const[a,b,c,d]=caixaP(P);A.strokeStyle='#1d1f22';A.lineWidth=.3;for(let y=b;y<d;y+=1.6){A.beginPath();A.moveTo(a,y);A.lineTo(c,y);A.stroke()}for(let x=a;x<c;x+=1.6){A.beginPath();A.moveTo(x,b);A.lineTo(x,d);A.stroke()}});ratlla(p,'#0a0b0c',.6,.44,0,.2)}
  else if(k=='S')omple(p,PLA,.64,0,.18);else if(k=='G')omple(p,'#5b5f64',.64,0,.2);else if(k=='C')omple(p,'#cfd4d8',.67,0,.97);else if(k=='B'){relleu(p,.7);ratlla(p,'#0b0c0e',.4,.46,.7,.8)}else if(k=='X')omple(p,'#050506',.36,0,0);
  else if(k=='H')junta(P,n[0]||.85);
  else if(k=='F'){farR(...p0,n[0])}
  else if(k=='E'){const c=cerc(...p0,n[0]);omple(c,'#c6ccd1',.7,0,.95);ratlla(cerc(p0[0],p0[1],n[0]*.72),'#3a4047',n[0]*.2,.62,0,.9)}
  else if(k=='K'){const[x,y]=p0,[w,h]=[n[0],n[1]];const c=poly([[x,y-h/2],[x+w,y-h/2+.6],[x+w,y+h/2-.6],[x,y+h/2]],min(w,h)*.38);omple(c,'#0a0b0c',.42,0,.1);dins(c,()=>{for(let i=x+1;i<x+w;i+=1.5){const q=new Path2D;q.rect(i,y-h/2,.5,h);omple(q,'#2f3337',.6,0,.6)}});ratlla(c,'#d9dee1',1.3,.7,0,1)}
  else if(k=='J'){const[x,y]=p0;A.strokeStyle='#d5dadd';for(const d of[0,4.4]){const c=cerc(x+(d?d:-0.001)+(d?1.200:0),y,2.5);ratlla(c,'#d9dee1',.8,.68,0,1)}}
 }}
 /* ---- Paret ---- */
 const S=z.S,k=2048/z.sa,sy=524/(z.ym-Y0),simple=F.bm,dx=f.deX;
 const tot=(cara)=>{ // coses del costat, amb s des del davant
  const pl=F.bm==1?1:F.bm==2?1:0;
  // vinils
  if(t.ba)vinil(cara);
  // baix fosc i para-xocs
  const base=new Path2D;base.rect(0,Y0,S,F.y0?F.y0-Y0+3:15);omple(base,'#16181a',.58,0,.1);
  if(pl){const c=F.bmc||(F.bm==2?'#3a3d41':'#2a2c30');const q=new Path2D;q.rect(0,Y0,dx(f.xf)-f.ra*.96,f.bY-Y0);q.rect(dx(f.xr)+f.ra*.96,Y0,S,f.br-Y0);omple(q,c,.62,0,.22)}
  if(F.zoc){const q=new Path2D;q.rect(dx(f.xf),Y0,dx(f.xr)-dx(f.xf),F.zoc-Y0);omple(q,F.zocc||'#232528',.64,0,.2)}
  const jb=new Path2D;junta([[0,f.bY],[dx(f.xf)-f.ra*.9,f.bY+1]],1);junta([[S,f.br],[dx(f.xr)+f.ra*.9,f.br+1]],1);
  // portes
  const zz0=F.z?F.z[0]:F.ob[1]+14,y0=(F.y0||20)+7,d0=F.d0||(F.a?F.a[0]-3:150),pp=(F.p||[]).map(q=>q[0]),four=F.p4||pp.length>1&&!F.dos,b=pp[0]||zz0-14,zz=zz0;
  const D=(x0,x1,arc)=>{const p=[[dx(x0),f.s(x0)+3],[dx(x0)-1.500,f.s(x0)*.8],[dx(x0)-1,f.s(x0)*.55],[dx(x0)+1.500,y0+4],[dx(x0)+5,y0]];let e=x1;if(arc){const q=[];for(let a=-20;a<100;a+=12){const X=f.xr+(f.ra+5)*-cos(a*PI/180),Y=f.r+(f.ra+5)*sin(a*PI/180);if(X<x1&&Y>y0)q.push([dx(X),Y])}if(q.length){p.push([q[0][0]-3,y0],...q);p.push([dx(x1),f.s(x1)*.86],[dx(x1),f.s(x1)+3]);junta(p);return}}p.push([dx(e)-4,y0],[dx(e),y0+4],[dx(e)+.5,f.s(e)*.7],[dx(e),f.s(e)+3]);junta(p)};
  const nans=(x)=>{const Y=F.ny||f.s(x)*.86,q=poly([[dx(x)-15,Y-1.7],[dx(x)-1.5,Y-1.7],[dx(x)-1.5,Y+1.7],[dx(x)-15,Y+1.7]],1.5);omple(poly([[dx(x)-16,Y-2.6],[dx(x)-.8,Y-2.6],[dx(x)-.8,Y+2.6],[dx(x)-16,Y+2.6]],2.2),'#0a0b0c',.45,.55,.6);if(F.nn||simple)omple(q,'#1b1d1f',.72,0,.35);else relleu(q,.74)};
  if(!F.sp){D(d0,b);nans(b-2.5);if(four){D(b+.8,F.pr||min(zz-4,f.xr+18),1);nans((F.pr||min(zz-4,f.xr+18))-3)}}
  if(F.st){const[y,h]=F.st,q=new Path2D;q.rect(dx(f.xf)+f.ra,y-h/2,dx(f.xr)-dx(f.xf)-2*f.ra,h);omple(q,F.stc||'#232528',.72,0,.25)}
  if(F.sc){const q=new Path2D;q.rect(dx(f.xf)+f.ra,F.sc-.6,dx(f.xr)-dx(f.xf)-2*f.ra,1.2);omple(q,'#cfd4d8',.7,0,.97)}
  // intermitent lateral, tap de gasolina
  if(!F.ni)pilot([[dx(f.xf+f.ra+7),f.r*2],[dx(f.xf+f.ra+7)+6,f.r*2],[dx(f.xf+f.ra+7)+6,f.r*2+2.8],[dx(f.xf+f.ra+7),f.r*2+2.8]],1,...AMB);
  const yt=f.s(f.xr+20)*.82;if(!F.nt){const c=cerc(dx(f.xr+f.ra*.72+7),max(yt,2*f.r+3),6.2);ratlla(c,'#0b0c0e',.45,.42,.2,.5)}
  costats(cara)};
 function costats(cara){const X=x=>dx(x);for(const it of(F.co||'').split(';')){const[k,...a]=it.trim().split(/\s+/);if(!k)continue;const P=a.filter(q=>q.includes(',')).map(q=>q.split(',').map(Number)).map(([x,y])=>[dx(x),y]),r=+(a.find(q=>q[0]=='r')||'r1').slice(1);
   if(k=='X')omple(poly(P,r),'#050506',.36,0,0);if(k[0]=='#')omple(poly(P,r),k,.6,0,.95);if(k=='T'){A.save();A.scale(1,-1);A.fillStyle=a[2];A.font=`700 ${a[1]}px Arial`;A.textAlign='center';A.textBaseline='middle';const q=a[0].split(',');if(cara=='B')A.scale(-1,1);A.fillText(a.slice(3).join(' '),(cara=='B'?-1:1)*dx(+q[0]),-q[1]);A.restore()}if(k=='H')junta(P);if(k=='S')omple(poly(P,r),PLA,.66,0,.2);if(k=='R')pilot(P,r,...RED);if(k=='A')pilot(P,r,...AMB);if(k=='C')omple(poly(P,r),'#cfd4d8',.7,0,.97);if(k=='B')relleu(poly(P,r),.72)}}
 const FR=['#f2f2ee','#f0b51f','#8f9aa6'].includes(car.col)?'#15171b':'#f5f2e8';
 function vinil(c){const v=t.ba;if(v==2){for(const[a,b,e,g]of[[.50,.60,.64,.76],[.455,.485,.595,.625]]){const y=f.b0;omple(poly([[0,y*a],[S,y*e],[S,y*g],[0,y*b]]),FR,.61,0,.95)}}
  if(v==3)for(const[col,q]of[['#d9331a',1],['#ff8a1f',.74],['#ffd84a',.46]])omple(flames(0,f.b0*.62,f.L*.62*q,f.b0*.42,6),col,.6,0,.95);
  if(v==4){const y=f.b0+8;omple(poly([[0,0],[0,y],[dx(f.xf+44),y],[dx(f.xf+118),0]]),'#1450b4',.6,0,.95);omple(poly([[dx(f.xf+50),y],[dx(f.xf+64),y],[dx(f.xf+138),0],[dx(f.xf+124),0]]),'#f0b51f',.6,0,.95);if(c=='A'||c=='B'){const x=dx(lerp(f.xf,f.xr,.6));omple(cerc(x,f.b0*.6,15),'#fff',.6,0,.95);ratlla(cerc(x,f.b0*.6,15),'#111',.8,.6,0,.9);for(const d of[-1,1])ratlla(cerc(x,f.b0*.6+d*4.6,d<0?4.6:3.8),'#111',2.6,.6,0,.9)}}
  if(v==1&&c){}}
 const flames=(x,y,Lx,hy,n)=>{const p=new Path2D;p.moveTo(x-5,y-hy);for(let i=0;i<n;i++){const a=y-hy+2*hy*i/n,b=y-hy+2*hy*(i+1)/n,q=Lx*(i%2?.6:1)*(1-.25*abs(i/n-.5));p.bezierCurveTo(x+q*.4,a,x+q*.5,lerp(a,b,.3),x+q,lerp(a,b,.35));p.bezierCurveTo(x+q*.55,lerp(a,b,.75),x+q*.28,b,x+q*.16,b)}p.lineTo(x-5,y+hy);p.closePath();return p};
 const cap=()=>{if(t.ba==1)for(const[a,b]of[[7,24]])omple(poly([[a,0],[b,0],[b,200],[a,200]]),FR,.6,0,.95)};
 const my=(F.my??F.fr2??0);
 zona('PA',k,0,0,-sy,0,524+Y0*sy,()=>{tot('A');cap();peces(F.fr)});
 zona('PB',-k,0,0,-sy,S*k,1048+Y0*sy,()=>tot('B'));zona('PB',k,0,0,-sy,0,1048+Y0*sy,()=>{cap();peces(F.re,1)});
 /* ---- Cabina ---- */
 const sc=f.SC.l,gk=2048/sc,gy=300/HG,cs=f.cabS,vid=t.vi==2?.93:t.vi==1?.9:.42,TV=t.vi==2?R(.93,.55,.6):R(vid,vid,vid),VD=`rgb(${(t.vi?vid:.5)*255|0},0,0)`;
 const pane=(P,r=2.5,col)=>{const Q=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length];for(let j=0;j<8;j++){const q=j/8;Q.push([cs(lerp(a[0],b[0],q),lerp(a[1],b[1],q)),lerp(a[1],b[1],q)*HG])}});
  const c=caixaP(Q);let p=new Path2D;const n=Q.length;const ang=[0,8,16,24].slice(0,P.length);Q.forEach((q,i)=>{if(i%8==0){const a=Q[(i+n-1)%n],b=Q[(i+1)%n],d=(u,v,l)=>{const k=min(.9,l/Math.hypot(v[0]-u[0],v[1]-u[1]));return[lerp(u[0],v[0],k),lerp(u[1],v[1],k)]};const s=d(q,a,r),e=d(q,b,r);i?p.lineTo(...s):p.moveTo(...s);p.quadraticCurveTo(...q,...e)}else p.lineTo(...q)});p.closePath();return p};
 const vidre=(p,seal=2)=>{ratlla(p,F.cr?'#cfd4d8':'#0c0d0f',seal+(F.cr?1:0),.64,0,F.cr?.97:.3);if(F.cr)ratlla(p,'#0c0d0f',seal*.7,.62,0,.3);A.fillStyle=VD;A.fill(p);M.fillStyle=R(0,0,1);M.fill(p);ratlla(p,'#0c0d0f',.9,.55,0,.3)};
 zona('GH',gk,0,0,-gy,0,1348,()=>{const b0=.07,b1=.9;if(!f.obert&&F.cega!==2){
   const ed=(e,h)=>lerp(e[0],e[1],h),dl=F.dl??.0;
   // costat: fons negre rere els muntants
   const ends=[F.a,...(F.p||[]).map(q=>q),F.z];
   if(F.a){const wp=(F.p||[]);let e0=[ed(F.a,b0),ed(F.a,b1)],xs=[];for(const[x,w,i=0]of wp){xs.push([e0,[x-w/2,x-w/2+i]]);e0=[x+w/2,x+w/2+i]}xs.push([e0,[ed(F.z,b0),ed(F.z,b1)]]);
    const Zf=F.cega?[F.p[0][0]-F.p[0][1]/2,F.p[0][0]-F.p[0][1]/2+(F.p[0][2]||0)]:F.z;if(!F.pc)omple(pane([[ed(F.a,b0),b0],[ed(Zf,b0),b0],[ed(Zf,b1),b1],[ed(F.a,b1),b1]],F.zr||3),'#101113',.58,0,.35);
    xs.forEach(([p,q],i)=>{if(F.cega==1&&i>0)return;const sh=[[p[0],b0],[q[0],b0],[q[1],b1],[p[1],b1]];if(F.zk&&i==xs.length-1){const[kx,kh]=F.zk;sh.splice(2,1,[kx,kh],[q[1],b1])}vidre(pane(sh,i==xs.length-1?(F.zr||3):2.2),1.6)});}
   // parabrisa i vidre de darrere
   const aw=F.aw||9,pw=[],pr=[],cp=F.cp||[16,14];for(let i=0;i<=14;i++){const h=lerp(.05,.93,i/14);pw.push([cs(ed(F.a||[f.gf+34,f.rf+16],h),h)-aw,h*HG]);pr.push([cs(ed(F.z,h),h)+lerp(cp[0],cp[1],h),h*HG])}
   const wp=new Path2D;wp.moveTo(-4,.04*HG);wp.lineTo(pw[0][0]-3,.04*HG);wp.quadraticCurveTo(pw[0][0],.04*HG,...pw[1]);pw.slice(1,-1).forEach(q=>wp.lineTo(...q));wp.quadraticCurveTo(...pw.at(-1),pw.at(-1)[0]-4,.945*HG);wp.lineTo(-4,.945*HG);vidre(wp,2.2);
   if(F.cega!==2){const bb=F.rb||.06,bt=.92,rp=new Path2D;rp.moveTo(sc+4,bb*HG);rp.lineTo(pr[0][0]+4,bb*HG);rp.quadraticCurveTo(pr[0][0],bb*HG,...pr[1]);pr.slice(1,-1).forEach(q=>rp.lineTo(...q));rp.quadraticCurveTo(...pr.at(-1),pr.at(-1)[0]+4,bt*HG);rp.lineTo(sc+4,bt*HG);vidre(rp,2.2);
    if(!t.vi){A.save();A.clip(rp);A.strokeStyle='rgb(150,0,0)';A.lineWidth=.35;for(let y=7;y<44;y+=3.4){A.beginPath();A.moveTo(pr[0][0],y);A.lineTo(sc,y);A.stroke()}A.restore()}}
   // eixugaparabrises
   for(const[a,b]of[[4,34],[-34,8]]){}const ey=new Path2D;ey.moveTo(6,1.6);ey.lineTo(44,6.5);ratlla(ey,'#0b0c0d',.9,.7,0,.2);
   if(F.zv)for(const it of F.zv.split(';')){const[k,...a]=it.split(' ');const P=a.map(q=>q.split(',').map(Number)).map(([x,h])=>[x,h]);const p=pane(P,2);if(k=='R')omple(p,'#b0130d',.64,0,1),ratlla(p,'#0f1012',.7,.45,0,.3);if(k=='S')omple(p,'#101113',.6,0,.3)}
   if(F.zr2)for(const it of F.zr2.split(';')){const[k,...a]=it.split(' '),P=a.map(q=>q.split(',').map(Number)).map(([x,h])=>[cs(ed(F.z,h),h)+x*lerp(cp[0],cp[1],h),h*HG]);pilot(P,1.5,...(k=='A'?AMB:RED))}
  }});
 /* ---- Capó, maleter i sostre ---- */
 const lx=2048/f.L,lz=398/f.W;zona('LI',lx,0,0,lz,0,1349,()=>{const hw=x=>f.w(x);if(t.ba==1)omple(poly([[0,7],[f.L,7],[f.L,24],[0,24]]),FR,.6,0,.95);if(t.ba==3)for(const[c,q]of[['#d9331a',1],['#ff8a1f',.74],['#ffd84a',.46]])omple(flames(0,30,f.gf*1.05*q,70,8),c,.6,0,.95);if(t.ba==4){omple(poly([[0,0],[f.xf+20,0],[f.xf-20,95],[0,95]]),'#1450b4',.6,0,.95);omple(poly([[f.xf+24,0],[f.xf+38,0],[f.xf-2,95],[f.xf-16,95]]),'#f0b51f',.6,0,.95)}
   const cw=F.cw||f.W*.80,hx=F.hx||10;if(!F.nc){junta([[hx,-2],[hx,cw*.7],[hx+9,cw*.93],[hx+30,cw],[f.gf+6,cw],[f.gf+20,cw]]);
    // nervis del capó
    const ne=new Path2D;ne.moveTo(hx+14,cw*.5);ne.quadraticCurveTo(f.gf*.55,cw*.66,f.gf+8,cw*.78);M.strokeStyle=R(.66,1,1);M.lineWidth=5;M.stroke(ne);M.strokeStyle=R(.7,1,1);M.lineWidth=2;M.stroke(ne)}
   const rei=new Path2D;rei.rect(f.gf-9,-2,12,f.gw*.86);if(!f.obert&&!F.nr)omple(rei,'#101214',.5,0,.12);
   if(F.v[3]<f.L-55&&!F.nm){const a=F.mx||f.gr+7,q=F.mw||f.W*.78;junta([[a,-2],[a,q*.8],[a+7,q],[f.L-8,q*.98],[f.L+4,q*.98]])}
   for(const it of(F.li||'').split(';')){const[k,...a]=it.trim().split(/\s+/);if(!k)continue;const P=a.filter(q=>q.includes(',')).map(q=>q.split(',').map(Number)),r=+(a.find(q=>q[0]=='r')||'r1').slice(1),p=poly(P,r);if(k=='X')omple(p,'#08090a',.38,0,.05);if(k=='H')junta(P.concat([P[0]]));if(k=='L')far(P,r,1);if(k=='O'){const q=P[0];farR(q[0],q[1],+a.at(-1))}if(k=='B')relleu(p,.72);if(k=='S')omple(p,PLA,.62,0,.2);if(k=='D'){omple(p,'#0a0b0c',.42,0,.05);dins(p,()=>{const c=caixaP(P);for(let x=c[0];x<c[2];x+=4){const q=new Path2D;q.rect(x,c[1],1.8,c[3]-c[1]);omple(q,PLA,.66,0,.25)}})}if(k=='R')pilot(P,r,...RED)}
   if(F.caixa){const[a,b]=F.caixa,w=f.W-13,q=poly([[a,-4],[a,w],[b,w],[b,-4]],3);ratlla(q,'#1b1c1e',3.500,.64,0,.2);A.fillStyle='#000';A.fill(q);M.fillStyle=R(0,0,0);M.fill(q)}
   // forat de la cabina
   const ho=new Path2D,q=[];for(let i=0;i<=60;i++){const b=f.pl(f.Bp,i/20);q.push([b[0]+(i<20?1.500:i>40?-1.500:0),max(0,b[1]-1.5)])}ho.moveTo(q[0][0],-3);q.forEach(a=>ho.lineTo(...a));ho.lineTo(q.at(-1)[0],-3);ho.closePath();
   if(f.obert){const a=F.ob,c=poly([[a[0],-4],[a[0],a[2]*.9],[a[0]+10,a[2]],[a[1]-8,a[2]],[a[1],a[2]*.86],[a[1],-4]],6);ratlla(c,'#101113',3,.66,0,.2);A.fillStyle='#000';A.fill(c);M.fillStyle=R(0,0,0);M.fill(c)}else{ratlla(ho,'#0d0e10',1.6,.5,0,.2);A.fillStyle='#000';A.fill(ho);M.fillStyle=R(0,0,0);M.fill(ho)}});
 const rx=1100/(f.rr-f.rf+32),rz=290/(f.rw+8);zona('RO',rx,0,0,rz,(16-f.rf)*rx,1749,()=>{if(t.ba==1)omple(poly([[0,7],[600,7],[600,24],[0,24]]),FR,.6,0,.95);if(F.sn){omple(poly([[0,0],[999,0],[999,99],[0,99]]),F.sn,.6,0,.9)}
  if(F.ss){const[a,b,c]=F.ss,p=poly([[a,-4],[a,c],[b,c],[b,-4]],4);omple(p,'#0f1216',.58,0,.95);ratlla(p,'#0b0c0e',.6,.42,0,.2)}if(F.can)for(const q of[F.can])junta([[0,q],[999,q]],1.2);for(let i=0;i<(F.ner||0);i++){const y=f.rw*(.15+.7*i/(F.ner-1||1)),p=new Path2D;p.rect(f.rf+20,y,f.rr-f.rf-34,3);relleu(p,.72)}});
 // Matrícula i blanc
 for(const g of[A,M]){g.setTransform(1,0,0,1,0,0)}{const[x,y,w,h]=Z.MT;A.fillStyle='#f6f6f2';A.fillRect(x-2,y-2,w+4,h+4);A.strokeStyle='#111';A.lineWidth=5;A.beginPath();A.roundRect(x+4,y+4,w-8,h-8,12);A.stroke();A.fillStyle='#0b4ea2';A.fillRect(x+7,y+7,38,h-14);A.fillStyle='#ffd84a';for(let i=0;i<8;i++){const a=i/8*2*PI;A.beginPath();A.arc(x+26+cos(a)*10,y+31+sin(a)*10,2.2,0,7);A.fill()}A.fillStyle='#fff';A.font='700 22px Arial';A.textAlign='center';A.fillText('E',x+26,y+76);A.fillStyle='#0d0e10';A.textBaseline='middle';A.font='700 86px "Barlow Condensed","Arial Narrow",Arial';A.fillText(car.placa||'',x+w/2+20,y+h/2+6,w-76);M.fillStyle=R(.6,0,.5);M.fillRect(x-4,y-4,w+8,h+8)}
 A.fillStyle='#fff';M.fillStyle=R(.6,1,1);A.fillRect(...Z.BL);M.fillRect(...Z.BL)}
return{N,zones,pinta}})();
/* Motos, camions i màquines amb tot el detall, per a la fitxa i el taller. Al carrer es fa servir la forma senzilla de vehicles.js.
   Mides en decímetres: x endavant, y de costat, z amunt, amb el mateix centre i les mateixes mides que MODEL (vehicles.js).
   Un vehicle nou: una entrada a MODEL d'aquí sota; si no en té, el visor mostra la forma del carrer. */
const Detall=(()=>{
'use strict';
const PI=Math.PI,{min,max,abs,sin,cos,hypot,sqrt,sign,round,floor,ceil,atan2}=Math,{lerp,lim}=Carro,N=2048;
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255].map(v=>(v/255)**2.2)},q=(h,m,a)=>[...rgb(h),m,a];
// Materials del visor: 4 mat, 5 metall, 6 pintura, 7 textura, 8 vidre, 9 llum, 10 plàstic brillant
const P=[1,1,1,6],PF=[.32,.32,.32,6],NE=q('#17181a',4),GO=q('#212225',4),PL=q('#2b2d31',4),PB=q('#0f1012',10),GR=q('#6a6f75',5),AL=q('#b4b9be',5),CR=q('#e8ebee',5),FO=q('#3b3e43',5),BL=q('#e9e9e4',10),VI=q('#1d2a30',8),VC=q('#f2f6f8',8),VE=q('#c01810',10),AM=q('#e2801a',10),LL=q('#fff3d0',9),SE=q('#26272a',4),TX=[1,1,1,7],OR=q('#c79a3a',5),VR=q('#a01a14',10);
// Trossos de la làmina de dibuixos: matrícula d'una i de dues línies, rètol, destinació, esfera, reixeta, sorra, franges
const Z={M1:[20,20,520,112],M2:[20,160,300,230],RE:[20,430,1300,300],DE:[580,20,720,112],ES:[1360,20,380,380],RX:[20,760,560,300],SO:[1360,430,640,640],FR:[20,1090,900,90],TE:[620,760,640,300]};
const uv=(k,a,b)=>[(Z[k][0]+a*Z[k][2])/N,(Z[k][1]+b*Z[k][3])/N];
const cor=(P,t)=>{const n=P.length-1,i=min(n-1,floor(t*n)),f=t*n-i,a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(n,i+2)];return b.map((v,k)=>.5*(2*v+((c[k]??v)-(a[k]??v))*f+(2*(a[k]??v)-5*v+4*(c[k]??v)-(d[k]??v))*f*f+(3*v-(a[k]??v)-3*(c[k]??v)+(d[k]??v))*f*f*f))};
const pw=(v,e)=>sign(v)*abs(v)**e;
function Eines(){const M=Carro.Malla();
 // rot: gir d'un tros sencer, amb T.amb(f, () => ...) tot el que es dibuixa a dins passa per f
 let F=null;const v=p=>{if(F)p=F(p);return[p[0]*10,p[2]*10,p[1]*10]};
 const T={M,g(n,k,f,Q,gir){M.graella(n,k,(a,b,i,j)=>{const r=f(a,b,i,j);return r.uv?[v(r.p),r.uv]:[v(r),null]},Q,gir)},
  amb(f,c){const a=F;F=a?p=>a(f(p)):f;c();F=a},
  par(f){f(-1);f(1)},
  quad(a,b,c,d,Q){M.q(...[a,b,c,d].map(p=>M.v(v(p),null,Q)))},
  // Dibuix pla: quatre cantons (dalt-esquerra, dalt-dreta, baix-dreta, baix-esquerra vist de fora)
  dib(k,a,b,c,d,Q=TX){M.q(...[[a,0,0],[b,1,0],[c,1,1],[d,0,1]].map(([p,s,t])=>M.v(v(p),uv(k,s,t),Q)))},
  // Capsa de cantells rodons; x,y,z: centre de la base. w: funció que deforma cada punt relatiu [x,y,z 0-h]
  caixa(x,y,z,l,w,h,r,Q,o={}){r=min(r,l/2,w/2,h/2);const n=o.n||2,H=[l/2,w/2,h/2],eix=m=>{const a=[];for(let i=0;i<=n;i++)a.push(-m+r*(1-Math.tan((1-i/n)*PI/4)));const c=max(1,min(6,ceil((m-r)*2/(o.s||9))));for(let i=1;i<c;i++)a.push(lerp(-m+r,m-r,i/c));for(let i=n;i>=0;i--)a.push(m-r*(1-Math.tan((1-i/n)*PI/4)));return a},E=H.map(eix),C=cos(o.g||0),S=sin(o.g||0),c2=cos(o.p||0),s2=sin(o.p||0);
   for(const[a,b,c]of[[0,1,2],[1,2,0],[2,0,1]])for(const s of[-1,1])T.g(E[a].length-1,E[b].length-1,(_,__,i,j)=>{const p=[0,0,0];p[a]=E[a][i];p[b]=E[b][j];p[c]=s*H[c];const k=p.map((v,e)=>lim(v,-H[e]+r,H[e]-r)),d=p.map((v,e)=>v-k[e]),m=hypot(...d)||1;let e=k.map((v,u)=>v+d[u]/m*r);e[2]+=h/2;if(o.w)e=o.w(e);const X=e[0]*c2-e[2]*s2,Zz=e[0]*s2+e[2]*c2;return[x+X*C-e[1]*S,y+X*S+e[1]*C,z+Zz]},Q,s<0)},
  // Perfil de costat [[x,z,radi]] estès hw a cada banda de y. b: bisell · W(x,z): amplada variable
  perfil(l,hw,Q,o={}){const y=o.y||0,b=o.b??.15,W=o.W,R=[],n=o.n||4,L=l.length;let ar=0;l.forEach((p,i)=>{const e=l[(i+1)%L];ar+=p[0]*e[1]-e[0]*p[1]});if(ar<0)l=[...l].reverse();
   l.forEach((p,i)=>{const a=l[(i+L-1)%L],c=l[(i+1)%L],r=p[2]??o.r??.25,da=hypot(a[0]-p[0],a[1]-p[1]),dc=hypot(c[0]-p[0],c[1]-p[1]),k=min(r,da*.46,dc*.46);if(k<.02){R.push([p[0],p[1]]);return}const A=[p[0]+(a[0]-p[0])/da*k,p[1]+(a[1]-p[1])/da*k],B=[p[0]+(c[0]-p[0])/dc*k,p[1]+(c[1]-p[1])/dc*k];for(let j=0;j<=n;j++){const t=j/n;R.push([0,1].map(e=>(1-t)*(1-t)*A[e]+2*t*(1-t)*p[e]+t*t*B[e]))}});
   const m=R.length,ins=k=>R.map((p,i)=>{const a=R[(i+m-1)%m],c=R[(i+1)%m],d=[c[0]-a[0],c[1]-a[1]],e=hypot(...d)||1;return[p[0]-d[1]/e*k,p[1]+d[0]/e*k]}),f=(p,t)=>[p[0],y+(W?W(p[0],p[1])*t/hw:t),p[1]],an=[[b,hw],[b*.3,hw-b*.3],[0,hw-b],[0,-hw+b],[b*.3,-hw+b*.3],[b,-hw]].map(([k,t])=>ins(k).map(p=>f(p,t)));
   T.g(m,5,(_,__,i,j)=>an[j][i%m],Q);
   const I=R,V=I.map((_,i)=>i),tr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let gu=0;while(V.length>2&&gu++<900){let ok=0;for(let i=0;i<V.length;i++){const a=V[(i+V.length-1)%V.length],e=V[i],c=V[(i+1)%V.length],s=tr(I[a],I[e],I[c]);if(s<=1e-9){if(s>-1e-6){V.splice(i,1);ok=1;break}continue}if(gu<700&&V.some(k=>k!=a&&k!=e&&k!=c&&hypot(I[k][0]-I[a][0],I[k][1]-I[a][1])>1e-4&&hypot(I[k][0]-I[c][0],I[k][1]-I[c][1])>1e-4&&tr(I[a],I[e],I[k])>=0&&tr(I[e],I[c],I[k])>=0&&tr(I[c],I[a],I[k])>=0))continue;for(const[s2,l2]of[[0,[a,e,c]],[5,[a,c,e]]])M.t(...l2.map(k=>M.v(v(an[s2][k]),null,Q)));V.splice(i,1);ok=1;break}if(!ok)break}},
  // Cos arrodonit per seccions [x, baix, dalt, mitja amplada, e (2 el·lipse, 4 quadrat), y, estretament de dalt]
  loft(S,Q,o={}){S=S.map(s=>[s[0],s[1],s[2],s[3],s[4]??2.4,s[5]??0,s[6]??0]);const n=o.n||24,k=(S.length-1)*(o.lin?1:o.k||5),y=o.y||0,A=(t,j)=>{const s=o.lin?S[round(t*(S.length-1))]:cor(S,t),a=j/n*2*PI,e=2/max(1.2,s[4]),c=pw(cos(a),e),z=pw(sin(a),e),w=max(.01,s[3]);return[s[0],y+s[5]+c*w*(1-s[6]*(z+1)/2),lerp(s[1],s[2],(z+1)/2)]};T.g(k,n,(a,_,i,j)=>A(a,j),Q);if(!o.obert)for(const t of[0,1]){const s=cor(S,t),c=[s[0]+(t?1:-1)*(o.nas||0),y+s[5],(s[1]+s[2])/2];T.g(3,n,(a,_,i,j)=>{const p=A(t,j),u=a;return[lerp(p[0],c[0],sin(u*PI/2)),lerp(p[1],c[1],1-cos(u*PI/2)),lerp(p[2],c[2],1-cos(u*PI/2))]},Q,!t)}},
  // Tub que passa pels punts; r pot ser una llista
  tub(L,r,Q,o={}){const n=o.n||10,rr=Array.isArray(r)?r.map(v=>[v]):null,s=o.s??(L.length>2?6:1),k=(L.length-1)*s,c=t=>s>1?cor(L,t):L[round(t*(L.length-1))],pts=Array.from({length:k+1},(_,i)=>c(i/k));let u0=null;const X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],U=v=>{const l=hypot(...v)||1;return v.map(e=>e/l)},fr=pts.map((p,i)=>{const a=pts[max(0,i-1)],b=pts[min(k,i+1)],d=U([0,1,2].map(e=>b[e]-a[e])),h=u0||(abs(d[2])<.9?[0,0,1]:[1,0,0]);const w=U(X(d,h)),v=X(w,d);u0=v;return[w,v]});const f=(i,j,m=1)=>{const R=(rr?cor(rr,i/k)[0]:r)*m,a=j/n*2*PI,[w,v]=fr[i];return[0,1,2].map(e=>pts[i][e]+(w[e]*cos(a)+v[e]*sin(a))*R)};T.g(k,n,(_,__,i,j)=>f(i,j),Q);if(!o.obert)for(const i of[0,k])T.g(1,n,(a,_,e,j)=>f(i,j,1-a),[...Q.slice(0,4),.9],!i)},
  // Revolució: o centre, e eix ('x','y','z' o vector), perfil [[radi, desplaçament]]
  torn(o,e,L,Q,n=28,a0=0,a1=2*PI){const d=e=='x'?[1,0,0]:e=='y'?[0,1,0]:e=='z'?[0,0,1]:e.map(v=>v/hypot(...e)),h=abs(d[2])<.9?[0,0,1]:[1,0,0],u=[h[1]*d[2]-h[2]*d[1],h[2]*d[0]-h[0]*d[2],h[0]*d[1]-h[1]*d[0]],m=hypot(...u),A=u.map(v=>v/m),B=[d[1]*A[2]-d[2]*A[1],d[2]*A[0]-d[0]*A[2],d[0]*A[1]-d[1]*A[0]];T.g(n,L.length-1,(t,_,i,j)=>{const a=lerp(a0,a1,t),c=cos(a)*L[j][0],s=sin(a)*L[j][0];return[0,1,2].map(k=>o[k]+A[k]*c+B[k]*s+d[k]*L[j][1])},Q)},
  bola(o,r,Q,o2={}){const n=o2.n||20,k=o2.k||12,a=o2.a??-PI/2,b=o2.b??PI/2;T.g(n,k,(s,t)=>{const u=s*2*PI,w=lerp(a,b,t),e=o2.e||1;return[o[0]+pw(cos(w),e)*pw(cos(u),e)*r[0],o[1]+pw(cos(w),e)*pw(sin(u),e)*r[1],o[2]+pw(sin(w),e)*r[2]]},Q)},
  // Parafang: arc al voltant d'una roda. hw mitja amplada, c: bombat
  fang(x,z,r,a0,a1,hw,Q,o={}){const y=o.y||0,g=o.g||.18,c=o.c??.35,n=o.n||20,L=[[-1,-c-g],[-1,-c],[-.86,-c*.35],[-.5,-.04],[0,0],[.5,-.04],[.86,-c*.35],[1,-c],[1,-c-g],[.5,-g],[0,-g],[-.5,-g],[-1,-c-g]];T.g(n,12,(t,_,i,j)=>{const a=lerp(a0,a1,t),k=1-(o.pu||0)*abs(2*t-1)**3,R=r+L[j][1];return[x+cos(a)*R,y+L[j][0]*hw*k,z+sin(a)*R]},[...Q.slice(0,4),.35]);for(const t of[a0,a1])T.g(8,1,(u,w)=>{const a=t,R=r-(w?g:0)-abs(2*u-1)**4*c;return[x+cos(a)*R,y+(2*u-1)*hw*(1-(o.pu||0)),z+sin(a)*R]},Q)},
  // Far rodó mirant cap a e: vas cromat, bombeta, vidre i cèrcol
  far(o,e,r,Q=CR){T.torn(o,e,[[r*1.02,-r*.5],[r*1.08,-.02],[r*1.02,.06],[r*.94,.03]],Q,28);T.torn(o,e,[[r*.96,.0],[r*.8,-r*.32],[r*.45,-r*.5],[0,-r*.55]],CR,24);T.torn(o,e,[[r*.3,-r*.4],[r*.26,-r*.15],[0,-r*.08]],LL,12);T.torn(o,e,[[r*.96,.02],[r*.7,.07],[r*.35,.1],[0,.11]],VC,24)},
  // Mirall: tija i closca; m: on va, b: d'on surt
  mirall(b,m,r,Q=NE,o={}){T.tub([b,[lerp(b[0],m[0],.35),lerp(b[1],m[1],.35),lerp(b[2],m[2],.75)],m],.07,o.t||CR,{n:7});T.bola(m,[.26,r[0],r[1]],Q,{n:20,k:10,e:o.e||.8});T.g(1,20,(a,b2)=>{const t=b2*2*PI;return[m[0]-.24-.02*a,m[1]+pw(cos(t),o.e||.8)*r[0]*.86*(1-a),m[2]+pw(sin(t),o.e||.8)*r[1]*.86*(1-a)]},q('#76828c',5))},
  // Caragols en rotllana sobre l'eix y
  carag(o,s,R,n,r,Q=AL){for(let i=0;i<n;i++){const a=(i+.5)/n*2*PI;T.torn([o[0]+cos(a)*R,o[1],o[2]+sin(a)*R],[0,s,0],[[r,-.1],[r,r*.8],[r*.5,r*1.1],[0,r*1.1]],Q,6)}},
  linia(L,Q=NE,r=.045){T.tub(L,r,Q,{n:4,s:L.length>2?4:1})},
  // Roda de moto. tipus: 'xapa' (Vespa), 'radis' de filferro o un nombre de braços d'alumini · tac: tacs de camp
  rodaM(x,r,w,ti,o={}){const y=0,O=[x,y,r],ri=o.ri||r*.72,h=w/2;T.torn(O,'y',[[ri,-h*.72],[ri+.12,-h*.86],[lerp(ri,r,.5),-h],[lerp(ri,r,.82),-h*.82],[r*.985,-h*.45],[r,0],[r*.985,h*.45],[lerp(ri,r,.82),h*.82],[lerp(ri,r,.5),h],[ri+.12,h*.86],[ri,h*.72]],GO,48);
   if(o.tac)for(let i=0;i<34;i++){const a=i/34*2*PI;for(const s of i%2?[-.62,.62]:[-.2,.2,-.95,.95])T.amb(p=>{const c=cos(a),e=sin(a),R=r-(abs(s)>.8?.34:abs(s)>.5?.12:.02)+p[2];return[x+c*R-e*p[0],p[1]+s*h*.9,r+e*R+c*p[0]]},()=>T.caixa(0,0,-.06,.34,h*.36,.26,.04,GO,{n:1}))}
   else{const n=o.sol||22;for(let i=0;i<n;i++)for(const s of[-1,1]){const a=(i+(s>0?.5:0))/n*2*PI,L=[];for(let j=0;j<=3;j++){const t=j/3,b=a+t*.16,u=lerp(.12,.74,t),R=r*(1-.018*u*u*2)+.012;L.push([x+cos(b)*R,s*u*h,r+sin(b)*R])}T.tub(L,.045,q('#0b0b0c',4),{n:4,s:1})}}
   const Q=o.Q||AL;T.torn(O,'y',[[ri+.02,-h*.72],[ri+.1,-h*.8],[ri-.12,-h*.74],[ri-.22,-h*.4],[ri-.24,0],[ri-.22,h*.4],[ri-.12,h*.74],[ri+.1,h*.8],[ri+.02,h*.72]],Q,48);
   if(ti=='radis'){for(let i=0;i<32;i++){const a=i/32*2*PI,s=i%2?1:-1,b=a+(i%4<2?.42:-.42);T.tub([[x+cos(b)*.42,s*.42,r+sin(b)*.42],[x+cos(a)*(ri-.2),s*.08,r+sin(a)*(ri-.2)]],.026,CR,{n:4})}T.torn(O,'y',[[0,-.62],[.3,-.6],[.46,-.5],[.46,-.38],[.26,-.3],[.26,.3],[.46,.38],[.46,.5],[.3,.6],[0,.62]],GR,20)}
   else if(ti=='xapa'){T.par(s=>{T.torn(O,'y',[[ri-.1,s*h*.6],[ri*.86,s*h*.52],[ri*.62,s*h*.86],[ri*.4,s*h*.9],[ri*.34,s*h*.62],[0,s*h*.62]],Q,36);T.carag([x,s*h*.86,r],s,ri*.5,5,.12,CR);T.torn(O,'y',[[.3,s*h*.5],[.3,s*h*1.05],[.2,s*h*1.18],[0,s*h*1.2]],PL,16)})}
   else{for(let i=0;i<ti;i++){const a=PI/2+i/ti*2*PI;T.g(4,8,(t,u)=>{const R=lerp(.4,ri-.18,t),b=u*2*PI,wt=lerp(.32,.5,abs(2*t-1)**2)*(ti>4?.62:1),e=cos(b)*wt,z=sin(b)*h*lerp(.55,.42,t);return[x+cos(a)*R-sin(a)*e,z,r+sin(a)*R+cos(a)*e]},Q)}T.torn(O,'y',[[0,-h*.8],[.42,-h*.78],[.5,-h*.6],[.5,h*.6],[.42,h*.78],[0,h*.8]],Q,24)}
   T.torn(O,'y',[[0,-(o.ex||.95)],[.14,-(o.ex||.95)],[.14,(o.ex||.95)],[0,(o.ex||.95)]],CR,10);
   for(const s of o.disc||[]){const R=o.rd||ri*.74,Y=s*(h*.8+.16);T.torn([x,Y,r],'y',[[R*.66,-.03],[R,-.03],[R,.03],[R*.66,.03],[R*.66,-.03]],CR,40);for(let i=0;i<20;i++){const a=i/20*2*PI,k=R*(i%2?.76:.9);T.torn([x+cos(a)*k,Y,r+sin(a)*k],'y',[[.055,-.037],[.055,.037],[0,.037]],NE,6);if(i%4==0)T.tub([[x+cos(a)*.35,Y-s*.05,r+sin(a)*.35],[x+cos(a+.2)*R*.7,Y,r+sin(a+.2)*R*.7]],.07,GR,{n:5})}}},
  // Roda de camió o de màquina: s costat, w amplada. tac: 0 carretera, 1 pala, 2 tractor
  rodaG(x,y,r,w,s,o={}){const ri=o.ri||r*.56,h=w/2,O=[x,y,r],Q=o.Q||q('#cfd1cf',10);T.torn(O,'y',[[ri,-h*.9],[ri+.25,-h],[lerp(ri,r,.5),-h*1.02],[r*.93,-h*.94],[r*.99,-h*.78],[r,-h*.6],[r,h*.6],[r*.99,h*.78],[r*.93,h*.94],[lerp(ri,r,.5),h*1.02],[ri+.25,h],[ri,h*.9]],GO,o.tac?36:52);
   if(!o.tac){for(const k of[-.55,-.18,.18,.55])T.torn([x,y+k*h,r],'y',[[r+.012,-.08],[r+.012,.08]],q('#08080a',4),44);for(let i=0;i<40;i++){const a=i/40*2*PI;T.par(e=>T.tub([[x+cos(a)*(r+.01),y+e*h*.62,r+sin(a)*(r+.01)],[x+cos(a+.02)*(r*.955),y+e*h*.92,r+sin(a+.02)*(r*.955)]],.05,q('#08080a',4),{n:4}))}}
   else{const n=o.tac==2?17:15;for(let i=0;i<n;i++)T.par(e=>{const a=(i+(e>0?.5:0))/n*2*PI;T.amb(p=>{const b=a+(p[1]*.0+(p[0])/r)+(abs(p[1]))*.62/r*1.1,R=r-.12+p[2]-max(0,abs(p[1])-h*.72)*.5;return[x+cos(b)*R,y+p[1]*1,r+sin(b)*R]},()=>T.caixa(0,e*h*.5,0,r*.085+.16,h*.98,o.tac==2?.62:.4,.08,GO,{n:1,s:.9}))})}
   // llanta: vora, plat enfonsat amb finestres i cub amb caragols
   T.torn(O,[0,s,0],[[ri+.02,h*.88],[ri+.14,h*.97],[ri-.02,h*.98],[ri-.14,h*.8],[ri-.24,h*.3],[ri*.86,h*.16],[ri*.66,h*.34],[ri*.44,h*.4],[ri*.42,h*.4]],Q,44);for(let i=0;i<(o.fo||10);i++){const a=i/(o.fo||10)*2*PI,R=ri*.78;T.torn([x+cos(a)*R,y+s*h*.24,r+sin(a)*R],[0,s,0],[[ri*.085,.04],[ri*.075,.07],[0,.07]],q('#050506',4),12)}
   T.torn(O,[0,s,0],[[ri*.42,h*.2],[ri*.42,h*.62],[ri*.36,h*.74],[ri*.2,h*.78],[ri*.18,h*1.0],[ri*.12,h*1.06],[0,h*1.06]],o.C||Q,24);T.carag([x,y+s*h*.38,r],s,ri*.53,o.nc||10,ri*.05,GR);
   T.torn(O,[0,s,0],[[ri*.98,-h*.8],[ri*.3,-h*.5],[0,-h*.5]],NE,20)},
  matr(x,z,w,s,y=0,dos){const h=dos?w*.72:w*.215;T.caixa(x,y,z-h/2-.04,.1,w+.1,h+.08,.03,NE,{n:1});const X=x+s*.062,k=-s*w/2;T.dib(dos?'M2':'M1',[X,y-k,z+h/2],[X,y+k,z+h/2],[X,y+k,z-h/2],[X,y-k,z-h/2])}};
 return T}
/* ---- Peces comunes de moto ---- */
function manillar(T,x,z,w,o={}){const e=o.e||.5,up=o.up||0;T.tub([[x-e,-w,z],[x-e*.5,-w*.62,z+up*.8],[x,-w*.28,z+up*.4],[x+.1,0,z-.05],[x,w*.28,z+up*.4],[x-e*.5,w*.62,z+up*.8],[x-e,w,z]],.13,o.Q||NE,{n:10});
 T.par(s=>{T.tub([[x-e,s*(w+.05),z],[x-e*.72,s*(w-1.15),z+up*.32]],.21,PB,{n:12});T.torn([x-e,s*(w+.03),z],[0,s,0],[[.24,-.05],[.24,.08],[0,.12]],o.Q||NE,12);T.caixa(x-e*.62+.02,s*(w-1.5),z+up*.45-.24,.5,.46,.5,.1,NE);if(o.pal!==0)T.tub([[x-e*.6+.3,s*(w-1.45),z+up*.4],[x-e+.62,s*(w-.7),z+.02],[x-e+.55,s*(w+.1),z-.05]],[.07,.09,.06],AL,{n:7});T.tub([[x-e*.5+.3,s*(w-1.6),z+up*.4],[x+1,s*(w*.4),z-.2],[x+.6,s*.5,z-1.7]],.05,NE,{n:5})})}
function forquilla(T,xf,r,xt,zt,y=.92,o={}){T.par(s=>{const f=t=>[lerp(xf,xt,t),s*y,lerp(r,zt,t)];if(o.inv){T.tub([f(0),f(.42)],.17,CR);T.tub([f(.38),f(1)],.27,o.Q||OR,{n:14})}else{T.tub([f(-.03),f(.44)],.27,o.Q||AL,{n:14});T.tub([f(.42),f(.47)],.3,NE);T.tub([f(.4),f(1)],.19,CR,{n:12})}T.torn([xf,s*(y),r],'y',[[0,-.3],[.34,-.3],[.34,.3],[0,.3]],GR,14)});for(const t of[.76,.97])T.caixa(lerp(xf,xt,t)-.15,0,lerp(r,zt,t)-.17,.75,y*2+.75,.34,.12,o.T||GR)}
function pinca(T,x,y,z,g=0){T.caixa(x,y,z-.45,.55,.42,.95,.14,OR,{p:g});T.torn([x,y+sign(y)*.2,z],[0,sign(y),0],[[.17,0],[.17,.06],[0,.07]],NE,10)}
function cadena(T,xr,r,xp,zp,y){for(const[x,z,R]of[[xr,r,.95],[xp,zp,.42]]){T.torn([x,y,z],'y',[[0,-.05],[R,-.05],[R,.05],[0,.05]],GR,30);for(let i=0;i<24;i++){const a=i/24*2*PI;T.torn([x+cos(a)*(R+.04),y,z+sin(a)*(R+.04)],'y',[[.06,-.05],[.06,.05],[0,.05]],GR,4)}}T.par(s=>{const A=[xr,y,r+s*.97],B=[xp,y,zp+s*.44],n=26;for(let i=0;i<n;i++)T.tub([A.map((v,k)=>lerp(v,B[k],i/n)),A.map((v,k)=>lerp(v,B[k],(i+.72)/n))],i%2?.085:.11,i%2?FO:GR,{n:5})})}
// Cilindre amb aletes, al llarg de d
function cilindre(T,o,d,R,h,n,Q=AL){const l=hypot(...d),u=d.map(v=>v/l);T.torn(o,u,[[R*.72,0],[R*.72,h]],GR,20);for(let i=0;i<n;i++){const z=h*(i+.4)/n;T.torn(o,u,[[R*.7,z-.05],[R,z-.045],[R,z+.045],[R*.7,z+.05]],Q,24)}T.torn(o,u,[[R*.95,h],[R*1.0,h+.18],[R*.8,h+.42],[0,h+.48]],Q,24)}
function molla(T,a,b,R,Q,v=7){const n=v*10,d=[0,1,2].map(k=>b[k]-a[k]),l=hypot(...d),u=d.map(e=>e/l),h=[0,1,0],A=[h[1]*u[2]-h[2]*u[1],h[2]*u[0]-h[0]*u[2],h[0]*u[1]-h[1]*u[0]],L=[];for(let i=0;i<=n;i++){const t=i/n,w=t*v*2*PI;L.push([0,1,2].map(k=>a[k]+d[k]*t+A[k]*cos(w)*R+h[k]*sin(w)*R))}T.tub(L,.085,Q,{n:6,s:1});T.tub([a,b],R*.45,AL)}
function esfera(T,x,y,z,r,p=.9){const e=[-sin(p),0,cos(p)];T.torn([x,y,z],e,[[r*.9,-r*1.1],[r*1.04,-.1],[r*1.04,.04],[r*.94,.06]],NE,24);const f=(a,b)=>[x-cos(p)*b*r+e[0]*.03,y-a*r,z-sin(p)*b*r+e[2]*.03];T.g(1,28,(k,j)=>{const t=j*2*PI,a=cos(t)*k,b=sin(t)*k;return{p:f(a*.94,b*.94),uv:uv('ES',.5+a*.5,.5+b*.5)}},TX);T.torn([x,y,z],e,[[r*.94,.06],[r*.6,.1],[0,.12]],VC,20)}
const intermitent=(T,b,m)=>{T.tub([b,m],.07,NE,{n:6});T.bola(m,[.22,.3,.22],AM,{n:12,k:8})};
function cavallet(T,x,z,s=1){T.tub([[x,s*.9,z],[x-1.4,s*1.9,.12]],.1,FO,{n:6});T.caixa(x-1.45,s*1.95,.02,.5,.4,.1,.03,FO,{n:1})}
const estrep=(T,x,y,z,s)=>{T.caixa(x,s*y,z-.1,.5,1,.2,.06,NE);T.tub([[x-.6,s*(y-.5),z+.4],[x,s*(y-.4),z]],.1,AL)};

const MODEL={
 vesp(T){const R=2.15,xf=6.15,xr=-5.7;T.rodaM(xf,R,1,'xapa',{ri:1.32,Q:q('#c9cccd',10),ex:.6});T.rodaM(xr,R,1,'xapa',{ri:1.32,Q:q('#c9cccd',10),ex:.6});
  // parafang de davant i braç
  T.amb(p=>p,()=>{T.g(34,14,(a,b)=>{const u=a*2*PI,w=lerp(-.12,PI/2,b);return[xf+.1+cos(w)*cos(u)*2.75,cos(w)*sin(u)*1.28,2.95+sin(w)*1.95]},P);T.g(34,2,(a,b)=>{const u=a*2*PI,k=1-b*.05;return[xf+.1+cos(u)*2.73*k,sin(u)*1.27*k,2.73+b*.12]},PF);T.tub([[xf-1.7,0,4.55],[xf+.2,0,5.02],[xf+1.9,0,4.4]],[.05,.12,.04],CR)});
  T.tub([[xf,-.82,R],[xf-1.0,-.86,3.0],[xf-1.2,-.5,4.2]],.24,AL);molla(T,[xf-.25,-1.0,2.2],[xf-.75,-.95,4.6],.3,GR,7);
  // escut: xapa corbada amb vora d'alumini i galta central
  const esc=(u,v,d)=>{const w=lerp(2.75,3.3,su2(v*2.2))*(1-.22*max(0,v-.72)/.28*1.2),z=lerp(2.65,9.45-.9*u*u*u*u,v);return[lerp(2.9,4.25,v)-.95*u*u-.2*sin(v*PI)+d,u*w,z]},su2=t=>{t=lim(t,0,1);return t*t*(3-2*t)};T.g(26,20,(a,b)=>esc(a*2-1,b,.09),P);T.g(26,20,(a,b)=>esc(a*2-1,b,-.09),P,1);{const L=[];for(let i=0;i<=10;i++)L.push(esc(-1,i/10,0));for(let i=1;i<12;i++)L.push(esc(-1+i/6,1,0));for(let i=10;i>=0;i--)L.push(esc(1,i/10,0));T.tub(L,.13,AL,{s:2,n:8})}
  T.loft([[3.1,5.2,6.2,.3,2.4],[3.9,4.2,8.6,.75,2.6],[4.55,4.6,9.3,.62,2.4],[4.95,5.8,8.8,.3,2.4]],P,{n:20});T.caixa(4.75,0,7.2,.14,.7,.35,.1,NE);for(let i=0;i<4;i++)T.caixa(4.93,0,6.1+i*.24,.1,.62,.09,.03,NE,{n:1});
  T.par(s=>{T.torn([4.2-.55,s*2.35,7.9],[1,s*.25,0],[[.42,0],[.42,.16],[.3,.26],[0,.3]],AM,16)});
  // guantera
  T.caixa(2.75,0,5.7,1.1,3.3,2.4,.3,P);T.linia([[2.18,-1.4,7.6],[2.18,1.4,7.6]],NE);T.torn([2.19,0,7.25],[-1,0,0],[[.16,0],[.16,.05],[0,.06]],CR,12);
  // terra amb tires de goma i pedal de fre
  T.g(14,16,(a,b)=>{const u=b*2-1;return[lerp(-2.7,3.35,a),u*3.05,2.62+.55*su2((a-.86)/.14)-.35*abs(u)**6]},P);T.g(14,16,(a,b)=>{const u=b*2-1;return[lerp(-2.7,3.35,a),u*3.0,2.42+.55*su2((a-.86)/.14)-.35*abs(u)**6]},PF);for(const y of[-2.3,-1.5,-.7,.7,1.5,2.3])T.tub([[-2.5,y,2.68],[2.2,y,2.68],[3.1,y,3.05]],.1,PB,{n:6});T.caixa(1.9,-.25,2.72,.8,.7,.34,.12,PB);
  // cos de darrere i galtes
  T.loft([[-2.2,2.5,7.2,1.25,3.4],[-2.9,2.6,7.5,1.7,3.2],[-5.4,3.7,7.5,1.75,3],[-7.6,4.4,7.35,1.45,2.8],[-8.75,5.0,7.0,.85,2.4]],P,{n:28,nas:.12});
  T.par(s=>{T.loft([[-2.35,3.7,5.6,.25,2.3],[-3.1,2.85,6.5,.95,2.4],[-4.9,2.5,7.15,1.5,2.4],[-6.8,2.95,7.0,1.42,2.3],[-8.2,4.0,6.2,.75,2.2],[-8.75,4.7,5.6,.2,2.1]],P,{y:s*1.75,n:28,nas:.05});T.tub([[-3.0,s*2.62,6.0],[-4.9,s*3.2,6.35],[-6.9,s*3.12,6.2],[-8.1,s*2.46,5.55]],.06,CR,{n:6});if(s<0)for(let i=0;i<6;i++)T.caixa(-5.8+i*.34,s*3.24,4.1,.16,.12,1.3,.05,NE,{n:1})});
  // motor, tub d'escapament i cavallet
  T.caixa(-5.3,-.95,1.5,3.6,1.1,2.1,.4,GR);T.torn([-6.6,-1.3,2.4],[0,-1,0],[[1,0],[.95,.35],[.5,.5],[0,.52]],FO,24);T.tub([[-4.5,-1.2,1.5],[-5.6,-.5,1.05],[-6.7,.6,1.2]],.24,FO);T.torn([-7.2,-1.1,1.45],'y',[[0,0],[.62,.06],[.7,.3],[.7,2.0],[.62,2.24],[0,2.3]],FO,22);T.tub([[-7.3,1.2,1.2],[-8.2,1.35,.95]],.14,GR);T.tub([[-2,-1.2,2.4],[-2.6,-1.5,.3],[-2.6,1.5,.3],[-2,1.2,2.4]],.14,AL,{n:8});T.tub([[-4.1,-1.9,2.3],[-3.2,-2.3,3.2],[-3.0,-2.9,3.35]],.11,CR);
  // seient de dues places
  T.loft([[-1.25,7.45,8.0,.75,3],[-1.9,7.35,8.5,1.25,3],[-3.6,7.35,8.5,1.5,3.2],[-4.7,7.4,8.7,1.55,3.2],[-6.8,7.4,8.95,1.5,3.2],[-8.3,7.4,8.9,1.3,3],[-8.75,7.6,8.5,.8,2.6]],SE,{n:28,nas:.1});T.tub([[-1.5,-1.0,7.5],[-3.6,-1.56,7.55],[-6.8,-1.56,7.6],[-8.6,-1.0,7.65]],.06,CR,{n:6});T.tub([[-1.5,1.0,7.5],[-3.6,1.56,7.55],[-6.8,1.56,7.6],[-8.6,1.0,7.65]],.06,CR,{n:6});T.tub([[-4.8,-1.6,7.8],[-4.85,-1.2,8.66],[-4.85,1.2,8.66],[-4.8,1.6,7.8]],.12,NE,{n:8});
  // manillar amb far
  T.tub([[4.5,0,8.8],[4.25,0,9.9]],.5,P,{n:18});T.loft([[3.35,9.9,10.65,.55,2.4],[3.9,9.65,10.95,.95,2.4],[4.7,9.6,10.95,1.0,2.3],[5.25,9.7,10.9,.72,2.1]],P,{n:24});T.far([5.22,0,10.3],[1,0,-.04],.66);T.par(s=>{T.loft([[3.4,9.95,10.6,.01,2.4],[3.75,9.85,10.72,1.0,2.2],[4.35,9.85,10.7,1.0,2.2],[4.7,10,10.55,.01,2.4]],P,{y:s*1.35,n:18});T.tub([[4.0,s*2.2,10.28],[3.75,s*3.35,10.3]],.25,PB,{n:14});T.tub([[4.35,s*2.0,10.2],[4.45,s*2.8,10.15],[4.15,s*3.45,10.12]],.08,AL,{n:7});T.mirall([3.95,s*1.9,10.6],[4.5,s*2.75,12.3],[.62,.62],CR,{e:1})});esfera(T,3.65,0,10.72,.5,.55);
  T.caixa(-8.72,0,5.55,.35,1.3,.75,.16,VR);T.caixa(-8.68,0,6.25,.3,1.35,.12,.05,CR);T.par(s=>T.torn([-8.05,s*2.35,5.6],[-1,s*.5,0],[[.42,0],[.42,.16],[.28,.26],[0,.3]],AM,16));T.matr(-8.75,4.55,1.75,-1,0,1);T.tub([[-8.1,0,4.8],[-8.8,0,4.3],[-8.85,0,3.4]],.5,PL,{n:4});T.torn([-.2,-.0,5.0],'z',[[0,0]],NE,4)},
 aero(T){const R=2.45,xf=6.05,xr=-5.75;T.rodaM(xf,R,1.35,3,{ri:1.65,Q:q('#e2e3e1',10),disc:[1],rd:1.2,ex:.8});T.rodaM(xr,R,1.45,3,{ri:1.65,Q:q('#e2e3e1',10),ex:.8});T.torn([xr,-.7,R],[0,-1,0],[[.95,0],[.9,.3],[0,.35]],GR,20);
  forquilla(T,xf,R,xf-1.35,6.2,.95,{Q:PL});pinca(T,xf-1.1,.95,2.9);
  T.fang(xf,R,2.75,-.15,2.55,.95,P,{c:.55,pu:.35,g:.12});T.loft([[7.6,4.55,5.05,.35,2.4],[6.6,5.0,5.7,.95,2.6],[5.3,5.0,6.2,1.05,2.6],[4.2,4.6,6.2,.8,2.4]],P,{n:22});
  // morro amb dos fars
  T.perfil([[3.0,3.2,.5],[4.6,3.5,.6],[5.5,5.6,.8],[7.25,7.05,.35],[6.6,8.4,.6],[5.0,10.2,.4],[4.1,10.1,.3],[3.4,7,1]],2.4,P,{b:.45,W:(x,z)=>lerp(2.45,1.15,lim((z-6.8)/3.6,0,1)**1.3)*lerp(1,.55,lim((x-5.2)/2.1,0,1))*lerp(.86,1,lim((z-3)/2.5,0,1))});
  T.par(s=>{T.perfil([[5.95,7.35,.2],[7.12,7.25,.15],[6.72,8.1,.2],[5.75,8.75,.3]],.62,VC,{y:s*.82,b:.2,W:(x)=>lerp(.72,.45,lim((x-5.8)/1.4,0,1))});T.torn([6.6,s*.72,7.75],[1,s*.25,.25],[[.4,.12],[.3,-.12],[0,-.2]],CR,18);T.torn([6.62,s*.72,7.75],[1,s*.25,.25],[[.12,0],[.1,.12],[0,.15]],LL,10);T.caixa(5.35,s*1.75,8.3,.9,.18,.4,.08,AM,{g:-s*.35});T.linia([[3.4,s*2.42,6.4],[4.6,s*2.3,6.5],[5.9,s*1.55,6.95]]);T.linia([[3.5,s*2.2,4.6],[4.7,s*2.2,4.8]])});
  T.perfil([[5.2,9.6,.1],[6.05,8.95,.1],[4.95,11.1,.3],[4.6,11,.2]],1.05,q('#20262b',8),{b:.1,W:(x,z)=>lerp(1.15,.75,lim((z-9)/2,0,1))});
  T.caixa(2.9,0,4.2,.9,3.8,4.6,.4,PL);T.caixa(.2,0,2.55,5.6,3.7,.5,.2,PL);for(let i=0;i<7;i++)T.caixa(-1.6+i*.55,0,3.03,.18,3.2,.07,.03,PB,{n:1});T.par(s=>T.perfil([[-3.2,2.1,.3],[3.6,2.3,.4],[3.7,3.1,.3],[-2.6,3.0,.4]],.22,P,{y:s*1.85,b:.08}));
  // cos de darrere
  T.perfil([[-2.2,3.2,.5],[-1.9,7.3,.4],[-4.8,8.1,.6],[-8.7,9.35,.3],[-8.9,8.7,.2],[-5.2,5.3,1.2],[-3.4,3.2,.6]],1.75,P,{b:.45,W:(x,z)=>lerp(1.85,.95,lim((-x-4)/5,0,1)**1.2)*lerp(.75,1,lim((z-3)/2.6,0,1))});T.par(s=>{T.perfil([[-3,4.4,.3],[-2.6,6.6,.3],[-4.6,7.1,.4],[-7,7.9,.2],[-5,5.7,.6]],.12,q('#e9e9e6',10),{y:s*1.78,b:.05,W:x=>.1});T.linia([[-2.4,s*1.86,6.95],[-4.7,s*1.84,7.5],[-8.4,s*1.22,8.75]]);T.caixa(-8.35,s*1.15,8.35,.6,.3,.35,.1,AM)});
  T.loft([[-1.6,7.25,7.75,.85,2.8],[-2.6,7.35,8.45,1.25,3],[-4.4,7.75,8.75,1.38,3],[-5.4,8.05,9.35,1.3,3],[-7.6,8.7,9.95,1.1,3],[-8.6,9.1,9.75,.75,2.6]],SE,{n:26});T.tub([[-7.2,-1.15,9.1],[-9.1,-.9,9.9],[-9.3,0,10.0],[-9.1,.9,9.9],[-7.2,1.15,9.1]],.14,PL);
  T.caixa(-8.95,0,8.6,.3,1.5,.55,.14,VR);T.perfil([[-8.4,8.6],[-9.4,6.0],[-9.2,5.9],[-7.8,8.2]],.75,PL,{b:.08});T.matr(-9.25,7.1,1.6,-1,0,1);
  // motor-basculant i tub d'escapament
  T.perfil([[-2.4,1.6,.6],[-6.6,1.5,.8],[-6.9,2.9,.7],[-3,3.2,.5]],.35,GR,{y:1.15,b:.12});T.torn([-2.9,1.45,2.4],[0,1,0],[[.75,0],[.7,.18],[0,.22]],FO,20);cilindre(T,[-1.7,0,2.6],[1,0,.15],.8,1.2,6);molla(T,[-6.2,1.05,3],[-5.6,1.0,6.2],.38,q('#c03024',10),7);
  T.tub([[-.6,-.4,2.4],[-1.2,-1.2,1.6],[-3.2,-1.5,1.7],[-4.6,-1.55,2.3]],[.2,.26,.55,.4],FO,{n:16});T.tub([[-4.4,-1.6,2.3],[-8.2,-1.75,4.25]],.52,AL,{n:22});T.tub([[-8.1,-1.75,4.2],[-8.55,-1.77,4.43]],.38,NE,{n:16});T.torn([-8.45,-1.77,4.4],[-1,0,.51],[[.2,0],[.2,.25],[.15,.25]],GR,12);
  manillar(T,4.35,10.35,3.05,{e:.55,up:.15});T.loft([[3.7,9.9,10.5,.7,2.6],[4.3,9.8,10.75,1.2,2.6],[4.8,9.8,10.5,.8,2.5]],PL,{n:20});esfera(T,3.95,0,10.62,.5,.6);T.par(s=>T.mirall([4.2,s*2,10.4],[4.4,s*2.9,12.2],[.6,.42],NE,{t:NE}));T.tub([[-2.2,-1.2,2.3],[-2.8,-1.5,.25],[-2.8,1.5,.25],[-2.2,1.2,2.3]],.13,FO)},
 endu(T){const R=3.4,xf=7.35,xr=-7.2,Rr=3.3;T.rodaM(xf,R,.95,'radis',{ri:2.65,tac:1,disc:[1],rd:1.3,ex:.85});T.rodaM(xr,Rr,1.25,'radis',{ri:2.35,tac:1,disc:[-1],rd:1.1,ex:1});
  forquilla(T,xf,R,3.95,11.0,.95,{inv:1,Q:q('#cfd2d4',5),T:GR});pinca(T,xf-1.25,1.1,3.9);T.par(s=>T.perfil([[7.6,3.3,.2],[7.1,3.2,.2],[5.7,6.9,.2],[6.2,7.1,.2]],.12,BL,{y:s*1.2,b:.05}));
  // bastidor
  T.tub([[4.1,0,10.2],[3.6,0,8.9],[2.6,0,5],[1.6,0,2.6]],.28,q('#c8281f',10),{n:12});T.par(s=>{T.tub([[4,s*.2,10],[1,s*.7,9.3],[-2.8,s*.85,8.0],[-3.3,s*.85,5.2],[-2.9,s*.8,2.9],[1.6,s*.6,2.5]],.22,q('#c8281f',10),{n:10});T.tub([[-2.6,s*.8,8.3],[-7.2,s*.65,9.3]],.15,q('#c8281f',10));T.tub([[-3.3,s*.85,5.6],[-6.3,s*.68,9.0]],.13,q('#c8281f',10));T.tub([[xr,s*.95,Rr],[-5,s*.95,3.7],[-3,s*.8,3.9]],[.24,.3,.34],AL,{n:12})});molla(T,[-3.7,0,4.3],[-2.9,0,8],.42,q('#e8c020',10),7);
  // motor de dos temps
  T.caixa(-.7,0,2.35,3.7,2.1,2.4,.5,GR);T.torn([.4,-1.05,3.5],[0,-1,0],[[1.05,0],[1,.3],[.4,.42],[0,.42]],FO,26);T.torn([-1.9,-1.05,3.6],[0,-1,0],[[.6,0],[.55,.2],[0,.24]],FO,20);T.torn([.4,1.05,3.5],[0,1,0],[[.9,0],[.85,.28],[0,.34]],PL,26);T.carag([.4,-1.35,3.5],-1,.85,7,.07);cilindre(T,[.35,0,4.7],[.12,0,1],1.02,1.7,7);T.tub([[.6,-.3,7.1],[.8,-.9,7.6]],.09,NE);T.caixa(-1.4,0,5.4,1.2,1,1.3,.3,FO);cadena(T,xr,Rr,-2.4,3.6,.62);
  T.tub([[1.3,0,5.6],[2.9,-.4,5.2],[2.6,-1.0,3.2],[.8,-1.45,2.7],[-1.2,-1.3,4.4],[-3.2,-1.1,6.6],[-4.4,-1.35,7.6]],[.3,.42,.75,.85,.6,.3,.24],FO,{n:16});T.tub([[-4.3,-1.35,7.55],[-7.7,-1.5,8.5]],.55,AL,{n:20});T.tub([[-7.65,-1.5,8.48],[-8.1,-1.5,8.6]],.36,NE);
  // plàstics
  T.g(20,10,(a,b)=>{const x=lerp(3.9,10.4,a),u=b*2-1;return[x,u*lerp(.95,.8,a)*(1-.5*max(0,a-.75)*3.2),8.05+.35*sin(a*2.6)-a*.35-.28*u*u*u*u]},P);T.g(20,10,(a,b)=>{const x=lerp(3.9,10.4,a),u=b*2-1;return[x,u*lerp(.95,.8,a)*(1-.5*max(0,a-.75)*3.2)*.96,7.92+.35*sin(a*2.6)-a*.35-.28*u*u*u*u]},PF);
  T.loft([[4.1,8.9,9.8,.5,2.6],[2.6,7.4,10.35,1.1,2.8],[.8,7.6,10.35,1.25,2.8],[-1,8.3,9.9,.85,2.8]],BL,{n:24});T.torn([1.7,0,10.3],'z',[[.42,0],[.42,.22],[.3,.3],[0,.32]],PL,16);
  T.par(s=>{T.perfil([[5.4,6.3,.4],[5.9,8.9,.5],[4.4,9.9,.3],[1.2,8.3,.8],[2.9,7.3,.8],[3.6,5.9,.5]],.13,P,{y:s*1.5,b:.06,W:(x)=>.13});T.caixa(3.9,s*1.05,5.7,.35,.9,3,.1,FO);for(let i=0;i<9;i++)T.caixa(4.1,s*1.05,5.85+i*.32,.1,.8,.07,.02,AL,{n:1});T.perfil([[-1.8,8.6,.3],[-2.3,6.2,.4],[-4.4,7.2,.5],[-6.1,8.9,.2]],.12,BL,{y:s*1.12,b:.05});T.dib('RE',...(s>0?[[-5,1.26,8.7],[-2.3,1.26,8.5],[-2.6,1.26,7.6],[-4.6,1.26,7.8]]:[[-2.3,-1.26,8.5],[-5,-1.26,8.7],[-4.6,-1.26,7.8],[-2.6,-1.26,7.6]]))});
  T.loft([[2.7,9.7,10.35,.45,2.6],[1.0,9.7,10.45,.75,3],[-2,9.1,10.0,.95,3.2],[-5,9.2,10.05,.98,3.2],[-7.2,9.5,10.15,.8,3]],SE,{n:24});T.g(18,10,(a,b)=>{const x=lerp(-5.2,-10.7,a),u=b*2-1;return[x,u*lerp(1.15,.62,a),9.2+a*1.0+.25*sin(a*PI)-.35*abs(u)**4]},P);T.g(18,10,(a,b)=>{const x=lerp(-5.2,-10.6,a),u=b*2-1;return[x,u*lerp(1.1,.6,a),9.07+a*1.0+.25*sin(a*PI)-.35*abs(u)**4]},PF);
  // placa del far
  T.perfil([[5.0,8.5,.3],[5.9,8.5,.3],[5.6,11.6,.5],[4.8,11.5,.4]],1.05,BL,{b:.2,W:(x,z)=>lerp(1.1,.72,lim((z-9)/2.6,0,1))});T.far([5.75,0,9.85],[1,0,.1],.72,PL);
  manillar(T,3.95,11.75,3.85,{e:.7,up:.3,Q:q('#c9ccce',5)});T.tub([[3.75,-1.4,12.05],[3.75,1.4,12.05]],.1,AL);T.tub([[3.75,-.8,12.05],[3.75,.8,12.05]],.24,q('#c8281f',10));T.par(s=>T.perfil([[3.2,11.3,.2],[4.6,11.2,.3],[4.7,12.2,.3],[4,12.3,.2]],.85,P,{y:s*3.35,b:.1,W:x=>lerp(.35,.9,lim((x-3.2)/1.4,0,1))}));esfera(T,4.3,-.5,11.6,.33,.5);T.mirall([3.7,2.6,12],[3.9,3.6,13.2],[.5,.4],NE,{t:NE});
  T.caixa(-10.0,0,9.45,.3,1,.4,.1,VR);T.perfil([[-9.6,9.6],[-10.5,7.9],[-10.3,7.8],[-9.2,9.4]],.6,PL,{b:.05});T.matr(-10.4,8.55,1.5,-1,0,1);T.par(s=>{intermitent(T,[-9.4,s*.5,9.5],[-9.6,s*1.2,9.5]);estrep(T,-1.7,1.6,3.1,s)});cavallet(T,-1.6,2.8);T.tub([[-.2,-1.5,3.6],[1.0,-1.8,3.5]],.12,AL);T.tub([[-.5,1.2,3.9],[-.9,1.7,5.6]],.12,AL)},
 mons(T){const R=3,xf=6.95,xr=-6.9;T.rodaM(xf,R,1.2,3,{ri:2.2,Q:q('#c6a24a',5),disc:[-1,1],rd:1.6});T.rodaM(xr,R,1.7,3,{ri:2.2,Q:q('#c6a24a',5),disc:[-1],rd:1.2,ex:1.1});
  forquilla(T,xf,R,3.7,9.75,1,{inv:1,Q:OR,T:AL});T.par(s=>pinca(T,xf-1.35,s*1.1,3.75));T.fang(xf,R,3.22,.35,2.7,.72,P,{c:.35,pu:.3,g:.1});T.par(s=>T.perfil([[6.4,5.2],[7.1,5.3],[6.9,4],[6.1,4.2]],.08,P,{y:s*.8,b:.03}));
  // bastidor de gelosia
  const V=q('#b01c16',10);T.par(s=>{const y=s*1.05,t=(a,b)=>T.tub([[a[0],y*(a[2]||1),a[1]],[b[0],y*(b[2]||1),b[1]]],.17,V,{n:10});t([3.9,9.2,.4],[-2.9,7.3]);t([3.9,7.8,.4],[-1.8,4.4]);t([3.0,8.9,.55],[1.7,6.2]);t([1.7,6.2],[.9,8.45]);t([.9,8.45],[-.2,5.2]);t([-.2,5.2],[-1.3,7.75]);t([-1.3,7.75],[-1.8,4.4]);t([-2.9,7.3],[-7.4,8.6,.7]);t([-1.8,4.6],[-6.2,8.2,.7]);T.tub([[xr,s*1.15,R],[-4,s*1.15,3.6],[-1.9,s*1,4.2]],[.32,.42,.4],AL,{n:14});T.tub([[-6,s*1.1,3.5],[-3.6,s*1.0,6.0],[-2.4,s*.9,6.2]],.16,AL)});
  // motor en L
  T.caixa(.1,0,2.3,4.1,2.3,2.7,.6,GR);T.torn([-.5,-1.1,3.6],[0,-1,0],[[1.25,0],[1.2,.35],[.7,.5],[0,.5]],q('#8f9499',5),30);T.torn([1.3,-1.1,3.3],[0,-1,0],[[.7,0],[.65,.25],[0,.3]],FO,22);T.torn([-.2,1.1,3.6],[0,1,0],[[1.1,0],[1.05,.3],[0,.38]],q('#8f9499',5),30);T.carag([-.5,-1.48,3.6],-1,1.0,8,.08);cilindre(T,[2.0,0,3.9],[1,0,.28],1.05,1.9,8,GR);cilindre(T,[-.3,0,4.8],[-.28,0,1],1.05,1.7,7,GR);T.par(s=>{T.caixa(2.9,s*.95,3.7,2.1,.25,1.2,.12,NE,{p:.27})});T.caixa(4.5,0,5.2,.35,2.5,1.4,.1,FO);for(let i=0;i<6;i++)T.caixa(4.7,0,5.3+i*.22,.08,2.3,.07,.02,AL,{n:1});
  T.tub([[4.3,-.5,4.2],[4.7,-.8,3.0],[3,-1.1,2.0],[0,-1.2,1.9],[-2.2,-1.5,2.9]],.24,CR,{n:14});T.tub([[-.9,.6,6.7],[-1.9,1.2,6.2],[-1.7,1.3,3.6],[-2.4,1.5,3.0]],.24,CR,{n:14});T.par(s=>{T.tub([[-2.2,s*1.5,2.95],[-3.4,s*1.85,3.6],[-7.9,s*2.15,5.65]],[.28,.56,.58],AL,{n:22,s:4});T.tub([[-7.85,s*2.14,5.63],[-8.15,s*2.16,5.77]],.42,NE);T.tub([[-5.2,s*1.95,4.7],[-5.1,s*1.5,6.2]],.1,AL)});cadena(T,xr,R,-2.0,3.9,.72);
  // dipòsit, seient i cua
  T.loft([[4.5,8.7,9.2,.45,2.4],[3.4,7.75,9.95,1.45,2.5],[1.6,7.45,10.15,1.72,2.5],[-.2,7.6,9.65,1.3,2.4],[-1.6,7.9,8.85,.75,2.4]],P,{n:32,k:6});T.torn([1.9,0,10.1],'z',[[.42,0],[.42,.1],[.32,.16],[0,.17]],AL,20);
  T.loft([[-.9,7.9,8.6,.8,2.8],[-2.3,7.6,8.45,1.2,3],[-4.2,7.8,8.75,1.32,3],[-5.4,8.1,9.15,1.1,3]],SE,{n:24});T.loft([[-5.0,8.1,9.45,1.05,2.8],[-6.8,8.4,9.6,1.0,2.8],[-8.6,8.8,9.45,.62,2.4],[-9.1,9.0,9.3,.3,2.2]],P,{n:24});
  T.far([5.95,0,8.95],[1,0,-.05],1.02);T.bola([5.35,0,8.95],[.95,1.0,1.0],CR,{n:24});T.par(s=>{T.tub([[5.5,s*1.0,8.95],[4.3,s*.95,8.8]],.12,NE);intermitent(T,[5.2,s*1,8.6],[5.2,s*1.9,8.6]);intermitent(T,[-7.9,s*.5,8.6],[-8.1,s*1.4,8.5]);estrep(T,-2.6,1.75,3.6,s)});
  manillar(T,3.7,10.2,3.45,{e:.55,up:.15});esfera(T,4.35,-.0,10.15,.5,.6);T.par(s=>T.mirall([3.4,s*2.6,10.5],[3.7,s*3.4,12.0],[.58,.58],CR,{e:1}));T.caixa(-8.75,0,8.35,.35,1.4,.5,.15,VR);T.perfil([[-8.1,8.5],[-9.7,6.4],[-9.5,6.2],[-7.6,8.2]],.65,NE,{b:.06});T.matr(-9.45,7.1,1.8,-1,0,1);cavallet(T,-2.0,2.6)},
 fire(T){const R=3,xf=6.9,xr=-6.8;T.rodaM(xf,R,1.3,6,{ri:2.05,Q:q('#eceae4',10),disc:[-1,1],rd:1.55});T.rodaM(xr,R,1.8,6,{ri:2.1,Q:q('#eceae4',10),disc:[-1],rd:1.1,ex:1.15});
  forquilla(T,xf,R,3.9,9.6,1,{Q:AL});T.par(s=>pinca(T,xf-1.3,s*1.1,3.75));T.fang(xf,R,3.22,.1,2.6,.78,P,{c:.45,pu:.3,g:.1});T.par(s=>T.perfil([[5.7,5.5,.2],[7.9,5.4,.3],[7.2,3.9,.3],[6.1,4.0,.3]],.08,P,{y:s*.86,b:.03}));
  // carenat: morro, galtes amb obertures i quilla
  const ample=(x,z)=>lerp(2.3,.78,lim((x-4.3)/4.3,0,1)**1.4)*lerp(.55,1,lim((z-2)/2.4,0,1)**.7)*(1-.35*lim((z-8.6)/2.4,0,1));
  T.perfil([[4.0,7.0,.5],[7.0,6.6,.6],[8.7,7.6,.5],[8.1,8.7,.6],[6.6,9.7,.6],[4.6,10.1,.4],[3.7,9,.5]],2.2,P,{b:.35,W:ample,n:6});
  T.par(s=>{T.perfil([[4.2,8.8,.4],[6.7,7.1,.8],[6.1,5.2,.8],[4.4,2.5,.8],[-1.1,2.0,.4],[-2.0,3.0,.6],[.2,4.3,1],[1.9,6.5,1]],.16,P,{y:s*1.95,b:.08,W:(x,z)=>.14});T.perfil([[4.8,6.7,.3],[5.4,6.1,.3],[4.6,4.4,.4],[3.7,4.7,.4]],.1,NE,{y:s*2.05,b:.04});for(let i=0;i<3;i++)T.torn([1.4+i*.95,s*2.08,3.35+i*.12],[0,s,0],[[.3,0],[.3,.05],[0,.05]],NE,16);T.linia([[-1.2,s*2.12,2.7],[4.9,s*2.12,3.6]]);
   T.dib('FR',...(s>0?[[5.6,2.12,5.7],[1.2,2.12,4.9],[-.2,2.12,3.9],[4.9,2.12,4.0]]:[[1.2,-2.12,4.9],[5.6,-2.12,5.7],[4.9,-2.12,4.0],[-.2,-2.12,3.9]]));
   T.torn([7.75,s*.62,7.95],[1,s*.3,.05],[[.62,.18],[.45,-.15],[0,-.3]],CR,22);T.torn([7.75,s*.62,7.95],[1,s*.3,.05],[[.16,-.1],[.12,.12],[0,.15]],LL,12);T.torn([7.78,s*.62,7.95],[1,s*.3,.05],[[.66,.18],[.4,.32],[0,.36]],VC,22);T.torn([7.75,s*.62,7.95],[1,s*.3,.05],[[.72,.1],[.7,.22],[.63,.2]],PB,22);
   T.mirall([5.5,s*1.3,9.6],[5.7,s*3.0,10.4],[.75,.42],P,{t:NE,e:.7});T.caixa(5.6,s*1.75,8.1,.8,.25,.35,.1,AM,{g:-s*.5});T.par(()=>0)});
  T.perfil([[4.3,2.6,.5],[4.0,1.7,.5],[-1,1.6,.4],[-1.6,2.4,.4]],1.9,P,{b:.6});
  T.g(16,16,(a,b)=>{const u=b*2-1,w=lerp(1.12,.72,a);return[lerp(6.7,4.35,a)-.55*u*u,u*w,lerp(9.4,11.35,a**.85)-.5*u*u*(1-a*.3)]},q('#1f282e',8));
  // dipòsit, bastidor i motor
  T.loft([[4.2,8.5,9.1,.6,2.4],[3.2,7.6,10.0,1.6,2.6],[1.2,7.4,10.2,1.85,2.6],[-.8,7.5,9.5,1.35,2.5],[-2,7.7,8.8,.8,2.4]],P,{n:32,k:6});T.torn([1.8,0,10.15],'z',[[.45,0],[.45,.08],[.34,.13],[0,.14]],AL,20);T.par(s=>{T.dib('FR',...(s>0?[[3.4,1.75,9.2],[-.6,1.6,8.9],[-.6,1.6,8.4],[3.4,1.75,8.5]]:[[-.6,-1.6,8.9],[3.4,-1.75,9.2],[3.4,-1.75,8.5],[-.6,-1.6,8.4]]));T.perfil([[4,8.6,.4],[4,7.4,.4],[-1.6,4.0,.5],[-2.8,4.4,.5],[-1.9,7.4,.6]],.28,AL,{y:s*1.35,b:.1});T.tub([[xr,s*1.25,R],[-4.4,s*1.3,3.7],[-2.2,s*1.1,4.3]],[.36,.5,.5],AL,{n:14})});
  T.caixa(.6,0,2.4,4.6,3.4,3.1,.5,FO);T.par(s=>T.torn([.4,s*1.7,3.6],[0,s,0],[[1.1,0],[1.05,.2],[0,.28]],GR,26));T.caixa(4.7,0,4.2,.4,3.1,3,.1,FO);for(let i=0;i<11;i++)T.caixa(4.92,0,4.35+i*.25,.08,2.9,.08,.02,AL,{n:1});
  for(const y of[-.95,-.32,.32,.95])T.tub([[2.6,y,5.2],[4.2,y*.95,4.4],[3.7,y*.8,2.4],[1.0,y*.5-.2,1.55]],.2,CR,{n:10});T.tub([[1,-.3,1.55],[-1.5,-1,1.7],[-3.3,-1.75,3.2]],.32,CR,{n:14});T.tub([[-3.2,-1.72,3.1],[-4.1,-1.95,3.75],[-7.7,-2.25,5.9]],[.32,.66,.68],AL,{n:24,s:5});T.tub([[-7.65,-2.25,5.87],[-8.0,-2.27,6.08]],.46,NE);cadena(T,xr,R,-2.3,3.9,.8);
  T.loft([[-1.5,8.0,8.55,.75,2.8],[-3,7.8,8.5,1.25,3],[-4.6,8.0,8.9,1.2,3]],SE,{n:24});T.loft([[-3.0,7.4,8.35,1.3,3],[-4.6,7.6,9.3,1.35,2.8],[-6.5,8.4,10.1,1.2,2.6],[-8.6,9.6,10.75,.75,2.5],[-9.5,10.3,10.75,.4,2.3]],P,{n:28});T.loft([[-4.7,9.2,9.6,.7,3],[-6.3,9.7,10.35,.85,3],[-7.9,10.3,10.85,.62,3]],SE,{n:20});T.caixa(-9.2,0,9.95,.5,1.3,.5,.18,VR);T.par(s=>{T.dib('FR',...(s>0?[[-4,1.36,8.6],[-8.2,.92,10.1],[-8.2,.94,9.7],[-4,1.4,8]]:[[-8.2,-.92,10.1],[-4,-1.36,8.6],[-4,-1.4,8],[-8.2,-.94,9.7]]));intermitent(T,[-7.8,s*.7,9.0],[-8,s*1.6,8.9]);estrep(T,-2.9,1.75,4.0,s)});
  T.perfil([[-7.6,9],[-9.4,7],[-9.2,6.8],[-7.1,8.5]],.7,NE,{b:.06});T.matr(-9.25,7.6,1.8,-1,0,1);manillar(T,4.0,9.45,3.0,{e:.75,up:0});T.caixa(4.9,0,9.5,.5,2,.9,.2,NE);esfera(T,4.6,-.45,10.1,.42,.75);esfera(T,4.6,.45,10.1,.42,.75);cavallet(T,-1.8,2.6)},
 quad(T){for(const x of[5.7,-5.7])T.par(s=>{const f=x>0,r=f?2.65:2.75,w=f?2.2:2.8,y=s*(f?4.2:4.0);T.torn([x,y,r],'y',[[1.35,-w*.44],[1.5,-w*.5],[r*.8,-w*.52],[r*.94,-w*.42],[r-.1,0],[r*.94,w*.42],[r*.8,w*.52],[1.5,w*.5],[1.35,w*.44]],GO,40);const n=f?16:18;for(let i=0;i<n;i++)for(const k of f?[-.3,.3]:[-.36,0,.36]){const a=(i+(k==0?.5:0))/n*2*PI;T.amb(p=>{const b=a+p[0]/r,R=r-.16+p[2]-abs(p[1]/w)**3*1.2;return[x+cos(b)*R,y+p[1],r+sin(b)*R]},()=>T.caixa(0,k*w,0,.5,w*.24,.32,.06,GO,{n:1}))}
   T.torn([x,y,r],[0,s,0],[[1.4,w*.46],[1.45,w*.5],[1.3,w*.48],[1.15,w*.1],[.6,w*.05],[.5,w*.2],[0,w*.22]],AL,32);T.carag([x,y+s*w*.1,r],s,.82,4,.12,CR)});
  // bastidor, trapezis i amortidors
  T.par(s=>{T.tub([[8.3,s*.9,3.8],[6.5,s*1.1,3.0],[-4.5,s*1.1,2.9],[-5.2,s*1,5.6],[-7.6,s*1,6.3]],.2,PB);T.tub([[8,s*.9,4.2],[4.4,s*1,7.2],[-2.2,s*1,6.4],[-5,s*1,5.6]],.18,PB);for(const z of[2.3,3.5])for(const dx of[-.9,.9])T.tub([[5.7+dx,s*1.0,z+.2],[5.7,s*3.0,z]],.13,PB);molla(T,[5.6,s*2.7,2.9],[4.9,s*1.2,6.5],.42,q('#c8281f',10),7);T.tub([[4.8,s*.4,4.8],[5.2,s*3,2.8]],.1,GR);T.perfil([[-2.2,2.9],[1.8,2.8],[1.8,3.05],[-2.2,3.15]],.85,PB,{y:s*2.4});for(let i=0;i<4;i++)T.caixa(-1.4+i*.9,s*2.4,3.1,.3,1.5,.12,.04,AL,{n:1})});
  T.tub([[-5.7,-3,2.75],[-5.7,3,2.75]],.28,GR);T.caixa(-4.1,0,2.5,3.3,.8,.7,.2,AL);molla(T,[-4.7,0,3.2],[-2.4,0,6.2],.45,q('#c8281f',10),7);T.torn([-5.7,.9,2.75],'y',[[0,-.06],[1.1,-.06],[1.1,.06],[0,.06]],CR,28);
  // motor de dos cilindres
  T.caixa(.2,0,2.3,3.8,2.5,1.9,.5,GR);T.par(s=>{T.torn([.5,s*1.25,3.2],[0,s,0],[[.95,0],[.9,.3],[0,.38]],FO,24);cilindre(T,[.9,s*.62,4.1],[.2,0,1],.62,1.2,6);T.tub([[1.7,s*.6,4.7],[3.0,s*.8,4.2],[2.0,s*1.55,3.6],[-.8,s*1.8,3.7],[-3.2,s*1.5,4.8],[-4.6,s*1.6,5.4]],[.24,.3,.5,.62,.32,.2],CR,{n:14});T.tub([[-4.5,s*1.6,5.35],[-8.0,s*1.8,6.1]],.42,AL,{n:18});T.tub([[-7.95,s*1.8,6.1],[-8.35,s*1.8,6.18]],.27,NE)});
  // plàstics
  T.par(s=>{T.g(20,12,(a,b)=>{const u=lerp(.3,2.45,a),x=5.75+cos(u)*3.15,z=2.85+sin(u)*lerp(3.4,3.7,a),y=lerp(1.1,5.35-.5*abs(2*a-1)**3,b);return[x-(b>.5?0:.1),s*y,z+.3*(1-b)-.35*max(0,b-.8)/.2]},P,s>0);T.g(20,12,(a,b)=>{const u=lerp(.6,2.75,a),x=-5.7+cos(u)*3.2,z=2.95+sin(u)*3.55,y=lerp(1.0,5.35-.4*abs(2*a-1)**3,b);return[x,s*y,z+.3*(1-b)-.35*max(0,b-.8)/.2]},P,s>0)});
  T.loft([[9.0,5.7,6.4,.8,2.6],[7.4,5.8,7.4,1.35,2.8],[5.2,6.2,8.5,1.3,2.8],[3.4,6.4,9.0,1.25,2.7],[1.6,6.4,8.7,1.15,2.7]],P,{n:28});T.torn([3.0,0,8.95],'z',[[.45,0],[.45,.18],[0,.24]],PB,18);T.loft([[2.0,7.4,8.7,.95,3],[0,6.9,8.1,1.2,3.2],[-3,6.7,8.0,1.3,3.2],[-5.6,6.9,8.35,1.25,3],[-7,7.2,8.2,.9,2.8]],SE,{n:26});T.loft([[-5,6.2,7.0,1.4,3],[-7.6,6.4,7.1,1.35,3],[-8.7,6.6,7.0,.9,2.6]],P,{n:22});
  T.par(s=>{T.far([8.55,s*1.55,6.5],[1,0,.05],.72,PB);T.bola([8.15,s*1.55,6.5],[.7,.74,.72],PB)});T.dib('RE',[4.6,-1.36,7.9],[1.8,-1.24,7.9],[1.8,-1.24,7.2],[4.6,-1.36,7.2]);T.dib('RE',[1.8,1.24,7.9],[4.6,1.36,7.9],[4.6,1.36,7.2],[1.8,1.24,7.2]);
  T.tub([[8.4,-2.2,3.6],[9.4,-2,3.7],[9.6,0,3.7],[9.4,2,3.7],[8.4,2.2,3.6]],.2,AL,{n:12});T.par(s=>T.tub([[9.45,s*1.2,3.7],[9.2,s*1.1,5.2],[8.2,s*.9,5.7]],.16,AL,{n:10}));T.tub([[-7.4,-1.8,6.5],[-9,-1.6,6.7],[-9.15,0,6.75],[-9,1.6,6.7],[-7.4,1.8,6.5]],.17,AL,{n:10});T.caixa(-8.9,0,6.95,.3,1.4,.5,.14,VR);
  T.tub([[4.4,0,7],[3.7,0,9.4]],.24,PB);manillar(T,3.5,10.0,3.55,{e:.65,up:.3});T.tub([[3.4,-.9,10.25],[3.4,.9,10.25]],.24,P,{n:12});T.matr(-9.2,6.0,1.7,-1,0,1)},

 euro(T){bastidor(T,-35.5,28,4.2);for(const x of[23,-20])T.par(s=>T.rodaG(x,s*(x>0?9.6:9.2),4.2,x>0?2.5:3.6,s));eixos(T,[23,-20],4.2);cabC(T,{x0:18.5,x1:35.5,w:11,z0:6.4,zb:15.4,z1:24.6,xf:23,r:4.2});
  caixaCarrega(T,-35.5,14.5,11.5,9,31.8);T.par(s=>{T.caixa(-10.5,s*11.56,14,49.4,.1,2.6,.04,P);T.caixa(-10.5,s*11.56,12.6,49.4,.1,.6,.04,PF);cartell(T,-10.5,s,11.6,25,30,7.5)});
  T.perfil([[16,24.6,.3],[31,24.6,.4],[26,28,3],[17,31.4,1]],9,P,{b:.8,W:(x,z)=>lerp(9.4,8,lim((z-24.6)/7,0,1))});diposit(T,3,-8.6,5.2,8);capses(T,3,8.6,4.2);guarda(T,-14,8,10.6);cua(T,-35.7,10,7.2);0},
 aboc(T){bastidor(T,-36,30,4.8);for(const x of[24,-13,-25])T.par(s=>T.rodaG(x,s*(x>0?10.8:10.2),5.2,x>0?2.9:4.2,s,{tac:0}));eixos(T,[24,-13,-25],5.2);cabC(T,{x0:20,x1:37.5,w:12,z0:7.6,zb:17,z1:27.6,xf:24,r:5.2,obra:1});
  const x0=-37,x1=16,xm=(x0+x1)/2;T.caixa(xm,0,10.4,x1-x0,22.6,1,.15,PF);T.par(s=>{T.caixa(xm,s*11.7,11.2,x1-x0,.45,10.8,.12,P);T.caixa(xm,s*11.95,21.4,x1-x0+.2,1.2,1,.25,P);T.caixa(xm,s*11.95,11,x1-x0,.9,.8,.2,P);for(let i=0;i<9;i++)T.caixa(x0+2+i*6.1,s*12.05,11.6,1.1,.7,10,.2,P)});
  T.caixa(x1,0,11,.7,23.8,14,.2,P);for(let i=-2;i<3;i++)T.caixa(x1+.4,i*4.6,11.5,.5,1,13,.15,P);T.g(6,8,(a,b)=>[x1+a*11,(b*2-1)*11.9,25+a*2.2],P);T.g(6,8,(a,b)=>[x1+a*11,(b*2-1)*11.9,24.75+a*2.2],PF);T.caixa(x1+11,0,26.6,.5,23.8,.8,.2,P);
  T.g(1,1,(a,b)=>[x0+.2-a*.0,(b*2-1)*11.5,11.2+a*9.6],P);T.caixa(x0-.1,0,11,.5,23.2,9.8,.18,P);for(let i=-2;i<3;i++)T.caixa(x0-.4,i*4.8,11.3,.4,.9,9,.14,P);T.par(s=>T.torn([x0-.2,s*11.2,20.8],'y',[[0,-.6],[.5,-.6],[.5,.6],[0,.6]],GR,14));
  // càrrega de terra
  const so=(x,y)=>18.4+3.4*Math.exp(-(((x+5)/13)**2+(y/7.5)**2))+2.6*Math.exp(-(((x+23)/9)**2+((y-1)/7)**2))+.35*sin(x*1.7+y)*cos(y*1.9)+.2*sin(x*3.1)*sin(y*2.7);T.g(70,34,(a,b)=>{const x=lerp(x0+.4,x1-.4,a),y=lerp(-11.4,11.4,b);return{p:[x,y,so(x,y)],uv:uv('SO',a,b)}},TX);for(let i=0;i<34;i++){const x=x0+4+(i*13.7)%(x1-x0-8),y=((i*7.9)%19)-9.5,r=.35+(i%5)*.13;T.bola([x,y,so(x,y)+r*.3],[r*1.2,r,r*.8],q(i%3?'#8b6a48':'#8f8c86',4),{n:9,k:6,e:.8})}
  T.tub([[8,0,8],[9,0,10.6]],.9,GR,{n:16});T.par(s=>{T.fang(-13,5.2,6.1,.55,2.6,2.2,NE,{y:s*10.2,c:.4});T.fang(-25,5.2,6.1,.55,2.6,2.2,NE,{y:s*10.2,c:.4});T.caixa(-32.5,s*10.2,2.4,.25,4,5.6,.1,NE)});diposit(T,6,-9,5.6,9);capses(T,6,9,4.6);cua(T,-36.2,10,7.4);0},
 trai(T){bastidor(T,-29.5,24,4.8);for(const x of[17,-15])T.par(s=>T.rodaG(x,s*(x>0?10.9:10.4),5,x>0?2.9:4.6,s));eixos(T,[17,-15],5);cabC(T,{x0:6,x1:30,w:12.3,z0:7.6,zb:19,z1:31.4,xf:17,r:5,alt:1,llit:1});
  T.perfil([[7,31.2,.3],[26,31.2,1],[20,34.6,4],[13,37.2,1.5],[7.4,37.2,.5]],11,P,{b:1.2,W:(x,z)=>lerp(11.6,9.6,lim((z-31)/6,0,1))});for(let i=-2;i<3;i++)T.caixa(24.4-abs(i)*.15,i*4,31.9,.9,1.6,.7,.25,AM);T.par(s=>{T.torn([9,s*8,38],[1,0,0],[[0,-2.4],[.35,-2.4],[.4,0],[.8,1.4]],CR,20);T.perfil([[2.2,9.5,.4],[6.2,9.5,.3],[6.2,34,.5],[2.6,33,1]],.25,P,{y:s*12,b:.1})});
  T.par(s=>{T.tub([[4.4,s*10.6,7],[4.4,s*10.6,35]],.85,CR,{n:20});T.tub([[4.4,s*10.6,35],[4.0,s*10.6,36.4]],.85,CR,{n:20});T.torn([4.4,s*10.6,14],'z',[[1.15,0],[1.15,12]],q('#8d9297',5),24);for(let i=0;i<9;i++)for(let k=0;k<6;k++){const a=k/6*2*PI;T.torn([4.4+cos(a)*1.15,s*10.6+sin(a)*1.15,14.8+i*1.3],[cos(a),sin(a),0],[[.22,.0],[.2,.02],[0,.02]],NE,6)}});
  // cinquena roda i plataforma
  T.caixa(-1.5,0,10,9,11,.35,.1,q('#8a8f94',5));T.torn([-14.5,0,10.6],'z',[[0,0],[4.6,0],[4.6,.7],[1.2,.7],[1.1,.2],[0,.2]],q('#4a4d51',5),40);T.caixa(-18.6,0,10.6,3.4,2.2,.75,.2,q('#4a4d51',5),{p:-.12});T.par(s=>{T.caixa(-14.5,s*3.8,9,4,1,1.7,.2,FO);T.fang(-15,5,5.9,.35,2.8,2.4,PL,{y:s*10.4,c:.5});T.caixa(-22,s*10.4,2.4,.25,4.4,4.8,.1,NE)});for(const[i,c]of['#c22f26','#2a5fa8','#2b2d31'].entries()){const y=(i-1)*1.2,L=[];for(let k=0;k<=60;k++){const a=k/60*12*PI;L.push([1.9-k/60*5.5,y+cos(a)*.42,15.5-sin(k/60*PI)*2+sin(a)*.42])}T.tub(L,.1,q(c,10),{n:5,s:1})}
  T.par(s=>{T.torn([5.6-13,s*9.6,6],'x',[[0,0],[2.6,.2],[2.75,.6],[2.75,9.4],[2.6,9.8],[0,10]],AL,32);for(const x of[-5.2,.4])T.torn([x,s*9.6,6],'x',[[2.8,-.25],[2.86,-.2],[2.86,.2],[2.8,.25]],NE,32)});cua(T,-29.7,8.5,7);0},
 bros(T){bastidor(T,-34,34,4.6);for(const x of[26,-17])T.par(s=>T.rodaG(x,s*(x>0?10.6:10.0),4.9,x>0?2.7:3.8,s));eixos(T,[26,-17],4.9);cabC(T,{x0:23,x1:39,w:11.8,z0:7,zb:15.8,z1:24.4,xf:26.6,r:4.9});
  const x0=-26,x1=20;T.perfil([[x0,10,.3],[x1,10,.4],[x1,27.5,1.5],[x1-3,31,2],[x0+2,31.5,.6],[x0,31.2,.3]],11.7,P,{b:.8,W:(x,z)=>lerp(11.7,10.9,lim((z-20)/11,0,1))});T.par(s=>{for(let i=0;i<8;i++){const x=x0+2+i*6;T.tub([[x,s*11.75,10.6],[x,s*11.8,20],[x,s*11.0,30]],.42,P,{n:10})}cartell(T,-3,s,12.35,16.3,15,4.8);T.caixa((x0+x1)/2,s*11.75,9.6,x1-x0,.5,1,.15,NE)});
  // tremuja de darrere
  T.perfil([[x0-.1,7,.4],[x0-.1,31.5,.4],[-33,30.6,3],[-37.5,24,3],[-38,19.5,.5],[-34,18.2,1],[-32,10.6,2],[-37.6,9.6,.4],[-37.9,7.6,.6],[-34,5.8,1]],10.6,P,{b:.3});T.par(s=>{T.perfil([[x0,6,.4],[x0,31.7,.4],[-33.4,30.9,3],[-38.2,24,3],[-38.8,8,.8],[-35,5.4,1]],.45,P,{y:s*11.1,b:.12});T.g(6,1,(a,b)=>[-38.95,s*(10.7+b*.9),8+a*15],q('#e8b820',10));for(let i=0;i<5;i++)T.quad([-39,s*10.7,8.6+i*3],[-39,s*11.6,9.6+i*3],[-39,s*11.6,10.9+i*3],[-39,s*10.7,9.9+i*3],q('#c3241c',10));T.tub([[-30,s*11.8,26],[-35.6,s*11.8,13]],.5,CR,{n:14});T.tub([[-28.4,s*11.8,29.6],[-31,s*11.8,23.7]],.75,P,{n:14});gir(T,-32,s*8.6,30.4);T.caixa(-38.4,s*10.2,3.4,3.6,3,.35,.12,GR);T.tub([[-39,s*11.6,12],[-39.8,s*11.6,12.6],[-39.8,s*11.6,19.4],[-39,s*11.6,20]],.22,q('#e8b820',10))});T.g(1,1,(a,b)=>[-33.6-a*.6,(b*2-1)*10.5,11+a*7],NE);
  gir(T,29.5,-5,25.6);gir(T,29.5,5,25.6);T.caixa(29.5,0,25.2,1.8,14,.4,.15,NE);diposit(T,8,-8.8,5.4,7);capses(T,10,8.8,4.4);guarda(T,-9,4,10.6);cua(T,-38.9,9,6.9);0},
 busu(T){const L=57.5,w=12.5,xs=[30,-27],R=4.9;for(const x of xs)T.par(s=>T.rodaG(x,s*(x>0?10.9:10.5),R,x>0?2.8:4,s));eixos(T,xs,R);
  // costats baixos amb arcs de roda i portes a la dreta
  const arc=(l,a,b)=>{for(const x of xs)if(x>a&&x<b)l.push(...Array.from({length:13},(_,i)=>{const u=PI-i/12*PI;return[x+cos(u)*6,R+sin(u)*5.9,.05]}).filter(p=>p[1]>3.6));return l};T.par(s=>{for(const[a,b,z1,z0]of s<0?[[-L+1.5,L-1.5,14,3.5]]:[[-L+1.5,-9.2,14,3.5],[2.8,38.2,14,3.5],[49.8,L-1.5,14,3.5]]){const l=arc([[a,z0,.05]],a,b).sort((p,q)=>0);const base=[[a,z0,.1]];for(const x of[...xs].sort((p,q)=>p-q))if(x>a&&x<b)for(let i=0;i<=12;i++){const u=PI-i/12*PI;const z=R-.4+sin(u)*6;if(i==0||i==12)base.push([x+cos(u)*6,z0,.05]);else base.push([x+cos(u)*6,z,.05])}base.push([b,z0,.1],[b,z1,.1],[a,z1,.1]);T.perfil(base,.3,P,{y:s*(w-.3),b:.08});T.caixa((a+b)/2,s*(w-.02),z1-1.1,b-a,.14,.35,.05,q('#d8d9d6',10))}
   for(const x of xs)T.fang(x,R-.4,6.1,.0,PI,.7,NE,{y:s*(w-.6),c:.1,g:.3});for(let i=0;i<=9;i++){const x=-L+3+i*12.6;if(s>0&&(x>-9&&x<2||x>38&&x<50))continue;T.caixa(x,s*(w-.35),14,1,.5,10.6,.12,NE)}for(const x of[-8.9,2.5,38.5,49.5])if(s>0)T.caixa(x,s*(w-.3),4,.8,.6,20.6,.12,NE);
   T.g(30,1,(a,b)=>[lerp(-L+2,L-2.5,a),s*(w-.12-b*.45),14+b*10.6],VI);T.loft([[-L+1.2,24.4,29.2,.5,4,s*-.8],[-L+4,24.2,29.5,1.1,4],[L-6,24.2,29.5,1.1,4],[L-2.2,24.4,29.2,.5,4,s*-1]],BL,{y:s*(w-1.25),n:16,lin:1});T.caixa(0,s*(w-.35),24.5,L*2-5,.5,.5,.12,NE);
   if(s>0)for(const[a,b]of[[-8.4,-3.2],[-3,2.1],[39,44],[44.2,49.1]]){const xm=(a+b)/2;for(const x of[a+.25,b-.25])T.caixa(x,s*(w-.35),4.4,.5,.3,20,.1,q('#3b3e43',10));for(const z of[4.4,12.8,24])T.caixa(xm,s*(w-.35),z,b-a,.3,.5,.1,q('#3b3e43',10));T.g(1,1,(p,t)=>[lerp(a+.3,b-.3,p),s*(w-.35),lerp(4.8,24,t)],VI);T.tub([[xm-.4,s*(w-.6),9],[xm+.6,s*(w-.7),13.5]],.18,q('#e8b820',10))}});
  T.caixa(0,0,28.4,L*2-2.6,w*2-2.2,1.2,.5,BL);T.caixa(0,0,3.2,L*2-3,w*2-1.4,.8,.2,NE);T.g(1,1,(a,b)=>[(a*2-1)*(L-2),(b*2-1)*(w-.8),4.7],q('#4b4e55',4));for(const[x,l]of[[24,11],[-8,11],[-40,13]]){T.caixa(x,0,29.4,l,13,1.7,.5,q('#d6d8d6',10));for(let i=0;i<7;i++)T.caixa(x+l/2+.02,-5.4+i*1.8,29.8,.1,1.3,.8,.04,NE)}for(const x of[-54,8,46])T.caixa(x,0,29.5,6.4,7.5,.7,.25,q('#c9ccca',10));
  // davant
  T.g(16,14,(a,b)=>{const u=a*2-1,z=lerp(3.6,12.8,b);return[L-1.4*abs(u)**5-.1*b,u*(w-.25),z]},P);T.g(16,8,(a,b)=>{const u=a*2-1;return[L-.1-1.4*abs(u)**5-.9*b*b,u*(w-.35),lerp(25,29.3,b)]},BL);T.g(18,8,(a,b)=>{const u=a*2-1;return[L-.1-1.5*abs(u)**4-.15*b,u*(w-.4),lerp(12.8,25,b)]},VI);T.tub([[L-1.5,-w+.35,12.8],[L-.05,-w*.7,12.8],[L,0,12.8],[L-.05,w*.7,12.8],[L-1.5,w-.35,12.8]],.28,NE);T.tub([[L-1.6,-w+.4,25],[L-.2,-w*.7,25],[L-.15,0,25],[L-.2,w*.7,25],[L-1.6,w-.4,25]],.28,NE);T.caixa(L-.7,0,3,2,w*2-.6,2.6,.7,PL);T.par(s=>{T.caixa(L-.3,s*8.6,6.6,.6,5,2.5,.4,NE);for(const y of[7.3,9.7])T.far([L+.1,s*y,7.85],[1,0,0],1.0,NE);T.caixa(L-.55,s*11.5,6.8,.7,1.1,2.1,.3,AM);T.far([L+.35,s*8.5,4.3],[1,0,0],.6,NE);T.tub([[L-.4,s*(w-.6),24.6],[L+2.2,s*(w+.6),25],[L+2.3,s*(w+.9),23]],.2,NE);T.caixa(L+2.1,s*(w+1),17.4,.8,2,5.8,.35,PL);T.g(1,1,(a,b)=>[L+1.68,s*(w+1)+(a-.5)*1.7,17.7+b*5.2],q('#76828c',5));T.tub([[L+.05,s*6.5,13],[L+.15,s*3,18.5]],.12,NE,{n:6});T.tub([[L+.05,s*3.9,16.6],[L-.05,s*.8,22.4]],.13,NE,{n:6})});
  T.caixa(L-.1,0,10.4,.3,8,.9,.12,NE);T.torn([L+.02,0,9.3],[1,0,0],[[1.0,0],[1.0,.12],[.85,.16],[0,.12]],CR,28);T.dib('DE',[L-.2,8.6,28.4],[L-.2,-8.6,28.4],[L+.02,-8.6,25.6],[L+.02,8.6,25.6]);T.matr(L+.32,5.2,5.2,1);
  // darrere
  T.g(14,14,(a,b)=>{const u=a*2-1;return[-L+1.1*abs(u)**5+.5*b*b,u*(w-.3),lerp(3.6,29.2,b)]},P);T.g(1,1,(a,b)=>[-L-.03+b*.28,(a*2-1)*9.2,lerp(17,25.2,b)],VI);T.caixa(-L-.05,0,7,.3,13,6.4,.15,NE);for(let i=0;i<9;i++)T.caixa(-L-.22,0,7.4+i*.66,.2,12,.24,.06,GR);T.par(s=>{for(const[z,c]of[[7.2,VR],[9.5,AM],[11.8,VR]])T.torn([-L-.02,s*9.6,z],[-1,0,0],[[1,0],[1,.2],[.7,.34],[0,.38]],c,24)});T.matr(-L-.2,14.8,5.2,-1);T.caixa(-L+.5,0,3,2,w*2-.8,2.4,.6,PL);
  // seients i conductor
  for(let i=0;i<13;i++){const x=-52+i*7;for(const s of[-1,1]){if(s>0&&(x>-11&&x<4||x>36))continue;if(s<0&&x>40)continue;for(const y of[5.2,9.2])butaca(T,x,s*y,x<-20?9.5:8,q('#2f5f8f',4))}}for(const x of[-30,-10,4,24,36])T.par(s=>T.tub([[x,s*3.2,4.7],[x,s*3.2,28]],.17,q('#e8b820',10)));T.par(s=>T.tub([[-50,s*3.2,25.5],[38,s*3.2,25.5]],.16,q('#e8b820',10)));T.caixa(53,-5.5,5,4.5,12,8,.8,NE);butaca(T,46.5,-6,8.6,SE);volant(T,51,-6,14.6,2.2,-.5);T.caixa(43.6,-6,4.7,.4,11,12,.15,PL)},
 retr(T){for(const s of[-1,1]){T.rodaG(12,s*8.9,4.6,3,s,{tac:1,Q:q('#e9e8e2',10),nc:8,fo:0});T.rodaG(-10,s*8.7,7,4.3,s,{tac:2,Q:q('#e9e8e2',10),nc:8,fo:0});T.fang(-10,7,7.9,.35,2.75,2.5,P,{y:s*9,c:.5,g:.25})}
  T.caixa(1,0,5.2,35,7,2.6,.4,PB);T.tub([[12,-8,4.6],[12,8,4.6]],.7,PB);T.tub([[-10,-7,7],[-10,7,7]],1.2,PB);
  // capó
  T.perfil([[4,8,.3],[20.4,8,.5],[20.6,13.2,1.6],[18,15.8,2],[4,17.2,.3]],4.5,P,{b:.7});T.caixa(20.5,0,8.6,.35,6.8,4.8,.2,PB);for(let i=0;i<9;i++)T.caixa(20.7,0,8.9+i*.5,.15,6.4,.2,.05,GR);T.par(s=>{T.caixa(12.5,s*4.55,9.4,9,.14,3.6,.06,PB);for(let i=0;i<7;i++)T.caixa(9+i*1.2,s*4.64,9.8,.7,.1,2.8,.04,FO);T.linia([[4.4,s*4.52,14],[19.6,s*4.35,13.4]])});T.tub([[14,-2.6,16],[14,-2.6,22],[13.4,-2.6,23]],.5,CR,{n:14});T.tub([[14,-2.6,16.4],[14,-2.6,20]],.75,FO,{n:16});T.torn([9.5,2.4,16.2],'z',[[0,0],[.9,.1],[.9,1.6],[.5,2],[0,2.1]],PB,20);
  cabM(T,{x0:-13,x1:4,w:7.2,z0:11.6,zb:13.6,z1:31.2,inc:1.6});gir(T,-9,4,32.6);T.par(s=>{T.caixa(3.9,s*5.4,31.4,.8,2.2,1.4,.3,NE);T.far([4.35,s*5.4,32.1],[1,0,-.1],.66,NE);T.far([20.6,s*2.4,14.4],[1,0,0],.75,NE);T.caixa(-12.9,s*5.6,31.4,.7,2,1.3,.3,NE);T.caixa(5,s*8.4,7.2,4.6,2.4,.3,.1,NE);T.tub([[5,s*8.4,7.3],[5,s*7.4,11]],.2,NE)});
  // pala de davant: braços, cilindres i cullera corbada
  T.par(s=>{T.perfil([[2,14,.6],[2,16.4,.8],[10,15.6,2],[21,10.2,3],[28.5,6.6,.5],[28,5,.5],[20,8,3],[9,13.2,2]],.55,P,{y:s*6.1,b:.12});piston(T,[6,s*6.1,9.4],[18.5,s*6.1,10.4],.55);T.tub([[8,s*6.9,15.4],[21.5,s*6.9,12.6]],.3,P);T.perfil([[20,12.8,.4],[22.4,13,.5],[23.8,7.6,.5],[22.2,7.2,.4]],.4,P,{y:s*6.9,b:.1});piston(T,[22.4,s*6.9,12.6],[28.4,s*6.9,8.8],.42);for(const p of[[2.8,15.2],[28,5.8]])T.torn([p[0],s*6.1,p[1]],'y',[[0,-.8],[.5,-.8],[.5,.8],[0,.8]],CR,16)});T.tub([[18,-6,10.6],[18,6,10.6]],.6,P,{n:14});
  const cu=(a,d=0)=>{const u=lerp(-1.75,1.35,a);return[31.6-cos(u*.9)*(3.8+d)+max(0,-u-.6)*2.4,5.1+sin(u)*(4.3+d)]};T.g(18,10,(a,b)=>{const p=cu(a);return[p[0],(b*2-1)*11.5,p[1]]},P);T.g(18,10,(a,b)=>{const p=cu(a,-.35);return[p[0],(b*2-1)*11.4,p[1]]},q('#7d7f80',5));T.par(s=>T.perfil([...Array.from({length:10},(_,i)=>[...cu(i/9),.05]),[33.6,6.4,.4],[35.6,1.6,.3]],.22,P,{y:s*11.5,b:.05}));T.caixa(35.1,0,.75,1.8,23,.3,.1,q('#9b9ea0',5));for(let i=-4;i<5;i++)T.perfil([[34.6,.65],[36.9,.75],[34.6,1.35]],.45,q('#9b9ea0',5),{y:i*2.7,b:.08});
  // braç excavador de darrere, estabilitzadors i llums
  T.caixa(-18.6,0,5.6,1.8,18,4.6,.4,PB);T.caixa(-20.2,0,6.2,1.8,3,5.4,.4,P);T.perfil([[-19.4,8,.6],[-21.6,8,.6],[-26,18,2],[-28.4,28.6,.8],[-26.6,29.4,.8],[-22.8,18,2]],.95,P,{b:.2});T.perfil([[-26,29,.6],[-27.4,30.4,.5],[-32.8,14,.5],[-31.2,13.4,.5],[-28.6,24,1]],.75,P,{b:.18});piston(T,[-21.2,0,12.4],[-26.9,0,24.6],.5);piston(T,[-24.4,1.5,20.6],[-27.2,1.5,30],.45);piston(T,[-28.4,0,25.6],[-32.4,0,16],.4);T.perfil([[-31,13.8,.4],[-33.6,14.4,.5],[-35.4,10.2,1.4],[-33.6,7,1.6],[-30.2,7.4,1.2],[-29,8.6,.2],[-31.4,9.6,1.6],[-32.4,12,.8]],2.4,P,{b:.15});for(let i=-1;i<2;i++)T.perfil([[-30.4,7.2],[-28.2,8.9],[-29.4,8.9]],.4,q('#9b9ea0',5),{y:i*1.8,b:.08});
  T.par(s=>{T.tub([[-19,s*9.2,10],[-19.4,s*10.4,2]],.75,P,{n:12});T.tub([[-19.1,s*9.4,8.6],[-19.5,s*10.5,1]],.5,CR,{n:12});T.caixa(-19.5,s*10.6,.1,3.6,3,.6,.15,PB);T.caixa(-17.6,s*8.2,13.6,.5,2.6,1.3,.2,VR);T.caixa(-17.6,s*8.2,15,.5,2.6,.9,.2,AM)});T.matr(-19.7,11,4.4,-1,5)},
 exca(T){const x=-10;for(const s of[-1,1]){const Y=s*9.6,pt=t=>{const l=15.4,r=3.6,per=4*l+2*PI*r;let d=(t%1)*per;if(d<2*l)return[x-l+d,7.7,0];d-=2*l;if(d<PI*r){const a=PI/2-d/r;return[x+l+cos(a)*r,4.1+sin(a)*r,-d/r]}d-=PI*r;if(d<2*l)return[x+l-d,.5,PI];d-=2*l;const a=-PI/2-d/r;return[x-l+cos(a)*r,4.1+sin(a)*r,PI-d/r]};const n=46;for(let i=0;i<n;i++){const[px,pz,a]=pt(i/n);T.amb(p=>[px+p[0]*cos(a)-p[2]*sin(a),p[1],pz+p[0]*sin(a)+p[2]*cos(a)],()=>{T.caixa(0,Y,-.42,1.72,5.6,.36,.08,q('#4a4742',5),{n:1});T.caixa(-.4,Y,-.06,.24,5.6,.42,.06,q('#4a4742',5),{n:1})})}
   T.caixa(x,Y,2.4,27,2.4,3.4,.4,PB);for(const c of[-15.4,15.4])T.torn([x+c,Y,4.1],'y',[[0,-1.6],[1.2,-1.6],[1.4,-1.2],[3,-1.1],[3,1.1],[1.4,1.2],[1.2,1.6],[0,1.6]],c<0?GR:P,30);for(let i=0;i<7;i++)T.torn([x-10.5+i*3.5,Y,1.9],'y',[[0,-1.7],[1.25,-1.7],[1.25,1.7],[0,1.7]],FO,20);for(const c of[-5,5])T.torn([x+c,Y,6.9],'y',[[0,-1],[.7,-1],[.7,1],[0,1]],FO,16)}
  T.caixa(x,0,3.6,17,15,3.6,.6,PB);T.torn([x,0,7],'z',[[0,0],[6.6,0],[6.6,2.6],[0,2.6]],GR,48);
  // cabina giratòria, motor i contrapès
  T.caixa(-14,0,9.6,45,22.8,1.1,.3,PB);T.perfil([[-31,10.6,.3],[-6,10.6,.3],[-6,17,.8],[-31,18.4,1]],3.9,P,{y:-7.3,b:.35});T.perfil([[-31,10.6,.3],[-9,10.6,.3],[-9,17.6,.8],[-31,18.4,1]],3.6,P,{y:0,b:.35});T.perfil([[-31,10.6,.3],[-10,10.6,.3],[-10,17,.8],[-31,18.4,1]],3.9,P,{y:7.3,b:.35});
  T.loft([[-30.6,10,19.2,11.2,5],[-33,9.8,19.4,11.4,5],[-36,10,19,11,4],[-37.8,11,18,9.6,3.4]],PL,{n:40});T.dib('FR',[-37.95,-6,15.8],[-37.95,6,15.8],[-37.95,6,13.8],[-37.95,-6,13.8]);T.par(s=>{for(let i=0;i<9;i++)T.caixa(-28+i*1.5,s*11.3,12,.8,.16,4.2,.05,PB);if(s>0)T.matr(-38.1,12.4,4,-1);T.linia([[-30.6,s*11.26,11.4],[-14,s*11.26,11.4]]);T.tub([[-30,s*10.6,18.4],[-30,s*10.6,21],[-12,s*10.6,20.4],[-12,s*10.6,17.2]],.18,q('#2b2d31',10))});T.tub([[-26,-8,18],[-26,-8,22.4],[-26.8,-8,23.2]],.75,CR,{n:18});T.torn([-21,-7,18],'z',[[0,0],[1,.1],[1,2.4],[.6,2.9],[0,3]],PB,22);T.caixa(-4,-8.4,10.6,11,5.2,5,.4,P);
  T.amb(p=>[p[0],p[1]+6.8,p[2]],()=>cabM(T,{x0:-8.6,x1:8.6,w:3.9,z0:10.6,zb:14.2,z1:28.6,inc:2.6,una:1}));T.far([8.9,-5.4,14.6],[1,0,0],.7,NE);T.far([5.5,8.6,29.4],[1,0,-.1],.6,NE);T.caixa(5,8.6,28.7,.7,1.2,.4,.1,NE);gir(T,-5,6.8,29.4);
  // braç: ploma corbada, balancí, cullera i pistons
  const Yb=-1.6;T.perfil([[4,11,.8],[5.4,14.8,1],[12.5,26,4],[22.6,31.6,1],[24.4,29.8,.8],[16.4,24.4,4],[8,11.6,1]],1.35,P,{y:Yb,b:.22});T.perfil([[20.4,32.4,.8],[22.4,33.2,.8],[25,30,1.4],[32.4,12.4,.6],[30.6,11.4,.6],[22.4,28.6,1.2]],1.1,P,{y:Yb,b:.2});T.par(s=>piston(T,[7.4,Yb+s*1.9,11],[15.2,Yb+s*1.9,26],.62));piston(T,[14.2,Yb,28.4],[21.4,Yb,33],.6);piston(T,[24.4,Yb,29.6],[29.8,Yb,16.4],.5);T.tub([[29.8,Yb,16.4],[33.2,Yb,13.6]],.4,GR);
  T.perfil([[30.4,12.4,.5],[33.8,13.6,.6],[36.6,8.6,2.4],[34.8,2.4,2.6],[29.6,1.4,2],[25.6,3.2,.2],[26,4.2,.2],[30,3.6,1.8],[32.8,6,2],[32,9.6,1.6]],4.2,P,{y:Yb,b:.15});T.par(s=>T.perfil([[30.6,12,.4],[33.4,12.8,.4],[35.8,8,2.4],[34.2,2.8,2.4],[29.6,1.8,2],[25.9,3.4,.2],[28,9,1.4]],.16,PF,{y:Yb+s*4.0,b:.04}));for(let i=-2;i<3;i++)T.perfil([[26.6,2.9],[23.8,4.3],[26.4,4.3]],.5,q('#a4a7a9',5),{y:Yb+i*1.9,b:.1});for(const[a,b]of[[4.9,12.2],[22.4,31.6],[31.6,12.4]])T.torn([a,Yb,b],'y',[[0,-1.9],[.6,-1.9],[.6,1.9],[0,1.9]],CR,18);for(const y of[-.4,.4])T.tub([[8,Yb+y,14.4],[14,Yb+y,28],[20.8,Yb+y,33.6],[25,Yb+y,31.2]],.16,PB,{n:6})},
 trac(T){const G=q('#e8c81c',10);for(const s of[-1,1]){T.rodaG(11.5,s*5.7,4,2.1,s,{tac:2,Q:G,nc:6,fo:0});T.rodaG(-8.5,s*5.8,6.3,3.4,s,{tac:2,Q:G,nc:8,fo:0});T.fang(-8.5,6.3,7.1,.15,2.35,1.75,P,{y:s*5.7,c:.35,g:.2});T.caixa(-14.6,s*5.7,11.4,.5,1.7,1,.2,VR);T.caixa(-14.6,s*5.7,12.5,.5,1.7,.7,.18,AM)}
  T.caixa(.5,0,4.6,20,3.6,3.4,.6,q('#2a2c2f',5));T.caixa(-8,0,4.4,8,5,5.6,.8,q('#2a2c2f',5));T.tub([[-8.5,-5,6.3],[-8.5,5,6.3]],.9,q('#2a2c2f',5));T.tub([[11.5,-5,4],[11.5,5,4]],.45,PB);T.caixa(13.5,0,4.4,7,3,3.2,.5,q('#2a2c2f',5));for(let i=0;i<4;i++)cilindre(T,[2+i*2.1,1.5,6.6],[0,.1,1],.6,1.4,3,FO);
  T.perfil([[-1,8.2,.3],[15.8,8.2,.5],[16.9,11.6,2],[14.6,14.3,2.2],[4,15.2,4],[-1,15.2,.4]],2.9,P,{b:.7,n:7});T.par(s=>{T.caixa(7,s*2.93,9.3,13.4,.1,.75,.04,G);T.caixa(8.5,s*2.9,10.7,7,.12,2,.06,PB);for(let i=0;i<8;i++)T.caixa(5.5+i*.86,s*2.98,10.9,.4,.08,1.6,.03,FO);T.linia([[-.6,s*2.92,10.4],[15.6,s*2.7,10.3]]);T.far([16.55,s*1.35,12.4],[1,0,.1],.72,NE);T.caixa(16.6,s*2.5,11.9,.5,.5,.9,.15,AM)});T.caixa(16.5,0,8.5,.5,4.3,3,.2,PB);for(let i=0;i<6;i++)T.caixa(16.76,0,8.75+i*.45,.12,4,.18,.04,GR);
  for(let i=0;i<4;i++)T.caixa(18.2+i*.62,0,5,.5,5,3.5,.15,PL);T.tub([[9,1.8,14],[9,1.8,20.4],[8.4,1.8,21.4]],.42,PB,{n:14});T.torn([9,1.8,15.4],'z',[[.42,0],[.8,.2],[.8,3.4],[.42,3.7]],q('#3b3e43',5),20);
  // lloc de conducció i arc de seguretat
  T.caixa(-3.5,0,8.4,6,9.6,.35,.12,PL);T.caixa(-1.4,0,12.4,1.6,4.8,3.4,.6,PB);esfera(T,-2.0,0,15.4,.85,.8);volant(T,-3.9,0,16.6,1.95,.35);T.tub([[-1.8,0,15],[-3.9,0,16.5]],.25,PB);T.caixa(-9.6,0,10,4.6,3.6,1.5,.3,PB);T.loft([[-7.4,11.6,12.6,1.9,3.2],[-9,11.4,13,2.2,3.4],[-11.6,11.4,13.2,2.1,3.4]],G,{n:24});T.amb(p=>[-11.9-(p[2]-12.6)*.22+p[0],p[1],p[2]],()=>T.caixa(0,0,12.6,1.1,4,4.4,.5,G));T.par(s=>{T.caixa(-10.4,s*2.6,14,3,.6,.5,.2,PB);T.tub([[-13.6,s*4,8],[-14,s*4,13],[-14,s*4,22.6],[-14,s*3.4,24],[-14,0,24.1]],.42,PB,{n:14});T.tub([[-4.6,s*2.4,9],[-4.4,s*2.6,13]],.13,CR);T.bola([-4.4,s*2.6,13.2],[.3,.3,.35],s>0?VR:PB,{n:12,k:8});T.caixa(-1.6,s*3.6,8.75,1.1,.9,.2,.06,GR);T.mirall([-1.2,s*2.4,15.6],[-.6,s*5.2,18.4],[.6,.8],NE,{t:NE});T.tub([[-13,s*2.4,6],[-18.4,s*2.6,3.6]],.38,GR);T.tub([[-12,s*2.4,11],[-15.6,s*2.5,10.4],[-17,s*2.6,4.4]],.22,GR)});T.tub([[-13,0,9.6],[-17.6,0,8.8]],.35,GR);T.torn([-13.4,0,6],'x',[[0,-2],[.4,-2],[.4,0],[0,0]],CR,12);T.matr(-14.5,14.8,3.2,-1)}

};

/* ---- Peces comunes de camions i màquines ---- */
function bastidor(T,x0,x1,r){T.par(s=>{T.perfil([[x0,r+1.4],[x1,r+1.4],[x1,r+4],[x0,r+4]],.18,PB,{y:s*3.9,b:.05});for(const z of[r+1.4,r+3.8])T.caixa((x0+x1)/2,s*3.4,z,x1-x0,1.1,.22,.05,PB)});for(let x=x0+3;x<x1;x+=11)T.caixa(x,0,r+1.9,.7,7.6,1.6,.15,PB);T.caixa(lerp(x0,x1,.72),0,r-.4,11,4.6,6,1,FO);T.tub([[lerp(x0,x1,.62),0,r+1.4],[x0+12,0,r+.3]],.55,GR,{n:14})}
function eixos(T,l,r){for(const x of l){T.tub([[x,-8,r],[x,8,r]],.65,PB,{n:14});if(x<10)T.bola([x,0,r],[1.9,1.9,1.9],PB,{n:20});T.par(s=>{for(let i=0;i<3;i++){const h=.28*i;T.tub([[x-6+i,s*5,r+2.2],[x,s*5,r+1.0-h],[x+6-i,s*5,r+2.2]],.2,FO,{n:6})}T.tub([[x-1.4,s*6,r],[x-2.6,s*5.4,r+3.8]],.35,GR)})}}
function diposit(T,x,y,z,l){T.torn([x-l/2,y,z+.6],'x',[[0,0],[2.3,.15],[2.5,.5],[2.5,l-.5],[2.3,l-.15],[0,l]],AL,36);for(const k of[.2,.8])T.torn([x-l/2+l*k,y,z+.6],'x',[[2.52,-.3],[2.58,-.25],[2.58,.25],[2.52,.3]],NE,36);T.torn([x+l*.3,y+sign(y)*1.3,z+2.6],'z',[[.55,0],[.55,.5],[0,.6]],PB,16)}
function capses(T,x,y,z){T.caixa(x,y,z,7,3.4,4.2,.4,PL);T.linia([[x-3.2,y+sign(y)*1.72,z+3],[x+3.2,y+sign(y)*1.72,z+3]]);T.torn([x-6,y,z+2.4],'x',[[0,0],[1.4,.15],[1.4,1.9],[0,2]],PB,20);T.torn([x+4.4,y*.9,z+2],'x',[[0,0],[1.5,.2],[1.5,4],[0,4.2]],FO,22)}
function guarda(T,x0,x1,y){T.par(s=>{for(const z of[5,7.2])T.caixa((x0+x1)/2,s*y,z,x1-x0,.3,.9,.12,AL);for(const x of[x0+1,(x0+x1)/2,x1-1])T.caixa(x,s*(y-.4),4.8,.5,.5,5,.12,PB)})}
function cua(T,x,y,z){T.matr(x-.55,z-2.15,4.8,-1);T.caixa(x,0,z-2.8,.9,y*2+1.6,1.3,.25,PL);T.par(s=>{T.caixa(x-.1,s*(y-2),z-.9,.7,4.8,1.6,.25,NE);for(const[k,c]of[[-1.5,VR],[0,AM],[1.5,VR]])T.torn([x-.45,s*(y-2)+k,z-.1],[-1,0,0],[[.64,0],[.64,.15],[.4,.26],[0,.28]],c,20);T.caixa(x-.5,s*(y-1.4),z-2.6,.12,3.4,.8,.05,q('#d8d02a',10))})}
function cartell(T,x,s,y,z,l,h,k='RE'){T.dib(k,[x-s*l/2,s*y,z+h/2],[x+s*l/2,s*y,z+h/2],[x+s*l/2,s*y,z-h/2],[x-s*l/2,s*y,z-h/2])}
function caixaCarrega(T,x0,x1,w,z0,z1){const xm=(x0+x1)/2,l=x1-x0;T.caixa(xm,0,z0,l,w*2,z1-z0,.35,BL,{s:14});T.par(s=>{for(const z of[z0,z1-.7])T.caixa(xm,s*w,z,l+.2,.35,.8,.1,AL);for(const x of[x0,x1])T.caixa(x,s*w,z0,.5,.5,z1-z0,.15,AL);for(let i=1;i<8;i++)T.linia([[x0+i*l/8,s*(w+.01),z0+.8],[x0+i*l/8,s*(w+.01),z1-.7]],q('#b9bbb7',10),.05);T.torn([x1-3,s*(w+.05),z1-1.4],[0,s,0],[[.3,0],[.28,.14],[0,.18]],AM,12);T.torn([x0+3,s*(w+.05),z1-1.4],[0,s,0],[[.3,0],[.28,.14],[0,.18]],VR,12);
  // portes de darrere amb barres i frontisses
  T.caixa(x0-.1,s*w/2,z0+.5,.25,w-.5,z1-z0-1.1,.1,BL);for(const y of[.22,.78]){T.tub([[x0-.45,s*w*y,z0+.2],[x0-.45,s*w*y,z1-.5]],.2,CR,{n:10});for(const z of[z0+1.5,z1-2])T.caixa(x0-.35,s*w*y,z,.35,.9,.6,.1,GR);T.caixa(x0-.7,s*(w*y+.8),z0+6,.2,2.2,.45,.08,CR)}for(let i=0;i<4;i++)T.caixa(x0-.25,s*(w-.35),z0+2+i*(z1-z0-4.5)/3,.35,1.2,.8,.1,GR)});T.linia([[x0-.25,0,z0+.6],[x0-.25,0,z1-.8]],NE,.08)}
function gir(T,x,y,z){T.torn([x,y,z-.4],'z',[[0,0],[1.1,0],[1.1,.35],[.95,.4]],PB,20);T.torn([x,y,z],'z',[[.95,0],[.95,1.4],[.7,1.8],[0,1.9]],AM,24)}
function piston(T,a,b,r){const c=a.map((v,i)=>lerp(v,b[i],.58));T.tub([a,c],r,P,{n:16});T.tub([c,b],r*.55,CR,{n:14});for(const p of[a,b])T.torn(p,'y',[[0,-r*1.2],[r*1.05,-r*1.2],[r*1.05,r*1.2],[0,r*1.2]],GR,16);const d=a.map((v,i)=>lerp(v,b[i],.55));T.torn(d,[0,1,2].map(i=>b[i]-a[i]),[[r*1.12,0],[r*1.12,.35],[r*.5,.4]],GR,16)}
function butaca(T,x,y,z,Q){T.caixa(x,y,z,4.2,3.9,1.2,.45,Q);T.caixa(x-2.2,y,z+.9,1.1,3.9,6,.45,Q,{w:p=>[p[0]-p[2]*.16,p[1],p[2]]});T.caixa(x-3.3,y,z+7,.9,2.4,1.7,.4,Q);T.caixa(x,y,z-1.8,2.4,2,1.9,.3,PB)}
function volant(T,x,y,z,r,p=-.45){const f=a=>[x+cos(a)*r*cos(p),y+sin(a)*r,z+cos(a)*r*sin(p)],L=[];for(let i=0;i<=28;i++)L.push(f(i/28*2*PI));T.tub(L,.17,PB,{n:8,s:1});for(const a of[0,2.2,-2.2])T.tub([[x,y,z],f(a)],.14,PB,{n:6});T.bola([x,y,z],[.5,.6,.35],PB,{n:14,k:8})}
// Cabina de camió, amb portes, vidres i interior. xf, r: eix i radi de la roda que té a sota
function cabC(T,o){const{x0,x1,w,z0,zb,z1,xf,r}=o,l=x1-x0,t=o.alt?1.4:2,ra=r+1.15,xa=x0+l*.52,xp=x1-t;// xa: pilar del mig, xp: peu del parabrisa a dalt
 const W=(x,z)=>w-.5*lim((z-zb)/(z1-zb),0,1)-1.0*lim((x-(x1-2.2))/2.2,0,1)**2.2;
 // costats fins a la cintura, amb l'arc de la roda
 T.par(s=>{const b=[[x0,z0+.6,.2]];if(xf-ra>x0+.5)b.push([xf-ra,z0+.6,.05]);for(let i=0;i<=14;i++){const u=PI-i/14*PI,X=xf+cos(u)*ra,Zz=r+sin(u)*ra;if(Zz>z0+.7&&X>x0+.1)b.push([X,Zz,.02])}b.push([xf+ra,z0+.6,.05],[x1-.6,z0+.6,.2],[x1-.4,zb,.2],[x0,zb,.2]);T.perfil(b,.35,P,{y:0,b:.1,W:()=>.35});});
 const l0=[];if(xf-ra>x0+.5)l0.push([x0,z0+.6,.15],[xf-ra,z0+.6,.05]);else l0.push([x0,max(z0+.6,r+sqrt(max(0,ra*ra-(x0-xf)**2))),.1]);for(let i=0;i<=16;i++){const u=PI-i/16*PI,X=xf+cos(u)*ra,Zz=r+sin(u)*ra;if(Zz>z0+.7&&X>x0+.15)l0.push([X,Zz,.02])}l0.push([xf+ra,z0+.6,.05],[x1-.2,z0+.6,.3],[x1,zb-.4,.5],[x1-.25,zb,.2],[x0,zb,.15]);T.perfil(l0,w,P,{b:.55,W,n:4});
 // pilars, sostre i paret de darrere
 const y=(x,z)=>W(x,z)-.3,pil=(a,b,R,Q=P)=>T.par(s=>T.tub([[a[0],s*y(...a),a[1]],[b[0],s*y(...b),b[1]]],R,Q,{n:12}));pil([x1-.55,zb-.2],[xp-.2,z1-.6],.48);pil([xa,zb-.2],[xa,z1-.5],.5);T.par(s=>{T.caixa(x0+(o.llit?l*.13:.7),s*(w-.5),zb-.3,o.llit?l*.26:1.4,.7,z1-zb,.25,P);T.perfil([[x0+(o.llit?l*.27:1.2),zb-.2,.2],[xa-.2,zb-.2,.2],[xa-.2,z1-.4,.2],[x0+(o.llit?l*.27:1.2),z1-.4,.2]],.3,P,{y:s*(w-.52),b:.08})});T.caixa(x0+.35,0,zb-.3,.7,w*2-1.2,z1-zb,.3,P);
 T.caixa((x0+xp)/2+.3,0,z1-.9,xp-x0+.9,w*2-1,1.7,.75,P,{w:p=>[p[0],p[1]*(1-.02*p[2]),p[2]+.25*(1-(p[1]/w)**2)]});
 // parabrisa corbat amb goma i eixugaparabrises; vidres de les portes
 const PB2=(a,b,d=0)=>{const u=a*2-1,z=lerp(zb+.1,z1-.7,b);return[lerp(x1-.35,xp-.05,b)-1.0*abs(u)**3.2+d,u*(W(x1-1.6,z)-.55),z]};T.g(20,8,(a,b)=>PB2(a,b),VI);const go=[];for(let i=0;i<=10;i++)go.push(PB2(i/10,0,.03));for(let i=1;i<=4;i++)go.push(PB2(1,i/4,.03));for(let i=9;i>=0;i--)go.push(PB2(i/10,1,.03));for(let i=3;i>=0;i--)go.push(PB2(0,i/4,.03));T.tub(go,.2,PB,{n:6,s:1});for(const a of[.12,.42,.72]){T.tub([PB2(a,.02,.18),PB2(a+.09,.34,.16)],.09,PB,{n:5});T.tub([PB2(a-.03,.2,.14),PB2(a+.2,.42,.12)],.1,PB,{n:5})}
 T.par(s=>{const Y=(x,z)=>s*(W(x,z)-.32);T.g(6,4,(a,b)=>{const z=lerp(zb,z1-.8,b),x=lerp(xa+.4,lerp(x1-.9,xp-.6,b),a);return[x,Y(x,z),z]},VI);const e=.04,D=(L,R=.06,Q=NE)=>T.linia(L.map(([x,z])=>[x,s*(W(x,z)+e-.02),z]),Q,R);D([[xa+.1,z1-1],[xa+.1,zb],[xa+.1,max(z0+1.4,min(zb-2,r+ra*.98))]]);D([[x1-1.1,zb],[x1-1.1,(z0+zb)/2+1]]);D([[xa+.4,zb+.1],[x1-1,zb+.1]],.13,PB);
  T.caixa(xa+1.8,s*(w+.06),zb-2,1.7,.3,.6,.12,NE);T.caixa((xa+x1)/2-.6,s*(w+.0),zb-3.1,(x1-xa)*.62,.12,.3,.05,PF);
  // miralls, graons, llums i nansa
  T.tub([[xp-.2,s*(w-.6),z1-1.6],[x1+.7,s*(w+1.6),z1-1.2],[x1+.8,s*(w+1.8),z1-2.6]],.17,PB,{n:8});T.tub([[x1-.4,s*(w-.7),zb+.8],[x1+.7,s*(w+1.6),zb+.6],[x1+.8,s*(w+1.8),zb+2]],.17,PB,{n:8});T.caixa(x1+.7,s*(w+1.9),zb+1.6,.9,2.2,z1-zb-4,.4,PL);T.g(1,1,(a,b)=>[x1+.23,s*(w+1.9)+(a-.5)*1.8,zb+2+b*(z1-zb-4.8)],q('#76828c',5));T.tub([[xa-.7,s*(w+.15),zb-3],[xa-.8,s*(w+.5),zb],[xa-.7,s*(w+.0),zb+4]],.13,CR,{n:8});
  if(xf<x0+l*.62){const xs=x1-(x1-xf-ra)/2-.4;for(const z of[z0-2.4,z0-.2])T.caixa(xs,s*(w-.7),z,x1-xf-ra-.8,1.5,.35,.1,q('#9a9ea2',5));}else for(const z of[z0-2.2,z0-.2])T.caixa(x0+2.4,s*(w-.7),z,4,1.5,.35,.1,q('#9a9ea2',5));
  T.fang(xf,r,ra+.0,.12,PI-.12,1.5,PL,{y:s*(w-1.7),c:.1,g:.3})});
 // davant: reixeta, fars i para-xocs
 const zg=z0+1,hg=zb-z0-2.2;T.caixa(x1-.05,0,zg,.5,w*1.25,hg,.3,PB);for(let i=0;i<floor(hg/.75);i++)T.caixa(x1+.22,0,zg+.4+i*.75,.25,w*1.18,.26,.1,o.alt?CR:FO);T.torn([x1+.35,0,zg+hg*.72],[1,0,0],[[.95,0],[.95,.14],[.75,.2],[0,.16]],CR,28);T.linia([[x1+.02,-w*.8,zb-.9],[x1+.06,0,zb-.9],[x1+.02,w*.8,zb-.9]],NE,.06);
 T.caixa(x1-.3,0,z0-3.2,2.4,w*2-.2,3.7,.7,o.obra?PL:P,{w:p=>[p[0]-1.1*abs(p[1]/w)**4,p[1],p[2]]});T.caixa(x1+.85,0,z0-2.5,.3,w*.9,1.4,.15,PB);T.par(s=>{const yf=s*(w-3.4);T.caixa(x1-.1,yf,z0+.7,.9,4.6,2.7,.4,PB);for(const k of[-1.05,1.05])T.far([x1+.36,yf+k,z0+2.05],[1,0,0],.98,PB);T.caixa(x1-.5,s*(w-.75),z0+.9,1,.9,2.3,.3,AM);T.far([x1+.7,s*(w-3.6),z0-1.4],[1,0,0],.62,PB);if(o.obra)T.caixa(x1+.55,yf,z0+.4,.15,4.8,.18,.05,PB)});if(o.obra)T.par(s=>{for(let i=0;i<4;i++)T.tub([[x1+.95,s*(w-5.4+i*1.35),z0+.3],[x1+.95,s*(w-5.4+i*1.35),z0+3.6]],.1,PB,{n:6})});
 T.caixa(x1-1.2,0,z1+.35,2.4,w*1.7,.35,.15,q('#22282c',10),{p:-.22});T.matr(x1+1.0,z0-2.6,5.2,1);
 // interior
 T.caixa((x0+x1)/2,0,z0+2.2,l-2,w*2-2,.5,.1,PB);T.caixa(x1-2.6,0,zb-3,2.8,w*2-2.4,3.4,.8,PL);for(const s of[-1,1])butaca(T,xa+1.6,s*w*.52,zb-4.6,q('#3a4a63',4));volant(T,x1-4.6,-w*.52,zb+.7,2.2,-.42);T.tub([[x1-3,-w*.52,zb-.8],[x1-4.6,-w*.52,zb+.7]],.35,PB)}
// Cabina de màquina: marc de tubs, vidres, seient i palanques
function cabM(T,o){const{x0,x1,w,z0,zb,z1,inc}=o,k=.45,P4=[[x0,x0+.6],[x1,x1-inc]];T.caixa((x0+x1)/2,0,z0,x1-x0,w*2,zb-z0,.35,P);T.par(s=>{for(const[a,b]of P4)T.tub([[a+(a<b?.3:-.3),s*(w-.35),zb-.1],[b,s*(w-.55),z1-.2]],k,P,{n:12});const xm=lerp(x0,x1,.42);T.tub([[xm,s*(w-.35),zb-.1],[xm,s*(w-.55),z1-.2]],.3,P,{n:10});T.g(8,2,(a,b)=>[lerp(lerp(x0+.3,x0+.6,b),lerp(x1-.3,x1-inc,b),a),s*lerp(w-.3,w-.5,b),lerp(zb,z1-.2,b)],VI);T.caixa(xm+1.3,s*(w-.15),zb+3.2,1.4,.3,.5,.1,PB);T.linia([[xm+.5,s*(w+.02),zb+.05],[x1-.5,s*(w+.02),zb+.05]],PB,.12);T.tub([[xm-.6,s*(w+.1),zb+1],[xm-.6,s*(w+.5),zb+4],[xm-.6,s*(w+.0),zb+7]],.13,PB)});for(const[a,b]of P4){T.g(4,3,(u,v)=>[lerp(a+(a<b?.1:-.1),b,v),(u*2-1)*lerp(w-.5,w-.7,v),lerp(zb,z1-.2,v)],VI);T.tub([[b,-w+.55,z1-.4],[b,w-.55,z1-.4]],k*.9,P)}T.tub([[x1+.12,-w*.3,zb+.6],[lerp(x1,x1-inc,.5)+.12,w*.35,lerp(zb,z1,.5)]],.1,PB,{n:6});
 T.caixa((x0+x1-inc)/2+.2,0,z1-.3,x1-x0-inc+1.4,w*2+.2,1.5,.6,P);const xs=lerp(x0,x1,.42);butaca(T,xs,0,zb+1.6,SE);T.caixa(x1-2.6,0,zb,1.6,o.una?2.4:4.4,4.6,.5,PL);if(o.una)T.par(s=>{T.caixa(xs+.8,s*2.5,zb,3.6,1.1,4,.35,PL);T.tub([[xs+2,s*2.5,zb+4],[xs+2.2,s*2.5,zb+6.4]],.18,PB);T.bola([xs+2.2,s*2.5,zb+6.7],[.35,.35,.5],PB,{n:12,k:8})});else{volant(T,x1-4,0,zb+6.4,1.9,-.4);T.tub([[x1-2.7,0,zb+4],[x1-4,0,zb+6.3]],.25,PB);for(const y of[-3,-2.2,3])T.tub([[x1-3,y,zb],[x1-3.6,y,zb+5]],.12,CR)}}
/* ---- Llum pròpia: ombra de contacte de cada racó (oclusió) i ombra a terra, calculades amb una graella ---- */
const FET=new Map();
function munta(id){let r=FET.get(id);if(!r){if(FET.size>2)FET.delete(FET.keys().next().value);FET.set(id,r=calcula(id))}return r}
function calcula(id){const T=Eines();MODEL[id](T);const d=T.M.dades(),n=d.length/12;let x0=1e9,x1=-1e9,y1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<d.length;i+=12){x0=min(x0,d[i]);x1=max(x1,d[i]);y1=max(y1,d[i+1]);z0=min(z0,d[i+2]);z1=max(z1,d[i+2])}
 const c=max((x1-x0)/84,.022),X=ceil((x1-x0)/c)+4,Y=ceil(y1/c)+4,ZZ=ceil((z1-z0)/c)+4,G=new Uint8Array(X*Y*ZZ),ix=(x,y,z)=>{const a=floor((x-x0)/c)+2,b=floor(y/c)+1,e=floor((z-z0)/c)+2;return a<0||b<0||e<0||a>=X||b>=Y||e>=ZZ?-1:(e*Y+b)*X+a};
 for(let i=0;i<d.length;i+=36){if(d[i+11]==8)continue;const a=[d[i],d[i+1],d[i+2]],b=[d[i+12],d[i+13],d[i+14]],e=[d[i+24],d[i+25],d[i+26]],m=ceil(max(hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),hypot(a[0]-e[0],a[1]-e[1],a[2]-e[2]),hypot(b[0]-e[0],b[1]-e[1],b[2]-e[2]))/c*1.2)+1;for(let u=0;u<=m;u++)for(let v=0;v<=m-u;v++){const s=u/m,t=v/m,r=1-s-t,k=ix(a[0]*r+b[0]*s+e[0]*t,a[1]*r+b[1]*s+e[1]*t,a[2]*r+b[2]*s+e[2]*t);if(k>=0)G[k]=1}}
 const D=[];for(let i=0;i<9;i++){const u=1-(i+.5)/9*.72,a=i*2.399963,r=sqrt(1-u*u);D.push([cos(a)*r,sin(a)*r,u])}const F=new Map();
 for(let i=0;i<d.length;i+=12){const m=d[i+11];if(m==8)d[i+7]=2;if(m==7||m==8||m==9)continue;const nx=d[i+3],ny=d[i+4],nz=d[i+5],k=((((round(d[i]*60)+1024)*2048+round(d[i+1]*60)+1024)*2048+round(d[i+2]*60)+1024)*7+round(nx*3)+3)*49+(round(ny*3)+3)*7+round(nz*3)+3;let v=F.get(k);if(v===undefined){const h=abs(ny)<.9?[0,1,0]:[1,0,0];let a=[h[1]*nz-h[2]*ny,h[2]*nx-h[0]*nz,h[0]*ny-h[1]*nx];const l=hypot(...a)||1;a=a.map(e=>e/l);const b=[ny*a[2]-nz*a[1],nz*a[0]-nx*a[2],nx*a[1]-ny*a[0]];let best=9;for(const s of[1,-1]){let o=0,w=0;for(const[p,q2,u]of D){w+=u;const e=[0,1,2].map(j=>a[j]*p+b[j]*q2+[nx,ny,nz][j]*u*s);for(let t=2;t<12;t+=1.2){const g=ix(d[i]+e[0]*t*c,d[i+1]+e[1]*t*c,d[i+2]+e[2]*t*c);if(g>=0&&G[g]){o+=u*(1-t/14);break}}}best=min(best,o/w)}v=1-.92*best;F.set(k,v)}d[i+6]=v;d[i+7]=2}
 // Ombra a terra: com més a prop del terra, més fosca
 const S=64,mx=max(-x0,x1)+.45,mz=max(-z0,z1)+.45,O=new Float32Array(S*S);for(let j=0;j<S;j++)for(let i=0;i<S;i++){const x=(i+.5)/S*2*mx-mx,z=(j+.5)/S*2*mz-mz;let a=0;for(let y=.01;y<y1;y+=c){const k=ix(x,y,z);if(k>=0&&G[k]){a=1/(1+y*1.5);break}}O[j*S+i]=a}
 const R=[max(1,round(.11/(2*mx/S))),max(1,round(.11/(2*mz/S)))];let A=O;for(let p=0;p<3;p++)for(const e of[0,1]){const B=new Float32Array(S*S),r=R[e];for(let j=0;j<S;j++)for(let i=0;i<S;i++){let s=0;for(let k=-r;k<=r;k++){const a=e?i:i+k,b=e?j+k:j;if(a>=0&&b>=0&&a<S&&b<S)s+=A[b*S+a]}B[j*S+i]=s/(2*r+1)}A=B}
 return{dades:d,ombra:{n:S,d:Uint8Array.from(A,v=>min(255,v*300)),mx,mz}}}
// Làmina de dibuixos: cA color, cM reflexos
function pinta(cA,cM,car){const g=cA.getContext('2d'),m=cM.getContext('2d'),t=car.m,gros=t.ve!='moto'&&t.ve!='quad',f='"Barlow Condensed","Arial Narrow",Arial,sans-serif';for(const c of[g,m]){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1}g.fillStyle='#888';g.fillRect(0,0,N,N);m.fillStyle='rgb(150,0,100)';m.fillRect(0,0,N,N);
 const B=(k,c)=>{const[x,y,w,h]=Z[k];g.save();g.translate(x,y);g.beginPath();g.rect(-3,-3,w+6,h+6);g.clip();g.fillStyle=c;g.fillRect(-3,-3,w+6,h+6);return[w,h]},T=(s,x,y,mida,col,w,al='center')=>{g.fillStyle=col;g.textAlign=al;g.textBaseline='middle';g.font=mida;g.fillText(s,x,y,w)};
 const pl=car.placa||'',eu=(x,y,h)=>{g.fillStyle='#0b4ea2';g.fillRect(x,y,34,h);T('E',x+17,y+h*.72,`700 ${min(26,h*.3)}px Arial`,'#fff',30);g.fillStyle='#ffd84a';for(let i=0;i<8;i++){const a=i/8*2*PI;g.beginPath();g.arc(x+17+cos(a)*9,y+h*.3+sin(a)*9,2,0,7);g.fill()}};
 {const[w,h]=B('M1','#f6f6f2');g.strokeStyle='#111';g.lineWidth=5;g.strokeRect(4,4,w-8,h-8);eu(7,7,h-14);T(pl,w/2+20,h/2+5,`700 88px ${f}`,'#0d0e10',w-70);g.restore()}
 {const[w,h]=B('M2','#f6f6f2'),p=pl.split(' '),a=p[0]||'',b=p.slice(1).join(' ');g.strokeStyle='#111';g.lineWidth=6;g.strokeRect(5,5,w-10,h-10);eu(9,9,h-18);T(a,w/2+18,h*.29,`700 ${b?112:90}px ${f}`,'#0d0e10',w-66);T(b,w/2+18,h*.73,`700 112px ${f}`,'#0d0e10',w-66);g.restore()}
 {const c=car.col&&car.col[0]=='#'?car.col:'#ddd',n=parseInt(c.slice(1),16),lu=(n>>16)*.3+(n>>8&255)*.59+(n&255)*.11;if(gros){const[w,h]=B('RE','#ecece7');T(t.id=='bros'?'EL MASNOU':t.id=='remolc'?'TRANSPORTS OCATA':t.id=='euro'?'MUDANCES OCATA':t.n.split(' ')[0].toUpperCase(),w/2,h*.4,`800 170px ${f}`,'#1d3f6e',w-60);T(t.id=='bros'?'NETEJA VIÀRIA':'EL MASNOU · MARESME',w/2,h*.8,`600 74px ${f}`,'#4a5563',w-60);g.restore()}else{const[w,h]=B('RE',c),k=lu>140?'#16181b':'#f4f4ee';T(t.n.split(' ')[0].toUpperCase(),w/2,h*.53,`italic 800 250px ${f}`,k,w-60);g.restore()}
  {const[w,h]=B('FR',c);g.fillStyle=lu>140?'#1d3f8e':'#f4f4ee';g.fillRect(-3,h*.18,w+6,h*.64);g.fillStyle=lu>140?'#c0261c':'#20242b';g.fillRect(-3,h*.62,w+6,h*.2);g.restore()}}
 {const[w,h]=B('DE','#0b0c0d');T('C10  EL MASNOU',w/2,h/2+5,`700 84px ${f}`,'#ffb429',w-30);g.globalAlpha=.35;g.fillStyle='#0b0c0d';for(let i=0;i<w;i+=8)g.fillRect(i,0,2,h);for(let i=0;i<h;i+=8)g.fillRect(0,i,w,2);g.restore()}
 {const[w]=B('ES','#0c0d0f'),r=w/2;g.translate(r,r);g.strokeStyle='#e8e8e4';for(let i=0;i<=24;i++){const a=PI*.75+i/24*PI*1.5,l=i%4?.86:.78;g.lineWidth=i%4?3:6;g.beginPath();g.moveTo(cos(a)*r*l,sin(a)*r*l);g.lineTo(cos(a)*r*.93,sin(a)*r*.93);g.stroke();if(i%4==0)T(i*(gros?5:10),cos(a)*r*.62,sin(a)*r*.62,`600 38px ${f}`,'#e8e8e4')}g.fillStyle='#2a2d31';g.fillRect(-52,r*.36,104,34);T('01990',0,r*.36+18,`600 30px ${f}`,'#eee');g.strokeStyle='#ff4a22';g.lineWidth=9;g.beginPath();g.moveTo(0,0);g.lineTo(cos(PI*.75)*r*.74,sin(PI*.75)*r*.74);g.stroke();g.fillStyle='#222';g.beginPath();g.arc(0,0,20,0,7);g.fill();g.restore()}
 {const[w,h]=B('RX','#0d0e10');g.fillStyle='#34383d';for(let i=0;i<h;i+=30)g.fillRect(0,i,w,12);g.fillStyle='#24272b';for(let i=0;i<w;i+=70)g.fillRect(i,0,8,h);g.restore()}
 {const[w,h]=B('SO','#7a5a3c');let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<5200;i++){const v=R();g.fillStyle=v<.4?'#5d432c':v<.75?'#93714f':v<.93?'#a98a66':'#8d8a84';g.globalAlpha=.55;g.beginPath();g.ellipse(R()*w,R()*h,2+R()*R()*13,2+R()*R()*9,R()*6,0,7);g.fill()}g.restore()}
 {const[w,h]=B('TE','#2d2f33');g.fillStyle='#24262a';for(let i=0;i<w;i+=22)for(let j=0;j<h;j+=22)if((i+j)/22&1)g.fillRect(i,j,22,22);g.restore()}
 const G=(k,v)=>{const[x,y,w,h]=Z[k];m.fillStyle=`rgb(150,0,${v})`;m.fillRect(x-3,y-3,w+6,h+6)};G('SO',0);G('TE',30);G('ES',190);G('RE',170);G('FR',180)}
return{te:id=>!!MODEL[id],munta,pinta}})();
/* Visor 3D (WebGL2, sense llibreries): munta el cotxe, l'il·lumina com en un estudi i el dibuixa.
   const v=Visor3D(canvas); v.posa(cotxe); v.vista('rodes'); v.atura();  cotxe = {m,col,placa,tun} */
const Visor3D=(()=>{
'use strict';
const PI=Math.PI,{min,max,abs,sin,cos,hypot,sqrt,sign}=Math,{lerp,lim,su}=Carro;
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255].map(v=>(v/255)**2.2)};
const q=(h,m,a)=>[...rgb(h),m,a];
// Materials: 0 paret, 1 cabina, 2 capó, 3 sostre · 4 mat · 5 metall · 6 pintura · 7 textura · 8 vidre · 9 llum · 10 plàstic brillant
const NEG=q('#141517',4),GOMA=q('#26282b',4),PLA=q('#232528',4),CROM=q('#dfe3e6',5),PINT=[1,1,1,6],TELA=q('#3a3d42',4),TAUL=q('#1c1d20',4),VID=q('#223038',8);
/* Eines de geometria; tot en cm, x cap endavant (L/2 = morro) */
const el=(M,c,r,Q,o={})=>{const e=o.e||.35,n=o.n||12,k=o.k||8,inc=o.inc||0,s=(v,p)=>sign(v)*abs(v)**p;M.graella(n,k,(a,b)=>{const u=a*2*PI,v=(b-.5)*PI,x=s(cos(v),e)*s(cos(u),e)*r[0],z=s(cos(v),e)*s(sin(u),e)*r[2],y=s(sin(v),e)*r[1];return[[c[0]+x*(1-(o.pun||0)*(y/r[1]+1)/2)+inc*y,c[1]+y,c[2]+z*(1-(o.puz||0)*(y/r[1]+1)/2)],null]},Q,1)};
function tub(M,P,r,Q,N=8){const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],n=P.length;M.graella(n-1,N,(i,j,I)=>{const a=P[max(0,I-1)],b=P[min(n-1,I+1)];let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d)||1;d=d.map(v=>v/l);let u=cr(d,abs(d[1])<.9?[0,1,0]:[1,0,0]);l=hypot(...u);u=u.map(v=>v/l);const v=cr(d,u),c=cos(j*2*PI)*r,s=sin(j*2*PI)*r,p=P[I];return[[p[0]+u[0]*c+v[0]*s,p[1]+u[1]*c+v[1]*s,p[2]+u[2]*c+v[2]*s],null]},Q)}
// Revolució al voltant de l'eix z
const torn=(M,o,P,Q,N=40)=>M.graella(N,P.length-1,(a,b,i,j)=>{const t=a*2*PI;return[[o[0]+cos(t)*P[j][0],o[1]+sin(t)*P[j][0],o[2]+P[j][1]],null]},Q,1);
// Perfil d'ala estès de costat a costat
function ala(M,x,y,hz,ch,gr,Q,o={}){const P=[];for(let i=0;i<=10;i++){const t=i/10;P.push([-ch*t,gr*(1.9*sqrt(t)*(1-t)+.12*(1-t))*1.1])}for(let i=9;i>0;i--){const t=i/10;P.push([-ch*t,-gr*.35*sqrt(t)*(1-t)*2])}P.push(P[0]);M.graella(16,P.length-1,(a,b,i,j)=>{const z=(a*2-1),k=1-.35*max(0,abs(z)-.82)/.18,c=o.corb||0,p=P[j],t=-p[0]/ch;return[[x+p[0]*k-(o.fl||0)*z*z,y+p[1]*k+t*(o.inc||0)-c*z*z,z*hz],null]},Q,1)}
function placa(M,x,y,z,a,b,c,Q,o={}){el(M,[x,y,z],[a/2,b/2,c/2],Q,{e:.18,n:8,k:6,...o})}

function munta(m,tun,det=1){const f=Carro.forma(m),z=Pell.zones(f),F=f.F,M=Carro.Malla(),G=Carro.Malla(),X=x=>f.L/2-x,P=(p,s)=>[X(p[0]),p[1],p[2]*s];
 const nU=det==1?132:det?56:44,nV=det==1?24:det?10:6;
 // Mostres al llarg: més denses a davant, darrere i vora els arcs
 const U=[];for(let i=0;i<=nU;i++)U.push(i/nU*3);
 const W0=[1,1,1,0,.2],W1=[1,1,1,1,.62],W2=[1,1,1,2,.5],W3=[1,1,1,3,.5];
 for(const s of[1,-1]){const gi=s>0;
  for(const h of[0,1])M.graella(nU/2,nV,(a,b)=>{const u=(a+h)*1.5,p=f.paret(u,b);return[P(p,s),z.uvP(h,u,p)]},W0,gi);
  M.graella(nU,det==1?12:det?5:4,(a,b,i)=>{const p=f.tapa(U[i],b);return[P(p,s),z.uvL(p)]},W2,gi);
  if(!f.obert){M.graella(nU,det==1?14:det?6:5,(a,b,i)=>{const p=f.cab(U[i],b);return[P(p,s),z.uvG(U[i],b)]},W1,gi);
   M.graella(nU,det==1?10:det?4:3,(a,b,i)=>{const p=f.sostre(U[i],b);return[P(p,s),z.uvR(p)]},W3,gi)}
  // Llavi dels passos de roda i interior
  if(det)for(const xc of[f.xf,f.xr]){const ra=f.ra,zp=(x,y)=>{const w=f.w(x);let e=w;for(const k of[0])e=w-f.costat(min(y,f.s(x)),x)+f.flare(x,y);return e},n=30,A0=i=>Math.asin(lim((f.sill(xc+i*ra)-f.r)/ra,-.6,.2)),A=i=>lerp(A0(-1),PI-A0(1),i/n),pt=(i,r,dz)=>{const x=xc-cos(A(i))*r,y=f.r+sin(A(i))*r;return[x,y,zp(x,max(y,f.y0))+dz]};
   const LL=F.arc?q('#1c1d1f',4):PINT;const an=F.arc||0;
   if(an)M.graella(n,3,(a,b,i,j)=>P(pt(i,ra+an*(1-j/3),j==0?.2:1.600),s)&&[P(pt(i,ra+an*(1-j/3),j==0?0:1.8),s),null],LL,!gi);
   M.graella(n,3,(a,b,i,j)=>[P(pt(i,ra-[0,.9,1.200,1.200][j],[an?1.8:.15,.2,-1,-5][j]),s),null],LL,!gi);
   M.graella(n,1,(a,b,i,j)=>[P(pt(i,ra+1.5,j?-34:-3),s),null],q('#0a0a0b',4),!gi)}}
 // Fons
 {const Q=q('#0b0b0c',4);M.graella(det?40:12,1,(t,b)=>{const p=f.paret(t*3,0),k=1.5;return[[X(p[0]),p[1]+k,(b*2-1)*max(0,p[2]-1)],null]},Q)}
 const ye=x=>f.s(x);
 if(det){
 // Retrovisors
 {const xx=F.mi?F.mi[0]:(F.a?F.a[0]+7:f.gf+38),y=(F.mi?F.mi[1]:f.s(xx)+9),w=f.w(xx)-f.costat(f.s(xx),xx),k=F.mk||1,Q=F.mn||(F.bm&&m.cv<100&&!F.mp)?PLA:PINT;for(const s of[1,-1]){const zc=w+8.5*k;el(M,[X(xx),y,s*zc],[6*k,6.2*k,9.6*k],Q,{e:.55,n:18,k:12,inc:.12});placa(M,X(xx)-5.4*k,y,s*zc,.8,9*k,16*k,q('#5e6a72',5),{e:.3});tub(M,[[X(xx)-1,y-5.5*k,s*(zc-5)],[X(xx)-2,y-8,s*(w-3)]],1.6,Q)}}
 // Interior
 const dk=f.obert?2:-4,ys=f.s(f.gf+60),x0=f.obert?F.ob[0]+6:f.gf+16,cu=F.cu?q(F.cu,4):TELA,hz=f.W*.80;
 const pis=f.y0+8;M.q(...[[X(x0-30),pis,hz],[X(f.gr-14),pis,hz],[X(f.gr-14),pis,-hz],[X(x0-30),pis,-hz]].map(p=>M.v(p,null,q('#0e0f10',4))));
 placa(M,X(x0+4),ys-9,0,44,20,hz*1.94,TAUL,{e:.3,n:16,k:8});placa(M,X(x0+20),ys-3,-hz*.47,22,10,36,TAUL,{e:.4});placa(M,X(x0+34),pis+13,0,80,16,18,TAUL,{e:.3});
 const xs=f.obert?lerp(F.ob[0],F.ob[1],.64):x0+88,y1=(F.sh||0)+f.H-(f.obert?18:27),fila=(x,n,cap)=>{const sos=f.obert?999:lerp(f.H,f.dk,lim((x+30-f.rr)/(f.gr-f.rr),0,1))-15,yh=min(y1,sos);if(yh<pis+48)return;if(sos<y1+4)cap=0;for(const s of n==2?[-1,1]:[-1,0,1]){const zc=s*hz*(n==2?.48:.6),w=n==2?50:hz*.62;placa(M,X(x-18),pis+20,zc,52,17,w,cu,{e:.4,n:14,k:8});const hb=yh-8-(pis+22);placa(M,X(x+12),pis+20+hb/2,zc,16,hb,w,cu,{e:.42,n:14,k:10,inc:-.24});if(cap)placa(M,X(x+17+hb*.12),yh-4,zc,9,15,25,cu,{e:.5,n:12,k:8})}};
 fila(xs,2,1);if(!f.obert&&f.gr-xs>110&&!F.dosp)fila(min(xs+80,f.gr-34),2,F.c2!==0);
 {const vx=X(x0+36),vy=ys-1,vz=-hz*.47,R=18,Pv=[];for(let i=0;i<=24;i++){const a=i/24*2*PI;Pv.push([vx+sin(a)*R*.42,vy+sin(a)*R*.9,vz+cos(a)*R])}tub(M,Pv,1.5,NEG,8);for(const a of[0,PI,-PI/2])tub(M,[[vx+1,vy,vz],[vx+sin(a)*R*.42,vy+sin(a)*R*.9,vz+cos(a)*R]],1.6,NEG);el(M,[vx+1,vy,vz],[3,5,6],NEG,{e:.6})}
 // Descapotable
 if(f.obert){const[bx,tx,ht,wz]=F.pb,wt=wz*.8,yb=f.tapaY(bx,0)-1,n=16,A=(i,t)=>{const a=(i/n*2-1),zz=a*lerp(wz,wt,t),cr=lerp(16,12,t)*a*a*a*a+lerp(7,5,t)*a*a;return[X(lerp(bx,tx,t)+cr),lerp(f.tapaY(lerp(bx,tx,t)+cr>f.gf?bx+cr:bx+cr,abs(zz))-1,ht-1.5*a*a,t),zz]};
  G.graella(n,4,(a,b,i)=>[A(i,b),null],VID);const vo=[];for(let j=0;j<=4;j++)vo.push(A(0,j/4));for(let i=1;i<=n;i++)vo.push(A(i,1));for(let j=3;j>=0;j--)vo.push(A(n,j/4));tub(M,vo,1.9,F.pbn?NEG:PINT,10);
  // banyera
  const[a,b,hw]=F.ob,yb2=x=>min(f.c(x),f.s(x))-1;const N=20;for(const s of[1,-1])M.graella(N,2,(t,k)=>{const x=lerp(a,b,t);return[[X(x),lerp(yb2(x),pis,k),s*(hw-1)],null]},q('#1a1b1d',4),s>0);for(const x of[a,b])M.graella(4,2,(t,k)=>[[X(x),lerp(yb2(x),pis,k),lerp(-hw,hw,t)],null],q('#1a1b1d',4));
  if(F.arcs)for(const s of[1,-1]){const P2=[];for(let i=0;i<=12;i++){const t=i/12*PI;P2.push([X(xs+34),ye(b)-4+sin(t)**.6*F.arcs,s*hz*.48-cos(t)*15])}tub(M,P2,2.2,F.arcp?PINT:NEG,10)}
  if(F.caparra)placa(M,X(b+10),f.c(b)+3,0,34,9,hw*1.9,q(F.caparra,4),{e:.5,n:20})}
 }
 // Matrícules
 if(det){const pm=(x,y,s,w)=>{const h=w*.215,d=[[0,1],[1,1],[1,0],[0,0]].map(([a,b])=>M.v([x,y-h/2+(1-b)*h*1,s*(.5-a)*w],z.uvM(a,b),[1,1,1,7]));s>0?M.q(...d):M.q(...d)};
  const ymf=F.mf??f.bY-10,ymr=F.mr??lerp(f.br,f.tl,.4);const xf=X(f.davant(ymf))+1.6,xr=X(f.L-f.darrere(ymr))-1.6;pm(xf,ymf,1,50);pm(xr,ymr,-1,50);placa(M,xf-1.300,ymf,0,1.6,12.4,52,NEG,{e:.1});placa(M,xr+1.300,ymr,0,1.6,12.4,52,NEG,{e:.1})}
 extres(M,G,f,m,tun||{},X,det);
 return{M,G,f,z}}

function extres(M,G,f,m,t,X,det){const F=f.F,al=t.al||F.ale||0,hatch=f.gr>f.L-55;
 if(al){const xt=hatch?f.rr+4:f.L-7,yt=hatch?f.hr(f.rr-6)-1:f.tl,hz=hatch?f.rw*.98:f.w(f.L-22)*.86;
  if(al==1)hatch?ala(M,X(xt-15),f.hr(f.rr-16)-.8,hz*.97,24,4.5,PINT,{fl:3,inc:-3.5,corb:2}):ala(M,X(xt-12),yt+.4,hz,14,4.5,PINT,{fl:-6,inc:3});
  else if(al==2){const h=hatch?4.5:13;ala(M,X(xt-(hatch?8:18)),yt+h,hz,hatch?25:22,3.4,PINT,{fl:hatch?2:-8,corb:hatch?1:h*.55,inc:1});if(!hatch)for(const s of[-1,1])placa(M,X(xt-8),yt+h*.38,s*hz*.86,16,h*.95,5,PINT,{e:.4,pun:.25});else for(const s of[-.6,.6])placa(M,X(xt),yt+2,s*hz,14,5,4,PINT,{e:.4})}
  else{const h=hatch?17:19;ala(M,X(xt-(hatch?6:12)),yt+h,hz*.98,26,3.6,PINT,{inc:3});for(const s of[-1,1]){placa(M,X(xt+(hatch?6:0)),yt+h-1,s*hz*.98,27,9,1.6,PINT,{e:.2,pun:.2});placa(M,X(xt+(hatch?-1:-3)),yt+h/2-.5,s*hz*.55,13,h,2.6,PINT,{e:.25,inc:-.12})}}}
 if(F.cosw){const y=f.hr(f.rr)-1;ala(M,X(f.rr-2),y+7,f.rw*.99,25,3.4,PINT,{corb:2,inc:2});for(const s of[-.45,.45])placa(M,X(f.rr+10),y+0,s*f.rw*1.6,12,14,4,PINT,{e:.4});ala(M,X(f.gr-3),f.dk+2,f.W*.7,20,3.4,PINT,{corb:2,inc:2})}
 if(F.pres){const[x,w,h,l]=F.pres;el(M,[X(x),f.c(x)+h*.1,0],[l/2,h,w/2],PINT,{e:.55,n:20,k:12,pun:.3});placa(M,X(x)+l*.40,f.c(x)+h*.5,0,6,h*.62,w*.8,q('#060607',4),{e:.3})}
 if(F.roda){el(M,[X(f.L)-7,F.roda,F.rz||0],[10,30,30],F.rp?PINT:q('#1b1c1e',4),{e:.75,n:24,k:16})}
 if(F.def&&det){const x=2;placa(M,X(x)-3,F.def,0,13,14,f.W*1.94,PLA,{e:.25,n:16})}
 if(F.barres)for(const s of[1,-1]){const P=[];for(let i=0;i<=10;i++){const x=lerp(f.rf+22,f.rr-12,i/10);P.push([X(x),f.hr(x)+(i==0||i==10?-1.5:2.200),s*(f.rw-4)])}tub(M,P,1.5,NEG)}
 if(F.caixa&&det){const[a,b,h]=F.caixa,w=f.W-14,y=f.dk-h;M.q(...[[a,y,w],[b,y,w],[b,y,-w],[a,y,-w]].map(p=>M.v([X(p[0]),p[1],p[2]],null,q('#1c1d1f',4))));for(const s of[1,-1])M.graella(1,1,(u,v)=>[[X(lerp(a,b,u)),lerp(f.dk,y,v),s*w],null],q('#232427',4),s>0);for(const x of[a,b])M.graella(1,1,(u,v)=>[[X(x),lerp(f.dk,y,v),lerp(-w,w,u)],null],q('#232427',4));const P=[[a+4,f.dk-4,w-3],[a+2,f.H-8,w-13],[a+2,f.H-8,-w+13],[a+4,f.dk-4,-w+3]].map(p=>[X(p[0]),p[1],p[2]]);tub(M,P,2.8,NEG,10)}
 // Faldons
 if(t.fa){const g=t.fa==2,y=f.y0;for(const s of[1,-1]){const n=14;M.graella(n,5,(a,b,i,j)=>{const x=lerp(f.xf+f.ra+1,f.xr-f.ra-1,a),w=f.w(x)-f.costat(y+9,x),q5=[[w-3,y+13],[w+(g?5:2),y+9],[w+(g?6.5:3),y+2],[w+(g?5:2),y-5],[w-6,y-6],[w-16,y-5]][j];return[[X(x),q5[1],s*q5[0]],null]},PINT,s<0)}
  const n=30;for(const[Q,h,o,d]of[[PINT,13,g?5:2,0],[NEG,2.2,g?11:7,-2.5]])M.graella(n,5,(a,b,i,j)=>{const u=(a*2-1),p=f.plan(min(1.02,abs(u)*1.02)),k=[[-6,h],[o*.6,h*.8],[o,h*.35],[o,-h*.2],[o-4,-h*.42],[-24,-h*.42]][j];let nn=[-1,0];const e=f.plan(max(0,abs(u)*1.02-.01)),dx=p[0]-e[0],dz=p[1]-e[1],l=hypot(dx,dz)||1;nn=abs(u)<.02?[-1,0]:[-dz/l,dx/l];return[[X(p[0]+nn[0]*k[0]),y+2+d+k[1],sign(u)*(p[1]+nn[1]*k[0])],null]},Q);
  for(const[i,z] of [-30,-15,0,15,30].entries())placa(M,X(f.L-11),y+5,z,26,9,1.4,NEG,{e:.2});placa(M,X(f.L-6),y+8,0,14,10,f.W*1.5,PINT,{e:.4,n:16})}
 // Escapaments
 const es=t.es||0,ex=es?(es==1?[[-1,-4.5],[-1,4.5]]:[[-1,0]]):(F.ex||[[-1,0]]);const R=es==2?5.2:es==1?3.4:F.er||2.6,y=f.y0+4,zz=F.ez||f.W*.56;for(const[s,o]of(es&&(m.luxe||es==2))?[...ex,...ex.map(([a,b])=>[-a,b])]:ex){const zc=s*zz+o,x=X(f.L-(F.ft2||13));torn2(M,[x-6.5,y,zc],[[R*.82,14],[R*.84,.5],[R,0],[R*1.04,1],[R,26]],CROM);torn2(M,[x-6.5,y,zc],[[0,9],[R*.83,9]],q('#050505',4))}
 // Antena
 if(det&&!f.obert&&!F.na){const x=F.an||f.rr-8,y=f.hr(x);tub(M,[[X(x),y-.5,0],[X(x)-15,y+15,0]],.35,NEG,5)}}
function torn2(M,o,P,Q,N=18){M.graella(N,P.length-1,(a,b,i,j)=>{const t=a*2*PI;return[[o[0]+P[j][1],o[1]+sin(t)*P[j][0],o[2]+cos(t)*P[j][0]],null]},Q)}

/* ---- Rodes: goma, llanta amb radis de veritat, disc i pinça. Cara exterior cap a +z ---- */
function roda(m,tun,F){const M=Carro.Malla(),r=F.g[2],w=(tun.fa==2?22:m.cv>200?21:m.cv>110?18:16)/2,ll=tun.ll?['','v5','estrella','bbs','turbina'][tun.ll]:F.ll||'v5',ri=r*(tun.ll?max(.70,F.ri||.64):F.ri||.64),O=[0,0,0];
 torn(M,O,[[ri*.985,w*.82],[ri*1.02,w*.96],[lerp(ri,r,.32),w*1.03],[lerp(ri,r,.68),w*1.02],[r*.965,w*.92],[r*.99,w*.78],[r,w*.55],[r,0],[r,-w*.55],[r*.985,-w*.85],[lerp(ri,r,.5),-w],[ri,-w*.85]],GOMA,56);
 const alu=F.lc?q(F.lc,5):q('#c2c7cb',5),anell=(a,b,z0,z1,Q)=>torn(M,O,[[a,z0],[b,z1]],Q,48),z0=w*.74;
 // vora i tambor
 torn(M,O,[[ri*1.0,w*.84],[ri*1.0,w*.93],[ri*.965,w*.94],[ri*.93,w*.86],[ri*.91,w*.55],[ri*.90,-w*.7]],ll[0]=='t'&&ll!='turbina'?q('#8f959a',5):alu,56);
 anell(0,ri*.93,-w*.35,-w*.35,q('#0c0c0d',4));
 torn(M,O,[[ri*.28,w*.12],[ri*.34,w*.16],[ri*.72,w*.16],[ri*.73,w*.06]],q('#6f757a',5),40);
 {const N=8;M.graella(N,1,(a,b)=>{const t=2.3+a*.9,k=b?ri*.80:ri*.52;return[[cos(t)*k,sin(t)*k,w*.34],null]},m.cv>200?q('#b3140e',10):q('#33363a',4),1)}
 const radi=(a0,r0,r1,w0,w1,za,zb,zc,o={})=>{const n=6,sk=o.sk||0;M.graella(n,6,(t,b,i,j)=>{const R=lerp(r0,r1,t),ww=lerp(w0,w1,o.pw?t**o.pw:t)*(o.cin?1-.28*sin(t*PI):1),z=lerp(za,zb,t)+(zc||0)*sin(t*PI),pr=[[-1,-3.2],[-1,-.7],[-.72,0],[0,.35],[.72,0],[1,-.7],[1,-3.2]][j],a=a0+sk*t,cx=cos(a),sx=sin(a);return[[cx*R-sx*pr[0]*ww,sx*R+cx*pr[0]*ww,z+pr[1]],null]},[...(o.Q||alu).slice(0,4),.75],1)};
 const boto=(R,z,Q=alu)=>torn(M,O,[[0,z+.9],[R*.6,z+.8],[R*.92,z+.2],[R,z-.8],[R*1.02,z-4]],Q,28),caragols=(n,R,z)=>{for(let i=0;i<n;i++){const a=(i+.5)/n*2*PI;torn(M,[cos(a)*R,sin(a)*R,z],[[0,.4],[.75,.3],[.8,-.8]],q('#55595d',5),8)}};
 const N=+(ll.match(/\d+/)||[5])[0],ang=i=>PI/2+i/N*2*PI;
 if(ll.startsWith('tapa')){ // tapaboques de plàstic amb obertures
  const Q=q('#a9afb4',10),zt=w*.86;torn(M,O,[[0,zt+1],[ri*.26,zt+.9],[ri*.34,zt+.1],[ri*.56,zt+.3]],Q,40);for(let i=0;i<N;i++)radi(ang(i),ri*.5,ri*.95,ri*.75*PI/N*.86,ri*.95*PI/N*.70,zt+.3,zt-.2,.5,{Q});torn(M,O,[[ri*.90,zt-1.5],[ri*.90,zt+.2],[ri*.97,zt+.1],[ri*1.0,zt-.6]],Q,48);anell(0,ri*.93,zt-3.4,zt-3.4,q('#17181a',4));boto(ri*.15,zt+1.2,q('#83898e',10))}
 else if(ll.startsWith('forat')){const Q=F.lc?q(F.lc,10):q('#e8e8e4',10),zt=w*.55;torn(M,O,[[ri*.18,zt+2],[ri*.42,zt+2.4],[ri*.60,zt+.5],[ri*.93,zt-2]],Q,48);for(let i=0;i<N;i++){const a=ang(i),R=ri*.76;el(M,[cos(a)*R,sin(a)*R,zt-.5],[ri*.10,ri*.10,1.4],q('#0b0b0c',4),{e:1,n:12,k:6})}boto(ri*.2,zt+2.4,q('#2a2c2f',4));caragols(4,ri*.33,zt+2.8)}
 else if(ll=='bbs'){for(let i=0;i<14;i++)for(const k of[-1,1])radi(PI/2+i/14*2*PI,ri*.22,ri*.94,.75,.62,z0+.8,z0-.4,0,{sk:k*.22});boto(ri*.26,z0+1.2);anell(ri*.91,ri*.97,z0+.4,z0+1.200,alu);for(let i=0;i<28;i++){const a=i/28*2*PI;torn(M,[cos(a)*ri*.945,sin(a)*ri*.945,z0+1.3],[[0,.4],[.55,.3],[.6,-.4]],q('#e9d9a0',5),6)}}
 else if(ll=='estrella'){for(let i=0;i<6;i++)for(const k of[-1,1])radi(PI/2+i/6*2*PI,ri*.16,ri*.95,1.7,1.35,z0+.6,z0-.2,-.6,{sk:k*.23});boto(ri*.24,z0+1);caragols(5,ri*.15,z0+1.6)}
 else if(ll=='turbina'||ll.startsWith('gir')){const n=ll=='turbina'?11:N;for(let i=0;i<n;i++)radi(PI/2+i/n*2*PI,ri*.2,ri*.95,n>8?1.6:2.6,n>8?3:4.2,z0+.8,z0-.3,.6,{sk:.42});boto(ri*.25,z0+1);caragols(5,ri*.16,z0+1.6)}
 else if(ll[0]=='d'){for(let i=0;i<N;i++)for(const k of[-1,1])radi(ang(i)+k*.10,ri*.2,ri*.95,1.5,1.3,z0+.7,z0-.3,.4);boto(ri*.24,z0+1.1);caragols(5,ri*.15,z0+1.7)}
 else{const g=N<=5?1:N<=7?.78:.5;for(let i=0;i<N;i++)radi(ang(i),ri*.16,ri*.95,(F.lw||4.3)*g,(F.lw2||3.1)*g*1.15,z0+.9,z0-.3,.5,{cin:N<=6});boto(ri*.24,z0+1);if(N<9)caragols(N==4?4:5,ri*.16,z0+1.6)}
 M.am=w*2;return M}

/* ---- Ombrejat ---- */
const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 t;layout(location=3)in vec4 q;uniform mat4 VP,M;out vec3 P,L,Nn;out vec2 T;flat out vec4 K;void main(){vec4 w=M*vec4(p,1.);P=w.xyz;L=p;Nn=mat3(M)*n;T=t;K=q;gl_Position=VP*w;}`;
const COMU=`
vec3 fons(vec2 s){float d=length((s-vec2(.5,.42))*vec2(1.,1.25));return mix(vec3(.175,.185,.205),vec3(.026,.029,.036),smoothstep(.0,.78,d));}
float cx(vec2 q,vec2 c,vec2 h,float w){vec2 d=abs(q-c)-h;return smoothstep(w,-w,d.x)*smoothstep(w,-w,d.y);}
// Estudi: sostre amb dues pantalles llargues, llum lateral i terra fosc. r = rugositat
vec3 env(vec3 r,float g){float w=mix(.035,.75,g);vec3 c=mix(vec3(.035,.036,.040),vec3(.30,.32,.36),smoothstep(-.35-g,.75+g,r.y));
 c+=vec3(.42,.45,.50)*exp(-pow((r.y-.10)/(.10+g*.35),2.))*(.55+.45*r.x*r.x);
 if(r.y>.0){vec2 q=r.xz/(r.y+.16);float f=smoothstep(.0,.22,r.y);c+=f*(vec3(3.1,3.15,3.25)*(cx(q,vec2(0.,1.02),vec2(2.7,.24),w)+cx(q,vec2(0.,-1.02),vec2(2.7,.24),w))+vec3(1.7,1.75,1.85)*cx(q,vec2(0.,0.),vec2(1.5,.30),w))*(1.-.45*g);}
 return c;}
vec3 to(vec3 c){c*=1.02;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(.4545));}`;
const FS=`#version 300 es
precision highp float;in vec3 P,L,Nn;in vec2 T;flat in vec4 K;out vec4 o;uniform sampler2D A,B;uniform vec3 cam,pint,neo;uniform vec4 arc;uniform float arR,acab,mir,pas,tx,esc;${COMU}
vec3 bony(vec3 N,vec3 V,float k){vec2 dx=dFdx(T),dy=dFdy(T);float h=texture(B,T).r,a=texture(B,T+dx).r-h,b=texture(B,T+dy).r-h;vec3 X=dFdx(P),Y=dFdy(P),R1=cross(Y,N),R2=cross(N,X);float D=dot(X,R1);vec3 g=sign(D)*(a*R1+b*R2);return normalize(abs(D)*N-k*g);}
void main(){int k=int(K.w+.5);vec3 V=normalize(cam-P),N=normalize(Nn);bool rev=dot(N,V)<0.;
 vec3 c;float al=1.;vec3 tc=vec3(1.),m=vec3(.6,1.,1.);
 if(k<4||k==7){tc=texture(A,T).rgb;m=texture(B,T).rgb;}
 bool vidre=k<4&&m.r<.3;
 if(k==0){vec2 a=L.xy-arc.xy,b=L.xy-arc.zw;if(min(length(a),length(b))<arR&&abs(L.z)>esc)discard;}
 if(k==2&&vidre)discard;
 if(pas<.5&&vidre)discard;if(pas>.5&&!vidre&&k!=8)discard;
 if(k<4&&rev&&!vidre){float s=.02+.03*max(0.,N.y);o=vec4(to(vec3(s)*vec3(1.,1.02,1.08)),1.);return;}
 if(rev)N=-N;
 float yy=P.y*mir;float oc=mix(.45,1.,smoothstep(.0,.55,yy))*mix(1.,.55,smoothstep(.1,-.9,N.y*mir));
 if(vidre||k==8){float nv=max(dot(N,V),0.);float f=.045+.955*pow(1.-nv,5.);vec3 R=reflect(-V,N);R.y*=mir;vec3 e=env(R,.0);bool cl=k==8&&K.r>.7;float t=cl?.10:k==8?(T.y>1.5?.10:.22):tc.r;vec3 tint=cl?vec3(.75,.8,.86):vec3(.012,.020,.022);if(t>.915&&k!=8){f=max(f,.42);tint=vec3(.05,.07,.09);}vec3 s=tint*t+e*f*.9;float aa=clamp(t+f*.85,0.,1.);o=vec4(to(s/max(aa,.05)),aa);return;}
 if(k<4)N=bony(N,V,.016);
 float nv=max(dot(N,V),0.001);vec3 R=reflect(-V,N),Rm=R,Nm=N;Rm.y*=mir;Nm.y*=mir;float F=.04+.96*pow(1.-nv,5.);
 vec3 irr=env(normalize(Nm+vec3(0.,.15,0.)),1.)*1.05+vec3(.07);
 vec3 kl=normalize(vec3(.45,.75,.48));float dl=max(dot(Nm,kl),0.);irr=irr*.60+vec3(.36,.35,.33)*dl*dl;
 float pt=k<4?m.g:(k==6?1.:0.);float ba=k>3&&k!=7&&T.y>1.5?T.x*T.x:1.;oc*=ba;float ao=(k<4&&pt>.5?m.b:1.)*oc;
 vec3 cp=vec3(0.),cq=vec3(0.);
 if(pt>.01){vec3 b=k==6?pint*K.rgb:pint;if(acab>1.5&&acab<2.5){vec3 b2=mix(pint.gbr,vec3(dot(pint,vec3(.33))),.35)+.03;b=mix(pint,b2,.55*pow(1.-nv,1.4));}
  vec3 d=b*irr;if(acab>.5&&acab<2.5){d=b*irr*.45+b*env(normalize(mix(Rm,Nm,.35)),.42)*1.05;}
  if(acab>2.5){cp=b*irr*.95+env(Rm,.75)*.035;}else cp=d+env(Rm,0.)*(F*.95+.012);cp*=mix(.62,1.,ao);}
 if(pt<.99){if(k<4||k==7){vec3 col=pow(tc,vec3(2.2));float g=m.b;if(g>.93&&k!=7){cq=col*(irr*.8+env(normalize(Rm+Nm*.25),.35)*.55)+env(Rm,.02)*(F+.02);}
   else cq=col*irr+env(Rm,mix(.9,.12,g))*mix(.02,1.,g*g*g)*(F+.02+.5*smoothstep(.75,.97,g));cq*=mix(.6,1.,oc);}
  else if(k==4){cq=K.rgb*irr*oc+env(Rm,.6)*(F+.01)*.45*oc;}
  else if(k==5){cq=K.rgb*(env(Rm,.16)*.86+irr*.14)*mix(.35,1.,oc)+env(Rm,.02)*F*.4;}
  else if(k==9){cq=K.rgb;}
  else cq=K.rgb*irr*oc+env(Rm,.05)*(F+.01)*oc;}
 c=mix(cq,cp,pt);
 c+=neo*(.55*smoothstep(.40,.0,yy)*(.35+.65*max(0.,-Nm.y+.45)));
 o=vec4(to(c),1.);}`;
const VF=`#version 300 es
layout(location=0)in vec3 p;uniform mat4 VP;out vec3 P;void main(){P=p;gl_Position=VP*vec4(p,1.);}`;
const FF=`#version 300 es
precision highp float;in vec3 P;out vec4 o;uniform vec2 mida,res;uniform vec3 neo,cam;uniform vec4 rx;uniform float rz;uniform sampler2D S;uniform vec3 so;${COMU}
float cq(vec2 p,vec2 b,float r,float s){vec2 q=abs(p)-b+r;return smoothstep(s,-s,length(max(q,0.))+min(max(q.x,q.y),0.)-r);}
void main(){vec2 q=P.xz;float d=length(q);float a=.80*cq(q,mida*.5-.10,.35,.16)+.42*cq(q,mida*.5+.06,.6,.55);for(int i=0;i<4;i++){vec2 w=vec2(i<2?rx.x:rx.y,(i%2==0?1.:-1.)*rz);a+=.5*cq(q-w,vec2(.17,.12),.05,.10);}if(so.z>.5){vec2 u=q/so.xy*.5+.5;a=all(lessThan(abs(u-.5),vec2(.5)))?texture(S,u).r:0.;}a=min(a,.95);
 vec3 f=fons(gl_FragCoord.xy/res);vec3 t=vec3(.165,.172,.188)*mix(1.5,.5,smoothstep(.0,5.5,d));
 vec3 V=normalize(cam-P);float fr=.04+.96*pow(1.-V.y,5.);
 t=mix(pow(t,vec3(1.)),f,smoothstep(2.6,7.5,d));t*=1.-a*.92;
 float bx=length(max(abs(q)-mida*.5+.25,0.));t+=neo*1.0*smoothstep(1.05,.0,bx)*(.3+.7*smoothstep(-.1,.3,bx));
 float re=clamp(.07+fr*.8,0.,.30)*smoothstep(4.6,2.2,d);o=vec4(to(t),1.-re);}`;
const F0=`#version 300 es
precision highp float;out vec4 o;uniform vec2 res;${COMU}
void main(){o=vec4(to(fons(gl_FragCoord.xy/res)),1.);}`;
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[i*4+j]+=b[i*4+k]*a[k*4+j];return o};
const VISTES={tot:[.70,.15,1],rodes:[1.05,.06,.78],fora:[2.42,.26,1],motor:[.40,.30,1],pint:[.85,.20,1],placa:[2.72,.17,.86],darrere:[2.5,.17,1],costat:[PI/2,.05,1],davant:[.02,.10,.9],dalt:[.75,.75,1.05]};

const V=function(cv,op={}){
 const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!op.desa});if(!gl)return null;
 const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())console.error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);const U={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;U[a]=gl.getUniformLocation(p,a)}return{p,U}};
 const A=prog(VS,FS),Fl=prog(VF,FF),Bg=prog(VF,F0);
 const vao=(d,k)=>{const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);const at=k==3?[[0,3,0]]:[[0,3,0],[1,3,12],[2,2,24],[3,4,32]];for(const[l,n,o]of at){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,k*4,o)}gl.bindVertexArray(null);return{v,b,n:d.length/k,mor(){gl.deleteBuffer(b);gl.deleteVertexArray(v)}}};
 const terra=vao(new Float32Array([-14,0,-14,14,0,-14,14,0,14,-14,0,-14,14,0,14,-14,0,14]),3),ple=vao(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3);
 const an=gl.getExtension('EXT_texture_filter_anisotropic'),tO=gl.createTexture(),tx=[0,1].map(()=>gl.createTexture()),esc=op.mida||(max(screen?.width||0,screen?.height||0)*(devicePixelRatio||1)<1400?.5:1),cA=document.createElement('canvas'),cM=document.createElement('canvas');cA.width=cA.height=cM.width=cM.height=Pell.N;const cm=esc<1?document.createElement('canvas'):null;if(cm)cm.width=cm.height=Pell.N*esc;
 const puja=(i,c)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tx[i]);if(cm){cm.getContext('2d').drawImage(c,0,0,cm.width,cm.height);c=cm}gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(an)gl.texParameteri(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8)};
 let car=null,f=null,B=null,Gl=null,R=null,k1='',k2='',k3='',ray=0,viu=true,cam={a:.70,e:.15,d:1},meta={...cam},gir=!op.quiet,brut=true;
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;if(calm)gir=false;
 // Motos, camions i màquines (vehicles.js): una sola malla, sense rodes a part ni textures
 function posaVe(c){let om=null;const D=typeof Detall!='undefined'&&Detall.te(c.m.id)?Detall.munta(c.m.id):null;const[l,w,h]=c.m.mm.map(v=>v/10),d=D?[]:VEH.malla(c.m.id),n=d.length/10,o=new Float32Array(n*12),K=[6,4,10,10,9,10];for(let i=0;i<n;i++){const s=i*10,q=i*12,p=v=>v**2.2;o[q]=d[s]/10;o[q+1]=d[s+2]/10;o[q+2]=d[s+1]/10;o[q+3]=d[s+3];o[q+4]=d[s+5];o[q+5]=d[s+4];o[q+8]=p(d[s+6]);o[q+9]=p(d[s+7]);o[q+10]=p(d[s+8]);o[q+11]=K[d[s+9]]}
  B?.mor();Gl?.mor();R?.mor();Gl=null;B=vao(D?D.dades:o,12);om=D?.ombra;if(om){gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tO);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,om.n,om.n,0,gl.RED,gl.UNSIGNED_BYTE,om.d);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b)}R={v:null,n:0,am:0,mor(){}};f={L:l,W:w,H:h,xf:l/2,xr:l/2,r:1,ra:0,om,F:{pas:0},w:()=>0,costat:()=>0};k1=c.m.id;k2=k3='';brut=true}
 function posa(c){car={...c,tun:{...c.tun}};if(c.m.ve){if(k1!=c.m.id)posaVe(c);const e=[c.m.id,car.placa,car.col].join();if(f.om&&e!=k3){k3=e;Detall.pinta(cA,cM,car);puja(0,cA);puja(1,cM)}brut=true;return}if(car.col=='#taxi')car.col='#23262c';const t=car.tun,a=[c.m.id,t.al,t.fa,t.es].join();
  if(a!=k1){k1=a;const q=munta(c.m,t);f=q.f;B?.mor();Gl?.mor();B=vao(q.M.dades(),12);Gl=q.G.T.length?vao(q.G.dades(),12):null}
  const b=[c.m.id,t.ll,t.fa].join();if(b!=k2){k2=b;R?.mor();const w=roda(c.m,t,f.F);R=vao(w.dades(),12);R.am=w.am}
  const e=[c.m.id,t.ba,t.vi,car.placa,t.ba?car.col:''].join();if(e!=k3){k3=e;Pell.pinta(cA,cM,car,f);puja(0,cA);puja(1,cM)}brut=true}
 function pinta(){if(!car||gl.isContextLost())return;const dpr=min(devicePixelRatio||1,2),W=max(2,Math.round(cv.clientWidth*dpr)),H=max(2,Math.round(cv.clientHeight*dpr));if(cv.width!=W||cv.height!=H){cv.width=W;cv.height=H}
  gl.viewport(0,0,W,H);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(Bg.p);gl.uniformMatrix4fv(Bg.U.VP,false,new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]));gl.uniform2f(Bg.U.res,W,H);gl.bindVertexArray(ple.v);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
  const l=f.L/100,w=f.W/50,h=f.H/100,as=W/H,fv=.36,am=abs(cos(cam.a))*w+abs(sin(cam.a))*l,D=max((am*(as<1.1?.50:.55))/(Math.tan(fv/2)*as),(h*.86+sin(cam.e)*l*.32)/Math.tan(fv/2),3)*cam.d+l*.22,y0=h*.42;
  const C=[cos(cam.a)*cos(cam.e)*D,y0+sin(cam.e)*D,sin(cam.a)*cos(cam.e)*D],ff=[-C[0]/D,(y0-C[1])/D,-C[2]/D],Lh=hypot(ff[0],ff[2]),s=[-ff[2]/Lh,0,ff[0]/Lh],u=[s[1]*ff[2]-s[2]*ff[1],s[2]*ff[0]-s[0]*ff[2],s[0]*ff[1]-s[1]*ff[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],t=1/Math.tan(fv/2),n=1,z=60;
  const VP=mul(new Float32Array([t/as,0,0,0,0,t,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0]),new Float32Array([s[0],u[0],-ff[0],0,s[1],u[1],-ff[1],0,s[2],u[2],-ff[2],0,-dt(s,C),-dt(u,C),dt(ff,C),1]));
  const tu=car.tun,neo=tu.ne?rgb(CATALEG.NEO[tu.ne]):[0,0,0],baix=[0,.032,.06][tu.su||0]*(f.F.pas>14?.4:1),r=f.r/100,xf=l/2-f.xf/100,xr=l/2-f.xr/100,zr=(f.w(f.xf)-f.costat(f.r,f.xf)+(f.F.fl||0)*.8)/100-.012+(tu.fa==2?.02:0),am2=R.am/100;
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tx[0]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tx[1]);
  const escena=mir=>{gl.useProgram(A.p);const U=A.U;gl.uniformMatrix4fv(U.VP,false,VP);gl.uniform3fv(U.cam,C);gl.uniform3fv(U.pint,rgb(car.col));gl.uniform3fv(U.neo,neo);gl.uniform1f(U.acab,tu.ac||0);gl.uniform1f(U.mir,mir);gl.uniform1i(U.A,0);gl.uniform1i(U.B,1);gl.uniform4f(U.arc,xf,r,xr,r);gl.uniform1f(U.arR,f.ra/100);gl.uniform1f(U.esc,f.W/100-.30);gl.uniform1f(U.pas,0);
   gl.bindVertexArray(R.v);for(const x of[xf,xr])for(const s of[1,-1]){gl.uniformMatrix4fv(U.M,false,new Float32Array([s,0,0,0,0,mir,0,0,0,0,s,0,x,r*mir,s*(zr-am2/2),1]));gl.drawArrays(gl.TRIANGLES,0,R.n)}
   const MM=new Float32Array([1,0,0,0,0,mir,0,0,0,0,1,0,0,-baix*mir,0,1]);gl.uniformMatrix4fv(U.M,false,MM);gl.bindVertexArray(B.v);gl.drawArrays(gl.TRIANGLES,0,B.n);
   gl.uniform1f(U.pas,1);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);gl.depthMask(false);gl.enable(gl.CULL_FACE);for(const c of mir>0?[gl.FRONT,gl.BACK]:[gl.BACK]){gl.cullFace(c);gl.bindVertexArray(B.v);gl.drawArrays(gl.TRIANGLES,0,B.n)}gl.disable(gl.CULL_FACE);if(Gl){gl.bindVertexArray(Gl.v);gl.drawArrays(gl.TRIANGLES,0,Gl.n)}gl.depthMask(true);gl.disable(gl.BLEND)};
  if(!op.pla){escena(-1);gl.clear(gl.DEPTH_BUFFER_BIT)}
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);gl.useProgram(Fl.p);const U=Fl.U;gl.uniformMatrix4fv(U.VP,false,VP);gl.uniform2f(U.mida,l,w);gl.uniform2f(U.res,W,H);gl.uniform3fv(U.neo,neo);gl.uniform3fv(U.cam,C);gl.uniform4f(U.rx,xf,xr,0,0);gl.uniform1f(U.rz,w/2-.12);gl.uniform1i(U.S,2);gl.uniform3f(U.so,f.om?.mx||1,f.om?.mz||1,f.om?1:0);gl.bindVertexArray(terra.v);gl.drawArrays(gl.TRIANGLES,0,6);gl.disable(gl.BLEND);
  escena(1);gl.bindVertexArray(null)}
 let ant=0;const dits=new Map();function bucle(t){if(!viu)return;ray=requestAnimationFrame(bucle);if(!cv.isConnected)return atura();const dt=min(.05,(t-ant)/1000);ant=t;if(gir&&!dits.size)meta.a+=dt*.28;let q=0;const k=calm?1:1-Math.exp(-9*dt);for(const e of['a','e','d']){const d=meta[e]-cam[e];if(abs(d)>1e-4){cam[e]+=d*k;q=1}}if(q||brut||abs(cv.clientWidth*min(devicePixelRatio||1,2)-cv.width)>1){brut=false;pinta()}}
 cv.style.touchAction='none';let d0=0;
 cv.onpointerdown=e=>{dits.set(e.pointerId,[e.clientX,e.clientY]);try{cv.setPointerCapture(e.pointerId)}catch{}gir=false;d0=0;e.stopPropagation()};
 cv.onpointermove=e=>{const o=dits.get(e.pointerId);if(!o)return;const x=e.clientX,y=e.clientY;if(dits.size==1){meta.a+=(x-o[0])*.011;meta.e=lim(meta.e+(y-o[1])*.006,.02,1.25)}dits.set(e.pointerId,[x,y]);if(dits.size==2){const[a,b]=[...dits.values()],d=hypot(a[0]-b[0],a[1]-b[1]);if(d0)meta.d=lim(meta.d*d0/d,.4,1.5);d0=d}};
 cv.onpointerup=cv.onpointercancel=e=>{dits.delete(e.pointerId);d0=0};cv.addEventListener('wheel',e=>{e.preventDefault();meta.d=lim(meta.d*(1+e.deltaY*.001),.4,1.5)},{passive:false});
 cv.tabIndex=0;cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[e.key];if(k){gir=false;meta.a+=k[0];meta.e=lim(meta.e+k[1],.02,1.25);e.preventDefault();e.stopPropagation()}});
 cv.addEventListener('webglcontextlost',()=>{if(!viu)return;viu=false;op.perdut?.()});
 function vista(k,salta){const v=VISTES[k]||VISTES.tot;gir=false;const q=Math.round((meta.a-v[0])/(2*PI))*2*PI;meta={a:v[0]+q,e:v[1],d:v[2]};if(salta)cam={...meta};brut=true}
 function atura(){if(!viu)return;viu=false;cancelAnimationFrame(ray);gl.getExtension('WEBGL_lose_context')?.loseContext()}
 if(!op.parat)ray=requestAnimationFrame(bucle);
 return{posa,vista,atura,pinta,cam:(a,e,d)=>{gir=false;cam=meta={a,e,d}}}};

/* Versió lleugera per al carrer: x endavant, y dreta, z amunt, en unitats del joc. 10 valors per vèrtex: posició, normal, color, material
   (0 pintura, 1 mat, 2 metall, 3 vidre, 4 far, 5 llum de darrere) */
function mallaJoc(m,tun,id,qui){id=id||m.id;if(m.ve)return VEH.malla(id);const F0=FORMA[id];if(!F0)return null;tun=tun||{};const mm=F0.mm?{...m,id,mm:F0.mm}:{...m,id},f=Carro.forma(mm),F=f.F,M=Carro.Malla(),X=x=>f.L/2-x,P=(p,s,o=0)=>[X(p[0]),p[1]+o,p[2]*s],C=(h,k)=>[...hx(h),k,.45],
 PA=[1,1,1,0,.35],NE=C('#17181a',1),PL=C(F.bmc||(F.bm==2?'#3a3d41':'#2a2c30'),1),VI=C(tun.vi==2?'#5b7f9e':tun.vi?'#0c1116':'#1d2a36',3),ME=C('#c3c8cc',2);
 const U=[0,.12,.26,.40,.54,.7,.85,1,1.14,1.28,1.42,1.58,1.72,1.86,2,2.15,2.3,2.46,2.6,2.74,2.88,3],n=U.length-1,ob=f.obert;
 const cinta=(k,g,Q,gi)=>{for(let j=0;j<k;j++)for(let i=0;i<n;i++){const q=[g(U[i],j/k),g(U[i+1],j/k),g(U[i+1],(j+1)/k),g(U[i],(j+1)/k)].map(p=>M.v(p,null,Q(i,j)));gi?M.q(...q):M.q(q[3],q[2],q[1],q[0])}};
 for(const s of[1,-1]){const gi=s>0;
  const V=[0,.36,.66,.88,1];cinta(4,(u,v)=>P(f.paret(u,V[Math.round(v*4)]),s),(i,j)=>j==0&&F.bm&&(U[i+1]<.95||U[i]>2.1)?PL:PA,!gi);
  cinta(3,(u,q)=>P(f.tapa(u,[0,.16,.5,1][Math.round(q*3)]),s),()=>PA,!gi);
  if(!ob){// cabina: columnes de vidre i muntants
   const ux=(x,h)=>{let a=0,b=3;for(let i=0;i<18;i++){const k=(a+b)/2;f.cab(k,h)[0]<x?a=k:b=k}return a},cp=F.cp||[24,20],A=F.a||[f.gf+38,f.rf+16],Z=F.z,K=[[0,0,1],[.25,.25,1],[.5,.5,1]],e=(x0,x1,g)=>K.push([ux(x0,.06),ux(x1,.9),g]);
   e(A[0]-9,A[1]-9,0);e(A[0],A[1],1);let ceg=0;for(const[x,w,i=0]of F.p||[]){e(x-w/2,x-w/2+i,2);e(x+w/2,x+w/2+i,F.cega?0:1);ceg=F.cega}if(!ceg)e(Z[0],Z[1],0);
   const S=(x,h)=>{let a=0,b=3;const L=f.SC;for(let i=0;i<16;i++){const k=(a+b)/2;L.s(k)<x?a=k:b=k}return a};K.push([S(f.cabS(Z[0],.06)+cp[0]),S(f.cabS(Z[1],.9)+cp[1]),1]);K.push([2.75,2.75,1],[3,3,1]);
   const bnd=[0,.07,.91,1];for(let i=0;i<K.length-1;i++)for(let j=0;j<3;j++){const g=K[i][2],a=h=>lerp(K[i][0],K[i+1]?.[0]??0,0)*(1-h)+K[i][1]*h,b=h=>K[i+1][0]*(1-h)+K[i+1][1]*h,Q=j!=1?PA:g==1?VI:g==2?NE:PA,q=[f.cab(a(bnd[j]),bnd[j]),f.cab(b(bnd[j]),bnd[j]),f.cab(b(bnd[j+1]),bnd[j+1]),f.cab(a(bnd[j+1]),bnd[j+1])].map(p=>M.v(P(p,s),null,Q));gi?M.q(q[3],q[2],q[1],q[0]):M.q(...q)}
   const RO=F.sn?C(F.sn,1):PA;cinta(2,(u,q)=>P(f.sostre(u,[0,.35,1][Math.round(q*2)]),s),()=>RO,!gi)}
  // Peces: fars, pilots, graelles i matrícules
  const pt=(d,y,o,rear)=>{const S0=rear?f.SP.l-d:d,p=f.aS(max(.01,S0),y),r2=f.aS(max(.01,S0)+(rear?-1:1),y),dx=r2[0]-p[0],dz=r2[2]-p[2],l=hypot(dx,dz)||1,g=rear?-1:1;return[X(p[0]-dz/l*o*g),p[1]+.4,s*(p[2]+dx/l*o*g)]};
  const peça=(Pp,Q,rear,o)=>{const c=Pp.reduce((a,q)=>[a[0]+q[0]/Pp.length,a[1]+q[1]/Pp.length],[0,0]),ce=pt(...c,o,rear),i0=M.v(ce,null,Q),I=[];for(let i=0;i<Pp.length;i++){const a=Pp[i],b=Pp[(i+1)%Pp.length],k=abs(a[0]-b[0])>16?2:1;for(let j=0;j<k;j++)I.push(M.v(pt(lerp(a[0],b[0],j/k),lerp(a[1],b[1],j/k),o,rear),null,Q))}for(let i=0;i<I.length;i++)M.t(i0,I[i],I[(i+1)%I.length])};
  const FA=C('#f3f6f8',4),TR=C('#c21a12',5),AM=C('#e07f14',1);
  for(const[str,rear]of[[F.fr,0],[F.re,1]])for(const it of(str||'').split(';')){const[k,...a]=it.trim().split(/\s+/),Pp=a.filter(q=>q.includes(',')).map(q=>q.split(',').map(Number)),R=+(a.find(q=>/^[\d.]+$/.test(q))||5);const Q={L:FA,l:FA,O:FA,R:TR,Q:TR,q:AM,A:AM,D:NE,I:NE,S:NE,V:ME,C:0,K:NE,X:0}[k];if(!Q||!Pp.length)continue;
   const o={L:1.7,l:1.7,O:2.4,R:1.7,Q:2.4,A:2.1,q:2.4,K:2.2,V:1.4}[k]||1.200;if(Pp.length>2)peça(Pp.map(([x,y])=>[max(0,x),y]),Q,rear,o);else if(k=='K'){const[w,h]=a.slice(1).map(Number),[x,y]=Pp[0];peça([[x,y-h/2],[x+w,y-h/2],[x+w,y+h/2],[x,y+h/2]],Q,rear,o)}else peça([0,1,2,3,4,5].map(i=>[Pp[0][0]+cos(i*PI/3)*R,Pp[0][1]+sin(i*PI/3)*R]),Q,rear,o)}
  for(const it of(F.li||'').split(';')){const[k,...a]=it.trim().split(/\s+/);if(!'DXSLl'.includes(k||'?'))continue;const Pp=a.filter(q=>q.includes(',')).map(q=>q.split(',').map(Number)),Q=k=='L'||k=='l'?FA:NE,I=Pp.map(([x,z])=>M.v([X(x),f.tapaY(x,z)+1.300,s*z],null,Q));for(let i=1;i<I.length-1;i++)M.t(I[0],I[i],I[i+1])}
  // Rodes: pas de roda, goma i llanta
  const r=f.r,zc=x=>f.w(x)-f.costat(r,x)+(F.fl||0)*.8,disc=(x,z,R,Q,N=12,y0=-99)=>{const c=M.v([X(x),r,s*z],null,Q),I=[];for(let i=0;i<N;i++){const a=i/N*2*PI;I.push(M.v([X(x)+cos(a)*R,max(y0,r+sin(a)*R),s*z],null,Q))}for(let i=0;i<N;i++)M.t(c,I[i],I[(i+1)%N])};
  for(const x of[f.xf,f.xr]){const z=zc(x);disc(x,z+.5,f.ra+(F.arc||0),NE,14,f.sill(x));disc(x,z+1.200,r,C('#1d1e20',1),14);disc(x,z+2,r*(F.ri||.64),ME,10);disc(x,z+2.500,r*.2,C('#5d6266',2),6);
   M.graella(12,1,(a,b)=>{const t=a*2*PI;return[[X(x)+cos(t)*r,r+sin(t)*r,s*(z+1.200-b*20)],null]},C('#1d1e20',1))}
  // Retrovisor
  {const xx=F.a?F.a[0]+7:f.gf+38,k=F.mk||1;caixa(X(xx),f.s(xx)+9,s*(f.w(xx)-f.costat(f.s(xx),xx)+8.5*k),6*k,5.5*k,9*k,F.bm&&m.cv<100?NE:PA)}}
 function caixa(x,y,z,a,b,c,Q,t=.75){const p=(i,j,k)=>M.v([x+(i?a:-a)*(j?t:1),y+(j?b:-b),z+(k?c:-c)*(j?t:1)],null,Q);for(const w of[[[0,1,0],[1,1,0],[1,1,1],[0,1,1]],[[0,0,0],[1,0,0],[1,1,0],[0,1,0]],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],[[1,0,0],[1,0,1],[1,1,1],[1,1,0]],[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]])M.q(...w.map(q=>p(...q)))}
 const tira=(a,b,z0,z1,Q,g,o=1.600)=>{const N=5,Kz=abs(z1-z0)>40?6:abs(z1-z0)>16?2:1;M.graella(N,Kz,(t,k)=>{const x=lerp(a,b,t),z=lerp(z0,z1,k);return[[X(x),g(x,abs(z))+o,z],null]},Q)};
 if(ob){const[a,b,w]=F.ob;tira(a,b,-w,w,C('#17181b',1),(x,z)=>f.tapaY(x,z),1.2);const y=f.c(b);for(const s of[-1,1]){caixa(X(lerp(a,b,.6)),y-2,s*w*.48,16,9,w*.36,C(F.cu||'#4a4d52',1),.9);caixa(X(lerp(a,b,.78)),y+8,s*w*.48,6,12,w*.34,C(F.cu||'#4a4d52',1),.8)}
  const[bx,tx,ht,wz]=F.pb,y0=f.tapaY(bx,0);const vo=[];M.graella(6,1,(t,k)=>{const q=t*2-1,cr=14*q*q*q*q+5*q*q;return[[X(lerp(bx,tx,k)+cr),lerp(y0-3*q*q-1,ht-1.5*q*q,k),q*wz*lerp(1,.8,k)],null]},VI);caixa(X(tx+6),ht,0,2.5,1.300,wz*.8,F.pbn?NE:PA,1);if(F.caparra)caixa(X(b+10),y+3,0,16,5,w*.95,C(F.caparra,1),.8)}
 const g=x=>x<f.gf-2||x>f.gr+2?null:0,dl=ob?[[8,F.ob[0]-14],[F.ob[1]+22,f.L-8]]:[[8,f.gf-4],[f.gr+4,f.L-6]],hy=(x,z)=>f.hr(x)-.4*(z/f.rw)**2;
 const F2=C(F.vin||'#f5f2e8',1);
 if(tun.ba==1)for(const s of[1,-1]){for(const[a,b]of dl)if(b-a>14)tira(a,b,s*7,s*24,F2,f.tapaY);if(!ob)tira(f.rf+6,f.rr-6,s*7,s*24,F2,hy)}
 if(tun.ba==3)for(const[h,k]of[['#d9331a',1],['#ff8a1f',.7],['#ffd84a',.42]])tira(8,8+f.gf*.62*k,-f.W*.66,f.W*.66,C(h,1),f.tapaY,1.5-k*.5);
 if(tun.ba==4){tira(8,f.xf+4,-f.W*.72,f.W*.72,C('#1450b4',1),f.tapaY);tira(f.xf+8,f.xf+20,-f.W*.72,f.W*.72,C('#f0b51f',1),f.tapaY)}
 if(F.caixa){const[a,b]=F.caixa;tira(a+4,b-6,-(f.W-13),f.W-13,C('#1b1c1f',1),(x,z)=>f.c(x),1.500)}
 if(F.roda)caixa(X(f.L)-6,F.roda,0,9,27,27,NE,.9);
 if(F.pres){const[x,w,h,l]=F.pres;caixa(X(x),f.c(x)+h*.4,0,l/2,h*.6,w/2,PA,.75)}
 const al=tun.al||F.ale||0,hatch=f.gr>f.L-55;if(al||F.cosw){const h=(al==1?1.500:al==2?11:18)+(hatch&&al==2?-6:0),x=hatch?f.rr-2:f.L-16,y=hatch?f.hr(f.rr-8):f.tl,w=(hatch?f.rw:f.w(f.L-22))*.92;caixa(X(x),y+(F.cosw?8:h),0,12,1.500,w,PA,1);if(h>8||F.cosw)for(const s of[-.55,.55])caixa(X(x),y+h/2,s*w,5,h/2,2.500,PA,.9)}
 // Taxi, policia i ambulància
 const lat=(a,b,y0,y1,Q)=>{for(const s of[1,-1])M.graella(6,y1-y0>14?4:1,(t,k)=>{const x=lerp(a,b,t),y=lerp(y0,y1,k);return[[X(x),y,s*(f.w(x)-f.costat(y,x)+1.800)],null]},Q)};
 if(id=='taxi'){const G=C('#f2c012',1);lat(152,320,30,f.s(230)-9,G);caixa(X(lerp(f.rf,f.rr,.4)),f.H+5,0,7,5,26,C('#e9f7dc',1),.85);caixa(X(lerp(f.rf,f.rr,.4)-6),f.H+5,0,2,3,18,C('#2f9b45',1),1)}
 if(id=='poli'){const[a,b]={mun:['#1c4fa0','#f4bf1c'],mos:['#14305f','#c4262e'],gc:['#1f5a2b','#2f7d3b']}[qui]||['#1c4fa0','#f4bf1c'],A=C(a,1),B=C(b,1);lat(f.xf+f.ra+2,f.xr-f.ra-2,50,72,A);lat(f.xf+f.ra+2,f.xr-f.ra-2,44,49,B);tira(12,f.gf-10,-f.W*.62,f.W*.62,A,f.tapaY);tira(f.gr+3,f.L-5,-f.W*.62,f.W*.62,A,f.tapaY);tira(lerp(f.rf,f.rr,.62),lerp(f.rf,f.rr,.74),-f.rw*.86,f.rw*.86,A,hy);tira(lerp(f.rf,f.rr,.78),lerp(f.rf,f.rr,.84),-f.rw*.86,f.rw*.86,B,hy);caixa(X(lerp(f.rf,f.rr,.34)),f.H+1,0,9,2,f.rw*.8,C('#24272b',1),.95)}
 if(id=='amb'){const O=C('#e8671c',1),G=C('#f3d21b',1),B2=C('#1f56b8',1);lat(66,470,60,73,O);lat(66,470,75,81,G);const x0=330;for(let i=0;i<3;i++){const a=i*PI/3,e=(l,w)=>M.v([X(x0+cos(a)*l-sin(a)*w),f.H+.6+i*.1,sin(a)*l+cos(a)*w],null,B2);M.q(e(-34,-8),e(34,-8),e(34,8),e(-34,8))}tira(190,200,-f.rw*.9,f.rw*.9,O,hy);tira(456,466,-f.rw*.9,f.rw*.9,O,hy);caixa(X(178),f.H+3,0,8,4,f.rw*.78,C('#2b62d8',1),.9);tira(20,f.gf-14,-f.W*.6,f.W*.6,O,f.tapaY)}
 const d=M.dades(.4),n2=d.length/12,o=new Float32Array(n2*10),sx=m.L/f.L*100,sy=m.W/(2*f.W)*100,sz=(sx*.55+sy*.45);m.H=f.H/100*sz-(tun.su||0)*.28;
 for(let i=0;i<n2;i++){const a=i*12,b=i*10;o[b]=d[a]*sx;o[b+1]=d[a+2]*sy;o[b+2]=max(.05,d[a+1]*sz-(d[a+1]*sz>6.2?(tun.su||0)*.35:0));let nx=d[a+3]/sx,ny=d[a+5]/sy,nz=d[a+4]/sz;const l=hypot(nx,ny,nz)||1;o[b+3]=nx/l;o[b+4]=ny/l;o[b+5]=nz/l;for(let j=6;j<10;j++)o[b+j]=d[a+j+2]}
 return o}
const hx=h=>{const n=parseInt(h.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};

/* Dibuix pla des de dalt a partir de la mateixa malla, amb llum neutra: per als llistats i per quan no hi ha 3D */
const SPR=new Map(),vell=CATALEG.sprite;
CATALEG.sprite=(id,T,col,tun)=>{tun=tun||{};const k=[id,col,tun.al,tun.ba,tun.ll,tun.vi,tun.fa,tun.su].join();if(SPR.has(k))return SPR.get(k);let a=null;try{a=mallaJoc(T,tun,id)}catch(e){console.warn(e)}if(!a)return vell(id,T,col,tun);if(SPR.size>200)SPR.delete(SPR.keys().next().value);
 const s=5,n=2,K=s*n,W=Math.round((T.L+10)*s)*n,H=Math.round((T.W+10)*s)*n,Z=new Float32Array(W*H).fill(-1e9),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),I=g.createImageData(W,H),D=I.data,pc=hx(col&&col[0]=='#'&&col.length==7?col:'#8f9aa6');
 for(let i=0;i<a.length;i+=30){const X=[0,10,20].map(j=>a[i+j]*K+W/2),Y=[0,10,20].map(j=>a[i+j+1]*K+H/2),ar=(X[1]-X[0])*(Y[2]-Y[0])-(Y[1]-Y[0])*(X[2]-X[0]);if(abs(ar)<.01)continue;const m=a[i+9],y1=min(H-1,max(...Y)),x1=min(W-1,max(...X)),x0=max(0,Math.ceil(min(...X)));
  for(let y=max(0,Math.ceil(min(...Y)));y<=y1;y++)for(let x=x0;x<=x1;x++){const u=((X[1]-x)*(Y[2]-y)-(Y[1]-y)*(X[2]-x))/ar,v=((X[2]-x)*(Y[0]-y)-(Y[2]-y)*(X[0]-x))/ar,t=1-u-v;if(u<0||v<0||t<0)continue;const z=a[i+2]*u+a[i+12]*v+a[i+22]*t,o=y*W+x;if(z<=Z[o])continue;Z[o]=z;const nz=abs(a[i+5]*u+a[i+15]*v+a[i+25]*t),e=.42+.62*nz*nz,b=m==0?max(0,nz-.93)*2.2:m==3?max(0,nz-.6)*.45:0;for(let j=0;j<3;j++)D[o*4+j]=255*min(1,a[i+6+j]*(m==0?pc[j]:1)*e+b);D[o*4+3]=255}}
 g.putImageData(I,0,0);const r=document.createElement('canvas');r.width=W/n;r.height=H/n;const q=r.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,0,0,r.width,r.height);SPR.set(k,r);return r};
V.mallaJoc=mallaJoc;V.munta=munta;V.roda=roda;return V})();

export { CATALEG, Visor3D, Pell, Carro };
