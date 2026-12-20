// Real 3D models (Kenney, CC0): loaded once, recoloured in the game's toon style, then cloned or instanced.
import * as THREE from 'three';
import { GLTFLoader } from '../lib/loaders/GLTFLoader.js';
import { toonGrad } from './chars.js';

const loader = new GLTFLoader(), protos = {}, mats = new Map();
function toonOf(m) {
  const c = m.color ? m.color.clone() : new THREE.Color('#cccccc'); c.offsetHSL(0, 0.06, 0.1); // a little brighter and more cheerful
  const k = c.getHexString() + (m.transparent ? 't' : '');
  if (!mats.has(k)) mats.set(k, new THREE.MeshToonMaterial({ color: c, gradientMap: toonGrad, transparent: !!m.transparent, opacity: m.opacity ?? 1 }));
  return mats.get(k);
}
export function loadModels(list) { // list of 'dir/name'
  return Promise.all(list.map(path => protos[path] ? null : new Promise(res => loader.load(`./models/${path}.glb`, g => {
    const root = g.scene; root.updateMatrixWorld(true);
    const parts = []; root.traverse(o => { if (o.isMesh) { o.material = Array.isArray(o.material) ? o.material.map(toonOf) : toonOf(o.material); parts.push(o); } });
    const box = new THREE.Box3().setFromObject(root);
    protos[path] = { root, parts, box, size: box.getSize(new THREE.Vector3()) }; res();
  }, undefined, () => { console.warn('model missing', path); res(); }))));
}
export const has = path => !!protos[path];
export const sizeOf = path => protos[path] && protos[path].size;
// one copy, scaled so its height is h (or by s), standing on y
export function place(path, parent, x, y, z, { h, s, ry = 0, w, outline = true } = {}) {
  const p = protos[path]; if (!p) return null;
  const k = s ?? (h ? h / p.size.y : w ? w / Math.max(p.size.x, p.size.z) : 1);
  const o = p.root.clone(true); o.scale.setScalar(k); o.rotation.y = ry;
  o.position.set(x, y - p.box.min.y * k, z);
  o.traverse(m => { if (m.isMesh) { m.castShadow = true; if (!outline) m.userData.outlineParameters = { visible: false }; } });
  parent.add(o); return o;
}
// many copies at once (a shelf full of products): one InstancedMesh per part
export function instances(path, parent, list, { h, s, w } = {}) { // list: [x, y, z, ry]
  const p = protos[path]; if (!p || !list.length) return null;
  const k = s ?? (h ? h / p.size.y : w ? w / Math.max(p.size.x, p.size.z) : 1);
  const m4 = new THREE.Matrix4(), base = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), out = [];
  for (const part of p.parts) {
    const im = new THREE.InstancedMesh(part.geometry, part.material, list.length);
    list.forEach(([x, y, z, ry = 0], i) => { base.compose(new THREE.Vector3(x, y - p.box.min.y * k, z), q.setFromAxisAngle(up, ry), new THREE.Vector3(k, k, k)); m4.multiplyMatrices(base, part.matrixWorld); im.setMatrixAt(i, m4); });
    im.castShadow = true; im.userData.outlineParameters = { visible: false }; parent.add(im); out.push(im);
  }
  return out;
}
