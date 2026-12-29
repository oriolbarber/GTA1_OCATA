// Física de la petanca: boles d'acer i bolig de fusta sobre sauló amb pendent. Unitats: metres, quilos i segons.
// No depèn del dibuix: la iaia fa servir aquest mateix fitxer per assajar tirs abans de llançar.
export const G = 9.81, RB = .040, RC = .0185, MB = .71, MC = .022, PAS = 1 / 360;
export const PISTA = { x: 6.6, z: 7.2, tx: 6.95, tz: 7.5 }; // x, z: fins on val la bola · tx, tz: on hi ha el tauló
const { sin, cos, sqrt, hypot, abs, floor, min, max, tan, PI } = Math;

/* Terreny: una caiguda suau cap a un costat i quatre ondulacions llargues. Tot es llegeix d'una taula cada 10 cm */
const N = 160, P = .1, X0 = -8, Z0 = -8, T = new Float32Array(N * N);
{
  const f = (x, z) => .0075 * x + .0035 * z + .030 * sin(x * .62 + 1.1) * cos(z * .47 - .4) + .016 * sin(x * 1.25 - z * .8 + 2.) + .0055 * sin(x * 2.9 + 1.) * sin(z * 2.6);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) T[j * N + i] = f(X0 + i * P, Z0 + j * P);
}
export const TAULA = { N, P, X0, Z0, T };
export function terra(x, z) { const u = min(max((x - X0) / P, 0), N - 1.001), v = min(max((z - Z0) / P, 0), N - 1.001), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * N + i; return (T[k] * (1 - f) + T[k + 1] * f) * (1 - g) + (T[k + N] * (1 - f) + T[k + N + 1] * f) * g; }
const pend = [0, 0]; export function pendent(x, z) { const u = min(max((x - X0) / P, 0), N - 1.001), v = min(max((z - Z0) / P, 0), N - 1.001), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * N + i; pend[0] = ((T[k + 1] - T[k]) * (1 - g) + (T[k + N + 1] - T[k + N]) * g) / P; pend[1] = ((T[k + N] - T[k]) * (1 - f) + (T[k + N + 1] - T[k + 1]) * f) / P; return pend; }
// Pedretes: sempre les mateixes a cada lloc
const pedra = (x, z, s) => { const a = sin(floor(x * 28) * 127.1 + floor(z * 28) * 311.7 + s) * 43758.5453; return (a - floor(a)) * 2 - 1; };

export const bola = (x, z, o = {}) => ({ x, z, y: 0, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, r: RB, m: MB, viva: true, quieta: true, terra: false, ...o, ...(o.y === undefined ? { y: terra(x, z) + (o.r || RB) } : {}) });
export const bolig = (x, z) => bola(x, z, { r: RC, m: MC, petit: true });
const CAMPS = ['x', 'y', 'z', 'vx', 'vy', 'vz', 'wx', 'wy', 'wz', 'r', 'm', 'viva', 'quieta', 'terra', 'petit', 'de'];
export const copia = L => L.map(b => { const o = {}; for (const k of CAMPS) o[k] = b[k]; return o; });

/* Els tres tirs. el: angle de sortida · h: alçada de la mà · d: d'on fins on pot caure · gir: retrocés (rad/s) */
export const TIRS = {
  roda: { el: 21, h: .60, d: [1.2, 7.5], gir: 0 },
  bomba: { el: 56, h: .95, d: [2, 11.5], gir: 22 },
  tira: { el: 19, h: .95, d: [3, 12.5], gir: 6 }
};
export const RETALL = .55; // la mà deixa anar la bola uns centímetres davant del cercle
// Dona la velocitat perquè la bola caigui a la distància d del cercle, en la direcció a (0 = cap a -z si s = 1)
export function llanca(b, o, t, d, a, s) { const q = TIRS[t], e = q.el * PI / 180, D = max(.2, d - RETALL), v = sqrt(G * D * D / (2 * cos(e) ** 2 * (D * tan(e) + q.h))), dx = sin(a), dz = -cos(a) * s, h = v * cos(e); b.x = o.x + dx * RETALL; b.z = o.z + dz * RETALL; b.y = q.h + b.r; b.vx = dx * h; b.vz = dz * h; b.vy = v * sin(e); b.wx = -dz * q.gir; b.wz = dx * q.gir; b.wy = 0; b.quieta = b.terra = false; b.viva = true; return D / h; }

/* Un pas. xoc(tipus, força, bola, altra) avisa dels cops, per al so, la pols i les marques */
export function pas(L, dt, xoc) {
  for (const b of L) {
    if (!b.viva && b.quieta || b.quieta) continue;
    b.vy -= G * dt; const v = hypot(b.vx, b.vy, b.vz), ar = 1 - .0035 * v * dt; b.vx *= ar; b.vy *= ar; b.vz *= ar;
    b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    const h = terra(b.x, b.z), r = b.r; b.terra = false;
    if (b.y - r < h + .0004) {
      const p = pendent(b.x, b.z), cop = -b.vy > .5; let nx = -p[0], nz = -p[1], ny = 1;
      if (cop) { nx += pedra(b.x, b.z, 0) * .045; nz += pedra(b.x, b.z, 7) * .045; } const l = 1 / sqrt(nx * nx + 1 + nz * nz); nx *= l; ny *= l; nz *= l;
      const vn = b.vx * nx + b.vy * ny + b.vz * nz; let jn = 0; b.terra = true;
      if (b.y - r < h) b.y = h + r;
      if (vn < 0) { const e = -vn > .45 ? (b.petit ? .30 : .17) : 0; jn = -(1 + e) * vn; b.vx += nx * jn; b.vy += ny * jn; b.vz += nz * jn; if (-vn > .3) xoc?.('terra', -vn, b); }
      // Fregament al punt de contacte: frena, i va fent rodar la bola
      const cx = -nx * r, cy = -ny * r, cz = -nz * r; let tx = b.vx + b.wy * cz - b.wz * cy, ty = b.vy + b.wz * cx - b.wx * cz, tz = b.vz + b.wx * cy - b.wy * cx; const q = tx * nx + ty * ny + tz * nz; tx -= q * nx; ty -= q * ny; tz -= q * nz; const s = hypot(tx, ty, tz);
      if (s > 1e-5) { const j = min(.48 * jn, s * 2 / 7), k = -j / s, jx = tx * k, jy = ty * k, jz = tz * k, i = 2.5 / (r * r); b.vx += jx; b.vy += jy; b.vz += jz; b.wx += (cy * jz - cz * jy) * i; b.wy += (cz * jx - cx * jz) * i; b.wz += (cx * jy - cy * jx) * i; }
      // Sorra: en caure s'enfonsa una mica i perd empenta; rodant, frena sempre igual
      const u = hypot(b.vx, b.vz);
      if (u > 1e-6) { const enf = -vn > .5 ? min(.46, .16 + -vn * .062) : 0, fr = min(u, (b.petit ? .125 : .102) * G * dt) / u, k = (1 - enf) * (1 - fr); const lat = u > .15 ? pedra(b.x, b.z, 3) * .55 * dt : 0, ox = b.vx; b.vx = b.vx * k - b.vz * lat; b.vz = b.vz * k + ox * lat; b.wx *= k; b.wz *= k; b.wy *= 1 - 3 * dt; }
      if (hypot(b.vx, b.vz) < .022 && abs(b.vy) < .12) { b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0; b.quieta = true; b.y = h + r; }
    }
    if (b.viva && (abs(b.x) > PISTA.x || abs(b.z) > PISTA.z)) { b.viva = false; xoc?.('fora', 0, b); }
    const lx = PISTA.tx - r, lz = PISTA.tz - r; if (b.y < .24) { if (abs(b.x) > lx) { const s = b.x > 0 ? 1 : -1; b.x = s * lx; if (b.vx * s > 0) { xoc?.('fusta', abs(b.vx), b); b.vx *= -.32; b.vz *= .8; } } if (abs(b.z) > lz) { const s = b.z > 0 ? 1 : -1; b.z = s * lz; if (b.vz * s > 0) { xoc?.('fusta', abs(b.vz), b); b.vz *= -.32; b.vx *= .8; } } }
    else if (abs(b.x) > 9 || abs(b.z) > 9) { b.quieta = true; b.vx = b.vy = b.vz = 0; b.viva = false; }
  }
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j]; if (a.quieta && b.quieta) continue; let nx = b.x - a.x, ny = b.y - a.y, nz = b.z - a.z; const R = a.r + b.r, d2 = nx * nx + ny * ny + nz * nz; if (d2 >= R * R || d2 < 1e-9) continue;
    const d = sqrt(d2); nx /= d; ny /= d; nz /= d; const M = a.m + b.m, sep = R - d; a.x -= nx * sep * b.m / M; a.y -= ny * sep * b.m / M; a.z -= nz * sep * b.m / M; b.x += nx * sep * a.m / M; b.y += ny * sep * a.m / M; b.z += nz * sep * a.m / M;
    const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny + (b.vz - a.vz) * nz; if (vn >= 0) continue;
    const e = vn < -.25 ? (a.petit || b.petit ? .42 : .74) : .1, mu = a.m * b.m / M, J = -(1 + e) * vn * mu;
    // el gir es passa una mica d'una bola a l'altra
    let tx = b.vx - a.vx - vn * nx, ty = b.vy - a.vy - vn * ny, tz = b.vz - a.vz - vn * nz; const sx = a.wx * a.r + b.wx * b.r, sy = a.wy * a.r + b.wy * b.r, sz = a.wz * a.r + b.wz * b.r; tx -= sy * nz - sz * ny; ty -= sz * nx - sx * nz; tz -= sx * ny - sy * nx; const s = hypot(tx, ty, tz) || 1, jt = -min(.12 * J, s * mu * 2 / 7) / s;
    const jx = nx * J + tx * jt, jy = ny * J + ty * jt, jz = nz * J + tz * jt; a.vx -= jx / a.m; a.vy -= jy / a.m; a.vz -= jz / a.m; b.vx += jx / b.m; b.vy += jy / b.m; b.vz += jz / b.m; a.quieta = b.quieta = false; xoc?.(a.petit || b.petit ? 'bolig' : 'acer', -vn, a, b);
  }
}
export const quiets = L => L.every(b => b.quieta);
export function assaja(L, maxT = 9) { let n = 0, m = maxT / PAS; while (!quiets(L) && n++ < m) pas(L, PAS); return L; }

/* Marcador d'una mà: L[0] és el bolig. Torna {qui, punts, ordre} */
export function marcador(L) { const c = L[0], o = L.slice(1).filter(b => b.viva && b.quieta).map(b => ({ b, d: max(0, hypot(b.x - c.x, b.z - c.z) - b.r - c.r) })).sort((a, b) => a.d - b.d); if (!c.viva || !o.length) return { qui: null, punts: 0, ordre: o }; const qui = o[0].b.de; let n = 0; while (n < o.length && o[n].b.de == qui) n++; return { qui, punts: n, ordre: o }; }

/* La iaia pensa: assaja tirs amb la física de debò i es queda el millor. És un generador: fa uns quants assaigs a cada pas */
export function* pensa(L, o, s, atzar = Math.random) {
  const c = L[0], dist = hypot(c.x - o.x, c.z - o.z), ang = (x, z) => Math.atan2(x - o.x, (o.z - z) * s), A = ang(c.x, c.z), m0 = marcador(L), riv = m0.qui == 'tu' ? m0.ordre[0] : null; let mill = null;
  const nota = M => { const m = marcador(M); if (!M[0].viva) return -1.5; const meva = m.ordre.find(q => q.b.de == 'iaia')?.d ?? 6, teva = m.ordre.find(q => q.b.de == 'tu')?.d ?? 6; return (m.qui == 'iaia' ? 2 + m.punts * 1.1 : -m.punts * 1.1) + min(1.5, teva - meva) * .5 - meva * .6; };
  const prova = (t, d, a) => { const q = TIRS[t].d; d = min(q[1], max(q[0], d)); const M = copia(L), b = bola(0, 0, { de: 'iaia' }); M.push(b); llanca(b, o, t, d, a, s); assaja(M); const n = nota(M); if (!mill || n > mill.n) mill = { t, d, a, n }; };
  const cand = [];
  for (let i = 0; i < 34; i++) cand.push(['roda', dist * (.36 + .36 * atzar()), A + (atzar() - .5) * .16]); for (let i = 0; i < 26; i++) cand.push(['bomba', dist * (.70 + .28 * atzar()), A + (atzar() - .5) * .10]);
  if (riv && riv.d < .55) { const b = riv.b, D = hypot(b.x - o.x, b.z - o.z), q = ang(b.x, b.z); for (let i = 0; i < 16; i++) cand.push(['tira', D - .02 + (atzar() - .5) * .16, q + (atzar() - .5) * .008]); }
  let k = 0; for (const x of cand) { prova(...x); if (++k % 3 == 0) yield; } for (let i = 0; i < 30; i++) { const e = mill, w = .06 * (1 - i / 34); prova(e.t, e.d + (atzar() - .5) * w * 6, e.a + (atzar() - .5) * w); if (i % 3 == 2) yield; } return mill;
}
