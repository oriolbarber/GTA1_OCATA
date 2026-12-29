// Constructor de locals: peces senzilles (rectangles, caixes, torns, tubs) que porten la seva part del mapa de llum.
// El fan servir igual el navegador i el guió que calcula la llum (gen/coure.mjs), i per això no depèn de res.
export const CAPES = ['llis', 'fusta', 'estuc', 'maons', 'granit', 'panot'], METRES = [2, 1.4, 3, 1.2, 2, 1.6];
// menes de superfície: com la pinta el shader
export const K = { normal: 0, llum: 1, cartell: 2, mosaic: 3, rajola: 4, sempre: 5, fora: 6, patina: 7, mao: 8, ciment: 9, fulla: 10 };
const { sin, cos, PI, hypot, max, min, round, ceil } = Math;
export const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export class Obra {
  constructor(den = .035) { this.den = den; this.P = []; this.N = []; this.U = []; this.L = []; this.T = []; this.M = []; this.I = []; this.ped = []; this.xoc = []; this.llums = []; this.m = [1, 0, 0, 0, 0, 0]; this.pila = []; this.des = 1; }
  // Lloc on es dibuixa: x, y, z i gir a (radians)
  en(x, y, z, a, f) { const o = this.m, [c, s, X, Y, Z] = o; this.m = [cos(a) * c - sin(a) * s, sin(a) * c + cos(a) * s, X + x * c - z * s, Y + y, Z + x * s + z * c]; f(); this.m = o; return this; }
  pt(x, y, z) { const [c, s, X, Y, Z] = this.m; return [X + x * c - z * s, Y + y, Z + x * s + z * c]; }
  // Pedaç: graella nu×nv de la funció f(u,v) → [x,y,z,nx,ny,nz]; lu i lv, la mida en metres; m, el material
  pedac(nu, nv, f, lu, lv, m) {
    const b = this.P.length / 3, [c, s] = this.m, d = m.den || this.den, w = max(2, min(400, round(lu / d) + 1)), h = max(2, min(400, round(lv / d) + 1)), q = m.d, t = m.c || [1, 1, 1], o = m.o || [0, 0];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, r = f(u, v), p = this.pt(r[0], r[1], r[2]); this.P.push(...p); this.N.push(r[3] * c - r[5] * s, r[4], r[3] * s + r[5] * c); m.s ? this.U.push(o[0] + v * lv, o[1] + u * lu) : this.U.push(q ? q[0] + (q[2] - q[0]) * u : o[0] + u * lu, q ? q[1] + (q[3] - q[1]) * v : o[1] + v * lv); this.L.push(u, v); this.T.push(...t); this.M.push(CAPES.indexOf(m.l || 'llis'), m.r ?? .6, m.e ?? .04, m.k || 0); }
    const i0 = this.I.length; let gira = null; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const A = b + j * (nu + 1) + i, B = A + 1, C = A + nu + 1, D = C + 1; if (gira === null) gira = this.senti(A, B, D) ?? this.senti(A, D, C); if (gira) this.I.push(A, D, B, A, C, D); else this.I.push(A, B, D, A, D, C); }
    this.ped.push({ b, n: this.P.length / 3 - b, i0, i1: this.I.length, w, h, nu, nv, m }); return this;
  }
  senti(a, b, c) { const P = this.P, N = this.N, v = (i, k) => P[i * 3 + k], e = [0, 1, 2].map(k => v(b, k) - v(a, k)), g = [0, 1, 2].map(k => v(c, k) - v(a, k)), n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]], l = hypot(...n); if (l < 1e-9) return null; return n[0] * N[b * 3] + n[1] * N[b * 3 + 1] + n[2] * N[b * 3 + 2] < 0; }
  // Rectangle: cantonada i dos costats; mira cap a u×v
  rect(p, u, v, m) { const lu = hypot(...u), lv = hypot(...v), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]].map(a => a / lu / lv); return this.pedac(1, 1, (a, b) => [p[0] + u[0] * a + v[0] * b, p[1] + u[1] * a + v[1] * b, p[2] + u[2] * a + v[2] * b, ...n], lu, lv, m); }
  // Caixa. sense: cares que no es veuen (x X y Y z Z: minúscula, el costat petit)
  caixa(x0, y0, z0, x1, y1, z1, m, sense = '') { const a = x1 - x0, b = y1 - y0, c = z1 - z0, g = m.g || m, R = (k, ...q) => { if (!sense.includes(k)) this.rect(...q); };
    R('X', [x1, y0, z1], [0, 0, -c], [0, b, 0], m); R('x', [x0, y0, z0], [0, 0, c], [0, b, 0], m); R('Z', [x0, y0, z1], [a, 0, 0], [0, b, 0], m); R('z', [x1, y0, z0], [-a, 0, 0], [0, b, 0], m); R('Y', [x0, y1, z1], [a, 0, 0], [0, 0, -c], g); R('y', [x0, y0, z0], [a, 0, 0], [0, 0, c], g); return this; }
  // Torn: perfil [[radi, alçada]...] al voltant d'un eix vertical
  torn(x, y, z, pf, m, n = 12) { let L = 0; const s = [0]; for (let i = 1; i < pf.length; i++) s.push(L += hypot(pf[i][0] - pf[i - 1][0], pf[i][1] - pf[i - 1][1])); const R = max(...pf.map(p => p[0]));
    for (let k = 0; k < pf.length - 1; k++) { const [r0, y0] = pf[k], [r1, y1] = pf[k + 1], l = hypot(r1 - r0, y1 - y0) || 1e-6, nr = (y1 - y0) / l, ny = -(r1 - r0) / l; this.pedac(n, 1, (u, v) => { const a = u * 2 * PI, r = r0 + (r1 - r0) * v; return [x + cos(a) * r, y + y0 + (y1 - y0) * v, z + sin(a) * r, cos(a) * nr, ny, sin(a) * nr]; }, max(r0, r1) * 2 * PI, l, m); } return this; }
  cil(x, y0, y1, z, r, m, n = 12, tapa = true) { this.torn(x, 0, z, [[r, y0], [r, y1]], m, n); if (tapa) this.disc(x, y1, z, r, m, n); return this; }
  disc(x, y, z, r, m, n = 16, avall) { return this.pedac(n, 1, (u, v) => { const a = u * 2 * PI; return [x + cos(a) * r * v, y, z + sin(a) * r * v, 0, avall ? -1 : 1, 0]; }, r * 4, r, m); }
  bola(x, y, z, r, m, n = 12, k = 8, ey = 1) { return this.pedac(n, k, (u, v) => { const a = u * 2 * PI, b = v * PI, q = sin(b); return [x + cos(a) * q * r, y - cos(b) * r * ey, z + sin(a) * q * r, cos(a) * q, -cos(b), sin(a) * q]; }, r * 5, r * 3, m); }
  // Tub que passa per uns punts
  tub(p, r, m, n = 6) { const N = p.length, T = p.map((_, i) => { const a = p[max(0, i - 1)], b = p[min(N - 1, i + 1)], d = [0, 1, 2].map(k => b[k] - a[k]), l = hypot(...d) || 1; return d.map(v => v / l); }), L = p.reduce((a, q, i) => i ? a + hypot(...q.map((v, k) => v - p[i - 1][k])) : 0, 0); let ref = Math.abs(T[0][1]) > .8 ? [1, 0, 0] : [0, 1, 0]; const B = T.map(t => { const e = ref.map((v, k) => v - t[k] * (ref[0] * t[0] + ref[1] * t[1] + ref[2] * t[2])), l = hypot(...e) || 1; ref = e.map(v => v / l); return [ref, [t[1] * ref[2] - t[2] * ref[1], t[2] * ref[0] - t[0] * ref[2], t[0] * ref[1] - t[1] * ref[0]]]; });
    return this.pedac(n, N - 1, (u, v) => { const i = round(v * (N - 1)), a = u * 2 * PI, c = cos(a), s = sin(a), d = [0, 1, 2].map(k => B[i][0][k] * c + B[i][1][k] * s), R = Array.isArray(r) ? r[i] : r; return [p[i][0] + d[0] * R, p[i][1] + d[1] * R, p[i][2] + d[2] * R, ...d]; }, 2 * PI * (Array.isArray(r) ? r[0] : r), L, m); }
  // Obstacle per caminar i, si és alt, per a la càmera
  topa(x0, z0, x1, z1, h) { const a = this.pt((x0 + x1) / 2, 0, (z0 + z1) / 2), [c, s] = this.m; this.xoc.push({ x: a[0], z: a[2], c, s, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, h, y: a[1] }); return this; }
  // Reparteix el mapa de llum: prestatges per alçada
  atles(W = 1024) { const o = this.ped.slice().sort((a, b) => b.h - a.h || b.w - a.w); let x = 1, y = 1, H = 0; for (const p of o) { if (x + p.w + 1 > W) { x = 1; y += H + 2; H = 0; } p.x = x; p.y = y; x += p.w + 2; H = max(H, p.h); } this.W = W; this.H = ceil((y + H + 1) / 4) * 4; for (const p of this.ped) for (let i = p.b; i < p.b + p.n; i++) { this.L[i * 2] = (p.x + .5 + this.L[i * 2] * (p.w - 1)) / W; this.L[i * 2 + 1] = (p.y + .5 + this.L[i * 2 + 1] * (p.h - 1)) / this.H; } return this; }
}
