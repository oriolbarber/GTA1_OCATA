/* La ciutat en 3D (WebGL2, sense llibreries). Substitueix dibuixa() d'index.html, que queda de reserva si no hi ha WebGL2.
   const M=Mon3D(canvas,K); M.dibuixa(); K = accés a l'estat del joc (vegeu ENLLAÇ 3D a index.html).
   Coordenades del joc: x dreta, y avall, z amunt. Sol des de dalt a l'esquerra. */
const Mon3D=(cv,K)=>{
'use strict';
const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
const PI=Math.PI,{min,max,abs,sin,cos,hypot,atan2,floor,ceil,round,random,sqrt,exp}=Math,norm=a=>atan2(sin(a),cos(a)),lim=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,suau=(a,b,x)=>{x=lim((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const{llavor,llenc,dinsPol,cerca,traca,punt,NODES,ARES,CALM}=K,ALT=1500,ZM=400;
// Nivell de detall: 0 senzill, 1 normal (mòbils), 2 alt (ordinadors): terra de prop molt més fi, textures dobles, ombres suaus i plantes amb fulles
const potHD=gl.getParameter(gl.MAX_TEXTURE_SIZE)>=8192,nivellDe=q=>q=='baixa'?0:q=='alta'||K.pc?(potHD?2:1):1;let nivell=nivellDe(K.grafics);
// Targeta gràfica: si el navegador dibuixa sense targeta (GPU per programari), es comença amb els gràfics senzills; amb una d'integrada, ombres més lleugeres
const GPU=(()=>{const e=gl.getExtension('WEBGL_debug_renderer_info');return String(gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER)||'')})(),SENSEGPU=/SwiftShader|llvmpipe|Basic Render|Software/i.test(GPU)&&!K.prova,INTEGRADA=/Intel|UHD|Iris|Radeon\(TM\) Graphics|Radeon Graphics|Vega/i.test(GPU)&&!/Arc/i.test(GPU);
if(SENSEGPU&&K.pc&&K.grafics=='auto')nivell=0;if(K.nivellPC!=null&&K.grafics=='auto')nivell=min(nivell,K.nivellPC);
const HEX=new Map(),rgb=h=>{let c=HEX.get(h);if(!c){const n=parseInt(h.slice(1,7),16);c=[n>>16,n>>8&255,n&255];HEX.set(h,c)}return c},fosc=(c,f)=>c.map(v=>lim(v*f,0,255)),mescla=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
// Capes de la textura: façanes, teulades i fulles. A partir de 200, materials sense textura
const C={arrebossat:0,finestra:1,balco:2,modern:3,antic:4,nau:5,porta:6,botiga:7,garatge:8,teula:9,rajola:10,grava:11,xapa:12,fulla:13,palma:14,agulla:15,tanca:16,solar:17,barana:18,vidriera:19,pedra:20,enciam:21,col:22,mata:23,malla:24,graf:25};
const MAT=250,LLUENT=251,VIDRE=252,FAR=253,FRE=254;

/* ========== 1. Malles ========== */
class Malla{constructor(n=2048){this.n=0;this.gr(n)}gr(m){const b=new ArrayBuffer(m*28);if(this.b)new Uint8Array(b).set(new Uint8Array(this.b));this.b=b;this.f=new Float32Array(b);this.u=new Uint8Array(b);this.i=new Int8Array(b);this.m=m}
 v(x,y,z,nx,ny,nz,u,v,c,l,a){if(this.n>=this.m)this.gr(this.m*2);const k=this.n++,f=k*7,o=k*28;this.f[f]=x;this.f[f+1]=y;this.f[f+2]=z;this.i[o+12]=nx*127;this.i[o+13]=ny*127;this.i[o+14]=nz*127;this.u[o+15]=l;this.f[f+4]=u;this.f[f+5]=v;this.u[o+24]=c[0];this.u[o+25]=c[1];this.u[o+26]=c[2];this.u[o+27]=a}
 q(p,n,t,c,l=MAT,a=0){for(const i of[0,1,2,0,2,3])this.v(...p[i],...(n[0].length?n[i]:n),...(t?t[i]:[0,0]),c,l,a)}
 t(p,n,t,c,l=MAT,a=0){for(let i=0;i<3;i++)this.v(...p[i],...(n[0].length?n[i]:n),...(t?t[i]:[0,0]),c,l,a)}
 // Capsa girada: centre a la base. s = estretament de dalt
 capsa(x,y,z,w,d,h,r,c,l=MAT,a=0,s=1,sostre){const C0=cos(r),S0=sin(r),P=(u,v,t)=>{const k=t?s:1,p=u*w/2*k,q=v*d/2*k;return[x+p*C0-q*S0,y+p*S0+q*C0,z+t*h]},N=(u,v)=>[u*C0-v*S0,u*S0+v*C0,0];
  for(const[u,v]of[[1,0],[0,1],[-1,0],[0,-1]]){const e=[-v,u],A=[u+e[0],v+e[1]],B=[u-e[0],v-e[1]];this.q([P(...A,0),P(...B,0),P(...B,1),P(...A,1)],N(u,v),[[0,1],[1,1],[1,0],[0,0]],c,l,a)}
  this.q([P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1)],[0,0,1],[[0,0],[1,0],[1,1],[0,1]],sostre||c,sostre?MAT:l,a)}
 // Superfície de revolució o el·lipsoide: f(i,j) dona punt i normal
 bola(x,y,z,rx,ry,rz,c,l=MAT,a=0,N=10,M=6,z0=-1){const P=(i,j)=>{const t=i/N*2*PI,s=lerp(Math.asin(z0),PI/2,j/M),n=[cos(t)*cos(s),sin(t)*cos(s),sin(s)];return[[x+n[0]*rx,y+n[1]*ry,z+n[2]*rz],n]};for(let i=0;i<N;i++)for(let j=0;j<M;j++){const p=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)];this.q(p.map(o=>o[0]),p.map(o=>o[1]),null,c,l,a)}}
 tub(x,y,z,h,r0,r1,c,l=MAT,a=0,N=8,dx=0,dy=0){for(let i=0;i<N;i++){const t=i/N*2*PI,u=(i+1)/N*2*PI,A=[cos(t),sin(t)],B=[cos(u),sin(u)];this.q([[x+A[0]*r0,y+A[1]*r0,z],[x+B[0]*r0,y+B[1]*r0,z],[x+dx+B[0]*r1,y+dy+B[1]*r1,z+h],[x+dx+A[0]*r1,y+dy+A[1]*r1,z+h]],[[...A,0],[...B,0],[...B,0],[...A,0]],null,c,l,a);this.t([[x+dx,y+dy,z+h],[x+dx+A[0]*r1,y+dy+A[1]*r1,z+h],[x+dx+B[0]*r1,y+dy+B[1]*r1,z+h]],[0,0,1],null,c,l,a)}}
 // Peces petites: van al final de la malla (g: vèrtexs sense elles) perquè, de lluny, no facin ombra
 det(f){const a=this.n;f();if(this.n>a)(this.D||=[]).push(a,this.n)}
 ordena(){const D=this.D,S=28,o=new Uint8Array(this.b,0,this.n*S),r=new Uint8Array(this.n*S);let p=0,k=0;const c=(a,b)=>{r.set(o.subarray(a*S,b*S),k);k+=(b-a)*S};for(let i=0;i<D.length;i+=2){c(p,D[i]);p=D[i+1]}c(p,this.n);const g=k/S;for(let i=0;i<D.length;i+=2)c(D[i],D[i+1]);o.set(r);return g}
 puja(){const g=this.D?this.ordena():this.n,vb=gl.createBuffer(),va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(this.b,0,this.n*28),gl.STATIC_DRAW);for(const[i,n,t,k,o]of[[0,3,gl.FLOAT,0,0],[1,3,gl.BYTE,1,12],[2,1,gl.UNSIGNED_BYTE,0,15],[3,2,gl.FLOAT,0,16],[4,4,gl.UNSIGNED_BYTE,1,24]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,!!k,28,o)}return{va,vb,n:this.n,g}}}
function talla(P){const o=[],id=P.map((_,i)=>i);let ar=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];ar+=p[0]*q[1]-q[0]*p[1]});const s=ar>0?1:-1,cr=(a,b,c)=>((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))*s;let g=0;while(id.length>3&&g++<400){let ok=false;for(let i=0;i<id.length;i++){const a=id[(i+id.length-1)%id.length],b=id[i],c=id[(i+1)%id.length],A=P[a],B=P[b],D=P[c];if(cr(A,B,D)<=0)continue;if(id.some(k=>k!=a&&k!=b&&k!=c&&cr(A,B,P[k])>=0&&cr(B,D,P[k])>=0&&cr(D,A,P[k])>=0))continue;o.push([a,b,c]);id.splice(i,1);ok=true;break}if(!ok){o.push([id[0],id[1],id[2]]);id.splice(1,1)}}if(id.length==3)o.push(id);return o}

/* ========== 2. Textures ========== */
const soroll=(N,oct,seed)=>{const r=llavor(seed),o=new Float32Array(N*N);let A=0;for(const[f,a]of oct){A+=a;const g=Float32Array.from({length:f*f},r);for(let y=0;y<N;y++){const v=y/N*f,j=floor(v),t=v-j,ty=t*t*(3-2*t);for(let x=0;x<N;x++){const u=x/N*f,i=floor(u),s=u-i,tx=s*s*(3-2*s),i1=(i+1)%f,j1=(j+1)%f;o[y*N+x]+=a*lerp(lerp(g[j*f+i],g[j*f+i1],tx),lerp(g[j1*f+i],g[j1*f+i1],tx),ty)}}}for(let i=0;i<o.length;i++)o[i]/=A;return o};
const S1=soroll(256,[[8,1],[16,.6],[32,.4],[64,.25]],3),S2=soroll(256,[[4,1],[8,.7],[16,.5],[32,.3]],9),S3=soroll(256,[[128,1],[64,.6]],21),S4=soroll(256,[[32,1],[64,.8],[128,.6]],33);
const pat=(f,N=256)=>{const c=llenc(N,N),g=c.getContext('2d'),d=g.createImageData(N,N),o=d.data;for(let y=0,k=0;y<N;y++)for(let x=0;x<N;x++,k+=4){const q=f(x,y,y*N+x);o[k]=q[0];o[k+1]=q[1];o[k+2]=q[2];o[k+3]=255}g.putImageData(d,0,0);return c};
const mx=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)],br=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
const damunt=(c,f)=>{f(c.getContext('2d'));return c};
// Terres: 512 px = 128 unitats. D1..D4 són els mateixos sorolls amb el doble de detall
let D1=soroll(512,[[8,1],[16,.6],[32,.4],[64,.25]],3),D2=soroll(512,[[4,1],[8,.7],[16,.5],[32,.3]],9),D3=soroll(512,[[256,1],[128,.6]],21),D4=soroll(512,[[64,1],[128,.8],[256,.6]],33);
let NQ=262144;const pt5=f=>{const c=pat((x,y,i)=>f(x/2,y/2,i),512);c.f=f;return c},azp=(a,b)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)};
const TERRES={
 gespa:pt5((x,y,i)=>br(mx([70,90,44],[98,112,60],suau(.3,.7,D1[i])),.82+.36*D4[i])),
 sec:pt5((x,y,i)=>br(mx([110,118,68],[146,140,90],suau(.3,.7,D1[i])),.82+.34*D4[i])),
 bosc:pt5((x,y,i)=>br(mx([72,84,44],[104,96,58],suau(.35,.7,D1[i])),.74+.5*D4[i])),
 // Blocs d'escullera: cada píxel és del bloc més proper, més fosc com més a prop de la junta
 escull:pt5((x,y,i)=>{const W=16,a=floor(x/W),b=floor(y/W);let d=1e9,e=1e9,t=0;for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const u=(a+k+16)%16,v=(b+j+16)%16,q=hypot((a+k+.15+.7*azp(u,v))*W-x,(b+j+.15+.7*azp(v+31,u))*W-y);if(q<d){e=d;d=q;t=azp(u+7,v+3)}else if(q<e)e=q}return br(mx([92,86,77],[142,134,120],t),(.3+.7*suau(0,6,e-d))*(.86+.24*D4[i]))}),
 sorra:pt5((x,y,i)=>br(mx([186,160,121],[207,183,145],D1[i]),.80+.18*D3[i]+.16*D4[i]+.03*sin((y+D2[i]*50)/256*2*PI*20)*suau(.35,.6,D1[(i+90000)%NQ]))),
 terra:pt5((x,y,i)=>br(mx([122,88,54],[156,116,72],D1[i]),.8+.36*D4[i])),
 // Asfalt: fons gris càlid gairebé llis i àrid petit clar i fosc
 asfalt:pt5((x,y,i)=>{const g=D3[i],p=azp(x,y);return br(mx([66,66,67],[76,75,74],suau(.3,.75,D2[i])),(.86+.28*g)*(p>.985?1.42:p<.03?.72:1))}),
 asfalt2:pt5((x,y,i)=>{const p=azp(x,y);return br(mx([98,96,92],[112,109,103],D2[i]),(.86+.28*D3[i])*(p>.985?1.2:p<.03?.8:1))}),
 formigo:pt5((x,y,i)=>{const u=x%64,v=y%64,j=u<1||v<1?.7:u<2||v<2?1.06:1;return br(mx([140,136,127],[162,157,146],D2[i]),(.86+.2*D3[i]+.08*D1[i])*j)}),
 balast:pt5((x,y,i)=>br(mx([112,102,88],[150,138,120],D3[i]),.7+.6*D4[i])),
 // Panot: rajola quadrada amb quatre pastilles
 // Panot: rajoles de 4 unitats amb quatre pastilles; de tant en tant, una de canviada o esquerdada
 panot:pt5((x,y,i)=>{const X=x>>3,Y=y>>3,u=x%8,v=y%8,a=azp(X,Y),j=u<.5||v<.5?.66:u<1||v<1?1.05:(u>=4&&u<4.5||v>=4&&v<4.5)?.86:1;return br(mx([158,157,153],[178,176,170],a*.55+D1[i]*.45),j*(.92+.14*D3[i])*(a>.975?.84:1))}),
 llosa:pt5((x,y,i)=>{const w=32,f=y>>4,d=(f%2)*10+(f*7)%5,X=(x+d)%256,k=X>>5,u=X%w,v=y%16,j=u<.6||v<.6?.66:u<1.3||v<1.3?1.07:1,t=azp(k,f);return br(mx([178,160,132],[204,186,158],t*.7+D2[i]*.3),j*(.88+.16*D4[i]+.08*D3[i]))}),
 llamborda:pt5((x,y,i)=>{const f=y>>3,u=(x+(f%2)*8)%16,v=y%8,j=u<1||v<1?.68:1,t=((((x+(f%2)*8)>>4)*5+f*3)%9)/9;return br(mx([130,120,108],[160,148,132],t),j*(.88+.24*D4[i]))}),
 vinya:pt5((x,y,i)=>{const v=abs(y%64-20+D4[i]*8-4),c=abs(x%28-14);return v<11&&c<12.5?br(mx([74,104,38],[112,142,58],D4[i]),v>6?.72:1.05):br(mx([168,138,92],[190,160,112],D1[i]),(v<20?.8:1)*(.88+.24*D3[i]))}),
 conreu:pt5((x,y,i)=>{const s=.5+.5*sin(y/256*2*PI*16),v=D4[(i*3)%NQ]>.6&&s>.7;return v?[108,136,64]:br(mx([150,116,72],[186,150,98],s),.86+.26*D3[i])}),
 piscina:pt5((x,y,i)=>{const w=abs(D1[i]-D2[(i+90)%NQ]),l=suau(.05,0,w),j=x%16<1||y%16<1?.95:1;return br(mx([46,176,205],[190,244,246],l*.75),j)})};
// De prop i amb detall alt, la mateixa terra amb el doble de punts (1024 px = 128 unitats) i, a l'herba, els brins un per un
let FH=0,DH=null;const TERH={},PTH={},PMH=new DOMMatrix().scale(.125);
const brins=(c,n,L,cols,al=1)=>damunt(c,g=>{const r=llavor(77);g.lineCap='round';for(let i=0;i<n;i++){const x=r()*1024,y=r()*1024,a=r()*6.283,l=L*(.5+r()),q=cols[floor(r()*cols.length)],k=.62+r()*.62,dx=cos(a)*l,dy=sin(a)*l,m=(r()-.5)*l*.7;g.strokeStyle=`rgba(${q[0]*k|0},${q[1]*k|0},${q[2]*k|0},${al})`;g.lineWidth=1+r()*1.5;for(const u of x>1000?[0,-1024]:x<24?[0,1024]:[0])for(const v of y>1000?[0,-1024]:y<24?[0,1024]:[0]){g.beginPath();g.moveTo(x+u,y+v);g.quadraticCurveTo(x+u+dx*.5-dy*.02*m,y+v+dy*.5+dx*.02*m,x+u+dx,y+v+dy);g.stroke()}}});
const terH=k=>{if(TERH[k])return TERH[k];if(!DH)DH=[soroll(1024,[[8,1],[16,.6],[32,.4],[64,.25]],3),soroll(1024,[[4,1],[8,.7],[16,.5],[32,.3]],9),soroll(1024,[[256,1],[128,.6],[512,.9]],21),soroll(1024,[[64,1],[128,.8],[256,.6],[512,.45]],33)];
 const v=[D1,D2,D3,D4,NQ];[D1,D2,D3,D4]=DH;NQ=1048576;const f=TERRES[k].f,c=pat((x,y,i)=>f(x/4,y/4,i),1024);[D1,D2,D3,D4,NQ]=v;
 if(k=='gespa')brins(c,15000,11,[[92,112,56],[112,132,66],[78,100,48],[126,138,78]],.8);if(k=='bosc')brins(c,9000,10,[[86,98,52],[112,104,62],[72,88,46],[128,108,70]],.75);if(k=='sec')brins(c,9000,12,[[146,142,92],[166,154,106],[118,124,72]],.7);if(k=='conreu'||k=='vinya')brins(c,1600,8,[[110,134,64],[132,146,80]],.7);
 return TERH[k]=c};
const PT={},PM=new DOMMatrix().scale(.25);const pa=(g,k)=>{if(FH){const p=PTH[k]||(PTH[k]=g.createPattern(terH(k),'repeat'),PTH[k].setTransform(PMH),PTH[k]);return p}const p=PT[k]||(PT[k]=g.createPattern(TERRES[k],'repeat'),PT[k].setTransform(PM),PT[k]);return p};
let TN=256;// façanes: cada capa és un mòdul (una finestra d'amplada, un pis d'alçada)
function capa(f){const a=llenc(TN,TN),b=llenc(TN,TN),g=a.getContext('2d',{willReadFrequently:true}),m=b.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';m.fillStyle='#fff';g.fillRect(0,0,TN,TN);m.fillRect(0,0,TN,TN);g.scale(TN/256,TN/256);m.scale(TN/256,TN/256);
 // R(x,y,w,h,color,mena): mena 0 vidre, 1 color propi, 2 tenyit amb el color de la paret
 const R=(x,y,w,h,c,k=1)=>{g.fillStyle=c;g.fillRect(x,y,w,h);m.fillStyle=['#000','#808080','#fff'][k];m.fillRect(x,y,w,h)};f(g,R,m);const A=g.getImageData(0,0,TN,TN).data,B=m.getImageData(0,0,TN,TN).data;for(let i=0;i<A.length;i+=4)A[i+3]=B[i];return A}
// Pols i taques: soroll suau, sense quadres
const NOI=[S2,S4].map(S=>{const c=llenc(256,256),g=c.getContext('2d'),d=g.createImageData(256,256);for(let i=0;i<65536;i++){const v=(S[i]-.5)*3.2;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v>0?255:0;d.data[i*4+3]=min(255,abs(v)*255)}g.putImageData(d,0,0);return c});
const gra=(g,k=.1)=>{g.save();g.globalAlpha=k;for(const c of NOI)g.drawImage(c,0,0);g.restore();g.fillStyle='rgba(60,40,20,.05)';for(let i=0;i<12;i++)g.fillRect(random()*256,0,3+random()*5,256)};
const vid=(R,g,x,y,w,h,marc='#f3f0e8',n=2)=>{R(x-7,y-7,w+14,h+14,marc);R(x,y,w,h,'#2b3b49',0);const q=g.createLinearGradient(x,y,x+w,y+h);q.addColorStop(0,'#7d9cb4');q.addColorStop(.45,'#33485a');q.addColorStop(1,'#1c2833');g.fillStyle=q;g.fillRect(x,y,w,h);for(let i=1;i<n;i++)R(x+w*i/n-3,y,6,h,marc)};
const persiana=(R,x,y,w,h,c)=>{R(x,y,w,h,c);for(let i=4;i<h-4;i+=9)R(x+4,y+i,w-8,3,'rgba(0,0,0,.28)')};
const fulles=(n,dib,fons)=>capa((g,R,m)=>{g.fillStyle=fons;g.fillRect(0,0,256,256);m.fillStyle='#000';m.fillRect(0,0,256,256);dib(g,m)});
// Cada anell: distància al centre, nombre de fulles, llargada, amplada i claror. ona: vora arrissada · ner: força dels nervis
const roseta=(an,ona,ner)=>fulles(0,(g,m)=>{for(const[d,n,L,W,cl]of an)for(let i=0;i<n;i++){const a=(i+random()*.5)/n*2*PI+d,k=cl*(.86+random()*.28),l=L*(.9+random()*.2);for(const c of[g,m]){c.save();c.translate(128,128);c.rotate(a);c.translate(d,0);const P=t=>{const b=t*2*PI,o=1+ona*.10*sin(t*2*PI*9+i);return[cos(b)*l*.62*o,sin(b)*W*.62*o*(ona||ner>.7?1:.55+.45*sqrt(max(0,1-cos(b))*.5+.25))]};c.beginPath();for(let q=0;q<=40;q++)c.lineTo(...P(q/40));c.closePath();if(c==m)c.fillStyle='#fff';else{const G=c.createLinearGradient(-l*.6,0,l*.6,0),v=t=>`rgb(${min(255,190*t)},${min(255,200*t)},${min(255,176*t)})`;G.addColorStop(0,v(k*.62));G.addColorStop(.55,v(k*.95));G.addColorStop(1,v(k*1.16));c.fillStyle=G}c.fill();
  if(c==g){c.strokeStyle='rgba(12,22,6,.42)';c.lineWidth=2;c.stroke();c.strokeStyle=`rgba(244,250,220,${ner*.75})`;c.lineWidth=2.4;c.beginPath();c.moveTo(-l*.6,0);c.lineTo(l*.5,0);c.stroke();c.lineWidth=1.1;c.beginPath();for(const s of[-1,1])for(let q=-1;q<3;q++){c.moveTo(q*l*.17,0);c.lineTo(q*l*.17+l*.16,s*W*.42)}c.stroke()}c.restore()}}},'#5e6a4c');
let GE='';const graf=i=>capa((g,R,m)=>{const c=GRAFFITI.llenc();GRAFFITI.pinta(c.getContext('2d'),GE);R(0,0,256,256,'#b9b09c');g.drawImage(c,i*512,0,512,256,0,0,256,256)});
const fesCapes=()=>[
 capa(g=>gra(g)),
 capa((g,R)=>{gra(g);R(58,44,140,164,'rgba(0,0,0,.12)',2);vid(R,g,88,54,80,142);persiana(R,46,48,38,154,'#3f6f5a');persiana(R,172,48,38,154,'#3f6f5a');R(76,204,104,12,'#d9cfbd')}),
 capa((g,R)=>{gra(g);vid(R,g,80,34,96,196,'#f3f0e8');persiana(R,80,34,96,60,'#8a6a48');R(0,246,256,10,'rgba(0,0,0,.18)',2)}),
 capa((g,R)=>{gra(g,.05);vid(R,g,22,62,212,118,'#3a3f45',3);R(0,238,256,18,'rgba(0,0,0,.14)',2)}),
 capa((g,R)=>{gra(g);R(62,22,132,214,'#e8dcc4');vid(R,g,86,46,84,186,'#6b4a30');persiana(R,64,46,24,186,'#7a4a2e');persiana(R,168,46,24,186,'#7a4a2e');R(54,14,148,14,'#d8c8a8')}),
 capa((g,R)=>{for(let x=0;x<256;x+=16)R(x,0,5,256,'rgba(0,0,0,.16)',2);vid(R,g,20,34,216,54,'#59636b',5);R(0,226,256,30,'rgba(0,0,0,.25)',2)}),
 capa((g,R)=>{gra(g);R(78,48,100,208,'#e6dcc8');R(88,60,80,196,'#5d3b24');R(96,72,28,70,'#7d5233');R(132,72,28,70,'#7d5233');R(96,156,28,84,'#7d5233');R(132,156,28,84,'#7d5233');vid(R,g,96,22,64,20,'#e6dcc8',1)}),
 capa((g,R)=>{gra(g,.05);vid(R,g,16,56,224,176,'#33383d',3);R(10,18,236,30,'#c9b48c');R(16,232,224,24,'#4a4f55')}),
 capa((g,R)=>{gra(g);R(30,54,196,202,'#9aa3a8');for(let y=60;y<256;y+=22)R(30,y,196,4,'#6f787e')}),
 // Teula àrab: canals verticals i filades
 capa((g,R)=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++){const k=.8+random()*.34,X0=x*32,Y0=y*32,q=g.createLinearGradient(X0,0,X0+32,0),c=v=>`rgb(${v*k},${v*k*.98},${v*k*.95})`;q.addColorStop(0,c(96));q.addColorStop(.18,c(168));q.addColorStop(.42,c(250));q.addColorStop(.7,c(190));q.addColorStop(1,c(88));g.fillStyle=q;g.fillRect(X0,Y0,32,32);g.fillStyle='rgba(20,8,0,.42)';g.beginPath();g.ellipse(X0+16,Y0+32,16,7,0,PI,0);g.fill();g.fillStyle='rgba(255,240,220,.25)';g.fillRect(X0+9,Y0+4,8,5)}}),
 capa((g,R)=>{R(0,0,256,256,'#a39c92',2);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const v=(random()<.06?186:212)+random()*36,w=random()*.05;g.fillStyle=`rgb(${v},${v*(.99-w*.5)},${v*(.97-w)})`;g.fillRect(x*16+.7,y*16+.7,14.6,14.6);g.fillStyle='rgba(255,255,255,.20)';g.fillRect(x*16+.7,y*16+.7,14.6,.9);g.fillStyle='rgba(0,0,0,.13)';g.fillRect(x*16+.7,y*16+14.4,14.6,.9)}gra(g,.16)}),
 capa((g,R)=>{R(0,0,256,256,'#8f8a84',2);for(let i=0;i<9000;i++){const x=random()*256,y=random()*256,a=1.1+random()*1.7,v=178+random()*77,t=random()*3;for(const[o,c]of[[.6,'rgba(30,24,20,.5)'],[0,`rgb(${v},${v*(.96+random()*.04)},${v*(.90+random()*.08)})`]]){g.fillStyle=c;g.beginPath();g.ellipse(x+o,y+o,a,a*.72,t,0,7);g.fill()}}}),
 capa((g,R)=>{for(let x=0;x<256;x+=16){const q=g.createLinearGradient(x,0,x+16,0);q.addColorStop(0,'#9a9a9a');q.addColorStop(.4,'#ffffff');q.addColorStop(1,'#b4b4b4');g.fillStyle=q;g.fillRect(x,0,16,256)}g.fillStyle='rgba(90,50,20,.10)';for(let i=0;i<14;i++)g.fillRect(random()*256,random()*200,6+random()*20,40+random()*90);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,126,256,3)}),
 fulles(0,(g,m)=>{for(let i=0;i<(TN>256?330:190);i++){const t=random()*2*PI,d=sqrt(random())*104,x=128+cos(t)*d,y=128+sin(t)*d,a=random()*PI*2,L=(TN>256?8:11)+random()*(TN>256?8:9),v=150+random()*105;for(const[c,f]of[[g,`rgb(${v*.94},${v},${v*.72})`],[m,'#fff']]){c.fillStyle=f;c.beginPath();c.ellipse(x,y,L,L*.5,a,0,7);c.fill()}g.strokeStyle='rgba(0,0,0,.16)';g.lineWidth=1.5;g.beginPath();g.moveTo(x-cos(a)*L,y-sin(a)*L);g.lineTo(x+cos(a)*L,y+sin(a)*L);g.stroke()}},'#8f9a6a'),
 fulles(0,(g,m)=>{for(const[c,f]of[[g,'#a8a07a'],[m,'#fff']]){c.strokeStyle=f;c.lineWidth=7;c.beginPath();c.moveTo(0,128);c.lineTo(250,128);c.stroke()}for(let x=6;x<250;x+=7)for(const s of[-1,1]){const L=112*sin(PI*min(1,.16+x/290))*(.86+random()*.14),v=165+random()*90;for(const[c,f]of[[g,`rgb(${v*.9},${v},${v*.66})`],[m,'#fff']]){c.strokeStyle=f;c.lineWidth=5.5;c.beginPath();c.moveTo(x,128);c.lineTo(min(254,x+34),128+s*L);c.stroke()}}},'#7f8a58'),
 fulles(0,(g,m)=>{for(let i=0;i<(TN>256?900:480);i++){const t=random()*2*PI,d=sqrt(random())*104,x=128+cos(t)*d,y=128+sin(t)*d,a=random()*PI*2,L=(TN>256?6:9)+random()*(TN>256?8:9),v=130+random()*120;for(const[c,f]of[[g,`rgb(${v*.86},${v},${v*.7})`],[m,'#fff']]){c.strokeStyle=f;c.lineWidth=TN>256?2.7:4.2;c.beginPath();c.moveTo(x-cos(a)*L,y-sin(a)*L);c.lineTo(x+cos(a)*L,y+sin(a)*L);c.stroke()}}},'#7a8a5c'),
 // Tanca vegetal
 capa((g,R)=>{g.fillStyle='#6d7a4c';g.fillRect(0,0,256,256);for(let i=0;i<(TN>256?2600:1000);i++){const v=110+random()*145;g.fillStyle=`rgb(${v*.86},${v},${v*.6})`;g.beginPath();g.ellipse(random()*256,random()*256,TN>256?5.5:8.5,TN>256?2.6:4.2,random()*6,0,7);g.fill()}}),
 capa((g,R)=>{R(0,0,256,256,'#1b2c4e');for(let x=0;x<256;x+=43)R(x,0,3,256,'#8ea2bd');for(let y=0;y<256;y+=64)R(0,y,256,3,'#8ea2bd');g.fillStyle='rgba(160,200,255,.18)';g.beginPath();g.moveTo(0,0);g.lineTo(120,0);g.lineTo(0,190);g.fill()}),
 capa((g,R)=>{R(0,0,256,256,'#b9b4a8');for(let x=0;x<256;x+=21)R(x,20,7,236,'#5b6066');R(0,0,256,22,'#3d4247')}),
 capa((g,R)=>{vid(R,g,8,8,240,240,'#dfe5e8',4);R(8,124,240,7,'#dfe5e8')}),
 // Coronament: lloses de pedra amb junta (ampits i murs baixos), tenyides amb el color de la paret
 capa((g,R)=>{for(let i=0;i<4;i++){const v=226+random()*29;g.fillStyle=`rgb(${v},${v*.985},${v*.96})`;g.fillRect(i*64,0,64,256);g.fillStyle='rgba(20,14,8,.55)';g.fillRect(i*64,0,2.2,256);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(i*64+2.2,0,2,256)}g.fillStyle='rgba(30,20,10,.12)';g.fillRect(0,0,256,14);g.fillRect(0,242,256,14);gra(g,.17)}),
 // Plantes de l'hort vistes de dalt: enciam arrissat, col i mata de fulles punxegudes (pebrots, tomàquets, mongetes...)
 roseta([[104,13,34,30,.62],[82,11,34,28,.76],[58,9,30,25,.9],[34,7,24,20,1.04],[16,5,16,14,1.16]],1,.35),
 roseta([[100,8,46,42,.62],[78,7,42,38,.76],[52,6,34,33,.92],[28,5,26,26,1.1],[8,3,20,20,1.22]],.12,.8),
 roseta([[88,10,50,31,.60],[66,9,46,30,.76],[42,7,40,27,.92],[17,5,32,22,1.08]],0,.6),
 // Malla de filferro
 fulles(0,(g,m)=>{for(const[c,f]of[[g,'#8a938f'],[m,'#fff']]){c.strokeStyle=f;c.lineWidth=11;c.beginPath();for(let i=-256;i<=512;i+=64){c.moveTo(i,0);c.lineTo(i+256,256);c.moveTo(i,256);c.lineTo(i+256,0)}c.stroke()}},'#8a938f'),
 // El graffiti de Bob Marley, en dues meitats (graffiti.js). Es torna a pintar quan canvia: posaGraf
 graf(0),graf(1)];
const ANI=gl.getExtension('EXT_texture_filter_anisotropic');let texArr=null;
const pujaCapes=n=>{if(texArr)gl.deleteTexture(texArr);TN=n;const q=fesCapes();texArr=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D_ARRAY,texArr);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,n>256?10:9,gl.RGBA8,n,n,q.length);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);q.forEach((d,i)=>gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,n,n,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(d.buffer)));gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(ANI)gl.texParameterf(gl.TEXTURE_2D_ARRAY,ANI.TEXTURE_MAX_ANISOTROPY_EXT,4);gl.activeTexture(gl.TEXTURE0)};pujaCapes(nivell>1?512:256);
const posaGraf=e=>{if(e===GE)return;GE=e;gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D_ARRAY,texArr);for(const i of[0,1])gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,C.graf+i,TN,TN,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(graf(i).buffer));gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.activeTexture(gl.TEXTURE0)};
const tex2=(w,h,d,rep,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,d);const q=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,q);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,q);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(mip)gl.generateMipmap(gl.TEXTURE_2D);return t};
const texSor=(()=>{const d=new Uint8Array(65536*4);for(let i=0;i<65536;i++){d[i*4]=S3[i]*255;d[i*4+1]=S1[i]*255;d[i*4+2]=S2[i]*255;d[i*4+3]=S4[i]*255}return tex2(256,256,d,1,1)})(),negre=tex2(1,1,new Uint8Array([0,0,0,255])),blanc=tex2(1,1,new Uint8Array([255,255,255,255]));
const texCanvas=(c,t)=>{t=t||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);return paramTex(t)},paramTex=t=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(ANI)gl.texParameterf(gl.TEXTURE_2D,ANI.TEXTURE_MAX_ANISOTROPY_EXT,2);return t};

/* ========== 3. Programes ========== */
const CAP=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler2DShadow;
uniform vec4 uC;uniform vec2 uZ;uniform vec4 uPan;uniform vec3 uSol,uSolC,uCel,uTer;uniform vec4 uOmR;uniform vec4 uJ;
// uGir: cosinus i sinus del gir de la vista. gir passa una direcció del món a la pantalla. La finestra de les ombres (uOmR) també va girada
uniform vec2 uGir;vec2 gir(vec2 p){return vec2(p.x*uGir.x-p.y*uGir.y,p.x*uGir.y+p.y*uGir.x);}`;
// uRel: alçada del terra sota la càmera, força del relleu, pas de la graella. uInc: sinus i cosinus de la inclinació de la càmera
const PROJ=`uniform highp sampler2D uAl;uniform vec3 uRel;uniform vec2 uInc;uniform vec4 uPla;
float alt(vec2 p){if(uPla.w>.5)return uPla.x+dot(p,uPla.yz);if(uRel.y==0.)return 0.;vec2 q=clamp(p/uRel.z,vec2(0.),vec2(textureSize(uAl,0))-1.001);ivec2 i=ivec2(q);vec2 f=q-vec2(i);
 return mix(mix(texelFetch(uAl,i,0).r,texelFetch(uAl,i+ivec2(1,0),0).r,f.x),mix(texelFetch(uAl,i+ivec2(0,1),0).r,texelFetch(uAl,i+ivec2(1,1),0).r,f.x),f.y)*uRel.y;}
vec4 pj(vec3 w,float al,float d){vec2 g=gir(w.xy-uC.xy);float z=w.z+al-uRel.x,y=g.y;float W=max(.12,1.-(y*uInc.x+z*uInc.y)/${ALT}.);return vec4(g.x*uC.z,(y*uInc.y-z*uInc.x)*uC.w,W*(uZ.x+uZ.y/(W-d/${ALT}.)),W);}
vec4 pr(vec3 w){return pj(w,alt(w.xy),0.);}`;
const INST=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in float aL;layout(location=3)in vec2 aU;layout(location=4)in vec4 aK;layout(location=5)in vec4 aT;layout(location=6)in vec4 aS;layout(location=7)in vec4 aC;
vec3 mon(){vec3 p=aP*aS.xyz;if(aL>12.5&&aL<15.5||aL>20.5&&aL<23.5){float f=p.z*.018;p.xy+=vec2(sin(uPan.w*1.7+aT.x*.03+aP.x*2.),cos(uPan.w*1.3+aT.y*.03+aP.y*2.))*f;}float q=floor((aC.a+1.)*.25);p.y+=q*.02*p.z;p.z+=(aC.a-4.*q-1.)*p.x;float c=cos(aT.w),s=sin(aT.w);return vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z)+aT.xyz;}`;
const LLUM=`uniform sampler2DShadow uOm;uniform sampler2D uLl,uSo;float ign(){return fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));}
float ombra(vec3 p){vec2 q=(gir(p.xy-uSol.xy/uSol.z*p.z)-uOmR.xy)*uOmR.zw+.5;float d=1.-(p.z+60.)/${ZM+60}.;vec2 e=vec2(1.1/float(textureSize(uOm,0).x));
 if(uJ.w<.5)return texture(uOm,vec3(q,d));
 if(uJ.w>1.5){float s=0.,r0=ign()*6.2832;vec2 R=max(uOmR.zw*.5,e);for(int i=0;i<10;i++){float a=r0+float(i)*2.4;s+=texture(uOm,vec3(q+R*sqrt((float(i)+.5)*.1)*vec2(cos(a),sin(a)),d));}return s*.1;}
 return(texture(uOm,vec3(q+e*vec2(-.4,-1.),d))+texture(uOm,vec3(q+e*vec2(1.,-.4),d))+texture(uOm,vec3(q+e*vec2(.4,1.),d))+texture(uOm,vec3(q+e*vec2(-1.,.4),d)))*.25;}
float nuvol(vec2 p){return mix(.72,1.,smoothstep(.40,.56,texture(uSo,p*.00021+uPan.w*vec2(.0011,.0006)).b));}
vec3 fi(vec3 c){c*=1.05;c=(c*(2.2*c+.10))/(c*(2.0*c+.62)+.12);c=pow(clamp(c,0.,1.),vec3(.4545));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.06);vec2 v=gl_FragCoord.xy/uPan.xy-.5;return c*(1.-dot(v,v)*.34);}
vec3 bany(){return texture(uLl,gl_FragCoord.xy/uPan.xy).rgb*2.6;}`;
const FORAT=`uniform vec3 uJp;uniform vec2 uInc;float forat(vec3 w){if(w.z>uJ.z+24.&&1./gl_FragCoord.w<uJp.z){vec2 q=(gl_FragCoord.xy/uPan.xy*2.-1.)/uC.zw;float R=uInc.x>0.?78.:34.,d=length(q-uJp.xy);if(d<R){float k=smoothstep(R*.62,R,d);if(uJ.w>1.5){k+=(ign()-.5)*.22;if(k<.12)discard;return k;}if(k<ign())discard;}}return 1.;}`;
// Neons de sota els cotxes: resplendor a terra, plena a sota i que s'apaga a pocs centímetres del contorn. p: punt vist des del cotxe, m: mitja llargada i mitja amplada, b: fins on arriba
const NEOG=`float neoG(vec2 p,vec2 m,float b){vec2 q=abs(p)-m+3.;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-3.;float k=clamp(1.-d/b,0.,1.);return k*k*(.45+.55*k);}`,NEOM=6;
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())console.error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){if(!gl.isContextLost())console.error(gl.getProgramInfoLog(p));return null}const U={p},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;U[a]=gl.getUniformLocation(p,a)}gl.useProgram(p);['uOm','uLl','uSo','uA','uT','uAl'].forEach((k,i)=>U[k]&&gl.uniform1i(U[k],i));return U};
// Sòlids. fulla=1: retall amb transparència
const solid=fulla=>prog(`${CAP}${INST}${PROJ}out vec3 W,N;out vec2 U;out vec4 K0;flat out float L;flat out vec4 S;void main(){vec3 w=mon();W=w;float c=cos(aT.w),s=sin(aT.w);vec3 n=aN/max(aS.xyz,vec3(.001));N=vec3(n.x*c-n.y*s,n.x*s+n.y*c,n.z);U=aU;L=aL;K0=vec4(mix(aK.rgb,aK.rgb*aC.rgb,aK.a),aC.a);S=vec4(aT.xy,aS.w,aT.w);gl_Position=pr(w);}`,
`${CAP}${LLUM}${FORAT}uniform sampler2DArray uA;uniform sampler2D uT;uniform float uSpr;in vec3 W,N;in vec2 U;in vec4 K0;flat in float L;flat in vec4 S;out vec4 o;
void main(){float fo=forat(W);vec3 n=normalize(N);vec3 V=normalize(vec3(uC.xy,${ALT}.)-W);float gls=0.,llu=0.;vec3 a=K0.rgb*K0.rgb,em=vec3(0.);float al=1.;
 ${fulla?`vec4 t=texture(uA,vec3(U,L));al=clamp((t.a-.5)/max(fwidth(t.a),.0001)+.5,0.,1.);if(al<.05)discard;a*=t.rgb*t.rgb*1.2;a=mix(vec3(dot(a,vec3(.35,.55,.1)))*vec3(1.02,1.,.86),a,.74)*.84;`
 :`if(uSpr>.5){vec4 t=texture(uT,U);if(t.a<.4)discard;a=t.rgb/t.a;a*=a;llu=.5;}
 else if(L<200.){vec4 t=texture(uA,vec3(U,L));float ti=smoothstep(.5,1.,t.a);a=t.rgb*t.rgb*mix(vec3(1.),a,ti);gls=1.-smoothstep(.0,.5,t.a);
  if(gls>.01){vec2 k=floor(U)+S.xy;float h=fract(sin(dot(k,vec2(12.98,78.23))+K0.r*91.+L)*43758.5);em=mix(vec3(1.,.62,.26),vec3(.95,.85,.62),fract(h*7.))*step(h,.42)*uPan.z*gls*.85;}}
 else if(L>250.5&&L<251.5){llu=1.;if(uJ.w>1.5&&U.y>50.&&n.z>.5){float k=floor((U.y+50.)/100.),y=abs(U.y-k*100.),r=floor(k/64.),f=k-r*64.-32.+.9,x=U.x;r-=32.+.9;float d=9.;if(x>f-.5)d=max(abs(y-6.4),0.);if(y<6.4)d=min(d,abs(x-f));if(x<r+.4)d=min(d,abs(y-6.2));if(y<6.2)d=min(d,abs(x-r));float h=max(fwidth(x)+fwidth(y),.01);a*=1.-.72*smoothstep(.2+h*.6,.2-h*.3,d)*min(1.,.9/h);}}else if(L>251.5&&L<252.5){gls=1.;}else if(L>252.5&&L<253.5){em=a*(uPan.z*2.2);llu=.6;}else if(L>253.5){em=a*(uPan.z*.7+S.z*1.6);llu=.5;}`}
 ${fulla?'':`if(uJ.w>1.5&&(L<200.||L<250.5)){vec2 gq=n.z>.6?W.xy:vec2(dot(W.xy,vec2(-n.y,n.x)),W.z);vec4 g1=texture(uSo,gq*.047),g2=texture(uSo,gq*.013);a*=.86+.20*g1.r+.10*g2.a;}`}
 float nl=max(dot(n,uSol),0.),sh=nl>0.?ombra(W+n*2.2+vec3(0.,0.,.8)):0.;sh*=nuvol(W.xy);
 ${fulla?'':`if(uJ.w>.5&&L<200.){vec4 pa=texture(uSo,W.xy*.0043+W.z*.003),pb=texture(uSo,W.xy*.019);float dal=smoothstep(.3,.8,n.z);a*=mix(1.,(.80+.40*pa.g)*(.88+.24*pb.b),dal);a*=mix(vec3(1.),mix(vec3(.93,.95,.98),vec3(1.05,1.,.93),pa.b),dal);}`}
 ${fulla?`nl=nl*.75+.25;float bai=smoothstep(.1,1.,n.z*.5+.5);a*=mix(.55,1.1,bai);`:''}
 float ao=mix(.62,1.,smoothstep(0.,30.,W.z+n.z*30.));vec3 am=mix(uTer,uCel,n.z*.5+.5)*ao;vec3 c=a*(am+uSolC*nl*sh+bany()*(.45+.55*max(n.z,.25))*(1.-.8*smoothstep(22.,64.,W.z)));
 ${fulla?`c+=a*uSolC*sh*.18;`:`float g=max(gls,llu);if(g>0.){vec3 R=reflect(-V,n);float f=.05+.95*pow(1.-max(dot(n,V),0.),4.);float cel=smoothstep(-.3,.9,R.z);vec3 e=uCel*1.5*cel+vec3(.02);e*=mix(.75,.25,gls)+mix(.5,1.5,gls)*texture(uSo,R.xy*.35+W.xy*.0012).g;float sp=pow(max(dot(R,uSol),0.),mix(40.,160.,gls));c+=e*mix(f*.9+.05,f+.085,gls)*g+uSolC*sp*sh*g*1.6;}`}
 c+=em;o=vec4(fi(c),${fulla?'al*fo':'fo'});}`);
const pS=solid(0),pF=solid(1);
const ombraP=f=>prog(`${CAP}${INST}out vec2 U;flat out float L;void main(){vec3 w=mon();vec2 q=(gir(w.xy-uSol.xy/uSol.z*w.z)-uOmR.xy)*uOmR.zw;U=aU;L=aL;gl_Position=vec4(q*2.,1.-2.*(w.z+60.)/${ZM+60}.,1.);}`,`${CAP}uniform sampler2DArray uA;in vec2 U;flat in float L;void main(){${f?'if(texture(uA,vec3(U,L)).a<.4)discard;':''}}`);
const pO=ombraP(0),pOF=ombraP(1);
// Terra i aigua. On el tros és transparent hi ha mar
const pT=prog(`${CAP}${PROJ}layout(location=0)in vec2 aP;uniform vec4 uQ;uniform vec3 uV;uniform sampler2D uT;out vec2 U,W;out vec2 G;void main(){vec2 w=uQ.xy+aP*uQ.z;W=w;G=uRel.y==0.?vec2(0.):vec2(alt(w+vec2(60.,0.))-alt(w-vec2(60.,0.)),alt(w+vec2(0.,60.))-alt(w-vec2(0.,60.)))/120.;U=((uV.xy+aP*uV.z)*float(textureSize(uT,0).x-4)+2.)/float(textureSize(uT,0).x);gl_Position=pr(vec3(w,0.));}`,
`${CAP}${LLUM}${NEOG}uniform int uNn;uniform vec4 uNa[${NEOM}],uNb[${NEOM}],uNc[${NEOM}];uniform sampler2D uT;in vec2 U,W;in vec2 G;out vec4 o;void main(){vec4 t=texture(uT,U);if(min(t.r,t.b)-t.g>.13)discard;vec3 V=normalize(vec3(uC.xy-W,${ALT}.));float T=uPan.w;vec4 n1=texture(uSo,W*.0078),n2=texture(uSo,W*.0013+.37);float sh=ombra(vec3(W,1.6))*nuvol(W);vec3 b=bany();vec3 c=vec3(0.);
 if(t.a>.004){vec3 a=t.rgb/max(t.a,.004);if(uJ.w>1.5){vec2 px=1./vec2(textureSize(uT,0));vec3 l3=vec3(.3,.6,.1);float l0=dot(t.rgb,l3),l1=dot(texture(uT,U-px*vec2(1.1,.85)).rgb,l3),l2=dot(texture(uT,U+px*vec2(1.1,.85)).rgb,l3);a*=clamp(1.+(l1-l2)*-.55+(l0*2.-l1-l2)*.55,.6,1.5);}float ve=smoothstep(.02,.10,a.g-max(a.r,a.b)*.98);a*=a;float d=texture(uSo,W*.031).r;a*=1.+(n1.g-.5)*mix(.14,.34,ve)+(n2.b-.5)*mix(mix(.16,.6,smoothstep(.12,.45,a.r)),.6,ve)+(d-.5)*mix(.14,.3,ve);a=mix(a,mix(vec3(dot(a,vec3(.35,.55,.1))),a,.82)*mix(vec3(1.06,.98,.86),vec3(.78,.93,.90),smoothstep(.38,.62,n2.g)),ve);
  vec3 N=normalize(vec3(-G*2.4,1.));c=a*(uCel*(.75+.25*N.z)+uSolC*max(0.,dot(N,uSol))*sh+b);
  for(int i=0;i<uNn;i++){vec2 q=W-uNa[i].xy;if(dot(q,q)<uNb[i].w){float g=neoG(vec2(dot(q,uNa[i].zw),dot(q,vec2(-uNa[i].w,uNa[i].z))),uNb[i].xy,uNb[i].z);c=mix(c,c*.35,g*uNc[i].w)+uNc[i].rgb*g*(.6+3.*a);}}}
 if(t.a<.996){vec2 q=W*.0052;vec4 w1=texture(uSo,q+T*vec2(.012,.006)),w2=texture(uSo,q*2.3+T*vec2(-.014,.011)),w3=texture(uSo,q*.4-T*.003);vec2 g=(vec2(w1.g,w2.b)+vec2(w2.g,w1.b)-1.)*.95+(vec2(w3.g,w3.b)-.5)*.6;vec3 n=normalize(vec3(g,2.1));float pr=1.-clamp(t.a/.72,0.,1.);
  vec3 a=mix(vec3(.036,.185,.172),vec3(.006,.072,.118),smoothstep(0.,.9,pr));a*=1.+(w3.g-.5)*.8;vec3 R=reflect(-V,n);float br=max(dot(n,normalize(uSol+V)),0.);vec3 k=a*(uCel*1.5+uSolC*.8*sh+b*.5)+uCel*(.10+.9*pow(1.-n.z,1.1))*.8+uSolC*sh*(pow(br,60.)*.05+pow(br,420.)*.4*smoothstep(.45,.7,n1.a));
  float on=pr*4.2-T*.22+w3.b*2.4,es=smoothstep(.86,.97,fract(on))*smoothstep(1.,.985,fract(on))*smoothstep(.45,.0,pr);es*=smoothstep(.45,.62,w2.r*.5+w1.g*.5);es=max(es,smoothstep(.07,.0,pr-.035*sin(T*.9+w3.g*20.))*(.25+.7*w2.g));float fe=texture(uSo,W*.034+T*vec2(.004,-.009)).g,pl=smoothstep(14450.,14700.,W.x)+1.-smoothstep(9900.,10300.,W.x),re=.075+.05*sin(T*.55+w3.g*14.)+.05*(w3.b-.5),pf=pr+(fe-.5)*.09+(w2.r-.5)*.05;es=max(es,pl*smoothstep(re,re*.35,pf)*(.28+.72*smoothstep(.40,.60,w2.b*.4+fe*.6)));es=max(es,pl*.8*smoothstep(.022,0.,abs(pf-re-.012))*smoothstep(.4,.58,fe));if(t.a<.02)es=0.;
  k=mix(k,(uCel+uSolC*sh+b)*.78,clamp(es,0.,.92));c=c*t.a+k*(1.-t.a);}
 o=vec4(fi(c),1.);}`);
// Quadres amb textura o anell (marques a terra, rètols, fletxes)
const pQ=prog(`${CAP}${PROJ}layout(location=0)in vec2 aP;uniform vec4 uQ;uniform vec3 uR;out vec2 U;void main(){U=aP;vec2 d=(aP-.5)*uR.xy;float c=cos(uR.z),s=sin(uR.z);vec3 w=vec3(uQ.xy+vec2(d.x*c-d.y*s,d.x*s+d.y*c),uQ.z);gl_Position=pj(w,alt(uQ.w>.5?uQ.xy:w.xy),uQ.w>.5?0.:4.);}`,
`${CAP}${LLUM}uniform sampler2D uT;uniform vec4 uK;uniform vec4 uM;in vec2 U;out vec4 o;void main(){if(uM.x<.5){vec4 t=texture(uT,U)*uK;if(uM.y>.5){vec3 c=t.rgb*t.rgb;t.rgb=fi(c*(uCel+uSolC*uSol.z+bany())/max(t.a,.01))*t.a;}o=t;return;}
 vec2 q=U*2.-1.;float r=length(q),w=fwidth(r);if(uM.x<1.5){float a=smoothstep(.5+uM.z/2.+w,.5+uM.z/2.,abs(r-uM.w)+.5)*step(fract(atan(q.x,-q.y)/6.2832+.5),uM.y);o=uK*a;return;}
 float a=smoothstep(1.,.96,r)*(.10+.35*pow(r,6.))+smoothstep(.05,.02,abs(r-.93));float g=fract(atan(q.y,q.x)/6.2832*10.+uPan.w*.12);a+=smoothstep(.045,.02,abs(r-.80))*step(g,.55)*.8;o=uK*min(a,1.);}`);
// Partícules, focus i halos: disc suau, con de llum o fum
const pB=prog(`${CAP}${PROJ}layout(location=0)in vec2 aP;layout(location=1)in vec4 aX;layout(location=2)in vec4 aC;layout(location=3)in vec3 aE;out vec2 U;out vec4 K0;flat out float M;flat out vec2 F;void main(){F=vec2(aX.w,aE.y);vec2 q=aP*2.-1.;U=q;K0=aC;M=aE.z;vec2 d=q*vec2(aX.w,aE.y);if(M>.5&&M<1.5)d.x=(q.x*.5+.5)*aX.w;float c=cos(aE.x),s=sin(aE.x);vec3 w=vec3(aX.xy+vec2(d.x*c-d.y*s,d.x*s+d.y*c),aX.z);gl_Position=pj(w,alt(w.xy),M>4.5?3.:M>3.5?.8:w.z<1.?3.:0.);}`,
`${CAP}uniform sampler2D uSo;in vec2 U;in vec4 K0;flat in float M;flat in vec2 F;out vec4 o;${NEOG}void main(){float a;if(M>4.5){a=smoothstep(1.,.7,abs(U.y))*(.72+.28*step(.5,fract(U.x*F.x*.42+abs(U.y)*.6)));}else if(M>3.5)a=neoG(U*F,F-9.,9.);else if(M<.5){float r=length(U);a=max(0.,1.-r);a*=a;}else if(M<1.5){float x=U.x*.5+.5;float w=.10+.90*x;float y=abs(U.y)/w;a=smoothstep(1.,.25,y)*smoothstep(0.,.10,x)*pow(1.-x,1.25)*1.35;}else{float r=length(U);a=smoothstep(1.,.2,r+(texture(uSo,U*.09+K0.a).g-.5)*.9);}o=K0*a;}`);
// Ruta: una tira plana damunt del carrer. U = a través (unitats), al llarg, distància al cotxe
const pR=prog(`${CAP}${PROJ}layout(location=0)in vec2 aP;layout(location=1)in vec3 aU;out vec3 U;void main(){U=aU;gl_Position=pj(vec3(aP,.7),alt(aP),4.);}`,
`${CAP}in vec3 U;out vec4 o;const vec3 R=vec3(1.,.33,.66);
float vora(float w){float f=fwidth(U.x);return smoothstep(w+f*.7,w-f*.7,abs(U.x));}
void main(){float on=.5+.5*sin((U.y+uPan.w*260.)*.0165);float k=smoothstep(26.,95.,U.z)*smoothstep(${2600}.,2100.,U.z);float l=vora(24.)-vora(21.2);on=pow(on,3.);vec3 c=mix(R,vec3(1.,.7,.86),l*.4);float a=max(vora(24.)*(.36+.20*on),l*.95);
 a*=k;o=vec4(c*a,a);}`);
if(!pS||!pF||!pT||!pQ||!pB||!pO||!pOF||!pR)return null;
const RUT=(()=>{const va=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,b);for(const[i,n,o]of[[0,2,0],[1,3,8]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,20,o)}return{va,b,d:new Float32Array(10*512)}})(),RW=32;
function pintaRuta(p0){const p=[];p0.forEach((q,i)=>{if(i&&REL.k){const a=p0[i-1],n=min(40,floor(hypot(q[0]-a[0],q[1]-a[1])/40));for(let j=1;j<n;j++)p.push(a.map((v,h)=>lerp(v,q[h],j/n)))}p.push(q)});const N=p.length;if(N*10>RUT.d.length)RUT.d=new Float32Array(N*20);const d=RUT.d;for(let i=0,k=0;i<N;i++){const a=p[max(0,i-1)],q=p[i],b=p[min(N-1,i+1)];let ux=q[0]-a[0],uy=q[1]-a[1],vx=b[0]-q[0],vy=b[1]-q[1],l=hypot(ux,uy),m=hypot(vx,vy);if(!l){ux=vx;uy=vy;l=m}if(!m){vx=ux;vy=uy;m=l}ux/=l;uy/=l;vx/=m;vy/=m;let nx=-uy-vy,ny=ux+vx,L=hypot(nx,ny);if(L<.3){nx=-uy;ny=ux;L=1}nx/=L;ny/=L;const w=RW*min(1.5,1/max(.5,abs(-uy*nx+ux*ny)));for(const s of[-1,1]){d[k++]=q[0]+nx*w*s;d[k++]=q[1]+ny*w*s;d[k++]=RW*s;d[k++]=q[2];d[k++]=q[3]}}
 gl.bindVertexArray(RUT.va);gl.bindBuffer(gl.ARRAY_BUFFER,RUT.b);gl.bufferData(gl.ARRAY_BUFFER,d.subarray(0,N*10),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLE_STRIP,0,2*N)}
const quad=(()=>{const va=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);return{va,b}})();
// Relleu: alçades en unitats del joc i vistes (plana, relleu, relleu amb la càmera inclinada)
const REL={k:0,inc:0},alt=(x,y)=>REL.k?K.alcada(x,y)*8*REL.k:0;
if(K.graella){const g=K.graella,t=gl.createTexture();gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,g.nx,g.ny,0,gl.RED,gl.FLOAT,Float32Array.from(g.z,v=>v*8));for(const q of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.NEAREST);for(const q of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);gl.activeTexture(gl.TEXTURE0)}
const MT=(()=>{const N=8,d=[],p=(i,j)=>d.push(i/N,j/N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){p(i,j);p(i+1,j);p(i,j+1);p(i,j+1);p(i+1,j);p(i+1,j+1)}const va=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);return{va,n:d.length/2}})();
// Cada edifici queda pla, a l'alçada del punt més alt de la seva planta; les parets baixen fins a terra
const nivEd=e=>max(...e.pts.map(p=>alt(p[0],p[1])));
const anivella=(M,n0,e)=>{if(!REL.k)return;const h=nivEd(e);for(let i=n0;i<M.n;i++){const f=i*7;if(M.f[f+2]>.5)M.f[f+2]+=h-alt(M.f[f],M.f[f+1])}};
// Mapa d'ombres i bany de llum
let OM=null,LLB=null;const creaOmbra=n=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,n,n);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);if(OM){gl.deleteTexture(OM.t);gl.deleteFramebuffer(OM.f)}OM={t,f,n}};
const OMN=[1024,2048,INTEGRADA?2048:4096];creaOmbra(OMN[nivell]);
const banyMida=(w,h)=>{if(LLB&&LLB.w==w&&LLB.h==h)return;if(LLB){gl.deleteTexture(LLB.t);gl.deleteFramebuffer(LLB.f)}const t=tex2(w,h,null),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);LLB={t,f,w,h}};
/* ========== 4. Terra: trossos pintats una vegada i guardats com a textura ========== */

// Tauró gegant: el cos, de cua a morro per l'eix x (el morro a x=0), amb la boca oberta o tancada. L'aleta sola és la de la ronda
const TAUM=[],TAUX=-95; // malles del tauró a la memòria i punt del cos (x) per on se l'agafa
// Deixa a PL.tauroViu el tauró amb la boca ob (1 oberta), l'angle an (amunt), el gir gi sobre si mateix, el cos corbat co (radians en tota la llargada) i la cua cu
const eixTauro=(x,an,co)=>{const k=co/254||1e-6,f=k*(x-TAUX),X=sin(f)/k,Z=-(1-cos(f))/k;return[X*cos(an)-Z*sin(an),X*sin(an)+Z*cos(an),f]};
function viuTauro(ob,an,gi,co,cu){const[A,B]=TAUM,p=PL.tauroViu,N=A.n,V=p.V||(p.V=new Uint8Array(A.b.slice(0,N*28))),F=p.F||(p.F=new Float32Array(V.buffer)),I=p.I||(p.I=new Int8Array(V.buffer)),k=co/254||1e-6,cg=cos(gi),sg=sin(gi),ca=cos(an),sa=sin(an),t=1-ob;
 for(let i=0;i<N;i++){const f=i*7,o=i*28+12,x=A.f[f]+(B.f[f]-A.f[f])*t,h=max(0,TAUX+30-x)/150,y0=A.f[f+1]+(B.f[f+1]-A.f[f+1])*t+cu*h*h,z0=A.f[f+2]+(B.f[f+2]-A.f[f+2])*t,y=y0*cg-z0*sg,z=y0*sg+z0*cg,w=k*(x-TAUX),cw=cos(w),sw=sin(w),X=sw/k+z*sw,Z=-(1-cw)/k+z*cw;F[f]=X*ca-Z*sa;F[f+1]=y;F[f+2]=X*sa+Z*ca;
  const S=t>.5?B.i:A.i,nx=S[o],n1=S[o+1],n2=S[o+2],ny=n1*cg-n2*sg,nz=n1*sg+n2*cg,U=nx*cw+nz*sw,Q=-nx*sw+nz*cw;I[o]=U*ca-Q*sa;I[o+1]=ny;I[o+2]=U*sa+Q*ca}
 gl.bindBuffer(gl.ARRAY_BUFFER,p.vb);gl.bufferData(gl.ARRAY_BUFFER,V,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,null);p.n=N;return p}
function mallesTauro(){const G2=[58,72,86],N=36,ss=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)},rnd=llavor(77),nz=[...Array(400)].map(()=>rnd());
 const uni=v=>{const l=hypot(...v)||1;return v.map(x=>x/l)};
 // Quadre amb un color i una normal per vèrtex: la pell es veu llisa
 const qs=(M,p,n,c,l=MAT)=>{for(const i of[0,1,2,0,2,3])M.v(...p[i],...n[i],0,0,c[i],l,255)},q2=(M,p,n,c,l=MAT)=>qs(M,p,p.map(()=>n),p.map(()=>c),l);
 // Aleta: de l'arrel r (vora d'atac) cap a l'eix e, llargada l, corda c0 a c1, fletxa f, gruix g al llarg de n. Punta fosca; b: color de la cara de sota
 const ala=(M,r,e,l,c0,c1,f,g,n,c,b=c,fosca=1)=>{const K=9,Q=12,P=(j,q)=>{const u=j/K,t=q*2*PI/Q,co=lerp(c0,c1,u**.75)*sqrt(max(.0,1-u**5)),x=.5-.5*cos(t),y=sin(t)*g*(1-u*.85)*(x**.5)*(1-x)*2.2,le=f*(u**1.35);return[0,1,2].map(i=>r[i]+e[i]*l*u+(i?0:-le-x*co)+n[i]*y)};
  for(let j=0;j<K;j++)for(let q=0;q<Q;q++){const N=(j,q)=>{const s=sin(q*2*PI/Q),k=cos(q*2*PI/Q);return uni([.55*k,n[1]*s+e[1]*.1,n[2]*s+e[2]*.1])},C=(j,q)=>{const s=sin(q*2*PI/Q);return fosc(s>=0?c:b,1-fosca*.45*ss(.55,1,j/K))};qs(M,[P(j,q),P(j+1,q),P(j+1,q+1),P(j,q+1)],[N(j,q),N(j+1,q),N(j+1,q+1),N(j,q+1)],[C(j,q),C(j+1,q),C(j+1,q+1),C(j,q+1)],LLUENT)}};
 const PF=[[-214,2],[-200,4.5],[-170,10],[-140,17.5],[-110,25],[-85,30],[-60,33.5],[-40,35],[-20,35],[0,33]],rad=x=>{let i=1;while(i<PF.length-1&&PF[i][0]<x)i++;const a=PF[i-1],b=PF[i];return lerp(a[1],b[1],ss(a[0],b[0],x)*.4+.6*lim((x-a[0])/(b[0]-a[0]),0,1))};
 // o: com d'oberta té la boca, de 0 a 1. El morro sobresurt per dalt i la mandíbula de baix es tanca cap amunt
 const pell=(o,x,a)=>{const r=rad(x),h=lim((x+62)/62,0,1)**1.3,s=sin(a),y=cos(a)*r*lerp(1,lerp(.7,1.06,o),h);return[x+h*h*(s>0?40*s**1.4:-10*s*s*(1-o)),y,s>0?s*r*lerp(1,lerp(.5,1.04,o),h):s*r*lerp(1,lerp(.12,1.1,o),h)+h*(1-o)*r*.12]};
 const tauro=(M,o)=>{const X=[-214,-200,-185,-170,-155,-140,-125,-110,-97,-85,-73,-62,-52,-43,-35,-27,-20,-13,-6,0],Q=(i,k)=>pell(o,X[i],k*2*PI/N),nor=(i,k)=>{const A=Q(min(i+1,X.length-1),k),B=Q(max(i-1,0),k),C=Q(i,k+1),E=Q(i,k-1),u=A.map((v,q)=>v-B[q]),w=C.map((v,q)=>v-E[q]);return uni([w[1]*u[2]-w[2]*u[1],w[2]*u[0]-w[0]*u[2],w[0]*u[1]-w[1]*u[0]])};
  const col=(i,k)=>{const s=sin((k%N)*2*PI/N)+.07*sin(X[i]*.21)+.05*(nz[(i*7+k%N*3)%400]-.5),b=ss(-.42,-.12,s),d=ss(.1,.95,s),g=mescla([112,128,142],[52,66,80],d);return mescla([232,234,230],fosc(g,.9+.2*nz[(i*31+k%N*17)%400]),b)};
  for(let i=0;i<X.length-1;i++)for(let k=0;k<N;k++)qs(M,[Q(i,k),Q(i+1,k),Q(i+1,k+1),Q(i,k+1)],[nor(i,k),nor(i+1,k),nor(i+1,k+1),nor(i,k+1)].map(n=>n.map(v=>v)),[col(i,k),col(i+1,k),col(i+1,k+1),col(i,k+1)],LLUENT);
  // Boca per dins: llavi, geniva, paladar i gola, cada cop més fosca
  const L=[[0,1,1,[122,96,100]],[-1.5,.94,1,[214,122,122]],[-7,.88,.95,[226,112,112]],[-15,.83,.85,[196,66,70]],[-28,.76,.65,[166,42,48]],[-46,.62,.4,[112,22,30]],[-66,.44,.2,[58,9,15]],[-88,.24,.08,[20,3,6]],[-104,.01,0,[6,1,2]]],eix=(1-o)*4,I=(j,k)=>{const p=pell(o,0,k*2*PI/N),[d,f,w]=L[j],arr=j>3&&j<6?1+.035*(k%2?1:-1):1;return[p[0]*w+d,p[1]*f*arr,(p[2]-eix)*f*arr+eix]};
  for(let j=0;j<L.length-1;j++)for(let k=0;k<N;k++){const n=k=>{const a=k*2*PI/N;return uni([.75,-cos(a),-sin(a)])},c=(j,k)=>fosc(L[j][3],.9+.2*nz[(j*13+k%N*5)%400]);qs(M,[I(j,k),I(j+1,k),I(j+1,k+1),I(j,k+1)],[n(k),n(k),n(k+1),n(k+1)],[c(j,k),c(j+1,k),c(j+1,k+1),c(j,k+1)],j<4?LLUENT:MAT)}
  // Tres fileres de dents triangulars, amb gruix, més grosses al davant
  for(const[n,f,d,l,w,ofs]of[[30,.92,-2,17,3.3,0],[28,.85,-9,12,2.7,.5],[24,.79,-17,8.5,2.3,.2]])for(let i=0;i<n;i++){const a=(i+ofs)*2*PI/n,p=pell(o,0,a),g=[p[0]*(1+d/60)+d,p[1]*f,(p[2]-eix)*f+eix],T=uni([0,-sin(a),cos(a)]),E=[0,-cos(a),-sin(a)],e=(.8+.4*nz[i*3+n])*(1+.15*abs(sin(a))),A=g.map((v,q)=>v+T[q]*w),B=g.map((v,q)=>v-T[q]*w),C=g.map((v,q)=>v+E[q]*3.4),Z=[g[0]+l*e*lerp(.12,1,o),g[1]+E[1]*l*.3*o,g[2]+lerp((sin(a)>0?-1:1)*l*.62*e,E[2]*l*.3,o)],b=[232,222,200],t=[255,255,250];
    const tr=(u,v,nn)=>{for(const[p,c]of[[u,b],[v,b],[Z,t]])M.v(...p,...nn,0,0,c,LLUENT,255)};tr(A,B,uni([.35,-E[1],-E[2]]));tr(A,C,uni([.5,T[1]+E[1],T[2]+E[2]]));tr(B,C,uni([.5,E[1]-T[1],E[2]-T[2]]))}
  M.bola(-40,0,-15*o,30,14*lerp(.6,1,o),6.5*lerp(.4,1,o),[204,88,96],LLUENT,0,16,8);
  // Ulls negres amb brillantor, narius, ganyes i cicatrius
  for(const s of[-1,1]){const at=(x,a,e=.4)=>{const p=pell(o,x,s>0?a:PI-a),c=[x,0,0],n=uni([0,p[1],p[2]]);return p.map((v,q)=>v+n[q]*e)},ull=at(-19,.62,-2.4);M.bola(...ull,4.7,4.3,4.7,[126,134,138],LLUENT,0,12,8);M.bola(ull[0]+.4,ull[1]+s*.9,ull[2]+.6,4.3,4.1,4.3,[8,9,11],LLUENT,0,12,8);M.bola(ull[0]+2,ull[1]+s*3.4,ull[2]+3,1.1,1.1,1.1,[255,255,255],LLUENT,0,6,4);
   M.bola(...at(-3,1.05,.1),2.6,1.7,1.5,[18,22,28],MAT,0,8,5);
   const tira=(x0,a0,x1,a1,w,c)=>{for(let i=0;i<8;i++){const u=i/8,v=(i+1)/8,g=t=>w*sin(PI*lim(t,.04,.96)),P=(t,q)=>at(lerp(x0,x1,t)+q*g(t)-3*sin(PI*t),lerp(a0,a1,t),.5);q2(M,[P(u,-1),P(u,1),P(v,1),P(v,-1)],uni([0,cos((a0+a1)/2)*s,sin((a0+a1)/2)]),c)}};
   for(let i=0;i<5;i++)tira(-56-i*6.5,-.55+i*.05,-56-i*6.5,.6-i*.06,1.3,[26,32,40]);if(s>0){tira(-30,.95,-52,1.35,1,[176,186,192]);tira(-34,.85,-55,1.2,.8,[168,178,186])}else tira(-8,.9,-40,1.15,.9,[172,182,190]);
   const e=uni([0,s,-.42]);ala(M,[-66,s*27,-14],e,78,44,9,52,5,uni([0,.42*s,1]),G2,[214,218,216]);ala(M,[-150,s*11,-8],uni([0,s,-.6]),22,18,5,12,2.4,uni([0,.6*s,1]),G2,[206,210,208])}
  ala(M,[-74,0,29],[0,0,1],52,46,8,40,5,[0,1,0],G2);ala(M,[-164,0,9],[0,0,1],13,14,4,9,2,[0,1,0],G2);ala(M,[-168,0,-9],[0,0,-1],12,12,4,9,2,[0,1,0],G2);
  ala(M,[-196,0,0],uni([0,0,1]),58,24,7,50,3.4,[0,1,0],G2);ala(M,[-196,0,0],uni([0,0,-1]),44,22,6,34,3.2,[0,1,0],G2)};
 // Boca oberta (0) i tancada (1), amb els mateixos vèrtexs: cada fotograma es barregen i es doblega el cos (viuTauro)
 for(const o of[1,0]){const M=new Malla(16384);tauro(M,o);TAUM.push(M)}nova('tauroViu',M=>M.capsa(0,0,0,1,1,1,0,[0,0,0]));
 nova('tros_buc',M=>{M.capsa(0,0,-1,22,5.4,4,0,[248,248,244],LLUENT);M.capsa(0,0,3,22,5,.8,0,[255,255,255],LLUENT,255)})}
const TR=256,TROS=new Map(),pint=llenc(512,512),gp=pint.getContext('2d');let PXT=512,pxN=512;
const{ZT,PATI,PISC,PEU,CAMI,VIAN,AUTL,PONT,TRL,AUTB,TRB,PISTES,CIRC,CURSES,LLOCS,PNEUS,SALTS,VCAMI:TCAMI,ACAMI,RCAMI,TANCA,CALCA,VORER,VORAC,MURP,passos,TUN,ILLA,RAM,PLACA,IGR,IE,IA,IP,IF,xoc,caixa,tram,quadres}=K;
const LOTS=new Map(LLOCS.map(l=>[l,traca([l.lot],1)])),CEDIF=new Map(),camiE=e=>{let c=CEDIF.get(e);if(!c)CEDIF.set(e,c=traca([e.pts],1));return c},azar=(a,b=0)=>{const s=sin(a*127.1+b*311.7)*43758.5453;return s-floor(s)};
const MZ={r:'escull',i:'formigo',j:'llosa',s:'sorra',b:'bosc',m:'sec',p:'gespa',c:'conreu',v:'vinya'};
const VORA_MAR=new Set();for(const p of K.VMAR)p.forEach((a,i)=>{const b=p[(i+1)%p.length],n=ceil(hypot(b[0]-a[0],b[1]-a[1])/80)+1;for(let k=0;k<=n;k++){const x=lerp(a[0],b[0],k/n),y=lerp(a[1],b[1],k/n);for(const dx of[-170,0,170])for(const dy of[-170,0,170])VORA_MAR.add(floor((x+dx)/TR)+floor((y+dy)/TR)*4e3)}});
// Graó de rajola vermella amb el davant blanc, i terra de rajola: el passatge d'escales
function graonsR(g,z,L,F){
 const n=z.gr.length;L(z.cami,'#3a201866',3);F(z.cami,'#b87560');
 for(let i=0;i<n-1;i++){const[a,b]=z.gr[i],[c,d]=z.gr[i+1],m=(p,q,t)=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t)],w=hypot(b[0]-a[0],b[1]-a[1]),
  tira=(t0,t1,col)=>{g.fillStyle=col;g.beginPath();for(const p of[m(a,c,t0),m(b,d,t0),m(b,d,t1),m(a,c,t1)])g.lineTo(...p);g.fill()};
  // de baix a dalt: ombra al peu, davant blanc, cantell vermell i petjada
  if(i%2)tira(0,1,'#ffffff12');tira(0,.1,'#3a201899');tira(.1,.46,'#efe9df');tira(.46,.6,'#8f4433');tira(.6,.68,'#e0a48c');
  g.strokeStyle='#5a2c2030';g.lineWidth=.35;g.beginPath();for(let u=4;u<w;u+=4){g.moveTo(...m(m(a,b,u/w),m(c,d,u/w),.1));g.lineTo(...m(m(a,b,u/w),m(c,d,u/w),1))}g.stroke()}}
function passatge(g,v,vis,L,F,P){for(const z of K.PASSATGE.terra)if(vis(z.bb,6)){if(z.k=='terra'){L(z.cami,'#4d3d2660',5);F(z.cami,P('sec'));continue}
  L(z.cami,'#4a3f3570',3.4);F(z.cami,'#b87560');g.save();g.clip(z.cami);const b=z.bb,a=-.344,c=cos(a),s=sin(a),M=4;g.translate(b.x,b.y);g.rotate(a);const R=ceil((b.w+b.h)/M),x0=v.x-b.x,y0=v.y-b.y,Q=v.w*.75,cu=((x0+v.w/2)*c+(y0+v.w/2)*s)/M,cv=((y0+v.w/2)*c-(x0+v.w/2)*s)/M;
  for(let j=max(-R,floor(cv-Q/M));j<min(R,cv+Q/M);j++)for(let i=max(-R,floor(cu-Q/M));i<min(R,cu+Q/M);i++){const h=azar(i+.3,j);g.fillStyle=h<.3?'#7a3a2a2e':h<.6?'#ffe0cc22':'#00000006';g.fillRect(i*M,j*M,M,M);g.fillStyle='#e6cdbb66';g.fillRect(i*M,j*M,M,.35);g.fillRect(i*M,j*M,.35,M)}
  g.restore();L(z.cami,'#e6ddcd',1.2)}}
function graons(g,z,F,L,P){
 if(z.r)return graonsR(g,z,L,F);
 const n=z.gr.length;L(z.cami,'#3a332955',4.5);F(z.cami,'#cdbfa4');
 for(let i=0;i<n-1;i++){const[a,b]=z.gr[i],[c,d]=z.gr[i+1],m=(p,q,t)=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t)],pas=hypot((a[0]+b[0]-c[0]-d[0])/2,(a[1]+b[1]-c[1]-d[1])/2);
  const tira=(t0,t1,col)=>{g.fillStyle=col;g.beginPath();for(const p of[m(a,c,t0),m(b,d,t0),m(b,d,t1),m(a,c,t1)])g.lineTo(...p);g.fill()};
  // de baix a dalt: la vora clara del graó, la petjada i l'ombra al peu del següent
  if(i%2)tira(0,1,'#ffffff1c');const o=min(.42,1.7/pas),l=min(.3,1.1/pas);tira(1-o*1.7,1,'#4a3f3030');tira(1-o,1,'#4a3f30a8');tira(0,l,'#fff6e2')}
 for(const s of[0,1]){g.beginPath();for(const q of z.gr)g.lineTo(...q[s]);g.strokeStyle='#8a7c66';g.lineWidth=2.2;g.stroke();g.strokeStyle='#e9dfca';g.lineWidth=1.1;g.stroke()}}
// Plaça: rajola clara amb quadres rosats posats a portell, parterres amb vorada i terra
function placa(g,p,P,dalt){
 const W=p.w,H=p.h,R=(c,...r)=>{g.fillStyle=c;g.fillRect(...r)},M=W/9;g.save();g.translate(p.x,p.y);g.rotate(p.a);if(!dalt){R(P('panot'),-46,-6,W+98,H+6);return g.restore()}
 {const[u,v,w,h]=p.vor;R('#25272b66',u-3,v,w+6,h+3.5);R('#7b7365',u-1,v,w+2,h+1.6);R('#fbf7ec',u-.6,v,w+1.2,h+1);R(P('panot'),u+1.6,v,w-3.2,h-1.6)}
 g.save();g.beginPath();g.rect(0,0,W,H);g.clip();R('#e6dac3',0,0,W,H);
 for(let j=0;j*M<H;j++)for(let i=0;i<9;i++){if(j%2==0&&i%2==(j%4?1:0))R('#d59c8a',i*M,j*M,M,M);R(azar(i+p.x,j)<.5?'#ffffff14':'#7a5a4010',i*M,j*M,M,M)}
 R('#cf9583',18,0,4,H);R('#cf9583',W-22,0,4,H);
 for(let u=0;u<W;u+=M/6)R('#5c4a3a20',u,0,.55,H);for(let v=0;v<H;v+=M/6)R('#5c4a3a20',0,v,W,.55);for(let u=0;u<W;u+=M)R('#5c4a3a38',u,0,.8,H);for(let v=0;v<H;v+=M)R('#5c4a3a38',0,v,W,.8);
 g.restore();
 for(const[u,v,w,h]of p.llits){R('#8a7c66',u-1.6,v-1.6,w+3.2,h+3.2);R('#efe6d2',u-1,v-1,w+2,h+2);R('#5a4330',u+1,v+1,w-2,h-2);for(let i=0;i<150;i++)R(i%3?'#6f8f45':'#3f2e20',u+1+azar(i,v)*(w-3),v+1+azar(u,i)*(h-3),1.5,1.5)}
 for(let i=0;i<p.arb.length;i+=2){const u=p.arb[i],v=p.arb[i+1];R('#a99c86',u-6.5,v-6.5,13,13);R('#5a4330',u-5.4,v-5.4,10.8,10.8)}
 g.restore()}
// Línia paral·lela a l'eix d'un carrer, a o unitats
// Dos trams que se solapen porten el mateix pas de vianants: només el pinta el primer
const PASG=new Map();if(CALCA.length)for(const e of ARES)for(const t of e.ps||[]){const q=punt(e,t),k=floor(q.x/64)+floor(q.y/64)*900;(PASG.get(k)||(PASG.set(k,[]),PASG.get(k))).push([q.x,q.y,e.i])}
const repe=(e,q)=>{const a=floor(q.x/64),b=floor(q.y/64);for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)for(const o of PASG.get(a+i+(b+j)*900)||[])if(o[2]<e.i&&hypot(o[0]-q.x,o[1]-q.y)<30)return true;return false};
const PARAL=new Map();function paral(e,o,a,b){const k=e.i+'|'+o+'|'+a+'|'+b;let p=PARAL.get(k);if(!p){if(PARAL.size>3000)PARAL.clear();p=new Path2D();const n=max(1,ceil((b-a)/24));for(let i=0;i<=n;i++){const q=punt(e,lerp(a,b,i/n)),u=punt(e,max(0,lerp(a,b,i/n)-10)),w=punt(e,min(e.L,lerp(a,b,i/n)+10)),dx=w.x-u.x,dy=w.y-u.y,l=hypot(dx,dy)||1;p.lineTo(q.x-dy/l*o,q.y+dx/l*o)}PARAL.set(k,p)}return p}
const llAOs=[llenc(136,136),llenc(136,136)];
// Tira que s'està pintant (null si es pinta el tros sencer): només s'hi dibuixa el que la toca
let TI=null;
const OBERT=PONT?PONT.obe.map(r=>{const p=r.map(q=>{const o=[];let x=0,y=0;for(let i=0;i<q.length;i+=2)o.push([x+=q[i],y+=q[i+1]]);return o});return{bb:caixa(p[0]),cami:K.traca(p,1)}}):[];
/* ---- Platja ----
   VORA: la línia de l'aigua on hi ha sorra, un punt cada 10 unitats: posició, normal cap al mar (nx,ny) i fons de sorra terra endins (f) */
const ZSO=ZT.filter(z=>z.t=='s'),dinsZ=(z,x,y)=>x>=z.bb.x&&y>=z.bb.y&&x<=z.bb.x+z.bb.w&&y<=z.bb.y+z.bb.h&&dinsPol(z.p[0],x,y),
 // La zona de sorra del mapa també passa per sota del port: és sorra si no hi ha res pavimentat ni roca al damunt
 TAPA=ZT.filter(z=>z.t=='i'||z.t=='j'||z.t=='r'),alPort=(x,y)=>x>8990&&x<14620&&y>20593-x*.342,aSorra=(x,y)=>!alPort(x,y)&&ZSO.some(z=>dinsZ(z,x,y))&&!TAPA.some(z=>dinsZ(z,x,y)),VORA=[],IVO=new Map();
for(const p of K.TERRA){let l=0;const seg=(a,b)=>{const L=hypot(b[0]-a[0],b[1]-a[1]);if(L<1)return;const tx=(b[0]-a[0])/L,ty=(b[1]-a[1])/L;let nx=-ty,ny=tx,k=-1;for(let d=(10-l%10)%10;d<L;d+=10){const x=a[0]+tx*d,y=a[1]+ty*d;if(x<40||y<11500||x>K.WW-40||y>K.WH-40||x>9750&&x<14460)continue;if(k<0){k=dinsPol(p,x+nx*5,y+ny*5)?1:0;if(k){nx=-nx;ny=-ny}}if(ny<.1||!aSorra(x-nx*24,y-ny*24))continue;let f=24;while(f<900&&aSorra(x-nx*(f+20),y-ny*(f+20)))f+=20;VORA.push({x,y,nx,ny,f,i:VORA.length})}l+=L};p.forEach((a,i)=>seg(a,p[(i+1)%p.length]))}
for(const q of VORA){const k=floor(q.x/TR)+floor(q.y/TR)*4e3;(IVO.get(k)||(IVO.set(k,[]),IVO.get(k))).push(q)}
const ona=i=>sin(i*.071)*.5+sin(i*.19+2)*.3+sin(i*.43+1)*.2,FESTA=[16120,15450,16720,16200],aFesta=(x,y)=>x>FESTA[0]&&y>FESTA[1]&&x<FESTA[2]&&y<FESTA[3],alClub=(x,y)=>{const u=(x-19442)*.951-(y-14496)*.309,v=(x-19442)*.309+(y-14496)*.951;return u>-165&&u<185&&v>-112&&v<258||abs(u)<82&&v>0&&v<520},ESCULL=x=>x>22250||x<5650;
// Matolls (x, y, radi) i les dues línies de vegetació de les rieres, segons la foto aèria
const MATOLL=[[16800,15372,46],[19668,14398,40],[19930,14250,62],[19960,14330,40],[19238,14520,30],[18460,14660,34],[18420,14672,24],[20240,14080,40],[15800,15590,52],[15770,15700,34],[16010,15470,40],[16090,15540,34],[16020,15640,30],[20820,13890,36],[21120,13760,30]];
for(const[a,b,c,d,s]of[[18480,14760,18590,15110,0],[18522,14740,18640,15080,0],[17586,15030,17800,15640,1],[17625,15030,17846,15650,0],[15770,15590,15925,16270,1],[16250,16210,16320,16350,0]]){const n=round(hypot(c-a,d-b)/26);for(let i=0;i<=n;i++)if(azar(i+a,b)<.86)MATOLL.push([lerp(a,c,i/n)+(azar(i,a)-.5)*8,lerp(b,d,i/n),8+azar(a,i)*8,s])}
{const r=llavor(31);for(let i=0;i<VORA.length;i+=22){const q=VORA[i];if(q.f<150||q.x>14460&&q.x<20900)continue;if(r()<.55)MATOLL.push([q.x-q.nx*(q.f-40),q.y-q.ny*(q.f-40),16+r()*24])}}
for(const m of MATOLL)m.bb={x:m[0]-m[2]*1.6,y:m[1]-m[2]*1.6,w:m[2]*3.2,h:m[2]*3.2};
// Camí de servei damunt la sorra (al mapa surt com un carrer de peu) i passeres de fusta que acaben a prop de l'aigua
const SERVEI=PEU.find(p=>hypot(p.pts[0][0]-16533,p.pts[0][1]-16183)<12&&p.pts.length>6),RODERA=SERVEI&&{bb:SERVEI.bb,cami:K.traca([SERVEI.pts.slice(4)])},PEUP=PEU.filter(p=>p!=SERVEI);if(SERVEI)PEUP.push({bb:SERVEI.bb,cami:K.traca([SERVEI.pts.slice(0,3)])});
const TARIMA=[[18151,15399],[19159,14994],[17273,15940],[16533,16183],[15645,16547]].map(([x,y])=>{let m=null,d=1e9;for(const q of VORA){const e=hypot(q.x-x,q.y-y);if(e<d){d=e;m=q}}if(!m||d<90)return null;const e=m.x>16900&&m.x<17560?150:62,X=m.x-m.nx*e,Y=m.y-m.ny*e;return{a:[x,y],b:[X,Y],cami:K.traca([[[x,y],[X,Y]]]),bb:{x:min(x,X),y:min(y,Y),w:abs(X-x),h:abs(Y-y)}}}).filter(Boolean);
const BA=K.PASMAR,PASSEIG=BA&&(()=>{const[a,b]=BA.l,c=(b[0]-a[0])/BA.L,s=(b[1]-a[1])/BA.L,P=(u,v)=>[a[0]+c*u-s*v,a[1]+s*u+c*v],Q=(u,v,w,h)=>[P(u,v),P(u+w,v),P(u+w,v+h),P(u,v+h)],l=[];for(let u=70;u<BA.L-60;u+=118)l.push(Q(u,-42,58,14));return{P,Q,a:atan2(s,c),l,cami:K.traca([Q(0,-54,BA.L,70)],1),flors:K.traca(l,1),bb:BA.bb}})();
function voraSorra(g,v,L,F){const R=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const l=IVO.get(floor(v.x/TR)+a+(floor(v.y/TR)+b)*4e3);if(l)R.push(...l.filter(q=>q.x>v.x-130&&q.x<v.x+TR+130&&q.y>v.y-130&&q.y<v.y+TR+130))}if(!R.length)return;R.sort((a,b)=>a.i-b.i);const T=[];for(const q of R){const u=T.at(-1);u&&q.i-u.at(-1).i==1&&hypot(q.x-u.at(-1).x,q.y-u.at(-1).y)<30?u.push(q):T.push([q])}
 const V=(q,d)=>[q.x-q.nx*d,q.y-q.ny*d];
 for(const t of T){if(t.length<2)continue;const tira=(d,k,o)=>{const p=new Path2D();for(const q of t)p.lineTo(...V(q,-12));for(const q of[...t].reverse())p.lineTo(...V(q,d+k*ona(q.i+o)));p.closePath();return p},lin=(d,k,o)=>{const p=new Path2D();for(const q of t)p.lineTo(...V(q,d+k*ona(q.i+o)));return p};
  // Sorra humida: com més a prop de l'aigua, més fosca; la vora de dalt queda retallada per les onades
  F(tira(62,16,0),'#8a623016');F(tira(47,13,40),'#80582c30');F(tira(33,10,90),'#7a522a48');F(tira(17,7,150),'#6a452450');L(lin(47,13,40),'#5f3f1f30',1.4);L(lin(33,10,90),'#fff4dc30',.9);
  // Escuma que queda a la sorra: taques i fils trencats, no una ratlla
  for(const q of t)for(let k=0;k<5;k++){const a=azar(q.i*5+k,11),b=azar(q.i,k*3+2),c=suau(-.35,.5,sin(q.i*.13)+sin(q.i*.047+1)*.7);if(a>.25+.65*c)continue;const[x,y]=V(q,(k<3?17+7*ona(q.i+150):5+5*ona(q.i+210))+(b-.5)*(k<3?4:9)),h=atan2(-q.nx,q.ny);g.fillStyle=`rgba(236,232,218,${.16+.3*b*c})`;g.beginPath();g.ellipse(x+a*8*q.ny,y-a*8*q.nx,2+b*5,.5+a*1.3,h+(b-.5)*.5,0,7);g.fill()}
  for(const q of t){for(let k=0;k<3;k++){const a=azar(q.i*3+k,7),b=azar(q.i,k*5+1);if(a>.5)continue;const[x,y]=V(q,44+13*ona(q.i+40)+(b-.4)*16);g.fillStyle=a<.2?'#3f3a2290':a<.32?'#f6efe0':'#8f6a44a0';g.beginPath();g.ellipse(x+b*8,y,a<.2?1.5+b:.7,.5,b*6,0,7);g.fill()}
   // Petjades: moltes prop de l'aigua i menys terra endins
   for(let k=0;k<4;k++){const a=azar(q.i+k*31,3),b=azar(k,q.i+9),[x,y]=V(q,22+a*a*170);g.fillStyle='#6b4d2a48';g.beginPath();g.ellipse(x+b*9,y+a*7,1.8,.9,b*6,0,7);g.fill();g.fillStyle='#fff3d64a';g.beginPath();g.ellipse(x+b*9+.8,y+a*7+.8,1.6,.7,b*6,0,7);g.fill()}}
  // Passades de la màquina que neteja la sorra
  for(let k=0;k<7;k++)L(lin(120+k*21,5,300+k*3),k%2?'#6b4d2a12':'#fff3d612',15)}}
// Les zones d'esport grans amb pistes a dins (z.club) es pinten abans que les pistes
const ZTP=[...ZT].sort((a,b)=>(b.club||0)-(a.club||0));
// Pista de pàdel: gespa artificial amb sorra, línies de servei a 6,95 m de la xarxa i la línia central
/* Pistes esportives (K.ESPORT): el terra, amb la textura i el desgast, i les línies de cada esport. S'hi treballa amb u al llarg i v a través, des del centre */
function esport(g,z,P,F,L){const p=z.esp,e=p.e||1,R=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)},tex=(k,a,q)=>{g.globalAlpha=a;F(q||z.cami,P(k));g.globalAlpha=1},r=llavor(floor(p.x)),lin=(w,c)=>{g.lineWidth=w;g.strokeStyle=c;g.setLineDash([]);g.lineCap='butt';g.lineJoin='miter'},S=(...l)=>{g.beginPath();for(const q of l)q.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()},A=(x,y,q,a=0,b=2*PI)=>{g.beginPath();g.arc(x,y,q,a,b);g.stroke()},Q=(x,y,a,b)=>g.strokeRect(x,y,a,b),punt=(x,y,q)=>{g.beginPath();g.arc(x,y,q,0,7);g.fill()};
 // Taques suaus: el terra no és mai d'un sol color
 const taques=(n,c,m)=>{for(let i=0;i<n;i++){const x=(r()-.5)*p.L,y=(r()-.5)*p.W,q=m*(.5+r()),G=g.createRadialGradient(x,y,1,x,y,q);G.addColorStop(0,c);G.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=G;g.fillRect(x-q,y-q,2*q,2*q)}};
 g.save();if(p.t=='o'){F(z.cami,P('terra'));tex('sec',.5);g.restore();return}
 F(z.cami,p.k);if(p.t=='v')F(z.cami,P('sorra'));g.clip(z.cami);g.translate(p.x,p.y);g.rotate(p.a);const tot=(k,a)=>{g.globalAlpha=a;g.fillStyle=P(k);g.fillRect(-p.L,-p.W,2*p.L,2*p.W);g.globalAlpha=1};
 if(p.t=='f'){const n=16,w=p.CL/n;for(let i=0;i<n;i+=2)R(-p.CL/2+i*w,-p.W,w,2*p.W,'#ffffff0f');tot('sec',.10);taques(9,'#10281a30',90);const h=p.CL/2,b=p.CW/2;
  // Ratlles grogues del futbol 7, a través
  lin(.8,'#e3cf5a80');for(const s of[-1,1]){Q(s<0?-h+8:8,-b,h-16,2*b);for(const f of[-1,1])Q(s*h/2-50,f<0?-b:b-72,100,72)}
  lin(1.1,'#eef3e6');Q(-h,-b,2*h,2*b);S([[0,-b],[0,b]]);A(0,0,73.2);g.fillStyle='#eef3e6';punt(0,0,1.6);for(const s of[-1,1]){const X=s*h;Q(min(X,X-s*132),-161,132,322);Q(min(X,X-s*44),-73,44,146);punt(X-s*88,0,1.4);const t=Math.acos(44/73.2);s<0?A(X+88,0,73.2,-t,t):A(X-88,0,73.2,PI-t,PI+t);for(const f of[-1,1])s<0?A(X,f*b,8,f<0?0:-PI/2,f<0?PI/2:0):A(X,f*b,8,f<0?PI/2:PI,f<0?PI:PI*1.5)}
  // La gespa de davant de les porteries, gastada
  for(const s of[-1,1]){const G=g.createRadialGradient(s*(h-20),0,4,s*(h-20),0,46);G.addColorStop(0,'#8a865238');G.addColorStop(1,'#8a865200');R(s*(h-20)-46,-46,92,92,G)}g.restore();return}
 if(p.t=='t'){const terb=p.b;tot(terb?'sorra':'asfalt2',terb?.20:.14);if(terb)taques(14,'#8a3c1e2c',70);else taques(6,'#00000016',60);
  for(const[u,v,w]of p.camps){g.save();g.translate(u,v);g.rotate(w);g.scale(e,e);const h=95.1,b=43.9,i=32.9,sv=51.2;if(p.i)R(-h-4,-b-4,2*h+8,2*b+8,p.i);if(terb)for(const s of[-1,1]){const G=g.createRadialGradient(s*(h+2),0,3,s*(h+2),0,34);G.addColorStop(0,'#e39a6a60');G.addColorStop(1,'#e39a6a00');R(s*(h+2)-34,-34,68,68,G)}lin(.75/e,p.vell?'#e8eaea55':'#f6f2e8e0');Q(-h,-b,2*h,2*b);S([[-h,-i],[h,-i]],[[-h,i],[h,i]],[[-sv,-i],[-sv,i]],[[sv,-i],[sv,i]],[[-sv,0],[sv,0]],[[-h,0],[-h+1.8,0]],[[h,0],[h-1.8,0]]);R(-.5,-b-7,1,2*b+14,'#00000030');g.restore()}
  if(p.camps.length>1){const w=abs(p.camps[1][0]-p.camps[0][0]);lin(2,'#6b3a2260');for(let i=1;i<p.camps.length;i++)S([[p.camps[i][0]-w/2,-p.W/2],[p.camps[i][0]-w/2,p.W/2]])}if(p.g)R(p.L/2-46,-p.W/2,46,p.W,'#a9684c');
  if(p.vell)for(let i=0;i<46;i++){g.fillStyle=i%3?'#7d6a4470':'#6f7f4680';const x=(r()-.5)*p.L,y=(r()-.5)*p.W;g.beginPath();g.ellipse(x,y,2+r()*9,1+r()*4,r()*3,0,7);g.fill()}
  lin(3,'#0002');g.strokeRect(-p.L/2,-p.W/2,p.L,p.W);g.restore();return}
 if(p.t=='v'){lin(.9,'#2f6fc0d0');Q(-61,-30.5,122,61);taques(8,'#a8895038',16);g.restore();return}
 if(p.t=='p'){R(-p.L,-p.W,2*p.L,2*p.W,'#7a5f55');tot('asfalt2',.2);g.restore();return}
 tot('asfalt2',.14);taques(7,'#00000014',50);const B='#f4f1e8';
 if(p.t=='x'){const c=p.j?['#d98a6a','#7fb2c9','#e6c66a','#c97f9a','#8fb98a']:['#8fb98a','#c4676a','#e8d99a'];if(p.j)for(let i=0;i<13;i++){const x=(r()-.5)*p.L*.86,y=(r()-.5)*p.W*.8,q=16+r()*26;g.fillStyle=c[i%5];g.beginPath();g.ellipse(x,y,q,q*(.6+r()*.4),r()*3,0,7);g.fill()}else{R(-p.L*.42,-p.W*.36,p.L*.2,p.W*.6,c[0]);R(-p.L*.22,-p.W*.36,p.L*.18,p.W*.6,c[1]);R(.02*p.L,-p.W*.1,p.L*.36,p.W*.4,c[2])}
  // Xarranca
  lin(.7,B);for(let i=0;i<8;i++){const d=i==3||i==6;if(d){Q(p.L*.1+i*6,-p.W*.3-6,6,6);Q(p.L*.1+i*6,-p.W*.3,6,6)}else Q(p.L*.1+i*6,-p.W*.3-3,6,6)}g.restore();return}
 if(p.t=='c'){lin(.6,'#0000001c');for(let x=-p.L/2;x<p.L/2;x+=40)S([[x,-p.W],[x,p.W]]);for(let y=-p.W/2;y<p.W/2;y+=40)S([[-p.L,y],[p.L,y]]);if(p.v)for(const[x,y]of[[-60,-40],[-60,0],[-60,40],[40,-40],[40,0],[40,40]]){R(x-26,y-5,52,10,'#8d8a80');R(x-24,y-3.5,48,7,'#54794c')}g.restore();return}
 if(p.SL){const h=p.SL/2,b=p.SW/2,c=p.t=='bs'?'#f0d667d0':B,k=min(1,e);if(p.i)R(-h,-b,2*h,2*b,p.i);const ar=()=>{for(const s of[-1,1]){const X=s*h,q=min(48*k,b-14);g.beginPath();if(s<0){g.arc(X,-12,q,-PI/2,0);g.arc(X,12,q,0,PI/2)}else{g.arc(X,12,q,PI/2,PI);g.arc(X,-12,q,PI,PI*1.5)}if(p.i){g.fillStyle='#a9b77c';g.fill()}g.stroke();g.fillStyle=c;punt(X-s*48*k,0,.9)}};lin(.8,c);ar();Q(-h,-b,2*h,2*b);S([[0,-b],[0,b]]);if(p.t=='s'){A(0,0,24*k);punt(0,0,1)}}
 if(p.BL){const h=p.BL/2,b=p.BW/2,mig=p.t=='m',k=p.BL/(mig?112:224);if(p.i)R(-h,-b,2*h,2*b,p.i);lin(.8,B);Q(-h,-b,2*h,2*b);const cap=s=>{g.save();g.translate(s*h,0);g.scale(-s*k,k);
   // Zona, tirs lliures, línia de tres i semicercle; cèrcol a 1,575 m del fons
   if(p.r)R(0,-19.6,46.4,39.2,p.r);else R(0,-19.6,46.4,39.2,'#ffffff1c');lin(.8/k,B);Q(0,-19.6,46.4,39.2);A(46.4,0,14.4,-PI/2,PI/2);g.setLineDash([2.8,2.8]);g.beginPath();g.arc(46.4,0,14.4,PI/2,PI*1.5);g.stroke();g.setLineDash([]);const t=Math.asin(52.8/54);S([[0,-52.8],[12.6+cos(t)*54,-52.8]],[[0,52.8],[12.6+cos(t)*54,52.8]]);A(12.6,0,54,-t,t);A(12.6,0,10,-PI/2,PI/2);for(const f of[-1,1])for(const x of[14,21.6,28.4])S([[x,f*19.6],[x,f*21]]);g.restore()};cap(-1);if(!mig){cap(1);S([[0,-b],[0,b]]);if(p.r){g.fillStyle=p.r;punt(0,0,14.4*k)}A(0,0,14.4*k)}}
 g.restore()}
function padel(g,p,P){const h=p.L/2,w=p.W/2,k=p.L/20,R=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};g.save();g.translate(p.x,p.y);g.rotate(p.a);R(-h-2.5,-w-2.5,p.L+5,p.W+5,'#59605c');R(-h,-w,p.L,p.W,p.col);g.globalAlpha=.11;R(-h,-w,p.L,p.W,P('sorra'));g.globalAlpha=1;
 // La sorra s'acumula als racons i es gasta al mig de cada camp
 for(const s of[-1,1]){const G=g.createRadialGradient(s*h*.55,0,4,s*h*.55,0,w*1.05);G.addColorStop(0,'#0f1a1026');G.addColorStop(1,'#0f1a1000');R(-h,-w,p.L,p.W,G);const E=g.createLinearGradient(s*h,0,s*(h-12),0);E.addColorStop(0,'#e6dcb836');E.addColorStop(1,'#e6dcb800');R(s>0?h-12:-h,-w,12,p.W,E);const N=g.createLinearGradient(0,s*w,0,s*(w-6));N.addColorStop(0,'#0000004a');N.addColorStop(1,'#00000000');R(-h,s>0?w-6:-w,p.L,6,N)}
 g.fillStyle='#eceade';for(const s of[-1,1]){g.fillRect(s*6.95*k-.55,-w,1.1,p.W);g.fillRect(s>0?0:-6.95*k-1.6,-.55,6.95*k+1.6,1.1)}g.restore()}
// Amb tires, cada tros es repassa vuit vegades: la primera es queda amb el que toca el tros, i les altres només miren això
const DT=new Map(),deTros=l=>{if(!TI)return l;let q=DT.get(l);if(!q)DT.set(l,q=l.filter(e=>xoc(e.bb,TT0,64)));return q};let TT0=null;
// POC: el tros es pinta per veure'l de lluny; se salta el que no arriba a un píxel (tapes, esquerdes, esquitxos) i el desgast de l'asfalt es fa d'una passada
let POC=false;
function pintaTerra(g,v){
 const S=v.w,V=TI||v,llAO=llAOs[TI?1:0],gAO=llAO.getContext('2d'),vis=(b,m=0)=>xoc(b,TI||v,m),L=(p,c,w,d,cap)=>{g.strokeStyle=c;g.lineWidth=w;if(cap)g.lineCap=cap;g.setLineDash(d||[]);g.stroke(p);g.setLineDash([])},P=k=>pa(g,k),F=(p,c)=>{g.fillStyle=c;g.fill(p)};g.lineJoin='round';g.lineCap='round';
 g.clearRect(v.x-4,v.y-4,S+8,S+8);
 // Aigua poc fonda: l'opacitat del tros diu al mar si la riba és a prop
 if(VORA_MAR.has(floor(v.x/TR)+floor(v.y/TR)*4e3))for(let i=0;i<34;i++){const t=i/33;L(TCAMI,`rgba(${30+58*t|0},${104+50*t|0},${108+24*t|0},.034)`,320-i*9.2)}
 if(IVO.has(floor(v.x/TR)+floor(v.y/TR)*4e3)){L(TCAMI,'#7d603c50',8);L(TCAMI,'#9a7a50a0',4)}else{L(TCAMI,'#6f675a80',9);L(TCAMI,'#b5aa94',5)}F(TCAMI,P('sec'));
 for(const p of deTros(PATI))if(vis(p.bb)){F(p.cami,P('llosa'));L(p.cami,'#7d705a40',5)}
 for(const z of deTros(ZTP))if(vis(z.bb,8)){if(z.t=='e'){if(z.padel)continue;if(z.club){F(z.cami,'#4d7657');g.globalAlpha=.16;F(z.cami,P('asfalt2'));g.globalAlpha=1;L(z.cami,'#0003',10);L(z.cami,'#cfcabd',2.4);continue}if(z.esp)esport(g,z,P,F,L);else F(z.cami,'#b9b3a4');continue}
  if(z.t=='s'){F(z.cami,P('sorra'));g.save();g.clip(z.cami);voraSorra(g,v,L,F);for(const m of deTros(MATOLL))if(vis(m.bb)){for(let k=0;k<4;k++){const a=azar(m[0],k)*6.28,d=m[2]*.4,x=m[0]+cos(a)*d,y=m[1]+sin(a)*d,G=g.createRadialGradient(x,y,1,x,y,m[2]*1.1);G.addColorStop(0,'#5d4a2a58');G.addColorStop(.6,'#6b532f38');G.addColorStop(1,'#6b532f00');g.fillStyle=G;g.fillRect(x-m[2]*1.2,y-m[2]*1.2,m[2]*2.4,m[2]*2.4)}}for(let i=0;i<5;i++){const T=[floor(v.x/TR),floor(v.y/TR)];let a=azar(T[0]+i*7,T[1])*6.28,X0=T[0]*TR,Y0=T[1]*TR,x=X0+20+azar(T[1],i)*(TR-40),y=Y0+20+azar(i,T[0])*(TR-40);for(let k=0;k<44;k++){a+=(azar(k+i,T[0]+T[1])-.5)*.3;x+=cos(a)*6;y+=sin(a)*6;if(x<X0+4||y<Y0+4||x>X0+TR-4||y>Y0+TR-4)break;const o=k%2?1.7:-1.7;for(const[d,c]of[[.5,'#fff3d255'],[0,'#6b4d2a60']]){g.fillStyle=c;g.beginPath();g.ellipse(x-sin(a)*o+d,y+cos(a)*o+d,1.7,.8,a,0,7);g.fill()}}}g.restore();continue}
  if(z.t=='p'||z.t=='b')L(z.cami,'#4d5a3066',12);F(z.cami,P(MZ[z.t]))}
// Bancal: terra fosca i humida amb solcs, una mica irregular, i palla i pedretes escampades
 const solc=(k,q)=>{const c=K.traca([q],1),[A,B,,D]=q,ux=(B[0]-A[0])/52,uy=(B[1]-A[1])/52,wx=(D[0]-A[0])/70,wy=(D[1]-A[1])/70,p=(u,v)=>[A[0]+ux*u+wx*v,A[1]+uy*u+wy*v],r=llavor(floor(A[0]*7+A[1]));F(c,P('terra'));if(k=='h'||k=='s')return;L(c,'#3a2a1c55',4);F(c,'#33271dae');g.save();g.clip(c);
  const n={t:3,e:4,c:3,m:2,b:4,o:5,p:3,k:2,g:2}[k]||4;for(let i=0;i<=n;i++){const u=i/n*52,a=new Path2D();for(let j=0;j<=8;j++)a.lineTo(...p(lim(u+(r()-.5)*1.6,1,51),j*8.75));L(a,'#1d0f066e',52/n*.30);L(a,'#1d0f0640',52/n*.16)}g.restore();
  for(let i=0;i<90;i++){const[x,y]=p(r()*52,r()*70),a=r()*3,l=.4+r()*2.2,o=r();g.strokeStyle=o<.5?'#c9a96a90':o<.8?'#8d6a4470':'#6f8a4490';g.lineWidth=.2+r()*.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+cos(a)*l,y+sin(a)*l);g.stroke()}};
 if(vis(K.HORT.bb,8)){const H=K.HORT;g.save();g.clip(H.cami);F(H.cami,P('terra'));for(const q of H.p){solc(q.k,H.quad(q.u,q.v,H.PW,H.PH))}L(H.cami,'#5a3d2240',10);g.restore()}
 for(const h of K.HORTETS)if(vis(h.bb,14)){L(h.cami,'#7a5a3a60',22);L(h.cami,P('terra'),16);solc(h.k,h.quad)}
 for(const p of K.PADEL)if(vis(p.bb,8))padel(g,p,P);
 if(vis(PETANCA.BB,8))PETANCA.pinta(g,P('sorra'));
 g.lineCap='butt';for(const p of deTros(AUTB))if(vis(p.bb)){F(p.cami,P('asfalt'));L(p.cami,'#0003',18)}for(const p of deTros(AUTL))if(vis(p.bb)){L(p.cami,'#ffffff0d',44);L(p.cami,'#e9e5da',3.5,[34,30])}
 for(const p of deTros(TRB))if(vis(p.bb)){F(p.cami,P('balast'));L(p.cami,'#0002',20)}for(const p of deTros(TRL))if(vis(p.bb)){L(p.cami,'#3c312666',34);L(p.cami,'#4a3b2c',25,[7,10]);L(p.cami,'#8a7862',21,[2.4,14.6]);for(const o of[-6,6]){g.save();g.translate(-o*.3,o);L(p.cami,'#2a2320',4.4);L(p.cami,'#9a8f88',2.6);L(p.cami,'#eef2f4',1);g.restore()}}
 g.lineCap='round';for(const p of deTros(CAMI))if(vis(p.bb,20)){L(p.cami,'#7a5a3a55',46);L(p.cami,P('terra'),38);L(p.cami,'#5a3d2230',7)}if(RODERA&&vis(RODERA.bb)){L(RODERA.cami,'#7a5a3020',46);L(RODERA.cami,'#7a5a3026',34);L(RODERA.cami,'#5f431f26',19);L(RODERA.cami,'#fff0cf22',12)}
 // Passeig marítim: rajola fins al mur de la platja i parterres amb les palmeres
 if(PASSEIG&&vis(PASSEIG.bb)){F(PASSEIG.cami,P('llosa'));L(PASSEIG.cami,'#6d614c70',2);if(vis(PASSEIG.bb)){L(PASSEIG.flors,'#d8d0bd',3.4);L(PASSEIG.flors,'#6d614c80',1);F(PASSEIG.flors,P('gespa'))}}
 for(const p of deTros(PEUP))if(vis(p.bb)){L(p.cami,'#6d614c48',24);L(p.cami,P('llosa'),21)}
 g.lineCap='butt';for(const p of deTros(TARIMA))if(vis(p.bb,20)){L(p.cami,'#4a331a48',24);L(p.cami,'#a47f57',20);L(p.cami,'#5b402380',20,[.6,3.6]);L(p.cami,'#c7a37955',20,[1.2,7.2])}g.lineCap='round';for(const p of deTros(VIAN))if(vis(p.bb,20)){L(p.cami,'#6d614c80',52);L(p.cami,P('llosa'),47)}
 for(const p of deTros(PISC))if(vis(p.bb)){L(p.cami,'#0002',18);L(p.cami,P('llosa'),15);L(p.cami,'#f7f3e8',6);F(p.cami,P('piscina'));g.save();g.clip(p.cami);g.save();g.translate(3,3);L(p.cami,'#06405a55',7);g.restore();g.restore()}
 for(const p of PISTES)if(vis(p.bb,300))pista(g,p,v,L,F,P);
 const me=deTros(ARES).filter(e=>!e.tun&&vis(e.bb));
 for(const p of PLACA)if(vis(p.bb,60))placa(g,p,P);
 // Voreres, vorada, rigola i calçada
 for(const l of LLOCS)if(l.id!='casa'&&vis(l.bb,20)){const c=LOTS.get(l);F(c,P(l.k=='casa'||l.k=='garatge'?'llosa':'formigo'));L(c,'#0002',8)}
 const rl=CALCA.length>0,vo=rl?deTros(VORAC).filter(p=>vis(p.bb)):[];if(rl){for(const p of deTros(VORER))if(vis(p.bb,6))L(p.cami,'#6d675c',4);for(const p of deTros(VORER))if(vis(p.bb,4))F(p.cami,P('panot'))}
 else{for(const e of me)L(e.cami,'#4a443a55',e.hw*2+36);for(const e of me)L(e.cami,'#8f8675',e.hw*2+29);for(const e of me)L(e.cami,P('panot'),e.hw*2+25)}
 if(rl){for(const p of vo)L(p.cami,'#4b474050',8);for(const p of vo)L(p.cami,'#5f5a51',6.2);for(const p of vo)L(p.cami,'#c3beb2',5.4);for(const p of vo)L(p.cami,'#5f5a51a0',5.4,[.45,7.55],'butt');g.lineCap='round';for(const p of vo)L(p.cami,'#ddd9ce',1.6);for(const p of deTros(CALCA))if(vis(p.bb,4))F(p.cami,P('asfalt'));for(const p of vo)L(p.cami,'#1d1f2370',1.7);for(const p of vo)L(p.cami,'#25272b1c',5);for(const p of vo)L(p.cami,'#25272b18',9)}
 else{for(const e of me)L(e.cami,'#6f685b',e.hw*2+7);for(const e of me)L(e.cami,'#d9d1c0',e.hw*2+5);for(const e of me)L(e.cami,'#3a3b3e',e.hw*2+.5)}
 const net=()=>{if(K.NII?.r){const c=new Path2D();c.rect(v.x-300,v.y-300,S+600,S+600);for(const p of NIIR)c.addPath(p.cami);g.clip(c,'evenodd')}};g.save();net();for(const e of me)if(e.cl=='s')L(e.cami,P('asfalt2'),e.hw*2-1);g.restore();if(me.some(e=>e.cl=='l')){g.save();net();if(rl){const c=new Path2D();for(const p of deTros(CALCA))if(vis(p.bb,4))c.addPath(p.cami);g.clip(c)}for(const e of me)if(e.cl=='l')L(e.cami,P('llamborda'),e.hw*2+6);if(rl)for(const p of vo)L(p.cami,'#25272b44',5);g.restore()}const mc=me.filter(e=>e.cl!='s'&&e.cl!='l');
 if(!rl){for(const e of mc)L(e.cami,'#37393d',e.hw*2-1);for(const e of mc)L(e.cami,P('asfalt'),e.hw*2-7)}g.lineCap='butt';// Desgast: l'oli del mig de cada carril i les roderes polides a banda i banda
 for(const e of mc)if(e.L>e.hw*4&&!e.nii)for(const c of e.o||e.hw<17?[0]:[-e.hw/2,e.hw/2]){for(const[o,w,k]of[[0,11,'#0b0c0e04'],[0,7,'#0b0c0e04'],[0,3.5,'#0b0c0e04'],[-7.5,8,'#ffffff02'],[7.5,8,'#ffffff02'],[-7.5,4.5,'#ffffff02'],[7.5,4.5,'#ffffff02']])for(const f of POC?[1.6]:[.9,1.4,1.9,2.4])if(e.L>e.hw*2*f+10)L(paral(e,c+o,e.hw*f,e.L-e.hw*f),POC?k[1]=='f'?'#ffffff08':'#0b0c0e10':k,w)}g.lineCap='round';
 // Illes de les rotondes: vorada, gespa i, a les grosses, cercles de pedra
 for(const q of ILLA)if(xoc({x:q.x-q.r-9,y:q.y-q.r-9,w:2*q.r+18,h:2*q.r+18},v)){const D=(r,c)=>{g.fillStyle=c;g.beginPath();g.arc(q.x,q.y,r,0,7);g.fill()};D(q.r+6,'#25272b55');D(q.r+3,'#6f685b');D(q.r+2,'#d9d1c0');D(q.r-3,P(q.r<24?'panot':'gespa'));if(q.r>=56){D(q.r*.72,'#e4dcc8');D(q.r*.6,'#9aa39a');D(q.r*.46,'#e4dcc8');D(q.r*.32,'#8fb0ab');D(q.r*.16,'#efe9da')}else if(q.r>30){D(q.r*.45,'#b0543f');D(q.r*.32,P('gespa'))}}
 for(const p of PLACA)if(vis(p.bb,60))placa(g,p,P,1);
 // Escales: cada graó amb la seva cantonada clara i l'ombra del davant, i un ampit de pedra a cada costat
 if(K.PASSATGE)passatge(g,v,vis,L,F,P);
 cerca(IGR,{x:v.x-4,y:v.y-4,w:S+8,h:S+8},z=>graons(g,z,F,L,P));
 // Boques dels túnels: PORT i fletxa pintats a terra
 for(const T of TUN)for(const s of[0,1]){const e=T.e,q=punt(e,s?e.L:0),k=s?-1:1,x=q.x-q.dx*k*46,y=q.y-q.dy*k*46;if(!xoc({x:x-60,y:y-60,w:120,h:120},v))continue;if(!s){g.save();g.translate(x-q.dy*-17,y+q.dx*-17);g.rotate(atan2(q.dy,q.dx)+PI/2);g.fillStyle='#ebe7dcd8';g.font='800 15px Arial';g.textAlign='center';g.textBaseline='middle';g.scale(.85,1.7);g.fillText('PORT',0,0);g.restore()}}
 for(const p of PISTES)if(vis(caixa(p.acc,80)))L(p.ac,P(p.k=='cros'?'terra':'asfalt'),116);
 // Pedaços, esquerdes, taques i tapes de claveguera
 for(const e of mc)for(let t=70,i=0;t<e.L-50;t+=95,i++){const r=azar(e.i,i);if(r>.62||POC&&r>=.16&&r<.45)continue;const q=punt(e,t+r*40),o=(azar(e.i,i+50)-.5)*e.hw*1.2;g.save();g.translate(q.x-q.dy*o,q.y+q.dx*o);if(abs(g.getTransform().e)>4e3){g.restore();continue}g.rotate(atan2(q.dy,q.dx));
  if(r<.16){const w=30+r*180;g.fillStyle='#24262a3c';g.fillRect(-26,-9,w,16);g.strokeStyle='#121316a0';g.lineWidth=.55;g.strokeRect(-26,-9,w,16);g.strokeStyle='#12131638';g.lineWidth=1.8;g.strokeRect(-26,-9,w,16)}
  else if(r<.3){g.fillStyle='#17181b90';g.beginPath();g.arc(0,0,4.4,0,7);g.fill();g.fillStyle='#4a4742';g.beginPath();g.arc(0,0,3.7,0,7);g.fill();g.strokeStyle='#77736b';g.lineWidth=.4;g.stroke();g.beginPath();for(let k=-3;k<=3;k++){const h=sqrt(10.5-k*k*.98);g.moveTo(k,-h);g.lineTo(k,h);g.moveTo(-h,k);g.lineTo(h,k)}g.strokeStyle='#25241f';g.lineWidth=.32;g.stroke();g.strokeStyle='#8a857a90';g.lineWidth=.2;g.beginPath();g.arc(0,0,2.6,0,7);g.stroke()}
  else if(r<.45){g.strokeStyle='#15171aa0';g.lineWidth=.5;g.beginPath();let x=-34,y=0;g.moveTo(x,y);for(let k=0;k<9;k++){x+=8;y+=(azar(e.i+k,i)-.5)*11;g.lineTo(x,y)}g.stroke()}
  else{const G=g.createRadialGradient(0,0,1,0,0,15);G.addColorStop(0,'#0c0d1055');G.addColorStop(1,'#0c0d1000');g.fillStyle=G;g.fillRect(-15,-15,30,30)}g.restore()}
 // Marques viàries
 const BL='#ebe7dcd8';g.lineCap='butt';for(const p of NII)if(vis(p.bb))pintaNII(g,p,L,F,BL);for(const e of me){if(e.cl=='s'||e.cl=='l')continue;const a=NODES[e.a],b=NODES[e.b],ma=a.ad.length>2?a.m+8:0,mb=b.ad.length>2?b.m+8:0,pA=ma&&e.L>210&&(e.i*7)%10<5,pBb=mb&&e.L>210&&(e.i*3)%10<5,t0=ma+(pA?34:4),t1=e.L-mb-(pBb?34:4);
  if(t1>t0+20&&!e.nii){if((!e.o||e.cl=='p')&&(e.hw>=36||e.cl!='r'))L(tram(e,t0,t1),BL,2.6,[22,20]);if(e.cl=='p'){const c=tram(e,t0,t1);L(c,BL,e.hw*2-13);L(c,P('asfalt'),e.hw*2-17);L(c,'#ffffff0b',e.hw*1.25);if(!e.o||1)L(c,BL,2.6,[22,20])}}
  if(!FLE&&e.o&&e.cl!='p'&&e.L>170){const q=punt(e,e.L*.5);fletxaT(g,q.x,q.y,atan2(q.dy,q.dx))}
  for(const t of passos(e,pA,pBb,ma+15,e.L-mb-15)){const q=punt(e,t);if(repe(e,q))continue;g.save();g.translate(q.x,q.y);g.rotate(atan2(q.dy,q.dx));g.fillStyle=BL;const nb=max(2,round((2*e.hw-5)/8)),pb=(2*e.hw-5)/nb;for(let i=0;i<nb;i++){const y=-e.hw+2.5+(i+.24)*pb;g.globalAlpha=.80+.2*azar(e.i+i,t);g.fillRect(-13,y,26,pb*.52)}g.globalAlpha=1;g.fillStyle='#4a4b4d70';for(let i=0;i<(POC?0:110);i++)g.fillRect(-13+azar(i,e.i)*25,(azar(e.i,i+t)*2-1)*(e.hw-3),.2+azar(i,t)**3*2.6,.2+azar(t,i)*.6);g.restore()}}
 if(FLE)for(let i=0;i<FLE.length;i+=3)if(FLE[i]>v.x-30&&FLE[i]<v.x+S+30&&FLE[i+1]>v.y-30&&FLE[i+1]<v.y+S+30)fletxaT(g,FLE[i],FLE[i+1],FLE[i+2]/100);
 cerca(IP,{x:V.x-60,y:V.y-60,w:V.w+120,h:(V.h||S)+120},p=>{g.save();g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle='#1d1f2430';g.fillRect(-25,-10.5,50,20);g.strokeStyle='#e4dfd2b0';g.lineWidth=2;g.beginPath();g.moveTo(-25,9.5);g.lineTo(-25,-10.5);g.moveTo(25,-10.5);g.lineTo(25,9.5);g.stroke();const G=g.createRadialGradient(6,0,1,6,0,8);G.addColorStop(0,'#0a0b0d60');G.addColorStop(1,'#0a0b0d00');g.fillStyle=G;g.fillRect(-3,-9,18,18);g.restore()});
 for(const c of CURSES)if(vis({x:c.x-90,y:c.y-90,w:180,h:180}))quadres(g,c,38,5);
 for(const l of LLOCS)if(l.gar&&l.id!='casa'&&vis(l.bb,20)){const[a,b,c,d]=l.lot,c0=LOTS.get(l);F(c0,P('formigo'));F(c0,'#5a4a3a30');for(const[p,q]of[[a,d],[b,c]]){g.strokeStyle='#e8b92e';g.lineWidth=2.6;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()}}
 for(const l of LLOCS)if(vis(l.bb,20)&&l.k!='casa'&&!l.gar)L(LOTS.get(l),l.k=='benz'?'#e8c33a':'#e9e4d8c0',2.6,[12,10]);
 // Fora del mur, només camp: ni carrers ni patis
 if(v.x<8||v.y<8||v.x+S>K.WW-8){g.save();g.beginPath();g.rect(-1e5,-1e5,3e5,3e5);g.rect(11,11,K.WW-22,3e5);g.clip('evenodd');F(TCAMI,P('sec'));g.restore()}
 // Foscor de contacte: edificis, tanques i peu dels arbres
 g.lineJoin='round';if(!TI||!TI.i){gAO.setTransform(1,0,0,1,0,0);gAO.clearRect(0,0,136,136);const ka=136/(S+16);gAO.setTransform(ka,0,0,ka,(8-v.x)*ka,(8-v.y)*ka);gAO.lineJoin='round';gAO.strokeStyle='#0b0d1412';cerca(IE,{x:v.x-30,y:v.y-30,w:S+60,h:S+60},e=>{const c=camiE(e);for(const w of[46,38,31,25,19,14,9,5]){gAO.lineWidth=w;gAO.stroke(c)}})}g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';g.drawImage(llAO,v.x-8,v.y-8,S+16,S+16);
 for(const t of MURP||TANCA)if(vis(t.bb,14)){L(t.cami,'#0a0f1a22',22);L(t.cami,'#0a0f1a30',13)}for(const c of[ACAMI,RCAMI])L(c,'#0a0f1a2a',20);
 cerca(IA,{x:v.x-40,y:v.y-40,w:S+80,h:S+80},a=>{if(a.pneu)return;const G=g.createRadialGradient(a.x,a.y,2,a.x,a.y,24);G.addColorStop(0,'#2a2110b0');G.addColorStop(.35,'#2a211060');G.addColorStop(1,'#2a211000');g.fillStyle=G;g.fillRect(a.x-24,a.y-24,48,48)})
 // Trinxera de l'autopista sota els ponts de carrer: el magenta no es pinta (pT) i deixa veure el fons
 if(PONT)for(const o of OBERT)if(vis(o.bb)){g.fillStyle='#ff00ff';g.fill(o.cami)}}
const NIIR=(K.NII?.r||[]).map(r=>({cami:traca(r.map(q=>{const p=[];let x=0,y=0;for(let i=0;i<q.length;i+=2){x+=q[i];y+=q[i+1];p.push([x,y])}return p}),1)}));
// Línies de la N-II, mesurades a l'ortofoto. l: 1 contínua, 2 entre carrils, 3 doble contínua; z: mitjana ratllada; v: mitjana vermella; o: rodera al mig del carril
const NII=(()=>{const N=K.NII,o=[];if(!N)return o;const pts=q=>{const p=[];let x=0,y=0;for(let i=0;i<q.length;i+=2){x+=q[i];y+=q[i+1];p.push([x/4,y/4])}return p};
 for(const i in N.k){const e=ARES[i];if(e.L<60||N.k[i][0]>9e3)continue;for(const d of[1,-1])if(e.nii.c[d>0?0:1])for(const s of[0,1]){const p=[];for(let t=0;t<=e.L;t+=30){const q=punt(e,t),w=K.carrilNII(e,d,t,s)*d;p.push([q.x-q.dy*w,q.y+q.dx*w])}for(let k=0;k<p.length-1;k+=20){const r=p.slice(k,k+21);o.push({m:'o',cami:traca([r]),bb:caixa(r,14)})}}}
 for(const[k,a]of[['v',N.v],['z',N.z]])for(const q of a){const p=pts(q);o.push({m:k,p,cami:traca([p],1),bb:caixa(p,4)})}for(const[m,q]of N.l){const p=pts(q);o.push({m,cami:traca([p]),bb:caixa(p,6)})}return o})();
// Fletxa de sentit pintada a terra. FLE: posicions centrades a la calçada, calculades a mapa/fletxes.py
const FLE=MASNOU.fle;function fletxaT(g,x,y,a){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#ebe7dcd8';g.beginPath();g.moveTo(24,0);g.lineTo(4,-8);g.lineTo(4,-2.5);g.lineTo(-24,-2.5);g.lineTo(-24,2.5);g.lineTo(4,2.5);g.lineTo(4,8);g.fill();g.restore()}
function pintaNII(g,p,L,F,c){if(p.m=='o'){for(const[k,w]of[['#0b0c0e05',12],['#0b0c0e06',7],['#0b0c0e06',3]])L(p.cami,k,w)}
 else if(p.m=='v'){F(p.cami,'#8c3f3acc');L(p.cami,c,1.1)}
 else if(p.m=='z'){g.save();g.clip(p.cami);g.strokeStyle=c;g.lineWidth=4.2;const n=p.p.length>>1;g.beginPath();for(let i=0;i<n-1;i++){const a=p.p[i],b=p.p[i+1],l=hypot(b[0]-a[0],b[1]-a[1])||1,u=(b[0]-a[0])/l,v=(b[1]-a[1])/l;for(let t=5;t<l;t+=10.5){const x=a[0]+u*t,y=a[1]+v*t;g.moveTo(x-u*34+v*34,y-v*34-u*34);g.lineTo(x+u*34-v*34,y+v*34+u*34)}}g.stroke();g.restore()}
 else if(p.m==3){L(p.cami,c,4);L(p.cami,'#56585d',1.3)}else p.m==2?L(p.cami,c,1.5,[30,26],'butt'):L(p.cami,c,1.7)}
function pista(g,p,v,L,F,P){const cs=CIRC.filter(c=>PISTES[c.p]==p),t=p.k=='cros';F(p.cami,P(t?'sec':'gespa'));if(t)for(const c of cs)L(c.path,P('terra'),c.hw*2+70);if(!t){g.save();g.clip(p.cami);g.fillStyle='#ffffff0d';for(let x=floor((v.x-v.w)/96)*96;x<v.x+v.w*2;x+=96)g.fillRect(x,v.y-10,48,v.h+20);g.restore()}L(p.cami,t?'#6b4a2a80':'#3f5a2880',12);F(p.pad,P(t?'terra':'asfalt2'));g.lineCap='butt';
 for(const c of cs)if(t){L(c.path,'#5d3d1e55',c.hw*2+34);L(c.path,'#6f4b27',c.hw*2+18)}else{L(c.path,P('sorra'),c.hw*2+90);}
 for(const c of cs)if(!t){L(c.path,'#efece2',c.hw*2+18);L(c.path,'#c9301f',c.hw*2+18,[24,24]);L(c.path,'#0003',c.hw*2+3)}for(const c of cs){L(c.path,P(t?'terra':'asfalt'),c.hw*2);if(!t){L(c.path,'#f1eee4c0',c.hw*2-6);L(c.path,P('asfalt'),c.hw*2-11);L(c.path,'#0b0c0f2e',44);L(c.path,'#0b0c0f26',20)}}
 if(t){for(const c of cs){L(c.path,'#5a391a38',52);L(c.path,'#c79a6260',30);for(const o of[-9,9]){g.save();g.translate(o,o*.6);L(c.path,'#4a2e1440',4,[26,9]);g.restore()}}}
 for(const c of cs)quadres(g,c,40,8)}
// Cada tros es guarda amb la seva nitidesa: a peu, amb la càmera a prop, es torna a pintar amb el doble de detall
let PX2=768,tPX=0,nPX=0,qf=0;const pesT=()=>{let n=0;for(const c of TROS.values())n+=(c.p/512)**2;return n};
/* Pintar un tros de cop encallava el joc (fins a 40 ms al PC, i més si és lent). Ara la feina avançada es fa a tires, unes quantes per fotograma:
   cada tira es pinta en un llenç petit i s'afegeix a la textura, que no es fa servir fins que és sencera */
// Només a l'ordinador: al mòbil, cada tira surt tan cara de pujar a la gràfica que en total és gairebé el doble de feina i es nota a cada fotograma (comprovat el 2026-12-27)
const TIRES=K.pc;let espF=0,feina=null,llT=null,gT=null;const TEMPSF=3.5,VIST=800;
const texBuida=(px,t)=>{t=t||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,px,px,0,gl.RGBA,gl.UNSIGNED_BYTE,null);return t};
function novaFeina(fi,a,b,px,m){feina={fi,a,b,px,m,i:0,n:px>800?16:8,t:texBuida(px),ms:0}}
function deixaFeina(){if(feina){gl.deleteTexture(feina.t);feina=null}}
function pasFeina(ms=TEMPSF){const f=feina,t0=performance.now(),{fi,a,b,px,n,m}=f,h=px/n,e=(px-4)/m;if(!llT){llT=llenc(px,h);gT=llT.getContext('2d')}if(llT.width!=px||llT.height!=h){llT.width=px;llT.height=h}
 gl.activeTexture(gl.TEXTURE4);do{const y=f.i*h;gT.setTransform(e,0,0,e,2-a*m*e,2-b*m*e-y);if(!f.i)DT.clear();TT0={x:a*m,y:b*m,w:m,h:m};TI={x:a*m-3/e,y:b*m+(y-3)/e,w:m+6/e,h:(h+6)/e,i:f.i};FH=fi;POC=!fi&&px<PXT;pintaTerra(gT,{x:a*m,y:b*m,w:m,h:m});FH=0;POC=false;TI=null;
  gl.bindTexture(gl.TEXTURE_2D,f.t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,gl.RGBA,gl.UNSIGNED_BYTE,llT);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)}while(++f.i<n&&performance.now()-t0<ms);
 // Després de cada tira, descansa segons el que ha costat: com a molt, una quarta part del temps de cada imatge
 const tm=performance.now()-t0;espF=min(6,round(tm/4));f.ms+=tm;if(f.i<n)return false;
 feina=null;paramTex(f.t);if(fi){const k=a+b*8e3;if(TFI.has(k))gl.deleteTexture(TFI.get(k));else if(TFI.size>=MF){const q=TFI.keys().next().value;gl.deleteTexture(TFI.get(q));TFI.delete(q)}TFI.set(k,f.t);tF+=f.ms;if(++nF>=10){if(tF/nF>90&&FPX>512)FPX=FPX>768?768:FPX>640?640:512;tF=nF=0}}
 else{const k=a+b*4e3,c=TROS.get(k);if(c){gl.deleteTexture(c.t);TROS.delete(k)}else if(pesT()>=100){const q=TROS.keys().next().value;gl.deleteTexture(TROS.get(q).t);TROS.delete(q)}TROS.set(k,{t:f.t,p:px});if(px>600){tPX+=f.ms;if(++nPX>=6){if(tPX/nPX>60)PX2=512;tPX=nPX=0}}}return true}
// Jugant a l'ordinador, un tros que falta a la pantalla es pinta de seguida amb pocs píxels i les tires l'acaben: fer-lo sencer aturava el joc a tota velocitat
const PXP=128;let depressa=false,llP=null,gP=null;
function trosP(a,b,k){const c=TROS.get(k);if(c){TROS.delete(k);TROS.set(k,c);return c.t}if(!llP){llP=llenc(PXP,PXP);gP=llP.getContext('2d')}
 if(pesT()>=100){const q=TROS.keys().next().value;gl.deleteTexture(TROS.get(q).t);TROS.delete(q)}
 const s=(PXP-4)/TR;gP.setTransform(s,0,0,s,2-a*TR*s,2-b*TR*s);pintaTerra(gP,{x:a*TR,y:b*TR,w:TR,h:TR});const t=texCanvas(llP);TROS.set(k,{t,p:PXP});return t}
// pxN: píxels d'un tros nou segons el zoom. De lluny, amb menys ja n'hi ha prou i pintar-lo costa fins a quatre vegades menys. Els que ja hi són només es refan (mes) si es veurien borrosos
function tros(a,b,fi=0,mes=0){const k=a+b*4e3,px=fi?PX2:pxN;if(depressa)return trosP(a,b,k);if(feina&&!feina.fi&&feina.a==a&&feina.b==b&&!TROS.has(k)){while(!pasFeina(1e9));return TROS.get(k).t}let c=TROS.get(k);if(c){TROS.delete(k);TROS.set(k,c);if(c.p>=px||!fi&&!mes)return c.t}let t=c&&c.t;if(!t){const q=TROS.keys().next().value;if(pesT()>=100){t=TROS.get(q).t;TROS.delete(q)}}
 if(pint.width!=px)pint.width=pint.height=px;const s=(px-4)/TR;const t0=performance.now();gp.setTransform(s,0,0,s,2-a*TR*s,2-b*TR*s);POC=px<PXT;pintaTerra(gp,{x:a*TR,y:b*TR,w:TR,h:TR});POC=false;t=texCanvas(pint,t);TROS.set(k,{t,p:px});
 // Si pintar-los fins costa massa en aquest aparell, es deixa de fer
 if(px>600){const d=performance.now()-t0;tPX+=d;if(++nPX>=6){if(tPX/nPX>45)PX2=512;tPX=nPX=0}}return t}

// Detall alt, a peu: trossos de 128 unitats a 1024 px (8 px per unitat). Mentre no hi són, es veu el tros gros del mateix lloc
const TF=128,TFI=new Map();let MF=36,FPX=1024,tF=0,nF=0,llF=null,gF=null;
const buidaF=()=>{TFI.forEach(t=>gl.deleteTexture(t));TFI.clear()},buidaT=()=>{deixaFeina();TROS.forEach(c=>gl.deleteTexture(c.t));TROS.clear();buidaF()};
function fi1(a,b){const k=a+b*8e3;let t;if(TFI.size>=MF){const q=TFI.keys().next().value;t=TFI.get(q);TFI.delete(q)}if(!llF){llF=llenc(FPX,FPX);gF=llF.getContext('2d')}if(llF.width!=FPX)llF.width=llF.height=FPX;
 const t0=performance.now(),e=(FPX-4)/TF;FH=1;gF.setTransform(e,0,0,e,2-a*TF*e,2-b*TF*e);pintaTerra(gF,{x:a*TF,y:b*TF,w:TF,h:TF});FH=0;t=texCanvas(llF,t);TFI.set(k,t);
 // Si pintar-los costa massa en aquest aparell, van a la meitat de punts
 tF+=performance.now()-t0;if(++nF>=10){if(tF/nF>(30)&&FPX>512){FPX=512;buidaF()}tF=nF=0}}
const vistF=k=>{const t=TFI.get(k);if(t){TFI.delete(k);TFI.set(k,t)}return t};

/* ========== 5. Edificis i tanques ========== */
const altE=e=>e.rotul?e.z*1.12:e.alt?e.alt:e.gran?e.z+6:10+e.n*24;
function encongeix(P,d){const n=P.length;let ar=0;P.forEach((p,i)=>{const q=P[(i+1)%n];ar+=p[0]*q[1]-q[0]*p[1]});const s=ar>0?1:-1;const N=P.map((p,i)=>{const q=P[(i+1)%n],l=hypot(q[0]-p[0],q[1]-p[1])||1;return[-(q[1]-p[1])/l*s,(q[0]-p[0])/l*s]});
 return P.map((p,i)=>{const a=N[(i+n-1)%n],b=N[i],k=1+a[0]*b[0]+a[1]*b[1],f=k<.25?1/.25:1/k;return[p[0]+(a[0]+b[0])*d*f,p[1]+(a[1]+b[1])*d*f]})}
const valid=(P,Q)=>P.every((p,i)=>{const j=(i+1)%P.length;return(P[j][0]-p[0])*(Q[j][0]-Q[i][0])+(P[j][1]-p[1])*(Q[j][1]-Q[i][1])>-.01});
const nrm=(a,b,c)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=hypot(...n)||1;if(n[2]<0)n=n.map(x=>-x);return n.map(x=>x/l)};
const TENDALS=['#c8412f','#2f6f9e','#3f7d4f','#d99a2b','#7a4b8a','#e9e2d2'],ROBES=['#e8e4da','#c94f3d','#3f74b5','#e2b13c','#5b8f5a','#f4f4f0'];
// Detall alt: les plantes dels terrats no són boles, sinó mates amb fulles (es dibuixen a part, com les dels jardins)
let PLA=null;const planta=(p,x,y,z,s,h,c,a)=>PLA.push([p,x,y,z,s,h,c,a]);
const TD=[0,0];function edifMalla(M,e){const H=altE(e),r=llavor(e.ll+7),par=fosc(rgb(e.par),.9+r()*.16),n=e.rotul?max(1,e.n):e.n,P=e.pts,uo=e.ll%89,estil=e.gran?C.nau:n>=5?(r()<.6?C.modern:C.balco):[C.finestra,C.balco,C.antic,C.finestra,C.modern][floor(r()*5)];
 let lm=e.mur[0];for(const m of e.mur)if(m.l>lm.l)lm=m;const ra=atan2(lm.b[1]-lm.a[1],lm.b[0]-lm.a[0]),ax=[cos(ra),sin(ra)],uvT=(p,k)=>[(p[0]*ax[0]+p[1]*ax[1])/k%64,(-p[0]*ax[1]+p[1]*ax[0])/k%64];
 const sock=fosc(par,.82);let tend=0;// tendals: només en alguna botiga, com a molt un per edifici
 for(const m of e.mur){const{a,b,nx,ny,l}=m,N=[nx,ny,0],W=(z0,z1,l0,l1,u0,u1,v0,v1,c,la,al=255)=>{const p=t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)],A=p(l0),B=p(l1);M.q([[...A,z0],[...B,z0],[...B,z1],[...A,z1]],N,[[u0,v1],[u1,v1],[u1,v0],[u0,v0]],c,la,al)};
  const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;let veina=false;cerca(IE,{x:mx+nx*5-1,y:my+ny*5-1,w:2,h:2},q=>{if(q!=e&&altE(q)>H*.55&&dinsPol(q.pts,mx+nx*5,my+ny*5))veina=true});
  if(e.gar&&nx*cos(e.gar.n)+ny*sin(e.gar.n)<-.9&&l>e.gar.w+8&&hypot(mx-e.gar.x,my-e.gar.y)<e.gar.d+30){ // façana amb la porta del garatge: forat, llinda i marquesina
   const g=e.gar,px=g.x+cos(g.n)*g.d,py=g.y+sin(g.n)*g.d,t=((px-a[0])*(b[0]-a[0])+(py-a[1])*(b[1]-a[1]))/l/l,h=g.w/2/l,g0=28,Z=26,D=[-nx,-ny],R=[-ny,nx],q=(u,v,z)=>[px+D[0]*u+R[0]*v,py+D[1]*u+R[1]*v,z],fo=[64,62,58],pf=g.fons+26;
   W(g0,H,0,1,uo,uo+2,0,max(.4,n-1),par,n>1?estil:C.arrebossat);W(0,g0,0,t-h,0,.6,0,.5,sock,C.arrebossat);W(0,g0,t+h,1,0,.6,0,.5,sock,C.arrebossat);W(Z,g0,t-h,t+h,0,.6,0,.1,sock,C.arrebossat);
   for(const s of[-1,1])M.q([q(0,s*g.w/2,0),q(pf,s*g.w/2,0),q(pf,s*g.w/2,Z),q(0,s*g.w/2,Z)],[-R[0]*s,-R[1]*s,0],null,fo);M.q([q(pf,-g.w/2,0),q(pf,g.w/2,0),q(pf,g.w/2,Z),q(pf,-g.w/2,Z)],[nx,ny,0],null,fo);
   const A=atan2(ny,nx);M.capsa(px+nx*6,py+ny*6,29,e.casa?5:12,g.w+(e.casa?6:12),e.casa?5:2.4,A,rgb(e.casa?'#efece4':'#c4691f'));for(const s of[-1,1])M.capsa(...q(-1,s*(g.w/2+2),0),3,4,29,A,e.casa?par:rgb('#8f4c17'));continue}
  if(veina||l<14){W(0,H,0,1,0,l/90,0,H/90,fosc(par,.9),C.arrebossat);continue}
  if(e.gran){const nb=max(1,round(l/70));W(0,H,0,1,uo,uo+nb,0,1,par,C.nau);continue}
  const nb=max(1,round(l/31)),g0=n==1?H:28,v=l>24?K.viaProp(mx+nx*26,my+ny*26,91):null,carrer=v&&v.d<v.e.hw+44;
  if(n>1)W(g0,H,0,1,uo,uo+nb,0,n-1,par,estil);
  for(let i=0;i<nb;i++){const q=r(),la=!carrer?(q<.55?C.finestra:C.arrebossat):e.rotul?C.garatge:n==1?(q<.25?C.porta:C.finestra):q<.34?C.botiga:q<.55?C.porta:q<.7?C.garatge:C.finestra;W(0,g0,i/nb,(i+1)/nb,uo+i,uo+i+1,0,1,la==C.arrebossat?par:sock,la);
   const cx=lerp(a[0],b[0],(i+.5)/nb),cy=lerp(a[1],b[1],(i+.5)/nb),an=atan2(b[1]-a[1],b[0]-a[0]),w=l/nb;
   const td=la==C.botiga&&r()<.8,tc=td?r():0;if(td)TD[1]++;if(td&&!tend&&azar(e.ll%9973,3)<.12&&(!K.comerc||K.comerc(cx,cy)>.3)){tend=1;TD[0]++;const c1=rgb(TENDALS[floor(tc*6)]),c2=rgb('#f3eee2'),d=13;for(let k=0;k<5;k++){const f=t=>(t/5-.5)*w*.92,p=(t,o,z)=>[cx+cos(an)*f(t)+nx*o,cy+sin(an)*f(t)+ny*o,z];M.q([p(k,0,25),p(k+1,0,25),p(k+1,d,19),p(k,d,19)],[nx*.4,ny*.4,.9],null,k%2?c2:c1);M.q([p(k,d,19),p(k+1,d,19),p(k+1,d,16),p(k,d,16)],N,null,k%2?c2:c1)}}
   if(carrer&&n>1&&(estil==C.balco||estil==C.antic)&&n<8)for(let k=1;k<n;k++){const z=g0+(H-g0)*(k-1)/(n-1);if(nivell>1){const W2=w*.62,B=(u,v,z,a,b,h,c,l=MAT,q)=>M.capsa(cx+cos(an)*u+nx*v,cy+sin(an)*u+ny*v,z,a,b,h,an,c,l,0,1,q),fe=[58,62,68];B(0,3.8,z-1,W2+1,7.6,1.6,fosc(par,.92),MAT);B(0,3.5,z+.6,W2-.6,6.4,.12,[176,120,88],C.rajola,[186,132,98]);
     for(const h of[3.4,7.6])B(0,7.2,z+h,W2,.5,.5,fe);for(const q of[-1,1])for(const h of[3.4,7.6])B(q*W2/2,3.6,z+h,.5,7.2,.5,fe);const nb=round(W2/2.1);for(let i=0;i<=nb;i++)B((i/nb-.5)*W2,7.2,z+.6,.32,.32,7.2,fe);if(PLA&&azar(e.ll%977+k,i)<.45)planta('f_mata',cx+cos(an)*W2*.3+nx*4,cy+sin(an)*W2*.3+ny*4,z+1.6,2.7,4.4,[255,255,240],i)}
    else M.capsa(cx+nx*3.6,cy+ny*3.6,z,w*.62,7.2,8.5,an,[255,255,255],C.barana,0,1,fosc(par,.8))}}}
 // Teulada
 const teu=e.tj!=null?!!e.tj:K.TEULES.includes(e.sos);
 if(e.teula){const Q=encongeix(P,-2.5),k=p=>{const i=P.indexOf(p);return i<0?null:Q[i]},am=min(...e.mur.map(m=>m.l)),dz=lim(am*.26,9,30),c=fosc(rgb(e.sos),1.05+r()*.2),z0=H-1;
  for(const[,...q]of e.cares){const p=q.map((o,i)=>i<2?[...k(o),z0]:[...o,z0+dz]),N=nrm(p[0],p[1],p[2]),d=[p[1][0]-p[0][0],p[1][1]-p[0][1]],L=hypot(...d)||1,u=o=>{const t=((o[0]-p[0][0])*d[0]+(o[1]-p[0][1])*d[1])/L;return[t/31,-hypot(o[0]-p[0][0]-d[0]/L*t,o[1]-p[0][1]-d[1]/L*t,o[2]-p[0][2])/31]};q.length>3?M.q(p,N,p.map(u),c,C.teula,255):M.t(p,N,p.map(u),c,C.teula,255);M.q([p[0],p[1],[p[1][0],p[1][1],z0-3],[p[0][0],p[0][1],z0-3]],[N[0],N[1],0],null,fosc(c,.62))}
  const[a,b]=e.car,L=hypot(b[0]-a[0],b[1]-a[1]);if(L>4)M.capsa((a[0]+b[0])/2,(a[1]+b[1])/2,z0+dz-1.6,L+3,5,3,atan2(b[1]-a[1],b[0]-a[0]),fosc(c,.9),MAT,0,.6);
  if(r()<.75){const t=.2+r()*.6,w=(r()<.5?-1:1)*am*.16,x=lerp(a[0],b[0],t)-ax[1]*w,y=lerp(a[1],b[1],t)+ax[0]*w;M.capsa(x,y,z0+dz*.5,9,7,dz*.5+13,ra,fosc(par,.95),C.arrebossat,255);M.capsa(x,y,z0+dz+13,11,9,2.5,ra,fosc(c,.8))}
  if(r()<.3){const f=e.cares[0].slice(1),q=(s,t)=>{const A=[lerp(f[0][0],f[1][0],s),lerp(f[0][1],f[1][1],s)],B=[lerp(f[3][0],f[2][0],s),lerp(f[3][1],f[2][1],s)];return[lerp(A[0],B[0],t),lerp(A[1],B[1],t),z0+dz*t+1.6]},p=[q(.3,.25),q(.62,.25),q(.62,.75),q(.3,.75)];M.q(p,nrm(p[0],p[1],p[2]),[[0,0],[2,0],[2,1],[0,1]],[255,255,255],C.solar)}return}
 if(teu&&!e.gran&&!e.rotul){let d=0,Q=null;const A=encongeix(P,-2.5);for(const t of[60,46,36,28,20,14,9]){const q=encongeix(P,t);if(valid(P,q)&&q.every(o=>dinsPol(P,o[0],o[1]))){d=t;Q=q;break}}if(Q){const dz=min(30,d*.52),c=fosc(rgb(e.sos),1.05+r()*.2),z0=H-1;P.forEach((_,i)=>{const j=(i+1)%P.length,p=[[...A[i],z0],[...A[j],z0],[...Q[j],z0+dz],[...Q[i],z0+dz]],N=nrm(p[0],p[1],p[2]),dd=[p[1][0]-p[0][0],p[1][1]-p[0][1]],L=hypot(...dd)||1,u=o=>{const t=((o[0]-p[0][0])*dd[0]+(o[1]-p[0][1])*dd[1])/L;return[t/31,-hypot(o[0]-p[0][0]-dd[0]/L*t,o[1]-p[0][1]-dd[1]/L*t,o[2]-p[0][2])/31]};M.q(p,N,p.map(u),c,C.teula,255);M.q([p[0],p[1],[p[1][0],p[1][1],z0-3],[p[0][0],p[0][1],z0-3]],[N[0],N[1],0],null,fosc(c,.62))});
   for(const t of talla(Q))M.t(t.map(i=>[...Q[i],z0+dz]),[0,0,1],t.map(i=>uvT(Q[i],31)),fosc(c,.97),C.teula,255);const x=Q[0];M.capsa(lerp(x[0],e.cx,.3),lerp(x[1],e.cy,.3),z0+dz-3,10,8,15,ra,fosc(par,.95),C.arrebossat,255);return}}
 const I=encongeix(P,3.4),ok=valid(P,I),Zp=e.gran?4:7,bl=mescla(par,[255,250,240],.45),c=e.gran?fosc(rgb(e.sos),1.12):mescla(rgb(e.sos),[205,190,170],r()*.55),la=e.gran?C.xapa:e.rotul?C.grava:r()<.62?C.rajola:C.grava;
 for(const t of talla(P))M.t(t.map(i=>[...P[i],H]),[0,0,1],t.map(i=>uvT(P[i],e.gran?110:62)),c,la,255);
 if(ok)P.forEach((p,i)=>{const j=(i+1)%P.length,m=e.mur[i],a=P[i],b=P[j],q=I[i],s=I[j];M.q([[...a,H],[...b,H],[...b,H+Zp],[...a,H+Zp]],[m.nx,m.ny,0],null,bl);{const L=hypot(b[0]-a[0],b[1]-a[1])||1,n=o=>((o[0]-a[0])*(b[0]-a[0])+(o[1]-a[1])*(b[1]-a[1]))/L/44;M.q([[...a,H+Zp],[...b,H+Zp],[...s,H+Zp],[...q,H+Zp]],[0,0,1],[[0,0],[n(b),0],[n(s),1],[n(q),1]],bl,C.pedra,255)}M.q([[...q,H],[...s,H],[...s,H+Zp],[...q,H+Zp]],[-m.nx,-m.ny,0],null,fosc(bl,.9))});
 // El que hi ha als terrats
 const ocu=[],lloc=(w,d)=>{for(let k=0;k<14;k++){const x=e.x+r()*e.w,y=e.y+r()*e.h,R=hypot(w,d)/2+3;if(ocu.some(o=>hypot(o[0]-x,o[1]-y)<o[2]+R))continue;if([[-1,-1],[1,-1],[1,1],[-1,1]].every(([u,v])=>{const p=u*(w/2+7),q=v*(d/2+7);return dinsPol(P,x+p*ax[0]-q*ax[1],y+p*ax[1]+q*ax[0])})){ocu.push([x,y,R]);return[x,y]}}return null},T=(x,y,u,v)=>[x+u*ax[0]-v*ax[1],y+u*ax[1]+v*ax[0]];
 if(e.rotul){for(let i=0;i<3;i++){const p=lloc(12,10);if(p&&hypot(p[0]-e.cx,p[1]-e.cy)>70)aire(M,p[0],p[1],H,ra)}return}
 if(e.gran){for(let i=0;i<min(10,e.area/16000);i++){const p=lloc(60,16);if(p){M.capsa(p[0],p[1],H,60,14,5,ra,[255,255,255],C.vidriera,0,.9)}}for(let i=0;i<min(8,e.area/20000);i++){const p=lloc(20,16);if(p)aire(M,p[0],p[1],H,ra,1.7)}return}
 if(e.area>3800||n>3){const p=lloc(30,22);if(p){M.capsa(p[0],p[1],H,30,22,21,ra,par,C.arrebossat,255);M.capsa(p[0],p[1],H+21,34,26,2,ra,bl);M.capsa(p[0],p[1],H+22.6,31,23,.5,ra,fosc(c,1.04),la,255);const q=T(p[0],p[1],0,11.3);M.capsa(q[0],q[1],H,10,1,16,ra,rgb('#6b4a30'));if(r()<.6){const t=T(p[0],p[1],10,-7);M.tub(t[0],t[1],H+23,26,.6,.4,[70,74,80]);for(const h of[16,20,24])M.capsa(t[0],t[1],H+23+h,14-h*.3,.7,.7,ra+.4,[90,94,100])}}}
 const m=min(9,floor(e.area/2300)+1);for(let i=0;i<m;i++){const q=r();if(q<.26){const p=lloc(13,10);if(p)aire(M,p[0],p[1],H,ra)}
  else if(q<.42){const p=lloc(44,24);if(p)for(const o of[-6.5,6.5]){const a=T(p[0],p[1],-21,o-5),b=T(p[0],p[1],21,o-5),s=T(p[0],p[1],21,o+4),t=T(p[0],p[1],-21,o+4),f=[[...a,H+7],[...b,H+7],[...s,H+2],[...t,H+2]];M.q(f,nrm(f[0],f[1],f[2]),[[0,0],[3,0],[3,1],[0,1]],[255,255,255],C.solar);M.q([[...a,H],[...b,H],[...b,H+7],[...a,H+7]],[ax[1],-ax[0],0],null,[150,155,160])}}
  else if(q<.52){const p=lloc(14,14);if(p){M.tub(p[0],p[1],H+2,13,6.5,6.5,[238,240,240],MAT,0,12);M.tub(p[0],p[1],H+15,2,6.5,2,[220,224,226],MAT,0,12)}}
  else if(q<.68){const p=lloc(46,14);if(p){for(const s of[-22,22]){const a=T(p[0],p[1],s,0);M.tub(a[0],a[1],H,17,.7,.7,[120,124,128],MAT,0,5)}for(let k=0;k<6;k++)if(r()<.8){const a=T(p[0],p[1],-18+k*7,-.4),b=T(p[0],p[1],-13+k*7,-.4),s=T(p[0],p[1],-13+k*7,4),t=T(p[0],p[1],-18+k*7,4),h=H+16,c=rgb(ROBES[floor(r()*6)]);M.q([[...a,h],[...b,h],[...s,h-9],[...t,h-9]],[0,0,1],null,c)}}}
  else if(q<.82){const p=lloc(36,28);if(p){for(const[u,v]of[[-16,-12],[16,-12],[16,12],[-16,12]]){const a=T(p[0],p[1],u,v);M.capsa(a[0],a[1],H,1.8,1.8,17,ra,[122,86,54])}for(let k=0;k<8;k++){const a=T(p[0],p[1],-16+k*4.6,0);M.capsa(a[0],a[1],H+17,1.8,29,1.6,ra,[150,108,70])}if(r()<.6)for(let k=0;k<7;k++){const a=T(p[0],p[1],(r()-.5)*30,(r()-.5)*24);if(PLA){const h=r();planta('f_mata',a[0],a[1],H+17,6+h*3,4,[255,255,240],h*6);if(h<.6)planta('f_flor',a[0],a[1],H+17.5,6,4.4,[232,96,168],h*7);continue}M.bola(a[0],a[1],H+19,5,5,3,mescla([108,138,72],[196,84,132],r()<.25?1:r()*.2),C.tanca,255,8,3,0)}}}
  else{const p=lloc(20,20);if(p){const c=rgb(TENDALS[floor(r()*6)]);M.tub(p[0],p[1],H,17,.6,.6,[230,230,226],MAT,0,5);M.tub(p[0],p[1],H+13,6,12,.5,c,MAT,0,10);for(const[u,v]of[[-9,3],[8,-6]]){const a=T(p[0],p[1],u,v);M.capsa(a[0],a[1],H,5,5,6,ra,[236,232,222])}}}}
 if(r()<.6)for(let k=0;k<5;k++){const p=lloc(4,4);if(p)M.det(()=>{M.tub(p[0],p[1],H,4,2,2.8,[176,92,58],MAT,0,7);if(PLA){const h=r();planta('f_mata',p[0],p[1],H+3.4,3.7+h*1.6,5+h*3,fosc([255,255,236],.86+h*.3),h*6);if(h<.4)planta('f_flor',p[0],p[1],H+4,3.4,5.5,[[236,92,110],[250,214,90],[214,120,214],[255,250,240]][floor(h*10)],h*9)}else for(let j=0;j<2;j++)M.bola(p[0]+cos(j*2.1+k)*1.8,p[1]+sin(j*2.1+k)*1.8,H+6+j*.9,3.1,3.1,3.2,[[112,142,74],[134,158,88]][j],C.tanca,255,6,2,-.1)})}}
function aire(M,x,y,z,r,k=1){M.capsa(x,y,z,13*k,10*k,8*k,r,[214,218,218]);M.det(()=>{M.tub(x,y,z+8*k,.6,3.9*k,3.9*k,[58,64,70],MAT,0,10);M.capsa(x,y,z+8.6*k,7*k,1*k,.3,r+.6,[150,156,160]);M.capsa(x,y,z+8.6*k,7*k,1*k,.3,r-.9,[150,156,160])})}
function mur(M,a,b,w,h,c,l,s,al=255,z0=0){const L=hypot(b[0]-a[0],b[1]-a[1]);if(L<1)return;const t=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[-t[1],t[0]],e=w*.45,P=(u,v,z)=>[a[0]+t[0]*u+n[0]*v,a[1]+t[1]*u+n[1]*v,z];for(const k of[-1,1])M.q([P(-e,k*w/2,z0),P(L+e,k*w/2,z0),P(L+e,k*w/2,h),P(-e,k*w/2,h)],[n[0]*k,n[1]*k,0],[[0,h/s],[L/s,h/s],[L/s,0],[0,0]],c,l,al);for(const[u,k]of[[-e,-1],[L+e,1]])M.q([P(u,-w/2,z0),P(u,w/2,z0),P(u,w/2,h),P(u,-w/2,h)],[t[0]*k,t[1]*k,0],[[0,h/s],[w/s,h/s],[w/s,0],[0,0]],c,l,al);M.q([P(-e,-w/2,h),P(L+e,-w/2,h),P(L+e,w/2,h),P(-e,w/2,h)],[0,0,1],[[0,0],[L/s,0],[L/s,w/s],[0,w/s]],c,l,al)}
// Quadrícula d'edificis i murs: la malla de cada quadre es fa el primer cop que s'hi passa a prop
const QM=512,CEL=new Map(),celAt=(x,y)=>{const k=floor(x/QM)+floor(y/QM)*100;let c=CEL.get(k);if(!c)CEL.set(k,c={e:[],s:[],b:[1e9,1e9,-1e9,-1e9],m:null});return c},eix=(c,x,y)=>{c.b[0]=min(c.b[0],x);c.b[1]=min(c.b[1],y);c.b[2]=max(c.b[2],x);c.b[3]=max(c.b[3],y)},ESP=[],
 // Els edificis que surten força del seu quadre van a part: buscats pel quadre del centre, de prop no es dibuixaven i quedaven com un mur invisible
 GROS=[],celE=e=>{if(e.w<400&&e.h<400)return celAt(e.cx,e.cy);const k='g'+[e.cx,e.cy];let c=CEL.get(k);if(!c){CEL.set(k,c={e:[],s:[],b:[1e9,1e9,-1e9,-1e9],m:null});GROS.push(c)}return c};
for(const e of K.EDIF){if(e.club)continue;/* el dibuixa pati.js */if(e.rotul||e.meva){ESP.push({e,k:''});continue}const c=celE(e);c.e.push(e);eix(c,e.x,e.y);eix(c,e.x+e.w,e.y+e.h)}
const segC=(a,b,t)=>{const n=max(1,ceil(hypot(b[0]-a[0],b[1]-a[1])/(K.graella?120:420)));for(let i=0;i<n;i++){const p=[lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)],q=[lerp(a[0],b[0],(i+1)/n),lerp(a[1],b[1],(i+1)/n)],c=celAt((p[0]+q[0])/2,(p[1]+q[1])/2);c.s.push([p,q,t]);eix(c,...p);eix(c,...q)}};
if(MURP)MURP.forEach((z,i)=>{if(z.ba)return;const t=azar(i,3);z.pts.forEach((a,j)=>j&&segC(z.pts[j-1],a,t))});else TANCA.forEach((z,i)=>{const t=azar(i,3);for(const r of z.p)r.forEach((a,j)=>segC(a,r[(j+1)%r.length],t))});
// Ponts de l'autopista: cada peça va al seu quadre
if(PONT){const posa=(k,q,n)=>{let x=0,y=0;for(let i=0;i<n;i++){x+=q[i*3]/n;y+=q[i*3+1]/n}const c=celAt(x,y);(c.p||=[]).push([k,q]);for(let i=0;i<n;i++)eix(c,q[i*3],q[i*3+1])};
 for(const k of['ter','cob'])for(const q of PONT[k])posa(k,q,3);for(const q of PONT.tau)posa('tau',q,4);for(const k of['par','bar','lin'])for(const q of PONT[k])posa(k,q,2);
 for(const q of PONT.est)posa('est',[q[0],q[1],q[4],q[2],q[3],q[4]],2);for(const q of PONT.cor)for(let i=0;i<q.length-3;i+=2)posa('cor',[q[i],q[i+1],0,q[i+2],q[i+3],0],2)}
for(const m of K.PASSATGE?.murs||[])m.pts.forEach((a,j)=>j&&segC(m.pts[j-1],a,m.t));
for(const[l,t]of[[PONT?[]:K.AUTO,2],[K.TREN,3]])for(const r of l)r.forEach((a,j)=>segC(a,r[(j+1)%r.length],t));for(const r of RAM)r.forEach((a,j)=>j&&segC(r[j-1],a,4));
if(PONT)for(const q of PONT.tan){let x=q[0],y=q[1];for(let i=2;i<q.length;i+=2){const a=[x,y];segC(a,[x+=q[i],y+=q[i+1]],2)}}
const MURS=['#d9cdb4','#c9b797','#e8dfcd','#b9a88c'].map(rgb);
// Peces dels ponts: 'ter' fons de la trinxera, 'tau' tauler, 'par' mur de la trinxera, 'cor' cara del pont del carrer, 'est' estrep, 'bar' vora del tauler amb barana, 'lin' línia pintada
const ASF=[90,90,93],FORM=[186,182,172],CANT=[214,210,200];
function pecaPont(M,k,q){const P=i=>[q[i*3],q[i*3+1],q[i*3+2]],uv=p=>[p[0]/64%64,p[1]/64%64];
 if(k=='cob'){M.t([P(0),P(1),P(2)],[0,0,1],null,FORM);return}
 if(k=='ter'){const p=[P(0),P(1),P(2)];M.t(p,[0,0,1],p.map(uv),q[9]?[40,42,48]:ASF,C.grava,255);return}
 if(k=='tau'){const p=[P(0),P(1),P(2),P(3)];M.q(p,[0,0,1],p.map(uv),ASF,C.grava,255);return}
 const a=P(0),b=P(1),L=hypot(b[0]-a[0],b[1]-a[1]);if(L<.4)return;const t=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[-t[1],t[0]],o=(p,v,z)=>[p[0]+n[0]*v,p[1]+n[1]*v,z],
  W=(v,a0,b0,a1,b1,s,c,la=C.arrebossat)=>M.q([o(a,v,a0),o(b,v,b0),o(b,v,b1),o(a,v,a1)],[n[0]*s,n[1]*s,0],[[0,0],[L/60,0],[L/60,.7],[0,.7]],c,la,255),
  H=(v,w,za,zb,c)=>M.q([o(a,v,za),o(b,v,zb),o(b,w,zb),o(a,w,za)],[0,0,1],null,c);
 if(k=='lin'){const r=a[2]<-1||b[2]<-1?[176,174,166]:[233,229,218];H(-1.8,1.8,a[2]+.7,b[2]+.7,r)}
 else if(k=='par')for(const s of[-1,1])W(0,a[2],b[2],0,0,s,FORM);
 else if(k=='cor'){for(const s of[-1,1])W(0,-9,-9,0,0,s,CANT);for(const s of[-2.6,2.6])W(s,0,0,11,11,Math.sign(s),CANT);H(-3.4,3.4,11,11,[232,229,220])}
 else if(k=='est')for(const s of[-1,1])W(0,0,0,a[2],b[2],s,fosc(FORM,.86));
 else{const f=q[6],z0=f?a[2]-8:0,z1=f?b[2]-8:0,A=a[2]+7,B=b[2]+7;for(const s of[-3,3])W(s,z0,z1,A,B,Math.sign(s),CANT);H(-3.8,3.8,A,B,[232,229,220]);if(max(a[2],b[2])>8){for(const s of[-.8,.8])W(s,A+3.4,B+3.4,A+5,B+5,Math.sign(s),[150,158,166],LLUENT);H(-1,1,A+5,B+5,[178,186,194]);M.capsa(a[0],a[1],A,1.6,1.6,5,atan2(t[1],t[0]),[140,148,156],LLUENT)}}}
// ms: temps màxim d'aquesta passada. Torna true quan la malla ja és feta; si no, continua el proper cop on ho havia deixat
function fesCel(c,ms=1e9){const t0=performance.now();if(!c.w){c.w={M:new Malla(4096),i:0,j:0};c.pl=nivell>1?[]:null}const W=c.w,M=W.M;while(W.i<c.e.length){const e=c.e[W.i++];if(W.i>1&&performance.now()-t0>ms){W.i--;return false}const n0=M.n,k0=c.pl?c.pl.length:0;PLA=c.pl;edifMalla(M,e);PLA=null;anivella(M,n0,e);if(REL.k&&c.pl)for(let i=k0;i<c.pl.length;i++){const q=c.pl[i];q[3]+=nivEd(e)-alt(q[1],q[2])}}while(W.j<c.s.length){if(!(W.j&15)&&W.j&&performance.now()-t0>ms&&!W.p){W.p=1;return false}W.p=0;const[a,b,t]=c.s[W.j++];if(t==2){mur(M,a,b,4,9,[196,200,202],LLUENT,40,0,4)}else if(t==3){mur(M,a,b,3.4,11,[150,146,138],C.arrebossat,60)}else if(t==5){mur(M,a,b,6,9,[246,243,236],C.arrebossat,60);mur(M,a,b,3.6,10,[176,84,58],MAT,60,0,9)}else if(t==6){mur(M,a,b,4.5,8,[84,120,52],C.tanca,34)}else if(t==7){mur(M,a,b,6,20,[186,160,126],C.pedra,26);mur(M,a,b,7.4,21.4,[206,188,158],C.pedra,60,255,20)}
  // barana: ampit blanc baix amb passamà de ferro
  else if(t==8){const L=hypot(b[0]-a[0],b[1]-a[1]),r=atan2(b[1]-a[1],b[0]-a[0]),f=[74,80,86];mur(M,a,b,2.4,4,[236,231,220],C.arrebossat,60);M.capsa((a[0]+b[0])/2,(a[1]+b[1])/2,10.4,L,1.1,.9,r,f);for(let u=0;u<=L;u+=11)M.capsa(lerp(a[0],b[0],u/L),lerp(a[1],b[1],u/L),4,.7,.7,6.6,r,f)}
  // bardissa que fa arc per sobre de l'escala
  else if(t==9){const v=[84,122,54],p=u=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)];mur(M,p(-.02),p(.05),9,30,v,C.tanca,34);mur(M,p(.95),p(1.02),9,30,v,C.tanca,34);mur(M,p(.05),p(.95),8.5,30,v,C.tanca,34,255,24);mur(M,p(.05),p(.2),8.5,25,v,C.tanca,34,255,20);mur(M,p(.8),p(.95),8.5,25,v,C.tanca,34,255,20)}
  else if(t==4){mur(M,a,b,5,17,[168,162,150],C.arrebossat,60);mur(M,a,b,7,19,[196,190,178],C.pedra,60,255,17)}
  else if(t<.42)mur(M,a,b,9,15,mescla([88,122,54],[118,140,70],t*2.3),C.tanca,34);else if(t<.72){mur(M,a,b,5,9,MURS[floor(t*97)%4],C.arrebossat,60);mur(M,a,b,6,10.4,fosc(MURS[floor(t*97)%4],1.1),C.pedra,60,255,9)}else{mur(M,a,b,5,6.5,MURS[floor(t*97)%4],C.arrebossat,60);mur(M,a,b,6.5,14,[82,116,52],C.tanca,34,255,6.5)}}
 if(c.p)for(const[k,q]of c.p)pecaPont(M,k,q);
 c.m=M.n?M.puja():{n:0};c.w=null;return true}

/* ========== 6. Plantilles: arbres, fanals, persones, barques… ========== */
const ZBOCA=13.4;// alçada de la boca de la protagonista
const RT=llavor(2024),PL={};const nova=(n,f)=>{const M=new Malla(1024);f(M);const p=M.puja();PL[n]=p;p.nom=n;p.fulla=n.startsWith('f_');p.d=new Float32Array(12*32);p.k=0;p.ib=gl.createBuffer();lliga(p);return p};
function lliga(p){gl.bindVertexArray(p.va);gl.bindBuffer(gl.ARRAY_BUFFER,p.ib);for(let i=0;i<3;i++){gl.enableVertexAttribArray(5+i);gl.vertexAttribPointer(5+i,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(5+i,1)}}
const inst=(p,x,y,z,r,sx,sy,sz,c,s=0)=>{if(p.k*12+12>p.d.length){const d=new Float32Array(p.d.length*2);d.set(p.d);p.d=d}const o=p.k++*12,d=p.d;d[o]=x;d[o+1]=y;d[o+2]=z;d[o+3]=r;d[o+4]=sx;d[o+5]=sy;d[o+6]=sz;d[o+7]=s;d[o+8]=c?c[0]/255:1;d[o+9]=c?c[1]/255:1;d[o+10]=c?c[2]/255:1;d[o+11]=1};
// Capçada: cartes amb fulles damunt d'un el·lipsoide, amb la normal cap enfora
const cartes=(M,n,cx,cy,cz,rx,ry,rz,s,l,cols,z0=-.35)=>{for(let i=0;i<n;i++){const z=lerp(z0,1,(i+.5)/n),a=i*2.39996+RT()*.5,q=sqrt(1-z*z),N=[cos(a)*q,sin(a)*q,z],k=.72+RT()*.34,o=[cx+N[0]*rx*k,cy+N[1]*ry*k,cz+N[2]*rz*k],t=RT()*2*PI,il=N[2]*.7+.55,D=[cos(t),sin(t),-N[0]*.7*cos(t)-N[1]*.7*sin(t)],E=[-sin(t),cos(t),N[0]*.7*sin(t)-N[1]*.7*cos(t)],w=s*(.8+RT()*.45),c=fosc(cols[floor(RT()*cols.length)],.72+.42*lim(il,0,1));const p=(u,v)=>[o[0]+(D[0]*u+E[0]*v)*w,o[1]+(D[1]*u+E[1]*v)*w,o[2]+(D[2]*u+E[2]*v)*w],nn=[N[0]*.8,N[1]*.8,max(.25,N[2]+.35)],L=hypot(...nn);M.q([p(-1,-1),p(1,-1),p(1,1),p(-1,1)],nn.map(v=>v/L),[[0,0],[1,0],[1,1],[0,1]],c,l,255)}};
const TRONC=[104,82,58];
// Els arbres fan radi 1 i alçada 1: s'escalen en posar-los
const AR=[[(M)=>{cartes(M,46,0,0,.72,.86,.86,.30,.40,C.fulla,[[92,122,54],[106,134,62],[80,112,50],[118,140,70]]);cartes(M,16,.18,-.12,.86,.5,.5,.2,.32,C.fulla,[[126,148,76],[112,138,64]],.1)},M=>{M.tub(0,0,0,.7,.10,.07,TRONC,MAT,0,7);M.bola(0,0,.70,.70,.70,.24,[52,74,32],MAT,0,10,5)}],
 [M=>{for(const[x,y,r]of[[0,0,.62],[.42,.22,.42],[-.36,.34,.42],[-.2,-.44,.42],[.36,-.36,.38]])cartes(M,16,x,y,.80+RT()*.08,r,r,.12,.30,C.agulla,[[76,108,52],[90,118,58],[66,98,48]],-.05)},M=>{M.tub(0,0,0,.76,.08,.06,[126,88,62],MAT,0,7);for(const[x,y]of[[.42,.22],[-.36,.34],[-.2,-.44],[.36,-.36]])M.tub(0,0,.5,.28,.04,.03,[126,88,62],MAT,0,5,x*.8,y*.8);M.bola(0,0,.80,.68,.68,.09,[44,64,30],MAT,0,10,4)}],
 [M=>{for(const[x,y,r]of[[.25,0,.56],[-.32,.24,.5],[-.12,-.38,.5]])cartes(M,17,x,y,.66+RT()*.1,r,r,.24,.33,C.agulla,[[122,136,100],[136,148,112],[106,124,88]],-.2)},M=>{M.tub(0,0,0,.6,.13,.08,[118,106,90],MAT,0,7);M.bola(0,0,.62,.62,.62,.2,[66,80,52],MAT,0,9,4)}],
 [M=>{for(let i=0;i<13;i++){const a=i/13*2*PI+RT()*.2,l=.92+RT()*.16,c=mescla([96,126,54],[134,150,78],RT()),h=.02+(i%3)*.035,pt=t=>[cos(a)*l*t,sin(a)*l*t,.92+h+.13*sin(t*2.1)-.30*t*t*t],w=.21;for(let k=0;k<5;k++){const t=k/5,u=(k+1)/5,A=pt(t),B=pt(u),n=[-sin(a)*w,cos(a)*w],sl=(B[2]-A[2])/(l/5),N=[-cos(a)*sl,-sin(a)*sl,1],q=hypot(...N);for(const s of[-1,1])M.q([A,B,[B[0]+n[0]*s,B[1]+n[1]*s,B[2]-.045],[A[0]+n[0]*s,A[1]+n[1]*s,A[2]-.045]],[N[0]/q+n[0]*s*1.4,N[1]/q+n[1]*s*1.4,N[2]/q],[[t,.5],[u,.5],[u,.5+.5*s],[t,.5+.5*s]],fosc(c,.84+.3*t),C.palma,255)}}},M=>{for(let k=0;k<6;k++)M.tub(k*.012,0,k*.155,.16,.075,.06,fosc([134,108,78],k%2?.86:1.05),MAT,0,8,.012);M.bola(.07,0,.93,.09,.09,.05,[150,118,60],MAT,0,7,4)}],
 [M=>cartes(M,40,0,0,.5,.92,.92,.5,.42,C.agulla,[[78,108,52],[92,122,58],[68,98,48]],-.6),M=>{M.tub(0,0,0,.2,.1,.1,TRONC);M.bola(0,0,.48,.7,.7,.42,[40,58,28],MAT,0,8,6)}]];
AR.forEach(([f,t],i)=>{nova('f_arbre'+i,f);nova('arbre'+i,t)});
nova('fanal',M=>{M.tub(0,0,0,4,2.4,1.8,[52,58,64],MAT,0,8);M.tub(0,0,4,58,1.5,1.1,[62,68,75],MAT,0,7);M.capsa(8,0,61,17,1.5,1.5,0,[62,68,75]);M.capsa(18,0,60,12,5,2.6,0,[78,84,92],MAT,0,.8);M.capsa(18,0,59.2,9,3.6,.8,0,[255,226,160],FAR)});
nova('bola',M=>M.bola(0,0,0,1,1,1,[255,255,255],MAT,255,10,7));nova('caixa',M=>M.capsa(0,0,0,1,1,1,0,[255,255,255],MAT,255));nova('llumet',M=>M.capsa(0,0,0,1,1,1,0,[255,255,255],FAR,255));
nova('para',M=>{M.tub(0,0,0,20,.7,.7,[240,238,230],MAT,0,5);for(let i=0;i<16;i++){const a=i/16*2*PI,b=(i+1)/16*2*PI,c=(a+b)/2,q=i%2?[250,247,238]:[255,255,255],u=i%2?0:255,p=[[0,0,23],[cos(a)*15,sin(a)*15,17],[cos(b)*15,sin(b)*15,17]];M.t(p,nrm(...p),null,q,MAT,u);const e=[p[1],p[2],[cos(c)*15.6,sin(c)*15.6,15.2]];M.t(e,[cos(c)*.8,sin(c)*.8,.6],null,fosc(q,.9),MAT,u)}M.tub(0,0,22.6,1.4,.8,.3,[240,238,230],MAT,0,6);M.capsa(17,6,0,20,9,.7,.4,[255,255,255],MAT,255);M.capsa(-4,19,0,20,9,.7,.2,[244,240,226],MAT,0)});
// Caixer automàtic encastat a la façana: mira cap a +x
// Parada de bus: pal amb la placa (a l'origen) i marquesina oberta cap al carrer (+x), al llarg de y
nova('parada_bus',M=>{const v=[209,32,47],g=[70,76,84];M.tub(0,0,0,27,.7,.7,g,MAT,0,6);M.capsa(0,0,21,1.2,9,8,0,v,LLUENT);M.capsa(.7,0,23,.4,6,3.500,0,[245,246,247],LLUENT);M.capsa(0,0,9,1,5,7,0,[235,238,240],LLUENT)});
nova('marquesina',M=>{const g=[70,76,84];for(const y of[-14,14])M.capsa(-5,y,0,1.2,1.2,23,0,g);M.capsa(-5.2,0,4,.5,27,17,0,[150,190,200],VIDRE);M.capsa(0,0,23,13,32,1.4,0,[209,32,47],LLUENT);M.capsa(0,0,24.4,11,30,.3,0,[232,236,238],LLUENT);M.capsa(-3,0,5,4,20,1,0,[150,108,66]);for(const y of[-8,8])M.capsa(-3,y,0,2,1,5,0,g)});
nova('caixer',M=>{M.capsa(0,0,0,5,11,20,0,[18,115,90],LLUENT);M.capsa(2.6,0,9,.6,8,6,0,[150,215,235],LLUENT);M.capsa(3,0,6.500,2,8,1,0,[205,210,212]);M.capsa(2.6,0,3.500,.6,6,1.500,0,[30,34,38]);M.capsa(2.6,0,16.500,.8,11,3,0,[240,244,242],LLUENT)});
// El mur del Casino: un tros de 24 unitats de llarg amb una pilastra, i la runa que en queda quan cau
nova('murc',M=>{const c=[222,206,176];mur(M,[-12,0],[12,0],6,34,c,C.arrebossat,60);mur(M,[-12,0],[12,0],7.4,5,[176,160,134],C.pedra,60);mur(M,[-12,0],[12,0],8.6,2.6,[190,178,156],C.pedra,60,255,34);M.capsa(0,0,0,5,8.4,34,0,[206,190,160],C.arrebossat,255);M.capsa(0,0,36.6,6.6,9.6,2,0,[196,184,162])});
// La paret del graffiti: segueix la corba i s'inclina enrere perquè el dibuix es vegi també des de dalt. Coordenades respecte del seu centre
const fesGraf=o=>nova('graf',M=>{const h=o.h,t=22,l=o.P,N=l.length-1,c=[186,178,160],A=(q,d,z)=>[q.x-o.x-q.nx*d,q.y-o.y-q.ny*d,z],m=hypot(h,t),n=q=>[q.nx*h/m,q.ny*h/m,t/m];
 for(let i=0;i<N;i++){const p=l[i],q=l[i+1],k=i<N/2?0:1,u=i/N*2-k,v=(i+1)/N*2-k,F=(d0,z0,d1,z1,e,co,la,tx)=>M.q([A(p,d0,z0),A(q,d0,z0),A(q,d1,z1),A(p,d1,z1)],e,tx||[[i/4,1],[i/4+.25,1],[i/4+.25,0],[i/4,0]],co,la);
  F(0,0,t,h,[n(p),n(q),n(q),n(p)],[255,255,255],C.graf+k,[[max(.004,u),.995],[min(.996,v),.995],[min(.996,v),.005],[max(.004,u),.005]]);
  F(t-1,h,t-1,h+2,[p.nx,p.ny,0],[206,198,180],C.pedra);F(t-1,h+2,t+7,h+2,[0,0,1],[206,198,180],C.pedra);F(t+7,h+2,t+7,0,[-p.nx,-p.ny,0],c,C.arrebossat)}
 // Pilar blau del començament
 const p=l[0],a=atan2(p.ny,p.nx);M.capsa(p.x-o.x-p.nx*12-p.ny*5.6,p.y-o.y-p.ny*12+p.nx*5.6,0,24,11,h+9,a,[142,168,226],C.pedra);const z=l[N];M.t([A(z,0,0),A(z,t,0),A(z,t,h)],[-z.ny,z.nx,0],null,c)});
// Parada d'esprais de la botiga de pintura: prestatge amb pots de colors
nova('esprais',M=>{M.capsa(0,0,0,9,20,7,0,[92,70,48]);M.capsa(-3,0,7,3,20,6,0,[104,80,56]);const K=[[214,44,38],[242,181,29],[31,143,69],[28,28,30],[40,110,190],[240,240,236]];for(let i=0;i<6;i++)for(const[x,z]of[[2,7],[-3,13]]){const y=-7.5+i*3,c=K[(i+(x>0?0:2))%6];M.tub(x,y,z,3.6,1.05,1.05,c,LLUENT,0,8);M.tub(x,y,z+3.6,.9,.6,.5,[226,228,230],MAT,0,6)}});
nova('runa',M=>{const r=llavor(77),K=[[222,206,176],[196,178,148],[168,92,62],[182,108,76],[150,144,134],[206,192,166]];M.bola(0,0,-.6,13.5,9,3.2,[164,150,128],MAT,0,12,4,0);for(let i=0;i<34;i++){const x=(r()-.5)*27,y=(r()+r()-1)*13,h=1.4+r()*3.4,z=max(0,3*(1-abs(y)/9));M.capsa(x,y,z*r(),2.4+r()*5.5,2+r()*3.6,h,r()*3.1,K[floor(r()*6)],MAT,0,.72+r()*.28)}for(let i=0;i<3;i++)M.tub((r()-.5)*20,(r()-.5)*10,2,6+r()*4,.35,.35,[96,70,54],MAT,0,5,(r()-.5)*7,(r()-.5)*7)});
nova('bossa',M=>{const c=[52,44,40];M.capsa(0,0,-6.4,8.4,3.6,4.2,0,c,MAT,0,.86);for(const x of[-2.7,2.7])M.capsa(x,0,-6.5,.7,3.8,4.4,0,[196,150,84],MAT,0,.86);M.capsa(0,0,-2.3,6.6,.5,.3,0,[205,205,200]);for(const y of[-.7,.7]){for(const x of[-2,2])M.capsa(x,y,-2.4,.5,.4,2.2,0,[196,150,84]);M.capsa(0,y,-.4,4.5,.5,.5,0,[196,150,84])}});
// Garrafa de benzina: penja de la mà, i de cap per avall quan s'aboca
nova('garrafa',M=>{const V=[204,38,30],F=[150,24,20];M.capsa(0,0,-7.6,6.6,3.4,6,0,V,LLUENT,0,.97);for(const y of[-1.75,1.75])M.capsa(0,y,-6.3,4.4,.3,3.2,0,F,LLUENT);M.capsa(-.6,0,-1.7,3.4,1.1,.5,0,F);for(const x of[-2.1,.9])M.capsa(x,0,-1.7,.6,1.1,1.6,0,F);M.capsa(-.6,0,-.4,3.6,1.1,.6,0,F);M.tub(2.5,0,-1.7,1.7,.8,.6,[236,190,40],LLUENT,0,8)});
nova('cigarreta',M=>{M.capsa(.3,0,-.25,.9,.42,.42,0,[214,150,84]);M.capsa(1.5,0,-.25,1.6,.42,.42,0,[250,249,244],LLUENT);M.capsa(2.4,0,-.27,.35,.46,.46,0,[255,104,30],FAR)});
// Els diners que queden a terra en morir: bitllets escampats i la cartera oberta
nova('diners',M=>{const C=[[92,168,112],[226,146,74],[104,150,206],[196,92,92]],Q=(x,y,a,z,c)=>{const u=cos(a),v=sin(a),p=(s,t,k)=>[x+u*s*k-v*t*k,y+v*s*k+u*t*k];for(const[k,q,d]of[[1,c,0],[.84,c.map(e=>min(255,e*1.32|0)),.12],[.3,c,.2]]){M.q([[...p(-3.5,-1.8,k),z+d],[...p(3.5,-1.8,k),z+d+.5],[...p(3.5,1.8,k),z+d+.5],[...p(-3.5,1.8,k),z+d]],[0,0,1],null,q)}};for(let i=0;i<13;i++){const a=i*2.4,r=1.5+i*.78;Q(cos(a)*r,sin(a)*r,i*1.7,.3+i%5*.55,C[i%4])}M.capsa(-1.6,.5,2.4,5.4,4.2,1,.5,[92,56,34]);M.capsa(2.4,2.6,2.4,4.4,4.2,.7,.5,[112,70,42]);Q(.4,1.4,.5,3.6,C[1])});
nova('garrafa_b',M=>{const V=[204,38,30],F=[150,24,20];M.capsa(1.8,0,-1.2,6.2,3.4,5.6,0,V,LLUENT);for(const y of[-1.75,1.75])M.capsa(1.8,y,-.2,4,.3,3.2,0,F,LLUENT);M.capsa(1.4,0,4.4,3.4,1.1,.6,0,F);M.capsa(5.8,0,-1,2.4,1.3,1.3,0,[236,190,40],LLUENT);M.capsa(7.5,0,-3.4,1.1,1.1,3.2,0,[236,190,40],LLUENT)});
// Cabell afro: una bola de rínxols, en unitats del cos i amb el zero dalt del cap
for(const[nom,T]of[['afro',[[222,84,14],[198,64,10],[236,106,26],[210,72,12]]],['rissos',[[74,45,29],[60,36,23],[88,55,36],[67,41,27]]]])nova(nom,M=>{M.bola(-1.15,0,-.2,2.2,2.6,2.4,T[1],MAT,0,14,9);for(let i=0,n=150;i<n;i++){const z=1-2*(i+.5)/n,a=i*2.39996,s=sqrt(1-z*z),x=cos(a)*s,y=sin(a)*s;if(x>.12&&z<.62&&abs(y)<.84)continue;const k=.62+.22*((i*7)%5)/4;M.bola(-1+x*2.3,y*2.65,-.2+z*2.45,k,k,k,T[(i*5)%4],MAT,0,6,4)}});
nova('paquet',M=>{M.capsa(0,0,0,15,11,8,0,[176,122,66]);M.capsa(0,0,.2,15.300,2.400,8.100,0,[222,196,140]);M.capsa(3,8,0,9,8,6,.4,[150,100,54])});
// Camió de caixa dels festivals: la caixa agafa el color de la missió
nova('cilindre',M=>M.tub(0,0,0,1,1,1,[255,255,255],MAT,255,14));
/* --- Festivals: escenaris, equips de so i barres de bar ---
   Peces fetes un sol cop i dibuixades amb una sola crida cadascuna. x és cap endavant (cap al públic) i y, de costat. Pensades per veure's des de dalt */
{const NE=[24,24,28],GR=[92,95,102],AL=[196,200,206],AL2=[150,155,163],FU=[150,108,68],FU2=[176,132,86],BL=[240,240,236];
 // Barra quadrada entre dos punts qualssevol
 const barra=(M,p,q,g,c,l=MAT)=>{const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],L=hypot(...d)||1,u=d.map(v=>v/L),a=abs(u[2])>.9?[1,0,0]:[0,0,1],k=[u[1]*a[2]-u[2]*a[1],u[2]*a[0]-u[0]*a[2],u[0]*a[1]-u[1]*a[0]],m=hypot(...k),r=k.map(v=>v/m),s=[r[1]*u[2]-r[2]*u[1],r[2]*u[0]-r[0]*u[2],r[0]*u[1]-r[1]*u[0]],P=(o,i,j)=>[0,1,2].map(n=>o[n]+(r[n]*i+s[n]*j)*g/2);
  for(const[i,j]of[[1,0],[0,1],[-1,0],[0,-1]])M.q([P(p,i-j,j+i),P(p,i+j,j-i),P(q,i+j,j-i),P(q,i-j,j+i)],r.map((v,n)=>v*i+s[n]*j),null,c,l)};
 // Biga de gelosia: quatre tubs i ziga-zagues
 const biga=(M,p,q,t,c=AL)=>{const d=[0,1,2].map(i=>q[i]-p[i]),L=hypot(...d),u=d.map(v=>v/L),ve=abs(u[2])>.9,a=ve?[1,0,0]:[-u[1],u[0],0],b=ve?[0,1,0]:[0,0,1],P=(s,i,j)=>[0,1,2].map(n=>p[n]+u[n]*s+(a[n]*i+b[n]*j)*t/2),N=max(1,round(L/t/1.25));
  for(const i of[-1,1])for(const j of[-1,1])barra(M,P(0,i,j),P(L,i,j),.85,c);
  for(let k=0;k<N;k++){const A=k/N*L,B=(k+1)/N*L,z=k%2?1:-1;barra(M,P(A,z,1),P(B,-z,1),.5,AL2);barra(M,P(A,1,z),P(B,1,-z),.5,AL2);barra(M,P(A,-1,z),P(B,-1,-z),.5,AL2)}};
 const disc=(M,x,y,z,r,c,N=12,l=MAT,a=0)=>{for(let i=0;i<N;i++){const A=i/N*2*PI,B=(i+1)/N*2*PI;M.t([[x,y,z],[x+cos(A)*r,y+sin(A)*r,z],[x+cos(B)*r,y+sin(B)*r,z]],[0,0,1],null,c,l,a)}};
 // Caixa de so amb la cara inclinada 45 graus, perquè es vegin els altaveus: x0 és la punta de baix, h l'alçada i d la fondària de dalt
 const so=(M,x0,y,z,w,h,d,c,viu)=>{const p=[[x0,z],[x0,z+1.500],[x0-h+1.500,z+h],[x0-h-d,z+h],[x0-h-d,z]],V=(i,s)=>[p[i][0],y+s*w/2,p[i][1]],F=(i,j,n,q)=>M.q([V(i,-1),V(i,1),V(j,1),V(j,-1)],n,null,q,LLUENT),r=.7071;F(0,1,[1,0,0],viu);F(1,2,[r,0,r],c);F(2,3,[0,0,1],fosc(c,1.25));F(3,4,[-1,0,0],c);
  for(const s of[-1,1]){const n=[0,s,0];M.t([V(0,s),V(1,s),V(4,s)],n,null,c);M.t([V(1,s),V(2,s),V(4,s)],n,null,c);M.t([V(2,s),V(3,s),V(4,s)],n,null,c)}
  // Cantells pintats i cantoneres de metall
  for(const s of[-1,1])barra(M,[p[1][0]+.2,y+s*(w/2-.6),p[1][1]+.2],[p[2][0]+.2,y+s*(w/2-.6),p[2][1]+.2],1.200,viu);barra(M,[p[2][0]+.2,y-w/2,p[2][1]],[p[2][0]+.2,y+w/2,p[2][1]],1.200,viu);barra(M,[p[1][0],y-w/2,p[1][1]],[p[1][0],y+w/2,p[1][1]],1.200,viu);
  for(const s of[-1,1])for(const i of[1,2])M.capsa(p[i][0]-.4,y+s*(w/2-1),p[i][1]-.8,2.200,2.200,2.200,0,AL)};
 const cara=(x0,z,h,k)=>[x0-(h-1.500)*k+.3,z+1.500+(h-1.500)*k+.3];
 // Con d'altaveu inclinat 45 graus, de radi 1: anella, goma, paper i cúpula. Es repeteix i batega amb la música
 nova('conus',M=>{const r=.7071,N=18,R=[[1,.02,AL2,0],[.98,.26,AL,0],[.86,.30,[70,72,78],0],[.84,.24,[26,26,29],0],[.76,.32,[40,40,44],0],[.68,.22,[24,24,27],0],[.30,.03,[255,255,255],255],[.28,.10,[34,34,38],0],[.17,.19,[52,52,58],0],[0,.22,[96,98,106],0]],P=(a,i)=>{const[q,h]=R[i],u=cos(a)*q;return[h*r-u*r,sin(a)*q,h*r+u*r]};
  for(let i=0;i<R.length-1;i++){const dr=R[i+1][0]-R[i][0],dh=R[i+1][1]-R[i][1],m=hypot(dr,dh),A=a=>{const nr=dh/m*-1*-1,nh=-dr/m,u=cos(a)*nr;return[nh*r-u*r,sin(a)*nr,nh*r+u*r]};for(let k=0;k<N;k++){const a=k/N*2*PI,b=(k+1)/N*2*PI,c=R[i+1][2],t=R[i+1][3];if(R[i+1][0])M.q([P(a,i),P(b,i),P(b,i+1),P(a,i+1)],[A(a),A(b),A(b),A(a)],null,c,LLUENT,t);else M.t([P(a,i),P(b,i),P(a,i+1)],[r,0,r],null,c,LLUENT,t)}}});
 // Torre de so del dub: greus de botzina, dos altaveus grossos, quatre de mitjans i, a dalt, les trompetes
 const VE=[34,140,78],GO=[236,190,44],VM=[196,42,36],TOR=[[29,0,17],[13.500,17,17],[-2,34,13],[-13.500,47,10]];
 nova('torre',M=>{for(const y of[-13.700,13.700])so(M,TOR[0][0],y,0,27,17,9,NE,VM);for(const y of[-13.700,13.700])so(M,TOR[1][0],y,17,27,17,8,NE,GO);for(let i=0;i<4;i++)so(M,TOR[2][0],(i-1.500)*13.600,34,13.400,13,8,NE,VE);so(M,TOR[3][0],0,47,54,10,7,[30,30,34],GO);
  // Boques dels greus: fondària negra amb la fusta corbada
  for(const y of[-13.700,13.700]){const q=(k,s,h=.3)=>{const[x,z]=cara(29,0,17,k);return[x+h,y+s*11,z+h]};M.q([q(.1,-1),q(.1,1),q(.9,1),q(.9,-1)],[.7,0,.7],null,[9,9,10]);for(const k of[.36,.62])M.q([q(k,-1,.5),q(k,1,.5),q(k+.1,1,1.600),q(k+.1,-1,1.600)],[.2,0,.98],null,FU2,LLUENT);barra(M,q(.1,0,.8),q(.9,0,.8),1.200,FU)}
  // Trompetes i tuiters
  for(const y of[-17,17]){const P=(k,s,h)=>{const[x,z]=cara(TOR[3][0],47,10,k);return[x+h,y+s,z+h]},a=[P(.1,-7,.9),P(.1,7,.9),P(.9,7,.9),P(.9,-7,.9)],b=[P(.42,-2,.2),P(.42,2,.2),P(.58,2,.2),P(.58,-2,.2)];for(let i=0;i<4;i++){const j=(i+1)%4;M.q([a[i],a[j],b[j],b[i]],[.6,(i==1?-.5:i==3?.5:0),.6+(i==0?.3:0)],null,i%2?[205,170,70]:[228,194,92],LLUENT)}M.q(b,[.7,0,.7],null,[12,12,13])}
  for(let i=0;i<4;i++){const[x,z]=cara(TOR[3][0],47,10,.5);M.bola(x,(i-1.500)*4.600,z,1.700,1.700,1.700,AL,LLUENT,0,8,4)}
  // Darrere: amplificadors i cables
  for(const y of[-15,0,15]){M.capsa(-27,y,0,9,13,38,0,[40,41,46],LLUENT);M.capsa(-27,y,38,8,12,.5,0,[66,68,75]);for(let k=0;k<4;k++)M.capsa(-28.500+k*1.500,y+3.500,38.500,.7,4,.3,0,k%2?GO:[60,220,120],FAR)}});
 // Bidons, caixes, gots…
 const bido=(M,x,y,z)=>{M.tub(x,y,z,9,3.300,3.300,AL,LLUENT,0,12);M.tub(x,y,z+9,1.200,3.300,3.100,AL2,LLUENT,0,12);disc(M,x,y,z+10.250,2.500,[120,124,132],12);disc(M,x,y,z+10.350,.9,[40,42,46],8);for(const h of[2.500,6])M.tub(x,y,z+h,.7,3.500,3.500,AL2,LLUENT,0,12)};
 const got=(M,x,y,z,buit)=>{M.tub(x,y,z,1.900,.55,.75,buit?[222,232,236]:[226,150,34],buit?VIDRE:LLUENT,0,7);disc(M,x,y,z+1.950,.62,buit?[170,184,190]:[255,250,232],7)};
 const cable=(M,l,z,c=[18,18,20],g=.8)=>{for(let i=0;i<l.length-1;i++)barra(M,[...l[i],z],[...l[i+1],z],g,c)};
 // Banderoles entre dos punts, amb la corda que cau pel mig
 const banderoles=(M,p,q,cs,cau=12)=>{const L=hypot(q[0]-p[0],q[1]-p[1]),N=round(L/8),P=t=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t),lerp(p[2],q[2],t)-cau*4*t*(1-t)],nx=-(q[1]-p[1])/L,ny=(q[0]-p[0])/L;for(let i=0;i<N;i++){const a=P(i/N),b=P((i+1)/N);barra(M,a,b,.35,[245,242,230]);const u=P((i+.15)/N),w=P((i+.85)/N),m=P((i+.5)/N),s=i%2?1:.82;M.t([u,w,[m[0]+nx*5.500*s,m[1]+ny*5.500*s,m[2]-3.500]],[nx*.3,ny*.3,.95],null,cs[i%cs.length])}};
 const pal=(M,x,y,h,c)=>{M.tub(x,y,0,2,4,3.600,[60,62,68],MAT,0,8);M.tub(x,y,2,h,.8,.6,c,MAT,0,6);M.bola(x,y,h+2,1.200,1.200,1.200,[255,220,140],FAR,0,7,4)};

 /* OcataPunk: 76 de fons i 150 d'ample */
 nova('fest_punk',M=>{const D=38,W=75,MA=[194,24,91],MF=[120,16,58];
  // Tarima de plaques, faldó negre i vora amb cinta de seguretat
  M.capsa(0,0,0,75,149,7.400,0,[18,18,21]);for(let i=0;i<4;i++)for(let j=0;j<8;j++){const k=.9+.2*azar(i*3+1,j*7+2);M.capsa(-28.500+i*19,-65.600+j*18.750,7.300,18.500,18.250,1.200,0,[66*k,60*k,58*k],MAT)}
  for(let j=0;j<30;j++)M.capsa(D-.8,-72.500+j*5,7.400,1.800,5,1.250,0,j%2?[236,190,30]:[24,24,26]);for(const s of[-1,1])M.capsa(0,s*(W-.4),7.200,75,.9,1.400,0,AL2);
  // Escales laterals
  for(const s of[-1,1])for(let k=0;k<4;k++)M.capsa(-24,s*(W+2+k*3),0,14,3.200,8-k*2,0,k%2?AL2:AL);
  // Catifes de la bateria i de la veu
  const catifa=(x,y,w,d,a,b,c)=>{M.capsa(x,y,8.500,w,d,.3,0,a);M.capsa(x,y,8.600,w-3,d-3,.3,0,b);M.capsa(x,y,8.700,w-5,d-5,.3,0,a);for(let i=-1;i<2;i++){M.capsa(x,y+i*d*.26,8.800,min(w,d)*.28,min(w,d)*.28,.3,PI/4,c);M.capsa(x,y+i*d*.26,8.900,min(w,d)*.15,min(w,d)*.15,.3,PI/4,b)}for(const s of[-1,1])for(let k=0;k<d/2;k++)M.capsa(x+s*(w/2+.5),y-d/2+1+k*2,8.500,1.100,.6,.2,0,[222,206,170])};
  M.capsa(-12,0,8.500,34,40,4,0,[34,34,38]);M.capsa(-12,0,12.500,34,40,.3,0,[52,52,58]);for(const s of[-1,1])M.capsa(-12,s*19.600,12.300,34,.8,.7,0,AL2);
  catifa(22,0,17,30,[124,24,32],[222,190,120],[34,44,84]);
  // Bateria damunt del practicable
  const Z=12.800,tam=(x,y,z,r,h)=>{M.tub(x,y,z,h,r,r,MA,LLUENT,0,16);M.tub(x,y,z+h-.7,.8,r+.25,r+.25,AL,LLUENT,0,16);disc(M,x,y,z+h+.15,r-.25,[246,244,236],16)},plat=(x,y,z,r)=>{M.tub(x,y,Z,z-Z,.25,.25,AL2,MAT,0,5);M.tub(x,y,z,.45,r,.8,[226,184,70],LLUENT,0,18);M.tub(x,y,z+.45,.5,.8,.5,[246,214,110],LLUENT,0,8)};
  M.capsa(-12,0,Z-.1,26,33,.25,0,[78,22,34]);M.capsa(-12,0,Z,22,29,.25,0,[34,30,34]);
  tam(-1,0,Z,1,1);for(let i=0;i<16;i++){const a=i/16*2*PI,b=(i+1)/16*2*PI,P=(x,t,r)=>[x,cos(t)*r,Z+5+sin(t)*r];M.q([P(-5,a,5),P(-5,b,5),P(3,b,5),P(3,a,5)],[[0,cos(a),sin(a)],[0,cos(b),sin(b)],[0,cos(b),sin(b)],[0,cos(a),sin(a)]],null,MA,LLUENT);for(const x of[-5,2.400])M.q([P(x,a,5.200),P(x,b,5.200),P(x+.8,b,5.200),P(x+.8,a,5.200)],[[0,cos(a),sin(a)],[0,cos(b),sin(b)],[0,cos(b),sin(b)],[0,cos(a),sin(a)]],null,AL,LLUENT);M.t([[3.200,0,Z+5],P(3.200,a,4.800),P(3.200,b,4.800)],[1,0,0],null,BL)}
  tam(-1.500,-3.600,Z+9.800,2.900,3.200);tam(-1.500,3.600,Z+9.800,2.900,3.200);tam(-9,-8.300,Z+3,3.200,2.600);tam(-10,9.300,Z+.8,4,6);tam(-17,10,Z+.8,4.200,6.500);
  plat(1,-10.500,Z+14,4.600);plat(1,10.500,Z+14.500,5);plat(-6,-13.500,Z+9,3.500);plat(-10,15,Z+13,5.200);disc(M,-15,0,Z+4.500,2.800,[30,30,34],12);M.tub(-15,0,Z,4.500,.4,.4,AL2,MAT,0,5);
  // Paret d'amplificadors: pantalles amb quatre altaveus i capçals amb els botons
  for(const[y,c]of[[-54,[236,120,40]],[-40,[236,120,40]],[40,[70,150,220]],[54,[70,150,220]]]){so(M,-14,y,8.500,13,12,3,[26,26,30],BL);so(M,-21.500,y,20.500,13,8,3,[26,26,30],BL);M.capsa(-31,y,28.500,5.500,12.500,4,0,[30,30,34],LLUENT);M.capsa(-31,y,32.500,5,12,.3,0,c);M.capsa(-29.300,y,32.800,1.300,11,.3,0,[226,196,120],LLUENT);for(let k=0;k<6;k++)M.tub(-29.300,y-4.500+k*1.800,33.100,.5,.45,.4,[20,20,22],MAT,0,6);M.capsa(-31.800,y,32.800,.9,4.500,.8,0,[16,16,18])}
  // Monitors de falca davant dels músics
  for(const[x,y]of[[33,-10],[33,10],[29,-40],[29,40]]){const w=11,P=(a,s,z)=>[x+a,y+s*w/2,z],c=[28,28,32];M.q([P(-4,-1,9.500),P(-4,1,9.500),P(3.500,1,14.500),P(3.500,-1,14.500)],[-.55,0,.83],null,[58,60,66],LLUENT);M.q([P(3.500,-1,8.500),P(3.500,1,8.500),P(3.500,1,14.500),P(3.500,-1,14.500)],[1,0,0],null,c);for(const s of[-1,1])M.q([P(-4,s,8.500),P(3.500,s,8.500),P(3.500,s,14.500),P(-4,s,9.500)],[0,s,0],null,c);for(const s of[-1,1]){const N=12,u=.83,v=.55,O=(t,r)=>[x-.3+cos(t)*r*u-.2,y+s*2.700+sin(t)*r,12+cos(t)*r*v+.25];for(let i=0;i<N;i++){const a=i/N*2*PI,b=(i+1)/N*2*PI;M.t([O(0,0),O(a,2.200),O(b,2.200)],[-.55,0,.83],null,i%2?[22,22,25]:[30,30,34],LLUENT)}}}
  // Peus de micro, pedals, cables i ampolles d'aigua
  for(const[x,y]of[[30,0],[20,-34],[20,34]]){M.tub(x,y,8.500,.6,2,1.800,[40,40,44],MAT,0,10);M.tub(x,y,9,13,.3,.3,AL,MAT,0,5);barra(M,[x,y,22],[x-4,y,24],.4,AL);M.bola(x-4.500,y,24,.8,.8,.8,[60,62,68],LLUENT,0,7,4)}
  for(const y of[-30,30]){M.capsa(23,y,8.500,5,10,.8,0,[44,44,50]);for(let k=0;k<4;k++)M.capsa(23,y-3.600+k*2.400,9.300,3,1.800,.8,0,[[230,70,50],[70,170,230],[240,200,60],[90,200,110]][k],LLUENT)}
  cable(M,[[30,0],[26,-6],[14,-9],[4,-22],[-10,-31],[-22,-46]],8.600);cable(M,[[23,-30],[14,-27],[6,-33],[-8,-42],[-14,-41]],8.600);cable(M,[[23,30],[12,27],[4,34],[-8,40],[-14,41]],8.600,[150,30,40]);cable(M,[[33,10],[30,20],[20,24],[-2,26],[-26,30]],8.600);for(const[x,y]of[[18,8],[26,-13],[-14,22],[14,42]])M.tub(x,y,8.500,2.600,.6,.5,[150,200,226],VIDRE,0,7);
  // Equip de so a banda i banda, amb els altaveus inclinats
  for(const s of[-1,1]){so(M,36.500,s*62,8.500,23,15,8,NE,AL2);so(M,23,s*62,23.500,23,12,6,NE,AL2);so(M,12.500,s*62,35.500,23,8,5,NE,AL2);for(let k=0;k<3;k++){const[x,z]=cara(12.500,35.500,8,.25+k*.25);barra(M,[x+.4,s*62-9.500,z+.4],[x+.4,s*62+9.500,z+.4],1.100,[70,72,80])}M.capsa(-10,s*66,8.500,14,11,10,0,[34,34,38],LLUENT);M.capsa(-10,s*66,18.500,14.300,11.300,.5,0,AL2);M.capsa(-10,s*66,19,12.500,9.500,.3,0,[38,38,43])}
  // Estructura: torres, bigues i focus penjats
  for(const x of[-34,31])for(const s of[-1,1]){M.capsa(x,s*77.500,0,9,9,1.200,0,[90,94,100]);biga(M,[x,s*77.500,1],[x,s*77.500,62],4.500)}for(const x of[-34,0,31])biga(M,[x,-80,59],[x,80,59],4.500);for(const s of[-1,1])biga(M,[-34,s*77.500,59],[31,s*77.500,59],4.500);
  for(const x of[0,31])for(let k=-3;k<=3;k++){const y=k*20+(x?0:8);M.tub(x+3.800,y,53,5,1.900,2.300,[22,22,25],LLUENT,0,9);M.capsa(x+3.800,y,56,1,6,1.200,0,GR);disc(M,x+3.800,y,58.100,1.400,[60,62,68],8)}
  // Coberta tibada del darrere, a ratlles, i el rètol amb bombetes
  for(let i=0;i<20;i++){const y=-80+i*8,c=i%2?MA:MF;M.q([[-41,y,60],[-41,y+8,60],[-31,y+8,65],[-31,y,65]],[-.45,0,.9],null,c);M.q([[-31,y,65],[-31,y+8,65],[-17,y+8,61],[-17,y,61]],[.27,0,.96],null,c)}
  M.capsa(-29,0,64,20,112,3,0,[20,20,24],LLUENT);M.capsa(-29,0,66.900,18,110,.3,0,[34,14,26]);for(let i=0;i<23;i++)for(const s of[-1,1])M.bola(-29+s*9,-55+i*5,67.200,.8,.8,.7,[255,222,150],FAR,0,6,3);for(let i=0;i<3;i++)for(const s of[-1,1])M.bola(-33.500+i*4.500,s*55,67.200,.8,.8,.7,[255,222,150],FAR,0,6,3);
  // Tanques davant de l'escenari
  for(let k=-3;k<=3;k++){const y=k*21;for(const z of[1.500,9])barra(M,[46,y-10,z],[46,y+10,z],.9,AL);for(let i=0;i<=8;i++)barra(M,[46,y-10+i*2.500,1.500],[46,y-10+i*2.500,9],.45,AL2);for(const s of[-1,1])M.capsa(46,y+s*8,0,9,1.200,.8,0,AL2)}
  // Banderoles cap a dos pals darrere del públic
  const CB=[MA,[24,24,28],[245,240,226],[53,192,74]];for(const s of[-1,1]){pal(M,172,s*62,44,AL2);banderoles(M,[31,s*77,62],[172,s*62,45],CB,14)}banderoles(M,[172,-62,45],[172,62,45],CB,12)});

 /* OcataDub: la cabina i el rètol, entre les dues torres */
 nova('fest_dub',M=>{const R3=[VE,GO,VM];
  // Terra de palets i catifes
  for(let i=0;i<9;i++)M.capsa(-20+i*5.200,0,0,4.800,76,2.400,0,i%2?FU:FU2);M.capsa(-8,0,2.400,17,46,.4,0,VM);M.capsa(-8,0,2.600,14.500,43,.4,0,GO);M.capsa(-8,0,2.800,12,40,.4,0,VE);for(let k=-1;k<2;k++)M.capsa(-8,k*12,3,6,6,.4,PI/4,GO);
  // Taula: davant de fusta pintada, sobre negre
  for(let i=0;i<12;i++)M.capsa(13,-33+i*6,2.400,14,5.700,11.600,0,fosc(R3[floor(i/4)],.9+.12*(i%2)));M.capsa(12.500,0,14,16.500,73,1.200,0,FU,LLUENT);M.capsa(12.500,0,15.200,14.500,71,.3,0,[34,34,38]);
  for(const s of[-1,1]){const y=s*14;M.capsa(12,y,15.400,12,14.500,1.400,0,[196,198,204],LLUENT);M.tub(12,y-s*.8,16.800,.7,5.300,5.300,[60,62,68],LLUENT,0,22);for(const[r,c]of[[4.900,[16,16,18]],[4.100,[30,30,34]],[3.300,[16,16,18]],[2.500,[30,30,34]],[1.700,s<0?VM:GO],[.35,BL]])disc(M,12,y-s*.8,17.520+.02*(5-r),r,c,22,LLUENT);
   barra(M,[7.500,y+s*5.600,18.600],[12,y+s*4.600,18.600],.55,AL,LLUENT);barra(M,[12,y+s*4.600,18.600],[13.500,y+s*2.800,18.300],.55,AL,LLUENT);M.tub(7.500,y+s*5.600,16.800,1.600,1.300,1.200,AL2,LLUENT,0,9);M.capsa(16.300,y+s*5.500,16.800,3,.7,.4,0,[40,42,46])}
  // Mescladora, efectes i sirena
  M.capsa(12,0,15.400,12,11,2,0,[46,48,55],LLUENT);for(let i=0;i<4;i++){for(let j=0;j<3;j++)M.tub(8.500+j*1.900,-3.900+i*2.600,17.400,.8,.6,.45,j?[214,216,222]:R3[i%3],MAT,0,7);M.capsa(15.600,-3.900+i*2.600,17.400,3.200,.35,.1,0,[10,10,12]);M.capsa(15+(i%3)*.8,-3.900+i*2.600,17.400,.8,1.200,.7,0,BL)}
  for(const s of[-1,1]){M.capsa(12,s*28,15.400,11,11,4,0,[36,37,43],LLUENT);M.capsa(12,s*28,19.400,10,10,.3,0,[70,74,84]);for(let i=0;i<4;i++)for(let j=0;j<3;j++)M.tub(9+j*3,s*28-3.600+i*2.400,19.700,.8,.7,.5,[[240,200,60],[236,70,60],[80,220,130]][(i+j)%3],j==2?FAR:LLUENT,0,7)}
  // Caixes de discos
  const FD=[[214,66,54],[240,200,70],[60,140,90],[62,104,176],[236,230,214],[30,30,34],[200,110,160],[230,130,50]];for(const[x,y,a]of[[-16,-24,.1],[-16,-10,-.06],[-16,14,.05],[-15,27,-.2]]){M.capsa(x,y,2.800,10,11,6,a,FU2);M.capsa(x,y,8.200,8.600,9.600,.7,a,[40,28,20]);for(let i=0;i<11;i++){const u=-3.900+i*.78;M.capsa(x+cos(a)*u,y+sin(a)*u,5,.5,9.200,4.400+(i*7%3)*.4,a,FD[(i*5+round(y))%8+0<0?0:abs((i*5+round(y))%8)])}}
  // Paret del darrere amb el rètol i bombetes
  biga(M,[-32,-93,53],[-32,93,53],4.500);for(const s of[-1,0,1])biga(M,[-32,s*38,0],[-32,s*38,51],4.500);for(const[u,c]of[[-39.500,VE],[-34,GO],[-28.500,VM]])M.capsa(u,0,56,5.500,186,1.600,0,c,LLUENT);M.capsa(-34,0,57.400,15,100,2.400,0,[20,20,24],LLUENT);M.capsa(-34,0,59.700,13.500,98,.3,0,[14,40,24]);for(let i=0;i<21;i++)for(const s of[-1,1])M.bola(-34+s*6.700,-49+i*4.900,60,.75,.75,.7,[255,226,150],FAR,0,6,3);
  // Vela triangular que fa ombra a la cabina, plantes i cables
  for(const s of[-1,1]){const T=(a,b,c,q)=>M.t([a,b,c],[.1,0,.99],null,q);for(let k=0;k<3;k++){const y0=s*(38-k*7),y1=s*(38-(k+1)*7),z=[52,50,48];T([-28,y0,z[0]],[-28,y1,z[0]],[-4-k*4,s*37,44],R3[k])}
   for(const[x,y]of[[24,s*32],[-22,s*35]]){M.tub(x,y,0,6,3,3.600,[186,98,62],MAT,0,10);for(let i=0;i<9;i++){const a=i*.698+x,L=8.500+i%3,P=(t,w)=>{const c=cos(a),q=sin(a),z=7+t*9-t*t*9;return[x+c*L*t-q*w,y+q*L*t+c*w,z]};M.t([P(0,0),P(.45,1.500),P(.45,-1.500)],[0,0,1],null,[62,128,58]);M.t([P(.45,1.500),P(1,0),P(.45,-1.500)],[cos(a)*.4,sin(a)*.4,.9],null,[84,156,70])}}
   cable(M,[[4,s*20],[-2,s*30],[-14,s*34],[-26,s*42]],3,[18,18,20],.9);cable(M,[[22,s*24],[30,s*30],[34,s*44],[33,s*98],[14,s*112]],.4,[18,18,20],1)}
  // Banderoles des de les torres fins als pals del darrere del públic
  const BF=[VM,GO,VE];for(const s of[-1,1]){pal(M,236,s*70,46,FU);pal(M,150,s*172,46,FU);banderoles(M,[-32,s*92,55],[150,s*172,47],BF,18);banderoles(M,[150,s*172,47],[236,s*70,47],BF,12)}banderoles(M,[236,-70,47],[236,70,47],BF,14)});

 /* Barra de bar: taulell davant, tres carpes darrere. c1 i c2 són els colors de les carpes */
 const bar=(M,c1,c2,cr)=>{M.capsa(-4,0,0,34,86,.5,0,[70,62,56]);for(let i=0;i<8;i++)M.capsa(3,-38+i*10.800,.5,6,10,.4,0,[40,40,44]);
  for(const k of[-1,0,1]){const x=-11,y=k*28.300,a=9.500,b=13.800,z=25,Zp=36,N=5,A=[x,y,Zp],V=[[x+a,y-b],[x+a,y+b],[x-a,y+b],[x-a,y-b]];for(let i=0;i<4;i++){const p=V[i],q=V[(i+1)%4],nx=[1,0,-1,0][i],ny=[0,1,0,-1][i],l=nx?hypot(11,a):hypot(11,b),n=[nx*11/l,ny*11/l,(nx?a:b)/l];for(let j=0;j<N;j++){const u=j/N,w=(j+1)/N,P=t=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t)],c=j%2?c2:c1;M.t([[...P(u),z],[...P(w),z],A],n,null,c);M.q([[...P(u),z-3.200],[...P(w),z-3.200],[...P(w),z],[...P(u),z]],[nx,ny,.15],null,j%2?c1:c2)}M.capsa(p[0]*1+(p[0]>x?-.6:.6),p[1]+(p[1]>y?-.6:.6),0,1.200,1.200,z,0,AL2)}M.bola(x,y,Zp,1.400,1.400,1.600,BL,MAT,0,8,4)}
  // Taulell: davant de colors, fusta clara a sobre i safata d'acer
  for(let i=0;i<14;i++)M.capsa(11,-39+i*6,0,8,5.900,9,0,i%2?c1:fosc(c1,.82));for(let i=0;i<4;i++)M.capsa(7.800+i*2.200,0,9,2.050,86,.9,0,i%2?FU2:[190,146,98],LLUENT);M.capsa(8.600,0,9.900,3,60,.25,0,AL,LLUENT);
  // Tiradors de cervesa
  for(const y of[-26,0,26]){M.tub(8.700,y,10,4.500,.8,.8,AL,LLUENT,0,8);barra(M,[8.700,y-4.500,15],[8.700,y+4.500,15],1.800,AL,LLUENT);for(let k=-1;k<2;k++){barra(M,[9,y+k*3,15.500],[10.800,y+k*3,19],.8,[[214,50,44],[240,200,60],[40,120,200]][k+1]);M.bola(10.900,y+k*3,19.200,.8,.8,.8,BL,LLUENT,0,6,3)}M.capsa(11.200,y,9.900,3,9.500,.3,0,[70,72,78]);got(M,11.200,y-2,10.200);got(M,11.200,y+1.600,10.200)}
  // Gots plens, buits i apilats; caixa i targetes
  for(const[y,n]of[[-37,7],[-14,5],[13,6],[38,5]])for(let i=0;i<n;i++)got(M,9.500+(i%3)*1.900,y+floor(i/3)*1.900-1.500,9.950,i%4==3);for(const y of[-19.500,18.500])for(let k=0;k<3;k++)M.tub(9.500+k*1.800,y,9.900,4+k*1.500,.75,.75,[250,250,250],MAT,0,8);
  M.capsa(9.500,33,9.900,4.500,5,2.400,0,[48,50,58],LLUENT);M.capsa(8.700,33,12.300,2,4,.3,0,[120,210,230],FAR);M.capsa(12.500,-32,9.900,3.500,6,.4,.2,[214,50,44]);M.capsa(12.500,20,9.900,3.500,6,.4,-.15,[60,130,90]);
  // Rètol damunt de les carpes, amb bombetes
  for(const s of[-1,1])biga(M,[-3.500,s*24,0],[-3.500,s*24,33],2.400);M.capsa(-3.500,0,33.500,10,52,3,0,cr,LLUENT);M.capsa(-3.500,0,36.400,8.800,50.500,.3,0,[24,22,26]);for(let i=0;i<13;i++)for(const s of[-1,1])M.bola(-3.500+s*4.400,-24.600+i*4.100,36.600,.65,.65,.6,[255,224,150],FAR,0,6,3);
  // Garlanda de llums, bidons, caixes de refrescos i gel
  for(const s of[-1,1]){pal(M,27,s*42,26,AL2);let q=null;for(let i=0;i<=10;i++){const t=i/10,p=[lerp(-3.500,27,t),s*lerp(26,42,t),lerp(35,28,t)-14*t*(1-t)];if(q)barra(M,q,p,.35,[30,30,34]);if(i)M.bola(p[0],p[1],p[2]-1,.75,.75,.9,[255,214,130],FAR,0,6,3);q=p}}{let q=null;for(let i=0;i<=20;i++){const t=i/20,p=[27,lerp(-42,42,t),28-22*t*(1-t)];if(q)barra(M,q,p,.35,[30,30,34]);if(i&&i<20)M.bola(p[0],p[1],p[2]-1,.75,.75,.9,[255,214,130],FAR,0,6,3);q=p}}
  for(const[x,y,z]of[[-9,47,0],[-2,47,0],[-5.500,53,0],[-5.500,48,10.300]])bido(M,x,y,z);for(let i=0;i<5;i++){const x=-12+(i%2)*8,y=-48,z=floor(i/2)*5,c=[[206,44,40],[34,110,180],[230,180,40]][i%3];M.capsa(x,y,z,7.500,9,4.800,0,c);M.capsa(x,y,z+4.810,6.300,7.800,.05,0,fosc(c,.6));for(let k=0;k<12;k++)M.tub(x-2.300+(k%3)*2.300,y-3+floor(k/3)*2,z+4.700,.7,.65,.5,k%5?[90,60,30]:[60,130,70],LLUENT,0,6)}
  M.capsa(4,-48,0,8,9,6,0,[60,150,200]);M.capsa(4,-48,5.600,7,8,.8,0,[226,242,250],LLUENT);for(let k=0;k<5;k++)M.tub(2+k*1.100,-50.500+(k*3%5),6,2.500,.6,.3,k%2?[60,130,70]:[214,60,50],LLUENT,0,6);
  // Pissarra amb la carta
  {const P=(a,s,z)=>[22+a,-49+s*4,z];M.q([P(3,-1,0),P(3,1,0),P(-3,1,10),P(-3,-1,10)],[.86,0,.5],null,FU);M.q([P(2.700,-.85,1.200),P(2.700,.85,1.200),P(-2.400,.85,9.500),P(-2.400,-.85,9.500)].map(p=>[p[0]+.3,p[1],p[2]+.2]),[.86,0,.5],null,[30,40,38]);for(let k=0;k<5;k++){const t=.18+k*.15,p=(s,d)=>[22+2.700-5.100*(t+d)+.6,-49+s,1.200+8.300*(t+d)+.4];M.q([p(-2.500,0),p(1.500-(k%2),0),p(1.500-(k%2),.05),p(-2.500,.05)],[.86,0,.5],null,k==4?[250,210,80]:BL)}}};
 nova('bar_punk',M=>bar(M,[206,40,44],[246,242,234],[194,24,91]));nova('bar_dub',M=>bar(M,VE,GO,VM));
 // Terrasses del port (nits.js): tarima, barra amb ampolles, taula de discos, dues caixes de so i garlandes de llums. +x va de la barra cap a fora
 for(const o of Nits.LLOCS)nova('nit_'+o.id,M=>{const W=o.w/2,D=o.d,[bu,,bw]=o.barra,FU3=[164,118,78],c=o.tn,V=o.col.map(q=>q.map(v=>40+v*215)),B=bw/2;
  // Tarima de fusta
  for(let u=1,i=0;u<D-1;u+=5.500,i++)M.capsa(u+2.500,0,0,5.200,o.w-2,.45,0,fosc(FU3,.88+.12*(i*7%5)/4));for(const s of[-1,1])M.capsa(D/2,s*(W-.8),0,D,1.200,.8,0,fosc(FU3,.6));
  // Barra: davant de color amb una línia de llum, taulell i prestatge d'ampolles
  M.capsa(bu,0,.4,4.500,bw,8.400,0,fosc(c,.8));M.capsa(bu+2.350,0,6.600,.3,bw-1,.8,0,V[0],FAR);M.capsa(bu+.4,0,8.800,6.200,bw+1.500,.8,0,[196,150,100],LLUENT);
  const x0=bu-10;M.capsa(x0,0,.4,3,bw,14,0,fosc(FU3,.55));for(const z of[7,11.500])M.capsa(x0+1.900,0,z,2,bw-1,.4,0,[214,180,130]);M.capsa(x0+1.500,0,14.400,.6,bw-1,.5,0,V[1],FAR);
  const AM=[[60,130,70],[196,60,40],[222,180,70],[200,214,220],[70,110,190],[120,60,30]];for(let i=0,y=-B+1.500;y<B-1;y+=1.500,i++)for(const z of[7.400,11.900]){const k=AM[(i*5+(z>9?2:0))%6];M.tub(x0+1.900,y,z,1.700,.48,.48,k,LLUENT,0,6);M.tub(x0+1.900,y,z+1.700,.9,.2,.18,k,LLUENT,0,5)}
  for(let i=0,y=-B*.15;y<B-1;y+=2.900,i++)got(M,bu+1.200+(i%2)*.9,y,9.650,i%3==2);
  // Plats i mescladora
  {const y=-bw*.2;M.capsa(bu,y,9.600,4.200,10.500,.7,0,[34,35,40],LLUENT);for(const s of[-1,1]){M.tub(bu,y+s*3.300,10.300,.35,1.750,1.750,[20,20,22],LLUENT,0,16);disc(M,bu,y+s*3.300,10.700,.6,V[s<0?0:1],10,LLUENT)}for(let i=0;i<3;i++)M.capsa(bu-1+i,y,10.300,.4,1.600,.3,0,i%2?V[0]:V[1],FAR)}
  // Caixes de so a les dues puntes de la barra
  for(const s of[-1,1]){const y=s*min(W-4,B+5);M.capsa(bu+1,y,.4,6,6.500,13,0,[30,31,36],LLUENT);for(const[z,r]of[[4,2.500],[9.600,1.900]]){const P=(a,q)=>[bu+4.100,y+cos(a)*q,z+sin(a)*q];for(let i=0;i<12;i++){const a=i/6*PI,b=(i+1)/6*PI;M.t([P(0,0),P(a,r),P(b,r)],[1,0,0],null,[88,90,98])}}M.tub(bu+1,y,13.400,.4,2,2,[70,72,80],MAT,0,12);disc(M,bu+1,y,13.900,1.500,[20,20,22],12)}
  // Pals i garlandes de bombetes en ziga-zaga
  const nu=max(2,round(D/42)),Pu=i=>2+(D-4)*i/nu,z=25;for(let i=0;i<=nu;i++)for(const s of[-1,1]){const y=s*(W-1);M.tub(Pu(i),y,0,z,.65,.5,[70,60,52],MAT,0,6)}
  const corda=(a,b,cau)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),m=max(4,round(l/5.500));let q=null;for(let i=0;i<=m;i++){const t=i/m,p=[lerp(a[0],b[0],t),lerp(a[1],b[1],t),z-cau*4*t*(1-t)];if(q)barra(M,q,p,.28,[26,26,30]);if(i&&i<m)M.bola(p[0],p[1],p[2]-.9,.62,.62,.8,[255,214,132],FAR,0,6,3);q=p}};
  for(let i=0;i<nu;i++){corda([Pu(i),W-1],[Pu(i+1),1-W],3);corda([Pu(i),1-W],[Pu(i+1),W-1],3)}for(const s of[-1,1])corda([2,s*(W-1)],[D-2,s*(W-1)],2)});
 // El Nutri: la cresta taronja, les punxes de la jaqueta i el carretó de la compra amb cerveses
 nova('cresta',M=>{const V=[[255,138,24],[226,88,10]];M.capsa(0,0,-.6,4.4,.9,.9,0,V[1]);for(let i=0;i<9;i++){const u=i/8,x=2.200-4.600*u,h=2.600+2.600*sin(u*PI*.85+.35),dx=-.5-1.900*u;for(const s of[-1,1])M.t([[x+.55,s*.12,0],[x-.55,s*.12,0],[x+dx,s*.55,h]],[0,s*.8,.6],null,V[i%2]);M.t([[x+.55,.3,0],[x+.55,-.3,0],[x+dx,0,h]],[.7,0,.7],null,V[0]);M.t([[x-.55,.3,0],[x-.55,-.3,0],[x+dx,0,h]],[-.7,0,.7],null,V[1])}});
 nova('punxes',M=>{for(const s of[-1,1])for(let i=0;i<3;i++)M.tub((i-1)*.75,s*(1.500+(i%2)*.4),.9,.9,.32,.05,[222,226,232],LLUENT,0,6);const z=-2.400;M.capsa(-1.450,0,z,.25,2.500,2.500,0,[214,40,48]);M.capsa(-1.600,0,z+.5,.2,1.200,1.300,0,[245,242,232])});
 // Carretó de la compra de dues rodes: bossa de roba sobre un bastidor prim. L'origen és l'eix de les rodes; dret quan està parat, i inclinat cap a la mà (k radiants) quan l'estira
 const carreto=(M,k)=>{const R=[196,38,46],RO=[150,26,34],W=[240,236,226],TB=[176,182,190],N=[26,26,30];
  for(const s of[-1,1]){const y=s*2.700,p=t=>[cos(t)*1.350,y+s*.45,sin(t)*1.350],q=t=>[cos(t)*1.350,y,sin(t)*1.350];for(let i=0;i<12;i++){const a=i/6*PI,b=(i+1)/6*PI,c=(a+b)/2;M.t([[0,y+s*.5,0],p(a),p(b)],[0,s,0],null,i%2?[92,96,104]:[66,70,78]);M.t([[0,y,0],q(a),q(b)],[0,-s,0],null,N);M.q([q(a),q(b),p(b),p(a)],[cos(c),0,sin(c)],null,N)}
   barra(M,[0,s*1.900,-.2],[0,s*1.900,13.900],.42,TB,LLUENT)}
  barra(M,[0,-2.900,0],[0,2.900,0],.4,TB,LLUENT);barra(M,[0,-1.900,8.800],[0,1.900,8.800],.35,TB,LLUENT);barra(M,[0,-2.150,14],[0,2.150,14],.75,N);
  // Peu, plataforma, bossa amb butxaca i la tapa oberta enrere
  barra(M,[-3.500,-1.500,.4],[-3.500,-1.500,-1.300],.35,TB,LLUENT);barra(M,[-3.500,1.500,.4],[-3.500,1.500,-1.300],.35,TB,LLUENT);M.capsa(-1.900,0,.3,3.800,4.200,.3,0,TB,LLUENT);
  M.capsa(-2.050,0,.6,3.500,4.700,7.700,0,R,MAT,0,1.06);M.capsa(-2.050,0,7.700,3.850,5.100,.6,0,RO);M.capsa(-3.950,0,1.500,.5,3.300,3.200,0,RO);M.capsa(-4.150,0,3.900,.35,3.500,.7,0,W);for(const s of[-1,1])M.capsa(-2.050,s*2.450,4.200,3.700,.12,.9,0,W);
  // Gel i llaunes que treuen el cap
  M.capsa(-2.050,0,8.300,3.200,4.400,.12,0,[190,220,236],LLUENT);const L=[[24,138,60],[236,176,30],[206,34,34]];for(let i=0;i<6;i++){const x=-2.900+(i%2)*1.650,y=-1.450+floor(i/2)*1.450,c=L[i%3],h=.9+(i*5%3)*.25;M.tub(x,y,8.300,h,.6,.6,c,LLUENT,0,9);disc(M,x,y,8.320+h,.5,[222,226,232],9,LLUENT)}
  const c=cos(k),t=sin(k);for(let i=0;i<M.n;i++){const f=i*7,o=i*28+12,x=M.f[f]*.85,z=M.f[f+2]*.85,a=M.i[o],b=M.i[o+2];M.f[f]=x*c+z*t;M.f[f+1]=M.f[f+1]*.85+3.300;M.f[f+2]=z*c-x*t+1.150;M.i[o]=a*c+b*t;M.i[o+2]=b*c-a*t}};
 nova('carro_nutri',M=>carreto(M,0));nova('carro_nutri_va',M=>carreto(M,.5));
 // Bóta que fa de taula, amb gots a sobre
 nova('bota',M=>{M.tub(0,0,0,5,3.200,4.300,FU,MAT,0,14);M.tub(0,0,5,5,4.300,3.400,FU,MAT,0,14);for(const[z,r]of[[1.500,3.800],[8,3.950]])M.tub(0,0,z,1,r,r,[70,72,78],LLUENT,0,14);M.tub(0,0,10,.9,5.200,5.200,FU2,LLUENT,0,18);disc(M,0,0,10.950,4.500,[196,152,104],18);for(let i=0;i<5;i++)got(M,cos(i*1.400)*(2+i%2),sin(i*1.400)*(2+i%2),10.950,i==3);disc(M,-.3,.2,11,.9,[60,62,68],8)});
}
nova('camio',M=>{const B=[238,238,232];M.capsa(0,0,4,60,14,3,0,[44,46,50]);M.capsa(-10,0,7,42,22.500,25,0,[255,255,255],LLUENT,255);for(const s of[-1,1])M.capsa(-10,s*11,31.600,42.400,1,.9,0,B);M.capsa(-31.200,0,8,.5,20,22,0,[205,205,200]);M.capsa(-31.500,0,8,.4,.6,22,0,[70,72,76]);
 M.capsa(20.500,0,5,19,20.500,9,0,B,LLUENT);M.capsa(19.500,0,14,17,20,10,0,B,LLUENT,0,.88);M.capsa(27.600,0,14.500,2.500,18,7.500,0,[60,80,96],VIDRE,0,.9);for(const s of[-1,1]){M.capsa(20.500,s*9.900,15,8,.8,6,0,[60,80,96],VIDRE);M.capsa(26,s*12.500,13,1.500,2.500,5,0,[30,32,36]);M.capsa(30.200,s*7.500,7,.8,3.600,3,0,[255,246,214],FAR);M.capsa(-31.400,s*9,5,.8,3,2.500,0,[210,40,30],FRE);for(const x of[21,-16,-25])M.capsa(x,s*9.600,0,8.500,3,8.500,0,[24,25,28],MAT,0,.94)}M.capsa(30.500,0,4.500,1.600,20,2.500,0,[52,54,58])});
nova('pneu',M=>{for(const[z,c]of[[0,[34,35,38]],[6,[214,48,34]],[12,[34,35,38]]]){M.tub(0,0,z,5.6,11,11,c,MAT,0,14);M.tub(0,0,z+5.61,.1,5,5,[14,14,16],MAT,0,10)}});
nova('salt',M=>{const p=(x,y,z)=>[x,y,z];for(const[x0,z0,x1,z1]of[[-34,0,-4,12],[-4,12,6,12],[6,12,30,0]]){const f=[p(x0,-54,z0),p(x1,-54,z1),p(x1,54,z1),p(x0,54,z0)];M.q(f,nrm(...f),[[0,0],[1,0],[1,3],[0,3]],[186,142,92],C.grava,255)}for(const s of[-1,1])M.t([p(-34,54*s,0),p(-4,54*s,12),p(6,54*s,12)],[0,s,0],null,[140,102,62]),M.t([p(-34,54*s,0),p(6,54*s,12),p(30,54*s,0)],[0,s,0],null,[140,102,62])});
const buc=(M,L,W,h,c,c2,col)=>{const n=12,f=t=>W/2*(t<.35?1-.18*(1-t/.35)**2:sqrt(max(0,1-((t-.35)/.65)**2.1))),X=t=>-L/2+L*t;for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,A=f(a),B=f(b);for(const s of[-1,1])M.q([[X(a),A*s*.75,0],[X(b),B*s*.7,0],[X(b),B*s,h],[X(a),A*s,h]],nrmL([0,s,.35]),null,c,LLUENT,col?255:0);M.q([[X(a),-A,h],[X(b),-B,h],[X(b),B,h],[X(a),A,h]],[0,0,1],null,c2)}M.q([[X(0),-f(0),0],[X(0),f(0),0],[X(0),f(0),h],[X(0),-f(0),h]],[-1,0,0],null,c)};const nrmL=n=>{const l=hypot(...n);return n.map(v=>v/l)};
nova('veler',M=>{buc(M,76,22,9,[255,255,255],[214,190,150],1);M.capsa(2,0,9,30,12,4.5,0,[246,246,242],LLUENT,0,.82);M.capsa(3,0,10.4,24,12.3,1.6,0,[30,42,54],VIDRE);M.capsa(-22,0,9.1,18,12,.6,0,[120,88,58]);M.tub(9,0,9,92,.9,.6,[226,230,232],MAT,0,6);M.capsa(-9,0,21,38,2.6,2.6,0,[44,82,130]);M.capsa(9,0,58,1,17,.8,0,[210,214,218])});
nova('llanxa',M=>{buc(M,58,20,10,[255,255,255],[236,232,222],1);M.capsa(4,0,10,20,14,6,0,[250,250,248],LLUENT,0,.8);M.capsa(12,0,11,7,13,5,0,[28,42,56],VIDRE,0,.8);M.capsa(-15,0,10,16,14,1.4,0,[196,150,104]);M.capsa(-29,0,5,6,6,9,0,[40,44,50]);M.capsa(-14,-4,11,5,4,4,0,[245,245,240]);M.capsa(-14,4,11,5,4,4,0,[245,245,240])});
nova('vago',M=>{M.capsa(0,0,3,198,31,25,0,[242,243,244],LLUENT,0,.97);M.capsa(0,0,12,190,31.6,9,0,[26,34,44],VIDRE);M.capsa(0,0,5,199,31.7,4,0,[208,52,38]);for(const x of[-70,-10,50])M.capsa(x,0,28,38,18,4,0,[176,182,188],C.xapa,0,.95);M.capsa(86,0,28,12,14,3,0,[120,126,132]);for(const x of[-60,60])M.capsa(x,0,0,34,24,4,0,[38,40,44])});
nova('heli',M=>{M.bola(4,0,0,42,18,16,[44,108,62],LLUENT,0,14,9);M.bola(24,0,3,22,15.5,13,[26,38,50],VIDRE,0,12,7);M.capsa(-66,0,0,74,8,8,0,[40,100,56],LLUENT,0,.8);M.capsa(-102,0,2,14,3,24,0,[250,250,248]);M.capsa(-100,0,8,10,34,2,0,[44,108,62]);M.capsa(-8,0,14,20,12,8,0,[34,84,48]);for(const s of[-1,1])M.capsa(4,16*s,-22,70,2.4,2.4,0,[40,44,48]);M.capsa(-14,0,-4,10,37,9,0,[250,250,248])});
nova('pales',M=>{for(const r of[0,PI/2])M.capsa(0,0,24,176,6.5,1,r,[36,38,42]);M.tub(0,0,18,8,4,3,[60,64,70])});
nova('llitera',M=>{M.capsa(0,0,4,40,18,4,0,[245,246,243]);M.capsa(0,0,1,42,20,3,0,[236,122,30])});

/* ---- Decorat fix: barques al port i para-sols a la platja ---- */
const FIX=[],GFIX=new Map(),posaF=o=>{if(Nits.dins(o.x,o.y,12))return;const k=floor(o.x/QM)+floor(o.y/QM)*100;(GFIX.get(k)||(GFIX.set(k,[]),GFIX.get(k))).push(o);FIX.push(o)};
{const T=K.TERRA,mar=(x,y)=>x>30&&y>30&&x<K.WW-30&&y<K.WH-30&&!T.some(p=>dinsPol(p,x,y)),r=llavor(8);for(const p of T)for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if(max(a[0],b[0])<8900||min(a[0],b[0])>14700||max(a[1],b[1])<15600)continue;const L=hypot(b[0]-a[0],b[1]-a[1]),t=[(b[0]-a[0])/L,(b[1]-a[1])/L];for(const s of[-1,1]){const n=[-t[1]*s,t[0]*s];for(let d=22;d<L-14;d+=31){const x=a[0]+t[0]*d,y=a[1]+t[1]*d;if(!mar(x+n[0]*14,y+n[1]*14))break;if(K.roca(x-n[0]*8,y-n[1]*8))continue;if(r()<.2||![20,60,100,150].every(k=>mar(x+n[0]*k,y+n[1]*k)))continue;let prop=false;for(let k=200;k<900;k+=60)if(!mar(x+n[0]*k,y+n[1]*k)){prop=true;break}if(!prop)continue;const v=r()<.6,X=x+n[0]*(v?48:40),Y=y+n[1]*(v?48:40);if(FIX.some(o=>hypot(o.x-X,o.y-Y)<27))continue;posaF({p:v?'veler':'llanxa',x:X,y:Y,r:atan2(n[1],n[0])+(r()<.5?PI:0),s:.86+r()*.3,c:rgb(['#f6f6f2','#f6f6f2','#23446e','#8c2b26','#e9edf0','#2d5b52'][floor(r()*6)]),b:1})}}}
 // Patins de vela en fila, a prop de l'aigua
 for(const z of ZT)if(z.t=='s')for(let x=16950,n=0;x<17900&&n<16;x+=36){if(x<z.bb.x||x>z.bb.x+z.bb.w)continue;const vora=u=>{for(let y=z.bb.y+z.bb.h;y>z.bb.y;y-=4)if(dinsPol(z.p[0],u,y))return y;return 0},y=vora(x),y2=vora(x+30);if(!y||!y2||!dinsPol(z.p[0],x,y-150))continue;const a=atan2(y2-y,30),t=[-sin(a),cos(a)];n++;posaF({p:'pati',x:x-t[0]*88,y:y-t[1]*88,r:a+PI/2+(r()-.5)*.09,s:1,c:rgb(['#e2574c','#2f6fb0','#f0b51f','#2f8f6b','#f4f4f0','#e07a2a'][floor(r()*6)])})}
}

/* ---- Mobiliari dels carrers ---- */
nova('contenidor',M=>{const c=[74,80,80];M.capsa(0,0,1.6,13,10,9.4,0,c,MAT,0,1.05);M.capsa(0,0,11,14,11,1.6,0,[255,255,255],LLUENT,255,.94);M.capsa(0,-1.4,12.6,11,4.6,1,0,[255,255,255],LLUENT,255,.8);M.capsa(0,5.6,9.6,11,1,1.2,0,[40,44,46]);for(const x of[-5,5])for(const y of[-3.6,3.6])M.capsa(x,y,0,1.8,1,1.8,0,[28,29,31])});
nova('paperera',M=>{M.tub(0,0,0,8.2,2.2,2.6,[52,84,72],MAT,0,9);M.tub(0,0,8.21,.1,1.9,1.9,[20,24,24],MAT,0,9);M.capsa(-2.8,0,0,.8,.8,10.5,0,[60,66,70])});
nova('bustia',M=>{M.tub(0,0,0,1.4,3.6,3.6,[50,52,56],MAT,0,12);M.tub(0,0,1.4,10,3.3,3.3,[246,196,20],LLUENT,0,12);M.tub(0,0,11.4,1.5,3.7,2.2,[250,204,30],LLUENT,0,12);M.capsa(3.3,0,8.4,.5,3.4,.8,0,[24,26,40])});
nova('armari',M=>{M.capsa(0,0,0,5,11,1,0,[120,118,112]);M.capsa(0,0,1,4.4,10.4,12,0,[176,178,168]);M.capsa(0,0,13,5.2,11.2,.8,0,[196,198,190]);M.capsa(2.3,0,2,.2,.3,10,0,[90,92,88])});
nova('pilona',M=>{M.tub(0,0,0,8,1.2,1.1,[50,54,58],MAT,0,8);M.tub(0,0,6,1.1,1.3,1.3,[236,236,230],MAT,0,8);M.bola(0,0,8,1.2,1.2,.9,[50,54,58],MAT,0,8,3,0)});
nova('senyal',M=>{M.tub(0,0,0,25,.6,.6,[150,154,158],MAT,0,6);M.capsa(.8,0,18.6,.5,6.4,6.4,0,[255,255,255],MAT,255);M.capsa(1.1,0,20.9,.3,4.4,1.7,0,[250,250,248])});
nova('jardinera',M=>{M.capsa(0,0,0,13,13,7,0,[186,178,164],C.arrebossat,0,1.06);M.capsa(0,0,7.02,11.6,11.6,.1,0,[70,52,38])});
nova('casc',M=>{M.bola(0,0,0,1.750,1.500,1.700,[255,255,255],LLUENT,255,10,7);M.bola(.750,0,.100,1.200,1.250,.700,[24,28,34],VIDRE,0,8,5)});
nova('moto',M=>{const g=[30,31,34];for(const x of[-6.6,6.6]){M.capsa(x,0,.6,4.6,1.5,3.6,0,g);M.capsa(x,0,0,2.6,1.5,4.8,0,g)}M.capsa(-1,0,2.6,8,2.4,3,0,[70,72,76]);M.capsa(-3.6,0,5.4,7.4,3.2,1.6,0,g,MAT,0,.9);M.capsa(1.6,0,4.6,4.4,3.2,3.4,0,[255,255,255],LLUENT,255,.8);M.capsa(-7,0,4.8,3.4,2.4,1.4,0,[255,255,255],LLUENT,255,.8);M.capsa(5.4,0,3.6,3.2,2.2,4.4,0,[255,255,255],LLUENT,255,.8);M.capsa(4.2,0,8.4,.8,7.6,.7,0,g);M.capsa(6.2,0,7,1,2,1.6,0,[240,240,230],LLUENT);M.capsa(-8.6,0,5,.5,1.6,.8,0,[200,30,24],LLUENT);for(const s of[-1,1])M.capsa(5,s*3.6,9,.8,1.4,.8,0,[150,170,186],LLUENT)});
nova('bicis',M=>{const cs=[[206,54,44],[40,110,170],[240,240,236],[36,38,42]];for(let i=0;i<4;i++){const y=(i-1.5)*4.6,c=cs[i];for(const x of[-5,5])for(let k=0;k<6;k++){const a=k/6*2*PI;M.capsa(x+cos(a)*3.1,y,3.4+sin(a)*3.1-.5,abs(sin(a))*2.6+.7,.45,abs(cos(a))*2.6+.7,0,[26,27,30])}M.capsa(0,y,6.4,7.6,.6,.7,0,c);M.capsa(-1.4,y,3.4,5,.6,.7,0,c);M.capsa(-2.6,y,8,3,1.5,.7,0,[30,30,32]);M.capsa(4.4,y,8.8,.6,4.2,.5,0,[30,30,32]);M.capsa(5.4,y+2.2,0,.6,.6,7,0,[150,154,158]);M.capsa(3.4,y+2.2,7,4.6,.6,.6,0,[150,154,158])}});
nova('banyista',M=>{const p=[214,160,120];M.capsa(-1,0,.7,5.4,3.6,1.5,0,[255,255,255],MAT,255,.86);M.capsa(2.6,0,.7,2.4,4.2,1.5,0,p,MAT,0,.86);M.bola(5.8,0,1.6,1.3,1.15,1.2,p,MAT,0,8,5,-.6);M.bola(6.4,0,1.4,1.4,1.4,1.1,[62,42,28],MAT,0,8,5,-.6);for(const s of[-1,1]){M.capsa(-6.4,s*1.1,.5,6.6,1.35,1.2,s*.06,p,MAT,0,.86);M.capsa(3.4,s*3.1,.5,5.4,.95,.9,s*-.9,p,MAT,0,.9)}});
nova('tovallola',M=>{M.capsa(0,0,0,20,9.4,.5,0,[255,255,255],MAT,255);for(const x of[-7.4,-4.6,4.6,7.4])M.capsa(x,0,.12,1.3,9.42,.5,0,[250,246,236])});
nova('noray',M=>{M.tub(0,0,0,1,3.4,3.4,[60,62,66],MAT,0,10);M.tub(0,0,1,4.4,1.7,1.5,[38,40,44],MAT,0,10);M.tub(0,0,5.4,1.4,2.7,2.3,[38,40,44],MAT,0,10);for(let i=0;i<3;i++)M.tub(0,0,1.2+i*.7,.6,2.2,2.2,[206,186,146],MAT,0,10)});nova('xarxa',M=>{M.bola(0,0,0,13,8,3.4,[38,92,96],C.tanca,255,9,3,0);M.bola(7,5,0,7,6,2.6,[52,112,92],C.tanca,255,8,3,0);for(let i=0;i<7;i++){const a=i*.9;M.bola(cos(a)*9,sin(a)*6,2.6,1.1,1.1,1.1,[236,126,40],MAT,0,6,4)}});nova('caixes',M=>{for(const[x,y,z,a,c]of[[0,0,0,.1,[60,120,176]],[0,.6,4.4,.25,[232,232,226]],[11,3,0,.5,[60,120,176]],[1,9.5,0,-.2,[214,84,54]]]){M.capsa(x,y,z,10,7,4.2,a,c);M.capsa(x,y,z+4.21,8.8,5.8,.1,a,fosc(c,.55))}});
nova('pati',M=>{const w=[248,248,244],f=t=>2.7*(t<.16?.25+.75*sqrt(t/.16):t>.8?max(.08,1-((t-.8)/.2)**1.7):1),X=t=>-28+56*t;for(const s of[-1,1]){const cy=s*6.6,n=12;for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,A=f(a),B=f(b);for(const k of[-1,1])M.q([[X(a),cy+k*A*.5,.4],[X(b),cy+k*B*.5,.4],[X(b),cy+k*B,3.6],[X(a),cy+k*A,3.6]],nrmL([0,k,.2]),null,w,LLUENT);for(const k of[-1,1])M.q([[X(a),cy,4.6],[X(b),cy,4.6],[X(b),cy+k*B,3.6],[X(a),cy+k*A,3.6]],nrmL([0,k*.35,1]),null,[255,255,255],LLUENT,255)}}
 for(const x of[-17,-8,1,10,18])M.capsa(x,0,4,2.6,14.6,1.1,0,[176,122,70]);M.tub(18,0,5,64,.6,.35,[206,210,212],MAT,0,6,-2.5);M.capsa(-6,3.2,5.2,30,1.9,1.7,.05,[250,250,246]);M.capsa(-6,3.2,6.4,26,1,.8,.05,[52,96,150])});
nova('pilota',M=>{for(let i=0;i<8;i++){const a=i/8*2*PI,b=(i+1)/8*2*PI,c=i%2?[255,255,255]:[230,60,50];for(let j=0;j<5;j++){const P=(t,k)=>{const s=(k/5-.5)*PI;return[cos(t)*cos(s)*2.3,sin(t)*cos(s)*2.3,2.3+sin(s)*2.3]},p=[P(a,j),P(b,j),P(b,j+1),P(a,j+1)];M.q(p,p.map(q=>[q[0]/2.3,q[1]/2.3,(q[2]-2.3)/2.3]),null,c)}}});
{const r=llavor(77);for(const o of FIX.filter(o=>o.p=='veler'||o.p=='llanxa')){if(r()<.35)continue;for(let d=20;d<90;d+=3){let fet=0;for(const s of[1,-1]){const x=o.x+cos(o.r)*d*s,y=o.y+sin(o.r)*d*s;if(K.TERRA.some(p=>dinsPol(p,x,y))){const q=r(),X=x+cos(o.r)*5*s,Y=y+sin(o.r)*5*s;posaF({p:'noray',x:X,y:Y,r:0,s:1});if(q<.3){const u=X+cos(o.r)*17*s,v=Y+sin(o.r)*17*s;if(K.TERRA.some(p=>dinsPol(p,u,v))&&!(K.viaProp(u,v,200)?.d<60))posaF({p:q<.16?'xarxa':'caixes',x:u,y:v,r:q*20,s:1})}fet=1;break}}if(fet)break}}}
/* ---- Coses i gent de la platja ----
   t: a quina foscor marxa cadascú (0 a 1). De dia hi són tots i de nit no hi queda ningú */
[[214,160,120],[176,118,80],[236,190,156]].forEach((p,i)=>nova('banyista'+(i||''),M=>{const h=[[62,42,28],[24,18,16],[206,160,86]][i],ll=i>0;M.capsa(-1,0,.7,5.4,3.6,1.5,0,[255,255,255],MAT,255,.86);M.capsa(2.6,0,.7,2.4,4.2,1.5,0,ll?[255,255,255]:p,MAT,ll?255:0,.86);M.capsa(1.2,0,.8,1.4,3.5,1.3,0,p);M.bola(5.8,0,1.6,1.3,1.15,1.2,p,MAT,0,8,5,-.6);M.bola(6.5,0,1.4,ll?2:1.4,ll?1.9:1.4,1.1,h,MAT,0,8,5,-.6);for(const s of[-1,1]){M.capsa(-6.4,s*1.1,.5,6.6,1.35,1.2,s*.06,p,MAT,0,.86);const o=i==2&&s>0;M.capsa(o?5.4:3.4,s*(o?2.4:3.1),.5,5.4,.95,.9,s*(o?.5:-.9),p,MAT,0,.9)}}));
nova('nevera',M=>{M.capsa(0,0,0,5,3.4,3.4,0,[255,255,255],LLUENT,255);M.capsa(0,0,3.4,5.3,3.7,.9,0,[244,246,246],LLUENT);M.capsa(0,3.4,0,3.4,2.2,2.6,.3,[206,150,74],MAT,0,.8)});
nova('castell',M=>{const c=[176,146,102];M.capsa(0,0,0,7,7,1.8,.2,c,C.grava,0,.86);for(const[x,y,h]of[[-2.6,-2.6,4],[2.6,-2.6,3.4],[2.6,2.6,4.2],[-2.6,2.6,3.2],[0,0,5]])M.tub(x,y,0,h,1.3,.9,c,C.grava,0,7);M.tub(6,1,0,2.2,1,1.3,[220,60,50],LLUENT,0,8)});
nova('nedador',M=>{const p=[208,156,118];M.bola(0,0,.6,1.35,1.2,1.5,p,MAT,0,8,5);M.bola(-.3,0,1,1.5,1.4,1.4,[255,255,255],MAT,255,8,5);M.bola(-1,0,-.6,2,3.1,1.1,p,MAT,0,8,4);for(let i=0;i<12;i++){const a=i/12*2*PI,b=(i+1)/12*2*PI,R=(q,k)=>[cos(q)*k*1.2,sin(q)*k,.25],k=3.6+sin(i*2.4)*.5;if(i%4!=3)M.q([R(a,k),R(b,k),R(b,k+.5),R(a,k+.5)],[0,0,1],null,[176,216,208])}});
nova('socorrista',M=>{const w=[238,238,232],v=[206,44,36];for(const x of[-5,5])for(const y of[-5,5])M.tub(x,y,0,23,.8,.7,w,MAT,0,6,-x*.2,-y*.2);M.capsa(0,0,20,12,12,1,0,[176,136,88]);for(let i=0;i<5;i++)M.capsa(7+(4-i)*1.7,0,2+i*4,1.6,6,.7,0,[176,136,88]);for(const s of[-1,1]){M.capsa(0,s*5.6,26,12,.6,.8,0,v);M.capsa(-3,s*4.6,21,.8,.8,15,0,w);M.capsa(4,s*4.6,21,.8,.8,15,0,w)}M.capsa(-5.6,0,26,.6,11.6,.8,0,v);M.capsa(.5,0,36,14,14,.9,0,v,LLUENT);M.capsa(.5,0,36.9,14,4,.1,0,w);M.capsa(-1,0,21,4,6,4,0,w);M.tub(-6,6,20,30,.4,.3,w,MAT,0,5);M.capsa(-2.6,6,44,6.4,.3,4.4,0,[60,170,80]);M.capsa(3,8,1,8,3,1.4,.2,[240,120,30],LLUENT)});
nova('dutxa',M=>{M.capsa(0,0,0,16,16,.9,0,[170,132,92]);for(let i=0;i<5;i++)M.capsa(0,i*3.2-6.4,.9,16,.3,.1,0,[96,70,44]);M.tub(0,0,.9,20,1,.9,[196,202,206],LLUENT,0,8);for(const s of[-1,1]){M.capsa(s*2.4,0,20,4.6,.7,.7,0,[196,202,206],LLUENT);M.tub(s*4.6,0,19,1.1,1.3,.6,[176,184,188],LLUENT,0,8)}});
nova('porteria',M=>{const w=[240,240,236];for(const s of[-1,1]){M.tub(0,s*22,0,18,.9,.9,w,MAT,0,7);M.capsa(-5,s*22,0,10,.6,.6,0,w)}M.capsa(0,0,17.2,1.4,45,1.4,0,w);M.capsa(-10,0,0,.6,44,.6,0,w)});nova('f_porteria',M=>{const q=(a,b,c,d,n)=>M.q([a,b,c,d],n,[[0,0],[5,0],[5,2],[0,2]],[214,220,222],C.malla,255);q([0,-22,17.6],[0,22,17.6],[-10,22,0],[-10,-22,0],[-.8,0,.5]);for(const s of[-1,1])M.t([[0,s*22,17.6],[0,s*22,0],[-10,s*22,0]],[0,s,0],[[0,0],[0,2],[1.2,2]],[214,220,222],C.malla,255)});
// Material de les pistes: porteria de futbol sala, cistella, xarxa de tennis, banderí, focus i graderia. L'origen és la línia de fons, mirant cap a +x
nova('porteria_s',M=>{for(const s of[-1,1]){for(let i=0;i<5;i++)M.tub(0,s*12.4,i*3.2,3.2,.55,.55,i%2?[206,52,44]:[240,240,236],MAT,0,6);M.capsa(-3.5,s*12.4,0,7,.4,.4,0,[210,210,206]);M.t([[0,s*12.4,16],[0,s*12.4,15.4],[-7,s*12.4,0]],[0,s,0],[[0,0],[0,1],[1,1]],[210,210,206])}for(let i=0;i<7;i++)M.capsa(0,(i-3)*3.7,15.4,1,3.7,1,0,i%2?[240,240,236]:[206,52,44]);M.capsa(-7,0,0,.5,25,.5,0,[210,210,206])});
nova('f_porteria_s',M=>{M.q([[0,-12.4,16],[0,12.4,16],[-7,12.4,0],[-7,-12.4,0]],[-.8,0,.5],[[0,0],[3,0],[3,2],[0,2]],[224,228,230],C.malla,255);for(const s of[-1,1])M.t([[0,s*12.4,16],[0,s*12.4,0],[-7,s*12.4,0]],[0,s,0],[[0,0],[0,2],[1,2]],[224,228,230],C.malla,255)});
nova('cistella',M=>{const f=[58,74,96];M.capsa(-6,0,0,4,4,1,0,[120,120,118]);M.tub(-6,0,0,27,1.1,.9,f,MAT,0,8);M.capsa(1,0,25.6,14,1.1,1.1,0,f);M.capsa(1,0,29,14,.6,.6,0,f);M.capsa(9.2,0,23.2,.6,14.4,8.6,0,[238,240,238]);for(const[y,z,w,h]of[[0,24.6,4.8,.4],[0,27.8,4.8,.4],[-2.3,24.6,.4,3.6],[2.3,24.6,.4,3.6]])M.capsa(9.55,y,z,.3,w,h,0,[206,60,44]);for(let i=0;i<10;i++){const a=(i+.5)/10*2*PI;M.capsa(12.6+cos(a)*1.9,sin(a)*1.9,24.3,1.3,.4,.4,a+PI/2,[222,84,34])}M.capsa(10.2,0,24.3,1.2,.8,.5,0,[222,84,34])});
nova('f_cistella',M=>{for(let i=0;i<8;i++){const a=i/8*2*PI,b=(i+1)/8*2*PI,P=(t,q,z)=>[12.6+cos(t)*q,sin(t)*q,z];M.q([P(a,1.9,24.3),P(b,1.9,24.3),P(b,1.2,20.8),P(a,1.2,20.8)],[cos(a),sin(a),.3],[[i/4,0],[(i+1)/4,0],[(i+1)/4,.7],[i/4,.7]],[246,246,242],C.malla,255)}});
nova('xarxa_t',M=>{for(const s of[-1,1])M.tub(0,s*51,0,9,.7,.6,[44,72,58],MAT,0,7);M.capsa(0,0,7.6,.6,102,.8,0,[248,248,244]);M.capsa(0,0,0,.4,.5,7.6,0,[248,248,244])});
nova('f_xarxa_t',M=>M.q([[0,-51,.3],[0,51,.3],[0,51,7.8],[0,-51,7.8]],[1,0,0],[[0,0],[13,0],[13,1],[0,1]],[38,44,46],C.malla,255));
nova('banderi',M=>{M.tub(0,0,0,12,.25,.25,[240,226,90],MAT,0,5);M.q([[0,0,12],[3.4,0,10.8],[3.4,0,10.6],[0,0,9.2]],[0,1,0],null,[218,60,44]);M.q([[0,0,12],[0,0,9.2],[3.4,0,10.6],[3.4,0,10.8]],[0,-1,0],null,[218,60,44])});
nova('focus_c',M=>{M.capsa(0,0,0,5,5,1.4,0,[170,168,160],C.formigo||MAT);M.tub(0,0,0,96,1.7,1,[150,158,164],MAT,0,8);M.capsa(1.4,0,92,1,17,7,0,[92,100,108]);for(let i=0;i<4;i++)for(const z of[92.6,96])M.capsa(2.3,(i-1.5)*4,z,.8,3,2.6,0,[250,244,220],LLUENT)});
nova('grada_t',M=>{for(let i=0;i<4;i++){M.capsa(-15+i*10,0,0,10,98,2.6+i*2.8,0,fosc([188,112,82],1.06-i*.05));M.capsa(-13+i*10,0,2.6+i*2.8,4.4,96,.7,0,[222,206,186])}});
for(const p of K.ESPORT||[])for(const q of p.peces||[]){posaF(q);if(PL['f_'+q.p])posaF({...q,p:'f_'+q.p})}
nova('volei',M=>{for(const s of[-1,1]){M.tub(0,s*38,0,21,.9,.8,[52,84,150],MAT,0,7);M.tub(0,s*38,3,8,1.6,1.6,[230,190,50],MAT,0,8)}M.capsa(0,0,19,.5,76,1.1,0,[246,246,240]);M.capsa(0,0,12,.4,76,.6,0,[246,246,240])});nova('f_volei',M=>M.q([[0,-38,12],[0,38,12],[0,38,19],[0,-38,19]],[1,0,0],[[0,0],[9,0],[9,.8],[0,.8]],[60,66,70],C.malla,255));
nova('pilota_v',M=>M.bola(0,0,0,1.7,1.7,1.7,[246,226,110],MAT,0,9,6));
// Matoll de duna: tija seca amb brins; i mata de fulla grisa
nova('f_borro',M=>{const r=llavor(9);for(let k=0;k<30;k++){const a=r()*6.28,l=5+r()*7,x=(r()-.5)*7,y=(r()-.5)*7,w=.55,h=4+r()*7,c=mescla([150,142,84],[112,122,66],r());M.t([[x-sin(a)*w,y+cos(a)*w,.2],[x+sin(a)*w,y-cos(a)*w,.2],[x+cos(a)*l,y+sin(a)*l,h]],[cos(a)*.3,sin(a)*.3,.9],null,k%4?c:[196,174,112])}});
nova('f_salat',M=>cartes(M,13,0,0,.5,8,8,5,8,C.fulla,[[128,126,92],[104,106,72],[150,138,98]],.4));
// Blocs de pedrera, caironuts i clars, per a les esculleres del port
for(const v of[0,1,2,3])nova('bloc'+v,M=>{const r=llavor(40+v),n=5+v%2,A=[1,.98,.68].map((k,j)=>[...Array(n)].map((_,i)=>{const a=(i+.25*r())/n*2*PI,q=k*(.82+r()*.3);return[cos(a)*11.5*q,sin(a)*8.8*q,[-3,2.2,4.6][j]+r()*.9]})),T=[[150,142,127],[134,128,117],[160,150,131],[143,132,118]][v],f=(p,k)=>{const N=nrm(...p);M.t(p,N,null,fosc(T,k*(.62+.4*max(0,N[2])**2)),MAT,255)};for(let j=0;j<2;j++)for(let i=0;i<n;i++){const k=(i+1)%n,c=.86+r()*.16;f([A[j][i],A[j][k],A[j+1][k]],c);f([A[j][i],A[j+1][k],A[j+1][i]],c)}const o=[(r()-.5)*4,(r()-.5)*3,5.2+r()*1.2];for(let i=0;i<n;i++)f([o,A[2][i],A[2][(i+1)%n]],.9+r()*.14)});
nova('roca',M=>{const r=llavor(5),n=7,A=[];for(let j=0;j<3;j++)A.push([...Array(n)].map((_,i)=>{const a=i/n*2*PI+j*.3,k=[1.05,.95,.5][j]*(.78+r()*.4);return[cos(a)*9*k,sin(a)*8*k,[-3,3.4,7][j]+r()*1.6]}));const cn=(p,c)=>M.t(p,nrm(...p),p.map(q=>[q[0]/30,q[1]/30]),c,C.grava,255);for(let j=0;j<2;j++)for(let i=0;i<n;i++){const k=(i+1)%n,c=[[172,168,160],[150,146,138],[190,184,172]][(i+j)%3];cn([A[j][i],A[j][k],A[j+1][k]],c);cn([A[j][i],A[j+1][k],A[j+1][i]],c)}for(let i=1;i<n-1;i++)cn([A[2][0],A[2][i],A[2][i+1]],[186,181,172])});
// Tram de 24 de la barana del passeig: muret de pedra, muntants i dos passamans
nova('barana_mar',M=>{M.capsa(0,0,0,24.4,4.4,5,0,[206,196,176],C.pedra);M.capsa(0,0,5,24.4,5.2,.9,0,[222,214,198]);for(const x of[-8,0,8])M.capsa(x,0,5.9,.7,.7,7.4,0,[70,78,84]);for(const z of[9.4,13])M.capsa(0,0,z,24.4,.8,.7,0,[70,78,84],LLUENT)});
nova('banc_mar',M=>{for(let i=0;i<3;i++)M.capsa(0,i*1.7-1.7,3.6,17,1.3,.6,0,[186,142,92]);for(const s of[-1,1])M.capsa(s*7,0,0,1.6,5,3.6,0,[196,190,178])});
const COLP=['#d9402f','#2f7fc0','#f0b51f','#2f8f6b','#e06a9a','#f08030','#f4f1e6','#27468c'].map(rgb),COLT=['#2f7fc0','#e2574c','#f0b51f','#54a88a','#e8e0d0','#8a5aa8','#e58fb0','#2f4f86'].map(rgb),COLB=['#1f3f8a','#c23a34','#1c1d22','#2f8f6b','#e0a020','#d8569a'].map(rgb),COLR=['#d9402f','#2f7fc0','#f0b51f','#2f8f6b','#e06a9a','#1c1d22'];
const GPLA=[],NEDA=[],PASPLA=[],VOLEI=[];
{const r=llavor(808),tria=l=>l[floor(r()*l.length)],lloc=[],GR=new Map(),k2=(x,y)=>floor(x/60)+floor(y/60)*1000,prop=(x,y,d)=>{for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)for(const o of GR.get(k2(x+a*60,y+b*60))||[])if(hypot(o[0]-x,o[1]-y)<d+o[2])return true;return false},ocupa=(x,y,d)=>{const k=k2(x,y);(GR.get(k)||(GR.set(k,[]),GR.get(k))).push([x,y,d])};
 for(const o of FIX)if(o.p=='pati'){ocupa(o.x,o.y,20);ocupa(o.x+cos(o.r)*22,o.y+sin(o.r)*22,16);ocupa(o.x-cos(o.r)*22,o.y-sin(o.r)*22,16)}
 // Porteries i xarxes de vòlei (la primera, on són de debò) i cadires de vigilància
 const fix=(p,x,y,a,d=20)=>{posaF({p,x,y,r:a,s:1});if(PL['f_'+p])posaF({p:'f_'+p,x,y,r:a,s:1});ocupa(x,y,d)},GA=atan2(-.3,.954);
 for(const[x,y,s]of[[18113,14948,1],[18395,14858,0],[18184,15177,1],[18468,15087,0]])fix('porteria',x,y,GA+(s?0:PI),26);
 for(const[x,y]of[[17000,15560],[16975,15735],[20230,14370],[15660,15930]]){fix('volei',x,y,GA,40);VOLEI.push({x,y,a:GA,L:124,W:72,volei:1,joc:[0,1,2,3].map(k=>({x,y,a:0,n:(k*.29+x*.013)%1,roba:k%2?tria(COLR):'#d9a27c',pell:'#d9a27c',cab:['#2a1c14','#6b4426','#c69a55','#1a1a1c'][k],pan:tria(COLR)}))});for(const s of[-1,1])ocupa(x+cos(GA)*40*s,y+sin(GA)*40*s,40)}
 const perX=x=>VORA.reduce((a,q)=>abs(q.x-x)<abs(a.x-x)?q:a,VORA[0]);
 if(VORA.length)for(const x of[8900,15300,17620,18720,20060,21300]){const q=perX(x);if(q.f<200)continue;fix('socorrista',q.x-q.nx*128,q.y-q.ny*128,atan2(q.ny,q.nx),22)}
 for(const t of TARIMA){const a=atan2(t.b[1]-t.a[1],t.b[0]-t.a[0]);fix('dutxa',t.a[0]+sin(a)*22,t.a[1]-cos(a)*22,a,14);fix('paperera',t.a[0]-sin(a)*17,t.a[1]+cos(a)*17,a,6);const n=ceil(hypot(t.b[0]-t.a[0],t.b[1]-t.a[1])/20);for(let i=0;i<=n;i++)ocupa(lerp(t.a[0],t.b[0],i/n),lerp(t.a[1],t.b[1],i/n),12)}
 for(const p of PEUP)if(p.bb.y>13500)p.pts?.forEach((b,i)=>{if(!i)return;const a=p.pts[i-1],n=ceil(hypot(b[0]-a[0],b[1]-a[1])/25);if(aSorra(...a)||aSorra(...b))for(let j=0;j<=n;j++)ocupa(lerp(a[0],b[0],j/n),lerp(a[1],b[1],j/n),12)});
 // Matolls: brins i mates damunt la terra fosca
 for(const m of MATOLL){const n=round(3+m[2]*m[2]/70);for(let i=0;i<n;i++){const a=r()*6.28,d=sqrt(r())*m[2]*.85,x=m[0]+cos(a)*d,y=m[1]+sin(a)*d;if(K.topa(x,y,4)||aFesta(x,y)||alClub(x,y)||!aSorra(x,y))continue;posaF({p:r()<(m[3]?.5:.25)?'f_salat':'f_borro',x,y,r:r()*6,s:.4+r()*.55,c:undefined})}ocupa(m[0],m[1],m[2])}
 // Esculleres del port: blocs damunt del terra ja pintat de roca
 for(const z of ZT)if(z.t=='r'){const e=14.5,SF=K.ZONES.find(q=>q.id=='selfie'),O=[[9,0],[-9,0],[0,9],[0,-9]],enZ=(x,y)=>dinsPol(z.p[0],x,y),enT=(x,y)=>K.TERRA.some(p=>dinsPol(p,x,y));for(let y=z.bb.y-8;y<z.bb.y+z.bb.h+8;y+=e)for(let x=z.bb.x-8;x<z.bb.x+z.bb.w+8;x+=e){const X=x+(r()-.5)*8,Y=y+(r()-.5)*8,q=enZ(X,Y),s=.75+r()*.5;if(r()<.04||!q&&(enT(X,Y)||!O.some(([a,b])=>enZ(X+a,Y+b)))||q&&O.some(([a,b])=>!enZ(X+a,Y+b)&&enT(X+a,Y+b))||K.topa(X,Y,8,1)||SF&&hypot(SF.x-X,SF.y-Y)<25)continue;posaF({p:'bloc'+floor(r()*4),x:X,y:Y,r:r()*6,s,z:s*(.42+r()*.3)})}}
 // Escullera, on el mar arriba gairebé a la via
 for(const q of VORA)if(ESCULL(q.x))for(let k=0;k<2;k++)if(r()<.62){const d=(k-.35)*15+(r()-.5)*7;posaF({p:'roca',x:q.x-q.nx*d,y:q.y-q.ny*d,r:r()*6,s:.6+r()*.75})}
 // Colles: una ombrel·la, les tovalloles al voltant mirant al mar i les coses. Com més a prop de l'aigua, més gent
 const T=()=>.06+r()*.8,num=x=>x>14460&&x<20900?3:x>20900?1.2:1.6;
 for(const q of VORA){if(ESCULL(q.x)||q.f<70)continue;const dens=num(q.x)*(.35+1.3*azar(floor(q.i/26),4));if(r()<dens*.14){for(let c=0;c<3;c++){const d=min(64+r()**1.9*210,q.f-46),x=q.x-q.nx*d,y=q.y-q.ny*d;if(d<62||prop(x,y,24)||aFesta(x,y)||alClub(x,y)||K.topa(x,y,16)||K.viaProp(x,y,91)?.d<80)continue;ocupa(x,y,24);const t=T(),m=atan2(q.ny,q.nx),omb=r()<.68,n=1+floor(r()*3.2),cu=(x,y)=>GPLA.push({x,y,q,t,f:q.f-d,a:m,n:r(),roba:r()<.5?tria(COLR):'#d9a27c',pell:'#d9a27c',cab:tria(['#2a1c14','#6b4426','#c69a55','#1a1a1c']),pan:tria(COLR)});
   if(omb)posaF({p:'para',x,y,r:r()*6,s:.72,c:tria(COLP),t});for(let k=0;k<n;k++){const a=m+PI/2*(k%2?1:-1)+(r()-.5)*.5,e=k<2?12:27,X=x+cos(a)*(omb?e+3:e-3)+q.nx*4,Y=y+sin(a)*(omb?e+3:e-3)+q.ny*4,g=m+PI+(r()-.5)*.35;posaF({p:'tovallola',x:X,y:Y,r:g,s:.88,c:tria(COLT),t});if(r()<.74)posaF({p:'banyista'+tria(['',1,2]),x:X,y:Y,r:g+(r()<.25?PI:0),s:.86,z:1.1,c:tria(COLB),t})}
   if(r()<.5)posaF({p:'nevera',x:x-q.nx*13+3,y:y-q.ny*13,r:r()*6,s:.8,c:tria(COLT),t});if(r()<.12)posaF({p:'pilota',x:x+q.nx*20,y:y+q.ny*20,r:0,s:.8,t});if(r()<.1&&d<140)posaF({p:'castell',x:q.x-q.nx*52,y:q.y-q.ny*52,r:r()*6,s:.8,t});cu(x-q.nx*8,y-q.ny*8);break}}
  if(r()<dens*.06&&!alClub(q.x-q.nx*20,q.y-q.ny*20)){const d=26+r()*r()*110;if(!K.TERRA.some(p=>dinsPol(p,q.x+q.nx*d,q.y+q.ny*d)))NEDA.push({x:q.x+q.nx*d,y:q.y+q.ny*d,a:r()*6.28,t:T()*.7,c:tria([[62,42,28],[24,18,16],[206,160,86],[240,240,236],[210,60,50]]),k:r()*9})}
  // Qui passeja arran d'aigua o s'hi està dret
  if(r()<dens*.022)PASPLA.push({i:q.i,v:r()<.72?(r()<.5?-1:1)*(9+r()*6):0,d:4+r()*16,t:T(),x:q.x,y:q.y,a:0,n:r(),roba:r()<.6?'#d9a27c':tria(COLR),pell:'#d9a27c',cab:tria(['#2a1c14','#6b4426','#c69a55','#1a1a1c']),pan:tria(COLR)})}
 // Passeig: la barana (els buits els diu index.html), els bancs i palmeres a cada parterre
 if(PASSEIG){for(const[u0,u1]of BA.trams){const n=max(1,round((u1-u0)/24)),w=(u1-u0)/n;for(let i=0;i<n;i++){const[x,y]=PASSEIG.P(u0+(i+.5)*w,BA.v);posaF({p:'barana_mar',x,y,r:PASSEIG.a,s:1})}}PASSEIG.l.forEach((l,i)=>{if(i%2){const[x,y]=PASSEIG.P(70+i*118+88,-35);posaF({p:'banc_mar',x,y,r:PASSEIG.a,s:1})}})}}
// On hi ha vorera prou ampla s'hi posen coses, sempre les mateixes. Es calcula carrer a carrer, en acostar-s'hi
const PAD=llenc(1,1).getContext('2d'),indexa=l=>{const m=new Map();for(const p of l){const b=p.bb;for(let y=floor(b.y/TR);y<=floor((b.y+b.h)/TR);y++)for(let x=floor(b.x/TR);x<=floor((b.x+b.w)/TR);x++){const k=x+y*4e3;(m.get(k)||(m.set(k,[]),m.get(k))).push(p)}}return(x,y)=>(m.get(floor(x/TR)+floor(y/TR)*4e3)||[]).some(p=>x>=p.bb.x&&y>=p.bb.y&&x<=p.bb.x+p.bb.w&&y<=p.bb.y+p.bb.h&&PAD.isPointInPath(p.cami,x,y))},enCalc=indexa(CALCA),enVor=indexa(VORER);
const GMOB=new Map(),GARE=new Map(),clau=(x,y)=>floor(x/QM)+floor(y/QM)*100,al=(m,k)=>m.get(k)||(m.set(k,[]),m.get(k));
if(CALCA.length)for(const e of ARES)if(!e.tun&&e.cl!='s'&&!e.fora&&e.L>70){const s=new Set();for(let t=0;t<=e.L;t+=60){const p=punt(e,t);s.add(clau(p.x,p.y))}for(const k of s)al(GARE,k).push(e)}
const lliure=(x,y,m)=>{let ok=!Nits.dins(x,y,m);if(ok)cerca(IE,{x:x-m,y:y-m,w:2*m,h:2*m},e=>{if(ok&&(dinsPol(e.pts,x,y)||[[m,0],[-m,0],[0,m],[0,-m]].some(([a,b])=>dinsPol(e.pts,x+a,y+b))))ok=false});if(ok)cerca(IF,{x:x-9,y:y-9,w:18,h:18},f=>{if(hypot(f.x-x,f.y-y)<m+3)ok=false});if(ok)cerca(IA,{x:x-20,y:y-20,w:40,h:40},f=>{if(hypot(f.x-x,f.y-y)<m+6)ok=false});return ok&&!K.ZONES.some(z=>hypot(z.x-x,z.y-y)<(z.r||20)+16)&&!PLACA.some(p=>dinsPol(p.so,x,y))&&!GR0.some(z=>x>z.bb.x-6&&y>z.bb.y-6&&x<z.bb.x+z.bb.w+6&&y<z.bb.y+z.bb.h+6&&dinsPol(z.so,x,y))};
const GR0=K.GRAONS||[],CMOTO=['#c22f26','#1f1f24','#f2f2ee','#2a5fa8','#e0a020','#3a7a56'];
// Contenidors: en pocs carrers, un sol grup per carrer i mai a prop d'una casa
const CASA0=LLOCS.find(l=>l.id=='casa')||{x:-1e6,y:0};// davant de casa, la vorera queda neta
// Bancs i aparcaments de bici: al Masnou gairebé només n'hi ha davant dels edificis municipals.
// Centre de cada edifici, segons Overture Maps, i fins a quina distància se n'hi posen
const MUNI=[[16099,14992],[16266,14566],[14125,12101],[17032,14795],[13820,11740],[15400,10020],[20985,9586],[20789,8941],[5886,14006],[11368,8587],[11014,13424],[5185,16574],[6217,15009],[22326,10608],[22427,10792],[17699,14584],[8212,9644],[14244,15157],[14759,12366],[18855,1964],[16213,986],[20413,2675],...LLOCS.filter(l=>l.k=='comi').map(l=>[l.x,l.y])],municipal=(x,y)=>MUNI.some(m=>hypot(m[0]-x,m[1]-y)<320);
function moblaCarrer(e){e._mb=1;let fetCont=0;const ambCont=e.L>150&&azar(e.i,9)<.22;const ps=passos(e,1,1,20,e.L-20),posa=(p,x,y,r,o={})=>{const q={p,x,y,r,x0:x,y0:y,r0:r,s:1,z:0,...o};al(GMOB,clau(x,y)).push(q);return q};
 for(const s of[-1,1]){if(e.nii&&(!e.nii.c[1]||e.nov!=null)&&punt(e,e.L/2).dx*s>0)continue;let salt=0;for(let t=34,i=0;t<e.L-34;t+=23,i++){if(t<salt||ps.some(q=>abs(q-t)<26))continue;const h=azar(e.i*3+s,i),h2=azar(i,e.i*3+s);if(h>.5)continue;const q=punt(e,t);if(hypot(CASA0.x-q.x,CASA0.y-q.y)<190)continue;const nx=-q.dy*s,ny=q.dx*s,X=d=>q.x+nx*d,Y=d=>q.y+ny*d;let a=max(4,e.hw-9),b;while(a<e.hw+14&&(enCalc(X(a),Y(a))||!enVor(X(a),Y(a))))a+=1.5;b=a;while(b<a+34&&enVor(X(b+2),Y(b+2))&&!enCalc(X(b+2),Y(b+2)))b+=2;const w=b-a;if(w<6||enCalc(X(a+w/2),Y(a+w/2)))continue;
   const an=atan2(q.dy,q.dx),din=atan2(-ny,-nx),c=K.comerc?K.comerc(X(a),Y(a)):.4,V=(d,m)=>lliure(X(d),Y(d),m),F=(u,d)=>[q.x+q.dx*u+nx*d,q.y+q.dy*u+ny*d];
   if(w>=26&&c>.3&&h<.24){for(const[u,k]of[[-13,0],[13,1]]){const[x,y]=F(u,a+w*.55);if(!lliure(x,y,9))continue;const cc=[[190,44,48],[60,62,66],[238,232,214],[52,110,86]][floor(h2*4)];posa('taula',x,y,h2*6+k,{c:cc});posa('tendal',x+1,y+1,h2*3+k,{c:cc})}salt=t+50}
   else if(h<.085){if(w<13||!ambCont||fetCont||LLOCS.some(l=>l.k=='casa'&&hypot(l.x-q.x,l.y-q.y)<(l.id=='casa'?700:300)))continue;fetCont=1;const cs=[[232,186,20],[34,96,176],[46,132,78],[122,82,50]];let n=0;for(let k=0;k<4;k++){const[x,y]=F(k*15.5-23,a+7);if(enVor(x,y)&&!enCalc(...F(k*15.5-23,a+1))&&lliure(x,y,6))posa('contenidor',x,y,an+(s<0?PI:0)+(azar(i,k)-.5)*.1,{c:cs[k]}),n++}salt=t+60}
   else if(w>=12&&h<.17&&V(b-5,4))posa('moto',X(a+5.4),Y(a+5.4),an+(h2-.5)*.5+(h2<.5?PI:0),(ti=>{const col=ti?K.TIPUS[ti].cols[floor(h2*97)%K.TIPUS[ti].cols.length]:CMOTO[floor(h2*6)];return{c:rgb(col),col,ti,s:1}})(K.VEH?.tria(K.VEH.MOTOS,azar(i*7,e.i))));
   else if(w>=13&&h<.25&&V(a+5,5)){if(municipal(q.x,q.y))posa('banc',X(a+4.5),Y(a+4.5),din+PI)}
   else if(w>=16&&h<.29&&V(a+8,7)){const f=lerp(4.4,5.4,h2);const de=posa('jardinera',X(a+8),Y(a+8),an);posa('f_mata',X(a+8),Y(a+8),h2*6,{s:f*1.3,z:8,fx:1,de,c:[214,230,200]});posa('f_flor',X(a+8),Y(a+8),h2*5,{s:f,z:10,fx:1,de,c:[[236,96,120],[250,206,70],[214,120,220],[255,255,255]][floor(h2*4)]})}
   else if(w>=18&&h<.32&&V(a+9,7)){if(municipal(q.x,q.y))posa('bicis',X(a+8.5),Y(a+8.5),din+PI)}
   else if(h<.40&&V(a+4,2))posa('paperera',X(a+3.6),Y(a+3.6),din);
   else if(w>=8&&h<.415&&c>.3&&V(a+4,3))posa('bustia',X(a+4.4),Y(a+4.4),din);
   else if(w>=11&&h<.44&&V(b-4,2))posa('armari',X(b-1.5),Y(b-1.5),din);
   else if(h<.5&&c>.25&&V(a+2,1))for(let k=-1;k<2;k++){const[x,y]=F(k*8,a+2.4);if(!enCalc(x,y)&&enVor(x,y))posa('pilona',x,y,0)}}
  for(const t of ps){const u=t-19;if(u<12)continue;const q=punt(e,u),nx=-q.dy*s,ny=q.dx*s;for(let d=max(4,e.hw-9);d<e.hw+12;d+=1.5)if(!enCalc(q.x+nx*d,q.y+ny*d)&&enVor(q.x+nx*(d+2.4),q.y+ny*(d+2.4))){const x=q.x+nx*(d+2.4),y=q.y+ny*(d+2.4);if(s>0&&lliure(x,y,1))posa('senyal',x,y,atan2(q.dy,q.dx)+PI,{c:[30,92,180]});break}}}}
/* Física del mobiliari que els cotxes atropellen.
   MOBF: pes en quilos, radi, fregament amb el terra. Com més pesa, menys corre i més frena el cotxe.
   L'objecte xoca amb edificis, arbres, tanques, murs, cotxes i altres objectes. Quan s'atura, no gasta res.
   Al cap de 20 s de no veure'l torna a lloc */
const MOBF={contenidor:[130,6.2,.85],paperera:[25,2.8,.75],bustia:[90,3.5,.9],armari:[140,5,.95],pilona:[40,1.6,.8],senyal:[20,1.6,.8],jardinera:[260,6.8,1],moto:[120,5,.7],banc:[60,6,.85],bicis:[45,7,.8],taula:[12,5,.75],tendal:[8,4,.7]},GOBJ=130;
let tMob=0;
const lleu=o=>1/(1+MOBF[o.p][0]/90),mou=o=>o.f||(o.mog=1,o.f={x:0,y:0,z:0,r:0});
// Rebot contra una superfície de normal (nx,ny); g = quant se'n separa. Hi perd velocitat i gira
function rebot(o,nx,ny,g,vx=0,vy=0,e=.28){const f=o.f,vn=(f.x-vx)*nx+(f.y-vy)*ny;o.x+=nx*g;o.y+=ny*g;if(vn<0){const tx=-ny,ty=nx,vt=(f.x-vx)*tx+(f.y-vy)*ty;f.x=vx+tx*vt*.7-nx*vn*e;f.y=vy+ty*vt*.7-ny*vn*e;f.r=lim(f.r*.5-vt*.03,-7,7)}}
// Un cotxe en marxa colpeja l'objecte: l'empeny segons la velocitat i el pes i l'aparta cap al costat
function atropella(o,c,dt){const C0=cos(c.a),S0=sin(c.a),dx=o.x-c.x,dy=o.y-c.y,u=dx*C0+dy*S0,v=dy*C0-dx*S0,[m,R]=MOBF[o.p],gu=c.m.L/2+R*.8-abs(u),gv=c.m.W/2+R*.8-abs(v);if(gu<=0||gv<=0||(o.h||0)>12)return;
 const v0=hypot(c.vx,c.vy),vc=v0<140?v0:140+(v0-140)*.4,k=lleu(o),s=v<0?-1:1,f=mou(o),nou=!(o.tc==c&&temps0-o.tt<.5);o.tc=c;o.tt=temps0;
 if(nou){const q=.75*k*(.85+.3*random())*vc/v0,l=(8+vc*.16)*k*s;f.x=c.vx*q-S0*l;f.y=c.vy*q+C0*l;f.z=min(34,vc*.16)*k;f.r=lim((v/(c.m.W/2))*vc*.035*k*(u<0?-1:1)+(random()-.5)*2,-7,7);const b=1-.8*m/(m+(c.m.pes||1200));c.vx*=b;c.vy*=b}
 // Mentre se sobreposen, l'objecte rellisca pel lateral del cotxe
 const p=min(gv,1.5+vc*dt*.5);const X=o.x-S0*s*p,Y=o.y+C0*s*p;if(!K.topa(X,Y,R*.6)&&!K.topaMob(X,Y,R*.5)){o.x=X;o.y=Y}}
let temps0=0;
function movObj(o,vis,cars,dt){const f=o.f,[m,R,mu]=MOBF[o.p],v0=hypot(f.x,f.y),n=lim(ceil(v0*dt/3),1,4);
 for(let i=0;i<n;i++){const x0=o.x,y0=o.y;o.x+=f.x*dt/n;o.y+=f.y*dt/n;for(const q of[K.topa(o.x,o.y,R*.8),(o.h||0)<14&&K.topaMob(o.x,o.y,R*.7)])if(q){if(q.f>R+8){o.x=x0;o.y=y0;f.x*=-.2;f.y*=-.2}else rebot(o,q.nx,q.ny,q.f)}}
 for(const c of cars){const dx=o.x-c.x,dy=o.y-c.y;if(abs(dx)>45||abs(dy)>45||o.h>12||o.tc==c&&temps0-o.tt<.35)continue;const C0=cos(c.a),S0=sin(c.a),u=dx*C0+dy*S0,v=dy*C0-dx*S0,gu=c.m.L/2+R*.8-abs(u),gv=c.m.W/2+R*.8-abs(v);if(gu<=0||gv<=0)continue;const s=(gu<gv?u:v)<0?-1:1;gu<gv?rebot(o,C0*s,S0*s,gu,c.vx*.3,c.vy*.3):rebot(o,-S0*s,C0*s,gv,c.vx*.3,c.vy*.3)}
 if(v0>12)for(const q of vis){if(q==o||q.fx)continue;const dx=q.x-o.x,dy=q.y-o.y,D=(R+MOBF[q.p][1])*.8;if(abs(dx)>D||abs(dy)>D||abs((q.h||0)-(o.h||0))>10)continue;const d=hypot(dx,dy)||.01;if(d>=D)continue;const nx=dx/d,ny=dy/d,g=q.f||{x:0,y:0},vr=(f.x-g.x)*nx+(f.y-g.y)*ny;if(vr<=4)continue;const M=MOBF[q.p][0],J=1.25*vr/(m+M),h=mou(q);f.x-=J*M*nx;f.y-=J*M*ny;h.x+=J*m*nx;h.y+=J*m*ny;h.r+=(random()-.5)*vr*.05;f.r*=.6}
 // Vol curt i fregament sec amb el terra: frena sempre igual fins que s'atura
 o.r+=f.r*dt;if(o.h>0||f.z>0){o.h=(o.h||0)+f.z*dt;f.z-=GOBJ*dt;if(o.h<=0){o.h=0;f.z=f.z<-22?-f.z*.25:0;f.x*=.75;f.y*=.75;f.r*=.7}}
 else{const v=hypot(f.x,f.y),q=v?max(0,1-mu*GOBJ*dt/v):0;f.x*=q;f.y*=q;f.r=f.r>0?max(0,f.r-9*dt):min(0,f.r+9*dt);if(!q){f.r*=exp(-10*dt);if(abs(f.r)<.15)o.f=null}}}
function pintaMobles(vis,cotxes,dt,t,dins){temps0=t;if(dt>0)vis=vis.filter(o=>!(o.tret>t));for(const o of vis){if(o.mog&&t-o.tv>20){o.f=null;o.mog=0;o.x=o.x0;o.y=o.y0;o.r=o.r0;o.h=0}o.tv=t}
 if(dt>0){const cv=cotxes.filter(c=>!c.sub&&!(c.zh>8)&&dins(c,60)),cs=cv.filter(c=>hypot(c.vx,c.vy)>14);
  if(cs.length)for(const o of vis)if(!o.fx)for(const c of cs)if(abs(o.x-c.x)<40+(c.m.mg||0)&&abs(o.y-c.y)<40+(c.m.mg||0))atropella(o,c,dt);for(const o of vis)if(o.f)movObj(o,vis,cv,dt)}
 // Les plantes van amb la seva jardinera
 for(const o of vis){if(o.tret>t)continue;const j=o.de||o;if(o.ti){const p=mallaCotxe({t:o.ti,m:K.TIPUS[o.ti]});if(p){inst(p,o.x,o.y,o.h||0,o.r,1,1,1,o.c);p.d[p.k*12-1]=o.mog?1:29;continue}}inst(PL[o.p],j.x,j.y,o.z+(j.h||0),o.r+(o.de?j.r-j.r0:0),o.s,o.s,o.s,o.c)}}

/* ---- Mobiliari de les places ---- */
nova('farola',M=>{const c=[44,52,50];M.tub(0,0,0,5,2.6,1.6,c,MAT,0,8);M.tub(0,0,5,32,1.1,.8,c,MAT,0,7);M.tub(0,0,37,1.2,2,2,c,MAT,0,6);M.tub(0,0,38.2,6,1.7,3.2,[255,232,176],FAR,0,6);M.tub(0,0,44.2,1,4.2,4.2,c,MAT,0,6);M.tub(0,0,45.2,3.2,3.6,.8,c,MAT,0,6);M.bola(0,0,49,.9,.9,1.2,c,MAT,0,6,4)});
nova('banc',M=>{const f=[150,84,44];for(const y of[-6,6])M.capsa(.4,y,0,4.6,.8,4,0,[48,50,52]);for(const x of[-1,.6,2.2])M.capsa(x,0,4,1.3,15,.7,0,f);for(const z of[5.6,7.4])M.capsa(-2.2,0,z,.6,15,1.3,0,f);for(const y of[-6,6])M.capsa(-2.6,y,4,.6,.8,5,0,[48,50,52])});
nova('taula',M=>{M.tub(0,0,0,5.6,.5,.5,[70,72,74],MAT,0,5);M.tub(0,0,5.6,.6,3.1,3.1,[226,222,212],MAT,0,12);for(let i=0;i<4;i++){const a=i*PI/2+.5,x=cos(a)*5.6,y=sin(a)*5.6;M.capsa(x,y,3.4,3,3,.6,a,[255,255,255],MAT,255);M.capsa(x+cos(a)*1.5,y+sin(a)*1.5,3.6,.5,3,4,a,[255,255,255],MAT,255);for(const s of[-1,1])M.capsa(x-sin(a)*s*1.2,y+cos(a)*s*1.2,0,2.4,.4,3.4,a,[90,92,94])}});
nova('tendal',M=>{M.tub(0,0,0,19,.6,.5,[90,92,94],MAT,0,5);for(let i=0;i<8;i++){const a=i/8*2*PI+PI/8,b=a+PI/4,p=[[0,0,22],[cos(a)*11,sin(a)*11,17.5],[cos(b)*11,sin(b)*11,17.5]];M.t(p,nrm(...p),null,i%2?[255,255,255]:[238,236,230],MAT,255)}});
nova('fontana',M=>{M.capsa(0,-1.2,0,13,4.4,12.5,0,[246,243,236]);M.capsa(0,-1.2,12.5,14,5.6,1.2,0,[188,92,62]);M.capsa(0,1.1,3.4,7,.5,5,0,[28,92,214]);M.tub(0,1.05,8.2,.6,3.5,3.4,[28,92,214],MAT,0,14);M.capsa(0,1.5,8.4,.7,1.2,.7,0,[196,160,70],LLUENT);M.tub(0,2.4,0,3,4.6,5,[206,198,180],MAT,0,14);M.tub(0,2.4,3,.3,3.9,3.9,[60,132,210],LLUENT,0,14)});
nova('f_mata',M=>cartes(M,20,0,0,.4,.9,.9,.6,.5,C.fulla,[[96,130,58],[116,146,70],[82,116,50]],-.1));nova('f_flor',M=>cartes(M,10,0,0,.8,.7,.7,.3,.24,C.fulla,[[255,255,255],[240,236,240]],.3));
/* ---- L'hort del Picaña (HORT a index.html) ----
   Cada parcel·la és una sola peça de 52 × 70 amb tot el conreu. Els pebrots van planta per planta */
{const TE=[100,78,58],V1=[96,138,58],V2=[72,116,50],V3=[134,164,74],CANYA=[196,168,104],RH=llavor(77),
 // Cavalló: terra amb terrossos, més clara a dalt, i el tub negre del reg gota a gota
 cavallo=(M,x,w,tub=1)=>{const N=7,h=1.7,a=w/2,b=w*.27,U=(u,y)=>[u/36,y/36],e=()=>(RH()-.5)*.9;let p=[e(),e(),e(),e()];for(let i=0;i<N;i++){const y0=-33+i*66/N,y1=y0+66/N,q=[e(),e(),e(),e()],P=[[-a+p[0],0],[-b+p[1]*.5,h],[b+p[2]*.5,h],[a+p[3],0]],Q=[[-a+q[0],0],[-b+q[1]*.5,h],[b+q[2]*.5,h],[a+q[3],0]];for(let k=0;k<3;k++){const n=[[-.62,0,.78],[0,0,1],[.62,0,.78]][k];M.q([[x+P[k][0],y0,P[k][1]],[x+P[k+1][0],y0,P[k+1][1]],[x+Q[k+1][0],y1,Q[k+1][1]],[x+Q[k][0],y1,Q[k][1]]],n,[U(P[k][0]+x,y0),U(P[k+1][0]+x,y0),U(Q[k+1][0]+x,y1),U(Q[k][0]+x,y1)],k==1?TE:fosc(TE,.8),C.grava,255)}p=q}if(tub)M.capsa(x+b*.55,0,h,.55,68,.4,0,[26,26,28])},
 files=(M,n,f,tub)=>{for(let i=0;i<n;i++){const x=(i+.5)/n*48-24;if(!M.fu)cavallo(M,x,48/n*.74,tub);f(x,i)}},cada=(m,f)=>{for(let j=0;j<m;j++)f((j+.5)/m*64-32,j)},
 // Roseta de fulles: quatre triangles amb el centre més alt (o més baix, si dz és negatiu)
 ros=(M,x,y,z,r,c,l,dz=1)=>{r*=1.24;const t=RH()*6.28,p=[0,1,2,3].map(i=>{const a=t+i*PI/2;return[x+cos(a)*r*1.414,y+sin(a)*r*1.414,z+(RH()-.5)*r*.16]}),u=[[0,0],[1,0],[1,1],[0,1]];for(let i=0;i<4;i++){const j=(i+1)%4,a=t+i*PI/2+PI/4,n=[cos(a)*.34,sin(a)*.34,.88];M.t([[x,y,z+dz],p[i],p[j]],n,[[.5,.5],u[i],u[j]],c,l,255)}},
 xili=(M,x,y,z,l,r,c,dx=0,dy=0)=>{const ex=dy*.35,ey=-dx*.35;M.tub(x+dx*.45,y+dy*.45,z-l*.45,l*.45,r*.82,r,c,LLUENT,0,5,-dx*.45,-dy*.45);M.tub(x+dx+ex,y+dy+ey,z-l,l*.55,.06,r*.82,c,LLUENT,0,5,-dx*.55-ex,-dy*.55-ey);M.tub(x,y,z,.6,r*.85,.14,[78,120,44],MAT,0,5)},
 fruit=(M,x,y,z,r,h,c,N=7)=>M.bola(x,y,z,r,r,h,c,LLUENT,0,N,2,0);
// Cada cultiu té dues peces: la sòlida (terra, canyes i fruits) i la de fulles (M.fu), que es retalla amb transparència
const CULTIUS={
 // t tomaqueres emparrades · e enciams · c cols · m mongeteres en barraca · b bledes · n malla negra · o cebes · k carabassons · g carbasses
 t:M=>files(M,3,x=>{if(!M.fu){M.capsa(x,0,17,.5,66,.5,0,CANYA);cada(4,y=>{for(const s of[-1,1])M.tub(x+s*3.6,y,0,18.5,.32,.28,CANYA,MAT,0,4,-s*4.2,0)})}cada(6,(y,j)=>{if(M.fu){ros(M,x,y,4,5,V2,C.mata,1.5);ros(M,x+.8,y+.6,9,4.4,V1,C.mata,1.6);ros(M,x-.6,y-.8,13.5,3.5,[112,152,66],C.mata,1.6);for(const s of[-1,1])ros(M,x+s*3,y+s*2,6.5,2.8,V1,C.mata,-.6)}else for(const[a,b,z]of[[4.6,1.4,9.6],[-4.6,-1.2,9.2],[3.2,-3,13.6],[-3,3,13.4],[5,4,7.8],[1.2,-3.4,16]])fruit(M,x+a,y+b,z,1.15,1.05,j%3==1&&a<0?[206,196,70]:(j+(a>0))%4==2?[232,140,40]:[212,40,28])})}),
 e:M=>files(M,4,(x,i)=>cada(7,(y,j)=>{if(!M.fu)return;const c=i%2?[158,196,84]:[132,58,66],k=.92+RH()*.2;ros(M,x,y,1.9,3.9*k,fosc(c,.9),C.enciam,.6);ros(M,x,y,3.1,2.5*k,fosc(c,1.1),C.enciam,.8)})),
 c:M=>files(M,3,x=>cada(6,(y,j)=>{if(M.fu){ros(M,x,y,2.2,5.2,[104,150,122],C.col,-.7);ros(M,x,y,3.8,3.2,[136,176,136],C.col,.7)}else M.bola(x,y,3.6,2,2,1.5,[164,196,142],MAT,0,8,3,0)})),
 m:M=>files(M,2,x=>cada(5,(y,j)=>{if(M.fu){for(let k=0;k<4;k++){const a=k*1.571+.785;ros(M,x+cos(a)*3.8,y+sin(a)*3.8,5+k%2*2,3.6,V2,C.mata,1);ros(M,x+cos(a)*2.2,y+sin(a)*2.2,11.5+k%2,2.8,V1,C.mata,1)}ros(M,x,y,17,2.6,[116,154,68],C.mata,1.4)}else{for(const[a,b]of[[4.6,4.6],[4.6,-4.6],[-4.6,4.6],[-4.6,-4.6]])M.tub(x+a,y+b,0,23,.38,.3,CANYA,MAT,0,4,-a*1.12,-b*1.12);for(let k=0;k<5;k++){const a=k*1.3+j;M.tub(x+cos(a)*4.4,y+sin(a)*4.4,6+k,4.4,.22,.32,[120,164,60],LLUENT,0,4,.5,.3)}for(const[a,b]of[[3.6,1],[-3.4,-1.6]])M.bola(x+a,y+b,14,.7,.7,.5,[244,236,244],MAT,0,5,2)}})),
 b:M=>files(M,4,(x,i)=>cada(7,(y,j)=>{const c=[[240,240,226],[214,44,70],[238,190,50]][(i+j)%3];if(M.fu){ros(M,x,y,3.4,4.1,V2,C.mata,-.8);ros(M,x,y,5,2.8,V1,C.mata,.6)}else for(let k=0;k<5;k++){const a=k*1.257+j;M.tub(x,y,4.2,1.5,.42,.28,fosc(c,.85),MAT,0,4,cos(a)*2.5,sin(a)*2.5)}})),
 n:M=>{if(M.fu){for(let i=0;i<4;i++)cada(6,y=>ros(M,i*12.4-18.6,y,1.9,2.2,[150,190,92],C.enciam,.7));return}for(let i=0;i<9;i++)M.capsa(0,i*7.6-30.4,0,49,7.7,.9+i%2*.35,0,i%2?[34,36,40]:[40,42,47],LLUENT,0,.985);for(let i=0;i<4;i++)cada(6,y=>M.tub(i*12.4-18.6,y,1.15,.2,1.7,1.7,TE,MAT,0,9));for(const x of[-23,0,23])for(const y of[-32,32])M.bola(x,y,1,2.1,1.6,1.4,[150,142,128],MAT,0,7,3,0)},
 o:M=>files(M,5,x=>cada(11,(y,j)=>{if(M.fu)return;M.bola(x,y,1.9,1.1,1.1,.9,j%4?[214,170,112]:[156,58,84],LLUENT,0,6,2,0);for(let k=0;k<5;k++){const a=k*1.257+j*.8+x,c=cos(a),d=sin(a),l=3.4+RH()*1.6;M.t([[x-d*.32,y+c*.32,2.4],[x+d*.32,y-c*.32,2.4],[x+c*l,y+d*l,3+RH()*3.4]],[c*.3,d*.3,.9],null,k%2?V3:[104,148,72])}})),
 k:M=>files(M,2,(x,i)=>cada(4,(y,j)=>{if(M.fu){for(let k=0;k<5;k++){const a=k*1.257+j+i;ros(M,x+cos(a)*5,y+sin(a)*4.6,3.6+k%2,4.2,k%2?V1:V2,C.col,-.6)}ros(M,x,y,5.6,3.6,[116,152,70],C.col,-.5)}else{for(let k=0;k<3;k++){const a=k*2.1+j*1.3,X=x+cos(a)*6.4,Y=y+sin(a)*6;M.tub(X,Y,2.1,.01,.1,.1,V2,MAT,0,3);for(let q=0;q<4;q++)M.bola(X+cos(a+1.5)*(q-1.5)*1.5,Y+sin(a+1.5)*(q-1.5)*1.5,3.2,1.15,1.15,.95,q%2?[60,112,44]:[72,126,50],LLUENT,0,6,2)}for(let k=0;k<2;k++){const a=k*3+j+.9,X=x+cos(a)*3.6,Y=y+sin(a)*3.6;for(let q=0;q<5;q++){const b=q*1.257;M.t([[X,Y,6],[X+cos(b-.5)*1.7,Y+sin(b-.5)*1.7,7],[X+cos(b+.5)*1.7,Y+sin(b+.5)*1.7,7]],[0,0,1],null,[250,178,30])}}}})),
 g:M=>files(M,2,(x,i)=>cada(3,(y,j)=>{if(M.fu){for(let k=0;k<7;k++){const a=k*.9+j+i,d=4.4+k%3*2;ros(M,x+cos(a)*d,y+sin(a)*d*1.1,2.8+k%2,3.7,k%2?V1:V2,C.col,-.6)}}else for(const[a,b,q]of[[6,-4,3.5],[-5.2,5.4,2.9]]){for(let k=0;k<7;k++){const t=k*.898;M.bola(x+a+cos(t)*q*.45,y+b+sin(t)*q*.45,3.4,q*.62,q*.62,q*.72,k%2?[226,112,26]:[238,130,38],LLUENT,0,6,2,0)}M.tub(x+a,y+b,3.4+q*.6,1.8,.55,.35,[104,122,58],MAT,0,5,.5,.3)}})),
 // Caseta d'eines amb bidons, i safareig de regar
 h:M=>{if(M.fu){for(const[x,y,q]of[[-21,-30,4],[-20,-20,3.4],[20,24,3.4]])ros(M,x,y,3,q,V2,C.mata,1.2);return}M.capsa(0,-5,0,34,42,17,0,[158,132,98],C.xapa,0);for(const s of[-1,1])M.q([[-19.5,-5,20.6],[19.5,-5,20.6],[19.5,-5+s*23.5,17.4],[-19.5,-5+s*23.5,17.4]],[0,s*.13,.99],[[0,0],[2.6,0],[2.6,1.6],[0,1.6]],s>0?[176,180,178]:[158,164,164],C.xapa,255);M.capsa(0,-5,20.4,39.5,1.6,.7,0,[130,136,138]);M.capsa(5,16.4,0,11,.8,13,0,[96,112,88]);M.capsa(-9,16.4,7,8,.7,5,0,[120,160,176],VIDRE);
  for(const[x,y]of[[-14,24],[-5,25]]){M.tub(x,y,0,8.5,3.4,3.4,[36,92,170],LLUENT,0,14);M.tub(x,y,8.2,.5,3.5,3.5,[28,74,140],LLUENT,0,14);M.tub(x,y,8.75,.05,3,3,[40,84,96],LLUENT,0,14)}M.capsa(14,25,0,9,6,4.5,.3,[150,108,62]);for(let i=0;i<9;i++)fruit(M,14+(i%3-1)*2.5+(i/3|0)*.3,25+((i/3|0)-1)*1.8+(i%3)*.7,4.7,1.15,1,i%4==1?[232,140,40]:[212,40,28]);for(let i=0;i<14;i++){const a=i*.45;M.tub(20+cos(a)*4,-24+sin(a)*4,.2+i*.05,.7,.55,.55,[52,130,72],LLUENT,0,5)}},
 s:M=>{if(M.fu){for(const[x,y,q]of[[-24,17,3.6],[-23,8,2.8],[24,18,3]])ros(M,x,y,3,q,V1,C.mata,1.2);for(const[x,y]of[[-12,9],[-8,12],[-13,13]])ros(M,x,y,8.8,2,[110,150,70],C.col,-.1);return}for(const s of[-1,1]){M.capsa(0,s*19,0,46,4,8.4,0,[186,178,160],C.arrebossat);M.capsa(s*21,0,0,4,34,8.4,0,[186,178,160],C.arrebossat);M.q([[-23,s*19-2,8.5],[23,s*19-2,8.5],[23,s*19+2,8.5],[-23,s*19+2,8.5]],[0,0,1],[[0,0],[1.1,0],[1.1,1],[0,1]],[204,196,178],C.pedra,255);M.q([[s*21-2,-17,8.5],[s*21+2,-17,8.5],[s*21+2,17,8.5],[s*21-2,17,8.5]],[0,0,1],[[0,0],[0,1],[.9,1],[.9,0]],[204,196,178],C.pedra,255)}
  // Aigua més fosca al mig, amb una mica de verdet a la vora
  M.capsa(0,0,7.4,38,34,.3,0,[74,112,72],LLUENT);M.capsa(0,0,7.72,36,32,.05,0,[40,98,94],LLUENT);M.capsa(1,-1,7.8,29,25,.05,0,[28,82,88],LLUENT);M.tub(20,-14,8,6,.6,.6,[110,114,116],MAT,0,6);M.capsa(16,-14,13.4,8,1.1,1.1,0,[110,114,116]);M.tub(12.6,-14,7.9,5.5,.35,.25,[190,226,232],LLUENT,0,5)},
 p:M=>files(M,3,()=>{})};
for(const k in CULTIUS){nova('hort_'+k,CULTIUS[k]);if(k!='o'&&k!='p')nova('f_hort_'+k,M=>{M.fu=1;CULTIUS[k](M)})}
// Pebrotera: mata espessa de fulla fosca, amb els pebrots penjant tot al voltant (verds a la planta; els madurs, a part)
const POS=[[3.9,1.8],[-3.7,2.4],[1.6,-4.1],[-2.9,-2.9],[1.5,4.2],[4.1,-1.6],[-4.3,-.4]];
nova('f_hort_mata',M=>{ros(M,0,0,3,4.8,[74,112,46],C.mata,.9);ros(M,.4,-.3,5.4,4,[88,130,52],C.mata,1.1);ros(M,-.4,.4,7.8,2.9,[108,150,62],C.mata,1.1);for(let k=0;k<4;k++)ros(M,cos(k*1.6)*2.9,sin(k*1.6)*2.9,4.5,2.3,[84,124,50],C.mata,-.5)});
nova('hort_mata',M=>{M.tub(0,0,0,5.4,.5,.35,[96,112,60],MAT,0,5);M.tub(-1.2,1,0,11,.28,.25,CANYA,MAT,0,4);for(const[x,y]of POS.slice(4))xili(M,x*.9,y*.9,7,2.8,.8,[124,176,56],x*.8,y*.8);for(let k=0;k<3;k++)M.bola(cos(k*2.1)*1.8,sin(k*2.1)*1.8,9,.5,.5,.3,[248,248,236],MAT,0,5,2)});
nova('xilis',M=>{for(const[x,y]of POS){xili(M,x*.92,y*.92,7.6,3.2,.85,[214,22,16],x*.62+y*.2,y*.62-x*.2);if(x>2)xili(M,x*.7+.5,y*.7-.4,10.6,2.6,.85,y>2?[240,120,26]:[216,28,18],x*.7-y*.4,y*.7+x*.4)}});
nova('xili',M=>xili(M,0,0,2,5.2,1.35,[232,24,16],1.5,0));
nova('cistell',M=>{const c=[190,146,84];M.tub(0,0,-7.4,3.6,2.3,3.4,c,MAT,0,10);M.tub(0,0,-4.2,.7,3.6,3.6,fosc(c,.8),MAT,0,10);for(let i=0;i<8;i++){const a=i/8*PI,b=(i+1)/8*PI,A=[-cos(a)*3.3,sin(a)*4.2-3.8],B=[-cos(b)*3.3,sin(b)*4.2-3.8];for(const s of[-1,1])M.q([[A[0],-.35,A[1]],[B[0],-.35,B[1]],[B[0],.35,B[1]],[A[0],.35,A[1]]],[0,0,s],null,fosc(c,.8))}for(const[x,y,a]of[[0,0,0],[1.4,1,2],[-1.3,.8,4],[.3,-1.4,1],[-1,-1.2,3]])M.capsa(x,y,-3.6,3,.95,.9,a,[226,30,20],LLUENT,0,.7)});
// Peces que porten algunes persones (q.extres a persones.js), en unitats del cos. Al cap, el zero és dalt de tot; al pit, a l'alçada de les espatlles
nova('melena',M=>{const T=[[70,38,21],[60,32,18],[82,46,26],[52,28,16]];M.bola(-.35,0,-.75,1.5,1.42,1.3,T[0],MAT,0,12,7);for(let i=0;i<9;i++){const u=(i-4)/4,c=T[i%4];for(let k=0;k<6;k++)M.bola(-1.2-.5*(1-u*u)-.2*k,u*(1.25+.13*k),-1.4-k*1.28,.56,.44,.95,c,MAT,0,7,5)}for(const s of[-1,1])for(let k=0;k<4;k++)M.bola(.05-.10*k,s*(1.28+.06*k),-1.2-k*1.15,.42,.30,.85,T[(k+1)%4],MAT,0,7,5)});
// La Thaïs: cabells rossos fins a les espatlles, collaret i faldilla del vestit (dreta). En David: ulleres de sol i un gran somriure
nova('rossa',M=>{const T=[[226,184,92],[240,204,120],[208,162,74],[232,194,106]];M.bola(-.3,0,-.7,1.55,1.5,1.3,T[0],MAT,0,12,7);for(let i=0;i<9;i++){const u=(i-4)/4,c=T[i%4];for(let k=0;k<4;k++)M.bola(-1.15-.5*(1-u*u)-.1*k,u*(1.18+.08*k),-1.3-k*1.02,.6,.48,.86,c,MAT,0,7,5)}for(const s of[-1,1])for(let k=0;k<4;k++)M.bola(.25-.12*k,s*(1.12+.06*k),-1.1-k*.98,.46,.34,.78,T[(k+1)%4],MAT,0,7,5)});
nova('collaret',M=>{for(let i=0;i<9;i++){const a=(i-4)*.3;M.bola(.95+.5*cos(a),sin(a)*1.15,.95-.6*cos(a),.17,.17,.15,[244,204,96],LLUENT,0,6,4)}});
nova('faldilla',M=>{const N=14,a=[179,18,58],b=[150,14,48];for(let i=0;i<N;i++){const t=i/N*2*PI,u=(i+1)/N*2*PI,p=(t,r,z)=>[cos(t)*r*.8,sin(t)*r,z];M.q([p(t,1.75,-7),p(u,1.75,-7),p(u,3.3,-13),p(t,3.3,-13)],[cos(t),sin(t),.35],null,i%2?a:b,MAT)}});
// Ja va inclinada 40 graus, com la seva cara (cara, a pati.js)
nova('ulleres_somriure',M=>{const n=[20,20,24],C=cos(40*PI/180),S=sin(40*PI/180),B=(x,y,z,a,b,c,col,m)=>M.bola(x*C-z*S,y,x*S+z*C,a,b,c,col,m,0,10,6);for(const s of[-1,1]){B(1.5,s*.56,-1.2,.42,.52,.36,n,LLUENT);for(let i=0;i<6;i++)B(1.2-i*.3,s*(1.08+.04*sin(i)),-1.15,.2,.1,.12,n,MAT)}B(1.62,0,-1.12,.2,.24,.12,n,MAT);
 for(let i=0;i<9;i++){const u=(i-4)/4;B(1.42-.3*u*u,u*.7,-2.12+.34*u*u,.2,.13,.2,[255,255,255],LLUENT);B(1.34-.3*u*u,u*.78,-2.34+.4*u*u,.18,.14,.11,[170,62,60],MAT)}});
nova('nas',M=>{M.bola(2.02,0,-1.5,.82,.82,.82,[232,24,30],LLUENT,0,14,9);M.bola(2.35,-.28,-.98,.17,.17,.12,[255,214,210],LLUENT,0,6,4)});
nova('barba',M=>{const c=[222,220,212];M.bola(.95,0,-2.5,.85,.95,.85,c,MAT,0,10,6);for(const s of[-1,1])M.bola(.5,s*.85,-1.9,.62,.32,.85,c,MAT,0,8,5);M.bola(1.5,0,-1.95,.28,.62,.18,fosc(c,.93),MAT,0,8,4)});
// Guitarra: caixa en forma de vuit, una mica girada cap amunt perquè es vegi des de dalt, i el mànec cap a l'esquerra de qui la toca
nova('guitarra',M=>{const n=[.66,0,.75],w=[-.75,0,.66],G0=.2,cu=cos(G0),su=sin(G0),P=(u,v,h)=>{const a=u*cu-v*su,b=u*su+v*cu;return[2.55+w[0]*b+n[0]*h,a,-4.1+w[2]*b+n[2]*h]},L=[];for(let i=0;i<28;i++){const t=i/28*2*PI,u=cos(t)*3.1,r=1.75+.42*-cos(t)-.52*Math.exp(-((u-.5)**2)/.5);L.push([u,sin(t)**1*r*(abs(sin(t))**-.25||1)])}
 const F=[222,158,84],B=[120,66,32];for(let i=0;i<28;i++){const a=L[i],b=L[(i+1)%28];M.t([P(0,0,.45),P(...a,.45),P(...b,.45)],n,null,F,LLUENT);M.t([P(0,0,-.55),P(...b,-.55),P(...a,-.55)],n.map(q=>-q),null,B);const d=P((a[0]+b[0])/2,(a[1]+b[1])/2,0),c=P(0,0,0),N=[0,1,2].map(k=>d[k]-c[k]),l=hypot(...N);M.q([P(...a,-.55),P(...b,-.55),P(...b,.45),P(...a,.45)],N.map(q=>q/l),null,B,LLUENT)}
 const placa=(u0,u1,v,h,c,v1=v)=>M.q([P(u0,-v,h),P(u1,-v1,h),P(u1,v1,h),P(u0,v,h)],n,null,c,LLUENT);{const R=[];for(let i=0;i<12;i++)R.push(P(.75+cos(i/6*PI)*.66,sin(i/6*PI)*.66,.5));for(let i=0;i<12;i++)M.t([P(.75,0,.5),R[i],R[(i+1)%12]],n,null,[36,20,12])}
 placa(-1.7,-1.3,.95,.52,[60,32,18]);placa(2.2,7.6,.34,.62,[70,40,24]);placa(7.6,9.1,.5,.6,[120,66,32],.62);for(const v of[-.2,0,.2])placa(-1.5,8.2,.03+0*v,.7,[240,238,228]);
 // Corretja
 for(let i=0;i<6;i++){const y0=-2.6+i*.9,y1=y0+.9,z=y=>.95-.32*abs(y)-.05*y*y;M.q([[-1.0,y0,z(y0)],[-1.0,y1,z(y1)],[1.45,y1,z(y1)-.2],[1.45,y0,z(y0)-.2]],[0,0,1],null,[190,40,60],MAT)}});
// El paquet dels crancs: caixa de porexpan amb cinta blava i una pinça que en vol sortir
nova('paquet_crancs',M=>{const b=[240,243,244];M.capsa(0,0,-7.6,9.6,6.2,4.6,0,b,MAT,0,.98);M.capsa(0,0,-3,10.2,6.8,1.3,0,[250,252,252],MAT);for(const x of[-2.6,2.6])M.capsa(x,0,-7.5,1.1,7,5.95,0,[34,104,190],LLUENT);M.capsa(0,3.2,-6.6,3.2,.5,2.2,0,[226,60,44],LLUENT);for(const s of[-1,1]){M.bola(4.7+s*.2,s*.95,-1.35,1.25,.55,.5,[226,74,40],LLUENT,0,8,5);M.bola(5.7,s*.62,-1.3,.6,.32,.35,[240,104,60],LLUENT,0,7,4)}M.tub(3.4,0,-2,.8,.5,.55,[214,64,36],LLUENT,0,7)});
// La parada del pescador, a tocar de l'aigua: caixes amb gel i peix, una xarxa i galledes
nova('parada_peix',M=>{const F=[52,112,170],caixa=(x,y,z,r,c,ple)=>{const C=cos(r),S=sin(r),p=(u,v)=>[x+u*C-v*S,y+u*S+v*C];M.capsa(x,y,z,17,11,5.4,r,c,LLUENT);M.capsa(x,y,z+5.4,15,9,.25,r,ple?[226,240,246]:[34,54,74],LLUENT);if(ple)for(let i=0;i<5;i++){const[a,b]=p(-5.4+i*2.7,(i%2-.5)*1.1),k=[[150,164,178],[196,120,104],[120,140,158]][i%3];M.bola(a,b,z+6,1,3.4,.75,k,LLUENT,0,8,4);M.bola(a+S*3.8,b+C*3.8,z+6,.95,.75,.3,fosc(k,.8),LLUENT,0,5,3)}};
 caixa(0,-9,0,.12,F,0);caixa(.5,-9,5.6,.05,[236,238,236],1);caixa(-1,5,0,-.16,[226,110,44],1);M.tub(14,-6,0,5.5,3,3.6,[60,66,74],MAT,0,12);M.tub(14,-6,5.5,.1,3.1,3.1,[60,140,160],LLUENT,0,12);
 for(let i=0;i<16;i++){const a=i*2.4,d=1.6+i*.42;M.bola(14+cos(a)*d,9+sin(a)*d,1.2+(16-i)*.16,2.7,2.3,1.3,i%2?[46,120,96]:[58,138,108],MAT,0,7,4)}for(let i=0;i<6;i++){const a=i*1.05;M.bola(14+cos(a)*6.4,9+sin(a)*6.4,2.6,1.25,1.25,1.1,[238,132,40],LLUENT,0,8,5)}});
// L'Ali: barrets de feltre, el ram i la rosa. Als encaixats, cada ala és una mica més petita que la de sota, perquè des de dalt es vegin tots els colors
{const B=Nits.COLB,disc=(M,x,y,z,r,c,N)=>{for(let i=0;i<N;i++){const a=i/N*2*PI,b=(i+1)/N*2*PI;M.t([[x,y,z],[x+cos(a)*r,y+sin(a)*r,z],[x+cos(b)*r,y+sin(b)*r,z]],[0,0,1],null,c)}},barret=(M,x,y,z,r,c,g)=>{M.tub(x,y,z,.22,r,r*.97,c,MAT,0,18);disc(M,x,y,z+.22,r*.97,c,18);M.tub(x,y,z+.2,1.25,1.42*g,1.2*g,c,MAT,0,14);M.tub(x,y,z+.22,.42,1.46*g,1.43*g,fosc(c,.45),MAT,0,14);M.bola(x,y,z+1.42,1.2*g,1.2*g,.3,fosc(c,1.08),MAT,0,12,5)};
 B.forEach((c,i)=>nova('barret'+i,M=>barret(M,-.1,0,-1.05,2.7,c,1)));
 nova('barrets',M=>B.forEach((c,i)=>barret(M,-.1+sin(i*2.3)*.16,cos(i*1.7)*.16,-1.05+i*.82,3.45-i*.36,c,1.04-i*.035)));
 const rosa=(M,x,y,z,k,c)=>{M.bola(x,y,z,.62*k,.62*k,.5*k,fosc(c,.8),MAT,0,9,5);for(let i=0;i<5;i++){const a=i*1.257;M.bola(x+cos(a)*.42*k,y+sin(a)*.42*k,z+.08*k,.4*k,.4*k,.42*k,c,MAT,0,7,4)}M.bola(x,y,z+.42*k,.3*k,.3*k,.24*k,fosc(c,1.2),MAT,0,7,4)},V=[46,112,52];
 nova('rosa',M=>{M.tub(0,0,-1.6,5.2,.13,.11,V,MAT,0,5);for(const s of[-1,1])M.bola(.1,s*.5,1.2+s*.4,.24,.55,.12,V,MAT,0,6,3);rosa(M,0,0,3.9,1.45,[214,18,44])});
 nova('ram',M=>{M.tub(0,0,-1.9,3.6,.45,1.5,[236,226,206],MAT,0,10);M.tub(0,0,-.6,.5,.95,1.05,[200,30,60],MAT,0,10);for(let i=0;i<9;i++)M.bola(cos(i*.7)*1.75,sin(i*.7)*1.75,1.9,.6,.6,.35,V,MAT,0,6,3);rosa(M,0,0,3.1,1.15,[214,18,44]);for(let i=0;i<7;i++){const a=i*.898;rosa(M,cos(a)*1.45,sin(a)*1.45,2.5,1.05,i%3==2?[240,120,150]:i%2?[196,14,38]:[226,28,54])}});
 nova('got',M=>{M.tub(0,0,-.9,2.1,.5,.62,[236,190,74],LLUENT,0,9);M.tub(0,0,1.2,.35,.64,.62,[252,250,240],MAT,0,9)});
 // Cor, de cara al cel
 nova('cor',M=>{const c=[232,24,70],L=[];for(let i=0;i<20;i++){const t=i/20*2*PI;L.push([sin(t)**3*1.6,-(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))*.1])}for(let i=0;i<20;i++){const a=L[i],b=L[(i+1)%20];M.t([[0,0,.7],[...a,0],[...b,0]],[0,0,1],null,c,MAT)}})}
// Coronilla i canes, i les flors de la camisa hawaiana, en unitats del cos: el zero és dalt del cap i a l'alçada del pit (CAPS a persones.js)
nova('clapa',M=>{M.bola(-.42,0,.14,.66,.62,.56,[232,186,148],LLUENT,0,12,6);const g=[176,170,162];for(const s of[-1,1]){M.bola(.05,s*1.12,-.75,.62,.22,.55,g,MAT,0,7,4);M.bola(-.8,s*.72,-.35,.5,.3,.42,g,MAT,0,7,4);M.bola(.75,s*.5,.3,.5,.13,.3,g,MAT,0,6,4)}});
nova('flors',M=>{const F=[[255,246,226],[255,206,64],[255,150,178]],flor=(x,y,z,c)=>{for(let k=0;k<5;k++){const a=k*1.257,l=hypot(x,y*.6)||1,ux=-y*.6/l,uy=x/l;M.bola(x+ux*cos(a)*.34,y+uy*cos(a)*.34,z+sin(a)*.34,.24,.24,.24,c,MAT,0,5,3)}M.bola(x*1.06,y*1.06,z,.2,.2,.2,[240,150,30],MAT,0,5,3)};
 for(let i=0;i<20;i++){const a=i*2.4,z=-5+i%5*1.25;flor(cos(a)*1.52,sin(a)*(z>-2?2.35:2.05),z,F[i%3])}for(const s of[-1,1])for(const[x,y,c]of[[.55,1.5,0],[-.6,1.7,1],[.1,2.5,2],[-.9,.7,0],[.9,.6,1]]){for(let k=0;k<5;k++){const b=k*1.257;M.bola(x+cos(b)*.34,s*y+sin(b)*.34,1.45-y*.18,.26,.26,.2,F[c],MAT,0,5,3)}M.bola(x,s*y,1.58-y*.18,.2,.2,.16,[240,150,30],MAT,0,5,3)}});
// Les ratlles blaves de la samarreta, damunt de la roba grana (la colla del Caravel)
nova('blaugrana',M=>{const c=[27,63,148];for(const s of[-1,1]){for(const y of[-1.45,0,1.45])M.capsa(s*(1.62-abs(y)*.16),y,-5.4,.34,.72,5.9,0,c);for(const y of[.75,2.05])M.capsa(-.05,s*y,1.05-y*.2,2.3,.62,.62,0,c)}});
nova('hort_tanca',M=>{const f=[132,102,70];for(const x of[-20,0])M.tub(x,0,0,11.5+x*.04,1,.75,f,MAT,0,6);for(const z of[4,8.2])M.capsa(0,0,z,41,.7,.8,0,fosc(f,1.15));for(let i=0;i<13;i++)M.tub(i*3.2-19,(i%2-.5)*.9,0,9+RH()*2.6,.42,.34,i%3?CANYA:[170,140,84],MAT,0,4,RH()-.5,0)});nova('hort_pal',M=>{M.capsa(0,0,0,2.6,2.6,14,0,[120,92,62]);M.bola(0,0,14.6,1.6,1.6,1.4,[214,40,28],LLUENT,0,8,5)});
nova('ninot',M=>{const f=[120,92,62];M.capsa(0,0,0,1.1,1.1,15,0,f);M.capsa(0,0,10.6,1,15,1,0,f);M.capsa(0,0,6.2,3.2,5,6,0,[176,52,44],MAT,0,.9);for(const s of[-1,1])M.capsa(0,s*4.6,9.7,2.3,4.6,2.3,0,[176,52,44]);M.bola(0,0,14.6,2,2,2.2,[226,200,146],MAT,0,8,6);M.tub(0,0,15.6,.4,4.2,4.2,[222,186,96],MAT,0,12);M.tub(0,0,16,2.2,2.2,1.5,[222,186,96],MAT,0,10)});
nova('hort_carreto',M=>{const v=[52,116,66];M.capsa(1,0,3.2,8,5,.5,0,v,LLUENT,0,1);for(const y of[-1,1])M.q([[-3,y*2.5,3.4],[5,y*2.5,3.4],[6.6,y*3.6,7.4],[-4.2,y*3.6,7.4]],[0,-y*.4,.9],null,fosc(v,1.1),LLUENT);for(const[a,b]of[[-3,-4.2],[5,6.6]])M.q([[a,-2.5,3.4],[a,2.5,3.4],[b,3.6,7.4],[b,-3.6,7.4]],[a>0?-.4:.4,0,.9],null,v,LLUENT);M.bola(1,0,4.6,4.2,2.7,2.4,[92,62,38],C.grava,255,9,3,0);for(const y of[-2.6,2.6]){M.tub(-3,y,4.6,1,.35,.35,[90,94,98],MAT,0,5,-9,y*.2);M.capsa(-11,y*1.2,5.2,3,.9,.9,0,[34,36,38]);M.capsa(-2.6,y,0,.6,.6,3.6,0,[90,94,98])}M.capsa(8,0,.1,4.2,1.3,4.2,0,[34,36,38]);M.tub(2,1.4,6,.5,.4,.35,[176,140,88],MAT,0,5,-9,1.5)});
// Estris escampats: regadora, caixa de collita, galleda i aixada clavada
nova('regadora',M=>{const c=[70,134,96];M.tub(0,0,0,4.2,2,1.8,c,LLUENT,0,10);M.tub(0,0,4.1,.1,1.5,1.5,[30,60,50],LLUENT,0,10);M.tub(1.6,0,1,4.4,.4,.35,c,LLUENT,0,6,4,0);M.tub(5.6,0,5.2,.5,.5,1.1,c,LLUENT,0,8,.4,0);for(let i=0;i<5;i++)M.capsa(-1.8+i*.7,0,4.4+sin(i*.78)*1.6,.9,.45,.45,0,fosc(c,.8),LLUENT)});
nova('caixa_hort',M=>{const f=[186,146,92];M.capsa(0,0,0,9,6,.6,0,f);for(const s of[-1,1]){for(const z of[.8,2.6]){M.capsa(0,s*3,z,9.4,.5,1.4,0,f);M.capsa(s*4.6,0,z,.5,6.4,1.4,0,fosc(f,.92))}}for(let i=0;i<15;i++){const x=(i%5-2)*1.65,y=((i/5|0)-1)*1.75;i%5<2?fruit(M,x,y,2.6+RH()*.5,1,.9,[208,38,28],6):i%5==2?fruit(M,x,y,2.8,1.1,.9,[238,150,44],6):M.bola(x,y,2.8,.75,1.3,.7,[66,118,46],LLUENT,0,6,3)}});
nova('galleda',M=>{M.tub(0,0,0,4,1.6,2.1,[228,232,234],LLUENT,0,10);M.tub(0,0,3.95,.1,1.8,1.8,[52,92,104],LLUENT,0,10)});
nova('aixada',M=>{M.tub(0,0,0,16,.35,.3,[170,128,78],MAT,0,5,5,1);M.capsa(-.4,0,0,3.2,.5,2.4,0,[92,98,104])});
const H=K.HORT,F=(p,u,v,r=0,c)=>{const[x,y]=H.q(u,v);posaF({p,x,y,r:H.a+r,s:1,...(c?{c}:{})})};
for(const q of H.p){const u=q.u+H.PW/2,v=q.v+H.PH/2,r=q.k=='h'?PI:0;F('hort_'+q.k,u,v,r);if(PL['f_hort_'+q.k])F('f_hort_'+q.k,u,v,r)}
for(const q of H.mates){const g=q.x*7%6,s=.92+azar(q.x,q.y)*.22;for(const p of['hort_mata','f_hort_mata'])posaF({p,x:q.x,y:q.y,r:g,s});if(azar(q.y,q.x)<.72)posaF({p:'xilis',x:q.x,y:q.y,r:g,s})}
// Els altres hortets: només s'hi veuen; no tapen el pas
const EST=['regadora','caixa_hort','galleda','aixada'];for(const h of K.HORTETS){const g=h.g?PI:0;for(const n of['hort_','f_hort_'])if(PL[n+h.k])posaF({p:n+h.k,x:h.x,y:h.y,r:h.a+g,s:1});if(h.k=='p')for(const q of h.mates){const s=.9+azar(q[0],q[1])*.2,r=q[0]*7%6;for(const p of['hort_mata','f_hort_mata'])posaF({p,x:q[0],y:q[1],r,s});if(azar(q[1],q[0])<.6)posaF({p:'xilis',x:q[0],y:q[1],r,s})}const z=azar(h.x,h.y);if(z<.7)posaF({p:EST[floor(z*40)%4],x:h.quad[1][0]+cos(h.a)*4,y:h.quad[1][1]+sin(h.a)*4,r:z*40,s:1})}
for(const[p,u,v,r]of[['regadora',54,150,.4],['caixa_hort',56,214,.2],['caixa_hort',62,226,1.7],['galleda',-1,176,0],['aixada',88,296,.8],['galleda',84,300,0],['regadora',-55,252,2],['caixa_hort',-112,340,.1],['aixada',2,420,1],['regadora',64,372,3.6]])F(p,u,v,r);
for(const[a,b,c,d]of H.tanca){const L=hypot(c-a,d-b),n=max(1,round(L/40)),r=c==a?PI/2:0;for(let i=0;i<n;i++)F('hort_tanca',lerp(a,c,(i+.5)/n),lerp(b,d,(i+.5)/n),r)}
for(const u of H.PORTA)F('hort_pal',u,H.V0);F('ninot',-140,272,1.2);F('ninot',-54,354,-1);F('hort_carreto',80,270,1.9)}
/* ---- Pistes de pàdel (PADEL a index.html) ----
   Peça de 20 × 10 m: parets de vidre al fons, malla als costats amb una porta a cada banda de la xarxa, i quatre focus */
{const FE=[40,48,46],VI=[150,190,192],munta=(M,HW)=>{const HL=76,fu=M.fu,T=(x0,y0,x1,y1,z,g=.8,c=FE)=>M.capsa((x0+x1)/2,(y0+y1)/2,z,abs(x1-x0)+g,abs(y1-y0)+g,g,0,c),pal=(x,y,h)=>M.capsa(x,y,0,1.3,1.3,h,0,FE),
  mal=(x0,y0,x1,y1,z0,z1)=>{const L=hypot(x1-x0,y1-y0)/9,n=y0==y1?[0,1,0]:[1,0,0];M.q([[x0,y0,z0],[x1,y1,z0],[x1,y1,z1],[x0,y0,z1]],n,[[0,0],[L,0],[L,(z1-z0)/9],[0,(z1-z0)/9]],[120,130,126],C.malla,255)};
 if(fu){for(const s of[-1,1]){mal(s*HL,-HW,s*HL,HW,24,32);for(const e of[-1,1]){mal(s*HL,e*HW,s*(HL-16),e*HW,24,32);mal(s*(HL-32),e*HW,s*15,e*HW,0,24);mal(s*(HL-16),e*HW,s*(HL-32),e*HW,16,24)}}mal(0,-HW,0,HW,0,7.2);return}
 for(const s of[-1,1]){for(let i=0;i<=4;i++)pal(s*HL,(i/2-1)*HW,32);T(s*HL,-HW,s*HL,HW,31.4);T(s*HL,-HW,s*HL,HW,23.6,1,VI);
  for(const e of[-1,1]){for(const x of[60,44,29,15])pal(s*x,e*HW,x==60?32:24);T(s*HL,e*HW,s*60,e*HW,31.4);T(s*HL,e*HW,s*60,e*HW,23.6,1,VI);T(s*60,e*HW,s*15,e*HW,23.4);T(s*60,e*HW,s*44,e*HW,15.6,1,VI);T(s*44,e*HW,s*15,e*HW,.2,.6);
   // Focus
   M.tub(s*46,e*(HW+2),0,50,.9,.6,[70,78,80],MAT,0,6);M.capsa(s*46,e*(HW-1),49.4,9,5,1.4,0,[62,68,72]);M.capsa(s*46,e*(HW-1.4),48.9,7.6,3.6,.5,0,[255,240,206],FAR)}}
 // Xarxa: la banda blanca de dalt, els pals i la cinta del mig
 M.capsa(0,0,7,.9,HW*2-1,1,0,[240,240,234]);for(const e of[-1,1])M.tub(0,e*(HW-.6),0,8.6,.7,.7,[52,60,60],MAT,0,7);M.capsa(0,0,0,.5,1,7.2,0,[232,232,226])};
nova('padel',M=>munta(M,37));nova('f_padel',M=>{M.fu=1;munta(M,37)});nova('padel_e',M=>munta(M,23));nova('f_padel_e',M=>{M.fu=1;munta(M,23)});
nova('pala',M=>{M.tub(0,0,0,.6,1.75,1.75,[34,36,42],LLUENT,0,12,0,0);M.tub(0,0,.6,.1,1.35,1.35,[214,60,44],LLUENT,0,12);M.capsa(-2.6,0,.1,2.4,.6,.5,0,[232,232,230])});nova('bola_p',M=>M.bola(0,0,0,.75,.75,.75,[214,236,60],FAR,0,8,6));
nova('banc_club',M=>{for(let i=0;i<3;i++)M.capsa(0,i*1.7-1.7,3.6,17,1.3,.6,0,[196,152,98]);for(const s of[-1,1])M.capsa(s*7,0,0,.9,4.6,3.6,0,[60,66,68])});
for(const p of K.PADEL){const n=p.W<60?'padel_e':'padel',s=p.L/152;for(const f of['','f_'])posaF({p:f+n,x:p.x,y:p.y,r:p.a,s,z:1})}
for(const[p,x,y,r]of K.CLUB)posaF({p,x,y,r,s:1,c:p=='para'?[244,240,228]:undefined})}
for(const p of PLACA){const Q=(n,u,v,r,o)=>{const[x,y]=p.q(u,v);posaF({p:n,x,y,r:p.a+r,s:1,...o})},W=p.w,r=llavor(21);
 for(const[a,b,c,d]of p.murs)segC(p.q(a,b),p.q(c,d),5);
 for(const[u,v,w,h]of p.llits){const e=u<W/2,x=e?u+3:u+w-3,b=e?u+w-2.2:u+2.2;segC(p.q(x,v+2),p.q(x,v+h-2),6);
  for(let t=v+5,i=0;t<v+h-3;t+=6.4,i++){const a=b+(e?-1:1)*(1.6+r()*1.8),k=3+r()*1.5,c=[[236,96,120],[250,206,70],[214,120,220],[255,255,255]][floor(r()*4)];Q('f_mata',a,t,r()*6,{s:k,z:5+r()*3,c:[225,240,205]});if(i%2)Q('f_flor',a,t,r()*6,{s:k,z:7+r()*2,c})}
  for(const t of e?[v+9]:[])for(const n of['f_arbre3','arbre3'])Q(n,u+w/2,t,1,{s:13,z:24})}
 Q('fontana',...p.font,0);for(const[v,s]of p.bancs)Q('banc',s?W-19.5:19.5,v,s?PI:0);
 for(const[i,[u,v,t]]of p.taules.entries()){Q('taula',u,v,i,{c:t?[66,62,60]:[190,44,48]});if(t||i%2)Q('tendal',u+1,v+1,i*.4,{c:t?[58,60,66]:[244,238,222]})}}

/* ========== 7. Cotxes ========== */
const COTX=new Map(),SPT=new Map();
function mallaCotxe(c){if(c.t=='camio')return PL.camio;const u=c.tun||{},k=c.t+'|'+(c.cos||'')+'|'+[u.ll,u.al,u.fa,u.es,u.ba,u.vi,u.su].join();let p=COTX.get(k);if(p!==undefined)return p;p=null;
 try{const d=typeof Visor3D!='undefined'&&Visor3D.mallaJoc&&Visor3D.mallaJoc(c.m,c.tun||{},c.t,c.cos);if(d&&d.length){p=nova('c_'+k,M=>ompleCotxe(M,c,d));p.om=ombraCotxe(p,d)}}catch(e){console.warn(e)}COTX.set(k,p);return p}
// De lluny, l'ombra d'un vehicle la fan dues capses, la carrosseria i la cabina, amb els mateixos llocs que la malla sencera
function ombraCotxe(p,d){const cap=(z0,x0=-1e9)=>{const b=[1e9,-1e9,1e9,-1e9,0];for(let i=0;i<d.length;i+=10)if(d[i+2]>=z0&&abs(d[i])>=x0){b[0]=min(b[0],d[i]);b[1]=max(b[1],d[i]);b[2]=min(b[2],d[i+1]);b[3]=max(b[3],d[i+1]);b[4]=max(b[4],d[i+2])}return b},t=cap(-9),a=cap(t[4]*.72),z=min(t[4],cap(-9,max(-t[0],t[1])*.86)[4]),M=new Malla(64),f=(b,z0,z1)=>M.capsa((b[0]+b[1])/2,(b[2]+b[3])/2,z0,b[1]-b[0],(b[3]-b[2])*.97,z1-z0,0,[0,0,0]);
 f(t,1.5,z);if(t[4]-z>1)f(a,z,t[4]);const o=M.puja();o.ib=p.ib;lliga(o);return o}
// d: malla del carrer; e: la mateixa, abonyegada (DANYS.malla, dotze valors per vèrtex, amb la x i la y d'abans al final)
function ompleCotxe(M,c,d,e){// Posició dins del cotxe i on comencen el capó i el maleter: el detall alt hi dibuixa les juntes
 let xf=-99,xr=99,xm=0;for(let i=0;i<d.length;i+=10){xm=max(xm,d[i]);if(d[i+9]==3&&d[i+5]>.25){xf=max(xf,d[i]);xr=min(xr,d[i])}}const jun=!c.m.ve&&xf>xr&&xm<60&&!/camio|fur|amb|bus|moto|quad/.test(c.t),co=jun?100*(round(xf+32)+64*round(xr+32)):0;
 const n=e?12:10,q=e?10:0;d=e||d;for(let i=0;i<d.length;i+=n){const m=d[i+9];M.v(d[i],d[i+1],d[i+2],d[i+3],d[i+4],d[i+5],jun?d[i+q]:0,jun?d[i+q+1]+co:0,[d[i+6]*255,d[i+7]*255,d[i+8]*255],[LLUENT,MAT,LLUENT,VIDRE,FAR,FRE][m]||MAT,m==0?255:0)}}
/* Cotxes abonyegats: cadascun té la seva malla (DANYS, danys.js), que només es refà quan un cop la canvia, i com a molt una per fotograma.
   Se'n guarden MAXD; si en calen més, es deixa la del que fa més que no es veu */
const MAXD=K.pc?28:16;let abon=[],refets=0,fotD=0;
function mallaDany(c,p0){if(!p0||c.t=='camio')return p0;const cl=DANYS.clau(c.dan);if(!cl)return p0;let o=abon.find(o=>o.c==c);if(o)o.f=fotD;const k=cl+p0.nom;if(o?.k==k)return o.p;const ara=performance.now();if(o?.p&&ara-o.ms<120)return o.p;if(refets>0&&c!=K.estat().P.car)return o?.p||p0;
 if(!o){if(abon.length>=MAXD){const v=abon.reduce((a,b)=>a.f<=b.f?a:b);if(v.f>=fotD-1)return p0;treuDany(v)}abon.push(o={c,f:fotD,n:abon.length?max(...abon.map(q=>q.n))+1:0})}
 refets++;o.k=k;o.ms=ara;try{if(o.p0!=p0.nom){o.d=Visor3D.mallaJoc(c.m,c.tun||{},c.t,c.cos);o.p0=p0.nom}const e=DANYS.malla(o.d,c.m,c.dan,K.pc?1:1.5);if(o.p)gl.deleteBuffer(o.p.vb),gl.deleteBuffer(o.p.ib),gl.deleteVertexArray(o.p.va);o.p=nova('dany_'+o.n,M=>ompleCotxe(M,c,o.d,e))}catch(e){console.warn(e);o.p=p0}return o.p}
function treuDany(o){abon=abon.filter(q=>q!=o);const p=PL['dany_'+o.n];if(p){gl.deleteBuffer(p.vb);gl.deleteBuffer(p.ib);gl.deleteVertexArray(p.va);delete PL['dany_'+o.n]}}
// Reserva: el dibuix de dalt amb relleu
function mallaDibuix(t,m){const k='d_'+t;return PL[k]||nova(k,M=>{const L=m.L,W=m.W,N=18,O=10,al=/fur|amb/.test(t)||m.forma=='furgo'||m.forma=='tot',H=(u,v)=>{const b=11*suau(0,.05,u)*suau(1,.93,u)*suau(1,.86,abs(v))+1,k=al?suau(.02,.06,u)*suau(.84,.70,u):suau(.12,.27,u)*suau(.76,.60,u);return b+(al?13:7.5)*k*suau(.97,.72,abs(v))},P=(i,j)=>{const u=i/N,v=j/O*2-1;return[(u-.5)*L,v*W/2,H(u,v)]},Q=(i,j)=>{const e=.02,u=i/N,v=j/O*2-1,a=(H(u+e,v)-H(u-e,v))/(2*e*L),b=(H(u,v+e)-H(u,v-e))/(e*W);return nrmL([-a,-b,1])},T=(i,j)=>[(i/N*L+5)/(L+10),(j/O*W+5)/(W+10)];for(let i=0;i<N;i++)for(let j=0;j<O;j++){const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];M.q(q.map(o=>P(...o)),q.map(o=>Q(...o)),q.map(o=>T(...o)),[255,255,255])}})}
const texSpr=c=>{const s=K.sprCotxe(c);let t=SPT.get(s);if(!t){if(SPT.size>140){const k=SPT.keys().next().value;gl.deleteTexture(SPT.get(k));SPT.delete(k)}SPT.set(s,t=texCanvas(s))}return t};
let solts=[];const posaCotxe=(c,x,y,z,a,s,fre)=>{const p=mallaDany(c,mallaCotxe(c));if(p){inst(p,x,y,z,a,s,s,s,rgb(c.col=='#taxi'?'#23262c':c.col[0]=='#'?c.col:'#f2f4f7'),fre);if(c.incl||c.rl)p.d[p.k*12-1]=1+lim(c.incl||0,-1.5,1.5)+4*round((c.rl||0)*50)}else solts.push([mallaDibuix(c.t,c.m),texSpr(c),x,y,z,a,s])};

// Remolc del camió gros, i qui va dalt d'una moto, un quad o un tractor (c.m.seu)
const REM={t:'remolc',m:K.TIPUS.remolc},posaRemolc=(c,z=0,pe=0)=>{const r=K.VEH.remolc(c);REM.col=c.col;REM.incl=pe;posaCotxe(REM,r.x,r.y,z-pe*hypot(r.x-c.x,r.y-c.y),r.a,1,0);return r};
const PILP={},ROB=['#30363f','#3f74b5','#8a2f2a','#5b8f5a','#22252b','#c9ad82'],CAS=['#e8e8e2','#c22f26','#1f1f24','#2a5fa8','#e0a020'];
function posaPilot(c,jo){const s=c.m.seu;if(!s||c.quiet)return;const r=c.rl||0,o=jo?PILP:c.pil||(c.pil={q:{roba:ROB[floor(random()*6)],pell:'#e5b48c',cab:'#2a1c14',casc:CAS[floor(random()*5)]}}),C=cos(c.a),S=sin(c.a),y=r*s[1];
 o.x=c.x+C*s[0]-S*y;o.y=c.y+S*s[0]+C*y;o.a=c.a;o.munta=s;o.incl=r;PER.posa(o,{...(jo?{roba:'#ff5a36',pell:'#cb946c',cab:'#0b0b0d',mena:'prota'}:o.q),z:(c.zh||0)+(c.incl||0)*s[0]})}

/* ========== 8. Persones ==========
   El cos, l'esquelet i els moviments són a persones.js */
const PER=Persones3D(gl,{prog,CAP,PROJ,LLUM,ZM,rgb});

/* ========== 9. Partícules, llums i marques ========== */
const lot=n=>({d:new Float32Array(11*n),k:0,m:n,b:gl.createBuffer(),va:gl.createVertexArray()}),B1=lot(900),B2=lot(500),B3=lot(500),B4=lot(700),NMAR=K.pc?900:420,B5=lot(NMAR*2);
for(const b of[B1,B2,B3,B4,B5]){gl.bindVertexArray(b.va);gl.bindBuffer(gl.ARRAY_BUFFER,quad.b);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,b.b);gl.bufferData(gl.ARRAY_BUFFER,b.d.byteLength,gl.DYNAMIC_DRAW);for(const[i,n,o]of[[1,4,0],[2,4,16],[3,3,32]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,44,o);gl.vertexAttribDivisor(i,1)}}
// lot, posició, radi, color ja multiplicat per l'opacitat, angle, amplada, mena (0 halo, 1 con, 2 fum, 3 traç, 4 neó)
const pt=(b,x,y,z,r,R,G,B,A=0,an=0,w=r,m=0)=>{if(b.k>=b.m)return;const o=b.k++*11,d=b.d;d[o]=x;d[o+1]=y;d[o+2]=z;d[o+3]=r;d[o+4]=R;d[o+5]=G;d[o+6]=B;d[o+7]=A;d[o+8]=an;d[o+9]=w;d[o+10]=m};
const pintaLot=b=>{if(!b.k)return;gl.bindVertexArray(b.va);gl.bindBuffer(gl.ARRAY_BUFFER,b.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,b.d.subarray(0,b.k*11));gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,b.k)};
/* Marques a la sorra: petjades de qui camina i roderes dels vehicles. Un anell de mida fixa: les noves trepitgen les velles, i totes s'esborren soles.
   m: 0 petjada, 1 rodera; T: segons que dura. A la sorra molla, les onades se les emporten abans */
const MARC=[];let iMarc=0;const ULTM=new WeakMap();
const vidaMarca=(x,y)=>{const k=floor(x/TR)+floor(y/TR)*4e3;for(const q of IVO.get(k)||[])if(abs(q.x-x)<22&&abs(q.y-y)<22)return 9;return 45},marca=(x,y,a,l,w,m,t,f=1)=>{MARC[iMarc]={x,y,a,l,w,m,t,T:vidaMarca(x,y),f};iMarc=(iMarc+1)%NMAR};
const deixaMarca=(x,y)=>aSorra(x,y)&&!enCalc(x,y)&&!enVor(x,y),sotaTerra=o=>o.sub||o.aig||(o.z||0)>4;
function trepitja(o,t,d){if(sotaTerra(o))return;const u=ULTM.get(o);if(!u||hypot(o.x-u.x,o.y-u.y)>60||t<u.t){ULTM.set(o,{x:o.x,y:o.y,t,s:1});return}const q=hypot(o.x-u.x,o.y-u.y);if(q<d)return;const a=atan2(o.y-u.y,o.x-u.x);u.x=o.x;u.y=o.y;u.t=t;u.s=-u.s;if(!deixaMarca(o.x,o.y))return;marca(o.x-sin(a)*1.7*u.s,o.y+cos(a)*1.7*u.s,a,2,1.05,0,t)}
// Cada roda deixa trams que es toquen; amb dues rodes (motos), una sola línia
function rodola(c,t){if(sotaTerra(c)){ULTM.delete(c);return}const u=ULTM.get(c),C=cos(c.a),n=sin(c.a),o=c.o||c.r||10,w=c.m.ve=='moto'?0:(c.r||8)*.78,p=w?[[-o*.9,-w],[-o*.9,w]]:[[-o*.9,0]],l=p.map(([a,b])=>[c.x+a*C-b*n,c.y+a*n+b*C]);if(!u||t<u.t||hypot(l[0][0]-u.l[0][0],l[0][1]-u.l[0][1])>70){ULTM.set(c,{l,t});return}
 if(hypot(l[0][0]-u.l[0][0],l[0][1]-u.l[0][1])<7)return;if(deixaMarca(l[0][0],l[0][1]))l.forEach(([x,y],i)=>{const[a,b]=u.l[i]||[x,y],d=hypot(x-a,y-b);marca((x+a)/2,(y+b)/2,atan2(y-b,x-a),d/2+.7,w?1.7:1.2,1,t)});ULTM.set(c,{l,t})}
function pintaMarques(t,n,dins){B5.k=0;const c=1-n*.6;for(const m of MARC){const e=t-m.t;if(e<0||e>m.T||!dins(m,12))continue;const A=min(1,(1-e/m.T)*2.2)*(m.m?.42:.5);
  // La vora aixecada, clara, i el sot, fosc
  pt(B5,m.x+.5,m.y+.6,.3,m.l+.4,.99*c*A*.5,.92*c*A*.5,.74*c*A*.5,A*.5,m.a,m.w+.55,m.m?5:3);pt(B5,m.x,m.y,.34,m.l,.36*c*A,.25*c*A,.13*c*A,A,m.a,m.w,m.m?5:3)}}
const ETI=new Map(),etiqueta=(k,w,h,f,e=3)=>{let t=ETI.get(k);if(!t){const c=llenc(w*e,h*e),g=c.getContext('2d');g.scale(e,e);f(g,w,h);ETI.set(k,t={t:texCanvas(c),w,h});if(ETI.size>220){const q=ETI.keys().next().value;gl.deleteTexture(ETI.get(q).t);ETI.delete(q)}}return t};
document.fonts?.ready.then(()=>{for(const o of ETI.values())gl.deleteTexture(o.t);ETI.clear()});
const FNT='"Barlow Condensed","Arial Narrow",Arial,sans-serif',MED=llenc(4,4).getContext('2d'),ample=(t,f)=>{MED.font=f;return MED.measureText(t).width};
const xapa=(t,col)=>{const f=`700 17px ${FNT}`,w=ample(t,f)+22;return etiqueta('x'+t+col,w,28,(g,w,h)=>{g.fillStyle='#0c1118e0';g.beginPath();g.roundRect(1,1,w-2,h-2,8);g.fill();g.fillStyle=col;g.beginPath();g.roundRect(1,1,6,h-2,[8,0,0,8]);g.fill();g.fillStyle='#fff';g.font=f;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2+2,h/2+1.5)})};
const fletxa=col=>etiqueta('f'+col,56,48,g=>{g.translate(24,24);g.lineJoin='round';g.beginPath();g.moveTo(25,0);g.lineTo(-13,-17);g.lineTo(-5,0);g.lineTo(-13,17);g.closePath();g.shadowColor='#000a';g.shadowBlur=12;g.shadowOffsetY=6;g.strokeStyle='#fff';g.lineWidth=6;g.stroke();g.shadowColor='#0000';g.fillStyle=col;g.fill()});
const punta=col=>etiqueta('p'+col,34,30,g=>{g.translate(17,4);g.lineJoin='round';g.beginPath();g.moveTo(-11,0);g.lineTo(11,0);g.lineTo(0,16);g.closePath();g.shadowColor='#000a';g.shadowBlur=9;g.shadowOffsetY=6;g.strokeStyle='#fff';g.lineWidth=5;g.stroke();g.shadowColor='#0000';g.fillStyle=col;g.fill()});

/* ========== 9b. Túnels ==========
   Des de fora se'n veuen les boques. Quan el jugador és a dins, el món s'enfosqueix i el túnel es pinta al damunt, amb els cotxes que hi ha */
const pV=prog(`${CAP}layout(location=0)in vec2 aP;void main(){gl_Position=vec4(aP*2.-1.,0.,1.);}`,`${CAP}uniform vec4 uK;out vec4 o;void main(){o=uK;}`);
const TU={f:0,k:0,t:0},plaT=k=>TUN[k-1].pla.map(v=>v*8*REL.k),altT=(k,x,y)=>{const p=plaT(k);return p[0]+p[1]*x+p[2]*y};
const talls=(e,n)=>{const m=ceil(e.L/n),o=[];for(let i=0;i<=m;i++){const p=punt(e,min(e.L-.01,e.L*i/m)),a=punt(e,max(0,e.L*i/m-4)),b=punt(e,min(e.L-.01,e.L*i/m+4)),dx=b.x-a.x,dy=b.y-a.y,l=hypot(dx,dy)||1;o.push([p.x,p.y,-dy/l,dx/l,e.L*i/m])}return o};
function boca(M,T,s){const e=T.e,q=punt(e,s?e.L-.01:0),k=s?-1:1,dx=q.dx*k,dy=q.dy*k,w=e.hw+10,a=atan2(dy,dx),P=(l,d,z)=>[q.x+dx*l-dy*d,q.y+dy*l+dx*d,z],F=[182,176,164],N=[12,13,15];
 M.q([P(3,-w,0),P(3,w,0),P(3,w,31),P(3,-w,31)],[-dx,-dy,0],null,N);M.q([P(-26,-w,1.2),P(3,-w,1.2),P(3,w,1.2),P(-26,w,1.2)],[0,0,1],null,[34,35,38]);
 const c=P(-8,0,0);M.capsa(c[0],c[1],31,26,2*w+8,13,a,F,C.arrebossat,0,1,[204,198,186]);for(const d of[-w,w]){const o=P(-8,d,0);M.capsa(o[0],o[1],0,26,8,31,a,F,C.arrebossat)}const o=P(-8,0,0);M.capsa(o[0],o[1],0,20,6,31,a,F,C.arrebossat);
 for(let i=-3;i<4;i++){const h=P(-21.2,i*w/3.6,0);M.capsa(h[0],h[1],33,1,w/3.6-1,9,a,i%2?[214,60,44]:[242,240,234])}}
function dinsTunel(M,T){const e=T.e,w=e.hw+2,L=talls(e,40),p=(o,d,z)=>[o[0]+o[2]*d,o[1]+o[3]*d,z];for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],Q=(d0,d1,z,c)=>M.q([p(a,d0,z),p(b,d0,z),p(b,d1,z),p(a,d1,z)],[0,0,1],null,c);Q(-w,w,.1,[70,71,75]);for(const s of[-1,1]){Q(s*w,s*(w-7),1.2,[120,116,108]);if(i%2)Q(s*(w-10),s*(w-11.6),.4,[236,232,220]);const N=[-a[2]*s,-a[3]*s,0];M.q([p(a,s*w,0),p(b,s*w,0),p(b,s*w,30),p(a,s*w,30)],N,[[0,.6],[1,.6],[1,0],[0,0]],[172,160,138],C.arrebossat);M.q([p(a,s*(w-.4),12),p(b,s*(w-.4),12),p(b,s*(w-.4),14),p(a,s*(w-.4),14)],N,null,[196,60,44]);M.q([p(a,s*w,30),p(b,s*w,30),p(b,s*(w+9),30),p(a,s*(w+9),30)],[0,0,1],null,[58,54,48]);if(i%2)M.q([p(a,s*(w-.6),25),p(b,s*(w-.6),25),p(b,s*(w-.6),27.5),p(a,s*(w-.6),27.5)],N,null,[255,226,160],FAR)}}
 for(const[x,y,a]of T.col){M.capsa(x,y,0,7,7,30,a,[176,170,156],C.arrebossat);M.capsa(x,y,0,8,8,5,a,[224,186,52])}}
// Mur amb punxes que tanca el mapa (K.MURM), a trossos que es fan quan es veuen. On hi passen la via o l'autopista, un portal fosc
const MURT=[],TMUR=960;for(let k=1;k<K.MURM.length;k++){const a=K.MURM[k-1],b=K.MURM[k],L=hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/L,w=(b[1]-a[1])/L,dins=k>1&&k<K.MURM.length-1;for(let t=0;t<L;t+=TMUR){const l=min(TMUR,L-t),x=a[0]+u*t,y=a[1]+w*t;MURT.push({x,y,u,w,l,dins,bx:min(x,x+u*l),by:min(y,y+w*l),bw:abs(u*l),bh:abs(w*l),m:null})}}
function murMarge(cel,v,toca){for(const o of MURT){if(o.bx>v.x+v.w+120||o.bx+o.bw<v.x-120||o.by>v.y+v.h+120||o.by+o.bh<v.y-120||!toca(o.bx,o.by,o.bw,o.bh,110))continue;if(!o.m)o.m=fesMurM(o);cel.push(o.m)}}
function fesMurM(o){const M=new Malla(8192),{x,y,u,w,l}=o,Q=(t,s)=>[x+u*t-w*s,y+w*t+u*s],PED=[178,166,148],CAP=[206,198,182],FER=[44,42,46],N=ceil(l/24),pas=l/N,VIES=[...K.TREN,...K.AUTO];
 for(let i=0;i<N;i++){const t=i*pas,[mx,my]=Q(t+pas/2,0),a=Q(t,0),b=Q(t+pas,0),ix=mx<100?40:mx>K.WW-100?K.WW-40:mx,iy=my<100?40:my,via=o.dins&&VIES.some(p=>dinsPol(p,ix,iy));let casa=false;if(o.dins)cerca(IE,{x:mx-8,y:my-8,w:16,h:16},e=>{if(dinsPol(e.pts,mx,my))casa=true});if(casa)continue;
  const h=via?52:30;if(via){mur(M,a,b,5,42,[20,20,24],MAT,60);mur(M,a,b,10,h,[150,144,134],C.pedra,40,255,42)}else mur(M,a,b,7,28,PED,C.pedra,34);mur(M,a,b,11,h,CAP,C.arrebossat,60,255,h-3);
  for(let k=0;k<2;k++){const q=t+(k+.5)*pas/2,s=k%2?1:-1,[px,py]=Q(q,s*1.5);M.tub(px,py,h,17,2.2,.12,FER,LLUENT,0,5,-w*s*8.5,u*s*8.5)}}
 return M.puja()}
const malT=TUN.map(T=>{const M=new Malla(4096);dinsTunel(M,T);return M.puja()}),malB=(()=>{const M=new Malla(1024);for(const T of TUN)for(const s of[0,1])boca(M,T,s);return M.n?M.puja():{n:0}})();
/* ========== 10. Fotograma ========== */
const ZA=(()=>{const wn=.12,wf=2.6,b=2/(1/wf-1/wn);return[1-b/wf,b]})(),IDT=[0,0,0,0],IDS=[1,1,1,0],U4=[1,1,1,1];
// Gent de la platja: cicle és l'hora del joc (0 a 1), o null si l'hora és fixa. hores(t): quan marxa i quan torna qui té el llindar t
let cicle=null,fosca=0;const JOCS=[...K.PADEL,...VOLEI],hores=t=>{const q=Math.asin((t+.5)/2.4)/(2*PI);return[.5+q,1-q]},aPlatja=t=>{if(cicle===null)return fosca<.5;const[a,b]=hores(t);return cicle<a||cicle>b};
// Coses menudes que no fan ombra amb la càmera lluny. Dels arbres, l'ombra ja la fan les fulles
const MENUT=new Set(['f_mata','f_flor','paperera','pilona','taula','arbre0','arbre1','arbre2','arbre4']);
const DIA=new Set(['banyista','tovallola','pilota']);let ex=null,qom=[],pend=0,primer=1,pendF=0;
const velC=c=>c.vx*cos(c.a)+c.vy*sin(c.a);
function dibuixa(){const{P,G,cam,GIR,CFG,S,temps,cotxes,gent,agents,sanis,marques,fums,W,H,DPR}=K.estat();
 const sx=cam.s?(random()-.5)*cam.s:0,cx=cam.x+sx,cy=cam.y+(cam.s?(random()-.5)*cam.s:0),hw=W/2/cam.z,hh=H/2/cam.z,sv={x:-hw,y:-hh,w:2*hw,h:2*hh},GC=GIR.c,GS=GIR.s,GA=abs(GS),gir=(x,y)=>[x*GC-y*GS,x*GS+y*GC],si=sin(REL.inc),co=cos(REL.inc),SB=G.on&&P.sub||0;{const d=min(.1,abs(temps-TU.t));TU.t=temps;if(SB)TU.k=SB;TU.f=lim(TU.f+(SB?1:-1)*d*5,0,1)}const hc=TU.f?lerp(alt(cx,cy),altT(TU.k,cx,cy),TU.f):alt(cx,cy),alP=(x,y)=>SB?altT(SB,x,y):alt(x,y);let dinsT=0;
 if(REL.k||si){const R=70*REL.k,Y=s=>[-R,R].map(z=>(s*hh*(1-z*co/ALT)+z*si)/max(.35,co+s*hh*si/ALT)),y0=min(...Y(-1)),y1=max(...Y(1)),x1=hw*max(1-(y0*si-R*co)/ALT,1+R/ALT);sv.x=-x1;sv.w=2*x1;sv.y=y0;sv.h=y1-y0+si*200}
 // sv: el que es veu, en direccions de la pantalla i des de la càmera. v: la capsa del món que ho conté. toca: si una capsa del món (amb marge m) es veu
 const capsaMon=r=>{const a=r.x+r.w/2,b=r.y+r.h/2,w=r.w*GC+r.h*GA,h=r.w*GA+r.h*GC;return{x:cx+a*GC+b*GS-w/2,y:cy+b*GC-a*GS-h/2,w,h}},v=capsaMon(sv),
  toca=(x,y,w,h,m,r=sv)=>{const a=x+w/2-cx,b=y+h/2-cy,p=a*GC-b*GS-r.x,q=a*GS+b*GC-r.y,ex=(w*GC+h*GA)/2+m,ey=(w*GA+h*GC)/2+m;return p>-ex&&p<r.w+ex&&q>-ey&&q<r.h+ey};
 if(cv.width!=round(W*DPR)||cv.height!=round(H*DPR)){cv.width=round(W*DPR);cv.height=round(H*DPR)}const cw=cv.width,ch=cv.height;
 const dins=(o,m)=>{const a=o.x-cx,b=o.y-cy,p=a*GC-b*GS-sv.x,q=a*GS+b*GC-sv.y;return p>-m&&p<sv.w+m&&q>-m&&q<sv.h+m};
 // Hora: sol alt de dia, llum daurada cap al tard, lluna de nit
 const n=K.nit();fosca=n;cicle=CFG.hora=='dia'||CFG.hora=='nit'?null:(temps/420+.06)%1;const cru=CFG.hora=='dia'?-3:CFG.hora=='nit'?1:sin((temps/420+.06)*2*PI)*-2.4-.5,dau=suau(-1.5,-.05,cru)*(1-suau(.35,.8,n)),fn=suau(.25,.85,n),mm=(a,b,c)=>a.map((q,i)=>lerp(lerp(q,b[i],dau),c[i],fn));
 const kz=lerp(lerp(.60,1.05,dau),.75,fn),sl=nrmL([-.55*kz/.6,-.42*kz/.6,1]);let sol=mm([1.62,1.43,1.12],[1.75,1.0,.46],[.06,.10,.20]),cel=mm([.285,.335,.42],[.27,.27,.42],[.034,.055,.125]),ter=mm([.22,.19,.16],[.24,.16,.13],[.02,.024,.05]);
 const o=P.car||P,uJ=G.on?[o.x,o.y,G.gar?9999:o==P?(P.pati||P.vol||G.mort?.vol||G.tau||P.rob?.fase&&(P.rob.pas||P.rob.fase!='entra')?9999:0):(o.t=='camio'?18:o.m.ve?o.m.H*.5:4)+(o.zh||0),nivell]:[1e7,1e7,0,nivell];
 // Ombres: finestra que es mou a salts d'un píxel perquè no tremolin
 const mg=90,ew=ceil((sv.w+2*mg)/64)*64,eh=ceil((sv.h+2*mg)/64)*64,qx=ew/OM.n,qy=eh/OM.n,[ox,oy]=gir(cx-20,cy-15),omr=[round((ox+sv.x+sv.w/2)/qx)*qx,round((oy+sv.y+sv.h/2)/qy)*qy,1/ew,1/eh];
 const U=p=>{gl.useProgram(p.p);const u=(k,f,...a)=>p[k]&&gl[f](p[k],...a);u('uC','uniform4f',cx,cy,2*cam.z/W,-2*cam.z/H);u('uZ','uniform2f',...ZA);u('uPan','uniform4f',cw,ch,n,CALM?20:temps);u('uSol','uniform3f',...sl);u('uSolC','uniform3f',...sol);u('uCel','uniform3f',...cel);u('uTer','uniform3f',...ter);u('uOmR','uniform4f',...omr);u('uJ','uniform4f',...uJ);u('uPla','uniform4f',...(dinsT?[...plaT(dinsT),1]:[0,0,0,0]));u('uRel','uniform3f',hc,REL.k,K.graella?K.graella.pas:1);u('uInc','uniform2f',si,co);u('uGir','uniform2f',GC,GS);
  {const[x,y]=gir(uJ[0]-cx,uJ[1]-cy),z=uJ[2]+(G.on?alP(uJ[0],uJ[1]):0)-hc,w=1-(y*si+z*co)/ALT;u('uJp','uniform3f',x/w,(y*co-z*si)/w,w)}};

 /* --- Què es veu --- */
 for(const k in PL)PL[k].k=0;B1.k=B2.k=B3.k=B4.k=0;solts=[];
 // Festivals: l'escenari, el grup i el públic quan estan muntats, i la pila de material on es carrega i es descarrega
 // Mur del Casino: els trossos drets (de verd, els que s'han de trencar), els blocs que cauen i la runa
 // El tauró: la boca oberta puja des del fons, surt disparat, gira a l'aire i torna a entrar de cap a l'aigua. a.t: segons des que comença
 // L'onada grossa de l'escullera, vista de dalt: una cresta llarga que ve, s'aixeca i rebenta contra les roques
 function pintaOnada(){const o=G.onada;if(!o||!dins(o,420))return;const nit=1-n*.62,tx=-o.ny,ty=o.nx,L=250,PAS=8,s=o.i%97,q=(x,y,z,r,b,A,R=.93,V=.98)=>pt(B1,x,y,z,r,R*b*A*nit,V*b*A*nit,b*A*nit,A,x*.37+y,r,2);
  if(o.e>0){if(o.e>5)return;const k=1-o.e/5,cre=k*k*(3-2*k);for(let u=-L;u<=L;u+=PAS){const v=1-Math.abs(u/L)**3,j=azar(u,s),d=6+o.e*44+14*sin(u*.021+s)*(1-k)+5*sin(u*.07+s*2)+Math.abs(u)*.05,X=o.x+o.nx*d+tx*u,Y=o.y+o.ny*d+ty*u,h=(4+20*cre)*v,at=min(1,k*4)*v;
    q(X+o.nx*13,Y+o.ny*13,h*.45,17,.60,.34*at,.10,.62);if(j<.15+cre*1.1){q(X-o.nx*2,Y-o.ny*2,h,6+7*cre*(.6+.6*j),1,(.35+.5*cre)*at);if(k>.55)q(X-o.nx*(7+5*j),Y-o.ny*(7+5*j),h*.5,5+7*j,1,.55*(k-.55)*2.2*at)}
    if(j>.4)q(X+o.nx*(26+j*42*k),Y+o.ny*(26+j*42*k),.8,6+9*j,.95,.30*at*k)}return}
  const t=-o.e,f=1-t/1.8;for(let u=-L*.8;u<=L*.8;u+=PAS){const v=1-Math.abs(u/L)**2,j=azar(u,s),m=azar(u,s+7),w=(26+44*j)*v,X=o.x+tx*(u+(m-.5)*30*t),Y=o.y+ty*(u+(m-.5)*30*t),a=(6-22*t*(.4+m));q(X+o.nx*a,Y+o.ny*a,max(1,w*(3.1*t-1.9*t*t)),9+20*t*(.5+j),1,.62*f*v);q(X+o.nx*(4+40*t*j),Y+o.ny*(4+40*t*j),.8,9+8*j+8*t,.97,.5*f*v);if(j<.45)q(X+o.nx*a*.5,Y+o.ny*a*.5,max(1,w*(4.2*t-2.6*t*t)),4+9*t,1,.7*f*v)}}
 function pintaTauro(){const a=G.tau;if(!a)return;if(!PL.tauroViu)mallesTauro();const E=K.TAU,t=a.t,s=E.mida,nit=1-n*.45,ca=cos(a.a),sa=sin(a.a),esc=(x,y,z,r,A,i)=>{A*=nit;pt(B1,x,y,z,r,.93*A,.98*A,A,A,i,r,2)};
 if(t<E.surt){const u=lim(t/E.surt,0,1),k=lerp(.10,.94,u**1.9),f=u**1.4,gir=a.a+(1-u)*1.1,r=58*s*k,d=40*s*k;
  pt(B1,a.x,a.y,.15,r*2,.002,.012*f,.02*f,.6*lim(u*3,0,1),0,r*2,2);inst(viuTauro(1,1.36,0,0,sin(t*9)*26),a.x-cos(gir)*d*.55,a.y-sin(gir)*d*.55,1.1,gir,s*k,s*k,.003,[lerp(8,205,f),lerp(44,228,f),lerp(62,236,f)]);
  // L'aigua que encara té a sobre
  const A=.85*(1-f)*lim(u*3,0,1);for(let i=0;i<9;i++){const g=i*.785,q=i?r*.55:0;pt(B1,a.x+cos(g)*q,a.y+sin(g)*q,2.2,r*.75,.012*A,.12*A*nit,.17*A*nit,A*.42,i,r*.75,2)}
  for(let i=0;i<60;i++){const w=(azar(i,3)+t*(.5+azar(i,5)*.5))%1,g=azar(i,7)*6.283+t*.4,q=(r+12)*(.2+1*azar(i,9))*(.6+.5*w);if(azar(i,11)<.3+u)esc(a.x+cos(g)*q,a.y+sin(g)*q,2.6,1+3.2*azar(i,13)*w,.75*sin(PI*w),i)}
  if(u>.75)for(let i=0;i<44;i++){const g=i*.1428+azar(i,2)*.2,q=r*(1.02+.12*sin(t*13+i*2));esc(a.x+cos(g)*q,a.y+sin(g)*q,2.8,5+8*azar(i,4),.8*(u-.75)/.25,i)}return}
 const e=t-E.surt,q=K.saltTauro(e),X=a.x+ca*q.d,Y=a.y+sa*q.d,w=e-(E.mossega-E.surt),ob=w<0?1:max(1-w/.3,.3+.12*sin(e*7));
 if(e<3.15)inst(viuTauro(lim(ob,0,1),q.an,q.gi,q.co,sin(e*8)*20),X,Y,q.z,a.a,s,s,s);
 const punt=x=>{const[u,v]=eixTauro(x,q.an,q.co);return[X+ca*u*s,Y+sa*u*s,q.z+v*s]};
 // On el cos travessa l'aigua, escuma al voltant
 let tall=null;for(let i=0;i<=24&&!tall;i++){const p=punt(-214+i*10),r=punt(-204+i*10);if(p[2]*r[2]<=0){const f=p[2]/((p[2]-r[2])||1),g=lim((i*10+10)/110,.12,1);tall=[lerp(p[0],r[0],f),lerp(p[1],r[1],f),36*s*sqrt(g)]}}
 if(tall)for(let i=0;i<54;i++){const g=i*.1163+azar(i,31)*.4,v=(azar(i,30)+t*1.7)%1,d=tall[2]*(1+v*.55);esc(tall[0]+cos(g)*d,tall[1]+sin(g)*d,2+sin(PI*v)*(18+34*azar(i,32)),4+9*azar(i,33)+v*5,.85*(1-v*.8),i)}
 // Aigua que regalima del cos mentre vola
 if(e<3)for(let i=0;i<130;i++){const v=(azar(i,22)+t*1.25)%1,p=punt(-205+235*azar(i,21)),h=p[2]-20-v*v*230,g=azar(i,24)*6.283,d=(20+26*azar(i,25)+v*16)*s*.8;if(h>0&&p[2]>10)esc(p[0]+cos(g)*d-ca*v*30,p[1]+sin(g)*d-sa*v*30,h,1.3+2.8*azar(i,23),.6*(1-v*.55),i)}
 // Escuma que queda: on ha sortit i on torna a entrar
 const taca=(x,y,v,R,ll)=>{if(v<=0||v>=1)return;for(let i=0;i<92;i++){const g=azar(i,ll)*6.283,d=R*sqrt(azar(i,ll+1))*(.75+.75*sqrt(v));esc(x+cos(g)*d,y+sin(g)*d,1.2,(3+12*azar(i,ll+2)**2)*(1+v*.9),(.35+.5*azar(i,ll+3))*lim(v*12,0,1)*(1-v)**.8,i)}};
 taca(a.x,a.y,e/3.4,92*s*.6,61);taca(a.x+ca*E.lluny,a.y+sa*E.lluny,(e-2.1)/2.2,125*s*.6,71);taca(a.x+ca*E.lluny,a.y+sa*E.lluny,(e-2.2)/1.9,80*s*.6,81);
 // L'esclat en tornar a entrar: una corona d'aigua que puja i cau
 for(const[q,h0,R]of[[2.1,150,70],[2.75,110,46]]){const v=(e-q)/.95;if(v>0&&v<1)for(let i=0;i<96;i++){const g=azar(i,91)*6.283,p=.35+.65*azar(i,92),d=R*(.55+v*(.6+1.1*azar(i,93)));esc(a.x+ca*E.lluny+cos(g)*d,a.y+sa*E.lluny+sin(g)*d,4+h0*p*4*v*(1-v),(4+9*azar(i,94))*(1+v*.7),.85*(1-v)**.6,i)}}
 {const v=lim((e-2.85)/1.1,0,1);if(v>0&&v<1){const r=70*s*(1-v*.5),A=.5*(1-v);pt(B1,a.x+ca*(E.lluny+v*90),a.y+sa*(E.lluny+v*90),.4,r,.003*A,.03*A,.05*A,A,0,r,2)}}
 if(a.c&&w>0)for(let i=0;i<9;i++){const g=i*.698+.4,d=50+w*(20+i*7),h=max(0,sin(lim(w/1.05,0,1)*PI)*(70+i%3*34));inst(PL.tros_buc,a.x+cos(g)*d,a.y+sin(g)*d,h+sin(t*2+i)*.6,g*2+min(w,1.1)*(5-i)+t*.2,1.1,1.1,1.1,i%2?a.c:[248,248,244])}}
 function pintaMurc(){if(!dins(K.MURC,520))return;const act=K.mur(),VER=[52,176,82];
  for(const o of K.MURC.l){if(!dins(o,60))continue;const c=cos(o.r),s=sin(o.r),k=o.L/24;if(!o.fora){const d=(1-o.hp)*2.2,j=d&&!CALM?sin(temps*60+o.i)*d*.5:0;inst(PL.murc,o.x-s*j,o.y+c*j,0,o.r,k,1,1);if(act&&o.v){inst(PL.caixa,o.x-s*j,o.y+c*j,38.8,o.r,o.L,10,1.2,VER);for(const v of[-4.6,4.6])inst(PL.caixa,o.x-s*v,o.y+c*v,15,o.r,o.L*.96,.8,7,VER)}continue}
   const t=temps-o.t,u=lim(t/.75,0,1);inst(PL.runa,o.x-s*o.g*3*u,o.y+c*o.g*3*u,0,o.r,k,1,.25+.75*u);
   if(u<1&&!CALM)for(let i=0;i<14;i++){const a=azar(o.i*7+i,5),b=azar(i*3+1,o.i+2),w=(i%5-2)*o.L/5,h=6+floor(i/5)*11,q=o.g*(h*.75*u+b*9*u),z=max(1,h+a*8*u-44*u*u);inst(PL.caixa,o.x+c*w-s*q,o.y+s*w+c*q,z,o.r+a*3*u,o.L/5,5.5,8.5,i%4==1?[176,104,74]:[216,200,170])}}}
 function pintaGraf(){const o=K.mural();if(!o)return;const b=o.botiga;if(b&&dins({x:b.px,y:b.py},40))inst(PL.esprais,b.px,b.py,0,b.a,1,1,1);const q=o.q;if(!dins(q,q.L))return;if(!o.pinta)posaGraf(o.e);if(!PL.graf)fesGraf(q);inst(PL.graf,q.x,q.y,0,0,1,1,1);
  if(o.pinta){const p=o.pinta,k=1-p.k,X=p.x-p.nx*22*k,Y=p.y-p.ny*22*k,c=[[.18,.58,.38],[.97,.78,.31],[.94,.47,.2]][min(2,floor(p.k*3))];for(let i=0;i<9;i++){const t=CALM?i/9:(temps*2.4+i/9)%1,r=1+t*4,A=.55*(1-t);pt(B1,X+p.nx*(7-7*t),Y+p.ny*(7-7*t),k*q.h+1+(i%3-1)*t*2,r,c[0]*A,c[1]*A,c[2]*A,A,i,r,2)}}}
 function pintaFestivals(){
  for(const f of K.escenaris()){if(!dins(f.esc,360))continue;const e=f.esc,c=cos(e.a),s=sin(e.a),t=CALM?0:temps,punk=f.id=='punk',L=(u,v)=>[e.x+c*u-s*v,e.y+s*u+c*v],B=(u,v,z,d,w,h,col,g=0)=>{const p=L(u,v);inst(PL.caixa,p[0],p[1],z,e.a+g,d,w,h,col)},O=(u,v,z,r,h,col)=>{const p=L(u,v);inst(PL.cilindre,p[0],p[1],z,0,r,r,h,col)},N=[30,31,35],G1=[150,154,160],C=rgb(f.col);
   const llum=(u,v,z,q,R=16)=>{const p=L(u,v),m=.3+n*.6,g=L(u+34,v);inst(PL.llumet,p[0],p[1],z,e.a,2.5,4,2.5,q.map(x=>x*255));pt(B3,p[0],p[1],z+1,R,q[0]*m,q[1]*m,q[2]*m);if(n>.05)pt(B2,g[0],g[1],0,100,q[0]*.6*n,q[1]*.6*n,q[2]*.6*n)};
   // A mig muntar: la tarima amb forats, quatre bastides i material per terra, sense rètol ni gent
   if(!f.muntat){const w=e.w/2,d=e.d/2,F=[176,146,104],H=punk?8:3;
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){const v=-w+(i+.5)*e.w/4,u=(j-.5)*d;if(i==3||i==2&&j){for(const a of[-1,1]){B(u+a*(d/2-2),v,0,1.600,e.w/4-3,H,G1);B(u,v+a*(e.w/8-2),0,d-3,1.600,H,G1)}}else{B(u,v,0,d-1,e.w/4-1,H,[92,78,66]);B(u,v,H,d-3,e.w/4-3,.4,F)}}
    for(const[u,v,h]of[[3-d,3-w,46],[3-d,0,46],[d-4,3-w,30]])B(u,v,H,2.600,2.600,h,G1);B(3-d,-w/2,H+44,2.400,w,2.400,G1);B(4,w*.3,H+.5,2.400,46,2.400,G1,.35);B(-6,w*.62,.2,2.400,52,2.400,G1,-.2);
    for(let i=0;i<4;i++)B(-8,-w*.55,H+.4+i*1.400,16,24,1.200,i%2?F:[150,122,84],i*.05);for(const[u,v]of[[10,-w*.2],[12,-w*.32]]){B(u,v,H+.4,10,12,8,N);B(u,v,H+4,10.400,12.400,.8,G1)}
    for(const v of[-w*.7,-w*.15,w*.4,w*.85])B(d+9,v,0,1.200,20,9,[226,120,40],v*.004);for(const v of[-w*.42,w*.12,w*.62]){const p=L(d+13,v);inst(PL.cilindre,p[0],p[1],0,0,2.600,2.600,1,[40,40,44]);inst(PL.cilindre,p[0],p[1],1,0,1.500,1.500,6,[236,104,36])}
    for(const q of f.bars){const g=e.a+q.a,D=(x,y,z,d,w,h,col,r=0)=>{const p=L(q.u,q.v);inst(PL.caixa,p[0]+cos(g)*x-sin(g)*y,p[1]+sin(g)*x+cos(g)*y,z,g+r,d,w,h,col)};D(11,0,0,8,56,.800,G1);for(const y of[-24,-8,8])D(11,y,.800,7,14,8,F,y*.004);D(-12,0,0,5,44,3,C,.1);D(-10,2,3,5,42,3,[240,240,236],-.05);for(const y of[-30,-37])D(-8,y,0,7,7,10,[180,184,190],.3)}
    continue}
   // El que no es mou és a les peces fest_punk, fest_dub, torre i bar_*; aquí, els cons que bateguen, els llums, el fum i les flames
   {const T=PER.TEMPS[f.id],b=t?max(0,sin(t*T*2*PI))**2:0,dia=.34+.66*n,peça=(nom,u,v,g=0,z=0)=>{const p=L(u,v);inst(PL[nom],p[0],p[1],z,e.a+g,1,1,1);return p},
     con=(u,v,g,x,y,z,r,q)=>{const p=L(u,v),a=e.a+g,k=r*(1+.045*b);inst(PL.conus,p[0]+cos(a)*x-sin(a)*y,p[1]+sin(a)*x+cos(a)*y,z,a,k,k,k,q)};
    peça('fest_'+f.id,0,0);const LL=punk?[[1,.2,.5],[.25,.55,1],[1,.7,.2],[.75,.3,1]]:[[.2,1,.45],[1,.8,.2],[1,.25,.2]],NL=LL.length;
    if(punk){for(const s of[-1,1])for(const y of[-5.700,5.700]){con(0,0,0,28.800,s*62+y,17.200,5.300,[70,72,80]);con(0,0,0,17.800,s*62+y,30.500,4.300,[200,202,208])}
     for(const v of[-54,-40,40,54])for(const y of[-3.100,3.100]){con(0,0,0,-19.400,v+y,15.500,2.800,[54,56,62]);if(nivell)con(0,0,0,-26.900,v+y,27,2.800,[54,56,62])}}
    else for(const[u,v,g]of f.torres){peça('torre',u,v,g);if(n>.05){const p=L(u+30,v);pt(B2,p[0],p[1],0,90,.10*n,.26*n,.14*n)}for(const y of[-13.700,13.700])con(u,v,g,6,y,26.500,9.400,[222,176,52]);for(let i=0;i<4;i++)con(u,v,g,-7.500,(i-1.500)*13.600,41.500,5.500,[206,70,52])}
    // Focus: feixos que es passegen pel públic i taques de color a l'escenari
    const NF=punk?6:4;for(let i=0;i<NF;i++){const v=(i-(NF-1)/2)*(punk?26:40),q=LL[(i+floor(t*T/4))%NL],p=L(punk?35:-26,v),g=L(punk?10:14,v),m=(punk?.15:.10)*dia;pt(B3,p[0],p[1],punk?52:54,punk?165:190,q[0]*m,q[1]*m,q[2]*m,0,e.a+sin(t*.7+i*1.900)*.45,punk?26:30,1);pt(B3,p[0],p[1],punk?56:58,9,q[0]*.5,q[1]*.5,q[2]*.5);pt(B3,g[0],g[1],punk?10:16,30,q[0]*m*.9,q[1]*m*.9,q[2]*m*.9);if(n>.05){const h=L(90,v*1.500);pt(B2,h[0],h[1],0,120,q[0]*.3*n,q[1]*.3*n,q[2]*.3*n)}}
    // Fum d'escenari
    for(let i=0;i<8;i++){const h=(t*.055+i*.125+.02)%1,s=i%2?1:-1,q=LL[i%NL],p=L((punk?30:18)+h*46,s*(34+i*5+h*26)),A=.20*sin(h*PI),k=.95-.6*n;pt(B1,p[0],p[1],10+h*16,13+h*30,lerp(k,q[0],.3*n)*A,lerp(k,q[1],.3*n)*A,lerp(k,q[2],.3*n)*A,A,i*70+h*20,13+h*30,2)}
    // Flames del punk, cada 9 segons
    if(punk&&t){const h=t%9;if(h<1.300){const F=sin(h/1.300*PI);for(const v of[-66,-40,40,66]){const p=L(42,v);for(let i=0;i<6;i++){const w=sin(t*31+i*2+v)*2;pt(B3,p[0]+w,p[1]+w*.6,6+i*7*F,(9-i*.8)*(.5+.5*F),.95*F,(.50-.06*i)*F,.10*F)}pt(B2,p[0],p[1],0,130,.55*F,.28*F,.08*F)}}for(const v of[-66,-40,40,66])O(42,v,0,2.600,4,[40,40,44])}
    // Barres de bar, bótes i qui hi ha
    for(const q of f.bars){peça('bar_'+f.id,q.u,q.v,q.a);if(n>.05){const p=L(q.u+cos(q.a)*18,q.v+sin(q.a)*18);pt(B2,p[0],p[1],0,120,.62*n,.44*n,.20*n)}for(const o of q.botes)if(dins(o,20))inst(PL.bota,o.x,o.y,0,o.a,1,1,1)}
    for(const o of f.parro)if(dins(o,25)&&(nivell||o.mv==3||o.ph%2))PER.massa(o,'bar')}
   // El públic balla. Els cotxes l'aparten; la protagonista, no (és ella qui els esquiva: MIS.esquiva). Els que ballen amb ella (o.cer) els mou missions.js
   const cs=cotxes.filter(o=>!o.sub&&abs(o.x-e.x)<340&&abs(o.y-e.y)<340),pocs=f.pocs=nivell?1:2;
   const aparta=(o,j,r)=>{const x=o.x-j.x,y=o.y-j.y;if(abs(x)>r||abs(y)>r)return;const d=hypot(x,y)||1;if(d<r){o.x+=x/d*(r-d);o.y+=y/d*(r-d)}};
   // El Nutri i el seu carretó
   {const N=f.nutri;for(const j of cs)aparta(N,j,42);if(dins(N,40)&&!N.absent){PER.posa(N,{roba:'#19191d',pell:'#e5b48c',cab:'#e8640e',pan:'#b3202c',cresta:1,gran:1.120,estira:!N.fa&&N.empeny});inst(N.empeny?PL.carro_nutri_va:PL.carro_nutri,N.cx,N.cy,0,N.ca,1,1,1)}}
   const NC={x:f.nutri.cx,y:f.nutri.cy},NA=P.abr?.f==f?min(11,P.abr.t*16):6; // deixen lloc al carretó i a l'abraçada
   f.public.forEach((o,i)=>{if(i%pocs&&!o.cer)return;if(!o.cer){o.x=o.x0;o.y=o.y0;if(punk&&t){const h=t*(1.500+o.n)+o.ph,A=1+3.200*o.e;o.x+=(sin(h*2.300)+.5*sin(h*4.100+o.ph))*A;o.y+=(cos(h*1.900+o.ph)+.5*sin(h*3.700))*A;o.gi=sin(h*1.700)*(.3+.5*o.e)}else if(t){const h=t*(.35+.5*o.n)+o.ph*2.400,k=(o.n*41.7)%1;o.x+=sin(h*1.300)*1.500+sin(h*.7+o.ph);o.y+=cos(h*1.100+o.ph)*1.500;o.gi=k<.12?h*(o.ph%2?1:-1)*1.200:k<.4?(k-.26)*16+.5*sin(h):.45*sin(h*1.500)}}
    for(const j of cs)aparta(o,j,42);if(!o.cer){aparta(o,NC,7);aparta(o,f.nutri,NA)}if(dins(o,25))o.cer?PER.posa(o,o):PER.massa(o,f.id)});
   for(const o of f.grup){const k=t?sin(t*(punk?6:2.600)+o.ph)*(o.que=='bateria'||o.que=='dj'?.5:1.800):0;o.x=o.x0-s*k;o.y=o.y0+c*k;const z=punk?8.500:3;PER.posa(o,{...o,z});
    if(o.que=='guitarra'||o.que=='baix'){const g=e.a+PI/2+.35,x=o.x+c*3.600,y=o.y+s*3.600,q=o.que=='baix'?[240,240,236]:[214,40,48];inst(PL.caixa,x-cos(g)*2.500,y-sin(g)*2.500,z+9,g,6,4.200,1.300,q);inst(PL.caixa,x+cos(g)*5,y+sin(g)*5,z+9.500,g,10,1,.8,[120,84,52])}
    if(o.que=='veu'&&!punk)inst(PL.caixa,o.x+c*2.600,o.y+s*2.600,z+14,e.a,1.200,1.200,2.500,[30,30,34])}}
  for(const z of K.ZONES)if((z.k=='carrega'||z.k=='descarrega')&&dins(z,150)){const q=K.carrega(),N=z.k=='carrega'?ceil(9*(1-q)):round(9*q),a=z.bx?atan2(z.y-z.by,z.x-z.bx):.3,x=z.bx||z.x+52,y=z.by||z.y-26;
   for(let i=0;i<N;i++){const u=floor(i%6/3)*-13,v=(i%3-1)*16,h=i<6?0:10,X=x+cos(a)*u-sin(a)*v,Y=y+sin(a)*u+cos(a)*v;inst(PL.caixa,X,Y,h,a,11,14,9,i%2?[34,35,40]:[52,54,62]);inst(PL.caixa,X,Y,h+4,a,11.400,14.400,.9,[176,180,186])}}}
 // Les terrasses del port (nits.js). El que no es mou és a la peça 'nit_…'; de dia, para-sols oberts; de nit, plegats, amb llums, qui punxa i gent ballant
 function pintaNits(){const t=CALM?0:temps;for(const f of K.nits().l){const o=f.o;if(!dins({x:o.cx,y:o.cy},150))continue;const L=o.al;inst(PL['nit_'+o.id],o.x,o.y,0,o.a,1,1,1);
   const pl=1-.86*suau(.02,.22,n);for(const[i,[u,v,g]]of o.taules.entries()){const p=L(u,v);inst(PL.taula,p[0],p[1],0,o.a+g,1,1,1,o.tn);if(i%2==0)inst(PL.tendal,p[0],p[1],0,g,pl,pl,1.05,fosc(o.tn,1.05));if(n>.05&&nivell)pt(B3,p[0],p[1],7.500,5,.5*n,.30*n,.10*n)}
   const cs=cotxes.filter(c=>!c.sub&&abs(c.x-o.cx)<130&&abs(c.y-o.cy)<130);
   for(const q of f.hi){if(!q.cer)for(const j of cs){const x=q.x-j.x,y=q.y-j.y,d=hypot(x,y);if(d<26&&d){q.x+=x/d*(26-d);q.y+=y/d*(26-d);q.fora=1}}if(q.fora&&!q.cer&&!q.va&&!cs.length){q.x+=(q.x0-q.x)*.06;q.y+=(q.y0-q.y)*.06;if(hypot(q.x-q.x0,q.y-q.y0)<.2)q.fora=0}
    if(!dins(q,20))continue;q.va||q.cer||q.regal?PER.posa(q,q):PER.massa(q,q.seu?'seu':q.bar?'bar':f.estil)}
   if(n<.05)continue;
   // Llums de colors que es passegen per la pista, al compàs, i la llum càlida de la barra i de les garlandes
   const T=PER.TEMPS[f.estil],[u0,u1,w]=o.pista,k=floor(t*T/2),b=.7+.3*max(0,sin(t*T*2*PI)),C=o.col,um=(u0+u1)/2;
   {const p=L(4,0);pt(B2,p[0],p[1],0,46,.40*n,.25*n,.10*n)}for(let i=0;i<(o.moll?3:2);i++){const p=L(o.d*(.3+i*.32),(i%2?-.3:.3)*o.w);pt(B2,p[0],p[1],0,62,.13*n,.085*n,.035*n)}
   const N=nivell?4:2;for(let i=0;i<N;i++){const q=C[(i+k)%2],a=t*.8+i*2.400,p=L(um+cos(a)*(u1-u0)*.38,sin(a*1.300)*w*.85),m=.95*n*b;pt(B2,p[0],p[1],0,30,q[0]*m,q[1]*m,q[2]*m);const h=L(1,(i-(N-1)/2)*8);pt(B3,h[0],h[1],19,6,q[0]*.6*n,q[1]*.6*n,q[2]*.6*n)}}}
 const cel1=[];let fets=0;for(const c of GROS)if(toca(c.b[0],c.b[1],c.b[2]-c.b[0],c.b[3]-c.b[1],110)){if(!c.m){fesCel(c);fets++}cel1.push(c.m)}for(let b=floor((v.y-250)/QM);b<=floor((v.y+v.h+250)/QM);b++)for(let a=floor((v.x-250)/QM);a<=floor((v.x+v.w+250)/QM);a++){const c=CEL.get(a+b*100);if(c&&c.b[2]>v.x-110&&c.b[0]<v.x+v.w+50&&c.b[3]>v.y-110&&c.b[1]<v.y+v.h+50&&toca(c.b[0],c.b[1],c.b[2]-c.b[0],c.b[3]-c.b[1],110)){if(!c.m){if(TIRES&&G.on&&!toca(c.b[0],c.b[1],c.b[2]-c.b[0],c.b[3]-c.b[1],15)){fets++;fesCel(c,TEMPSF);if(!c.m)continue}else{fesCel(c);fets++}}cel1.push(c.m);if(c.pl&&nivell>1)for(const q of c.pl)if(dins({x:q[1],y:q[2]},40))inst(PL[q[0]],q[1],q[2],q[3],q[7],q[4],q[4],q[5],q[6])}for(const o of GFIX.get(a+b*100)||[])if(!o.fora&&dins(o,90)&&(o.t?aPlatja(o.t):n<.6||!DIA.has(o.p))){const q=o.b?sin(temps*.9+o.x)*.03:0;inst(PL[o.p],o.x,o.y,o.b?sin(temps*1.1+o.y)*1.1-1:0,o.r+q,o.s,o.s,o.z||o.s,o.c)}}
 {const dt=lim(temps-tMob,0,.05),vis=[];tMob=temps;let f=0;for(let b=floor((v.y-120)/QM);b<=floor((v.y+v.h+120)/QM);b++)for(let a=floor((v.x-120)/QM);a<=floor((v.x+v.w+120)/QM);a++){for(const e of GARE.get(a+b*100)||[])if(!e._mb&&f++<(primer?999:2))moblaCarrer(e);for(const o of GMOB.get(a+b*100)||[])if(dins(o,40)||o.mog&&dins(o,120))vis.push(o)}primer=0;pintaMobles(vis,cotxes,dt,temps,dins)}
 for(const s of ESP)if(xoc(s.e,v,110)){const k=[s.e.z,s.e.n,s.e.sos,REL.k].join();if(s.k!=k){if(s.m){gl.deleteBuffer(s.m.vb);gl.deleteVertexArray(s.m.va)}const M=new Malla(2048);edifMalla(M,s.e);const w=s.e.rt||(s.e.rotul.length>7?290:150);if(!s.e.casa)M.capsa(s.e.cx,s.e.cy,altE(s.e)+3,w*.66,min(48,(s.e.rt||300)*2.3/s.e.rotul.length)*.92,3,s.e.ra,fosc(rgb(s.e.sos),.62));anivella(M,0,s.e);s.m=M.puja();s.k=k}cel1.push(s.m)}if(TUN.length)cel1.push(malB);murMarge(cel1,v,toca);
 if(v.x<0||v.y<0||v.x+v.w>K.WW){const D=190,cy=x=>x<0?K.MURM[1][1]-x*.35:x>K.WW?K.MURM[4][1]-(x-K.WW)*.35:0;for(let j=floor((v.y-60)/D);j<=(v.y+v.h+60)/D;j++)for(let i=floor((v.x-60)/D);i<=(v.x+v.w+60)/D;i++){const h=azar(i+.5,j+.5);if(h>.42)continue;const x=(i+azar(j,i))*D,y=(j+azar(i+9,j))*D;if(x>-45&&x<K.WW+45&&y>-45||y>cy(x)-70||!dins({x,y},60))continue;const q=h<.1?4:h<.28?0:2,r=20+h*22,z=1+h,c=[214,226,196];inst(PL['f_arbre'+q],x,y,0,h*15,r*(q==4?.62:1.3),r*(q==4?.62:1.3),r*1.7*z,c);inst(PL['arbre'+q],x,y,0,h*15,r*(q==4?.62:1.3),r*(q==4?.62:1.3),r*1.7*z)}}
 cerca(IA,{x:v.x-60,y:v.y-60,w:v.w+120,h:v.h+120},a=>{if(!dins(a,60))return;if(a.pneu)return inst(PL.pneu,a.x,a.y,0,0,1,1,1);let q=a._e;if(q===undefined){const h=azar(a.x,a.y);q=a._e=a.p?3:[0,1,2][a.v]==1&&h<.25?4:a.v;a._r=h*6.283;a._c=mescla([232,240,222],[255,246,214],azar(a.y,a.x)).map(c=>c*(.86+.28*h))}
  const r=a.r*(q==4?.62:q==3?1.75:1.3),z=a.z*(q==4?1.6:q==3?1.25:1.18);inst(PL['f_arbre'+q],a.x,a.y,0,a._r,r,r,z,a._c);inst(PL['arbre'+q],a.x,a.y,0,a._r,r,r,z)});
 for(const o of PNEUS)if(dins(o,30))inst(PL.pneu,o.x,o.y,0,0,1,1,1);for(const o of SALTS)if(dins(o,120))inst(PL.salt,o.x,o.y,0,o.a,1,1,1);
 cerca(IF,{x:v.x-160,y:v.y-160,w:v.w+320,h:v.h+320},f=>{if(!dins(f,170))return;const a=atan2(f.by,f.bx),x=f.x+f.bx*.75,y=f.y+f.by*.75;inst(f.cl?PL.farola:PL.fanal,f.x,f.y,0,a,1,1,1);if(n>.05){{f.nit??=Nits.dins(f.x,f.y,110)?.38:1;/* vora les terrasses, menys fanal: que manin els seus llums */const k=(f.cl?.3*n:n)*f.nit;pt(B2,x,y,0,f.cl?120:185,.80*k,.53*k,.23*k)}pt(B3,x,y,f.cl?41:60,15,.55*n,.42*n,.22*n)}});
 // Autopista i trens
 for(const s of ESP)if(s.e.gar&&dins(s.e,120)){const g=s.e.gar,h=26*(1-g.ob),x=g.x+cos(g.n)*(g.d+1),y=g.y+sin(g.n)*(g.d+1);for(let z=26-h,i=0;z<25.9;z+=4,i++)inst(PL.caixa,x,y,z,g.n,1.6+i%2*.8,g.w,min(4,26-z),s.e.casa?[238,237,231]:[176,182,186]);if(g.ob>0){pt(B2,x-cos(g.n)*12,y-sin(g.n)*12,0,60,.5*g.ob*n,.42*g.ob*n,.26*g.ob*n)}}
 const AUTP=[];K.autopista((x,y,a,t,col,z,pe)=>{const q={x,y};const T=K.TIPUS[t];if(!dins(q,T.rem?170:60))return;posaCotxe({t,m:T,col,incl:pe},x,y,z,a,1,0);if(T.rem)posaRemolc({x,y,a,m:T,col},z,pe);if(T.seu){const o={x,y,a,m:T,rl:0,zh:z,pil:{q:{roba:'#30363f',pell:'#e5b48c',cab:'#2a1c14',casc:col}}};AUTP.push(o)}if(n>.1)far(x,y,a,K.TIPUS[t],n*.7,z)});
 K.vagons((x,y,a)=>{if(dins({x,y},130)){inst(PL.vago,x,y,1,a,1,1,1);if(n>.1)pt(B2,x,y,0,130,.25*n,.23*n,.18*n,0,a,55)}});
 function far(x,y,a,m,k,z=0,dn=null){const L=m.L/2,c=cos(a),s=sin(a);for(const e of[-1,1])if(!DANYS.trencat(dn,0,e))pt(B2,x+c*(L-2)-s*e*m.W*.3,y+s*(L-2)+c*e*m.W*.3,0,270,.46*k,.42*k,.33*k,0,a+e*.05,74,1);for(const e of[-1,1]){if(!DANYS.trencat(dn,0,e))pt(B3,x+c*(L-1)-s*e*m.W*.32,y+s*(L-1)+c*e*m.W*.32,z+5,8,.6*k,.55*k,.42*k);if(!DANYS.trencat(dn,1,e))pt(B3,x-c*L-s*e*m.W*.32,y-s*L+c*e*m.W*.32,z+5.5,6,.6*k,.06*k,.04*k)}}
 DANYS.pinta(inst,PL,0,dins);const neons=[];fotD++;refets=0;for(const c of cotxes)if(!c.sub&&dins(c,300)){const al=(c.zh||0),a=c.a,C0=cos(a),S0=sin(a),vf=c.vx*C0+c.vy*S0,fre=!c.quiet&&c.thr<0&&vf>8?1:0;if(n>.05&&!c.quiet)far(c.x,c.y,a,c.m,n,0,c.dan);if(c.m.rem&&dins(c,200))posaRemolc(c,al<0?al:0);if(!dins(c,70+(c.m.ve?c.m.L/2:0)))continue;posaCotxe(c,c.x,c.y,al,a,1,fre);
  if(c.tun?.ne&&dins(c,45))neons.push(c);
  if(fre)for(const e of[-1,1]){if(DANYS.trencat(c.dan,1,e))continue;const x=c.x-C0*c.m.L/2-S0*e*c.m.W*.33,y=c.y-S0*c.m.L/2+C0*e*c.m.W*.33;pt(B3,x,y,5.5,8,.75,.10,.06);pt(B2,x-C0*8,y-S0*8,0,28,.30,.03,.02)}
  // Alarma sonant (G.ala): els quatre intermitents
  if(G.ala?.c==c&&(CALM||temps%.7<.38))for(const e of[-1,1])for(const f of[-1,1]){const u=c.m.L*.47*e,v=c.m.W*.44*f,x=c.x+u*C0-v*S0,y=c.y+u*S0+v*C0;inst(PL.llumet,x,y,al+7.5,a,3.2,3.2,2,[255,150,20]);pt(B3,x,y,al+9,20,.85,.42,.05);pt(B2,x,y,0,80,.22,.11,.01)}
  if(c.cop){const p=c.cac&&(temps*5%2<1),mk=!!mallaCotxe(c),z=al+(mk?c.m.H||13.8:13);for(const[e,q,on]of[[-1,[255,40,28],p],[1,[40,110,255],c.cac&&!p]]){const x=c.x-2*C0-S0*e*3.7,y=c.y-2*S0+C0*e*3.7;inst(PL.llumet,x,y,z,a,3,5.2,1.8,fosc(q,on?1:.5));if(on){const f=q.map(k=>k/255);pt(B3,x,y,z+2,26,f[0]*.55,f[1]*.55,f[2]*.55);pt(B2,x,y,0,210,f[0]*.42,f[1]*.42,f[2]*.42)}}}
  if(c.amb&&(c.fase||c.pacient)){const e=CALM?0:temps*4%2<1?1:-1,x=c.x+C0*11-S0*6*e,y=c.y+S0*11+C0*6*e;pt(B3,x,y,22,28,.85,.5,.08);pt(B2,x,y,0,190,.5,.29,.05)}}
 // Persones
 PER.nou(temps);for(const g of gent)if(dins(g,30)){if(g.llit)inst(PL.llitera,g.x,g.y,0,g.a,.55,.46,.7);PER.posa(g,{roba:g.roba,pell:g.pell,cab:g.cab,pan:g.pan,afro:g.afro,extres:g.extres})}
 for(const c of cotxes)if(c.m.seu&&!c.sub&&dins(c,40))posaPilot(c,c==P.car&&G.on);for(const c of AUTP)posaPilot(c);
 for(const z of K.VENDES)if(dins(z,60)&&!z.gust?.fora&&!z.qui.absent)PER.posa(z.qui,z.qui);
 for(const z of K.ZONES)if((z.k=='feina'||z.k=='obra')&&dins(z,60)&&!z.qui.absent)PER.posa(z.qui,z.qui);
 {const q=K.noia();if(q&&dins(q,60))PER.posa(q,q)}
 // Fum d'una cigarreta: un fil des de la punta i, després de cada calada (gestos fuma i fumacrida), una bafarada des de la boca
 const fumCig=(q,x,y,z,k)=>{const l=lerp(1,.45,n),C=cos(q.A),S=sin(q.A),f=(x,y,z,r,A)=>pt(B1,x,y,z,r,.93*l*A,.93*l*A,.96*l*A,A,x*.7+r,r,2);for(let i=0;i<9;i++){const u=(temps*.42+i/9)%1;f(x+C*2.4*k+u*5+sin(temps*1.9+i*2)*u*1.4,y+S*2.4*k-u*7+cos(temps*1.6+i)*u,z+u*13,.8+u*2.6,.62*min(1,u*9)*(1-u))}
  const fa=K.noia()?.fa,t=temps%5.5-2.7;if(t>0&&t<2.6&&(fa=='fuma'||fa=='fumacrida'&&temps%11<5.5)){const c=cos(q.a),s=sin(q.a);for(let i=0;i<8;i++){const u=(t-i*.09)/1.8;if(u<0||u>1)continue;const d=1.6*k+u*13;f(q.x+c*d-s*(i%3-1)*u*3,q.y+s*d+c*(i%3-1)*u*3,q.z-2*k+u*4,1.1+u*4,.6*min(1,u*8)*(1-u))}}};
 // Nit de futbol al Caravel: la colla a la porta i la claror de la tele a la vorera
 {const f=K.futbol();if(f&&dins(f.z,90)){for(const q of f.colla)PER.posa(q,q);const q=f.porta,u=CALM?.8:.7+.2*sin(temps*2.3)+.1*sin(temps*7.1);if(q)pt(B2,q.fx,q.fy,2,58,...(f.gol?[.75,.3,.42]:[.22,.42,.7]).map(v=>v*u))}}
 pintaMurc();pintaGraf();
 // Personatges de les missions (missions.js): el Pablo i l'Eva al Wimpi, el pescador amb la seva parada i el Trenatroman
 for(const q of K.figures())if(dins(q,60))PER.posa(q,q);
 {const q=K.PORTPEIX(),b=K.crancs();if(dins(q,70)){inst(PL.parada_peix,q.px,q.py,0,q.pa,1,1,1);if(b?.falta){const t=CALM?0:temps;inst(PL.paquet_crancs,q.bx,q.by,19+sin(t*3)*1.2,q.pa+(t%2.6<.5?sin(t*42)*.13:0),1,1,1)}}}
 // Platja: qui recull i marxa cap al passeig al vespre (i hi torna al matí), qui passeja arran d'aigua, qui neda i qui juga a vòlei
 if(nivell&&v.y+v.h>11500){let u=0;const M=nivell>1?26:14;
  if(cicle!==null&&!CALM)for(const o of GPLA){if(u>=M)break;const[a,b]=hores(o.t),d=cicle>a?(cicle-a)*420:cicle>b?-1:(b-cicle)*420;if(d<0||d>90)continue;const l=d*13;if(l>o.f+60)continue;const s=cicle>a?1:-1;const e=o.e||(o.e={...o});e.x=o.x-o.q.nx*l+sin(l*.02+o.n*9)*6;e.y=o.y-o.q.ny*l;if(!dins(e,20))continue;e.a=atan2(-o.q.ny*s,-o.q.nx*s);PER.posa(e,e);u++}
  for(const o of PASPLA){if(u>=M)break;if(!aPlatja(o.t))continue;const g=o.v?o.i+o.v*temps/10*(CALM?0:1):o.i,z=100,h=((g-o.i)%(2*z)+2*z)%(2*z),k=o.i+(h<z?h:2*z-h),A=VORA[floor(k)],B=VORA[floor(k)+1];if(!A||!B||hypot(A.x-B.x,A.y-B.y)>30)continue;const f=k-floor(k);o.x=lerp(A.x,B.x,f)-A.nx*o.d;o.y=lerp(A.y,B.y,f)-A.ny*o.d;if(!dins(o,20))continue;const s=(h<z?1:-1);o.a=o.v?atan2((B.y-A.y)*s,(B.x-A.x)*s):atan2(A.ny,A.nx);PER.posa(o,o);if(o.v&&G.on&&K.pc)trepitja(o,temps,5.5);u++}}
 if(n<.8)for(const o of NEDA)if(aPlatja(o.t)&&dins(o,12)){const t=CALM?0:temps,w=t*.13+o.k;inst(PL.nedador,o.x+cos(w)*14,o.y+sin(w*1.3)*6,sin(t*1.7+o.k)*.5-.4,atan2(cos(w*1.3)*7.8,-sin(w)*14),1,1,1,o.c)}
 // Pàdel: de nit, els focus; i a les pistes amb partit, quatre persones i la pilota, que va de pala en pala
 for(const p of JOCS){if(!dins(p,130)||p.volei&&n>.35)continue;if(n>.05&&!p.volei){const c=cos(p.a)*38,s=sin(p.a)*38;for(const e of[-1,1])pt(B2,p.x+c*e,p.y+s*e,0,95,.62*n,.62*n,.52*n)}
  if(!p.joc||!nivell)continue;const t=CALM?0:temps*.8+p.x,k=floor(t),h=t-k,Q=(u,v)=>[p.x+u*cos(p.a)-v*sin(p.a),p.y+u*sin(p.a)+v*cos(p.a)],
   // Cop número i: el camp canvia cada vegada; hi va qui és més a prop del costat on cau la pilota
   qui=i=>{const b=azar(i,p.y)<.5?0:1;return[(i&1)*2+b,(i&1?1:-1)*(30+azar(p.x,i)*32),(b?1:-1)*(7+azar(i+9,p.x)*20)]},A=qui(k),B=qui(k+1),D=qui(k+2),Z=qui(k-1);
  p.joc.forEach((o,i)=>{const s=i>1?1:-1,b=i%2?1:-1,H=[s*(i%2?36:52),b*17];let u=H[0],v=H[1];const cap=(q,w)=>{u=lerp(u,q[1]+s*5,w);v=lerp(v,q[2]-b*3,w)};if(Z[0]==i)cap(Z,1-suau(0,.9,h));if(A[0]==i)cap(A,1-suau(.35,1,h)*.65);if(B[0]==i)cap(B,suau(0,.92,h));if(D[0]==i&&A[0]!=i)cap(D,suau(.5,1,h)*.35);
   [o.x,o.y]=Q(u,v);const m=A[0]==i?h:B[0]==i?h-1:9;o.a=p.a+(s>0?PI:0)+(m>-.25&&m<.25?(m+.1)*3*b:0);PER.posa(o,o);if(p.volei)return;const g=o.a-.42;inst(PL.pala,o.x+cos(g)*6.4,o.y+sin(g)*6.4,13+(abs(m)<.2?3:0),o.a,1,1,1)});
  // Passa per sobre de la xarxa, bota i arriba a l'altra pala
  const b=p.volei?15+92*h*(1-h):h<.72?14*(1-h/.72)+58*(h/.72)*(1-h/.72):13*sin((h-.72)/.28*PI/2),[x,y]=Q(lerp(A[1],B[1],h),lerp(A[2],B[2],h));inst(p.volei?PL.pilota_v:PL.bola_p,x,y,1+max(0,b),0,1,1,1)}
 // Hort del Picaña: l'Aleix i l'Az, un pebrot que giravolta entremig si te n'han de donar, i el foc de qui en tasta
 {const b=K.pebrots(),t=CALM?0:temps,[p,q]=K.AMICS();if(dins(p,60)){if(!p.absent)PER.posa(p,p);if(!q.absent)PER.posa(q,q);if(b?.falta)inst(PL.xili,(p.x+q.x)/2,(p.y+q.y)/2,22+sin(t*3)*1.2,t*2,1.8,1.8,1.8)}
  if(P.foc>temps&&!P.car&&G.on&&!P.rob?.dins)for(let i=0;i<12;i++){const k=((CALM?0:temps*2.1)+i/12)%1,d=3+k*17,s=sin(i*5+temps*9)*k*2.4,A=(1-k)*.85*min(1,(P.foc-temps)*1.5),r=1.6+k*3.6;pt(B1,P.x+cos(P.a)*d-sin(P.a)*s,P.y+sin(P.a)*d+cos(P.a)*s,ZBOCA+k*3,r,A,lerp(.78,.2,k)*A,lerp(.2,.04,k)*A,A,i,r,2);if(i%3==0)pt(B3,P.x+cos(P.a)*d,P.y+sin(P.a)*d,ZBOCA+k*3,r*2.4,.5*A,.2*A,.04*A)}}
 pintaFestivals();pintaNits();
 // Els cors de qui acaba de rebre una rosa
 for(const o of[...K.nits().ali.cors(),...NAVEGA.cors()])if(dins(o,30))for(let i=0;i<3;i++){const t=(o.regal.t-1)/3*1.4-i*.2;if(t>0&&t<1){const k=sin(t*PI)*2.1;inst(PL.cor,o.x+sin(t*5+i*2.1)*3+(i-1)*3,o.y-t*9+(i-1)*1.5,22+t*12,-GIR.a,k,k,k)}}
 for(const s of sanis)if(dins(s,30)){const f=s.c.f;PER.posa(s,{roba:'#f07a1a',pell:s.pell,cab:s.cab,mena:'sanitari',cura:s.c.fase=='cura'&&!s.v&&f&&hypot(s.x-f.x,s.y-f.y)<16,porta:s.c.fase=='torna'&&f?.llit})}
 for(const a of agents)if(!a.sub&&dins(a,30))PER.posa(a,{roba:K.COS[a.c.cos||'mun'].roba,pell:'#e5b48c',cab:'#111111',gorra:'#0a1a3c',mena:'policia',agafa:!P.car&&hypot(a.x-P.x,a.y-P.y)<30});
 {const g={inst,pt,B1,PL,nova,Malla,gl,LLUENT,MAT,PER,dins,n};NAVEGA.club3D(g);if(P.pati)NAVEGA.pinta3D(g);pintaTauro();K.CAMP.pinta3D({...g,B2,nivell,malla:C.malla});HELI.pinta3D({...g,B2,B3,VIDRE,FAR,temps,calm:CALM});BUSSEIG.pinta3D({...g,temps,calm:CALM})}if(P.pati||P.vol||G.mort?.vol);else if(G.on&&!P.car&&!SB&&!P.rob?.dins)PER.posa(P,{roba:'#ff5a36',pell:'#cb946c',cab:'#0b0b0d',mena:'prota',...NAVEGA.duu(K.nits().ali.duu()),agafa:NAVEGA.arrossega()||NAVEGA.carrega(),bosses:P.fa=='aboca'?1:P.fa?0:min(2,K.bosses()+K.garrafa()+(K.pebrots()?.cistell||K.crancs()?.porta?1:0)+BUSSEIG.duu()),z:P.abr?.z||(K.roca(P.x,P.y)&&!P.aig?4.4:0)});{const m=PER.puja();for(const q of PER.CAPS){if(q.extres){const k=q.mida;for(const p of q.extres.cap||[])inst(PL[p],q.x,q.y,q.z,q.a,k,k,k);for(const p of q.extres.pit||[])inst(PL[p],q.X,q.Y,q.Z,q.A,k,k,k);q.mans?.forEach(([x,y,z],i)=>{const p=q.extres.ma[i];if(p)inst(PL[p],x,y,z,q.A,k,k,k);if(p=='cigarreta')fumCig(q,x,y,z,k)});if(!q.afro)continue}if(q.ratlles){const k=q.ratlles;inst(PL.blaugrana,q.X,q.Y,q.Z,q.A,k,k,k);continue}if(q.clapa){const k=q.clapa;inst(PL.clapa,q.x,q.y,q.z,q.a,k,k,k);if(q.flors)inst(PL.flors,q.X,q.Y,q.Z,q.A,k,k,k);continue}if(q.afro){inst(q.rissos?PL.rissos:PL.afro,q.x,q.y,q.z,q.a,...[1,1,1].map(k=>k*(q.rissos?.98:1.12)*q.afro));continue}inst(PL.cresta,q.x,q.y,q.z,q.a,1,1,1);inst(PL.punxes,q.X,q.Y,q.Z,q.A,1,1,1)}if(m)m.p.forEach(([x,y,z],i)=>P.fa=='aboca'?inst(PL.garrafa_b,x,y,z,m.a,.6,.6,.6):i==m.p.length-1&&K.garrafa()?inst(PL.garrafa,x,y,z,m.a,.62,.62,.62):K.maleti()&&PL.maleti?inst(PL.maleti,x,y,z,m.a,.75,.75,.75):BUSSEIG.duu()&&PL.bus_sac?inst(PL.bus_sac,x,y,z,m.a,.55,.55,.6):K.crancs()?.porta?inst(PL.paquet_crancs,x,y,z,m.a+(CALM||temps%2.6>.5?0:sin(temps*42)*.13),.8,.8,.8):inst(K.pebrots()?.cistell?PL.cistell:PL.bossa,x,y,z,m.a,.72,.72,.72));for(const[x,y,z,a,c]of PER.CASCS)inst(PL.casc,x,y,z,a,1,1,1,rgb(c))}
 if(n>.05){for(const z of LLOCS)if(dins(z,260)){const q=rgb(z.col).map(c=>c/255);pt(B2,z.x,z.y,0,180,(.3+q[0]*.4)*n*.6,(.27+q[1]*.4)*n*.6,(.2+q[2]*.4)*n*.6)}if(!P.car&&G.on)pt(B2,P.x,P.y,0,120,.07*n,.07*n,.085*n)}
 if(G.heli){const h=G.heli;inst(PL.heli,h.x,h.y,h.z||150,h.a,1,1,1);inst(PL.pales,h.x,h.y,h.z||150,CALM?.6:temps*22,1,1,1);if(!h.fora){pt(B2,h.x,h.y,0,200,.55+.5*n,.52+.45*n,.40+.2*n);pt(B3,h.x-20,h.y-14,h.z||150,60,h.veu?.7:.1,.06,.05)}}
 // Caixers i paquets de les missions
 for(const o of K.caigut())if(dins(o,60)){const u=CALM?.6:.5+.5*sin(temps*2.6);inst(PL.diners,o.x,o.y,1.2,(o.x*7+o.y)%6.28,1,1,1);pt(B1,o.x,o.y,5,24+4*u,.13+.10*u,.10+.08*u,.02,0,0,24+4*u,2);if(!CALM)for(let i=0;i<4;i++){const f=(temps*.7+i*.25)%1,a=i*2.4+o.x;pt(B1,o.x+cos(a)*9,o.y+sin(a)*9,3+f*20,2.4,.9*(1-f),.75*(1-f),.25*(1-f),0,0,2.4,2)}}
 for(const o of K.ZONES)if(o.k=='bus'&&dins(o,120)){inst(PL.parada_bus,o.px,o.py,0,o.pa,1,1,1);if(n>.05)pt(B2,o.px,o.py,0,80,.42*n,.30*n,.28*n);if(o.marq){const C=cos(o.pa),S=sin(o.pa),w=38*o.marq;inst(PL.marquesina,o.x-S*w-C*2,o.y+C*w-S*2,0,o.pa,1,1,1)}}
 for(const o of K.ZONES){if(!o.bx||!dins(o,90))continue;const a=atan2(o.y-o.by,o.x-o.bx);if(o.k=='caixer'){inst(PL.caixer,o.bx,o.by,0,a,1,1,1);if(n>.05)pt(B2,o.bx,o.by,0,80,.22*n,.42*n,.36*n)}else if(o.mis?.bossa)for(let i=0;i<min(2,o.quants);i++)inst(PL.bossa,o.bx+i*6,o.by+i*7,6.5,a+i*1.9+.4,1,1,1);else if(o.k=='paquet')inst(PL.paquet,o.bx,o.by,0,a+.5,.7,.7,.7)}
 // Aigua: gotes, el cos que es veu per sota i les petjades molles
 for(const g of G.gotes||[])if(dins(g,20)){const k=1-n*.3;pt(B1,g.x,g.y,g.z,1.7,.93*k,.99*k,k,1,g.x,1.7,2)}
 pintaOnada();
 for(const o of G.ones||[])if(o.r>20&&dins(o,30)){const u=o.t/1.3,k=(1-n*.3)*.85*(1-u);pt(B1,o.x,o.y,.8,6+o.r*.5*sqrt(u),.92*k,.98*k,k,.85*(1-u),o.x,6+o.r*.5*sqrt(u),2)}
 if(G.on&&cam.y>9000){if(!P.car&&!P.pati&&P.v)trepitja(P,temps,5.5);for(const q of agents)if(q.v&&dins(q,20))trepitja(q,temps,5.5);for(const c of cotxes)if(dins(c,60)&&(c==P.car||hypot(c.vx||0,c.vy||0)>6||c.v>6))rodola(c,temps);pintaMarques(temps,n,dins)}else B5.k=0;
 for(const q of G.petges||[]){const A=.34*q.k*max(0,1-(temps-q.t)/9);if(A>.01&&dins(q,10))pt(B4,q.x,q.y,.35,1.7,0,0,0,A,q.a,.9,3)}
 for(const q of P.car?agents:[P,...agents])if(q.aig&&q.aig.f!='surt'&&dins(q,20)&&(q.aig.f=='neda'||q.aig.t>.36)){const w=min(1,(q.v||0)/20),c=[.10*(1-n*.7),.24*(1-n*.7),.32*(1-n*.7)];pt(B4,q.x-cos(q.a)*2*w,q.y-sin(q.a)*2*w,.3,lerp(3.2,8,w),...c.map(v=>v*.5),.5,q.a,2.6,3)}
 // Festa a dins d'un local amb porta: llum de colors a la vorera i fum que en surt. Les notes són amb els avisos
 const FESTA=P.rob?.dins&&P.rob.gust?.gust.mena=='estar'&&P.rob.gust.porta;if(FESTA){const q=FESTA,u=min(1,(P.rob.T-P.rob.t)/1.2),c=[[1,.35,.75],[.3,.85,1],[1,.8,.25]][CALM?0:floor(temps*1.6)%3];pt(B2,q.fx,q.fy,2,62,c[0]*u*.45,c[1]*u*.45,c[2]*u*.45);
  for(let i=0;i<17;i++){const k=(temps*.2+i/17)%1,s=((i*7)%17/16-.5)*(26+k*40)+sin(temps*.7+i*2)*4*k,d=2+k*36,A=.95*u*min(1,k*8)*(1-k*k),l=lerp(.84,.55,n),r=6+k*11;pt(B1,q.x+q.nx*d-q.ny*s,q.y+q.ny*d+q.nx*s,8+k*12,r,l*A,l*A,l*1.03*A,A,q.x+i,r,2)}}
 // Fum i roderes
 for(const f of fums){const k=1-f.t/1.4,A=(f.p?.42:f.n?.5:.34)*max(0,k),c=f.p?[.72,.55,.36]:f.n?[.07,.07,.08]:[.86,.86,.88],l=f.n?1:lerp(1,.35,n);pt(B1,f.x+f.t*16,f.y-f.t*20,8+f.t*26,9+f.t*26,c[0]*A*l,c[1]*A*l,c[2]*A*l,A,f.x,9+f.t*26,2)}
 {const m0=max(0,marques.length-420);for(let i=m0;i<marques.length;i++){const m=marques[i],x=(m[0]+m[2])/2,y=(m[1]+m[3])/2;if(dins({x,y},30))pt(B4,x,y,.35,hypot(m[2]-m[0],m[3]-m[1])/2+1.5,0,0,0,.34,atan2(m[3]-m[1],m[2]-m[0]),2.9,3)}}

 /* --- Ombres --- */
 const LLUNY=cam.z*DPR<2;PER.lluny(LLUNY?!K.pc&&cam.z*DPR<1.1?2:1:0);let ombres=LLUNY;
 const pl=Object.values(PL).filter(p=>p.k&&(!p.nom.startsWith('c_')||1));for(const p of pl){gl.bindBuffer(gl.ARRAY_BUFFER,p.ib);gl.bufferData(gl.ARRAY_BUFFER,p.d.subarray(0,p.k*12),gl.DYNAMIC_DRAW)}
 const fixos=()=>{gl.vertexAttrib4f(5,...IDT);gl.vertexAttrib4f(6,...IDS);gl.vertexAttrib4f(7,...U4);for(const m of cel1){const k=ombres?m.g??m.n:m.n;if(k){gl.bindVertexArray(m.va);gl.drawArrays(gl.TRIANGLES,0,k)}}},mobils=f=>{for(const p of pl)if(p.fulla==f&&!(ombres&&MENUT.has(p.nom))){const q=ombres&&p.om||p;gl.bindVertexArray(q.va);gl.drawArraysInstanced(gl.TRIANGLES,0,q.n,p.k)}},
  esSolts=(prg)=>{for(const[p,t,x,y,z,a,s]of solts){p.k=0;inst(p,x,y,z,a,s,s,s);if(prg){gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,t)}gl.bindBuffer(gl.ARRAY_BUFFER,p.ib);gl.bufferData(gl.ARRAY_BUFFER,p.d.subarray(0,12),gl.DYNAMIC_DRAW);gl.bindVertexArray(p.va);gl.drawArraysInstanced(gl.TRIANGLES,0,p.n,1);p.k=0}};
 gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D_ARRAY,texArr);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);
 gl.bindFramebuffer(gl.FRAMEBUFFER,OM.f);gl.viewport(0,0,OM.n,OM.n);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.clear(gl.DEPTH_BUFFER_BIT);U(pO);fixos();mobils(false);esSolts(0);U(PER.pO);PER.pinta(PER.pO,h=>U(h));U(pOF);mobils(true);ombres=false;
 /* --- Bany de llum --- */
 if(B2.k){banyMida(max(2,round(cw/5)),max(2,round(ch/5)));gl.bindFramebuffer(gl.FRAMEBUFFER,LLB.f);gl.viewport(0,0,LLB.w,LLB.h);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);U(pB);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,texSor);pintaLot(B2)}
 /* --- Escena --- */
 // A l'ordinador, el terra de prop es pinta amb els píxels que es veuran i prou: a 1024 no s'acabava mai de pintar tot caminant.
 // Si la càmera és tan lluny que els trossos fins no hi caben (amb la tecla -, o en pantalles molt amples), s'hi veu el terra normal, millorat
 let pxF=FPX;if(TIRES){const q=TF*cam.z*DPR;pxF=min(FPX,q<500?512:q<620?640:q<800?768:1024);MF=pxF>640?36:52}
 const zd=cam.z*DPR,pxM=min(PXT,max(129,192*zd));pxN=min(PXT,zd<1.15?256:zd<1.6?384:512);
 const prou=!TIRES||(v.w/TF+1)*(v.h/TF+1)*.8<=MF,TB=[],fiT=cam.z*DPR>2.4&&(nivell==1||nivell>1&&!prou),fiF=cam.z*DPR>2.4&&nivell>1&&prou;let nous=0;depressa=TIRES&&G.on;const millora=[],falten=[];qf++;for(let b=floor(v.y/TR);b<=floor((v.y+v.h)/TR);b++)for(let a=floor(v.x/TR);a<=floor((v.x+v.w)/TR);a++){if(!toca(a*TR,b*TR,TR,TR,0))continue;const c=TROS.get(a+b*4e3),f=!c?(!TIRES||!G.on)&&fiT&&!nous:c.p>=PX2?1:!TIRES&&fiT&&!fets&&!nous&&qf%3==0;if(TIRES&&c&&c.p<(fiT?PX2:pxM))millora.push([a,b,hypot((a+.5)*TR-cx,(b+.5)*TR-cy)+(c.p>PXP?1e5:0)]);const mes=!TIRES&&c&&!fiT&&c.p<pxM&&!fets&&!nous&&qf%3==0;TB.push([a,b,tros(a,b,f,mes)]);if(!c||c.p<PX2&&f||mes)nous++}depressa=false;millora.sort((a,b)=>a[2]-b[2]);
 // Trossos fins que falten: primer els del mig de la pantalla. Un per fotograma, i tants com calgui rere la portada
 pendF=0;if(fiF){const f=[];for(let b=floor(v.y/TF);b<=floor((v.y+v.h)/TF);b++)for(let a=floor(v.x/TF);a<=floor((v.x+v.w)/TF);a++)if(toca(a*TF,b*TF,TF,TF,0)&&!vistF(a+b*8e3))f.push([a,b,hypot((a+.5)*TF-cx,(b+.5)*TF-cy)]);f.sort((p,q)=>p[2]-q[2]);pendF=min(f.length,MF);const n=G.on?TIRES||nous?0:1:3;falten.push(...f);for(let i=0;i<min(n,pendF);i++){fi1(f[i][0],f[i][1]);nous++}}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cw,ch);gl.clearColor(.03,.12,.17,1);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,OM.t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,B2.k?LLB.t:negre);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,texSor);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,blanc);
 if(nivell>1)gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);U(pS);gl.uniform1f(pS.uSpr,0);fixos();mobils(false);if(solts.length){gl.uniform1f(pS.uSpr,1);esSolts(1)}gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);U(PER.pG);PER.pinta(PER.pG,h=>U(h));
 gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);U(pF);mobils(true);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
 // Neons: com a molt NEOM alhora, primer el del jugador i els de més a prop. Només els pinta el terra: la carrosseria, les parets i la gent no reben llum
 const colNeo=c=>rgb(K.NEO[c.tun.ne]).map(x=>(x/255)**2);
 U(pT);{const D=c=>c==P.car?-1:hypot(c.x-cx,c.y-cy),l=neons.sort((a,b)=>D(a)-D(b)).slice(0,NEOM);gl.uniform1i(pT.uNn,l.length);if(l.length){const A=[],B=[],C=[];for(const c of l){const z=max(0,c.zh||0),b=9+z*.6,k=1/(1+z*.07),e=lerp(.56,.5,n)*k;A.push(c.x,c.y,cos(c.a),sin(c.a));B.push(c.m.L/2-1,c.m.W/2-1,b,(hypot(c.m.L,c.m.W)/2+b)**2);C.push(...colNeo(c).map(v=>v*e),.85*k)}gl.uniform4fv(pT['uNa[0]'],A);gl.uniform4fv(pT['uNb[0]'],B);gl.uniform4fv(pT['uNc[0]'],C)}}
 gl.bindVertexArray(REL.k||si?MT.va:quad.va);gl.activeTexture(gl.TEXTURE4);const TQ=(t,x,y,w,u,h,k)=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform4f(pT.uQ,x,y,w,0);gl.uniform3f(pT.uV,u,h,k);REL.k||si?gl.drawArrays(gl.TRIANGLES,0,MT.n):gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
 for(const[a,b,t]of TB)if(!fiF)TQ(t,a*TR,b*TR,TR,0,0,1);else for(const j of[0,1])for(const i of[0,1]){const x=a*2+i,y=b*2+j;if(!toca(x*TF,y*TF,TF,TF,0))continue;const f=TFI.get(x+y*8e3);f?TQ(f,x*TF,y*TF,TF,0,0,1):TQ(t,x*TF,y*TF,TF,i/2,j/2,.5)}
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);if(B4.k||B5.k){U(pB);pintaLot(B5);pintaLot(B4)}const RT=K.ruta();if(RT.length){U(pR);for(const r of RT)if(!r.s)pintaRuta(r.p)}
 // Marques a terra i rètols
 const Q=(t,x,y,z,w,h,a=0,k=1,lit=0)=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform4f(pQ.uQ,x,y,z,1);gl.uniform3f(pQ.uR,w,h,a);gl.uniform4f(pQ.uK,k,k,k,k);gl.uniform4f(pQ.uM,0,lit,0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)},A=(m,x,y,z,r,c,k=1,p=1,g=.1,rr=.9)=>{const q=rgb(c);gl.uniform4f(pQ.uQ,x,y,z,0);gl.uniform3f(pQ.uR,2*r,2*r,-GIR.a);gl.uniform4f(pQ.uK,q[0]/255*k,q[1]/255*k,q[2]/255*k,k);gl.uniform4f(pQ.uM,m,p,g,rr);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
 U(pQ);gl.bindVertexArray(quad.va);gl.activeTexture(gl.TEXTURE4);
 for(const s of ESP)if(s.e.gar&&!s.e.casa&&xoc(s.e,v,60)){const g=s.e.gar,t=etiqueta('taller',44,11,(c,W,H)=>{c.fillStyle='#fff';c.font=`800 11px ${FNT}`;c.textAlign='center';c.textBaseline='middle';c.fillText('GARATGE',W/2,H/2+.6,W*.94)},4);let a=norm(g.n+PI/2+GIR.a);if(abs(a)>PI/2)a=norm(a+PI);const u=g.d-6,x=g.x+cos(g.n)*u,y=g.y+sin(g.n)*u;Q(t.t,x,y,32.4+(REL.k?nivEd(s.e)-alt(x,y):0),44,11,a-GIR.a,1,n>.3?0:1)}
 for(const s of ESP)if(s.m&&!s.e.casa&&xoc(s.e,v,60)){const e=s.e,w=e.rt||(e.rotul.length>7?290:150),h=min(48,(e.rt||300)*2.3/e.rotul.length);let a=(e.ra+GIR.a)%(2*PI);if(a>PI)a-=2*PI;if(a<-PI)a+=2*PI;if(abs(a)>PI/2)a+=PI;const t=etiqueta('r'+e.rotul+w,w,h*1.2,(g,W,H)=>{g.fillStyle='#fff';g.font=`800 ${h}px ${FNT}`;g.textAlign='center';g.textBaseline='middle';g.shadowColor='#0008';g.shadowBlur=4;g.shadowOffsetY=3;g.fillText(e.rotul,W/2,H/2+h*.05,W*.86)},2);Q(t.t,e.cx,e.cy,altE(e)+6.8+(REL.k?nivEd(e)-alt(e.cx,e.cy):0),t.w*.7,t.h*.7,a-GIR.a,1,n>.3?0:1)}
 for(const c of cotxes)if(c.retol&&!c.sub&&dins(c,60)){const g=abs(norm(c.a+GIR.a))>PI/2?PI:0,t=etiqueta('cam'+c.retol,120,60,(g,W,H)=>{g.fillStyle='#fff';g.font=`800 34px ${FNT}`;g.textAlign='center';g.textBaseline='middle';g.fillText(c.retol.toUpperCase(),W/2,H/2+2,W*.94)});Q(t.t,c.x-cos(c.a)*10,c.y-sin(c.a)*10,33.4+(c.zh||0),38,19,c.a+g,1,n>.3?0:1)}
 for(const[q,x,y,z,w,g]of NAVEGA.retols())if(dins({x,y},60)){let a=norm(g+GIR.a);if(abs(a)>PI/2)a=norm(a+PI);const t=etiqueta('club'+q,120,42,(g,W,H)=>{g.fillStyle='#1c62ac';g.font=`800 40px ${FNT}`;g.textAlign='center';g.textBaseline='middle';g.fillText(q,W/2,H/2+2,W*.94)});Q(t.t,x,y,z,w,w*42/120,a-GIR.a,1,n>.3?0:1)}
 for(const f of K.escenaris())if(f.muntat&&dins(f.esc,360)){const e=f.esc;let a=norm(e.a+PI/2+GIR.a);if(abs(a)>PI/2)a=norm(a+PI);const t=etiqueta('esc'+f.nom,240,32,(g,W,H)=>{g.fillStyle='#fff';g.font=`800 34px ${FNT}`;g.textAlign='center';g.textBaseline='middle';g.fillText(f.nom.toUpperCase(),W/2,H/2+2,W*.94)});const u=f.id=='punk'?-29:-34,k=f.id=='punk'?112:100;Q(t.t,e.x+cos(e.a)*u,e.y+sin(e.a)*u,f.id=='punk'?68:61,k,k*32/240,a-GIR.a,1,n>.3?0:1);for(const q of f.bars){const g=e.a+q.a,x=e.x+cos(e.a)*q.u-sin(e.a)*q.v+cos(g)*-3.5,y=e.y+sin(e.a)*q.u+cos(e.a)*q.v+sin(g)*-3.5;let a=norm(g+PI/2+GIR.a);if(abs(a)>PI/2)a=norm(a+PI);const t=etiqueta('barfest',160,26,(g,W,H)=>{g.fillStyle='#fff3cf';g.font=`800 25px ${FNT}`;g.textAlign='center';g.textBaseline='middle';g.fillText('BAR  ·  CERVESA',W/2,H/2+1,W*.96)});Q(t.t,x,y,38,47,47*26/160,a-GIR.a,1,n>.3?0:1)}}
 const ZN=G.on&&!G.cursa?K.ZONES.filter(o=>dins(o,120)&&o.k!='comi'&&!o.calla):[];for(const o of ZN){A(2,o.x,o.y,.8,o.r+(CALM?0:sin(temps*3)*2),mixB(o.col),.95)}
 if(G.cursa){const q=G.cursa.pts[P.car.cp],fi=P.car.cp==G.cursa.pts.length-1;if(q){const r=(G.cursa.d.hw||96)+6;A(2,q.x,q.y,.9,r,fi?'#ffffff':'#ff8a2a',1);A(1,q.x,q.y,.9,r,fi?'#ffffff':'#ff7a1a',.9,1,.08,.93)}}
 for(const o of G.ones||[]){const u=o.t/1.3;if(dins(o,40))A(1,o.x,o.y,.6,lerp(3,o.r,sqrt(u)),'#eafcff',.6*(1-u),1,.12,.9)}
 for(const o of HELI.marques()){A(1,o.x,o.y,o.z,o.r,'#ff3b2f',o.k,1,.09,.93);A(2,o.x,o.y,o.z,o.r*.86,'#ff3b2f',.75*o.k)}if(G.on&&!P.car&&!P.pati&&!P.vol&&!SB&&!(P.terra>0)&&!P.rob?.dins&&!P.rob?.pas)A(1,P.x,P.y,.9,14,'#ffffff',.62,1,.05,.94);if(G.heli&&!G.heli.fora)A(1,G.heli.x,G.heli.y,1,170,G.heli.veu?'#ff4a38':'#fff3bf',.55,1,.025,.96);
 /* --- El túnel, si el jugador és a dins --- */
 if(TU.f>0&&TUN.length){const k=TU.k,op=suau(0,1,TU.f);gl.disable(gl.DEPTH_TEST);U(pV);gl.uniform4f(pV.uK,.012*op,.014*op,.02*op,.86*op);gl.bindVertexArray(quad.va);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.enable(gl.DEPTH_TEST);
  if(TU.f>.35){dinsT=k;gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND);const S0=[sol,cel,ter];sol=[0,0,0];cel=[.62,.55,.42];ter=[.40,.35,.27];for(const q in PL)PL[q].k=0;solts=[];
   for(const c of cotxes)if(c.sub==k&&dins(c,70+(c.m.mg||0))){if(c.m.rem)posaRemolc(c);posaCotxe(c,c.x,c.y,0,c.a,1,!c.quiet&&c.thr<0&&velC(c)>8?1:0);if(c.cop){const p=c.cac&&temps*5%2<1;for(const[e,q]of[[-1,[255,40,28]],[1,[40,110,255]]])inst(PL.llumet,c.x-2*cos(c.a)-sin(c.a)*e*3.7,c.y-2*sin(c.a)+cos(c.a)*e*3.7,mallaCotxe(c)?c.m.H||13.8:13,c.a,3,5.2,1.8,fosc(q,p==(e<0)?1:.5))}}
   PER.nou(temps,1);for(const c of cotxes)if(c.sub==k&&c.m.seu&&dins(c,40))posaPilot(c,c==P.car);for(const a of agents)if(a.sub==k&&dins(a,30))PER.posa(a,{roba:K.COS[a.c.cos||'mun'].roba,pell:'#e5b48c',cab:'#111111',gorra:'#0a1a3c',mena:'policia',agafa:!P.car&&hypot(a.x-P.x,a.y-P.y)<30});if(!P.car&&SB)PER.posa(P,{roba:'#ff5a36',pell:'#cb946c',cab:'#0b0b0d',mena:'prota'});PER.puja();
   const pq=Object.values(PL).filter(p=>p.k);for(const p of pq){gl.bindBuffer(gl.ARRAY_BUFFER,p.ib);gl.bufferData(gl.ARRAY_BUFFER,p.d.subarray(0,p.k*12),gl.DYNAMIC_DRAW)}
   gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,negre);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,blanc);U(pS);gl.uniform1f(pS.uSpr,0);gl.vertexAttrib4f(5,...IDT);gl.vertexAttrib4f(6,...IDS);gl.vertexAttrib4f(7,...U4);const m=malT[k-1];gl.bindVertexArray(m.va);gl.drawArrays(gl.TRIANGLES,0,m.n);
   for(const p of pq){gl.bindVertexArray(p.va);gl.drawArraysInstanced(gl.TRIANGLES,0,p.n,p.k)}if(solts.length){gl.uniform1f(pS.uSpr,1);esSolts(1)}gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);U(PER.pG);PER.pinta(PER.pG,h=>U(h));
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);B4.k=0;for(const c of cotxes)if(c.sub==k&&c.tun?.ne&&dins(c,45))pt(B4,c.x,c.y,.4,c.m.L/2+8,...colNeo(c).map(v=>sqrt(v)*.85),.5,c.a,c.m.W/2+8,4);if(B4.k){U(pB);pintaLot(B4)}
   U(pR);for(const r of RT)if(r.s==k)pintaRuta(r.p);[sol,cel,ter]=S0;U(pQ);gl.bindVertexArray(quad.va);gl.activeTexture(gl.TEXTURE4);if(!P.car&&SB)A(1,P.x,P.y,.9,17,'#ffffff',.75,1,.10,.9)}}
 /* --- Fum, halos i avisos --- */
 U(pB);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,texSor);pintaLot(B1);gl.blendFunc(gl.ONE,gl.ONE);if(TU.f<.5)pintaLot(B3);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 if(G.on){gl.disable(gl.DEPTH_TEST);U(pQ);gl.bindVertexArray(quad.va);gl.activeTexture(gl.TEXTURE4);const e=lim(1.25/cam.z,.45,1.3),// Avisos i rètols: sempre drets, d unitats per sobre del punt a la pantalla
  dalt=(x,y,d)=>[x-d*GS,y-d*GC],E=(t,x,y,d=0)=>Q(t.t,...dalt(x,y,d),0,t.w*e,t.h*e,-GIR.a);
  for(const o of ZN){if(o.sense)continue;const t=o.k=='cursa'?'Cursa '+o.ll:K.PREUV(o)?'En venda':o.k=='casa'?'Casa':o.k=='taller'?'Taller':o.k=='benz'?'Benzina':o.k=='garatge'?'Garatge':o.k=='perista'?'Objectes':o.k=='gust'?o.gust.fora?o.n:o.n.replace(/^(El|Cinema|Llibreria) /,''):o.k=='feina'||o.k=='obra'?o.n:o.k=='ajuda'?o.et||'Ajuda':o.id=='barca'?o.et:o.k=='club'?o.n:o.n.split(' ')[0],q=xapa(t,mixB(o.col)),d=o.r+(o.puja||0)*e+16*e+(P.rob?.dins&&P.rob.gust==o?34:0);E(q,o.x,o.y,d);if(o.k=='taller'){const i=K.icona(o);E({t:etiqueta('i'+o.id,i.w,i.h,g=>i.f(g)).t,w:i.w,h:i.h},o.x,o.y,d+27*e)}}
  {const f=K.futbol();if(f&&dins(f.z,60)&&!P.rob?.dins)E(xapa('Avui, Barça!','#a50044'),f.z.x,f.z.y,f.z.r+42*e)}
  const tri=(x,y,c)=>E(punta(c),x,y,(CALM?34:35+sin(temps*5)*3)*e);
  // Bafarada damunt de qui parla. cos_: cap a quina banda surt (0 o 1)
  const bafarada=(o,T,cos_)=>{const m=T.length>15?T.split(' ').reduce((a,w)=>{if(a[0].length<T.length*.42)a[0]+=(a[0]?' ':'')+w;else a[1]+=(a[1]?' ':'')+w;return a},['','']):[T],t=etiqueta('baf'+T+cos_,30+max(...m.map(l=>l.length))*9.8,20+m.length*21,(g,w,h)=>{const x=cos_?w*.36:w*.64;g.fillStyle='#fff';g.strokeStyle='#1c1f26';g.lineWidth=2;g.beginPath();g.roundRect(2,2,w-4,h-13,10);g.fill();g.stroke();g.beginPath();g.moveTo(x-6,h-12.5);g.lineTo(x,h-2);g.lineTo(x+6,h-12.5);g.fill();g.stroke();g.fillRect(x-5.5,h-15,11,3.4);g.fillStyle='#1c1f26';g.font=`700 18px ${FNT}`;g.textAlign='center';g.textBaseline='middle';m.forEach((l,i)=>g.fillText(l,w/2,(h-10)/2+1+(i-(m.length-1)/2)*20,w-18))}),s=(cos_?1:-1)*t.w*e*.14;E(t,o.x+s*GC,o.y-s*GS,20+30*e)};
  // Els altres personatges de missió: nom a sota (cos: a un costat, si n'hi ha dos de junts) i el que diuen
  for(const{q,nom,col,cos:s=0,t:T}of K.xerres())if(dins(q,90)){if(!nom){bafarada(q,T,0);continue}const t=xapa(nom,col),k=e*.62,d=s*(t.w*k/2+4);Q(t.t,...dalt(q.x+d*GC,q.y-d*GS,-13*e-3),0,t.w*k,t.h*k,-GIR.a);if(T)bafarada(q,T,s>0?1:0)}
  // L'Aleix i l'Az: els noms, un a cada banda, i la bafarada de qui parla
  {const l=K.AMICS(),b=K.bafa();if(dins(l[0],90)){l.forEach((q,i)=>{if(q.absent)return;const t=xapa(q.nom,q.roba),k=e*.62,s=(i?1:-1)*(t.w*k/2+4);Q(t.t,...dalt(q.x+s*GC,q.y-s*GS,-13*e-3),0,t.w*k,t.h*k,-GIR.a)});if(b&&!l[0].absent&&!l[1].absent)bafarada(l[b.i],b.t,b.i)}}
  // El Nutri: el rètol i, mentre abraça, cors que pugen
  for(const f of K.escenaris())if(f.muntat){const N=f.nutri;if(P.abr?.t>0&&P.abr.f==f){const t=etiqueta('cor',30,28,(g,w,h)=>{g.fillStyle='#ff3b6b';g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.moveTo(w/2,h*.92);g.bezierCurveTo(-w*.12,h*.45,w*.12,-h*.12,w/2,h*.28);g.bezierCurveTo(w*.88,-h*.12,w*1.12,h*.45,w/2,h*.92);g.fill();g.stroke()});for(let i=0;i<7;i++){const u=P.abr.t*.75-i*.21;if(u<=0||u>=1)continue;const d=[26,-20,8,-32,34,-6,18][i]*.3+sin(u*7+i)*2,k=min(1,u*6)*min(1,(1-u)*3),s=(5+i%3*1.500)*(.6+.5*u);Q(t.t,...dalt(N.x+d*GC,N.y-d*GS,5+u*20),0,s,s*.93,-GIR.a,k)}}else if(dins(N,60)&&!P.abr&&!N.absent){const t=xapa('El Nutri','#c2500a'),k=e*.7;Q(t.t,...dalt(N.x,N.y,34*e+8),0,t.w*k,t.h*k,-GIR.a)}}
  // La barca del tresor, mentre espera al moll
  {const q=BUSSEIG.espera();if(q&&dins(q,60))tri(q.x,q.y,'#d62f26')}
  if(CFG.dalt)for(const c of cotxes)if(c.cop&&dins(c,40)){tri(c.x,c.y,'#1f5fd0');E(xapa('P','#1f5fd0'),c.x,c.y,62*e)}
  if(!P.car&&S.enc?.t)for(const c of cotxes)if(c.t==S.enc.t&&!c.gid&&dins(c,40))tri(c.x,c.y,'#cc79a7');const cp=!P.car&&!P.rob&&K.cotxeProp();if(cp)tri(cp.x,cp.y,'#ff5a36');{const g=K.gentProp();if(g)tri(g.x,g.y,'#ffc53d')}
  if(FESTA)for(let i=0;i<6;i++){const q=FESTA,k=((CALM?.35:temps*.32)+i/6)%1,s=((i*5)%6/5-.5)*70*(.45+k*.55)+(CALM?0:sin(temps*2.2+i*1.7)*4),d=4+k*46,m=(.6+.7*min(1,k*3))*12,a=min(1,k*6,(1-k)*3.5)*min(1,(P.rob.T-P.rob.t)/.8);
   Q(etiqueta('nota'+i%4,32,32,g=>{const D=i%2,p=new Path2D();p.ellipse(9,24,5.200,3.900,-.4,0,7);p.rect(12.200,5,2.300,19);if(D){p.moveTo(28,21);p.ellipse(22.500,21,5.200,3.900,-.4,0,7);p.rect(25.700,3,2.300,18);p.moveTo(12.200,5);p.lineTo(28,2);p.lineTo(28,7.500);p.lineTo(12.200,10.500);p.closePath()}else{p.moveTo(14,5);p.quadraticCurveTo(16,10,22,12);p.quadraticCurveTo(23,16,20.500,19);p.quadraticCurveTo(21,14,14,12);p.closePath()}g.lineJoin='round';g.lineWidth=3.500;g.strokeStyle='#14101f';g.stroke(p);g.fillStyle=['#ffe45c','#ff7ac0','#7fe9ff','#a6f58a'][i%4];g.fill(p)}).t,q.x+q.nx*d-q.ny*s,q.y+q.ny*d+q.nx*s,0,m,m,-GIR.a+(CALM?0:sin(temps*3+i)*.22),a)}
  if(P.rob&&(!P.rob.fase||P.rob.dins)){A(1,P.x,P.y,0,24,'#10141a',.8,1,.24,.86);A(1,P.x,P.y,0,24,'#ff5a36',1,1-lim(P.rob.t/(P.rob.T||.95),0,1),.16,.86)}
  for(const g of gent)if(g.ferit&&!g.llit&&dins(g,40)){const c=G.amb,t=c?.f==g&&c.fase=='cura'?lim(c.tc/4,0,1):0;E(etiqueta('creu',30,30,q=>{q.fillStyle='#fff';q.strokeStyle='#10141a';q.lineWidth=2;q.beginPath();q.arc(15,15,13,0,7);q.fill();q.stroke();q.strokeStyle='#1f5fae';q.lineWidth=4;q.beginPath();for(let i=0;i<3;i++){const a=i*PI/3+PI/2;q.moveTo(15-cos(a)*8,15-sin(a)*8);q.lineTo(15+cos(a)*8,15+sin(a)*8)}q.stroke()}),g.x,g.y,36*e);if(t)A(1,...dalt(g.x,g.y,36*e),0,19*e,'#12b886',1,t,.2,.85)}
 }
 gl.depthMask(true);gl.bindVertexArray(null);
 // Feina avançada al mòbil: un tros de terra o un quadre d'edificis per fotograma, cap on es va
 if(!TIRES&&!fets&&!nous){const[ox,oy]=gir(o.vx||0,o.vy||0).map(q=>lim(q*(zd<1.6?.8:1.6),-700,700)),r={x:sv.x+min(ox,0)-60,y:sv.y+min(oy,0)-60,w:sv.w+abs(ox)+120,h:sv.h+abs(oy)+120},q=capsaMon(r),x0=q.x,x1=q.x+q.w,y0=q.y,y1=q.y+q.h;let fet=false;
  if(pend^=1)a:for(let b=floor(y0/TR);b<=floor(y1/TR);b++)for(let a=floor(x0/TR);a<=floor(x1/TR);a++)if(!TROS.has(a+b*4e3)&&toca(a*TR,b*TR,TR,TR,0,r)&&pesT()<=100){tros(a,b,fiT);fet=true;break a}
  if(!fet&&fiF&&TFI.size)c:for(let b=floor(y0/TF);b<=floor(y1/TF);b++)for(let a=floor(x0/TF);a<=floor(x1/TF);a++)if(!TFI.has(a+b*8e3)&&toca(a*TF,b*TF,TF,TF,0,r)&&nF%2+qf%2){fi1(a,b);fet=true;break c}
  if(!fet)b:for(let b=floor(y0/QM);b<=floor(y1/QM);b++)for(let a=floor(x0/QM);a<=floor(x1/QM);a++){const c=CEL.get(a+b*100);if(c&&!c.m&&toca(c.b[0],c.b[1],c.b[2]-c.b[0],c.b[3]-c.b[1],50,r)){fesCel(c);break b}}}
 // Feina avançada a l'ordinador, a tires, un fotograma sí i un no i sense passar de TEMPSF: 1, el terra cap on es va; 2, el detall que falta de la pantalla; 3, els edificis cap on es va; 4, el detall de fora
 if(TIRES&&!fets&&!nous&&(espF-=1)<0){if(feina)pasFeina();else{const pe=o==P&&!P.car,[ox,oy]=gir(pe?cos(P.a)*(P.v||0):o.vx||0,pe?sin(P.a)*(P.v||0):o.vy||0).map(q=>lim(q*(pe?1:2),-VIST,VIST)),R=m=>{const r={x:sv.x+min(ox,0)-m,y:sv.y+min(oy,0)-m,w:sv.w+abs(ox)+2*m,h:sv.h+abs(oy)+2*m};return[r,capsaMon(r)]},[r,q]=R(pe?130:min(300,130+hypot(ox,oy)*.25)),x0=q.x,x1=q.x+q.w,y0=q.y,y1=q.y+q.h,prop=(l,p,m)=>{const d=hypot((l[0]+.5)*m-cx,(l[1]+.5)*m-cy);return!p||d<p[2]?[l[0],l[1],d]:p};let t=null,cel=null;
  if(pesT()<=100)for(let b=floor(y0/TR);b<=floor(y1/TR);b++)for(let a=floor(x0/TR);a<=floor(x1/TR);a++)if(!TROS.has(a+b*4e3)&&toca(a*TR,b*TR,TR,TR,0,r))t=prop([a,b],t,TR);
  for(let b=floor(y0/QM);b<=floor(y1/QM);b++)for(let a=floor(x0/QM);a<=floor(x1/QM);a++){const c=CEL.get(a+b*100);if(c&&!c.m&&toca(c.b[0],c.b[1],c.b[2]-c.b[0],c.b[3]-c.b[1],50,r)){const q=prop([a,b],cel,QM);if(q!=cel){cel=q;cel.c=c}}}
  if(millora.length&&millora[0][2]<1e5)novaFeina(0,millora[0][0],millora[0][1],fiT?PX2:pxN,TR);
  else if(cel&&(!t||(pend^=1)))fesCel(cel.c,TEMPSF);else if(t)novaFeina(0,t[0],t[1],fiT?PX2:pxN,TR);
  else if(falten.length&&TFI.size<=MF)novaFeina(1,falten[0][0],falten[0][1],pxF,TF);
  else if(millora.length)novaFeina(0,millora[0][0],millora[0][1],PX2,TR);
  else if(fiF){const[r,q]=R(30);let t=null;for(let b=floor(q.y/TF);b<=floor((q.y+q.h)/TF);b++)for(let a=floor(q.x/TF);a<=floor((q.x+q.w)/TF);a++)if(!TFI.has(a+b*8e3)&&toca(a*TF,b*TF,TF,TF,0,r))t=prop([a,b],t,TF);if(t&&TFI.size<MF)novaFeina(1,t[0],t[1],pxF,TF);else if(t&&hypot(ox,oy)>8)novaFeina(1,t[0],t[1],pxF,TF)}
  if(feina)pasFeina()}}
}
const CLARS=new Map(),mixB=h=>{let c=CLARS.get(h);if(!c){const q=mescla(rgb(h),[255,255,255],.22).map(round);CLARS.set(h,c='#'+q.map(x=>x.toString(16).padStart(2,'0')).join(''))}return c};
// Canvi de nivell: ombres, trossos de terra i, si cal, textures i malles amb més detall
const buidaCel=()=>{for(const c of CEL.values())c.w=null;for(const c of CEL.values())if(c.m){if(c.m.n){gl.deleteBuffer(c.m.vb);gl.deleteVertexArray(c.m.va)}c.m=null}},posaNivell=()=>{creaOmbra(OMN[nivell]);PXT=nivell?512:384;PX2=nivell?768:512;tPX=nPX=tF=nF=0;FPX=1024;buidaT();if(nivell>1&&TN<512){pujaCapes(512);buidaCel()}if(nivell>1)escalfa()};
// Terres fines: les més vistes es fan rere la portada i la resta quan el navegador no té feina
const escalfa=()=>{for(const k of['asfalt','panot','llosa','gespa'])terH(k);const l=Object.keys(TERRES),f=()=>{const k=l.find(k=>!TERH[k]);if(k){terH(k);(window.requestIdleCallback||setTimeout)(f)}else DH=null};(window.requestIdleCallback||setTimeout)(f)};if(nivell>1)escalfa();
// Motos del carrer a prop d'un punt (les agafa index.html) i si hi ha para-sols o coses fixes a menys de d
const motos=(x,y,d)=>{const l=[];for(let b=floor((y-d)/QM);b<=floor((y+d)/QM);b++)for(let a=floor((x-d)/QM);a<=floor((x+d)/QM);a++)for(const o of GMOB.get(a+b*100)||[])if(o.ti&&!o.f&&hypot(o.x-x,o.y-y)<d)l.push(o);return l},aprop=(x,y,d)=>FIX.some(o=>hypot(o.x-x,o.y-y)<d);
// Un edifici que passa a ser la casa de qui juga (esp) o que deixa de ser-ho: canvia de llista i se'n refà la malla
const edif=(e,esp)=>{const c=celE(e),i=c.e.indexOf(e),j=ESP.findIndex(s=>s.e==e),lleva=m=>{if(m?.n){gl.deleteBuffer(m.vb);gl.deleteVertexArray(m.va)}};if(esp){if(i>=0)c.e.splice(i,1);if(j<0)ESP.push({e,k:''})}else{if(j>=0){lleva(ESP[j].m);ESP.splice(j,1)}if(i<0)c.e.push(e)}lleva(c.m);c.m=c.w=null},
 // Treu el mobiliari del carrer que hi ha a prop d'un punt
 neta=(x,y,r)=>{for(const[k,l]of GMOB)GMOB.set(k,l.filter(o=>hypot(o.x0-x,o.y0-y)>r))};
return{edif,neta,motos,aprop,PER,REL,FIX,posaF,vista(k,inc){if(k!=REL.k)buidaCel();REL.k=k;REL.inc=inc},info:()=>{let t=0,m=0;for(const c of CEL.values())if(c.m)t+=c.m.n,m++;return{cel:m,vertexs:t,plantilles:Object.values(PL).filter(p=>p.k).map(p=>p.nom+':'+p.k+'x'+p.n).join(' ')}},dibuixa,tros,TROS,get nivell(){return nivell},get tendals(){for(const c of CEL.values())if(!c.m)fesCel(c);return TD},llista(){this.mobles;return[...GMOB.values()].flat()},get mobles(){for(const e of ARES)if(!e._mb&&!e.tun&&e.cl!='s'&&!e.fora&&e.L>70)moblaCarrer(e);const o={};for(const l of GMOB.values())for(const q of l)o[q.p]=(o[q.p]||0)+1;return o},get llest(){return!pendF},get fins(){return[FPX,TFI.size,nF?tF/nF|0:0]},gpu:GPU,sensegpu:SENSEGPU,posaA(n){if(n!=nivell){nivell=n;posaNivell()}},baixa(){if(nivell<1)return false;nivell--;posaNivell();return true},qualitat(q){const n=nivellDe(q);if(n!=nivell){nivell=n;posaNivell()}}};
};
