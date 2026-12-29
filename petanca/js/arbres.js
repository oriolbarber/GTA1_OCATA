// Vegetació: cada arbre es ramifica cap a una copa amb la forma de la seva espècie i acaba en rametes de debò (tex/fulles.webp, 4 x 3 rametes).
import * as THREE from 'three';
import { C, hex, atzar, material, textura } from './mon.js';

const { min, max, abs, floor, hypot, cos, sin, PI, sqrt } = Math, lerp = (a, b, t) => a + (b - a) * t;
const nor = v => { const l = hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, creu = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mes = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], bar = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const corba = (a, b, c, t) => bar(bar(a, b, t), bar(b, c, t), t);
export const CEL = { ample: 0, pebre: 1, pi: 2, xic: 3, xicF: 4, cedre: 5, mata: 6, seca: 7, herba: 8, herbaS: 9, ventall: 10, buga: 11 };

// Totes les rametes d'una zona en una sola malla
export class Brots {
  constructor() { this.P = []; this.N = []; this.U = []; this.F = []; this.K = []; this.I = []; }
  // base p, cap a d, llargada l, amplada w, cel·la k, tint c, ombra f (0 endins, 1 a fora), caiguda g, normal de la copa n, trams s, vent v, costat e
  posa(p, d, l, w, k, c, f, g, n, s = 1, v = 1, e = null) {
    d = nor(d); const cs = nor(e || creu(d, abs(d[1]) > .95 ? [1, 0, 0] : [0, 1, 0])), k0 = this.P.length / 3, u0 = (k % 4) / 4 + .002, v0 = floor(k / 4) / 3 + .002; let q = p, D = d;
    for (let i = 0; i <= s; i++) { const t = i / s, W = w / 2, nc = creu(cs, D); for (const a of [-1, 1]) { this.P.push(q[0] + cs[0] * W * a, q[1] + cs[1] * W * a, q[2] + cs[2] * W * a); const s2 = nc[0] * n[0] + nc[1] * n[1] + nc[2] * n[2] < 0 ? -1 : 1, m = nor([n[0] + nc[0] * s2 * .55, n[1] + nc[1] * s2 * .55, n[2] + nc[2] * s2 * .55]); this.N.push(m[0] * 127, m[1] * 127, m[2] * 127, 0); this.U.push(u0 + (a * .5 + .5) * .246, v0 + (1 - t) * .3293); this.F.push(f * 255, min(1, (.15 + .85 * t) * v) * 255); this.K.push(min(255, c[0] * 200), min(255, c[1] * 200), min(255, c[2] * 200), 255); } q = mes(q, D, l / s); D = nor([D[0], D[1] - g / s, D[2]]); }
    for (let i = 0; i < s; i++) { const a = k0 + i * 2; this.I.push(a, a + 1, a + 3, a, a + 3, a + 2); }
  }
  geo() { const g = new THREE.BufferGeometry(), A = (n, T, a, k, z) => g.setAttribute(n, new THREE.BufferAttribute(new T(a), k, z)); A('position', Float32Array, this.P, 3); A('normal', Int8Array, this.N, 4, true); A('uv', Float32Array, this.U, 2); A('fl', Uint8Array, this.F, 2, true); A('col', Uint8Array, this.K, 4, true); g.setIndex(new THREE.BufferAttribute(new Uint32Array(this.I), 1)); g.computeBoundingSphere(); return g; }
}

/* Espècies. tr: on comencen les branques (part de l'alçada) · R: radi de la copa (part de l'alçada) · n1,n2,ns: branques, branquetes i rametes · mida (m) · cau: quant pengen */
const ESP = {
  ample: { cel: 0, tr: .27, R: .36, baix: .24, n1: 9, n2: 15, ns: 8, mida: .74, w: 1, cau: .35, g: .06, esc_: .55, col: [.86, .95, .80], esc: '#d2c8b8', gt: .030 },
  pebre: { cel: 1, tr: .30, R: .48, baix: .34, n1: 8, n2: 11, ns: 7, mida: 1.05, w: .62, cau: 2.2, g: .8, esc_: .5, col: [.76, .84, .74], esc: '#a8775c', gt: .052, tors: .5 },
  pi: { cel: 2, tr: .22, R: .27, baix: .18, n1: 15, n2: 11, ns: 8, mida: .78, w: .95, cau: .15, g: .2, esc_: .6, col: [.80, .92, .78], esc: '#8a6650', gt: .026, eix: 1 },
  xicranda: { cel: 3, tr: .30, R: .46, baix: .36, n1: 8, n2: 10, ns: 7, mida: .74, w: 1, cau: .2, g: .5, esc_: .5, col: [.92, .98, .84], esc: '#8f8272', gt: .026, tors: .35, flor: .30 },
  jove: { cel: 0, tr: .35, R: .20, baix: .3, n1: 8, n2: 6, ns: 7, mida: .42, w: 1, cau: .2, g: .1, esc_: .22, col: [1.0, 1.05, .82], esc: '#a99c86', gt: .014, eix: 1 }
};
function arbre(M, B, o, r, den) {
  const E = ESP[o.t], h = o.h, x = o.x, z = o.z, y = o.y, R = o.R || h * E.R, y0 = y + h * E.baix, cy = (y0 + y + h) / 2, ry = (y + h - y0) / 2, cen = [x, cy, z], esc = { l: C.escorca, c: hex(o.esc || E.esc) }, gt = h * E.gt * (o.g || 1), T = E.tors || .12, ce = r() * 6.28, inc = o.inc ?? (r() - .5) * .12;
  // tronc: torçat segons l'espècie, amb peu més ample
  const t0 = [x, y - .25, z], forca = [x + cos(ce) * inc * h, y + h * E.tr, z + sin(ce) * inc * h], dalt = E.eix ? [x + cos(ce) * inc * h * .6, y + h * .93, z + sin(ce) * inc * h * .6] : forca, tr = []; const fT = t => { const a = bar(t0, forca, t); a[0] += sin(t * 4 + ce) * T * gt * 2 * t; a[2] += cos(t * 3.3 + ce) * T * gt * 2 * t; return a; };
  for (let i = 0; i <= 5; i++) tr.push(fT(i / 5)); M.tub([mes(t0, [0, -.05, 0]), mes(t0, [0, .32, 0]), tr[1]], gt * 1.45, 11, esc, gt * .98); M.tub(tr, gt * 1.02, 11, esc, gt * .80); if (E.eix) M.tub([tr[5], bar(tr[5], dalt, .5), dalt], gt * .80, 8, esc, gt * .12);
  const dins = (q, k = 1) => [x + q[0] * R * k, cy + q[1] * ry * k, z + q[2] * R * k], fora = p => { const v = [(p[0] - x) / R, (p[1] - cy) / ry, (p[2] - z) / R]; return [nor([v[0], v[1] * .9 + .25, v[2]]), min(1.1, hypot(...v))]; };
  const n1 = E.n1, ns = max(3, Math.round(E.ns * den)), k = 1 / sqrt(max(.35, den)); let nr = 0;
  for (let i = 0; i < n1; i++) { const a = i * 2.39996 + ce, v = E.eix ? lerp(-.75, .95, (i + .5) / n1) : lerp(-.35, .98, ((i * .618) % 1)), q = sqrt(max(0, 1 - v * v)), ob = dins([cos(a) * q, v, sin(a) * q], .66 + .12 * r()), ar = E.eix ? bar(forca, dalt, max(0, (v + .55) / 1.7)) : mes(tr[5], [0, -.05 * i * gt, 0]), mig = bar(ar, ob, .5); mig[1] += (E.eix ? .1 : .32) * hypot(ob[0] - ar[0], ob[2] - ar[2]) * (o.t == 'pebre' ? 1.3 : 1); mig[0] += (r() - .5) * T * R; mig[2] += (r() - .5) * T * R;
    const br = t => corba(ar, mig, ob, t), rb = gt * (E.eix ? .30 : .52) * (.8 + .4 * r()); M.tub([0, .2, .42, .65, .85, 1].map(br), rb, 7, esc, rb * .28);
    for (let j = 0; j < E.n2; j++) { const s = nor([cos(a) * q + (r() - .5) * 1.7, v + (r() - .5) * 1.3, sin(a) * q + (r() - .5) * 1.7]), fi = dins(s, .80 + .24 * r()), t = lerp(.35, 1, (j + .5) / E.n2), o1 = br(t), m2 = bar(o1, fi, .5); m2[1] += .14 * hypot(fi[0] - o1[0], fi[2] - o1[2]); const b2 = u => corba(o1, m2, fi, u); M.tub([0, .35, .7, 1].map(b2), rb * .32, 4, esc, rb * .08);
      for (let w = 0; w < ns; w++) { const u = lerp(.28, 1, sqrt((w + r() * .9) / ns)), q0 = b2(u), sc = E.esc_ * (o.lluny ? 1.3 : 1), p = [q0[0] + (r() - .5) * 2 * sc, q0[1] + (r() - .5) * 1.5 * sc, q0[2] + (r() - .5) * 2 * sc], e = b2(min(1, u + .05)), d0 = nor([e[0] - b2(u - .05)[0], e[1] - b2(u - .05)[1], e[2] - b2(u - .05)[2]]), [n, f] = fora(p), an = r() * 6.28; const d = [d0[0] * .7 + n[0] * .7 + cos(an) * .75, d0[1] * .5 + n[1] * .5 + (r() - .5) * .8 - E.cau, d0[2] * .7 + n[2] * .7 + sin(an) * .75]; const l = E.mida * (.72 + .5 * r()) * k * (o.fm || 1), c = .86 + .26 * r(), g = (r() - .5) * .14, col = [E.col[0] * (c + g) * (o.c?.[0] ?? 1), E.col[1] * c * (o.c?.[1] ?? 1), E.col[2] * (c - g * .5) * (o.c?.[2] ?? 1)];
        const flor = E.flor && r() < E.flor * (o.flor ?? 1) * (f > .75 ? 1.4 : .2); B.posa(p, d, l, l * E.w, flor ? 4 : E.cel, col, max(.04, min(1, (f - .30) * 1.45)), E.g, n, den > .6 && E.g > .2 ? 3 : 1, 1); nr++; } } }
  return nr;
}
// Cedre: tronc dret i pisos de branques planes que s'eixamplen
function cedre(M, B, o, r, den) {
  const { x, y, z, h } = o, R = o.R || h * .46, esc = { l: C.escorca, c: hex('#7d6a5a') }, gt = h * .030; M.tub([[x, y - .3, z], [x, y + h * .4, z], [x + .1, y + h * .97, z]], gt, 10, esc, gt * .12); const n = Math.round(12 * max(.6, den));
  for (let i = 0; i < n; i++) { const v = i / (n - 1), yy = y + h * lerp(.22, .96, v), L0 = R * Math.pow(1 - v, .62) * (.72 + .36 * r()) + .35, nb = v > .85 ? 4 : 5; for (let j = 0; j < nb; j++) { const a = j / nb * 6.28 + i * 1.9 + r() * .5, L = L0 * (.75 + .4 * r()), D = [cos(a), sin(a)], p = t => [x + D[0] * L * t, yy + L * (.20 * t - .22 * t * t) + v * L * .25 * t, z + D[1] * L * t]; M.tub([p(0), p(.5), p(1)], gt * .34 * (1 - v * .6), 5, esc, .015);
      const m = Math.round((4 + L * 2.6) * max(.55, den)); for (let k = 0; k < m; k++) { const t = lerp(.28, 1, (k + r() * .6) / m), q = p(t), g = (k % 2 ? 1 : -1) * lerp(1.25, .1, t * t) + (r() - .5) * .5, d = [cos(a + g), .10 + (r() - .5) * .22, sin(a + g)], l = lerp(1.5, 1.05, t) * (.8 + .4 * r()) * (R / 5 + .25), c = .85 + .3 * r(); B.posa(mes(q, [0, (r() - .5) * .22, 0]), d, l, l * .95, 5, [c * .56, c * .66, c * .50], lerp(.35, 1, t), .30, nor([D[0] * .4 * t, 1, D[1] * .4 * t]), 2, .5, nor([-d[2], (r() - .5) * .5, d[0]])); } } }
}
// Palmera washingtònia: tronc, faldilla de fulles seques i corona de ventalls
function palmera(M, B, o, r, den) { const { x, y, z, h } = o, F = o.fald ?? .32; M.tub([[x, y - .2, z], [x, y + .5, z], [x + .05, y + h * .5, z], [x, y + h, z]], .30 * (o.g || 1), 12, { l: C.escorca, c: hex('#9a8168') }, .20 * (o.g || 1)); const H = h * F;
  for (let i = 0; i < 90 * den; i++) { const a = r() * 6.28, t = r(), yy = y + h - .1 - t * H; const n = [cos(a), 0, sin(a)]; B.posa([x + n[0] * (.22 + .2 * r()), yy, z + n[2] * (.22 + .2 * r())], [n[0] * .30, -1, n[2] * .30], 1.15 + .4 * r(), .85, 7, [.8 + .3 * r(), .8 + .3 * r(), .8 + .2 * r()], lerp(1, .4, t * .5 + r() * .3), 0, n, 1, .15, [-n[2], 0, n[0]]); }
  for (let i = 0; i < 46; i++) { const a = i * 2.39996, e = lerp(1.35, -.55, Math.pow(i / 46, .85)) + (r() - .5) * .2, D = [cos(a) * cos(e), sin(e), sin(a) * cos(e)], l = 2.0 * (.85 + .3 * r()), c = .85 + .3 * r(); B.posa([x + D[0] * .15, y + h + .05, z + D[2] * .15], D, l, l * .92, 10, [c, c, c * .95], lerp(1, .5, i / 46), .75, nor([D[0] * .5, 1, D[2] * .5]), 3, .8, [-sin(a), (r() - .5) * .3, cos(a)]); } }
// Mates, herbes i enfiladisses: plomalls clavats a terra o en una paret
function mata(B, o, r) { const { x, y, z, s, t } = o, n = t == 'herba' || t == 'herbaS' ? 3 : 9; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + r(), q = n > 3 ? .28 * s * r() : .08 * s, d = n > 3 ? [cos(a) * .75, .9, sin(a) * .75] : [cos(a) * .25, 1, sin(a) * .25], l = s * (.8 + .4 * r()), c = .82 + .32 * r(); B.posa([x + cos(a) * q, y - .04, z + sin(a) * q], d, l, l * 1.05, CEL[t], [c, c, c], .75, .12, nor([cos(a) * .4, 1, sin(a) * .4]), 1, .35, n > 3 ? null : [cos(a), 0, sin(a)]); } }

export async function fesArbres(M, llista, mates, aniso, den) {
  const map = await textura('tex/fulles.webp', { colorSpace: THREE.SRGBColorSpace, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: aniso }), r = atzar(404), g = new THREE.Group(), Z = {}, zona = o => { const k = o.lluny ? 'l' : o.z < -8 ? 'n' : o.x > 7.5 ? 'e' : 's'; return Z[k] ||= new Brots(); };
  for (const o of llista) { const B = zona(o), d = den * (o.lluny ? .30 : 1); o.t == 'cedre' ? cedre(M, B, o, r, max(.5, d)) : o.t == 'palmera' ? palmera(M, B, o, r, max(.4, d)) : arbre(M, B, o, r, d); } for (const o of mates) mata(zona(o), o, r);
  const m = new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: .82, metalness: 0, envMapIntensity: .75, alphaTest: .4, alphaToCoverage: true }); m.defines = { ...m.defines, FULLA: 1 };
  const vent = `{ float a = uT * 1.15 + position.x * .35 + position.z * .27; float gu = .35 + .65 * (.5 + .5 * sin(uT * .37 + position.x * .06)); transformed += vec3(sin(a) + .45 * sin(a * 2.9 + position.y * 2.7), .3 * sin(a * 1.9 + position.x * 3.), cos(a * .83 + position.y * 1.3)) * .055 * fl.y * gu; }`;
  material(m, { clau: 'brot', vPars: 'attribute vec2 fl; attribute vec4 col; uniform float uT; varying vec2 vF; varying vec3 vK;', vMain: 'vF = fl; vK = col.rgb * 1.275;' + vent, pars: 'varying vec2 vF; varying vec3 vK;', map: 'diffuseColor.rgb *= vK * mix(.26, 1.08, vF.x * vF.x * .5 + vF.x * .5);', normal: 'normal = normalize(vNormal);' });
  const f0 = m.onBeforeCompile; m.onBeforeCompile = s => { f0(s); s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', `{ vec2 q = vMapUv * vec2(2048., 1536.); float l = max(0., .5 * log2(max(dot(dFdx(q), dFdx(q)), dot(dFdy(q), dFdy(q))))); diffuseColor.a *= 1. + l * .24; diffuseColor.a = clamp((diffuseColor.a - .42) / max(fwidth(diffuseColor.a), .0001) + .5, 0., 1.); if (diffuseColor.a < .4) discard; }`); };
  const dep = new THREE.MeshDepthMaterial({ map, alphaTest: .42, side: THREE.DoubleSide }); for (const k in Z) { const o = new THREE.Mesh(Z[k].geo(), m); o.customDepthMaterial = dep; o.castShadow = k != 'l'; o.receiveShadow = true; o.name = 'brots ' + k; g.add(o); } return g;
}
