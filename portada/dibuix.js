// Portada, icona i logotip de GTO1 Gran Turisme Ocata. Tot es dibuixa aquí, en SVG; genera.cjs ho passa a imatges.
const llavor=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mix=(a,b,t)=>{const p=hex(a),q=hex(b);t=Math.max(0,Math.min(1,t));return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const F=n=>Math.round(n*10)/10,pol=(ps,f,x='')=>`<path d="M${ps.map(p=>F(p[0])+' '+F(p[1])).join('L')}Z" fill="${f}" ${x}/>`;

const DEFS=`<linearGradient id="cel" x2="0" y2="1"><stop offset="0" stop-color="#1a1048"/><stop offset=".3" stop-color="#5a1f86"/><stop offset=".58" stop-color="#d6337f"/><stop offset=".8" stop-color="#ff7650"/><stop offset="1" stop-color="#ffd48a"/></linearGradient>
<linearGradient id="sol" x2="0" y2="1"><stop offset="0" stop-color="#fff6c4"/><stop offset=".55" stop-color="#ffd65c"/><stop offset="1" stop-color="#ff8a4a"/></linearGradient>
<radialGradient id="halo"><stop offset="0" stop-color="#fff0b0" stop-opacity=".95"/><stop offset=".3" stop-color="#ffb45e" stop-opacity=".55"/><stop offset="1" stop-color="#ff6a5a" stop-opacity="0"/></radialGradient>
<linearGradient id="mar" x2="0" y2="1"><stop offset="0" stop-color="#ffb07a"/><stop offset=".12" stop-color="#e8558a"/><stop offset=".5" stop-color="#5c2a8c"/><stop offset="1" stop-color="#1c1450"/></linearGradient>
<linearGradient id="asf" x2="0" y2="1"><stop offset="0" stop-color="#e58a78"/><stop offset=".1" stop-color="#8d4a78"/><stop offset=".4" stop-color="#43285e"/><stop offset="1" stop-color="#1b1233"/></linearGradient>
<radialGradient id="blau"><stop offset="0" stop-color="#d9f3ff"/><stop offset=".18" stop-color="#3fa0ff" stop-opacity=".85"/><stop offset="1" stop-color="#1f5cff" stop-opacity="0"/></radialGradient>
<radialGradient id="groc"><stop offset="0" stop-color="#fffbe0"/><stop offset=".2" stop-color="#ffe49a" stop-opacity=".8"/><stop offset="1" stop-color="#ffcf6a" stop-opacity="0"/></radialGradient>
<radialGradient id="verm"><stop offset="0" stop-color="#ff5a4a" stop-opacity=".8"/><stop offset="1" stop-color="#ff1f4a" stop-opacity="0"/></radialGradient>
<linearGradient id="cx1" x2="0" y2="1"><stop offset="0" stop-color="#8ff5ea"/><stop offset=".16" stop-color="#22cfc6"/><stop offset=".55" stop-color="#0b94a2"/><stop offset="1" stop-color="#075a75"/></linearGradient>
<linearGradient id="cx2" x2="0" y2="1"><stop offset="0" stop-color="#ffe2b8"/><stop offset=".12" stop-color="#3fdcd0"/><stop offset="1" stop-color="#0a8494"/></linearGradient>
<linearGradient id="vid" x2="0" y2="1"><stop offset="0" stop-color="#ffb27a"/><stop offset=".35" stop-color="#b2407f"/><stop offset="1" stop-color="#231546"/></linearGradient>
<linearGradient id="far" x2="0" y2="1"><stop offset="0" stop-color="#ff8a70"/><stop offset=".45" stop-color="#ff2b3d"/><stop offset="1" stop-color="#b8062f"/></linearGradient>
<linearGradient id="lcr" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#fff0d6"/><stop offset="1" stop-color="#ffc79a"/></linearGradient>
<linearGradient id="lso" x2="0" y2="1"><stop offset="0" stop-color="#ffe45c"/><stop offset=".5" stop-color="#ff9a3c"/><stop offset="1" stop-color="#ff2f7e"/></linearGradient>
<linearGradient id="ltu" x2="0" y2="1"><stop offset="0" stop-color="#a8fff2"/><stop offset=".5" stop-color="#26d6cb"/><stop offset="1" stop-color="#0a93a6"/></linearGradient>
<linearGradient id="jaq" x1="0" x2="1" y2=".35"><stop offset="0" stop-color="#ff9a4a"/><stop offset=".35" stop-color="#ff5f2e"/><stop offset="1" stop-color="#c2352f"/></linearGradient>
<linearGradient id="jaq2" x1="0" x2="1"><stop offset="0" stop-color="#ff7a38"/><stop offset="1" stop-color="#a82a38"/></linearGradient>
<linearGradient id="pell" x1="0" x2="1" y2=".25"><stop offset="0" stop-color="#ffc79a"/><stop offset=".5" stop-color="#e9a27e"/><stop offset="1" stop-color="#b96a68"/></linearGradient>
<linearGradient id="cab" x1="0" x2="1" y2=".5"><stop offset="0" stop-color="#7a3a26"/><stop offset=".4" stop-color="#4a2220"/><stop offset="1" stop-color="#2a1322"/></linearGradient>
<linearGradient id="tex" x1="0" x2="1"><stop offset="0" stop-color="#5a78b8"/><stop offset=".6" stop-color="#34498a"/><stop offset="1" stop-color="#231f56"/></linearGradient>
<linearGradient id="ull" x2="0" y2="1"><stop offset="0" stop-color="#2a1150"/><stop offset=".45" stop-color="#d6337f"/><stop offset=".75" stop-color="#ff9a4a"/><stop offset="1" stop-color="#ffe08a"/></linearGradient>
<filter id="b4" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter><filter id="b14" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>`;

// Cotxe vist del darrere: 200 d'ample, terra a y=0. Model inventat
function cotxe(){
 const m=s=>`<g>${s}</g><g transform="scale(-1 1)">${s}</g>`;
 return `<ellipse cx="0" cy="1" rx="112" ry="9" fill="#0a0620" opacity=".75" filter="url(#b4)"/>
 ${m(`<path d="M60-36H97Q101-20 97-3Q95 2 90 2H67Q61 2 60-4Z" fill="#0d0a1c"/><path d="M64-8h32M64-15h33M64-22h33" stroke="#2b2447" stroke-width="1.500"/>`)}
 <path d="M-44-123Q0-131 44-123Q58-108 72-85H-72Q-58-108-44-123Z" fill="url(#cx2)"/>
 <path d="M-41-118Q0-125 41-118Q51-106 60-88H-60Q-51-106-41-118Z" fill="url(#vid)"/>
 <path d="M-30-120Q-12-123-4-123L-26-88H-46Z" fill="#fff" opacity=".16"/>
 <path d="M-20-88Q-19-101-12-101H-9Q-3-101-2-88ZM12-88Q13-101 19-101H22Q28-101 29-88Z" fill="#160c33" opacity=".8"/>
 <path d="M-42-122Q0-129.500 42-122" fill="none" stroke="#fff1cf" stroke-width="2" stroke-linecap="round"/>
 ${m(`<path d="M70-95Q74-101 84-100Q90-98 88-90L74-87Z" fill="#0b94a2"/><path d="M72-96Q77-101 86-99" stroke="#ffe2b8" stroke-width="1.600" fill="none"/>`)}
 <path d="M-76-87Q0-93 76-87Q95-84 101-62Q105-44 101-30Q99-21 92-19H-92Q-99-21-101-30Q-105-44-101-62Q-95-84-76-87Z" fill="url(#cx1)"/>
 <path d="M-76-86.500Q0-92.500 76-86.500Q92-84 99-67" fill="none" stroke="#fff1cf" stroke-width="1.800" stroke-linecap="round"/><path d="M-76-86.500Q-92-84-99-67" fill="none" stroke="#fff1cf" stroke-width="1.800" stroke-linecap="round"/>
 ${m(`<path d="M62-101H70L74-86H64Z" fill="#075a75"/>`)}
 <path d="M-92-107Q0-113 92-107L94-99Q0-105-94-99Z" fill="url(#cx2)"/><path d="M-94-99Q0-105 94-99L93-97Q0-102.500-93-97Z" fill="#053e57"/>
 <path d="M-93-73Q0-78 93-73Q97-64 97-55H-97Q-97-64-93-73Z" fill="#140a2c"/>
 ${m(`<path d="M34-73.500Q66-73 90-70.500Q94-63 94-57.500H34Z" fill="url(#far)"/><path d="M52-73v16M71-72v15" stroke="#140a2c" stroke-width="1.800"/><path d="M36-71Q66-70.500 88-68.500" stroke="#ffd0b8" stroke-width="1.500" fill="none" opacity=".85"/>`)}
 <path d="M-26-69H26V-66H-26ZM-26-63.500H26V-60.500H-26Z" fill="#ff2b3d" opacity=".55"/>
 <path d="M-101-48Q0-52 101-48" stroke="#054a63" stroke-width="1.400" fill="none"/>
 <rect x="-29" y="-50" width="58" height="15" rx="2.500" fill="#f7f6ef" stroke="#111021" stroke-width="1.500"/><path d="M-28-49h7v13h-7z" fill="#1550b8"/>
 <path d="M-14-94.500Q0-96 14-94.500L13-92.500Q0-94-13-92.500Z" fill="#ff4a4a"/><path d="M-40-116L-50-92M-30-119L-36-91" stroke="#ffe2b8" stroke-width=".7" opacity=".5"/>
 <path d="M-84-83Q0-89 84-83" stroke="#dffcf6" stroke-width="1" fill="none" opacity=".6"/><path d="M-58-87L-64-74M58-87L64-74" stroke="#054a63" stroke-width="1"/><path d="M-98-40Q0-44 98-40" stroke="#5fe3da" stroke-width="1" fill="none" opacity=".55"/>
 <path d="M-90-33h16v4h-15zM90-33h-16v4h15z" fill="#ff7a3a"/>
 <text x="4" y="-38" font-family="B8" font-size="14.500" text-anchor="middle" fill="#16122b" textLength="44" lengthAdjust="spacingAndGlyphs">OCATA 1</text>
 <path d="M-84-31H84L76-15Q0-11-76-15Z" fill="#120b26"/>${m(`<path d="M12-30v15M27-30v15M42-30v14" stroke="#322a52" stroke-width="2"/><circle cx="59" cy="-20" r="6.500" fill="#d9c6cf"/><circle cx="59" cy="-20" r="4.300" fill="#0a0618"/>`)}
 ${m(`<ellipse cx="66" cy="-65" rx="60" ry="30" fill="url(#verm)" opacity=".6"/>`)}`}

// Palmera: base a (0,0), alçada 100
function palmera(r,cos,llum){
 const inc=(r()-.5)*16;let s=`<path d="M-3 0Q${F(inc*.2-2)} -50 ${F(inc-1.6)} -100L${F(inc+1.6)} -100Q${F(inc*.2+2.500)} -50 3.500 0Z" fill="${cos}"/><path d="M-2.400 0Q${F(inc*.2-1.600)} -50 ${F(inc-1.300)} -100" stroke="${llum}" stroke-width=".7" fill="none" opacity=".8"/>`;
 const N=15;for(let i=0;i<N;i++){const a=-Math.PI*(1.16*(i+.5)/N-.08)+(r()-.5)*.14,L=33+r()*9,ex=Math.cos(a)*L,ey=Math.sin(a)*L*.8+9+Math.abs(Math.cos(a))*13,mx=Math.cos(a)*L*.55,my=Math.sin(a)*L*.95-4;let d='';
  const q=t=>[2*(1-t)*t*mx+t*t*ex,2*(1-t)*t*my+t*t*ey];
  for(let k=1;k<=15;k++){const t=k/15,p=q(t),b=q(t-.07),l=(1-Math.abs(t-.45)*1.100)*10.500,dx=p[0]-b[0],dy=p[1]-b[1],n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n;
   for(const c of[1,-1]){const vx=ux*.62-uy*c*.7,vy=uy*.62+ux*c*.7+.32;d+=`M${F(b[0])} ${F(b[1])}L${F(p[0]+vx*l)} ${F(p[1]+vy*l)}L${F(p[0])} ${F(p[1])}Z`}}
  s+=`<g transform="translate(${F(inc)} -100)"><path d="${d}" fill="${i%4==1?mix(cos,llum,.28):cos}"/><path d="M0 0Q${F(mx)} ${F(my)} ${F(ex)} ${F(ey)}" stroke="${llum}" stroke-width=".55" fill="none" opacity=".75"/></g>`}
 return s}

function escena(o){
 const{W,H,vx,hy,f,ch,zc,xc}=o,r=llavor(o.s||7),P=(x,y,z)=>[vx+f*(x-xc)/z,hy+f*(ch-y)/z],BOIRA='#ff9a78';let s='';
 const boira=(c,z)=>mix(c,BOIRA,1-Math.exp(-z/150));
 s+=`<rect width="${W}" height="${hy+2}" fill="url(#cel)"/>`;
 // Estels i núvols
 for(let i=0;i<70;i++)s+=`<circle cx="${F(r()*W)}" cy="${F(r()*hy*.38)}" r="${F(.8+r()*1.600)}" fill="#fff" opacity="${F(.2+r()*.6)}"/>`;
 const sx=vx-f*.055,sr=f*.1,sy=hy-sr*.62;
 s+=`<circle cx="${sx}" cy="${sy}" r="${sr*5}" fill="url(#halo)"/><circle cx="${sx}" cy="${sy}" r="${sr}" fill="url(#sol)"/>`;
 for(let i=0;i<20;i++){const t=r(),y=hy*(.3+t*.62),x=r()*W,w=W*(.16+r()*.36)+120,h=5+(1-t)*22,c=mix('#7b2c94','#ffb27a',t*1.100);let d=`M${F(x-w/2)} ${F(y)}`;const n=9;for(let k=1;k<=n;k++){const u=k/n,e=Math.sin(u*Math.PI);d+=`Q${F(x-w/2+w*(u-.5/n))} ${F(y-h*e*(1+r()))} ${F(x-w/2+w*u)} ${F(y-h*e*.35)}`}
  s+=`<path d="${d}Q${F(x)} ${F(y+h*.5)} ${F(x-w/2)} ${F(y)}Z" fill="${c}" opacity="${F(.4+r()*.3)}"/><path d="M${F(x-w*.4)} ${F(y+1)}Q${F(x)} ${F(y+h*.34)} ${F(x+w*.4)} ${F(y+1)}" stroke="#ffd9a0" stroke-width="2" fill="none" opacity="${F(.2+t*.5)}"/>`}
 // Mar amb reflexos
 s+=`<rect y="${hy}" width="${W}" height="${H-hy}" fill="url(#mar)"/>`;
 for(let i=0;i<230;i++){const u=r()**1.700,y=hy+3+u*(H-hy)*.6,sp=sr*(.5+u*2.600),x=sx+(r()+r()-1)*sp,w=8+u*110*r()+8;s+=`<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(w)}" ry="${F(1+u*4)}" fill="${tr(r,['#fff0b8','#ffd27a','#ff9a6a'])}" opacity="${F(.35+r()*.5)}"/>`}
 for(let i=0;i<120;i++){const u=r()**1.500,y=hy+4+u*(H-hy)*.6;s+=`<ellipse cx="${F(r()*vx)}" cy="${F(y)}" rx="${F(10+u*90*r())}" ry="${F(.8+u*2.500)}" fill="${r()<.5?'#ff8fa0':'#2b1a66'}" opacity=".35"/>`}
 // Costa llunyana: serra i ciutat
 const cg=f*.01;let d=`M${F(sx-f*.03)} ${hy+1}`;for(let i=0;i<=30;i++){const u=i/30;d+=`L${F(sx-f*.03+u*(W-sx+f*.1))} ${F(hy-cg*(u*9+Math.sin(u*9)*1.200+Math.sin(u*23)*.5))}`}s+=`<path d="${d}V${hy+1}Z" fill="#c2487f"/>`;
 for(let i=0;i<34;i++){const x=sx+f*(.005+i*.0065),h=cg*(.4+r()*1.300)+(i==7||i==9?cg*2.200:0);s+=`<rect x="${F(x)}" y="${F(hy-h)}" width="${F(f*.0055)}" height="${F(h+1)}" fill="#a83a7c"/>`}
 // Veles
 for(const[x,k]of[[-.17,1],[-.25,1.500],[-.125,.7]]){const X=vx+f*x,h=f*.032*k;s+=`<path d="M${F(X)} ${F(hy+h*.12)}V${F(hy-h)}L${F(X+h*.5)} ${F(hy)}ZM${F(X-h*.06)} ${F(hy)}V${F(hy-h*.8)}L${F(X-h*.34)} ${F(hy)}Z" fill="#fff0d8"/><path d="M${F(X-h*.45)} ${F(hy+h*.05)}H${F(X+h*.55)}L${F(X+h*.4)} ${F(hy+h*.2)}H${F(X-h*.33)}Z" fill="#4a1c62"/>`}
 // Turó amb el poble
 d=`M${F(P(9,0,400)[0])} ${hy+4}`;for(let i=0;i<=14;i++){const u=i/14;d+=`L${F(P(12+u*230,0,400)[0])} ${F(hy-f*(.012+.15*u**.8+.006*Math.sin(u*14)))}`}s+=`<path d="${d}V${hy+30}Z" fill="#a43c78"/>`;
 // Platja, via, passeig, calçada
 const banda=(a,b,c,y=0)=>pol([P(a,y,900),P(b,y,900),P(b,y,zf),P(a,y,zf)],c),zf=Math.min(zc*.6,f*ch/(H-hy)*.98);
 s+=banda(-34,60,'#c9767e');s+=pol([P(-34,0,900),P(-33,0,900),P(-33,0,zf),P(-34.500,0,zf)],'#ffe9d0','opacity=".8"');
 s+=banda(-17,-11,'#6d3a62');for(const x of[-15.500,-13])s+=banda(x-.06,x+.06,'#ffc79a');
 s+=banda(-10.500,-6.200,'#b86a86');s+=banda(-6.200,60,'#7a4470');s+=banda(3.300,60,'#b0688a');s+=banda(-6.200,3.200,'url(#asf)');
 s+=banda(-5.950,-5.800,'#ffe0c4');s+=banda(2.750,2.900,'#ffe0c4');for(let z=zc*.7;z<260;z+=6)s+=pol([P(-1.930,0,z),P(-1.780,0,z),P(-1.780,0,z+2.600),P(-1.930,0,z+2.600)],mix('#fff0dc',BOIRA,z/300));
 // Cases del darrere, turó amunt
 const caixa=(x,z,w,p,h,c,y0=0,det=1)=>{const A=boira(mix(c,'#4b1f6e',.55),z),B=boira(mix(c,'#ffb27a',.35),z);let q='';
  q+=pol([P(x,y0,z),P(x,y0+h,z),P(x,y0+h,z+p),P(x,y0,z+p)],B);q+=pol([P(x,y0,z),P(x+w,y0,z),P(x+w,y0+h,z),P(x,y0+h,z)],A);
  q+=pol([P(x-.25,y0+h,z-.2),P(x+w,y0+h,z-.2),P(x+w,y0+h+.35,z-.2),P(x-.25,y0+h+.35,z-.2)],boira('#ffc49a',z))+pol([P(x-.25,y0+h,z-.2),P(x-.25,y0+h+.35,z-.2),P(x-.25,y0+h+.35,z+p),P(x-.25,y0+h,z+p)],boira('#ffe0b8',z));
  if(det){const pis=Math.floor(h/3);for(let k=0;k<pis;k++){const y=y0+k*3+.9;
    for(let i=0;i<Math.floor(p/3);i++){const zz=z+1+i*3,on=r()<.45;if(k==0&&y0==0){q+=pol([P(x-.02,0,zz),P(x-.02,2.500,zz),P(x-.02,2.500,zz+1.900),P(x-.02,0,zz+1.900)],on?boira('#ffe08a',z*.5):boira('#5a2a6a',z));continue}
     q+=pol([P(x-.02,y,zz),P(x-.02,y+1.500,zz),P(x-.02,y+1.500,zz+1.200),P(x-.02,y,zz+1.200)],on?boira('#ffe08a',z*.4):boira('#69306f',z));if(k&&i%2==0)q+=pol([P(x-.7,y-.1,zz-.3),P(x-.7,y+.6,zz-.3),P(x-.7,y+.6,zz+1.700),P(x-.7,y-.1,zz+1.700)],boira('#8a3f7c',z))}
    for(let i=0;i<Math.floor(w/2.800);i++){const xx=x+.9+i*2.800;q+=pol([P(xx,y,z),P(xx+1.200,y,z),P(xx+1.200,y+1.500,z),P(xx,y+1.500,z)],r()<.5?boira('#ffd98a',z*.4):boira('#3a1a58',z))}}}
  return q};
 const PAL=['#ffe6cf','#ffc6a8','#ff9f9a','#ffd98c','#f3b6cf','#fff1e2','#ef8f78'];
 const fila=[];for(let i=0;i<95;i++){const z=90+r()*250,x=24+r()*150;fila.push([x,z,7+r()*5,8,5+r()*5,tr(r,PAL),(x-14)*.24*(z/400+.35)])}fila.sort((a,b)=>b[1]-a[1]);for(const[x,z,w,p,h,c,y]of fila){s+=caixa(x,z,w,p,h,c,y,1);if(r()<.35){const q=P(x-2,y,z);s+=`<circle cx="${F(q[0])}" cy="${F(q[1]-f*2/z)}" r="${F(f*3/z)}" fill="${boira('#4a2a62',z)}"/>`}}
 // Primera línia
 let z=230;const cs=[];while(z>o.zcasa){const p=9+r()*6;z-=p+(r()<.2?4:0);cs.push([z,p])}
 let camp=false;const campanar=()=>{camp=true;{const z=86,x=9.500,y=0;s+=caixa(x+5,z+1,12,14,12,'#ffd9b8',y,0)+caixa(x,z,5,5,21,'#ffe6cf',y,0);s+=pol([P(x+1.500,y+15,z-.1),P(x+3.500,y+15,z-.1),P(x+3.500,y+19,z-.1),P(x+1.500,y+19,z-.1)],boira('#3a1a58',z));s+=pol([P(x-.5,y+21,z),P(x+5.500,y+21,z),P(x+2.500,y+28,z)],boira('#8a3f7c',z))+pol([P(x+2.350,y+28,z),P(x+2.650,y+28,z),P(x+2.650,y+31,z),P(x+2.350,y+31,z)],'#5a2a6a')}};
 for(const[zz,p]of cs){if(!camp&&zz<86)campanar();if(zz>64&&zz<100)continue;s+=caixa(6.500+r()*.4,zz,13,p-.3,6+(zz>28&&zz<86?0:Math.floor(r()*3)*3)+r(),tr(r,PAL))}
 // Festival a la platja
 if(o.fest){const[x,z,k,llum]=o.fest,b=P(x,0,z);s+=`<g transform="translate(${F(b[0])} ${F(b[1])}) scale(${F(f/z*k)/100})">${festival(r,llum)}</g>`}
 // Tren de la costa
 {const x=-13.200,z0=o.tren||62,z1=z0-.1;for(let k=3;k>=0;k--){const za=z0+k*21,zb=za+20;s+=pol([P(x,.9,za),P(x,3.900,za),P(x,3.900,zb),P(x,.9,zb)],boira('#fff0e4',za))+pol([P(x+.02,1.200,za),P(x+.02,1.700,za),P(x+.02,1.700,zb),P(x+.02,1.200,zb)],boira('#e23a5a',za));for(let i=0;i<7;i++)s+=pol([P(x+.03,2.300,za+1.500+i*2.600),P(x+.03,3.300,za+1.500+i*2.600),P(x+.03,3.300,za+3.200+i*2.600),P(x+.03,2.300,za+3.200+i*2.600)],'#ffe08a')}
  s+=pol([P(x-2.900,.9,z0),P(x,.9,z0),P(x,3.500,z0),P(x-.4,3.950,z0),P(x-2.500,3.950,z0),P(x-2.900,3.500,z0)],'#a8437c')+pol([P(x-2.500,2.200,z1),P(x-.4,2.200,z1),P(x-.4,3.400,z1),P(x-2.500,3.400,z1)],'#ffe08a')}
 // Barana, fanals i palmeres
 s+=pol([P(-10.500,1,300),P(-10.500,1.120,300),P(-10.500,1.120,zf),P(-10.500,1,zf)],'#ffe0c4');for(let z=200;z>5;z-=2.500)s+=pol([P(-10.550,0,z),P(-10.450,0,z),P(-10.450,1.100,z),P(-10.550,1.100,z)],boira('#d79ab0',z));
 const co=[];for(let z=190;z>o.zpal;z-=13)co.push([-8,z,1]);for(let z=183;z>o.zpal+6;z-=26)co.push([-6.700,z,0]);for(let z=176;z>o.zpal+8;z-=26)co.push([4.300,z,0]);for(const q of o.pal||[])co.push([q[0],q[1],1,q[2]]);co.sort((a,b)=>b[1]-a[1]);
 for(const[x,z,p,al]of co){const b=P(x,0,z),e=f/z;if(p){const h=(al||8.500+r()*2.500)*e/100;s+=`<g transform="translate(${F(b[0])} ${F(b[1])}) scale(${(h*(r()<.5?-1:1)).toFixed(3)} ${h.toFixed(3)})">${palmera(r,boira('#32134f',z),boira('#ff9a6a',z*.5))}</g>`}
  else{const D=x<0?1:-1;s+=`<path d="M${F(b[0])} ${F(b[1])}V${F(b[1]-7*e)}q0 ${F(-.8*e)} ${F(D*1.600*e)} ${F(-.7*e)}" fill="none" stroke="${boira('#3a1a58',z)}" stroke-width="${F(.13*e)}"/><circle cx="${F(b[0]+D*1.600*e)}" cy="${F(b[1]-7.600*e)}" r="${F(1.300*e)}" fill="url(#groc)"/>`}}
 // Policia que ve de cara
 {const z=o.zpoli,b=P(-3.900,0,z),e=f/z*.95/100;s+=`<g transform="translate(${F(b[0])} ${F(b[1])}) scale(${e.toFixed(3)})"><ellipse rx="112" ry="9" fill="#0a0620" opacity=".6"/><path d="M-94-30h30v32h-30zM64-30h30v32h-30z" fill="#0d0a1c"/><path d="M-60-128Q0-136 60-128L80-84H-80Z" fill="#dfe3f2"/><path d="M-54-121Q0-128 54-121L69-86H-69Z" fill="#3a1f5c"/><path d="M-84-86H84Q100-78 100-52V-18H-100V-52Q-100-78-84-86Z" fill="#cdd2ea"/><path d="M-86-84Q0-92 86-84L92-66H-92Z" fill="#1c49a8"/><path d="M-44-50H44V-28H-44Z" fill="#17102e"/><rect x="-46" y="-140" width="92" height="12" rx="5" fill="#2a63ff"/></g><circle cx="${F(b[0]-74*e)}" cy="${F(b[1]-52*e)}" r="${F(80*e)}" fill="url(#groc)"/><circle cx="${F(b[0]+74*e)}" cy="${F(b[1]-52*e)}" r="${F(80*e)}" fill="url(#groc)"/><circle cx="${F(b[0]-36*e)}" cy="${F(b[1]-134*e)}" r="${F(120*e)}" fill="url(#blau)"/><circle cx="${F(b[0]+36*e)}" cy="${F(b[1]-134*e)}" r="${F(70*e)}" fill="url(#blau)"/>`}
 // Helicòpter
 {const[x,y,e]=o.heli;s+=`<g transform="translate(${x} ${y}) scale(${e})"><path d="M-10 14L-190 420H-20Z" fill="#fff3c4" opacity=".17"/><path d="M-46-2Q-44-24-14-26H18Q34-24 40-14L112-20L120-38H128L126-6L44 6Q34 18 8 19H-24Q-44 16-46-2Z" fill="#241046"/><path d="M-42-4Q-38-20-16-21V-4Z" fill="#ff9a7a"/><path d="M-2-26V-36M-88-37H84M-30 28H34M-18 18L-22 28M18 18L22 28" stroke="#241046" stroke-width="4" stroke-linecap="round"/><circle cx="122" cy="-26" r="15" fill="none" stroke="#241046" stroke-width="2"/><circle cx="4" cy="22" r="26" fill="url(#blau)"/></g>`}
 // Cotxe protagonista
 {const b=P(o.xcot||0,0,zc),e=f/zc*.98/100;
  s+=`<ellipse cx="${F(b[0]-68*e)}" cy="${F(b[1]+16*e)}" rx="${F(52*e)}" ry="${F(16*e)}" fill="url(#verm)"/><ellipse cx="${F(b[0]+68*e)}" cy="${F(b[1]+16*e)}" rx="${F(52*e)}" ry="${F(16*e)}" fill="url(#verm)"/><g transform="translate(${F(b[0])} ${F(b[1])}) scale(${e.toFixed(3)})">${cotxe()}</g>`}
 // La protagonista, en primer pla
 if(o.noia){const[x,y,e]=o.noia;s+=`<ellipse cx="${x}" cy="${y+90*e}" rx="${200*e}" ry="${330*e}" fill="url(#halo)" opacity=".28"/><g transform="translate(${x} ${y}) scale(${e})">${noia()}</g>`}
 // Llum blava dels que et persegueixen
 s+=`<ellipse cx="${-W*.08}" cy="${H*1.06}" rx="${W*.36}" ry="${H*.2}" fill="url(#blau)" opacity=".42"/><ellipse cx="${W*1.07}" cy="${H*1.06}" rx="${W*.3}" ry="${H*.16}" fill="url(#blau)" opacity=".3"/>`;
 return s}
const tr=(r,a)=>a[Math.floor(r()*a.length)];

// La protagonista, de mig cos. Barbeta a (0,0), cap de 120 d'alt, vent del mar cap a la dreta
function noia(){
 const l=(d,c,w,o=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`,p=(d,f,o=1)=>`<path d="${d}" fill="${f}" opacity="${o}"/>`;
 let s='';
 // Cabell de darrere, que vola
 s+=p('M-6-124C32-130 58-106 62-72C70-44 96-34 128-40C160-46 186-34 214-46C200-22 182-12 164-10C190-4 206 6 236 2C214 22 186 26 164 20C182 32 196 46 220 50C190 64 158 58 138 44C146 62 152 78 170 92C138 92 108 74 92 52C84 66 82 82 88 104C62 88 48 60 44 34L-30 30C-34 50-44 68-62 80C-60 62-62 44-58 24C-62 0-58-24-52-46C-54-92-38-120-6-124Z','url(#cab)');
 for(const d of['M40-92C62-60 76-28 118-22C152-18 176-26 200-38','M46-70C66-32 92-6 134 2C166 8 196 10 220 6','M46-50C62-14 84 18 124 34C152 46 180 52 204 52','M42-30C56 6 74 40 104 62C124 76 142 84 156 88'])s+=l(d,'#8a4630',2.600,.75)+l(d,'#1c0c1e',1.400,.6).replace('d="','transform="translate(3 7)" d="');
 s+=l('M62-72C70-44 96-34 128-40C160-46 186-34 212-46','#ff9a5a',2.200,.9);
 // Cames
 s+=p('M-68 268C-84 340-86 440-76 640H-6L6 380L22 640H96C104 480 98 350 80 268Z','url(#tex)');
  s+=l('M6 306V382','#1d1a4c',3)+l('M-22 300Q-40 318-66 316M34 300Q56 318 84 314','#1d1a4c',2.500)+l('M-70 330C-78 420-76 520-70 640','#ffb27a',4,.85)+l('M-54 330C-60 420-58 520-52 640M78 330C86 420 86 520 82 640','#c99a6a',1.500,.6)+p('M10 384C20 440 24 540 22 640H60C56 540 40 440 10 384Z','#1d1a4c',.35);
 // Samarreta i coll
 s+=p('M-40 36L46 34L62 292H-54Z','#fbeee6')+p('M22 80C34 60 42 48 46 34L62 292H28C36 220 38 140 22 80Z','#c98aa6',.6)+l('M-28 118Q-6 128 16 120M-26 232Q-4 226 18 238M-30 262Q-10 254 10 262','#d9a6b8',1.600,.8);
 s+=p('M-17-22C-16 4-18 20-40 36C-28 62 0 72 14 70C34 66 46 50 50 34C34 24 27 6 28-24Z','url(#pell)')+p('M-16-6C-4 6 16 0 28-20L30 8C16 26-6 22-17 8Z','#9c4a5a',.65)+l('M-34 40C-14 48-6 54 2 60M42 38C30 44 20 50 12 58','#b3626a',2,.7);
 s+=l('M-24 45C-14 70 4 82 12 84C24 78 34 62 40 44','#ffe08a',1.800)+`<circle cx="12" cy="88" r="5" fill="#ffd65c"/>`;
 // Jaqueta: cos, mànigues i coll
 s+=p('M-46 30C-72 40-92 50-98 72C-100 150-86 230-78 296C-60 304-44 302-32 298C-30 210-26 120-34 60Z','url(#jaq)');
 s+=p('M52 28C80 36 104 46 112 70C116 150 102 230 92 298C74 304 58 302 46 298C52 210 52 120 44 60Z','url(#jaq2)');
 s+=p('M-92 56C-116 66-126 100-130 140C-136 176-140 198-130 216C-116 238-92 254-70 268L-56 240C-72 226-86 212-92 196C-86 160-82 110-80 76Z','url(#jaq)');
 s+=p('M104 54C128 64 138 98 142 138C150 176 154 196 144 216C130 238 106 254 84 268L70 240C86 226 98 212 104 196C98 160 94 110 92 76Z','url(#jaq2)');
 s+=p('M-82 92C-86 140-88 176-92 196C-86 212-72 226-60 236C-66 190-70 140-82 92Z','#b8323a',.55)+p('M94 92C98 140 100 176 104 196C98 212 86 226 74 236C80 190 84 140 94 92Z','#7a1c3c',.6);
 s+=l('M-128 150Q-112 160-94 152M-132 190Q-114 198-96 186M-120 216Q-104 212-92 200M140 150Q124 160 106 152M146 190Q128 198 108 186M134 216Q118 212 106 200','#8a2436',2.200,.6);
 s+=p('M-128 128L-86 122L-87 132L-130 139ZM139 126L97 120L98 130L141 137Z','#fff0dc')+p('M139 126L97 120L98 130L141 137Z','#7a1c5c',.35);
 s+=p('M-56 288H64V304H-57Z','#4a2638')+p('M-6 287H18V305H-6Z','#ffd27a')+p('M-1 292H13V300H-1Z','#4a2638');
 // Mans a les butxaques
 s+=p('M-70 268L-56 240C-46 244-38 250-34 258L-40 284C-52 282-62 276-70 268Z','url(#pell)')+p('M84 268L70 240C60 244 54 250 50 258L56 284C68 282 76 276 84 268Z','#c47a6c')+p('M-52 250L-30 262L-34 300L-62 300Z','url(#jaq)')+p('M66 250L46 262L50 300L76 300Z','url(#jaq2)')+l('M-53 249L-29 262M67 249L45 262','#ffe0b8',2.500,.8);
 s+=p('M-79 288C-62 296-46 295-32 291L-32 306C-46 310-64 309-77 303ZM92 290C76 297 60 296 46 291L46 306C60 311 78 309 91 304Z','#8a2436');
 s+=l('M-33 62C-26 120-30 210-32 298M45 62C52 120 52 210 46 298','#ffe9c8',2.600,.85);
 s+=p('M-46 30C-54 34-60 44-60 58C-46 66-36 78-28 96C-26 76-32 52-42 36Z','#ffa45c')+p('M52 28C60 32 66 42 66 56C54 64 46 76 40 96C36 76 42 50 48 34Z','#d8452f')+l('M-60 58C-46 66-36 78-28 96','#fff0c8',2)+l('M66 56C54 64 46 76 40 96','#8a2436',2);
 s+=l('M-92 56C-116 66-126 100-130 140C-136 176-140 198-130 216','#ffe2a0',4)+l('M-60 40C-72 44-84 50-92 56','#ffe2a0',3.500);
 // Cap
 s+=p('M-37-98C-41-86-40-76-39-68C-37-62-38-58-39-52C-39-36-34-20-24-8C-18-1-10 1-4 0C10-3 24-14 33-32L42-60C42-92 26-112 0-112C-18-112-32-108-37-98Z','url(#pell)');
 s+=p('M42-60L33-32C24-14 10-3-4 0C10-12 18-26 18-44C20-58 24-74 28-88Z','#a8565e',.55)+p('M-34-36C-30-30-22-30-18-36C-22-44-30-44-34-36Z','#ff9a7a',.5);
 s+=l('M-17-58C-20-50-26-44-25-40C-22-37-16-37-12-39','#a8565e',2.200)+p('M-20-50C-24-45-26-42-25-40C-21-42-19-46-18-52Z','#fff0c8',.7);
 s+=p('M-31-24C-26-28-22-28.500-19-27C-15-29-8-28 0-23C-8-22-22-22-31-24Z','#a82a44')+p('M-31-24C-22-22-8-22 0-23C-6-14-14-12-19-12.500C-25-13-29-18-31-24Z','#d9465a')+p('M-25-19C-20-17-14-17-10-19C-14-15.500-21-15-25-19Z','#ffb8a8',.8)+l('M-32-24C-22-22-10-22 2-24','#6a1a34',1.300)+l('M-22-7C-18-9-12-9-8-7','#b3626a',1.500,.6);
 // Celles i ulleres de sol, amb la posta reflectida
 s+=l('M-37-80C-33-85-27-86-21-83','#3a1a1e',3.200)+l('M-6-83C4-89 16-88 25-82','#3a1a1e',3.500);
 s+=p('M-40-74C-34-77-22-77-16-74C-15-62-19-52-28-51C-37-51-40-62-40-74Z','url(#ull)')+p('M-9-75C2-79 20-79 30-75C31-60 24-50 11-50C-2-50-9-61-9-75Z','url(#ull)');
 s+=l('M-40-74C-34-77-22-77-16-74C-15-62-19-52-28-51C-37-51-40-62-40-74ZM-9-75C2-79 20-79 30-75C31-60 24-50 11-50C-2-50-9-61-9-75ZM-16-71Q-12-74-9-71M30-73L42-70','#1b0a22',3)+l('M-34-72L-30-56M0-74L6-54M6-75L12-54','#fff',1.800,.5);
 // Cabell de davant, amb la ratlla al mig
 s+=p('M-14-116C-34-114-46-98-47-78C-48-56-46-40-52-18C-58 8-70 30-64 62C-60 84-70 98-82 112C-58 108-42 90-42 66C-42 40-34 20-40-6C-45-28-42-52-39-72C-36-90-26-102-10-108Z','url(#cab)');
 s+=p('M-16-114C6-132 48-124 58-88C64-62 58-44 66-22C74 2 98 14 112 40C122 58 120 80 134 100C104 92 88 70 82 48C74 24 52 12 44-14C36-38 42-62 34-78C24-98 6-104-12-106Z','url(#cab)');
 s+=l('M-14-112C-34-106-42-92-43-74C-44-50-42-34-47-12C-52 12-62 34-57 60C-54 78-60 92-68 102','#b86a42',2.200,.9)+l('M-47-78C-48-56-46-40-52-18C-58 8-70 30-64 62','#ffc27a',2.600)+l('M-14-116C-32-114-44-100-47-80','#ffc27a',2.600);
 s+=l('M-10-112C16-118 38-106 46-82C52-56 48-36 58-14C68 8 88 22 98 46C104 62 106 74 114 86','#a8583a',2.400,.85)+l('M-8-109C12-110 32-100 39-78C46-56 42-36 52-14C62 8 80 20 90 48','#1c0c1e',1.600,.7)+l('M0-117C30-120 50-104 55-80','#ffb27a',2.200,.8);
 s+=l('M-49-20C-60-2-64 10-74 18M58-58C78-46 94-56 112-56','#5a2a22',1);
 return s}

// OcataDub a la platja: torres d'altaveus, focus i gent ballant. Terra a y=0, 200 d'ample
function festival(r,nomesLlum){let s='';
 for(const[x,a,c]of[[-78,-24,'#5effc0'],[-40,-9,'#ffe45c'],[0,7,'#ff5aa8'],[40,17,'#5effc0'],[78,30,'#ffe45c']])s+=`<path d="M${x} -70L${F(x+Math.tan((a-5)*Math.PI/180)*900)} -970L${F(x+Math.tan((a+5)*Math.PI/180)*900)} -970Z" fill="${c}" opacity=".2"/>`;
 if(nomesLlum)return s;
 s+='<path d="M-102-78H102V-70H-102Z" fill="#2a1046"/><path d="M-50-66H50V-22H-50Z" fill="#7a2a86"/><path d="M-50-66H50V-22H-50Z" fill="url(#groc)" opacity=".7"/>';
 for(const x of[-100,54]){s+=`<path d="M${x}-70h46V0h-46z" fill="#1c0d38"/>`;for(const y of[-58,-36,-13])for(const q of[12,34])s+=`<circle cx="${x+q}" cy="${y}" r="9.500" fill="#46306e"/><circle cx="${x+q}" cy="${y}" r="4" fill="#12082a"/>`}
 s+='<circle cx="0" cy="-43" r="5" fill="#1c0d38"/><path d="M-9-38Q0-42 9-38L16-50L19-48L11-28H-9Z" fill="#1c0d38"/><path d="M-50-28H50V0H-50Z" fill="#1c0d38"/>';
 s+='<path d="M-102-90H102V-86H-102Z" fill="#e23a3a"/><path d="M-102-86H102V-82H-102Z" fill="#ffd23f"/><path d="M-102-82H102V-78H-102Z" fill="#2fbf6a"/><path d="M-66-118H66V-90H-66Z" fill="#1c0d38"/><text y="-96.500" font-family="B8" font-size="25" text-anchor="middle" fill="#fff6e4">OCATADUB</text>';
 for(let i=0;i<60;i++){const x=(r()-.5)*250,y=2+r()*13,h=13+r()*3,c=mix('#2a0f4a','#5a2468',r()*.6);s+=`<g transform="translate(${F(x)} ${F(y)})" fill="${c}"><circle cy="${F(-h)}" r="2.700"/><path d="M-3.300${F(-h+3)}H3.300L2.600 0H-2.600Z"/>${r()<.55?`<path d="M-3${F(-h+4)}L-5.500${F(-h-6)}M3${F(-h+4)}L${r()<.5?5.500:7}${F(-h-5)}" stroke="${c}" stroke-width="1.800" stroke-linecap="round"/>`:''}</g>`}
 return s}

// Logotip: 372 x 122
function logo(){
 const G='M20 0H84V27H33L27 33V67L33 73H57V60H44V40H84V80L64 100H20L0 80V20Z',T='M0 0H82L77 27H55V100H27V27H5Z',U='M16 0H48V73H60V100H4V73H19V31H0V13Z',O='M52-4A54 54 0 1 1 51.900-4ZM52 28A22 22 0 1 0 52.100 28Z';
 const L=[[G,18,'lcr'],[T,108,'lcr'],[O,190,'lso'],[U,304,'ltu']],t=(p,x,a)=>`<path transform="translate(${x} 0)" d="${p}" ${a}/>`;let s='<g transform="translate(0 9) skewX(-7)">';
 const tot=a=>L.map(([p,x])=>t(p,x,a)).join('');
 for(let i=9;i>=0;i-=1.500)s+=`<g transform="translate(${i*.8} ${i})">${tot('fill="#e0217a" stroke="#1b0a3a" stroke-width="'+(i==9?13:0)+'" stroke-linejoin="round"')}</g>`;
 s+=tot('fill="#1b0a3a" stroke="#1b0a3a" stroke-width="11" stroke-linejoin="round"');
 for(const[p,x,g]of L)s+=t(p,x,`fill="url(#${g})" fill-rule="evenodd"`);
 s+=`<g transform="translate(190 0)" fill="#1b0a3a"><path d="M-2 62H31V65H-2ZM73 62H106V65H73ZM1 73.500H38V78H1ZM66 73.500H103V78H66ZM8 86H96V91.500H8Z"/></g>`;
 return s+'</g>'}

// Icona 512x512. capa: 'tot', 'fons' o 'davant' (Android les mou per separat)
function icona(capa='tot'){let s='';const r=llavor(4);
 if(capa!='davant'){s+=`<rect width="512" height="512" fill="url(#cel)"/><circle cx="256" cy="262" r="330" fill="url(#halo)"/><circle cx="256" cy="250" r="118" fill="url(#sol)"/><rect y="318" width="512" height="194" fill="url(#mar)"/>`;
  for(const[y,w,h]of[[326,112,5],[340,84,5],[354,104,6]])s+=`<rect x="${256-w}" y="${y}" width="${2*w}" height="${h}" rx="3" fill="#ffe08a" opacity=".85"/>`;
  s+=`<path d="M214 318H298L560 512H-48Z" fill="#2c1a4c"/><path d="M250 330h12l5 50h-22zM240 410h32l8 102h-48z" fill="#ffe6c4"/>`;
  for(const[x,k]of[[64,2.900],[452,2.750]])s+=`<g transform="translate(${x} 352) scale(${x<256?k:-k} ${k})">${palmera(r,'#2a0f4a','#ff8a6a')}</g>`}
 if(capa!='fons')s+=`<g transform="translate(256 452) scale(1.760)">${cotxe()}</g><g transform="translate(42 58) scale(1.130)">${logo()}</g>`;
 return s}
if(typeof module!='undefined')module.exports={escena,logo,icona,DEFS,cotxe};
