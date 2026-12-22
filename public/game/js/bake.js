// Joining many small pieces into a few big ones, so a detailed world stays fast.
import * as THREE from 'three';

// parts: [{ geo, m4, color }] → one geometry
export function mergeGeos(parts, { uv = false, color = false } = {}) {
  let nv = 0, ni = 0; for (const p of parts) { nv += p.geo.attributes.position.count; ni += p.geo.index ? p.geo.index.count : p.geo.attributes.position.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = uv ? new Float32Array(nv * 2) : null, C = color ? new Float32Array(nv * 3) : null, I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let v = 0, i = 0; const nm = new THREE.Matrix3();
  for (const { geo, m4, color: c } of parts) {
    const p = geo.attributes.position, n = geo.attributes.normal, u = geo.attributes.uv, e = m4.elements; nm.getNormalMatrix(m4); const q = nm.elements, flip = m4.determinant() < 0;
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k), y = p.getY(k), z = p.getZ(k), a = (v + k) * 3; P[a] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[a + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[a + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      const s = n.getX(k), t = n.getY(k), w = n.getZ(k), nx = q[0] * s + q[3] * t + q[6] * w, ny = q[1] * s + q[4] * t + q[7] * w, nz = q[2] * s + q[5] * t + q[8] * w, l = 1 / (Math.hypot(nx, ny, nz) || 1); N[a] = nx * l; N[a + 1] = ny * l; N[a + 2] = nz * l;
      if (U && u) { U[(v + k) * 2] = u.getX(k); U[(v + k) * 2 + 1] = u.getY(k); } if (C) { C[a] = c.r; C[a + 1] = c.g; C[a + 2] = c.b; }
    }
    const cnt = geo.index ? geo.index.count : p.count, g = k => geo.index ? geo.index.getX(k) : k;
    for (let k = 0; k < cnt; k += 3) { I[i++] = v + g(k); I[i++] = v + g(flip ? k + 2 : k + 1); I[i++] = v + g(flip ? k + 1 : k + 2); }
    v += p.count;
  }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.BufferAttribute(N, 3)); if (U) o.setAttribute('uv', new THREE.BufferAttribute(U, 2)); if (C) o.setAttribute('color', new THREE.BufferAttribute(C, 3)); o.setIndex(new THREE.BufferAttribute(I, 1)); return o;
}
// joins every still mesh under `root` by material (and by area, so what is off screen can be skipped). Groups marked userData.live stay as they are.
export function bake(root, { chunk = 0 } = {}) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), bins = new Map(), gone = [], v = new THREE.Vector3();
  const walk = o => { if (o !== root && (o.userData.live || !o.visible)) return; if (o.isMesh && !o.isInstancedMesh && !Array.isArray(o.material) && !o.morphTargetInfluences && !o.material.transparent && o.children.length === 0) {
      const m4 = inv.clone().multiply(o.matrixWorld); v.setFromMatrixPosition(m4); const big = o.geometry.boundingSphere || (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere), r = big.radius * m4.getMaxScaleOnAxis();
      const key = `${o.material.uuid}|${o.castShadow}|${o.receiveShadow}|${chunk && r < chunk ? Math.floor(v.x / chunk) + ',' + Math.floor(v.z / chunk) : 'all'}`; if (!bins.has(key)) bins.set(key, { m: o.material, c: o.castShadow, r: o.receiveShadow, l: [] }); bins.get(key).l.push({ geo: o.geometry, m4 }); gone.push(o); return; }
    for (const c of o.children.slice()) walk(c); };
  walk(root); for (const o of gone) o.parent.remove(o);
  for (const b of bins.values()) { const me = new THREE.Mesh(mergeGeos(b.l, { uv: !!(b.m.map || b.m.emissiveMap) }), b.m); me.castShadow = b.c; me.receiveShadow = b.r; me.userData.outlineParameters = { visible: false }; me.userData.baked = true; me.matrixAutoUpdate = false; root.add(me); }
  const tidy = o => { for (const c of o.children.slice()) { if (c.userData.live) continue; tidy(c); if (c.isGroup && !c.children.length && !c.userData.keep) o.remove(c); } }; tidy(root); return root;
}
