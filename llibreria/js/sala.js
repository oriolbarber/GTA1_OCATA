// La llibreria amb la llum ja calculada (dia + llums de sostre + llum principal). L'única ombra en directe és la de la pila, les mans i els llibres.
import * as THREE from 'three';
import { fesLocal, MIDA, CART } from './llibreria.js'; import { CAPES, METRES } from './obra.js'; import { U } from './mon.js';
const img = u => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(Error('No s\'ha pogut carregar ' + u)); i.src = u; });
const NOMS = ['a_', 'n_'].flatMap(k => CAPES.map(c => k + c)).concat(['llum-dia', 'llum-llums', 'llum-clau', 'fora-dia']);
const TIT = '"Avenir Next Condensed","Barlow Condensed","Arial Narrow",sans-serif', SER = 'Georgia,"Times New Roman",serif';
export function fesCartells() { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); const en = (k, f) => { const [a, b, x, y] = CART[k]; g.save(); g.translate(a * 1024, (1 - y) * 1024); const w = (x - a) * 1024, h = (y - b) * 1024; g.beginPath(); g.rect(0, 0, w, h); g.clip(); f(w, h); g.restore(); }, om = (q, x, y, w, h) => { g.fillStyle = q; g.fillRect(x, y, w, h); }, tx = (t, x, y, f, q, al = 'center') => { g.font = f; g.fillStyle = q; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(t, x, y); };
  en('rotol', (w, h) => { om('#1f3a33', 0, 0, w, h); g.strokeStyle = '#d9b36a'; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28); tx('QuatreCincU', w / 2, h / 2 + 6, `700 118px ${SER}`, '#ecd6a4'); });
  ['NOVETATS', 'NOVEL·LA', 'POESIA', 'VIATGES', 'INFANTIL'].forEach((t, i) => en('s' + i, (w, h) => { om('#f1e6cc', 0, 0, w, h); g.strokeStyle = '#7d5230'; g.lineWidth = 4; g.strokeRect(5, 5, w - 10, h - 10); tx(t, w / 2, h / 2 + 2, `700 40px ${TIT}`, '#3a2a1c'); }));
  en('poster', (w, h) => { om('#e9dcc0', 0, 0, w, h); om('#2f6f8f', 24, 200, w - 48, 130); g.fillStyle = '#d5552f'; g.beginPath(); g.arc(w / 2, 180, 62, PI, 0); g.fill(); g.fillStyle = '#f4ecd8'; g.beginPath(); g.moveTo(170, 250); g.lineTo(170, 120); g.lineTo(230, 250); g.fill(); om('#3a2a1c', 120, 256, 110, 10); tx('LLEGIR', w / 2, 60, `800 64px ${TIT}`, '#1f3a4a'); tx('davant del mar', w / 2, 372, `italic 34px ${SER}`, '#1f3a4a'); });
  en('poster2', (w, h) => { om('#8f2f27', 0, 0, w, h); for (let i = 0; i < 7; i++) { g.save(); g.translate(w / 2 + (i % 2 ? 7 : -8), 330 - i * 34); om(['#e8d9b5', '#d9a441', '#2f5d50', '#efe9dc', '#4f86a6', '#d06b3a', '#e8d9b5'][i], -80 + i * 5, 0, 160 - i * 10, 28); g.restore(); } tx('TOTA PILA', w / 2, 60, `800 52px ${TIT}`, '#efe0b8'); });
  en('capsa', (w, h) => { om('#b98a56', 0, 0, w, h); tx('LLIBRES', w / 2, 84, `800 74px ${TIT}`, '#3a2718'); tx('No fer-ne piles', w / 2, 156, `600 36px ${TIT}`, '#3a2718'); });
  en('pissarra', (w, h) => { om('#6b4426', 0, 0, w, h); om('#20302a', 14, 14, w - 28, h - 28); ['Aquesta setmana', 'Contes a les 18 h', 'Club de lectura', 'Cinema al costat'].forEach((t, i) => tx(t, w / 2, 70 + i * 90, `${i ? 500 : 700} ${i ? 38 : 42}px ${SER}`, i ? '#e9e4d6' : '#ecc978')); });
  return c; }
const { PI } = Math;
export class Sala {
  async carrega(prog) { let n = 0; const r = await Promise.all(NOMS.map(k => img('tex/' + k + '.jpg').then(i => (prog?.(++n / NOMS.length), i)))); this.im = Object.fromEntries(NOMS.map((k, i) => [k, r[i]])); this.son = await (await fetch('sondes.json')).json(); this.son.d = Uint8Array.from(atob(this.son.b64), c => c.charCodeAt(0)); return this; }
  munta(renderer, baixa) {
    const im = this.im, an = Math.min(baixa ? 4 : 8, renderer.capabilities.getMaxAnisotropy()); this.g = new THREE.Group();
    const capes = p => { const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }), d = new Uint8Array(N * N * 4 * CAPES.length); CAPES.forEach((k, i) => { g.drawImage(im[p + k], 0, 0, N, N); d.set(g.getImageData(0, 0, N, N).data, i * N * N * 4); }); const t = new THREE.DataArrayTexture(d, N, N, CAPES.length); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = an; t.needsUpdate = true; return t; };
    const tex = (i, o = {}) => { const t = new THREE.Texture(i); Object.assign(t, { needsUpdate: true, anisotropy: an }, o); return t; }, pla = { generateMipmaps: false, minFilter: THREE.LinearFilter };
    const O = fesLocal(); O.atles(this.son.W); const G = new THREE.BufferGeometry(), at = (k, a, n) => G.setAttribute(k, new THREE.BufferAttribute(a, n)); at('position', new Float32Array(O.P), 3); at('normal', new Float32Array(O.N), 3); at('uv', new Float32Array(O.U), 2); at('lm', new Float32Array(O.L), 2); at('tint', new Float32Array(O.T), 3); at('mat', new Float32Array(O.M), 4); G.setIndex(new THREE.BufferAttribute(new Uint32Array(O.I), 1));
    this.cub = new THREE.WebGLCubeRenderTarget(baixa ? 128 : 256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    this.uEsp = { value: 0 }; this.uCub = { value: null }; this.uPeu = { value: new THREE.Vector4(0, 0, .15, .11) }; this.uAlt = { value: 0 };
    const CE = this.CE = new THREE.Vector3(2.2, 1.25, 1.95), v3 = v => `vec3(${v.map(x => x.toFixed(3)).join()})`;
    this.mat = new THREE.ShaderMaterial({ lights: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), receiveShadow: { value: true }, uA: { value: capes('a_') }, uN: { value: capes('n_') }, uD0: { value: tex(im['llum-dia'], pla) }, uL0: { value: tex(im['llum-llums'], pla) }, uT0: { value: tex(im['llum-clau'], pla) }, uC: { value: tex(fesCartells()) }, uSor: U.uSor, uCub: this.uCub, uEsp: this.uEsp, uLod: { value: baixa ? 5.5 : 6.5 }, uPeu: this.uPeu, uAlt: this.uAlt },
      vertexShader: `attribute vec2 lm; attribute vec3 tint; attribute vec4 mat; varying vec3 vP, vN, vT; varying vec2 vU, vL; varying vec4 vM;
      #include <common>
      #include <shadowmap_pars_vertex>
      void main(){ vP = position; vN = normal; vU = uv; vL = lm; vT = tint; vM = mat; vec3 transformedNormal = normalMatrix * normal; vec4 worldPosition = vec4(position, 1.);
      #include <shadowmap_vertex>
      gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,
      fragmentShader: /* glsl */`precision highp sampler2DArray; uniform sampler2DArray uA, uN; uniform sampler2D uD0, uL0, uT0, uC, uSor; uniform samplerCube uCub; uniform float uEsp, uLod, uAlt; uniform vec4 uPeu; varying vec3 vP, vN, vT; varying vec2 vU, vL; varying vec4 vM;
      #include <common>
      #include <packing>
      #include <bsdfs>
      #include <lights_pars_begin>
      #include <shadowmap_pars_fragment>
      #include <shadowmask_pars_fragment>
      vec3 li(vec3 c){ return pow(max(c, 0.), vec3(2.2)); } float aa(float d, float w){ return smoothstep(-w, w, d); }
      vec3 refl(vec3 p, vec3 r, float ro){ if (uEsp < .5) return vec3(0.); vec3 a = (vec3(0.) - p) / r, b = (${v3([MIDA.X, MIDA.Y, MIDA.Z])} - p) / r, m = max(a, b); float t = min(m.x, min(m.y, m.z)); vec3 q = p + r * max(t, .02) - ${v3(CE.toArray())}; return textureLod(uCub, vec3(-q.x, q.yz), ro * uLod).rgb; }
      float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
      void main(){ vec3 N = normalize(vN); float cap = floor(vM.x + .5), k = floor(vM.w + .5), ro = vM.y, e = vM.z; const float ME[6] = float[6](${METRES.map(v => v.toFixed(2)).join()}); int ic = int(cap); vec3 al; vec2 u = vU;
        if (k == 2.) al = li(texture2D(uC, vU).rgb); else if (k == 11. || k == 12.) { al = li(vT); al = mix(vec3(dot(al, vec3(.3, .6, .1))), al, .78) * .85; } else { u = vU / ME[ic]; al = li(texture(uA, vec3(u, cap)).rgb) * li(vT);
          vec3 n = texture(uN, vec3(u, cap)).rgb * 2. - 1.; vec3 dx = dFdx(vP), dy = dFdy(vP); vec2 ux = dFdx(vU), uy = dFdy(vU); vec3 a = cross(dy, N), b = cross(N, dx), T = a * ux.x + b * uy.x, B = a * ux.y + b * uy.y; float inv = 1. / sqrt(max(max(dot(T, T), dot(B, B)), 1e-16)); N = normalize(N + (T * n.x + B * n.y) * inv * (cap == 0. ? .07 : .7) * step(e, .8)); }
        if (k == 11.) { float h = hs(vT.xy * 37. + floor(vP.xx * 23.)), h2 = hs(vT.yz * 91. + h); vec3 or = mix(li(vec3(.86, .68, .36)), h2 > .5 ? vec3(.8) : vec3(.05), step(.55, h)); float w = fwidth(vU.y) + .002, x = abs(vU.x - .5) * 2.; float ln = 0.; ln += aa(.006 - abs(vU.y - .90), w) + aa(.006 - abs(vU.y - .10 - .06 * h2), w); if (h2 > .35) ln += aa(.012 - abs(vU.y - .84), w);
          float ti = step(.30, vU.y) * step(vU.y, .52 + .22 * h) * smoothstep(.62, .5, x) * step(.25, fract(vU.y * (46. + 30. * h2) + sin(vU.y * 130. + h * 40.) * .4)); ti *= smoothstep(.30, .05, w * 20.) * .8 + .2; al = mix(al, or, clamp(ln * .8 + ti * .75, 0., 1.)); if (h > .78) al = mix(al, li(vec3(.92, .88, .78)), aa(.10 - abs(vU.y - .62), w) * .9); al *= mix(1., .55, smoothstep(.55, 1., x)); ro = mix(.35, .75, h2); }
        if (k == 12.) { vec2 q = vU - .5; float w = fwidth(vU.y) + .003, h = hs(vT.xy * 71.); vec3 c2 = li(vec3(.95, .90, .78)); al = mix(al, c2, aa(.17 - length((q - vec2(0., .02)) * vec2(1., 1.35)), w)); al = mix(al, c2, aa(.022 - abs(q.y - .36), w) * aa(.32 - abs(q.x), w)); al = mix(al, c2, aa(.012 - abs(q.y + .38), w) * aa(.2 - abs(q.x), w)); al = mix(al, li(vT) * .6, aa(.09 - length((q - vec2(.03 - h * .06, .02)) * vec2(1., 1.35)), w)); ro = .35; }
        if (k == 3.) { vec2 q = vU / .2, id = floor(q), f = fract(q) - .5; float w = max(fwidth(q.x), fwidth(q.y)) * .8 + .003; vec2 a = abs(f); vec3 cr = li(vec3(.80, .74, .63)), bl = li(vec3(.36, .44, .42)), ve = li(vec3(.60, .38, .29)), gr = li(vec3(.62, .59, .52)); float far = smoothstep(.25, .9, w * 2.2), ros = max(a.x, a.y), rom = a.x + a.y; vec3 c = cr; c = mix(c, bl, aa(.42 - rom, w)); c = mix(c, cr, aa(.36 - rom, w)); c = mix(c, ve, aa(.27 - rom, w)); c = mix(c, cr, aa(.13 - length(f), w)); c = mix(c, bl, aa(.06 - length(f), w)); vec2 cc = .5 - a; c = mix(c, gr, aa(.26 - length(cc), w)); c = mix(c, bl, aa(.18 - length(cc), w)); c = mix(c, cr, aa(.12 - length(cc), w)); c = mix(c, (cr * .52 + bl * .24 + ve * .12 + gr * .12), far);
          float j = max(aa(a.x - .492, w), aa(a.y - .492, w)), h = hs(id); c *= .86 + .2 * h; c *= mix(1., .5, j * (1. - far)); float br = texture(uA, vec3(vP.xz * .31, 4.)).r; al = c * (.72 + .5 * br); ro = mix(ro + (br - .5) * .35, .85, j); }
        vec3 d = texture2D(uD0, vL).rgb, l = texture2D(uL0, vL).rgb, t = texture2D(uT0, vL).rgb; vec3 V = normalize(cameraPosition - vP); if (dot(vN, V) < 0. && k != 1.) N = -N; float om = mix(.12, 1., getShadowMask());
        float oc0 = 1.; if (vN.y > .9 && vP.y < .02) { vec2 q = max(abs(vP.xz - uPeu.xy) - uPeu.zw, 0.); oc0 = 1. - .72 * exp(-length(q) / (.035 + min(uAlt, 1.) * .16)) * smoothstep(0., .12, uAlt + .04); }
        vec3 E = (d * d * 4. + l * l * 4.) * oc0 + t * t * 4. * om; float nv = max(dot(N, V), 0.), met = step(.3, e); vec3 F0 = met > .5 ? al * e : vec3(e), F = F0 + (max(vec3(1. - ro), F0) - F0) * pow(1. - nv, 5.); vec3 R = refl(vP, reflect(-V, N), ro); float oc = mix(.3, 1., smoothstep(.0, .14, dot(E, vec3(.33)))) * oc0;
        vec3 c = al * E * (1. - met * .8) + R * F * oc * (met > .5 ? 1. : 1. - ro * .75); if (k == 1.) c = li(vT) * 5.; gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }); this.mat.side = THREE.DoubleSide;
    const M = this.sala = new THREE.Mesh(G, this.mat); M.receiveShadow = true; M.matrixAutoUpdate = false; M.frustumCulled = false; this.g.add(M);
    // el carrer, darrere de l'aparador
    const fd = tex(im['fora-dia'], { wrapS: THREE.MirroredRepeatWrapping }); this.fora = new THREE.Mesh(new THREE.PlaneGeometry(16, 3.5), new THREE.ShaderMaterial({ uniforms: { t: { value: fd } }, vertexShader: 'varying vec2 v; void main(){ v = vec2(uv.x * 2., uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform sampler2D t; varying vec2 v;
      #include <common>
      void main(){ gl_FragColor = vec4(pow(texture2D(t, v).rgb, vec3(2.2)) * 2.2, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); this.fora.position.set(-2.6, 1.55, 2.2); this.fora.rotation.y = PI / 2; this.g.add(this.fora); return this;
  }
  reflexos(renderer, esc, amaga = []) { const c = new THREE.CubeCamera(.05, 40, this.cub); c.position.copy(this.CE); esc.add(c); this.uEsp.value = 0; const v = amaga.map(o => o.visible); amaga.forEach(o => o.visible = false); const t = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; c.update(renderer, esc); renderer.toneMapping = t; amaga.forEach((o, i) => o.visible = v[i]); esc.remove(c); this.uCub.value = this.cub.texture; this.uEsp.value = 1; const p = new THREE.PMREMGenerator(renderer), e = p.fromCubemap(this.cub.texture).texture; p.dispose(); return e; }
  sonda(x, y, z, AC) { const S = this.son, f = (v, a, d, n) => Math.max(0, Math.min(n - 1.001, (v - a) / d)), i = f(x, S.x, S.dx, S.nx), j = f(y, S.y, S.dy, S.ny), k = f(z, S.z, S.dz, S.nz), i0 = i | 0, j0 = j | 0, k0 = k | 0, D = S.d; for (let q = 0; q < 6; q++) { const o3 = [0, 0, 0]; for (let n = 0; n < 8; n++) { const p = ((k0 + (n >> 2)) * S.ny + j0 + (n >> 1 & 1)) * S.nx + i0 + (n & 1), w = (n & 1 ? i - i0 : 1 - i + i0) * (n & 2 ? j - j0 : 1 - j + j0) * (n & 4 ? k - k0 : 1 - k + k0), o = (p * 6 + q) * 9; for (let u = 0; u < 9; u++) { const v = D[o + u] / 255; o3[u % 3] += w * v * v * 4; } } AC[q].set(...o3); } }
}
