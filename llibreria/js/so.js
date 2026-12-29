// Tot el so es fa aquí mateix: cops de llibre, paper, cruixits, notes i murmuri de la botiga
let A = null, G = null, soroll = null; export const so = { actiu: true };
export function engega() { if (A) { A.resume?.(); return; } try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } G = A.createGain(); G.gain.value = so.actiu ? .85 : 0; const c = A.createDynamicsCompressor(); G.connect(c); c.connect(A.destination); soroll = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const d = soroll.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const v = font(), f = A.createBiquadFilter(), g = A.createGain(); v.loop = true; f.type = 'lowpass'; f.frequency.value = 260; g.gain.value = .018; v.connect(f); f.connect(g); g.connect(G); v.start(); }
const font = () => { const s = A.createBufferSource(); s.buffer = soroll; return s; };
export function volum(v) { so.actiu = v; if (G) G.gain.setTargetAtTime(v ? .85 : 0, A.currentTime, .05); }
export const pausa = v => { if (A) v ? A.suspend() : A.resume(); };
const env = (v, t, d, a = .002) => { const g = A.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); g.connect(G); return g; };
const to = (f, v, d, tp = 'sine', t = A.currentTime, f1) => { const o = A.createOscillator(); o.type = tp; o.frequency.setValueAtTime(f, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + d); o.connect(env(v, t, d)); o.start(t); o.stop(t + d + .02); };
const buf = (tp, f, q, v, d, t = A.currentTime, a = .002) => { const s = font(), b = A.createBiquadFilter(); b.type = tp; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(env(v, t, d, a)); s.start(t, Math.random()); s.stop(t + d + .02); };
export const llibre = (M, v = 1) => { if (!A) return; const k = Math.min(1, .35 + M / 3); to(190 - 90 * k, .8 * k * v, .12, 'sine', undefined, 52); buf('lowpass', 1500 - 700 * k, .5, .75 * v, .07); buf('bandpass', 2600, .7, .10 * v, .05); };
export const full = () => A && buf('bandpass', 3400, .6, .06, .16, undefined, .05);
export const cruix = v => A && [0, .05, .11].forEach(t => buf('bandpass', 420 + Math.random() * 500, 9, .5 * v, .04, A.currentTime + t + Math.random() * .03));
export const nota = (L, v = .16, pas = .1) => A && L.forEach((n, i) => { const t = A.currentTime + i * pas; to(440 * 2 ** ((n - 9) / 12), v, .55, 'triangle', t); to(880 * 2 ** ((n - 9) / 12), v * .3, .35, 'sine', t); });
export const picaMans = (n = 26, d = 1.5) => { if (A) for (let i = 0; i < n; i++) buf('bandpass', 1100 + Math.random() * 1300, 1.6, .05 + Math.random() * .07, .045, A.currentTime + .15 + Math.random() * d); };
