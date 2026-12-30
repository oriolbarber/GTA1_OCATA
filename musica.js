/* La música del joc. Originals, gravades amb musica/compon.py: el dub de l'OcataDub, la cançó del Trenatroman i la rumba del port (i el pop, que ara no sona enlloc).
   Lliures, d'altres autors (sons.js en té els crèdits i musica/lliures.py les prepara): el punk de l'OcataPunk, l'ska i el funk del port de nit i les de conduir. Cada una és un fitxer so-*.js. Aquí només es carreguen i es toquen: cap no es baixa fins que t'acostes al lloc on sona.
   const F=Musica(AC,sortida);   un cop per fotograma: F.pas({punk:{vol,pan},dub:{vol,pan},trena:{vol,pan}},temps)
     vol: 0-1, com més a prop més fort i més clar; de lluny només n'arriben els greus · pan: -1 esquerra, 1 dreta · amb vol 0 la prepara però no sona
   F.radio(mena,vol,avisa)   un cop per fotograma: 'cotxe' (les de l'estil triat), 'caca' (persecucions i missions) o res. Cada cançó continua on era; avisa(id) quan en comença una
   F.tria(estil,id)   canvia d'estil o posa una cançó; retorna l'estil que queda · F.salta(d)   1 la següent, -1 l'anterior; retorna quina és · F.estat()   què sona, per a la pantalla de radio.js · F.an   analitzador, per a les barres
   PER AFEGIR UNA CANÇÓ A LA RÀDIO: el fitxer so-ID.js, una entrada a RADIO (ID:'estil'), i títol i autoria a Sons.CANCONS (sons.js). Un estil sense cançons no surt; un de nou va a ESTILS. BARREJA són les que sonen si no es tria res
   PECES: negres per segon, el mateix que TEMPS de persones.js, que fa ballar la gent. Si canvien, també a musica/peces.py
   Musica.so(id,segons,vora,mp3 en base64)   ho crida cada so-*.js. La peça porta vora segons repetits a cada punta: així la volta no es nota, comenci on comenci el descodificador */
const Musica=(()=>{
'use strict';
const{max,min}=Math,BARREJA=['ghost','shimmy','twango','fifty','komodo'],
 RADIO={ghost:'surf',shimmy:'surf',twango:'western',fifty:'rock',komodo:'rock',punk:'rock',funk:'funk',ska:'reggae',dub:'reggae',llati:'rumba',pop:'pop'},
 ESTILS={barreja:['Barreja','#8ff5e6'],surf:['Surf','#4fc3ff'],rock:['Rock','#ff7a4d'],funk:['Funk','#ff6fc4'],reggae:['Reggae','#7fe070'],western:['Western','#ffb84d'],disco:['Disco','#d39bff'],rumba:['Rumba','#ffe04d'],pop:['Pop 80','#b9a4ff']},
 deEstil=k=>k=='barreja'?BARREJA:Object.keys(RADIO).filter(id=>RADIO[id]==k),PECES={punk:{temps:2},ska:{temps:110/60},funk:{temps:1.65},dub:{temps:1.17},trena:{temps:2},pop:{temps:2.1},llati:{temps:1.8}},SONS={},FORT=1.25,OBLIT=45;
function so(id,D,vora,b64){const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<u.length;i++)u[i]=s.charCodeAt(i);SONS[id]?.be({D,vora,b:u.buffer})}
const baixa=id=>(SONS[id]||(SONS[id]=(()=>{const o={};o.p=new Promise((be,mal)=>{o.be=be;const e=document.createElement('script');e.src=`so-${id}.js`;e.onload=()=>e.remove();e.onerror=()=>{e.remove();delete SONS[id];mal()};document.head.append(e)});return o})())).p;
// Es descodifica a 32 kHz per gastar menys memòria. Els navegadors vells volen la forma amb funcions
function obre(AC,b){const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;let A=AC;try{A=new OC(2,1,32000)}catch{}return new Promise((be,mal)=>{const p=A.decodeAudioData(b.slice(0),be,mal);p?.catch?.(mal)})}
function Musica(AC,out){const V={};
 const veu=id=>{const g=AC.createGain(),l=AC.createBiquadFilter(),p=AC.createStereoPanner?AC.createStereoPanner():AC.createGain();g.gain.value=0;l.type='lowpass';l.frequency.value=300;l.Q.value=.4;l.connect(g);g.connect(p);p.connect(out);return{g,l,p,b:null,s:null,mut:0,fora:0,espera:0}};
 const prepara=(id,v)=>{v.espera=1;baixa(id).then(q=>obre(AC,q.b).then(b=>{v.b=b;v.D=q.D;v.vora=q.vora;v.espera=0})).catch(()=>{setTimeout(()=>{v.espera=0},8e3)})};
 // Comença pel lloc que toca perquè el públic balli a temps, i després corregeix la velocitat una mica (com a molt un 1 %)
 function pas(l,temps){const t=AC.currentTime,s=(p,x,k)=>p.setTargetAtTime(x,t,k);
  for(const id in PECES){const q=l[id];let v=V[id];if(!v){if(!q)continue;v=V[id]=veu(id)}const vol=q?q.vol:0,dt=min(.2,max(0,t-(v.t??t)));v.t=t;
   // Lluny una bona estona, se n'allibera la memòria
   if(q)v.fora=0;else if((v.fora+=dt)>OBLIT&&!v.s)v.b=null;
   if(v.s){v.pos+=dt*v.s.playbackRate.value;const c=2/PECES[id].temps;let e=(temps-v.pos)%c;if(e>c/2)e-=c;if(e<-c/2)e+=c;v.e=e;v.s.playbackRate.value=1+max(-.01,min(.01,e*.15))}
   if(q&&!v.b&&!v.espera)prepara(id,v);
   if(!vol){s(v.g.gain,0,.12);if(v.s&&(v.mut+=dt)>1.5){v.s.stop();v.s.disconnect();v.s=null}continue}v.mut=0;
   if(!v.b)continue;if(!v.s){const x=v.s=AC.createBufferSource();x.buffer=v.b;x.loop=true;x.loopStart=v.vora/2;x.loopEnd=v.vora/2+v.D;x.connect(v.l);v.pos=temps%v.D;x.start(0,v.vora/2+(v.pos+v.vora/2)%v.D)}
   s(v.g.gain,vol*FORT,.12);s(v.l.frequency,220+15000*vol*vol,.12);if(v.p.pan)s(v.p.pan,max(-.7,min(.7,q.pan||0)),.15)}}

 // La ràdio: dos canals, el del cotxe i el de les persecucions, que mai no sonen alhora. r.b: la cançó oberta · r.pos: per on anava · r.T: quant dura
 // Les peces fetes per repetir-se (vora) fan dues voltes i s'apaguen a poc a poc
 const R={},fet=[],an=AC.createAnalyser();an.fftSize=1024;an.smoothingTimeConstant=.6;an.minDecibels=-78;an.maxDecibels=-14;let sona=null,estil='barreja',cua=[];
 const seguent=ex=>{if(!cua.length){const l=[...deEstil(estil)];while(l.length)cua.push(l.splice(Math.random()*l.length|0,1)[0]);if(cua.length>1&&cua[0]==ex)cua.push(cua.shift())}return cua.shift()};
 const calla=r=>{if(r.s){const s=r.s;r.s=null;s.stop();s.disconnect()}},nova=(r,id)=>{calla(r);r.pos=0;r.dit=0;if(r.id==id&&r.b)return;r.id=id;r.b=null;r.err=0};
 const canal=(k,id)=>{if(!R[k]){const g=AC.createGain();g.gain.value=0;g.connect(out);R[k]={g,id:id||(k=='caca'?'spy':seguent()),pos:0,fora:0,mut:0}}return R[k]};
 const apunta=r=>{fet.push(r.id);if(fet.length>30)fet.shift()};
 const carrega=(r,k)=>{const id=r.id;r.espera=id;baixa(id).then(q=>obre(AC,q.b).then(b=>{delete SONS[id];if(r.id==id){r.b=b;r.err=0;r.vora=q.vora;r.D=q.D;r.T=q.vora?q.D*2:b.duration}if(r.espera==id)r.espera=0})).catch(()=>{if(r.id!=id)return;r.err=1;setTimeout(()=>{if(r.id!=id)return;r.espera=0;if(k=='cotxe')r.id=seguent(id)},8e3)})};
 function radio(mena,vol,avisa){const t=AC.currentTime;sona=mena||null;if(mena)canal(mena);
  for(const k in R){const r=R[k],dt=min(.2,max(0,t-(r.t??t))),v=k==mena?vol:0;r.t=t;if(r.s)r.pos+=dt;
   if(!v){r.g.gain.setTargetAtTime(0,t,.25);if(r.s&&(r.mut+=dt)>1.5)calla(r);if((r.fora+=dt)>OBLIT)r.b=null;continue}r.mut=r.fora=0;
   if(!r.b){if(r.espera!=r.id)carrega(r,k);continue}
   if(r.pos>=r.T-.05){if(k=='caca'){calla(r);r.pos=0}else{apunta(r);nova(r,seguent(r.id));continue}}
   if(!r.s){const s=r.s=AC.createBufferSource();s.buffer=r.b;if(r.vora){s.loop=true;s.loopStart=r.vora/2;s.loopEnd=r.vora/2+r.D}s.connect(r.g);s.connect(an);s.start(0,r.vora?r.vora/2+r.pos%r.D:r.pos);if(!r.dit){r.dit=1;avisa?.(r.id)}}
   r.g.gain.setTargetAtTime(v*(r.vora?min(1,(r.T-r.pos)/3):1),t,.35)}}
 // Enrere: si la cançó fa estona que sona, torna a començar; si no, la d'abans
 function salta(d=1){const r=canal('cotxe');if(d<0){if(r.pos<4&&fet.length)nova(r,fet.pop());else nova(r,r.id)}else{apunta(r);nova(r,seguent(r.id))}r.dit=1;return r.id}
 // Canviar d'estil no talla la cançó que sona si ja n'és
 function tria(k,id){if(k&&ESTILS[k]&&deEstil(k).length&&k!=estil){estil=k;cua=[]}if(id&&RADIO[id]){if(!deEstil(estil).includes(id))estil=RADIO[id];cua=[]}
  const r=R.cotxe;if(id&&RADIO[id]){if(!r)canal('cotxe',id);else if(r.id!=id){apunta(r);nova(r,id);r.dit=1}}else if(r&&!deEstil(estil).includes(r.id)){apunta(r);nova(r,seguent(r.id));r.dit=1}return estil}
 const ara=()=>sona=='caca'?'spy':R.cotxe?.id||null,estat=()=>{const r=R[sona||'cotxe'];return r?{mena:sona,id:r.id,estilC:RADIO[r.id],pos:r.pos,T:r.b?r.T:0,carrega:!r.b,err:!!r.err,sona:!!sona&&!!r.s}:null};
 return{pas,V,radio,salta,tria,ara,estat,an,R}}
Musica.so=so;Musica.PECES=PECES;Musica.RADIO=RADIO;Musica.ESTILS=ESTILS;Musica.deEstil=deEstil;return Musica})();
