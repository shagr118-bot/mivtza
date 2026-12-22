// Real-looking surfaces, made in code: every kind (brick, wood, snow…) is a small tileable picture of colour + bumps,
// laid on the world by position, so any wall, road or table gets it without needing texture coordinates.
import * as THREE from 'three';

const N = 256; // pixels of one tile
let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const hash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
// value noise that repeats every `per` cells
function noise(u, v, per, s = 0) {
  const x = u * per, y = v * per, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), w = k => ((k % per) + per) % per;
  const a = hash(w(x0), w(y0), s), b = hash(w(x0 + 1), w(y0), s), c = hash(w(x0), w(y0 + 1), s), d = hash(w(x0 + 1), w(y0 + 1), s);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
const fbm = (u, v, per, oct = 4, s = 0) => { let a = 0.5, t = 0, n = 0; for (let i = 0; i < oct; i++) { t += a * noise(u, v, per << i, s + i); n += a; a *= 0.5; } return t / n; };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const edge = (f, w) => smooth(0, w, Math.min(f, 1 - f)); // 0 at a joint, 1 inside

// each kind: size of the tile in metres, roughness, bump strength, and px(u,v) → [height 0..1, brightness, warmth, roughness change]
const KINDS = {
  plaster: { size: 2.4, rough: 0.92, bump: 0.5, px: (u, v) => { const h = fbm(u, v, 16, 4, 1), m = fbm(u, v, 3, 3, 5); return [h, 0.95 + (m - 0.5) * 0.12 + (h - 0.5) * 0.05, 0, 0]; } },
  paint: { size: 3, rough: 0.8, bump: 0.12, px: (u, v) => { const h = fbm(u, v, 48, 2, 1), m = fbm(u, v, 3, 3, 9); return [h, 0.98 + (m - 0.5) * 0.05, 0, 0]; } },
  brick: { size: 1.6, rough: 0.9, bump: 1.5, px: (u, v) => { const R = 12, r = Math.floor(v * R), C = 4, cu = u * C + (r % 2) * 0.5, c = Math.floor(cu) % C, e = Math.min(edge(cu - Math.floor(cu), 0.05), edge(v * R - r, 0.14)), g = fbm(u, v, 24, 3, 2), k = hash(c, r, 3); return [e * (0.8 + g * 0.25), e > 0.5 ? 0.8 + k * 0.3 + (g - 0.5) * 0.18 : 1.12, e > 0.5 ? (hash(c, r, 8) - 0.5) * 0.12 : -0.1, 0]; } },
  stone: { size: 2.4, rough: 0.9, bump: 1.6, px: (u, v) => { const R = 6, r = Math.floor(v * R), C = [3, 4, 3, 5, 4, 3][r % 6], cu = u * C + hash(r, 0, 4) * C, c = Math.floor(cu) % C, e = Math.min(edge(cu - Math.floor(cu), 0.035), edge(v * R - r, 0.07)), g = fbm(u, v, 12, 4, 6), k = hash(c, r, 5); return [e * (0.6 + g * 0.6), e > 0.4 ? 0.86 + k * 0.16 + (g - 0.5) * 0.22 : 0.72, (k - 0.5) * 0.08, 0]; } },
  siding: { size: 1.6, rough: 0.8, bump: 1.6, px: (u, v) => { const R = 8, r = Math.floor(v * R), f = v * R - r, g = noise(u, v, 4, r) * 0.5 + fbm(u, v * 1, 32, 2, 4) * 0.5; return [f < 0.1 ? 0.1 : 1 - f * 0.65, (f < 0.1 ? 0.76 : 0.97) + (g - 0.5) * 0.08, 0, 0]; } },
  wood: { size: 1.2, rough: 0.55, bump: 0.35, px: (u, v) => { const w = fbm(u, v, 2, 3, 3) * 1.6, g = 0.5 + 0.5 * Math.sin((u * 6 + w) * Math.PI * 2), f = noise(u * 1, v, 64, 7) * 0.5 + noise(u, v * 0.125, 64, 9) * 0.5; return [g * 0.4 + f * 0.6, 0.86 + g * 0.13 + (f - 0.5) * 0.18, (g - 0.5) * 0.06, (1 - g) * 0.08]; } },
  planks: { size: 2.4, rough: 0.42, bump: 0.7, px: (u, v) => { const C = 12, c = Math.floor(u * C), fu = u * C - c, off = hash(c, 0, 2), L = 2, lv = v * L + off, l = Math.floor(lv) % L, e = Math.min(edge(fu, 0.035), edge(lv - Math.floor(lv), 0.006)), k = hash(c, l, 6), w = fbm(u, v, 4, 3, c), g = 0.5 + 0.5 * Math.sin((fu * 2.2 + w * 3 + k * 9) * Math.PI), f = noise(u, v, 128, 3); return [e * (0.85 + g * 0.08), (0.86 + k * 0.22 + (g - 0.5) * 0.1 + (f - 0.5) * 0.08) * (0.55 + 0.45 * e), (k - 0.5) * 0.09, (1 - e) * 0.4 + g * 0.06]; } },
  tiles: { size: 2, rough: 0.2, bump: 0.8, px: (u, v) => { const C = 4, a = Math.floor(u * C), b = Math.floor(v * C), e = Math.min(edge(u * C - a, 0.02), edge(v * C - b, 0.02)), k = hash(a, b, 4), m = fbm(u, v, 5, 4, 2); return [e, (e > 0.5 ? 0.95 + k * 0.05 + (m - 0.5) * 0.08 : 0.74), (a + b) % 2 ? 0.02 : -0.02, e > 0.5 ? 0 : 0.6]; } },
  wetiles: { size: 1, rough: 0.16, bump: 0.8, px: (u, v) => { const C = 5, a = Math.floor(u * C), b = Math.floor(v * C), e = Math.min(edge(u * C - a, 0.035), edge(v * C - b, 0.035)), k = hash(a, b, 4); return [e, e > 0.5 ? 0.94 + k * 0.08 : 1.06, 0, e > 0.5 ? 0 : 0.6]; } },
  snow: { size: 7, rough: 0.82, bump: 2.6, px: (u, v) => { const h = fbm(u, v, 5, 5, 3), f = fbm(u, v, 64, 2, 8); return [h * 0.85 + f * 0.1, 0.96 + (h - 0.5) * 0.12 + (f - 0.5) * 0.05, -(h < 0.45 ? 0.02 : 0), f > 0.72 ? -0.45 : 0]; } },
  asphalt: { size: 3, rough: 0.88, bump: 0.6, px: (u, v) => { const f = hash(Math.floor(u * N), Math.floor(v * N), 2), g = fbm(u, v, 48, 2, 3), m = fbm(u, v, 3, 4, 6), wet = smooth(0.56, 0.7, m); return [g * 0.7 + f * 0.3, 0.86 + (f - 0.5) * 0.22 + (g - 0.5) * 0.2 - wet * 0.2, 0, -wet * 0.5]; } },
  pavers: { size: 2.4, rough: 0.82, bump: 1.1, px: (u, v) => { const R = 6, r = Math.floor(v * R), C = 4, cu = u * C + (r % 2) * 0.5, c = Math.floor(cu) % C, e = Math.min(edge(cu - Math.floor(cu), 0.035), edge(v * R - r, 0.05)), k = hash(c, r, 9), g = fbm(u, v, 40, 3, 4), sn = smooth(0.5, 0.66, fbm(u, v, 4, 4, 12)); return [e * 0.7 + g * 0.2 + sn * 0.25, (e > 0.5 ? 0.82 + k * 0.17 + (g - 0.5) * 0.12 : 0.62) * (1 - sn) + sn * 1.22, sn * -0.03 + (k - 0.5) * 0.05, 0]; } },
  roof: { size: 1.8, rough: 0.75, bump: 2.2, px: (u, v) => { const R = 6, r = Math.floor(v * R), f = v * R - r, C = 8, cu = u * C + (r % 2) * 0.5, c = Math.floor(cu) % C, fu = cu - Math.floor(cu), k = hash(c, r, 3), arc = Math.sqrt(Math.max(0, 1 - (fu * 2 - 1) ** 2)), g = fbm(u, v, 32, 2, 3); return [f * 0.7 + arc * 0.35, (0.78 + k * 0.26 + (g - 0.5) * 0.14) * (0.62 + 0.38 * smooth(0, 0.16, f)) * (0.8 + 0.2 * arc), (k - 0.5) * 0.1, 0]; } },
  fabric: { size: 0.5, rough: 0.96, bump: 0.8, px: (u, v) => { const a = Math.sin(u * 64 * Math.PI), b = Math.sin(v * 64 * Math.PI), m = fbm(u, v, 6, 3, 2); return [0.5 + 0.25 * a * (b > 0 ? 1 : -1) + 0.25 * b, 0.95 + a * b * 0.04 + (m - 0.5) * 0.1, 0, 0]; } },
  carpet: { size: 0.9, rough: 1, bump: 1.4, px: (u, v) => { const f = noise(u, v, 96, 3), g = noise(u, v, 48, 8), m = fbm(u, v, 4, 3, 5); return [f * 0.6 + g * 0.4, 0.9 + (f - 0.5) * 0.24 + (m - 0.5) * 0.12, 0, 0]; } },
  leaves: { size: 1.1, rough: 0.9, bump: 2, px: (u, v) => { const f = fbm(u, v, 24, 3, 4), g = fbm(u, v, 6, 3, 7); return [f, 0.72 + f * 0.36 + (g - 0.5) * 0.24, (g - 0.5) * 0.1, 0]; } },
  bark: { size: 0.7, rough: 0.95, bump: 2, px: (u, v) => { const g = 0.5 + 0.5 * Math.sin((u * 10 + fbm(u, v, 4, 3, 3) * 2) * Math.PI * 2), f = fbm(u, v, 32, 2, 4); return [g * 0.7 + f * 0.3, 0.7 + g * 0.3 + (f - 0.5) * 0.2, 0, 0]; } },
  ice: { size: 9, rough: 0.1, bump: 0.25, px: (u, v) => { const h = fbm(u, v, 5, 4, 2), c = Math.abs(fbm(u, v, 6, 3, 9) - 0.5), l = 1 - smooth(0, 0.012, c), s = smooth(0.62, 0.8, fbm(u, v, 9, 4, 5)); return [h * 0.6 - l * 0.4, 0.94 + (h - 0.5) * 0.16 + l * 0.12 + s * 0.12, -0.03, s * 0.5 + l * 0.2]; } },
};
const texs = {};
export function detail(kind) {
  if (texs[kind]) return texs[kind]; const K = KINDS[kind], H = new Float32Array(N * N), D = new Uint8Array(N * N * 4), M = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, [h, b, w, r] = K.px(x / N, y / N); H[i] = h; const q = i * 4, f = k => clamp(k * 0.75) * 255; D[q] = f(b * (1 + w)); D[q + 1] = f(b); D[q + 2] = f(b * (1 - w)); D[q + 3] = 255; M[q + 2] = clamp(0.5 + r * 0.5) * 255; M[q + 3] = 255; }
  const s = K.bump * (N / 256) * 2.2; // slope of the bumps
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = H[y * N + (x + 1) % N] - H[y * N + (x + N - 1) % N], b = H[((y + 1) % N) * N + x] - H[((y + N - 1) % N) * N + x], q = (y * N + x) * 4; M[q] = clamp(0.5 - a * s * 0.25) * 255; M[q + 1] = clamp(0.5 - b * s * 0.25) * 255; }
  const mk = d => { const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };
  return (texs[kind] = { d: mk(D), n: mk(M) });
}
// adds the surface to a standard material. `local` uses the object's own position (for things that move), `swap` turns the pattern a quarter
export function applySurf(m, kind, { size, local = false, swap = false, bump = 1 } = {}) {
  const K = KINDS[kind], t = detail(kind), sc = 1 / (size || K.size); m.roughness = K.rough; m.userData.surf = kind;
  m.onBeforeCompile = sh => {
    sh.uniforms.sD = { value: t.d }; sh.uniforms.sN = { value: t.n };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSp; varying vec3 vSn;').replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 q = vec4(transformed, 1.0); vec3 sn = objectNormal;
      #ifdef USE_INSTANCING
        q = instanceMatrix * q; sn = mat3(instanceMatrix) * sn;
      #endif
      ${local ? 'vSp = q.xyz; vSn = sn;' : 'vSp = (modelMatrix * q).xyz; vSn = mat3(modelMatrix) * sn;'} }`);
    const uv = swap ? '.yx' : '';
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSp; varying vec3 vSn; uniform sampler2D sD; uniform sampler2D sN; vec2 sUv; vec3 sM; vec3 sT; vec3 sB;')
      .replace('#include <map_fragment>', `#include <map_fragment>
      { vec3 a = abs(vSn); if (a.y >= a.x && a.y >= a.z) { sUv = vSp.xz; sT = vec3(1.,0.,0.); sB = vec3(0.,0.,1.); } else if (a.x > a.z) { sUv = vSp.zy; sT = vec3(0.,0.,1.); sB = vec3(0.,1.,0.); } else { sUv = vSp.xy; sT = vec3(1.,0.,0.); sB = vec3(0.,1.,0.); }
        sUv = sUv${uv} * ${sc.toFixed(5)}; sM = texture2D(sN, sUv).xyz; diffuseColor.rgb *= texture2D(sD, sUv).rgb * 1.3334; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (sM.z - 0.5) * 2.0, 0.05, 1.0);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec2 k = (sM.xy - 0.5) * ${(2 * bump).toFixed(3)}; vec3 wn = (sT * k${swap ? '.y' : '.x'} + sB * k${swap ? '.x' : '.y'}); normal = normalize(normal + ${local ? 'normalMatrix2(wn)' : '(viewMatrix * vec4(wn, 0.0)).xyz'}); }`);
    if (local) { sh.vertexShader = sh.vertexShader.replace('varying vec3 vSn;', 'varying vec3 vSn; varying mat3 vNm;').replace('{ vec4 q = vec4(transformed', 'vNm = normalMatrix; { vec4 q = vec4(transformed'); sh.fragmentShader = sh.fragmentShader.replace('varying vec3 vSn;', 'varying vec3 vSn; varying mat3 vNm;\n#define normalMatrix2(x) (vNm * (x))\n'); }
  };
  m.customProgramCacheKey = () => `surf-${sc.toFixed(5)}-${local}-${swap}-${bump}`; return m;
}
