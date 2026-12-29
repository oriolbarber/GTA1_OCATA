/* Danys que es veuen: cada cop abonyega el costat per on ha entrat i trenca els llums d'aquella banda.
   c.dan són deu punts al voltant del cotxe, de 0 a 1 (vegeu PT); es desa amb el cotxe i se'n va quan el reparen.
   La malla només es torna a fer quan un cop canvia el que es veu: conduir no costa res més. No toca c.hp ni el fum. */
const DANYS=(()=>{
'use strict';
const{min,max,abs,sin,cos,exp,hypot,round,floor,random,PI}=Math,lim=(v,a,b)=>v<a?a:v>b?b:v;
// Llarg (1 = morro) i ample (1 = costat dret): davant esquerra, mig i dreta; costat dret; darrere dreta, mig i esquerra; costat esquerre
const PT=[[1,-.8],[1,0],[1,.8],[.45,1],[-.45,1],[-1,.8],[-1,0],[-1,-.8],[-.45,-1],[.45,-1]];
const N=8,TRENCA=2; // graons que es distingeixen, i a partir de quin es trenca el llum
const graons=d=>d?d.map(v=>round(v*N)):null,clau=d=>d&&d.some(v=>v*N>=.5)?graons(d).join(''):'';
/* Cop a (x,y), en el sistema del cotxe i en unitats del joc, amb la velocitat de xoc v. Torna quins llums s'han trencat ara */
function cop(c,x,y,v){const k=lim((v-35)/175,0,1)*(c.m.ve&&c.m.dany?lim(c.m.dany/.055,.35,1):1);if(!(k>0))return[];
 const u=lim(x/(c.m.L/2),-1,1),w=lim(y/(c.m.W/2),-1,1),a=llums(c.dan),d=c.dan?[...c.dan]:PT.map(()=>0);
 PT.forEach(([p,q],i)=>{d[i]=round(min(1,d[i]+k*exp(-((p-u)**2)/.5-((q-w)**2)/1.5))*100)/100});c.dan=d;const b=llums(d);return b.filter(i=>!a.includes(i))}
// Llums trencats: 0 davant esquerra, 2 davant dreta, 5 darrere dreta, 7 darrere esquerra
const llums=d=>d?[0,2,5,7].filter(i=>round(d[i]*N)>=TRENCA):[],trencat=(d,rere,costat)=>!!d&&round(d[rere?costat>0?5:7:costat>0?2:0]*N)>=TRENCA;

const S=(x,y,z)=>{const v=sin(x*127.1+y*311.7+z*74.7)*43758.5453;return v-floor(v)},puja=t=>t*t*(3-2*t);
/* Quant es mou cada punt de la carrosseria. hl i hw, mig llarg i mig ample; H, alçada; tou, com cedeix. Torna f(x,y,z) => [x,y,z,dany] */
function camp(dan,hl,hw,H,tou=1){const d=graons(dan).map(v=>v/N),e3=(a,b,c,w)=>{const t=lim(w/.8,-1,1);return t<0?b+(a-b)*puja(-t):b+(c-b)*puja(t)},D=min(hw*.6,hl*.26)*tou,u0=max(.3,1-hw*1.5/hl);
 return(x,y,z)=>{const u=x/hl,w=y/hw,h=z/H,rere=u<0,t=lim((abs(u)-u0)/(1-u0),0,1);let nx=x,ny=y,nz=z,s=0;
  if(t>0){const[a,b,c]=rere?[d[7],d[6],d[5]]:[d[0],d[1],d[2]],g=e3(a,b,c,w)*(1-.45*lim((h-.55)/.45,0,1)),q=rere?-1:1;
   if(g>0||a||c){nx-=q*g*D*t**1.4;/* la punta es torça cap al costat bo */ny+=(a-c)*D*.38*t*t*(1-.4*h);
    /* capó o maleter arrugats, i el morro que cau */const p=1-abs(2*t-.95);nz+=(max(0,p)*.55*lim((h-.35)/.25,0,1)-.2*t*t*lim(h/.3,0,1))*g*D;s=max(s,g*min(1,t*1.7))}}
  const l=w>0?[d[3],d[4]]:[d[9],d[8]];if(l[0]||l[1]){const g=(l[0]*exp(-(((u-.42)/.34)**2))+l[1]*exp(-(((u+.42)/.34)**2)))*lim((abs(w)-.35)/.5,0,1)*(h>.55?max(.25,1-(h-.55)*2):1);ny-=Math.sign(w)*g*D*.5;s=max(s,g*.85)}
  if(s>.02){const k=5.2/hw,A=s*D*.17,n=(o)=>sin(x*k*1.3+o)*cos(y*k*1.1+o*2.3)+.6*sin((x-y)*k*2.1+z*k*1.7+o*4);nx+=n(1)*A;ny+=n(2.6)*A*.7;nz+=n(4.1)*A*lim(z/(H*.3),0,1)}
  return[nx,ny,max(.02*hw,nz),s]}}

/* Malla del carrer abonyegada. a: 10 valors per vèrtex (Visor3D.mallaJoc), sense tocar-la. Torna'n una de nova amb dos valors més: la x i la y d'abans, per a les juntes. gruix: més gran, menys cares (mòbil) */
function malla(a,m,dan,gruix=1){const hl=m.L/2,hw=m.W/2,mo=m.ve=='moto'||m.ve=='quad';let H=0;for(let i=2;i<a.length;i+=10)H=max(H,a[i]);const f=camp(dan,hl,hw,H,mo?.3:m.pivot?.35:1),o=[],R0=[],NS=new Map(),T=hw*(m.ve&&!mo?.6:.36)*gruix,vid=max(dan[0],dan[1],dan[2])>=.7,vir=max(dan[5],dan[6],dan[7])>=.7;
 /* On és cada far trencat: al voltant, la planxa queda enfonsada i bruta */
 const FO=[];if(!mo)for(const i of llums(dan)){let x=0,y=0,z=0,n=0;const r=i>2;for(let j=0;j<a.length;j+=10)if(a[j+9]==(r?5:4)&&a[j]<0==r&&a[j+1]*PT[i][1]>hw*.2*abs(PT[i][1])){x+=a[j];y+=a[j+1];z+=a[j+2];n++}if(n)FO.push([x/n,y/n,z/n,lim(dan[i]*1.3,.45,1)])}
 const forat=(x,y,z)=>{let g=0;for(const o of FO)g=max(g,o[3]*lim(1.25-hypot(x-o[0],(y-o[1])*.75,(z-o[2])*.45)/(hw*.46),0,1));return g};
 const tri=(A,B,C,n)=>{/* parteix les vores llargues de la zona tocada, sempre pel mig, perquè les cares veïnes casin */
  if(n<7){const V=[A,B,C];let k=-1,L=A[9]==3&&(vid||vir)?T*.5:T;for(let i=0;i<3;i++){const p=V[i],q=V[(i+1)%3],l=hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);if(l>L+1e-6&&f((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2)[3]>.05){L=l;k=i}}
   if(k>=0){const p=V[k],q=V[(k+1)%3],r=V[(k+2)%3],g=p.map((v,i)=>i>8?v:(v+q[i])/2);tri(p,g,r,n+1);tri(g,q,r,n+1);return}}
  cara(A,B,C)};
 const cara=(A,B,C)=>{const P=[A,B,C],Q=P.map(p=>{const q=f(p[0],p[1],p[2]),g=FO.length?forat(p[0],p[1],p[2]):0;if(g){q[0]-=Math.sign(p[0])*g*hw*.36;q[3]=max(q[3],g*.6)}q[4]=g;return q}),s=(Q[0][3]+Q[1][3]+Q[2][3])/3;if(s<.02&&A[9]<3){for(const p of P)o.push(p[0],p[1],p[2],p[3],p[4],p[5],p[6],p[7],p[8],p[9],p[0],p[1]);return}const cx=(A[0]+B[0]+C[0])/3,cy=(A[1]+B[1]+C[1])/3,cz=(A[2]+B[2]+C[2])/3;let mat=A[9],col=null;
  let n=null;if(s>.04){const p=Q[0],q=Q[1],r=Q[2],a=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],b=[r[0]-p[0],r[1]-p[1],r[2]-p[2]];n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];const l=hypot(...n);if(l<1e-6)n=null;else{const g=n[0]*(A[3]+B[3]+C[3])+n[1]*(A[4]+B[4]+C[4])+n[2]*(A[5]+B[5]+C[5])<0?-1:1;n=n.map(v=>v/l*g)}}
  const h=S(round(cx*9),round(cy*9),round(cz*9));
  if((mat==4||mat==5)&&abs(cy)>hw*.2&&trencat(dan,cx<0,cy)){/* far trencat: forat fosc amb algun tros de vidre */col=h>.78?[.62,.66,.68]:h>.5?[.2,.21,.23]:[.05,.05,.06];mat=1}
  else if(mat==3&&(cx>-hl*.12?vid:vir)&&s+h*.5>.16&&h>.45){col=h>.8?[.56,.62,.66]:h>.62?[.3,.36,.41]:[.17,.21,.25];mat=2}
  else if(mat==0&&s>.3&&h<(s-.2)*.3){col=h<(s-.2)*.12?[.09,.09,.1]:[.42,.43,.45];mat=2}
  const r=n?min(1,s*2.4):0;for(let i=0;i<3;i++){const p=P[i],q=Q[i];
   let c=col||[p[6],p[7],p[8]];if(!col&&mat==0&&q[3]>.12){const k=1-min(.5,q[3]*(.15+.6*S(round(p[0]*7),round(p[1]*7),3)));c=c.map(v=>v*k)}if(!col&&mat<3&&q[4]>.2){const k=1-min(.88,(q[4]-.2)*1.7);c=c.map(v=>v*k)}
   if(r){const k=(round(p[0]*40)+4e3)*6.4e7+(round(p[1]*40)+4e3)*8e3+round(p[2]*40);let m=NS.get(k);if(!m)NS.set(k,m=[0,0,0]);m[0]+=n[0];m[1]+=n[1];m[2]+=n[2];R0.push([o.length,n,m,r])}
   o.push(q[0],q[1],q[2],p[3],p[4],p[5],c[0],c[1],c[2],mat,p[0],p[1])}};
 const curt=(i,j)=>(a[i]-a[j])**2+(a[i+1]-a[j+1])**2+(a[i+2]-a[j+2])**2<=T*T,sa=i=>f(a[i],a[i+1],a[i+2])[3]<.02;
 for(let i=0;i<a.length;i+=30)if(a[i+9]<3&&curt(i,i+10)&&curt(i+10,i+20)&&curt(i+20,i)&&sa(i)&&sa(i+10)&&sa(i+20)&&!(FO.length&&forat(a[i],a[i+1],a[i+2])))for(let j=i;j<i+30;j+=10)o.push(a[j],a[j+1],a[j+2],a[j+3],a[j+4],a[j+5],a[j+6],a[j+7],a[j+8],a[j+9],a[j],a[j+1]);else tri(Array.from(a.subarray(i,i+10)),Array.from(a.subarray(i+10,i+20)),Array.from(a.subarray(i+20,i+30)),0);
 // Planxa rebregada: ni llisa ni a cares planes, a mig camí
 for(const[i,n,m,r]of R0){const l=hypot(...m)||1,q=[0,1,2].map(j=>o[i+3+j]*(1-r)+(n[j]*.4+m[j]/l*.6)*r),e=hypot(...q)||1;for(let j=0;j<3;j++)o[i+3+j]=q[j]/e}
 return o}

/* Trossos de vidre que cauen quan es trenca un llum: hi queden uns segons */
let vid=[];const net=()=>{vid=[]};
function vidres(c,l){const C=cos(c.a),E=sin(c.a);for(const i of l){const x=PT[i][0]*c.m.L*.48,y=PT[i][1]*c.m.W*.45;for(let k=0;k<7;k++){const a=c.a+(i>2?PI:0)+(random()-.5)*2.4,v=20+random()*70;vid.push({x:c.x+C*x-E*y,y:c.y+E*x+C*y,z:(c.zh||0)+4+random()*2,vx:cos(a)*v+c.vx*.35,vy:sin(a)*v+c.vy*.35,vz:20+random()*45,r:random()*6,s:.5+random()*.8,t:0,sub:c.sub||0,c:i>2?[190,32,24]:[206,222,230]})}}if(vid.length>70)vid.splice(0,vid.length-70)}
function pas(dt){if(!vid.length)return;for(const o of vid){o.t+=dt;if(o.z>0||o.vz>0){o.vz-=220*dt;o.z+=o.vz*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.r+=dt*9;if(o.z<=0){o.z=0;o.vz=o.vz<-40?-o.vz*.25:0;o.vx*=.45;o.vy*=.45}}}vid=vid.filter(o=>o.t<9)}
const pinta=(inst,PL,sub,dins)=>{for(const o of vid)if(o.sub==sub&&dins(o,10)){const k=min(1,(9-o.t)/1.5);inst(PL.caixa,o.x,o.y,o.z+.15,o.r,1.7*o.s*k,1*o.s*k,.3,o.c)}};
return{cop,clau,llums,trencat,camp,malla,vidres,pas,pinta,net,N}})();
