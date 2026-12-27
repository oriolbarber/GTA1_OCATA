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
