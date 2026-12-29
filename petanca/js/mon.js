// Base del món: textures, il·luminació comuna a tots els materials i constructor de malles.
import * as THREE from 'three';

// Capes de la textura en matriu i quants metres fa cada una
export const CAPES = ['estuc','pedra','teula','panot','asfalt','saulo','herba','fusta','formigo','llis','escorca','maons','bloc','taulons','rajola'];
const METRES = [3, 2, 2, 1.6, 4, 1.5, 3, 1, 3, 2, 1.2, 1.2, 3.2, 2, 1.6];
export const C = Object.fromEntries(CAPES.map((k, i) => [k, i]));
export const escalaUV = METRES.map(m => 1 / m);

// Uniforms compartits: es canvien un sol cop i els veuen tots els materials
export const U = {
  uTA: { value: null }, uTN: { value: null }, uCel: { value: null }, uFan: { value: null }, uAlt: { value: null }, uSor: { value: null }, uCub: { value: null },
  uArea: { value: new THREE.Vector4() }, uAltA: { value: new THREE.Vector4() },
  uCamW: { value: new THREE.Matrix4() }, uT: { value: 0 }, uNit: { value: 0 }, uSol: { value: new THREE.Vector3(0, 1, 0) }, uSolC: { value: new THREE.Color() },
  uBoN: { value: new THREE.Color() }, uBoS: { value: new THREE.Color() }, uBoD: { value: .0011 }, uCelC: { value: new THREE.Color() }, uTerC: { value: new THREE.Color() },
  uFar: { value: new THREE.Vector4(0, -50, 0, 0) }, uFarD: { value: new THREE.Vector3(1, 0, 0) }, uCubF: { value: 0 }, uJug: { value: new THREE.Vector3() }
};

const PARS = /* glsl */`
#define MON 1
uniform highp sampler2DArray uTA, uTN;
uniform sampler2D uCel, uSor;
uniform vec4 uArea, uAltA; uniform mat4 uCamW; uniform float uT, uNit, uBoD; uniform vec4 uFar; uniform vec3 uFarD; uniform vec3 uSol, uSolC, uBoN, uBoS, uCelC, uTerC;
vec3 gW, gNW; // lloc i normal al món
// Quant cel es veu des d'aquí (0-1): mapa calculat en carregar amb els murs i les copes (r: a terra, g: a 2 m, b: a 5 m)
float cap3(vec3 t, float h){ return h < 2. ? mix(t.x, t.y, clamp(h / 2., 0., 1.)) : h < 5. ? mix(t.y, t.z, (h - 2.) / 3.) : mix(t.z, 1., clamp((h - 5.) / 5., 0., 1.)); }
float celVist(vec3 p, float h){ vec2 u = (p.xz - uArea.xy) * uArea.zw; vec2 d = min(u, 1. - u); return mix(.9, cap3(texture2D(uCel, u).rgb, h), smoothstep(0., .05, min(d.x, d.y))); }
vec3 boira(vec3 c, vec3 p, vec3 cam){ vec3 d = p - cam; float l = length(d); d /= max(l, .001); float a = 1. - exp(-l * uBoD * (1. - .5 * clamp(p.y / 60., 0., 1.))); vec3 b = mix(uBoN, uBoS, pow(max(dot(d, uSol) * .5 + .5, 0.), 6.)); return mix(c, b, a); }
`;

const ch = THREE.ShaderChunk;
// Sol: la llum 0 porta l'ombra del que no es mou (es pinta un sol cop) i la 1 la del que es mou
ch.lights_fragment_begin = ch.lights_fragment_begin.replace('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )', `#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct ) && defined( MON )
	{ DirectionalLight dl = directionalLights[ 0 ]; getDirectionalLightInfo( dl, directLight ); float sh = 1.;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
	if ( receiveShadow && dot( geometryNormal, directLight.direction ) > 0. ) {
	  DirectionalLightShadow s0 = directionalLightShadows[ 0 ]; vec4 sc0 = vDirectionalShadowCoord[ 0 ]; sc0.xy += vec2( sin( uT * 1.3 + gW.x * .7 ) + .5 * sin( uT * 3.1 + gW.z * 1.9 ), cos( uT * 1.1 + gW.z * .8 ) ) * .00035; sh = getShadow( directionalShadowMap[ 0 ], s0.shadowMapSize, 1., s0.shadowBias, s0.shadowRadius, sc0 );
	  if ( sh > .01 ) { DirectionalLightShadow s1 = directionalLightShadows[ 1 ]; sh *= getShadow( directionalShadowMap[ 1 ], s1.shadowMapSize, 1., s1.shadowBias, s1.shadowRadius, vDirectionalShadowCoord[ 1 ] ); } }
	#endif
	gSol = sh; directLight.color *= sh; RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight ); 
	#ifdef FULLA
	  float cont = pow( saturate( dot( -geometryViewDir, directLight.direction ) ), 3. ); reflectedLight.directDiffuse += directLight.color * diffuseColor.rgb * vec3( .95, 1.0, .46 ) * ( .06 + .20 * cont + .13 * saturate( -dot( geometryNormal, directLight.direction ) ) );
	#endif
	}
#elif ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )`);
ch.aomap_fragment = `#ifdef MON
	{ float hh = max( gW.y, 0. ); float vis = celVist( gW + gNW * .7, hh + gNW.y * .4 ); 
	#ifdef CONTACTE
	  vis *= CONTACTE;
	#endif
	float ob = mix( vis, vis * ( .45 + .55 * saturate( gNW.y * .5 + .7 ) ), .8 );
	reflectedLight.indirectDiffuse *= ob * vec3( 1.12, 1.05, .95 );
	// rebot de les façanes i el terra assolellats
	reflectedLight.indirectDiffuse += diffuseColor.rgb * uSolC * ( .018 + .050 * vis * ( 1. - vis ) * 4. ) * ( .75 - .35 * gNW.y );
	float so = mix( vis * vis, vis, .3 ); reflectedLight.indirectSpecular = reflectedLight.indirectSpecular * so;
	#ifdef FULLA
	  reflectedLight.indirectSpecular *= .25; reflectedLight.directSpecular *= .35;
	#endif
	#ifdef USE_CLEARCOAT
	  clearcoatSpecularIndirect *= mix( so, 1., .25 );
	#endif
	}
#else
` + ch.aomap_fragment + '\n#endif';
ch.fog_fragment = `#ifdef MON
	gl_FragColor.rgb = boira( gl_FragColor.rgb, gW, uCamW[3].xyz );
#endif`;
ch.normal_fragment_maps = ch.normal_fragment_maps + `
#ifdef MON
	gW = ( uCamW * vec4( -vViewPosition, 1. ) ).xyz; gNW = normalize( mat3( uCamW ) * normal );
#endif`;

/* Posa la llum del món a un material de three. o: {vPars, vMain, pars, map, normal, rough, emissive} trossos de GLSL opcionals */
export function material(m, o = {}) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uniforms || {});
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + PARS + 'float gSol = 1.;\n' + (o.pars || ''));
    const f = (k, t) => { if (t) s.fragmentShader = s.fragmentShader.replace(`#include <${k}>`, `#include <${k}>\n${t}`); };
    f('map_fragment', o.map); f('roughnessmap_fragment', o.rough); f('metalnessmap_fragment', o.metal); f('emissivemap_fragment', o.emissive); f('normal_fragment_begin', o.normal);
    if (o.final) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', o.final + '\n#include <opaque_fragment>');
    if (o.vPars) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + o.vPars);
    if (o.vNormal) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + o.vNormal);
    if (o.vMain) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + o.vMain);
  };
  m.customProgramCacheKey = () => (o.clau || '') + Object.keys(o).join();
  return m;
}

/* Material únic de tot el que està quiet: cada vèrtex diu quina capa, tint, brillantor i mena porta.
   mena: 0 normal · 1 vidre de finestra · 2 fa llum de nit · 3 façana (bruta a baix) · 4 terra (taques grans) · 5 pintura de la calçada */
export function materialMon(op = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, ...op });
  return material(m, {
    clau: 'mon' + (op.polygonOffset ? 'p' : ''),
    vPars: 'attribute vec4 tint; attribute vec4 aM; attribute vec2 uvm; varying vec4 vT; varying vec4 vM; varying vec2 vU;',
    vMain: 'vT = tint; vM = aM; vU = uvm;',
    pars: /* glsl */`
      varying vec4 vT; varying vec4 vM; varying vec2 vU; float gR, gMe; vec3 gE = vec3(0.); vec3 gP; vec3 gT, gB;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      const float ESC[${CAPES.length}] = float[${CAPES.length}](${escalaUV.map(v => v.toFixed(5)).join(',')});
      // Interior fals: el raig entra per la finestra i topa amb la cortina o la paret del fons
      vec3 interior(vec2 u, vec3 v, float r){ float z = max(-v.z, .12); vec2 d = v.xy / z; vec2 cu = u + d * .10, fo = u + d * 2.6; float ob = fract(r * 7.7);
        vec3 c = mix(vec3(.030,.026,.022), vec3(.075,.062,.050), smoothstep(-2.4, 1.5, fo.y)) * (.5 + .9 * step(.55, fract(fo.x * .37 + r * 3.)));
        c *= smoothstep(3.6, .4, abs(fo.x));
        float t = ob < .30 ? 0. : ob < .62 ? .26 : .9; float pl = .5 + .5 * sin(cu.x * 46. + r * 20. + sin(cu.y * 2.) * 1.2);
        float hi = smoothstep(.50 - t, .52 - t, abs(cu.x)) * step(.31, ob);
        vec3 tela = mix(vec3(.50,.47,.42), vec3(.62,.60,.56), fract(r * 3.3)) * (.62 + .38 * pl) * .55; return mix(c, tela, hi * .93); }
    `,
    map: /* glsl */`
      gP = (uCamW * vec4(-vViewPosition, 1.)).xyz; int L = int(vM.x * 255. + .5), K = int(vM.w * 255. + .5); vec2 u = vU * ESC[L]; vec3 N0 = normalize(mat3(uCamW) * vNormal);
      { vec3 px = dFdx(gP), py = dFdy(gP); vec2 ux = dFdx(vU), uy = dFdy(vU); vec3 r1 = cross(py, N0), r2 = cross(N0, px); vec3 T = r1 * ux.x + r2 * uy.x, B = r1 * ux.y + r2 * uy.y; float q = inversesqrt(max(max(dot(T,T), dot(B,B)), 1e-20)); gT = T * q; gB = B * q; }
      vec3 a = texture(uTA, vec3(u, float(L))).rgb; vec3 n3 = texture(uTN, vec3(u, float(L))).rgb; gR = clamp(n3.b * vM.y * 2., .03, 1.); gMe = vM.z;
      vec3 g1 = texture2D(uSor, gP.xz * .043 + gP.y * .031).rgb, g2 = texture2D(uSor, gP.xz * .0087 + gP.y * .011).rgb;
      if (K == 4) { // terra: es barreja amb una segona mostra girada perquè no es noti la repetició
        vec2 u2 = mat2(.8, .6, -.6, .8) * u * .37 + .3; if (L == ${C.asfalt} || L == ${C.herba} || L == ${C.formigo}) a = mix(a, texture(uTA, vec3(u2, float(L))).rgb, smoothstep(.35, .65, g1.g));
        a *= .80 + .40 * g2.r; a *= .88 + .24 * g1.r;
        
      }
      if (L == ${C.asfalt}) a = a * 1.55 + .012; if (L == ${C.maons}) a = mix(vec3(dot(a, vec3(.4))), a, .72) * 1.25;
      a *= vT.rgb * vT.rgb; if (L == 0) gR = max(gR, .78); if (L == 2) a = mix(vec3(dot(a, vec3(.33))), a, .80) * vec3(1.02, 1.03, .98);
      if (K == 3) { float h = vU.y; float br = g1.g * .6 + g2.g * .5; a *= mix(1., .60 + .30 * br, smoothstep(1.1, 0., h + (g1.b - .5) * .9)); // sòcol brut
        vec2 rg = vec2(dot(gP.xz, vec2(gT.x, gT.z)) * .9, gP.y * .035); float re = texture2D(uSor, rg).r; a *= 1. - .20 * smoothstep(.55, .85, re) * (.5 + br); a *= .93 + .14 * g2.b; }
      if (K == 5) { float g = texture2D(uSor, gP.xz * .55).r * .6 + texture2D(uSor, gP.xz * .13).g * .5; a = mix(vec3(.10), a, smoothstep(.24, .42, g) * .92); }
      if (K == 6) { // blocs del voltant: finestres, persianes i balcons pintats
        vec2 c = vU / vec2(3.4, 2.9), f = fract(c), id = floor(c); float r = h21(id + floor(vT.a * 91.)), bal = step(.5, fract(id.x * .5 + .25)); float w = mix(step(.34, f.x) * step(f.x, .66) * step(.34, f.y) * step(f.y, .78), step(.18, f.x) * step(f.x, .82) * step(.06, f.y) * step(f.y, .80), bal);
        float per = step(.80 - .46 * fract(r * 7.3), f.y); vec3 cw = mix(vec3(.05, .065, .08) + .10 * fract(r * 5.1), vec3(.55, .52, .46) * (.8 + .2 * step(.5, fract(f.y * 26.))), per); a = mix(a, cw, w); gR = mix(gR, .12, w * (1. - per));
        float ba = bal * step(.10, f.x) * step(f.x, .90) * step(.02, f.y) * step(f.y, .40); a = mix(a, mix(vec3(.34, .30, .27), a * .72, step(.3, fract(vT.a * 7.))), ba * step(.35, fract(f.x * 22.)) * .85); a *= 1. - .45 * bal * smoothstep(.72, .84, f.y) * step(f.y, .90) * (1. - w * .3); a *= mix(1., .72, smoothstep(.965, .985, f.y)); }
      if (K == 1) { vec3 V = normalize(gP - uCamW[3].xyz); float r = vT.a; a = interior(vU, vec3(dot(V, gT), dot(V, gB), dot(V, N0)), r); gR = .05; gMe = 0.;
        float en = step(1. - uNit * .42, fract(r * 13.7)); gE = (a * 9. + .02) * vec3(1., .66, .34) * en * uNit * (.6 + .8 * fract(r * 5.1)); }
      if (K == 2) gE = vec3(1., .62, .28) * uNit * 9.;
      diffuseColor.rgb *= a;`,
    rough: 'roughnessFactor = gR;', metal: 'metalnessFactor = gMe;',
    normal: /* glsl */`
      if (int(vM.w * 255. + .5) != 1) { vec2 q = n3.xy * 2. - 1.; float dq = length(vViewPosition); int Ln = int(vM.x * 255. + .5); q *= (1. - smoothstep(20., 80., dq) * .75) * (Ln == 0 ? .34 : Ln == ${C.llis} ? .5 : 1.); vec3 nw = normalize(gT * q.x + gB * q.y + N0 * sqrt(max(1. - dot(q, q), .05))); normal = normalize((viewMatrix * vec4(nw, 0.)).xyz) * (gl_FrontFacing ? 1. : -1.); }
      else { vec2 w = texture2D(uSor, gP.xy * .21 + gP.zz * .17).rg - .5; vec3 nw = normalize(N0 + (gT * w.x + gB * w.y) * .022); normal = normalize((viewMatrix * vec4(nw, 0.)).xyz); }`,
    emissive: 'totalEmissiveRadiance += gE;'
  });
}

/* Constructor de malles: posició, normal, uv en metres, tint, i (capa, brillantor, metall, mena) */
export class Malla {
  constructor(n = 4096) { this.n = 0; this.ni = 0; this._mida(n); this.I = new Uint32Array(n * 2); }
  _mida(n) { const c = (T, a, k) => { const b = new T(n * k); if (a) b.set(a); return b; }; this.P = c(Float32Array, this.P, 3); this.N = c(Int8Array, this.N, 4); this.V = c(Float32Array, this.V, 2); this.T = c(Uint8Array, this.T, 4); this.M = c(Uint8Array, this.M, 4); this.cap = n; }
  // m = {l: capa, c: [r,g,b] 0-1, r: brillantor .5 = la de la textura, m: metall, k: mena, a: atzar}
  v(x, y, z, nx, ny, nz, u, w, m) {
    if (this.n >= this.cap) this._mida(this.cap * 2); const i = this.n++, c = m.c || BLANC;
    this.P[i * 3] = x; this.P[i * 3 + 1] = y; this.P[i * 3 + 2] = z; this.N[i * 4] = nx * 127; this.N[i * 4 + 1] = ny * 127; this.N[i * 4 + 2] = nz * 127; this.V[i * 2] = u; this.V[i * 2 + 1] = w;
    this.T[i * 4] = c[0] * 255; this.T[i * 4 + 1] = c[1] * 255; this.T[i * 4 + 2] = c[2] * 255; this.T[i * 4 + 3] = (m.a || 0) * 255; this.M[i * 4] = m.l; this.M[i * 4 + 1] = (m.r ?? .5) * 255; this.M[i * 4 + 2] = (m.m || 0) * 255; this.M[i * 4 + 3] = m.k || 0; return i;
  }
  t(a, b, c) { if (this.ni + 3 > this.I.length) { const q = new Uint32Array(this.I.length * 2); q.set(this.I); this.I = q; } this.I[this.ni++] = a; this.I[this.ni++] = b; this.I[this.ni++] = c; }
  // quadrilàter a,b,c,d en sentit antihorari vist des de fora; uv: [u0,v0,u1,v1]
  q(a, b, c, d, m, uv) {
    let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]; if (Math.abs(vx) + Math.abs(vy) + Math.abs(vz) < 1e-6) { vx = c[0] - a[0]; vy = c[1] - a[1]; vz = c[2] - a[2]; }
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    if (!uv) uv = [0, 0, Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz)];
    const A = this.v(a[0], a[1], a[2], nx, ny, nz, uv[0], uv[1], m), B = this.v(b[0], b[1], b[2], nx, ny, nz, uv[2], uv[1], m), D = this.v(c[0], c[1], c[2], nx, ny, nz, uv[2], uv[3], m), E = this.v(d[0], d[1], d[2], nx, ny, nz, uv[0], uv[3], m); this.t(A, B, D); this.t(A, D, E);
  }
  // capsa amb base: o origen, X i Z eixos horitzontals unitaris [x,z], mides w (X), h, d (Z). cares: text amb les que NO cal fer (b baix, r rere, l, d, t)
  capsa(o, X, Z, w, h, d, m, no = '') {
    const p = (i, j, k) => [o[0] + X[0] * w * i + Z[0] * d * k, o[1] + h * j, o[2] + X[1] * w * i + Z[1] * d * k];
    this.q(p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1), m); if (!no.includes('r')) this.q(p(1, 0, 0), p(0, 0, 0), p(0, 1, 0), p(1, 1, 0), m);
    if (!no.includes('l')) this.q(p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0), m); if (!no.includes('d')) this.q(p(1, 0, 1), p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), m);
    if (!no.includes('t')) this.q(p(0, 1, 1), p(1, 1, 1), p(1, 1, 0), p(0, 1, 0), m); if (!no.includes('b')) this.q(p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1), m);
  }
  // tub entre punts [x,y,z], amb k cares
  tub(P, r, k, m, r2 = r) {
    const n = P.length, I = []; for (let i = 0; i < n; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; let d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(...d) || 1; d = d.map(v => v / l);
      let u; if (i) { const p = this._u, s = p[0] * d[0] + p[1] * d[1] + p[2] * d[2]; u = [p[0] - d[0] * s, p[1] - d[1] * s, p[2] - d[2] * s]; } else u = Math.abs(d[1]) < .9 ? [d[2], 0, -d[0]] : [0, -d[2], d[1]]; const q = Math.hypot(...u) || 1; u = u.map(v => v / q); this._u = u; const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], R = r + (r2 - r) * i / (n - 1), fila = [];
      const lu = i ? (this._l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2])) : (this._l = 0);
      for (let j = 0; j <= k; j++) { const t = j / k * 6.28319, c = Math.cos(t), s = Math.sin(t), nx = u[0] * c + w[0] * s, ny = u[1] * c + w[1] * s, nz = u[2] * c + w[2] * s; fila.push(this.v(P[i][0] + nx * R, P[i][1] + ny * R, P[i][2] + nz * R, nx, ny, nz, j / k * 6.28 * r, lu, m)); } I.push(fila);
    }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < k; j++) { this.t(I[i][j], I[i][j + 1], I[i + 1][j]); this.t(I[i][j + 1], I[i + 1][j + 1], I[i + 1][j]); }
  }
  geo() {
    const g = new THREE.BufferGeometry(), n = this.n; g.setAttribute('position', new THREE.BufferAttribute(this.P.slice(0, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.N.slice(0, n * 4), 4, true)); g.setAttribute('uvm', new THREE.BufferAttribute(this.V.slice(0, n * 2), 2));
    g.setAttribute('tint', new THREE.BufferAttribute(this.T.slice(0, n * 4), 4, true)); g.setAttribute('aM', new THREE.BufferAttribute(this.M.slice(0, n * 4), 4, true)); g.setIndex(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(this.I.slice(0, this.ni)) : this.I.slice(0, this.ni), 1)); g.computeBoundingSphere(); return g;
  }
  // La mateixa malla en quadres de c metres: la targeta només dibuixa els que es veuen
  geos(c = 30) {
    const g = this.geo(), I = g.index.array, P = this.P, H = new Map(); for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, k = Math.round(P[a] / c) * 1000 + Math.round(P[a + 2] / c); let l = H.get(k); if (!l) H.set(k, l = []); l.push(I[i], I[i + 1], I[i + 2]); }
    const out = [], v = new THREE.Vector3(); let resta = []; for (const l of H.values()) if (l.length < 6000) resta = resta.concat(l); else out.push(l); if (resta.length) out.push(resta);
    return out.map(l => { const q = new THREE.BufferGeometry(), b = new THREE.Box3(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(new THREE.BufferAttribute(new I.constructor(l), 1)); for (const i of l) b.expandByPoint(v.fromArray(P, i * 3)); q.boundingBox = b; q.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); return q; });
  }
}
const BLANC = [1, 1, 1];

export const atzar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// tint: el shader l'eleva al quadrat, així que aquí es desa el color tal com es veu
export const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

const imatge = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u); return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); };
export async function textures(renderer, mida, aniso, pas) {
  const gl = renderer.getContext(), ext = gl.getExtension('EXT_texture_filter_anisotropic'), niv = Math.log2(mida) + 1;
  const mat = async (pre, fmt) => {
    const imgs = await Promise.all(CAPES.map(async k => { const i = await imatge(`tex/${pre}_${k}.jpg`); pas(1); return i; })), t = gl.createTexture(); renderer.state.reset?.(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, niv, fmt, mida, mida, CAPES.length);
    const c = document.createElement('canvas'); c.width = c.height = mida; const g = c.getContext('2d'); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    imgs.forEach((im, i) => { g.drawImage(im, 0, 0, mida, mida); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, mida, mida, 1, gl.RGBA, gl.UNSIGNED_BYTE, c); im.close(); });
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); const p = gl.texParameteri.bind(gl, gl.TEXTURE_2D_ARRAY); p(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); p(gl.TEXTURE_MAG_FILTER, gl.LINEAR); p(gl.TEXTURE_WRAP_S, gl.REPEAT); p(gl.TEXTURE_WRAP_T, gl.REPEAT);
    if (ext) gl.texParameterf(gl.TEXTURE_2D_ARRAY, ext.TEXTURE_MAX_ANISOTROPY_EXT, aniso); gl.bindTexture(gl.TEXTURE_2D_ARRAY, null); renderer.resetState(); const e = new THREE.ExternalTexture(t); e.isDataArrayTexture = true; return e;
  };
  [U.uTA.value, U.uTN.value] = [await mat('a', gl.SRGB8_ALPHA8), await mat('n', gl.RGBA8)];
}
export const textura = async (u, o = {}) => { const t = new THREE.Texture(await imatge(u)); t.flipY = false; Object.assign(t, o); t.needsUpdate = true; return t; };

// Soroll suau de 256 punts, tres canals, continu als costats
export function soroll() {
  const N = 256, d = new Uint8Array(N * N * 4), r = atzar(11), ta = []; for (let c = 0; c < 3; c++) { const t = new Float32Array(N * N); let a = 1; for (const n of [4, 8, 16, 32, 64]) { const v = Array.from({ length: n * n }, r); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * n, w = y / N * n, i = u | 0, j = w | 0; let f = u - i, g = w - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const A = v[j * n + i], B = v[j * n + (i + 1) % n], D = v[(j + 1) % n * n + i], E = v[(j + 1) % n * n + (i + 1) % n]; t[y * N + x] += a * ((A * (1 - f) + B * f) * (1 - g) + (D * (1 - f) + E * f) * g); } a *= .55; } let m = 1e9, M = -1e9; for (const v of t) { m = Math.min(m, v); M = Math.max(M, v); } ta.push(t.map(v => (v - m) / (M - m) * 255)); }
  for (let i = 0; i < N * N; i++) { d[i * 4] = ta[0][i]; d[i * 4 + 1] = ta[1][i]; d[i * 4 + 2] = ta[2][i]; d[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

