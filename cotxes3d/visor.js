/* Visor 3D (WebGL2, sense llibreries): munta el cotxe, l'il·lumina com en un estudi i el dibuixa.
   const v=Visor3D(canvas); v.posa(cotxe); v.vista('rodes'); v.atura();  cotxe = {m,col,placa,tun} */
const Visor3D=(()=>{
'use strict';
const PI=Math.PI,{min,max,abs,sin,cos,hypot,sqrt,sign}=Math,{lerp,lim,su}=Carro;
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255].map(v=>(v/255)**2.2)};
const q=(h,m,a)=>[...rgb(h),m,a];
// Materials: 0 paret, 1 cabina, 2 capó, 3 sostre · 4 mat · 5 metall · 6 pintura · 7 textura · 8 vidre · 9 llum · 10 plàstic brillant
const NEG=q('#141517',4),GOMA=q('#26282b',4),PLA=q('#232528',4),CROM=q('#dfe3e6',5),PINT=[1,1,1,6],TELA=q('#3a3d42',4),TAUL=q('#1c1d20',4),VID=q('#223038',8);
/* Eines de geometria; tot en cm, x cap endavant (L/2 = morro) */
const el=(M,c,r,Q,o={})=>{const e=o.e||.35,n=o.n||12,k=o.k||8,inc=o.inc||0,s=(v,p)=>sign(v)*abs(v)**p;M.graella(n,k,(a,b)=>{const u=a*2*PI,v=(b-.5)*PI,x=s(cos(v),e)*s(cos(u),e)*r[0],z=s(cos(v),e)*s(sin(u),e)*r[2],y=s(sin(v),e)*r[1];return[[c[0]+x*(1-(o.pun||0)*(y/r[1]+1)/2)+inc*y,c[1]+y,c[2]+z*(1-(o.puz||0)*(y/r[1]+1)/2)],null]},Q,1)};
function tub(M,P,r,Q,N=8){const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],n=P.length;M.graella(n-1,N,(i,j,I)=>{const a=P[max(0,I-1)],b=P[min(n-1,I+1)];let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d)||1;d=d.map(v=>v/l);let u=cr(d,abs(d[1])<.9?[0,1,0]:[1,0,0]);l=hypot(...u);u=u.map(v=>v/l);const v=cr(d,u),c=cos(j*2*PI)*r,s=sin(j*2*PI)*r,p=P[I];return[[p[0]+u[0]*c+v[0]*s,p[1]+u[1]*c+v[1]*s,p[2]+u[2]*c+v[2]*s],null]},Q)}
// Revolució al voltant de l'eix z
const torn=(M,o,P,Q,N=40)=>M.graella(N,P.length-1,(a,b,i,j)=>{const t=a*2*PI;return[[o[0]+cos(t)*P[j][0],o[1]+sin(t)*P[j][0],o[2]+P[j][1]],null]},Q,1);
// Perfil d'ala estès de costat a costat
function ala(M,x,y,hz,ch,gr,Q,o={}){const P=[];for(let i=0;i<=10;i++){const t=i/10;P.push([-ch*t,gr*(1.9*sqrt(t)*(1-t)+.12*(1-t))*1.1])}for(let i=9;i>0;i--){const t=i/10;P.push([-ch*t,-gr*.35*sqrt(t)*(1-t)*2])}P.push(P[0]);M.graella(16,P.length-1,(a,b,i,j)=>{const z=(a*2-1),k=1-.35*max(0,abs(z)-.82)/.18,c=o.corb||0,p=P[j],t=-p[0]/ch;return[[x+p[0]*k-(o.fl||0)*z*z,y+p[1]*k+t*(o.inc||0)-c*z*z,z*hz],null]},Q,1)}
function placa(M,x,y,z,a,b,c,Q,o={}){el(M,[x,y,z],[a/2,b/2,c/2],Q,{e:.18,n:8,k:6,...o})}

function munta(m,tun,det=1){const f=Carro.forma(m),z=Pell.zones(f),F=f.F,M=Carro.Malla(),G=Carro.Malla(),X=x=>f.L/2-x,P=(p,s)=>[X(p[0]),p[1],p[2]*s];
 const nU=det?132:30,nV=det?24:4;
 // Mostres al llarg: més denses a davant, darrere i vora els arcs
 const U=[];for(let i=0;i<=nU;i++)U.push(i/nU*3);
 const W0=[1,1,1,0,.2],W1=[1,1,1,1,.62],W2=[1,1,1,2,.5],W3=[1,1,1,3,.5];
 for(const s of[1,-1]){const gi=s>0;
  for(const h of[0,1])M.graella(nU/2,nV,(a,b)=>{const u=(a+h)*1.5,p=f.paret(u,b);return[P(p,s),z.uvP(h,u,p)]},W0,gi);
  M.graella(nU,det?12:3,(a,b,i)=>{const p=f.tapa(U[i],b);return[P(p,s),z.uvL(p)]},W2,gi);
  if(!f.obert){M.graella(nU,det?14:4,(a,b,i)=>{const p=f.cab(U[i],b);return[P(p,s),z.uvG(U[i],b)]},W1,gi);
   M.graella(nU,det?10:2,(a,b,i)=>{const p=f.sostre(U[i],b);return[P(p,s),z.uvR(p)]},W3,gi)}
  // Llavi dels passos de roda i interior
  if(det)for(const xc of[f.xf,f.xr]){const ra=f.ra,zp=(x,y)=>{const w=f.w(x);let e=w;for(const k of[0])e=w-f.costat(min(y,f.s(x)),x)+f.flare(x,y);return e},n=30,A0=i=>Math.asin(lim((f.sill(xc+i*ra)-f.r)/ra,-.6,.2)),A=i=>lerp(A0(-1),PI-A0(1),i/n),pt=(i,r,dz)=>{const x=xc-cos(A(i))*r,y=f.r+sin(A(i))*r;return[x,y,zp(x,max(y,f.y0))+dz]};
   const LL=F.arc?q('#1c1d1f',4):PINT;const an=F.arc||0;
   if(an)M.graella(n,3,(a,b,i,j)=>P(pt(i,ra+an*(1-j/3),j==0?.2:1.600),s)&&[P(pt(i,ra+an*(1-j/3),j==0?0:1.8),s),null],LL,!gi);
   M.graella(n,3,(a,b,i,j)=>[P(pt(i,ra-[0,.9,1.200,1.200][j],[an?1.8:.15,.2,-1,-5][j]),s),null],LL,!gi);
   M.graella(n,1,(a,b,i,j)=>[P(pt(i,ra+1.5,j?-34:-3),s),null],q('#0a0a0b',4),!gi)}}
 // Fons
 {const Q=q('#0b0b0c',4);M.graella(det?40:12,1,(t,b)=>{const p=f.paret(t*3,0),k=1.5;return[[X(p[0]),p[1]+k,(b*2-1)*max(0,p[2]-1)],null]},Q)}
 const ye=x=>f.s(x);
 if(det){
 // Retrovisors
 {const xx=F.mi?F.mi[0]:(F.a?F.a[0]+7:f.gf+38),y=(F.mi?F.mi[1]:f.s(xx)+9),w=f.w(xx)-f.costat(f.s(xx),xx),k=F.mk||1,Q=F.mn||(F.bm&&m.cv<100&&!F.mp)?PLA:PINT;for(const s of[1,-1]){const zc=w+8.5*k;el(M,[X(xx),y,s*zc],[6*k,6.2*k,9.6*k],Q,{e:.55,n:18,k:12,inc:.12});placa(M,X(xx)-5.4*k,y,s*zc,.8,9*k,16*k,q('#5e6a72',5),{e:.3});tub(M,[[X(xx)-1,y-5.5*k,s*(zc-5)],[X(xx)-2,y-8,s*(w-3)]],1.6,Q)}}
 // Interior
 const dk=f.obert?2:-4,ys=f.s(f.gf+60),x0=f.obert?F.ob[0]+6:f.gf+16,cu=F.cu?q(F.cu,4):TELA,hz=f.W*.80;
 const pis=f.y0+8;M.q(...[[X(x0-30),pis,hz],[X(f.gr-14),pis,hz],[X(f.gr-14),pis,-hz],[X(x0-30),pis,-hz]].map(p=>M.v(p,null,q('#0e0f10',4))));
 placa(M,X(x0+4),ys-9,0,44,20,hz*1.94,TAUL,{e:.3,n:16,k:8});placa(M,X(x0+20),ys-3,hz*.47,22,10,36,TAUL,{e:.4});placa(M,X(x0+34),pis+13,0,80,16,18,TAUL,{e:.3});
 const xs=f.obert?lerp(F.ob[0],F.ob[1],.64):x0+88,y1=(F.sh||0)+f.H-(f.obert?18:27),fila=(x,n,cap)=>{const sos=f.obert?999:lerp(f.H,f.dk,lim((x+30-f.rr)/(f.gr-f.rr),0,1))-15,yh=min(y1,sos);if(yh<pis+48)return;if(sos<y1+4)cap=0;for(const s of n==2?[-1,1]:[-1,0,1]){const zc=s*hz*(n==2?.48:.6),w=n==2?50:hz*.62;placa(M,X(x-18),pis+20,zc,52,17,w,cu,{e:.4,n:14,k:8});const hb=yh-8-(pis+22);placa(M,X(x+12),pis+20+hb/2,zc,16,hb,w,cu,{e:.42,n:14,k:10,inc:-.24});if(cap)placa(M,X(x+17+hb*.12),yh-4,zc,9,15,25,cu,{e:.5,n:12,k:8})}};
 fila(xs,2,1);if(!f.obert&&f.gr-xs>110&&!F.dosp)fila(min(xs+80,f.gr-34),2,F.c2!==0);
 {const vx=X(x0+36),vy=ys-1,vz=hz*.47,R=18,Pv=[];for(let i=0;i<=24;i++){const a=i/24*2*PI;Pv.push([vx+sin(a)*R*.42,vy+sin(a)*R*.9,vz+cos(a)*R])}tub(M,Pv,1.5,NEG,8);for(const a of[0,PI,-PI/2])tub(M,[[vx+1,vy,vz],[vx+sin(a)*R*.42,vy+sin(a)*R*.9,vz+cos(a)*R]],1.6,NEG);el(M,[vx+1,vy,vz],[3,5,6],NEG,{e:.6})}
 // Descapotable
 if(f.obert){const[bx,tx,ht,wz]=F.pb,wt=wz*.8,yb=f.tapaY(bx,0)-1,n=16,A=(i,t)=>{const a=(i/n*2-1),zz=a*lerp(wz,wt,t),cr=lerp(16,12,t)*a*a*a*a+lerp(7,5,t)*a*a;return[X(lerp(bx,tx,t)+cr),lerp(f.tapaY(lerp(bx,tx,t)+cr>f.gf?bx+cr:bx+cr,abs(zz))-1,ht-1.5*a*a,t),zz]};
  G.graella(n,4,(a,b,i)=>[A(i,b),null],VID);const vo=[];for(let j=0;j<=4;j++)vo.push(A(0,j/4));for(let i=1;i<=n;i++)vo.push(A(i,1));for(let j=3;j>=0;j--)vo.push(A(n,j/4));tub(M,vo,1.9,F.pbn?NEG:PINT,10);
  // banyera
  const[a,b,hw]=F.ob,yb2=x=>min(f.c(x),f.s(x))-1;const N=20;for(const s of[1,-1])M.graella(N,2,(t,k)=>{const x=lerp(a,b,t);return[[X(x),lerp(yb2(x),pis,k),s*(hw-1)],null]},q('#1a1b1d',4),s>0);for(const x of[a,b])M.graella(4,2,(t,k)=>[[X(x),lerp(yb2(x),pis,k),lerp(-hw,hw,t)],null],q('#1a1b1d',4));
  if(F.arcs)for(const s of[1,-1]){const P2=[];for(let i=0;i<=12;i++){const t=i/12*PI;P2.push([X(xs+34),ye(b)-4+sin(t)**.6*F.arcs,s*hz*.48-cos(t)*15])}tub(M,P2,2.2,F.arcp?PINT:NEG,10)}
  if(F.caparra)placa(M,X(b+10),f.c(b)+3,0,34,9,hw*1.9,q(F.caparra,4),{e:.5,n:20})}
 }
 // Matrícules
 if(det){const pm=(x,y,s,w)=>{const h=w*.215,d=[[0,1],[1,1],[1,0],[0,0]].map(([a,b])=>M.v([x,y-h/2+(1-b)*h*1,s*(.5-a)*w],z.uvM(a,b),[1,1,1,7]));s>0?M.q(...d):M.q(...d)};
  const ymf=F.mf??f.bY-10,ymr=F.mr??lerp(f.br,f.tl,.4);const xf=X(f.davant(ymf))+1.6,xr=X(f.L-f.darrere(ymr))-1.6;pm(xf,ymf,1,50);pm(xr,ymr,-1,50);placa(M,xf-1.300,ymf,0,1.6,12.4,52,NEG,{e:.1});placa(M,xr+1.300,ymr,0,1.6,12.4,52,NEG,{e:.1})}
 extres(M,G,f,m,tun||{},X,det);
 return{M,G,f,z}}

/* Els mateixos danys que al carrer (danys.js): llums trencats i carrosseria abonyegada */
function abonyega({M,G,f},dan){const F=f.F,X=x=>f.L/2-x,fosc=q('#08090a',4),clar=q('#8d979b',5);
 for(const[str,rere]of[[F.fr,0],[F.re,1]])for(const s of[1,-1]){if(!DANYS.trencat(dan,rere,s))continue;for(const it of(str||'').split(';')){const[k,...a]=it.trim().split(/\s+/);if(!(rere?'RQ':'LlO').includes(k||'?'))continue;
  let Pp=a.filter(q=>q.includes(',')).map(q=>q.split(',').map(Number));const R=+(a.find(q=>/^[\d.]+$/.test(q))||5);if(!Pp.length)continue;if(Pp.length<3)Pp=[0,1,2,3,4,5,6,7,8,9].map(i=>[Pp[0][0]+cos(i*PI/5)*R,Pp[0][1]+sin(i*PI/5)*R]);
  const pt=(d,y,o)=>{d=max(.01,d);const S0=rere?f.SP.l-d:d,p=f.aS(S0,y),r=f.aS(S0+(rere?-1:1),y),dx=r[0]-p[0],dz=r[2]-p[2],l=hypot(dx,dz)||1,g=rere?-1:1;return[X(p[0]-dz/l*o*g),p[1],s*(p[2]+dx/l*o*g)]},c=Pp.reduce((a,q)=>[a[0]+q[0]/Pp.length,a[1]+q[1]/Pp.length],[0,0]),K=5;
  for(let i=0;i<Pp.length;i++){const A=Pp[i],B=Pp[(i+1)%Pp.length],P=(u,v)=>{const e=[lerp(A[0],B[0],v),lerp(A[1],B[1],v)];return pt(lerp(c[0],e[0],u),lerp(c[1],e[1],u),.7)};M.graella(K,K,(u,v)=>[P(u,v),null],fosc);
   /* trossos de vidre que encara s'aguanten a la vora */if((i*7+Pp.length)%3){const e=.62-(i%3)*.12;M.t(M.v(pt(lerp(c[0],A[0],1),lerp(c[1],A[1],1),1.2),null,clar),M.v(pt(lerp(c[0],B[0],1),lerp(c[1],B[1],1),1.2),null,clar),M.v(pt(lerp(c[0],(A[0]+B[0])/2,e),lerp(c[1],(A[1]+B[1])/2,e),1.4),null,clar))}}}}
 const g=DANYS.camp(dan,f.L/2,f.W,f.H);for(const O of[M,G])for(const v of O.V){const p=g(v[0],v[2],v[1]);v[0]=p[0];v[2]=p[1];v[1]=p[2];if(p[3]>.12&&v[5][3]<4){const k=1-min(.5,p[3]*(.15+.6*abs(sin(v[0]*1.7+v[2]*2.3+v[1]))));v[5]=[v[5][0]*k,v[5][1]*k,v[5][2]*k,...v[5].slice(3)]}}}

function extres(M,G,f,m,t,X,det){const F=f.F,al=t.al||F.ale||0,hatch=f.gr>f.L-55;
 if(al){const xt=hatch?f.rr+4:f.L-7,yt=hatch?f.hr(f.rr-6)-1:f.tl,hz=hatch?f.rw*.98:f.w(f.L-22)*.86;
  if(al==1)hatch?ala(M,X(xt-15),f.hr(f.rr-16)-.8,hz*.97,24,4.5,PINT,{fl:3,inc:-3.5,corb:2}):ala(M,X(xt-12),yt+.4,hz,14,4.5,PINT,{fl:-6,inc:3});
  else if(al==2){const h=hatch?4.5:13;ala(M,X(xt-(hatch?8:18)),yt+h,hz,hatch?25:22,3.4,PINT,{fl:hatch?2:-8,corb:hatch?1:h*.55,inc:1});if(!hatch)for(const s of[-1,1])placa(M,X(xt-8),yt+h*.38,s*hz*.86,16,h*.95,5,PINT,{e:.4,pun:.25});else for(const s of[-.6,.6])placa(M,X(xt),yt+2,s*hz,14,5,4,PINT,{e:.4})}
  else{const h=hatch?17:19;ala(M,X(xt-(hatch?6:12)),yt+h,hz*.98,26,3.6,PINT,{inc:3});for(const s of[-1,1]){placa(M,X(xt+(hatch?6:0)),yt+h-1,s*hz*.98,27,9,1.6,PINT,{e:.2,pun:.2});placa(M,X(xt+(hatch?-1:-3)),yt+h/2-.5,s*hz*.55,13,h,2.6,PINT,{e:.25,inc:-.12})}}}
 if(F.cosw){const y=f.hr(f.rr)-1;ala(M,X(f.rr-2),y+7,f.rw*.99,25,3.4,PINT,{corb:2,inc:2});for(const s of[-.45,.45])placa(M,X(f.rr+10),y+0,s*f.rw*1.6,12,14,4,PINT,{e:.4});ala(M,X(f.gr-3),f.dk+2,f.W*.7,20,3.4,PINT,{corb:2,inc:2})}
 if(F.pres){const[x,w,h,l]=F.pres;el(M,[X(x),f.c(x)+h*.1,0],[l/2,h,w/2],PINT,{e:.55,n:20,k:12,pun:.3});placa(M,X(x)+l*.40,f.c(x)+h*.5,0,6,h*.62,w*.8,q('#060607',4),{e:.3})}
 if(F.roda){el(M,[X(f.L)-7,F.roda,F.rz||0],[10,30,30],F.rp?PINT:q('#1b1c1e',4),{e:.75,n:24,k:16})}
 if(F.def&&det){const x=2;placa(M,X(x)-3,F.def,0,13,14,f.W*1.94,PLA,{e:.25,n:16})}
 if(F.barres)for(const s of[1,-1]){const P=[];for(let i=0;i<=10;i++){const x=lerp(f.rf+22,f.rr-12,i/10);P.push([X(x),f.hr(x)+(i==0||i==10?-1.5:2.200),s*(f.rw-4)])}tub(M,P,1.5,NEG)}
 if(F.caixa&&det){const[a,b,h]=F.caixa,w=f.W-14,y=f.dk-h;M.q(...[[a,y,w],[b,y,w],[b,y,-w],[a,y,-w]].map(p=>M.v([X(p[0]),p[1],p[2]],null,q('#1c1d1f',4))));for(const s of[1,-1])M.graella(1,1,(u,v)=>[[X(lerp(a,b,u)),lerp(f.dk,y,v),s*w],null],q('#232427',4),s>0);for(const x of[a,b])M.graella(1,1,(u,v)=>[[X(x),lerp(f.dk,y,v),lerp(-w,w,u)],null],q('#232427',4));const P=[[a+4,f.dk-4,w-3],[a+2,f.H-8,w-13],[a+2,f.H-8,-w+13],[a+4,f.dk-4,-w+3]].map(p=>[X(p[0]),p[1],p[2]]);tub(M,P,2.8,NEG,10)}
 // Faldons
 if(t.fa){const g=t.fa==2,y=f.y0;for(const s of[1,-1]){const n=14;M.graella(n,5,(a,b,i,j)=>{const x=lerp(f.xf+f.ra+1,f.xr-f.ra-1,a),w=f.w(x)-f.costat(y+9,x),q5=[[w-3,y+13],[w+(g?5:2),y+9],[w+(g?6.5:3),y+2],[w+(g?5:2),y-5],[w-6,y-6],[w-16,y-5]][j];return[[X(x),q5[1],s*q5[0]],null]},PINT,s<0)}
  const n=30;for(const[Q,h,o,d]of[[PINT,13,g?5:2,0],[NEG,2.2,g?11:7,-2.5]])M.graella(n,5,(a,b,i,j)=>{const u=(a*2-1),p=f.plan(min(1.02,abs(u)*1.02)),k=[[-6,h],[o*.6,h*.8],[o,h*.35],[o,-h*.2],[o-4,-h*.42],[-24,-h*.42]][j];let nn=[-1,0];const e=f.plan(max(0,abs(u)*1.02-.01)),dx=p[0]-e[0],dz=p[1]-e[1],l=hypot(dx,dz)||1;nn=abs(u)<.02?[-1,0]:[-dz/l,dx/l];return[[X(p[0]+nn[0]*k[0]),y+2+d+k[1],sign(u)*(p[1]+nn[1]*k[0])],null]},Q);
  for(const[i,z] of [-30,-15,0,15,30].entries())placa(M,X(f.L-11),y+5,z,26,9,1.4,NEG,{e:.2});placa(M,X(f.L-6),y+8,0,14,10,f.W*1.5,PINT,{e:.4,n:16})}
 // Escapaments
 const es=t.es||0,ex=es?(es==1?[[-1,-4.5],[-1,4.5]]:[[-1,0]]):(F.ex||[[-1,0]]);const R=es==2?5.2:es==1?3.4:F.er||2.6,y=f.y0+4,zz=F.ez||f.W*.56;for(const[s,o]of(es&&(m.luxe||es==2))?[...ex,...ex.map(([a,b])=>[-a,b])]:ex){const zc=s*zz+o,x=X(f.L-(F.ft2||13));torn2(M,[x-6.5,y,zc],[[R*.82,14],[R*.84,.5],[R,0],[R*1.04,1],[R,26]],CROM);torn2(M,[x-6.5,y,zc],[[0,9],[R*.83,9]],q('#050505',4))}
 // Antena
 if(det&&!f.obert&&!F.na){const x=F.an||f.rr-8,y=f.hr(x);tub(M,[[X(x),y-.5,0],[X(x)-15,y+15,0]],.35,NEG,5)}}
function torn2(M,o,P,Q,N=18){M.graella(N,P.length-1,(a,b,i,j)=>{const t=a*2*PI;return[[o[0]+P[j][1],o[1]+sin(t)*P[j][0],o[2]+cos(t)*P[j][0]],null]},Q)}

/* ---- Rodes: goma, llanta amb radis de veritat, disc i pinça. Cara exterior cap a +z ---- */
function roda(m,tun,F){const M=Carro.Malla(),r=F.g[2],w=(tun.fa==2?22:m.cv>200?21:m.cv>110?18:16)/2,ll=tun.ll?['','v5','estrella','bbs','turbina'][tun.ll]:F.ll||'v5',ri=r*(tun.ll?max(.70,F.ri||.64):F.ri||.64),O=[0,0,0];
 torn(M,O,[[ri*.985,w*.82],[ri*1.02,w*.96],[lerp(ri,r,.32),w*1.03],[lerp(ri,r,.68),w*1.02],[r*.965,w*.92],[r*.99,w*.78],[r,w*.55],[r,0],[r,-w*.55],[r*.985,-w*.85],[lerp(ri,r,.5),-w],[ri,-w*.85]],GOMA,56);
 const alu=F.lc?q(F.lc,5):q('#c2c7cb',5),anell=(a,b,z0,z1,Q)=>torn(M,O,[[a,z0],[b,z1]],Q,48),z0=w*.74;
 // vora i tambor
 torn(M,O,[[ri*1.0,w*.84],[ri*1.0,w*.93],[ri*.965,w*.94],[ri*.93,w*.86],[ri*.91,w*.55],[ri*.90,-w*.7]],ll[0]=='t'&&ll!='turbina'?q('#8f959a',5):alu,56);
 anell(0,ri*.93,-w*.35,-w*.35,q('#0c0c0d',4));
 torn(M,O,[[ri*.28,w*.12],[ri*.34,w*.16],[ri*.72,w*.16],[ri*.73,w*.06]],q('#6f757a',5),40);
 {const N=8;M.graella(N,1,(a,b)=>{const t=2.3+a*.9,k=b?ri*.80:ri*.52;return[[cos(t)*k,sin(t)*k,w*.34],null]},m.cv>200?q('#b3140e',10):q('#33363a',4),1)}
 const radi=(a0,r0,r1,w0,w1,za,zb,zc,o={})=>{const n=6,sk=o.sk||0;M.graella(n,6,(t,b,i,j)=>{const R=lerp(r0,r1,t),ww=lerp(w0,w1,o.pw?t**o.pw:t)*(o.cin?1-.28*sin(t*PI):1),z=lerp(za,zb,t)+(zc||0)*sin(t*PI),pr=[[-1,-3.2],[-1,-.7],[-.72,0],[0,.35],[.72,0],[1,-.7],[1,-3.2]][j],a=a0+sk*t,cx=cos(a),sx=sin(a);return[[cx*R-sx*pr[0]*ww,sx*R+cx*pr[0]*ww,z+pr[1]],null]},[...(o.Q||alu).slice(0,4),.75],1)};
 const boto=(R,z,Q=alu)=>torn(M,O,[[0,z+.9],[R*.6,z+.8],[R*.92,z+.2],[R,z-.8],[R*1.02,z-4]],Q,28),caragols=(n,R,z)=>{for(let i=0;i<n;i++){const a=(i+.5)/n*2*PI;torn(M,[cos(a)*R,sin(a)*R,z],[[0,.4],[.75,.3],[.8,-.8]],q('#55595d',5),8)}};
 const N=+(ll.match(/\d+/)||[5])[0],ang=i=>PI/2+i/N*2*PI;
 if(ll.startsWith('tapa')){ // tapaboques de plàstic amb obertures
  const Q=q('#a9afb4',10),zt=w*.86;torn(M,O,[[0,zt+1],[ri*.26,zt+.9],[ri*.34,zt+.1],[ri*.56,zt+.3]],Q,40);for(let i=0;i<N;i++)radi(ang(i),ri*.5,ri*.95,ri*.75*PI/N*.86,ri*.95*PI/N*.70,zt+.3,zt-.2,.5,{Q});torn(M,O,[[ri*.90,zt-1.5],[ri*.90,zt+.2],[ri*.97,zt+.1],[ri*1.0,zt-.6]],Q,48);anell(0,ri*.93,zt-3.4,zt-3.4,q('#17181a',4));boto(ri*.15,zt+1.2,q('#83898e',10))}
 else if(ll.startsWith('forat')){const Q=F.lc?q(F.lc,10):q('#e8e8e4',10),zt=w*.55;torn(M,O,[[ri*.18,zt+2],[ri*.42,zt+2.4],[ri*.60,zt+.5],[ri*.93,zt-2]],Q,48);for(let i=0;i<N;i++){const a=ang(i),R=ri*.76;el(M,[cos(a)*R,sin(a)*R,zt-.5],[ri*.10,ri*.10,1.4],q('#0b0b0c',4),{e:1,n:12,k:6})}boto(ri*.2,zt+2.4,q('#2a2c2f',4));caragols(4,ri*.33,zt+2.8)}
 else if(ll=='bbs'){for(let i=0;i<14;i++)for(const k of[-1,1])radi(PI/2+i/14*2*PI,ri*.22,ri*.94,.75,.62,z0+.8,z0-.4,0,{sk:k*.22});boto(ri*.26,z0+1.2);anell(ri*.91,ri*.97,z0+.4,z0+1.200,alu);for(let i=0;i<28;i++){const a=i/28*2*PI;torn(M,[cos(a)*ri*.945,sin(a)*ri*.945,z0+1.3],[[0,.4],[.55,.3],[.6,-.4]],q('#e9d9a0',5),6)}}
 else if(ll=='estrella'){for(let i=0;i<6;i++)for(const k of[-1,1])radi(PI/2+i/6*2*PI,ri*.16,ri*.95,1.7,1.35,z0+.6,z0-.2,-.6,{sk:k*.23});boto(ri*.24,z0+1);caragols(5,ri*.15,z0+1.6)}
 else if(ll=='turbina'||ll.startsWith('gir')){const n=ll=='turbina'?11:N;for(let i=0;i<n;i++)radi(PI/2+i/n*2*PI,ri*.2,ri*.95,n>8?1.6:2.6,n>8?3:4.2,z0+.8,z0-.3,.6,{sk:.42});boto(ri*.25,z0+1);caragols(5,ri*.16,z0+1.6)}
 else if(ll[0]=='d'){for(let i=0;i<N;i++)for(const k of[-1,1])radi(ang(i)+k*.10,ri*.2,ri*.95,1.5,1.3,z0+.7,z0-.3,.4);boto(ri*.24,z0+1.1);caragols(5,ri*.15,z0+1.7)}
 else{const g=N<=5?1:N<=7?.78:.5;for(let i=0;i<N;i++)radi(ang(i),ri*.16,ri*.95,(F.lw||4.3)*g,(F.lw2||3.1)*g*1.15,z0+.9,z0-.3,.5,{cin:N<=6});boto(ri*.24,z0+1);if(N<9)caragols(N==4?4:5,ri*.16,z0+1.6)}
 M.am=w*2;return M}

/* ---- Ombrejat ---- */
const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 t;layout(location=3)in vec4 q;uniform mat4 VP,M;out vec3 P,L,Nn;out vec2 T;flat out vec4 K;void main(){vec4 w=M*vec4(p,1.);P=w.xyz;L=p;Nn=mat3(M)*n;T=t;K=q;gl_Position=VP*w;}`;
const COMU=`
vec3 fons(vec2 s){float d=length((s-vec2(.5,.42))*vec2(1.,1.25));return mix(vec3(.175,.185,.205),vec3(.026,.029,.036),smoothstep(.0,.78,d));}
float cx(vec2 q,vec2 c,vec2 h,float w){vec2 d=abs(q-c)-h;return smoothstep(w,-w,d.x)*smoothstep(w,-w,d.y);}
// Estudi: sostre amb dues pantalles llargues, llum lateral i terra fosc. r = rugositat
vec3 env(vec3 r,float g){float w=mix(.035,.75,g);vec3 c=mix(vec3(.035,.036,.040),vec3(.30,.32,.36),smoothstep(-.35-g,.75+g,r.y));
 c+=vec3(.42,.45,.50)*exp(-pow((r.y-.10)/(.10+g*.35),2.))*(.55+.45*r.x*r.x);
 if(r.y>.0){vec2 q=r.xz/(r.y+.16);float f=smoothstep(.0,.22,r.y);c+=f*(vec3(3.1,3.15,3.25)*(cx(q,vec2(0.,1.02),vec2(2.7,.24),w)+cx(q,vec2(0.,-1.02),vec2(2.7,.24),w))+vec3(1.7,1.75,1.85)*cx(q,vec2(0.,0.),vec2(1.5,.30),w))*(1.-.45*g);}
 return c;}
vec3 to(vec3 c){c*=1.02;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(.4545));}`;
const FS=`#version 300 es
precision highp float;in vec3 P,L,Nn;in vec2 T;flat in vec4 K;out vec4 o;uniform sampler2D A,B;uniform vec3 cam,pint,neo;uniform vec4 arc;uniform float arR,acab,mir,pas,tx,esc;${COMU}
vec3 bony(vec3 N,vec3 V,float k){vec2 dx=dFdx(T),dy=dFdy(T);float h=texture(B,T).r,a=texture(B,T+dx).r-h,b=texture(B,T+dy).r-h;vec3 X=dFdx(P),Y=dFdy(P),R1=cross(Y,N),R2=cross(N,X);float D=dot(X,R1);vec3 g=sign(D)*(a*R1+b*R2);return normalize(abs(D)*N-k*g);}
void main(){int k=int(K.w+.5);vec3 V=normalize(cam-P),N=normalize(Nn);bool rev=dot(N,V)<0.;
 vec3 c;float al=1.;vec3 tc=vec3(1.),m=vec3(.6,1.,1.);
 if(k<4||k==7){tc=texture(A,T).rgb;m=texture(B,T).rgb;}
 bool vidre=k<4&&m.r<.3;
 if(k==0){vec2 a=L.xy-arc.xy,b=L.xy-arc.zw;if(min(length(a),length(b))<arR&&abs(L.z)>esc)discard;}
 if(k==2&&vidre)discard;
 if(pas<.5&&vidre)discard;if(pas>.5&&!vidre&&k!=8)discard;
 if(k<4&&rev&&!vidre){float s=.02+.03*max(0.,N.y);o=vec4(to(vec3(s)*vec3(1.,1.02,1.08)),1.);return;}
 if(rev)N=-N;
 float yy=P.y*mir;float oc=mix(.45,1.,smoothstep(.0,.55,yy))*mix(1.,.55,smoothstep(.1,-.9,N.y*mir));
 if(vidre||k==8){float nv=max(dot(N,V),0.);float f=.045+.955*pow(1.-nv,5.);vec3 R=reflect(-V,N);R.y*=mir;vec3 e=env(R,.0);bool cl=k==8&&K.r>.7;float t=cl?.10:k==8?(T.y>1.5?.10:.22):tc.r;vec3 tint=cl?vec3(.75,.8,.86):vec3(.012,.020,.022);if(t>.915&&k!=8){f=max(f,.42);tint=vec3(.05,.07,.09);}vec3 s=tint*t+e*f*.9;float aa=clamp(t+f*.85,0.,1.);o=vec4(to(s/max(aa,.05)),aa);return;}
 if(k<4)N=bony(N,V,.016);
 float nv=max(dot(N,V),0.001);vec3 R=reflect(-V,N),Rm=R,Nm=N;Rm.y*=mir;Nm.y*=mir;float F=.04+.96*pow(1.-nv,5.);
 vec3 irr=env(normalize(Nm+vec3(0.,.15,0.)),1.)*1.05+vec3(.07);
 vec3 kl=normalize(vec3(.45,.75,.48));float dl=max(dot(Nm,kl),0.);irr=irr*.60+vec3(.36,.35,.33)*dl*dl;
 float pt=k<4?m.g:(k==6?1.:0.);float ba=k>3&&k!=7&&T.y>1.5?T.x*T.x:1.;oc*=ba;float ao=(k<4&&pt>.5?m.b:1.)*oc;
 vec3 cp=vec3(0.),cq=vec3(0.);
 if(pt>.01){vec3 b=k==6?pint*K.rgb:pint;if(acab>1.5&&acab<2.5){vec3 b2=mix(pint.gbr,vec3(dot(pint,vec3(.33))),.35)+.03;b=mix(pint,b2,.55*pow(1.-nv,1.4));}
  vec3 d=b*irr;if(acab>.5&&acab<2.5){d=b*irr*.45+b*env(normalize(mix(Rm,Nm,.35)),.42)*1.05;}
  if(acab>2.5){cp=b*irr*.95+env(Rm,.75)*.035;}else cp=d+env(Rm,0.)*(F*.95+.012);cp*=mix(.62,1.,ao);}
 if(pt<.99){if(k<4||k==7){vec3 col=pow(tc,vec3(2.2));float g=m.b;if(g>.93&&k!=7){cq=col*(irr*.8+env(normalize(Rm+Nm*.25),.35)*.55)+env(Rm,.02)*(F+.02);}
   else cq=col*irr+env(Rm,mix(.9,.12,g))*mix(.02,1.,g*g*g)*(F+.02+.5*smoothstep(.75,.97,g));cq*=mix(.6,1.,oc);}
  else if(k==4){cq=K.rgb*irr*oc+env(Rm,.6)*(F+.01)*.45*oc;}
  else if(k==5){cq=K.rgb*(env(Rm,.16)*.86+irr*.14)*mix(.35,1.,oc)+env(Rm,.02)*F*.4;}
  else if(k==9){cq=K.rgb;}
  else cq=K.rgb*irr*oc+env(Rm,.05)*(F+.01)*oc;}
 c=mix(cq,cp,pt);
 c+=neo*(.55*smoothstep(.40,.0,yy)*(.35+.65*max(0.,-Nm.y+.45)));
 o=vec4(to(c),1.);}`;
const VF=`#version 300 es
layout(location=0)in vec3 p;uniform mat4 VP;out vec3 P;void main(){P=p;gl_Position=VP*vec4(p,1.);}`;
const FF=`#version 300 es
precision highp float;in vec3 P;out vec4 o;uniform vec2 mida,res;uniform vec3 neo,cam;uniform vec4 rx;uniform float rz;uniform sampler2D S;uniform vec3 so;${COMU}
float cq(vec2 p,vec2 b,float r,float s){vec2 q=abs(p)-b+r;return smoothstep(s,-s,length(max(q,0.))+min(max(q.x,q.y),0.)-r);}
void main(){vec2 q=P.xz;float d=length(q);float a=.80*cq(q,mida*.5-.10,.35,.16)+.42*cq(q,mida*.5+.06,.6,.55);for(int i=0;i<4;i++){vec2 w=vec2(i<2?rx.x:rx.y,(i%2==0?1.:-1.)*rz);a+=.5*cq(q-w,vec2(.17,.12),.05,.10);}if(so.z>.5){vec2 u=q/so.xy*.5+.5;a=all(lessThan(abs(u-.5),vec2(.5)))?texture(S,u).r:0.;}a=min(a,.95);
 vec3 f=fons(gl_FragCoord.xy/res);vec3 t=vec3(.165,.172,.188)*mix(1.5,.5,smoothstep(.0,5.5,d));
 vec3 V=normalize(cam-P);float fr=.04+.96*pow(1.-V.y,5.);
 t=mix(pow(t,vec3(1.)),f,smoothstep(2.6,7.5,d));t*=1.-a*.92;
 float bx=length(max(abs(q)-mida*.5+.25,0.));t+=neo*1.0*smoothstep(1.05,.0,bx)*(.3+.7*smoothstep(-.1,.3,bx));
 float re=clamp(.07+fr*.8,0.,.30)*smoothstep(4.6,2.2,d);o=vec4(to(t),1.-re);}`;
const F0=`#version 300 es
precision highp float;out vec4 o;uniform vec2 res;${COMU}
void main(){o=vec4(to(fons(gl_FragCoord.xy/res)),1.);}`;
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[i*4+j]+=b[i*4+k]*a[k*4+j];return o};
const VISTES={tot:[.70,.15,1],rodes:[1.05,.06,.78],fora:[2.42,.26,1],motor:[.40,.30,1],pint:[.85,.20,1],placa:[2.72,.17,.86],darrere:[2.5,.17,1],costat:[PI/2,.05,1],davant:[.02,.10,.9],dalt:[.75,.75,1.05]};

const V=function(cv,op={}){
 const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!op.desa});if(!gl)return null;
 const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())console.error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);const U={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;U[a]=gl.getUniformLocation(p,a)}return{p,U}};
 const A=prog(VS,FS),Fl=prog(VF,FF),Bg=prog(VF,F0);
 const vao=(d,k)=>{const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);const at=k==3?[[0,3,0]]:[[0,3,0],[1,3,12],[2,2,24],[3,4,32]];for(const[l,n,o]of at){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,k*4,o)}gl.bindVertexArray(null);return{v,b,n:d.length/k,mor(){gl.deleteBuffer(b);gl.deleteVertexArray(v)}}};
 const terra=vao(new Float32Array([-14,0,-14,14,0,-14,14,0,14,-14,0,-14,14,0,14,-14,0,14]),3),ple=vao(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3);
 const an=gl.getExtension('EXT_texture_filter_anisotropic'),tO=gl.createTexture(),tx=[0,1].map(()=>gl.createTexture()),esc=op.mida||(max(screen?.width||0,screen?.height||0)*(devicePixelRatio||1)<1400?.5:1),cA=document.createElement('canvas'),cM=document.createElement('canvas');cA.width=cA.height=cM.width=cM.height=Pell.N;const cm=esc<1?document.createElement('canvas'):null;if(cm)cm.width=cm.height=Pell.N*esc;
 const puja=(i,c)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tx[i]);if(cm){cm.getContext('2d').drawImage(c,0,0,cm.width,cm.height);c=cm}gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(an)gl.texParameteri(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8)};
 let car=null,f=null,B=null,Gl=null,R=null,k1='',k2='',k3='',ray=0,viu=true,cam={a:.70,e:.15,d:1},meta={...cam},gir=!op.quiet,brut=true;
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;if(calm)gir=false;
 // Motos, camions i màquines (vehicles.js): una sola malla, sense rodes a part ni textures
 function posaVe(c){let om=null;const D=typeof Detall!='undefined'&&Detall.te(c.m.id)?Detall.munta(c.m.id):null;const[l,w,h]=c.m.mm.map(v=>v/10),d=D?[]:VEH.malla(c.m.id),n=d.length/10,o=new Float32Array(n*12),K=[6,4,10,10,9,10];for(let i=0;i<n;i++){const s=i*10,q=i*12,p=v=>v**2.2;o[q]=d[s]/10;o[q+1]=d[s+2]/10;o[q+2]=d[s+1]/10;o[q+3]=d[s+3];o[q+4]=d[s+5];o[q+5]=d[s+4];o[q+8]=p(d[s+6]);o[q+9]=p(d[s+7]);o[q+10]=p(d[s+8]);o[q+11]=K[d[s+9]]}
  B?.mor();Gl?.mor();R?.mor();Gl=null;B=vao(D?D.dades:o,12);om=D?.ombra;if(om){gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tO);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,om.n,om.n,0,gl.RED,gl.UNSIGNED_BYTE,om.d);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b)}R={v:null,n:0,am:0,mor(){}};f={L:l,W:w,H:h,xf:l/2,xr:l/2,r:1,ra:0,om,F:{pas:0},w:()=>0,costat:()=>0};k1=c.m.id;k2=k3='';brut=true}
 function posa(c){car={...c,tun:{...c.tun}};if(c.m.ve){if(k1!=c.m.id)posaVe(c);const e=[c.m.id,car.placa,car.col].join();if(f.om&&e!=k3){k3=e;Detall.pinta(cA,cM,car);puja(0,cA);puja(1,cM)}brut=true;return}if(car.col=='#taxi')car.col='#23262c';const t=car.tun,dn=typeof DANYS!='undefined'?DANYS.clau(c.dan):'',a=[c.m.id,t.al,t.fa,t.es,dn].join();
  if(a!=k1){k1=a;const q=munta(c.m,t);f=q.f;if(dn)abonyega(q,c.dan);B?.mor();Gl?.mor();B=vao(q.M.dades(),12);Gl=q.G.T.length?vao(q.G.dades(),12):null}
  const b=[c.m.id,t.ll,t.fa].join();if(b!=k2){k2=b;R?.mor();const w=roda(c.m,t,f.F);R=vao(w.dades(),12);R.am=w.am}
  const e=[c.m.id,t.ba,t.vi,car.placa,t.ba?car.col:''].join();if(e!=k3){k3=e;Pell.pinta(cA,cM,car,f);puja(0,cA);puja(1,cM)}brut=true}
 function pinta(){if(!car||gl.isContextLost())return;const dpr=min(devicePixelRatio||1,2),W=max(2,Math.round(cv.clientWidth*dpr)),H=max(2,Math.round(cv.clientHeight*dpr));if(cv.width!=W||cv.height!=H){cv.width=W;cv.height=H}
  gl.viewport(0,0,W,H);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(Bg.p);gl.uniformMatrix4fv(Bg.U.VP,false,new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]));gl.uniform2f(Bg.U.res,W,H);gl.bindVertexArray(ple.v);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
  const l=f.L/100,w=f.W/50,h=f.H/100,as=W/H,fv=.36,am=abs(cos(cam.a))*w+abs(sin(cam.a))*l,D=max((am*(as<1.1?.50:.55))/(Math.tan(fv/2)*as),(h*.86+sin(cam.e)*l*.32)/Math.tan(fv/2),3)*cam.d+l*.22,y0=h*.42;
  const C=[cos(cam.a)*cos(cam.e)*D,y0+sin(cam.e)*D,sin(cam.a)*cos(cam.e)*D],ff=[-C[0]/D,(y0-C[1])/D,-C[2]/D],Lh=hypot(ff[0],ff[2]),s=[-ff[2]/Lh,0,ff[0]/Lh],u=[s[1]*ff[2]-s[2]*ff[1],s[2]*ff[0]-s[0]*ff[2],s[0]*ff[1]-s[1]*ff[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],t=1/Math.tan(fv/2),n=1,z=60;
  const VP=mul(new Float32Array([t/as,0,0,0,0,t,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0]),new Float32Array([s[0],u[0],-ff[0],0,s[1],u[1],-ff[1],0,s[2],u[2],-ff[2],0,-dt(s,C),-dt(u,C),dt(ff,C),1]));
  const tu=car.tun,neo=tu.ne?rgb(CATALEG.NEO[tu.ne]):[0,0,0],baix=[0,.032,.06][tu.su||0]*(f.F.pas>14?.4:1),r=f.r/100,xf=l/2-f.xf/100,xr=l/2-f.xr/100,zr=(f.w(f.xf)-f.costat(f.r,f.xf)+(f.F.fl||0)*.8)/100-.012+(tu.fa==2?.02:0),am2=R.am/100;
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tx[0]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tx[1]);
  const escena=mir=>{gl.useProgram(A.p);const U=A.U;gl.uniformMatrix4fv(U.VP,false,VP);gl.uniform3fv(U.cam,C);gl.uniform3fv(U.pint,rgb(car.col));gl.uniform3fv(U.neo,neo);gl.uniform1f(U.acab,tu.ac||0);gl.uniform1f(U.mir,mir);gl.uniform1i(U.A,0);gl.uniform1i(U.B,1);gl.uniform4f(U.arc,xf,r,xr,r);gl.uniform1f(U.arR,f.ra/100);gl.uniform1f(U.esc,f.W/100-.30);gl.uniform1f(U.pas,0);
   gl.bindVertexArray(R.v);for(const x of[xf,xr])for(const s of[1,-1]){gl.uniformMatrix4fv(U.M,false,new Float32Array([s,0,0,0,0,mir,0,0,0,0,s,0,x,r*mir,s*(zr-am2/2),1]));gl.drawArrays(gl.TRIANGLES,0,R.n)}
   const MM=new Float32Array([1,0,0,0,0,mir,0,0,0,0,1,0,0,-baix*mir,0,1]);gl.uniformMatrix4fv(U.M,false,MM);gl.bindVertexArray(B.v);gl.drawArrays(gl.TRIANGLES,0,B.n);
   gl.uniform1f(U.pas,1);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);gl.depthMask(false);gl.enable(gl.CULL_FACE);for(const c of mir>0?[gl.FRONT,gl.BACK]:[gl.BACK]){gl.cullFace(c);gl.bindVertexArray(B.v);gl.drawArrays(gl.TRIANGLES,0,B.n)}gl.disable(gl.CULL_FACE);if(Gl){gl.bindVertexArray(Gl.v);gl.drawArrays(gl.TRIANGLES,0,Gl.n)}gl.depthMask(true);gl.disable(gl.BLEND)};
  if(!op.pla){escena(-1);gl.clear(gl.DEPTH_BUFFER_BIT)}
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);gl.useProgram(Fl.p);const U=Fl.U;gl.uniformMatrix4fv(U.VP,false,VP);gl.uniform2f(U.mida,l,w);gl.uniform2f(U.res,W,H);gl.uniform3fv(U.neo,neo);gl.uniform3fv(U.cam,C);gl.uniform4f(U.rx,xf,xr,0,0);gl.uniform1f(U.rz,w/2-.12);gl.uniform1i(U.S,2);gl.uniform3f(U.so,f.om?.mx||1,f.om?.mz||1,f.om?1:0);gl.bindVertexArray(terra.v);gl.drawArrays(gl.TRIANGLES,0,6);gl.disable(gl.BLEND);
  escena(1);gl.bindVertexArray(null)}
 let ant=0;const dits=new Map();function bucle(t){if(!viu)return;ray=requestAnimationFrame(bucle);if(!cv.isConnected)return atura();const dt=min(.05,(t-ant)/1000);ant=t;if(gir&&!dits.size)meta.a+=dt*.28;let q=0;const k=calm?1:1-Math.exp(-9*dt);for(const e of['a','e','d']){const d=meta[e]-cam[e];if(abs(d)>1e-4){cam[e]+=d*k;q=1}}if(q||brut||abs(cv.clientWidth*min(devicePixelRatio||1,2)-cv.width)>1){brut=false;pinta()}}
 cv.style.touchAction='none';let d0=0;
 cv.onpointerdown=e=>{dits.set(e.pointerId,[e.clientX,e.clientY]);try{cv.setPointerCapture(e.pointerId)}catch{}gir=false;d0=0;e.stopPropagation()};
 cv.onpointermove=e=>{const o=dits.get(e.pointerId);if(!o)return;const x=e.clientX,y=e.clientY;if(dits.size==1){meta.a+=(x-o[0])*.011;meta.e=lim(meta.e+(y-o[1])*.006,.02,1.25)}dits.set(e.pointerId,[x,y]);if(dits.size==2){const[a,b]=[...dits.values()],d=hypot(a[0]-b[0],a[1]-b[1]);if(d0)meta.d=lim(meta.d*d0/d,.4,1.5);d0=d}};
 cv.onpointerup=cv.onpointercancel=e=>{dits.delete(e.pointerId);d0=0};cv.addEventListener('wheel',e=>{e.preventDefault();meta.d=lim(meta.d*(1+e.deltaY*.001),.4,1.5)},{passive:false});
 cv.tabIndex=0;cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[e.key];if(k){gir=false;meta.a+=k[0];meta.e=lim(meta.e+k[1],.02,1.25);e.preventDefault();e.stopPropagation()}});
 cv.addEventListener('webglcontextlost',()=>{if(!viu)return;viu=false;op.perdut?.()});
 function vista(k,salta){const v=VISTES[k]||VISTES.tot;gir=false;const q=Math.round((meta.a-v[0])/(2*PI))*2*PI;meta={a:v[0]+q,e:v[1],d:v[2]};if(salta)cam={...meta};brut=true}
 function atura(){if(!viu)return;viu=false;cancelAnimationFrame(ray);gl.getExtension('WEBGL_lose_context')?.loseContext()}
 if(!op.parat)ray=requestAnimationFrame(bucle);
 return{posa,vista,atura,pinta,cam:(a,e,d)=>{gir=false;cam=meta={a,e,d}}}};

/* Versió lleugera per al carrer: x endavant, y dreta, z amunt, en unitats del joc. 10 valors per vèrtex: posició, normal, color, material
   (0 pintura, 1 mat, 2 metall, 3 vidre, 4 far, 5 llum de darrere) */
function mallaJoc(m,tun,id,qui){id=id||m.id;if(m.ve)return VEH.malla(id);const F0=FORMA[id];if(!F0)return null;tun=tun||{};const mm=F0.mm?{...m,id,mm:F0.mm}:{...m,id},f=Carro.forma(mm),F=f.F,M=Carro.Malla(),X=x=>f.L/2-x,P=(p,s,o=0)=>[X(p[0]),p[1]+o,p[2]*s],C=(h,k)=>[...hx(h),k,.45],
 PA=[1,1,1,0,.35],NE=C('#17181a',1),PL=C(F.bmc||(F.bm==2?'#3a3d41':'#2a2c30'),1),VI=C(tun.vi==2?'#5b7f9e':tun.vi?'#0c1116':'#1d2a36',3),ME=C('#c3c8cc',2);
 const U=[0,.12,.26,.40,.54,.7,.85,1,1.14,1.28,1.42,1.58,1.72,1.86,2,2.15,2.3,2.46,2.6,2.74,2.88,3],n=U.length-1,ob=f.obert;
 const cinta=(k,g,Q,gi)=>{for(let j=0;j<k;j++)for(let i=0;i<n;i++){const q=[g(U[i],j/k),g(U[i+1],j/k),g(U[i+1],(j+1)/k),g(U[i],(j+1)/k)].map(p=>M.v(p,null,Q(i,j)));gi?M.q(...q):M.q(q[3],q[2],q[1],q[0])}};
 for(const s of[1,-1]){const gi=s>0;
  const V=[0,.36,.66,.88,1];cinta(4,(u,v)=>P(f.paret(u,V[Math.round(v*4)]),s),(i,j)=>j==0&&F.bm&&(U[i+1]<.95||U[i]>2.1)?PL:PA,!gi);
  cinta(3,(u,q)=>P(f.tapa(u,[0,.16,.5,1][Math.round(q*3)]),s),()=>PA,!gi);
  if(!ob){// cabina: columnes de vidre i muntants
   const ux=(x,h)=>{let a=0,b=3;for(let i=0;i<18;i++){const k=(a+b)/2;f.cab(k,h)[0]<x?a=k:b=k}return a},cp=F.cp||[24,20],A=F.a||[f.gf+38,f.rf+16],Z=F.z,K=[[0,0,1],[.25,.25,1],[.5,.5,1]],e=(x0,x1,g)=>K.push([ux(x0,.06),ux(x1,.9),g]);
   e(A[0]-9,A[1]-9,0);e(A[0],A[1],1);let ceg=0;for(const[x,w,i=0]of F.p||[]){e(x-w/2,x-w/2+i,2);e(x+w/2,x+w/2+i,F.cega?0:1);ceg=F.cega}if(!ceg)e(Z[0],Z[1],0);
   const S=(x,h)=>{let a=0,b=3;const L=f.SC;for(let i=0;i<16;i++){const k=(a+b)/2;L.s(k)<x?a=k:b=k}return a};K.push([S(f.cabS(Z[0],.06)+cp[0]),S(f.cabS(Z[1],.9)+cp[1]),1]);K.push([2.75,2.75,1],[3,3,1]);
   const bnd=[0,.07,.91,1];for(let i=0;i<K.length-1;i++)for(let j=0;j<3;j++){const g=K[i][2],a=h=>lerp(K[i][0],K[i+1]?.[0]??0,0)*(1-h)+K[i][1]*h,b=h=>K[i+1][0]*(1-h)+K[i+1][1]*h,Q=j!=1?PA:g==1?VI:g==2?NE:PA,q=[f.cab(a(bnd[j]),bnd[j]),f.cab(b(bnd[j]),bnd[j]),f.cab(b(bnd[j+1]),bnd[j+1]),f.cab(a(bnd[j+1]),bnd[j+1])].map(p=>M.v(P(p,s),null,Q));gi?M.q(q[3],q[2],q[1],q[0]):M.q(...q)}
   const RO=F.sn?C(F.sn,1):PA;cinta(2,(u,q)=>P(f.sostre(u,[0,.35,1][Math.round(q*2)]),s),()=>RO,!gi)}
  // Peces: fars, pilots, graelles i matrícules
  const pt=(d,y,o,rear)=>{const S0=rear?f.SP.l-d:d,p=f.aS(max(.01,S0),y),r2=f.aS(max(.01,S0)+(rear?-1:1),y),dx=r2[0]-p[0],dz=r2[2]-p[2],l=hypot(dx,dz)||1,g=rear?-1:1;return[X(p[0]-dz/l*o*g),p[1]+.4,s*(p[2]+dx/l*o*g)]};
  const peça=(Pp,Q,rear,o)=>{const c=Pp.reduce((a,q)=>[a[0]+q[0]/Pp.length,a[1]+q[1]/Pp.length],[0,0]),ce=pt(...c,o,rear),i0=M.v(ce,null,Q),I=[];for(let i=0;i<Pp.length;i++){const a=Pp[i],b=Pp[(i+1)%Pp.length],k=abs(a[0]-b[0])>16?2:1;for(let j=0;j<k;j++)I.push(M.v(pt(lerp(a[0],b[0],j/k),lerp(a[1],b[1],j/k),o,rear),null,Q))}for(let i=0;i<I.length;i++)M.t(i0,I[i],I[(i+1)%I.length])};
  const FA=C('#f3f6f8',4),TR=C('#c21a12',5),AM=C('#e07f14',1);
  for(const[str,rear]of[[F.fr,0],[F.re,1]])for(const it of(str||'').split(';')){const[k,...a]=it.trim().split(/\s+/),Pp=a.filter(q=>q.includes(',')).map(q=>q.split(',').map(Number)),R=+(a.find(q=>/^[\d.]+$/.test(q))||5);const Q={L:FA,l:FA,O:FA,R:TR,Q:TR,q:AM,A:AM,D:NE,I:NE,S:NE,V:ME,C:0,K:NE,X:0}[k];if(!Q||!Pp.length)continue;
   const o={L:1.7,l:1.7,O:2.4,R:1.7,Q:2.4,A:2.1,q:2.4,K:2.2,V:1.4}[k]||1.200;if(Pp.length>2)peça(Pp.map(([x,y])=>[max(0,x),y]),Q,rear,o);else if(k=='K'){const[w,h]=a.slice(1).map(Number),[x,y]=Pp[0];peça([[x,y-h/2],[x+w,y-h/2],[x+w,y+h/2],[x,y+h/2]],Q,rear,o)}else peça([0,1,2,3,4,5].map(i=>[Pp[0][0]+cos(i*PI/3)*R,Pp[0][1]+sin(i*PI/3)*R]),Q,rear,o)}
  for(const it of(F.li||'').split(';')){const[k,...a]=it.trim().split(/\s+/);if(!'DXSLl'.includes(k||'?'))continue;const Pp=a.filter(q=>q.includes(',')).map(q=>q.split(',').map(Number)),Q=k=='L'||k=='l'?FA:NE,I=Pp.map(([x,z])=>M.v([X(x),f.tapaY(x,z)+1.300,s*z],null,Q));for(let i=1;i<I.length-1;i++)M.t(I[0],I[i],I[i+1])}
  // Rodes: pas de roda, goma i llanta
  const r=f.r,zc=x=>f.w(x)-f.costat(r,x)+(F.fl||0)*.8,disc=(x,z,R,Q,N=12,y0=-99)=>{const c=M.v([X(x),r,s*z],null,Q),I=[];for(let i=0;i<N;i++){const a=i/N*2*PI;I.push(M.v([X(x)+cos(a)*R,max(y0,r+sin(a)*R),s*z],null,Q))}for(let i=0;i<N;i++)M.t(c,I[i],I[(i+1)%N])};
  for(const x of[f.xf,f.xr]){const z=zc(x);disc(x,z+.5,f.ra+(F.arc||0),NE,14,f.sill(x));disc(x,z+1.200,r,C('#1d1e20',1),14);disc(x,z+2,r*(F.ri||.64),ME,10);disc(x,z+2.500,r*.2,C('#5d6266',2),6);
   M.graella(12,1,(a,b)=>{const t=a*2*PI;return[[X(x)+cos(t)*r,r+sin(t)*r,s*(z+1.200-b*20)],null]},C('#1d1e20',1))}
  // Retrovisor
  {const xx=F.a?F.a[0]+7:f.gf+38,k=F.mk||1;caixa(X(xx),f.s(xx)+9,s*(f.w(xx)-f.costat(f.s(xx),xx)+8.5*k),6*k,5.5*k,9*k,F.bm&&m.cv<100?NE:PA)}}
 function caixa(x,y,z,a,b,c,Q,t=.75){const p=(i,j,k)=>M.v([x+(i?a:-a)*(j?t:1),y+(j?b:-b),z+(k?c:-c)*(j?t:1)],null,Q);for(const w of[[[0,1,0],[1,1,0],[1,1,1],[0,1,1]],[[0,0,0],[1,0,0],[1,1,0],[0,1,0]],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],[[1,0,0],[1,0,1],[1,1,1],[1,1,0]],[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]])M.q(...w.map(q=>p(...q)))}
 const tira=(a,b,z0,z1,Q,g,o=1.600)=>{const N=5,Kz=abs(z1-z0)>40?6:abs(z1-z0)>16?2:1;M.graella(N,Kz,(t,k)=>{const x=lerp(a,b,t),z=lerp(z0,z1,k);return[[X(x),g(x,abs(z))+o,z],null]},Q)};
 if(ob){const[a,b,w]=F.ob;tira(a,b,-w,w,C('#17181b',1),(x,z)=>f.tapaY(x,z),1.2);const y=f.c(b);for(const s of[-1,1]){caixa(X(lerp(a,b,.6)),y-2,s*w*.48,16,9,w*.36,C(F.cu||'#4a4d52',1),.9);caixa(X(lerp(a,b,.78)),y+8,s*w*.48,6,12,w*.34,C(F.cu||'#4a4d52',1),.8)}
  const[bx,tx,ht,wz]=F.pb,y0=f.tapaY(bx,0);const vo=[];M.graella(6,1,(t,k)=>{const q=t*2-1,cr=14*q*q*q*q+5*q*q;return[[X(lerp(bx,tx,k)+cr),lerp(y0-3*q*q-1,ht-1.5*q*q,k),q*wz*lerp(1,.8,k)],null]},VI);caixa(X(tx+6),ht,0,2.5,1.300,wz*.8,F.pbn?NE:PA,1);if(F.caparra)caixa(X(b+10),y+3,0,16,5,w*.95,C(F.caparra,1),.8)}
 const g=x=>x<f.gf-2||x>f.gr+2?null:0,dl=ob?[[8,F.ob[0]-14],[F.ob[1]+22,f.L-8]]:[[8,f.gf-4],[f.gr+4,f.L-6]],hy=(x,z)=>f.hr(x)-.4*(z/f.rw)**2;
 const F2=C(F.vin||'#f5f2e8',1);
 if(tun.ba==1)for(const s of[1,-1]){for(const[a,b]of dl)if(b-a>14)tira(a,b,s*7,s*24,F2,f.tapaY);if(!ob)tira(f.rf+6,f.rr-6,s*7,s*24,F2,hy)}
 if(tun.ba==3)for(const[h,k]of[['#d9331a',1],['#ff8a1f',.7],['#ffd84a',.42]])tira(8,8+f.gf*.62*k,-f.W*.66,f.W*.66,C(h,1),f.tapaY,1.5-k*.5);
 if(tun.ba==4){tira(8,f.xf+4,-f.W*.72,f.W*.72,C('#1450b4',1),f.tapaY);tira(f.xf+8,f.xf+20,-f.W*.72,f.W*.72,C('#f0b51f',1),f.tapaY)}
 if(F.caixa){const[a,b]=F.caixa;tira(a+4,b-6,-(f.W-13),f.W-13,C('#1b1c1f',1),(x,z)=>f.c(x),1.500)}
 if(F.roda)caixa(X(f.L)-6,F.roda,0,9,27,27,NE,.9);
 if(F.pres){const[x,w,h,l]=F.pres;caixa(X(x),f.c(x)+h*.4,0,l/2,h*.6,w/2,PA,.75)}
 const al=tun.al||F.ale||0,hatch=f.gr>f.L-55;if(al||F.cosw){const h=(al==1?1.500:al==2?11:18)+(hatch&&al==2?-6:0),x=hatch?f.rr-2:f.L-16,y=hatch?f.hr(f.rr-8):f.tl,w=(hatch?f.rw:f.w(f.L-22))*.92;caixa(X(x),y+(F.cosw?8:h),0,12,1.500,w,PA,1);if(h>8||F.cosw)for(const s of[-.55,.55])caixa(X(x),y+h/2,s*w,5,h/2,2.500,PA,.9)}
 // Taxi, policia i ambulància
 const lat=(a,b,y0,y1,Q)=>{for(const s of[1,-1])M.graella(6,y1-y0>14?4:1,(t,k)=>{const x=lerp(a,b,t),y=lerp(y0,y1,k);return[[X(x),y,s*(f.w(x)-f.costat(y,x)+1.800)],null]},Q)};
 if(id=='taxi'){const G=C('#f2c012',1);lat(152,320,30,f.s(230)-9,G);caixa(X(lerp(f.rf,f.rr,.4)),f.H+5,0,7,5,26,C('#e9f7dc',1),.85);caixa(X(lerp(f.rf,f.rr,.4)-6),f.H+5,0,2,3,18,C('#2f9b45',1),1)}
 if(id=='poli'){const[a,b]={mun:['#1c4fa0','#f4bf1c'],mos:['#14305f','#c4262e'],gc:['#1f5a2b','#2f7d3b']}[qui]||['#1c4fa0','#f4bf1c'],A=C(a,1),B=C(b,1);lat(f.xf+f.ra+2,f.xr-f.ra-2,50,72,A);lat(f.xf+f.ra+2,f.xr-f.ra-2,44,49,B);tira(12,f.gf-10,-f.W*.62,f.W*.62,A,f.tapaY);tira(f.gr+3,f.L-5,-f.W*.62,f.W*.62,A,f.tapaY);tira(lerp(f.rf,f.rr,.62),lerp(f.rf,f.rr,.74),-f.rw*.86,f.rw*.86,A,hy);tira(lerp(f.rf,f.rr,.78),lerp(f.rf,f.rr,.84),-f.rw*.86,f.rw*.86,B,hy);caixa(X(lerp(f.rf,f.rr,.34)),f.H+1,0,9,2,f.rw*.8,C('#24272b',1),.95)}
 if(id=='amb'){const O=C('#e8671c',1),G=C('#f3d21b',1),B2=C('#1f56b8',1);lat(66,470,60,73,O);lat(66,470,75,81,G);const x0=330;for(let i=0;i<3;i++){const a=i*PI/3,e=(l,w)=>M.v([X(x0+cos(a)*l-sin(a)*w),f.H+.6+i*.1,sin(a)*l+cos(a)*w],null,B2);M.q(e(-34,-8),e(34,-8),e(34,8),e(-34,8))}tira(190,200,-f.rw*.9,f.rw*.9,O,hy);tira(456,466,-f.rw*.9,f.rw*.9,O,hy);caixa(X(178),f.H+3,0,8,4,f.rw*.78,C('#2b62d8',1),.9);tira(20,f.gf-14,-f.W*.6,f.W*.6,O,f.tapaY)}
 const d=M.dades(.4),n2=d.length/12,o=new Float32Array(n2*10),sx=m.L/f.L*100,sy=m.W/(2*f.W)*100,sz=(sx*.55+sy*.45);m.H=f.H/100*sz-(tun.su||0)*.28;
 for(let i=0;i<n2;i++){const a=i*12,b=i*10;o[b]=d[a]*sx;o[b+1]=d[a+2]*sy;o[b+2]=max(.05,d[a+1]*sz-(d[a+1]*sz>6.2?(tun.su||0)*.35:0));let nx=d[a+3]/sx,ny=d[a+5]/sy,nz=d[a+4]/sz;const l=hypot(nx,ny,nz)||1;o[b+3]=nx/l;o[b+4]=ny/l;o[b+5]=nz/l;for(let j=6;j<10;j++)o[b+j]=d[a+j+2]}
 return o}
const hx=h=>{const n=parseInt(h.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};

/* Dibuix pla des de dalt a partir de la mateixa malla, amb llum neutra: per als llistats i per quan no hi ha 3D */
const SPR=new Map(),vell=CATALEG.sprite;
CATALEG.sprite=(id,T,col,tun)=>{tun=tun||{};const k=[id,col,tun.al,tun.ba,tun.ll,tun.vi,tun.fa,tun.su].join();if(SPR.has(k))return SPR.get(k);let a=null;try{a=mallaJoc(T,tun,id)}catch(e){console.warn(e)}if(!a)return vell(id,T,col,tun);if(SPR.size>200)SPR.delete(SPR.keys().next().value);
 const s=5,n=2,K=s*n,W=Math.round((T.L+10)*s)*n,H=Math.round((T.W+10)*s)*n,Z=new Float32Array(W*H).fill(-1e9),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),I=g.createImageData(W,H),D=I.data,pc=hx(col&&col[0]=='#'&&col.length==7?col:'#8f9aa6');
 for(let i=0;i<a.length;i+=30){const X=[0,10,20].map(j=>a[i+j]*K+W/2),Y=[0,10,20].map(j=>a[i+j+1]*K+H/2),ar=(X[1]-X[0])*(Y[2]-Y[0])-(Y[1]-Y[0])*(X[2]-X[0]);if(abs(ar)<.01)continue;const m=a[i+9],y1=min(H-1,max(...Y)),x1=min(W-1,max(...X)),x0=max(0,Math.ceil(min(...X)));
  for(let y=max(0,Math.ceil(min(...Y)));y<=y1;y++)for(let x=x0;x<=x1;x++){const u=((X[1]-x)*(Y[2]-y)-(Y[1]-y)*(X[2]-x))/ar,v=((X[2]-x)*(Y[0]-y)-(Y[2]-y)*(X[0]-x))/ar,t=1-u-v;if(u<0||v<0||t<0)continue;const z=a[i+2]*u+a[i+12]*v+a[i+22]*t,o=y*W+x;if(z<=Z[o])continue;Z[o]=z;const nz=abs(a[i+5]*u+a[i+15]*v+a[i+25]*t),e=.42+.62*nz*nz,b=m==0?max(0,nz-.93)*2.2:m==3?max(0,nz-.6)*.45:0;for(let j=0;j<3;j++)D[o*4+j]=255*min(1,a[i+6+j]*(m==0?pc[j]:1)*e+b);D[o*4+3]=255}}
 g.putImageData(I,0,0);const r=document.createElement('canvas');r.width=W/n;r.height=H/n;const q=r.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,0,0,r.width,r.height);SPR.set(k,r);return r};
V.mallaJoc=mallaJoc;V.munta=munta;V.roda=roda;return V})();
