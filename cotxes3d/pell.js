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
