// Characters: toy-style chibi figures built from simple shapes, with a painted face and a small rig
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../lib/RoundedBoxGeometry.js';

const gm = new THREE.DataTexture(new Uint8Array([120, 190, 255]), 3, 1, THREE.RedFormat);
gm.minFilter = gm.magFilter = THREE.NearestFilter; gm.needsUpdate = true;
const gmF = new THREE.DataTexture(new Uint8Array([205, 235, 255]), 3, 1, THREE.RedFormat);
gmF.minFilter = gmF.magFilter = THREE.NearestFilter; gmF.needsUpdate = true;
export const toonGrad = gm;
const matCache = new Map();
// soft, warm, natural look: lit materials (no cartoon bands), colours a little calmer and warmer
const WARM = new THREE.Color('#f3e4cc');
export function soften(col) { const c = new THREE.Color(col), h = {}; c.getHSL(h); c.setHSL(h.h, h.s * 0.8, h.l); return c.lerp(WARM, 0.07); }
export function mat(o = {}) {
  const { gradientMap, ...rest } = o; if (rest.color !== undefined && !rest.map) rest.color = soften(rest.color);
  const m = new THREE.MeshLambertMaterial(rest); if (rest.map && !rest.transparent) { m.emissiveMap = rest.map; m.emissive = new THREE.Color('#ffffff'); m.emissiveIntensity = 0.18; } return m;
}
export function T(c, o) {
  if (!o) { if (!matCache.has(c)) matCache.set(c, mat({ color: c })); return matCache.get(c); }
  return mat({ color: c, ...o });
}
export function mesh(geo, mat, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false;
  if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz;
  if (o.s) m.scale.set(...o.s);
  if (o.noline) m.userData.outlineParameters = { visible: false };
  if (o.p) o.p.add(m); return m;
}
export const rbox = (w, h, d, c, x, y, z, o = {}) => mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * 0.18), typeof c === 'string' ? T(c) : c, x, y, z, o);

// ---------- painted faces ----------
const faceCache = new Map();
function faceTex(kind, closed) {
  const key = kind + (closed ? '-c' : '');
  if (faceCache.has(key)) return faceCache.get(key);
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#fde3d3'; x.fillRect(0, 0, 1024, 512);
  const girl = kind === 'girl' || kind === 'ima', adult = kind === 'ima' || kind === 'abba', baby = kind === 'baby';
  const abba = kind === 'abba', cx = 256, ey = adult ? 250 : 262, dx = adult ? 64 : 74, er = abba ? 0.72 : adult ? 0.8 : 1;
  for (const s of [-1, 1]) {
    if (abba) break;
    const g = x.createRadialGradient(cx + s * 118, ey + 62, 4, cx + s * 118, ey + 62, 52);
    g.addColorStop(0, 'rgba(247,150,150,.5)'); g.addColorStop(1, 'rgba(247,150,150,0)'); x.fillStyle = g; x.fillRect(cx + s * 118 - 60, ey, 120, 130);
  }
  for (const s of [-1, 1]) {
    const ex = cx + s * dx;
    if (closed) {
      x.strokeStyle = '#2a1810'; x.lineWidth = 7; x.lineCap = 'round';
      x.beginPath(); x.arc(ex, ey - 4, 26 * er, Math.PI * 0.15, Math.PI * 0.85); x.stroke();
    } else {
      x.fillStyle = '#fff'; x.beginPath(); x.ellipse(ex, ey, 34 * er, 42 * er, 0, 0, 7); x.fill();
      const ig = x.createLinearGradient(0, ey - 40, 0, ey + 40); ig.addColorStop(0, '#3a2418'); ig.addColorStop(1, '#8a5a3a');
      x.fillStyle = ig; x.beginPath(); x.ellipse(ex, ey + 4 * er, 29 * er, 37 * er, 0, 0, 7); x.fill();
      x.fillStyle = '#24140c'; x.beginPath(); x.ellipse(ex, ey + 6 * er, 15 * er, 19 * er, 0, 0, 7); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.ellipse(ex - 9 * er, ey - 13 * er, 11 * er, 13 * er, 0, 0, 7); x.fill();
      x.beginPath(); x.arc(ex + 11 * er, ey + 17 * er, 5 * er, 0, 7); x.fill();
      x.strokeStyle = '#2a1810'; x.lineWidth = 7; x.lineCap = 'round';
      x.beginPath(); x.ellipse(ex, ey + 2, 33 * er, 41 * er, 0, Math.PI * 1.08, Math.PI * 1.92); x.stroke();
      if (girl) { x.lineWidth = 5; x.beginPath(); x.moveTo(ex + s * 30 * er, ey - 24 * er); x.lineTo(ex + s * 44 * er, ey - 32 * er); x.moveTo(ex + s * 33 * er, ey - 12 * er); x.lineTo(ex + s * 47 * er, ey - 16 * er); x.stroke(); }
    }
    if (!baby) { x.strokeStyle = girl ? '#7a5236' : '#5a3a28'; x.lineWidth = abba ? 11 : 8; x.lineCap = 'round'; x.beginPath(); x.arc(ex, ey - 28, 40 * er, Math.PI * 1.3, Math.PI * 1.7); x.stroke(); }
  }
  x.strokeStyle = '#d99a86'; x.lineWidth = 5; x.beginPath(); x.arc(cx, ey + 40, 8, Math.PI * 0.15, Math.PI * 0.85); x.stroke();
  if (abba) { x.fillStyle = '#b5443e'; x.beginPath(); x.moveTo(cx - 16, ey + 60); x.quadraticCurveTo(cx, ey + 78, cx + 16, ey + 60); x.quadraticCurveTo(cx, ey + 66, cx - 16, ey + 60); x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; faceCache.set(key, t); return t; }
  x.fillStyle = '#b5443e'; x.beginPath(); x.moveTo(cx - 22, ey + 70); x.quadraticCurveTo(cx, ey + 100, cx + 22, ey + 70); x.quadraticCurveTo(cx, ey + 80, cx - 22, ey + 70); x.fill();
  x.fillStyle = '#f08a8a'; x.beginPath(); x.ellipse(cx, ey + 84, 9, 5, 0, 0, 7); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  faceCache.set(key, t); return t;
}

// ---------- outfits for the player (the wardrobe) ----------
export const OUTFITS = {
  boy: [
    { id: 'weekday', name: 'בגדי יום חול', top: '#cfe3f7', bottom: '#2c3550', shoe: '#1d1d22', collar: '#ffffff' },
    { id: 'shabbos', name: 'בגדי שבת', top: '#ffffff', bottom: '#1d1d22', shoe: '#111116', vest: '#1d1d22', collar: '#ffffff' },
    { id: 'sweater', name: 'סוודר', top: '#3f7d62', bottom: '#4a4f5a', shoe: '#3b2b25', collar: '#ffffff' },
    { id: 'check', name: 'חולצה משובצת', top: '#c9573f', bottom: '#2c3550', shoe: '#3b2b25', collar: '#f4e9dc' },
    { id: 'uniform', name: 'מדי צבאות ה׳', top: '#4a7fc8', bottom: '#4a7fc8', shoe: '#7c5337', uniform: true },
  ],
  girl: [
    { id: 'school', name: 'בגדי בית ספר', top: '#dcecff', bottom: '#2c3550', legs: '#2c3550', shoe: '#1d1d22', collar: '#ffffff', band: '#2f5a9e' },
    { id: 'shabbos', name: 'בגדי שבת', top: '#ffffff', bottom: '#6b1f3b', legs: '#efe9df', shoe: '#1d1d22', collar: '#ffffff', band: '#6b1f3b' },
    { id: 'sweater', name: 'סוודר', top: '#8a6cc0', bottom: '#5a5f6a', legs: '#3a3f4a', shoe: '#3b2b25', collar: '#ffffff', band: '#8a6cc0' },
    { id: 'dress', name: 'שמלה כחולה', top: '#3f6aa0', bottom: '#3f6aa0', legs: '#2c3550', shoe: '#1d1d22', collar: '#ffffff', band: '#ffffff' },
    { id: 'uniform', name: 'מדי צבאות ה׳', top: '#4a7fc8', bottom: '#4a7fc8', legs: '#24467f', shoe: '#7c5337', uniform: true },
  ],
};
export const COATS = { boy: [['#2f4d7a', 'כחול'], ['#4a4f5a', 'אפור'], ['#3f6b4a', 'ירוק']], girl: [['#7a2f4d', 'בורדו'], ['#2f4d7a', 'כחול'], ['#6a4c9c', 'סגול']] };
export const outfitOf = (kind, id) => { const L = OUTFITS[kind === 'girl' ? 'girl' : 'boy']; return L.find(o => o.id === id) || L[0]; };

// a payah: a thin curl spiralling down
class Helix extends THREE.Curve { getPoint(t, v = new THREE.Vector3()) { const a = t * Math.PI * 2 * 1.75; return v.set(Math.cos(a) * 0.028 * (0.6 + t * 0.6), -t * 0.3, Math.sin(a) * 0.028 * (0.6 + t * 0.6)); } }
const peyahGeo = new THREE.TubeGeometry(new Helix(), 48, 0.024, 8, false);

// ---------- a rigged character ----------
// kind: 'boy' | 'girl' (soldiers), 'ima', 'abba', 'meir', 'baby'
export class Char {
  constructor(kind, opt = {}) {
    this.kind = kind; this.root = new THREE.Group(); this.t = Math.random() * 10; this.blinkT = 2 + Math.random() * 3;
    this.speed = 0; this.pose = null; this.poseT = 0; this.squash = 0; this.heading = 0;
    const isAdult = kind === 'ima' || kind === 'abba', small = kind === 'meir', baby = kind === 'baby';
    const S = baby ? 0.62 : small ? 0.78 : 1;
    this.body = new THREE.Group(); this.root.add(this.body); this.body.scale.setScalar(S);
    const p = this.body;
    const SK = '#fde3d3';
    let top, bottom, shoe, hair;
    let OF = null;
    if (kind === 'boy' || kind === 'girl') { OF = outfitOf(kind, opt.outfit); this.outfit = OF.id; top = OF.top; bottom = OF.bottom; shoe = OF.shoe; hair = kind === 'girl' ? '#a06c45' : '#6b4630'; }
    const uni = !!(OF && OF.uniform);
    if (kind === 'ima') { top = '#8fb8de'; bottom = '#34507a'; shoe = '#3b2b35'; hair = '#5b3f2a'; }
    if (kind === 'abba') { top = '#ffffff'; bottom = '#22252d'; shoe = '#1d1d22'; hair = '#5a3a28'; }
    if (kind === 'meir') { top = '#9fd0f5'; bottom = '#2c3550'; shoe = '#2c3550'; hair = '#d9a35a'; }
    if (kind === 'baby') { top = '#ffe39a'; bottom = '#ffe39a'; shoe = '#ffe39a'; hair = '#e7b77a'; }
    const legLen = isAdult ? 0.62 : 0.3, hipY = legLen + (isAdult ? 0.2 : 0.27);
    this.hipY = hipY;
    // legs (pivot at hip)
    this.legs = [];
    for (const s of [-1, 1]) {
      const leg = new THREE.Group(); leg.position.set(s * 0.14, hipY, 0); p.add(leg); this.legs.push(leg);
      const skirtLong = kind === 'ima';
      if (!skirtLong) {
        if (kind === 'girl') mesh(new THREE.CapsuleGeometry(0.075, legLen * 0.55, 4, 10), T(OF.legs), 0, -legLen * 0.45, 0, { p: leg }); // tights
        else mesh(new THREE.CapsuleGeometry(isAdult ? 0.12 : 0.11, legLen * 0.75, 4, 12), T(bottom), 0, -legLen * 0.45, 0, { p: leg });
      }
      rbox(0.24, 0.26, 0.36, shoe, 0, -hipY + 0.13, 0.04, { p: leg });
    }
    // torso / skirt
    let prof;
    if (kind === 'girl') prof = [[0, .7], [.27, .7], [.30, .98], [.27, 1.08], [0, 1.1]];
    else if (kind === 'ima') prof = [[0, .2], [.45, .2], [.37, .6], [.29, .98], [0, 1.0]];
    else if (kind === 'abba') prof = [[0, .76], [.29, .76], [.3, .95], [.32, 1.4], [.28, 1.56], [0, 1.58]];
    else if (kind === 'baby') prof = [[0, .3], [.34, .32], [.36, .6], [.3, .95], [.25, 1.06], [0, 1.08]];
    else prof = [[0, .56], [.27, .56], [.28, .72], [.30, .98], [.27, 1.08], [0, 1.1]];
    const torsoTop = kind === 'ima' ? 1.58 : prof[prof.length - 1][1];
    this.torsoTop = torsoTop;
    const torsoMat = kind === 'ima' ? T(bottom) : T(top);
    mesh(new THREE.LatheGeometry(prof.map(([a, b]) => new THREE.Vector2(a, b)), 36), torsoMat, 0, 0, 0, { p });
    if (kind === 'girl') { // long skirt
      mesh(new THREE.LatheGeometry([[0, .32], [.38, .32], [.33, .5], [.28, .72], [0, .76]].map(([a, b]) => new THREE.Vector2(a, b)), 36), T(bottom), 0, 0, 0, { p });
    }
    if (OF && !uni) { // collar, buttons
      for (const sd of [-1, 1]) mesh(new THREE.BoxGeometry(0.15, 0.03, 0.1), T(OF.collar), sd * 0.08, 1.07, 0.2, { p, ry: sd * 0.5, rx: 0.3 });
      if (kind === 'boy' && OF.id !== 'sweater') for (const y of [0.8, 0.9, 1.0]) mesh(new THREE.SphereGeometry(0.018, 8, 6), T('#dfe6ee'), 0, y, 0.29, { p });
      if (OF.vest) mesh(new THREE.LatheGeometry([[0, .56], [.3, .56], [.31, .74], [.33, .98], [.29, 1.07], [.1, 1.1]].map(([a, b]) => new THREE.Vector2(a, b)), 32, 0.45, Math.PI * 2 - 0.9), T(OF.vest, { side: THREE.DoubleSide }), 0, 0, 0, { p });
      if (kind === 'boy') for (const sd of [-1, 1]) for (const k of [0, 1]) mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 6), T('#ffffff'), sd * (0.24 + k * 0.035), 0.46, 0.1, { p }); // tzitzis
    }
    if (kind === 'ima') { // blouse over skirt
      mesh(new THREE.LatheGeometry([[0, .9], [.31, .92], [.33, 1.32], [.28, 1.54], [0, 1.58]].map(([a, b]) => new THREE.Vector2(a, b)), 36), T(top), 0, 0, 0, { p });
      mesh(new THREE.TorusGeometry(0.3, 0.03, 8, 32), T('#f6efe2'), 0, 0.98, 0, { p, rx: Math.PI / 2 });
      mesh(new THREE.CylinderGeometry(0.31, 0.4, 0.62, 24, 1, true, -0.75, 1.5), T('#fbf4e6', { side: THREE.DoubleSide }), 0, 0.64, 0.02, { p }); // apron
      rbox(0.16, 0.12, 0.03, '#e05a4f', 0.08, 0.66, 0.38, { p, rx: -0.12 });
    }
    const beltY = kind === 'abba' ? 0.98 : kind === 'ima' ? 1.0 : 0.74;
    if (uni) {
      mesh(new THREE.TorusGeometry(0.282, 0.035, 8, 32), T('#2f5a9e'), 0, beltY, 0, { p, rx: Math.PI / 2 });
      rbox(0.12, 0.1, 0.06, '#24467f', 0, beltY, 0.28, { p });
      for (const y of [0.84, 0.94, 1.03]) mesh(new THREE.SphereGeometry(0.028, 8, 6), T('#f0b941'), 0, y, 0.285, { p });
      for (const s of [-1, 1]) { mesh(new THREE.SphereGeometry(0.12, 16, 10), T('#f0b941'), s * 0.27, 1.07, 0, { p, s: [1, .38, 1.05] }); }
    }
    if (kind === 'abba') {
      mesh(new THREE.LatheGeometry([[0, .66], [.33, .66], [.34, .95], [.35, 1.38], [.3, 1.56], [.12, 1.6]].map(([a, b]) => new THREE.Vector2(a, b)), 36, 0.5, Math.PI * 2 - 1.0), T('#22252d', { side: THREE.DoubleSide }), 0, 0, 0, { p });
      for (const s of [-1, 1]) for (const k of [0, 1, 2]) mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.34, 5), T('#ffffff'), s * (0.3 + k * 0.025), 0.56, 0.06, { p });
      for (const y of [1.05, 1.2, 1.35]) mesh(new THREE.SphereGeometry(0.02, 8, 6), T('#dddddd'), 0, y, 0.33, { p });
    }
    if (kind === 'meir') { for (const s of [-1, 1]) for (const k of [0, 1]) mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 6), T('#ffffff'), s * (0.2 + k * 0.04), 0.5, 0.18, { p }); }
    // arms (pivot at shoulder)
    this.arms = [];
    const shY = torsoTop - 0.1, shX = kind === 'abba' || kind === 'ima' ? 0.33 : 0.31, armLen = isAdult ? 0.44 : 0.26;
    for (const s of [-1, 1]) {
      const a = new THREE.Group(); a.position.set(s * shX, shY, 0); a.rotation.z = s * 0.25; p.add(a); this.arms.push(a);
      mesh(new THREE.CapsuleGeometry(0.08, armLen, 4, 10), T(top), 0, -armLen / 2 - 0.07, 0, { p: a });
      mesh(new THREE.SphereGeometry(0.085, 14, 10), T(SK), 0, -armLen - 0.16, 0, { p: a });
      a.userData.hand = new THREE.Object3D(); a.userData.hand.position.set(0, -armLen - 0.16, 0.05); a.add(a.userData.hand);
    }
    mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.1, 16), T(SK), 0, torsoTop + 0.02, 0, { p });
    // head
    const head = new THREE.Group(); head.position.y = torsoTop + 0.4; p.add(head); this.head = head;
    const fk = kind === 'boy' || kind === 'meir' ? 'boy' : kind;
    this.faceOpen = faceTex(fk, false); this.faceClosed = faceTex(fk, true);
    this.faceMat = T('#ffffff', { map: this.faceOpen, gradientMap: gmF });
    const hr = isAdult ? 0.42 : 0.46;
    mesh(new THREE.SphereGeometry(hr, 40, 28), this.faceMat, 0, 0, 0, { p: head, s: [1, 0.94, 0.96], recv: false });
    for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(0.09, 12, 10), T(SK), s * hr * 0.98, -0.02, 0, { p: head, s: [0.6, 1, 1] });
    if (kind !== 'ima') mesh(new THREE.SphereGeometry(hr + 0.025, 40, 24, 0, Math.PI * 2, 0, Math.PI * (baby ? 0.25 : 0.4)), T(hair), 0, 0.02, -0.02, { p: head, rx: -0.08, recv: false });
    if (kind === 'girl') {
      mesh(new THREE.SphereGeometry(0.47, 32, 20, Math.PI * 0.15, Math.PI * 0.7, Math.PI * 0.18, Math.PI * 0.2), T(hair), 0, 0.02, 0, { p: head, ry: Math.PI });
      for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) mesh(new THREE.SphereGeometry(0.085 - i * 0.006, 12, 8), T(hair), s * 0.42, -0.22 - i * 0.14, -0.06, { p: head }); mesh(new THREE.SphereGeometry(0.05, 8, 6), T('#d8473e'), s * 0.42, -0.73, -0.06, { p: head }); }
      if (!uni) mesh(new THREE.TorusGeometry(0.495, 0.035, 8, 40, Math.PI), T(OF.band), 0, 0.0, -0.02, { p: head, rx: -0.4 }); // hairband
      if (uni) { const cap = new THREE.Group(); cap.position.set(0.04, 0.47, 0.03); cap.rotation.z = -0.18; cap.rotation.x = -0.1; head.add(cap);
      rbox(0.66, 0.2, 0.32, '#4a7fc8', 0, 0, 0, { p: cap }); mesh(new THREE.BoxGeometry(0.67, 0.035, 0.33), T('#f0b941'), 0, -0.085, 0, { p: cap });
      rbox(0.12, 0.14, 0.03, '#ffffff', 0.14, 0, 0.165, { p: cap }); mesh(new THREE.BoxGeometry(0.12, 0.05, 0.035), T('#d8473e'), 0.14, 0.04, 0.17, { p: cap }); }
    }
    if (kind === 'boy') {
      mesh(new THREE.SphereGeometry(0.47, 32, 20, Math.PI * 0.2, Math.PI * 0.6, Math.PI * 0.3, Math.PI * 0.12), T(hair), 0, 0, 0, { p: head, ry: Math.PI });
      if (!uni) mesh(new THREE.SphereGeometry(hr + 0.04, 28, 8, 0, Math.PI * 2, 0, Math.PI * 0.2), T('#1d1d22'), 0, 0.02, -0.03, { p: head, rx: -0.42 }); // kippah
      if (uni) { const cap = new THREE.Group(); cap.position.set(0, 0.36, 0); cap.rotation.x = -0.08; head.add(cap);
      mesh(new THREE.CylinderGeometry(0.47, 0.42, 0.2, 32), T('#4a7fc8'), 0, 0.05, 0, { p: cap }); mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.07, 32), T('#f0b941'), 0, -0.07, 0, { p: cap });
      mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 24, 1, false, -Math.PI / 2, Math.PI), T('#2b4f8c'), 0, -0.1, 0.22, { p: cap, rx: 0.18 });
      rbox(0.13, 0.15, 0.03, '#ffffff', 0, 0.04, 0.45, { p: cap }); mesh(new THREE.BoxGeometry(0.13, 0.05, 0.035), T('#d8473e'), 0, 0.09, 0.455, { p: cap }); }
    }
    if (kind === 'boy' || kind === 'meir') { // peyos: a neat curl in front of each ear
      for (const sd of [-1, 1]) mesh(peyahGeo, T(hair), sd * hr * 0.9, -0.04, 0.12, { p: head, ry: sd * 0.4 });
    }
    if (kind === 'ima') { // tichel: wrapped head scarf, knot and tails at the back
      const SC = '#a8559b', SD = '#8a3f80';
      mesh(new THREE.SphereGeometry(0.46, 40, 26, 0, Math.PI * 2, 0, Math.PI * 0.53), T(SC), 0, 0.02, -0.03, { p: head, rx: -0.45 });
      mesh(new THREE.TorusGeometry(0.41, 0.055, 10, 40), T(SD), 0, 0.2, -0.04, { p: head, rx: Math.PI / 2 - 0.45 });
      mesh(new THREE.SphereGeometry(0.13, 16, 12), T(SC), 0, -0.05, -0.43, { p: head }); mesh(new THREE.SphereGeometry(0.1, 14, 10), T(SD), 0.09, -0.02, -0.45, { p: head });
      for (const s of [-1, 1]) mesh(new THREE.CapsuleGeometry(0.06, 0.32, 4, 10), T(SC), s * 0.08, -0.32, -0.42, { p: head, rz: s * 0.15, rx: 0.2 });
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; mesh(new THREE.SphereGeometry(0.025, 6, 5), T('#f6d585'), Math.sin(a) * 0.42, 0.28 + Math.cos(a) * 0.1, Math.cos(a) * 0.4 - 0.08, { p: head }); }
    }
    if (kind === 'abba') {
      mesh(new THREE.SphereGeometry(0.3, 28, 18), T(hair), 0, -0.38, 0.12, { p: head, s: [1.1, 0.95, 0.8] });
      mesh(new THREE.SphereGeometry(0.14, 16, 12), T(hair), 0, -0.6, 0.2, { p: head, s: [1, 1.1, 0.8] });
      for (const s of [-1, 1]) { mesh(new THREE.SphereGeometry(0.12, 14, 10), T(hair), s * 0.33, -0.18, 0.06, { p: head, s: [0.6, 1.3, 0.9] }); mesh(new THREE.CapsuleGeometry(0.035, 0.1, 4, 8), T(hair), s * 0.07, -0.1, 0.4, { p: head, rz: s * 1.25 }); }
      const gl = T('#2a2a30'); for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(0.085, 0.012, 6, 20), gl, s * 0.13, 0.06, 0.395, { p: head, noline: true, ry: s * 0.25 });
      mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 6), gl, 0, 0.07, 0.42, { p: head, rz: Math.PI / 2, noline: true });
      mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.035, 40), T('#1d1d22'), 0, 0.3, 0, { p: head, rx: -0.05 });
      mesh(new THREE.LatheGeometry([[0, 0], [.36, 0], [.34, .22], [.28, .3], [.1, .27], [0, .3]].map(([a, b]) => new THREE.Vector2(a, b)), 32), T('#1d1d22'), 0, 0.31, 0, { p: head });
      mesh(new THREE.CylinderGeometry(0.362, 0.362, 0.06, 32), T('#3a3a44'), 0, 0.35, 0, { p: head });
    }
    if (kind === 'meir') mesh(new THREE.SphereGeometry(0.25, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.32), T('#1f3f78'), 0, 0.3, -0.05, { p: head, rx: -0.15 });
    if (baby) { mesh(new THREE.SphereGeometry(0.06, 10, 8), T('#7cc6ff'), 0, -0.2, 0.43, { p: head }); }
    this.height = (torsoTop + 0.85) * S;
    this.root.traverse(o => { if (o.isMesh) o.userData.char = this; });
  }
  setPose(name, dur = 1) { this.pose = name; this.poseT = 0; this.poseDur = dur; }
  bounce() { this.squash = 1; }
  // a winter coat, scarf and woolly hat over the clothes
  setCoat(on, color) {
    if (this.coatParts) { for (const [m, par] of this.coatParts) par.remove(m); this.coatParts = null; }
    this.coatOn = !!on; if (!on || !(this.kind === 'boy' || this.kind === 'girl')) return;
    const parts = this.coatParts = [], p = this.body, girl = this.kind === 'girl', add = (m, par) => { par.add(m); parts.push([m, par]); m.castShadow = true; };
    const C = T(color), dark = T(new THREE.Color(color).multiplyScalar(0.75).getStyle()), top = this.torsoTop;
    const prof = girl ? [[0, .2], [.36, .2], [.33, .5], [.31, .8], [.33, 1.0], [.29, top], [0, top + 0.02]] : [[0, .36], [.32, .36], [.31, .6], [.33, .98], [.29, top], [0, top + 0.02]];
    add(new THREE.Mesh(new THREE.LatheGeometry(prof.map(([a, b]) => new THREE.Vector2(a, b)), 36), C), p);
    for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), T('#e9dcc6')); m.position.set(0, (girl ? 0.45 : 0.5) + k * 0.15, 0.33); add(m, p); }
    { const m = new THREE.Mesh(new THREE.BoxGeometry(0.04, top - (girl ? 0.2 : 0.36), 0.02), dark); m.position.set(0, (top + (girl ? 0.2 : 0.36)) / 2, 0.325); add(m, p); }
    const scarf = T(girl ? '#f3d9e8' : '#e05a4f'); { const m = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.06, 10, 24), scarf); m.rotation.x = Math.PI / 2; m.position.y = top + 0.02; add(m, p); const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.22, 4, 8), scarf); t.position.set(0.12, top - 0.18, 0.2); t.rotation.z = 0.15; add(t, p); }
    for (const a of this.arms) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.098, 0.26, 4, 10), C); m.position.y = -0.2; add(m, a); const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 12), dark); cuff.position.y = -0.36; add(cuff, a); }
    const hatC = T(girl ? '#f3d9e8' : '#2b3240'), h = new THREE.Mesh(new THREE.SphereGeometry(0.49, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), hatC); h.position.set(0, 0.04, -0.02); h.rotation.x = -0.12; add(h, this.head);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 8, 32), girl ? T('#e8b9d2') : T('#3b4352')); rim.rotation.x = Math.PI / 2 - 0.12; rim.position.set(0, 0.17, -0.0); add(rim, this.head);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), girl ? T('#ffffff') : T('#e05a4f')); pom.position.set(0, 0.52, -0.06); add(pom, this.head);
  }
  update(dt) {
    this.t += dt;
    const sp = this.speed, b = this.body, L = this.legs, A = this.arms;
    // blink
    this.blinkT -= dt;
    if (this.blinkT < 0) { this.faceMat.map = this.faceClosed; if (this.blinkT < -0.13) { this.faceMat.map = this.faceOpen; this.blinkT = 2.5 + Math.random() * 3; } }
    if (this.kind === 'baby' && this.sleepy) this.faceMat.map = this.faceClosed;
    // walk / idle
    const w = Math.min(1, sp / 2.5), ph = this.t * 10;
    const swing = Math.sin(ph) * 0.7 * w;
    L[0].rotation.x = swing; L[1].rotation.x = -swing;
    if (this.sit) { L[0].rotation.x = L[1].rotation.x = -1.45; }
    let aL = -swing * 0.8, aR = swing * 0.8, zL = -0.25, zR = 0.25, headTilt = Math.sin(this.t * 1.3) * 0.04;
    b.position.y = Math.abs(Math.sin(ph)) * 0.06 * w + Math.sin(this.t * 2.2) * 0.008 * (1 - w);
    if (this.sit) b.position.y -= this.sitDrop || 0.42;
    // poses
    if (this.pose) {
      this.poseT += dt; const k = Math.min(1, this.poseT / 0.25) * Math.min(1, Math.max(0, (this.poseDur - this.poseT) / 0.25));
      // arms[0] is the character's right arm
      if (this.pose === 'wave') { zL = -0.25 - k * 2.3 - Math.sin(this.poseT * 14) * 0.25 * k; }
      if (this.pose === 'kiss') { aL = -k * 2.2; zL = -0.25 + k * 0.2; headTilt -= k * 0.1; }
      if (this.pose === 'cheer') { zL = -0.25 - k * 2.5; zR = 0.25 + k * 2.5; }
      if (this.pose === 'give') { aR = -k * 1.3; aL = -k * 1.3; zL = -0.1; zR = 0.1; }
      if (this.pose === 'pour') { aL = -k * 1.0 + Math.sin(this.poseT * 6) * 0.15 * k; aR = -k * 0.9; }
      if (this.poseT > this.poseDur) this.pose = null;
    }
    if (this.carry) { aR = -1.25; aL = -1.25; zL = -0.12; zR = 0.12; }
    A[0].rotation.x = aL; A[1].rotation.x = aR; A[0].rotation.z = zL; A[1].rotation.z = zR;
    this.head.rotation.z = headTilt;
    // squash & stretch
    if (this.squash > 0) { this.squash = Math.max(0, this.squash - dt * 2.2); const q = Math.sin(this.squash * Math.PI * 2) * this.squash * 0.18; b.scale.set(b.scale.x, b.scale.x * (1 + q), b.scale.x); }
    else b.scale.y = b.scale.x;
    // jump arc for cheer
    if (this.pose === 'cheer') b.position.y += Math.max(0, Math.sin(this.poseT * 7)) * 0.35;
  }
}
