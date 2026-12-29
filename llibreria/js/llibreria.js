// La llibreria per dins (interior inventat). Metres: x=0 és l'aparador del carrer; z=0, la paret del fons, amb els prestatges; la pila es fa a PILA.
import { Obra, K, hex } from './obra.js';
const { sin, cos, PI, min, max } = Math;
export const MIDA = { X: 4.9, Z: 4.8, Y: 2.9 };
export const PILA = { x: 2.2, z: 1.95 };
export const FINESTRA = { z0: .75, z1: 2.95, y0: .55, y1: 2.45 }; export const PORTA = { z0: 3.3, z1: 4.25, y1: 2.45 };
export const CLAU = { x: 1.5, y: 2.72, z: 2.95, m: .34 }; // làmpada principal: l'única que fa ombra en directe
export const LLUMS = [[1.05, 2.08, .95, .055, 1.5], [3.62, 1.95, 1.62, .055, 1.7], [4.2, 2.1, 3.7, .055, 1.5]]; // x, y, z, radi, força
export const LLUIS = { x: 4.12, z: 1.62 };
const px = (x, y, w, h) => [x / 1024, 1 - (y + h) / 1024, (x + w) / 1024, 1 - y / 1024];
export const CART = { rotol: px(0, 0, 1000, 180), s0: px(0, 200, 300, 60), s1: px(310, 200, 300, 60), s2: px(620, 200, 300, 60), s3: px(0, 270, 300, 60), s4: px(310, 270, 300, 60), poster: px(0, 350, 300, 420), poster2: px(320, 350, 300, 420), capsa: px(640, 350, 300, 220), pissarra: px(640, 590, 360, 420) };
export const LLOM = 11;
const COL = ['#8f2f27', '#b5532f', '#d9a441', '#e8d9b5', '#2f5d50', '#5d8a6b', '#1f3f5c', '#4f86a6', '#8fb3bd', '#5a3350', '#c77b6a', '#34312e', '#efe9dc', '#7a5a3a', '#a33b4a', '#3c5a8a', '#d06b3a', '#6b7a3a'].map(hex);
export function fesLocal(den) {
  const O = new Obra(den || .04), { X, Y, Z } = MIDA, r = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(4242);
  const guix = { l: 'llis', c: hex('#e9dfc9'), r: .92, e: .02 }, fus = (c = '#8a5a34', q = .45, o = {}) => ({ l: 'fusta', c: hex(c), r: q, e: .045, ...o }), pint = (c, q = .5) => ({ l: 'llis', c: hex(c), r: q, e: .045 }), met = (c, q = .3) => ({ l: 'llis', c: hex(c), r: q, e: .6 }), car = k => ({ l: 'llis', d: CART[k], k: K.cartell, r: .6, e: .04 });
  const VERD = '#2f5148';
  /* ---- Closca ---- */
  O.rect([0, 0, Z], [X, 0, 0], [0, 0, -Z], { l: 'llis', c: [1, 1, 1], k: K.mosaic, r: .3, e: .045 });
  O.rect([0, Y, 0], [X, 0, 0], [0, 0, Z], { l: 'llis', c: hex('#f6f0e2'), r: .95, e: .02 });
  for (let z = .42; z < Z; z += .74) O.caixa(0, Y - .13, z, X, Y, z + .12, { ...fus('#6b4a30', .75), s: 1, o: [z, z * .3] }, 'xXY');
  O.rect([0, 0, 0], [X, 0, 0], [0, Y, 0], guix); O.rect([X, 0, 0], [0, 0, Z], [0, Y, 0], guix); O.rect([X, 0, Z], [-X, 0, 0], [0, Y, 0], guix);
  { const F = FINESTRA, P = PORTA, f = (z0, z1, y0, y1) => O.rect([0, y0, z1], [0, 0, z0 - z1], [0, y1 - y0, 0], guix); f(0, F.z0, 0, Y); f(F.z0, F.z1, 0, F.y0); f(F.z0, F.z1, F.y1, Y); f(F.z1, P.z0, 0, Y); f(P.z0, P.z1, P.y1, Y); f(P.z1, Z, 0, Y);
    for (const [a, b, c, d] of [[F.z0, F.z1, F.y0, F.y1], [P.z0, P.z1, 0, P.y1]]) { O.rect([-.24, c, a], [0, d - c, 0], [.24, 0, 0], guix); O.rect([-.24, c, a], [.24, 0, 0], [0, d - c, 0], guix); O.rect([-.24, c, b], [0, d - c, 0], [.24, 0, 0], guix); O.rect([-.24, d, a], [.24, 0, 0], [0, 0, b - a], guix); O.rect([-.24, c, b], [.24, 0, 0], [0, 0, a - b], c ? fus('#8a5a34') : { l: 'granit', c: hex('#a9a49b'), r: .6 }); }
    const m = pint(VERD, .4); for (const z of [F.z0, F.z0 + 1.07, F.z1 - .06]) O.caixa(-.17, F.y0, z, -.11, F.y1, z + .06, m); for (const y of [F.y0, F.y1 - .06, 1.98]) O.caixa(-.17, y, F.z0, -.11, y + .06, F.z1, m);
    for (const z of [P.z0, P.z1 - .08]) O.caixa(-.17, 0, z, -.11, P.y1, z + .08, m); for (const [y, h] of [[0, .35], [.98, .07], [2.05, .07], [P.y1 - .07, .07]]) O.caixa(-.17, y, P.z0, -.11, y + h, P.z1, m); }
  /* ---- Un prestatge ple ---- x al llarg, y amunt, el davant a z=f */
  const llibre = (x, y, f, w, h, d, c, costat, dalt) => { const e = () => ({ l: 'llis', c, r: .5, e: .04, k: LLOM, d: [0, 0, 1, 1], den: .1 }), t = { l: 'llis', c, r: .6, e: .04, den: .14 }; O.rect([x, y, f], [w, 0, 0], [0, h, 0], e()); if (costat) O.rect([x + w, y, f], [0, 0, -d], [0, h, 0], t); if (costat) O.rect([x, y, f - d], [0, 0, d], [0, h, 0], t); if (dalt) O.rect([x, y + h, f], [w, 0, 0], [0, 0, -d], { l: 'llis', c: hex('#e6dcc4'), r: .9, e: .02, den: .14 }); };
  const fila = (x0, x1, y, al, f, d) => { let x = x0 + .005, buit = 0; while (x < x1 - .03) { const q = r(); if (q < .035 && x < x1 - .3) { x += .04 + r() * .1; buit = 1; continue; }
      if (q < .075 && x < x1 - .3) { let h = y; const n = 3 + r() * 4 | 0; for (let i = 0; i < n; i++) { const g = .02 + r() * .025, a = .2 + r() * .05, c = COL[r() * COL.length | 0]; if (h + g > y + al - .04) break; const o = r() * .012; O.rect([x + o, h, f - .01], [a, 0, 0], [0, g, 0], { l: 'llis', c, r: .5, e: .04, den: .1 }); O.rect([x + o + a, h, f - .01], [0, 0, -.17], [0, g, 0], { l: 'llis', c, r: .5, den: .14 }); O.rect([x + o, h, f - .18], [0, 0, .17], [0, g, 0], { l: 'llis', c, r: .5, den: .14 }); O.rect([x + o, h + g, f - .01], [a, 0, 0], [0, 0, -.17], { l: 'llis', c, r: .5, den: .1 }); h += g; } x += .28; continue; }
      if (q < .1 && x < x1 - .28) { const a = .17, h = .24, c = COL[r() * COL.length | 0]; O.rect([x + .01, y + .005, f - .02], [a, 0, 0], [0, h, -.045], { l: 'llis', c, r: .4, e: .045, k: 12, d: [r(), r(), 0, 0].map((v, i) => i < 2 ? 0 : 1), den: .08 }); O.rect([x + a + .01, y + .005, f - .035], [0, 0, -.03], [0, h, -.045], { l: 'llis', c: hex('#e6dcc4'), r: .8, den: .14 }); x += a + .03; continue; }
      const n = q > .72 ? 3 + r() * 6 | 0 : 1, w = .016 + r() ** 1.6 * .036, h = min(al - .045, .185 + r() * .11), c = COL[r() * COL.length | 0]; for (let i = 0; i < n && x + w < x1; i++) { const H = n > 1 ? h : h, o = r() * .018; llibre(x, y, f - .012 - o, w - .001, H, d - .06, c, buit || r() < .3, true); buit = 0; x += w; } } };
  const moble = (x0, x1, y, h, n, d, c = '#7d5230') => { const m = fus(c, .5), g = .022, W = x1 - x0, k = max(1, Math.round(W / .92)), al = (h - .08) / n; O.rect([x0, y, .012], [W, 0, 0], [0, h, 0], fus('#5d3d25', .7)); O.caixa(x0 - .02, y + h - .02, 0, x1 + .02, y + h + .03, d + .03, m, 'z'); O.caixa(x0, y, 0, x1, y + .08, d - .02, m, 'zy'); for (let i = 0; i <= k; i++) { const x = x0 + W * i / k; O.caixa(x - g / 2, y, 0, x + g / 2, y + h, d, { ...m, s: 1 }, 'zyY'); }
    for (let j = 0; j < n; j++) { const yy = y + .08 + j * al; O.caixa(x0, yy - .02, 0, x1, yy, d - .004, m, 'z' + (j ? '' : 'y')); for (let i = 0; i < k; i++) fila(x0 + W * i / k + g / 2, x0 + W * (i + 1) / k - g / 2, yy, al - .02, d - .02, d - .02); } };
  moble(.12, 3.86, 0, 2.42, 7, .3); for (let i = 0; i < 4; i++) O.rect([.12 + .935 * i + .3, 2.355, .335], [.33, 0, 0], [0, .066, 0], car('s' + i));
  O.en(X, 0, .32, PI / 2, () => moble(0, 2.86, 0, 2.42, 7, .26)); // paret de darrere del taulell
  O.rect([2.0, 2.5, .02], [1.75, 0, 0], [0, .315, 0], car('rotol'));
  O.topa?.(0, 0, 3.9, .32, 2.4);
  /* ---- Taulell ---- */
  O.en(3.42, 0, .95, 0, () => { const m = fus('#7a4d2b', .45), v = pint(VERD, .5); O.caixa(0, .08, 0, .5, .94, 1.55, v, 'yY'); O.caixa(.03, 0, .03, .47, .08, 1.52, pint('#2a2420'), 'yY'); O.caixa(-.03, .94, -.03, .54, .985, 1.6, { ...m, s: 1 }); for (let i = 0; i < 3; i++) { const z = .08 + i * .49; O.caixa(-.012, .18, z, 0, .84, z + .42, pint('#3a6156', .5), 'X'); O.caixa(-.016, .24, z + .06, -.011, .78, z + .36, v, 'X'); } O.en(.5, 0, 1.5, 0, () => 0);
    // caixa registradora antiga, flexo i llibres
    O.caixa(.12, .985, .12, .42, 1.14, .46, met('#8c6a3a', .35)); O.caixa(.24, 1.14, .15, .42, 1.3, .43, met('#8c6a3a', .35)); O.rect([.238, 1.17, .18], [0, 0, .22], [0, .09, 0], pint('#16211c', .2)); for (let i = 0; i < 12; i++) O.cil(.145 + (i / 4 | 0) * .035, 1.14, 1.152, .18 + i % 4 * .06, .011, pint(i % 3 ? '#efe8d8' : '#b5532f', .3), 8);
    let y = .985; for (const [a, b, c, g] of [[.24, .3, 6, .035], [.22, .28, 2, .028], [.2, .26, 0, .04], [.16, .22, 7, .022]]) { const o = r() * .03; O.caixa(.12 + o, y, 1.02 + o, .12 + o + a, y + g, 1.02 + o + b, { l: 'llis', c: COL[c], r: .45, e: .045 }); y += g; }
    O.torn(.3, .985, .78, [[.05, 0], [.055, .02], [.045, .09], [.05, .1], [0, .1]], pint('#3c5a8a', .25), 14); for (let i = 0; i < 5; i++) O.tub([[.3 + .02 * cos(i), 1.02, .78 + .02 * sin(i)], [.3 + .055 * cos(i * 1.3), 1.17 + .01 * i, .78 + .05 * sin(i * 1.3)]], .004, pint(['#d9a441', '#8f2f27', '#1f3f5c', '#2f5d50', '#34312e'][i], .4), 6); });
  /* ---- Escala dels prestatges ---- */
  { const m = fus('#a8743f', .45), p = (t, s) => [.56 + s * .19, 2.36 * t + .005, .86 - .5 * t]; for (const s of [-1, 1]) O.tub([p(0, s), p(.5, s), p(1, s)], .02, m, 8); for (let i = 1; i < 8; i++) { const t = i / 8; const a = p(t, -1); O.caixa(a[0], a[1] - .012, a[2] - .045, a[0] + .38, a[1] + .012, a[2] + .045, m); } O.tub([[.1, 2.24, .4], [3.84, 2.24, .4]], .012, met('#b98d4a', .3), 8); for (const x of [.2, 1.5, 2.8, 3.75]) O.tub([[x, 2.24, .3], [x, 2.24, .4]], .009, met('#b98d4a', .3), 6); }
  /* ---- Aparador: tarima amb llibres i planta ---- */
  O.caixa(0, 0, .72, .44, .5, 2.98, fus('#7d5230', .5), 'xy'); for (const [x, z, a, c] of [[.2, 1.0, .2, 0], [.22, 1.32, -.1, 7], [.18, 1.66, .15, 2], [.22, 2.0, -.2, 4], [.2, 2.34, .1, 16]]) O.en(x, .5, z, a + PI / 2, () => { O.rect([-.09, .0, .05], [.18, 0, 0], [0, .24, -.09], { l: 'llis', c: COL[c], r: .4, e: .045, k: 12, d: [0, 0, 1, 1] }); O.rect([.09, 0, -.07], [-.18, 0, 0], [0, .23, .03], { l: 'llis', c: COL[c], r: .4 }); });
  const planta = (x, y, z, n, L, R, c) => { O.torn(x, y, z, [[R * .7, 0], [R, R * 1.6], [R * 1.1, R * 1.65], [R * .85, R * 1.5], [0, R * 1.45]], pint('#a85c38', .8), 16); for (let i = 0; i < n; i++) { const a = i * 2.4, h = L * (.6 + .5 * r()), o = L * (.35 + .55 * r()); O.pedac(6, 1, (u, v) => { const q = o * u, w = sin(min(1, u * 1.05 + .04) * PI) * L * .1 * (v * 2 - 1); return [x + cos(a) * q - sin(a) * w, y + R * 1.5 + h * sin(u * 2.1), z + sin(a) * q + cos(a) * w, cos(a) * .3, .95, sin(a) * .3]; }, L, .05, { l: 'llis', c: hex(i % 3 ? c : '#7d9c56'), r: .4, den: .06 }); } };
  planta(.24, .5, 2.74, 20, .3, .09, '#4f7a3c'); planta(4.5, 0, 4.35, 26, .8, .17, '#3f6b38'); planta(3.63, .985, 1.88, 9, .12, .045, '#5a8a48');
  /* ---- Capses de llibres nous, a banda i banda ---- */
  const capsa = (x, z, a, w, h, d, y = 0, oberta) => O.en(x, y, z, a, () => { const c = { l: 'llis', c: hex('#b98a56'), r: .9, e: .02 }; O.caixa(-w / 2, 0, -d / 2, w / 2, h, d / 2, c, oberta ? 'Yy' : 'y'); O.rect([-w / 2 + .03, h * .2, d / 2 + .001], [w - .06, 0, 0], [0, h * .62, 0], car('capsa')); if (oberta) { O.rect([-w / 2, h * .72, d / 2], [w, 0, 0], [0, 0, -d], { l: 'llis', c: hex('#7d5c38'), r: .95 }); for (const s of [-1, 1]) O.rect([s * w / 2, h, s * d / 2], [0, 0, -s * d], [s * .11, .09, 0], c); let x0 = -w / 2 + .02; while (x0 < w / 2 - .05) { const g = .02 + r() * .025; O.caixa(x0, h * .7, -d / 2 + .02, x0 + g, h * .98 + r() * .05, d / 2 - .03, { l: 'llis', c: COL[r() * COL.length | 0], r: .5, e: .04, den: .08 }, 'y'); x0 += g + .001; } } else O.rect([-w / 2, h + .001, .03], [w, 0, 0], [0, 0, -.06], { l: 'llis', c: hex('#d9b98a'), r: .3, e: .05 }); });
  capsa(2.98, .78, .25, .46, .34, .36); capsa(2.95, .76, -.1, .42, .3, .34, .34, 1); capsa(1.22, .74, -.2, .44, .32, .36, 0, 1); capsa(4.35, 3.15, .3, .46, .34, .36, 0, 1); capsa(1.0, 4.2, .3, .46, .34, .36);
  /* ---- Llums de sostre ---- */
  const fil = (x, y, z) => O.tub([[x, y, z], [x, Y, z]], .004, pint('#221e1a'), 5);
  for (const [x, y, z, R] of LLUMS) { fil(x, y + .1, z); O.torn(x, y - .03, z, [[.17, 0], [.16, .035], [.09, .1], [.03, .135], [.025, .17], [0, .17]], pint('#c9502f', .35), 26); O.torn(x, y - .03, z, [[0, .165], [.02, .165], [.028, .13], [.086, .096], [.156, .032], [.168, 0]].map(q => q), { l: 'llis', c: hex('#fff3da'), r: .6, e: .04 }, 26); O.bola(x, y, z, R * .62, { l: 'llis', c: hex('#ffd9a0'), k: K.llum }, 12, 8); }
  { const { x, y, z } = CLAU, m = .17; fil(x, y + .05, z); O.torn(x, y + .005, z, [[m + .05, 0], [m + .03, .06], [.05, .1], [0, .1]], pint(VERD, .35), 28); O.disc(x, y + .004, z, m + .045, { l: 'llis', c: hex('#ffe9c4'), k: K.llum }, 28, true); }
  // paret de la porta i del darrere: cartells
  O.rect([3.4, 1.25, Z - .01], [-.5, 0, 0], [0, .7, 0], car('poster')); O.rect([2.6, 1.25, Z - .01], [-.5, 0, 0], [0, .7, 0], car('poster2')); O.rect([1.7, 1.1, Z - .01], [-.72, 0, 0], [0, .84, 0], car('pissarra'));
  O.caixa(0, 0, 3.0, .015, .12, 3.28, pint('#e4dccb')); O.caixa(X - .015, 0, 3.2, X, .12, Z, pint('#e4dccb'));
  return O;
}
