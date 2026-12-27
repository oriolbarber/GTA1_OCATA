/* La música del joc: punk a l'OcataPunk, dub a l'OcataDub, la cançó del Trenatroman i, a les terrasses del port de nit, pop dels vuitanta i rumba. Totes són originals, fetes per a aquest joc.
   Es graven amb musica/compon.py (instruments mostrejats, amplificadors i ecos) i cada una és un fitxer so-*.js. Aquí només es carreguen i es toquen: cap no es baixa fins que t'acostes al lloc on sona.
   const F=Musica(AC,sortida);   un cop per fotograma: F.pas({punk:{vol,pan},dub:{vol,pan},trena:{vol,pan}},temps)
     vol: 0-1, com més a prop més fort i més clar; de lluny només n'arriben els greus · pan: -1 esquerra, 1 dreta · amb vol 0 la prepara però no sona
   PECES: negres per segon, el mateix que TEMPS de persones.js, que fa ballar la gent. Si canvien, també a musica/peces.py
   Musica.so(id,segons,vora,mp3 en base64)   ho crida cada so-*.js. La peça porta vora segons repetits a cada punta: així la volta no es nota, comenci on comenci el descodificador */
const Musica=(()=>{
'use strict';
const{max,min}=Math,PECES={punk:{temps:2.7},dub:{temps:1.17},trena:{temps:2},pop:{temps:2.1},llati:{temps:1.8}},SONS={},FORT=1.25,OBLIT=45;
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
 return{pas,V}}
Musica.so=so;Musica.PECES=PECES;return Musica})();
