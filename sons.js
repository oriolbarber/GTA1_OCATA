/* Els sons gravats del joc (motors, xocs, derrapades, sirena, alarma, helicòpter, tren, mar, gavines, campanes i passes) i els crèdits de la música i els sons.
   Els sons són tots a so-sorolls.js, que es baixa sol en començar a jugar. Si no hi és, el joc continua amb els sons fets amb codi.
   const SO=Sons(AC,sortida);
     SO.hi(id)                      cert si ja es pot tocar
     SO.toca(id,vol,pan,ritme)      un cop; retorna cert si ha sonat
     SO.bucle(id,vol,pan,ritme)     un cop per fotograma, per als que duren; amb vol 0 s'apaga
     SO.font(id)                    una font en bucle, per a motors.js
   Sons.so({id:[segons,mp3 en base64]})   ho crida so-sorolls.js. Amb segons és un bucle, que porta VORA segons repetits a cada punta; amb 0, un cop sol */
const Sons=(()=>{
'use strict';
const VORA=.1;let arriba=null,dades=null;
const so=d=>{dades=d;arriba?.(d)};
function Sons(AC,out){const B={},L={},ulls={};
 const obre=d=>{for(const id in d){const[D,b64]=d[id],s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<u.length;i++)u[i]=s.charCodeAt(i);const be=b=>{B[id]={b,D}},p=AC.decodeAudioData(u.buffer,be,()=>{});p?.catch?.(()=>{})}dades=null};
 if(dades)obre(dades);else{arriba=obre;const baixa=n=>{const e=document.createElement('script');e.src='so-sorolls.js';e.onload=()=>e.remove();e.onerror=()=>{e.remove();if(n)setTimeout(()=>baixa(n-1),9e3)};document.head.append(e)};baixa(3)}
 const cap=()=>{const g=AC.createGain(),p=AC.createStereoPanner?AC.createStereoPanner():AC.createGain();g.connect(p);p.connect(out);return{g,p}},lim=(v,m)=>Math.max(-m,Math.min(m,v||0));
 const hi=id=>!!B[id];
 function font(id){const q=B[id];if(!q)return null;const s=AC.createBufferSource();s.buffer=q.b;s.loop=true;s.loopStart=VORA/2;s.loopEnd=VORA/2+q.D;s.start(0,VORA/2+Math.random()*q.D);return s}
 function toca(id,vol,pan=0,r=1){const q=B[id];if(!q||!(vol>.004))return false;const v=cap(),s=AC.createBufferSource();s.buffer=q.b;s.playbackRate.value=r;v.g.gain.value=Math.min(1.2,vol);if(v.p.pan)v.p.pan.value=lim(pan,.8);s.connect(v.g);s.start();s.onended=()=>v.p.disconnect();return true}
 function bucle(id,vol,pan=0,r=1){let l=L[id];const t=AC.currentTime;
  if(!(vol>.002)){if(l){l.g.gain.setTargetAtTime(0,t,.07);if(!l.f)l.f=t;else if(t-l.f>.6){l.s.stop();l.p.disconnect();delete L[id]}}return}
  if(!l){const s=font(id);if(!s)return;l=L[id]={...cap(),s};l.g.gain.value=0;s.connect(l.g);s.playbackRate.value=r}
  l.f=0;l.g.gain.setTargetAtTime(vol,t,.07);l.s.playbackRate.setTargetAtTime(r,t,.08);if(l.p.pan)l.p.pan.setTargetAtTime(lim(pan,.8),t,.1)}
 return{hi,toca,bucle,font,B,L}}
Sons.so=so;
// Títol i autoria de cada cançó de fora (musica.js en diu el nom quan comença) i llicències. CC BY obliga a posar-ho i a dir que s'han retallat
const BY='CC BY 4.0',NOSTRA='Original del joc',MACLEOD='Kevin MacLeod (incompetech.com)';
Sons.CANCONS={ghost:['Ghost Surf Rock','Loyalty Freak Music','CC0'],shimmy:['Surf Shimmy',MACLEOD,BY],twango:['Twango','Mr Smith',BY],fifty:['50 Over The Speed Limit','HoliznaCC0','CC0'],komodo:['Komodo Dragon (instrumental)','Lemon Knife',BY],spy:['Big Sky Spy','Mr Smith',BY],punk:['Punk','HoliznaCC0','CC0'],ska:['Blue Ska',MACLEOD,BY],funk:['Make Funk','HoliznaCC0','CC0'],
 dub:['Dub d’Ocata',NOSTRA],llati:['Rumba del port',NOSTRA],pop:['Pop del port',NOSTRA]};
Sons.titol=id=>{const c=Sons.CANCONS[id];return c[1]==NOSTRA?c[0]:`${c[0]}, de ${c[1].replace(/ \(.*/,'')}`};
Sons.credits=()=>`<h3>Música</h3>${[['Conduint',['ghost','shimmy','twango','fifty','komodo']],['Persecucions i missions',['spy']],['OcataPunk',['punk']],['Port de nit',['ska','funk']]].map(([t,l])=>`<p><b>${t}</b><br>${l.map(id=>{const[a,b,c]=Sons.CANCONS[id];return`«${a}», ${b}. ${c}`}).join('<br>')}</p>`).join('')}<p>CC BY 4.0: Licensed under Creative Commons Attribution 4.0, creativecommons.org/licenses/by/4.0. Les cançons estan retallades i amb el volum igualat. La resta de la música és original del joc. A la ràdio del cotxe hi ha també les de l’OcataPunk i del port.</p><p>Les de Mr Smith, Lemon Knife, HoliznaCC0 i Loyalty Freak Music són a freemusicarchive.org.</p><h3>Sons</h3><p>Gravacions de freesound.org, totes CC0, retallades: Renault 19 (lovretta), cotxe al ralentí (jpkweli), moto (lmbubec), camió (ibirdfilm), derrapada (waveplaySFX), alarma i sirena (guitarguy1985), helicòpter (altfuture), tren (felix.blume), onades (monotraum) i campanes (dADDoiT).</p><p>Xocs: rubberduck (opengameart.org) i Kenney (kenney.nl), CC0. Passes: Kenney, CC0. Gavina: Rango Mango (opengameart.org), CC0.</p>`;
return Sons})();
