/* El so dels motors. Cada model té el seu: nombre i posició dels cilindres, cilindrada, dièsel, turbo, marxes i règim màxim.
   Es calcula un tros de cicle amb una explosió per cilindre i es repeteix més o menys de pressa segons les revolucions. A sobre hi van gravacions de motors de debò
   (sons.js), al to que toca per a cada model; el calculat queda a sota i és el que els fa diferents. Sense les gravacions, sona sol.
   M.sons(SO)   d'on surten les gravacions
   const M=Motors(AC,sortida,soroll);  un cop per fotograma: M.pas([{c,vol,pan,jo}],dt)
     c: cotxe del joc · vol: 0-1 · pan: -1 esquerra, 1 dreta · jo: 1 si és el que es condueix
   Cilindres: m1 i m2 són motors de moto de dos temps, que peten a cada volta.
   Per afegir un model, una línia a MOTOR. Les dades són orientatives. */
const Motors=(()=>{
'use strict';
/* id: tipus, litres, rpm màximes, marxes, extres (d dièsel, t turbo, s esportiu: escapament més obert) */
const MOTOR={};`
pand i4 .85 5800 4|twin i4 1.15 5900 5|clio i4 1.4 6100 5|ibiz i4 1.6 6000 5|cors i4 1.4 6000 5|fies i4 1.25 6400 5|punt i4 1.2 6200 5|p106 i4 1.3 7300 5 s|saxo i4 1.6 7300 5 s
golf i4 2 6200 5|golv vr6 2.8 6500 5 s|p306 i4 1.6 6100 5|mega i4 2 6700 5 s|astr i4 2 6700 5 s|xsar i4 1.6 6100 5|focu i4 1.8 6500 5|leon i4 1.8 6600 6 t|aud3 i4 1.8 6500 5|civi i4 1.6 8200 5 s
esco i4 2 6700 5 ts|delt i4 2 6600 5 ts|impr b4 2 7000 5 ts|lanc i4 2 7200 5 ts|tole i4 1.8 6000 5|pass i4 1.8 6500 5|aud4 i4 1.8 6500 5|bmw3 i6 2 6600 5|bmm3 i6 3 7300 5 s|mbcc i4 1.8 6000 5
vect i4 1.8 6300 5|lagu i4 1.8 6200 5|xant i4 2 6100 5|mond i4 1.8 6300 5|v850 i5 2.3 6400 5 ts|p406 v6 3 6500 5|cali i4 2 6700 5 s|mx5 i4 1.6 7200 5 s|z3 i4 1.9 6500 5|audt i4 1.8 6800 6 ts|supr i6 3 6900 6 ts
espa i4 2 5800 5|sceni i4 1.6 6000 5|kang i4 1.9 4800 5 d|berl i4 1.9 4800 5 d|vita i4 1.6 5900 5|defe i4 2.5 4200 5 dt|hilu i4 2.4 4400 5 dt
f355 v8p 3.5 8600 6 s|p911 b6 3.6 6800 6 s|boxs b6 2.5 6800 5 s|diab v12 5.7 7300 5 s|nsx v6 3 8100 5 s|xk8 v8 4 6200 5|sl50 v8 5 6000 5|s500 v8 5 6000 5|db7 i6 3.2 6200 5 s|vipr v10 8 5500 6 s|mcf1 v12 6.1 7700 6 s
pop i4 1.1 5900 5|ber i4 1.8 6100 5|taxi i4 1.9 4700 5 d|fur i4 2.5 4300 5 d|pick i4 2.5 4300 5 dt|gt v6 3 6800 5 s|sup v8p 3.5 8200 6 s|poli i4 2 6600 5|amb i5 2.7 4400 5 dt|camio i4 3.9 3200 5 dt
vesp m1 .2 6000 4|aero m1 .05 8500 2|endu m1 .25 9500 6 s|mons v2 .6 8800 5 s|fire i4 .9 11000 6 s|quad m2 .35 9000 6 s
euro i4 3.9 2900 5 dt|aboc i6 9.5 2200 8 dt|trai i6 12 2100 10 dt|bros i6 6.2 2600 6 dt|busu i6 11.4 2200 4 d|retr i4 4 2300 4 dt|exca i4 4 2100 2 dt|trac i3 2.9 2500 4 d`
.trim().split(/[|\n]/).forEach(l=>{const[id,k,l2,max,n,x='']=l.split(' ');MOTOR[id]={k,l:+l2,max:+max,n:+n,d:x.includes('d'),t:x.includes('t'),s:x.includes('s')}});
// Quan peta cada cilindre dins del cicle (0-1) i amb quina força se sent. El que fa diferent un V8 americà d'un d'italià és la força desigual; el bòxer, que van coixos
const ig=(n,f=()=>1,d=()=>0)=>Array.from({length:n},(_,i)=>[(i+d(i))/n,f(i)]);
const CIL={m1:ig(2,i=>[1,.9][i]),m2:ig(4,i=>[1,.78,.94,.82][i]),v2:ig(2,i=>[1,.82][i],i=>i?-.25:0),i3:ig(3,i=>[1,.85,.93][i]),i4:ig(4,i=>[1,.9,.96,.86][i]),i5:ig(5,i=>[1,.72,.95,.8,.88][i]),i6:ig(6,i=>[1,.94,.97,.92,.98,.93][i]),vr6:ig(6,i=>i%2?.68:1),v6:ig(6,i=>i%2?.8:1),
 b4:ig(4,i=>[1,.55,.95,.5][i],i=>i%2?.3:0),b6:ig(6,i=>[1,.7,.9,.74,.96,.66][i],i=>i%2?.1:0),v8:ig(8,i=>[1,.42,.95,1,.4,.92,.45,.4][i]),v8p:ig(8,i=>i%2?.86:1),v10:ig(10,i=>[1,.55,.9,.6,.95,.5,1,.62,.88,.55][i],i=>i%2?.28:0),v12:ig(12,i=>[1,.92,.97][i%3])};
const RB=3000,VOLTES=10,lim=(v,a,b)=>v<a?a:v>b?b:v,{exp,sin,abs,max,min,floor,PI}=Math;
// Un tros de motor a 3.000 rpm: cap cicle és igual que l'anterior, perquè no soni a orgue
function cicle(AC,m){const sr=AC.sampleRate,C=floor(sr*120/RB),N=C*VOLTES,b=AC.createBuffer(1,N,sr),d=b.getChannelData(0),P=CIL[m.k],T=C/P.length;let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;
 const k=(m.d?.13:m.s?.2:.27)*C/4,w=m.d?1.9:1.1,llarg=floor(min(C,k*7));
 for(let v=0;v<VOLTES;v++)for(const[f,a]of P){const i0=floor((v+f)*C+(r()-.5)*T*(m.d?.05:.025)),A=a*(1+(r()-.5)*(m.d?.35:.16));
  for(let i=0;i<llarg;i++){const u=i/k,o=(i0+i+N)%N;d[o]+=A*(1-exp(-u*14))*exp(-u*1.15)*Math.cos(u*w*2.2);if(m.d&&u<.9)d[o]+=A*.55*(r()*2-1)*exp(-u*6)}}
 let mig=0,q=0;for(const x of d)mig+=x;mig/=N;for(let i=0;i<N;i++){d[i]-=mig;q+=d[i]*d[i]}q=.3/Math.sqrt(q/N);for(let i=0;i<N;i++)d[i]*=q;return b}
// Gravacions de cada mena de motor: [id, rpm a què sona sense canviar de to, com puja amb les rpm]. La del cotxe és un quatre cilindres: amb més cilindres, les explosions van més juntes
const CILS={i3:3,i4:4,b4:4,i5:5,i6:6,vr6:6,v6:6,b6:6,v8:8,v8p:8,v10:10,v12:12},capes=(m,ve)=>m.d?[['diesel',850,.82]]:ve||!CILS[m.k]?[['moto',2200,.85]]:[['ralenti',850,.8],['motor',18000/CILS[m.k],1]];
const corba=k=>{const c=new Float32Array(513);for(let i=0;i<513;i++){const x=i/256-1;c[i]=Math.tanh(x*k)/Math.tanh(k)}return c};

function Motors(AC,out,soroll){let SO=null;
 const CIC=new Map(),FORT=corba(3.2),SUAU=corba(1.4),tros=m=>{const k=m.k+(m.d?'d':m.s?'s':'');let b=CIC.get(k);if(!b)CIC.set(k,b=cicle(AC,m));return b};
 const veu=()=>{const f=AC.createBiquadFilter(),h=AC.createBiquadFilter(),w=AC.createWaveShaper(),l=AC.createBiquadFilter(),g=AC.createGain(),p=AC.createStereoPanner?AC.createStereoPanner():AC.createGain(),x=AC.createBiquadFilter(),xg=AC.createGain(),n=AC.createBufferSource();
  f.type=h.type='peaking';l.type='lowpass';l.Q.value=.8;g.gain.value=0;xg.gain.value=0;f.connect(h);h.connect(w);w.connect(l);l.connect(g);g.connect(p);p.connect(out);
  n.buffer=soroll;n.loop=true;x.type='bandpass';x.Q.value=14;n.connect(x);x.connect(xg);xg.connect(p);n.start();const k=AC.createBiquadFilter(),sg=AC.createGain();k.type='lowpass';k.Q.value=.5;k.connect(g);w.disconnect();w.connect(sg);sg.connect(l);return{f,h,w,l,g,p,x,xg,k,sg,cap:[],c:null,src:null}};
 const V=[0,1,2].map(veu),pet=(v,vol,f,t)=>{const s=AC.createBufferSource(),g=AC.createGain(),l=AC.createBiquadFilter(),T=AC.currentTime;s.buffer=soroll;l.type='bandpass';l.frequency.value=f;l.Q.value=.8;g.gain.setValueAtTime(vol,T);g.gain.exponentialRampToValueAtTime(.001,T+t);s.connect(l);l.connect(g);g.connect(v.p);s.start(T,Math.random()*.6,t+.02)};
 const treu=v=>{for(const q of v.cap){q.s.stop();q.s.disconnect();q.g.disconnect()}v.cap=[]},posa=v=>{treu(v);if(!SO)return;const l=capes(v.m,v.c.m?.ve=='moto'||v.c.m?.ve=='quad');if(l.some(q=>!SO.hi(q[0])))return;v.cap=l.map(([id,rb,e])=>{const s=SO.font(id),g=AC.createGain();g.gain.value=0;s.connect(g);g.connect(v.k);return{id,rb,e,s,g}})};
 function munta(v,c){if(v.src){v.src.stop();v.src.disconnect()}const m=v.m=MOTOR[c.t]||MOTOR.ber,s=v.src=AC.createBufferSource(),es=c.tun?.es||0;v.c=c;v.es=es;s.buffer=tros(m);s.loop=true;
  // La caixa: com més litres, més greu ressona. El segon pic és el tub d'escapament
  v.f.frequency.value=lim(250-24*m.l,95,235);v.f.Q.value=1.1;v.f.gain.value=m.l>2.9?9:6;v.h.frequency.value=m.d?1500:lim(880-70*m.l+(m.s?160:0),420,1050);v.h.Q.value=1.3;v.h.gain.value=m.s?7:m.d?5:3;v.w.curve=m.s||es>1?FORT:SUAU;
  v.mar=1;v.tc=0;v.bo=0;v.q0=0;v.rpm=m.max*.42;s.playbackRate.value=v.rpm/RB;s.connect(v.f);s.start(0,Math.random()*.2);posa(v)}
 // Revolucions i marxa a partir de la velocitat: el joc no en té, de caixa de canvis
 function caixa(v,c,dt){const m=v.m,vel=abs(c.vx*Math.cos(c.a)+c.vy*Math.sin(c.a)),top=k=>c.m.max*1.04*(.2+.8*Math.pow((k-1)/(m.n-1),1.12)),q=c.hp>0&&c.ben>0?abs(c.thr||0):0,ral=m.d?820:m.max>7e3?1050:900;v.tc-=dt;
  let r=vel/top(v.mar)*m.max;if(v.tc<=0){if(v.mar<m.n&&r>m.max*(q>.5?.93:.62)){v.mar++;v.tc=.32}else if(v.mar>1&&vel/top(v.mar-1)<(q>.5?.7:.42)){v.mar--;v.tc=.25}r=vel/top(v.mar)*m.max}
  r=max(r,ral+(v.mar==1?q*m.max*.3:0));v.rpm+=(min(r,m.max)-v.rpm)*(1-exp(-dt*(v.tc>0?17:11)));return q}
 function pas(l,dt){const t=AC.currentTime,s=(p,x,k=.05)=>p.setTargetAtTime(x,t,k);l=l.slice(0,3);
  for(const v of V)if(v.c&&!l.some(o=>o.c==v.c)){s(v.g.gain,0,.04);s(v.xg.gain,0,.04);if((v.fi=(v.fi||0)+dt)>.3){v.src.stop();v.src.disconnect();treu(v);v.src=v.c=null}}else v.fi=0;
  for(const o of l){const c=o.c;let v=V.find(v=>v.c==c);if(!v){v=V.find(v=>!v.c);if(!v)continue;munta(v,c);v.fi=0}else if(v.es!=(c.tun?.es||0))munta(v,c);
   const m=v.m,q=caixa(v,c,dt),u=v.rpm/m.max,canvi=v.tc>.2?.45:1,vol=c.hp>0&&c.ben>0?o.vol:0;
   s(v.src.playbackRate,v.rpm/RB*(1+(Math.random()-.5)*.006),.03);s(v.l.frequency,(m.d?1300:750)+(m.s?3400:1900)*u*(.45+.55*q)*(1+.3*v.es)+500*q,.05);
   s(v.g.gain,vol*(.5+.3*q+.25*u)*canvi*(1+.17*v.es)*(m.s?1.08:1),.04);if(v.p.pan)s(v.p.pan,lim(o.pan||0,-.8,.8),.08);
   // Gravacions: el ralentí deixa pas al motor que estira cap a les 2.000 rpm
   if(!v.cap.length&&SO&&(v.prova=(v.prova||0)+dt)>.5){v.prova=0;posa(v)}
   const gr=v.cap.length>0,a=lim((v.rpm-1200)/1300,0,1);s(v.sg.gain,gr?(m.d||!CILS[m.k]?.3:CILS[m.k]>4?.5:.32):1,.1);
   for(const o of v.cap){s(o.s.playbackRate,lim(Math.pow(v.rpm/o.rb,o.e)*(1+(Math.random()-.5)*.008),.4,4),.03);s(o.g.gain,(o.id=='ralenti'?1.1*(1-a):o.id=='motor'?1.25*a:1.15)*(.75+.35*q),.05)}
   if(gr)s(v.k.frequency,1500+(m.s?9500:7000)*(.25+.75*u)*(.4+.6*q),.06);
   // Turbo: xiula quan carrega i bufa quan deixes anar el gas
   if(m.t||c.tun?.tu){const b0=v.bo;v.bo+=(q*lim(u*1.7-.35,0,1)-v.bo)*(1-exp(-dt*(q>.3?2.2:7)));s(v.x.frequency,2300+3900*v.bo,.05);s(v.xg.gain,vol*v.bo*v.bo*(m.d?.35:.6),.05);if(o.jo&&vol&&v.q0>.5&&q<.2&&b0>.55&&!m.d)pet(v,.3*vol/.3*b0,3400,.28)}else s(v.xg.gain,0);
   // Petarades en deixar anar el gas, als esportius i amb l'escapament esportiu
   if(o.jo&&vol&&(m.s&&m.l>1.7||v.es>1)&&q<.2&&u>.5&&Math.random()<dt*7)pet(v,.5*vol*u,420,.07);v.q0=q}}
 return{pas,V,sons:q=>{SO=q}}}
Motors.MOTOR=MOTOR;return Motors})();
