/* Navegar en patí de vela català. Un de prestat surt del Club Ocata Vent: vegeu la secció del club. El joystick diu cap on vas.
   La física és la del simulador de patí català (oriolbarber/paticatala, v34), sense canvis: és entre les dues marques. La resta l'enllaça amb el joc:
   mode fàcil (el pes i l'escota es posen sols), dibuix en 3D, marcador i volta a les boies. index.html li passa el que necessita amb lliga(). */
// On és el Club Ocata Vent. (x,y): l'origen; (c,s): direcció de la costa; u i v, els límits; carril: mitja amplada del pas fins a l'aigua. També ho llegeix mon3d.js
const CLUBV={x:19442,y:14496,c:.9511,s:-.309,u0:-150,u1:170,v0:-100,v1:245,carril:70,r:260};
const NAVEGA=(()=>{
'use strict';
const L=344,CH={len:0},LIMIT_MAR=5556,FRENA_MAR=100,REG={fase:'off'},shoreFn=()=>1e9,handleLanding=()=>{},banner=()=>{};
const resetToBeach=()=>{S.roll=S.rollV=S.heel=S.speed=0;S.wx=S.wxT=0;S.sheet=.2;K.avis('Patí adreçat. Amolla quan s\'aixequi massa')};
/* ===== inici de la física del simulador ===== */
const TAU = Math.PI*2, D2R = Math.PI/180, R2D = 180/Math.PI;
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const lerp  = (a,b,t)=>a+(b-a)*t;
// angle signat a (-π, π]
const normA = a=>{ a%=TAU; if(a>Math.PI)a-=TAU; if(a<=-Math.PI)a+=TAU; return a; };

const S = {
  mode: 'platja',     // 'platja' (col·locant) | 'mar' (navegant) | 'final'
  px: 0, py: 0,       // posició al món (unitats: px de món)
  heading: 0,         // orientació absoluta (0 = mar endins, perpendicular a la platja)
  windFrom: 90*D2R,   // direcció absoluta d'on ve el vent (90° = de llevant, travessia sortint)
  angVel: 0,          // velocitat angular (rad/s)
  speed: 0,           // unitats internes (≈ kn/6)
  vLat: 0,            // deriva: velocitat lateral cap a sotavent
  heel: 0,            // -1 barlovent … +1 sotavent (governa, no és un angle)
  roll: 0,            // escora real del patí, rad: + = estribord avall, en eixos del patí
  rollV: 0,           // velocitat d'escora (rad/s)
  wx: 0,              // pes transversal  -1 babord … +1 estribord (real, dibuixat)
  wf: 0,              // pes longitudinal -1 popa … +1 proa (real, dibuixat)
  wxT: 0,             // objectiu de pes transversal (des del control)
  wfT: 0,             // objectiu de pes longitudinal
  sheet: 0.45,        // 0 amollada … 1 caçada
  windKn: 12,
  crewKg: 72,         // pes del navegant
  sailSide: 1,        // costat on és la vela (el determina la politja)
  pulley: 1,          // posició de la politja al llarg de la barra: -1 babord … +1 estribord
  pulleyV: 0,         // velocitat de la politja al llarg de la barra
  tacking: 0,         // 1 mentre una virada està en curs (auto-sostinguda)
  tackDir: 0,         // banda on era la vela en començar el gest de virar
  jibeCd: 0,          // refractari de la trasluixada (evita canvis de banda seguits)
  postVir: 0,         // s després que la vela hagi passat en una virada (vegeu physics)
  terbolesa: 0,       // 0 = mar plana i transparent · 1 = després d'un temporal
  arrancada: 0,       // memòria de la velocitat: permet completar la virada
  angVelAnt: 0,       // inèrcia de rotació (el gir iniciat es conserva)
  stats: {t:0, sumV:0, maxV:0, virades:0, trasluixades:0, pend:null, prevSide:0},
  mastLean: 0,        // capcineig lateral del pal: molt petit (l'aguanten els obencs)
  rake: 0,            // inclinació del pal: -1 cap a PROA … +1 cap a POPA
  rakeT: 0,           // objectiu de la inclinació (mordasses)
  boomDir: 0.6,       // angle de la corda amura → puny d'escota, en planta (suavitzat).
                      // El nom és històric: el patí no té botavara.
  capsized: 0,        // temps restant de bolcada
  atEdge: false,      // a prop del límit de mar obert
  everInWater: false, // ja ha entrat del tot a l'aigua (per detectar encallades reals)
  board: 0,           // 0..1 animació d'embarcament (puja pel costat i s'asseu)
  beyondMouth: false, // ha passat la boca del canal (verda/vermella)
  time: 0,
};

// resultats de física per al dibuix/HUD
const F = { t:0, absT:0, tack:1, sailAng:0.6, aoa:0, flap:true, stall:false,
            drive:0, side:0, torque:0, maxSail:1, wfBal:0, balanced:false,
            neutral:false, easedOnly:false, hike:0, posture:'assegut', escaping:false,
            accompanying:false, tackTo:0 };
  // (S.tacking viu a l'estat, no a F)

/* ------------------- CONTROL DEL PES (Controls) -------------------
   El control fixa un OBJECTIU (wxT,wfT) i el pes real (wx,wf) s'hi apropa amb
   una petita suavització (el patró triga a desplaçar-se per les bancades).
   El pes ES QUEDA on el deixes: no hi ha autocentrat, perquè la posició de
   compensació depèn de l'escota i del rumb, i mai no és el centre exacte. */

// Corba de resposta: un moviment moderat ja dona molt efecte (exponent < 1).
function wCurve(v){ return Math.sign(v)*Math.pow(Math.abs(v), 0.62); }

function updateWeight(dt){
  if(S.mode !== 'mar') return;
  // el pes real segueix l'objectiu de manera suau però directa
  const kr = Math.min(1, dt*7.5);   // el cos triga a desplaçar-se per les bancades
  // de banda a banda camina per la coberta: triga, i mentre tant el buc no s'aixeca de cop
  const pas = (S.wxT - S.wx)*kr, mPas = ESC.pasLateral*dt;
  S.wx += clamp(pas, -mPas, mPas);
  const pasL = (S.wfT - S.wf)*kr, mPasL = ESC.pasLlarg*dt;
  S.wf += clamp(pasL, -mPasL, mPasL);
}

const SAIL_MAX = 80*D2R;
/* AERODINÀMICA DE LA VELA, respecte del vent aparent. La sustentació creix amb
   l'angle d'atac fins a l'òptim i després cau a poc a poc (pèrdua progressiva, sense
   esglaó); la resistència és la d'una placa plana, màxima amb la vela de través al
   vent (empopada). */
const VELA = {
  opt:   20*D2R,   // angle d'atac de màxima sustentació
  clMax: 1.0,
  cd0:   0.06,     // resistència de la tela ben orientada
  cdi:   0.15,     // resistència induïda (∝ sustentació²): és la que castiga cenyir
  cdPla: 1.70,     // resistència de placa plana a 90°
  cdExp: 3,        // la de placa plana creix de debò en passar l'òptim (sin^cdExp)
  residu: 0.80,    // sustentació de placa plana que queda passat l'òptim (× sin 2a)
  luff:  8*D2R,    // per sota d'aquí la vora del davant comença a flamejar
  flap:  4*D2R,    // per sota d'aquí flameja tota
  sobre: 35*D2R,   // passat d'aquí, sobrecaçada (només per al marcador)
  // Marge per canviar d'estat: el flameig treu deriva i frena, i això torna a obrir
  // l'angle d'atac. Sense marge es quedava clavat al llindar canviant a cada pas.
  histeresi: 0.5*D2R,
  topall: 2*D2R,   // a menys d'això dels 80°, la vela ja és al topall (només per al marcador)
  empenta: 0.70,   // força d'avanç → acceleració
  // Força lateral → escora, buc alçat i deriva. Escala que manté el calibratge de
  // un patró (barlovent a través s'alça cap als 12 kn): amb el model anterior, a
  // través i escota a 0,85, la força lateral valia 0,61.
  lateral: 0.85,
  // gir de la vela en alçada (de baix a dalt): caçada a fons gairebé plana, amollada
  // la baluma s'obre
  twist0: 3*D2R,
  twistK: 22*D2R,
  twistQ: 34*D2R,  // gir afegit per cada unitat de pressió per sobre de pressio0
  pressio0: 0.7,
  twistQmax: 23*D2R,   // el puny no pot pujar indefinidament
  aplana: 0.30,    // caçada a fons, la sustentació màxima baixa aquesta part
};
// RESISTÈNCIA A L'AVANÇ DELS BUCS (v en unitats de S.speed, 1 = 6 kn). Fricció
// (∝ v²), un terme lineal petit perquè s'aturi del tot, i el de l'onada que fa el buc,
// que creix molt més de pressa i és el que limita la velocitat punta.
const BUC = {
  q:   0.08,
  l:   0.01,
  ona: 0.14,
  // Velocitat a partir de la qual els bucs ja frenen el gir del tot. Era 0,9 (5,4 kn)
  // quan el patí anava un 25% més lent; ara 1,5 (9 kn), ajustat perquè les maniobres
  // no canviïn.
  vGir: 1.5,
};
// PLA LATERAL DELS BUCS: velocitat de deriva = força lateral / resistència.
const DERIVA = {
  forma:     9,      // resistència de forma dels bucs en V (no s'anul·la a poc a poc)
  velocitat: 0,      // la que hi afegeix la marxa
  enfonsa:   1.5,    // per cada radiant d'escora, el buc de sotavent n'aguanta tant més
};
// franges de la vela: [alçada relativa del centre, part de l'àrea] (triangle: 5:3:1)
const FRANGES = [[1/6, 5/9], [1/2, 3/9], [5/6, 1/9]];
const FRANGES_H = FRANGES.reduce((s, [h, w]) => s + h*w, 0);
// 0 … 1 … 0: corba suau amb el màxim a VELA.opt. A 90° val zero i passats els 90° el
// vent entra per la baluma i la sustentació canvia de sentit, sense salt.
const CL_K = (()=>{ const k = 1.13; let m = 0;      // k: el cos() avança el màxim; es compensa
  for(let a = 0; a < Math.PI/2; a += 0.002){ const x = a/(VELA.opt*k); m = Math.max(m, x*Math.exp(1-x)*Math.cos(a)); }
  return {k, m}; })();
function corbaCL(a){
  if(a <= 0) return 0;
  const x = a/(VELA.opt*CL_K.k);
  // passat l'òptim la tela encara sustenta una mica, com una placa plana (sin 2a):
  // caçar de més costa velocitat a poc a poc, no de cop
  return Math.max(x*Math.exp(1 - x)*Math.cos(a)/CL_K.m, VELA.residu*Math.sin(2*a));
}
function sailGeoLimit(){
  if(!L) return SAIL_MAX;
  const hl = L/2, hb = L*0.155, hw = L*0.05;
  // Aquestes xifres són el MODEL CALIBRAT que converteix la posició de
  // l'escota en angle de vela, ajustat contra temps de maniobra reals. Encara
  // que la làmina en doni de lleugerament diferents, NO es toquen des del
  // dibuix: moure-les canviaria el punt on la vela agafa i tota la calibració.
  const leech = L*0.62;                       // llarg del pujament/gràtil de caiguda
  const tackY = -hl*0.55;                     // peu del pal (a la primera bancada)
  const side = S.sailSide;
  const px = S.pulley*(hb + hw*0.2);
  const py = barY(px, hl, hb, hw);
  // llargada útil de l'escota segons com estigui caçada
  const sheetLen = L*(0.163 + 0.615*(1 - S.sheet));   // caçada→19°, amollada→80°
  const dist = a => {
    const cx = side*Math.sin(a)*leech, cy = tackY + Math.cos(a)*leech;
    return Math.hypot(cx - px, cy - py);
  };
  if(dist(SAIL_MAX) <= sheetLen) return SAIL_MAX;   // escota llarga: sense límit
  let lo = 0, hi = SAIL_MAX;
  for(let i=0;i<16;i++){ const m=(lo+hi)/2; (dist(m) <= sheetLen) ? lo=m : hi=m; }
  return lo;
}

/* ------------------- BUC ALÇAT -------------------
   El patí pivota sobre el buc que queda a l'aigua. El moment del vent lluita
   contra el pes del buc i, sobretot, el del patró: per això la seva posició
   decideix si el buc s'alça. Calibrat amb l'experiència navegant: assegut a
   barlovent, a través, s'alça amb uns 12 kn; a sotavent amb 10 kn bolca de
   seguida. S.heel continua governant el gir i la deriva: això és l'escora real,
   la que es veu i la que bolca.
   El parell adreçador BAIXA en escorar perquè el centre de gravetat s'acosta al
   pivot, i sol seria inestable: tot buc alçat acabaria bolcant. El que permet
   navegar-hi és que la vela escorada descarrega (ESC.descarrega). Però amb el
   patró a sotavent el parell és tan petit que no n'hi ha prou: bolca. */
const ESC = {
  moment:   3800,   // N·m del vent a 12 kn amb F.sideEsc = 1 (moment de la vela)
  descarrega: 1.35,   // la vela perd força amb l'escora (1/rad)
  mesBuc:   85,      // kg del conjunt del patí per a l'escora; amb menys, un patró de
                     // 100 kg penjat alçaria el buc de sotavent sense vent
  manega:   1.736,   // m entre els centres dels bucs (L*0.31)
  bracPatro: 0.966,  // m del centre al patró assegut sobre el buc (CREW_X)
  zBuc:     0.45,    // alçada del centre de gravetat del buc
  zAssegut: 0.75, zPenjat: 0.55, zDret: 1.05,   // alçada del patró
  pasLlarg: 0.9,     // de wf per segon: del pal a la bancada 3, més d'un segon
  pasLateral: 1.0,   // recorregut de wx per segon: de banda a banda, uns 2 s
  esmorteix: 700,    // N·m·s/rad: aigua i aire frenen l'escora
  bolca:    1.05,    // rad: d'aquí no es recupera
  guanyZenital: 1.3,   // exageració de l'escora a les zenitals
  fregament: 0.30,   // el buc fora de l'aigua treu aquesta part del fregament (v23: era 0,20)
};
function aixecaBuc(dt, tack, windN, edge){
  const b = ESC.manega, g = 9.81, mb = ESC.mesBuc, mc = S.crewKg;
  const zc = F.hike > 0.35 ? ESC.zPenjat : (F.posture === 'dret' ? ESC.zDret : ESC.zAssegut);
  const xm = S.wx*ESC.bracPatro*(1 + 0.55*F.hike);        // patró, m des del centre
  const r = S.roll, c = Math.cos(r), n = Math.sin(r);
  const vent = tack*ESC.moment*F.sideEsc*windN*windN*(1 - edge)*c*c
             * Math.max(0, 1 - ESC.descarrega*Math.abs(r));
  // parell cap a estribord amb el pivot al buc s (+1 estribord, -1 babord)
  const parell = s => vent + g*( mb*(-s*b/2*c + ESC.zBuc*n)
                               + mc*((xm - s*b/2)*c + zc*n) );
  let s = Math.sign(r), T = 0;
  if(s === 0){                       // pla: només s'alça si un parell guanya el pes
    const e = parell(1), o = parell(-1);
    if(e > 0){ s = 1; T = e; } else if(o < 0){ s = -1; T = o; }
  } else T = parell(s);
  if(s === 0){ S.roll = 0; S.rollV = 0; return; }
  const dx = Math.abs(xm) + b/2;
  const I = mb*0.95 + 20 + mc*(dx*dx*0.5 + zc*zc);
  S.rollV += (T - ESC.esmorteix*S.rollV)/I*dt;
  const nou = r + S.rollV*dt;
  if(nou*s < 0){ S.roll = 0; S.rollV = 0; }       // el buc torna a tocar l'aigua
  else S.roll = nou;
  if(Math.abs(S.roll) > ESC.bolca && S.capsized <= 0){
    S.capsized = 2.2; S.rollV = 0;
    banner('Bolcada', 'Massa escora', 'mal');
  }
}
// 0 = el buc (sgn: +1 estribord, -1 babord) és a l'aigua … 1 = n'ha sortit (4°)
function bucFora(sgn){
  return (S.roll*sgn < 0) ? clamp(Math.abs(S.roll)/(4*D2R), 0, 1) : 0;
}

/* ------------------- FÍSICA (Physics) ------------------- */
// VELA AL VENT: obertura, gir, forces i flameig respecte del vent aparent. La fan servir
// el mar i la platja (allà, amb el patí aturat a terra, el vent aparent és el real).
function aeroVela(absT){
  // L'obertura màxima la marca la GEOMETRIA: la llargada de l'escota des de la
  // politja, i el topall de 80° (la vela no passa mai per davant del través).
  const maxSail = sailGeoLimit();
  F.maxSail = maxSail;
  // VENT APARENT: la vela no veu el vent real sinó el que li arriba amb el patí en
  // marxa. Ve més de proa i, cenyint, més fort; a l'empopada, més fluix.
  // Unitats de S.speed: 1 = 6 kn.
  const Wv = S.windKn/6;
  const awX = Wv*Math.cos(absT) + S.speed, awY = Wv*Math.sin(absT);
  const awa = Math.atan2(awY, awX);                          // 0 = de proa … π = de popa
  const awsN = Wv > 1e-6 ? Math.hypot(awX, awY)/Wv : 0;      // relatiu al vent real
  F.awa = awa; F.awsN = awsN;
  // La vela s'obre fins on la deixa l'escota; si el vent aparent ve de més a proa
  // que això, s'hi alinea i flameja.
  let sailAng = Math.min(awa, maxSail);
  // VORA MORTA PROGRESSIVA: la vela no perd la força de cop als 30°. Entre 34°
  // i 18° l'empenta es va apagant fins a zero. Sense això el patí es queda
  // oscil·lant damunt de l'esglaó, sense arrencar mai.
  const noGo = clamp((absT - 18*D2R)/(16*D2R), 0, 1);   // 0 a 18° … 1 a 34°
  // GIR DE LA VELA EN ALÇADA. Sense botavara, el puny d'escota només el baixa l'escota:
  // amollada, el puny puja, la baluma s'obre i la part alta treballa més oberta que la
  // baixa. sailGeoLimit() continua donant l'angle de baix; el gir s'hi suma cap amunt.
  // I sota pressió s'obre sola (el puny cedeix): és el que descarrega les ratxes.
  const pressio = (awX*awX + awY*awY)/4;                   // 1 = 12 kn de vent aparent
  const twist = VELA.twist0 + VELA.twistK*(1 - clamp(S.sheet, 0, 1))
              + Math.min(VELA.twistQmax, VELA.twistQ*Math.max(0, pressio - VELA.pressio0));
  F.twist = twist;
  // --- Forces --- respecte del vent aparent i amb la seva pressió, en tres franges
  // (baix, mig, dalt; el pes és l'àrea de cada franja d'una vela triangular).
  // Sustentació contínua amb l'òptim a VELA.opt i pèrdua progressiva; resistència
  // induïda i de placa plana.
  const q = awsN*awsN;
  // Caçar a fons aplana la vela (el puny tiba el pujament): menys sustentació màxima.
  const plana = 1 - VELA.aplana*Math.pow(clamp(S.sheet, 0, 1), 3);
  let drive = 0, side = 0, momEsc = 0, aoa = 0, luff = 0, cl = 0;
  for(const [h, w] of FRANGES){
    const ang = Math.min(awa, sailAng + twist*h);
    const a = absT < 22*D2R ? 0 : awa - ang;               // angle d'atac de la franja
    const c = VELA.clMax*plana*corbaCL(a);
    const d = VELA.cd0 + VELA.cdi*c*c + VELA.cdPla*Math.pow(Math.sin(a), VELA.cdExp);
    const lat = Math.max(0, c*Math.cos(awa) + d*Math.sin(awa));
    drive += w*(c*Math.sin(awa) - d*Math.cos(awa));
    side += w*lat; momEsc += w*h*lat;                      // la de dalt escora més
    aoa += w*a; luff += w*clamp(1 - a/VELA.luff, 0, 1); cl += w*c;
  }
  drive *= q; side *= q*VELA.lateral;
  // escora: moment respecte del d'una vela sense gir (centre vèlic a FRANGES_H)
  let sideEsc = momEsc/FRANGES_H*q*VELA.lateral;
  // Flameja de la vora del davant cap enrere (i de dalt cap avall, pel gir).
  const hi = VELA.histeresi;
  const flap = aoa < VELA.flap + (F.flap ? hi : -hi);
  const stall = aoa > VELA.sobre + (F.stall ? -hi : hi);   // passat de l'òptim: sobrecaçada
  // AL TOPALL: l'escota ja deixa la vela als 80° i no es pot obrir més. Passat de l'òptim
  // i al topall (l'empopada) no és culpa de l'escota: el rètol diu OBERTA MÀX., no SOBRECAÇADA.
  F.topall = maxSail > SAIL_MAX - VELA.topall + (F.topall ? -hi : hi);
  F.cl = cl; F.luff = luff;
  if(absT < 34*D2R){ drive *= noGo; side *= noGo; sideEsc *= noGo; }   // transició suau
  return {maxSail, sailAng, noGo, drive, side, sideEsc, aoa, flap, stall};
}

// Suavitza l'angle dibuixat de la vela → la trasluixada és un gir, no un salt.
// La vela no pot girar més ràpid del que el drap i l'escota permeten, ni
// obrir-se més enllà del límit geomètric.
function mouVela(dt, tack, sailAng, maxSail){
  const boomTarget = clamp(tack * sailAng, -maxSail, maxSail);
  let dBoom = (boomTarget - S.boomDir) * Math.min(1, dt*3.8);
  const maxRate = 1.5 * dt;                    // ≈86°/s: ràpida però sense salts
  dBoom = clamp(dBoom, -maxRate, maxRate);
  S.boomDir = clamp(S.boomDir + dBoom, -SAIL_MAX, SAIL_MAX);
  // La forma dibuixada (flameig, panxa, baluma, folga de l'escota) també canvia de pressa
  // però no de cop: en sortir de la platja el vent aparent canvia en un sol pas.
  const k = Math.min(1, dt*8);
  for(const [c, v] of [['luffV', F.luff], ['clV', F.cl], ['twistV', F.twist], ['flapV', F.flap ? 1 : 0]])
    F[c] = F[c] === undefined ? v : F[c] + (v - F[c])*k;
}

// A LA PLATJA, abans de sortir: el patí és a terra (no avança, no escora ni deriva) però
// la vela ja és al vent i respon al rumb i a l'escota amb el mateix model que navegant.
// La politja la fa córrer el vent per la barra, sense el patró (és dret darrere la popa).
function velaATerra(dt){
  const t = normA(S.heading - S.windFrom), absT = Math.abs(t);
  F.t = t; F.absT = absT;
  S.speed = 0; S.vLat = 0; S.angVel = 0; S.heel = 0;
  S.tacking = 0; S.tackDir = 0; S.postVir = 0;
  F.accompanying = false; F.tackTo = 0; F.culDret = false; F.culVela = 0;
  // Si el vent li entra per l'altra cara (el patí s'ha girat a mà), la vela és a la
  // contra i, sense ningú que l'aguanti, el vent la tomba cap a sotavent: també aproada,
  // on flameja. Per popa no (rep el vent per la mateixa cara fins que trabutja).
  const contra = S.sailSide*t < 0;
  const empeny = contra ? 3*Math.sign(t)*Math.max(Math.abs(Math.sin(t)), absT < 90*D2R ? 0.5 : 0)
                        : Math.sin(t)*(F.flap ? 0.62 : 1);
  const push = empeny * (S.windKn/12) * 2.4;
  const arch = 0.68 * S.pulley * (1 - 0.35*S.pulley*S.pulley);
  S.pulleyV += (push + arch)*dt*3.2;
  S.pulleyV *= Math.max(0, 1 - 7.5*dt);
  S.pulley = clamp(S.pulley + S.pulleyV*dt, -1, 1);
  if(Math.abs(S.pulley) >= 1) S.pulleyV *= 0.2;
  if(S.pulley >  0.10) S.sailSide =  1;
  else if(S.pulley < -0.10) S.sailSide = -1;
  F.tack = S.sailSide;
  const v = aeroVela(absT);
  F.sailAng=v.sailAng; F.aoa=v.aoa; F.flap=v.flap; F.stall=v.stall; F.drive=v.drive; F.side=v.side; F.sideEsc=v.sideEsc;
  F.neutral = false; F.torque = 0; F.torqueTot = 0; F.penell = 0;
  mouVela(dt, S.sailSide, v.sailAng, v.maxSail);
  S.mastLean = 0;
}

function physics(dt){
  S.time += dt;
  // ESTADÍSTIQUES de partida (només navegant de debò)
  if(S.mode==='mar' && S.capsized<=0){
    const st = S.stats;
    st.t += dt; st.sumV += S.speed*dt;
    if(S.speed > st.maxV) st.maxV = S.speed;
    const side = S.sailSide||0;
    if(st.prevSide!==0 && side!==0 && side!==st.prevSide){
      // la vela ha canviat de banda: virada (prop del vent) o trasluixada (empopada)
      const deg = F.absT * R2D;   // angle al vent (ja calculat pel motor)
      st.pend = { tipus: (deg<90 ? 'virada' : 'trasluixada'), t0: st.t };
    }
    if(st.pend && S.speed > 0.25){          // ben executada: torna a navegar (>1,5 kn)
      if(st.pend.tipus==='virada') st.virades++; else st.trasluixades++;
      st.pend = null;
    }
    if(st.pend && st.t - st.pend.t0 > 10) st.pend = null;   // no s'ha recuperat: no compta
    if(side!==0) st.prevSide = side;
  }

  if(S.board > 0 && S.board < 1){
    S.board = Math.min(1, S.board + dt/1.6);              // ~1,6 s per pujar
    if(S.board >= 1){                                     // en acabar: assegut sobre
      const wind = -(S.sailSide || 1);                    // el flotador de BARLOVENT
      S.wxT = wind*0.86; S.wx = wind*0.60;
    }
  }
  if(S.mode !== 'mar'){             // a la platja el patí no es mou, però la vela sí
    S.roll = 0; S.rollV = 0;
    if(S.mode === 'platja') velaATerra(dt);
    return;
  }

  if(S.capsized > 0){
    S.capsized -= dt;
    S.speed = 0; S.vLat = 0; S.heel = lerp(S.heel, 1.15, dt*2);
    S.roll = lerp(S.roll, (Math.sign(S.roll)||1)*1.5, dt*2);    // acaba de tombar-se
    if(S.capsized <= 0){
      resetToBeach();
      if(REG.curs && REG.curs.mar !== undefined && REG.fase !== 'acabada'){
        colocaALinia();                  // la platja és a més d'un quilòmetre
        banner('Bolcada', 'Tornem a la línia: el cronòmetre no s\u2019atura', 'mal');
      } else banner('Bolcada', 'Tornem a començar des de la platja', 'mal');
    }
    return;
  }

  const t = normA(S.heading - S.windFrom);   // angle del rumb respecte del vent
  const absT = Math.abs(t);
  F.t = t; F.absT = absT;

  // --- POLITJA SOBRE LA BARRA CORBADA (sistema biestable) ---
  // La barra de popa fa un arc de pont: el centre és el punt ALT, i per tant
  // una posició d'equilibri INESTABLE. La politja sempre llisca cap a un
  // costat o l'altre; per canviar de banda (trasluixar) cal que la força
  // lateral de la vela sigui prou gran per fer-la «pujar» fins al cim.
  {
    // força lateral de la vela: empeny la politja cap a sotavent
    const push = Math.sin(t) * (S.windKn/12) * (F.flap ? 0.62 : 1) * 2.4;
    // pendent de l'arc: sempre empeny la politja cap enfora del centre. La barra fa corba
    // CAP A FORA (cap a popa): l'escota tiba la politja cap a la vela i, per passar pel centre,
    // l'ha de fer «pujar». Aquesta retenció creix amb la tibada de l'escota, és a dir, amb el
    // vent, com l'empenta de la vela (v34): abans era fixa, i el vent per l'aleta de l'altra
    // banda treia la vela a 7-8° de passada la popa redona amb vent fort i a 26° amb 5 kn. Ara
    // cal ~11° a qualsevol vent (a 12 kn, igual que abans).
    const arch = 0.68 * (S.windKn/12) * S.pulley * (1 - 0.35*S.pulley*S.pulley);

    // EL PATRÓ ACOMPANYA LA VELA. Sense botavara, el navegant empeny el puny
    // d'escota amb el cos (l'esquena i el cul) i l'ajuda a passar de banda; al
    // final s'ajup i la deixa passar. Sense això no es pot virar ni trabutjar,
    // perquè amb la vela flamejant el vent no la fa creuar tot sol.
    let crew = 0;
    const nearWind = absT < 52*D2R;                 // virada: a prop del vent
    const nearRun  = absT > 138*D2R;                // trabutjada: a prop de l'empopada
    // Només s'acompanya la vela si la proa JA va cap al vent (estàs virant).
    // Si simplement estàs encallat, el que toca és sortir de la fula, no virar.
    // El patró acompanya la vela quan DEMANES virar: ets a prop del vent, has
    // portat el pes a popa i la vela flameja. No cal que el patí ja giri: és
    // justament l'empenta de la vela la que el farà creuar. (Abans exigíem que
    // ja girés, i com que el patí es frenava abans de creuar, no s'activava mai.)
    // Es manté fins que la politja ha passat clarament a l'altra banda.
    // El patró acompanya la vela quan estàs a prop del vent, la vela flameja i
    // portes el pes cap a popa: empeny el puny d'escota cap a l'altra banda i el
    // vent, amb la vela de gairó, fa creuar la proa. És un gest FÍSIC continu, no
    // un estat: mentre el mantinguis, la vela va passant.
    // VIRAR vs FULA. Virant: pes a popa i escota encara treballant (mig caçada).
    // Sortir de la fula: escota AMOLLADA del tot. El discriminant és l'escota,
    // no el gir (que s'anul·la quan el patí frena en creuar el vent).
    const wAft = clamp(-S.wf, 0, 1);
    // La proa ja ha passat el vent i la vela encara és a la banda vella: en caminar
    // cap a popa (bancada 3) la vela passa per sobre del patró.
    // Si la vela ja ha passat en una virada, que la proa recula no és un gest nou de virar.
    const creuat = S.sailSide*t < 0 && t*S.angVel > 0 && !(S.postVir > 0);
    // Un cop la vela ha passat (postVir), el gest ja és fet: si el patró es queda a popa,
    // no l'ha de tornar a empènyer ni posar-la a la contra (feia tornar la proa al vent).
    const tackGest = absT < 42*D2R && S.sheet > 0.22 && (wAft > 0.12 || (creuat && S.wf < 0.85))
                     && !(S.postVir > 0);
    // El gest empeny la vela lluny de la banda on era en començar, a les dues amures.
    // Es recorda fins que el deixes anar: si no, en passar la vela la tornaria enrere.
    if(tackGest && !S.tackDir) S.tackDir = S.sailSide;
    if(tackGest) S.tacking = 1;
    if(S.tacking && (S.pulley*S.tackDir < -0.55 || (wAft < 0.05 && !creuat) || S.sheet < 0.15 || absT > 60*D2R)) S.tacking = 0;
    if(!tackGest && !S.tacking) S.tackDir = 0;
    if(tackGest || S.tacking){
      crew = -3.4 * (0.4 + 0.6*(creuat ? 1 : wAft)) * S.tackDir;   // empeny cap a l'altra banda
      F.tackTo = -1;
    } else if(nearRun && (absT > 168*D2R || S.sailSide*t < 0) && S.wx*S.sailSide > 0.45 && (S.jibeCd||0) <= 0){
      // (v34) Només a prop de la popa redona o ja passat (vent per l'aleta de la vela). Abans
      // n'hi havia prou amb 138°: assegut una mica a sotavent en una empopada a 150-170°, el
      // patró passava la vela a l'altra banda, el vent (encara per l'aleta vella) la tornava i,
      // amb el pes altra vegada a sotavent, la tornava a passar: 4-9 canvis per minut.
      // trabutjada: cal un gest CLAR de pes a sotavent, i amb temps refractari
      // perquè la vela no vagi canviant de banda a cada oscil·lació
      // (v29) cap a l'altra banda de la vela (sailSide), no segons el signe de la politja:
      // passat el centre el signe es girava i el patró la tornava enrere (creuava 45° tard)
      crew = -S.sailSide * clamp(S.wx*S.sailSide, 0, 1) * 2.2;
      F.tackTo = 0;
    } else F.tackTo = 0;
    if(S.jibeCd > 0) S.jibeCd -= dt;
    F.accompanying = crew !== 0;

    // fregament de la politja i inèrcia
    S.pulleyV += (push + arch + crew)*dt*3.2;
    S.pulleyV *= Math.max(0, 1 - 7.5*dt);
    S.pulley = clamp(S.pulley + S.pulleyV*dt, -1, 1);
    // Abans de passar el vent, amb l'escota caçada la vela s'aguanta però no canvia de banda.
    if(S.tackDir && S.sheet > 0.7 && S.tackDir*t > 0 && S.pulley*S.tackDir < 0.15){ S.pulley = 0.15*S.tackDir; S.pulleyV = 0; }
    if(Math.abs(S.pulley) >= 1) S.pulleyV *= 0.2;   // topalls de la barra
    // el costat de la vela és el de la politja (mai al mig)
    const prevSide3 = S.sailSide;
    if(S.pulley >  0.10) S.sailSide =  1;          // histèresi: la politja ha de
    else if(S.pulley < -0.10) S.sailSide = -1;     // creuar CLARAMENT el centre
    if(S.sailSide !== prevSide3 && nearRun) S.jibeCd = 1.2;
    // ACABAR LA VIRADA. Passada la vela, el patí és gairebé aturat a 15-25° del vent.
    // Amb l'escota caçada, el penell (proa al vent) el tornava a fer creuar el vent i la
    // vela se n'anava al costat de l'inici. A la v21 no passava perquè la vela flamejava
    // fins a 6° d'atac; amb el vent aparent de la v22 ja treballa a 4° i el penell guanyava.
    // Fins que el patí torna a córrer o ja ha caigut a la nova amura (o 12 s, com a molt),
    // la vela nova encara no fa de penell.
    if(S.sailSide !== prevSide3 && nearWind) S.postVir = 12;
    if(S.postVir > 0) S.postVir = (S.speed > 0.30 || absT > 50*D2R) ? 0 : S.postVir - dt;
  }
  const tack = S.sailSide;                     // 1: amura babord (vela a estribord)
  F.tack = tack;

  // --- Proximitat al límit de mar obert (0..1): esmorteeix empenta i escora ---
  // El mateix límit mar endins i als costats, en metres. Només els últims metres
  // frenen: abans començava a 173 m i es notava en una navegació normal.
  const hardOut = LIMIT_MAR*L/5.6, softOut = (LIMIT_MAR - FRENA_MAR)*L/5.6;
  const softSide = softOut, hardSide = hardOut;
  const overY = S.py < -softOut ? clamp((-softOut - S.py)/(hardOut-softOut),0,1) : 0;
  const overX = Math.abs(S.px)>softSide ? clamp((Math.abs(S.px)-softSide)/(hardSide-softSide),0,1) : 0;
  const edge  = Math.max(overX, overY);
  S.atEdge = edge > 0.05;

  // --- Vela i escota --- (la mateixa vela que a la platja: aeroVela)
  const {maxSail, sailAng, noGo, drive: drive0, side: side0v, sideEsc: sideEsc0, aoa, flap, stall} = aeroVela(absT);
  let drive = drive0, side = side0v, sideEsc = sideEsc0;
  const windN = S.windKn/12;
  const NEUTRA_K = 0.80;                       // posició neutra: penell proa al vent (v33)
  // El patí té massa pròpia (~62 kg): el patró només desplaça una part del
  // centre de masses del conjunt. Per això el seu moment té rendiment decreixent.
  const BOAT_KG = 62;
  const share  = S.crewKg/(S.crewKg + BOAT_KG);
  const crewF  = share / (72/(72 + BOAT_KG));   // 1.0 amb un patró de 72 kg

  // --- POSICIÓ NEUTRA: pes ben a proa + escota amollada a tope.
  // El patró treu els peus per la proa i els posa a l'aigua: fre molt gran.
  // Serveix per aturar el patí del tot (prevenció, cedir el pas). ---
  // (v34) CONTINU i NOMÉS ON LA VELA ES POT DESVENTAR. Amb vent fort en empopada,
  // en anar a proa el patí frenava de cop (de córrer a 1 kn) i en tornar a popa corria. A
  // l'empopada, amollar no desventa la vela: el vent ve de popa i la vela ja és al topall, i
  // per això la neutra (que atura el patí perquè la vela flameja) no hi actua. De cenyida a
  // través (fins a 110°) és com abans; s'esvaeix fins als 150°. I entra de mica en mica (pes
  // de 0,45 a 0,65, escota de 0,20 a 0,10), no de cop en passar un llindar.
  const desventa = clamp((150*D2R - absT)/(40*D2R), 0, 1);
  const nK = clamp((S.wf - 0.45)/0.20, 0, 1) * clamp((0.20 - S.sheet)/0.10, 0, 1) * desventa;
  const feetIn = nK > 0.5;
  F.neutral = feetIn; F.neutreK = nK;
  drive *= 1 - 0.8*nK; side *= 1 - 0.7*nK; sideEsc *= 1 - 0.7*nK;   // el cos desventa la vela
  F.easedOnly = (!feetIn && S.sheet < 0.15);     // només amollada: frena, no atura

  // --- Sorra: en sortir, el patró empeny el patí caminant fins que sura.
  // NOMÉS empeny CAP A L'AIGUA: sobre la sorra no s'hi pot navegar. Si la proa
  // apunta a terra o de costat, el patí llaura la sorra i s'atura de seguida. ---
  const shY = shoreFn(S.px);
  const onSand = S.py > shY - L*0.42;
  let sandDrag = 0;
  if(onSand && !S.everInWater){
    const seaward = Math.cos(S.heading);          // >0 = proa cap al mar
    if(seaward > 0.25){
      sandDrag = 0.08; drive *= 0.7;
      S.speed = Math.max(S.speed, 0.3);           // l'empenta de la sortida
    } else {
      sandDrag = 0.55 + S.speed*2.5;              // encallat a la sorra: frena fort
      drive = 0;
    }
  }

  // --- Velocitat d'avanç ---
  // resistència: quadràtica (casc) + lineal (fricció; fa que s'aturi de veritat)
  // La força de la vela va amb el quadrat del vent (la pressió de l'aparent ja és a drive)
  let acc = drive*VELA.empenta*windN*windN*(1 - edge*0.70)
          - (S.speed*S.speed*BUC.q + S.speed*BUC.l + Math.pow(S.speed, 4)*BUC.ona)
            *(1 - ESC.fregament*Math.max(bucFora(1), bucFora(-1)))
          - (flap?0.03:0) - sandDrag;
  if(absT < 34*D2R) acc -= 0.09*(1-noGo)*clamp(S.speed/0.25, 0, 1);   // vora morta: frena progressivament
  acc -= (S.speed*3.4 + 0.22)*nK;               // posició neutra: fre potent
  if(edge>0) acc -= S.speed*edge*0.6;
  S.speed = Math.max(0, S.speed + acc*dt);
  // El llindar d'aturada només actua quan el patí FRENA. Si la vela empeny
  // (acc > 0) mai no s'ha de retallar, o no podria arrencar des de zero.
  if(S.speed < 0.02 && acc <= 0) S.speed = 0;

  // --- Deriva (velocitat lateral cap a sotavent) ---
  // Els dos flotadors ofereixen molta superfície lateral: la deriva és petita
  // i disminueix quan el patí té velocitat (el pla antideriva «treballa»).
  // El patí no té orsa: el pla lateral són els bucs en V. Fan resistència de forma
  // encara que vagin a poc a poc, i amb escora el buc de sotavent s'enfonsa i n'aguanta
  // més. Abans la resistència només creixia amb la velocitat i, caçat de més i lent,
  // el patí derivava 25-30°.
  const enfonsa = Math.max(0, S.heel) + Math.abs(S.roll);
  let vLatTgt = (flap || feetIn) ? 0 :
    side*windN/(DERIVA.forma + DERIVA.velocitat*S.speed)/(1 + DERIVA.enfonsa*enfonsa);
  // Aproximació exponencial (no depèn dels fotogrames per segon). Abans s'arrodonia
  // a zero tot el que era < 0,004: a 60 Hz el primer pas ja hi quedava i la deriva
  // no arrencava mai; a 20 Hz sí. Ara només s'arrodoneix quan no hi ha força lateral.
  S.vLat += (vLatTgt - S.vLat)*(1 - Math.exp(-2*dt));
  if(vLatTgt === 0 && Math.abs(S.vLat) < 0.004) S.vLat = 0;

  // --- COS DISTRIBUÏT DEL PATRÓ ---
  // El navegant no és una massa puntual: va assegut o estirat i el seu cos
  // ocupa una part de l'eslora. Per això:
  //  · el braç longitudinal es comprimeix als extrems (part del cos queda al centre)
  //  · quan es penja FORA del casc (agafat amb els peus), el braç transversal creix
  const hike = clamp((Math.abs(S.wx) - 0.86)/0.14, 0, 1);   // 0 assegut al flotador … 1 estirat fora
  F.hike = hike;
  const wxEff = wCurve(S.wx) * (1 + 0.55*hike);             // hiking: més moment adreçador
  const wfEff = wCurve(S.wf) * (1 - 0.18*S.wf*S.wf);        // cos repartit al llarg
  // Postures reals: assegut (cames endavant), d'empeus a proa prop del pal
  // (cames a sota), penjat fora (cames de costat) i posició neutra (peus a l'aigua).
  F.posture = F.neutral ? 'peus'
            : (hike > 0.35 ? 'fora'
            : (S.wf > 0.5 ? 'dret' : 'assegut'));

  // --- Escora (amb inèrcia: no canvia instantàniament) ---
  const windwardX = -tack;
  const counter = wxEff * windwardX;           // pes a barlovent = adreça el patí
  // L'escora té dues fonts: la força lateral del VENT i el pes del patró.
  // El pes tot sol no pot bolcar el patí (la flotabilitat del buc l'aguanta):
  // per això la seva contribució està acotada. Només el vent el pot passar.
  const heelWind = sideEsc*0.80*windN;
  // Els dos flotadors separats donen una enorme estabilitat de forma: seure
  // sobre un flotador (el normal al patí) escora poc i no ha de fer girar.
  const heelCrew = clamp(-counter*0.35*crewF, -0.75, 0.42);
  // El buc de barlovent no s'enfonsa: per molt que et pengis, el patí es queda
  // pla, no escora a l'inrevés. (Abans saturava i el hiking no servia de res.)
  let heelTgt = clamp(heelWind + heelCrew, -0.20, 1.05);
  // El buc de sotavent, en enfonsar-se, aporta MOLTA flotabilitat: el patí
  // s'aguanta molt pla i costa fer-lo escorar (estabilitat pròpia del catamarà).
  // Però un error greu i mantingut amb molt vent sí que el pot passar de llarg.
  if(heelTgt > 0.55) heelTgt = 0.55 + (heelTgt - 0.55)*0.5;
  S.heel += (heelTgt - S.heel) * Math.min(1, dt*1.7);

  // --- Gir (el cor del patí) ---
  // orsaF > 0 empeny a ORSAR, < 0 a ARRIBAR. El pes passa per una corba de
  // resposta perquè un moviment moderat ja tingui prou efecte (jugabilitat).
  // L'escora a sotavent fa orsar molt; la de barlovent fa arribar, però menys
  // (el buc de barlovent amb prou feines s'enfonsa).
  const heelHelm = S.heel >= 0 ? S.heel : S.heel*0.45;
  // Amb la vela FLAMEJANT no hi ha força lateral: el parell entre el centre
  // vèlic i el de resistència lateral s'esvaeix, i el pes gairebé no governa.
  // Per això, en una virada, la inèrcia de gir és la que passa la proa pel vent.
  const sailLoad = flap ? (absT < 50*D2R ? 0.10 : 0.22) : 1;
  let orsaF = (wfEff*1.15*crewF + heelHelm*0.30) * sailLoad;
  // El «timó d'escota» és cosa de cenyida/través: amb la vela quadrada en
  // rumbs oberts gairebé no genera moment. S'esvaeix a partir dels 100°.
  if(!flap) orsaF += (S.sheet - 0.45)*0.42 * clamp((150*D2R - absT)/(50*D2R), 0.15, 1);
  // Pal cap a POPA → centre vèlic enrere → el patí tendeix a ORSAR (weather helm).
  // Pal cap a PROA → centre vèlic avant → tendeix a ARRIBAR (lee helm).
  orsaF += S.rake * 0.62;
  // Autoritat de gir i resistència hidrodinàmica segons el mode.
  // SENSE FLUX D'AIGUA NO HI HA GOVERN: el pes i l'escora només fan girar el
  // patí si els flotadors tallen l'aigua. Aturat, no gira (ni dona voltes).
  const flow = clamp(S.speed/0.10, 0, 1);
  const spdF   = flow * (0.55 + 0.30*clamp(S.speed/0.55,0,1));
  let torque = orsaF * (-tack) * spdF * 1.05;
  torque *= 1 - 0.85*nK;                       // posició neutra: quasi no governa

  // --- GOVERN SENSE ARRANCADA (penell) ---
  // Aturat no hi ha flux als bucs, però la vela SÍ que continua rebent vent:
  // empeny de costat i el patí hi pivota. Amb l'escota CAÇADA el centre vèlic
  // se'n va enrere i la proa PUJA AL VENT (com un penell); amb l'escota
  // amollada, la proa cau. El pes a proa hi ajuda perquè enfonsa les proes i
  // el patí gira sobre elles. Sense això, un patí parat no es podia orientar
  // de cap manera i era impossible iniciar una virada des de l'aturada.
  // POSICIÓ NEUTRA (v33): agafat al pal (pes ben a proa i al centre) i amb la vela lliure,
  // el patí pivota sobre les proes enfonsades. El drap flamejant, el pal i les popes queden
  // DARRERE del pivot i el vent els empeny a sotavent: com un penell, la proa puja al vent i
  // s'hi queda, quasi aturat. Abans el penell d'escota amollada feia caure la proa sense parar
  // (1,9°/s, el patí donava voltes). Amb el pes a popa (vela a la contra) no hi actua.
  const neutre = clamp((S.wf - 0.40)/0.30, 0, 1) * clamp((0.25 - S.sheet)/0.15, 0, 1)
               * clamp((0.70 - Math.abs(S.wx))/0.30, 0, 1);
  {
    const parat = 1 - flow;                              // 1 = sense arrancada
    if(parat > 0.02){
      const penell = windN * parat * (1 - neutre) * ((flap || S.postVir > 0) ? 0.30 : 1) *
                     ((S.sheet - 0.42)*1.35 + wfEff*0.42);
      // ACABADA DE VIRAR (postVir), el penell porta la proa CAP AL VENT, no cap a la banda
      // de la vela (v29). Amb -tack, aturat a 2-5° de la nova amura amb la vela ja passada,
      // empenyia la proa a través del vent i, a l'altra banda, la continuava fent caure per
      // l'amura VELLA: la vela tornava (si anava a popa uns graus massa tard). Ara
      // la deixa proa al vent; el pes a popa la fa caure a la nova. Abans de passar la vela,
      // i lluny del vent, és el mateix que abans (les virades calibrades no canvien).
      // (Només quan el penell porta la proa al vent; amollada, la proa cau cap a la vela.)
      const cara = (S.postVir > 0 && penell > 0 && absT < 90*D2R) ? clamp(t/(3*D2R), -1, 1) : tack;
      torque += penell * (-cara);
      F.penell = penell;
    } else F.penell = 0;
  }

  // --- SORTIR DE LA VORA MORTA («quedar en fula») ---
  // Aturat i proa al vent no hi ha flux d'aigua i el patí no governaria mai.
  // A la realitat el patró AMOLLA i acompanya el puny d'escota: el vent empeny
  // la vela de costat i fa girar el patí. Cal fer les DUES coses: amollar i anar
  // a popa. Si caces i vas a proa (és a dir, estàs VIRANT), això no ha d'actuar.
  // Si el patí JA està girant cap al vent (està virant), no s'hi ha d'oposar.
  const bearingRate = Math.sign(t || 1) * S.angVel;     // >0 = s'allunya del vent
  // Si el patró ESTÀ VIRANT, aquests parells de rescat no hi han d'actuar:
  // com que el seu sentit depèn de sign(t), en creuar la direcció del vent
  // canviaven de cop i feien REBOTAR la proa enrere just al mig de la virada.
  if(!S.tacking && absT < 70*D2R && S.speed < 0.38 && bearingRate > -0.05){
    const still = 1 - clamp(S.speed/0.38, 0, 1);        // com més aturat, més efecte
    const eased = clamp(1 - S.sheet*1.45, 0, 1);        // només si l'escota va amollada
    const aft   = clamp(-S.wf, 0, 1);                   // només amb el pes a popa
    // Coeficient contingut: aturat i amb el pes a popa la proa ha de caure,
    // però el patí NO pot posar-se a rodar sobre si mateix. Amb els bucs sense
    // arrancada, l'aigua no dona prou suport per a un gir viu.
    const escape = windN * still * eased * aft * 0.80;
    torque += tack * escape;                            // allunya la proa del vent
    F.escaping = escape > 0.06;
  } else F.escaping = false;

  // --- VELA A LA CONTRA (el patró acompanya el puny d'escota) ---
  // Sense botavara, el navegant empeny la vela cap a l'altra banda amb el cos.
  // Mentre la subjecta, la vela queda de gairó i el vent EMPENY LA PROA a través
  // del vent: és el que completa la virada. Sense això no es pot virar mai.
  // El sentit el marca la POLITJA (cap on va la vela), no l'angle al vent: així
  // l'empenta no s'inverteix just quan la proa passa per la direcció del vent.
  if(F.accompanying && F.tackTo < 0 && absT < 55*D2R){
    // EL CUL A LA VELA. A la realitat el patró, mentre es desplaça de proa cap
    // a popa, subjecta la vela amb el cos: la tela queda A LA CONTRA i el vent
    // hi premsa la cara del darrere. Aquesta resistència és la que fa girar el
    // patí. Aquí ho modelem igual: l'empenta és proporcional a com de "a la
    // contra" queda la vela —el mateix criteri que decideix cap on s'infla— i
    // al gest d'anar cap a popa aguantant-la.
    // Vela BEN ORIENTADA: sin(t+boomDir) té signe -tack. A LA CONTRA, el
    // contrari. Aquesta magnitud mesura, doncs, com de a la contra la subjectes.
    const contra = clamp(Math.sin(t + S.boomDir) * tack, 0, 1);
    const gest   = 0.45 + 0.55*clamp(-S.wf, 0, 1);                  // desplaçant-se a popa
    const aback  = windN * 2.2 * contra * gest * (0.22 + 0.78*flow);
    torque += -tack * aback;
    F.culVela = contra * gest;
  }

  // CUL A LA VELA, DRET AL PAL. Abans de passar el vent: dret a proa i amb l'escota
  // caçada al màxim, el patró empeny la vela amb el cul i hi fa bossa; el vent la
  // premsa i la proa acaba de pujar. Només a la fula: abans la vela encara treballa.
  F.culDret = !F.accompanying && S.wf > 0.5 && S.sheet > 0.85 && F.flap && absT < 40*D2R;
  if(F.culDret){
    const contra = clamp(Math.sin(t + S.boomDir) * tack, 0, 1);
    torque += -tack * windN * 2.2 * contra * 0.45 * (0.22 + 0.78*flow);
    F.culVela = contra * 0.45;
  }

  // --- EN FULA, LA PROA SEMPRE ACABA CAIENT ---
  // Proa al vent i sense arrancada, el vent empeny el pla vèlic i el patí no
  // s'hi queda etern: la proa cau cap a la banda on penja la vela. Amollar
  // accelera molt la caiguda. Això evita quedar-se clavat per sempre.
  // Aquest rescat no ha d'actuar mentre el patró ORSA A POSTA (pes a proa i
  // escota caçada): si hi actua, la proa "rebota" i no et deixa acostar-te a la
  // direcció del vent, que és justament el que cal per virar. Un cop has virat
  // —o si simplement t'has quedat clavat— sí que et treu de la fula, i de
  // manera gradual, no de cop.
  // Criteri físic: el patí cau de proa si està ATURAT i la vela NO FA FORÇA
  // (flameja). Tant se val l'angle exacte: mentre el drap no agafi, la proa
  // se'n va cap a sotavent fins que la vela torna a inflar-se.
  const orsantAposta = (S.wf > 0.25 && S.sheet > 0.50);
  const senseForca   = ((F.flap || S.postVir > 0) && S.speed < 0.14);
  if(!S.tacking && !orsantAposta && (absT < 32*D2R || senseForca)
     && S.speed < 0.20 && bearingRate > -0.05){
    const still = 1 - clamp(S.speed/0.20, 0, 1);
    const clavat = senseForca ? 1 : (1 - clamp(absT/(32*D2R), 0, 1));
    // acabada de virar, la vela nova flameja a sotavent i el vent de proa la fa caure
    const fall  = windN * still * clavat * (S.postVir > 0 ? 1 : 0.45 + 0.55*(1 - S.sheet)) * 0.85;
    // (v29) cau cap a la banda on penja la vela: amb la vela a la contra, per l'amura
    // nova (abans sign(t) la feia caure sempre per l'amura vella i la vela tornava)
    torque += tack * fall * (1 - neutre);
  }
  // posició neutra: la proa puja al vent per la banda on és i s'hi queda (vegeu `neutre`)
  if(neutre > 0){
    const parat = 1 - clamp(S.speed/0.25, 0, 1);
    torque += -Math.sin(t) * windN * neutre * parat * NEUTRA_K;
  }
  F.neutre = neutre;

  F.torque = orsaF*spdF;
  // Punt d'equilibri: quin wf faria orsaF = 0 amb l'escora i l'escota actuals.
  // És la posició del pes que manté el rumb — mai és el centre exacte.
  {
    const other = (S.heel>=0?S.heel:S.heel*0.45)*0.30*(flap?0.22:1) + (flap?0:(S.sheet-0.45)*0.42) + S.rake*0.62;
    const need = -other/(1.15*crewF*(flap?0.22:1));   // valor de wfEff desitjat
    // cerca del wf que dona aquest wfEff (monòton; 12 passos de bisecció)
    let lo=-1, hi=1;
    const fEff = w => wCurve(w)*(1 - 0.18*w*w);
    for(let i=0;i<12;i++){ const mid=(lo+hi)/2; (fEff(mid) < need) ? lo=mid : hi=mid; }
    F.wfBal = clamp((lo+hi)/2, -1, 1);
    F.balanced = Math.abs(S.wf - F.wfBal) < 0.12;
  }
  // Els dos flotadors fan que costi girar llançat i poc gairebé aturat.
  // Els dos flotadors, llargs i molt separats, ofereixen una superfície lateral
  // enorme: el patí té una estabilitat direccional altíssima i costa molt de
  // fer-lo girar, sobretot quan va llançat. En canvi, gairebé aturat els bucs
  // no mosseguen l'aigua: la rotació ja iniciada es conserva (i per això es
  // pot completar una virada, passant el vent per la proa amb la inèrcia).
  // Coeficients CALIBRATS contra temps de maniobra reals d'un patí: virada
  // amb la vela passant en 4-5 s, trasluixada en 8 s i gir d'uns 10°/s
  // navegant. Ja no hi ha «mode aprenentatge»: la navegació és sempre aquesta.
  const grip = 0.40 + 0.60*flow;                // adherència dels bucs
  const yawDamp = 1.60*grip
                + 4.4*clamp(S.speed/BUC.vGir, 0, 1)
                + 0.6*Math.abs(S.vLat)*8
                + 3.5*nK;                       // posició neutra: frena el gir
  // ESMORTEÏMENT QUADRÀTIC: fer girar el patí obliga els dos bucs, llargs i
  // separats, a travessar l'aigua de costat, i aquesta resistència creix amb
  // el quadrat de la velocitat de gir. És la que evita que el patí, gairebé
  // aturat, acabi rodant sobre si mateix com una baldufa.
  F.torqueTot = torque;   // parell total de gir (diagnòstic i proves)
  // Sense flux, el fre de rotació és molt més determinant, i encara més amb el
  // PES A POPA: les popes s'enfonsen, fan de pivot mullat i el patí aturat no
  // pot rodar sobre si mateix. En canvi, en una virada el pes va a PROA: els
  // bucs pivoten sobre les proes i el gir iniciat es pot completar.
  const pesPopa = clamp(-S.wf, 0, 1);
  const yawDamp2 = 1.9 + 10*(1 - flow)*pesPopa;
  S.angVel += (torque - S.angVel*yawDamp - S.angVel*Math.abs(S.angVel)*yawDamp2)*dt;
  S.angVel = clamp(S.angVel, -0.42, 0.42);   // ≈24°/s: mai gira com una baldufa
  // La zona morta només actua si tampoc hi ha parell: així no bloqueja
  // l'inici d'un gir, però evita que el patí roti indefinidament sol.
  if(Math.abs(S.angVel) < 0.008 && Math.abs(torque) < 0.02) S.angVel = 0;
  S.heading = normA(S.heading + S.angVel*dt);

  // --- Integració de la posició al món (avanç + deriva) ---
  const PXS = 190;                              // px de món per unitat de velocitat
  const fwx = Math.sin(S.heading), fwy = -Math.cos(S.heading);
  const ppx = Math.cos(S.heading), ppy =  Math.sin(S.heading);   // perpendicular (estribord)
  S.px += (fwx*S.speed + ppx*tack*S.vLat)*PXS*dt;
  S.py += (fwy*S.speed + ppy*tack*S.vLat)*PXS*dt;

  // --- Límit tou del món: al arribar a mar obert el patí ja ve gairebé aturat;
  // aquí només l'acabem d'adreçar i posem el topall de seguretat. ---
  if(edge>0){ S.vLat *= Math.max(0, 1 - edge*3.0*dt); S.heel *= Math.max(0, 1 - edge*2.4*dt); }
  if(S.py < -hardOut) S.py = -hardOut;
  S.px = clamp(S.px, -hardSide, hardSide);

  // --- MUR DE TERRA: en cap cas es pot navegar terra endins. El punt més
  // interior possible és el d'avarada (uns 0,8 eslores de la línia d'aigua).
  // Si el patí hi topa, queda clavat a la sorra i perd tota l'empenta. ---
  {
    const maxSand = shoreFn(S.px) + L*0.80;
    if(S.py > maxSand){
      S.py = maxSand;
      S.vLat = 0;
      if(Math.cos(S.heading) < 0.1) S.speed = 0;   // proa a terra: aturat del tot
    }
  }

  // --- Entrada a l'aigua / encallades / final de partida ---
  if(!S.everInWater){
    if(S.py < shY - L*1.05) S.everInWater = true;
  } else if(onSand){
    handleLanding();
  }
  if(S.py < -CH.len - L*0.6) S.beyondMouth = true;

  F.sailAng=sailAng; F.aoa=aoa; F.flap=flap; F.stall=stall; F.drive=drive; F.side=side; F.sideEsc=sideEsc;

  mouVela(dt, tack, sailAng, maxSail);

  // EL PAL: fixat a la coberta, només capcineja amb l'escora. El moviment és
  // petit, suau i acotat, i no pot invertir-se de cop en canviar d'amura.
  // Els OBENCS (laterals) i els ESTAIS (proa i popa) fixen el pal: amb prou
  // feines cedeix. Només un lleuger joc del cordam, molt suau i molt acotat.
  const MAST_LEAN_MAX = 0.028;                 // fracció d'eslora (topall dur)
  const leanTarget = clamp(S.heel * tack, -1, 1) * MAST_LEAN_MAX;
  let dLean = (leanTarget - S.mastLean) * Math.min(1, dt*1.6);
  const leanRate = 0.018 * dt;                 // el cordam no deixa que es tombi
  dLean = clamp(dLean, -leanRate, leanRate);
  S.mastLean = clamp(S.mastLean + dLean, -MAST_LEAN_MAX, MAST_LEAN_MAX);

  // INCLINACIÓ DEL PAL (rake), fixada amb mordasses: es mou lentament.
  S.rake += (S.rakeT - S.rake) * Math.min(1, dt*1.4);

  aixecaBuc(dt, tack, windN, edge);
}


const SB_Y = hl => hl*0.94;                 // barra just a l'extrem de popa dels flotadors
// La barra és CORBADA com un pont: al centre és el punt alt (cap a proa, y menor),
// i baixa cap als extrems. Per això la politja mai s'atura al mig.
const BAR_ARCH = 0.035;                     // alçada de l'arc (suau), en fraccions d'eslora
function barY(x, hl, hb, hw){
  const half = hb;                          // la barra arriba al centre de cada flotador
  const u = clamp(x/half, -1, 1);
  return SB_Y(hl) - (2*hl)*BAR_ARCH*(1 - u*u);   // crest al centre
}

/* ===== final de la física del simulador ===== */

const max0=v=>v>0?v:0,PI=Math.PI,M_PX=3.0867/190,U=8,RITME=2.5; // píxels del simulador a metres; unitats del joc per metre; quant s'accelera el temps al mar
const VENT={d:215*D2R,kn:12};              // garbí: ve del sud-oest. 0 = nord
let K,B=null,tr=0,escOpt=.6,estela=[],tVar=0,lloc=null,cop1=0,BOI=null,goig=0;
const FEL={s:.25,max:25,descans:240,v:.35}; // felicitat: punts per segon, màxim de cada tanda, segons fins que torna a donar-ne (S.gus.nav) i velocitat mínima (2 nusos)
const sorra=(x,y)=>K.ZT.some(z=>z.t=='s'&&x>z.bb.x&&y>z.bb.y&&x<z.bb.x+z.bb.w&&y<z.bb.y+z.bb.h&&K.dinsPol(z.p[0],x,y)),terra=(x,y)=>K.dinsAn(K.TERRA,x,y);
const varats=()=>(K.MON()?.FIX||[]).filter(o=>o.p=='pati'&&!o.fora);
const prop=()=>{const{P}=K;if(P.car||P.pati||P.aig||P.sub||P.rob||P.va||P.terra>0)return null;let m=null,d0=46;for(const o of varats()){const d=Math.hypot(o.x-P.x,o.y-P.y);if(d<d0){d0=d;m=o}}return m};
// Treure'l de la sorra: s'empeny fins que sura
function puja(o){const{P}=K,a=o.r;let d=40;while(d<420&&(terra(o.x+Math.cos(a)*d,o.y+Math.sin(a)*d)||K.topa(o.x+Math.cos(a)*d,o.y+Math.sin(a)*d,34)))d+=6;
 if(d>=420)return K.avis('Aquí no hi ha sortida al mar');o.fora=1;
 Object.assign(S,{mode:'mar',px:0,py:0,heading:a+PI/2,windFrom:VENT.d,windKn:VENT.kn,speed:0,vLat:0,angVel:0,heel:0,roll:0,rollV:0,wx:0,wxT:0,wf:0,wfT:0,sheet:.3,capsized:0,everInWater:true,beyondMouth:true,tacking:0,tackDir:0,postVir:0,rake:0,rakeT:0,board:1});
 const t=normA(S.heading-S.windFrom);S.sailSide=t<0?-1:1;S.pulley=S.sailSide;S.pulleyV=0;
 B={o,meu:o.meu,x:o.x,y:o.y,a,c:o.c,surt:0,x0:o.x,y0:o.y,d,tri:{x:o.x,y:o.y,a}};P.pati=B;P.salt=0;P.v=0;estela=[];K.cop(.3,300);K.avis(K.tactil()?'Apunta el joystick cap on vols anar. Vent de garbí':'Fletxes cap on vols anar. Vent de garbí');return true}
// Deixar de navegar sense tornar a la platja: detinguda o partida nova. El patí torna on era
function surt(){deixaV();queden=0;if(C.fase)deixa();treuVarat();if(!B)return;if(!B.meu)B.o.fora=0;K.P.pati=null;B=BOI=lloc=null;estela=[]}
function baixa(){if(!lloc)return;const{P}=K,q=lloc,meu=B.meu;P.pati=null;P.x=q.px;P.y=q.py;P.vx=P.vy=0;P.v=0;P.a=q.a+PI;if(meu){Object.assign(K.S().pati,{x:q.x,y:q.y,r:q.a});K.desa()}else K.MON().posaF({p:'pati',x:q.x,y:q.y,r:q.a,s:1,c:B.c,nostre:1});B=null;BOI=null;tOf=performance.now()+4e3;posaMeu();K.cop(.3,300);if(tornaV())tOf+=16e3;else K.avis(meu?'El teu patí queda aquí. Hi pots tornar a sortir quan vulguis':aprop(ZCLUB,620)?'Patí tornat al club. Gràcies!':'Patí varat. Hi pots tornar a sortir quan vulguis')}
// Prou a prop d'una platja per varar-hi: on aniria el patí (proa al mar) i on quedes tu
function buscaLloc(){lloc=null;for(let r=50;r<=150;r+=20)for(let k=0;k<16;k++){const a=k*PI/8,c=Math.cos(a),s=Math.sin(a),x=B.x+c*r,y=B.y+s*r;if(!sorra(x,y)||!sorra(x+c*42,y+s*42)||terra(x-c*r,y-s*r)&&r>60)continue;lloc={x:x+c*34,y:y+s*34,px:x+c*78,py:y+s*78,a:a+PI};if(K.topa(lloc.px,lloc.py,6)||hiSon()&&[lloc.x,lloc.px].some((x,i)=>Math.hypot(x-ZVER.x,(i?lloc.py:lloc.y)-ZVER.y)<62)){lloc=null;continue}return}}

// Mode fàcil: el joystick diu el rumb; el pes i l'escota es posen sols. Contra el vent no s'hi va: es queda a 45 graus
function facil(dt){const{IN,GIR}=K;let x=IN.r-IN.l,y=IN.b-IN.g;if(IN.j){x=IN.jx;y=IN.jy}const m=Math.min(1,Math.hypot(x,y));let gir=0;B.contra=false;
 if(m>.15){let h=Math.atan2(y,x)-GIR.a+PI/2;const t=normA(h-S.windFrom),NO=46*D2R;if(Math.abs(t)<NO){const ara=normA(S.heading-S.windFrom),cap=Math.abs(t)<12*D2R?Math.sign(ara)||1:Math.sign(t)||1;h=S.windFrom+cap*NO;B.contra=true}
  let e=normA(h-S.heading);if(Math.abs(e)>2.7)e=Math.abs(e)*(B.sentit||(B.sentit=Math.sign(e)||1));else B.sentit=Math.sign(e)||1;gir=clamp(e*2.2,-1,1)*(.38+.42*clamp(S.speed/.6,0,1))}
 B.gir=(B.gir||0)+(gir-(B.gir||0))*Math.min(1,dt*5);
 const t=normA(S.heading-S.windFrom),aT=Math.abs(t);if(aT>7*D2R&&aT<173*D2R){S.sailSide=t<0?-1:1;S.pulley+=(S.sailSide-S.pulley)*Math.min(1,dt*6)}
 if((tr-=dt)<0){tr=.15;const s0=S.sheet;let b=-9;for(let i=0;i<=12;i++){S.sheet=i/12;const d=aeroVela(aT).drive;if(d>b){b=d;escOpt=i/12}}S.sheet=s0}
 const roll=Math.abs(S.roll),vol=m>.15?escOpt*(roll>.42?clamp(1-(roll-.42)*2.2,.2,1):1):.05;S.sheet+=clamp(vol-S.sheet,-dt*1.1,dt*1.1);
 S.wfT=0;const b=-S.sailSide;S.wxT=b*(S.roll*b<-.05?1:.86);
 const h0=S.heading;S.angVel=0;return()=>{S.heading=normA(h0+B.gir*dt);S.angVel=0}}

function pas(dt){const{P}=K;
 if(B.surt<1){B.surt=Math.min(1,B.surt+dt/2.6);const u=B.surt,k=u*u*(3-2*u);B.x=B.x0+Math.cos(B.a)*B.d*k;B.y=B.y0+Math.sin(B.a)*B.d*k;if(!terra(B.x,B.y)&&Math.random()<dt*14)K.esquitx(B,3,26)}
 else{if((B.mar=(B.mar||0)+dt)>4&&!haNav()){segonaMa().n=1;K.desa()}
  if(B.mar>4&&obert()&&!verm().p){verm().p=1;K.desa()}
  S.windKn=VENT.kn*(1+.13*Math.sin(S.time*.31)+.08*Math.sin(S.time*.83+1));
  const n=2,h=dt/n;S.px=S.py=0;for(let i=0;i<n;i++){const fi=S.capsized>0?()=>{}:facil(dt/n);updateWeight(h);physics(h);fi()}
  B.a=S.heading-PI/2;const k=M_PX*U*RITME*(BOI?1:K.pressa());let vx=S.px*k,vy=S.py*k;B.x+=vx;B.y+=vy;P.vx=vx/dt;P.vy=vy/dt;S.px=S.py=0;
  const c=Math.cos(B.a),s=Math.sin(B.a);let toc=null;for(const q of[24,0,-24]){const o=K.topa(B.x+c*q,B.y+s*q,10);if(o&&(!toc||o.f>toc.f))toc=o}
  if(toc){B.x+=toc.nx*toc.f;B.y+=toc.ny*toc.f;const f=-(c*toc.nx+s*toc.ny);if(f>0){if(S.speed>.35&&S.time-cop1>1){cop1=S.time;K.cop(.45,260)}S.speed*=1-.7*f}}
  if((tVar-=dt)<0){tVar=.25;buscaLloc()}
  const v=Math.hypot(P.vx,P.vy);if(v>6&&(B.e=(B.e||0)+v*dt)>5){B.e=0;for(const q of[-1,1])estela.push({x:B.x-c*25-s*6.6*q,y:B.y-s*25+c*6.6*q,t:S.time,k:Math.min(1,v/70)});if(estela.length>260)estela.splice(0,2)}
  if(S.speed>.95&&Math.random()<dt*9)K.esquitx({x:B.x+c*24,y:B.y+s*24},2,20)}
 // El patró, assegut al buc de barlovent (o on té el pes)
 const c=Math.cos(B.a),s=Math.sin(B.a),l=B.surt<1?-34:S.wf*(S.wf>0?14:18)-5,w=B.surt<1?0:S.wx*7.2+Math.sign(S.wx)*(F.hike||0)*2.5,t=B.tri;t.x=B.x+c*l-s*w;t.y=B.y+s*l+c*w;t.seu=B.surt>=1&&Math.abs(S.wx)>.45&&S.capsized<=0;t.a=t.seu?B.a-Math.sign(S.wx)*PI/2:B.a;
 P.x=B.x;P.y=B.y;P.a=B.a;P.v=0;P.ale=Math.min(1,P.ale+dt/14);if(BOI)pasBoies(dt);
 {const g=K.S().gus;if(B.surt>=1&&S.speed>FEL.v&&S.capsized<=0&&!(g.nav>0)){K.alegra(FEL.s*dt);if((goig+=FEL.s*dt)>=FEL.max){goig=0;g.nav=FEL.descans;K.avis('Quin goig de navegar!')}}}}
// Volta a tres boies, contra rellotge
function boies(){const c=B,q=(a,d)=>({x:c.x+Math.cos(a)*d,y:c.y+Math.sin(a)*d}),mar=o=>o.x>200&&o.y>200&&K.segur(o)&&!terra(o.x,o.y)&&!K.topa(o.x,o.y,70);let bas=null;
 for(let k=0;k<24&&!bas;k++)for(const d of[1500,1100,800]){const a=B.a+(k%2?1:-1)*Math.ceil(k/2)*.26,p=[q(a,d*.45),q(a-.42,d),q(a+.42,d)];if(p.every(mar)){bas=p;break}}
 if(!bas)return K.avis('Aquí no hi ha prou mar: allunya\'t una mica');BOI={p:[...bas,bas[0]],i:0,t:0};K.G.dest=null;K.avis('Volta a les boies: ves cap a la taronja')}
function pasBoies(dt){const o=BOI.p[BOI.i];if(BOI.i)BOI.t+=dt;if(Math.hypot(o.x-B.x,o.y-B.y)<62){BOI.i++;K.nota(660,880);if(BOI.i==BOI.p.length){const t=Math.round(BOI.t);BOI=null;const S0=K.S(),r=S0.patiRec,mil=!r||t<r;if(mil){S0.patiRec=t;K.desa()}K.avis(`Volta feta en ${t} segons${mil?'. Rècord!':`. El teu rècord: ${r}`}`)}else K.avis(BOI.i==1?'Comença el temps!':`Boia ${BOI.i} de ${BOI.p.length}`)}}

/* ---- Dibuix ---- */
// pr: mentre es prepara a la sorra. pal i vela, de 0 (a terra) a 1 (posats)
function dibuixa(g,B,pr){const{inst,PL,Malla,gl,LLUENT,MAT}=g,roll=pr?0:S.roll*1.15,cr=Math.cos(roll),sr=Math.sin(roll),pv=(Math.sign(roll)||1)*6.6,blanc=[248,248,244];
 const malla=PL.patiViu||(g.nova('patiViu',M=>M.capsa(0,0,0,1,1,1,0,blanc)),PL.patiViu);
 // Escora: gira al voltant del buc que queda a l'aigua
 const R=(x,y,z)=>{const u=y-pv;return[x,pv+u*cr-z*sr,u*sr*1+z*cr]},Rn=(x,y,z)=>[x,y*cr-z*sr,y*sr+z*cr],M=new Malla(3000),TOMBA=.42*(pr||B.surt<1?0:B.incl=lerp(B.incl||0,clamp(S.boomDir*3,-1,1),.12)),quad=(p,nr,c,l=LLUENT)=>M.q(p.map(q=>R(q[0],q[1]+max0(q[2]-9)*TOMBA,q[2])),Array.isArray(nr[0])?nr.map(q=>Rn(...q)):Rn(...nr),null,c,l);
 const f=t=>2.7*(t<.16?.25+.75*Math.sqrt(t/.16):t>.8?Math.max(.08,1-((t-.8)/.2)**1.7):1),X=t=>-28+56*t,col=B.c||[47,111,176];
 for(const s of[-1,1]){const y=s*6.6;for(let i=0;i<12;i++){const a=i/12,b=(i+1)/12,A=f(a),D=f(b);for(const k of[-1,1]){quad([[X(a),y+k*A*.5,-1.5],[X(b),y+k*D*.5,-1.5],[X(b),y+k*D,3.6],[X(a),y+k*A,3.6]],[0,k*.98,.2],blanc);quad([[X(a),y,4.6],[X(b),y,4.6],[X(b),y+k*D,3.6],[X(a),y+k*A,3.6]],[0,k*.33,.94],col)}}}
 for(const x of[-17,-8,1,10,18])quad([[x-1.3,-7.3,5.2],[x+1.3,-7.3,5.2],[x+1.3,7.3,5.2],[x-1.3,7.3,5.2]],[0,0,1],[176,122,70],MAT);
 // Pal, sempre a la primera bancada de proa (x 18) i amb una mica de caiguda, i la vela: lligada al pal, gira amb boomDir, fa bossa cap a sotavent i flameja
 const PAL=[18,0],CIM=62,CAU=pr?(1-pr.pal)*1.5:0,pal=z=>[PAL[0]-2.5*z/CIM*Math.cos(CAU)-Math.sin(CAU)*(z-5),0,5+(z-5)*Math.cos(CAU)];for(let i=0;i<6;i++){const a=i*PI/3,b=(i+1)*PI/3,q=(a,z,r)=>{const p=pal(z);return[p[0]+Math.cos(a)*r,Math.sin(a)*r,p[2]]};quad([q(a,5,.65),q(b,5,.65),q(b,CIM,.35),q(a,CIM,.35)],[Math.cos(a),Math.sin(a),0],[206,210,212],MAT)}
 const dins=pr||B.surt<1?0:1,sd=pr?1:Math.sign(S.boomDir)||S.sailSide,fl=pr?1:S.capsized>0?0:(F.flapV??(F.flap?1:0)),lu=pr?0:F.luffV??F.luff??0,cl=pr?.2:Math.min(1,F.clV??F.cl??0),boom=pr?.35:S.boomDir,hv=pr?pr.vela:1,tw=F.twistV??F.twist??.1,NU=9,NV=9,T=pr?performance.now()/1e3*.7:S.time,pun=[];
 if(hv>.02){
 for(let j=0;j<=NV;j++){const v=j/NV,z=9+v*(CIM-10)*hv,p=pal(z),c=32*(1-v)**.92+.4,b=Math.abs(boom)+tw*v*.8,cb=Math.cos(b),sb=Math.sin(b),bossa=c*(.05+.10*cl)*(1-.75*fl),r=[];
  for(let i=0;i<=NU;i++){const u=i/NU,q=c*u,e=bossa*4*u*(1-u)**.8+(fl*.09*u+lu*.03*(1-u)*u*4)*c*Math.sin(u*7-T*15+v*4);r.push([p[0]-q*cb+e*sb,sd*(q*sb+e*cb),z+(1-v)*u*(u*2.2)-(.5*u)])}pun.push(r)}
 for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const a=pun[j][i],b=pun[j][i+1],c=pun[j+1][i+1],d=pun[j+1][i],p=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let m=[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];const l=Math.hypot(...m)||1,w=m[2]<0?-1:1;m=m.map(k=>k/l*w);m[2]=Math.abs(m[2])*.6+.45;quad([a,b,c,d],m,j==3?col:j%3==2?[226,228,226]:[250,250,247],MAT)}
 // Escota
 {const e=pun[0][NU],o=[-26,(pr?3:S.pulley*6),5];quad([[e[0],e[1]-.35,e[2]],[e[0],e[1]+.35,e[2]],[o[0],o[1]+.35,o[2]],[o[0],o[1]-.35,o[2]]],[0,0,1],[210,60,50],MAT)}}
 gl.bindBuffer(gl.ARRAY_BUFFER,malla.vb);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(M.b,0,M.n*28),gl.DYNAMIC_DRAW);malla.n=M.n;gl.bindBuffer(gl.ARRAY_BUFFER,null);
 const bal=Math.sin(S.time*1.7)*.5;inst(malla,B.x,B.y,pr?1.6:.8+bal*dins,B.a+(pr?0:Math.sin(S.time*1.1)*.012),1,1,1);return{pv,sr}}
function pinta3D(g){const{inst,pt,B1,PL,LLUENT,MAT,PER,n}=g,{pv,sr}=dibuixa(g,B);
 if(!PL.boia)g.nova('boia',M=>{M.tub(0,0,0,16,5.5,3.6,[255,255,255],LLUENT,255,12);M.bola(0,0,16,3.6,3.6,2,[255,255,255],LLUENT,255,12,4,0);M.tub(0,0,17,9,.5,.4,[60,60,64],MAT,0,6)});
 {const t=B.tri,y=-Math.sin(B.a)*(t.x-B.x)+Math.cos(B.a)*(t.y-B.y),alt=B.surt<1?0:Math.max(0,(y-pv)*sr);PER.posa(t,{roba:'#ff5a36',pell:'#e5b48c',cab:'#0b0b0d',mena:'prota',z:B.surt<1?0:t.seu?alt+.5:alt+5.2})}
 for(const e of estela){const u=(S.time-e.t)/5;if(u<1){const A=.34*e.k*(1-u)**1.5*(1-n*.4);pt(B1,e.x,e.y,.6,4.5+u*9,.9*A,.97*A,A,A,e.x,4.5+u*9,2)}}estela=estela.filter(e=>S.time-e.t<5);
 if(BOI)BOI.p.forEach((o,i)=>{if(i<3&&g.dins(o,60))inst(PL.boia,o.x,o.y,Math.sin(S.time*1.6+i)*1.2,0,1.5,1.5,1.5,(BOI.i%3==i)?[240,110,30]:[245,205,40])})}

/* ===== El Club Ocata Vent =====
   Per navegar cal anar-hi de dia: en Jordi et deixa un patí, agafes una vela, el prepares i l'arrossegues fins a l'aigua.
   Posicions mesurades a l'ortofoto de l'ICGC. u: al llarg de la costa, cap a llevant; v: cap al mar. Tot en unitats del joc */
const cl=(u,v)=>[CLUBV.x+u*CLUBV.c-v*CLUBV.s,CLUBV.y+u*CLUBV.s+v*CLUBV.c],AU=Math.atan2(CLUBV.s,CLUBV.c),MAR=AU+PI/2;
const CASETES=[{u:-56,v:-22,w:44,d:124,h:27},{u:63,v:-18,w:49,d:140,h:30}],LLOC={jordi:[4,4],parla:[4,24],vela:[63,64],pati:[10,236]};
const persona=(p,a,o)=>{const[x,y]=cl(...p);return{x,y,a,a0:a,v:0,ph:0,...o}};
const JORDI=persona(LLOC.jordi,MAR,{n:.37,roba:'#1f62b0',pan:'#e4dcc8',pell:'#cf9a6c',cab:'#5b4a3a',man:7.3});
const ZCLUB=(([x,y])=>({k:'club',id:'club',n:'Club Ocata Vent',x,y,per:[16421,15267],r:28,col:'#0b62ad'}))(cl(...LLOC.parla));
const T_PREP=7,VPES=32; // segons que cal per preparar el patí i velocitat arrossegant-lo
// fase: 0 cal parlar amb en Jordi · 1 agafar la vela · 2 portar-la al patí · 3 preparar-lo · 4 arrossegar-lo · 5 navegant o amb el patí varat en una platja
let C={fase:0,t:0,tira:false},zp=null;
const patiClub=()=>{const[x,y]=cl(...LLOC.pati);return{x,y,r:MAR,a:MAR,c:[196,34,26],nostre:1}};let PC=patiClub();
const aprop=(o,d)=>Math.hypot(o.x-K.P.x,o.y-K.P.y)<d,popa=()=>({x:PC.x-Math.cos(PC.r)*37,y:PC.y-Math.sin(PC.r)*37}),obert=()=>K.nit()<.45;
function marca(q,n,r=20){const Z=K.ZONES,i=Z.indexOf(zp);if(i>=0)Z.splice(i,1);if(K.G.dest==zp)K.G.dest=null;zp=q?{k:'club',mis:1,id:'pasclub',n,x:q.x,y:q.y,r,col:'#ff8a1f'}:null;if(zp)Z.push(zp)}
function fase(f){C={fase:f,t:0,tira:false};if(K.P.fa=='dona')K.P.fa=null;
 if(f==1){const[x,y]=cl(...LLOC.vela);marca({x,y},'La vela')}else if(f==2)marca(popa(),'El teu patí');else marca(null)}
// Es deixa a mitges: detinguda, partida nova, amb un cotxe o massa lluny
function deixa(txt){fase(0);PC=patiClub();if(txt)K.avis(txt)}
function treuVarat(){for(const o of K.MON()?.FIX||[])if(o.nostre)o.fora=1}
/* El patí de segona mà: un cop has navegat, en Jordi te'n ven un. Es queda a la sorra on el varis, ja muntat, i surts quan vulguis, també de nit.
   S.pati = {n: ja has navegat, dit: en Jordi ja t'ha avisat pel telèfon, meu: comprat, x, y, r: on és} */
const SM={preu:1950,lloc:[-44,400],c:[250,250,248]},ZMEU={k:'club',id:'meupati',n:'El teu patí',x:0,y:0,per:[16421,15267],r:26,col:'#1868be'};let meuF=null,tOf=0;
const segonaMa=()=>K.S().pati||(K.S().pati={n:0}),teMeu=()=>!!K.S().pati?.meu,haNav=()=>{const s=K.S();return!!(s.pati?.n||s.patiRec||s.verm||s.gus?.nav)},ofereix=()=>haNav()&&!teMeu();
const alClub=()=>{const[x,y]=cl(...SM.lloc);Object.assign(segonaMa(),{x,y,r:MAR});K.desa();posaMeu()};
// El patí és on diu la partida, també si se'n carrega una altra
function posaMeu(){const m=K.MON(),q=K.S().pati,vol=!!(m&&q?.meu&&!B?.meu);if(meuF&&(!vol||meuF.x!=q.x||meuF.y!=q.y)){meuF.fora=1;meuF=null}
 if(vol&&!meuF){m.posaF(meuF={p:'pati',x:q.x,y:q.y,r:q.r,s:1,c:SM.c,meu:1})}
 const Z=K.ZONES,i=Z.indexOf(ZMEU);if(vol){ZMEU.x=q.x-Math.cos(q.r)*12;ZMEU.y=q.y-Math.sin(q.r)*12;if(i<0)Z.push(ZMEU)}else if(i>=0){Z.splice(i,1);if(K.G.dest==ZMEU)K.G.dest=null}
 if(ofereix()&&!segonaMa().dit&&K.G.on&&!K.G.est&&!K.P.pati&&!V.f&&!(C.fase>0&&C.fase<5)&&obert()&&performance.now()>tOf){segonaMa().dit=1;K.desa();K.diu('jordi',`T'ha agradat navegar? Tinc un patí de segona mà per a tu, per ${K.euros(SM.preu)}. Passa pel club i en parlem`,JORDI)}}
const anarHi=()=>{K.G.dest=ZMEU;K.avis('Ruta cap a: El teu patí')};
function compra(){if(!K.paga(SM.preu,'Patí de segona mà'))return;segonaMa().meu=1;alClub();K.tanca();anarHi();K.avis('El patí blanc ja és teu! És a la sorra, davant del mar')}
const TITOL='<h2>En Jordi, del Club Ocata Vent</h2>';
function parlaMeu(){const q=K.S().pati,[x,y]=cl(...SM.lloc),lluny=Math.hypot(q.x-x,q.y-y)>400;
 K.plafo(TITOL+`<p>${lluny?"El teu patí blanc no és aquí, el vas deixar en una altra platja. Vols que te'l portem al club?":"El teu patí blanc és a la sorra, a punt per sortir. Bon vent!"}</p>`,[lluny?['Porteu-lo al club',()=>{K.tanca();alClub();anarHi()}]:['Anar al meu patí',()=>{K.tanca();anarHi()}]])}
function ofereixMeu(){segonaMa().dit=1;const falta=SM.preu-K.tinc();K.plafo(TITOL+`<p>T'ha agradat navegar, eh? Tinc un patí català de segona mà, blanc i ben cuidat. Si te'l quedes, el tindràs a la sorra ja muntat i <b>sortiràs quan vulguis</b>, també de nit.</p><div class="fila"><span>Patí de segona mà<br><b>${K.euros(SM.preu)}</b></span><span>Tens<br>${K.tens()}</span></div>${falta>0?K.falten(SM.preu):''}`,[...(falta>0?[]:[[`Comprar-lo · ${K.euros(SM.preu)}`,compra]]),["Avui, el prestat",presta]])}
function parla(){const{G}=K;if(G.est)return K.avis('Primer despista la policia');
 if(!obert())return K.avis(K.CFG.hora=='nit'?"El club obre de dia. Canvia l'hora a ⋮ > Aspecte":'El club està tancat. En Jordi hi és de dia');
 if(!K.MON())return K.avis('Aquest dispositiu no pot mostrar el patí');
 if(teMeu())return parlaMeu();if(ofereix())return ofereixMeu();presta()}
function presta(){K.plafo(`<h2>En Jordi, del Club Ocata Vent</h2><p>Bon dia! Vols sortir a navegar? Fa garbí, un dia perfecte. Et deixo un patí català, però te l'has de preparar tu:</p><p><b>1.</b> Agafa una vela, davant de la caseta gran.<br><b>2.</b> Porta-la al patí vermell i prepara'l.<br><b>3.</b> Arrossega'l fins a l'aigua i ja navegues.</p>`,[['Som-hi!',()=>{K.tanca();treuVarat();PC=patiClub();fase(1);K.nota(660,880);K.avis('Agafa una vela: és al cercle taronja')}]])}
const agafaVela=()=>{fase(2);K.nota(520,660);K.avis('Porta la vela al patí vermell, davant del mar')};
const prepara=()=>{const{P}=K;fase(3);const[u,v]=[LLOC.pati[0]-19,LLOC.pati[1]+4];[P.x,P.y]=cl(u,v);P.a=AU;P.v=0;P.vx=P.vy=0;P.fa='dona'};
const agafaPati=()=>{const{P}=K,q=popa();C.tira=true;P.x=q.x;P.y=q.y;P.a=PC.r;P.v=0;marca(null);K.avis(K.tactil()?"Porta el joystick cap al mar per arrossegar-lo":'Fletxes cap al mar per arrossegar-lo')};
// Com pasPersona mentre es prepara o s'arrossega el patí. Retorna fals si la protagonista va lliure
function aTerra(dt){const{P,IN,GIR}=K;if(pasVermut(dt))return true;if(C.fase==3){C.t+=dt;P.v=0;if(C.t>=T_PREP){fase(4);const q=popa();marca(q,'Arrossega\'l');K.nota(660,784,988);K.avis("Patí a punt! Arrossega'l fins a l'aigua")}return true}
 if(C.fase!=4||!C.tira)return false;
 let x=IN.r-IN.l,y=IN.b-IN.g;if(IN.j){x=IN.jx;y=IN.jy}const m=Math.min(1,Math.hypot(x,y));P.v=0;
 if(m>.15){const e=normA(Math.atan2(y,x)-GIR.a-PC.r);PC.r=normA(PC.r+clamp(e*2,-1,1)*m*dt);const v=VPES*m*max0(Math.cos(e))*dt,c=Math.cos(PC.r),s=Math.sin(PC.r);PC.x+=c*v;PC.y+=s*v;
  let toc=null;for(const q of[22,0,-22]){const o=K.topa(PC.x+c*q,PC.y+s*q,8);if(o&&(!toc||o.f>toc.f))toc=o}if(toc){PC.x+=toc.nx*toc.f;PC.y+=toc.ny*toc.f}
  C.t+=v;if(C.t>16){C.t=0;K.cop(.07,500)}P.v=v/dt}
 const q=popa();P.x=q.x;P.y=q.y;P.a=PC.r;PC.a=PC.r;
 if(!terra(PC.x+Math.cos(PC.r)*36,PC.y+Math.sin(PC.r)*36)&&puja({...PC}))fase(5);return true}
// Un cop per marcador: si se'n va, deixa el patí
function vigila(){const{P,G}=K;posaMeu();if(!C.fase||C.fase==5)return;if(P.car)return deixa('Has deixat el patí. Torna a parlar amb en Jordi');
 if(!aprop(PC,1100))return deixa('Ets massa lluny: en Jordi ha desat el patí')}
// La línia de dalt: què toca fer ara
const text=()=>K.G.cursa||K.P.car||K.P.pati?'':textV()||['','Patí: agafa la vela, davant de la caseta gran','Patí: porta la vela al patí vermell','Preparant el patí…',"Patí: arrossega'l fins a l'aigua",''][C.fase];
// Botons a peu. Retorna cert si no n'hi ha d'haver cap més
function botonsClub(A){if(V.f){A.length=0;if(V.f==4)A.push(['Aixecar-te',deixaV]);return true}const{P}=K,lliure=!P.aig&&!P.rob&&!P.va&&!(P.terra>0)&&!(P.salt>0);if(C.fase==3){A.length=0;return true}
 if(C.fase==4&&C.tira){A.length=0;A.push(['Deixar-lo anar',()=>{C.tira=false;marca(popa(),"Arrossega'l")}]);return true}
 if(!lliure)return false;
 if(C.fase==1&&zp&&aprop(zp,44))A.unshift(['Agafar la vela',agafaVela]);
 else if(C.fase==2&&(aprop(PC,62)))A.unshift(['Preparar el patí',prepara]);
 else if(C.fase==4&&aprop(PC,62))A.unshift(['Arrossegar',agafaPati]);
 else if((C.fase==0||C.fase==5)&&aprop(ZCLUB,46))A.unshift(['Parlar amb en Jordi',parla]);return false}
const capAlClub=()=>{K.G.dest=ZCLUB;K.avis('Ruta cap a: Club Ocata Vent')};
const xerres=()=>[...xerresV(),...(obert()&&aprop(JORDI,260)?[{q:JORDI,nom:'Jordi',col:'#0b62ad',t:!aprop(JORDI,130)||K.P.pati?'':['Vols navegar?','La vela, allà!','Bona vela!','','Bon vent!','Com ha anat?'][ofereix()&&C.fase%5==0?6:C.fase]??'Tinc un patí per a tu!'}]:[])];

/* Dibuix del club. Les peces, amb x = u i y = v */
function peces(g){const{nova,LLUENT,MAT}=g,bl=[244,245,243],bv=[28,98,172],gr=[168,176,184],fu=[166,122,78];
 nova('club',M=>{for(const[i,q]of CASETES.entries()){const{u,v,w,d,h}=q,t=i?gr:[240,242,242];M.capsa(u,v,0,w,d,h,0,bl,MAT,0,1,t);
   // Franja blava, portes i juntes dels mòduls; la coberta, amb plecs
   M.capsa(u,v,0,w+.6,d+.6,7,0,bv);const N=i?4:3;for(let k=0;k<N;k++){const y=v-d/2+d*(k+.5)/N;for(const s of[-1,1]){M.capsa(u+s*w/2,y,0,1.2,d/N*.5,h-6,0,k%2^i?bv:[226,230,232]);M.capsa(u+s*w/2,y,h-5,1.4,d/N*.5,1.4,0,[70,76,84])}if(k)M.capsa(u,v-d/2+d*k/N,h,w+1,1.4,.8,0,[150,158,166])}
   for(let y=v-d/2+4;y<v+d/2-2;y+=i?5:8)M.capsa(u,y,h,w-2,.9,.5,0,i?[142,150,160]:[214,219,222]);for(const s of[-1,1]){M.capsa(u+s*(w/2-.6),v,h,1.2,d,1.6,0,i?[120,130,142]:bv);M.capsa(u,v+s*(d/2-.6),h,w,1.2,1.6,0,i?[120,130,142]:bv)}
   M.capsa(u,v+d/2,0,w*.55,1.2,h-7,0,i?bv:[206,212,216])}
  // Terra de lloses entre les dues casetes i el pal amb la bandera
  M.capsa(2,-22,0,69,96,.35,0,[186,182,172]);for(let y=-66;y<26;y+=12)M.capsa(2,y,.36,69,.5,.05,0,[158,154,146]);
  // Penjador de les veles
  for(const s of[-1,1]){M.capsa(63+s*21,57.5,0,1.6,6,13,0,fu)}M.capsa(63,57.5,11,44,1.4,1.4,0,fu);M.capsa(63,57.5,5,44,1.4,1.4,0,fu)});
 nova('vela_enr',M=>{M.tub(-22,0,0,.01,2,2,bl,MAT,0,8);for(let i=0;i<8;i++){const a=i*PI/4,b=(i+1)*PI/4,P=(x,t,r)=>[x,Math.cos(t)*r,2.2+Math.sin(t)*r];for(const[x0,x1,r0,r1,c]of[[-22,-8,1.4,2.2,bl],[-8,-5,2.3,2.3,bv],[-5,8,2.2,2,bl],[8,11,2.1,2.1,bv],[11,24,2,1,bl]])M.q([P(x0,a,r0),P(x1,a,r1),P(x1,b,r1),P(x0,b,r0)],[0,Math.cos(a+PI/8),Math.sin(a+PI/8)],null,c,MAT)}});
 nova('caiac',M=>{M.bola(0,0,2,2.9,18,2.6,[255,255,255],LLUENT,255,8,5,-.8);M.bola(0,1,3.6,1.7,4.4,1.3,[34,36,40],MAT,0,8,4,0)});
 nova('barca_club',M=>{// barca de vela lleugera, tapada amb la lona, sobre el carretó
  M.capsa(-2,0,0,30,9,2,0,[92,96,102]);for(const s of[-1,1])M.tub(-6,s*7,0,.01,2,2,[30,30,32],MAT,0,8);M.capsa(-4,0,2,34,12.5,4.4,0,[255,255,255],LLUENT,255,1.03);for(const s of[-1,1])M.q([[13,s*6.3,2],[23,0,3],[23,0,6.4],[13,s*6.4,6.4]],[.5,s*.8,.2],null,[255,255,255],LLUENT,255);
  M.q([[13,-6.4,6.4],[23,0,6.4],[23,0,6.4],[13,6.4,6.4]],[0,0,1],null,[255,255,255],MAT,255);M.q([[-21,-6.4,6.4],[13,-6.4,6.4],[13,0,8.6],[-21,0,8.2]],[0,-.35,.94],null,[255,255,255],MAT,255);M.q([[-21,0,8.2],[13,0,8.6],[13,6.4,6.4],[-21,6.4,6.4]],[0,.35,.94],null,[255,255,255],MAT,255);M.capsa(-2,0,8.4,46,1,1,0,[176,182,188],LLUENT)});
 nova('cata_club',M=>{for(const s of[-1,1]){M.bola(0,s*8,2.6,23,2.3,2.8,bl,LLUENT,0,12,5,-.9)}for(const x of[-13,9])M.capsa(x,0,4.6,1.6,17,1.2,0,[150,156,162],LLUENT);M.capsa(-2,0,4.9,21,13.6,.5,0,[255,255,255],MAT,255);M.tub(9,0,5.4,66,.55,.3,[196,200,204],MAT,0,6,-5);M.capsa(-5,1.5,6,27,1.2,1.2,.05,[214,218,220])});
 nova('bandera_club',M=>{M.tub(0,0,0,44,.7,.5,[222,224,226],MAT,0,6);for(let i=0;i<6;i++){const x=i*4,y=t=>Math.sin(t*.55)*1.5;M.q([[x,y(i),31],[x+4,y(i+1),31],[x+4,y(i+1),43],[x,y(i),43]],[.2,-.6,.75],null,i<2?bl:i<4?bv:bl,MAT)}})}
// Es crida a cada fotograma, abans de PER.puja()
const TONS=[[250,250,247],[238,235,226],[246,246,246],[226,228,230],[250,250,247],[214,206,190],[246,246,246],[96,98,104],[250,250,247],[238,235,226]],TELES=[[206,204,196],[70,62,60],[214,214,210],[52,54,60],[196,52,46],[224,222,214],[84,76,70]];
function club3D(g){vermut3D(g);const{inst,PL,PER}=g,{P}=K,FIX=K.MON()?.FIX;if(FIX&&!FIX.club){FIX.club=1;for(const o of FIX)if(!o.nostre&&!o.meu&&!'pati veler llanxa'.includes(o.p)){const x=o.x-CLUBV.x,y=o.y-CLUBV.y,u=x*CLUBV.c+y*CLUBV.s,v=y*CLUBV.c-x*CLUBV.s;if(u>CLUBV.u0-14&&u<CLUBV.u1+14&&v>CLUBV.v0-14&&v<CLUBV.v1+14||Math.abs(u)<CLUBV.carril&&v>0&&v<520)o.fora=1}}
 if(!g.dins({x:CLUBV.x+22,y:CLUBV.y+70},330)&&!g.dins(PC,90))return;if(!PL.club)peces(g);
 inst(PL.club,CLUBV.x,CLUBV.y,0,AU,1,1,1);{const[x,y]=cl(-22,-82);inst(PL.bandera_club,x,y,0,AU,1,1,1)}
 [[238,196,32],[36,96,176],[226,74,40],[244,150,30],[60,160,90],[238,196,32],[200,44,60],[240,240,236]].forEach((c,i)=>{const[x,y]=cl(-22+i*7.2,-64+i%3);inst(PL.caiac,x,y,.4,AU+(i%2?.05:-.04),1,1,1,c)});
 for(let i=0;i<10;i++)for(const k of[0,1]){if(k&&i==9)continue;const[x,y]=cl(k?-42:-90,60+i*16.2+k*3),q=(i*7+k*3)%10;inst(PL.barca_club,x,y,0,AU+PI*(k?0:1)+(q-4.5)*.012,1,1,1,TONS[q])}
 for(let i=0;i<7;i++)for(const k of[0,1]){if(k&&i>5)continue;const[x,y]=cl(k?111:62,88+i*21+k*6),q=(i*3+k*2)%7;inst(PL.cata_club,x,y,0,AU+(q-3)*.02,1,1,1,TELES[q])}
 const pres=C.fase>=2;for(let i=0;i<4;i++){if(i==1&&pres&&C.fase<6)continue;const[x,y]=cl(63+i%2,57.5+(i>1?4:-3)+(i%2)*1.5);inst(PL.vela_enr,x,y,i%2?12.4:6,AU,.9,.9,.9)}
 if(obert()&&!JORDI.absent)PER.posa(JORDI,JORDI);
 // La vela a l'espatlla, i el patí que et deixen
 if(C.fase==2&&!P.car){const c=Math.cos(P.a),s=Math.sin(P.a);inst(PL.vela_enr,P.x-s*3.2-c*2,P.y+c*3.2-s*2,13.5,P.a,.9,.9,.9)}
 if(C.fase<5&&!P.pati){const k=C.fase==3?C.t/T_PREP:C.fase>3?1:0;dibuixa(g,PC,{pal:clamp(k/.42,0,1),vela:clamp((k-.45)/.5,0,1)})}}
// Els noms de les cobertes: [text, x, y, z, amplada, angle]
const retols=()=>['CLUB','OCATA','VENT'].map((t,i)=>[t,...cl(-56,-22-124/3+i*124/3),28.6,40,AU]);

/* ===== El vermut amb la Thaïs =====
   El dia que surts en patí, la Thaïs i en David, la seva parella, fan el vermut a primera línia de mar, a llevant del carril del club.
   En tornar a terra i acostar-t'hi, t'abraça i t'hi convida: seus amb ells i puja la felicitat. De nit se'n van.
   S.verm = {p: 1 mentre t'esperen, n: vegades que hi has fet el vermut} · S.gus.verm: segons fins que torna a donar tota la felicitat */
const VER={lloc:[128,464],prop:44,veu:460,abr:3.6,T:16,fel:20,felV:40,descans:240}; // lloc (u, v) · distàncies: a quina t'abraça i a quina et crida · segons d'abraçada i de vermut · felicitat de cada cosa
const lv=(u,v)=>cl(VER.lloc[0]+u,VER.lloc[1]+v),cap=(u,v)=>AU+Math.atan2(-v,-u);
const SEIENTS=[[-12,-3],[1,-13],[13,-2]].map(([u,v])=>{const[x,y]=lv(u,v);return{x,y,a:cap(u,v+3)}});
const nouSeient=(i,o)=>({...SEIENTS[i],a0:SEIENTS[i].a,v:0,ph:0,seu:1,extres:{ma:[null,'got']},...o});
// Ella, rossa, amb els cabells fins a les espatlles i un vestit d'estiu; ell, calb, amb ulleres de sol i un gran somriure
const THAIS=nouSeient(0,{n:.18,cara:1,roba:'#b3123a',pan:'#b3123a',pell:'#e3b18c',cab:'#e2b85c',man:1.2,baix:6.6,extres:{cap:['rossa'],pit:['collaret'],ma:[null,'got']}}),DAVID=nouSeient(1,{n:.74,cara:40,roba:'#f4f1e8',pan:'#2f5d8c',pell:'#d9a27c',cab:'#d9a27c',man:2.7,baix:4.6,extres:{cap:['ulleres_somriure'],ma:[null,'got']}});
const ZVER=(([x,y])=>({k:'club',mis:1,id:'verm',n:'La Thaïs',x,y,per:[16421,15267],r:26,col:'#d6336c'}))(lv(0,8));
let V={f:0,t:0},queden=0; // f: 0 fan el vermut · 1 et ve a abraçar · 2 us abraceu · 3 aneu cap a la taula · 4 vermut
const verm=()=>K.S().verm||(K.S().verm={p:0,n:0}),espera=()=>!!K.S().verm?.p&&obert()&&!THAIS.absent,hiSon=()=>V.f>0||(queden||!!K.S().verm?.p)&&obert();
const lliureV=()=>{const{P,G}=K;return!(P.car||P.pati||P.vol||P.aig||P.sub||P.rob||P.va||P.abr||P.ab||P.cul||P.balla||P.terra>0||P.salt>0||G.est||G.cursa||G.mort||C.fase>0&&C.fase<5||K.rellotge())};
const va=(o,x,y,v,dt)=>{const d=Math.hypot(x-o.x,y-o.y),q=Math.min(d,v*dt);if(d<.6)return true;o.a=Math.atan2(y-o.y,x-o.x);o.x+=Math.cos(o.a)*q;o.y+=Math.sin(o.a)*q;return false},mira=(o,q,dt)=>{o.a+=clamp(normA(Math.atan2(q.y-o.y,q.x-o.x)-o.a),-5*dt,5*dt)};
// Sense got vol dir dreta: llavors es veu la faldilla del vestit
const got=(o,hi)=>{o.extres.ma[1]=hi?'got':null;if(o==THAIS)o.extres.pit=hi?['collaret']:['collaret','faldilla']},seuT=()=>{Object.assign(THAIS,SEIENTS[0],{seu:1,fa:null});got(THAIS,1);THAIS.balla=null};
// Deixar-ho estar: quan s'acaba, si et mous o si passa alguna cosa
function deixaV(){if(!V.f)return;const{P}=K;if(V.festa){V={f:0,t:0};P.fa=P.abr=null;if(N)tornaABallar();return}if(V.f==4&&!P.car){[P.x,P.y]=lv(15,12);P.a=MAR}V={f:0,t:0};P.seu=0;P.fa=P.abr=null;DAVID.fa=null;seuT()}
// Des de pasPersona. Cert mentre la Thaïs t'abraça o seus amb ells
function pasVermut(dt){const{P,IN}=K,d=Math.hypot(THAIS.x-P.x,THAIS.y-P.y);
 if(!V.f){if(N)return pasFesta(dt);if(!espera())return false;const v=lliureV()&&d<VER.veu;
  if(v&&d<VER.prop){V={f:1,t:0};P.v=0;P.fa=null;THAIS.seu=0;THAIS.fa=null;got(THAIS,0);K.nota(523,659);K.avis('«Ei! Que bé que has tornat! Vine aquí!»');return true}
  // Es posa dreta i et crida
  if(v){if(THAIS.seu){[THAIS.x,THAIS.y]=lv(-20,7);THAIS.seu=0;got(THAIS,0)}THAIS.fa='crida';mira(THAIS,P,dt)}else if(!THAIS.seu)seuT();return false}
 if(P.car||P.aig||P.terra>0||K.G.est){deixaV();return false}
 P.v=0;V.t+=dt;const S0=K.S(),k=V.k;
 if(V.f==1){if(d>3.9&&V.t<4){const a=Math.atan2(P.y-THAIS.y,P.x-THAIS.x),q=Math.min(42*dt,d-3.7);THAIS.a=a;P.a=a+PI;THAIS.x+=Math.cos(a)*q;THAIS.y+=Math.sin(a)*q;return true}
  V={f:2,t:0,a:Math.atan2(P.y-THAIS.y,P.x-THAIS.x),festa:V.festa,k:S0.gus.verm>0&&!V.festa?.4:1};P.abr={t:0,z:0};P.fa='abra0';THAIS.fa='abra1';return true}
 if(V.f==2){const u=(a,b)=>{const x=clamp((V.t-a)/(b-a),0,1);return x*x*(3-2*x)},a=V.a+2*PI*u(.7,3);P.abr.t=V.t;P.abr.z=3*u(.45,.9)*(1-u(2.9,3.4));P.x=THAIS.x+Math.cos(a)*3.7;P.y=THAIS.y+Math.sin(a)*3.7;P.a=a+PI;THAIS.a=a;K.alegra((V.festa?FES.fel:VER.fel)*k*dt/VER.abr);
  if(V.t>=VER.abr){P.abr=P.fa=THAIS.fa=null;if(V.festa){V={f:0,t:0};tornaABallar();K.alegra(0,'La Thaïs i en David, de festa! Balla amb ells');K.desa();return true}V={f:3,t:0,k};}return true}
 if(V.f==3){const[x,y]=lv(24,6),[tx,ty]=lv(-12,8);
  // Hi va donant la volta a la taula, per la banda del mar
  const w=V.pas?SEIENTS[2]:{x,y};if(!V.dreta){const[mx,my]=lv(4,18);if(va(P,mx,my,40,dt)||V.t>5)V.dreta=1}else if(va(P,w.x,w.y,40,dt)||V.t>10){if(V.pas)V.jo=1;V.pas=1}
  if(THAIS.v>=0&&!V.ella){if(va(THAIS,tx,ty,36,dt)||V.t>6){V.ella=1;seuT()}}
  if(V.jo&&V.ella){Object.assign(P,SEIENTS[2]);P.seu=1;V={f:4,t:0,k};K.nota(784,988,1175);if(S0.verm){S0.verm.p=0;S0.verm.n=(S0.verm.n||0)+1}queden=1;S0.gus.verm=VER.descans;K.desa()}return true}
 // Vermut: glops per torns i, entremig, patates. Si et mous, t'aixeques
 const m=IN.l||IN.r||IN.g||IN.b||IN.j&&Math.hypot(IN.jx,IN.jy)>.3;if(!m)V.net=1;if(m&&V.net){deixaV();return false}
 const h=Math.min(dt,VER.T-V.t+dt);K.alegra(VER.felV*k*Math.max(0,h)/VER.T);[P,THAIS,DAVID].forEach((o,i)=>o.fa=gest(V.t+i*1.9));
 if(V.t>=VER.T){P.ale=1;P.cansat=false;deixaV();K.alegra(0,'Quin vermut més bo! Gràcies, Thaïs i David!');K.desa()}return true}
// Quan beu i quan agafa una patata cadascú
const gest=t=>{const u=(t%6+6)%6;return u<1.7?'beu':u>3&&u<4.3?'menja':null};
// Un cop per marcador i per fotograma: la marca al mapa, i qui es queda o se'n va
function vigilaV(){vaDeFesta();if(N&&!V.f)balla();const Z=K.ZONES,i=Z.indexOf(ZVER),vol=espera()&&!V.f;if(vol&&i<0)Z.push(ZVER);else if(!vol&&i>=0){Z.splice(i,1);if(K.G.dest==ZVER)K.G.dest=null}
 if(queden&&!V.f&&(!obert()||!aprop(ZVER,1200)))queden=0}
const textV=()=>V.f==1||V.f==2?"La Thaïs t'abraça":V.f>2?'Fent el vermut amb la Thaïs':espera()&&!V.f&&!K.P.pati&&aprop(ZVER,1500)?"La Thaïs et crida des de la vora de l'aigua":'';
// En tornar a terra
function tornaV(){if(!espera())return false;if(!K.G.dest)K.G.dest=ZVER;K.avis("Mira, la Thaïs! Et crida des de la vora de l'aigua");return true}
const FRASES=[[1,.4,3.6,'Soc en David. Salut!'],[1,4.4,7,'Patates?'],[0,7.4,10.4,'Com era el mar?'],[0,11,14.5,'A la nit, tots de festa al port!']];
const NDAV=lv(4,-40); // el seu nom, darrere d'ell: a sota taparia la taula
function xerresV(){if(N)return xerresN();if(!hiSon()||!aprop(ZVER,420))return[];const t=V.t,f=V.f==4?FRASES.find(q=>t>q[1]&&t<q[2]):null,crit=THAIS.fa=='crida'&&!K.P.pati?'Ei! Aquí!':V.f==2&&t>.6?'Quina alegria!':V.f==3?'Fem el vermut? Seu!':'';
 const t0=f?f[0]?'':f[3]:crit,sola=espera()&&!V.f; // mentre t'espera, el nom ja és a la marca
 return[...(sola&&!t0?[]:[{q:THAIS,nom:sola?null:'Thaïs',col:'#d6336c',t:t0}]),...(sola?[]:[{q:{x:NDAV[0],y:NDAV[1]},nom:'David',col:'#2f5d8c',t:''}]),...(f?.[0]?[{q:DAVID,t:f[3]}]:[])]}
const corsV=()=>V.f==2&&V.t>.5?[{x:THAIS.x,y:THAIS.y,regal:{t:1+(V.t-.5)}}]:[];
// El got de la protagonista mentre fa el vermut; duia: el que ja porta (barret, rosa)
const duu=duia=>V.f==4?{...duia,ram:0,extres:{...duia?.extres,ma:[null,'got']}}:duia;
function vermut3D(g){const{inst,PL,PER,nova,MAT,LLUENT}=g,FIX=K.MON()?.FIX;
 if(FIX&&!FIX.verm){FIX.verm=1;const[x,y]=lv(-4,-6);for(const o of FIX)if(!o.nostre&&!o.meu&&Math.hypot(o.x-x,o.y-y)<54)o.fora=1}
 if(N){if(g.dins(THAIS,40)){if(!THAIS.absent)PER.posa(THAIS,THAIS);PER.posa(DAVID,DAVID)}return}
 if(!hiSon()||!g.dins(ZVER,90))return;
 if(!PL.v_taula){const fu=[186,142,92];
  nova('v_taula',M=>{for(const s of[-1,1])for(const e of[-1,1])M.capsa(s*4.2,e*2.8,0,.7,.7,5,0,[150,110,68]);for(let i=0;i<5;i++)M.capsa(0,-3.2+i*1.6,5,10.4,1.45,.6,0,fu)
   // Patates fregides en un bol, olives, l'ampolla de vermut i tres birres
   M.tub(0,.2,5.6,1.1,1.5,2.2,[236,240,244],LLUENT,0,12);for(let i=0;i<14;i++){const a=i*2.4,d=.35+i*.115;M.bola(Math.cos(a)*d,.2+Math.sin(a)*d,6.8+(14-i)*.05,.62,.42,.2,i%3?[246,204,92]:[232,180,66],MAT,0,6,3)}
   M.tub(-3.4,1.9,5.6,.7,.9,1.2,[60,120,170],LLUENT,0,10);for(let i=0;i<5;i++)M.bola(-3.4+Math.cos(i*1.3)*.5,1.9+Math.sin(i*1.3)*.5,6.4,.34,.34,.32,[108,130,44],LLUENT,0,6,4);
   M.tub(3.3,-2,5.6,2.4,.75,.75,[120,28,30],LLUENT,0,9);M.tub(3.3,-2,8,1.5,.6,.26,[120,28,30],LLUENT,0,9);M.tub(3.3,-2,6.1,1.1,.79,.79,[244,236,214],MAT,0,9);
   for(const[x,y]of[[-3.9,-1.6],[.4,-2.8],[4.1,1.7]]){M.tub(x,y,5.6,1.9,.55,.7,[238,184,52],LLUENT,0,9);M.tub(x,y,7.5,.5,.74,.7,[255,252,242],MAT,0,9)}});
  // Cadira baixa de platja: x endavant
  nova('v_cadira',M=>{for(const s of[-1,1]){M.capsa(0,s*2.9,0,.5,.5,5.6,0,[226,230,232]);M.capsa(-3.2,s*2.9,0,.5,.5,8.6,0,[226,230,232]);M.capsa(-1,s*2.9,5.6,5.4,.8,.4,0,[186,142,92])}M.capsa(-.6,0,3,5.4,5.4,.45,0,[255,255,255],MAT,255);M.capsa(-3.5,0,3.4,.6,5.4,5.2,0,[255,255,255],MAT,255)})}
 inst(PL.v_taula,...lv(0,0),0,AU,1,1,1);SEIENTS.forEach((q,i)=>inst(PL.v_cadira,q.x,q.y,0,q.a,1,1,1,[[226,92,60],[44,120,176],[60,150,96]][i]));
 inst(PL.para,...lv(-27,-23),0,AU+.4,.85,.85,.85,[214,51,108]);if(PL.nevera)inst(PL.nevera,...lv(13,-14),0,AU+.5,.85,.85,.85,[44,120,176]);
 if(!V.f||V.f<4){const t=performance.now()/1e3;if(THAIS.seu)THAIS.fa=gest(t);DAVID.fa=gest(t+3)}
 if(!THAIS.absent)PER.posa(THAIS,THAIS);PER.posa(DAVID,DAVID)}

/* ---- De festa al port ----
   Un cop has fet el vermut amb ells, de nit són en una terrassa del port (nits.js), ballant. El primer cop que t'hi acostes cada nit, t'abraça.
   N.f: la terrassa on són avui · N.dit: ja us heu saludat · N.trets: a qui hem fet lloc a la pista */
const FES={ids:['ultimo','sal'],nit:.5,prop:26,fel:10},CRITS=[[0,'Quina nit!'],[1,'Aquesta m\'encanta!'],[0,'Vine a ballar!'],[1,'']];let N=null;
const deFesta=()=>!!N;
function vaDeFesta(){const n=K.nit(),vol=K.S().verm?.n>0&&n>FES.nit&&!V.f;if(!!N==vol||V.f)return;
 if(!vol){for(const q of N.trets)q.lli=q.lli0;N=null;seuT();Object.assign(DAVID,SEIENTS[1],{seu:1,balla:null,fa:null});got(DAVID,1);return}
 const id='nit_'+FES.ids[Math.floor(Math.random()*FES.ids.length)],f=K.nits().find(f=>f.id==id),o=f.o,[u0,u1,w]=o.pista,u=u1-6,v=o.moll?w-12:8-w,p=o.al(u,v-3.4),q=o.al(u,v+3.4),m=o.al(u,v),aprop=(a,x,y,r)=>Math.hypot(a.x0-x,a.y0-y)<r;
 // Se'ls fa lloc: qui ballava just allà avui no surt, i la seva parella de ball tampoc
 const trets=f.tots.filter(q=>q.balla1&&aprop(q,...m,11));for(const a of f.tots)if(a.mv==5&&!trets.includes(a)&&trets.some(b=>b.mv==5&&aprop(a,b.x0,b.y0,5.6)))trets.push(a);for(const a of trets){a.lli0??=a.lli;a.lli=9}
 N={f,trets,dit:0};queden=0;[[THAIS,p,1],[DAVID,q,-1]].forEach(([o1,[x,y],s])=>Object.assign(o1,{x,y,a:o.a+s*.75,seu:0,fa:null}));got(THAIS,0);got(DAVID,0);balla()}
function balla(){const t=Math.floor(performance.now()/9e3),e=N.f.o.mus;THAIS.balla={estil:e,mv:t%4};DAVID.balla={estil:e,mv:(t+2)%4}}
const SALUT={de:0};
function pasFesta(dt){if(!N||N.dit||THAIS.absent||!lliureV()||Math.hypot(THAIS.x-K.P.x,THAIS.y-K.P.y)>FES.prop)return false;
 N.dit=1;SALUT.de={x:THAIS.x,y:THAIS.y,a:THAIS.a};V={f:1,t:0,festa:1};K.P.v=0;K.P.fa=null;THAIS.balla=THAIS.fa=null;K.nota(523,659);return true}
function tornaABallar(){Object.assign(THAIS,SALUT.de,{fa:null});balla()}
const xerresN=()=>{if(!aprop(THAIS,420))return[];const G=K.GIR.a,cs=Math.cos(G)*(DAVID.x-THAIS.x)-Math.sin(G)*(DAVID.y-THAIS.y)>=0?1:-1; // cada nom, a la banda de la pantalla on és
 const c=V.f?null:CRITS[Math.floor(performance.now()/2600)%CRITS.length];return[[THAIS,'Thaïs','#d6336c'],[DAVID,'David','#2f5d8c']].filter(([q])=>!q.absent).map(([q,nom,col],i)=>({q,nom,col,cos:i?cs:-cs,t:i==0&&V.f?'Tu per aquí! Quina alegria!':c&&c[0]==i?c[1]:''}))};

/* ---- Marcadors ---- */
let el=null;const NUS=v=>(v*6).toFixed(1).replace('.',',');
function hud(){vigila();vigilaV();const{$,P,GIR,IN}=K;if(!el){el=document.createElement('div');el.id='nav';el.innerHTML='<svg viewBox="-20 -20 40 40" aria-hidden="true"><g><path d="M0 15V-9M-7-3 0-14 7-3" fill="none" stroke="#7fd4ff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></g></svg><div><b></b><small></small></div><div id="fle"></div>';$('#hud').append(el);
  const e=document.createElement('style');e.textContent='#nav{position:absolute;left:50%;top:12px;transform:translateX(-50%);display:flex;gap:10px;align-items:center;background:var(--vidre,#111418c8);border:1px solid var(--vora,#fff3);border-radius:14px;padding:6px 12px;color:#fff;white-space:nowrap}#nav[hidden]{display:none}#nav svg{width:34px;height:34px}#nav b{display:block;font-size:1.25rem;line-height:1.1}#nav small{font-size:.9rem}#fle[hidden]{display:none}#fle{font-weight:700;font-size:1.1rem}body.tactil #nav{top:auto;bottom:calc(var(--t,1)*175px + 24px)}@media(orientation:portrait){body.tactil.cotxe #nav{bottom:calc(var(--t,1)*175px + 150px)}}@media(orientation:landscape){body.tactil #nav{top:12px;bottom:auto}}';document.head.append(e)}
 el.hidden=!P.pati;if(!P.pati)return;const flux=VENT.d+PI;el.querySelector('g').setAttribute('transform',`rotate(${((flux+GIR.a)*R2D).toFixed(0)})`);
 const t=Math.abs(normA(S.heading-S.windFrom))*R2D,est=S.capsized>0?'Bolcada!':B.surt<1?'A l\'aigua':B.contra?'Contra el vent: fes ziga-zaga':F.flap?'Vela sense vent':Math.abs(S.roll)>.12?'Buc en l\'aire!':t<60?'Cenyida':t<110?'De través':t<150?'Llarg':'Empopada';
 el.querySelector('b').textContent=NUS(S.speed)+' nusos';el.querySelector('small').textContent=est;
 const f=$('#fle');f.hidden=!BOI;if(BOI){const o=BOI.p[BOI.i],d=Math.hypot(o.x-B.x,o.y-B.y);f.innerHTML=`<span style="display:inline-block;transform:rotate(${(Math.atan2(o.y-B.y,o.x-B.x)+GIR.a)*R2D}deg)">➤</span> ${Math.round(d/U)} m`}
 $('#zona').hidden=$('#joy').hidden=false;$('#pedals').hidden=true;document.body.classList.remove('cotxe','joy')}
function accions(A){const{P}=K;if(P.pati){A.length=0;if(B.surt<1)return;if(lloc&&S.speed<1.3)A.push(['Varar',baixa]);A.push([BOI?'Deixar les boies':'Boies',()=>BOI?BOI=null:boies()])}
 else if(!P.car&&!botonsClub(A)){const o=prop();if(o)A.unshift(o.nostre||o.meu?['Navegar',()=>{if(C.fase&&C.fase<5)deixa();if(puja(o)&&!o.meu)fase(5)}]:['Navegar',()=>{K.avis("Aquest patí té amo. Al Club Ocata Vent, en Jordi te'n deixa un");K.G.dest=ZCLUB}])}}
// Un cop hi ha el joc: la marca al mapa, i les casetes i les barques, que no es travessen
function lliga(k){K=k;K.ZONES.push(ZCLUB);const R=(u0,u1,v0,v1)=>[cl(u0,v0),cl(u1,v0),cl(u1,v1),cl(u0,v1)];K.segs([...CASETES.map(q=>R(q.u-q.w/2,q.u+q.w/2,q.v-q.d/2,q.v+q.d/2)),R(-24,32,-82,-46),R(-112,-20,54,212),R(37,136,79,222)],2)}
const esClub=p=>{let x=0,y=0;for(const q of p){x+=q[0]/p.length;y+=q[1]/p.length}x-=CLUBV.x;y-=CLUBV.y;const u=x*CLUBV.c+y*CLUBV.s,v=y*CLUBV.c-x*CLUBV.s;return u>-100&&u<100&&v>-100&&v<70};
// La via del tren separa la platja del poble: s'hi va pel túnel de baixada al port. Un cop a la sorra, la ruta hi va de dret
const platja=()=>{const o=K.P.car||K.P,x=o.x-CLUBV.x,y=o.y-CLUBV.y;return!o.sub&&o.x>16440&&y*CLUBV.c-x*CLUBV.s>-190};
return{lliga,esClub,platja,aTerra,text,xerres,retols,club3D,capAlClub,parla,ZCLUB,ZMEU,JORDI,THAIS,DAVID,ZVER,duu,cors:corsV,hiSon,espera,festa:()=>N&&N.f.o.nom,get V(){return V},arrossega:()=>C.fase==4&&C.tira,carrega:()=>C.fase==2,get C(){return C},get PC(){return PC},obert,pas,pinta3D,hud,accions,puja,surt,prop,varats,boies,S,F,VENT,get B(){return B},get lloc(){return lloc},get BOI(){return BOI}}})();
