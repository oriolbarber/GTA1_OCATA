/* Missions: feines que s'encarreguen des d'una cabina de telèfon.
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
   Un tipus de punt nou (k) necessita un aspecte a PUNT i una icona a PIC, a index.html.
   La missió en marxa és a S.mis.ara i la ruta la posa guiaMissio(). */
function Missions(K){
'use strict';
const{P,G,ZONES,ARES,euros,avis,nota}=K,{random,floor,hypot,round,min,max}=Math,tria=a=>a[floor(random()*a.length)],lluny=(a,b)=>hypot(a.x-b.x,a.y-b.y);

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

/* ---------- Llista de missions ---------- */
const al=n=>n.startsWith('el ')?'al '+n.slice(3):'a '+n,NUM=['zero','un','dos','tres','quatre','cinc'],paquets=n=>n==1?'1 paquet':n+' paquets';
const LLISTA={
 paquets:{nom:'Els paquets',multa:2000,cau:1,
  crea(n){const k=min(5,2+n),l=[],fi=LLIURA();for(let i=0;i<k;i++){const q=puntAtzar(l.at(-1)||P,1500,5200,fi?[fi,...l]:l);if(q)l.push(q)}
   return l.length&&fi?{fases:[{k:'paquet',punts:l},{k:'entrega',punts:[fi]}],paga:1200*l.length,plus:300*l.length}:null},
  text:m=>{const n=m.fases[0].punts.length;return`<p>«Tinc ${NUM[n]} paquets amagats pel poble. Recull-los i porta'ls <b>${al(m.fases[1].punts[0].n)}</b>. No preguntis què hi ha.»</p><p>Et paguen <b>${euros(m.paga)}</b>, i <b>${euros(m.plus)}</b> més si la policia no et busca en cap moment.</p><p>Si t'atrapen, perds els paquets i pagues <b>${euros(LLISTA.paquets.multa)}</b> més de multa per cada un que portis.</p>`},
  porta:m=>m.fases[0].punts.filter(p=>p.fet).length,
  repassa:m=>{const fi=LLIURA();if(fi)m.fases[1].punts=[fi]},
  objectiu:(m,z)=>{if(z.mis.bossa)return'Recull les bosses que t\'han caigut';const n=m.fases[0].punts.length,f=LLISTA.paquets.porta(m);return m.f?G.est?`Portes ${paquets(n)}: despista la policia`:`Porta els paquets ${al(z.lloc)}`:`Paquets: ${f} de ${n} · ${z.lloc}`},
  fet:(m,f,p)=>{const q=m.fases[0].punts.filter(p=>!p.fet).length;return q?`Paquet recollit. ${q==1?'En queda un':'En queden '+NUM[q]}`:`Ja els tens tots. Porta'ls ${al(m.fases[1].punts[0].n)}`}}};

/* ---------- Motor ---------- */
// Aspecte dels punts i què ha de passar per completar-los
const PUNT={paquet:{n:'Paquet',col:'#a8641c',r:48,vist:"La policia t'ha vist recollir un paquet"},entrega:{n:'Entrega',col:'#c2187a',r:56,net:1}};
let vist0=0,zones=[],on=null,clau=null,avisat=0,ring={z:null,n:0,t:0};
const mis=()=>K.S.mis||(K.S.mis={fets:{},ara:null}),ara=()=>{const m=K.S.mis?.ara;return m&&LLISTA[m.id]?m:null};
// Una partida desada amb un mapa anterior: els punts que han quedat dins d'una casa o fora del carrer es mouen al carrer més proper
function repassa(m){for(const f of m.fases)f.punts=f.punts.map(p=>{if(p.fet||!K.topa(p.x,p.y,8)&&K.viaProp(p.x,p.y,91))return p;const q=puntVora(p.x,p.y);return q?{...p,...q}:p});LLISTA[m.id].repassa?.(m)}
// Els punts pendents es veuen com a zones del joc: cercle a terra, icona al mapa i ruta
function refes(){const m=ara();if(m&&clau===null&&!vist0){vist0=1;repassa(m)}clau=m;for(const z of zones){const i=ZONES.indexOf(z);if(i>=0)ZONES.splice(i,1);if(G.dest==z)G.dest=null}zones=[];on=null;if(!m)return K.guiaMissio(null);
 const f=m.fases[m.f],a=PUNT[f.k];zones=[];for(const p of f.punts){if(p.fet)continue;const j=p.bossa&&zones.find(z=>z.mis.bossa&&z.x==p.x&&z.y==p.y);/* les bosses que han caigut juntes són un sol punt */if(j)j.quants++;else zones.push({...p,k:f.k,mis:p,quants:1,lloc:p.n,n:`${p.bossa?'Bosses':a.n} · ${p.n}`,col:a.col,r:p.bossa?40:a.r})}ZONES.push(...zones);
 // La ruta va al que és més a prop pels carrers
 const d=zones.length>1?K.distancia():null;on=d?zones.map(z=>[d(z),z]).sort((a,b)=>a[0]-b[0])[0][1]:zones[0];K.guiaMissio(on,text())}
function comenca(id,m){mis().ara={id,f:0,net:1,...m};refes();K.desa();nota(660,880);avis(`Missió: ${LLISTA[id].nom}`)}
function deixa(txt){if(!ara())return;mis().ara=null;refes();K.desa();if(txt)avis(txt)}
function guanya(m){const e=m.paga+(m.net?m.plus||0:0),s=mis();s.fets[m.id]=(s.fets[m.id]||0)+1;s.ara=null;K.S.din+=e;refes();K.desa();nota(523,659,784,1046);avis(`Feina feta: + ${euros(e)}${m.net&&m.plus?', amb el plus per discreció':''}`)}
function completa(z){const m=ara(),f=m.fases[m.f],a=PUNT[f.k];const jun=z.mis.bossa;for(const p of f.punts)if(p==z.mis||jun&&p.bossa&&p.x==z.x&&p.y==z.y){p.fet=1;delete p.bossa}const poli=a.vist&&K.testimoni({x:z.x,y:z.y})=='poli';
 if(f.punts.every(p=>p.fet)&&++m.f>=m.fases.length)return guanya(m);
 const t=LLISTA[m.id].fet(m,f,z.mis);refes();K.desa();nota(784,988);avis(t);if(poli&&!G.est)K.delicte(1,a.vist)}
function pas(dt){const m=ara();if(m!=clau)refes();if(G.cursa)return;
 const v=P.car?hypot(P.car.vx,P.car.vy):0;
 if(m){if(G.est)m.net=0;const t=text();if(G.guia?.on!=on||G.guia.txt!=t)K.guiaMissio(on,t);avisat-=dt;
  if(!(P.terra>0||P.salt>0||P.aig))for(const z of zones)if((!z.mis.bossa||K.enTanca(P.x,P.y)==K.enTanca(z.x,z.y))&&hypot(z.x-P.x,z.y-P.y)<z.r+(P.car?14:0)&&v<140){if(PUNT[z.k].net&&G.est){if(avisat<=0){avisat=6;avis('Primer despista la policia')}break}completa(z);break}
  return}
 // Una cabina sona tres vegades quan t'hi acostes
 const c=CABINES.find(z=>hypot(z.x-P.x,z.y-P.y)<430);if(!c||G.est){if(!c)ring.z=null;return}
 if(ring.z!=c)ring={z:c,n:3,t:0};if(ring.n&&(ring.t-=dt)<=0){ring.n--;ring.t=2.2;nota(1180,1480,1180,1480);if(ring.n==2)avis(P.car?'Sona un telèfon. Baixa a contestar':'Sona un telèfon')}}
// Missió que ofereix la cabina. Es guarda fins que s'accepta perquè no canviï cada cop que es penja
let oferta=null;
function telefon(){const m=ara();if(m)return enCurs();if(G.est)return avis('Primer despista la policia');
 const id=tria(Object.keys(LLISTA));if(!oferta||K.temps()>oferta.t){const x=LLISTA[id].crea(K.S.mis?.fets?.[id]||0);if(!x)return avis('No contesta ningú');oferta={id,x,t:K.temps()+240}}
 const o=oferta;K.plafo(`<h2>${LLISTA[o.id].nom}</h2>${LLISTA[o.id].text(o.x)}`,[['Accepta la feina',()=>{oferta=null;K.tanca();comenca(o.id,o.x)}]])}
function enCurs(){const m=ara();if(!m)return;K.plafo(`<h2>${LLISTA[m.id].nom}</h2><p>${text()}</p><p>Si la deixes, no cobres res, però tampoc no pagues res.</p>`,[['Continua',K.tanca],['Deixa la missió',()=>{K.tanca();deixa('Has deixat la missió')}]])}
const text=()=>{const m=ara();return m&&on?LLISTA[m.id].objectiu(m,on):''};
// Quan t'atrapen: diu quant puja la multa i, si portaves res, la missió s'acaba
function atrapat(){const m=ara(),L=m&&LLISTA[m.id],n=m?L.porta(m):0;if(!n||!L.multa)return{multa:0,txt:''};deixa();return{multa:n*L.multa,txt:`Portaves ${paquets(n)}: te'ls prenen, la multa és més alta i perds la feina.`}}
// En saltar una tanca cau tot el que es porta. Es queda a la banda del carrer: si es salta de dins cap a fora, on s'aterra
// Amb X0, Y0 (en caure a una piscina), es queda en aquell punt
function cau(x,y,X0,Y0){const m=ara(),L=m&&LLISTA[m.id];if(!L?.cau||!L.porta(m))return;const dins=K.enTanca(x,y),X=round(X0??(dins?x+P.sx:x-P.sx/4)),Y=round(Y0??(dins?y+P.sy:y-P.sy/4)),v=K.viaProp(X,Y,400),n=v?.e.n||'un camí',k=L.porta(m);
 m.fases[0].punts.forEach(p=>{if(p.fet){delete p.fet;Object.assign(p,{x:X,y:Y,bx:X,by:Y,n,bossa:1})}});m.f=0;refes();K.desa();nota(300,200);avis((k==1?"T'ha caigut la bossa. S'ha quedat ":"T'han caigut les bosses. S'han quedat ")+(X0==null?'al carrer':'a la vora'))}
const porta=()=>{const m=ara();return m?LLISTA[m.id].porta(m):0};
return{cau,porta,LLISTA,CABINES,comenca,deixa,pas,telefon,enCurs,text,atrapat,ara,refes}}
