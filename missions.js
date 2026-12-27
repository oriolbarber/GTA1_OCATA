/* Missions: feines que s'encarreguen des d'una cabina de telèfon o en un lloc concret del poble (els festivals).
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
     lloc      si hi és, la missió només es dona allà i no des de les cabines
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
// Les cabines, a la vorera de dalt: amb la càmera inclinada, les cases de sota les taparien
function puntCabina(x,y){let m=null,b=1500;for(const e of CARRERS)if(lluny(K.punt(e,e.L/2),{x,y})<b+e.L/2)for(let t=70;t<e.L-70;t+=30)for(const s of[1,-1]){const q=aLaVorera(e,t,s),d=q?lluny(q,{x,y}):b;if(d<b&&q.by<q.y-15&&!K.enTanca(q.bx,q.by)&&!K.topa(q.bx,q.by,13)&&!ZONES.some(z=>lluny(z,q)<170)){b=d;m=q}}return m}
const CABINES=[[18300,12050],[16000,14700],[10700,16500]].map(([x,y],i)=>{const q=puntCabina(x,y);return q&&{...q,id:'tel'+i,k:'tel',n:'Telèfon · '+q.n,col:'#0f7a8a',r:46}}).filter(Boolean);
for(const c of CABINES)K.obstacle(c.bx,c.by,4);
ZONES.push(...CABINES);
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

/* ---------- La noia que s'ha quedat sense benzina ---------- */
// Una noia amb el cotxe aturat arran de vorera, cada cop en un carrer diferent. Se li porta una garrafa plena (index.html, GARRAFA), el cotxe engega i se'n va
// paga i fel: euros i felicitat · torna: segons de joc fins que torna a sortir · prop: a quina distància surt del jugador, com a mínim i com a màxim
// Desat: mis().sos = on és {x,y,a,n,vx,vy (ella, a la vorera),hp} i mis().sosT = segons que falten perquè surti. adeu: {t,f} mentre se'n va, ja ajudada
const SOS={paga:400,fel:35,torna:420,prop:[1000,3400],cotxe:'twin',col:'#8cc63f'};
const NOIA={v:0,ph:0,n:.1,roba:'#1f9e97',pan:'#33305c',pell:'#f8dcc8',cab:'#e4641a',afro:1};
let sosC=null,sosZ=null,adeu=null,sosE=0,sosA=0;
const noia=()=>(mis().sos||adeu)&&!adeu?.dins?NOIA:null;
function puntSos(){for(let i=0;i<1500;i++){const e=tria(CARRERS);if(e.hw<28||e.L<260||e.o)continue;const s=random()<.5?1:-1,t=90+random()*(e.L-180),p=K.punt(e,t),en=(o,l=0)=>[round(p.x-p.dy*o*s+p.dx*l),round(p.y+p.dx*o*s+p.dy*l)],[x,y]=en(e.hw-2),[vx,vy]=en(e.hw+10,10*s),d=lluny(P,{x,y});
  if((d<SOS.prop[0]||d>SOS.prop[1])&&i<1200||[-15,0,15].some(k=>K.topa(x+p.dx*k,y+p.dy*k,9))||K.topa(vx,vy,6)||K.enTanca(x,y)||K.enTanca(vx,vy)||K.PLACES.some(q=>hypot(q.x-x,q.y-y)<70)||ZONES.some(z=>lluny(z,{x,y})<190)||i<900&&K.arbres.some(q=>hypot(q.x-x,q.y-y)<q.r+18)||!K.arriba({x,y}))continue;
  return{x,y,a:atan2(p.dy,p.dx)+(s<0?PI:0),n:e.n,vx,vy,hp:100}}return null}
function treuSos(T){mis().sos=null;mis().sosT=T;if(sosC){sosC.feina=sosC.sos=0;sosC=null}zonaSos()}
// El cercle per parlar-hi, mentre no s'ha acceptat
function zonaSos(){const s=mis().sos,hi=s&&ara()?.id!='noia',i=ZONES.indexOf(sosZ);if(i>=0&&(!hi||sosZ.s!=s)){ZONES.splice(i,1);if(G.dest==sosZ)G.dest=null}
 if(hi&&!ZONES.includes(sosZ))ZONES.push(sosZ={s,x:s.vx,y:s.vy,r:40,k:'ajuda',fest:'noia',id:'noia',n:'Noia sense benzina',col:'#d9530f'})}
function pasSos(dt){const M=mis(),s=M.sos;
 if(adeu){adeu.t+=dt;const c=sosC,N=NOIA;if(!adeu.dins){N.fa=adeu.t<2.6?'contenta':null;if(adeu.t>=2.6){const d=lluny(N,c),v=min(30*dt,d);N.a=atan2(c.y-N.y,c.x-N.x);if(d<c.r+5||adeu.t>8){adeu.dins=1;adeu.t=0}else{N.x+=cos(N.a)*v;N.y+=sin(N.a)*v}}}
  else if(adeu.t>.9){nota(620,0,620);Object.assign(c,{sos:0,feina:0,quiet:false,pl:null,q:null,esp:.4,ben:60});sosC=adeu=null}return}
 if(!s){zonaSos();if(G.cursa||(M.sosT=(M.sosT||0)-dt)>0)return;M.sos=puntSos();if(!M.sos)M.sosT=15;return zonaSos()}
 // Partida desada amb un mapa anterior: si ara hi ha una paret, surt en un altre lloc
 if(!sosC){if(K.topa(s.x,s.y,7)||K.topa(s.vx,s.vy,4)){const q=puntSos();if(!q)return;Object.assign(s,q);refes()}}
 if(!sosC||!K.cotxes().includes(sosC)){sosC=K.creaCotxe(SOS.cotxe,s.x,s.y,s.a,{quiet:true,feina:1,sos:1,pl:{},ben:0,buit:1,hp:s.hp,col:SOS.col,tun:null});Object.assign(NOIA,{x:s.vx,y:s.vy})}
 zonaSos();s.x=round(sosC.x);s.y=round(sosC.y);s.a=sosC.a;s.hp=sosC.hp;
 if(sosC.hp<=0){const j=ara()?.id=='noia';K.creaGent(NOIA.x,NOIA.y,{...NOIA,e:'fuig',t:6,fa:null});treuSos(SOS.torna);if(j)deixa('El seu cotxe ha quedat destrossat: has perdut la feina');return}
 // Fa senyals quan hi ets a prop; si no, espera
 const d=lluny(NOIA,P);NOIA.fa=d<420?'crida':null;let g=atan2(P.y-NOIA.y,P.x-NOIA.x)-NOIA.a||0;if(NOIA.a==null)NOIA.a=0;g-=2*PI*round(g/2/PI);if(d<420)NOIA.a+=g*(1-Math.exp(-5*dt));
 if(d>700)sosA=0;else if(d<330&&!sosA&&!G.est&&!G.cursa&&ara()?.id!='noia'){sosA=1;avis(P.car?'Una noia et fa senyals. Baixa a parlar-hi':'Una noia et fa senyals')}}
// Quan se li acaba d'abocar la garrafa. També val si no s'hi havia parlat abans
function ajudada(){const M=mis();if(!M.sos)return;if(ara()?.id=='noia'){M.ara=null;refes()}M.fets.noia=(M.fets.noia||0)+1;M.sos=null;M.sosT=SOS.torna;adeu={t:0};zonaSos();K.S.din+=SOS.paga;const n=round(K.alegra(SOS.fel));NOIA.a=atan2(P.y-NOIA.y,P.x-NOIA.x);K.desa();nota(523,659,784,1046);avis(`«Ets un sol!» + ${euros(SOS.paga)}${n>0?` i + ${n} de felicitat`:''}`)}
LLISTA.noia={nom:'Sense benzina',multa:0,lloc:'noia',porta:()=>0,
 crea(){const s=mis().sos;return s?{fases:[{k:'garrafa',punts:benz()},{k:'sos',punts:[{x:s.x,y:s.y,n:s.n}]}],paga:SOS.paga}:null},
 text:()=>`<p>${mis().fets.noia?'«Tu altra vegada! Ja ho sé, ja ho sé: hauria de mirar més l\'agulla del dipòsit.':'«Ei! Em pots donar un cop de mà? El cotxe m\'ha deixat tirada, no hi queda ni una gota de benzina.'} Si em portes una garrafa plena, t'ho pago bé.»</p><p>Omple una garrafa en una benzinera${K.S.ga==2?' (ja en portes una de plena)':` (${euros(K.garrafa())})`} i porta-la-hi. Et dona <b>${euros(SOS.paga)}</b> i <b>${SOS.fel} de felicitat</b>.</p>`,
 repassa:m=>{const s=mis().sos;m.fases[0].punts=benz();if(s)Object.assign(m.fases[1].punts[0],{x:s.x,y:s.y,n:s.n});else mis().ara=null},
 objectiu:(m,z)=>m.f?G.est?'Portes la garrafa: despista la policia':`Porta la garrafa a la noia · ${z.lloc}`:`Omple una garrafa · ${z.lloc}`,fet:()=>'',
 pas(m){const f=K.S.ga==2?1:0;if(m.f!=f){m.f=f;const s=mis().sos;if(s)Object.assign(m.fases[1].punts[0],{x:s.x,y:s.y});refes();K.desa()}else if(f&&zones[0]&&sosC){zones[0].x=sosC.x;zones[0].y=sosC.y}}};
const benz=()=>K.benzineres().map(z=>({x:z.x,y:z.y,n:z.n}));

/* ---------- Els pebrots picants ---------- */
// Al Picaña (GUSTOS a index.html) s'han quedat sense pebrots picants: cal anar a l'hort del carrer Agricultura (HORT a index.html), on l'Aleix i l'Az en donen mig cistell cadascun, entre discussió i discussió, i tornar de seguida
// Només es dona al Picaña. plus: propina si arriben a l'hora · ritme: unitats per segon que cal fer pel camí més curt, i marge: segons per sortir de l'hort · dona: segons que triguen a donar-te'ls
// tasta: quants en pots tastar pel camí · foc: segons que dura la coïssor, corrent més i sense cansar-te (P.foc, i ALE.foc a index.html) · carta: què serveix el Picaña un cop feta la missió
// Desat: m.don = qui ja te n'ha donat, m.tasta = quants en pots tastar, m.t = segons que queden per a la propina
const PICANT={paga:500,plus:200,fel:30,ritme:105,marge:20,tasta:2,foc:12,dona:1.3,carta:{que:'Una hamburguesa amb pebrots picants',fel:22,pica:1}},HORT=K.HORT,PIC=K.picanya;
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
const potTastar=()=>{const m=ara();return m?.id=='picant'&&m.don.length>0&&m.tasta>0&&!(P.foc>K.temps())&&!P.car&&!P.pati&&!P.cul&&!P.rob&&!P.va&&!P.aig&&!P.balla&&!P.abr&&!P.ab&&!(P.terra>0)};
function crema(s){P.foc=K.temps()+s;nota(300,500,800,1200)}
function tasta(){if(!potTastar())return;ara().tasta--;crema(PICANT.foc);K.desa();avis('Aaaah, com pica! Corre!')}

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
 for(let i=l.length;i--;)if(l[i]!=P.car&&!l[i].propi&&lluny(l[i],q)<50){if(l[i].pl)l[i].pl.car=null;l.splice(i,1)}
 cot=K.creaCotxe(m.cot.t,p?p.x:q.x,p?p.y:q.y,p?p.a:0,{quiet:true,feina:1,ben:100,tun:null,pl:p||null,...(m.cot.col?{col:m.cot.col}:{})});m.cot.col=cot.col;if(p)p.car=cot}
function pasCotxe(m,dt){
 if(!cot||!m.f&&!K.cotxes().includes(cot))posaCotxe(m);
 if(!K.cotxes().includes(cot)||cot.propi)return deixa('Ja no tens el cotxe: has perdut la feina');
 if(cot.hp<=0)return deixa('El cotxe ha quedat destrossat: has perdut la feina');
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
const PUNT={paquet:{n:'Paquet',col:'#a8641c',r:48,vist:"La policia t'ha vist recollir un paquet"},garrafa:{n:'Benzinera',col:'#0b7285',r:50},hort:{n:'Hort',col:'#c92a1c',r:44},cuina:{n:'Entrega',col:'#c92a1c',r:46,net:1},sos:{n:'Cotxe sense benzina',col:'#d9530f',r:50},entrega:{n:'Entrega',col:'#c2187a',r:56,net:1},camio:{n:'Camió',col:'#2f6fb0',r:50},carrega:{n:'Càrrega',col:'#a8641c',r:62},luxe:{n:'Cotxe',col:'#6a3d9a',r:46},descarrega:{n:'Descàrrega',col:'#c2187a',r:62,net:1},exca:{n:'Excavadora',col:'#b87900',r:50},mur:{n:'Mur',col:'#2f9e44',r:26},torna:{n:'El teu cotxe',col:'#6a3d9a',r:46}};
let vist0=0,zones=[],on=null,clau=null,avisat=0,dalt=null,ring={z:null,n:0,t:0};
const mis=()=>K.S.mis||(K.S.mis={fets:{},ara:null}),ara=()=>{const m=K.S.mis?.ara;return m&&LLISTA[m.id]?m:null};
// Una partida desada amb un mapa anterior: els punts que han quedat dins d'una casa o fora del carrer es mouen al carrer més proper
function repassa(m){for(const f of m.fases)f.punts=f.punts.map(p=>{if(p.fet||!K.topa(p.x,p.y,8)&&K.viaProp(p.x,p.y,91))return p;const q=puntVora(p.x,p.y);return q?{...p,...q}:p});LLISTA[m.id].repassa?.(m)}
// Els punts pendents es veuen com a zones del joc: cercle a terra, icona al mapa i ruta
function refes(){const m=ara();if(m&&clau===null&&!vist0){vist0=1;repassa(m)}clau=m;for(const z of zones){const i=ZONES.indexOf(z);if(i>=0)ZONES.splice(i,1);if(G.dest==z)G.dest=null}zones=[];on=null;if(!m)return K.guiaMissio(null);
 const camio=LLISTA[m.id].camio,cx=LLISTA[m.id].cotxe;dalt=cx?!!cot&&P.car==cot:alCamio();const f=LLISTA[m.id].fase?LLISTA[m.id].fase(m):cx?m.f&&!dalt?{k:'luxe',punts:[{x:cot.x,y:cot.y,n:'el cotxe'}]}:m.fases[m.f]:camio&&!dalt?{k:'camio',punts:[m.cam||m.fases[0].punts[0]].map(c=>({...c,n:m.f?'el camió':m.fases[0].punts[0].n}))}:m.fases[m.f],a=PUNT[f.k];zones=[];for(const p of f.punts){if(p.fet)continue;const j=p.bossa&&zones.find(z=>z.mis.bossa&&z.x==p.x&&z.y==p.y);/* les bosses que han caigut juntes són un sol punt */if(j)j.quants++;else zones.push({...p,k:f.k,mis:p,quants:1,lloc:p.n,n:p.n=='el camió'?'Camió':p.n=='el cotxe'?'Cotxe':f.k=='mur'?p.n:`${p.bossa?'Bosses':a.n} · ${p.n}`,col:a.col,r:p.bossa?40:a.r})}ZONES.push(...zones);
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
const local=(e,q)=>{const x=q.x-e.x,y=q.y-e.y,c=cos(e.a),s=sin(e.a);return[x*c+y*s,y*c-x*s]};
function potBallar(){if(P.abr||P.car||P.sub||P.aig||P.rob||P.va||P.terra>0||P.salt>0||G.cursa||G.est)return null;for(const f of Object.values(FESTIVALS))if(f.muntat){const[u,v]=local(f.esc,P),[a,b,w]=f.zonaBall;if(u>a&&u<b&&abs(v)<w)return f}return null}
// La gent no s'aparta: és ella qui passa entremig
function esquiva(){if(bal)return;for(const f of Object.values(FESTIVALS))if(f.muntat&&lluny(f.esc,P)<340){const rb=RB(f);[...f.public,...f.parro].forEach((o,i)=>{if(o.mv==null&&i%(f.pocs||1)&&!o.cer)return;const x=P.x-o.x,y=P.y-o.y,d=hypot(x,y);if(d<rb){const k=(rb-d)/(d||1);P.x+=d?x*k:rb;P.y+=y*k}});const N=f.nutri;for(const[X,Y,r]of[[N.x,N.y,4.5],[N.cx,N.cy,4]]){const x=P.x-X,y=P.y-Y,d=hypot(x,y);if(d<r&&d){P.x+=x*(r-d)/d;P.y+=y*(r-d)/d}}}}
function balla(){if(bal)return para();const f=potBallar();if(!f)return;bal={f,t:0,s:0,x:P.x,y:P.y};P.balla={estil:f.id,mv:0};P.v=0;for(const o of cercle)o.cer=0;cercle=[];
 // Qui ja és a tocar s'hi queda; si són pocs, n'hi venen dels més propers fins a set
 const l=f.public.filter((o,i)=>i%(f.pocs||1)==0).map(o=>({o,d:lluny(o,P)})).sort((a,b)=>a.d-b.d).slice(0,40),lloc=[],prop=f.id=='punk'?7:9;
 for(const{o,d}of l){if(lloc.length>=7||d>110)break;const a0=atan2(o.y-P.y,o.x-P.x),r=d<19?max(prop,d):13+lloc.length%2*3;let t=null;for(let k=0;k<(d<19?1:13)&&!t;k++){const a=a0+(k%2?1:-1)*ceil(k/2)*.42,q={x:P.x+cos(a)*r,y:P.y+sin(a)*r};if(d<19||!K.topa(q.x,q.y,5)&&!lloc.some(z=>lluny(z,q)<8.5)&&!l.some(z=>z.o!=o&&z.d<26&&lluny(z.o,q)<7))t=q}
  if(t){lloc.push(t);o.cer={...t};cercle.push(o)}}}
function para(){if(!bal)return;if(bal.s>=6)K.alegra(0,'Has ballat amb tothom');P.balla=null;bal=null;for(const o of cercle)o.cer={x:o.x0,y:o.y0,fi:1}}
function pasBall(dt){
 if(bal){const f=bal.f;if(potBallar()!=f||hypot(P.x-bal.x,P.y-bal.y)>12)para();else{bal.t+=dt;P.balla.mv=floor(bal.t/(f.id=='punk'?2.963:6.84))%(f.id=='punk'?6:4);const g=K.S.gus||(K.S.gus={}),b='ball_'+f.id;if(!(g[b]>0)){const n=FEL.s*dt;bal.s+=dt;f.fart=(f.fart||0)+n;K.alegra(n);if(f.fart>=FEL.max){f.fart=0;g[b]=FEL.descans;avis('Quin fart de ballar! Descansa una mica i torna-hi')}}}}
 cercle=cercle.filter(o=>{const q=o.cer,x=q.x-o.x,y=q.y-o.y,d=hypot(x,y);if(d>1.2){const v=min(24*dt,d);o.x+=x/d*v;o.y+=y/d*v;o.balla=null;o.a=atan2(y,x);return true}if(q.fi){o.cer=o.balla=null;return false}o.balla={estil:bal.f.id,mv:bal.f.id=='punk'?(P.balla.mv+o.ph)%6:P.balla.mv};return true});
 // Els que són a prop es giren cap a ella; quan plega, tornen a mirar l'escenari
 for(const f of Object.values(FESTIVALS))if(f.muntat&&(bal?.f==f||f.girat>0)){f.girat=bal?.f==f?3:f.girat-dt;for(const o of f.public){if(o.cer&&!o.balla)continue;const a=bal&&lluny(o,P)<62?atan2(P.y-o.y,P.x-o.x):o.a0;let g=a-o.a;g-=2*PI*round(g/2/PI);o.a+=g*(1-Math.exp(-4*dt))}}}
/* ---------- El Nutri ---------- */
// Un punky de cresta taronja que estira un carretó de la compra ple de cerveses pels festivals muntats. Si t'hi atures a la vora (o amb el botó) et fa una abraçada forta que deixa la felicitat al màxim, compris o no
// carro: on va el carretó respecte d'ell (negatiu, al darrere) · preu: euros d'una cervesa · T: segons d'abraçada · beu: segons bevent · descans: segons fins que torna a abraçar sense demanar-l'hi
const NUT={preu:2,T:3.6,beu:2.2,prop:32,descans:90,carro:-10};let abr=null;
const gira=(o,a,k)=>{let g=a-o.a;g-=2*PI*round(g/2/PI);o.a+=max(-k,min(k,g));return abs(g)},esglao=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const potNutri=()=>!(abr||P.car||P.pati||P.sub||P.aig||P.rob||P.va||P.terra>0||P.salt>0||G.cursa||G.est)&&Object.values(FESTIVALS).find(f=>f.muntat&&lluny(f.nutri,P)<NUT.prop+8)||null;
function abraca(f,cervesa){para();abr=P.abr={f,t:0,z:0,cervesa};P.v=0;nota(523,659);avis(cervesa?'«Fresqueta! I ara, una abraçada!»':'«Vine aquí, una abraçada ben forta!»')}
function compra(f){if(K.S.din<NUT.preu)return avis(`Et falten diners: la cervesa val ${euros(NUT.preu)}`);K.S.din-=NUT.preu;P.ale=1;P.cansat=false;K.desa();abraca(f,1)}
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
function pas(dt){posaMur();pasPicant(dt);pasNutri(dt);pasBall(dt);pasSos(dt);const m=ara();if(m!=clau)refes();if(m)pasCamio(m);if(m&&LLISTA[m.id].cotxe){pasCotxe(m,dt);if(!G.cursa)avisaObra();return}if(G.cursa)return;avisaObra();
 const v=P.car?hypot(P.car.vx,P.car.vy):0;
 if(m&&LLISTA[m.id].camio){if(cam.hp<=0)return deixa('El camió ha quedat destrossat: has perdut la feina');
  if(alCamio()&&!m.f){m.fases[0].punts[0].fet=1;m.f=1;refes();K.desa();avis(LLISTA[m.id].fet(m))}else if(alCamio()!=dalt)refes();
  const z=zones[0];if(!z)return;if(!dalt){carr=0;z.x=cam.x;z.y=cam.y}
  else if(hypot(z.x-cam.x,z.y-cam.y)<z.r&&!cam.sub){if(v>14)carr=0;else if(PUNT[z.k].net&&G.est){carr=0;if((avisat-=dt)<=0){avisat=6;avis('Primer despista la policia')}}else{if(!carr)avis(z.k=='carrega'?'Carregant… No et moguis':'Descarregant… No et moguis');if((carr+=dt)>=TCARR){carr=0;completa(z)}}}else carr=0;
  if(ara()==m){const t=text();if(G.guia?.on!=on||G.guia.txt!=t)K.guiaMissio(on,t)}return}
 if(m&&LLISTA[m.id].pas){LLISTA[m.id].pas(m,dt);if(ara()==m){const t=text();if(G.guia?.on!=on||G.guia.txt!=t)K.guiaMissio(on,t)}return}
 if(m){if(G.est)m.net=0;const t=text();if(G.guia?.on!=on||G.guia.txt!=t)K.guiaMissio(on,t);avisat-=dt;
  if(!(P.terra>0||P.salt>0||P.aig))for(const z of zones)if((!z.mis.bossa||K.enTanca(P.x,P.y)==K.enTanca(z.x,z.y))&&hypot(z.x-P.x,z.y-P.y)<z.r+(P.car?14:0)&&v<140){if(PUNT[z.k].net&&G.est){if(avisat<=0){avisat=6;avis('Primer despista la policia')}break}completa(z);break}
  return}
 // Una cabina sona tres vegades quan t'hi acostes
 const c=CABINES.find(z=>hypot(z.x-P.x,z.y-P.y)<430);if(!c||G.est){if(!c)ring.z=null;return}
 if(ring.z!=c)ring={z:c,n:3,t:0};if(ring.n&&(ring.t-=dt)<=0){ring.n--;ring.t=2.2;nota(1180,1480,1180,1480);if(ring.n==2)avis(P.car?'Sona un telèfon. Baixa a contestar':'Sona un telèfon')}}
// Missió que ofereix la cabina. Es guarda fins que s'accepta perquè no canviï cada cop que es penja
const ofertes={};
// z: el lloc on es demana, si no és una cabina
function telefon(z){const m=ara(),on=z?.fest||'tel';if(m)return enCurs();if(G.est)return avis('Primer despista la policia');
 // Primer les que encara no s'han fet mai; després, qualsevol menys l'última acceptada
 const tel=Object.keys(LLISTA).filter(k=>!LLISTA[k].lloc),noves=tel.filter(k=>!mis().fets[k]&&k!=mis().ult),id=z?.fest||tria(noves.length?noves:tel.filter(k=>k!=mis().ult||tel.length<2));let oferta=ofertes[on];if(!oferta||K.temps()>oferta.t){const x=LLISTA[id].crea(K.S.mis?.fets?.[id]||0);if(!x)return avis(z?'Ara no hi ha feina':'No contesta ningú');oferta=ofertes[on]={id,x,t:K.temps()+240}}
 const o=oferta;K.plafo(`<h2>${LLISTA[o.id].nom}</h2>${LLISTA[o.id].text(o.x)}`,[['Accepta la feina',()=>{ofertes[on]=null;K.tanca();if(!z?.fest)mis().ult=o.id;comenca(o.id,o.x)}]])}
function enCurs(){const m=ara();if(!m)return;K.plafo(`<h2>${LLISTA[m.id].nom}</h2><p>${text()}</p><p>${LLISTA[m.id].siDeixa?.(m)||'Si la deixes, no cobres res, però tampoc no pagues res.'}</p>`,[['Continua',K.tanca],['Deixa la missió',()=>{K.tanca();deixa(LLISTA[m.id].plega?'Has trencat el tracte: pagues la multa':'Has deixat la missió')}]])}
const text=()=>{const m=ara();return m&&on?LLISTA[m.id].objectiu(m,on):''};
// Quan t'atrapen: diu quant puja la multa i, si portaves res, la missió s'acaba
function atrapat(){const m=ara(),L=m&&LLISTA[m.id],n=m?L.porta(m):0;if(L?.cotxe&&cot&&P.car==cot){deixa();return{multa:0,txt:'Era el cotxe de l\'encàrrec: perds la feina.'}}if(L?.camio&&alCamio()){deixa();return{multa:0,txt:'Era el camió del festival: perds la feina.'}}if(!n||!L.multa)return{multa:0,txt:''};deixa();return{multa:n*L.multa,txt:`Portaves ${paquets(n)}: te'ls prenen, la multa és més alta i perds la feina.`}}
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
return{portava,potTracte,tracte,accepta,mur:()=>ara()?.id=='mur'&&ara().f<2,excavadora:()=>exc,AMICS,bafa:()=>bafa,PICANT,pebrots,potTastar,tasta,crema,noia,ajudada,SOS,accionsNutri,potBallar,balla,para,esquiva,ballant:()=>bal,informa,FESTIVALS,VORES,munta,camio:()=>cam,cotxe:()=>cot,rellotge,carrega:()=>carr/TCARR,cau,porta,LLISTA,CABINES,comenca,deixa,pas,telefon,enCurs,text,atrapat,ara,refes}}
