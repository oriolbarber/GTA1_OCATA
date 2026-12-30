/* Missions: feines que encarrega el Número ocult per telèfon (telefon.js decideix quan truca) o que es donen en un lloc concret del poble (els festivals).
   Aquest fitxer porta el motor i la llista de missions. index.html li passa el que necessita (K) i el crida a pas(), atrapat() i als menús.

   Per afegir una missió nova n'hi ha prou amb una entrada a LLISTA:
     nom       com surt al menú i als avisos
     crea(n)   n = vegades que ja s'ha fet. Retorna {fases, paga, plus}. Ha de ser només dades: es desa amb la partida
               fases: es fan una darrere l'altra. Cada una és {k, punts:[{x,y,n}]}, i els punts d'una fase es poden fer en qualsevol ordre
               paga: euros en acabar. plus: euros de més si la policia no t'ha buscat mai durant la missió
     text(m)   el que diu el telèfon abans d'acceptar
     objectiu(m,z)  la línia de dalt de la pantalla; z és el punt cap on va la ruta
     fet(m,f,p)     l'avís en completar un punt
     multa     euros de més per cada cosa que portes si t'atrapen (0: la missió continua encara que t'atrapin)
     porta(m)  quantes coses il·legals portes ara. A peu es veuen com a bosses de mà
     cau       si és cert, en saltar una tanca et cau tot el que portes: els punts de la primera fase ja fets tornen a quedar pendents allà on ha caigut
     accepta(m) si hi és, es crida en acceptar-la: si torna false, no comença
     atrapat(m) si hi és, què passa si t'atrapen: {multa, txt}, o null si res
     lloc      si hi és, la missió només es dona allà i no per telèfon
     camio     color del camió, si es fa amb camió: el punt de la fase 'camio' és on és aparcat, i les fases 'carrega' i 'descarrega'
               es completen quan hi estàs aturat uns segons amb el camió. La posició del camió es desa a m.cam
     pas(m,dt) si hi és, porta ella mateixa el fil de la missió (quan passa de fase i quan s'acaba) en lloc de fer-ho els cercles
     cotxe     si és cert, es tracta de robar un cotxe concret i portar-lo a lloc: la fase 'luxe' és on és aparcat i la fase 'entrega', on va.
               crea() hi ha d'afegir cot:{t: model} i temps: segons que hi ha des que s'hi puja. Es cobra segons com arriba (vegeu "El cotxe robat per encàrrec")
     fase(m)   si hi és, diu quin punt s'ensenya ara ({k, punts}) en lloc del de la fase en marxa
     plega(m)  si hi és, es crida quan la missió es deixa a mitges
     plusCamio el plus es cobra si el camió arriba sencer, i no per discreció
   Un tipus de punt nou (k) necessita un aspecte a PUNT i una icona a PIC, a index.html.
   La missió en marxa és a S.mis.ara i la ruta la posa guiaMissio(). */
function Missions(K){
'use strict';
const{P,G,ZONES,ARES,euros,avis,nota}=K,{random,floor,ceil,abs,hypot,round,min,max,cos,sin,atan2,PI}=Math,tria=a=>a[floor(random()*a.length)],lluny=(a,b)=>hypot(a.x-b.x,a.y-b.y);

/* ---------- On passen les coses ---------- */
// El punt és arran de vorera i el que s'hi veu (bx,by), a la vorera
// Als carrers estrets de debò, amb la façana gairebé a la calçada, tot va una mica més endins
const aLaVorera=(e,t,s)=>arran(e,t,s,12,18,13,9)||arran(e,t,s,15,14,1,2);
function arran(e,t,s,dins,rc,fora,rf){const p=K.punt(e,t),d=e.hw-dins,o=e.hw+fora,q={x:round(p.x-p.dy*d*s),y:round(p.y+p.dx*d*s),bx:round(p.x-p.dy*o*s),by:round(p.y+p.dx*o*s),n:e.n||'un camí'};return K.topa(q.x,q.y,rc)||K.topa(q.bx,q.by,rf)?null:q}
const CARRERS=ARES.filter(e=>K.circulable(e)&&e.n&&e.cl!='p'&&e.L>220);
// Un carrer a l'atzar entre dues distàncies de l'últim punt, lluny dels altres i on s'hi pot arribar
function puntAtzar(de,a,b,altres=[]){let m=null;for(let i=0;i<500;i++){const e=tria(CARRERS),q=aLaVorera(e,60+random()*(e.L-120),random()<.5?1:-1);if(!q||altres.some(o=>o.n==q.n||lluny(o,q)<900)||ZONES.some(z=>lluny(z,q)<170))continue;const d=lluny(de,q);if((d<a||d>b)&&i<350||!K.arriba(q))continue;m=q;break}return m}
// Un punt vora un lloc concret, en un carrer on es pugui aturar
// (si es diu quin carrer ha de ser, el tros d'aquest carrer que sigui més a prop)
function puntVora(x,y,n,carrer){const ok=e=>K.circulable(e)&&(!carrer||carrer.test(e.n)),v=K.viaProp(x,y,1500,ok)||K.viaProp(x,y,1500,K.circulable);if(!v)return null;for(let k=0;k<40;k++){const t=v.t+(k%2?-1:1)*floor(k/4)*22,s=k%4<2?1:-1;if(t<40||t>v.e.L-40)continue;const q=aLaVorera(v.e,t,s);if(q&&!ZONES.some(z=>lluny(z,q)<120))return{...q,n:n||q.n}}return null}
// L'entrega dels paquets, situada per latitud i longitud perquè segueixi al seu lloc si canvia el mapa
const LLIURA=()=>puntVora(...K.geo(2.321573,41.481018),'el carrer Mestres Villà',/Mestres Vill/);

/* ---------- Festivals ---------- */
// Nom del festival i de qui dona la feina. Els noms de debò surten també a la versió pública
const NOMS={punk:['OcataPunk','Cal Àngel'],dub:['OcataDub','Associació Voramar']};
// on: qui dona la feina · fi: on es descarrega · mou: uns metres enllà, perquè la ruta hi arribi pel costat del passeig sense mur · esc: l'escenari respecte d'allà, cap on mira, fondària i amplada · public: davant de l'escenari, des d'on i fins on, mitja amplada i quanta gent · dens: separació entre la gent a primera fila, quant més al fons, i com s'acumulen al davant · pogo: centre i radi d'on s'empenyen més · nutri: per on passeja El Nutri amb el carro (endavant, i de quin costat a quin altre) · Posicions en longitud i latitud
const FESTIVALS={
 punk:{on:[2.3276894,41.4814471],carrer:/Puerto Rico/,fi:[2.3320211,41.4826862],lloc:"l'avinguda Maresme",aon:'a '+NOMS.punk[1],esc:[206,-42,PI-.28,76,150],public:[50,196,96,380],dens:[5.1,3.1,1.5],pogo:[96,0,38],nutri:[142,-60,30],barres:[[106,101,-PI/2],[262,46,PI]],col:'#c2185b',roba:'#1b1b1f',cab:'#d81e8a',
  crida:'Muntem un festival de punk i no tenim ni un altaveu a lloc.',gent:['#16161a','#16161a','#7a1420','#2b2f38','#4a4f2a'],cabells:['#d81e8a','#35c04a','#111111','#2f7dff','#c79a4b']},
 dub:{on:[2.3217583,41.4810864],carrer:/Mestres Vill/,fi:[2.3196629,41.478568],mou:[-75,0],lloc:'la platja',aon:"a l'"+NOMS.dub[1],esc:[75,206,-PI/2,72,188],public:[46,232,165,420],dens:[8,2.1,1.35],nutri:[148,-92,92],torres:[[6,-67,0],[6,67,0],[14,-132,.42],[14,132,-.42]],barres:[[118,212,-PI/2],[118,-212,PI/2]],col:'#1f8a4c',roba:'#e0a81f',cab:'#1a1310',
  crida:'Portem el dub a la platja i ens falta tot l\'equip de so.',gent:['#1f8a4c','#e0b020','#b3261e','#f1ead8','#3f74b5'],cabells:['#1a1310','#2a1c14','#6a4526','#111111','#c79a4b']}};
// El punt de la vorera del carrer que és més a prop de la porta
function porta1(x,y,carrer){let m=null,b=400;for(const e of ARES)if(carrer.test(e.n)&&K.circulable(e))for(let t=45;t<e.L-45;t+=11){const p=K.punt(e,t);if(lluny(p,{x,y})<b+60)for(const s of[1,-1]){const q=aLaVorera(e,t,s),d=q?hypot(q.bx-x,q.by-y):b;if(d<b){b=d;m=q}}}return m}
for(const k in FESTIVALS){const f=FESTIVALS[k],[x,y]=K.geo(...f.fi).map((v,i)=>v+(f.mou?.[i]||0)),[a,b,c,d,w]=f.esc,[u0,u1,am,N]=f.public;Object.assign(f,{id:k,nom:NOMS[k][0],qui:NOMS[k][1],x:round(x),y:round(y),r:62,n:f.lloc});f.esc={x:x+a,y:y+b,a:c,w,d};
 // El públic, sempre al mateix lloc i més atapeït a primera fila. e: quant es belluga cadascú (0-1)
 let l=7+k.length*31;const r=()=>{let t=l=l+0x6D2B79F5|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296},al=(u,v)=>[f.esc.x+cos(c)*u-sin(c)*v,f.esc.y+sin(c)*u+cos(c)*v],qui=(u,v,i,x)=>{const[x0,y0]=al(u,v);return{x:x0,y:y0,x0,y0,n:(i*.618+.13)%1,u,v0:v,a:c+PI+(r()-.5)*.5,v:0,ph:i,roba:f.gent[i%5],pell:['#f0c9a4','#c98f62','#8a5a3a','#e5b48c'][i%4],cab:f.cabells[i*3%5],...x}},pu=[],R=f.pogo,[s0,s1,es]=f.dens||[8.4,2.4,1.35];f.torres=f.torres||[];
 // Barres de bar: el taulell mira cap a +x de la barra. botes: les taules de davant · parro: qui serveix, qui demana i qui hi fa petar la xerrada
 const lb=(b,x,y)=>[b[0]+cos(b[2])*x-sin(b[2])*y,b[1]+sin(b[2])*x+cos(b[2])*y],enb=(b,u,v)=>{const x=u-b[0],y=v-b[1];return[x*cos(b[2])+y*sin(b[2]),y*cos(b[2])-x*sin(b[2])]},bs=f.barres;f.parro=[];const hi=(b,x,y,g,mv)=>{const[u,v]=lb(b,x,y),i=f.parro.length,q=qui(u,v,i*3+1,{a:c+b[2]+g,mv});if(mv==3)q.roba='#f4efe4';if(!K.topa(q.x,q.y,4))f.parro.push(q)};
 f.bars=bs.map(b=>{for(const y of[-27,-1,27])hi(b,3,y,0,3);[-35,-22,-13,4,12,34].forEach((y,i)=>hi(b,18.5+i%2,y,PI+(i%3-1)*.3,i%3));hi(b,28,-18,2.6,2);hi(b,28,8,-2.7,1);const botes=[];for(const y of[-30,30]){const[x1,y1]=al(...lb(b,43,y));if(K.topa(x1,y1,6))continue;botes.push({x:x1,y:y1,a:y});for(let i=0;i<3;i++){const g=i*2.1+y;hi(b,43+cos(g)*9.5,y+sin(g)*9.5,g+PI,1+i%2)}}return{u:b[0],v:b[1],a:b[2],botes}});
 const cos_=(u,v,a,d,w)=>{const[x,y]=al(u,v);return{x,y,a:c+a,d,w}};
 // El que atura cotxes i gent, a més de l'escenari
 f.cossos=[...bs.map(b=>cos_(...lb(b,-4,0),b[2],38,92)),...f.torres.slice(2).map(b=>cos_(...lb(b,-1,0),b[2],60,56)),...(k=='punk'?[cos_(46,0,0,3,148)]:[]),...f.bars.flatMap(b=>b.botes.map(o=>({...o,a:0,d:7,w:7})))];
 const NU=f.nutri,[nx0,ny0]=al(NU[0],0);f.nutri={x:nx0,y:ny0,a:c+PI/2,n:.97,vias:[al(NU[0],NU[1]),al(NU[0],NU[2])],i:1,cx:nx0,cy:ny0,ca:c+PI/2,desc:0,empeny:1};
 const lliure=(u,v)=>!(abs(u-NU[0])<12&&v>NU[1]-30&&v<NU[2]+30)&&!bs.some(b=>{const[x,y]=enb(b,u,v);return x<33&&abs(y)<56||x<56&&abs(abs(y)-30)<14})&&!f.torres.some(b=>{const[x,y]=enb(b,u,v);return x<40&&abs(y)<36});
 for(let i=0;i<20000&&pu.length<N;i++){const t=r()**es,g=r()*2-1,u=u0+(u1-u0)*t*(1-.3*g*g),v=g*am*(1-.2*t);if(pu.some(o=>hypot(o.u-u,o.v0-v)<s0+t*s1))continue;const q=al(u,v);if(lliure(u,v)&&!K.topa(...q,7)&&!K.enTanca(...q))pu.push(qui(u,v,pu.length))}
 if(R)for(const o of pu)o.e=max(0,1-hypot(o.u-R[0],o.v0-R[1])/R[2]/1.5);f.public=pu;f.zonaBall=[d/2,u1+14,am+14];for(const o of pu)o.a0=o.a;
 // Qui toca: a l'escenari del punk, veu, guitarra, baix i bateria; al dub, qui punxa i qui agafa el micro
 f.grup=(k=='punk'?[[24,0,'veu'],[12,-36,'guitarra'],[12,36,'baix'],[-15,0,'bateria']]:[[0,0,'dj'],[2,-21,'veu']]).map(([u,v,que],i)=>qui(u,v,i,{a:c,que,roba:f.gent[(i+1)%5],cab:f.cabells[i]}));
 // Qui treballa a l'escenari a mig muntar i diu on s'ha de demanar la feina
 const[ix,iy]=al(d/2+38,-w*.2),[jx,jy]=al(d/2+19,-w*.2);f.info={id:'info_'+k,k:'obra',fest:k,n:NOMS[k][0],x:round(ix),y:round(iy),r:40,col:f.col,qui:{x:jx,y:jy,a:c,v:0,ph:0,roba:'#e8702a',pell:'#c98f62',cab:'#f0c419'}};
 // Qui dona la feina, davant de la porta
 const q=porta1(...K.geo(...f.on),f.carrer);if(q)ZONES.push(f.zona={...q,n:f.qui,bx:0,id:'fest_'+k,k:'feina',fest:k,col:f.col,r:42,qui:{x:q.bx,y:q.by,a:atan2(q.y-q.by,q.x-q.bx),v:0,ph:0,roba:f.roba,pell:'#e0ac7e',cab:f.cab}})}
// On es carrega: a les entrades i sortides del poble, arran de la vora del mapa
const VORES=[];for(const e of ARES)if(K.circulable(e)&&!e.o&&e.hw>=26&&e.L>440&&e.cl!='p')for(const s of[0,1]){const p=e.pts.at(s?-1:0);if(min(p[0],p[1],K.WW-p[0],K.WH-p[1])>40)continue;for(const d of[1,-1]){const q=arran(e,s?e.L-330:330,d,15,14,8,6);if(q){VORES.push(q);break}}}
const puntCarrega=de=>{const l=VORES.filter(q=>K.arriba(q)).sort((a,b)=>lluny(a,de)-lluny(b,de)),v=l.filter(q=>lluny(q,de)>5000&&lluny(q,de)<16000);const q=tria(v.length?v:l.slice(0,3));return q&&{...q}};
// El camió espera arran de vorera, en un carrer ample, mirant cap on es circula i sense tapar cap aparcament
function puntCamio(de,a,b){for(let i=0;i<900;i++){const e=tria(CARRERS);if(e.hw<25||e.L<300)continue;const s=random()<.5?1:-1,t=110+random()*(e.L-220),p=K.punt(e,t),o=e.hw-14,x=round(p.x-p.dy*o*s),y=round(p.y+p.dx*o*s),d=lluny(de,{x,y});
  if((d<a||d>b)&&i<700||[-24,0,24].some(k=>K.topa(x+p.dx*k,y+p.dy*k,12))||K.enTanca(x,y)||K.PLACES.some(q=>hypot(q.x-x,q.y-y)<75)||ZONES.some(z=>lluny(z,{x,y})<190)||!K.arriba({x,y}))continue;return{x,y,a:atan2(p.dy,p.dx)+(s<0&&!e.o?PI:0),n:e.n}}return null}
const festival=(id,paga,plus)=>{const F=FESTIVALS[id];return{nom:F.nom,multa:0,lloc:id,camio:F.col,plusCamio:1,
 crea(){const c=puntCamio(P,1800,6000);if(!c)return null;const q=puntCarrega(c);return q?{fases:[{k:'camio',punts:[c]},{k:'carrega',punts:[q]},{k:'descarrega',punts:[{x:F.x,y:F.y,n:F.n}]}],paga,plus}:null},
 text:m=>`<p>«${F.crida} Tens un camió aparcat ${enCarrer(m.fases[0].punts[0].n)}. Agafa'l, carrega el material a la sortida del poble, ${enCarrer(m.fases[1].punts[0].n)}, i porta'l ${al(F.lloc)}.»</p><p>Et paguen <b>${euros(paga)}</b>, i <b>${euros(plus)}</b> més si el camió arriba sense gaires cops.</p><p>Si el camió queda destrossat, perds la feina.</p>`,
 porta:()=>0,
 repassa:m=>{m.fases[2].punts=[{x:F.x,y:F.y,n:F.n}]},
 objectiu:(m,z)=>cam&&cam.ben<=0&&!alCamio()?`Camió sense gasolina: ${K.S.ga==2?'posa-hi la garrafa':'porta-hi una garrafa'}`:z.k=='camio'?m.f?'Torna al camió':`Agafa el camió · ${z.lloc}`:z.k=='carrega'?carr>0?`Carregant ${pct()}`:`Carrega el material · ${z.lloc}`:carr>0?`Descarregant ${pct()}`:G.est?'Portes el material: despista la policia':`Porta el material ${al(F.lloc)}`,
 fet:m=>m.f==1?`Ara, a buscar el material: ${m.fases[1].punts[0].n}`:`Tot carregat. Porta'l ${al(F.lloc)}`}};

/* ---------- El cotxe del port ---------- */
// Preu: part del preu de segona mà (més que el 50 % que en donaria un taller). Plus: si arriba gairebé intacte
// Ritme: unitats per segon que cal fer de mitjana pel camí legal més curt; puja una mica cada vegada que es fa la missió
const PORT={paga:.6,plus:.1,sencer:95,ritme:n=>min(150,120+6*n)};
const LUXE=Object.keys(K.TIPUS).filter(t=>K.TIPUS[t].luxe&&K.TIPUS[t].val<200000),elC=n=>(/^[AEIOUÀÈÉÍÒÓÚH]/i.test(n)?"l'":'el ')+n,min_=t=>{t=ceil(max(0,t));return`${floor(t/60)}:${String(t%60).padStart(2,'0')}`};
const placesLuxe=()=>{const d=K.camins(K.desguas);return K.PLACES.filter(p=>p.luxe).map(p=>({p,d:d(p)})).filter(o=>o.d<1e5)};

/* ---------- Llista de missions ---------- */
const al=n=>n.startsWith('el ')?'al '+n.slice(3):'a '+n,enCarrer=n=>/^(Carrer|Camí|Passeig|Passatge|Torrent)/.test(n)?'al '+n[0].toLowerCase()+n.slice(1):/^(Avinguda|Plaça|Carretera|Riera|Ronda|Rambla|Travessera|Baixada)/.test(n)?(/^A/.test(n)?"a l'":'a la ')+n[0].toLowerCase()+n.slice(1):'a '+n,NUM=['zero','un','dos','tres','quatre','cinc'],paquets=n=>n==1?'1 paquet':n+' paquets';
const LLISTA={
 paquets:{nom:'Els paquets',multa:2000,cau:1,
  crea(n){const k=min(5,2+n),l=[],fi=LLIURA();for(let i=0;i<k;i++){const q=puntAtzar(l.at(-1)||P,1500,5200,fi?[fi,...l]:l);if(q)l.push(q)}
   return l.length&&fi?{fases:[{k:'paquet',punts:l},{k:'entrega',punts:[fi]}],paga:1200*l.length,plus:300*l.length}:null},
  text:m=>{const n=m.fases[0].punts.length;return`<p>«Tinc ${NUM[n]} paquets amagats pel poble. Recull-los i porta'ls <b>${al(m.fases[1].punts[0].n)}</b>. No preguntis què hi ha.»</p><p>Et paguen <b>${euros(m.paga)}</b>, i <b>${euros(m.plus)}</b> més si la policia no et busca en cap moment.</p><p>Si t'atrapen, perds els paquets i pagues <b>${euros(LLISTA.paquets.multa)}</b> més de multa per cada un que portis.</p>`},
  porta:m=>m.fases[0].punts.filter(p=>p.fet).length,
  repassa:m=>{const fi=LLIURA();if(fi)m.fases[1].punts=[fi]},
  objectiu:(m,z)=>{if(z.mis.bossa)return'Recull les bosses que t\'han caigut';const n=m.fases[0].punts.length,f=LLISTA.paquets.porta(m);return m.f?G.est?`Portes ${paquets(n)}: despista la policia`:`Porta els paquets ${al(z.lloc)}`:`Paquets: ${f} de ${n} · ${z.lloc}`},
  fet:(m,f,p)=>{const q=m.fases[0].punts.filter(p=>!p.fet).length;return q?`Paquet recollit. ${q==1?'En queda un':'En queden '+NUM[q]}`:`Ja els tens tots. Porta'ls ${al(m.fases[1].punts[0].n)}`}},
 port:{nom:'El cotxe del port',multa:0,cotxe:1,
  // El primer cop, un dels menys cars
  crea(n){const l=placesLuxe().filter(o=>lluny(o.p,P)>700);if(!l.length)return null;const o=tria(l),t=tria(LUXE.filter(t=>n||K.TIPUS[t].val<=45000)),e=round(K.TIPUS[t].val*PORT.paga/100)*100;
   return{fases:[{k:'luxe',punts:[{x:round(o.p.x),y:round(o.p.y),n:'el port esportiu'}]},{k:'entrega',punts:[{x:K.desguas.x,y:K.desguas.y,n:'la ferralla'}]}],paga:e,plus:round(e*PORT.plus/100)*100,cot:{t},temps:ceil(o.d/PORT.ritme(n)/5)*5}},
  text:m=>`<p>«Tinc un client que vol ${elC(K.TIPUS[m.cot.t].n)} que hi ha aparcat al <b>port esportiu</b>. Ha de ser aquell i cap altre: te'l marco al mapa. Roba'l i porta'l a la <b>ferralla</b>.»</p><p>Des que hi pugis tens <b>${min_(m.temps)} minuts</b>. Si fas tard, el client se'n va.</p><p>Et paguen fins a <b>${euros(m.paga)}</b>. Cada 1 % de dany et resta un 1 %, i si arriba gairebé intacte, <b>${euros(m.plus)}</b> més.</p>`,
  porta:()=>0,
  // En tornar a obrir la partida, el cotxe torna a ser al port i el temps encara no corre
  repassa:m=>{const q=m.fases[0].punts[0],o=placesLuxe().sort((a,b)=>lluny(a.p,q)-lluny(b.p,q))[0];m.f=0;delete m.t;delete q.fet;if(o){q.x=round(o.p.x);q.y=round(o.p.y)}Object.assign(m.fases[1].punts[0],{x:K.desguas.x,y:K.desguas.y})},
  objectiu:m=>{const n=elC(K.TIPUS[m.cot.t].n);return!m.f?`Roba ${n} del port`:P.car!=cot?`Torna a pujar ${/^l/.test(n)?'a '+n:'al '+n.slice(3)}`:G.est?'Despista la policia abans d\'entregar el cotxe':`Porta ${n} a la ferralla`}},
 punk:festival('punk',2500,800),dub:festival('dub',2500,800)};

/* ---------- L'Annie, la noia que s'ha quedat sense benzina ---------- */
// Una noia amb el cotxe aturat arran de vorera, cada cop en un carrer diferent. Se li porta una garrafa plena (index.html, GARRAFA), el cotxe engega i se'n va
// paga i fel: euros i felicitat · torna: segons de joc fins que torna a sortir · prop: a quina distància surt del jugador, com a mínim i com a màxim
// Desat: mis().sos = on és {x,y,a,n,vx,vy (ella, a la vorera),hp} i mis().sosT = segons que falten perquè surti. adeu: {t,f} mentre se'n va, ja ajudada
const SOS={paga:400,fel:35,torna:420,prop:[1000,3400],cotxe:'twin',col:'#4e070e'};
// L'Annie: afro taronja, cara blanca, braços morens i sempre amb una cigarreta a la mà esquerra
const NOIA={morens:1,extres:{ma:['cigarreta']},v:0,ph:0,n:.1,roba:'#1f9e97',pan:'#33305c',pell:'#f8dcc8',cab:'#e4641a',afro:1};
let sosC=null,sosZ=null,adeu=null,sosE=0,sosA=0;
const noia=()=>(mis().sos||adeu)&&!adeu?.dins?NOIA:null;
function puntSos(){for(let i=0;i<1500;i++){const e=tria(CARRERS);if(e.hw<28||e.L<260||e.o)continue;const s=random()<.5?1:-1,t=90+random()*(e.L-180),p=K.punt(e,t),en=(o,l=0)=>[round(p.x-p.dy*o*s+p.dx*l),round(p.y+p.dx*o*s+p.dy*l)],[x,y]=en(e.hw-2),[vx,vy]=en(e.hw+10,10*s),d=lluny(P,{x,y});
  if((d<SOS.prop[0]||d>SOS.prop[1])&&i<1200||[-15,0,15].some(k=>K.topa(x+p.dx*k,y+p.dy*k,9))||K.topa(vx,vy,6)||K.enTanca(x,y)||K.enTanca(vx,vy)||K.PLACES.some(q=>hypot(q.x-x,q.y-y)<70)||ZONES.some(z=>lluny(z,{x,y})<190)||i<900&&K.arbres.some(q=>hypot(q.x-x,q.y-y)<q.r+18)||!K.arriba({x,y}))continue;
  return{x,y,a:atan2(p.dy,p.dx)+(s<0?PI:0),n:e.n,vx,vy,hp:100}}return null}
function treuSos(T){mis().sos=null;mis().sosT=T;if(sosC){sosC.feina=sosC.sos=0;sosC=null}zonaSos()}
// El cercle per parlar-hi, mentre no s'ha acceptat
function zonaSos(){const s=mis().sos,hi=s&&ara()?.id!='noia',i=ZONES.indexOf(sosZ);if(i>=0&&(!hi||sosZ.s!=s)){ZONES.splice(i,1);if(G.dest==sosZ)G.dest=null}
 if(hi&&!ZONES.includes(sosZ))ZONES.push(sosZ={s,x:s.vx,y:s.vy,r:40,k:'ajuda',fest:'noia',id:'noia',n:"L'Annie, sense benzina",col:'#d9530f'})}
// El primer cop que se l'ajuda, abans de pujar al cotxe, explica la història del vaixell enfonsat i envia a Maresme Waves (LLISTA.tresor). fets.annieT = 1 si ja ho ha explicat. Si no va poder ser (policia, o una partida d'abans que ja l'havia ajudada), ho escriu per telèfon
let annieE=10;
function historia(){const f=mis().fets;f.annieT=1;K.desa();K.plafo('<h2>La història de l\'Annie</h2><p>«Com que m\'has ajudat, t\'explicaré una cosa que m\'explicava la meva àvia. Una nit de llevantada, fa molts anys, un <b>vaixell carregat d\'or</b> es va enfonsar davant del port del Masnou. L\'han buscat sempre i ningú no l\'ha trobat mai.»</p><p>«Jo tinc els pulmons fets pols, però tu el pots trobar! Ves a <b>Maresme Waves</b>, a l\'entrada del poble, i aconsegueix un <b>equip de busseig</b>. Jo t\'esperaré al <b>port</b>, amb el senyor que deixa la barca.»</p>',rutaA(ZONAT,'Marca la ruta a Maresme Waves'))}
function pasHistoria(dt){const f=mis().fets;if(!f.noia||f.annieT||f.tresor||adeu||G.est||G.cursa||ara()?.id=='tresor')return;if((annieE-=dt)>0)return;annieE=10;f.annieT=1;K.desa();K.missatge('annie','Ei, que no t\'ho vaig explicar! Diuen que davant del port hi ha un vaixell enfonsat, carregat d\'or. A Maresme Waves et deixen l\'equip de busseig. Jo seré al port, amb el senyor de la barca!',ZONAT&&{x:ZONAT.x,y:ZONAT.y,n:ZONAT.n})}
function pasSos(dt){const M=mis(),s=M.sos;pasHistoria(dt);
 if(adeu){adeu.t+=dt;const c=sosC,N=NOIA;if(!adeu.dit&&!adeu.dins&&adeu.t>1.7){adeu.dit=1;if(!M.fets.annieT&&!M.fets.tresor&&!G.est&&ara()?.id!='tresor')historia()}if(!adeu.dins){N.fa=adeu.t<2.6?'contenta':null;if(adeu.t>=2.6){const d=lluny(N,c),v=min(30*dt,d);N.a=atan2(c.y-N.y,c.x-N.x);if(d<c.r+5||adeu.t>8){adeu.dins=1;adeu.t=0}else{N.x+=cos(N.a)*v;N.y+=sin(N.a)*v}}}
  else if(adeu.t>.9){nota(620,0,620);Object.assign(c,{sos:0,feina:0,quiet:false,pl:null,q:null,esp:.4,ben:60});sosC=adeu=null}return}
 // Mentre és al port amb la barca (ANP), no pot ser també al cotxe
 if(ANP.hi||ara()?.id=='tresor'){if(!s)return zonaSos();if(lluny(NOIA,P)>700)return treuSos(SOS.torna)}
 if(!s){zonaSos();if(G.cursa||(M.sosT=(M.sosT||0)-dt)>0)return;M.sos=puntSos();if(!M.sos)M.sosT=15;return zonaSos()}
 // Partida desada amb un mapa anterior: si ara hi ha una paret, surt en un altre lloc
 if(!sosC){if(K.topa(s.x,s.y,7)||K.topa(s.vx,s.vy,4)){const q=puntSos();if(!q)return;Object.assign(s,q);refes()}}
 if(!sosC||!K.cotxes().includes(sosC)){sosC=K.creaCotxe(SOS.cotxe,s.x,s.y,s.a,{quiet:true,feina:1,sos:1,pl:{},ben:0,buit:1,hp:s.hp,col:SOS.col,tun:null});Object.assign(NOIA,{x:s.vx,y:s.vy})}
 zonaSos();s.x=round(sosC.x);s.y=round(sosC.y);s.a=sosC.a;s.hp=sosC.hp;
 if(sosC.hp<=0){const j=ara()?.id=='noia';K.creaGent(NOIA.x,NOIA.y,{...NOIA,e:'fuig',t:6,fa:null});treuSos(SOS.torna);if(j)deixa('El seu cotxe ha quedat destrossat: has perdut la feina');return}
 // Fa senyals quan hi ets a prop; si no, espera
 const d=lluny(NOIA,P);NOIA.fa=d<420?'fumacrida':'fuma';let g=atan2(P.y-NOIA.y,P.x-NOIA.x)-NOIA.a||0;if(NOIA.a==null)NOIA.a=0;g-=2*PI*round(g/2/PI);if(d<420)NOIA.a+=g*(1-Math.exp(-5*dt));
 if(d>700)sosA=0;else if(d<330&&!sosA&&!G.est&&!G.cursa&&ara()?.id!='noia'){sosA=1;avis((M.fets.noia||M.fets.annieP?"L'Annie":'Una noia')+(P.car?' et fa senyals. Baixa a parlar-hi':' et fa senyals'))}}
// Quan se li acaba d'abocar la garrafa. També val si no s'hi havia parlat abans
function ajudada(){const M=mis();if(!M.sos)return;if(ara()?.id=='noia'){M.ara=null;refes()}M.fets.noia=(M.fets.noia||0)+1;M.sos=null;M.sosT=SOS.torna;adeu={t:0};zonaSos();K.S.din+=SOS.paga;const n=round(K.alegra(SOS.fel));NOIA.a=atan2(P.y-NOIA.y,P.x-NOIA.x);K.desa();nota(523,659,784,1046);avis(`«Ets un sol!» + ${euros(SOS.paga)}${n>0?` i + ${n} de felicitat`:''}`)}
LLISTA.noia={nom:'Sense benzina',multa:0,lloc:'noia',porta:()=>0,
 crea(){const s=mis().sos;return s?{fases:[{k:'garrafa',punts:benz()},{k:'sos',punts:[{x:s.x,y:s.y,n:s.n}]}],paga:SOS.paga}:null},
 text:()=>`<p>${mis().fets.noia?'«Tu altra vegada! Ja ho sé, ja ho sé: hauria de mirar més l\'agulla del dipòsit.':mis().fets.annieP?'«Ei, la bussejadora! Quina sort que siguis tu.':'«Ei, soc l\'Annie! Em pots donar un cop de mà? El cotxe m\'ha deixat tirada, no hi queda ni una gota de benzina.'} Si em portes una garrafa plena, t'ho pago bé.»</p><p>Omple una garrafa en una benzinera${K.S.ga==2?' (ja en portes una de plena)':` (${euros(K.garrafa())})`} i porta-la-hi. Et dona <b>${euros(SOS.paga)}</b> i <b>${SOS.fel} de felicitat</b>.</p>`,
 repassa:m=>{const s=mis().sos;m.fases[0].punts=benz();if(s)Object.assign(m.fases[1].punts[0],{x:s.x,y:s.y,n:s.n});else mis().ara=null},
 objectiu:(m,z)=>m.f?G.est?'Portes la garrafa: despista la policia':`Porta la garrafa a l'Annie · ${z.lloc}`:`Omple una garrafa · ${z.lloc}`,fet:()=>'',
 pas(m){const f=K.S.ga==2?1:0;if(m.f!=f){m.f=f;const s=mis().sos;if(s)Object.assign(m.fases[1].punts[0],{x:s.x,y:s.y});refes();K.desa()}else if(f&&zones[0]&&sosC){zones[0].x=sosC.x;zones[0].y=sosC.y}}};
const benz=()=>K.benzineres().map(z=>({x:z.x,y:z.y,n:z.n}));

/* ---------- Els pebrots picants ---------- */
// Al Picaña (GUSTOS a index.html) s'han quedat sense pebrots picants: cal anar a l'hort del carrer Agricultura (HORT a index.html), on l'Aleix i l'Az en donen mig cistell cadascun, entre discussió i discussió, i tornar de seguida
// Només es dona al Picaña. plus: propina si arriben a l'hora · ritme: unitats per segon que cal fer pel camí més curt, i marge: segons per sortir de l'hort · dona: segons que triguen a donar-te'ls
// tasta: quants en pots tastar pel camí · mata: quants de seguits, sense esperar que passi la coïssor, et maten (P.pic els compta) · foc: segons que dura la coïssor, corrent més i sense cansar-te (P.foc, i ALE.foc a index.html) · carta: què serveix el Picaña un cop feta la missió
// Desat: m.don = qui ja te n'ha donat, m.tasta = quants en pots tastar, m.t = segons que queden per a la propina
const PICANT={paga:500,plus:200,fel:30,ritme:105,marge:20,tasta:4,mata:3,foc:20,dona:1.3,carta:{que:'Una hamburguesa amb pebrots picants',fel:22,pica:1}},HORT=K.HORT,PIC=K.picanya;
// L'Aleix i l'Az: talla mitjana, castanys amb canes i una mica de coronilla (clapa), camisa hawaiana i sempre discutint
const AMICS=[{nom:'Aleix',diu:'Té! Els meus són els que piquen',roba:'#1f8a9c',pan:'#cdb98c',n:.786},{nom:'Az',diu:'Ni cas! Els bons són aquests',roba:'#d8482f',pan:'#3c5168',n:.929}].map((o,i)=>{const[x,y,a]=HORT.amics[i];return{pell:'#dba981',cab:'#6e5642',clapa:1,flors:1,...o,x,y,a,a0:a,v:0,ph:0,fa:'renya0'}}),MIG={x:(AMICS[0].x+AMICS[1].x)/2,y:(AMICS[0].y+AMICS[1].y)/2};
// Què es retreuen: comença l'Aleix i contesta l'Az. torn: segons per frase · bafa: {i: qui parla, t: què diu}, que mon3d.js escriu damunt del cap
const RENYINES=[['Els meus piquen més!','Els teus? Si semblen tomàquets!'],['Has regat massa','I tu no has regat gens!'],['El ninot està tort','És que s\'assembla a tu!'],['La meva camisa és més maca','La teva espanta els ocells!'],['Això és un pebrot','Això és una mongeta, home!'],['Aquí mano jo','Doncs mana les males herbes!'],['Deu graus més i es moren','Deu graus menys i també!'],['Ahir vas dir el contrari','Perquè ahir tenies raó tu!']],TORN=3.2;
let bafa=null,ren={k:0,t:0};
let don=null,ditHort=0;const alHort=()=>HORT.dins(P.x,P.y),posaCarta=()=>{if(PIC&&mis().fets.picant)Object.assign(PIC.gust,PICANT.carta)},falta=m=>AMICS.filter((_,i)=>!m.don.includes(i)).sort((a,b)=>lluny(a,P)-lluny(b,P))[0];
if(PIC)PIC.fest='picant';
LLISTA.picant={nom:'Els pebrots picants',multa:0,lloc:'picant',porta:()=>0,
 crea:()=>PIC?{fases:[{k:'hort',punts:[{...HORT.porta}]},{k:'cuina',punts:[{x:PIC.x,y:PIC.y,n:PIC.n}]}],paga:PICANT.paga,plus:PICANT.plus,don:[],tasta:PICANT.tasta}:null,
 text:()=>`<p>${mis().fets.picant?'«Els pebrots de l\'altre dia han volat! Ens en portes més?':'«Quin desastre: tenim el menjador ple i ni un sol pebrot picant!'} Ves a l'hort del <b>carrer Agricultura</b> i demana'ls a l'<b>Aleix</b> i a l'<b>Az</b>, si és que paren de discutir. I torna corrents!»</p><p>Et paguen <b>${euros(PICANT.paga)}</b> i et conviden a una hamburguesa (<b>+ ${PICANT.fel} de felicitat</b>). Si els pebrots arriben a l'hora de servir, <b>${euros(PICANT.plus)}</b> més de propina.</p><p>Pel camí en pots tastar algun. Tu mateixa.</p>`,
 repassa:m=>{m.fases[0].punts=[{...HORT.porta}];if(PIC)m.fases[1].punts=[{x:PIC.x,y:PIC.y,n:PIC.n}]},
 objectiu:m=>m.f?G.est?'Portes els pebrots: despista la policia':`Porta els pebrots al ${PIC.n}`:alHort()?"Demana els pebrots a l'Aleix i a l'Az":`Ves a l'hort · ${HORT.porta.n}`,
 fet:()=>'',
 pas(m,dt){const z=zones[0];if(!z)return;
  if(!m.f){const d=alHort()&&!P.car&&falta(m);
   // Fora de l'hort, el cercle és a l'entrada; a dins, al voltant de tots dos (sense: no cal pintar-hi la ruta)
   Object.assign(z,d?{x:MIG.x,y:MIG.y,r:26,n:'Pebrots',sense:1}:{x:HORT.porta.x,y:HORT.porta.y,r:PUNT.hort.r,n:`Hort · ${HORT.porta.n}`,sense:0});
   if(P.car&&lluny(z,P)<80&&!ditHort&&hypot(P.car.vx,P.car.vy)<60){ditHort=1;avis('Baixa del cotxe i entra a l\'hort')}
   if(d&&lluny(MIG,P)<30&&!don&&!P.rob&&!P.va&&!(P.terra>0||P.salt>0)){if(G.est){if((avisat-=dt)<=0){avisat=6;avis('Primer despista la policia')}return}
    don=P.cul={t:0,i:AMICS.indexOf(d)};P.v=0;P.a=atan2(d.y-P.y,d.x-P.x)}return}
  if(m.t>0){const a=m.t;m.t=max(0,m.t-dt);if(a>30&&m.t<=30){avis('Queden 30 segons per a la propina');nota(880,660)}if(!m.t)avis('Fas tard per a la propina, però encara els volen')}
  if(!(P.terra>0||P.salt>0||P.aig)&&!P.car?.sub&&lluny(z,P)<z.r+(P.car?14:0)&&(P.car?hypot(P.car.vx,P.car.vy):0)<140){if(G.est){if((avisat-=dt)<=0){avisat=6;avis('Primer despista la policia')}}else serveix(m)}}};
function serveix(m){const s=mis(),be=m.t>0,e=m.paga+(be?m.plus:0),nou=!s.fets.picant;s.fets.picant=(s.fets.picant||0)+1;s.ara=null;K.S.din+=e;const n=round(K.alegra(PICANT.fel));posaCarta();refes();K.desa();nota(523,659,784,1046);
 avis(`«Quina olor!» + ${euros(e)}${be?', amb propina':''}${n>0?`, i + ${n} de felicitat`:''}${nou?'. Ara la carta pica!':''}`)}
// Es crida a cada pas, també sense missió. don: qui t'està donant els pebrots (P.cul mentre dura: no et mous)
function pasPicant(dt){posaCarta();const m=ara(),hi=m?.id=='picant';if(!hi||lluny(P,HORT.porta)>900)ditHort=0;
 // Algú del Picaña fa senyals a la porta fins que s'ha fet el primer cop
 if(PIC){const q=PIC.qui,d=lluny(q,P);q.a0??=q.a;q.fa=d<330&&!mis().fets.picant&&!m&&!G.est?'crida':null;gira(q,q.fa?atan2(P.y-q.y,P.x-q.x):q.a0,5*dt)}
 // Discuteixen per torns i només callen per donar els pebrots, i encara
 if(lluny(P,MIG)<600&&(ren.t+=dt)>TORN){ren.t=0;ren.k=(ren.k+1)%(RENYINES.length*2)}
 {const p=don?don.i:ren.k%2;bafa=don?{i:p,t:AMICS[p].diu}:ren.t<TORN-.35?{i:p,t:RENYINES[ren.k>>1][p]}:null;AMICS.forEach((q,i)=>{const tu=don?.i==i;q.fa=tu?'dona':bafa?.i==i?'renya1':'renya0';gira(q,tu?atan2(P.y-q.y,P.x-q.x):q.a0,7*dt)})}
 if(P.foc>K.temps()){P.ale=1;P.cansat=false}
 if(!don)return;if(!hi||m.f||P.car||P.terra>0){don=P.cul=P.fa=null;return}
 P.fa='dona';if((don.t+=dt)<PICANT.dona)return;m.don.push(don.i);don=P.cul=P.fa=null;nota(660,880);
 if(m.don.length>=AMICS.length){m.f=1;m.fases[0].punts[0].fet=1;const D=K.distancia()(PIC);m.t=ceil(((D<1e8?D:9000)/PICANT.ritme+PICANT.marge)/5)*5;refes();nota(784,988);avis(`Ja els tens tots! Porta'ls al ${PIC.n} abans que s'acabi el temps`)}K.desa()}
// Tastar-ne un: treus foc per la boca, corres més i no et canses
const potTastar=()=>{const m=ara();return m?.id=='picant'&&m.don.length>0&&m.tasta>0&&!P.car&&!P.pati&&!P.cul&&!P.rob&&!P.va&&!P.aig&&!P.balla&&!P.abr&&!P.ab&&!(P.terra>0)};
function crema(s=PICANT.foc){P.foc=K.temps()+s;nota(300,500,800,1200)}
function tasta(){if(!potTastar())return;ara().tasta--;P.pic=P.foc>K.temps()?(P.pic||1)+1:1;if(P.pic>=PICANT.mata)return K.mor('pebrot');crema();K.desa();avis(P.pic>1?'Et surt fum per les orelles. Un altre i no ho expliques!':'Aaaah, com pica! Corre!')}

/* ---------- El Barça al Caravel ---------- */
// Després de menjar-hi un cop, al Caravel (GUSTOS a index.html) et conviden a veure el Barça un vespre. La cita queda pendent, no caduca i no atura cap altra missió: es compleix quan hi passes una nit, a partir de la següent, i et quedes a veure el partit sencer. Després hi ha futbol cada nit
// El partit el porta P.rob, com als altres llocs per passar-s'ho bé, amb FUT (una zona que no és a ZONES). La tele es dibuixa aquí (pintaTele)
// T: segons de partit · fel: felicitat repartida durant el partit, el primer cop i els altres · gol: per cantar-ne un · guanya: si guanya el Barça · canta: segons que tens per cantar-lo · menu: preu del menú un cop ets de la colla
// Desat: mis().barca.c = 0 hi ha menjat i encara no ha contestat la invitació (torna a sortir fins que ho fa), 1 cita pendent, 2 ja hi has vist un partit
const BAR={T:44,fel:[30,18],gol:5,guanya:10,canta:3,menu:4,granes:'#a50044',blau:'#1b3f94'},CARA=K.caravel;
// Les nits segueixen el rellotge del joc (nit() a index.html: un dia dura CICLE segons). Amb l'hora fixada de dia o de nit, també n'hi ha
const CICLE=420,VESPRE=[.5436,.9564],part=()=>K.temps()/CICLE+.06,nitN=()=>floor(part()),vespre=()=>{const f=part()%1;return f>VESPRE[0]&&f<VESPRE[1]||K.hora()=='nit'},faltaNit=()=>(((VESPRE[0]-part())%1+1)%1)*CICLE;
// nit: la nit que ja no hi ha partit per a tu (el dia que et conviden o si ja l'has vist) · p: el partit d'avui · dit: l'última nit que s'ha avisat
let futNit=-1,futDit=-1,par=null,recorda=0,tele=null;
const barca=()=>mis().barca,pendent=()=>!!CARA&&barca()?.c==1,hiHaFutbol=()=>!!CARA&&barca()?.c>0&&vespre()&&nitN()!=futNit,mirant=()=>P.rob?.gust==FUT;
const FUT=CARA&&{id:'futbol',k:'gust',n:CARA.n,x:CARA.x,y:CARA.y,r:CARA.r,col:BAR.granes,get porta(){return CARA.porta},gust:{id:'futbol',mena:'futbol',que:'El partit del Barça',preu:0,fel:BAR.fel[0],fi:fiFutbol}};
// Quan és el partit, dit de manera que es pugui planificar
const quan=()=>hiHaFutbol()?'Avui, ara mateix':`${vespre()?'Demà':'Avui'}, quan es faci fosc (d'aquí a ${min_(faltaNit())})`;
// Compta des del primer mos, encara que es marxi abans d'acabar
function haMenjat(z){if(z!=CARA)return;if(!barca())mis().barca={c:0};else if(pendent())recorda=1}
function convida(){const t0=performance.now();nota(660,880,988);
 K.plafo(`<h2>El Barça al Caravel</h2><p>«T'ha agradat el menú? Doncs vine un vespre, que fem el <b>Barça</b> a la tele i s'hi ajunta tota la colla. Et guardo una cadira!»</p><p>Hi pots passar <b>qualsevol nit</b>, no hi ha pressa. Pròxim partit: <b>${quan().toLowerCase()}</b>.</p><p>La cita queda apuntada al menú ⋮.</p>`,[['Hi vindré!',()=>{if(performance.now()-t0<600)return;/* un toc que ja venia d'abans no la tanca */barca().c=1;if(vespre())futNit=nitN();K.tanca();avis('Cita apuntada: el Barça al Caravel')}]],false)}
function mostraCita(){K.plafo(`<h2>El Barça al Caravel</h2><p>Has quedat al Caravel per veure el futbol. Hi pots anar qualsevol nit.</p><p>Pròxim partit: <b>${quan().toLowerCase()}</b>.</p>`,[['Marca-hi la ruta',()=>{K.tanca();G.dest=CARA;avis('Ruta cap a: '+CARA.n)}]])}
const cita=()=>pendent()&&!mirant()?hiHaFutbol()?'Avui juga el Barça: ves al Caravel':`Cita: el Barça al Caravel, de nit · ${min_(faltaNit())}`:'';
// Un partit nou: gols = [{t, e: 0 Barça o 1 visitants}], ben separats. El primer que veus sempre es guanya al final
function nouPartit(){const T=BAR.T;let g;if(barca().c<2)g=[0,1,0];else{const r=random(),b=r<.72?floor(random()*2.4):r<.92?1+floor(random()*1.6):1+floor(random()*2),a=r<.72?b+1+floor(random()*[2.6,1.4,1][b]):r<.92?b:b-1;g=[...Array(a).fill(0),...Array(b).fill(1)].sort(()=>random()-.5)}
 const w=(T-11)/g.length;return{n:nitN(),t:0,m:[0,0],i:0,gols:g.map((e,i)=>({e,t:7+w*i+(barca().c<2?.8*w:random()*min(w,w-5.5+(i==g.length-1?2:0)))})),cantat:0,golT:0,cel:0,...camp()}}
function mira(){if(!hiHaFutbol()||P.rob)return;if(G.est)return avis('Primer despista la policia');if(P.car||P.aig||P.terra>0||P.salt>0)return;if(par?.n!=nitN())par=nouPartit();FUT.gust.fel=BAR.fel[barca().c>1?1:0];K.gaudeix(FUT,par.t)}
const potCantar=()=>mirant()&&P.rob.dins&&par?.golT>0;
function canta(){if(!potCantar())return;par.golT=0;par.cantat++;par.salt=2.2;K.crit(.5,1.6,1150);K.alegra(BAR.gol);nota(784,988,1175,1568);par.diu=`Gooooool! + ${BAR.gol} de felicitat`;par.dt=0}
// En acabar o en marxar abans d'hora (index.html, deixaGust)
function fiFutbol(fet){if(!par)return;if(!fet){if(par.t>1)avis(pendent()?'El partit continua: torna-hi abans que es faci de dia':'El partit continua sense tu');return}
 const[a,b]=par.m,nou=barca().c<2;futNit=nitN();par=null;barca().c=2;mis().fets.barca=(mis().fets.barca||0)+1;if(a>b)K.alegra(BAR.guanya);posaMenu();nota(...(a>b?[523,659,784,1046]:[523,494,440]));
 avis(`${a>b?'Ha guanyat el Barça':a==b?'Empat':'Ha perdut el Barça'}, ${a} a ${b}${nou?`. Ja ets de la colla: el menú, a ${euros(BAR.menu)}`:a<b?'. Un altre dia serà':'!'}`)}
const posaMenu=()=>{if(CARA&&barca()?.c>1)CARA.gust.preu=BAR.menu};
// La colla, amb la samarreta blaugrana, a la porta mentre hi ha partit
let colla=null;function fesColla(){const q=CARA.porta;colla=[];if(q)for(const[s,d,c,p]of[[-15,9,'#2a1c14','#e5b48c'],[-22,15,'#c79a4b','#f0c9a4'],[17,9,'#111111','#8a5a3a'],[24,14,'#6a4526','#e0ac7e'],[31,8,'#2a1c14','#c98f62']]){const x=q.x+q.nx*d-q.ny*s,y=q.y+q.ny*d+q.nx*s;if(!K.topa(x,y,4))colla.push({x,y,a:0,a0:atan2(q.y+q.ny*6-y,q.x+q.nx*6-x),v:0,ph:0,n:(colla.length*.618+.2)%1,roba:BAR.granes,ratlles:1,pan:'#24304f',pell:p,cab:c})}for(const o of colla)o.a=o.a0}
function pasFutbol(dt){if(!CARA)return;posaMenu();
 // Partides que hi havien menjat sense que sortís la invitació: en tornar-hi a passar a prop
 if(!barca()&&lluny(CARA,P)<400&&(K.S.menjat?.gu2||K.S.gus?.gu2>0)&&P.rob?.gust!=CARA)haMenjat(CARA);
 if(barca()?.c==0&&(!P.rob||P.rob.fase=='surt')&&!G.est&&!G.cursa&&!G.gar)return convida();
 // Si hi torna a menjar amb la cita pendent, li ho recorden
 if(recorda&&(!P.rob||P.rob.fase=='surt')&&!G.est){recorda=0;if(pendent())return mostraCita()}
 if(pendent()&&hiHaFutbol()&&futDit!=nitN()&&!mirant()){futDit=nitN();nota(660,784,988);avis('Es fa fosc: avui juga el Barça al Caravel')}
 const hi=hiHaFutbol();if(hi&&!colla)fesColla();
 if(hi){const q=CARA.qui,d=lluny(q,P);q.a0??=q.a;q.fa=d<330&&pendent()&&!mirant()&&!G.est?'crida':null;gira(q,q.fa?atan2(P.y-q.y,P.x-q.x):q.a0,5*dt)}else if(CARA.qui.fa)CARA.qui.fa=null;
 const veu=mirant()&&P.rob.dins&&par;if(tele)tele.d.hidden=!veu;if(!veu){if(colla)for(const o of colla)o.fa=null;return}
 par.t=P.rob.T-P.rob.t;pasCamp(par,dt);for(const o of colla||[])o.fa=par.cel>0&&par.ce==0?'contenta':null;pintaTele(par)}
// Un gol s'anuncia 2,8 s abans i se celebra CEL segons: entre gols n'hi ha d'haver 5,5 com a mínim
const CEL=2.7;
// El camp, en metres des del centre: x de -52 a 52, y de -34 a 34. L'equip 0 (el Barça) ataca cap a la dreta
const LLOC11=[[-49,0],[-31,-23],[-35,-8],[-35,8],[-31,23],[-13,-15],[-17,0],[-13,15],[7,-23],[12,0],[7,23]];
function camp(){return{j:[0,1].flatMap(e=>LLOC11.map(([x,y],i)=>({e,i,x:x*(e?-1:1),y:e?-y:y,f:random()*6,v:0}))),b:{x:0,y:0,z:0},qui:6,pas:null,seg:.6,cam:0,diu:'Comença el partit!',dt:0,salt:0,mur:0}}
const JUGADES=['Toca, toca, que en saben','Quin partit més igualat!','Bona recuperació al mig','La mou de banda a banda','Compte, que hi ha espais','La grada empeny'];
function pasCamp(p,dt){const G0=p.gols[p.i],B=p.b;p.golT=max(0,p.golT-dt);p.salt=max(0,p.salt-dt);p.dt+=dt;
 if((p.mur-=dt)<0){p.mur=2.4;K.crit(.035,3.2,420)}
 if(p.cel>0){p.cel-=dt;if(p.cel<=0){Object.assign(B,{x:0,y:0,z:0});p.qui=p.ce?6:17;p.pas=null;p.seg=.8;p.dt=0;p.diu='Treuen de mig camp'}}
 else if(G0&&p.t>G0.t-2.8){// Jugada de gol: el davanter condueix fins a l'àrea i xuta
  const s=G0.e?-1:1,k=G0.t-p.t,d=p.j[G0.e*11+9];if(!G0.y){G0.y=(random()<.5?-1:1)*(4+random()*7);G0.g=(random()<.5?-1:1)*2.4;p.diu=G0.e?'Compte, compte…':'Atenció, que se\'n va sol…';p.dt=0}
  p.qui=G0.e*11+9;p.pas=null;
  if(k>.5){const g=1-Math.exp(-3.2*dt);B.x+=(37*s-B.x)*g;B.y+=(G0.y-B.y)*g;B.z=0;d.x+=(B.x-1.2*s-d.x)*(1-Math.exp(-9*dt));d.y+=(B.y-d.y)*(1-Math.exp(-9*dt));G0.x0=B.x;G0.y0=B.y}
  else{const u=min(1,1-k/.5);B.x=G0.x0+(53.5*s-G0.x0)*u;B.y=G0.y0+(G0.g-G0.y0)*u;B.z=sin(u*2.3)*1.7}
  if(k<=0){p.i++;p.m[G0.e]++;p.cel=CEL;p.ce=G0.e;p.dt=0;if(G0.e){p.diu='Gol dels visitants…';K.crit(.16,1.1,300);nota(392,330)}else{p.golT=BAR.canta;p.diu='GOOOOL DEL BARÇA!';K.crit(.42,3,900);K.sotrac(3)}}}
 else if(p.pas){const o=p.pas,r=p.j[o.a];o.t+=dt;const u=min(1,o.t/o.T);B.x=o.x+(r.x-o.x)*u;B.y=o.y+(r.y-o.y)*u;B.z=o.alt*sin(u*PI);if(u>=1){p.qui=o.a;p.pas=null;p.seg=.35+random()*.8}}
 else{const d=p.j[p.qui],s=d.e?-1:1;B.x+=(d.x+1.1*s-B.x)*(1-Math.exp(-10*dt));B.y+=(d.y-B.y)*(1-Math.exp(-10*dt));B.z=0;
  if((p.seg-=dt)<0){const perd=random()<.2,l=p.j.filter(o=>o.i&&(o.e==d.e)!=perd&&o!=d&&lluny(o,d)<(perd?22:34)&&lluny(o,d)>5),r=tria(l.length?l:p.j.filter(o=>o.i&&o!=d)),D=lluny(r,d);p.pas={a:p.j.indexOf(r),t:0,T:.18+D/42,x:B.x,y:B.y,alt:D>24?4:.3}}}
 if(p.dt>4.5&&!p.cel){p.dt=0;p.diu=p.t>BAR.T-5?'Últims minuts!':tria(JUGADES)}
 const pil=p.cel>0&&p.ce!=null;for(const o of p.j){const s=o.e?-1:1,[lx,ly]=LLOC11[o.i];let x=lx*s,y=ly*s;
  if(pil&&o.e==p.ce&&o.i){x=s*(41+o.i%3*2.4);y=22+o.i%4*2.6}
  else if(o.i){const a=p.j[p.qui].e==o.e?13:3;x+=B.x*.55+a*s+sin(p.t*.7+o.f)*3;y+=(B.y-y)*.18+cos(p.t*.6+o.f*2)*3;if(!pil&&p.j[p.qui].e!=o.e&&lluny(o,B)<13){x=B.x-1.8*s;y=B.y+(o.i%2-.5)*2}}else{y=max(-3.2,min(3.2,B.y*.3))}
  x=max(-51,min(51,x));y=max(-33,min(33,y));const dx=x-o.x,dy=y-o.y,D=hypot(dx,dy),v=min(D*2.2,o.i?8.8:5);if(D>.05){o.x+=dx/D*v*dt;o.y+=dy/D*v*dt}o.v=v;o.f+=v*dt*.9;if(v>.6)o.dr=dx>0?1:-1}
 p.cam+=(max(-27,min(27,B.x*.85))-p.cam)*(1-Math.exp(-2.6*dt))}
// El bar: la tele penjada a la paret i, d'esquena, la colla i la protagonista. Es dibuixa a 640x450 i s'escala
const TVX=44,TVY=26,TVW=552,TVH=318;
function pintaTele(p){if(!tele){const d=document.createElement('div'),c=document.createElement('canvas');d.id='tele';d.setAttribute('role','img');c.width=1280;c.height=900;d.append(c);document.querySelector('#avis').before(d);tele={d,c,g:c.getContext('2d'),fons:null}}
 tele.d.hidden=false;const lab=`El partit a la tele: Barça ${p.m[0]}, visitants ${p.m[1]}`;if(tele.l!=lab)tele.d.setAttribute('aria-label',tele.l=lab);
 const g=tele.g,R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},gol=p.cel>0&&p.ce==0;g.setTransform(2,0,0,2,0,0);
 // Paret i bufanda
 if(!tele.fons){const f=tele.fons=document.createElement('canvas');f.width=1280;f.height=900;const q=f.getContext('2d');q.scale(2,2);const a=q.createLinearGradient(0,0,0,450);a.addColorStop(0,'#8a5638');a.addColorStop(1,'#5a3826');q.fillStyle=a;q.fillRect(0,0,640,450);q.strokeStyle='#00000030';q.lineWidth=2;for(let x=0;x<640;x+=40){q.beginPath();q.moveTo(x,0);q.lineTo(x,450);q.stroke()}for(let i=0;i<32;i++){q.fillStyle=i%2?BAR.blau:BAR.granes;q.fillRect(i*20,0,20,15)}q.fillStyle='#0006';q.fillRect(0,15,640,4);
  q.fillStyle='#0b0d11';q.beginPath();q.roundRect(TVX-13,TVY-3,TVW+26,TVH+27,12);q.fill();q.strokeStyle='#ffffff26';q.stroke();q.fillStyle='#8b93a0';q.font='600 11px sans-serif';q.textAlign='center';q.fillText('CARAVEL',320,TVY+TVH+16)}
 g.drawImage(tele.fons,0,0,640,450);
 g.save();g.beginPath();g.rect(TVX,TVY,TVW,TVH);g.clip();g.translate(TVX,TVY);if(gol&&p.cel>CEL-.7&&!K.calm)g.translate(sin(p.cel*70)*3,cos(p.cel*55)*2);
 const X0=TVW/2,esc=y=>.74+.46*(y+34)/68,PX=(x,y)=>X0+(x-p.cam)*8.6*esc(y),PY=y=>{const v=(y+34)/68;return 74+v*(172+v*62)},L=(...l)=>{g.beginPath();l.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](PX(x,y),PY(y)));g.stroke()};
 // Grada, tanques i gespa a franges
 R(-9,-9,TVW+18,80,'#141c30');for(let i=0;i<230;i++){const x=((i*73.7-p.cam*5)%(TVW+20)+TVW+20)%(TVW+20)-10,y=4+i*37%50-(gol&&!K.calm?abs(sin(p.cel*9+i))*4:0);R(x,y,4,5,[BAR.granes,BAR.blau,'#d8b48a','#39435c','#c9ced8'][i%5])}
 for(let i=-4;i<5;i++){const x=X0+(i*20-p.cam)*6.36;R(x,59,125,13,i%2?'#e9edf3':BAR.blau);g.fillStyle=i%2?'#1c2233':'#ffd23f';g.font='700 11px sans-serif';g.textAlign='center';g.fillText(['EL MASNOU','OCATA','CARAVEL'][(i+6)%3],x+62,69.500)}
 R(-9,72,TVW+18,TVH,'#2f8a3e');for(let i=-6;i<7;i+=2){const a=i*8.7,b=a+8.7;g.fillStyle='#389a48';g.beginPath();g.moveTo(PX(a,-36),72);g.lineTo(PX(b,-36),72);g.lineTo(PX(b,40),TVH+9);g.lineTo(PX(a,40),TVH+9);g.fill()}
 g.strokeStyle='#f2f7f0c0';g.lineWidth=2;L([-52,-34],[52,-34],[52,34],[-52,34],[-52,-34]);L([0,-34],[0,34]);g.beginPath();for(let i=0;i<=24;i++){const a=i*PI/12,x=cos(a)*9,y=sin(a)*9;g[i?'lineTo':'moveTo'](PX(x,y),PY(y))}g.stroke();
 for(const s of[-1,1]){L([52*s,-20],[36*s,-20],[36*s,20],[52*s,20]);L([52*s,-9],[46.500*s,-9],[46.500*s,9],[52*s,9]);
  const a=[PX(52*s,-3.7),PY(-3.7)],b=[PX(52*s,3.7),PY(3.7)],h=24;g.strokeStyle='#ffffff50';g.lineWidth=1;for(let i=0;i<=6;i++){const u=i/6,x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u;g.beginPath();g.moveTo(x,y-h);g.lineTo(x+15*s,y-h+5);g.lineTo(x+15*s,y);g.stroke()}g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(...a);g.lineTo(a[0],a[1]-h);g.lineTo(b[0],b[1]-h);g.lineTo(...b);g.stroke();g.strokeStyle='#f2f7f0c0';g.lineWidth=2}
 // Jugadors i pilota, del fons cap endavant
 const B=p.b,bola=()=>{const x=PX(B.x,B.y),y=PY(B.y),k=esc(B.y);g.fillStyle='#0004';g.beginPath();g.ellipse(x,y,3.6*k,1.6*k,0,0,7);g.fill();g.fillStyle='#fff';g.strokeStyle='#222';g.lineWidth=.8;g.beginPath();g.arc(x,y-3-B.z*9,3.3*k,0,7);g.fill();g.stroke()};let bo=0;
 for(const o of[...p.j].sort((a,b)=>a.y-b.y)){if(!bo&&o.y>B.y){bola();bo=1}const k=esc(o.y)*1.32,x=PX(o.x,o.y);if(x<-20||x>TVW+20)continue;const y=PY(o.y),fe=p.cel>0&&o.e==p.ce,s=sin(o.f*2.6)*min(1,o.v/4)*3.4*k,z=fe?abs(sin(p.t*8+o.i))*4*k:0;
  g.fillStyle='#0003';g.beginPath();g.ellipse(x,y,5*k,2*k,0,0,7);g.fill();g.strokeStyle=o.i%4==1?'#8a5a3a':'#e2b08a';g.lineWidth=2*k;g.lineCap='round';g.beginPath();g.moveTo(x-1*k,y-7*k-z);g.lineTo(x-1.5*k+s,y-z);g.moveTo(x+1*k,y-7*k-z);g.lineTo(x+1.5*k-s,y-z);
  if(fe){g.moveTo(x-3*k,y-13*k-z);g.lineTo(x-6*k,y-20*k-z);g.moveTo(x+3*k,y-13*k-z);g.lineTo(x+6*k,y-20*k-z)}g.stroke();
  R(x-3*k,y-9*k-z,6*k,3.4*k,o.i?o.e?'#1f6b46':'#16306f':'#222');const w=6.6*k,Y=y-15.500*k-z,H=7*k;if(!o.i)R(x-w/2,Y,w,H,o.e?'#d95fa0':'#f2c81f');else if(o.e)R(x-w/2,Y,w,H,'#f0c419');else for(let i=0;i<5;i++)R(x-w/2+i*w/5,Y,w/5+.3,H,i%2?BAR.granes:BAR.blau);
  g.fillStyle=o.i%4==1?'#8a5a3a':'#e2b08a';g.beginPath();g.arc(x,y-18*k-z,2.5*k,0,7);g.fill();g.fillStyle=['#2a1c14','#111','#6a4526'][o.i%3];g.beginPath();g.arc(x,y-18.700*k-z,2.5*k,PI,0);g.fill()}
 if(!bo)bola();
 // Marcador, minut i el que diu qui ho retransmet
 g.textBaseline='middle';R(10,9,204,30,'#0c1220e6');for(let i=0;i<4;i++)R(10+i*3,9,3,30,i%2?BAR.granes:BAR.blau);R(211,9,3,30,'#f0c419');g.font='700 19px "Barlow Condensed",sans-serif';g.fillStyle='#fff';g.textAlign='center';g.fillText('BARÇA',52,25);g.fillText('VISIT.',180,25);R(84,9,62,30,'#ffffff');g.fillStyle='#0c1220';g.font='800 22px "Barlow Condensed",sans-serif';g.fillText(`${p.m[0]} - ${p.m[1]}`,115,25);R(220,9,44,30,'#0c1220e6');g.fillStyle='#ffd23f';g.fillText(min(90,1+floor(p.t/BAR.T*90))+"'",242,25);
 R(-9,TVH-34,TVW+18,44,'#0c1220d9');g.fillStyle='#fff';g.font='600 21px "Barlow Condensed",sans-serif';g.fillText(p.diu,X0,TVH-16);
 if(gol){const k=min(1,(CEL-p.cel)*5);g.save();g.translate(X0,155);g.rotate(-.05);g.scale(k,k);g.font='800 92px "Barlow Condensed",sans-serif';g.lineJoin='round';g.lineWidth=16;g.strokeStyle=BAR.blau;g.strokeText('GOOOOL!',0,0);g.lineWidth=6;g.strokeStyle=BAR.granes;g.strokeText('GOOOOL!',0,0);g.fillStyle='#ffd23f';g.fillText('GOOOOL!',0,0);g.restore()}
 g.restore();g.textBaseline='alphabetic';
 // D'esquena: la colla i, al mig, ella. Amb un gol tothom salta; si el cantes, tu també
 const cap=[[62,'#4d3222'],[168,'#c79a4b'],[470,'#17120f'],[578,'#6a4526'],[320,null]];cap.forEach(([x,cb],i)=>{const jo=!cb,sa=jo?p.salt>0:gol,t=p.t*9+i*1.7,al=sa?(K.calm?12:10+abs(sin(t))*20):sin(p.t*1.3+i)*1.5,y=405-al,pl=['#e5b48c','#f0c9a4','#c98f62','#e0ac7e','#e5b48c'][i];
  if(sa){g.strokeStyle=pl;g.lineWidth=13;g.lineCap='round';for(const s of[-1,1]){g.beginPath();g.moveTo(x+s*36,y+48);g.lineTo(x+s*50,y-22);g.stroke()}}
  g.save();g.beginPath();g.roundRect(x-44,y+27,88,120,26);g.clip();if(jo)R(x-50,y+20,100,130,'#ff5a36');else for(let k=0;k<7;k++)R(x-49+k*14,y+20,14.300,130,k%2?BAR.granes:BAR.blau);g.restore();
  g.fillStyle=pl;g.fillRect(x-9,y+14,18,20);g.fillStyle=cb||'#0b0b0d';g.beginPath();g.ellipse(x,y,25,29,0,0,7);g.fill();if(jo){g.beginPath();g.moveTo(x-25,y-3);g.quadraticCurveTo(x-33,y+40,x-24,y+72);g.quadraticCurveTo(x,y+82,x+24,y+72);g.quadraticCurveTo(x+33,y+40,x+25,y-3);g.fill();g.strokeStyle='#5a372c';g.lineWidth=2;for(const q of[-12,0,12]){g.beginPath();g.moveTo(x+q*.6,y-18);g.quadraticCurveTo(x+q*1.5,y+30,x+q*1.2,y+70);g.stroke()}}else{g.fillStyle=pl;for(const s of[-1,1]){g.beginPath();g.ellipse(x+s*25,y+3,4,7,0,0,7);g.fill()}}})}

/* ---------- El mur del Casino ---------- */
// Quan la policia t'ha confiscat coses dues vegades (S.conf, a atrapat() d'index.html), et proposa un tracte: sense multa, i et tornen el que t'acaben de prendre si tires a terra els trams marcats del mur del Casino (MURC a index.html) amb una excavadora
// Es fa un sol cop i el mur queda trencat per sempre. Si es deixa a mitges, es paga la multa i el mur torna a ser sencer
// dur: segons d'empènyer per tirar un tros · abast: fins on arriba la màquina, a més del cos · lluny: a quina distància del Casino espera l'excavadora (i mai a menys de 170 del mur verd)
// Desat: m.f = 0 encara no s'hi ha pujat, 1 trencant, 2 a buscar el cotxe que et tornen · m.tr = trossos ja a terra · m.conf = què et tornen (c cotxe, obj objectes, mis la feina dels paquets) · m.exc i m.cot = on són l'excavadora i el cotxe
const MUR={dur:.45,abast:9,lluny:[300,1500]},MURC=K.MURC,TROSSOS=MURC.l.filter(o=>o.v);let exc=null,tornat=null,claumur='',vist1=0,prop1=null,cruix=0;
const potTracte=()=>TROSSOS.length>0&&!mis().fets.mur&&ara()?.id!='mur',maquina=()=>P.car?.m.ve=='maquina'?P.car:null,queTornen=c=>[c.c&&`el ${K.TIPUS[c.c.t].n}, amb papers nets`,c.obj.length&&'el que havies robat',c.mis&&'els paquets'].filter(Boolean).join(', i ');
const tracte=c=>`<p>El sergent tanca la porta i abaixa la veu: «Tu i jo ens veiem massa. Fem-nos un favor. Al <b>Casino</b> hi ha un mur de més de quatre metres que no deixa veure res. Si caigués, ningú no et preguntaria res. Hi ha una <b>excavadora</b> aparcada a prop.»</p><p>Si l'acceptes, <b>no pagues la multa</b> i, amb els trams marcats de <b>verd</b> a terra, et tornen <b>${queTornen(c)}</b>.</p>${ara()?`<p>Hauràs de deixar la feina que tens en marxa: ${LLISTA[ara().id].nom}.</p>`:''}`;
function accepta(conf,multa){deixa();const q=llocExca();comenca('mur',{fases:[{k:'exca',punts:[q]},{k:'mur',punts:[]},{k:'torna',punts:[]}],paga:0,conf,multa,tr:[],exc:{...q}})}
// Un lloc arran de vorera on hi càpiga un vehicle de llargada 2·l, el més a prop possible de o i a partir de d0
function aparca(o,d0,d1,l,hw){let m=null,b=1e9;for(const e of ARES){if(!K.circulable(e)||e.cl=='p'||e.hw<hw||e.L<150)continue;for(let t=70;t<e.L-70;t+=24){const p=K.punt(e,t),d=lluny(p,o);if(d<d0||d>d1||d>b||l>30&&TROSSOS.some(o=>lluny(o,p)<170))continue;for(const s of[1,-1]){const w=e.hw-13,x=round(p.x-p.dy*w*s),y=round(p.y+p.dx*w*s);
  if([-l,-l/2,0,l/2,l].some(k=>K.topa(x+p.dx*k,y+p.dy*k,13))||K.enTanca(x,y)||K.PLACES.some(q=>hypot(q.x-x,q.y-y)<l+38)||ZONES.some(z=>lluny(z,{x,y})<100)||K.cotxes().some(c=>c.quiet&&lluny(c,{x,y})<l+45)||!K.arriba({x,y}))continue;b=d;m={x,y,a:atan2(p.dy,p.dx)+(s<0&&!e.o?PI:0),n:e.n||'un camí'};break}}}return m}
const llocExca=()=>aparca(MURC,...MUR.lluny,38,20)||aparca(MURC,0,4000,38,15);
// El mur segueix la partida: sencer, a mig trencar o a terra
function posaMur(){const m=ara(),fet=mis().fets.mur,k=fet?'fet':m?.id=='mur'?'m'+m.tr.length:'';if(k==claumur)return;claumur=k;for(const o of TROSSOS){const f=fet||m?.id=='mur'&&m.tr.includes(o.i)?1:0;if(f!=o.fora){o.fora=f;o.t=-9}if(!f)o.hp=1}}
function tomba(m,o,c){o.fora=1;o.hp=0;o.t=K.temps();const nx=-sin(o.r),ny=cos(o.r);o.g=(o.x-c.x)*nx+(o.y-c.y)*ny<0?-1:1;m.tr.push(o.i);claumur='m'+m.tr.length;K.cop(.9,260);K.cop(.5,1400);K.sotrac(7);for(let i=0;i<7;i++)K.pols(o.x+(random()-.5)*o.L+nx*o.g*random()*14,o.y+(random()-.5)*o.L*abs(sin(o.r))+ny*o.g*random()*14)}
function pasExca(m){if(exc&&K.cotxes().includes(exc)&&exc.hp>0)return;if(exc){if(P.car==exc)K.baixa();exc.favor=exc.feina=0;const q=llocExca();if(q)m.exc=q;avis(`Hi ha una altra excavadora ${enCarrer(m.exc.n)}`)}
 exc=K.creaCotxe('exca',m.exc.x,m.exc.y,m.exc.a,{quiet:true,meu:true,feina:1,favor:1,ben:100,tun:null,col:'#e2a412'});claus=null}
let claus=null;
LLISTA.mur={nom:'El mur del Casino',multa:0,lloc:'comi',porta:()=>0,crea:()=>null,text:()=>'',fet:()=>'',
 siDeixa:m=>m.f<2?`Si trenques el tracte, pagues la multa de <b>${euros(m.multa)}</b> i no et tornen res.`:'Si la deixes, perds el cotxe que et tornen.',
 plega(m){if(m.f<2)K.S.din-=min(K.S.din,m.multa);if(exc)exc.feina=0;if(tornat&&P.car!=tornat)tornat.feina=0;exc=tornat=null;if(m.f>1)mis().fets.mur=1},
 repassa:m=>{if(m.f<2){if(K.topa(m.exc.x,m.exc.y,12))m.exc=llocExca()||m.exc}else if(m.cot&&K.topa(m.cot.x,m.cot.y,10))m.cot=aparca(P,60,3000,26,15)||m.cot},
 fase:m=>m.f>1?{k:'torna',punts:[{...m.cot}]}:maquina()?{k:'mur',punts:[{...(o=>({x:round(o.x),y:round(o.y)}))(prop1=proper()),n:'Mur del Casino'}]}:{k:'exca',punts:[exc?{x:exc.x,y:exc.y,n:lluny(exc,m.exc)>60?"on l'has deixada":m.exc.n}:{...m.exc}]},
 objectiu:m=>m.f>1?`Recull el ${K.TIPUS[m.conf.c.t].n} · ${m.cot.n}`:maquina()?lluny(P,MURC)>700?`Porta l'excavadora al Casino`:`Trenca el mur verd: ${floor(m.tr.length/TROSSOS.length*100)} %`:`Agafa l'excavadora · ${zones[0]?.lloc||m.exc.n}`,
 pas(m,dt){
  if(m.f>1){if(!tornat||!K.cotxes().includes(tornat)){const{x,y,a}=m.cot;tornat=K.creaCotxe(m.conf.c.t,x,y,a,{...m.conf.c,hp:max(60,m.conf.c.hp),ben:max(30,m.conf.c.ben),quiet:true,meu:true,robat:true,feina:1,net:1,pnet:1,mnet:1});refes()}
   if(tornat.hp<=0)return acabaMur(m,'El cotxe que et tornaven ha quedat destrossat');const z=zones[0];if(z){z.x=tornat.x;z.y=tornat.y}
   if(P.car==tornat)acabaMur(m,'Tracte fet! El cotxe té papers nets: ja el pots desar');return}
  pasExca(m);const c=maquina(),k=c?1:0;if(k!=claus){claus=k;refes()}const z=zones[0];
  if(!c){if(z){z.x=exc.x;z.y=exc.y}vist1=0;return}
  if(!m.f){m.f=1;K.desa()}
  if(!vist1&&lluny(c,MURC)<520){vist1=1;avis('Empeny el mur verd amb la màquina fins que caigui')}
  if(z){const o=proper();if(o&&o!=prop1&&(prop1?.fora||lluny(o,c)<lluny(prop1,c)-14)){prop1=o;z.x=round(o.x);z.y=round(o.y)}}
  if(abs(c.thr)<.15&&hypot(c.vx,c.vy)<12&&abs(c.av)<.2)return;cruix-=dt;
  const pts=K.punts(c);let tou=0;for(const o of TROSSOS){if(o.fora||abs(o.x-c.x)>90||abs(o.y-c.y)>90)continue;const C=cos(o.r),S=sin(o.r);if(!pts.some(([x,y])=>{const u=(x-o.x)*C+(y-o.y)*S,v=(y-o.y)*C-(x-o.x)*S;return hypot(max(0,abs(u)-o.L/2),v)<c.r+MUR.abast}))continue;
   tou=1;o.hp-=dt/MUR.dur;if(cruix<=0)K.pols(o.x,o.y);if(o.hp<=0)tomba(m,o,c)}
  if(tou&&cruix<=0){cruix=.16;K.cop(.35,520);K.sotrac(2.5)}
  // Un tros sol, sense cap veí dret, també cau
  for(const o of TROSSOS)if(!o.fora){const v=[MURC.l[o.i-1],MURC.l[o.i+1]];if(v.every(q=>q&&q.m==o.m&&q.fora))tomba(m,o,c)}
  if(m.tr.length>=TROSSOS.length)murFet(m)}};
const proper=()=>TROSSOS.filter(o=>!o.fora).sort((a,b)=>lluny(a,P)-lluny(b,P))[0]||TROSSOS[0];
// Tot a terra: el cotxe t'espera aparcat allà a la vora, i la resta te la donen al moment
function murFet(m){mis().fets.mur=1;claumur='fet';if(exc)exc.feina=0;exc=null;const o=m.conf.obj;K.S.obj=[...K.S.obj,...o].slice(0,K.bossa);m.conf.obj=[];nota(523,659,784,1046);
 const q=m.conf.c&&aparca(P,110,3000,26,15);if(!q)return acabaMur(m,`Mur a terra! Et tornen ${queTornen({...m.conf,obj:o})}`);
 m.f=2;m.cot=q;refes();K.desa();avis(`Mur a terra! Tens el ${K.TIPUS[m.conf.c.t].n} ${enCarrer(q.n)}${o.length?", i t'han tornat el que havies robat":''}`)}
function acabaMur(m,txt){if(tornat)tornat.feina=0;if(P.car==tornat&&K.S.pas==1)K.S.pas=2;exc=tornat=null;mis().ara=m.conf.mis||null;refes();K.desa();nota(784,988,1175);avis(txt+(m.conf.mis?'. També tens els paquets: la feina continua':''))}

/* ---------- El camió ---------- */
// cam: el cotxe del joc que fa de camió de la missió en marxa. carr: segons que fa que es carrega o es descarrega
const TCARR=5;let cam=null,carr=0;const pct=()=>floor(carr/TCARR*10)*10+' %',alCamio=()=>!!cam&&P.car==cam,MENACAMIO='camio';
// El torna a posar al carrer si no hi és (en començar, en carregar la partida o si el joc l'ha tret) i en desa la posició
function pasCamio(m){const L=LLISTA[m.id];if(!L.camio){cam=null;return}if(!cam||!K.cotxes().includes(cam)){const c=m.cam||(m.cam={...m.fases[0].punts[0],hp:100,ben:95});cam=K.creaCotxe(MENACAMIO,c.x,c.y,c.a,{quiet:true,meu:true,feina:1,col:L.camio,hp:c.hp,ben:c.ben,retol:L.nom})}
 const c=m.cam;c.x=round(cam.x);c.y=round(cam.y);c.a=cam.a;c.hp=cam.hp;c.ben=cam.ben;cam.lim=m.f>1?.85:1}
/* ---------- El cotxe robat per encàrrec ---------- */
// cot: el cotxe que s'ha de portar. m.t: segons que queden, des que s'hi puja per primer cop
let cot=null,dit=0;
function posaCotxe(m){const q=m.fases[0].punts[0],p=K.PLACES.find(p=>p.luxe&&lluny(p,q)<4),l=K.cotxes();
 // Si a la plaça n'hi ha un altre, deixa el lloc
 for(let i=l.length;i--;)if(l[i]!=P.car&&!l[i].propi&&!(l[i].net&&l[i].meu)&&lluny(l[i],q)<50){if(l[i].pl)l[i].pl.car=null;l.splice(i,1)}
 cot=K.creaCotxe(m.cot.t,p?p.x:q.x,p?p.y:q.y,p?p.a:0,{quiet:true,feina:1,ben:100,tun:null,pl:p||null,...(m.cot.col?{col:m.cot.col}:{})});m.cot.col=cot.col;if(p)p.car=cot}
function pasCotxe(m,dt){
 if(!cot||!m.f&&!K.cotxes().includes(cot))posaCotxe(m);
 if(!K.cotxes().includes(cot)||cot.propi)return deixa('Ja no tens el cotxe: has perdut la feina');
 if(cot.hp<=0)return deixa(cot.enf?"El cotxe s'ha enfonsat: has perdut la feina":'El cotxe ha quedat destrossat: has perdut la feina');
 if(!m.f&&P.car==cot){m.f=1;m.t=m.temps;dit=0;m.fases[0].punts[0].fet=1;K.desa()}
 if((P.car==cot)!=dalt)refes();
 const z=zones[0];if(m.f){if(P.car!=cot&&z){z.x=cot.x;z.y=cot.y}
  const a=m.t;m.t-=dt;if(m.t<=0)return deixa('Has fet tard: el client se n\'ha anat');
  // L'avís de sortida espera que s'hagi pogut llegir si algú ha vist el robatori
  if(!dit&&m.temps-m.t>2.6){dit=1;avis(`Tens ${min_(m.t)} minuts per arribar a la ferralla`)}
  for(const s of[60,30])if(a>s&&m.t<=s){avis(`Queden ${s} segons`);nota(880,660)}
  if(m.t<10&&ceil(a)!=ceil(m.t))nota(1040)}
 if(G.cursa||!z)return;const t=text();if(G.guia?.on!=on||G.guia.txt!=t)K.guiaMissio(on,t);
 if(m.f&&P.car==cot&&!cot.sub&&lluny(z,cot)<z.r+14&&hypot(cot.vx,cot.vy)<140){if(G.est){if((avisat-=dt)<=0){avisat=6;avis('Primer despista la policia')}}else entregaCotxe(m)}}
function entregaCotxe(m){const c=cot,be=c.hp>=PORT.sencer,e=round(m.paga*c.hp/1000)*10+(be?m.plus:0),s=mis(),l=K.cotxes();K.baixa();solta();l.splice(l.indexOf(c),1);if(G.den?.c==c)G.den=null;
 s.fets[m.id]=(s.fets[m.id]||0)+1;s.ara=null;K.S.din+=e;refes();K.desa();nota(523,659,784,1046);avis(`Feina feta: + ${euros(e)}${be?', amb el plus pel cotxe intacte':`. El cotxe ha arribat al ${floor(c.hp)} %`}`)}
// Els segons que queden, per al rellotge de dalt de la pantalla; null si la missió en marxa no en té
const rellotge=()=>{const m=ara();return m?.t>0?{txt:min_(m.t),poc:m.t<30}:null};
const solta=()=>{if(cot)cot.feina=0;cot=null;if(cam)cam.feina=0;cam=null;carr=0};
// Cada festival depèn de la seva missió: fins que no s'hi porta el material, l'escenari és a mig muntar i no hi ha ningú
function munta(){for(const f of Object.values(FESTIVALS)){f.muntat=!!mis().fest?.[f.id];const i=ZONES.indexOf(f.info),hi=!f.muntat&&ara()?.id!=f.id;if(hi&&i<0)ZONES.push(f.info);else if(!hi&&i>=0)ZONES.splice(i,1)}K.escenaris(Object.values(FESTIVALS))}

/* ---------- Motor ---------- */
// Aspecte dels punts i què ha de passar per completar-los
const PUNT={paquet:{n:'Paquet',col:'#a8641c',r:48,vist:"La policia t'ha vist recollir un paquet"},garrafa:{n:'Benzinera',col:'#0b7285',r:50},hort:{n:'Hort',col:'#c92a1c',r:44},cuina:{n:'Entrega',col:'#c92a1c',r:46,net:1},sos:{n:'Cotxe sense benzina',col:'#d9530f',r:50},entrega:{n:'Entrega',col:'#c2187a',r:56,net:1},camio:{n:'Camió',col:'#2f6fb0',r:50},carrega:{n:'Càrrega',col:'#a8641c',r:62},luxe:{n:'Cotxe',col:'#6a3d9a',r:46},descarrega:{n:'Descàrrega',col:'#c2187a',r:62,net:1},exca:{n:'Excavadora',col:'#b87900',r:50},mur:{n:'Mur',col:'#2f9e44',r:26},pescador:{n:'Pescador',col:'#0b6fa4',r:40},esprais:{n:'Esprais',col:'#1f8f45',r:42},graf:{n:'Graffiti',col:'#1f8f45',r:46},torna:{n:'El teu cotxe',col:'#6a3d9a',r:46},maleti:{n:'Maletí',col:'#23262e',r:40},arbitre:{n:'Àrbitre',col:'#8a6d00',r:42},partit:{n:'Partit',col:'#2f8a3e',r:44},santpere:{n:'Església',col:'#7a4a1e',r:40},barca:{n:'Barca',col:'#d62f26',r:38,cues:BUSSEIG.CUES,puja:58},tresor:{n:'Tresor',col:'#c98a00',r:70},antiquari:{n:'Antiquari',col:'#7a4a1e',r:40,cues:BUSSEIG.CUES}};
let vist0=0,zones=[],on=null,clau=null,avisat=0,dalt=null;
const mis=()=>K.S.mis||(K.S.mis={fets:{},ara:null}),ara=()=>{const m=K.S.mis?.ara;return m&&LLISTA[m.id]?m:null};
// Una partida desada amb un mapa anterior: els punts que han quedat dins d'una casa o fora del carrer es mouen al carrer més proper
function repassa(m){for(const f of m.fases)f.punts=f.punts.map(p=>{if(p.fet||!K.topa(p.x,p.y,8)&&K.viaProp(p.x,p.y,91))return p;const q=puntVora(p.x,p.y);return q?{...p,...q}:p});LLISTA[m.id].repassa?.(m)}
// Els punts pendents es veuen com a zones del joc: cercle a terra, icona al mapa i ruta
function refes(){const m=ara();if(m&&clau===null&&!vist0){vist0=1;repassa(m)}clau=m;for(const z of zones){const i=ZONES.indexOf(z);if(i>=0)ZONES.splice(i,1);if(G.dest==z)G.dest=null}zones=[];on=null;if(!m)return K.guiaMissio(null);
 const camio=LLISTA[m.id].camio,cx=LLISTA[m.id].cotxe;dalt=cx?!!cot&&P.car==cot:alCamio();const f=LLISTA[m.id].fase?LLISTA[m.id].fase(m):cx?m.f&&!dalt?{k:'luxe',punts:[{x:cot.x,y:cot.y,n:'el cotxe'}]}:m.fases[m.f]:camio&&!dalt?{k:'camio',punts:[m.cam||m.fases[0].punts[0]].map(c=>({...c,n:m.f?'el camió':m.fases[0].punts[0].n}))}:m.fases[m.f],a=PUNT[f.k];zones=[];for(const p of f.punts){if(p.fet)continue;const j=p.bossa&&zones.find(z=>z.mis.bossa&&z.x==p.x&&z.y==p.y);/* les bosses que han caigut juntes són un sol punt */if(j)j.quants++;else zones.push({...p,k:f.k,mis:p,quants:1,lloc:p.n,n:p.n=='el camió'?'Camió':p.n=='el cotxe'?'Cotxe':f.k=='mur'?p.n:`${p.bossa?'Bosses':a.n} · ${p.n}`,col:a.col,cues:a.cues,puja:a.puja,r:p.bossa?40:p.r||a.r})}ZONES.push(...zones);
 // La ruta va al que és més a prop pels carrers
 const d=zones.length>1?K.distancia():null;on=d?zones.map(z=>[d(z),z]).sort((a,b)=>a[0]-b[0])[0][1]:zones[0];K.guiaMissio(on,text())}
function comenca(id,m){solta();mis().ara={id,f:0,net:1,...m};if(LLISTA[id].camio){(mis().fest||(mis().fest={}))[id]=0;munta();pasCamio(mis().ara)}refes();K.desa();nota(660,880);avis(`Missió: ${LLISTA[id].nom}`)}
function deixa(txt){const m0=ara();if(!m0)return;LLISTA[m0.id].plega?.(m0);mis().ara=null;solta();munta();refes();K.desa();if(txt)avis(txt)}
function guanya(m){const L=LLISTA[m.id],be=L.plusCamio?cam?.hp>=60:m.net,e=m.paga+(be?m.plus||0:0),s=mis();if(L.camio){s.fest={...s.fest,[m.id]:1};solta()}s.fets[m.id]=(s.fets[m.id]||0)+1;s.ara=null;if(L.camio)munta();K.S.din+=e;refes();K.desa();nota(523,659,784,1046);avis(`${L.camio?`${L.nom} ja té escenari`:'Feina feta'}: + ${euros(e)}${be&&m.plus?L.plusCamio?', amb el plus pel camió sencer':', amb el plus per discreció':''}`)}
function completa(z){const m=ara(),f=m.fases[m.f],a=PUNT[f.k];const jun=z.mis.bossa;for(const p of f.punts)if(p==z.mis||jun&&p.bossa&&p.x==z.x&&p.y==z.y){p.fet=1;delete p.bossa}const poli=a.vist&&K.testimoni({x:z.x,y:z.y})=='poli';
 if(f.punts.every(p=>p.fet)&&++m.f>=m.fases.length)return guanya(m);
 const t=LLISTA[m.id].fet(m,f,z.mis);refes();K.desa();nota(784,988);avis(t);if(poli&&!G.est)K.delicte(1,a.vist)}
// En arribar a un festival a mig muntar, un avís diu on s'ha d'anar; qui hi treballa ho explica i hi marca la ruta
const prop={};function avisaObra(){for(const f of Object.values(FESTIVALS)){const d=lluny(f.esc,P);if(d>620)prop[f.id]=0;else if(d<330&&!prop[f.id]&&!G.est&&ZONES.includes(f.info)){prop[f.id]=1;avis(`${f.nom} encara no està muntat. Ves ${f.aon}`)}}}
function informa(z){const f=FESTIVALS[z.fest];K.plafo(`<h2>${f.nom}</h2><p>«Encara no està muntat: ens falta el material. Ves <b>${f.aon}</b>, que busquen algú per portar-lo.»</p>`,[['Marca-hi la ruta',()=>{K.tanca();G.dest=f.zona;avis('Ruta cap a: '+f.qui)}]])}
/* ---------- Ballar als festivals ---------- */
// A peu i entre el públic d'un festival muntat, el botó Ballar. Els de la vora es giren cap a ella, alguns s'hi acosten i ballen el mateix pas. Dona felicitat (K.alegra)
// FEL: punts per segon, màxim de cada festival i segons de joc fins que torna a donar-ne (es desen a S.gus i index.html els descompta)
const FEL={s:2,max:80,descans:240};// RB: a quina distància de cadascú pot passar ella
const RB=f=>f.id=='punk'?2.6:4.1;let bal=null,cercle=[];
// On es pot ballar: els festivals i, de nit, les terrasses del port, que hi afegeix index.html (nits.js). estil: com s'hi balla · s i fel: els seus punts per segon i el seu màxim
const PISTES=Object.values(FESTIVALS);
const local=(e,q)=>{const x=q.x-e.x,y=q.y-e.y,c=cos(e.a),s=sin(e.a);return[x*c+y*s,y*c-x*s]};
function potBallar(){if(P.abr||P.car||P.sub||P.aig||P.rob||P.va||P.terra>0||P.salt>0||G.cursa||G.est)return null;for(const f of PISTES)if(f.muntat){const[u,v]=local(f.esc,P),[a,b,w]=f.zonaBall;if(u>a&&u<b&&abs(v)<w)return f}return null}
// La gent no s'aparta: és ella qui passa entremig
function esquiva(){if(bal)return;for(const f of PISTES)if(f.muntat&&lluny(f.esc,P)<340){const rb=RB(f);[...f.public,...f.parro].forEach((o,i)=>{if(o.mv==null&&i%(f.pocs||1)&&!o.cer)return;const x=P.x-o.x,y=P.y-o.y,d=hypot(x,y);if(d<rb){const k=(rb-d)/(d||1);P.x+=d?x*k:rb;P.y+=y*k}});const N=f.nutri;if(N)for(const[X,Y,r]of[[N.x,N.y,4.5],[N.cx,N.cy,4]]){const x=P.x-X,y=P.y-Y,d=hypot(x,y);if(d<r&&d){P.x+=x*(r-d)/d;P.y+=y*(r-d)/d}}}}
// Els passos més vistosos de cada festival (persones.js), que són els que fa ella; els del costat en fan d'altres
const PASSOS={punk:[0,4,2,6,1,8,5,7,3,10],dub:[0,4,1,13,7,2,11,3,5,12,8]};
function balla(){if(bal)return para();const f=potBallar();if(!f)return;bal={f,t:0,s:0,x:P.x,y:P.y};P.balla={estil:f.estil||f.id,mv:0};P.v=0;for(const o of cercle)o.cer=0;cercle=[];
 // Qui ja és a tocar s'hi queda; si són pocs, n'hi venen dels més propers fins a set
 const l=f.public.filter((o,i)=>i%(f.pocs||1)==0).map(o=>({o,d:lluny(o,P)})).sort((a,b)=>a.d-b.d).slice(0,40),lloc=[],prop=f.id=='punk'?7:9;
 for(const{o,d}of l){if(lloc.length>=7||d>110)break;const a0=atan2(o.y-P.y,o.x-P.x),r=d<19?max(prop,d):13+lloc.length%2*3;let t=null;for(let k=0;k<(d<19?1:13)&&!t;k++){const a=a0+(k%2?1:-1)*ceil(k/2)*.42,q={x:P.x+cos(a)*r,y:P.y+sin(a)*r};if(d<19||!K.topa(q.x,q.y,5)&&!lloc.some(z=>lluny(z,q)<8.5)&&!l.some(z=>z.o!=o&&z.d<26&&lluny(z.o,q)<7))t=q}
  if(t){lloc.push(t);o.cer={...t};cercle.push(o)}}}
function para(){if(!bal)return;if(bal.s>=6)K.alegra(0,'Has ballat amb tothom');P.balla=null;bal=null;for(const o of cercle)o.cer={x:o.x0,y:o.y0,fi:1}}
function pasBall(dt){
 if(bal){const f=bal.f;if(potBallar()!=f||hypot(P.x-bal.x,P.y-bal.y)>12)para();else{bal.t+=dt;{const l=PASSOS[f.id],k=floor(bal.t/(f.id=='punk'?2.963:6.84));P.balla.mv=l?l[k%l.length]:k%4}const g=K.S.gus||(K.S.gus={}),b='ball_'+f.id;if(!(g[b]>0)){const n=(f.s||FEL.s)*dt;bal.s+=dt;f.fart=(f.fart||0)+n;K.alegra(n);if(f.fart>=(f.fel||FEL.max)){f.fart=0;g[b]=FEL.descans;avis('Quin fart de ballar! Descansa una mica i torna-hi')}}}}
 cercle=cercle.filter(o=>{const q=o.cer,x=q.x-o.x,y=q.y-o.y,d=hypot(x,y);if(d>1.2){const v=min(24*dt,d);o.x+=x/d*v;o.y+=y/d*v;o.balla=null;o.a=atan2(y,x);return true}if(q.fi){o.cer=o.balla=null;return false}o.balla={estil:bal.f.estil||bal.f.id,mv:(l=>l?l[(l.indexOf(P.balla.mv)+1+o.ph%(l.length-1))%l.length]:P.balla.mv)(PASSOS[bal.f.id])};return true});
 // Els que són a prop es giren cap a ella; quan plega, tornen a mirar l'escenari
 for(const f of PISTES)if(f.muntat&&(bal?.f==f||f.girat>0)){f.girat=bal?.f==f?3:f.girat-dt;for(const o of f.public){if(o.cer&&!o.balla)continue;const a=bal&&lluny(o,P)<62?atan2(P.y-o.y,P.x-o.x):o.a0;let g=a-o.a;g-=2*PI*round(g/2/PI);o.a+=g*(1-Math.exp(-4*dt))}}}
/* ---------- El Nutri ---------- */
// Un punky de cresta taronja que estira un carretó de la compra ple de cerveses pels festivals muntats. Si t'hi atures a la vora (o amb el botó) et fa una abraçada forta que deixa la felicitat al màxim, compris o no
// carro: on va el carretó respecte d'ell (negatiu, al darrere) · preu: euros d'una cervesa · T: segons d'abraçada · beu: segons bevent · descans: segons fins que torna a abraçar sense demanar-l'hi
const NUT={preu:2,T:3.6,beu:2.2,prop:32,descans:90,carro:-10};let abr=null;
const gira=(o,a,k)=>{let g=a-o.a;g-=2*PI*round(g/2/PI);o.a+=max(-k,min(k,g));return abs(g)},esglao=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const potNutri=()=>!(abr||P.car||P.pati||P.sub||P.aig||P.rob||P.va||P.terra>0||P.salt>0||G.cursa||G.est)&&Object.values(FESTIVALS).find(f=>f.muntat&&!f.nutri.absent&&lluny(f.nutri,P)<NUT.prop+8)||null;
function abraca(f,cervesa){para();abr=P.abr={f,t:0,z:0,cervesa};P.v=0;nota(523,659);avis(cervesa?'«Fresqueta! I ara, una abraçada!»':'«Vine aquí, una abraçada ben forta!»')}
function compra(f){if(!K.cobra(NUT.preu,'El Nutri'))return avis(`Et falten diners: la cervesa val ${euros(NUT.preu)}`);P.ale=1;P.cansat=false;K.desa();abraca(f,1)}
function accionsNutri(){const f=potNutri();return f?[[`Cervesa · ${euros(NUT.preu)}`,()=>compra(f)],['Abraçada',()=>abraca(f)]]:[]}
function deixaAbr(){if(!abr)return;abr.f.nutri.fa=P.fa=null;abr=P.abr=null}
function pasNutri(dt){
 if(abr&&(!abr.f.muntat||P.car||P.terra>0||P.aig||G.est||G.cursa))deixaAbr();
 for(const f of Object.values(FESTIVALS)){const N=f.nutri;if(!f.muntat||lluny(N,P)>900)continue;N.desc-=dt;
  if(abr?.f==f){const d=lluny(N,P);N.empeny=0;
   if(!abr.t&&d>3.9){const a=atan2(P.y-N.y,P.x-N.x),v=min(42*dt,d-3.7);N.a=a;P.a=a+PI;N.x+=cos(a)*v;N.y+=sin(a)*v;continue}
   if(!abr.t){abr.a=atan2(P.y-N.y,P.x-N.x);P.fa='abra0';N.fa='abra1'}
   abr.t+=dt;const t=abr.t;if(t<NUT.T){const a=abr.a+2*PI*esglao(.7,3,t);abr.z=3*esglao(.45,.9,t)*(1-esglao(2.9,3.4,t));P.x=N.x+cos(a)*3.7;P.y=N.y+sin(a)*3.7;P.a=a+PI;N.a=a;if(t>.8)K.alegra(55*dt)}
   else{if(N.fa){N.fa=null;abr.z=0;K.alegra(100);K.alegra(0,"El Nutri t'ha deixat feliç del tot!");K.desa();N.desc=NUT.descans;P.x+=cos(N.a)*4;P.y+=sin(N.a)*4;P.fa=abr.cervesa?'beu':null}if(!abr.cervesa||t>NUT.T+NUT.beu)deixaAbr()}
   continue}
  // Si l'abraçada l'ha separat del carretó, hi torna
  const hx=N.cx-cos(N.ca)*NUT.carro,hy=N.cy-sin(N.ca)*NUT.carro,D=hypot(hx-N.x,hy-N.y),d=lluny(N,P);
  if(!N.empeny&&D>1.5&&D<60){if(d>9||D>14){N.a=atan2(hy-N.y,hx-N.x);const v=min(20*dt,D);N.x+=cos(N.a)*v;N.y+=sin(N.a)*v}continue}
  if(potNutri()==f){if(d<NUT.prop){N.empeny=0;gira(N,atan2(P.y-N.y,P.x-N.x),5*dt);if(P.v<8&&!P.balla&&N.desc<=0)abraca(f);continue}}
  if(!N.empeny){if(gira(N,N.ca,4*dt)>.05)continue;N.empeny=1}
  // Passeja amunt i avall estirant el carretó
  const q=N.vias[N.i],a=atan2(q[1]-N.y,q[0]-N.x);if(hypot(q[0]-N.x,q[1]-N.y)<8)N.i^=1;else if(gira(N,a,1.3*dt)<.5){N.x+=cos(N.a)*13*dt;N.y+=sin(N.a)*13*dt}
  N.ca=N.a;N.cx=N.x+cos(N.a)*NUT.carro;N.cy=N.y+sin(N.a)*NUT.carro}}
/* ---------- Els crancs del Wimpi ---------- */
// Un cop s'ha menjat al Wimpi (S.menjat a index.html), el Pablo i l'Eva demanen un favor: anar al port a buscar un paquet de crancs softshell, o això diuen, i portar-lo abans que es faci malbé
// paga, plus i fel: euros, propina si arriben ben frescos i felicitat · fresc: part del temps que ha de quedar per a la propina · ritme: unitats per segon que cal fer pel camí més curt, i marge: segons per sortir del port · dona: segons que triga a donar-lo · carta: què serveix el Wimpi un cop feta la missió
// Desat: m.t = segons que queden, des que es té el paquet; m.T = els que hi havia al començament
const CRANCS={paga:600,plus:300,fel:30,fresc:.35,ritme:100,marge:30,dona:1.8,carta:{que:'Crancs softshell arrebossats',fel:24}},WIM=K.gust?.('gu3');
// El pescador, al moll. px, py, pa: la seva parada · bx, by: on espera el paquet
const PORTPEIX=(()=>{const[x,y]=K.geo(2.3131497,41.4770082),a=-1.9,al=(u,v)=>[x+cos(a)*u-sin(a)*v,y+sin(a)*u+cos(a)*v],[px,py]=al(-3,19),[bx,by]=al(9,-11);return{x,y,px,py,pa:a,bx,by,a,a0:a,v:0,ph:0,n:.71,roba:'#e8b616',pan:'#d9a510',pell:'#c98f62',cab:'#d8d6ce',gorra:'#1f3a5c',man:7.3,extres:{cap:['barba']},fa:'renya0'}})();
K.obstacle(PORTPEIX.px,PORTPEIX.py,9);
// El Pablo, ple de tatuatges, i l'Eva, de cabell llarg i castany, a la porta del Wimpi
const PABLO=WIM&&Object.assign(WIM.qui,{roba:'#1d1f24',pan:'#33415c',pell:'#dba981',cab:'#1c1512',n:.786,tatu:1,man:1.2}),EVA=WIM&&(()=>{const q=WIM.qui,l=[1,-1].map(s=>({x:q.x-sin(q.a)*15*s,y:q.y+cos(q.a)*15*s})),p=l.find(p=>!K.topa(p.x,p.y,5))||l[0];return{...p,a:q.a,v:0,ph:0,n:.31,roba:'#2f8f83',pan:'#2c364e',pell:'#ecc3a0',cab:'#684026',extres:{cap:['melena']}}})();
const diuen=(l,cada)=>{const k=K.temps()/cada,i=floor(k)%l.length;return k%1<.8?l[i]:null};
const PESCA=['Avui la mar està plana','Qui té son, no pesca','Peix fresc, d\'aquest matí!'],PESCAM=['Tu vens pel... marisc?','Són crancs. Només crancs'],WIMPI=['Has portat els crancs?','I no els has obert, oi?'];
let culC=null,ditMoll=0,oferir=0;
const crancs=()=>{const m=ara();return m?.id=='crancs'?{falta:!m.f&&!culC,porta:!!m.f}:null};
LLISTA.crancs={nom:'Els crancs del Wimpi',multa:0,lloc:'crancs',porta:()=>0,
 crea:()=>WIM?{fases:[{k:'pescador',punts:[{x:PORTPEIX.x,y:PORTPEIX.y,n:'el port'}]},{k:'cuina',punts:[{x:WIM.x,y:WIM.y,n:WIM.n}]}],paga:CRANCS.paga,plus:CRANCS.plus}:null,
 text:()=>`<p>${mis().fets.crancs?'<b>Pablo:</b> «Els crancs han volat. Ens en portes un altre paquet?»':'<b>Eva:</b> «T\'ha agradat? Doncs mira, ens faries un favor?»</p><p><b>Pablo:</b> «Al <b>port</b> hi ha un pescador que ens guarda un paquet de marisc. Crancs softshell. Sí, sí, crancs. Tu no l\'obris.»'}</p><p>Des que tinguis el paquet, el temps corre: si tardes massa, <b>es fa malbé</b> i perds la feina. Ves-hi amb cotxe.</p><p>Et paguen <b>${euros(CRANCS.paga)}</b> i et conviden a tastar-los (<b>+ ${CRANCS.fel} de felicitat</b>). Si arriben ben frescos, <b>${euros(CRANCS.plus)}</b> més.</p>`,
 repassa:m=>{Object.assign(m.fases[0].punts[0],{x:PORTPEIX.x,y:PORTPEIX.y});if(WIM)Object.assign(m.fases[1].punts[0],{x:WIM.x,y:WIM.y})},
 objectiu:m=>m.f?G.est?'Portes els crancs: despista la policia':`Porta els crancs al ${WIM.n}${m.t<m.T*CRANCS.fresc?'. Comencen a fer olor!':''}`:'Ves al port, a buscar el paquet del pescador',
 fet:()=>'',
 pas(m,dt){const z=zones[0];if(!z)return;
  if(!m.f){const d=lluny(PORTPEIX,P);
   if(P.car&&d<110&&!ditMoll&&hypot(P.car.vx,P.car.vy)<70){ditMoll=1;avis('Baixa del cotxe i parla amb el pescador')}
   if(!P.car&&d<30&&!culC&&!P.rob&&!P.va&&!P.cul&&!(P.terra>0||P.salt>0||P.aig)){if(G.est){if((avisat-=dt)<=0){avisat=6;avis('Primer despista la policia')}return}
    culC=P.cul={t:0};P.v=0;P.a=atan2(PORTPEIX.y-P.y,PORTPEIX.x-P.x)}return}
  const a=m.t;m.t-=dt;if(m.t<=0)return deixa('Quina pudor! Els crancs s\'han fet malbé: has perdut la feina');
  if(a>m.T*CRANCS.fresc&&m.t<=m.T*CRANCS.fresc)avis('Els crancs ja no són tan frescos. Afanya\'t!');
  if(a>30&&m.t<=30){avis('Queden 30 segons: el paquet comença a fer pudor');nota(880,660)}if(m.t<10&&ceil(a)!=ceil(m.t))nota(1040);
  if(!(P.terra>0||P.salt>0||P.aig)&&!P.car?.sub&&lluny(z,P)<z.r+(P.car?14:0)&&(P.car?hypot(P.car.vx,P.car.vy):0)<140){if(G.est){if((avisat-=dt)<=0){avisat=6;avis('Primer despista la policia')}}else if(!m.surt){m.surt=1;if(P.car)P.car.vx=P.car.vy=0;K.entraWimpi(WIM,m)}}else if(m.surt&&!G.w3&&lluny(z,P)>z.r+40)m.surt=0}};
// Torna del Wimpi en 3D (entraWimpi, a index.html, ja hi suma els diners i la felicitat). m.surt: ha sortit sense entregar-los; hi pot tornar a entrar quan s'aparta de la porta
function wimpi(m,r){if(ara()!==m)return;const s=mis();if(r.malbe)return deixa('Quina pudor! Els crancs s\'han fet malbé: has perdut la feina');if(!r.crancs){m.t=min(m.t,r.t||m.t);return avis('Encara portes els crancs. Torna a la porta per entrar-hi')}m.fet0=s.fets.crancs||0;s.fets.crancs=m.fet0+1;s.ara=null;posaWimpi();refes();K.desa()}
function entregaCrancs(m){const s=mis(),be=m.t>=m.T*CRANCS.fresc,e=m.paga+(be?m.plus:0),nou=!s.fets.crancs;s.fets.crancs=(s.fets.crancs||0)+1;s.ara=null;K.S.din+=e;const n=round(K.alegra(CRANCS.fel));posaWimpi();refes();K.desa();nota(523,659,784,1046);
 avis(`${be?'«Encara es mouen! Perfecte.»':'«Uf, pels pèls!»'} + ${euros(e)}${n>0?` i + ${n} de felicitat`:''}${nou?'. Ara hi ha crancs a la carta!':''}`)}
// Camí legal pels carrers del moll al Wimpi, en unitats. Es calcula un sol cop
let camiC=0;const tempsCrancs=()=>{if(!camiC){camiC=K.camins(PORTPEIX)(WIM);if(!(camiC<1e5))camiC=lluny(PORTPEIX,WIM)*1.6}return ceil((CRANCS.marge+camiC/CRANCS.ritme)/5)*5};
const posaWimpi=()=>{if(!WIM)return;if(K.S.menjat?.gu3||mis().fets.crancs)WIM.fest='crancs';else delete WIM.fest;if(mis().fets.crancs)Object.assign(WIM.gust,CRANCS.carta)};
// Es crida quan s'acaba un àpat (index.html). El primer cop, l'encàrrec surt sol al cap d'un moment, quan ja s'ha pogut llegir l'avís de l'àpat
function menjat(z){if(z==WIM&&!mis().fets.crancs)oferir=2.6}
function pasCrancs(dt){if(!WIM)return;posaWimpi();const m=ara(),hi=m?.id=='crancs';if(!hi)ditMoll=0;
 if(oferir>0&&(oferir-=dt)<=0&&!m&&!P.car&&!G.est&&!G.cursa&&!P.rob&&lluny(WIM,P)<140)telefon(WIM);
 for(const q of[PABLO,EVA]){const d=lluny(q,P);q.a0??=q.a;q.fa=d<330&&WIM.fest&&!mis().fets.crancs&&!m&&!G.est&&q==PABLO?'crida':q==PABLO?'renya0':null;gira(q,q.fa=='crida'||hi&&m.f&&d<200?atan2(P.y-q.y,P.x-q.x):q.a0,5*dt)}
 {const q=PORTPEIX,d=lluny(q,P);q.fa=culC?'dona':'renya0';gira(q,d<130?atan2(P.y-q.y,P.x-q.x):q.a0,5*dt)}
 if(!culC)return;if(!hi||m.f||P.car||P.terra>0||P.aig||G.est||lluny(P,PORTPEIX)>60){P.cul=P.fa=culC=null;return}
 P.fa='dona';if((culC.t+=dt)<CRANCS.dona)return;P.cul=P.fa=culC=null;m.f=1;m.t=m.T=tempsCrancs();refes();K.desa();nota(784,988);avis(`«Ni l'obris ni el sacsegis.» Tens ${min_(m.T)} minuts`)}

/* ---------- El tresor enfonsat ---------- */
// A Maresme Waves, a l'entrada del poble (Camil Fabra, 3, amb la porta a la N-II), lloguen l'equip de bussejar i tenen un mapa vell. S'agafa una barca al moll, es busca el punt del mapa, s'hi baixa i es porta el cofre a l'antiquari, que espera al moll. Tot el que passa a l'aigua és a busseig.js
// lloguer: euros de l'equip, un sol cop per missió · paga i peca: euros pel cofre i per cada moneda d'or escampada pel fons (n'hi ha nou), la primera vegada: de 120.000 a 165.000 en total. paga1 i peca1, les altres vegades · fel: felicitat
// L'Annie (NOIA) hi posa la història, espera al moll al costat de qui deixa la barca (ANP) i, quan es torna amb el cofre, diu qui el compra: l'antiquari. Sense haver-la ajudada també es pot fer: es presenta al moll
// Desat: m.msg i m.comp = l'Annie ja ha escrit, i ja ha dit qui compra · mis().fets.annieP = 1 si se l'ha coneguda al port · m.f = 0 cap a la barca, 1 al mar, 2 amb el cofre a terra o de tornada · m.lloc = {z: on és el cercle, p: on és el derelicte} · m.or = monedes trobades · m.clau = 1 si porta la clau d'or de Sant Pere (quan es torna amb el tresor, passa a mis().fets.clauPere i obre la trampilla de Sant Pere) · m.obert = el cofre ja és obert · mis().fets.tresor = cops que s'ha venut (des del primer, la barca és seva) · mis().fets.barca = 1 si ja se li ha dit
const TRESOR={lloguer:90,paga:120000,peca:5000,paga1:6000,peca1:600,fel:40},BUS=K.BUSSEIG,MOLLB=BUS.MOLL,ANTIQ=BUS.ANT;
const ZONAT=(()=>{const[x,y]=BUS.BOTIGA,q=porta1(x,y,/Jacint Verdaguer/);if(!q)return null;const a=atan2(q.y-q.by,q.x-q.bx),c=cos(a),s=sin(a);
 return{id:'tresor',k:'feina',fest:'tresor',n:'Maresme Waves',col:'#0b7fa4',r:42,x:q.x,y:q.y,ax:q.bx-c*7+s*24,ay:q.by-s*7-c*24,aa:a+PI/2,qui:{x:q.bx,y:q.by,a,a0:a,v:0,ph:0,n:.63,roba:'#0b7fa4',pan:'#cdb98c',pell:'#d79a68',cab:'#c9a25a'}}})();if(ZONAT)ZONES.push(ZONAT);
let avisB=0;
LLISTA.tresor={nom:'El tresor enfonsat',multa:0,lloc:'tresor',porta:()=>0,
 crea:n=>({fases:[{k:'barca',punts:[{x:MOLLB.px,y:MOLLB.py,n:'moll del port'}]},{k:'tresor',punts:[]},{k:'antiquari',punts:[{x:ANTIQ.x,y:ANTIQ.y,n:'moll del port'}]}],lloc:BUS.tria(),or:[],paga:n?TRESOR.paga1:TRESOR.paga,peca:n?TRESOR.peca1:TRESOR.peca}),
 text:m=>`<p>${mis().fets.tresor?'«Hi has agafat gust, eh? L\'antiquari ha trobat un altre mapa. Aquest vaixell és més modest, però alguna cosa hi haurà.»':`«${mis().fets.annieT?'T\'envia l\'Annie, oi? Sempre explica la història del vaixell. Doncs mira: dins':'Dins'} d\'una taula vella hem trobat això: un <b>mapa</b>, amb una creu mar endins. Jo crec que hi ha un vaixell enfonsat. Tu t\'hi capbusses i jo et deixo l\'equip.»`}</p>${mis().fets.llibrePere&&!mis().fets.clauPere?'<p>El llibre d\'en Lluís diu que a la <b>popa</b> del vaixell hi ha la <b>clau daurada</b> de Sant Pere. No te la deixis!</p>':''}<p>Porta l'equip al <b>port</b>, agafa la <b>barca vermella</b> del moll (la línia rosa hi porta) i busca la creu del mapa. Allà, <b>submergeix-te</b>, troba el cofre i torna abans que s'acabi l'aire. Sota l'aigua hi ha dos botons per <b>pujar</b> i <b>baixar</b>, i si nedes cap a un objecte, ja hi vas a l'alçada que toca.</p><p>${mis().fets.tresor?'L\'Annie i l\'antiquari t\'esperen al moll. Pel cofre en dona':`Al moll hi trobaràs l\'<b>Annie</b>${mis().fets.noia?'':', una noia amb el cabell taronja'}, al costat del senyor que et deixa la barca. Mentre busques el tresor, ella buscarà algú del Masnou que te\'l compri. Pel cofre en poden donar`} <b>${euros(m.paga)}</b>, i <b>${euros(m.peca)}</b> més per cada una de les ${BUS.PECES.length} <b>monedes d'or</b> que trobis escampades pel fons: fins a <b>${euros(m.paga+m.peca*BUS.PECES.length)}</b>.${mis().fets.clauPere?'':' Diuen que també hi ha la <b>clau d\'or de Sant Pere</b>, el patró del Masnou.'}</p><p>El lloguer de l'equip val <b>${euros(TRESOR.lloguer)}</b>.</p>`,
 accepta(){if(!K.cobra(TRESOR.lloguer,'Maresme Waves')){avis(`El lloguer de l'equip val ${euros(TRESOR.lloguer)}`);return false}avisB=0;G.dest=null/* un destí marcat taparia la ruta cap a la barca */},
 repassa:m=>{m.fases[0].punts=[{x:MOLLB.px,y:MOLLB.py,n:'moll del port'}];m.fases[2].punts=[{x:ANTIQ.x,y:ANTIQ.y,n:'moll del port'}];m.or=m.or||[];/* d'abans, quan les monedes valien menys */if(m.peca==3000)m.peca=TRESOR.peca;if(m.peca==1000)m.peca=TRESOR.peca1},
 fase:m=>m.f==1?{k:'tresor',punts:[{...m.lloc.z,r:BUS.RZ,n:'la creu del mapa'}]}:m.f==2&&!BUS.dalt()?m.fases[2]:m.fases[0],
 objectiu:m=>BUS.dalt()?BUS.text():m.f==2?G.est?'Portes el tresor: despista la policia':"Porta el tresor a l'antiquari, al moll":lluny(MOLLB,P)<900?P.car?'Baixa del cotxe: la teva barca és la vermella, al moll':'La teva barca és la vermella: acosta-t\'hi':'Segueix la línia rosa fins al port: la teva barca és la vermella',
 siDeixa:()=>'Si la deixes, tornes l\'equip i el mapa, i no cobres res.',fet:()=>'',
 atrapat:m=>{if(m.f!=2)return null;m.f=0;m.obert=0;m.or=[];m.clau=0;refes();return{multa:0,txt:'El cofre torna a ser al fons del mar, «per seguretat». Hauràs de tornar-hi.'}},
 pas(m,dt){const z=zones[0];if(!m.f&&(avisB+=dt)>3.4&&!m.dit){m.dit=1;avis('Segueix la línia rosa pel túnel del port. La barca vermella és teva')}if(m.f==1&&!BUS.dalt()){m.f=0;return refes()}if(!z)return;
  if(m.f==2&&!BUS.dalt()&&!P.car&&!P.rob&&!P.va&&!(P.terra>0||P.salt>0||P.aig)&&lluny(ANTIQ,P)<34){if(G.est){if((avisat-=dt)<=0){avisat=6;avis('Primer despista la policia')}}else if(compT<=0)venTresor(m)}}};
// L'Annie al moll, al costat de l'antiquari
const ANP={...NOIA,x:ANTIQ.x-30,y:ANTIQ.y+16,a:-.3,hi:false};let compT=0;
function pasAnnie(dt){const m=ara(),t=m?.id=='tresor',f=mis().fets,d=lluny(ANP,P);if(compT>0)compT-=dt;
 ANP.hi=!mis().sos&&!adeu&&(t||ANP.hi&&d<700);ANP.absent=NOIA.absent;if(!ANP.hi)return;
 ANP.fa=ANTIQ.cel>0?'contenta':t&&!BUS.dalt()&&m.f!=1&&d<420&&d>70?'fumacrida':'fuma';gira(ANP,d<420?atan2(P.y-ANP.y,P.x-ANP.x):-.3,4*dt);
 if(!t||m.f!=2||f.tresor)return;
 if(!m.msg){m.msg=1;K.missatge('annie','Que tens el cofre?! Torna cap al port, que ja et busco comprador!')}
 if(!m.comp&&!BUS.dalt()&&!G.est&&!G.mort&&!P.car&&!P.aig&&d<420){m.comp=1;compT=.3;f.annieP=1;K.desa();K.plafo(`<h2>L'Annie t'ha trobat comprador!</h2><p>${f.noia?'«L\'has trobat! La meva àvia tenia raó!»':'«Soc l\'Annie. La meva àvia sempre explicava la història d\'aquest vaixell, i tenia raó!»'}</p><p>«He trucat a mig Masnou i resulta que qui més en paga és... <b>ell</b>! El senyor de la barca és <b>antiquari</b>. Li he fet pujar el preu: <b>${euros(m.paga)}</b> pel cofre${m.or.length?` i <b>${euros(m.peca)}</b> per cada moneda`:''}.»</p><p>Porta-li el tresor: és al costat de l'Annie.</p>`,[['Anem-hi!',K.tanca]])}}
function venTresor(m){const s=mis();s.fets.annieP=1;const e=m.paga+m.peca*m.or.length,clau=m.clau&&!s.fets.clauPere;if(clau)s.fets.clauPere=1;s.fets.tresor=(s.fets.tresor||0)+1;s.ara=null;K.S.din+=e;const n=round(K.alegra(TRESOR.fel));ANTIQ.cel=4;refes();K.desa();nota(523,659,784,1046,1318);avis(`«Mare meva, quina meravella!» + ${euros(e)}${n>0?` i + ${n} de felicitat`:''}${clau?'. «I aquesta clau... Espera, que t\'he d\'explicar una cosa»':''}`);if(clau)ofer=3.2;if(s.fets.tresor==1){s.fets.barca=1;K.desa();regal=2.4;if(clau)ofer=6}}
// La barca vermella, regal de l'antiquari la primera vegada que se li porta el tresor. Al mapa hi és sempre, menys mentre la missió ja marca el moll
const ZONAB={x:MOLLB.px,y:MOLLB.py,id:'barca',k:'barca',et:'La teva barca',n:'La teva barca',col:'#d62f26',r:38,cues:PUNT.barca.cues,puja:PUNT.barca.puja};let regal=0,avisBar=7;
function pasBarca(dt){const f=mis().fets,vol=BUS.meva()&&ara()?.id!='tresor',i=ZONES.indexOf(ZONAB);if(vol&&i<0)ZONES.push(ZONAB);else if(!vol&&i>=0){ZONES.splice(i,1);if(G.dest==ZONAB)G.dest=null}
 if(regal>0&&(regal-=dt)<=0){const t='La barca vermella és teva: la tens sempre al moll';if(lluny(ANTIQ,P)<400&&!P.car&&!G.est&&!G.mort)K.plafo(`<h2>La barca vermella és teva!</h2><p>«M'has fet molt feliç. Mira, jo ja no tinc edat per anar per mar: la <b>barca vermella</b>, te la regalo.»</p><p>La trobaràs sempre amarrada aquí, al moll del port, i surt al mapa. Agafa-la quan vulguis i surt a fer un tomb.</p>`,[['Gràcies!',K.tanca]]);else avis(t)}
 // Una partida d'abans que ja havia venut el tresor
 if(f.tresor&&!f.barca&&!G.pausa&&(avisBar-=dt)<=0){f.barca=1;K.desa();avis('L\'antiquari et regala la barca vermella! La tens sempre al moll del port')}}
function pasTresor(dt){pasSant(dt);pasBarca(dt);pasAnnie(dt);const m=ara(),st=m?.id=='santpere',vol=teClauP()&&!m,hi=m?.id=='tresor'||st||vol;if(ANTIQ.cel>0)ANTIQ.cel-=dt;ANTIQ.hi=hi||ANTIQ.cel>0||hi===false&&ANTIQ.hi&&lluny(ANTIQ,P)<700;ANTIQ.fa=ANTIQ.cel>0?'contenta':(vol?!G.est&&lluny(ANTIQ,P)>60:hi&&m.f==(st?1:2))&&!BUS.dalt()&&lluny(ANTIQ,P)<420?'crida':null;ANTIQ.diu=vol?'Aquesta clau, saps què obre?':st?m.f?'És el cofre? Ensenya-m\'ho!':'De nit, i sense fer soroll!':null;if(ZONAT)ZONAT.calla=m?.id=='tresor';
 const d=lluny(ANTIQ,P);gira(ANTIQ,d<260?atan2(P.y-ANTIQ.y,P.x-ANTIQ.x):ANTIQ.a0,4*dt);
 if(ZONAT){const q=ZONAT.qui,e=lluny(q,P);q.fa=e<330&&!m&&!mis().fets.tresor&&!G.est&&e>60?'crida':null;gira(q,e<330?atan2(P.y-q.y,P.x-q.x):q.a0,4*dt)}}

/* ---------- La trampilla de Sant Pere ---------- */
// Amb la clau d'or del tresor enfonsat. L'antiquari del moll explica què obre: de nit es força la porta de l'església (escena 3D, carpeta esglesia/), es camina entre els bancs fins als peus de l'altar, s'obre la trampilla i se'n treu un cofre ple de monedes. L'antiquari compra el cofre i la clau. Només es pot fer un cop
// cofre i clau: euros · fel: felicitat · Desat: m.f = 0 cap a l'església, 1 amb el cofre · m.forc = 1 si la porta ja és oberta. mis().fets.clauPere: té la clau (o ja l'ha venuda, si hi ha fets.santpere) · fets.llibrePere: en Lluís ja li ha regalat el llibre del tresor, en acabar la pila de la llibreria. Calen totes dues coses, en qualsevol ordre; pistaPere() diu què falta · fets.santObert: la missió ja s'havia començat (també en partides d'abans del llibre) i ja no cal res més
const SANT={cofre:2237000,clau:50000,fel:30,x:14262,y:14908},teClauP=()=>!!mis().fets.clauPere&&!mis().fets.santpere,potSant=()=>teClauP()&&!!(mis().fets.llibrePere||mis().fets.santObert);let ofer=0,avisS=9,dinsS=0,fiS=0,avisF=9;
const ZONAA={x:ANTIQ.x,y:ANTIQ.y,bx:0,id:'santpere',k:'ajuda',et:'Antiquari',fest:'santpere',n:'L\'antiquari del moll',col:'#7a4a1e',r:36,cues:PUNT.antiquari.cues,qui:ANTIQ};
LLISTA.santpere={nom:'La trampilla de Sant Pere',accepta(){G.dest=null},multa:0,lloc:'santpere',porta:m=>m.f?1:0,
 crea:()=>({fases:[{k:'santpere',punts:[{x:SANT.x,y:SANT.y,n:'l\'església de Sant Pere'}]},{k:'antiquari',punts:[{x:ANTIQ.x,y:ANTIQ.y,n:'moll del port'}]}]}),
 repassa:m=>{m.fases[0].punts=[{x:SANT.x,y:SANT.y,n:'l\'església de Sant Pere'}];m.fases[1].punts=[{x:ANTIQ.x,y:ANTIQ.y,n:'moll del port'}]},
 text:()=>`<p>${mis().fets.llibrePere?'«El llibre d\'en Lluís i la clau daurada, junts! Llavors és veritat: als peus de l\'altar de <b>Sant Pere</b> hi ha una <b>trampilla</b>, i a sota, un cofre ple de monedes d\'or.»':'«Aquesta clau és la de <b>Sant Pere</b>, i no és de cap porta. Diuen que als peus de l\'altar de l\'església hi ha una <b>trampilla</b>, i a sota, un cofre ple de monedes d\'or.»'}</p><p>Ves a l'<b>església de Sant Pere</b> de <b>nit</b>, força la porta sense fer gaire soroll i camina entre els bancs fins a l'altar.</p><p>Pel cofre en dona <b>${euros(SANT.cofre)}</b>, i <b>${euros(SANT.clau)}</b> més per la clau.</p>`,
 objectiu:m=>m.f?G.est?'Portes el cofre: despista la policia':'Porta el cofre i la clau a l\'antiquari, al moll':lluny(SANT,P)<420?G.est?'Primer despista la policia':P.car?'Baixa del cotxe: a l\'església s\'hi entra a peu':potForcar()?'Força la porta de l\'església':'Ves fins a la porta de l\'església':potForcar()?'Ves a l\'església de Sant Pere':`Ves a l'església de Sant Pere. Es fa fosc d'aquí a ${min_(faltaNit())}`,
 siDeixa:m=>m.f?'Si la deixes, el cofre torna sota la trampilla. Et quedes la clau, i l\'antiquari t\'ho tornarà a proposar.':'Si la deixes, et quedes la clau i l\'antiquari t\'ho tornarà a proposar.',fet:()=>'',
 atrapat:m=>{if(!m.f)return null;m.f=0;m.forc=0;refes();return{multa:0,txt:'El cofre torna sota la trampilla de l\'església. La clau no te l\'han trobada: hi pots tornar.'}},
 pas(m,dt){if(m.f&&!P.car&&!P.rob&&!P.va&&!P.vol&&!(P.terra>0||P.salt>0||P.aig)&&lluny(ANTIQ,P)<34){if(G.est){if((avisat-=dt)<=0){avisat=6;avis('Primer despista la policia')}}else venSant()}}};
// Amb l'hora fixada de dia no es farà mai fosc: s'hi pot entrar igualment
const potForcar=()=>vespre()||K.hora()=='dia';
function accionsSant(){const m=ara();if(m?.id!='santpere'||m.f||dinsS||G.est||P.car||P.rob||P.va||P.aig||P.terra>0||P.salt>0||lluny(SANT,P)>40)return[];return[potForcar()?[m.forc?'Entrar':'Forçar la porta',()=>entraSant(m)]:['Esperar la nit',()=>{K.avanca(faltaNit()+45);avis('Ja és fosc. No hi ha ningú a la plaça')}]]}
function entraSant(m){if(dinsS)return;dinsS=1;const S0=K.S;P.v=0;K.desa();K.ESCENES.obre('esglesia/index.html?joc',{nom:'L\'església de Sant Pere',dades:{forcat:!!m.forc,valor:SANT.cofre}}).catch(()=>null).then(r=>{dinsS=0;if(K.S!=S0||ara()!=m)return;if(!r)return avis('No s\'ha pogut entrar a l\'església. Torna-ho a provar');
 // r: {forcat, soroll, cofre}
 if(r.forcat)m.forc=1;if(r.cofre){m.f=1;nota(523,659,784)}refes();K.desa();if(r.soroll)K.delicte(2,'Un veí ha sentit soroll a l\'església');else if(r.cofre)avis('Tens el cofre! L\'antiquari t\'espera al moll')})}
function venSant(){const s=mis(),e=SANT.cofre+SANT.clau;s.fets.santpere=1;s.ara=null;K.S.din+=e;const n=round(K.alegra(SANT.fel));ANTIQ.cel=5;s.fets.final=1;fiS=1.8;refes();K.desa();nota(523,659,784,1046,1318);avis(`«Quatre-cents anys sota terra!» Cofre i clau: + ${euros(e)}${n>0?` i + ${n} de felicitat`:''}`)}
// La zona de l'antiquari hi és mentre es té la clau i no hi ha cap missió. En acabar de vendre el tresor, ho explica ell mateix; en obrir una partida que ja té la clau, un avís
// Quan en Lluís regala el llibre (o si es torna a llegir i falta alguna cosa): què s'ha de fer ara
function llibrePere(){const f=mis().fets;if(f.llibrePere)return;f.llibrePere=1;K.desa();if(!f.santpere)pistaPere()}
function rutaA(z,t){return ara()||!z?[['Entesos',K.tanca]]:[[t,()=>{K.tanca();G.dest=z;avis('Ruta cap a: '+z.n)}],['Més tard',K.tanca]]}
function pistaPere(){const f=mis().fets;
 if(potSant())return K.plafo('<h2>Tens el llibre i la clau!</h2><p>El llibre parla d\'una <b>clau daurada</b> que obre una trampilla a l\'<b>església de Sant Pere</b>. És la que vas trobar al fons del mar.</p><p>L\'<b>antiquari del moll</b> compra tot el que en surti: explica-l\'hi.</p>',rutaA(ZONAA,'Ves a veure l\'antiquari'));
 if(f.clauPere)return K.plafo('<h2>Una clau sense pany</h2><p>«Aquesta <b>clau daurada</b> és molt antiga, però no sé què obre. En <b>Lluís</b>, de la llibreria <b>QuatreCincU</b>, té un llibre que en parla.»</p><p>«Ajuda\'l a fer la <b>pila de llibres</b> fins a un metre vint i segur que te\'l regala. I torna, eh?»</p>',rutaA(K.gust('gu6'),'Marca la ruta a la llibreria'));
 K.plafo(`<h2>El tresor de Sant Pere</h2><p>El llibre diu que la <b>clau daurada</b> es va enfonsar amb un vaixell davant del port.</p><p>A <b>Maresme Waves</b> lloguen l'equip de busseig i tenen un mapa vell. Baixa al derelicte i busca la clau <b>a la popa</b>.</p>`,rutaA(ZONAT,'Marca la ruta a Maresme Waves'))}
// El final de la història, de moment: una mica després de vendre el cofre. Qui l'havia venut quan valia 550.000 € també el veu, un sol cop, i cobra la diferència
const VELL=550000;
function pasFinal(dt){const f=mis().fets;if(fiS>0&&!G.mort&&(fiS-=dt)<=0)return K.granFinal(SANT.cofre+SANT.clau,0);
 if(f.santpere&&!f.final&&!ara()&&!G.pausa&&!G.est&&!P.car&&!P.rob&&!P.va&&!P.vol&&!P.aig&&!G.mort&&(avisF-=dt)<=0){f.final=1;const d=SANT.cofre-VELL;K.S.din+=d;K.desa();K.granFinal(SANT.cofre+SANT.clau,d)}}
function pasSant(dt){pasFinal(dt);if(ara()?.id=='santpere'&&!mis().fets.santObert)mis().fets.santObert=1;const vol=teClauP()&&!ara(),i=ZONES.indexOf(ZONAA);if(vol&&i<0)ZONES.push(ZONAA);else if(!vol&&i>=0){ZONES.splice(i,1);if(G.dest==ZONAA)G.dest=null}
 if(ofer>0&&(ofer-=dt)<=0&&vol&&!G.est&&!G.pausa&&!P.car&&lluny(ANTIQ,P)<260)telefon(ZONAA);
 if(avisS>0&&(avisS-=dt)<=0&&!ara()&&!mis().fets.santpere){if(potSant()){if(lluny(ANTIQ,P)>300)avis('L\'antiquari del port sap què obre la clau d\'or de Sant Pere')}else if(teClauP())avis('En Lluís, de la llibreria, té un llibre que parla de la clau daurada');else if(mis().fets.llibrePere)avis('El llibre d\'en Lluís parla d\'una clau al fons del mar. Pregunta a Maresme Waves')}}

/* ---------- El maletí ---------- */
// A prop del caixer de Maricel, un home amb vestit dona un maletí que s'ha de portar a l'àrbitre, a l'entrada del camp de futbol de l'oest (camp.js). Es cobra en donar-l'hi i, si es vol, es pot entrar a veure el partit: el Masnou guanya amb un penal
// paga i plus: euros en entregar-lo, i de la porra si t'hi quedes fins al final · fel: felicitat de veure el partit · multa: si t'enxampen amb el maletí · dona: segons que triga a canviar de mans · lluny: a quina distància del camp es dona el partit per perdut
const MALETI={paga:900,plus:300,fel:25,multa:1500,dona:1.3,lluny:2600},CAMP=K.CAMP,HOMEM=CAMP.HOME;
let mans=null,ditM=0,alCamp=0;const zonaM={x:round(HOMEM.x+cos(HOMEM.a)*16),y:round(HOMEM.y+sin(HOMEM.a)*16)},puntM=(u,v,n)=>{const[x,y]=CAMP.mon(u,v);return{x:round(x),y:round(y),n}},fasesM=()=>[{k:'maleti',punts:[{...zonaM,n:'caixer de Maricel'}]},{k:'arbitre',punts:[puntM(50,-366,'camp de futbol')]},{k:'partit',punts:[puntM(CAMP.LLOC.u,CAMP.LLOC.v,'camp de futbol')]}];
const ZONAM={...zonaM,id:'maleti',k:'feina',fest:'maleti',n:'El del maletí',col:'#23262e',r:40,qui:HOMEM};ZONES.push(ZONAM);
const teM=()=>{const m=ara();return m?.id=='maleti'&&m.f==1};
LLISTA.maleti={nom:'El maletí',multa:0,porta:()=>teM()?1:0,
 crea:()=>({fases:fasesM(),paga:MALETI.paga,plus:MALETI.plus}),
 text:()=>`<p>«${mis().fets.maleti?'Avui torna a jugar el Masnou i l\'àrbitre torna a tenir... despeses.':'Avui juga el Masnou, i un amic vol que l\'àrbitre estigui content.'} Agafa el maletí <b>a prop del caixer de Maricel</b> i porta'l a l'<b>àrbitre</b>, a l'entrada del <b>camp de futbol</b>, vora la carretera d'Alella. No l'obris.»</p><p>Et paguen <b>${euros(MALETI.paga)}</b> quan el tingui. I si et quedes a veure el partit fins al final, <b>${euros(MALETI.plus)}</b> més de la porra.</p><p>Si la policia t'enxampa amb el maletí, perds la feina i pagues <b>${euros(MALETI.multa)}</b> més de multa.</p>`,
 repassa:m=>{fasesM().forEach((f,i)=>{m.fases[i].k=f.k;Object.assign(m.fases[i].punts[0],f.punts[0])})},
 siDeixa:m=>m.f>1?'Ja has cobrat el maletí. Si te\'n vas, et perds el partit.':'Si la deixes, tornes el maletí i no cobres res, però tampoc no pagues res.',
 objectiu:m=>CAMP.mirant()?'El partit del Masnou':!m.f?'Ves a buscar el maletí a prop del caixer de Maricel':m.f==1?G.est?'Portes el maletí: despista la policia':"Porta el maletí a l'àrbitre, a l'entrada del camp de futbol":'Entra al camp i mira el partit',fet:()=>'',
 atrapat:m=>{if(m.f!=1)return null;deixa();return{multa:MALETI.multa,txt:'Es queden el maletí, i no pregunten què hi ha: la multa és més alta i perds la feina.'}},
 pas(m,dt){const z=zones[0];if(!z)return;
  if(m.f>1){const fora=hypot(P.x-CAMP.X,P.y-CAMP.Y)>MALETI.lluny;if(!fora)alCamp=1;else if(alCamp&&!CAMP.mirant()){mis().ara=null;refes();K.desa();avis("T'has perdut el partit. Ha guanyat el Masnou, 1 a 0, de penal")}return}
  if(mans)return;const q=m.f?CAMP.ARBITRE:HOMEM,d=lluny(q,P);if(d>400)ditM=0;
  if(P.car&&d<130&&!ditM&&hypot(P.car.vx,P.car.vy)<70){ditM=1;avis(m.f?"Baixa del cotxe i dona el maletí a l'àrbitre":'Baixa del cotxe i ves a buscar el maletí')}
  if(P.car||d>26||P.rob||P.va||P.cul||P.abr||P.pati||P.terra>0||P.salt>0||P.aig||q.absent)return;
  if(G.est){if((avisat-=dt)<=0){avisat=6;avis('Primer despista la policia')}return}
  mans=P.cul={t:0};P.v=0;P.a=atan2(q.y-P.y,q.x-P.x)}};
function pasMaleti(dt){const m=ara(),hi=m?.id=='maleti';HOMEM.extres.ma=hi&&m.f?null:[null,'maleti'];if(!hi)alCamp=0;ZONAM.calla=hi&&!m.f;
 {const d=lluny(HOMEM,P);HOMEM.a0??=HOMEM.a;HOMEM.fa=mans&&hi&&!m.f?'dona':null;gira(HOMEM,d<150&&!P.car?atan2(P.y-HOMEM.y,P.x-HOMEM.x):HOMEM.a0,4*dt)}
 if(mans){if(!hi||m.f>1||P.car||P.terra>0||G.est){if(P.cul==mans)P.cul=null;P.fa=mans=CAMP.ARBITRE.fa=null}
  else{P.fa='dona';if(m.f)CAMP.ARBITRE.fa='dona';if((mans.t+=dt)>=MALETI.dona){P.cul=P.fa=mans=CAMP.ARBITRE.fa=null;m.fases[m.f].punts[0].fet=1;m.f++;ditM=0;
   if(m.f==1){nota(784,988);avis("«Per a l'àrbitre. I no l'obris.»")}else{const s=mis();s.fets.maleti=(s.fets.maleti||0)+1;K.S.din+=m.paga;nota(523,659,784,1046);avis(`«Avui xiularé molt bé.» + ${euros(m.paga)}. Entra a veure el partit!`)}refes();K.desa()}}}
 CAMP.pas(dt,!hi?0:m.f>1?2:1)}
// Quan s'acaba el partit o se'n va abans d'hora
function partitVist(fi){const m=ara();if(m?.id!='maleti')return;if(!fi)return avis('El partit continua: pots tornar-hi');mis().ara=null;K.S.din+=m.plus;const n=round(K.alegra(MALETI.fel));refes();K.desa();nota(523,659,784,1046);avis(`El Masnou, 1 a 0! + ${euros(m.plus)} de la porra${n>0?` i + ${n} de felicitat`:''}`)}

/* ---------- El graffiti de Bob Marley ---------- */
// En Quim, una mica més avall de La Calàndria, demana que es repinti el graffiti de la corba de Bob Marley: cal comprar esprais a una botiga de pintura del polígon, anar a la corba i pintar-hi una estona (graffiti.js)
// paga i fel: euros i felicitat · preu: els quatre esprais. Si no es paguen, 1 estrella
// Desat: mis().graf = com està la paret: res (descolorida), caselles repintades o 1 (nova)
const GRAF={paga:300,fel:35,preu:24};
// La paret, a la banda de fora de la corba del carrer Navarra. on: longitud i latitud · L i h: llargada i alçada en unitats (8 per metre), més alta que la real perquè es llegeixi des de dalt · fora: de la vora de la calçada a la paret
const PARET={on:[2.306259,41.478465],carrer:/Navarra/,L:168,h:26,fora:19};
// P: punts de la paret d'esquerra a dreta mirant-la, amb nx, ny cap al carrer. px, py: on s'ha d'anar
const MURAL=(()=>{const[x,y]=K.geo(...PARET.on),v=K.viaProp(x,y,300,e=>K.circulable(e)&&PARET.carrer.test(e.n||''));if(!v)return null;
 // El centre de la corba és on el carrer gira més, a prop del punt
 const e=v.e,gir=t=>{const a=K.punt(e,max(1,t-45)),b=K.punt(e,min(e.L-1,t+45));return a.dx*b.dy-a.dy*b.dx};let t0=v.t;for(let t=max(50,v.t-90);t<min(e.L-50,v.t+90);t+=5)if(abs(gir(t))>abs(gir(t0)))t0=t;
 const s=gir(t0)>0?-1:1,d=e.hw+PARET.fora,l=[];for(let t=max(1,t0-190);t<min(e.L-1,t0+190);t+=4){const p=K.punt(e,t),q=K.punt(e,max(1,t-22)),r=K.punt(e,min(e.L-1,t+22)),a=atan2(q.dy+p.dy+r.dy,q.dx+p.dx+r.dx);l.push({x:p.x-sin(a)*d*s,y:p.y+cos(a)*d*s,t})}
 // Arc regular: la mateixa distància entre punts, L en total
 const w=[0];for(let i=1;i<l.length;i++)w.push(w[i-1]+lluny(l[i],l[i-1]));const c=w[l.findIndex(q=>q.t>=t0)]+s*24,N=24,P=[];for(let i=0;i<=N;i++){const u=c+(i/N-.5)*PARET.L;let k=1;while(k<w.length-1&&w[k]<u)k++;const f=(u-w[k-1])/(w[k]-w[k-1]);P.push({x:l[k-1].x+(l[k].x-l[k-1].x)*f,y:l[k-1].y+(l[k].y-l[k-1].y)*f})}
 // Mirant la paret des del carrer, l'esquerra ha de ser el primer punt
 if(s>0)P.reverse();P.forEach((q,i)=>{const a=P[max(0,i-2)],b=P[min(N,i+2)],m=lluny(a,b);q.nx=-(b.y-a.y)/m;q.ny=(b.x-a.x)/m});
 for(const q of P)K.obstacle(q.x-q.nx*7,q.y-q.ny*7,5);const m=P[N/2];return{...PARET,x:m.x,y:m.y,P,n:e.n,px:round(m.x+m.nx*13),py:round(m.y+m.ny*13)}})();
// Punt de la paret a la part u (0 a 1) de la llargada
const aParet=u=>{const l=MURAL.P,k=max(0,min(.9999,u))*(l.length-1),i=floor(k),f=k-i,a=l[i],b=l[i+1];return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,nx:a.nx,ny:a.ny}};
// En Quim, al carrer del cinema, uns metres cap a mar
const QUIM=(()=>{const q=puntVora(...K.geo(2.3203,41.4794),'',/Agell/);if(!q)return null;const z={...q,bx:0,id:'marley',k:'ajuda',fest:'marley',n:'En Quim, el dels esprais',col:'#1f8f45',r:40,qui:{x:q.bx,y:q.by,a:atan2(q.y-q.by,q.x-q.bx),v:0,ph:0,n:.64,roba:'#2f8a3c',pan:'#3a3a44',pell:'#c98f62',cab:'#2a1c14',man:2.7,extres:{cap:['barba']}}};ZONES.push(z);return z})();
// La botiga de pintura, al polígon del carrer de la Indústria
const BOTIGA=(()=>{const q=puntVora(16500,7000,'',/Ind[uú]stria/);if(!q)return null;const a=atan2(q.y-q.by,q.x-q.bx);K.obstacle(q.bx-sin(a)*17,q.by+cos(a)*17,8);return{...q,a,px:q.bx-sin(a)*17,py:q.by+cos(a)*17,qui:{x:q.bx,y:q.by,a,v:0,ph:0,n:.86,roba:'#e8e4da',pan:'#2f4f8a',pell:'#e0ac7e',cab:'#8a8a8a',man:7.3}}})();
const QUADRE=QuadreGraffiti({$:K.$,plega:()=>plegaPintar(),psst:()=>K.cop(.05,5200)});
let pintant=null,ofert=0;
LLISTA.marley={nom:'La corba de Bob Marley',multa:0,lloc:'marley',porta:()=>0,
 crea:()=>QUIM&&BOTIGA&&MURAL?{fases:[{k:'esprais',punts:[{x:BOTIGA.x,y:BOTIGA.y,n:BOTIGA.n}]},{k:'graf',punts:[{x:MURAL.px,y:MURAL.py,n:'la corba de Bob Marley'}]}],paga:GRAF.paga}:null,
 text:()=>`<p>${mis().fets.marley?'«Te\'n recordes, del Bob? Doncs ja hi han tornat a guixar a sobre!':'«Coneixes la corba de Bob Marley? El graffiti està fet una pena: ja no s\'hi llegeix ni el nom.'} Ens ajudes a repintar-lo?»</p><p>Compra esprais a la botiga de pintura del polígon, al <b>${BOTIGA.n[0].toLowerCase()+BOTIGA.n.slice(1)}</b> (${euros(GRAF.preu)}). Després, ves a la corba i pinta'l de dalt a baix.</p><p>Et paguen <b>${euros(GRAF.paga)}</b> i dona <b>${GRAF.fel} de felicitat</b>. Si passa una patrulla mentre pintes, tindràs problemes.</p>`,
 repassa:m=>{if(BOTIGA)Object.assign(m.fases[0].punts[0],{x:BOTIGA.x,y:BOTIGA.y,n:BOTIGA.n});if(MURAL)Object.assign(m.fases[1].punts[0],{x:MURAL.px,y:MURAL.py})},
 objectiu:m=>m.f?pintant?'Repinta el graffiti: porta l\'esprai per tota la paret':G.est?'Portes els esprais: despista la policia':MURAL&&lluny(P,MURAL)<150&&!P.car?'Acosta\'t a la paret i pinta':'Porta els esprais a la corba de Bob Marley':`Compra esprais a la botiga de pintura · ${BOTIGA.n}`,
 fet:()=>'',
 pas(m,dt){const z=zones[0];if(!z)return;if(mis().graf===1)mis().graf='';
  if(m.f)return;const d=lluny(z,P);if(d>z.r+20)ofert=0;if(d<z.r&&!ofert&&P.car&&hypot(P.car.vx,P.car.vy)<60){ofert=1;avis('Baixa del cotxe per comprar els esprais')}
  if(d<z.r&&ofert<2&&!P.car&&!P.rob&&!P.va&&!P.cul&&!(P.terra>0||P.salt>0||P.aig)){ofert=2;if(G.est)return avis('Primer despista la policia');compra(m)}}};
function compra(m){const te=K.tinc()>=GRAF.preu,dona=()=>{K.tanca();m.f=1;m.fases[0].punts[0].fet=1;refes();K.desa();nota(784,988)};
 K.plafo(`<h2>Botiga de pintura</h2><p>«Verd, groc, taronja i negre. Quatre esprais, <b>${euros(GRAF.preu)}</b>. Per a una paret teva, oi?»</p>${te?'':'<p>No tens prou diners.</p>'}`,[...(te?[['Compra els esprais',()=>{K.cobra(GRAF.preu,'Esprais');dona();avis('Ja tens els esprais. Cap a la corba!')}]]:[]),['Emporta-te\'ls sense pagar',()=>{dona();K.delicte(1,'Has robat quatre esprais')}]])}
const potPintar=()=>{const m=ara();return m?.id=='marley'&&m.f==1&&!pintant&&!P.car&&!P.pati&&!P.vol&&!P.cul&&!P.rob&&!P.va&&!P.aig&&!P.balla&&!P.abr&&!P.ab&&!(P.terra>0||P.salt>0)&&MURAL.P.some(q=>lluny(q,P)<32)};
function pintar(){if(!potPintar())return;if(G.est)return avis('Primer despista la policia');pintant=P.cul={t:0,fi:0};P.v=0;QUADRE.obre(mis().graf||'')}
function plegaPintar(){if(!pintant||pintant.fi)return;tancaPintar();K.desa()}
function tancaPintar(){QUADRE.tanca();if(P.cul==pintant)P.cul=null;if(P.fa=='pinta'||P.fa=='contenta')P.fa=null;pintant=null}
function pasGraf(dt){const m=ara();for(const q of[QUIM?.qui,BOTIGA?.qui])if(q){const d=lluny(q,P);q.a0??=q.a;q.fa=q==QUIM.qui&&d<330&&d>70&&!mis().fets.marley&&!m&&!G.est?'crida':null;gira(q,q.fa||d<110?atan2(P.y-q.y,P.x-q.x):q.a0,5*dt)}
 if(!pintant)return;const o=pintant;if(m?.id!='marley'||P.car||P.terra>0||P.cul!=o||G.mort)return tancaPintar();
 if(o.fi){P.fa='contenta';if((o.fi-=dt)<=0){tancaPintar();acabaGraf(m)}return}
 const[jx,jy]=K.dir(),q=QUADRE.pas(dt,jx,jy);mis().graf=q.e;P.fa='pinta';o.x=q.x;o.y=q.y;
 // Es mou al llarg de la paret seguint l'esprai
 const w0=aParet(.03+q.x*.94),X=w0.x+w0.nx*12,Y=w0.y+w0.ny*12,d=hypot(X-P.x,Y-P.y),w=min(d,60*dt);if(d>1&&!K.topa(P.x+(X-P.x)/d*w,P.y+(Y-P.y)/d*w,4)){P.x+=(X-P.x)/d*w;P.y+=(Y-P.y)/d*w}P.a=atan2(-w0.ny,-w0.nx);
 if(q.k>=1){mis().graf=1;o.fi=1.8;nota(523,659,784,1046);return}
 if((o.t+=dt)>1){o.t=0;if(!G.est&&K.testimoni(P)=='poli')K.delicte(1,'La policia t\'ha vist fent un graffiti');if(G.est)plegaPintar()}}
function acabaGraf(m){const s=mis();s.graf=1;s.fets.marley=(s.fets.marley||0)+1;s.ara=null;K.S.din+=m.paga;const n=round(K.alegra(GRAF.fel));refes();K.desa();avis(`El Bob torna a lluir! + ${euros(m.paga)}${n>0?` i + ${n} de felicitat`:''}`)}
/* ---------- La petanca amb l'Encarna ---------- */
// L'Encarna és sempre a les pistes del passeig de Pau Claris (petanca.js). S'hi juga una partida sencera en 3D (carpeta petanca/), tantes vegades com es vulgui, encara que hi hagi una altra missió en marxa. No s'hi perden diners
// Cada cop que es guanya, juga més bé i el premi puja (PETANCA.PREMI i FEL). Desat: mis().pet = {niv: com juga (1 a 5), rec: la millor bola en metres, n: partides acabades}
const PET=K.PETANCA,ENCARNA=PET.ENCARNA,pet=()=>mis().pet||(mis().pet={niv:1,rec:9,n:0});
ZONES.push({x:ENCARNA.x+9,y:ENCARNA.y,bx:0,id:'petanca',k:'ajuda',et:'Petanca',fest:'petanca',n:'L\'Encarna, la de la petanca',col:'#b5492b',r:34,qui:ENCARNA});
LLISTA.petanca={nom:'La petanca amb l\'Encarna',multa:0,si:'Juga',lloc:'petanca',porta:()=>0,crea:()=>({fases:[]}),
 text:()=>{const q=pet(),i=q.niv-1;return`<p>${q.n?'«Ja has tornat? Vinga, que tinc les boles calentes.»':'«Setanta anys que llanço boles en aquestes pistes, reina. T\'atreveixes?»'}</p><p>Una partida de petanca a 7 punts. Si guanyes, <b>${euros(PET.PREMI[i])}</b> i <b>${PET.FEL[0]} de felicitat</b>; si perds, no pagues res.</p><p>Avui l'Encarna <b>${PET.NOMS[i]}</b>${q.niv<5?'. Cada cop que la guanyes, juga més bé i el premi puja':''}.${q.rec<5?` La teva millor bola: a <b>${round(q.rec*100)} cm</b> del bolig.`:''}</p>`},
 accepta:()=>{jugaPetanca();return false},objectiu:()=>'',fet:()=>''};
function jugaPetanca(){const q=pet(),nivell=q.niv;K.ESCENES.obre('petanca/index.html?joc',{nom:'La petanca amb l\'Encarna',dades:{nivell,rec:q.rec,premi:PET.PREMI,hora:K.esNit()?'posta':''}}).then(r=>{if(!r)return;
 // r: {guanyades:[nivell de cada partida guanyada], perdudes, rec}
 const w=Array.isArray(r.guanyades)?r.guanyades.filter(n=>PET.PREMI[n-1]):[],p=max(0,floor(+r.perdudes||0));if(+r.rec>0&&+r.rec<q.rec)q.rec=+r.rec;if(!w.length&&!p)return K.desa();
 const e=w.reduce((a,n)=>a+PET.PREMI[n-1],0);q.niv=min(5,nivell+w.length);q.n+=w.length+p;mis().fets.petanca=(mis().fets.petanca||0)+1;K.S.din+=e;const f=round(K.alegra(w.length?PET.FEL[0]:PET.FEL[1]));K.desa();
 if(w.length){nota(523,659,784,1046);avis(`Has guanyat l'Encarna! + ${euros(e)}${f>0?` i + ${f} de felicitat`:''}`)}else avis(`Avui guanya l'Encarna${f>0?`, però t'ho has passat bé: + ${f} de felicitat`:''}`)})}
function pasPetanca(dt){const q=ENCARNA,d=lluny(q,P);q.fa=d<330&&d>60&&!pet().n&&!ara()&&!G.est?'crida':null;gira(q,q.fa||d<100?atan2(P.y-q.y,P.x-q.x):q.a0,5*dt)}

// Per a mon3d.js: la paret, com està i on cau l'esprai
const mural=()=>MURAL&&{q:MURAL,e:mis().graf||'',pinta:pintant&&!pintant.fi?{...pintant,...aParet(pintant.x??.5),k:pintant.y??0}:null,botiga:BOTIGA};

/* ---------- El Trenatroman ---------- */
// Un senyor amb nas de pallasso que passeja amunt i avall pel moll tocant la guitarra i cantant (la cançó és a musica.js, i la lletra hi va lligada). Hi és sempre
// via: per on passeja · v: unitats per segon · fel: felicitat que dona escoltar-lo una estona a la vora, un cop cada descans (segons de joc)
const TRENA=(()=>{const via=[[2.3127098,41.4769494],[2.3131404,41.4770870],[2.3143584,41.4773671]].map(p=>K.geo(...p));return{x:via[1][0],y:via[1][1],a:0,v:0,ph:0,n:.93,via,i:2,va:1,quiet:0,sent:0,roba:'#6a4fb3',pan:'#c8a24a',pell:'#e5b48c',cab:'#4a3626',guitarra:1,man:7.3,extres:{cap:['nas'],pit:['guitarra']}}})(),TRE={v:15,fel:8,sent:8,descans:240};
const LLETRA=['Passejo pel port d\'Ocata','amb el nas de color vermell','la guitarra em fa de barca','i el vent em pentina el cabell','Trena-tró, trena-tró!','canta fort, que surt el sol!','Trena-tró, trena-tró!','qui canta no està mai sol!'];
function pasTrena(dt){const q=TRENA,g=K.S.gus||(K.S.gus={}),d=lluny(q,P),prop=!P.car&&!P.aig&&!P.pati&&!P.vol&&d<48;
 // Si t'hi atures a la vora, s'atura i et canta una estona; després continua
 if(prop&&P.v<8&&q.quiet<16){q.quiet+=dt;q.v=0;q.fa='toca';gira(q,atan2(P.y-q.y,P.x-q.x),4*dt);if(!(g.trena>0)&&(q.sent+=dt)>=TRE.sent){q.sent=0;g.trena=TRE.descans;const n=round(K.alegra(TRE.fel));avis(`El Trenatroman t'ha dedicat una cançó${n>0?`: + ${n} de felicitat`:''}`);K.desa()}return}
 if(!prop){q.quiet=max(0,q.quiet-dt);q.sent=0}q.fa=null;
 let[x,y]=q.via[q.i];const D=hypot(x-q.x,y-q.y);if(D<6){if(!q.via[q.i+q.va])q.va*=-1;q.i+=q.va}
 if(gira(q,atan2(y-q.y,x-q.x),2.2*dt)<.6){q.x+=cos(q.a)*TRE.v*dt;q.y+=sin(q.a)*TRE.v*dt}
 // Deixa passar els cotxes
 for(const c of K.cotxes())if(!c.sub&&abs(c.x-q.x)<40&&abs(c.y-q.y)<40){const e=lluny(c,q)||1;if(e<34){const X=q.x+(q.x-c.x)/e*(34-e),Y=q.y+(q.y-c.y)/e*(34-e);if(!K.topa(X,Y,4)){q.x=X;q.y=Y}}}}
// Per a mon3d.js: qui s'ha de dibuixar (el Pablo ja surt amb el Wimpi), i els noms i el que diu cadascú
const FIG=[ENCARNA,EVA,PORTPEIX,TRENA,QUIM?.qui,BOTIGA?.qui].filter(Boolean),figures=()=>ANP.hi?[...FIG,ANP]:FIG;
function xerres(){const m=ara(),c=m?.id=='crancs',l=[];if(ANP.hi&&!ANP.absent&&lluny(ANP,P)<700){const t=m?.id=='tresor'?m:null,r=K.temps()%7;l.push({q:ANP,nom:'Annie',col:'#d9530f',t:!t||ANTIQ.cel>0?null:t.f==2?BUS.dalt()?'El tens? El tens!':null:!t.f&&!BUS.dalt()&&r>4?mis().fets.tresor?'Un altre vaixell? Sort!':mis().fets.noia?'Has vingut! Busca l\'or de l\'àvia!':'Hola, soc l\'Annie! Jo et busco comprador':null})}if(lluny(TRENA,P)<900)l.push({q:TRENA,nom:'Trenatroman',col:'#e8181e',t:'♪ '+LLETRA[floor(K.temps()/4)%8]});
 if(lluny(ENCARNA,P)<900)l.push({q:ENCARNA,nom:'Encarna',col:'#b5492b',t:!m&&!pet().n?diuen(['Ei, reina! Fem una petanca?','Vinga, que se\'m refreda el cafè'],4):null});
 if(lluny(PORTPEIX,P)<900)l.push({q:PORTPEIX,nom:'Pescador',col:'#0b6fa4',cos:-1,t:culC?'Té. I jo no t\'he vist':c&&m.f?null:diuen(c?PESCAM:PESCA,4)});
 if(QUIM&&lluny(QUIM,P)<900)l.push({q:QUIM.qui,nom:'Quim',col:'#1f8f45',t:m?.id=='marley'?m.f?'Que quedi ben maco!':'Els esprais, al polígon':!m&&!mis().fets.marley?diuen(['Ei! Saps pintar?','One love...'],4):null});
 if(BOTIGA&&m?.id=='marley'&&!m.f&&lluny(BOTIGA,P)<900)l.push({q:BOTIGA.qui,nom:'Pintures',col:'#2f4f8a',t:'Esprais de tots els colors!'});
 if(WIM&&lluny(WIM,P)<900){const k=c&&m.f?floor(K.temps()/3)%2:-1,s=K.costat(EVA,PABLO);l.push({q:PABLO,nom:'Pablo',col:'#3d4a5c',cos:-s,t:k==0?WIMPI[0]:null},{q:EVA,nom:'Eva',col:'#2f8f83',cos:s,t:k==1?WIMPI[1]:null})}return l}
function pas(dt){pasGraf(dt);pasPetanca(dt);pasTresor(dt);pasMaleti(dt);pasCrancs(dt);pasTrena(dt);pasFutbol(dt);posaMur();pasPicant(dt);pasNutri(dt);pasBall(dt);pasSos(dt);const m=ara();if(m!=clau)refes();if(m)pasCamio(m);if(m&&LLISTA[m.id].cotxe){pasCotxe(m,dt);if(!G.cursa)avisaObra();return}if(G.cursa)return;avisaObra();
 const v=P.car?hypot(P.car.vx,P.car.vy):0;
 if(m&&LLISTA[m.id].camio){if(cam.hp<=0)return deixa(cam.enf?"El camió s'ha enfonsat: has perdut la feina":'El camió ha quedat destrossat: has perdut la feina');
  if(alCamio()&&!m.f){m.fases[0].punts[0].fet=1;m.f=1;refes();K.desa();avis(LLISTA[m.id].fet(m))}else if(alCamio()!=dalt)refes();
  const z=zones[0];if(!z)return;if(!dalt){carr=0;z.x=cam.x;z.y=cam.y}
  else if(hypot(z.x-cam.x,z.y-cam.y)<z.r&&!cam.sub){if(v>14)carr=0;else if(PUNT[z.k].net&&G.est){carr=0;if((avisat-=dt)<=0){avisat=6;avis('Primer despista la policia')}}else{if(!carr)avis(z.k=='carrega'?'Carregant… No et moguis':'Descarregant… No et moguis');if((carr+=dt)>=TCARR){carr=0;completa(z)}}}else carr=0;
  if(ara()==m){const t=text();if(G.guia?.on!=on||G.guia.txt!=t)K.guiaMissio(on,t)}return}
 if(m&&LLISTA[m.id].pas){LLISTA[m.id].pas(m,dt);if(ara()==m){const t=text();if(G.guia?.on!=on||G.guia.txt!=t)K.guiaMissio(on,t)}return}
 if(m){if(G.est)m.net=0;const t=text();if(G.guia?.on!=on||G.guia.txt!=t)K.guiaMissio(on,t);avisat-=dt;
  if(!(P.terra>0||P.salt>0||P.aig))for(const z of zones)if((!z.mis.bossa||K.enTanca(P.x,P.y)==K.enTanca(z.x,z.y))&&hypot(z.x-P.x,z.y-P.y)<z.r+(P.car?14:0)&&v<140){if(PUNT[z.k].net&&G.est){if(avisat<=0){avisat=6;avis('Primer despista la policia')}break}completa(z);break}
  return}}
// Missió que ofereix el Número ocult. Es guarda fins que s'accepta perquè no canviï cada cop que es penja
const ofertes={};
// z: el lloc on es demana, si no és per telèfon
function telefon(z){const m=ara(),on=z?.fest||'tel';if(m&&on!='petanca')return enCurs();if(G.est)return avis('Primer despista la policia');if(z==ZONAA&&!potSant())return pistaPere();
 // Primer les que encara no s'han fet mai; després, qualsevol menys l'última acceptada
 const tel=Object.keys(LLISTA).filter(k=>!LLISTA[k].lloc),noves=tel.filter(k=>!mis().fets[k]&&k!=mis().ult),id=z?.fest||tria(noves.length?noves:tel.filter(k=>k!=mis().ult||tel.length<2));let oferta=ofertes[on];if(!oferta||K.temps()>oferta.t){const x=LLISTA[id].crea(K.S.mis?.fets?.[id]||0);if(!x)return avis(z?'Ara no hi ha feina':'No contesta ningú');oferta=ofertes[on]={id,x,t:K.temps()+240}}
 const o=oferta;K.plafo(`<h2>${LLISTA[o.id].nom}</h2>${LLISTA[o.id].text(o.x)}`,[[LLISTA[o.id].si||'Accepta la feina',()=>{K.tanca();if(LLISTA[o.id].accepta?.(o.x)===false)return;ofertes[on]=null;if(!z?.fest)mis().ult=o.id;comenca(o.id,o.x)}]])}
function enCurs(){const m=ara();if(!m)return;K.plafo(`<h2>${LLISTA[m.id].nom}</h2><p>${text()}</p><p>${LLISTA[m.id].siDeixa?.(m)||'Si la deixes, no cobres res, però tampoc no pagues res.'}</p>`,[['Continua',K.tanca],['Deixa la missió',()=>{K.tanca();deixa(LLISTA[m.id].plega?'Has trencat el tracte: pagues la multa':'Has deixat la missió')}]])}
const text=()=>{const m=ara();return m&&on?LLISTA[m.id].objectiu(m,on):''};
// Quan t'atrapen: diu quant puja la multa i, si portaves res, la missió s'acaba
function atrapat(){const m=ara(),L=m&&LLISTA[m.id],n=m?L.porta(m):0;if(L?.cotxe&&cot&&P.car==cot){deixa();return{multa:0,txt:'Era el cotxe de l\'encàrrec: perds la feina.'}}if(L?.camio&&alCamio()){deixa();return{multa:0,txt:'Era el camió del festival: perds la feina.'}}if(m?.id=='crancs'&&m.f){deixa();return{multa:0,txt:'Es queden el paquet dels crancs «per analitzar-lo»: perds la feina.'}}{const r=L?.atrapat?.(m);if(r)return r}if(!n||!L.multa)return{multa:0,txt:''};deixa();return{multa:n*L.multa,txt:`Portaves ${paquets(n)}: te'ls prenen, la multa és més alta i perds la feina.`}}
// En saltar una tanca cau tot el que es porta. Es queda a la banda del carrer: si es salta de dins cap a fora, on s'aterra
// Amb X0, Y0 (en caure a una piscina), es queda en aquell punt
function cau(x,y,X0,Y0){const m=ara(),L=m&&LLISTA[m.id];if(!L?.cau||!L.porta(m))return;const dins=K.enTanca(x,y),X=round(X0??(dins?x+P.sx:x-P.sx/4)),Y=round(Y0??(dins?y+P.sy:y-P.sy/4)),v=K.viaProp(X,Y,400),n=v?.e.n||'un camí',k=L.porta(m);
 m.fases[0].punts.forEach(p=>{if(p.fet){delete p.fet;Object.assign(p,{x:X,y:Y,bx:X,by:Y,n,bossa:1})}});m.f=0;refes();K.desa();nota(300,200);avis((k==1?"T'ha caigut la bossa. S'ha quedat ":"T'han caigut les bosses. S'han quedat ")+(X0==null?'al carrer':'a la vora'))}
// Els paquets que es portaven quan t'atrapen, per si la policia proposa un tracte i els torna
const portava=()=>{const m=ara();return m?.id=='paquets'&&LLISTA.paquets.porta(m)?JSON.parse(JSON.stringify(m)):null};
const porta=()=>{const m=ara();return m?LLISTA[m.id].porta(m):0};
munta();posaMur();
// Per a mon3d.js: qui t'ha de donar pebrots, i si ja portes el cistell
const pebrots=()=>{const m=ara();return m?.id=='picant'?{falta:!m.f,cistell:m.don.length>0}:null};
// Per a mon3d.js: el local, la porta i la colla, mentre hi ha partit
const futbol=()=>hiHaFutbol()?{z:CARA,porta:CARA.porta,colla:colla||[],gol:mirant()&&par?.cel>0&&par.ce==0}:null;
return{ANP,llibrePere,pistaPere,potSant,accionsSant,ENCARNA,QUIM,MURAL,BOTIGA,mural,potPintar,pintar,pintant:()=>!!pintant,plegaPintar,TRESOR,ZONAT,ANTIQ,CAMP,maleti:teM,partitVist,NOIA,PISTES,haMenjat,pendent,cita,mostraCita,quan,mira,futbol,potCantar,canta,partit:()=>par,portava,potTracte,tracte,accepta,mur:()=>ara()?.id=='mur'&&ara().f<2,excavadora:()=>exc,AMICS,bafa:()=>bafa,PICANT,menjat,entregaCrancs,wimpi,figures,xerres,crancs,PORTPEIX,trena:TRENA,CRANCS,pebrots,potTastar,tasta,crema,noia,ajudada,SOS,accionsNutri,potBallar,balla,para,esquiva,ballant:()=>bal,informa,FESTIVALS,VORES,munta,camio:()=>cam,cotxe:()=>cot,rellotge,carrega:()=>carr/TCARR,cau,porta,LLISTA,comenca,deixa,pas,telefon,enCurs,text,atrapat,ara,refes}}
