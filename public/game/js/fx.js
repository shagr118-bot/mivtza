// The finishing of the picture: soft contact shadows, glow, film colours. Drops to a lighter picture by itself on a slow computer.
import * as THREE from 'three';

const VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const sm = (fs, u, o = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, toneMapped: false, ...o });
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad);

export function makeFx(renderer, scene, camera, { paint = false } = {}) {
  const HF = THREE.HalfFloatType; let main = null, ao = null, ao2 = null, mips = [], W = 0, H = 0, level = 3;
  const aoM = sm(`varying vec2 vUv; uniform sampler2D tD; uniform mat4 iP; uniform vec2 px; uniform float sc;
    vec3 P(vec2 u) { float d = texture2D(tD, u).x; vec4 c = iP * vec4(vec3(u, d) * 2.0 - 1.0, 1.0); return c.xyz / c.w; }
    float h(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
    void main() { float d0 = texture2D(tD, vUv).x; if (d0 >= 1.0) { gl_FragColor = vec4(1.0, 0.0, 0.0, 1.0); return; }
      vec3 p = P(vUv), r = P(vUv + vec2(px.x, 0.)) - p, l = p - P(vUv - vec2(px.x, 0.)), u = P(vUv + vec2(0., px.y)) - p, b = p - P(vUv - vec2(0., px.y));
      vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(u.z) < abs(b.z) ? u : b));
      float R = 0.55, a = h(gl_FragCoord.xy) * 6.2831, o = 0.0, rs = clamp(R * sc / -p.z, 4.0 * px.y, 0.22);
      for (int i = 0; i < 12; i++) { float t = (float(i) + 0.5) / 12.0, an = a + float(i) * 2.39996; vec2 q = vUv + vec2(cos(an) * px.x / px.y, sin(an)) * rs * t; vec3 v = P(q) - p; float dd = dot(v, v), nd = dot(v, n) / sqrt(dd + 1e-5); o += max(0.0, nd - 0.12) * smoothstep(R * R * 2.2, 0.0, dd); }
      gl_FragColor = vec4(clamp(1.0 - o / 12.0 * 2.3, 0.0, 1.0), -p.z / 200.0, 0.0, 1.0); }`, { tD: null, iP: new THREE.Matrix4(), px: new THREE.Vector2(), sc: 1 });
  const blM = sm(`varying vec2 vUv; uniform sampler2D tA; uniform vec2 dir; void main() { vec2 c = texture2D(tA, vUv).xy; float s = c.x, w = 1.0; for (int i = -3; i <= 3; i++) { if (i == 0) continue; vec2 q = texture2D(tA, vUv + dir * float(i)).xy; float k = exp(-abs(q.y - c.y) * 200.0 * 2.5) * (1.0 - abs(float(i)) * 0.18); s += q.x * k; w += k; } gl_FragColor = vec4(s / w, c.y, 0.0, 1.0); }`, { tA: null, dir: new THREE.Vector2() });
  const dnM = sm(`varying vec2 vUv; uniform sampler2D tA; uniform vec2 px; uniform float th; void main() { vec3 s = vec3(0.0); for (int i = 0; i < 4; i++) { vec2 o = vec2(i % 2 == 0 ? -1.0 : 1.0, i < 2 ? -1.0 : 1.0); vec3 c = min(texture2D(tA, vUv + o * px).rgb, vec3(6.0)); if (th > 0.0) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(th, th * 1.7, l); } s += c; } gl_FragColor = vec4(s * 0.25, 1.0); }`, { tA: null, px: new THREE.Vector2(), th: 0 });
  const upM = sm(`varying vec2 vUv; uniform sampler2D tA; uniform vec2 px; void main() { vec3 s = texture2D(tA, vUv).rgb * 4.0; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) { if (x == 0 && y == 0) continue; s += texture2D(tA, vUv + vec2(float(x), float(y)) * px).rgb * (x == 0 || y == 0 ? 2.0 : 1.0); } gl_FragColor = vec4(s / 16.0, 1.0); }`, { tA: null, px: new THREE.Vector2() }, { blending: THREE.AdditiveBlending, transparent: true });
  const outM = sm(`varying vec2 vUv; uniform sampler2D tC, tA, tB; uniform float ex, useA, bl, t; uniform vec3 aoC;
    vec3 aces(vec3 c) { c *= ex / 0.6; const mat3 A = mat3(0.59719,0.07600,0.02840,0.35458,0.90834,0.13383,0.04823,0.01566,0.83777), B = mat3(1.60475,-0.10208,-0.00327,-0.53108,1.10813,-0.07276,-0.07367,-0.00605,1.07602); c = A * c; vec3 a = c * (c + 0.0245786) - 0.000090537, b = c * (0.983729 * c + 0.4329510) + 0.238081; return clamp(B * (a / b), 0.0, 1.0); }
    void main() { vec3 c = texture2D(tC, vUv).rgb; if (useA > 0.5) { float a = texture2D(tA, vUv).x; c *= mix(aoC, vec3(1.0), a); } c += texture2D(tB, vUv).rgb * bl; c = aces(c);
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, 1.13); c = mix(c, c * c * (3.0 - 2.0 * c), 0.22); // a little more colour and contrast
      vec2 q = vUv - 0.5; c *= 1.0 - dot(q, q) * 0.32; c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
      c += (fract(sin(dot(gl_FragCoord.xy + t, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0; gl_FragColor = vec4(c, 1.0); }`, { tC: null, tA: null, tB: null, ex: 1, useA: 1, bl: 0.5, t: 0, aoC: new THREE.Color(0.2, 0.17, 0.24) });
  // the look of a painted picture book: strokes instead of fine detail, soft dark lines, paper grain
  let pre = null; const paintM = paint && sm(`varying vec2 vUv; uniform sampler2D tA; uniform vec2 px; uniform float r;
    float n2(vec2 p) { return fract(sin(dot(floor(p), vec2(127.1, 311.7))) * 43758.5453); } float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(n2(i), n2(i + vec2(1, 0)), f.x), mix(n2(i + vec2(0, 1)), n2(i + vec2(1, 1)), f.x), f.y); }
    void main() { vec2 w = (vec2(vn(vUv / px / 26.0), vn(vUv / px / 26.0 + 40.0)) - 0.5) * px * 5.0; vec2 uv = vUv + w; vec3 best = vec3(0.0); float mv = 1e9;
      for (int q = 0; q < 4; q++) { vec2 s = vec2(q == 0 || q == 2 ? -1.0 : 1.0, q < 2 ? -1.0 : 1.0); vec3 m = vec3(0.0), m2 = vec3(0.0); for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) { vec3 c = texture2D(tA, uv + vec2(float(i), float(j)) * s * px * r).rgb; m += c; m2 += c * c; } m /= 16.0; m2 = abs(m2 / 16.0 - m * m); float v = m2.r + m2.g + m2.b; if (v < mv) { mv = v; best = m; } }
      vec3 a = texture2D(tA, uv + vec2(px.x, 0.0) * r * 1.3).rgb, b = texture2D(tA, uv - vec2(px.x, 0.0) * r * 1.3).rgb, c = texture2D(tA, uv + vec2(0.0, px.y) * r * 1.3).rgb, d = texture2D(tA, uv - vec2(0.0, px.y) * r * 1.3).rgb; float e = length(a - b) + length(c - d);
      vec3 o = best * (1.0 - smoothstep(0.22, 0.95, e) * 0.5 * vec3(0.75, 0.9, 1.0)); float g = vn(vUv / px / 2.2) * 0.5 + vn(vUv / px / 5.0) * 0.5, wash = vn(vUv * vec2(5.0, 3.2)) * 0.6 + vn(vUv * vec2(13.0, 9.0)) * 0.4; o *= 0.955 + g * 0.09; o = mix(o, o * o * (3.0 - 2.0 * o), 0.25); o += (wash - 0.5) * 0.05;
      gl_FragColor = vec4(o, 1.0); }`, { tA: null, px: new THREE.Vector2(), r: 1.4 });
  const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: HF, depthBuffer: false, ...o });
  const pass = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(qs, qc); };
  function size() {
    const s = renderer.getDrawingBufferSize(new THREE.Vector2()); if (main && s.x === W && s.y === H) return; W = s.x; H = s.y; free(); 
    main = rt(W, H, { depthBuffer: true, samples: level >= 3 ? 4 : 2 }); main.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
    ao = rt(W / 2, H / 2); ao2 = rt(W / 2, H / 2); mips = []; for (let k = 0, w = W / 2, h = H / 2; k < 5; k++, w /= 2, h /= 2) mips.push(rt(w, h));
  }
  function free() { for (const t of [main, ao, ao2, pre, ...mips]) if (t) { t.depthTexture && t.depthTexture.dispose(); t.dispose(); } main = ao = ao2 = pre = null; mips = []; }
  function render() {
    if (level <= 1 && !paint) { renderer.setRenderTarget(null); renderer.render(scene, camera); return; }
    size(); const auto = renderer.shadowMap.autoUpdate; renderer.setRenderTarget(main); renderer.render(scene, camera); fx.info = { calls: renderer.info.render.calls, tris: renderer.info.render.triangles };
    renderer.shadowMap.autoUpdate = false;
    aoM.uniforms.tD.value = main.depthTexture; aoM.uniforms.iP.value.copy(camera.projectionMatrixInverse); aoM.uniforms.px.value.set(2 / W, 2 / H); aoM.uniforms.sc.value = camera.projectionMatrix.elements[5] * 0.5; pass(aoM, ao);
    blM.uniforms.tA.value = ao.texture; blM.uniforms.dir.value.set(2 / W, 0); pass(blM, ao2); blM.uniforms.tA.value = ao2.texture; blM.uniforms.dir.value.set(0, 2 / H); pass(blM, ao);
    let src = main.texture, w = W, h = H; mips.forEach((m, i) => { dnM.uniforms.tA.value = src; dnM.uniforms.px.value.set(0.5 / w, 0.5 / h); dnM.uniforms.th.value = i ? 0 : 1.05; pass(dnM, m); src = m.texture; w = m.width; h = m.height; });
    const ac = renderer.autoClear; renderer.autoClear = false; for (let i = mips.length - 1; i > 0; i--) { upM.uniforms.tA.value = mips[i].texture; upM.uniforms.px.value.set(1 / mips[i].width, 1 / mips[i].height); pass(upM, mips[i - 1]); } renderer.autoClear = ac;
    outM.uniforms.tC.value = main.texture; outM.uniforms.tA.value = ao.texture; outM.uniforms.tB.value = mips[0].texture; outM.uniforms.ex.value = renderer.toneMappingExposure; outM.uniforms.t.value = performance.now() % 1000; outM.uniforms.bl.value = 0.16; if (paint) { if (!pre) pre = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false }); pass(outM, pre); paintM.uniforms.tA.value = pre.texture; paintM.uniforms.px.value.set(1 / W, 1 / H); paintM.uniforms.r.value = Math.max(0.8, H / 760); pass(paintM, null); } else pass(outM, null);
    renderer.shadowMap.autoUpdate = auto;
  }
  const fx = { render, info: null, get level() { return level; }, setLevel(l) { level = l; free(); W = 0; } };
  return fx;
}

// the sky: gradient, soft clouds and a sun; follows the camera
export function makeSky(scene) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color('#5f9ddb') }, b: { value: new THREE.Color('#e6eef5') }, cl: { value: new THREE.Color('#ffffff') }, t: { value: 0 }, st: { value: 0 }, cv: { value: 1 }, sun: { value: new THREE.Vector3(-0.5, 0.34, -0.8).normalize() }, sk: { value: 1 } },
    vertexShader: 'varying vec3 d; void main() { d = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 d; uniform vec3 a, b, cl, sun; uniform float t, st, sk, cv; float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main() { vec3 v = normalize(d); float y = max(v.y, 0.0); vec3 c = mix(b, a, pow(y, 0.55)); vec2 q = v.xz / (y + 0.18) * 1.3 + t * 0.006; float f = n(q) * 0.5 + n(q * 2.1) * 0.25 + n(q * 4.3) * 0.13 + n(q * 8.7) * 0.07; float k = smoothstep(0.46, 0.72, f) * smoothstep(0.0, 0.16, y); c = mix(c, cl * (0.86 + 0.3 * f), k * 0.85 * cv);
        float s = max(dot(v, sun), 0.0); c += vec3(1.0, 0.82, 0.55) * (pow(s, 24.0) * 0.25 + pow(s, 900.0) * 3.0) * sk; if (st > 0.0) { vec2 g = floor(v.xz / (y + 0.3) * 90.0); c += step(0.992, h(g)) * st * (1.0 - k); } gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), m); s.frustumCulled = false; s.renderOrder = -10; scene.add(s); return s;
}
// light coming from all around: a bright snowy sky, warm ground, a few big soft windows
export function makeEnv(renderer) {
  const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 d; void main() { float y = normalize(d).y; vec3 c = y > 0.0 ? mix(vec3(0.95, 0.93, 0.9), vec3(0.5, 0.68, 1.0), pow(y, 0.6)) : mix(vec3(0.8, 0.74, 0.68), vec3(0.42, 0.34, 0.28), pow(-y, 0.5)); gl_FragColor = vec4(c, 1.0); }' })));
  for (const [x, y, z, w, h, k] of [[9, 9, 8, 7, 7, 9], [-12, 7, 3, 5, 6, 4], [2, 6, -13, 10, 3, 2.5]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k * 0.95, k * 0.86), side: THREE.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); s.add(p); }
  const t = pm.fromScene(s, 0.03).texture; pm.dispose(); return t;
}
