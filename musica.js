/* La música dels festivals, punk a l'OcataPunk i dub a l'OcataDub, la cançó del Trenatroman, que passeja pel port amb la guitarra, i la de les terrasses del port de nit, pop de sintetitzadors i rumba. Totes són originals, fetes per a aquest joc.
   No hi ha cap gravació: el navegador les toca un sol cop (OfflineAudioContext, fora del fil del joc), quan t'acostes a un festival muntat, i després es repeteixen.
   const F=Musica(AC,sortida);   un cop per fotograma: F.pas({punk:{vol,pan},dub:{vol,pan},trena:{vol,pan}},temps)
     vol: 0-1, com més a prop de l'escenari més fort i més clar; de lluny només n'arriben els greus · pan: -1 esquerra, 1 dreta · amb vol 0 la prepara però no sona
   temps (de PECES): negres per segon, el mateix que TEMPS de persones.js, que fa ballar la gent
   Els compassos són de 4 temps. Notes en números MIDI: 40 és el mi greu de la guitarra, 69 el la de 440 Hz. */
const Musica=(()=>{
'use strict';
const {PI,sin,pow,tanh,min,max,abs,exp,floor,round,random,sqrt}=Math,hz=n=>440*pow(2,(n-69)/12);
const corba=k=>{const c=new Float32Array(1025);for(let i=0;i<1025;i++)c[i]=tanh((i/512-1)*k)/tanh(k);return c};
const atzar=s=>()=>(s=s*16807%2147483647)/2147483647;
/* ---------- Instruments, sobre un context A i amb sortida a O ---------- */
function banda(A,O){
 const r=atzar(77),N=A.sampleRate,so=A.createBuffer(1,N*2,N),d=so.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=r()*2-1;
 const guany=(v,o)=>{const g=A.createGain();g.gain.value=v;o&&g.connect(o);return g},filtre=(t,f,q,o,db)=>{const b=A.createBiquadFilter();b.type=t;b.frequency.value=min(f,N*.45);b.Q.value=q;if(db)b.gain.value=db;o&&b.connect(o);return b};
 const pan=(x,o)=>{if(!A.createStereoPanner)return guany(1,o);const p=A.createStereoPanner();p.pan.value=x;p.connect(o);return p};
 const forma=(k,o)=>{const w=A.createWaveShaper();w.curve=corba(k);w.oversample='2x';w.connect(o);return w};
 // Sala: una cua de soroll que s'apaga
 const sala=(s,o,v)=>{const c=A.createConvolver(),n=floor(s*N),b=A.createBuffer(2,n,N);for(let k=0;k<2;k++){const x=b.getChannelData(k);let y=0;for(let i=0;i<n;i++){y+=((r()*2-1)-y)*.45;x[i]=y*exp(-5.5*i/n)}}c.buffer=b;c.connect(guany(v,o));return c};
 // Cada instrument és un sol so continu que s'obre i es tanca: si cada cop en creés un de nou, tocar la peça costaria deu vegades més
 const FI=A.length/N,VEUS=new Map(),un=(o,k,f)=>{let m=VEUS.get(o);if(!m)VEUS.set(o,m={});return m[k]||(m[k]=f())};
 const cau=(p,t,v,s,a=.001)=>{p.setTargetAtTime(v,t,a);p.setTargetAtTime(0,t+a*4,s/4.5)};
 const osc=(t,f,o,det=0)=>{const x=A.createOscillator();x.type=t;x.frequency.value=f;x.detune.value=det;x.connect(o);x.start(0);x.stop(FI);return x};
 const brunz=A.createBufferSource();brunz.buffer=so;brunz.loop=true;brunz.start(0);
 const soroll=(t,v,s,f,q,tipus,o,a)=>cau(un(o,[f,q,tipus]+'',()=>{const g=guany(0,o);brunz.connect(filtre(tipus,f,q,g));return g.gain}),t,v,s,a);
 // Cops amb to: comencen aguts i cauen de seguida
 const colp=(k,tipus,t,f0,f1,b,v,s,o)=>{const x=un(o,k,()=>{const g=guany(0,o);return{g:g.gain,o:osc(tipus,f1,g)}});cau(x.g,t,v,s);x.o.frequency.setValueAtTime(f0,t);x.o.frequency.setTargetAtTime(f1,t,b)};
 const bombo=(t,v,o,f=52,s=.2)=>{colp('bombo','sine',t,f*3.6,f,.016,v,s,o);soroll(t,v*.35,.018,3200,.7,'bandpass',o)};
 const caixa=(t,v,o,s=.15)=>{colp('caixa','triangle',t,330,185,.014,v*.7,.1,o);soroll(t,v*.9,s,2300,.6,'bandpass',o);soroll(t,v*.45,s*.8,5200,.5,'highpass',o)};
 const tom=(t,f,v,o)=>{colp('tom','sine',t,f*1.7,f,.022,v,.24,o);soroll(t,v*.25,.03,1500,.7,'bandpass',o)};
 const plat=(t,v,s,o,f=7000)=>soroll(t,v,s,f,.6,'highpass',o);
 const xoc=(t,v,o)=>{soroll(t,v,1.3,4600,.4,'highpass',o);soroll(t,v*.6,.6,3100,1.5,'bandpass',o)};
 return{un,guany,filtre,pan,forma,sala,cau,osc,soroll,bombo,caixa,tom,plat,xoc,r}}

/* ---------- OcataPunk: 32 compassos a 162 per minut ---------- */
// Cada compàs, vuit corxeres amb la fonamental de l'acord; 0 és silenci i en negatiu, ofegada amb la mà
const RIFF=[[40,-40,-40,43,-40,-40,45,43],[40,-40,-40,43,45,0,47,45],[43,-43,43,43,45,-45,45,47],[45,45,-45,45,50,50,47,45]],
 TORNADA=[[43,43,43,43,43,43,43,43],[50,50,50,50,50,50,49,49],[40,40,40,40,40,40,40,40],[48,48,48,48,48,48,50,50]],
 // Cor de la tornada: compàs, temps, durada en temps, nota
 COR=[[0,0,1.5,62],[0,1.5,.5,62],[0,2,1.9,59],[1,0,1.5,57],[1,1.5,.5,59],[1,2,1.9,57],[2,0,1,55],[2,1,1,59],[2,2,1.5,64],[2,3.5,.5,62],[3,0,3,60],[4,0,1.5,62],[4,1.5,.5,62],[4,2,1.9,59],[5,0,1,57],[5,1,1,62],[5,2,1.9,66],[6,0,1.5,67],[6,1.5,.5,66],[6,2,1.9,64],[7,0,1,60],[7,1,1,62],[7,2,1.7,64]],
 SOLO=[[76,79,81,79,76,74,71,74],[76,0,79,81,83,81,79,76],[79,79,81,83,86,83,81,79],[81,0,81,83,88,0,86,83]];
function punk(A,O,neg){
 const B=banda(A,O),{guany,filtre,pan,forma,sala,osc,cau,r}=B,c8=neg/2,bar=neg*4,mix=guany(1,O),sal=sala(.7,mix,.16),bat=guany(.95,mix);bat.connect(sal);
 const part=b=>b<4?'intro':b<12?'estrofa':b<20?'tornada':b<24?'solo':'tornada',ac=b=>part(b)=='tornada'?TORNADA[(b-(b<20?12:24))%4]:RIFF[b%4],FI=32*bar;
 // Dues guitarres, una a cada banda, i el baix
 for(const[k,x]of[[0,-.75],[1,.75]]){const p=pan(x,mix),post=guany(.30,p),cab=filtre('lowpass',4300,.8,filtre('peaking',2300,1,filtre('highpass',95,.7,post),5)),w=forma(9,filtre('peaking',650,.9,cab,-4)),env=guany(0,filtre('highpass',120,.7,w)),os=[0,7,12].map(i=>{const g=guany(i?.24:.3,env);return[i,osc('sawtooth',82,g,(k?7:-6)+i*.4),osc('sawtooth',82,g,k?-9:10)]});p.connect(guany(.25,sal));
  for(let b=0;b<32;b++)ac(b).forEach((n,i)=>{if(b<2&&k)return;const t=b*bar+i*c8+(k?.006:0)+r()*.004,mut=n<0,m=abs(n),e=env.gain;if(!n||b==31&&i>3){e.setTargetAtTime(0,t,.012);return}for(const[d,...l]of os)for(const o of l)o.frequency.setValueAtTime(hz(m+d),t);
   const V=.85*(i%2?.86:1);e.setTargetAtTime(0,max(0,t-.012),.004);e.setTargetAtTime(V,t,.003);e.setTargetAtTime(mut?0:V*.62,t+.03,mut?.022:.12)});env.gain.setTargetAtTime(0,FI-.02,.004)}
 {const g=guany(.40,mix),w=forma(3,filtre('lowpass',1500,.7,g)),e=guany(0,w),os=[osc('sawtooth',41,guany(.5,e)),osc('square',41,guany(.25,e),4)];for(let b=2;b<32;b++)ac(b).forEach((n,i)=>{const t=b*bar+i*c8;if(!n||b==31&&i>3)return e.gain.setTargetAtTime(0,t,.01);for(const o of os)o.frequency.setValueAtTime(hz(abs(n)-12),t);e.gain.setTargetAtTime(.2,max(0,t-.01),.004);e.gain.setTargetAtTime(.9,t,.003);e.gain.setTargetAtTime(.6,t+.03,.08)});e.gain.setTargetAtTime(0,FI-.02,.004)}
 // Bateria: bombo, caixa, dos bombos, caixa
 for(let b=0;b<32;b++){const t0=b*bar,P=part(b),T=i=>t0+i*c8;if(b<2){if(b)for(let i=0;i<8;i++)B.tom(T(i),i%2?95:80,.35+.05*i,bat);continue}
  const final=b==31||b==11||b==23;if([2,4,12,16,20,24,28].includes(b))B.xoc(T(0),.42,bat);
  for(const i of[0,3,4])B.bombo(T(i),.95,bat);if(b%4==3)B.bombo(T(7),.8,bat);
  if(final){B.caixa(T(2),.75,bat);for(let i=4;i<8;i++){B.caixa(T(i),.55+.06*i,bat,.11);if(i>5)B.tom(T(i)+c8/2,i==6?130:90,.7,bat)}}else{B.caixa(T(2),.8,bat);B.caixa(T(6),.84,bat)}
  for(let i=0;i<8;i++)P=='tornada'?i%2||B.plat(T(i),.26,.34,bat,5200):B.plat(T(i),i%2?.12:.2,i%2?.05:.08,bat,7400)}
 // Veus: moltes serres una mica desafinades passades per la forma de la boca
 const veus=(t,s,n,F,v,n0)=>{const V=B.un(mix,F[0][0],()=>{const g=guany(0,mix),fs=F.map(([f,a,q])=>filtre('bandpass',f,q,guany(a,g)));g.connect(guany(.5,sal));return{g:g.gain,o:[0,1,2,3,4].map(k=>{const p=guany(.3);for(const f of fs)p.connect(f);return osc('sawtooth',200,p,(k-2)*13+r()*8)})}});
  V.g.setTargetAtTime(v,t,.012);V.g.setTargetAtTime(0,t+max(.04,s-.05),.018);V.o.forEach((x,k)=>{const m=n-(k>3?12:0);x.frequency.setValueAtTime(hz((n0||n-.8)-(k>3?12:0)),t);x.frequency.setTargetAtTime(hz(m),t,.014+r()*.012)});B.soroll(t,v*.10,.06,1800,.8,'bandpass',mix)};
 const OH=[[480,1.5,4],[860,1.1,5],[2500,.35,6]],EI=[[540,1.3,4],[1750,.9,6],[2600,.5,6]];
 for(const s of[12,24])for(const[b,q,l,n]of COR)veus((s+b)*bar+q*neg,l*neg*.94,n,OH,.62);
 for(let b=4;b<12;b++)if(b%4>1)for(const q of b%4==3?[1,3]:[3])veus(b*bar+q*neg,neg*.55,57,EI,.7,61);
 for(const b of[2,3])for(const q of[1,3])veus(b*bar+q*neg,neg*.5,57,EI,.6,61);
 // Guitarra solista
 {const g=guany(.16,mix);g.connect(guany(.7,sal));const w=forma(7,filtre('lowpass',3600,1,g)),e=guany(0,w),o=osc('sawtooth',440,e),o2=osc('sawtooth',440,guany(.6,e),8),lg=guany(11);osc('sine',6.2,lg);lg.connect(o.detune);lg.connect(o2.detune);
  for(let b=20;b<24;b++)SOLO[b-20].forEach((n,i)=>{const t=b*bar+i*c8;if(!n)return;for(const x of[o,o2]){x.frequency.setValueAtTime(hz(n-.7),t);x.frequency.setTargetAtTime(hz(n),t,.015)}e.gain.setTargetAtTime(.15,t-.01,.004);e.gain.setTargetAtTime(.7,t,.004)});e.gain.setTargetAtTime(0,24*bar-.03,.01)}}

/* ---------- OcataDub: 16 compassos a 70 per minut ---------- */
// Baix: semicorxera, durada en semicorxeres, nota. Un compàs per acord (la menor, la menor, re menor, mi menor)
const BAIX=[[[0,3,33],[3,2,33],[6,2,36],[8,3,40],[11,1,38],[12,2,36]],[[0,3,33],[4,1,31],[6,5,33],[13,1,31],[14,2,33]],[[0,3,38],[3,2,38],[6,2,41],[8,3,38],[12,2,36]],[[0,3,28],[4,2,31],[6,3,35],[10,2,33],[12,2,31],[14,1,31]]],
 ACORD=[[57,60,64,69],[57,60,64,69],[57,62,65,69],[55,59,64,67]],
 // Melòdica: compàs, temps, durada en temps, nota
 MELO=[[4,.5,1,69],[4,1.5,.5,72],[4,2,1.6,76],[5,.5,.5,74],[5,1,.5,72],[5,1.5,1.7,69],[6,.5,1,74],[6,1.5,.5,77],[6,2,1.5,74],[7,.5,.5,71],[7,1,.5,74],[7,1.5,1.5,71],[7,3.25,.6,67],[12,0,1.5,76],[12,1.5,.5,74],[12,2,.5,72],[12,2.5,1.4,69],[13,1,.5,67],[13,1.5,.5,69],[13,2,1.8,72],[14,.5,1,74],[14,1.5,.5,72],[14,2,1.8,69],[15,.5,.5,67],[15,1,2,64]];
function dub(A,O,neg){
 const B=banda(A,O),{guany,filtre,pan,forma,sala,osc,cau,r}=B,bar=neg*4,s16=neg/4,gr=i=>i*s16+(i%2?s16*.16:0),mix=guany(1,O),sal=sala(1.7,mix,.34);
 // Eco de cinta: tres semicorxeres, i cada volta en torna menys i més fosc
 const eco=guany(1),ret=A.createDelay(2),ret2=A.createDelay(2),f1=filtre('highpass',320,.6),f2=filtre('lowpass',2300,.7),fb=guany(.56);ret.delayTime.value=s16*3;ret2.delayTime.value=s16*.12;eco.connect(ret);ret.connect(f1);f1.connect(f2);f2.connect(fb);fb.connect(ret);f2.connect(pan(-.45,mix));f2.connect(ret2);ret2.connect(pan(.45,mix));f2.connect(guany(.3,sal));
 const bat=guany(.9,mix);bat.connect(guany(.12,sal));
 // Baix rodó, amb una mica de saturació perquè també se senti en un mòbil
 {const g=guany(.27,mix),w=forma(2.6,filtre('peaking',210,.8,filtre('lowpass',800,.6,g),6)),e=guany(0,w),l=osc('sine',55,guany(.7,e)),h=osc('triangle',55,guany(.5,e));for(let b=0;b<16;b++){if(b==14)continue;for(const[i,d,n]of BAIX[b%4]){if(b==11&&i>7)continue;const t=b*bar+gr(i);for(const o of[l,h])o.frequency.setTargetAtTime(hz(n+(n<31?12:0)),max(0,t-.004),.006);e.gain.setTargetAtTime(.95,t,.008);e.gain.setTargetAtTime(.7,t+.08,.2);e.gain.setTargetAtTime(0,t+d*s16*.92,.018)}}}
 for(let b=0;b<16;b++){const t0=b*bar,T=i=>t0+gr(i),pas4=b>7&&b<12,buit=b==14;
  // One drop: bombo i cop de cèrcol al segon i al quart; a la part del mig, bombo a cada temps
  for(let q=0;q<4;q++){if(pas4||q%2)B.bombo(T(q*4),q%2?.95:.75,bat,46,.3);if(q%2&&!(buit&&q==1)){B.caixa(T(q*4),pas4?.75:.6,bat,pas4?.16:.09);const k=b%4==3&&q==3;cau(B.un(bat,'cercol'+k,()=>{const g=guany(0,bat);osc('square',820,filtre('bandpass',1700,2,g));g.connect(guany(.5,sal));if(k)g.connect(guany(1.3,eco));return g.gain}),T(q*4),.6,.05)}}
  if(!buit)for(let i=0;i<16;i++)B.plat(T(i),(i%4==2?.30:i%2?.09:.16)*(pas4?1.15:1),i%4==2?.1:.035,bat,7600);
  if(b%4==3)for(const[i,f]of[[13,150],[14,120],[15,90]])B.tom(T(i),f,.42,bat);if(b%8==0)B.xoc(T(0),.2,bat);
  // Guitarra i piano al contratemps, secs; alguns se'n van a l'eco
  for(const i of[2,6,10,14]){const sol=pas4||buit;if(sol&&i!=(b%2?6:2))continue;for(const[x,tp,fq,v]of[[-.3,'sawtooth',1900,.15],[.3,'square',1300,.10]]){const k=sol||i==14&&b%2>0,V=B.un(mix,tp+k,()=>{const g=guany(0,pan(x,mix)),l=filtre('highpass',330,.7,filtre('lowpass',fq,.8,g));if(k)g.connect(guany(1.2,eco));return{g:g.gain,o:ACORD[0].map(n=>osc(tp,hz(n),l,x*14))}});cau(V.g,T(i),v*3,.13,.003);V.o.forEach((o,j)=>o.frequency.setValueAtTime(hz(ACORD[b%4][j]),T(i)-.004))}}
  // Orgue que bombolleja
  if(!pas4&&!buit)for(const i of[1,2,3,5,6,7,9,10,11,13,14,15]){const V=B.un(mix,'orgue',()=>{const g=guany(0,mix),l=filtre('lowpass',1300,.7,g);return{g:g.gain,o:[0,1,2].flatMap(j=>[[j,0,osc('sine',220,l)],[j,12,osc('triangle',440,l)]])}});cau(V.g,T(i),i%4==2?.10:.06,.09,.005);for(const[j,d,o]of V.o)o.frequency.setValueAtTime(hz(ACORD[b%4][j]+d),T(i)-.004)}}
 // Melòdica
 {const g=guany(0,mix),l=filtre('lowpass',2700,1,filtre('peaking',1150,1.2,g,5)),v=guany(0),os=[osc('square',440,guany(.6,l)),osc('sawtooth',440,guany(.35,l),6)];osc('sine',5.1,v);for(const o of os)v.connect(o.detune);g.connect(guany(.5,eco));g.connect(guany(.4,sal));
  for(const[b,q,d,n]of MELO){const t=b*bar+q*neg,s=d*neg*.9;for(const o of os)o.frequency.setTargetAtTime(hz(n),max(0,t-.005),.006);g.gain.setTargetAtTime(.2,t,.018);g.gain.setTargetAtTime(0,t+s,.02);v.gain.setValueAtTime(0,t);v.gain.setTargetAtTime(14,t+.12,.2)}}
 // Sirena de dub: dues tirades, i l'eco fa la resta
 {const g=guany(0,mix),o=osc('square',620,filtre('lowpass',1800,2,g)),m=guany(170);osc('triangle',5.8,m);m.connect(o.frequency);g.connect(guany(1.1,eco));for(const[b,f]of[[10,620],[11,880]]){const t=b*bar+2*neg;o.frequency.setValueAtTime(f,t-.01);g.gain.setTargetAtTime(.10,t,.01);g.gain.setTargetAtTime(0,t+neg,.04)}}}

/* ---------- La cançó del Trenatroman: 16 compassos a 120 per minut ---------- */
// Vuit versos de dos compassos (la lletra és a missions.js). ACT: els dos acords de cada vers. VERS: temps on comença cada síl·laba, durada i nota
const ACT=[['G','C'],['G','D'],['G','C'],['D','G'],['C','G'],['D','G'],['C','G'],['D','G']],
 CORDES={G:[43,47,50,55,59,67],C:[48,52,55,60,64,67],D:[45,50,57,62,66,69]},
 VERS=(()=>{const a=[[0,.5,62],[.5,.5,62],[1,.5,64],[1.5,.5,62],[2,1,59],[3,1,62],[4,1.5,64],[5.5,1,60]],t=[[0,.9,64],[1,.9,64],[2,1.6,67],[4,.9,62],[5,.9,62],[6,1.6,59]];
  return[a,[[0,.5,59],[.5,.5,59],[1,.5,62],[1.5,.5,59],[2,1,55],[3,1,59],[4,.9,57],[5,2,62]],a,[[0,.5,57],[.5,.5,57],[1,.5,60],[1.5,.5,59],[2,1,57],[3,1,54],[4,.9,57],[5,2,55]],
   t,[[0,.9,57],[1,.9,60],[2,1.5,62],[3.5,.5,62],[4,.9,62],[5,.9,59],[6,1.6,59]],t,[[0,.5,57],[.5,1,60],[1.5,.5,60],[2,1,62],[3,1,60],[4,.9,59],[5,.9,57],[6,1.7,55]]]})(),
 // Vocals, segons les dues primeres ressonàncies de la boca
 BOCA=[[700,1150],[480,1750],[620,1050],[330,2100],[460,850]];
function trena(A,O,neg){
 const B=banda(A,O),{guany,filtre,pan,sala,osc,r}=B,bar=neg*4,mix=guany(1,O),sal=sala(.5,mix,.10);
 // Guitarra: sis cordes, cadascuna un so que es polsa i s'apaga. El rasgueig puja i baixa
 {const p=pan(-.2,mix),cos_=filtre('peaking',210,1.1,filtre('peaking',2600,.8,p,3),5);p.connect(sal);const C=[0,1,2,3,4,5].map(k=>{const g=guany(0,cos_),l=filtre('lowpass',1500,.5,g);return{g:g.gain,f:l.frequency,o:[osc('sawtooth',110,l),osc('triangle',110,l,5)]}});
  for(let b=0;b<16;b++){const ac=CORDES[ACT[b>>1][b%2]];for(const[q,v,s]of[[0,1,1],[1,.55,1],[1.5,.4,-1],[2.5,.45,-1],[3,.75,1],[3.5,.4,-1]]){const t0=b*bar+q*neg;C.forEach((c,k)=>{if(s<0&&k<2)return;const t=t0+(s>0?k:5-k)*.011+r()*.002,w=v*(.9+r()*.2)*(k<2?.8:.62);for(const o of c.o)o.frequency.setTargetAtTime(hz(ac[k]),max(0,t-.004),.002);c.g.setTargetAtTime(.17*w,t,.002);c.g.setTargetAtTime(0,t+.014,q==0?.42:.26);c.f.setTargetAtTime(4800,t,.002);c.f.setTargetAtTime(1000,t+.02,.15)});B.soroll(t0,.05*v,.02,3000,.8,'bandpass',p)}
   // Cop de peu a terra
   for(const q of[0,2])B.bombo(b*bar+q*neg,.22,mix,70,.08)}}
 // Veu: una veu d'home, amb vibrato a les notes llargues, i la segona a la tornada
 const veu=(tr,v,x)=>{const g=guany(0,pan(x,mix)),fs=[0,1].map(i=>filtre('bandpass',BOCA[0][i],i?6:4,guany(i?.75:1.2,g))),c3=filtre('bandpass',2650,7,guany(.30,g)),f0=guany(.5),cos_=filtre('lowpass',420,.6,guany(.42,g)),vi=guany(0);for(const f of[...fs,c3,cos_])f0.connect(f);g.connect(sal);const os=[osc('sawtooth',150,f0),osc('sawtooth',150,f0,7)];osc('sine',5.4,vi);for(const o of os)vi.connect(o.detune);
  VERS.forEach((l,k)=>{if(tr&&k<4)return;l.forEach(([q,d,n],i)=>{const t=k*2*bar+q*neg,s=d*neg*.9,b=BOCA[(i*2+k)%5];for(const o of os){o.frequency.setTargetAtTime(hz(n+tr-(i?.3:.9)),max(0,t-.02),.008);o.frequency.setTargetAtTime(hz(n+tr),t+.02,.022)}fs.forEach((f,j)=>f.frequency.setTargetAtTime(b[j],max(0,t-.02),.02));
   g.gain.setTargetAtTime(v,t,.016);g.gain.setTargetAtTime(v*.75,t+.09,.1);g.gain.setTargetAtTime(0,t+s,.022);vi.gain.setTargetAtTime(0,t,.02);if(d>=1)vi.gain.setTargetAtTime(24,t+.18,.12);B.soroll(t-.012<0?0:t-.012,v*.05,.03,3800,.9,'bandpass',mix)})})};
 veu(0,1,.12);veu(-5,.32,.4)}

/* ---------- Terrasses del port, pop: 24 compassos a 126 per minut, a la manera dels vuitanta ---------- */
// Acords: fa, sol, la menor, do; a la tornada, la menor, fa, do, sol
const PA=[[[53,57,60],41],[[55,59,62],43],[[57,60,64],45],[[55,60,64],36]],PB=[[[57,60,64],45],[[57,60,65],41],[[55,60,64],36],[[55,59,62],43]],
 // Melodia del sintetitzador: compàs, temps, durada en temps, nota
 PM=[[0,0,.75,76],[0,.75,.75,72],[0,1.5,.5,74],[0,2,1.5,76],[1,0,.75,77],[1,.75,.75,76],[1,1.5,.5,72],[1,2,1.5,69],[2,0,.75,67],[2,.75,.75,72],[2,1.5,.5,76],[2,2,1,79],[2,3,1,76],[3,0,1.5,74],[3,1.5,.5,71],[3,2,1.5,67],[4,0,.75,76],[4,.75,.75,72],[4,1.5,.5,74],[4,2,1.5,81],[5,0,.75,79],[5,.75,.75,77],[5,1.5,.5,76],[5,2,1.5,72],[6,0,1,76],[6,1,.5,74],[6,1.5,1,72],[6,2.5,1.5,67],[7,0,1,71],[7,1,1,74],[7,2,1.7,79]];
function pop(A,O,neg){
 const B=banda(A,O),{guany,filtre,pan,sala,osc,cau,r}=B,bar=neg*4,s16=neg/4,mix=guany(1,O),sal=sala(1.1,mix,.22),bat=guany(.9,mix);bat.connect(guany(.35,sal));
 const eco=guany(1),ret=A.createDelay(1),torna=guany(.36);ret.delayTime.value=neg*.75;eco.connect(ret);ret.connect(torna);torna.connect(ret);ret.connect(pan(.4,guany(.5,mix)));
 const tornada=b=>b>7&&b<16||b>19,ac=b=>(tornada(b)?PB:PA)[b%4];
 for(let b=0;b<24;b++){const t0=b*bar,T=i=>t0+i*s16,[no,ba]=ac(b),fort=tornada(b),pont=b>15&&b<20;
  // Bateria de caixa de ritmes: bombo a cada temps, caixa ampla al segon i al quart, plats a contratemps
  for(let q=0;q<4;q++){if(!pont||q%2==0)B.bombo(T(q*4),.92,bat,50,.18);if(q%2){B.caixa(T(q*4),pont?.45:.72,bat,.2);if(fort)B.soroll(T(q*4)+.012,.35,.1,1500,1.2,'bandpass',bat)}B.plat(T(q*4+2),.26,.12,bat,6800)}
  for(let i=0;i<16;i++)if(i%4!=2)B.plat(T(i),i%2?.05:.09,.035,bat,8200);
  if(b%8==7)[[12,190],[13,160],[14,130],[15,100]].forEach(([i,f])=>B.tom(T(i),f,.6,bat));if(b%8==0)B.xoc(T(0),.26,bat);
  // Baix a octaves
  {const V=B.un(mix,'baix',()=>{const g=guany(0,filtre('lowpass',900,2,guany(.42,mix)));return{g:g.gain,o:[osc('sawtooth',55,guany(.6,g)),osc('square',55,guany(.3,g),5)]}});for(let i=0;i<16;i+=2){if(pont&&i%8>2)continue;const n=ba+(i%4?12:0);for(const o of V.o)o.frequency.setValueAtTime(hz(n),max(0,T(i)-.003));cau(V.g,T(i),.8,s16*1.7,.004)}}
  // Coixí de corda, a banda i banda
  for(const x of[-.6,.6]){const V=B.un(mix,'coixi'+x,()=>{const g=guany(.0,pan(x,mix)),l=filtre('lowpass',fort?1900:1500,.7,g);g.connect(guany(.5,sal));return{g:g.gain,o:[0,1,2].map(j=>osc('sawtooth',220,guany(.33,l),x*14+j*3))}});V.o.forEach((o,j)=>o.frequency.setTargetAtTime(hz(no[j]+(x>0?12:0)),t0,.012));V.g.setTargetAtTime(fort?.15:.11,t0,.05);if(b==23)V.g.setTargetAtTime(0,t0+bar-.08,.02)}
  // Arpegi
  {const V=B.un(mix,'arpegi',()=>{const g=guany(0,pan(-.3,mix));g.connect(guany(.8,eco));return{g:g.gain,o:osc('square',440,filtre('lowpass',2600,2,g))}}),N=[...no,no[0]+12,no[2],no[1]];for(let i=0;i<16;i++){V.o.frequency.setValueAtTime(hz(N[i%6]+12),max(0,T(i)-.002));cau(V.g,T(i),pont?.11:.07,s16*1.1,.003)}}}
 // Melodia: a l'estrofa la fa un so de campana i a la tornada, tots dos
 {const g=guany(0,mix),l=filtre('lowpass',3400,1,g),v=guany(9),os=[osc('sawtooth',440,guany(.5,l),-6),osc('sawtooth',440,guany(.5,l),7)];osc('sine',5.6,v);for(const o of os)v.connect(o.detune);g.connect(guany(.7,eco));g.connect(guany(.5,sal));
  const c=guany(0,pan(.25,mix)),co=[osc('sine',880,guany(.7,c)),osc('sine',2640,guany(.16,c))];c.connect(guany(.8,eco));
  for(const s of[8,20])for(const[b,q,d,n]of PM){if(s==20&&b>3)continue;const t=(s+b)*bar+q*neg;for(const o of os)o.frequency.setTargetAtTime(hz(n),max(0,t-.004),.007);g.gain.setTargetAtTime(.17,t,.01);g.gain.setTargetAtTime(0,t+d*neg*.88,.03)}
  for(const s of[4,16])for(const[b,q,,n]of PM){if(b>3||q%1)continue;const t=(s+b)*bar+q*neg,m=ac(s+b)[0].reduce((a,x)=>abs(x+24-n)<abs(a-n)?x+24:a,99);co[0].frequency.setValueAtTime(hz(m),max(0,t-.002));co[1].frequency.setValueAtTime(hz(m)*3,max(0,t-.002));cau(c.gain,t,.2,.5,.002)}}}

/* ---------- Terrasses del port, rumba: 20 compassos a 108 per minut ---------- */
// Acords: la menor, sol, fa, mi; al mig, re menor, sol, do, mi
const RA=[[[57,60,64,69],45],[[55,59,62,67],43],[[57,60,65,69],41],[[56,59,64,68],40]],RB=[[[57,62,65,69],38],[[55,59,65,67],43],[[55,60,64,67],36],[[56,59,62,68],40]],
 // Trompeta: compàs, temps, durada en temps, nota
 TROMPA=[[0,.5,.5,76],[0,1,.5,76],[0,1.5,1,77],[0,2.5,1.2,76],[1,.5,.5,74],[1,1,.5,74],[1,1.5,1,76],[1,2.5,1.2,74],[2,.5,.5,72],[2,1,.5,72],[2,1.5,1,74],[2,2.5,.5,72],[2,3,.8,69],[3,0,1.5,71],[3,1.5,.5,68],[3,2,1.6,64],[4,.5,.5,81],[4,1,.5,81],[4,1.5,1,79],[4,2.5,1.2,77],[5,.5,.5,79],[5,1,.5,79],[5,1.5,1,77],[5,2.5,1.2,74],[6,.5,.5,76],[6,1,.5,79],[6,1.5,1,76],[6,2.5,1.2,72],[7,0,1,71],[7,1,1,74],[7,2,1.6,76]];
function llati(A,O,neg){
 const B=banda(A,O),{guany,filtre,pan,sala,osc,cau,r}=B,bar=neg*4,s16=neg/4,mix=guany(1,O),sal=sala(.8,mix,.2),bat=guany(.9,mix);bat.connect(guany(.3,sal));
 const ac=b=>(b>7&&b<12||b>15?RB:RA)[b%4],conga=(t,f,v,s)=>{const c=B.un(bat,'conga'+f,()=>{const g=guany(0,bat);return{g:g.gain,o:osc('sine',f,g)}});cau(c.g,t,v,s);c.o.frequency.setValueAtTime(f*1.35,t);c.o.frequency.setTargetAtTime(f,t,.012);B.soroll(t,v*.3,.02,1700,1,'bandpass',bat)},palma=(t,v)=>{for(const k of[0,.011,.019])B.soroll(t+k+r()*.004,v,.035,1350,1.4,'bandpass',bat);B.soroll(t+.02,v*.5,.08,2100,.9,'bandpass',sal)};
 for(let b=0;b<20;b++){const t0=b*bar,T=i=>t0+i*s16+(i%2?s16*.08:0),[no,ba]=ac(b),ple=b>3;
  // Caixó, congues, maraques i palmes
  for(const[i,v]of[[0,.9],[6,.55],[8,.75],[14,.5]])B.bombo(T(i),v,bat,62,.16);for(const i of[4,12])B.caixa(T(i),.42,bat,.07);
  for(const[i,f,v]of[[2,290,.35],[3,290,.3],[6,220,.5],[7,220,.45],[10,290,.35],[11,290,.3],[14,220,.55],[15,220,.4]])if(ple)conga(T(i),f,v,.14);
  for(let i=0;i<16;i++)B.plat(T(i),i%4==0?.10:i%4==2?.14:.06,.04,bat,6200);
  for(const i of ple?[2,4,7,10,12,15]:[4,12])palma(T(i),.34);if(b%8==0)B.xoc(T(0),.15,bat);
  if(b%4==3)for(const[i,f]of[[12,330],[13,330],[14,290],[15,220]])conga(T(i)+s16*.5,f,.4,.1);
  // Guitarres de rumba: el cop de mà amunt i avall, amb el ventilador
  for(const x of[-.55,.55]){const V=B.un(mix,'gui'+x,()=>{const g=guany(1,pan(x,mix)),p=filtre('peaking',2400,1,filtre('highpass',170,.7,g),5);g.connect(guany(.35,sal));return[0,1,2,3].map(j=>{const e=guany(0,p);return{g:e.gain,o:[osc('triangle',220,guany(.6,e),x*6),osc('sawtooth',220,guany(.16,e),x*9)]}})});
   V.forEach((c,j)=>{for(const o of c.o)o.frequency.setValueAtTime(hz(no[j]),max(0,t0-.002))});
   for(const[i,v,k]of[[0,.9,1],[2,.5,-1],[3,.75,1],[5,.5,-1],[6,.85,1],[8,.5,1],[10,.8,-1],[11,.6,1],[13,.5,-1],[14,.8,1]])V.forEach((c,j)=>cau(c.g,T(i)+(k>0?j:3-j)*.007+(x>0?.008:0),v*.17,i%8==0?.34:.17,.002));if(x<0)for(const i of[4,12])B.soroll(T(i),.22,.03,900,1.2,'bandpass',mix)}
  // Baix que s'avança a l'acord següent
  {const V=B.un(mix,'baix',()=>{const g=guany(0,filtre('lowpass',700,.8,guany(.5,mix)));return{g:g.gain,o:[osc('triangle',55,guany(.8,g)),osc('sine',55,guany(.6,g)),osc('sawtooth',55,guany(.08,g))]}}),se=ac((b+1)%20)[1];for(const[i,n,d]of[[0,ba,5],[6,ba+7,5],[12,b<19?se:ba,3.500]]){for(const o of V.o)o.frequency.setValueAtTime(hz(n<40?n+12:n),max(0,T(i)-.003));V.g.setTargetAtTime(.8,T(i),.006);V.g.setTargetAtTime(0,T(i)+d*s16*.8,.03)}}
  // Piano a contratemps
  if(b>3){const V=B.un(mix,'piano',()=>{const g=guany(0,pan(.2,mix));g.connect(guany(.4,sal));return{g:g.gain,o:[osc('triangle',440,guany(.6,g)),osc('triangle',880,guany(.4,g)),osc('square',880,guany(.05,g))]}}),N=[no[0],no[2],no[1],no[3],no[2],no[1],no[3],no[2],no[1],no[2]];[0,2,3,5,7,8,10,11,13,15].forEach((i,k)=>{const f=hz(N[k]+12);V.o[0].frequency.setValueAtTime(f,max(0,T(i)-.002));V.o[1].frequency.setValueAtTime(2*f,max(0,T(i)-.002));V.o[2].frequency.setValueAtTime(2*f,max(0,T(i)-.002));cau(V.g,T(i),.2,.16,.002)})}}
 // Dues trompetes: la segona només hi és al final
 {const f=(dt,v,x,q0)=>{const g=guany(0,pan(x,mix)),l=filtre('lowpass',2900,1,filtre('peaking',1300,1.1,g,6)),os=[osc('sawtooth',440,guany(.6,l),dt),osc('square',440,guany(.14,l),dt)],vb=guany(0);osc('sine',5.4,vb);for(const o of os)vb.connect(o.detune);g.connect(guany(.6,sal));
   for(const s of[4,12])for(const[b,q,d,n]of TROMPA){if(s+b<q0)continue;const t=(s+b)*bar+q*neg,m=n;for(const o of os){o.frequency.setValueAtTime(hz(m-.5),max(0,t-.004));o.frequency.setTargetAtTime(hz(m),t,.02)}g.gain.setTargetAtTime(v,t,.012);g.gain.setTargetAtTime(v*.7,t+.06,.08);g.gain.setTargetAtTime(0,t+d*neg*.85,.022);vb.gain.setValueAtTime(0,t);vb.gain.setTargetAtTime(d>1?22:0,t+.15,.1)}};f(-5,.17,-.15,0);f(6,.10,.35,12)}}


/* ---------- Tocar-les ---------- */
const PECES={punk:{f:punk,temps:2.7,bars:32,sr:32000,rms:.19},dub:{f:dub,temps:1.17,bars:16,sr:24000,rms:.21},trena:{f:trena,temps:2,bars:16,sr:24000,rms:.16},pop:{f:pop,temps:2.1,bars:24,sr:24000,rms:.19},llati:{f:llati,temps:1.8,bars:20,sr:24000,rms:.19}},CUA=4;
// La peça sencera; la cua d'ecos del final se suma al principi perquè la volta no es noti
function toca(id){const{f,temps,bars,sr,rms}=PECES[id],L=bars*4/temps,OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;let A;try{A=new OC(2,floor((L+CUA)*sr),sr)}catch{A=new OC(2,floor((L+CUA)*44100),44100)}
 const S=A.sampleRate,n=round(L*S),tall=A.createBiquadFilter();tall.type='highpass';tall.frequency.value=32;tall.connect(A.destination);f(A,tall,1/temps);
 return new Promise((be,mal)=>{A.oncomplete=e=>{const b=e.renderedBuffer,o=A.createBuffer(2,n,S);let q=0;for(let k=0;k<2;k++){const x=b.getChannelData(k),y=o.getChannelData(k);y.set(x.subarray(0,n));for(let i=n;i<x.length;i++)y[i-n]+=x[i];for(let i=0;i<n;i+=3)q+=y[i]*y[i]}
   const g=rms/sqrt(q/(n*2/3)||1);for(let k=0;k<2;k++){const y=o.getChannelData(k);for(let i=0;i<n;i++)y[i]=.95*tanh(y[i]*g/.95)}be(o)};const p=A.startRendering();p?.catch?.(mal)})}
function Musica(AC,out){const V={};
 const veu=id=>{const g=AC.createGain(),l=AC.createBiquadFilter(),p=AC.createStereoPanner?AC.createStereoPanner():AC.createGain();g.gain.value=0;l.type='lowpass';l.frequency.value=300;l.Q.value=.4;l.connect(g);g.connect(p);p.connect(out);const v={g,l,p,b:null,s:null,mut:0};toca(id).then(b=>{v.b=b}).catch(()=>{});return v};
 // Comença pel lloc que toca perquè el públic balli a temps, i després corregeix la velocitat una mica (com a molt un 1 %)
 function pas(l,temps){const t=AC.currentTime,s=(p,x,k)=>p.setTargetAtTime(x,t,k);
  for(const id in PECES){const q=l[id];let v=V[id];if(!v){if(!q)continue;v=V[id]=veu(id)}const vol=q?q.vol:0,dt=min(.2,max(0,t-(v.t??t)));v.t=t;
   if(v.s){v.pos+=dt*v.s.playbackRate.value;const c=2/PECES[id].temps;let e=(temps-v.pos)%c;if(e>c/2)e-=c;if(e<-c/2)e+=c;v.e=e;v.s.playbackRate.value=1+max(-.01,min(.01,e*.15))}
   if(!vol){s(v.g.gain,0,.12);if(v.s&&(v.mut+=dt)>1.5){v.s.stop();v.s.disconnect();v.s=null}continue}v.mut=0;
   if(!v.b)continue;if(!v.s){const D=v.b.duration,x=v.s=AC.createBufferSource();x.buffer=v.b;x.loop=true;x.connect(v.l);v.pos=temps%D;x.start(0,v.pos)}
   s(v.g.gain,vol,.12);s(v.l.frequency,220+15000*vol*vol,.12);if(v.p.pan)s(v.p.pan,max(-.7,min(.7,q.pan||0)),.15)}}
 return{pas,V}}
Musica.toca=toca;Musica.PECES=PECES;return Musica})();
