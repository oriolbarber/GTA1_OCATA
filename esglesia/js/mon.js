// Llum per a la gent i les coses que es mouen: surt de les sondes calculades dins del local (sala.js).
import * as THREE from 'three';
export const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export const U = { uT: { value: 0 }, uSor: { value: null }, uCub: { value: null } };
const ch = THREE.ShaderChunk;
ch.aomap_fragment = `#ifdef INT
	{ vec3 nw = inverseTransformDirection( normal, viewMatrix ), q = nw * nw; vec3 am = ( nw.x > 0. ? uAC[0] : uAC[1] ) * q.x + ( nw.y > 0. ? uAC[2] : uAC[3] ) * q.y + ( nw.z > 0. ? uAC[4] : uAC[5] ) * q.z;
	const vec3 LU = vec3( .3, .59, .11 ); vec3 kd = vec3( dot( uAC[0] - uAC[1], LU ), dot( uAC[2] - uAC[3], LU ), dot( uAC[4] - uAC[5], LU ) ); float ks = dot( uAC[0] + uAC[1] + uAC[2] + uAC[3] + uAC[4] + uAC[5], LU ) / 6. + 1e-4; kd = kd / ks * .5 + vec3( 0., .25, 0. ); kd /= max( 1., length( kd ) );
	reflectedLight.indirectDiffuse += diffuseColor.rgb * am * max( .25, .94 + .46 * dot( nw, kd ) );
	vec3 vv = normalize( vViewPosition ), r = inverseTransformDirection( reflect( -vv, normal ), viewMatrix ), k = r * r; vec3 ar = ( r.x > 0. ? uAC[0] : uAC[1] ) * k.x + ( r.y > 0. ? uAC[2] : uAC[3] ) * k.y + ( r.z > 0. ? uAC[4] : uAC[5] ) * k.z; 
#ifdef CABELL
 float fr = .05;
#elif defined( PELL )
 float fr = .03 + .12 * pow( 1. - saturate( dot( vv, normal ) ), 5. );
#else
 float fr = .035 + .4 * pow( 1. - saturate( dot( vv, normal ) ), 5. );
#endif
 float li = 1. - roughnessFactor; reflectedLight.indirectSpecular += ar * fr * ( .25 + li * 1.6 ); }
#else
` + ch.aomap_fragment + '\n#endif';
// To de la imatge quan es pinta directament a la pantalla (sense la passada final)
export const TO = `
vec3 agx2(vec3 c){ const mat3 A = mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104); c = A * c; c = clamp((log2(max(c, 1e-7)) + 12.47393) / 16.5, 0., 1.); vec3 x2 = c * c, x4 = x2 * x2; return 15.5 * x4 * x2 - 40.14 * x4 * c + 31.96 * x4 - 6.868 * x2 * c + .4298 * x2 + .1191 * c - .00232; }
vec3 toFi(vec3 c){ const mat3 B = mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116); c = clamp(agx2(c), 0., 1.); float l = pow(dot(c, vec3(.2126, .7152, .0722)), 1.26); c = pow(max(c, 0.), vec3(1.26)); c = mix(vec3(l), c, 1.42); return clamp(B * c, 0., 1.); }`;
ch.tonemapping_pars_fragment = ch.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', TO + '\nvec3 CustomToneMapping( vec3 color ) { return toFi( color * toneMappingExposure ); }');
export function material(m, o = {}) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uniforms || {});
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n#define INT 1\nuniform vec3 uAC[6]; uniform sampler2D uSor;\n' + (o.pars || ''));
    const f = (k, t) => { if (t) s.fragmentShader = s.fragmentShader.replace(`#include <${k}>`, `#include <${k}>\n${t}`); };
    f('map_fragment', o.map); f('roughnessmap_fragment', o.rough); f('metalnessmap_fragment', o.metal); f('emissivemap_fragment', o.emissive); f('normal_fragment_begin', o.normal);
    if (o.vPars) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + o.vPars);
    if (o.vNormal) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + o.vNormal);
    if (o.vMain) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + o.vMain);
  };
  m.customProgramCacheKey = () => (o.clau || '') + Object.keys(o).join(); return m;
}
export function soroll() { const N = 128, d = new Uint8Array(N * N * 4); let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let c = 0; c < 3; c++) { const t = new Float32Array(N * N); let a = 1, S = 0; for (const n of [4, 8, 16, 32]) { const v = Array.from({ length: n * n }, r); S += a; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * n, w = y / N * n, i = u | 0, j = w | 0; let f = u - i, g = w - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); t[y * N + x] += a * ((v[j * n + i] * (1 - f) + v[j * n + (i + 1) % n] * f) * (1 - g) + (v[(j + 1) % n * n + i] * (1 - f) + v[(j + 1) % n * n + (i + 1) % n] * f) * g); } a *= .55; } for (let i = 0; i < N * N; i++) d[i * 4 + c] = t[i] / S * 255; } for (let i = 3; i < d.length; i += 4) d[i] = 255; const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }

export const textura = async (u, o = {}) => { const r = await fetch(u); if (!r.ok) throw new Error(u); const t = new THREE.Texture(await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); t.flipY = false; Object.assign(t, o); t.needsUpdate = true; return t; };
