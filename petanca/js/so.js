// Tot el so es fa aquí mateix: cops d'acer, sorra, rodolar, ocells i aplaudiments
let A = null, G = null, roda = null, soroll = null; export const so = { actiu: true };
export function engega() { if (A) { A.resume?.(); return; } try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } G = A.createGain(); G.gain.value = so.actiu ? .8 : 0; const c = A.createDynamicsCompressor(); G.connect(c); c.connect(A.destination);
  soroll = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const d = soroll.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = font(), f = A.createBiquadFilter(), g = A.createGain(); s.loop = true; f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = .8; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(G); s.start(); roda = { g, f };
  const v = font(), vf = A.createBiquadFilter(), vg = A.createGain(); v.loop = true; vf.type = 'lowpass'; vf.frequency.value = 420; vg.gain.value = .022; v.connect(vf); vf.connect(vg); vg.connect(G); v.start(); ocells(); }
const font = () => { const s = A.createBufferSource(); s.buffer = soroll; return s; };
export function volum(v) { so.actiu = v; if (G) G.gain.setTargetAtTime(v ? .8 : 0, A.currentTime, .05); }
const env = (v, t, d, a = .002) => { const g = A.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); g.connect(G); return g; };
const to = (f, v, d, tp = 'sine', t = A.currentTime, f1) => { const o = A.createOscillator(); o.type = tp; o.frequency.setValueAtTime(f, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + d); o.connect(env(v, t, d)); o.start(t); o.stop(t + d + .02); };
const buf = (tp, f, q, v, d, t = A.currentTime, a = .002) => { const s = font(), b = A.createBiquadFilter(); b.type = tp; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(env(v, t, d, a)); s.start(t, Math.random()); s.stop(t + d + .02); };
export const cop = { acer(f) { if (!A) return; const v = Math.min(1, f / 7) ** .7, k = .97 + Math.random() * .06; for (const [h, a, d] of [[2350, .30, .16], [3720, .26, .22], [5480, .20, .13], [7900, .12, .08], [1180, .16, .05]]) to(h * k, a * v, d * (.6 + v * .6)); buf('highpass', 3000, .5, .35 * v, .02); },
  bolig(f) { if (!A) return; const v = Math.min(1, f / 5) ** .7; to(1450, .35 * v, .05, 'triangle'); to(2300, .18 * v, .03); }, fusta(f) { if (!A) return; const v = Math.min(1, f / 4); to(210, .5 * v, .12, 'triangle', undefined, 120); buf('bandpass', 700, 1, .4 * v, .05); },
  terra(f, petit) { if (!A) return; const v = Math.min(1, f / 7) * (petit ? .3 : 1); to(105, .85 * v, .13, 'sine', undefined, 48); buf('lowpass', 900, .4, .75 * v, .10); buf('highpass', 2600, .4, .16 * v, .16); } };
export const rodola = v => { if (A) { roda.g.gain.setTargetAtTime(Math.min(.16, v * .035), A.currentTime, .04); roda.f.frequency.setTargetAtTime(300 + v * 130, A.currentTime, .05); } };
export const bracada = () => A && buf('bandpass', 700, .8, .12, .22, undefined, .09);
export const nota = (L, v = .16) => A && L.forEach((n, i) => { const t = A.currentTime + i * .10; to(440 * 2 ** ((n - 9) / 12), v, .5, 'triangle', t); to(880 * 2 ** ((n - 9) / 12), v * .3, .3, 'sine', t); });
export const aplaudeix = (n = 26, d = 1.5) => { if (A) for (let i = 0; i < n; i++) buf('bandpass', 1100 + Math.random() * 1300, 1.6, .05 + Math.random() * .07, .045, A.currentTime + .15 + Math.random() * d); };
export const tic = (f = 1500) => A && to(f, .04, .03);
function ocells() { if (!A) return; if (!document.hidden && so.actiu) { const n = 2 + Math.random() * 5 | 0, b = 2600 + Math.random() * 2200; for (let i = 0; i < n; i++) to(b * (1 + Math.random() * .2), .010 + Math.random() * .012, .07 + Math.random() * .05, 'sine', A.currentTime + i * .13, b * (.8 + Math.random() * .6)); } setTimeout(ocells, 1500 + Math.random() * 5000); }
