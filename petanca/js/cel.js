// Cel, llum de cada hora i passades finals de la imatge.
import * as THREE from 'three';
import { U } from './mon.js';

const V3 = (...a) => new THREE.Vector3(...a), col = (r, g, b) => new THREE.Color(r, g, b);
const dir = (az, el) => V3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
const G = Math.PI / 180;
// Hores del dia. az: graus des del nord, cap a l'est.
export const HORES = {
  mati: { nom: 'Matí', sol: dir(118 * G, 33 * G), solC: col(1, .86, .68), solI: 6.0, zen: col(.105, .245, .60), hor: col(.60, .74, .90), voltS: col(1.0, .80, .55), nuv: .40, amb: 1.0, exp: 1.35, nit: 0, boD: .00045 },
  tarda: { nom: 'Tarda', sol: dir(214 * G, 52 * G), solC: col(1, .92, .80), solI: 6.6, zen: col(.085, .215, .57), hor: col(.56, .72, .90), voltS: col(1.0, .88, .70), nuv: .36, amb: 1.12, exp: 1.3, nit: 0, boD: .00036 },
  posta: { nom: 'Posta', sol: dir(249 * G, 7.5 * G), solC: col(1, .56, .28), solI: 5.6, zen: col(.115, .175, .40), hor: col(.86, .52, .34), voltS: col(1.4, .66, .28), nuv: .52, amb: .85, exp: 1.3, nit: .30, boD: .0007 },
};
const uC = { uZen: { value: col(0, 0, 0) }, uHor: { value: col(0, 0, 0) }, uVS: { value: col(0, 0, 0) }, uS: { value: V3(0, 1, 0) }, uSC: { value: col(0, 0, 0) }, uNu: { value: .4 }, uNi: { value: 0 }, uT: U.uT, uDisc: { value: 1 } };
export const CELG = /* glsl */`
  uniform vec3 uZen, uHor, uVS, uS, uSC; uniform float uNu, uNi, uT, uDisc;
  float hc(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float nc(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hc(i), hc(i + vec2(1,0)), f.x), mix(hc(i + vec2(0,1)), hc(i + vec2(1,1)), f.x), f.y); }
  float fb(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 6; i++) { s += a * nc(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= .5; } return s; }
  vec3 celBase(vec3 d){ float y = max(d.y, 0.); vec3 c = mix(uHor, uZen, 1. - pow(1. - min(y, 1.), 3.2)); float m = max(dot(d, uS), 0.); c += uVS * (pow(m, 5.) * .16 * (1. - y * .6) + pow(m, 48.) * .30); return c; }
  vec3 celTot(vec3 d){ vec3 c = celBase(d); float m = max(dot(d, uS), 0.);
    if (uNi > .5) { vec3 q = floor(d * 190.); float h = hc(q.xy + q.z * 17.3); c += step(.9972, h) * vec3(.55, .6, .7) * smoothstep(.02, .3, d.y) * fract(h * 331.) * .5; }
    if (d.y > .012) { vec2 p = d.xz / (d.y + .13) * 1.35 + uT * .0025; float n = fb(p + fb(p * 1.7) * .45), k = smoothstep(1. - uNu - .07, 1. - uNu + .30, n); float n2 = fb(p + uS.xz * .11 + fb(p * 1.7) * .45); float il = clamp(.62 + (n - n2) * 3.2, 0., 1.);
      vec3 ll = mix(uHor * .85 + uZen * .25, uSC * .27 + uHor * .55, il) + uVS * pow(m, 10.) * .5; k *= smoothstep(.012, .16, d.y); c = mix(c, ll, k * .88); }
    c += uDisc * uSC * (smoothstep(.99985, .99996, m) * 14. * (1. - uNi * .75) + pow(m, 900.) * .9 * (1. - uNi * .7)); return c; }
`;
export function fesCel() {
  const m = new THREE.ShaderMaterial({ uniforms: uC, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.); gl_Position = p.xyww; }', fragmentShader: 'varying vec3 vD;' + CELG + 'void main(){ vec3 d = normalize(vD); gl_FragColor = vec4(d.y < 0. ? mix(celBase(vec3(d.x, 0., d.z)), uHor * vec3(.42, .42, .34), smoothstep(0., .06, -d.y)) : celTot(d), 1.); }' });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), m); o.frustumCulled = false; o.renderOrder = 5; return o;
}
export function posaHora(k, pmrem, cel, S) { // canvia sol, cel, ambient i boira
  const h = HORES[k], sc = h.solC.clone().multiplyScalar(h.solI); uC.uZen.value.copy(h.zen); uC.uHor.value.copy(h.hor); uC.uVS.value.copy(h.voltS); uC.uS.value.copy(h.sol); uC.uSC.value.copy(sc); uC.uNu.value = h.nuv; uC.uNi.value = h.nit > .9 ? 1 : 0; U.uSol.value.copy(h.sol); U.uSolC.value.copy(sc); U.uNit.value = h.nit; U.uBoN.value.copy(h.hor).multiplyScalar(.92); U.uBoS.value.copy(h.hor).lerp(h.voltS, .55); U.uBoD.value = h.boD;
  const e = new THREE.Scene(), c = cel.clone(); e.add(c); uC.uDisc.value = 0; const t = pmrem.fromScene(e, 0, .1, 10); uC.uDisc.value = 1; S.environment?.dispose?.(); S.environment = t.texture; S.environmentIntensity = h.amb; return { h, sc, rt: t };
}

/* Passades finals: escena a coma flotant, resplendor, to i gra */
export class Final {
  constructor(renderer) { this.r = renderer; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.q); const V = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', S = (f, u) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: 'varying vec2 v;' + f, depthTest: false, depthWrite: false });
    this.baixa = S(`uniform sampler2D t; uniform vec2 p; uniform float l; vec3 q(vec2 o){ vec3 c = min(texture2D(t, v + o * p).rgb, vec3(30.)); if (l > 0.) { float m = max(c.r, max(c.g, c.b)); c *= smoothstep(l, l * 2.2, m); } return c; } void main(){ gl_FragColor = vec4((q(vec2(-1.)) + q(vec2(1.,-1.)) + q(vec2(-1.,1.)) + q(vec2(1.))) * .125 + q(vec2(0.)) * .5, 1.); }`, { t: { value: null }, p: { value: new THREE.Vector2() }, l: { value: 0 } });
    this.puja = S('uniform sampler2D t, b; uniform vec2 p; uniform float k; vec3 q(vec2 o){ return texture2D(t, v + o * p).rgb; } void main(){ gl_FragColor = vec4(texture2D(b, v).rgb + k * ((q(vec2(-1.,0.)) + q(vec2(1.,0.)) + q(vec2(0.,1.)) + q(vec2(0.,-1.))) * .125 + (q(vec2(-.7)) + q(vec2(.7)) + q(vec2(-.7,.7)) + q(vec2(.7,-.7))) * .125), 1.); }', { t: { value: null }, b: { value: null }, p: { value: new THREE.Vector2() }, k: { value: .85 } });
    this.to = S(/* glsl */`uniform sampler2D t, b, b0, b1, dp; uniform float e, uT, kb, fo, fk, zn, zf; uniform vec2 px;
      vec3 agx(vec3 c){ const mat3 A = mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104); c = A * c; c = clamp((log2(max(c, 1e-7)) + 12.47393) / 16.5, 0., 1.); vec3 x2 = c * c, x4 = x2 * x2; return 15.5 * x4 * x2 - 40.14 * x4 * c + 31.96 * x4 - 6.868 * x2 * c + .4298 * x2 + .1191 * c - .00232; }
      vec3 inv(vec3 c){ const mat3 B = mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116); return B * c; }
      void main(){ vec3 c0 = texture2D(t, v).rgb; vec3 n = (texture2D(t, v + vec2(px.x, 0.)).rgb + texture2D(t, v - vec2(px.x, 0.)).rgb + texture2D(t, v + vec2(0., px.y)).rgb + texture2D(t, v - vec2(0., px.y)).rgb) * .25; vec3 c = max(c0 + (c0 - min(n, c0 * 3. + .1)) * .16, 0.); if (fk > 0.) { float d = texture2D(dp, v).r, z = zn * zf / (zf - d * (zf - zn)); float q = clamp(abs(z - fo) / z * fk - .12, 0., 1.); c = q < .5 ? mix(c, texture2D(b0, v).rgb, q * 2.) : mix(texture2D(b0, v).rgb, texture2D(b1, v).rgb, q * 2. - 1.); } c = mix(c, texture2D(b, v).rgb, kb); c *= e; vec2 d = v - .5; c *= 1. - dot(d, d) * .42;
      c = agx(c); c = clamp(c, 0., 1.); float l = pow(dot(c, vec3(.2126, .7152, .0722)), 1.26); c = pow(max(c, 0.), vec3(1.26)); c = mix(vec3(l), c, 1.16); c = inv(c); c = clamp(c, 0., 1.); c += (fract(sin(dot(gl_FragCoord.xy + uT, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .012; gl_FragColor = vec4(c, 1.); }`, { t: { value: null }, b: { value: null }, e: { value: 1 }, uT: U.uT, kb: { value: .05 }, b0: { value: null }, b1: { value: null }, dp: { value: null }, fo: { value: 5 }, fk: { value: 0 }, zn: { value: .1 }, zf: { value: 400 }, px: { value: new THREE.Vector2() } });
    this.N = 5; }
  mida(w, h, msaa) { if (this.w == w && this.h == h && this.ms == msaa) return; this.w = w; this.h = h; this.ms = msaa; this.rt?.dispose(); (this.B || []).forEach(b => b.dispose()); (this.A || []).forEach(b => b.dispose()); this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: msaa, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) }); this.B = []; this.A = []; let x = w, y = h; for (let i = 0; i < this.N; i++) { x = Math.max(2, x >> 1); y = Math.max(2, y >> 1); const o = { type: THREE.HalfFloatType, depthBuffer: false }; this.B.push(new THREE.WebGLRenderTarget(x, y, o)); this.A.push(new THREE.WebGLRenderTarget(x, y, o)); } }
  passa(m, d) { this.q.material = m; this.r.setRenderTarget(d); this.r.render(this.s, this.cam); }
  pinta(esc, cam, exp, bloom, foc = 5, borros = 0) { const r = this.r, B = this.B, A = this.A; r.setRenderTarget(this.rt); r.clear(); r.render(esc, cam); const T = this.to.uniforms; if (bloom) { let f = this.rt; for (let i = 0; i < this.N; i++) { const u = this.baixa.uniforms; u.t.value = f.texture; u.p.value.set(1 / f.width, 1 / f.height); u.l.value = i ? 0 : 0.0001; this.passa(this.baixa, B[i]); f = B[i]; } f = B[this.N - 1]; for (let i = this.N - 2; i >= 0; i--) { const u = this.puja.uniforms; u.t.value = f.texture; u.b.value = B[i].texture; u.p.value.set(1 / f.width, 1 / f.height); this.passa(this.puja, A[i]); f = A[i]; } T.b.value = A[0].texture; T.kb.value = .022; } else T.kb.value = 0; T.b0.value = B[0].texture; T.b1.value = B[1].texture; T.dp.value = this.rt.depthTexture; T.fo.value = foc; T.fk.value = bloom ? borros : 0; T.zn.value = cam.near; T.zf.value = cam.far; T.t.value = this.rt.texture; T.e.value = exp; T.px.value.set(1 / this.w, 1 / this.h); this.passa(this.to, null); }
}
