/* La selfie de l'escullera: una escena 3D a part, vista per la càmera de davant del mòbil.
   La protagonista és en primer pla i, al darrere, les onades vénen de l'horitzó i trenquen a les roques. Qui juga tria quan dispara: com més a prop
   té l'onada, millor és la foto; si espera massa, se l'emporta. Al final es veu la foto feta, amb els m'agrada, i es pot desar al dispositiu amb el logo.
   El canvas (WebGL2) es crea en obrir i es llença en tancar. index.html crida lliga, obre, pas, accions, pinta i surt.
   Unitats: metres, amb la càmera a l'origen; x cap a la dreta, y cap al mar, z amunt. El cap es modela amb 1 = mitja amplada (CAP metres) */
const SELFI=(()=>{'use strict';
const{PI,sin,cos,hypot,min,max,abs,exp,random,floor,round,sqrt,ceil}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,suau=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},azar=(i,j=0)=>{const s=sin(i*127.1+j*311.7)*43758.5453;return s-floor(s)};
/* CAP: mida del cap · on: on és el cap respecte del mòbil · MAR: alçada de l'aigua · roca: on trenca l'onada gran
   fel: felicitat de la millor foto · T: segons entre onades grosses */
const CAP=.112,ON=[.03,.86,-.03],MAR=-2.5,ROCA=5.2,FEL=16;
let K,E=null,I=null,el=null,MALLA=null,LOGO=null,foto=null;

/* ---------- 1. El cos, com un volum del qual es treu la malla ---------- */
const fon=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25},treu=(a,b,k)=>-fon(-a,b,k);
const ou=(x,y,z,a,b,c)=>{const k=hypot(x/a,y/b,z/c),q=hypot(x/a/a,y/b/b,z/c/c);return q<1e-6?-min(a,b,c):k*(k-1)/q};
const os=(x,y,z,A,B,r0,r1)=>{const u=B[0]-A[0],v=B[1]-A[1],w=B[2]-A[2],t=clamp(((x-A[0])*u+(y-A[1])*v+(z-A[2])*w)/(u*u+v*v+w*w),0,1);return hypot(x-A[0]-u*t,y-A[1]-v*t,z-A[2]-w*t)-lerp(r0,r1,t)};
const crani=(x,y,z)=>ou(x,y-.15,z-.36,.9,1.06,.98);
const cara=(X,y,z)=>{const x=abs(X);let d=fon(crani(x,y,z),ou(x,y+.16,z+.42,.595,.74,.90),.5);
 d=fon(d,ou(x,y+.49,z+.985,.145,.20,.18),.34);d=fon(d,ou(x-.385,y+.50,z+.24,.262,.25,.24),.34);
 d=treu(d,ou(x-.37,y+1.06,z-.06,.25,.16,.17),.26);d=fon(d,ou(x-.35,y+.68,z-.05,.23,.20,.19),.05);
 d=fon(d,os(x,y,z,[0,-.89,.11],[0,-1.10,-.265],.040,.074),.13);d=fon(d,ou(x-.060,y+1.02,z+.30,.060,.095,.062),.055);
 d=fon(d,ou(x,y+.80,z+.60,.27,.17,.13),.16);d=fon(d,ou(x-.90,y-.12,z+.02,.10,.20,.28),.10);
 return d};
// L'altra mà fa la V
const DITS=[[[1.60,-1.28,-1.62],[1.42,-1.36,-.62],.098,.078],[[1.80,-1.26,-1.60],[1.98,-1.34,-.56],.10,.078],[[1.98,-1.34,-1.66],[2.02,-1.56,-1.52],.095,.09],[[2.02,-1.56,-1.52],[1.90,-1.56,-1.84],.09,.08],[[2.13,-1.30,-1.76],[2.17,-1.50,-1.64],.085,.08],[[2.17,-1.50,-1.64],[2.05,-1.50,-1.92],.08,.07],[[1.52,-1.26,-2.02],[1.62,-1.54,-1.74],.11,.095],[[1.62,-1.54,-1.74],[1.92,-1.62,-1.70],.095,.08]];
const pellF=(x,y,z)=>{let d=1e9;if(z>-1.9)d=cara(x,y,z);
 d=fon(d,os(x,y,z,[0,.26,-.8],[0,.36,-2.25],.40,.44),.22);
 // Espatlles i braços: el de l'esquerra de la imatge aguanta el mòbil
 d=fon(d,os(x,y,z,[-1.72,.44,-2.88],[-2.55,-1.7,-3.35],.43,.32),.3);d=fon(d,os(x,y,z,[-2.55,-1.7,-3.35],[-1.75,-5.6,-2.45],.32,.20),.2);
 d=fon(d,os(x,y,z,[1.72,.44,-2.88],[2.62,-.1,-4.5],.43,.31),.3);let m=os(x,y,z,[2.62,-.1,-4.5],[1.86,-1.16,-2.30],.31,.17);
 if(x>1&&y<-.6&&z>-3){m=fon(m,ou(x-1.84,y+1.26,z+1.86,.32,.145,.36),.16);for(const[a,b,r,s]of DITS)m=fon(m,os(x,y,z,a,b,r,s),.045)}
 return fon(d,m,.12)};
const tors=(x,y,z)=>{let d=fon(os(x,y,z,[-1.35,.46,-2.86],[1.35,.46,-2.86],.40,.40),ou(x,y-.42,z+4.9,1.45,.80,2.9),.5);d=fon(d,ou(abs(x)-.62,y+.12,z+4.05,.56,.50,.56),.35);d=fon(d,os(x,y,z,[0,.30,-2.1],[0,.36,-2.6],.42,.5),.45);return d};
const cosF=(x,y,z)=>fon(pellF(x,y,z),tors(x,y,z),.14);
// Casquet del cabell, amb la clenxa al mig
const cascF=(x,y,z)=>{let d=ou(x,y-.24,z-.40,1.03,1.17,1.09);d=fon(d,ou(x,y-.62,z+.5,.95,.72,1.25),.3);const e=ou(x,y+1.16,z+.40,.80,.88,1.40);d=treu(d,e,.10);return d};
// Malla: un vèrtex per cada cel·la que talla la superfície. Només es mira a prop de la superfície, a blocs. Cada vèrtex: posició, normal, ombra pròpia i tela
function malla(f,O,F,P,tela){const B=6,N=[0,1,2].map(i=>ceil((F[i]-O[i])/P/B)*B+1),[a,b,c]=N,V=new Float32Array(a*b*c).fill(9),id=(i,j,k)=>(k*b+j)*a+i,R=P*B*.87+.12;
 for(let k=0;k<c-1;k+=B)for(let j=0;j<b-1;j+=B)for(let i=0;i<a-1;i+=B){const d=f(O[0]+(i+B/2)*P,O[1]+(j+B/2)*P,O[2]+(k+B/2)*P);if(abs(d)>R){if(d<0)for(let w=0;w<=B;w++)for(let v=0;v<=B;v++)for(let u=0;u<=B;u++){const q=id(i+u,j+v,k+w);if(V[q]==9)V[q]=-9}continue}
  for(let w=0;w<=B;w++)for(let v=0;v<=B;v++)for(let u=0;u<=B;u++){const q=id(i+u,j+v,k+w);if(abs(V[q])==9)V[q]=f(O[0]+(i+u)*P,O[1]+(j+v)*P,O[2]+(k+w)*P)}}
 const n=new Int32Array(a*b*c).fill(-1),v=[],tri=[],Ed=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],q=new Float32Array(8);
 for(let k=0;k<c-1;k++)for(let j=0;j<b-1;j++)for(let i=0;i<a-1;i++){let g=0;const I0=id(i,j,k);if(abs(V[I0])>8)continue;for(let h=0;h<8;h++){q[h]=V[I0+(h&1)+(h>>1&1)*a+(h>>2)*a*b];if(q[h]<0)g++}if(!g||g==8)continue;
  let x=0,y=0,z=0,t=0;for(const[u,w]of Ed)if(q[u]<0!=q[w]<0){const r=q[u]/(q[u]-q[w]);x+=lerp(u&1,w&1,r);y+=lerp(u>>1&1,w>>1&1,r);z+=lerp(u>>2,w>>2,r);t++}
  let p=[O[0]+(i+x/t)*P,O[1]+(j+y/t)*P,O[2]+(k+z/t)*P],M;for(let r=0;r<2;r++){const h=.012,e=.5773,G=[[1,-1,-1],[-1,-1,1],[-1,1,-1],[1,1,1]];M=[0,0,0];for(const s of G){const d=f(p[0]+s[0]*h,p[1]+s[1]*h,p[2]+s[2]*h);for(let o=0;o<3;o++)M[o]+=s[o]*d}const l=hypot(...M)||1;M=M.map(s=>s/l);if(!r){const d=clamp(f(...p),-P,P);p=p.map((s,o)=>s-M[o]*d)}}
  let ao=0;for(const[h,w]of[[.08,.9],[.2,.7],[.45,.45]])ao+=max(0,h-f(p[0]+M[0]*h,p[1]+M[1]*h,p[2]+M[2]*h))/h*w;
  n[I0]=v.length/8;v.push(...p,...M,clamp(1-ao*.62,.12,1),tela?tela(...p):0)}
 for(let k=1;k<c-1;k++)for(let j=1;j<b-1;j++)for(let i=1;i<a-1;i++){const o=id(i,j,k);if(abs(V[o])>8)continue;const d=V[o]<0;for(const[D,U,W]of[[1,a,a*b],[a,a*b,1],[a*b,1,a]]){if(V[o+D]<0==d)continue;const s=[n[o],n[o-U],n[o-U-W],n[o-W]];if(s.includes(-1))continue;d?tri.push(s[0],s[1],s[2],s[0],s[2],s[3]):tri.push(s[0],s[2],s[1],s[0],s[3],s[2])}}
 return{v:new Float32Array(v),i:new Uint32Array(tri)}}
// Una roca: un cub arrodonit i esbiaixat, amb cares planes
function roca(){const v=[],n=12,q=(a,s)=>{const p=(i,j)=>{const u=i/n*2-1,w=j/n*2-1;let e=[0,0,0];e[a]=s;e[(a+1)%3]=u;e[(a+2)%3]=w;const l=(abs(e[0])**4+abs(e[1])**4+abs(e[2])**4)**.25;e=e.map(k=>k/l);const g=1+.13*sin(e[0]*4+e[1]*3+1)+.10*sin(e[1]*6-e[2]*5)+.045*sin(e[0]*13+e[2]*11)+.035*sin(e[1]*17-e[0]*9+e[2]*4);return[e[0]*g,e[1]*g,e[2]*g]};
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const A=p(i,j),B=p(i+1,j),C=p(i+1,j+1),D=p(i,j+1);for(const t of[[A,B,C],[A,C,D]]){const x=t[1].map((k,o)=>k-t[0][o]),y=t[2].map((k,o)=>k-t[0][o]);let N=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];const l=hypot(...N)||1,g=N[0]*t[0][0]+N[1]*t[0][1]+N[2]*t[0][2]<0?-1:1;N=N.map(k=>k/l*g);for(const k of t){const h=hypot(...k);v.push(...k,...N.map((r,o)=>r*.5+k[o]/h*.5))}}}};for(let a=0;a<3;a++)for(const s of[-1,1])q(a,s);return new Float32Array(v)}

/* ---------- 2. Programes ---------- */
const COMU=`#version 300 es
precision highp float;precision highp int;
uniform mat4 uVP;uniform float uT,uN,uPor,uFl;uniform vec3 uSol,uSolC;uniform vec4 uO,uP;uniform sampler2D uSo;
vec3 cel(vec3 d){float h=max(d.z,0.);vec3 a=mix(vec3(.46,.64,.78),vec3(.045,.19,.50),pow(h,.55));a=mix(a,vec3(.92,.74,.55),exp(-h*8.)*.30);float s=max(dot(d,uSol),0.);a+=vec3(1.,.82,.55)*(pow(s,9.)*.16+pow(s,90.)*.45);
 vec3 b=mix(vec3(.05,.08,.14),vec3(.006,.012,.035),pow(h,.5));b+=vec3(.55,.65,.85)*(pow(s,40.)*.10+pow(s,400.)*.3);return mix(a,b,uN);}
vec3 fi(vec3 c){c*=.86;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
float fb(vec2 p){return texture(uSo,p).r*.55+texture(uSo,p*2.13+.31).g*.28+texture(uSo,p*4.7+.17).b*.17;}`;
const VT=`layout(location=0)in vec2 aP;out vec2 U;void main(){U=aP;gl_Position=vec4(aP,.99999,1.);}`;
// Cel, amb núvols; de nit, estrelles i lluna
const FCEL=`uniform mat4 uIV;in vec2 U;out vec4 o;void main(){vec4 q=uIV*vec4(U,1.,1.);vec3 d=normalize(q.xyz/q.w);vec3 c=cel(d);float h=max(d.z,.02);vec2 p=d.xy/(h+.12)*.05;float n=fb(p+vec2(uT*.0009,0.)),m=fb(p*1.9+n*.12+vec2(uT*.0014,.3));float k=smoothstep(.53,.74,n*.62+m*.38)*smoothstep(.02,.16,d.z);float s=pow(max(dot(d,uSol),0.),6.);
 vec3 nu=mix(mix(vec3(.62,.67,.73),vec3(1.04,1.,.95),smoothstep(.40,.62,m)),vec3(1.25,1.05,.82),s*.6);nu=mix(nu,vec3(.035,.045,.07)+vec3(.12,.14,.18)*s,uN);c=mix(c,nu,k*.86);
 float r=dot(d,uSol);vec3 sd=mix(vec3(9.,7.6,5.4)*smoothstep(.9994,.9998,r),vec3(1.7,1.75,1.7)*smoothstep(.99955,.99968,r)*(.75+.5*fb(d.xz*9.)),uN);c+=sd*(1.-k*.8);
 if(uN>.2){vec2 g=floor(d.xz/d.y*170.);float e=fract(sin(dot(g,vec2(12.9,78.2)))*43758.5);vec2 f=fract(d.xz/d.y*170.)-.5;c+=uN*(1.-k)*smoothstep(.988,1.,e)*smoothstep(.22,.0,length(f))*vec3(.8,.85,1.)*(.6+.4*sin(uT*3.+e*900.));}
 o=vec4(fi(c),1.);}`;
/* El mar. uO: on és la cresta de l'onada gran (y), alçada, com de doblegada és i llavor; uP: el mateix de la segona.
   La part alta de l'onada s'avança cap a la càmera i acaba caient: això fa el tub */
const ONAG=`vec3 una(vec3 p,vec2 g,vec4 O,inout vec4 I){if(O.y<.05)return p;float s=O.w,c=O.x+2.6*sin(g.x*.045+s)+1.1*sin(g.x*.13+s*2.3)+g.x*g.x*.0035,H=O.y*(.84+.13*sin(g.x*.13+s*1.7)+.08*sin(g.x*.34+s*3.1)+.03*sin(g.x*1.1+s*5.))*exp(-pow(abs(g.x)/95.,4.)),w=5.6+H*.62,u=(g.y-c)/w,b=O.z*(.95+.16*sin(g.x*.16+s*4.)+.05*sin(g.x*.9+s));
 float f=u<0.?exp(-u*u/.20):exp(-u*u/1.7),k=pow(f,2.3);p.z+=H*f-H*.20*exp(-pow((u+1.02)/.42,2.));p.y-=b*H*.98*k;float ca=max(b-.72,0.);p.z-=ca*H*1.5*pow(f,16.)*(1.+.20*sin(g.x*.9+s)+.10*sin(g.x*1.9+s*2.));p.y-=ca*H*.75*pow(f,14.);if(f*H>I.x*I.w){I=vec4(f,u,b,H);}return p;}
vec3 ones(vec2 g,out vec4 I){I=vec4(0.,0.,0.,.001);vec3 p=vec3(g,${MAR.toFixed(2)});float q=smoothstep(4.,40.,g.y),a=.10+.22*q;p.z+=a*(sin(g.y*.42+uT*1.25+sin(g.x*.11)*1.3)*.55+sin(g.y*.93+g.x*.31+uT*1.9)*.27+sin(g.y*1.7-g.x*.66+uT*2.6)*.14+sin(g.x*.8+g.y*.5+uT*1.7)*.12);p=una(p,g,uP,I);p=una(p,g,uO,I);return p;}`;
const VMAR=`layout(location=0)in vec2 aP;${ONAG}out vec3 W,N;out vec4 F;out vec2 G;
float fila(float r){float c=uO.y>.05?uO.x:60.,a=max(c-11.,2.6),b=c+17.;if(r<.22)return mix(2.4,a,r/.22);if(r<.74)return mix(a,b,(r-.22)/.52);float k=(r-.74)/.26;return b+(1500.-b)*k*k*k*k+k*24.;}
void main(){float y=fila(aP.y);vec2 g=vec2(aP.x*(6.+y*1.15),y);vec4 I,J;vec3 p=ones(g,I);float e=.10+y*.004;vec3 a=ones(g+vec2(e,0.),J)-p,b=ones(g+vec2(0.,e),J)-p;N=normalize(cross(a,b));W=p;F=I;G=g;gl_Position=uVP*vec4(p,1.);}`;
const FMAR=`in vec3 W,N;in vec4 F;in vec2 G;out vec4 o;void main(){vec3 V=normalize(-W);float D=length(W);vec3 n=normalize(N);float cara=gl_FrontFacing?1.:-1.;float gr=clamp(F.x*F.w*.45,0.,1.);
 // Arrugues: al pla, corren amb el vent; a la paret de l'onada, s'estiren cap amunt
 vec2 q=mix(G*vec2(.055,.075)+vec2(uT*.012,uT*.02),vec2(G.x*.11,F.y*.16+uT*.05),gr);vec2 r=vec2(texture(uSo,q).g-texture(uSo,q+vec2(.004,0.)).g,texture(uSo,q).g-texture(uSo,q+vec2(0.,.004)).g)*5.+vec2(texture(uSo,q*3.7+uT*.01).b-.5,texture(uSo,q*3.1-uT*.013).r-.5)*.55;float lj=1./(1.+D*.018);n=normalize(n+vec3(r.x,r.y,0.)*.55*lj);
 if(dot(n,V)<0.)n=reflect(n,V);float fr=.03+.97*pow(1.-max(dot(n,V),0.),5.);vec3 R=reflect(-V,n);R.z=abs(R.z);vec3 re=cel(R);float dn=mix(1.,.10,uN);
 // L'aigua prima de dalt deixa passar la llum del sol de darrere
 float pri=smoothstep(.30,.95,F.x)*smoothstep(.8,3.,F.w)*(1.-smoothstep(.97,1.,F.x)*.3),sota=max(dot(-V,uSol),0.);vec3 fons=mix(vec3(.010,.085,.125),vec3(.020,.17,.19),smoothstep(60.,6.,D)),c=fons*dn;c+=vec3(.015,.27,.25)*pri*(.40+.9*sota)*dn+vec3(.01,.12,.13)*gr*.45*dn;
 c=mix(c,re,clamp(fr,0.,1.)*mix(.85,.45,gr));float sp=max(dot(R,uSol),0.);c+=uSolC*(pow(sp,160.)*1.5+pow(sp,22.)*.10)*(1.-gr*.5);
 // Escuma: a la cresta, ratlles que pugen per la paret, l'aigua blanca de davant i la vora de les roques
 float a=fb(G*.10+vec2(0.,uT*.03)),b2=fb(vec2(G.x*.17+sin(F.y*3.)*.03,F.y*.22+uT*.10)),t=fb(G*.42+uT*.05);
 float e=smoothstep(.965-.16*F.z,1.01-.10*F.z,F.x+(t-.5)*.18)*step(.6,F.w)*smoothstep(.25,.8,F.z);
 {float fi2=fb(vec2(G.x*.55,F.y*.35-uT*.12));e*=mix(1.,smoothstep(.36,.56,fi2+smoothstep(.0,-.10,F.y)*.0+(F.x-.80)*.9),smoothstep(.03,-.05,F.y)*smoothstep(.75,1.05,F.z));}e=max(e,smoothstep(.57,.72,b2+gr*.10)*gr*.62*smoothstep(.25,.95,F.z));float peu=smoothstep(.9,1.12,F.z)*smoothstep(-1.75,-.95,F.y)*smoothstep(-.15,-.62,F.y);e=max(e,peu*smoothstep(.30,.52,t+.12));
 e=max(e,smoothstep(.60,.72,a)*.55*smoothstep(90.,10.,D));e=max(e,smoothstep(9.5,4.6,G.y+(a-.5)*8.)*smoothstep(.36,.60,t+.08*sin(uT*1.3+G.x)));
 float gm=fb(vec2(G.x*.23,F.y*.8-uT*.35)+t*.05),gn=fb(vec2(G.x*.9,F.y*2.6-uT*.8));float gr2=smoothstep(.28,.70,gm*.6+gn*.4);vec3 es=(mix(cel(vec3(0.,.3,.95)),vec3(1.),.72)*mix(1.,.13,uN)*(.72+.45*max(dot(n,uSol),0.))+uSolC*.14)*mix(vec3(.50,.62,.68),vec3(1.22),mix(t,gr2,step(.6,F.w)*smoothstep(.1,.6,F.x)));c=mix(c,es,clamp(e,0.,.97));
 c=mix(c,cel(normalize(vec3(W.xy,.02*D))),smoothstep(120.,1100.,D)*.85);o=vec4(fi(c),1.);}`;
const VROC=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aT;layout(location=3)in vec4 aS;out vec3 W,N;out float K;void main(){float c=cos(aS.w),s=sin(aS.w);vec3 p=aP*aS.xyz,n=normalize(aN/aS.xyz);p.xz=vec2(p.x*cos(aT.w)-p.z*sin(aT.w),p.x*sin(aT.w)+p.z*cos(aT.w));n.xz=vec2(n.x*cos(aT.w)-n.z*sin(aT.w),n.x*sin(aT.w)+n.z*cos(aT.w));p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);W=p+aT.xyz;N=n;K=aS.w;gl_Position=uVP*vec4(W,1.);}`;
const FROC=`uniform float uMo;in vec3 W,N;in float K;out vec4 o;void main(){vec3 n=normalize(N),V=normalize(-W);vec3 w=abs(n);float t=fb(W.xy*.7+K)*w.z+fb(W.xz*.7+.3)*w.y+fb(W.yz*.7+.6)*w.x,g=fb(W.xy*2.3+W.z*.7);t=smoothstep(.25,.75,t);n=normalize(n+(vec3(texture(uSo,W.xy*2.1+W.z).r,texture(uSo,W.yz*2.1).g,texture(uSo,W.xz*2.1).b)-.5)*.9);
 vec3 a=mix(vec3(.30,.27,.23),vec3(.50,.46,.40),t)*(.72+.5*g)*(.85+.3*fract(K*7.3));float mo=max(smoothstep(-1.55,-2.0,W.z+(t-.5)*.8),uMo);a=mix(a,a*vec3(.40,.42,.42),mo);a=mix(a,vec3(.06,.10,.05),smoothstep(-2.0,-2.35,W.z+(g-.5)*.7)*.7);
 float dn=mix(1.,.10,uN),d=max(dot(n,uSol),0.);vec3 c=a*(vec3(.50,.52,.54)*(.34+.46*n.z)*dn+uSolC*d*.95+uFl*.7/(1.+dot(W,W)*.14));c*=smoothstep(-3.3,-1.7,W.z)*.65+.35;float s=pow(max(dot(reflect(-V,n),uSol),0.),30.);c+=(uSolC*s*.8+cel(reflect(-V,n))*.12*dn)*mo;o=vec4(fi(c),1.);}`;
// El cos: la cara es pinta a partir de la posició en repòs. uE: somriure, ensurt, parpelleig i cap on miren els ulls
const COSV=`uniform vec4 uE;uniform vec3 uCa;uniform vec4 uOn;vec3 cap(vec3 p){float k=smoothstep(-2.4,-.9,p.z);vec3 c=vec3(0.,.3,-1.2);vec3 q=p-c;float a=uCa.x*k,b=uCa.y*k,g=uCa.z*k;q.xz=mat2(cos(g),sin(g),-sin(g),cos(g))*q.xz;q.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xy;q.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*q.yz;return q+c;}`;
const VCOS=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aA;${COSV}out vec3 W,N,Q;out vec2 A;void main(){vec3 p=aP;float fr=smoothstep(-.2,-.6,p.y);
 // La mandíbula baixa amb l'ensurt; les galtes pugen amb el somriure
 float j=smoothstep(-.60,-.80,p.z)*smoothstep(-1.75,-1.2,p.z)*smoothstep(.2,-.3,p.y);p.z-=j*(.17*uE.y+.05*uE.x);p.y+=j*.05*uE.y;float g=exp(-(pow((abs(p.x)-.45)/.2,2.)+pow((p.z+.36)/.2,2.)))*fr;p.y-=g*.055*uE.x;p.z+=g*.035*uE.x;
 vec3 q=cap(p);float h=smoothstep(-2.4,-.9,p.z);vec3 n=normalize(cap(p+aN*.01)-q);N=n;Q=aP;A=aA;W=q*uOn.w+uOn.xyz;gl_Position=uVP*vec4(W,1.);}`;
const LLUMS=`vec3 llum(vec3 a,vec3 n,vec3 V,float ao,float pell){float dn=mix(1.,.085,uN);vec3 s=normalize(uSol+vec3(0.,-.25,0.));float d=dot(n,s),w=clamp((d+.45*pell)/(1.+.45*pell),0.,1.);vec3 amb=mix(vec3(.46,.42,.38),vec3(.62,.72,.84),n.z*.5+.5)*dn;vec3 k=normalize(vec3(-.35,-.85,.45));float f=clamp(dot(n,k)*.6+.4,0.,1.);
 vec3 c=a*(amb*ao*.86+vec3(.80,.73,.65)*f*f*dn*(.35+.65*ao)+uSolC*w*w*.85*ao);c+=a*vec3(.9,.25,.12)*pell*.10*(1.-abs(d))*dn;float r=pow(1.-max(dot(n,V),0.),3.);c+=uSolC*r*smoothstep(-.2,.7,d)*.75*ao+cel(vec3(0.,.4,.9))*r*.14*ao;
 float l=max(dot(n,normalize(vec3(.1,-1.,.05))),0.);c+=a*vec3(1.,.96,.92)*l*(uFl*1.1+uN*.34)*(.4+.6*ao);return c;}`;
const FCOS=`${LLUMS}uniform vec4 uE;uniform vec3 uMi;uniform float uMu;in vec3 W,N,Q;in vec2 A;out vec4 o;
float tela(vec3 q){float X=abs(q.x),c=-2.60-.66*exp(-pow(q.x/.66,2.)*1.5)*(q.y<.4?1.:.35);if(q.y<-1.25||q.z>-1.9)return-1.;float o=1.33+.30*smoothstep(-3.0,-3.9,q.z);float i=(X>.66)?9.:c-q.z;i=max(i,X-.62-max(0.,q.z+2.75)*.6);return min(i,o-X)+.0;}
float el(vec2 p,vec2 r){return(length(p/r)-1.)*min(r.x,r.y);}
void main(){vec3 n=normalize(N),V=normalize(-W);float ao=A.x,S=tela(Q),te=smoothstep(-.012,.012,S);vec3 a=vec3(.60,.285,.170);float gl=.35,br=26.;float aa=fwidth(Q.x)+fwidth(Q.z);
 float g=texture(uSo,Q.xz*.55+Q.y*.2).r;a*=.95+.10*g;
 if(te>.0){vec3 t=vec3(.93,.115,.035);t*=.92+.10*texture(uSo,Q.xz*vec2(5.,5.)).g;float vo=smoothstep(.085,.070,S);t*=1.-.30*smoothstep(.012,.0,abs(S-.075));t*=1.+.06*vo;a=mix(a,t,te);gl=mix(gl,.06,te);}
 bool fr=Q.y<-.35&&Q.z>-1.5&&Q.z<1.1&&abs(Q.x)<.9;float ull=0.;vec3 afegit=vec3(0.);
 if(fr&&te<.5){vec2 p=Q.xz;float X=abs(p.x),s=sign(p.x),so=uE.x,en=uE.y;
  a=mix(a,vec3(.50,.165,.105),.50*exp(-(pow((X-.50)/.17,2.)+pow((p.y+.27-(X-.50)*.5)/.12,2.))));a=mix(a,vec3(.82,.36,.26),.07*exp(-(pow(X/.10,2.)+pow((p.y+.27)/.10,2.))));
  {vec2 c=floor(p*26.),h=fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5);float f=length(fract(p*26.)-.25-h*.5);a*=1.-.07*smoothstep(.24,.05,f)*step(.62,h.x)*exp(-(pow((X-.24)/.24,2.)+pow((p.y+.20)/.09,2.)));}
  // Ulls: ametlla entre les dues parpelles
  vec2 e=vec2(X-.37,p.y-.045);e.y-=e.x*.10;float par=uE.z,ob=(.120+.050*en-.030*so)*(1.-par),w=.205,m=1.-pow(abs(e.x)/w,2.2),up=ob*sqrt(max(m,0.)),dw=-(.074+.018*en-.034*so)*(1.-par)*max(m,0.),din=min(up-e.y,e.y-dw),en1=smoothstep(-aa,aa,din)*step(abs(e.x),w);
  float pes=exp(-pow((e.y-up-.055)/.020,2.))*step(abs(e.x),w*1.05)*m;a*=1.-.30*pes;a=mix(a,vec3(.50,.25,.17),.45*exp(-(pow(e.x/.25,2.)+pow((e.y-.12)/.09,2.))));
  if(en1>0.){vec2 mi=uMi.xy;vec2 ir=vec2((X-.37)*s-mi.x,e.y-mi.y);float r=length(ir),R=.092-.008*en;vec3 b=vec3(.90,.88,.86)*(.70+.30*smoothstep(0.,.05,up-e.y));b=mix(b,vec3(.80,.52,.45),.5*smoothstep(.15,.205,abs(e.x)));float an=atan(ir.y,ir.x);vec3 i=mix(vec3(.085,.036,.016),vec3(.030,.012,.007),smoothstep(.3,1.,r/R))*(1.+.35*texture(uSo,vec2(an*.8,.3)).g);i=mix(i,vec3(.17,.078,.032),.45*smoothstep(.02,-.08,ir.y)*smoothstep(1.,.5,r/R));b=mix(b,i,smoothstep(aa,-aa,r-R));b=mix(b,vec3(.008),smoothstep(aa,-aa,r-(.042-.014*en)));b*=.55+.45*smoothstep(0.,.045,up-e.y);
   a=mix(a,b,en1);gl=mix(gl,.9,en1);br=mix(br,220.,en1);ull=en1;afegit+=en1*vec3(1.)*(smoothstep(.028,.019,length(ir-vec2(-.032,.034)))*1.25+smoothstep(.014,.007,length(ir-vec2(.030,-.028)))*.6)*mix(1.,.6,uN);}
  float li=abs(e.y-up);a=mix(a,vec3(.03,.014,.01),smoothstep(.021+.012*smoothstep(-.05,.2,e.x*1.),.008,li)*step(abs(e.x),w*1.03));
  {// Pestanyes i vora de sota
   float t=clamp((e.x-.02)/.20,0.,1.);vec2 z=vec2(e.x-.205,e.y-.030);float q=el(vec2(z.x*.86+z.y*.5,z.y*.86-z.x*.5),vec2(.034,.009));a=mix(a,vec3(.03,.014,.01),smoothstep(aa,-aa,q));a*=1.-.35*smoothstep(.010,.002,abs(e.y-dw))*step(abs(e.x),w*.95);}
  // Celles
  {float x=X-.365,u=clamp((x+.165)/.36,0.,1.),c=.270-.022*u+.055*en+.012*so+.044*(u<.62?sin(1.5708*u/.62):1.-.95*pow((u-.62)/.38,1.7)),am=.0185*smoothstep(-.12,.10,u)*(u<.35?1.:1.-.93*pow((u-.35)/.65,1.35));float q=max(abs(p.y-c)-am,abs(x-.015)-.18);a=mix(a,vec3(.010,.009,.010),.94*smoothstep(.007,-.005,q));}
  // Nas
  a*=1.-.55*exp(-(pow((X-.047)/.021,2.)+pow((p.y+.372)/.014,2.)));a*=1.-.14*exp(-(pow((X-.112)/.022,2.)+pow((p.y+.305)/.065,2.)));
  // Boca. so: somriu ensenyant les dents; en: crida; uMu: morrets
  {float mw=mix(mix(.225,.335,so),.20,max(en*.75,uMu*.95)),x=p.x/mw,q=1.-x*x;float cor=.090*so*(1.-en)*x*x-.03*en*x*x,c=-.635+cor;float mou=max(0.,q),op=(.118*so*(1.-uMu)+.27*en)*pow(mou,.62);float T=c+.012+.018*en-.02*so*(1.-x*x),B=c-op;float ls=(.060-.010*so+.022*uMu)*pow(mou,.55)*(1.-.22*exp(-pow(p.x/.045,2.))),li=(.064+.028*uMu-.010*so)*pow(mou,.7);
   float L=min(T+ls-p.y,p.y-(B-li)),d=min(T-p.y,p.y-B),dins=step(abs(x),1.);float mL=smoothstep(-aa,aa,L)*dins,mD=smoothstep(-aa,aa,d)*dins*step(.012,op);vec3 lc=mix(vec3(.60,.205,.17),vec3(.50,.15,.125),step(c,p.y));lc*=.92+.14*texture(uSo,p*vec2(2.6,.6)).r;a=mix(a,lc,mL*.94);gl=mix(gl,.45,mL);br=mix(br,60.,mL);
   vec3 bo=mix(vec3(.16,.025,.025),vec3(.05,.008,.01),smoothstep(0.,.2,T-p.y));float ll=el(p-vec2(0.,B-.01),vec2(mw*.62,.075+.05*en));bo=mix(bo,vec3(.62,.17,.17),smoothstep(.01,-.02,ll));float dh=.102*so+.050*en*(1.-so*.5);float den=smoothstep(aa,-aa,(T-p.y)-dh*(.86+.14*q));vec3 dc=vec3(.90,.87,.80)*(.80+.20*q);dc*=1.-.16*smoothstep(.16,.0,abs(fract(p.x/.072+.5)-.5)*2.)*step(.02,dh);bo=mix(bo,dc,den);a=mix(a,bo*(.72+.28*smoothstep(0.,.03,T-p.y)),mD);gl=mix(gl,.5,mD);
   a*=1.-.40*smoothstep(.014,.002,abs(p.y-(T+B)*.5))*dins*step(op,.012);a*=1.-.20*exp(-(pow((X-mw-.03)/.035,2.)+pow((p.y-c-.0)/.05,2.)))*so;a*=1.-.10*exp(-(pow(X/.16,2.)+pow((p.y+.80)/.03,2.)));
   float pl=X-(.17+.36*pow(clamp((-.22-p.y)/.42,0.,1.),.8));a*=1.-.09*so*exp(-pow(pl/.026,2.))*smoothstep(-.70,-.56,p.y)*smoothstep(-.20,-.36,p.y);}
 }
 // Mà: ungles i plecs dels dits els fa l'ombra pròpia
 vec3 c=llum(a,n,V,mix(ao,1.,ull*.6),1.-te);vec3 h=normalize(V+normalize(vec3(-.35,-.75,.55)));c+=vec3(1.,.97,.92)*pow(max(dot(n,h),0.),br)*gl*.30*mix(1.,.16,uN)*ao;c+=afegit;c+=uSolC*pow(max(dot(reflect(-V,n),uSol),0.),18.)*gl*.5*ao;o=vec4(fi(c),1.);}`;
const CABE=`vec3 cab(vec3 n,vec3 t,vec3 V,float u,float k,float ao){float dn=mix(1.,.10,uN);vec3 a=mix(vec3(.0045,.0045,.0055),vec3(.013,.013,.016),k);float s=u;a*=.45+1.1*s;vec3 L1=normalize(vec3(-.35,-.6,.75)),H=normalize(L1+V);float q=dot(normalize(t+n*(s-.5)*.35),H),e=pow(sqrt(max(0.,1.-q*q)),46.);vec3 H2=normalize(uSol+V);float q2=dot(normalize(t+n*(s-.5)*.5),H2),e2=pow(sqrt(max(0.,1.-q2*q2)),22.);
 vec3 c=a*(vec3(.75,.80,.88)*(.55+.45*n.z)*dn+vec3(.62,.55,.48)*max(0.,dot(n,L1))*dn)*ao;c+=vec3(.20,.21,.24)*e*.36*dn*ao;float r=pow(1.-max(dot(n,V),0.),2.);c+=uSolC*(vec3(.10,.10,.115)*r*.42+vec3(.26,.27,.30)*e2*.20)*max(0.,.35+dot(n,uSol));c+=a*(uFl*2.2+uN*.5)*max(0.,-n.y)*ao;return c;}`;
const VCAS=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aA;${COSV}out vec3 W,N,Q,Te;out vec2 A;void main(){vec3 q=cap(aP);N=normalize(cap(aP+aN*.01)-q);vec3 r=aP-vec3(0.,-.1,1.45);vec3 t=normalize(r-aN*dot(r,aN)+vec3(.0,.05,0.));Te=normalize(cap(aP+t*.01)-q);Q=aP;A=aA;W=q*uOn.w+uOn.xyz;gl_Position=uVP*vec4(W,1.);}`;
const FCAS=`${CABE}in vec3 W,N,Q,Te;in vec2 A;out vec4 o;void main(){vec3 n=normalize(N),V=normalize(-W);vec2 r=vec2(Q.x,Q.y+.25);float an=atan(r.x,r.y+3.2)*3.4+Q.y*.02;float s=texture(uSo,vec2(an*.55,Q.z*.045)).r*.5+texture(uSo,vec2(an*1.5,Q.z*.05+.4)).g*.5;float cl=exp(-pow((Q.x-.012*sin(Q.y*5.))/.018,2.))*smoothstep(1.,1.25,Q.z)*smoothstep(.7,.1,Q.y);vec3 c=cab(n,normalize(Te),V,s*.8,.30,mix(.35,.9,A.x));c=mix(c,vec3(.40,.24,.17)*mix(.8,.08,uN),cl*.35);o=vec4(fi(c),1.);}`;
// Blens: arrel, mida i llavor; la corba la fan la gravetat i el vent, i s'aparten del coll i de les espatlles
const VBLE=`layout(location=0)in vec2 aP;layout(location=1)in vec4 aR;layout(location=2)in vec4 aS;${COSV}uniform float uV;out vec3 W,N,Te;out vec3 A;
vec3 fora(vec3 p,vec3 c,vec3 r){vec3 q=(p-c)/r;float l=length(q);return l<1.?c+q/max(l,.05)*r:p;}
vec3 corba(float t){vec3 r=aR.xyz,d=normalize(vec3(r.x,r.y-.2,0.)+1e-4);float L=aR.w,s=aS.x*6.283;float v=uV*(.75+.35*sin(uT*1.1+s*.2)+.22*sin(uT*2.7+s));vec3 p=r+d*(.42*t-.30*t*t)*aS.z+vec3(0.,0.,-L*(t-.16*v*t*t));
 float o=t*sqrt(t);p.x+=L*v*o*(.50+.20*aS.y+.13*sin(uT*3.1-t*4.6+s)+.07*sin(uT*7.3-t*9.+s*3.));p.z+=L*v*o*(.22+.16*sin(uT*2.6-t*4.+s*2.))*aS.w;p.y+=L*o*(.10*sin(uT*2.1-t*5.+s)*v-.05*aS.y);
 p+=.05*aS.w*vec3(sin(t*9.+s),cos(t*8.+s*2.),0.)*t;p=fora(p,vec3(0.,.22,.12),vec3(1.0,1.12,1.28));p=fora(p,vec3(0.,.3,-1.7),vec3(.58,.60,1.2));p=fora(p,vec3(0.,.46,-3.1),vec3(2.25,.62,.62));p=fora(p,vec3(0.,.35,-4.3),vec3(1.5,1.0,1.7));return p;}
void main(){float t=aP.y;vec3 p=corba(t),q=corba(min(t+.035,1.03));if(t>.99){q=p;p=corba(.955);q=p+(q-p);p=corba(t);}vec3 P=cap(p),D=normalize(cap(q+vec3(0.,0.,-1e-4))-P);vec3 v=normalize(-(P*uOn.w+uOn.xyz));vec3 c=normalize(cross(D,v));vec3 n=normalize(cross(c,D));if(dot(n,v)<0.)n=-n;float am=aS.z*.105*(1.-pow(t,2.6))*(.55+.45*smoothstep(0.,.12,t))+.004;P+=c*am*aP.x;N=normalize(n+c*aP.x*.75+vec3(P.x*.25,-.1,0.));Te=D;A=vec3(aP.x,t,aS.x);W=P*uOn.w+uOn.xyz;gl_Position=uVP*vec4(W,1.);}`;
const FBLE=`${CABE}in vec3 W,N,Te,A;out vec4 o;void main(){vec3 V=normalize(-W);float s=texture(uSo,vec2(A.x*.10+A.z*7.,A.y*.05+A.z)).r*.55+texture(uSo,vec2(A.x*.33+A.z*3.,A.y*.09)).g*.45;if(A.y>.55&&s<(A.y-.55)*.95)discard;vec3 c=cab(normalize(N),normalize(Te),V,s,.25+.6*A.y*fract(A.z*7.7),.45+.55*smoothstep(0.,.35,A.y));o=vec4(fi(c),1.);}`;
// Esquitxos
const VGOT=`layout(location=0)in vec4 aP;layout(location=1)in vec4 aC;uniform float uPx;out vec4 C;out float R;void main(){gl_Position=uVP*vec4(aP.xyz,1.);gl_PointSize=clamp(aP.w*uPx/gl_Position.w,1.,uPx*.9);C=aC;R=aC.w;}`;
const FGOT=`in vec4 C;in float R;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;float t=fb(gl_PointCoord*.16+C.y*3.+C.z*7.),g=C.x>.5?smoothstep(1.,.55,d):pow(1.-d,1.4)*smoothstep(.22,.62,t+(1.-d)*.12);vec3 c=C.x>.5?mix(vec3(.55,.68,.72),vec3(1.),smoothstep(.3,-.4,p.y+p.x*.4)):vec3(.86,.91,.94)*(.80+.32*t);c=c*mix(1.,.16,uN)+uSolC*.13+uFl*.35*C.x;o=vec4(fi(c)*g*C.w,g*C.w);}`;
// L'aigua que ho tapa tot, gotes al vidre i vinyeta de la càmera
const FVEL=`uniform float uAi,uGo;uniform vec2 uR;in vec2 U;out vec4 o;void main(){vec2 p=U*vec2(uR.x/uR.y,1.);float v=dot(U,U);vec4 c=vec4(0.,0.,0.,.26*smoothstep(.55,2.1,v));if(uGo>0.){vec2 q=p*5.;vec2 i=floor(q);float h=fract(sin(dot(i,vec2(12.98,78.2)))*43758.5);vec2 f=fract(q)-.5-(vec2(fract(h*17.),fract(h*31.))-.5)*.5;f.y*=.82;float r=.05+.16*fract(h*7.),d=length(f)-r;float m=smoothstep(.02,-.02,d)*step(h,uGo)*step(.55,length((i+.5)/5.));vec3 g=mix(vec3(.25,.38,.44),vec3(.95),smoothstep(-.6,.9,(f.y+f.x*.4)/r))*mix(1.,.2,uN);c=mix(c,vec4(g*.62,.62),m);}
 if(uAi>0.){float t=fb(p*.32+vec2(0.,uT*.35)),s=fb(p*.9-vec2(uT*.25,uT*.7));float y=U.y*.5+.5,k=smoothstep(0.,.22,uAi*1.35-y*.85+(t-.5)*.55);vec3 a=mix(vec3(.02,.24,.27),vec3(.93,.97,.98),smoothstep(.36,.62,s*.55+t*.45+uAi*.10));c=mix(c,vec4(a*mix(1.,.15,uN),1.),k);}o=c;}`;

/* ---------- 3. L'escena ---------- */
function soroll(){const N=256,d=new Uint8Array(N*N*4);for(let c=0;c<4;c++){const f=new Float32Array(N*N);let A=0;for(const[p,a]of[[8,1],[16,.62],[32,.4],[64,.24],[128,.14]]){A+=a;const g=new Float32Array(p*p).map((_,i)=>azar(i+p*31,c*17+p));const e=N/p;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x/e,Y=y/e,i=floor(X),j=floor(Y),u=(X-i)**2*(3-2*(X-i)),v=(Y-j)**2*(3-2*(Y-j)),q=(a,b)=>g[(b%p)*p+a%p];f[y*N+x]+=a*lerp(lerp(q(i,j),q(i+1,j),u),lerp(q(i,j+1),q(i+1,j+1),u),v)}}for(let i=0;i<N*N;i++)d[i*4+c]=clamp((f[i]/A-.5)*1.7+.5,0,1)*255}return d}
function escena(){const c=el.querySelector('canvas'),gl=c.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)throw Error('Sense WebGL2');
 const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,COMU+'\n'+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(p));const U={p},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;U[a]=gl.getUniformLocation(p,a)}return U};
 // attrs: [buffer, [[lloc, mida, desplaçament, divisor]], pas en bytes]
 const va=(l,ix)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);for(const[d,A,p]of l){const b=d instanceof WebGLBuffer?d:gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);if(b!==d)gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);for(const[i,n,o,v]of A){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,p,o);if(v)gl.vertexAttribDivisor(i,v)}}if(ix){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW)}gl.bindVertexArray(null);return a};
 const e={gl,c,cel:prog(VT,FCEL),mar:prog(VMAR,FMAR),roc:prog(VROC,FROC),cos:prog(VCOS,FCOS),cas:prog(VCAS,FCAS),ble:prog(VBLE,FBLE),got:prog(VGOT,FGOT),vel:prog(VT,FVEL)};
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,soroll());gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 MALLA||(MALLA={cos:malla(cosF,[-3.1,-6,-7],[3.1,1.5,1.5],.062),cas:malla(cascF,[-1.3,-1.2,-2],[1.3,1.7,1.7],.05)});
 const m=k=>({va:va([[MALLA[k].v,[[0,3,0],[1,3,12],[2,2,24]],32]],MALLA[k].i),n:MALLA[k].i.length});e.vcos=m('cos');e.vcas=m('cas');e.vtot=va([[new Float32Array([-1,-1,3,-1,-1,3]),[[0,2,0]],8]]);
 {const X=K.tactil()?84:130,Y=K.tactil()?170:260,p=[],i=[];for(let y=0;y<=Y;y++)for(let x=0;x<=X;x++)p.push(x/X*2-1,y/Y);for(let y=0;y<Y;y++)for(let x=0;x<X;x++){const a=y*(X+1)+x;i.push(a,a+1,a+X+2,a,a+X+2,a+X+1)}e.vmar={va:va([[new Float32Array(p),[[0,2,0]],8]],new Uint32Array(i)),n:i.length}}
 {const r=[],R=roca();for(let i=0;i<230;i++){const y=1.75+4.4*azar(i,1),x=(azar(i,2)-.5)*(7+y*3.2),z=-1.42-(y-1.6)*.36+(azar(i,3)-.5)*.35,s=.22+.30*azar(i,4)**2+y*.03;r.push(x,y,z,(azar(i,5)-.5)*.9,s*(1+.5*azar(i,6)),s*(.8+.4*azar(i,7)),s*(.62+.4*azar(i,8)),azar(i,9)*6.28)}e.vroc={va:va([[R,[[0,3,0],[1,3,12]],24],[new Float32Array(r),[[2,4,0,1],[3,4,16,1]],32]]),n:R.length/6,k:r.length/8}}
 {const p=[],r=[],S=16;for(let i=0;i<S;i++)for(const[x,y]of[[-1,i],[1,i],[1,i+1],[-1,i],[1,i+1],[-1,i+1]])p.push(x,y/S);const N=K.tactil()?300:420;
  for(let i=0;i<N;i++){const fi=azar(i,21)<.94,h=azar(i,22),a=lerp(-.62,PI+.62,azar(i,23)),v=1.0*(h**.8)-.35,q=sqrt(max(.02,1-(v/1.12)**2)),X=cos(a)*.93*q,Y=sin(a)*1.06*q+.24,Z=v+.36;r.push(X,Y,Z,(2.5+1.3*azar(i,24))*(Z>.8?1.1:1),azar(i,25),azar(i,26),fi?.75+.7*azar(i,27):.14,.6+azar(i,28)*.8)}
  e.vble={va:va([[new Float32Array(p),[[0,2,0]],8],[new Float32Array(r),[[1,4,0,1],[2,4,16,1]],32]]),n:p.length/2,k:N}}
 e.bg=gl.createBuffer();e.vgot=va([[e.bg,[[0,4,0],[1,4,16]],32]]);return e}

/* ---------- 4. La partida: onades, foto i mort ---------- */
const IN_CSS=`#self{position:fixed;inset:0;z-index:6;background:#0b0d10;display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none;font-family:inherit;color:#fff}#self[hidden]{display:none}
#self .mob{position:relative;width:100%;height:100%;overflow:hidden;background:#000}@media(min-width:900px) and (min-height:500px){#self .mob{width:min(94vw,calc(94vh*1.95));height:min(94vh,calc(94vw/1.95));border-radius:44px;box-shadow:0 0 0 12px #17191d,0 0 0 14px #3b3f46,0 30px 80px #000}}
#self canvas{position:absolute;inset:0;width:100%;height:100%;display:block}#self .g{position:absolute;inset:0;pointer-events:none;background:linear-gradient(#0007,#0000 15%,#0000 74%,#0009)}#self .g:before,#self .g:after{content:'';position:absolute;border:solid #ffffff2e}#self .g:before{inset:0 33.33%;border-width:0 1px}#self .g:after{inset:33.33% 0;border-width:1px 0}
#self .dalt{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top) + 14px);text-align:center;font-size:1.1rem;text-shadow:0 1px 4px #000a;padding:0 74px}#self .surt{position:absolute;left:calc(env(safe-area-inset-left) + 14px);top:calc(env(safe-area-inset-top) + 8px);width:48px;height:48px;border-radius:50%;border:0;background:#0006;color:#fff;font-size:1.7rem;line-height:1;pointer-events:auto}
#self .tret{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 26px);transform:translateX(-50%);width:88px;height:88px;border-radius:50%;border:5px solid #fff;background:none;padding:6px}#self .tret i{display:block;width:100%;height:100%;border-radius:50%;background:#fff;transition:transform .08s}#self .tret:active i{transform:scale(.86)}@media(orientation:landscape){#self .tret{left:auto;right:calc(env(safe-area-inset-right) + 26px);bottom:50%;transform:translateY(50%)}}
#self .cara{position:absolute;left:calc(50% + 78px);bottom:calc(env(safe-area-inset-bottom) + 40px);width:60px;height:60px;border-radius:50%;border:0;background:#0007;color:#fff;font-size:1.75rem;line-height:1}@media(orientation:landscape){#self .cara{left:auto;right:calc(env(safe-area-inset-right) + 40px);bottom:calc(50% - 132px)}}
#self .flaix{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}#self .fi{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#07090ce6;padding:14px}#self .fi[hidden]{display:none}#self .post{display:flex;flex-direction:column;gap:12px;max-width:100%;max-height:100%;background:#fbfaf6;color:#17191d;border-radius:20px;padding:14px;box-shadow:0 20px 60px #000a;animation:selfin .35s cubic-bezier(.2,1.3,.4,1)}@keyframes selfin{from{transform:scale(.7) rotate(-5deg);opacity:0}}@media(prefers-reduced-motion:reduce){#self .post{animation:none}}
#self .post img{width:auto;height:auto;max-width:min(80vw,760px);max-height:min(50vh,calc(94vh - 340px));border-radius:10px;align-self:center;-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto;touch-action:auto}#self .post b{font-size:1.45rem;line-height:1.15}#self .post p{margin:0;font-size:1.05rem;line-height:1.35}#self .cor{display:flex;align-items:center;gap:8px;font-size:1.2rem;font-weight:700;font-variant-numeric:tabular-nums}#self .cor svg{width:28px;height:28px;fill:#e8323c}#self .cor small{margin-left:auto;font-size:.95rem;font-weight:600;color:#5a5f66}#self .bots{display:flex;flex-wrap:wrap;gap:10px}#self .bots .desa{flex:1 0 100%;background:#17191d;color:#fff}#self .bots .desa:disabled{background:#dfe9e0;color:#1d5a2c;opacity:1}#self .bots button{flex:1;min-height:52px;border:0;border-radius:12px;font:inherit;font-weight:700;font-size:1.1rem;background:#e4e1d8;color:#17191d}#self .bots .pri{background:#ff5a36;color:#fff}
#self button:focus-visible{outline:3px solid #7fd4ff;outline-offset:3px}@media(orientation:landscape) and (max-height:560px){#self .post{flex-direction:row;align-items:center}#self .post img{max-width:52vw;max-height:78vh}#self .txt{max-width:32vw}}#self .txt{display:flex;flex-direction:column;gap:10px}body.selfie #hud{visibility:hidden}`;
const lliga=k=>{K=k};
const CARES=['😄','😗','😱'];
function posaDom(){if(el)return;const s=document.createElement('style');s.textContent=IN_CSS;document.head.append(s);el=document.createElement('div');el.id='self';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-label',"Selfie a l'escullera");
 el.innerHTML='<div class="mob"><canvas aria-label="Càmera del mòbil"></canvas><div class="g"></div><div class="dalt" role="status"></div><button class="surt" aria-label="Plega">×</button><button class="cara" aria-label="Canvia la cara"></button><button class="tret" aria-label="Fes la foto"><i></i></button><div class="flaix"></div><div class="fi" hidden><div class="post"><img alt="La teva selfie"><div class="txt"><b></b><p></p><div class="cor"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15.500 2 12 2 8.300A5.300 5.300 0 0 1 12 5.800 5.300 5.300 0 0 1 22 8.300C22 12 19 15.500 12 21z"/></svg><span></span><small></small></div><div class="bots"><button class="desa">Desa la foto</button><button>Plega</button><button class="pri">Una altra</button></div></div></div></div></div>';
 document.body.append(el);const q=s=>el.querySelector(s);q('.surt').onclick=tanca;q('.tret').onpointerdown=e=>{e.preventDefault();dispara()};q('.tret').onclick=dispara;q('.cara').onclick=canvia;const[d,a,b]=q('.bots').children;d.onclick=desa;q('.post img').oncontextmenu=e=>e.stopPropagation();a.onclick=tanca;b.onclick=()=>{q('.fi').hidden=true;nova()};
 addEventListener('keydown',e=>{if(!I)return;const k=e.key;if(k=='Escape')tanca();else if(k==' '||k=='Enter'||k=='e'||k=='E'){if(e.target.closest?.('#self .bots,#self .surt,#self .cara')&&k!='e'&&k!='E')return e.stopPropagation();if(!e.repeat){if(I.f=='foto'){if(I.t>.8){q('.fi').hidden=true;nova()}}else dispara()}}else if(k=='f'||k=='F')canvia();else if(k!='Tab')return void e.stopPropagation();else return;e.preventDefault();e.stopPropagation()},true)}
const canvia=()=>{if(I?.f!='mira')return;I.cara=(I.cara+1)%3;el.querySelector('.cara').textContent=CARES[I.cara]};
// Una tanda: de vegades la primera onada enganya i es desfà abans d'arribar
function nova(){oblida();const n=I?.n||0;I={f:'mira',t:0,T:I?.T??random()*50,cara:I?.cara||0,n:n+1,q:I?.q||1,got:[],y:150+random()*45,H:4.9+random()*1.1,s:random()*9,v:1+random()*.35,fals:random()<.45?{y:105+random()*25,H:2.7+random()*.9,s:random()*9}:null,so:0,ai:0,par:2,go:0,ca:[0,0,0],en:0};
 const q=s=>el.querySelector(s);q('.cara').textContent=CARES[I.cara];q('.dalt').textContent=n?'':'Dispara amb l\'onada ben a prop. Si esperes massa, se t\'emporta';for(const k of['.surt','.cara','.tret'])q(k).hidden=false}
function obre(){posaDom();logo();I=null;try{el.hidden=false;E=E||escena()}catch(e){console.error(e);E=null;el.hidden=true;return false}nova();I.n=1;document.body.classList.add('selfie');K.neteja();return true}
function tanca(){if(!I)return;oblida();I=null;el.hidden=true;el.querySelector('.fi').hidden=true;document.body.classList.remove('selfie');if(E){const c=E.c;E.gl.getExtension('WEBGL_lose_context')?.loseContext();const n=document.createElement('canvas');n.setAttribute('aria-label','Càmera del mòbil');c.replaceWith(n);E=null}K.neteja();K.plega()}
const surt=()=>{if(I)tanca()};
// Com de bona és la foto, de 0 a 1: com més a prop té l'onada, millor
const nota=()=>{const g=I.y>ROCA?suau(62,8.5,I.y)**1.5:1,f=I.fals&&I.fals.y>13?suau(50,16,I.fals.y)*.42:0;return max(g,f)};
function dispara(){if(I?.f!='mira'||I.t<.35)return;I.f='foto';I.t=0;I.nota=nota();I.fl=1;K.nota(1568,2093);K.cop(.12,4000);for(const k of['.surt','.cara','.tret'])el.querySelector(k).hidden=true;I.cap=1}
/* La foto que es queda: amb el logo petit a sota, a la dreta. Es prepara abans que toquin el botó, perquè compartir només es pot fer just després d'un toc.
   A l'app, la desa Joc.java a la galeria; a l'iPhone s'obre el menú de compartir, que té «Desa la imatge»; a la resta, es baixa. Dins d'un marc
   (l'enllaç de claude.ai) no es pot baixar res: es diu com desar-la des de la imatge */
function logo(){if(LOGO)return;const s=document.querySelector('#port h1 svg')?.cloneNode(true);if(!s)return;s.setAttribute('width',760);s.setAttribute('height',252);LOGO=new Image();LOGO.src='data:image/svg+xml,'+encodeURIComponent(new XMLSerializer().serializeToString(s))}
const iOS=()=>/iP(hone|ad|od)/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
function oblida(){if(foto?.url)URL.revokeObjectURL(foto.url);foto=null}
function revela(c,W,H){const z=min(1,1920/max(W,H)),p=document.createElement('canvas'),w=p.width=round(W*z),h=p.height=round(H*z),x=p.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,w,h);
 if(LOGO?.complete&&LOGO.naturalWidth){const m=min(w,h),a=m*.27,b=a*LOGO.naturalHeight/LOGO.naturalWidth;x.globalAlpha=.94;x.drawImage(LOGO,w-a-m*.035,h-b-m*.035,a,b)}
 const f=foto={},t=new Date,n=v=>String(v).padStart(2,'0');f.nom=`selfie-gto1-${t.getFullYear()}${n(t.getMonth()+1)}${n(t.getDate())}-${n(t.getHours())}${n(t.getMinutes())}${n(t.getSeconds())}.jpg`;f.p=p;
 p.toBlob(b=>{if(f!=foto||!b)return;f.blob=b;f.url=URL.createObjectURL(b);el.querySelector('.post img').src=f.url},'image/jpeg',.92)}
const boto=(t,fet)=>{const b=el.querySelector('.desa');b.textContent=t;b.disabled=!!fet};
async function desa(){const f=foto;if(!f?.blob||f.desada)return;const app=window.AppJoc;
 if(app){if(!app.desaFoto)return boto('Cal l\'app nova per desar-la');const r=app.desaFoto(f.p.toDataURL('image/jpeg',.92).split(',')[1],f.nom);if(r=='ok'){f.desada=1;boto('Desada a la galeria',1)}else boto(r=='permis'?'Dona permís i torna-hi':'No s\'ha pogut desar');return}
 if(self!==top)return boto(K.tactil()?'Mantén el dit sobre la foto':'Botó dret sobre la foto');
 if(iOS()){const d={files:[new File([f.blob],f.nom,{type:'image/jpeg'})]};if(navigator.canShare?.(d)){try{await navigator.share(d);if(f==foto){f.desada=1;boto('Fet!',1)}}catch(e){if(e.name!='AbortError')boto('Mantén el dit sobre la foto')}return}}
 const a=document.createElement('a');a.href=f.url;a.download=f.nom;document.body.append(a);a.click();a.remove();f.desada=1;boto('Desada a les baixades',1)}
const FRASES=[[.06,'Molt maco, el mar','No hi ha cap onada. La gent ha passat de llarg.'],[.25,'Es veu una onada, al fons','Molt al fons. Cal més valor.'],[.5,'Bona onada','Ja comença a fer respecte.'],[.78,'Quina onada!','La teva mare ja t\'ha trucat dues vegades.'],[.93,'Espectacular','Un segon més i no ho expliques.'],[9,'La foto de la teva vida','No es pot fer millor. O sí, però no surts viva.']];
function ensenya(){const q=s=>el.querySelector(s),n=I.nota,likes=round(12+3200*n**2.4+random()*(8+90*n)),r=K.guanya(n,likes),F=FRASES.find(f=>n<f[0]);q('.txt b').textContent=F[1];q('.txt p').textContent=F[2]+(r.fel>0?` + ${r.fel} de felicitat.`:r.ple||r.poc?'':' Avui ja n\'has fet de millors.');I.likes=likes;q('.cor small').textContent=r.nou?'Rècord!':r.rec?`Rècord: ${r.rec}`:'';boto('Desa la foto');q('.fi').hidden=false;q('.bots .pri').focus({preventScroll:true})}
function gota(x,y,z,vx,vy,vz,r,m,v){if(I.got.length<700)I.got.push({x,y,z,vx,vy,vz,r,m,v,t:0})}
function pas(dt){if(!I)return;if(K.G.mort)return tanca();dt=min(dt,.05);const o=I;o.t+=dt;if(o.f=='foto'){o.fl=max(0,(o.fl||0)-dt*2.4);el.querySelector('.flaix').style.opacity=o.fl>.55?1:o.fl/.55;if(o.t>.75&&!o.vist&&!o.cap){o.vist=1;ensenya()}if(o.vist){const u=suau(.75,1.9,o.t);el.querySelector('.cor span').textContent=`${round(o.likes*u)} m'agrada`}return}
 o.T+=dt;const T=o.T;
 if(o.fals){const f=o.fals;f.y-=dt*13*suau(4,30,f.y)+dt*2.5;f.b=suau(48,24,f.y)*1.25;f.h=f.H*suau(125,45,f.y)*suau(5,24,f.y);if(f.y<7)o.fals=null;else if(f.b>.9)for(let i=0;i<3;i++)gota((random()-.5)*50,f.y-2-random()*2,MAR+f.h*(.3+random()*.7),0,-3,2+random()*2,.5+random()*.8,0,.5)}
 // L'onada gran: ve de lluny, creix, es dobla i cau sobre les roques
 const v=lerp(21,12.5,suau(80,14,o.y))*o.v;o.y-=v*dt;o.h=o.H*lerp(.25,1,suau(130,26,o.y));o.b=suau(46,8,o.y)*1.13;const a=suau(75,7,o.y);
 if((o.so-=dt)<=0){o.so=.17;K.cop(.05+.5*a*a,lerp(180,900,a*a));if(a>.75)K.sotrac(0,.25)}
 if(o.b>.45&&o.f=='mira')for(let i=0;i<4;i++){const x=(random()-.5)*(26+o.y),z=MAR+o.h*(.90+.12*random()),m=random()<.5;gota(x,o.y-o.h*o.b*.8+random()*1.5,z,(random()-.3)*3,2+random()*4,1.5+random()*2.5,m?.03+random()*.05:.4+random()*.7,m?1:0,.6)}
 if(random()<dt*9)gota((random()-.5)*7,ROCA-.4,MAR+.3,(random()-.5)*.8,-.4,2.2+random()*2.4,.035+random()*.05,1,.8);
 // Trenca. Si encara no ha disparat, se l'emporta
 if(o.f=='mira'&&o.y<=ROCA+o.h*.35){o.f='mor';o.t=0;K.cop(1,600);K.cop(1,2600);K.sotrac(0,1);el.querySelector('.dalt').textContent='';for(const k of['.surt','.cara','.tret'])el.querySelector(k).hidden=true;for(let i=0;i<300;i++){const g=(random()-.5)*2,m=random()<.55;gota(g*5,2.6+random()*2.4,-1.5+random()*1.4,g*3.5,-3-random()*7,2.5+random()*7,m?.02+random()*.05:.5+random()*1.0,m?1:0,.9)}}
 if(o.f=='mor'){o.ai=suau(.10,.75,o.t)*1.25;o.go=.5;if(o.t>1.5){tanca();K.mor();return}}
 o.got=o.got.filter(g=>{g.t+=dt;g.vz-=(g.m?9.8:3.4)*dt;const k=exp(-(g.m?.1:1.1)*dt);g.vx*=k;g.vy*=k;g.x+=g.vx*dt;g.y+=g.vy*dt;g.z+=g.vz*dt;if(!g.m)g.r*=1+.7*dt;return g.t<(g.m?2:1.5)&&g.z>MAR-.6&&g.y>.12});
 // La cara: somriu, i quan sent l'onada a sobre se li escapen els ulls
 const por=o.f=='mor'?1:suau(24,10,o.y);o.en+=((o.cara==2?1:o.cara==1?por*.15:por*.85)-o.en)*(1-exp(-7*dt));o.so2=lerp(o.so2??1,o.cara==1?0:o.cara==2?.15:1-.55*por,1-exp(-7*dt));o.mu=lerp(o.mu||0,o.cara==1&&o.f!='mor'?1:0,1-exp(-9*dt));if((o.par-=dt)<-.16)o.par=1.6+random()*2.6}
const accions=A=>{if(!I)return false;A.length=0;if(I.f=='mira')A.push(['Fer la foto',dispara],['Canviar la cara',canvia],['Plegar',tanca]);else if(I.vist)A.push(['Una altra',()=>{el.querySelector('.fi').hidden=true;nova()}],['Desar la foto',desa],['Plegar',tanca]);return true};

/* ---------- 5. Pintar ---------- */
const mul=(a,c)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*c[i*4+k];o[i*4+j]=s}return o};
// Càmera a l'origen que mira cap a +y, amb guinyada, capcineig i tomb
function camera(gu,ca,to,f,as){const cg=cos(gu),sg=sin(gu),cp=cos(ca),sp=sin(ca),F=[sg*cp,cg*cp,sp],X0=[cg,-sg,0],Y0=[-sg*sp,-cg*sp,cp],c=cos(to),s=sin(to),X=X0.map((v,i)=>v*c+Y0[i]*s),Y=Y0.map((v,i)=>v*c-X0[i]*s),V=[X[0],Y[0],-F[0],0,X[1],Y[1],-F[1],0,X[2],Y[2],-F[2],0,0,0,0,1],n=.08,A=2600,t=1/Math.tan(f/2),P=[t/as,0,0,0,0,t,0,0,0,0,(A+n)/(n-A),-1,0,0,2*A*n/(n-A),0];const a=X.map(v=>v*as/t),b=Y.map(v=>v/t);return{VP:mul(P,V),IV:new Float32Array([...a,0,...b,0,0,0,0,0,...F,1]),t}}
let tP=0,lent=16;
function pinta(){if(!I||!E)return;if(I.f=='foto'&&!I.cap)return;const{gl,c}=E,o=I,T=o.T;if(gl.isContextLost())return tanca();const ara=performance.now(),d=ara-tP;tP=ara;if(d<200){lent=lerp(lent,d,.05);if(lent>30&&o.q>.55&&o.t>2){o.q-=.15;lent=18}}
 const k=o.cap?1920/max(c.clientWidth,c.clientHeight,1):min(devicePixelRatio||1,K.tactil()?1.5:1.6)*o.q,W=max(2,round(c.clientWidth*k)),H=max(2,round(c.clientHeight*k));if(c.width!=W||c.height!=H){c.width=W;c.height=H}
 const as=W/H,ap=as<1,n=K.nit(),fl=o.cap?(n>.3?1:.25):0,tr=suau(20,6,o.y)*.012+(o.f=='mor'?.05*exp(-o.t*1.5):0),f=ap?1.30:.98,{VP,IV,t}=camera((ap?0:.13)+.018*sin(T*.7)+tr*sin(T*47),(ap?-.075:-.035)+.012*sin(T*.9+1)+tr*sin(T*41),.02*sin(T*.5)+(ap?.03:.05)+tr*sin(T*37),f,as);
 // El sol, a migdia, és al darrere: contrallum suau
 let sol=[-.42,.62,.66];if(n>.5)sol=[.40,.80,.34];{const l=hypot(...sol);sol=sol.map(v=>v/l)}const sc=[1.55,1.30,.98].map((v,i)=>lerp(v,[.16,.20,.30][i],n));
 const U=h=>{gl.useProgram(h.p);const u=(k,...v)=>h[k]&&gl['uniform'+v.length+'f'](h[k],...v);h.uVP&&gl.uniformMatrix4fv(h.uVP,false,VP);h.uIV&&gl.uniformMatrix4fv(h.uIV,false,IV);u('uT',T);u('uN',n);u('uFl',fl);u('uSol',...sol);u('uSolC',...sc);u('uO',o.y,o.f=='mor'?o.h*(1-.4*min(1,o.t)):o.h||0,o.b||0,o.s);const w=o.fals;u('uP',w?w.y:0,w?.h??0,w?.b??0,w?.s??0);return u};
 gl.viewport(0,0,W,H);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.clear(gl.DEPTH_BUFFER_BIT);gl.activeTexture(gl.TEXTURE0);
 const pint=(v,q,k)=>{gl.bindVertexArray(v.va);k?gl.drawArraysInstanced(gl.TRIANGLES,0,v.n,k):gl.drawElements(gl.TRIANGLES,v.n,gl.UNSIGNED_INT,0)};
 // Ella. De prop a lluny, perquè el que tapa no es pinti dues vegades
 const por=o.f=='mor'?1:suau(24,10,o.y),ca=[(-.10+.06*sin(T*.63)-.20*por*(o.cara==2?.4:1))*1,.05*sin(T*.8)+.04-.05*o.en,.10+.03*sin(T*.9)],par=o.par<0?1-abs(o.par+.08)/.08:0,on=ap?[ON[0]-.02,ON[1]+.04,ON[2]-.10]:[ON[0]-.10,ON[1],ON[2]-.035];
 const cos_=h=>{const u=U(h);u('uE',o.so2??1,o.en,clamp(par,0,1)*.96,0);u('uMu',o.mu||0);u('uCa',...ca);u('uOn',on[0],on[1],on[2]+.004*sin(T*1.7),CAP);const l=por*(1-.5*o.mu);u('uMi',.012*sin(T*.9)+.052*l,.004+.012*l,0);u('uV',.42+.16*sin(T*.37)+.22*por)};
 cos_(E.cos);pint(E.vcos);cos_(E.cas);pint(E.vcas);cos_(E.ble);pint(E.vble,0,E.vble.k);
 U(E.roc)('uMo',o.f=='mor'?1:.15);pint(E.vroc,0,E.vroc.k);U(E.mar);pint(E.vmar);U(E.cel);gl.bindVertexArray(E.vtot);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);const g=o.got.sort((a,b)=>b.y-a.y);if(g.length){const v=new Float32Array(g.length*8);g.forEach((q,i)=>{const u=q.t/(q.m?2:1.5);v.set([q.x,q.y,q.z,q.r,q.m,azar(i,1),azar(i,2),q.v*(1-u)*min(1,q.t*9)],i*8)});gl.bindVertexArray(E.vgot);gl.bindBuffer(gl.ARRAY_BUFFER,E.bg);gl.bufferData(gl.ARRAY_BUFFER,v,gl.DYNAMIC_DRAW);U(E.got)('uPx',H*t/2);gl.drawArrays(gl.POINTS,0,g.length)}
 gl.disable(gl.DEPTH_TEST);const u=U(E.vel);u('uAi',o.ai);u('uGo',o.cap&&o.nota>.8?.10+.16*(o.nota-.8)*5:o.go);u('uR',W,H);gl.bindVertexArray(E.vtot);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);
 if(o.cap){// La foto: es copia el que s'acaba de pintar
  o.cap=0;revela(c,W,H)}}
return{desa,get foto(){return foto},lliga,obre,tanca,surt,pas,pinta,accions,dispara,canvia,nota,ROCA,FEL,obert:()=>!!I,get I(){return I},get E(){return E}}})();
