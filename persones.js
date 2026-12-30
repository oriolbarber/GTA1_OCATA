/* Les persones del joc (WebGL2, sense llibreries): un sol cos continu amb esquelet, i els seus moviments. La protagonista porta, a més, cabell llarg amb física.
   const PER=Persones3D(gl,{prog,CAP,PROJ,LLUM,ZM,rgb});  el crida mon3d.js.
   Cada fotograma: PER.nou(temps); PER.posa(o,{...}) per a cada persona; PER.puja(); PER.pinta() dins de cada programa (PER.pG escena, PER.pO ombres).
   Mida: el cos es modela amb 24 unitats = 1,75 m i MIDA el passa a la mida dels cotxes: 8 unitats per metre i un 25 % més, 17,5 unitats.
   Eixos del cos: x endavant, y cap a un costat, z amunt. En repòs, dret i amb els braços oberts 40 graus. */
const Persones3D=(gl,D)=>{
'use strict';
const{prog,CAP,PROJ,LLUM,ZM,rgb}=D;
// PAS: les velocitats a peu del joc són més altes que les reals; el pas s'allarga una mica perquè les cames no vagin massa de pressa
const MIDA=17.5/24,PAS=.8;
const PI=Math.PI,{min,max,abs,sin,cos,hypot,floor,exp,sqrt}=Math,G=PI/180,lim=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,suau=(a,b,x)=>{x=lim((x-a)/(b-a),0,1);return x*x*(3-2*x)};

/* ========== 1. El cos ==========
   Es descriu com un volum (distància a la superfície) on cada part es fon amb la del costat, i se'n treu una malla tancada. */
const MALUC=12.4,GENOLL=6.6,TURMELL=1.1,CADERA=1.25,PEL=12.6,CINT=14.2,COLL=20.6,ESP=[2.4,19.3],BR=40*G,BS=sin(BR),BC=cos(BR),COLZE=4.1,CANELL=7.7;
const fon=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25};
// Con arrodonit entre dos punts, amb un gruix a cada punta
const os=(x,y,z,ax,ay,az,bx,by,bz,r0,r1)=>{const u=bx-ax,v=by-ay,w=bz-az,t=lim(((x-ax)*u+(y-ay)*v+(z-az)*w)/(u*u+v*v+w*w),0,1);return hypot(x-ax-u*t,y-ay-v*t,z-az-w*t)-lerp(r0,r1,t)};
const ou=(x,y,z,a,b,c)=>{const k=hypot(x/a,y/b,z/c),q=hypot(x/a/a,y/b/b,z/c/c);return q<1e-6?-min(a,b,c):k*(k-1)/q};
// Seccions del tronc: alçada, gruix, mitja amplada i avançament
const TRONC={home:[[10.9,1.15,1.7,-.1],[12.3,1.5,2.2,-.12],[14.3,1.28,1.95,.05],[16.6,1.5,2.3,.1],[18.4,1.5,2.5,0],[19.6,1.0,1.95,-.1],[20.4,.7,.9,-.1]],
 dona:[[10.9,1.2,1.8,-.12],[12.3,1.55,2.3,-.18],[14.6,1.08,1.6,.05],[16.8,1.52,2.0,.2],[18.4,1.3,2.3,.05],[19.6,.95,1.95,-.1],[20.4,.6,.75,-.1]]};
const tronc=(S,x,y,z)=>{const a=S[0],b=S[S.length-1],q=lim(z,a[0],b[0]);let i=0;while(i<S.length-2&&q>S[i+1][0])i++;const A=S[i],B=S[i+1],t=suau(0,1,(q-A[0])/(B[0]-A[0]))*.5+(q-A[0])/(B[0]-A[0])*.5,rx=lerp(A[1],B[1],t),ry=lerp(A[2],B[2],t),d=(hypot((x-lerp(A[3],B[3],t))/rx,y/ry)-1)*min(rx,ry),e=abs(z-q);return e>0?hypot(max(d,0),e)+min(d,0):d};
const brac=(x,s,z,dona)=>{const k=dona?.86:1,X=ESP[0]-(dona?.3:0),Z=ESP[1],p=t=>[.0,X+BS*t,Z-BC*t],a=p(0),b=p(COLZE),c=p(CANELL),m=p(CANELL+1.25);
 return fon(fon(os(x,s,z,...a,...b,.92*k,.66*k),os(x,s,z,...b,...c,.66*k,.46*k),.4),os(x,s,z,.1,c[1],c[2],.35,m[1],m[2],.42*k,.44*k),.35)};
const cama=(x,s,z)=>fon(fon(os(x,s,z,0,CADERA,MALUC-.4,.05,CADERA+.05,GENOLL,1.3,.88),os(x,s,z,.05,CADERA+.05,GENOLL,-.12,CADERA+.1,TURMELL+.3,.88,.62),.5),max(ou(x-.75,s-CADERA-.12,z-.45,1.85,.78,.95),.02-z),.3);
// La protagonista té cos de dona, però sense la mitja melena fixa: el cabell llarg és a part i es mou (6. Cabell)
const esDona=m=>m=='dona'||m=='prota';
const cap=(m,x,s,z)=>{let d=fon(ou(x-.12,s,z-22.45,1.36,1.12,1.5),ou(x-.42,s,z-21.55,.95,.78,.8),.5);d=fon(d,ou(x-1.42,s,z-22.05,.24,.17,.3),.25);d=min(d,ou(x-.05,s-1.12,z-22.1,.26,.16,.38));
 d=fon(d,os(x,s,z,-.12,0,19.6,.05,0,21.4,.68,.6),.45);
 d=fon(d,ou(x+.18,s,z-22.85,1.5,1.27,1.36),.12);
 if(m=='dona')d=fon(d,ou(x+.95,s,z-21.7,.75,1.12,1.75),.5);
 if(m=='gorra')d=min(d,fon(max(ou(x-.02,s,z-23.35,1.72,1.52,1.05),23.1-z),ou(x-1.62,s,z-23.12,.95,1.05,.17),.2));return d};
// D.nomes: per fer només alguns cossos (la immersió, a busseig.js, només en fa servir un)
const COS={};for(const m of D.nomes||['home','dona','gorra','prota']){const S=TRONC[esDona(m)?'dona':'home'],w=esDona(m);COS[m]=(x,y,z)=>{const s=abs(y);let d=1e9;if(z<14.5)d=cama(x,s,z);if(z>9.5){d=fon(d,tronc(S,x,y,z),.7);if(s>1)d=fon(d,brac(x,s,z,w),.7)}if(z>19)d=fon(d,cap(m,x,s,z),.3);return d}}

// Ossos: 0 malucs, 1 pit, 2 cap, 3-4 braços, 5-6 avantbraços, 7-8 cuixes, 9-10 cames, 11-12 peus
const NO=13;
const pesos=(m,x,y,z)=>{const s=abs(y),e=y>0?1:0,w=new Float32Array(NO),X=ESP[0]-(esDona(m)?.3:0),t=(s-X)*BS-(z-ESP[1])*BC,b=z>9?suau(-.7,.5,tronc(TRONC[esDona(m)?'dona':'home'],x,y,z)-brac(x,s,z,esDona(m)))*suau(-1.1,1.3,t):0;
 if(b>0){const c=suau(COLZE-.75,COLZE+.75,t);w[3+e]=b*(1-c);w[5+e]=b*c}const r=1-b,l=suau(13.3,11,z),k=suau(GENOLL+.9,GENOLL-.9,z),p=suau(TURMELL+.8,TURMELL-.1,z),o=suau(-.35,.35,y);
 for(const[i,q]of[[0,1-o],[1,o]]){w[7+i]+=r*l*q*(1-k);w[9+i]+=r*l*q*k*(1-p);w[11+i]+=r*l*q*k*p}
 const c=suau(CINT-1.6,CINT+1.6,z),h=suau(COLL-.5,COLL+.5,z);w[0]+=r*(1-l)*(1-c);w[1]+=r*(1-l)*c*(1-h);w[2]+=r*(1-l)*c*h;
 const I=[...w.keys()].sort((a,b)=>w[b]-w[a]).slice(0,4),q=I.reduce((a,i)=>a+w[i],0);return[I,I.map(i=>w[i]/q)]};
// Malla: un vèrtex per cada cel·la que talla la superfície, i un quadrat per cada aresta que la creua
// P: mida de la cel·la. Amb cel·les grosses surten molts menys triangles
const malla=(m,P=.44)=>{const f=COS[m],O=[-2.6,-9.5,-.2],N=[6.16,19.36,25.08].map(v=>Math.ceil(v/P-1e-6)),[a,b,c]=N,V=new Float32Array(a*b*c),id=(i,j,k)=>(k*b+j)*a+i;for(let k=0;k<c;k++)for(let j=0;j<b;j++){const y=O[1]+j*P,z=O[2]+k*P;/* fila sencera fora del cos */if(f(O[0]+a*P/2,y,z)>a*P/2+.6){V.fill(9,id(0,j,k),id(0,j,k)+a);continue}for(let i=0;i<a;i++)V[id(i,j,k)]=f(O[0]+i*P,y,z)}
 const n=new Int32Array(a*b*c).fill(-1),v=[],tri=[],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 for(let k=0;k<c-1;k++)for(let j=0;j<b-1;j++)for(let i=0;i<a-1;i++){const q=[];let g=0;for(let h=0;h<8;h++){const d=V[id(i+(h&1),j+(h>>1&1),k+(h>>2))];q.push(d);if(d<0)g++}if(!g||g==8)continue;
  let x=0,y=0,z=0,t=0;for(const[u,w]of E)if(q[u]<0!=q[w]<0){const r=q[u]/(q[u]-q[w]);x+=lerp(u&1,w&1,r);y+=lerp(u>>1&1,w>>1&1,r);z+=lerp(u>>2,w>>2,r);t++}
  let p=[O[0]+(i+x/t)*P,O[1]+(j+y/t)*P,O[2]+(k+z/t)*P],N;for(let r=0;r<2;r++){const h=.05,d=f(...p);N=[0,1,2].map(s=>{const o=[...p];o[s]+=h;return(f(...o)-d)/h});const l=hypot(...N)||1;N=N.map(s=>s/l);if(!r)p=p.map((s,o)=>s-N[o]*lim(d,-.25,.25))}
  n[id(i,j,k)]=v.length;v.push([p,N])}
 for(let k=1;k<c-1;k++)for(let j=1;j<b-1;j++)for(let i=1;i<a-1;i++){const d=V[id(i,j,k)]<0;for(let s=0;s<3;s++){const D=[+(s==0),+(s==1),+(s==2)];if(V[id(i+D[0],j+D[1],k+D[2])]<0==d)continue;const U=s==0?[0,1,0]:s==1?[0,0,1]:[1,0,0],W=s==0?[0,0,1]:s==1?[1,0,0]:[0,1,0],q=[[0,0],[1,0],[1,1],[0,1]].map(([u,w])=>n[id(i-U[0]*u-W[0]*w,j-U[1]*u-W[1]*w,k-U[2]*u-W[2]*w)]);if(q.includes(-1))continue;d?tri.push(q[0],q[1],q[2],q[0],q[2],q[3]):tri.push(q[0],q[2],q[1],q[0],q[3],q[2])}}
 const B=new ArrayBuffer(v.length*24),F=new Float32Array(B),U=new Uint8Array(B),I=new Int8Array(B);v.forEach(([p,N],i)=>{F.set(p,i*6);N.forEach((s,o)=>I[i*24+12+o]=s*127);const[J,w]=pesos(m,...p);let r=255;for(let o=3;o>=0;o--){const s=o?Math.round(w[o]*255):r;r-=s;U[i*24+16+o]=J[o];U[i*24+20+o]=s}});
 const va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,B,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(tri),gl.STATIC_DRAW);
 for(let i=0;i<4;i++)gl.enableVertexAttribArray(i);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(1,3,gl.BYTE,true,24,12);gl.vertexAttribIPointer(2,4,gl.UNSIGNED_BYTE,24,16);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,true,24,20);gl.bindVertexArray(null);return{va,n:tri.length,v:v.length}};
const MALLES={};for(const m in COS)MALLES[m]=malla(m);
// Cossos amb menys detall per a les multituds, i encara menys per a les seves ombres
const MASSA=D.nomes?{}:{home:malla('home',.84),dona:malla('dona',.84)},OMBRES=D.nomes?{}:{home:malla('home',1.1),dona:malla('dona',1.1)};
// Amb la càmera lluny, tothom es dibuixa amb aquestes: eren gairebé la meitat dels vèrtexs de la pantalla. lluny: 1 lluny, 2 molt lluny
let lluny=0;if(!D.nomes){MASSA.gorra=malla('gorra',.84);for(const k of['gorra','prota'])OMBRES[k]=malla(k,1.1)}

/* ========== 2. Programes ==========
   Els ossos i els colors van en una textura: una fila per persona (39 texels d'ossos, 1 de lloc i 4 de colors). */
const FILA=NO*3+5,VS=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in uvec4 aO;layout(location=3)in vec4 aW;uniform highp sampler2D uPo;uniform int uBase;
vec4 px(int i){return texelFetch(uPo,ivec2(i,uBase+gl_InstanceID),0);}
void cos3(out vec3 w,out vec3 n){vec4 a=vec4(0.),b=a,c=a;for(int i=0;i<4;i++){int k=int(aO[i])*3;float p=aW[i];a+=px(k)*p;b+=px(k+1)*p;c+=px(k+2)*p;}vec4 v=vec4(aP,1.);w=vec3(dot(a,v),dot(b,v),dot(c,v))+px(${NO*3}).xyz;n=vec3(dot(a.xyz,aN),dot(b.xyz,aN),dot(c.xyz,aN));}`;
const pG=prog(`${CAP}${VS}${PROJ}out vec3 W,N,R;flat out vec4 C1,C2,C3,C4;void main(){vec3 w,n;cos3(w,n);W=w;N=n;R=aP;C1=px(${NO*3+1});C2=px(${NO*3+2});C3=px(${NO*3+3});C4=px(${NO*3+4});gl_Position=pr(w);}`,
`${CAP}${LLUM}in vec3 W,N,R;flat in vec4 C1,C2,C3,C4;out vec4 o;
float tall(float v){float f=max(fwidth(v),.02);return smoothstep(-f,f,v);}
void main(){vec3 n=normalize(N),V=normalize(vec3(uC.xy,900.)-W);
 // C1 roba i final de la màniga, C2 pantalons i baix del camal, C3 pell i vestit (0 carrer, .1 carrer amb els braços morens, .3 carrer amb tatuatges, 1 policia, 2 sanitari, 3 protagonista), C4 cabell o gorra i mena de cap
 float s=abs(R.y),x=R.x,z=R.z,q=C3.w;vec2 d=vec2(s-${ESP[0]},z-${ESP[1]});float t=dot(d,vec2(${BS},${-BC})),l=abs(dot(d,vec2(${BC},${BS}))),br=step(l,1.45)*step(.3,t)*step(2.2,s);
 vec3 a=C1.rgb;float camal=tall(12.55-z);
 if(br<.5){a=mix(a,C2.rgb,camal);a=mix(a,vec3(.13,.11,.10),camal*tall(z-12.05)*step(.5,q));
  a=mix(a,C3.rgb,tall(C2.w-z));float peu=tall(1.5-z);a=mix(a,q>.5&&q<2.5?vec3(.09,.09,.10):q>2.5?vec3(.90,.89,.86):fract(C2.g*37.)<.5?vec3(.86,.85,.82):vec3(.20,.17,.16),peu);a=mix(a,vec3(.74),tall(.32-z)*step(q,.5)+tall(.32-z)*step(2.5,q));
  float coll=tall(z-19.95-.35*smoothstep(.2,-1.,x)+.55*smoothstep(.2,1.,x));
  if(q>2.5){a=mix(a,vec3(.93),tall(.42*smoothstep(15.,19.6,z)+.05-s)*step(.2,x)*tall(z-15.)*(1.-camal));a=mix(a,a*.55,tall(.09-s)*step(.2,x)*tall(15.-z)*(1.-camal));}
  a=mix(a,C3.rgb,coll*tall(1.05-s));}
 else{a=mix(a,C3.rgb,tall(t-C1.w));a=mix(a,C1.rgb*.72,tall(t-C1.w+.35)*tall(C1.w-t));if(q>2.5)a=mix(a,vec3(.93),tall(.16-abs(t-2.6)));}
 // Braços més morens que la cara
 if(q>.05&&q<.2&&br>.5)a=mix(a,C3.rgb*vec3(.75,.55,.40),tall(t-C1.w));
 // Tatuatges: traços foscos i alguna taca vermella a la pell dels braços i el coll
 if(q>.2&&q<.5&&(br>.5&&t>C1.w&&t<7.9||br<.5&&z>19.6&&z<21.2)){float g=br>.5?atan(R.y>0.?x:-x,dot(d,vec2(.77,.64))):x*2.,u=br>.5?t:z*1.4,k=sin(u*4.3+1.6*sin(g*2.+u))*sin(g*3.+1.9*sin(u*2.1)),v=sin(u*1.7+g+2.);a=mix(a,v>.72?vec3(.52,.10,.09):vec3(.07,.12,.17),smoothstep(.0,.14,k)*.92);a=mix(a,vec3(.06,.10,.14),tall(.13-abs(u-3.4))*br);}
 if(q>.5&&q<1.5&&br<.5){a=mix(a,vec3(.93,.94,.95),tall(.24-abs(z-17.3))*step(x,0.)*tall(1.5-s));a=mix(a,vec3(.95,.80,.30),tall(.26-length(vec2(R.y-1.05,z-17.7)))*step(.3,x));}
 if(q>1.5&&q<2.5){float b=max(tall(.26-abs(z-15.6))*(1.-br),max(tall(.26-abs(t-3.)) *br,tall(.26-abs(z-4.))*(1.-br)));a=mix(a,vec3(.95,.97,.86),b);vec2 c=vec2(s,abs(z-17.9));a=mix(a,vec3(.97),tall(max(.3-min(c.x,c.y),0.)*step(max(c.x,c.y),.95)-.01)*step(x,0.)*(1.-br));}
 float gl0=0.;
 if(z>20.7&&br<.5){float cab=C4.w>1.5?tall(z-23.02):0.,front=z-23.05-.5*smoothstep(.9,.2,s)*smoothstep(.4,1.4,x)*.4,pel=max(tall(front),tall(.28-x+.25*(z-22.6))*tall(z-21.35+.4*step(C4.w,.5)-(C4.w>.5&&C4.w<1.5?-2.:0.)));
  vec3 cb=C4.w>1.5?vec3(.10,.08,.07):C4.rgb;a=mix(a,cb,pel);a=mix(a,C4.rgb,cab);
  if(C4.w>1.5){a=mix(a,vec3(.92,.93,.95),tall(.16-abs(z-23.3))*step(x,1.5));gl0=cab*step(1.5,x);}
  float f=step(.9,x)*(1.-cab);a=mix(a,vec3(.07,.05,.05),f*tall(.17-length(vec2((s-.46)*.9,z-22.3))));a=mix(a,cb,f*tall(.075-abs(z-22.68-.1*(s-.4)))*step(abs(s-.48),.27));a=mix(a,a*vec3(.72,.45,.42),f*tall(.07-abs(z-21.38))*step(s,.34));}
 a*=a;float nl=max(dot(n,uSol),0.),sh=nl>0.?ombra(W+n*1.2+vec3(0.,0.,.5)):0.;sh*=nuvol(W.xy);
 float ao=mix(.62,1.,smoothstep(0.,16.,W.z+n.z*14.))*mix(.72,1.,smoothstep(.2,1.3,length(vec2(s-.15,z-11.2))));
 vec3 c=a*(mix(uTer,uCel,n.z*.5+.5)*ao*1.12+uSolC*nl*sh+bany()*(.45+.55*max(n.z,.25)));
 c+=uCel*.10*pow(1.-max(dot(n,V),0.),3.)*ao;c+=uSolC*sh*gl0*.5*pow(max(dot(reflect(-V,n),uSol),0.),24.);o=vec4(fi(c),1.);}`);
const pO=prog(`${CAP}${VS}void main(){vec3 w,n;cos3(w,n);vec2 q=(gir(w.xy-uSol.xy/uSol.z*w.z)-uOmR.xy)*uOmR.zw;gl_Position=vec4(q*2.,1.-2.*(w.z+60.)/${ZM+60}.,1.);}`,`${CAP}void main(){}`);
for(const p of[pG,pO]){gl.useProgram(p.p);gl.uniform1i(p.uPo,6)}
const tex=gl.createTexture();let dades=new Float32Array(FILA*4*48),files=0;

/* ========== 3. Postures ==========
   Una posta és una llista d'angles en graus. Els costats: 0 = y negativa, 1 = y positiva. */
const K=['caps','bolca','volta','gm','lm','ti','ts','tg','cx','cg','bf0','bf1','bo0','bo1','bc0','bc1','bg0','bg1','cf0','cf1','co0','co1','g0','g1','p0','p1','aire','z','dx'],Q={};K.forEach((k,i)=>Q[k]=i);
// caps/bolca/volta: tot el cos (endavant, de costat, girat) · gm, lm: malucs · ti, ts, tg: tronc · cx, cg: cap · bf, bo, bc, bg: braç endavant, obert, colze, girat
// cf, co: cuixa endavant, oberta · g: genoll · p: punta del peu amunt · aire: 0 trepitja a terra, 1 malucs a l'alçada z · dx: avança
const nova=o=>{const p=new Float32Array(K.length);p[Q.bo0]=p[Q.bo1]=7;p[Q.bc0]=p[Q.bc1]=12;p[Q.z]=PEL;for(const k in o)p[Q[k]]=o[k];return p};
// Corbes d'un cicle (0 = el peu toca a terra), interpolades i desades en 64 passos
const corba=k=>{const n=k.length,o=new Float32Array(65),P=i=>[k[(i%n+n)%n][0]+floor(i/n),k[(i%n+n)%n][1]];for(let s=0;s<=64;s++){let u=s/64;if(u<k[0][0])u+=1;let i=0;while(P(i+1)[0]<=u)i++;const[a,b,c,d]=[P(i-1),P(i),P(i+1),P(i+2)],h=c[0]-b[0],t=(u-b[0])/h,m0=(c[1]-a[1])/(c[0]-a[0])*h,m1=(d[1]-b[1])/(d[0]-b[0])*h,q=t*t,r=q*t;o[s]=(2*r-3*q+1)*b[1]+(r-2*q+t)*m0+(3*q-2*r)*c[1]+(r-q)*m1}return o};
const val=(c,u)=>{u=(u-floor(u))*64;const i=floor(u);return lerp(c[i],c[i+1],u-i)};
const CAM={cf:corba([[0,27],[.12,21],[.3,3],[.5,-17],[.6,-9],[.74,20],[.87,31]]),g:corba([[0,3],[.12,16],[.32,5],[.48,10],[.62,44],[.73,60],[.87,24]]),p:corba([[0,2],[.08,-6],[.3,7],[.47,10],[.6,-20],[.72,-3],[.87,3]])};
const COR={cf:corba([[0,36],[.12,17],[.29,-24],[.38,-20],[.55,22],[.72,62],[.86,54]]),g:corba([[0,20],[.1,38],[.28,14],[.42,66],[.55,108],[.7,92],[.86,38]]),p:corba([[0,4],[.12,18],[.29,-26],[.45,-22],[.7,2],[.86,4]])};
const passa=v=>v<45?lerp(14,26,v/45):lerp(26,50,lim((v-45)/85,0,1.2));
function camina(e,t){const v=e.v,w=suau(48,92,v),m=min(1,v/20),u=e.ph,r=nova(),A=1-m,s=sin(t*1.7+e.k),la=sin(t*.45+e.k*3)*A;
 for(const i of[0,1]){const f=u+i*.5;for(const k of['cf','g','p'])r[Q[k+i]]=lerp(val(CAM[k],f),val(COR[k],f),w)*m+(k=='g'?3:k=='cf'?1.5:0)*A;
  const b=-cos((f+.02)*2*PI);// el braç va al revés de la cama del mateix costat
  r[Q['bf'+i]]=(b*lerp(21,44,w)+lerp(2,-8,w))*m;r[Q['bc'+i]]=lerp(12,lerp(20+8*b,88+22*b,w),m);r[Q['bo'+i]]=lerp(3.5+s*.6,lerp(4,11,w),m);r[Q['bg'+i]]=lerp(8,lerp(8,24,w),m);r[Q['co'+i]]=lerp(3,1,m)}
 const g=cos(u*2*PI);r[Q.gm]=g*lerp(5,9,w)*m;r[Q.tg]=-g*lerp(10,20,w)*m;r[Q.cg]=g*lerp(5,11,w)*m+sin(t*.31+e.k*5)*28*A*suau(.1,.6,sin(t*.23+e.k));
 r[Q.lm]=(sin((u-.1)*2*PI)*lerp(2.6,3.4,w))*m+la*2.5;r[Q.ts]=-r[Q.lm]*.8+e.gir*lerp(3,9,w);r[Q.bolca]=e.gir*lerp(2,10,w)*m;
 r[Q.ti]=lerp(1+s*.7,lerp(3,9,w),m)+e.ac*6;r[Q.caps]=lerp(0,lerp(1,8,w),m)+e.ac*5;r[Q.cx]=-(r[Q.ti]+r[Q.caps])*.75;
 e.vol=w*m*1.5*max(0,sin((u*2-.60)*2*PI*1.19)*(((u*2)%1)>.58?1:0));return r}
// Saltar una tanca: s'ajup, hi posa les mans, passa les cames pel costat i cau flexionant els genolls
const SALT=[[0,{caps:6,ti:12,cf0:30,g0:30,cf1:-8,g1:35,bf0:-20,bf1:30,bc0:60,bc1:60}],
 [.13,{caps:8,ti:30,cx:-22,cf0:62,g0:82,p0:18,cf1:48,g1:78,p1:12,bf0:-28,bf1:-24,bc0:25,bc1:25}],
 [.26,{caps:12,ti:14,cx:-20,cf0:58,g0:74,p0:-10,cf1:-14,g1:16,p1:-28,bf0:82,bf1:80,bc0:14,bc1:14,bo0:9,bo1:9,aire:1,z:15.2,dx:-.5}],
 [.42,{caps:34,bolca:-20,ti:20,ts:14,cx:-34,cg:4,cf0:88,g0:104,p0:-12,co0:4,cf1:52,g1:62,p1:-18,co1:40,bf0:44,bf1:38,bc0:10,bc1:6,bo0:16,bo1:6,aire:1,z:18.6,dx:.6}],
 [.57,{caps:18,bolca:-15,ti:22,ts:9,cx:-22,cf0:98,g0:88,p0:-6,co0:4,cf1:84,g1:56,p1:-10,co1:20,bf0:26,bf1:-30,bc0:28,bc1:10,bo0:36,bo1:26,aire:1,z:18.6,dx:.8}],
 [.71,{caps:-4,ti:16,cx:-8,cf0:46,g0:30,p0:-14,cf1:26,g1:16,p1:-20,bf0:34,bf1:22,bc0:40,bc1:36,bo0:44,bo1:46,aire:1,z:15.6}],
 [.82,{caps:12,ti:34,cx:-26,cf0:78,g0:92,p0:22,cf1:58,g1:88,p1:16,bf0:32,bf1:12,bc0:42,bc1:42,bo0:34,bo1:36}],
 [1,{caps:10,ti:14,cx:-14,cf0:44,g0:42,cf1:-10,g1:34,p1:-18,bf0:-24,bf1:34,bc0:76,bc1:80,bo0:9,bo1:9}]].map(([t,o])=>[t,nova(o)]);
const clau=(L,u)=>{let i=0;while(i<L.length-2&&u>L[i+1][0])i++;const S=j=>L[lim(j,0,L.length-1)],a=S(i-1),b=S(i),c=S(i+1),d=S(i+2),h=c[0]-b[0],t=lim((u-b[0])/h,0,1),q=t*t,r=q*t,o=new Float32Array(K.length);for(let k=0;k<o.length;k++){let m0=(c[1][k]-a[1][k])/(c[0]-a[0])*h,m1=(d[1][k]-b[1][k])/(d[0]-b[0])*h;if(k==Q.aire)m0=m1=0;o[k]=(2*r-3*q+1)*b[1][k]+(r-2*q+t)*m0+(3*q-2*r)*c[1][k]+(r-q)*m1}return o};
const salta=u=>clau(SALT,u),taula=l=>l.map(([t,o])=>[t,nova(o)]);
// A l'aigua, l'alçada z és la dels malucs respecte de la superfície: el que queda per sota no es veu, perquè el terra ho tapa
const FLOTA=-6.2;
// Caure a la piscina: perd peu, fa molinets amb els braços, s'enfonsa i torna a treure el cap
const CAU=taula([[0,{caps:12,ti:8,cf0:34,g0:30,cf1:-10,g1:30,bf0:-30,bf1:40,bc0:50,bc1:50,aire:1,z:PEL}],
 [.16,{caps:26,ti:-8,cx:-20,cf0:52,g0:44,cf1:-22,g1:30,bf0:120,bf1:-60,bc0:18,bc1:18,bo0:42,bo1:48,aire:1,z:11}],
 [.34,{caps:46,ti:-10,cx:-28,cf0:26,g0:50,cf1:-18,g1:56,bf0:150,bf1:142,bc0:14,bc1:14,bo0:34,bo1:34,aire:1,z:1}],
 [.52,{caps:24,ti:6,cf0:40,g0:60,cf1:20,g1:70,bf0:120,bf1:120,bc0:20,bc1:20,bo0:50,bo1:50,aire:1,z:-15}],
 [.7,{caps:8,ti:4,cf0:20,g0:40,cf1:5,g1:30,bf0:40,bf1:40,bc0:30,bc1:30,bo0:60,bo1:60,aire:1,z:-13}],
 [1,{caps:8,cx:-8,cf0:22,g0:36,cf1:4,g1:30,bf0:34,bf1:34,bc0:30,bc1:30,bo0:62,bo1:62,aire:1,z:FLOTA+1}]]);
// Sortir: mans a la vora, s'alça amb els braços, hi posa un genoll i es posa dret
const SURT=taula([[0,{caps:14,cx:-14,cf0:14,g0:20,cf1:0,g1:20,bf0:96,bf1:96,bc0:26,bc1:26,bo0:10,bo1:10,aire:1,z:FLOTA}],
 [.2,{caps:18,ti:10,cx:-22,cf0:10,g0:30,cf1:-6,g1:20,bf0:70,bf1:70,bc0:70,bc1:70,bo0:14,bo1:14,aire:1,z:-5}],
 [.42,{caps:30,ti:18,cx:-34,cf0:36,g0:50,cf1:-14,g1:24,bf0:52,bf1:52,bc0:8,bc1:8,bo0:10,bo1:10,aire:1,z:4}],
 [.62,{caps:34,ti:26,cx:-34,cf0:96,g0:108,co0:10,cf1:-4,g1:50,p1:-30,bf0:58,bf1:58,bc0:10,bc1:10,aire:1,z:8.6}],
 [.8,{caps:14,ti:34,cx:-24,cf0:80,g0:88,p0:14,cf1:4,g1:52,p1:-24,bf0:34,bf1:30,bc0:24,bc1:24}],
 [1,{caps:3,ti:8,cx:-6,cf0:10,g0:14,cf1:2,g1:8,bf0:6,bf1:4,bc0:22,bc1:22,bo0:14,bo1:14}]]);
// Nedar: crol estirat (w=1) o mantenir-se a flot (w=0). u: braçada
const neda=(u,w,t)=>{const s=sin(t*2.6),z=nova({caps:8,cx:-10+s*2,cg:sin(t*.6)*22,cf0:24+18*sin(t*4),g0:46,cf1:24-18*sin(t*4),g1:46,bf0:30+16*s,bf1:30+16*s,bo0:58-12*s,bo1:58-12*s,bc0:34,bc1:34,aire:1,z:FLOTA+.5*sin(t*2.1)});if(w<.01)return z;
 const g=sin(u*2*PI),c=nova({caps:84,ti:-3,cx:-26,gm:g*20,tg:g*32,cg:-g*30-(g<-.55?34*suau(-.55,-.9,g):0),aire:1,z:.1});
 for(const i of[0,1]){const f=(u+i*.5)%1,k=sin((u*3+i*.5)*2*PI),r=suau(.5,.62,f)*suau(1,.88,f);c[Q['bf'+i]]=176-360*f;c[Q['bc'+i]]=8+58*r+16*suau(.05,.25,f)*suau(.5,.3,f);c[Q['bo'+i]]=6+22*r;c[Q['cf'+i]]=2+13*k;c[Q['g'+i]]=10-8*k;c[Q['p'+i]]=-48;c[Q['co'+i]]=2}
 return z.map((v,i)=>lerp(v,c[i],w))};
const TERRA=nova({caps:88,volta:6,aire:1,z:1.55,cg:62,cx:-8,cf0:2,cf1:34,g0:8,g1:62,co0:12,co1:24,p0:-55,p1:-40,bf0:150,bf1:28,bo0:30,bo1:38,bc0:52,bc1:70}),
 LLIT=nova({caps:-90,volta:180,aire:1,z:9.4,cx:8,co0:3,co1:3,g0:3,g1:3,p0:-14,p1:-14,bo0:9,bo1:9,bf0:6,bf1:6,bc0:34,bc1:34,bg0:50,bg1:50});
const roba=t=>{const a=sin(t*19),b=sin(t*13+1);return nova({caps:10,ti:20,ts:4,cx:12,cg:sin(t*3.1)>.55?55:-6+b*3,cf0:14,g0:22,p0:6,cf1:-6,g1:12,p1:14,co0:6,co1:6,bf0:62+b*2,bc0:26,bo0:16,bf1:44+a*5,bc1:52+b*7,bo1:6,bg1:16+a*7})};
// Dalt d'una moto. s: seient, de vehicles.js · r: com s'inclina
const munta=(s,r=0)=>nova({ti:s[2],cx:-s[2]*.7,cf0:s[3],cf1:s[3],g0:s[4],g1:s[4],p0:6,p1:6,co0:s[7],co1:s[7],bf0:s[5],bf1:s[5],bc0:s[6],bc1:s[6],bo0:14,bo1:14,bolca:Math.atan(r)*57.3,aire:1,z:(s[1]+.6)/MIDA});
const cura=t=>{const a=max(0,sin(t*11));return nova({caps:8,ti:32+a*7,cx:8,cf0:86,g0:96,p0:8,cf1:0,g1:98,p1:-48,bf0:62-a*4,bf1:62-a*4,bc0:16-a*8,bc1:16-a*8,bg0:22,bg1:22,bo0:2,bo1:2})};

// Ballar. u: 0-1, quatre temps de la música · mv: quin pas · retorna la posta i, a vol, quant s'aixeca de terra
// Punk: 0 pogo, 1 cops de cap, 2 puny enlaire, 3 trepitjades, 4 empentes, 5 molinets amb els braços, 6 córrer sense moure's de lloc, 7 guitarra imaginària, 8 dos punys enlaire, 9 tentines amb la cervesa, 10 voltes saltant, 11 mirar-s'ho de braços plegats
// Dub: 0 balanceig, 1 un braç enlaire, 2 passos alternant els genolls, 3 els dos braços enlaire, 4 skank, 5 una volta sencera, 6 mans al clatell, 7 un braç i l'altre cap al cel, 8 ajupida, 9 la cervesa a la mà, 10 braços plegats i cop de cap, 11 braços oberts com ales, 12 palmes enlaire, 13 pas llarg de costat
// Pop, ska, funk i llati (terrasses del port): 0 pas de costat, 1 braços enlaire, 2 cintura, 3 genolls amunt, 4 amb la copa a la mà, 5 en parella, cara a cara. seu: asseguda a la terrassa
// Bar (gent que no balla): colzes al taulell, beure, xerrar i servir
const NBALL={punk:12,dub:14,bar:4,pop:5,ska:5,funk:5,llati:6,seu:3},TEMPS={punk:2,ska:110/60,funk:1.65,dub:1.17,bar:.55,pop:2.1,llati:1.8,seu:.4};let vol=0;
function ball(estil,mv,u){const b=u*8*PI,x=sin(b),k=.5-.5*cos(b),s=sin(u*4*PI);vol=0;
 if(estil=='punk'){const j=max(0,x),t=max(0,-x);
  if(mv==1)return nova({ti:20+16*x,cx:14+24*x,ts:4*s,cf0:24,g0:34+8*k,cf1:-4,g1:16+8*k,co0:9,co1:9,bf0:48+8*x,bc0:62,bg0:34,bo0:6,bf1:16,bc1:88+10*x,bg1:46,bo1:20});
  if(mv==3){const w=sin(u*8*PI/2),a=max(0,w),c=max(0,-w);vol=1.2*abs(w);return nova({ti:10,tg:-14*w,cf0:8+58*a,g0:12+66*a,cf1:8+58*c,g1:12+66*c,co0:5,co1:5,bf0:20-52*w,bf1:20+52*w,bc0:88,bc1:88,bo0:16,bo1:16,cx:-4+8*k})}
  if(mv==4){vol=1.2*j;return nova({ti:20+6*t,cx:-8,ts:12*s,tg:36*s,cg:-16*s,bolca:9*s,cf0:22+22*max(0,s),g0:30+16*k,cf1:22+22*max(0,-s),g1:30+16*k,co0:15,co1:15,bf0:66+30*s,bf1:66-30*s,bc0:62-34*max(0,s),bc1:62-34*max(0,-s),bo0:20,bo1:20,bg0:20,bg1:20})}
  if(mv==5){const w=sin(u*8*PI/2),a=max(0,w),c=max(0,-w),g=u*720;vol=1.4*abs(w);return nova({ti:14,ts:5*w,tg:-10*w,cx:-4+10*k,cf0:6+62*a,g0:14+34*a,cf1:6+62*c,g1:14+34*c,co0:6,co1:6,bf0:g%360-180,bf1:(g+180)%360-180,bc0:16,bc1:16,bo0:22,bo1:22})}
  if(mv==6){const a=max(0,s),c=max(0,-s);vol=1.6*abs(s);return nova({ti:20,cx:-10,tg:-38*s,cg:30*s,cf0:4+62*a,g0:14+70*a,cf1:4+62*c,g1:14+70*c,bf0:14-62*s,bf1:14+62*s,bc0:78,bc1:78,bo0:26,bo1:26})}
  if(mv==7)return nova({ti:-12+26*k,cx:10+30*k,ts:9*s,lm:-5*s,cf0:30,g0:30+14*k,cf1:-12,g1:26+14*k,co0:14,co1:14,bf0:26+12*x,bc0:74+16*x,bo0:12,bg0:44,bf1:48,bc1:46,bo1:44,bg1:6});
  if(mv==8){vol=4.2*max(0,s);const q=max(0,s),w=max(0,-s);return nova({ti:4+12*w,cx:-12+16*w,cf0:8+30*w,g0:12+52*w,cf1:8+30*w,g1:12+52*w,co0:9,co1:9,bf0:166-26*w,bf1:166-26*w,bc0:10+46*w,bc1:10+46*w,bo0:16,bo1:16,p0:-20*q,p1:-20*q})}
  if(mv==9){const z=sin(u*2*PI),y=cos(u*2*PI);return nova({ti:6+9*y,bolca:8*z,volta:26*z,ts:-13*z,lm:9*z,cx:-10+12*y,cg:-20*z,cf0:10+16*max(0,z),g0:18+20*max(0,z),cf1:10+16*max(0,-z),g1:18+20*max(0,-z),co0:10,co1:10,bf0:12+14*y,bc0:26,bo0:38+16*z,bf1:74+12*z,bc1:46,bo1:28})}
  if(mv==10){vol=2.6*j;return nova({volta:360*u,ti:8,cx:-14,cf0:10+20*t,g0:16+34*t,cf1:26+20*t,g1:46+20*t,co0:8,co1:8,bf0:34,bf1:34,bc0:22,bc1:22,bo0:74+10*x,bo1:74-10*x})}
  if(mv==11)return nova({ti:-3+3*k,cx:-4+20*k,ts:2*s,lm:3*s,cf0:7,g0:6+5*k,cf1:-5,g1:7,co0:8,co1:8,bf0:34,bf1:38,bc0:98,bc1:94,bg0:66,bg1:66,bo0:12,bo1:12});
  vol=(mv?3.6:5)*j;const p={ti:7+8*t,cx:-6+12*t,ts:3*s,cf0:10+24*t,g0:14+44*t,cf1:8+22*t,g1:18+42*t,p0:-24*j,p1:-24*j,co0:4,co1:4,bf0:34+22*j,bc0:92-20*j,bo0:18,bf1:30+26*j,bc1:92-20*j,bo1:18};if(mv)Object.assign(p,{bf1:152+16*x,bc1:14+34*t,bo1:8,cg:6*s});return nova(p)}
 if(estil=='bar'){const y=sin(u*2*PI),z=sin(u*4*PI),g=suau(.25,.4,u)*suau(.75,.6,u);if(mv==3)return nova({ti:16+3*z,cx:8,tg:26*y,cg:-10*y,cf0:4,g0:6,cf1:2,g1:4,bf0:46+14*z,bf1:46-14*z,bc0:52-20*z,bc1:52+20*z,bg0:18,bg1:18});
  if(mv==1)return nova({ti:-2*g,cx:2-14*g,ts:2*y,lm:2*y,cf0:5,g0:8,cf1:-2,g1:3,bf0:10,bc0:26,bf1:36+34*g,bc1:74+40*g,bg1:24,bo1:8});if(mv==2)return nova({ti:4,cg:24*y,ts:3*y,lm:-2*y,g0:6,g1:4,bf0:30+16*z,bc0:62-22*z,bo0:16,bf1:34,bc1:78,bg1:18});
  return nova({ti:20,cx:-10+4*z,cg:22*y,cf0:16,g0:10,cf1:-4,g1:8,bf0:48,bc0:58,bg0:36,bf1:50,bc1:62+10*g,bg1:36,lm:3*y})}
 if(estil=='seu'){const y=sin(u*2*PI),z=sin(u*4*PI),g=suau(.25,.4,u)*suau(.75,.6,u),r={ti:mv==2?-8:4,cx:-4,cg:20*y,ts:2*y,cf0:86,g0:84,cf1:82,g1:88,co0:6,co1:6,bf0:44,bc0:48,bg0:30,bf1:44,bc1:50,bg1:30};
  if(mv==0)Object.assign(r,{bf1:44+26*g,bc1:50+62*g,cx:-4-12*g});else if(mv==1)Object.assign(r,{bf0:50+16*z,bc0:60-24*z,bf1:46-12*z,bc1:62+20*z,bg0:10,bg1:10});else Object.assign(r,{bf0:20,bc0:30,bg0:50,cg:-24*y});return nova(r)}
 if(estil=='pop'||estil=='ska'||estil=='funk'||estil=='llati'){const q=max(0,s),r=max(0,-s),L=estil=='llati'?1.5:1;vol=.7*max(0,x);
  if(mv==5)return nova({ti:3,cx:-5,cg:9*s,lm:9*s,ts:-11*s,tg:9*s,cf0:8+34*q-10*r,g0:12+36*q,cf1:8+34*r-10*q,g1:12+36*r,co0:4,co1:4,bf0:62+8*s,bc0:44-10*s,bg0:14,bo0:12,bf1:74+8*s,bc1:52,bg1:22,bo1:20});
  if(mv==3)return nova({ti:4+4*k,cx:-6+8*k,ts:4*s,tg:-18*s,cf0:6+48*q,g0:12+60*q,cf1:6+48*r,g1:12+60*r,co0:6,co1:6,bf0:26-46*s,bf1:26+46*s,bc0:84,bc1:84,bo0:15,bo1:15});
  const N={ti:3+3*k,cx:-5+7*k,lm:9*L*s,ts:-11*L*s,tg:12*s,cg:-12*s,cf0:7+20*q,g0:12+30*q,cf1:7+20*r,g1:12+30*r,co0:6+9*q,co1:6+9*r,bf0:36+22*s,bf1:36-22*s,bc0:80+10*k,bc1:80+10*k,bo0:20+8*q,bo1:20+8*r};
  if(mv==1)Object.assign(N,{bf0:154+8*s,bf1:154-8*s,bc0:16+18*k,bc1:16+18*k,bo0:15+16*s,bo1:15-16*s,cx:-14});
  if(mv==2)Object.assign(N,{lm:14*L*s,tg:20*s,ts:-16*L*s,bf0:18,bc0:96,bo0:34,bf1:118+18*x,bc1:44,bo1:26,cf0:14+8*q,g0:28,cf1:14+8*r,g1:28});
  if(mv==4)Object.assign(N,{bf1:52+4*s,bc1:78,bg1:16,bf0:140*suau(.5,.62,u)*suau(1,.9,u)+24,bc0:40,bo0:22});
  return nova(N)}
 const z=sin(u*2*PI),y=cos(u*2*PI);
 if(mv==4)return nova({ti:15+6*k,cx:-8+10*k,tg:-20*s,cg:14*s,cf0:10+44*max(0,s),g0:22+44*max(0,s),cf1:10+44*max(0,-s),g1:22+44*max(0,-s),co0:7,co1:7,bf0:52-44*s,bf1:52+44*s,bc0:58+20*s,bc1:58-20*s,bo0:14,bo1:14});
 if(mv==5)return nova({volta:360*u,ti:3+4*k,cx:-10,lm:6*s,ts:-9*s,cf0:7+28*max(0,s),g0:12+38*max(0,s),cf1:7+28*max(0,-s),g1:12+38*max(0,-s),co0:6,co1:6,bf0:26,bf1:26,bc0:34+10*k,bc1:34+10*k,bo0:56+12*s,bo1:56-12*s});
 if(mv==6)return nova({ti:-5+3*k,cx:14+6*k,lm:11*z,ts:-17*z,tg:8*z,cg:12*z,cf0:6+9*k,g0:10+18*k,cf1:6+9*k,g1:10+18*k,co0:9,co1:9,bf0:128,bf1:128,bc0:122,bc1:122,bo0:46,bo1:46});
 if(mv==7){const a=suau(-.5,.5,s),c=1-a;return nova({ti:2+4*k,cx:-16,cg:20*s,lm:10*s,ts:-14*s,cf0:7+10*k,g0:12+21*k,cf1:7+10*k,g1:12+21*k,co0:10,co1:10,bf0:22+142*a,bc0:64-50*a,bo0:16,bf1:22+142*c,bc1:64-50*c,bo1:16})}
 if(mv==8)return nova({ti:26+7*k,cx:-22+8*k,lm:10*s,ts:-9*s,tg:26*z,cf0:46+12*k,g0:66+18*k,cf1:46+12*k,g1:66+18*k,co0:16,co1:16,p0:14,p1:14,bf0:36+26*z,bf1:36-26*z,bc0:40,bc1:40,bo0:28,bo1:28});
 if(mv==9)return nova({ti:1+3*k,cx:-2+9*k,cg:18*z,lm:6*z,ts:-6*z,cf0:6+5*k,g0:8+10*k,cf1:2+5*k,g1:6+10*k,co0:7,co1:7,bf0:8+6*s,bc0:22,bo0:12,bf1:48+4*k,bc1:86,bg1:18,bo1:14});
 if(mv==10)return nova({ti:4*k,cx:-6+20*k,lm:4*s,ts:-4*s,cf0:5+5*k,g0:7+11*k,cf1:-3+5*k,g1:7+11*k,co0:8,co1:8,bf0:34,bf1:38,bc0:98,bc1:94,bg0:66,bg1:66,bo0:12,bo1:12});
 if(mv==11)return nova({ti:10+4*k,cx:-16,bolca:7*z,volta:34*z,ts:-13*z,tg:10*z,cf0:12+10*k,g0:18+20*k,cf1:12+10*k,g1:18+20*k,co0:12,co1:12,bf0:12,bf1:12,bc0:16+14*k,bc1:16+14*k,bo0:84+26*z,bo1:84-26*z});
 if(mv==12)return nova({ti:-3+5*k,cx:-14+8*k,lm:7*s,ts:-9*s,cf0:7+10*k,g0:12+21*k,cf1:7+10*k,g1:12+21*k,co0:8,co1:8,bf0:158,bf1:158,bc0:18,bc1:18,bo0:2+30*k,bo1:2+30*k});
 if(mv==13){const a=max(0,s),c=max(0,-s);return nova({ti:7+4*k,cx:-6,lm:15*s,ts:-20*s,tg:-22*s,cg:24*s,cf0:10,g0:14+34*c,cf1:10,g1:14+34*a,co0:8+22*a,co1:8+22*c,bf0:20+46*c,bf1:20+46*a,bc0:46,bc1:46,bo0:22+34*a,bo1:22+34*c})}
 const P={ti:5+4*k,cf0:7+10*k,g0:12+21*k,cf1:7+10*k,g1:12+21*k,co0:7,co1:7,lm:7*s,ts:-12*s,tg:10*s,cg:-10*s,cx:-3+7*k};
 if(mv==2){const a=max(0,s),c=max(0,-s);Object.assign(P,{lm:-4*s,ts:5*s,tg:-16*s,cf0:6+46*a,g0:12+58*a,cf1:6+46*c,g1:12+58*c,bf0:22-34*s,bf1:22+34*s,bc0:80,bc1:80,bo0:17,bo1:17})}
 else if(mv==3)Object.assign(P,{bf0:150,bf1:150,bc0:22+10*k,bc1:22+10*k,bo0:17+15*s,bo1:17-15*s});
 else{Object.assign(P,{bf0:34+16*s,bf1:34-16*s,bc0:76+10*k,bc1:76+10*k,bo0:18,bo1:18});if(mv)Object.assign(P,{bf1:158,bc1:16+16*k,bo1:12-20*s,lm:5*s})}
 return nova(P)}

// Gestos sencers (o.fa): foto, fer-se una selfie amb el braç estirat; abra0 és qui rep l'abraçada forta i abra1 qui la fa; beu, fer un glop; menja, agafar una patata i menjar-se-la; aboca, buidar una garrafa al dipòsit; crida, fer senyals amb el braç; contenta, saltironar; renya1, discutir, i renya0, escoltar amb els braços a la cintura; dona, donar o agafar una cosa amb les dues mans; toca, tocar la guitarra dret
// Els braços de qui toca la guitarra, també mentre camina: 0 rasca les cordes i 1 aguanta el mànec
const guitarra=(p,t)=>{const s=sin(t*4*PI);Object.assign(p,{[Q.bf0]:34+5*s,[Q.bc0]:78+13*s,[Q.bo0]:16,[Q.bg0]:46,[Q.bf1]:38,[Q.bc1]:74,[Q.bo1]:34,[Q.bg1]:4+5*sin(t*PI)});p[Q.cg]+=7*sin(t*PI);p[Q.cx]-=5;return p};
// Gestos del futbol (camp.js). o.ft: per on va el gest, de 0 a 1 · o.cs: cap a quin costat es llança el porter
const xuta=k=>{const a=suau(0,.42,k),b=suau(.42,.62,k),c=suau(.7,1,k);return nova({ti:4+10*b*(1-c),tg:-14*a+26*b-12*c,cf0:6-10*b,g0:16-6*b,cf1:lerp(-38*a,72,b)*(1-c),g1:lerp(78*a,6,b)*(1-c)+6*c,p1:-30*b*(1-c),bf0:40*b-20*a,bo0:34,bf1:-34*b+26*a,bo1:26,bc0:22,bc1:26})};
// Sota l'aigua (busseig.js). L'alçada z és -40 perquè tot el cos, i sobretot el cabell, quedi per sota de la superfície. o.pit: cap amunt o avall · o.nk: de 0 surant quieta a 1 nedant · o.ph: cop d'aletes · o.te: arrossega el cofre amb una mà
const bussa=(t,o)=>{const k=o.nk||0,u=o.ph||0,s=sin(t*1.7),p=nova({caps:lerp(52,86,k)-(o.pit||0)/G,ti:-6,cx:lerp(-30,-46,k),cg:12*sin(t*.5)*(1-k),aire:1,z:-40,bolca:4*sin(u)*k+3*s*(1-k),bf0:lerp(46,20,k)+5*s,bf1:lerp(46,20,k)-5*s,bc0:lerp(52,16,k),bc1:lerp(52,16,k),bo0:lerp(34,12,k),bo1:lerp(34,12,k),bg0:20,bg1:20});for(const i of[0,1]){const c=sin(u+i*PI);p[Q['cf'+i]]=lerp(12,3,k)+lerp(9,21,k)*c;p[Q['g'+i]]=lerp(38,16,k)+lerp(9,17,k)*sin(u+i*PI+1.5);p[Q['p'+i]]=-52+16*sin(u+i*PI+2.4);p[Q['co'+i]]=4}if(o.te){p[Q.bf1]=-24;p[Q.bc1]=10;p[Q.bo1]=26}return p};
const FA={bussa,
 cofre:t=>{const s=sin(t*2.2);return nova({caps:26,ti:16,cx:-4,aire:1,z:-40,cf0:58+5*s,g0:86,p0:-40,cf1:26-5*s,g1:74,p1:-40,co0:8,co1:8,bf0:62+7*sin(t*3),bf1:62-7*sin(t*3),bc0:26,bc1:26,bo0:9,bo1:9})},
 capgira:(t,o)=>{const k=o.ft||0;return nova({caps:-10-150*k,aire:1,z:PEL-2+3*sin(PI*k),ti:14,cx:16,cf0:82-30*k,cf1:78-26*k,g0:62-20*k,g1:58-20*k,p0:-20*k,p1:-20*k,bf0:96,bf1:60,bc0:112,bc1:96,bo0:6,bo1:12,bg0:30,bg1:36})},
 xuta:(t,o)=>xuta(o.ft||0),
 entrada:(t,o)=>{const k=suau(0,.7,o.ft||0);return nova({caps:-58*k,aire:k,z:lerp(PEL,3.1,k),ti:26*k,cx:18*k,cf0:20+58*k,g0:6,p0:18,cf1:10+34*k,g1:30+62*k,co0:4,bf0:-58*k,bf1:-30*k,bo0:30,bo1:44,bc0:20,bc1:30})},
 vola:(t,o)=>{const k=o.ft||0,b=suau(0,.9,k);return nova({caps:88*b,volta:6*b,aire:suau(0,.12,k),z:lerp(PEL,1.55,b*b)+7*sin(PI*lim(k,0,1)),cx:-26*b,cf0:-14,cf1:34,g0:58,g1:40,co0:10,co1:16,bf0:150*b,bf1:128*b,bo0:26,bo1:34,bc0:26,bc1:30})},
 estira:(t,o)=>{const k=o.ft||0,b=suau(0,.75,k),s=o.cs<0?-1:1;return nova({bolca:s*84*b,aire:suau(0,.1,k),z:lerp(PEL,2.2,b*b)+8*sin(PI*lim(k,0,1)),cf0:10+18*b,cf1:6+30*b,g0:22,g1:34*b,co0:10*b,co1:10*b,bf0:60+112*b,bf1:60+112*b,bo0:8,bo1:8,bc0:14,bc1:14})},
 xiula:t=>nova({ti:-3,cx:-4,cf0:5,g0:5,cf1:-4,g1:5,bf0:12,bc0:20,bf1:62,bc1:122,bo1:4,bg1:34}),
 assenyala:t=>nova({ti:5,ts:-4,cf0:14,g0:12,cf1:-8,g1:5,bf0:8,bc0:18,bf1:82+2*sin(t*5),bc1:2,bo1:4}),
 targeta:t=>nova({ti:-3,cx:-4,cf0:5,g0:5,cf1:-4,g1:5,bf0:6,bc0:18,bf1:166+3*sin(t*4),bc1:6,bo1:4}),
 toca:t=>guitarra(nova({ti:-2,ts:3*sin(t*2*PI),cf0:5,g0:6+5*sin(t*2*PI),cf1:-3,g1:6-5*sin(t*2*PI)}),t),aboca:t=>nova({ti:24+1.5*sin(t*5),cx:12,cf0:16,g0:14,cf1:-4,g1:10,bf0:58,bc0:34,bf1:66+3*sin(t*5),bc1:22,bo0:4,bo1:4}),
 renya0:t=>nova({ti:-4,cx:-4,cg:16*sin(t*3.1),cf0:6,g0:4,cf1:-5,g1:5,bf0:-12,bf1:-12,bc0:84,bc1:84,bo0:42,bo1:42,bg0:-30,bg1:-30}),
 renya1:t=>{const s=sin(t*9);return nova({ti:9+3*s,cx:4,cg:6*sin(t*5),cf0:10,g0:10,cf1:-8,g1:6,bf0:42+26*sin(t*6.3),bf1:88+16*s,bc0:48,bc1:26-14*s,bo0:24,bo1:10+8*sin(t*4)})},
 pinta:t=>{const s=sin(t*3.2),z=sin(t*1.7);return nova({ti:2,cx:-6+8*z,cf0:4,g0:5,cf1:-4,g1:5,bf0:10,bc0:22,bf1:92+34*z,bc1:16,bo1:6+20*s,ts:7*s})},
 dona:t=>nova({ti:8,cx:4,cf0:4,g0:6,cf1:-3,g1:5,bf0:52+4*sin(t*4),bc0:34,bf1:52+4*sin(t*4),bc1:34,bo0:2,bo1:2}),
 fuma:t=>{const u=t%5.5,k=suau(.2,1,u)*(1-suau(2,2.8,u)),s=sin(t*1.3);return nova({ti:2-5*k,cx:4-8*k,cg:10*s*(1-k),cf0:3,g0:5,cf1:-3,g1:9,bf0:lerp(14,66,k),bc0:lerp(52,137,k),bo0:lerp(16,4,k),bg0:lerp(0,30,k),bf1:22,bc1:84,bo1:4,bg1:46})},
 // Fuma i, entre calada i calada, crida algú amb l'altre braç
 fumacrida:t=>{const u=t%11,k=suau(5.3,5.9,u)*(1-suau(10.2,10.9,u)),a=FA.fuma(t);if(!k)return a;const s=sin(t*8);return nova({ti:-3,cx:-6,cf0:3,g0:5,cf1:-3,g1:5,bf0:14,bc0:52,bo0:16,bf1:158,bc1:18,bo1:6+20*s,ts:3*s}).map((v,i)=>lerp(a[i],v,k))},
 crida:t=>{const k=t%7<4.2?1:0,s=sin(t*8);return k?nova({ti:-3,cx:-6,cf0:3,g0:5,cf1:-3,g1:5,bf0:8,bc0:14,bf1:158,bc1:18,bo1:6+20*s,ts:3*s}):nova({ti:4,cx:10,cg:20*sin(t*1.7),cf0:3,g0:5,cf1:-3,g1:5,bf0:20,bc0:88,bo0:34,bf1:20,bc1:88,bo1:34})},
 contenta:t=>{const s=sin(t*11),k=abs(s);return nova({ti:-4,cx:-10,cf0:4+16*k,g0:8+34*k,cf1:4+16*k,g1:8+34*k,bf0:150,bf1:150,bc0:22+14*k,bc1:22+14*k,bo0:18,bo1:18})},
 abra0:t=>nova({ti:5,cx:-8,cg:24,cf0:4,g0:38+6*sin(t*5),cf1:-4,g1:56-6*sin(t*5),p0:-34,p1:-34,bf0:98,bf1:92,bo0:4,bo1:6,bc0:58,bc1:62,bg0:58,bg1:58}),
 abra1:t=>nova({ti:-5+2*sin(t*6),cx:8,cg:-22,ts:3*sin(t*3),cf0:14,g0:20,cf1:2,g1:12,co0:7,co1:7,bf0:72,bf1:64,bo0:5,bo1:5,bc0:58,bc1:62,bg0:62,bg1:62}),
 foto:t=>nova({ti:-3,cx:-8+2*sin(t*3),cf0:5,g0:6,cf1:-3,g1:6,bf0:8,bc0:16,bf1:96+2*sin(t*2),bc1:12,bo1:8}),
 // Agafa una patata del bol i se la menja, amb la mà esquerra
 menja:t=>{const g=.5+.5*sin(t*4.8);return nova({ti:4,cx:6-12*g,cf0:4,g0:6,bf1:6,bc1:18,bf0:lerp(70,62,g),bc0:lerp(12,122,g),bg0:26*g,bo0:8})},
 beu:t=>{const g=.5+.5*sin(t*4);return nova({ti:-4,cx:-14-10*g,cf0:4,g0:6,bf0:6,bc0:18,bf1:64+10*g,bc1:112+8*g,bg1:26,bo1:10})}},CAPS=[];

/* ========== 4. Esquelet: de la posta a les matrius ========== */
const I4=()=>[1,0,0,0,0,1,0,0,0,0,1,0],mou=(m,x,y,z)=>{m[3]+=m[0]*x+m[1]*y+m[2]*z;m[7]+=m[4]*x+m[5]*y+m[6]*z;m[11]+=m[8]*x+m[9]*y+m[10]*z;return m};
const gira=(m,a,i,j)=>{if(!a)return m;const c=cos(a),s=sin(a);for(let r=0;r<12;r+=4){const p=m[r+i],q=m[r+j];m[r+i]=p*c+q*s;m[r+j]=q*c-p*s}return m};
// inclina: endavant (z cap a x) · tomba: cap a +y · gir: com l'angle del joc
const inclina=(m,g)=>gira(m,-g*G,0,2),tomba=(m,g)=>gira(m,-g*G,1,2),gir=(m,g)=>gira(m,g*G,0,1),alt=(m,x,y,z)=>m[8]*x+m[9]*y+m[10]*z+m[11];
function esquelet(p,a,vol,mida,out,o0){const v=k=>p[Q[k]],R=gir(I4(),a/G+v('volta'));for(let i=0;i<12;i++)R[i]*=mida;const os=Array(NO);R[3]=R[7]=R[11]=0;
 const base=z=>tomba(inclina(mou(R.slice(),v('dx'),0,z),v('caps')),v('bolca')),fes=B=>{const M=tomba(gir(B,v('gm')),v('lm'));for(const i of[0,1]){const e=i?1:-1;let m=tomba(inclina(mou(M.slice(),0,e*CADERA,MALUC-PEL),-v('cf'+i)),-e*v('co'+i));os[7+i]=mou(m.slice(),0,-e*CADERA,-MALUC);m=inclina(mou(m,0,0,GENOLL-MALUC),v('g'+i));os[9+i]=mou(m.slice(),0,-e*CADERA,-GENOLL);m=inclina(mou(m,0,0,TURMELL-GENOLL),-v('p'+i));os[11+i]=mou(m,0,-e*CADERA,-TURMELL)}return M};
 // Malucs a l'alçada que fa que el peu (o el genoll) més baix toqui a terra
 let M=fes(base(0)),b=1e9;for(const i of[0,1]){const e=i?1.35:-1.35;b=min(b,alt(os[11+i],-.95,e,0),alt(os[11+i],2.45,e,.15),alt(os[9+i],.1,e,GENOLL)-.95*mida)}
 const h=lerp(-b/mida+vol,v('z'),lim(v('aire'),0,1)),dz=h*mida;for(let i=7;i<13;i++)os[i][11]+=dz;M[11]+=dz;os[0]=mou(M.slice(),0,0,-PEL);
 // El tronc es redreça respecte del moviment dels malucs
 const T=gir(tomba(inclina(mou(M,0,0,CINT-PEL),v('ti')),v('ts')),v('tg')-v('gm'));os[1]=mou(T.slice(),0,0,-CINT);const C=inclina(gir(mou(T.slice(),0,0,COLL-CINT),v('cg')),v('cx'));os[2]=mou(C,0,0,-COLL);
 for(const i of[0,1]){const e=i?1:-1,m=gir(tomba(inclina(mou(T.slice(),0,e*ESP[0],ESP[1]-CINT),-v('bf'+i)),-e*v('bo'+i)),-e*v('bg'+i)),f=m=>mou(gira(m,-e*BR,1,2),0,-e*ESP[0],-ESP[1]);os[3+i]=f(m.slice());os[5+i]=f(mou(inclina(mou(m,0,0,-COLZE),-v('bc'+i)),0,0,COLZE))}
 for(let i=0;i<NO;i++)out.set(os[i],o0+i*12)}

/* ========== 5. Cada persona ========== */
// Com és de cos i de roba qui no porta uniforme surt d'un número de 0 a 1 (n)
const aspecte=(n,m,q)=>{const dona=!m&&n<.5;return{cos:m=='prota'?'prota':q.gorra?'gorra':dona?'dona':'home',mida:MIDA*(m=='prota'?.97:.94+(n*7%1)*.1-(dona?.05:0)),pan:rgb(m=='policia'?'#1b2233':m=='sanitari'?'#1d3f73':m=='prota'?'#3c5684':PANTS[floor(n*31)%6]),man:m=='sanitari'||m=='policia'&&0||m=='prota'?7.3:n*13%1<.55?2.7:7.3,baix:!m&&n*17%1<.22?6.1:1.5}};
// --- Multituds que ballen ---
// Cada pas de ball es calcula un sol cop, en 48 postures; cada persona només les gira i les posa al seu lloc. Així n'hi caben centenars
// El mateix pas té quatre versions (va): 1 del revés, com en un mirall, i 2 amb la meitat d'empenta
const PARELL=K.map((k,i)=>/0$/.test(k)?i+1:/1$/.test(k)?i-1:i),REVES=K.map(k=>/^(bolca|volta|gm|lm|ts|tg|cg)$/.test(k)?-1:1),CALMA=nova({cf0:5,g0:9,cf1:3,g1:8,co0:6,co1:6,bf0:14,bf1:14,bc0:34,bc1:34,bo0:12,bo1:12});
const versio=(p,va)=>{if(va&1)p=p.map((_,i)=>p[PARELL[i]]*REVES[i]);if(va&2){const v=p[Q.volta];p=p.map((x,i)=>lerp(x,CALMA[i],.4));p[Q.volta]=v;vol*=.45}return p};
const NP=48,FETS={},MU={home:[],dona:[]};
const passos=(estil,mv,c,va=0)=>{const id=estil+mv+c+va;if(FETS[id])return FETS[id];const f=new Float32Array((NP+1)*NO*12);for(let i=0;i<=NP;i++){const p=versio(ball(estil,mv,i/NP),va);esquelet(p,0,vol,1,f,i*NO*12)}return FETS[id]=f};
// Cadascú balla a la seva manera (demanat): quatre passos seus (rep), cada quantes voltes canvia (dura), del dret o del revés i amb més o menys empenta (va)
// Al punk, cadascú al seu ritme; a la resta, tothom segueix la música, però comença en un temps diferent del compàs i alguns van a mig temps. Les parelles i qui no balla no canvien
function repertori(n,o,estil){const h=k=>{const x=sin(n*917.3+k*78.233)*43758.5;return x-floor(x)},N=NBALL[estil];if(estil=='bar'||estil=='seu'||estil=='llati'&&o.mv==5)return{rep:[o.mv??floor(n*97)%N],dura:1,va:0,r:1,f:(n*53%1-.5)*.07};
 const t=estil=='llati'?5:N,p=estil=='punk',rep=[o.mv??(p&&h(9)<.4?0:floor(h(1)*t))];for(let k=2;rep.length<4&&k<40;k++){const m=floor(h(k)*t);if(!rep.includes(m))rep.push(m)}
 return{rep,dura:2+floor(h(50)*3),va:(h(51)<.5?1:0)+(h(52)<.3?2:0),r:p?.86+h(53)*.3:h(53)<.2?.5:1,f:p?h(54)*24:floor(h(54)*48)*.25+(h(55)-.5)*.09}}
// o: {x,y,a,n: número propi de 0 a 1,roba,pell,cab}
function massa(o,estil){let m=o.massa;if(!m){const n=o.n,A=aspecte(n,'',o),c=new Float32Array(16),C=(i,h,w)=>{const s=typeof h=='string'?rgb(h):h;for(let k=0;k<3;k++)c[i*4+k]=s[k]/255;c[i*4+3]=w};C(0,o.roba,A.man);C(1,A.pan,A.baix);C(2,o.pell,0);C(3,o.cab,A.cos=='dona'?1:0);m=o.massa={A,c,...repertori(n,o,estil)}}
 m.e=estil;MU[m.A.cos].push(o)}
function posaMassa(o,b){const m=o.massa,u=T*TEMPS[m.e]*m.r/4+m.f,v=floor(u),q=(u-v)*NP,i=floor(q),t=q-i,s=m.A.mida,a=o.a+(o.gi||0),c=cos(a)*s,d=sin(a)*s,A=i*NO*12,B=A+NO*12;let F,G=null,w=0;
 {const R=m.rep,L=R.length,k=floor(v/m.dura);F=passos(m.e,R[k%L],m.A.cos,m.va);if(L>1&&v%m.dura==m.dura-1&&u-v>.8){G=passos(m.e,R[(k+1)%L],m.A.cos,m.va);w=suau(.8,1,u-v)}}
 for(let k=0;k<NO*12;k+=12)for(let j=0;j<4;j++){const g=k+j;let x=F[A+g]+(F[B+g]-F[A+g])*t,y=F[A+g+4]+(F[B+g+4]-F[A+g+4])*t,z=F[A+g+8]+(F[B+g+8]-F[A+g+8])*t;if(G){x+=(G[A+g]+(G[B+g]-G[A+g])*t-x)*w;y+=(G[A+g+4]+(G[B+g+4]-G[A+g+4])*t-y)*w;z+=(G[A+g+8]+(G[B+g+8]-G[A+g+8])*t-z)*w}dades[b+g]=c*x-d*y;dades[b+g+4]=d*x+c*y;dades[b+g+8]=z*s}
 b+=NO*12;dades[b]=o.x;dades[b+1]=o.y;dades[b+2]=.1+(o.z||0);dades[b+3]=0;dades.set(m.c,b+4)}

// --- Cabell llarg de la protagonista: blens que pengen del cap i es mouen amb física (Verlet) ---
// Cada ble té NB+1 punts en coordenades del món. Actuen la gravetat, l'aire (creix amb el quadrat de la velocitat), el cap i l'esquena, i l'aigua.
// Angle 0 = clatell; z = alçada del naixement; l = llargada, en unitats del cos
const NB=7,CR=[0,-.1,22.5],BLE=[];for(const[n,A,z,l,w]of[[9,2.15,22.3,9.4,.86],[6,1.45,23.15,9.6,.95]])for(let i=0;i<n;i++){const u=i/(n-1)*2-1,a=u*A,r=z>23?1.12:1.42;BLE.push({a,sx:-cos(a),sy:sin(a),p:[-.18-cos(a)*r,sin(a)*r*.87,z],l:l*(1-.13*abs(u))/NB,w:w*(1-.12*abs(u)),f:i*1.7+z})}
const COST=6,CB={n:0,uni:()=>{},nv:BLE.length*(NB+1)*COST},cbv=new Float32Array(CB.nv*8);
{const t=[];BLE.forEach((_,b)=>{for(let i=0;i<NB;i++)for(let k=0;k<COST;k++){const A=(b*(NB+1)+i)*COST,B=A+COST,q=(k+1)%COST;t.push(A+k,A+q,B+q,A+k,B+q,B+k)}});CB.ni=t.length;CB.va=gl.createVertexArray();CB.b=gl.createBuffer();gl.bindVertexArray(CB.va);gl.bindBuffer(gl.ARRAY_BUFFER,CB.b);gl.bufferData(gl.ARRAY_BUFFER,cbv.byteLength,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(t),gl.STATIC_DRAW);for(const[i,n,o]of[[0,3,0],[1,3,12],[2,2,24]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,o)}gl.bindVertexArray(null)}
const VH=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;uniform vec4 uOn;`;
CB.pG=prog(`${CAP}${VH}${PROJ}out vec3 W,N;out vec2 U;void main(){W=aP+uOn.xyz;N=aN;U=aU;gl_Position=pr(W);}`,`${CAP}${LLUM}uniform vec4 uOn;uniform vec3 uCb;in vec3 W,N;in vec2 U;out vec4 o;
void main(){vec3 n=normalize(N),V=normalize(vec3(uC.xy,900.)-W);float fil=.5+.5*sin(U.x*31.+sin(U.y*9.)*1.2);vec3 a=uCb*mix(.8,1.18,fil)*mix(.85,1.35,U.y)*mix(1.,.55,uOn.w);a*=a;
 float nl=max(dot(n,uSol)*.7+.3,0.),sh=ombra(W+n*1.+vec3(0.,0.,.6));sh*=nuvol(W.xy);float ao=mix(.7,1.,smoothstep(0.,10.,W.z));vec3 H=normalize(V+uSol);float br=pow(max(dot(n,H),0.),mix(18.,46.,uOn.w))*(.5+.5*fil);
 vec3 c=a*(mix(uTer,uCel,n.z*.5+.5)*ao*1.15+uSolC*nl*sh+bany()*(.45+.55*max(n.z,.25)))+(uSolC*sh+uCel*.5)*br*mix(.07,.20,uOn.w);o=vec4(fi(c),1.);}`);
CB.pO=prog(`${CAP}${VH}void main(){vec3 w=aP+uOn.xyz;vec2 q=(gir(w.xy-uSol.xy/uSol.z*w.z)-uOmR.xy)*uOmR.zw;gl_Position=vec4(q*2.,1.-2.*(w.z+60.)/${ZM+60}.,1.);}`,`${CAP}void main(){}`);
const ap=(d,m,x,y,z)=>[d[m]*x+d[m+1]*y+d[m+2]*z+d[m+3],d[m+4]*x+d[m+5]*y+d[m+6]*z+d[m+7],d[m+8]*x+d[m+9]*y+d[m+10]*z+d[m+11]];
// Treu un punt de dins d'un el·lipsoide enganxat a un os (cap o pit)
const fora=(d,m,s2,p,cx,cy,cz,a,b,c)=>{const x=p[0]-d[m+3],y=p[1]-d[m+7],z=p[2]-d[m+11],u=(d[m]*x+d[m+4]*y+d[m+8]*z)/s2-cx,v=(d[m+1]*x+d[m+5]*y+d[m+9]*z)/s2-cy,w=(d[m+2]*x+d[m+6]*y+d[m+10]*z)/s2-cz,k=u*u/a/a+v*v/b/b+w*w/c/c;if(k>=1||k<1e-6)return false;const f=1/sqrt(k)-1,U=u*f,V=v*f,Z=w*f;p[0]+=d[m]*U+d[m+1]*V+d[m+2]*Z;p[1]+=d[m+4]*U+d[m+5]*V+d[m+6]*Z;p[2]+=d[m+8]*U+d[m+9]*V+d[m+10]*Z;return true};
// d: matrius de la persona, b: on comencen. Els punts es guarden al món (x, y) i z damunt del terra
function cabell(o,q,e,d,b){const s=e.mida,s2=s*s,mc=b+24,mp=b+12,moll=o.aig&&(o.aig.f!='cau'||o.aig.t>.36)?1:o.moll>T?min(1,(o.moll-T)/9):0,aig=o.aig&&o.aig.f!='surt',N=NB+1;
 const arrel=BLE.map(l=>{const p=ap(d,mc,...l.p);return[p[0]+o.x,p[1]+o.y,p[2]]});let c=e.cb;if(c&&hypot(o.x-c.x,o.y-c.y)>60)c=null;// canvi de lloc sobtat: el cabell torna a començar
 if(!c){c=e.cb={r:arrel,p:BLE.map((l,j)=>Array.from({length:N},(_,i)=>{const k=ap(d,mc,l.p[0]+l.sx*min(i,1)*.7,l.p[1]+l.sy*min(i,1)*.7,l.p[2]-l.l*i);return[k[0]+o.x,k[1]+o.y,k[2],0,0,0]}))}}
 const passos=dt>0?lim(Math.ceil(dt*100),1,7):0,h=passos?dt/passos:0,VX=dt?(o.x-(c.x??o.x))/dt:0,VY=dt?(o.y-(c.y??o.y))/dt:0;
 for(let n=1;n<=passos;n++){const f=n/passos;
  BLE.forEach((l,j)=>{const P=c.p[j],A=c.r[j],B=arrel[j],L=l.l*s;for(let i=0;i<N;i++){const p=P[i];if(!i){for(let k=0;k<3;k++)p[k]=lerp(A[k],B[k],f);continue}
    const sota=aig&&p[2]<.35,v=hypot(p[3],p[4],p[5]),dr=sota?7:(.3+.0125*v*(1-.5*moll)),g=sota?-30:78*(1+.35*moll),r=v*.5*sin(T*17+l.f*3+i*.9)*(1-.7*moll);// aire, gravetat i una mica de turbulència
    const F=1/(1+dr*h),D=2.4*h;p[3]=p[3]*F-sin(e.a)*r*h;p[4]=p[4]*F+cos(e.a)*r*h;p[5]=(p[5]-g*h)*F;p[3]+=(VX-p[3])*D;p[4]+=(VY-p[4])*D;p[5]-=p[5]*D;
    if(i<3&&!sota){const w=(i==1?150:45)*h*(1-.6*moll),t=ap(d,mc,l.p[0]+l.sx*(.55+.25*i),l.p[1]+l.sy*(.55+.25*i),l.p[2]-l.l*i*.93);p[3]+=(t[0]+o.x-p[0])*w;p[4]+=(t[1]+o.y-p[1])*w;p[5]+=(t[2]-p[2])*w}// el naixement conserva la forma
    p[6]=p[0];p[7]=p[1];p[8]=p[2];p[0]+=p[3]*h;p[1]+=p[4]*h;p[2]+=p[5]*h}
   // Llargada fixa i ble sense plecs, uns quants cops; després, fora del cap i de l'esquena
   const gr=.42-.2*moll,X=lerp(c.x??o.x,o.x,f),Y=lerp(c.y??o.y,o.y,f),te=.3,sura=aig&&arrel[j][2]>-1;
   const junta=(a,b,l,wa,min1)=>{const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],m=hypot(x,y,z)||1;if(min1&&m>=l)return;const q=(m-l)/m,u=wa*q,w=(1-wa)*q;a[0]+=x*u;a[1]+=y*u;a[2]+=z*u;b[0]-=x*w;b[1]-=y*w;b[2]-=z*w};
   for(let k=0;k<5;k++){for(let i=1;i<N;i++)junta(P[i-1],P[i],L,i==1?0:.5);for(let i=2;i<N;i++)junta(P[i-2],P[i],L*1.86,i==2?0:.5,1);
    if(k%2==0)for(let i=1;i<N;i++){const p=P[i];p[0]-=X;p[1]-=Y;const t1=fora(d,mc,s2,p,-.1,0,22.35,1.5+gr,1.27+gr,1.62+gr),t2=fora(d,mp,s2,p,0,0,16.6,1.55+gr,2.55+gr,4.1);p[0]+=X;p[1]+=Y;if(t1||t2)p[9]=1;if(p[2]<te&&(!aig||sura))p[2]=te}}
   for(let i=1;i<N;i++){const p=P[i],k=p[9]?.86:1;p[9]=0;for(let u=0;u<3;u++)p[3+u]=lim((p[u]-p[6+u])/h,-220,220)*k}});
  // Els blens veïns s'arrosseguen: el cabell es mou com una sola melena
  const vis=1-exp(-(14+20*moll)*h);for(const[a,z]of[[0,9],[9,BLE.length]])for(let i=1;i<N;i++)for(let j=a+1;j<z;j++){const p=c.p[j-1][i],r=c.p[j][i];for(let u=3;u<6;u++){const m=(p[u]+r[u])/2;p[u]=lerp(p[u],m,vis);r[u]=lerp(r[u],m,vis)}}}
 c.r=arrel;c.x=o.x;c.y=o.y;
 // La malla: cada ble és una cinta gruixuda que s'aprima cap a la punta
 let k=0;const gx=1-.38*moll;BLE.forEach((l,j)=>{const P=c.p[j];let lx=d[mc]*l.sy+d[mc+1]*-l.sx,ly=d[mc+4]*l.sy+d[mc+5]*-l.sx,lz=d[mc+8]*l.sy+d[mc+9]*-l.sx;for(let i=0;i<N;i++){const a=P[max(0,i-1)],p=P[i],z=P[min(N-1,i+1)];let tx=z[0]-a[0],ty=z[1]-a[1],tz=z[2]-a[2],m=hypot(tx,ty,tz)||1;tx/=m;ty/=m;tz/=m;m=lx*tx+ly*ty+lz*tz;lx-=tx*m;ly-=ty*m;lz-=tz*m;m=hypot(lx,ly,lz)||1;lx/=m;ly/=m;lz/=m;const nx=ty*lz-tz*ly,ny=tz*lx-tx*lz,nz=tx*ly-ty*lx,u=i/NB,w=l.w*s*gx*(u<.12?.75+2*u:1-.82*suau(.45,1.05,u)),g=w*(.55-.1*u);
   for(let v=0;v<COST;v++){const t=v/COST*2*PI,A=cos(t),B=sin(t),q=hypot(A/w,B/g);cbv[k++]=p[0]-o.x+lx*A*w+nx*B*g;cbv[k++]=p[1]-o.y+ly*A*w+ny*B*g;cbv[k++]=p[2]+lz*A*w+nz*B*g;const na=A/w/q,nb=B/g/q;cbv[k++]=lx*na+nx*nb;cbv[k++]=ly*na+ny*nb;cbv[k++]=lz*na+nz*nb;cbv[k++]=l.f+A*.5;cbv[k++]=u}}});
 gl.bindBuffer(gl.ARRAY_BUFFER,CB.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,cbv);CB.n=CB.ni;CB.x=o.x;CB.y=o.y;CB.moll=moll;CB.c=rgb(q.cab).map(v=>v/255)}

const VIU=new WeakMap(),PANTS=['#2c364e','#3a3430','#6a5c48','#24262c','#46587a','#7a6a52'],LL={home:[],dona:[],gorra:[],prota:[]};let T=0,dt=0,nk=0;
// segona: la passada del túnel, dins del mateix fotograma
const nou=(t,segona)=>{if(!segona)dt=lim(t-T,0,.1);T=t;for(const k in LL)LL[k].length=0;for(const k in MU)MU[k].length=0};
// On són les mans, en repòs: la bossa que s'hi porta penja d'aquí
const MA=CANELL+1.6,mans=(b,o)=>[0,1].map(i=>{const e=i?1:-1,m=b+(5+i)*12,y=e*(ESP[0]+BS*MA),z=ESP[1]-BC*MA,f=k=>dades[m+k+1]*y+dades[m+k+2]*z+dades[m+k+3];return[o.x+f(0),o.y+f(4),f(8)]});
// o.balla: {estil: 'punk', 'dub', 'pop' o 'llati',mv} si balla · o.n: número de 0 a 1 que decideix com és (si no, a l'atzar)
// o.fa: gest sencer (FA) · q.cresta: puja() deixa a CAPS on són el cap i les espatlles · q.afro: el mateix, i mon3d.js hi posa el cabell afro (2: rissos castanys) · q.clapa i q.flors: coronilla amb canes i camisa de flors · q.ratlles: samarreta blaugrana · q.gran: vegades més gros · q.guitarra: camina tocant-la · q.tatu: braços i coll tatuats · q.morens: braços més morens que la cara · q.man: on s'acaba la màniga (1,2: sense mànigues) · q.extres: peces de mon3d.js que porta, al cap, al pit o a les mans: {cap:[noms],pit:[noms],ma:[esquerra,dreta]} · q.ram: camina amb la mà esquerra alçada, amb flors
// o: {x,y,a,e,terra,salt,salt0,llit,rob} · q: {roba,pell,cab,gorra,mena:'policia'|'sanitari'|'prota',cura,porta,estira,agafa,bosses: quantes en porta, 0-2}. Amb bosses, puja() retorna on són les mans
function posa(o,q){let e=VIU.get(o);if(!e||T-e.t>.5||hypot(o.x-e.x,o.y-e.y)>90){const n=e?e.n:o.n??nk++*.618%1,m=q.mena;e={...e,cb:null,x:o.x,y:o.y,a:o.a,v:0,ph:n,gir:0,ac:0,vol:0,n,k:n*20,es:'',p:null,p0:null,tb:1,t:T};
  if(!e.cos){Object.assign(e,aspecte(n,m,q));if(q.gran)e.mida*=q.gran}VIU.set(o,e)}
 const d=hypot(o.x-e.x,o.y-e.y),h=dt>0?dt:1/60,cau=o.llit?0:o.e=='terra'||o.terra>0,aig=o.aig,es=o.munta?'munta':o.llit?'llit':aig?aig.f:cau?'terra':o.salt>0?'salt':o.rob&&!o.rob.fora?'rob':q.cura?'cura':o.fa?'fa_'+o.fa:o.balla?'balla'+o.balla.mv:'va';
 if(dt>0){const v0=e.v;e.v+=((es=='va'||es=='neda'?d/h/PAS:0)-e.v)*(1-exp(-11*h));if(e.v<.8)e.v=0;e.ac+=(lim((e.v-v0)/h/260,-1,1)-e.ac)*(1-exp(-7*h));if(es=='va'&&e.v)e.ph=(e.ph+d/(passa(e.v)*.8))%1;
  let g=o.a-e.a;g-=2*PI*Math.round(g/2/PI);const k=g*(1-exp(-(es=='va'?13:20)*h));e.a+=k;e.gir+=(lim(k/h/7*min(1,e.v/60),-1,1)-e.gir)*(1-exp(-8*h))}
 if(es=='munta'){e.a=o.a;e.gir=0}
 e.x=o.x;e.y=o.y;e.t=T;
 if(es!=e.es){if(e.p)e.p0=e.p;e.tb=e.p&&!(es=='llit'||e.es=='llit')?0:1;e.dur=es=='neda'||es=='surt'?.22:es=='terra'?.3:e.es=='terra'?.45:es=='salt'?.1:o.fa?.28:o.balla?.32:.17;e.es=es}
 let p=o.fa&&es=='fa_'+o.fa?FA[o.fa](T,o):o.balla&&es=='balla'+o.balla.mv?ball(o.balla.estil,o.balla.mv,(T*TEMPS[o.balla.estil]/4+(q.mena?0:o.balla.estil=='punk'?e.k%1:(e.k%1-.5)*.05)+1)%1):es=='munta'?munta(o.munta,o.incl):es=='llit'?LLIT:es=='terra'?TERRA:es=='salt'?salta(1-o.salt/o.salt0):es=='cau'?clau(CAU,aig.t/.95):es=='surt'?clau(SURT,aig.t/1.05):es=='neda'?neda(e.br=((e.br||0)+dt*.95*min(1,e.v/22))%1,suau(5,20,e.v),T+e.k):es=='rob'?roba(T):es=='cura'?cura(T+e.k):camina(e,T);if(es!='va')e.vol=es[0]=='b'?vol:0;
 // Asseguda, al patí de vela o en una cadira baixa. Els braços, endavant, tret del que beu o menja
 if(o.seu){p[Q.ti]=-16;for(const i of[0,1]){p[Q['cf'+i]]=80;p[Q['g'+i]]=50;p[Q['p'+i]]=0;if(o.fa==(i?'beu':'menja'))continue;p[Q['bf'+i]]=62;p[Q['bc'+i]]=30;p[Q['bo'+i]]=8}}
 // Cara enlaire, sempre els mateixos graus (o.cara): des de dalt se li veu la cara, i les peces que porta al cap, que només giren amb el cos, hi encaixen
 if(o.cara&&!o.aig)p[Q.cx]=-o.cara-p[Q.ti];
 // Cansat: parat, es doblega amb les mans als genolls i esbufega; caminant, va una mica ajupit
 e.can=(e.can||0)+((o.cansat&&es=='va'?1:0)-(e.can||0))*(1-exp(-5*h));if(es=='va'&&e.can>.01){const A=e.can*(1-min(1,e.v/20)),B=e.can-A,s=sin(T*6);p[Q.ti]+=A*(40+s*4)+B*(12+s*2);p[Q.cx]+=A*-14+B*4;for(const i of[0,1]){p[Q['cf'+i]]+=A*24;p[Q['g'+i]]+=A*30;p[Q['p'+i]]+=A*6;p[Q['bf'+i]]+=A*(64+s*3);p[Q['bc'+i]]+=A*8;p[Q['bo'+i]]+=A*3}}
 if(es=='va'&&q.porta){p[Q.bf0]=p[Q.bf1]=20;p[Q.bc0]=p[Q.bc1]=18;p[Q.bo0]=p[Q.bo1]=10}if(es=='va'&&q.estira){p[Q.bf1]=-36+p[Q.bf1]*.08;p[Q.bc1]=4;p[Q.bo1]=9;p[Q.bg1]=0}if(es=='va'&&q.guitarra)guitarra(p,T);if(q.ram&&(es=='va'||es=='fa_beu')){p[Q.bf0]=34;p[Q.bc0]=62;p[Q.bo0]=14;p[Q.bg0]=0}if(es=='va'&&q.bosses)for(let i=2-q.bosses;i<2;i++){p[Q.bf0+i]*=.3;p[Q.bc0+i]=7;p[Q.bo0+i]=11;p[Q.bg0+i]=0}if(es=='va'&&q.agafa){p[Q.bf1]=78;p[Q.bc1]=14;p[Q.bg1]=0;p[Q.bo1]=6}
 if(e.tb<1){e.tb=min(1,e.tb+dt/e.dur);const k=suau(0,1,e.tb),a=e.p0;p=p.map((v,i)=>lerp(a[i],v,k))}e.p=p;LL[e.cos].push([o,q,e])}
// Omple la textura. Cal cridar-la un cop per fotograma, abans de pintar
const CASCS=[];// cascos de moto, els pinta mon3d.js
function puja(){let M=null;files=0;CAPS.length=0;CB.n=0;for(const L of[LL,MU])for(const k in L)files+=L[k].length;if(!files)return M;if(dades.length<files*FILA*4)dades=new Float32Array(files*FILA*8);let r=0;
 CASCS.length=0;for(const k in LL)for(const[o,q,e]of LL[k]){const b=r++*FILA*4,c=b+NO*12,m=q.mena,C=(i,h,w)=>{const s=typeof h=='string'?rgb(h):h;dades[c+i*4]=s[0]/255;dades[c+i*4+1]=s[1]/255;dades[c+i*4+2]=s[2]/255;dades[c+i*4+3]=w};
  esquelet(e.p,e.a,e.vol,e.mida,dades,b);if(q.bosses)M={p:mans(b,o).slice(2-q.bosses),a:e.a};dades[c]=o.x;dades[c+1]=o.y;dades[c+2]=.1+(q.z||0);if(q.casc){const m=dades,h=b+24,z=COLL+2.2;CASCS.push([o.x+m[h+2]*z+m[h]*.25+m[h+3],o.y+m[h+6]*z+m[h+4]*.25+m[h+7],.1+(q.z||0)+m[h+10]*z+m[h+8]*.25+m[h+11],e.a,q.casc])}dades[c+3]=0;{const w=o.aig&&o.aig.f!='cau'?.62:o.moll>T?lerp(1,.62,min(1,(o.moll-T)/8)):1,D=s=>w<1?(typeof s=='string'?rgb(s):s).map(v=>v*w):s;C(1,D(q.roba),q.man??e.man);C(2,D(q.pan||e.pan),q.baix??e.baix)}if(q.cresta||q.afro||q.clapa||q.ratlles||q.extres){const z=.1+(q.z||0),h=ap(dades,b+24,0,0,23.6),t=ap(dades,b+12,0,0,18);CAPS.push({extres:q.extres,mans:q.extres?.ma&&mans(b,o).map(m=>[m[0],m[1],m[2]+z]),mida:e.mida,afro:q.afro&&e.mida,rissos:q.afro==2,clapa:q.clapa&&e.mida,flors:q.flors,ratlles:q.ratlles&&e.mida,x:o.x+h[0],y:o.y+h[1],z:h[2]+z,X:o.x+t[0],Y:o.y+t[1],Z:t[2]+z,a:e.a+e.p[Q.cg]*G,A:e.a})}C(3,q.pell,m=='policia'?1:m=='sanitari'?2:m=='prota'?3:q.tatu?.3:q.morens?.1:0);C(4,q.gorra||q.cab,k=='gorra'?2:esDona(k)?1:0);if(k=='prota'){cabell(o,q,e,dades,b);CB.z=.1+(q.z||0)}}
 for(const k in MU)for(const o of MU[k])posaMassa(o,r++*FILA*4);
 gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,FILA,files,0,gl.RGBA,gl.FLOAT,dades.subarray(0,files*FILA*4));for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.activeTexture(gl.TEXTURE0);return M}
// Amb el programa (pG o pO) ja triat i els seus uniformes posats
function pinta(p,uni){if(uni)CB.uni=uni;if(!files)return;let b=0;for(const[L,V]of[[LL,lluny?p==pO||lluny>1?OMBRES:MASSA:MALLES],[MU,p==pO?OMBRES:MASSA]])for(const k in L){const n=L[k].length;if(!n)continue;const m=V[k]||MALLES[k];gl.uniform1i(p.uBase,b);gl.bindVertexArray(m.va);gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0,n);b+=n}gl.bindVertexArray(null);if(CB.n){const h=p==pG?CB.pG:CB.pO;gl.useProgram(h.p);CB.uni(h);gl.uniform4f(h.uOn,CB.x,CB.y,CB.z,CB.moll);gl.uniform3f(h.uCb,...CB.c);gl.bindVertexArray(CB.va);gl.drawElements(gl.TRIANGLES,CB.n,gl.UNSIGNED_SHORT,0);gl.bindVertexArray(null)}}
return{lluny:v=>{lluny=v},ossos:()=>dades,CASCS,pG,pO,nou,posa,massa,TEMPS,CAPS,puja,pinta,MALLES,MASSA,VIU};
};
