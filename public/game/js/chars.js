// Characters: storybook figures with real joints (knees, elbows), modelled faces, hair and clothes
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../lib/RoundedBoxGeometry.js';
import { applySurf } from './surf.js';
import { mergeGeos } from './bake.js';

export const toonGrad = null;
const matCache = new Map();
const WARM = new THREE.Color('#f3e4cc');
export function soften(col) { const c = new THREE.Color(col), h = {}; c.getHSL(h); c.setHSL(h.h, h.s * 0.92, h.l); return c.lerp(WARM, 0.04); }
export function mat(o = {}) {
  const { gradientMap, surf, surfOpt, ...rest } = o; if (rest.color !== undefined && !rest.map) rest.color = soften(rest.color);
  const m = new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0, ...rest }); if (surf) applySurf(m, surf, surfOpt); return m;
}
export function T(c, o) {
  if (!o) { if (!matCache.has(c)) { const m = mat({ color: c }); m.userData.raw = c; matCache.set(c, m); } return matCache.get(c); }
  return mat({ color: c, ...o });
}
// a colour with a real surface: S('#8a5a3c', 'wood')
export function surfT(c, kind, opt) { const k = c + kind + JSON.stringify(opt || 0); if (!matCache.has(k)) { const m = mat({ color: c, surf: kind, surfOpt: opt }); m.userData.raw = c; matCache.set(k, m); } return matCache.get(k); }
export function mesh(geo, mat, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false;
  if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz;
  if (o.s) m.scale.set(...o.s);
  if (o.noline) m.userData.outlineParameters = { visible: false };
  if (o.p) o.p.add(m); return m;
}
export const rbox = (w, h, d, c, x, y, z, o = {}) => mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * 0.18), typeof c === 'string' ? T(c) : c, x, y, z, o);


// ---------- painted skin of the face (the eyes, nose, ears and brows are modelled) ----------
const SK = '#f5cdb2', faceCache = new Map();
function faceTex(kind) {
  if (faceCache.has(kind)) return faceCache.get(kind);
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); x.fillStyle = SK; x.fillRect(0, 0, 1024, 512);
  const adult = kind === 'ima' || kind === 'abba', cx = 256;
  const glow = (px, py, r, col, a) => { const g = x.createRadialGradient(px, py, 1, px, py, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); };
  for (const s of [-1, 1]) { glow(cx + s * 88, 306, 50, '236,120,104', adult ? 0.3 : 0.5); glow(cx + s * 56, 250, 46, '214,140,112', 0.22); }
  glow(cx, 292, 26, '236,130,108', 0.32); glow(cx, 372, 50, '226,150,120', 0.2);
  if (kind === 'boy' || kind === 'meir') { x.fillStyle = 'rgba(178,104,70,.34)'; for (const [a, b] of [[-62, 292], [-74, 300], [-52, 303], [60, 291], [72, 301], [50, 302], [-84, 291], [83, 292]]) { x.beginPath(); x.arc(cx + a, b, 2.1, 0, 7); x.fill(); } }
  const my = kind === 'abba' ? 338 : 340, w = adult ? 25 : 27, d = kind === 'baby' ? 7 : 14; // a gentle smile
  x.fillStyle = 'rgba(120,40,38,.9)'; x.beginPath(); x.moveTo(cx - w, my); x.quadraticCurveTo(cx, my + d * 2.1, cx + w, my); x.quadraticCurveTo(cx, my + d * 0.75, cx - w, my); x.fill();
  if (kind !== 'baby') { x.fillStyle = '#fffaf4'; x.beginPath(); x.moveTo(cx - w * 0.72, my + d * 0.42); x.quadraticCurveTo(cx, my + d * 1.25, cx + w * 0.72, my + d * 0.42); x.quadraticCurveTo(cx, my + d * 0.78, cx - w * 0.72, my + d * 0.42); x.fill(); }
  x.strokeStyle = 'rgba(198,96,84,.85)'; x.lineWidth = 3.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - w - 2, my - 1); x.quadraticCurveTo(cx, my + d * 2.3, cx + w + 2, my - 1); x.stroke();
  x.strokeStyle = 'rgba(190,110,90,.55)'; x.lineWidth = 2.5; for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * (w + 3), my, 5, s > 0 ? -0.9 : Math.PI - 0.5, s > 0 ? 0.6 : Math.PI + 0.9); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; faceCache.set(kind, t); return t;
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


// ---------- the shapes ----------
const PI = Math.PI, V2 = (a, b) => new THREE.Vector2(a, b), geoC = new Map(), G = (k, f) => { if (!geoC.has(k)) geoC.set(k, f()); return geoC.get(k); };
class Helix extends THREE.Curve { getPoint(t, v = new THREE.Vector3()) { const a = t * PI * 2 * 2.2, r = 0.021 * (0.8 + t * 0.5); return v.set(Math.cos(a) * r, -t * 0.26, Math.sin(a) * r); } }
const peyahGeo = new THREE.TubeGeometry(new Helix(), 44, 0.017, 7, false);
const ball = (seg = 14) => G('ball' + seg, () => new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)));
const cap = (th, seg = 28) => G('cap' + th + seg, () => new THREE.SphereGeometry(1, seg, 14, 0, PI * 2, 0, PI * th));
const caps = (r, l) => G(`c${r},${l}`, () => new THREE.CapsuleGeometry(r, l, 3, 10));
const box = (w, h, d, r = 0.18) => G(`b${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 1, Math.min(w, h, d) * r));
const tor = (r, t, arc = PI * 2) => G(`t${r},${t},${arc}`, () => new THREE.TorusGeometry(r, t, 6, 24, arc));
const cyl = (a, b, h) => G(`y${a},${b},${h}`, () => new THREE.CylinderGeometry(a, b, h, 18));
// a turned shape; folds > 0 makes soft pleats that open towards the hem
const lathe = (prof, { folds = 0, amp = 0, from = 0, len = PI * 2, seg = 40 } = {}) => G('l' + prof.join() + [folds, amp, from, len], () => {
  const curve = new THREE.CatmullRomCurve3(prof.map(([a, b]) => new THREE.Vector3(a, b, 0)), false, 'catmullrom', 0.3), pts = curve.getPoints(prof.length * 5).map(p => V2(Math.max(0, p.x), p.y));
  const g = new THREE.LatheGeometry(pts, folds ? folds * 6 : seg, from, len); if (folds) { const p = g.attributes.position, y1 = Math.max(...prof.map(q => q[1])), y0 = Math.min(...prof.map(q => q[1])); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + Math.cos(a * folds) * amp * Math.pow(Math.max(0, (y1 - p.getY(i)) / (y1 - y0)), 0.8); p.setX(i, x * k); p.setZ(i, z * k); } g.computeVertexNormals(); if (len > 6.2) { const n = g.attributes.normal, h = pts.length, z = folds * 6 * h; for (let i = 0; i < h; i++) { const a = [n.getX(i) + n.getX(z + i), n.getY(i) + n.getY(z + i), n.getZ(i) + n.getZ(z + i)], l = Math.hypot(...a) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); n.setXYZ(z + i, a[0] / l, a[1] / l, a[2] / l); } } } return g; });
const headGeo = adult => G('head' + adult, () => { const g = new THREE.SphereGeometry(1, 44, 32), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const lo = Math.max(0, -y), c = Math.max(0, 1 - Math.abs(y + 0.3) * 2.2) * (z > 0 ? 1 : 0.2); x *= 1 - lo * lo * (adult ? 0.24 : 0.17) + c * 0.045; z *= 1 - lo * lo * (z > 0 ? 0.08 : 0.3); if (z > 0) z *= 0.96; y *= y < 0 ? (adult ? 1.06 : 0.98) : 1; p.setXYZ(i, x, y, z); } g.computeVertexNormals(); { const n = g.attributes.normal, w = 45; for (let r = 0; r < 33; r++) { const a = r * w, b = a + 44; for (const k of ['X', 'Y', 'Z']) { const m = (n['get' + k](a) + n['get' + k](b)) / 2; n['set' + k](a, m); n['set' + k](b, m); } } } return g; });
const fedora = () => G('fedora', () => { const g = new THREE.LatheGeometry([[0.93, 0], [1.0, 0.12], [0.99, 0.35], [0.94, 0.62], [0.84, 0.8], [0.6, 0.86], [0.3, 0.84], [0, 0.83]].map(([a, b]) => V2(a, b)), 40), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = Math.max(0, (y - 0.45) / 0.41); p.setY(i, y - t * Math.max(0, 1 - Math.abs(x) * 2.6) * 0.2); p.setX(i, x * (1 - t * 0.2 * Math.max(0, z))); } g.computeVertexNormals(); return g; });
const brim = () => G('brim', () => { const g = new THREE.LatheGeometry([[0.9, 0.0], [1.2, -0.035], [1.5, 0.0], [1.64, 0.075], [1.66, 0.1], [1.63, 0.1], [1.5, 0.035], [1.2, 0.0], [0.9, 0.035]].map(([a, b]) => V2(a, b)), 48), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setY(i, p.getY(i) - (z > 0 ? z * 0.075 : -z * -0.05)); } g.computeVertexNormals(); return g; });

const M = { cloth: null }, mk = (surf, opt, o) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, ...o }); if (surf) applySurf(m, surf, opt); m.roughness = o.roughness; return m; };
function mats() { if (M.cloth) return M; M.cloth = mk('fabric', { local: true, size: 0.36, bump: 0.45 }, { roughness: 0.88 }); M.both = mk('fabric', { local: true, size: 0.36, bump: 0.45 }, { roughness: 0.88, side: THREE.DoubleSide }); M.hair = mk('bark', { local: true, size: 0.24, bump: 0.25 }, { roughness: 0.62 }); M.skin = mk(null, 0, { roughness: 0.58, emissive: '#ff7a50', emissiveIntensity: 0.035 }); M.gloss = mk(null, 0, { roughness: 0.3 }); M.eye = mk(null, 0, { roughness: 0.08 }); return M; }
const colC = new Map(), lin = (c, skin) => { const k = c + (skin ? 's' : ''); if (!colC.has(k)) colC.set(k, skin ? new THREE.Color(c) : soften(c)); return colC.get(k); };
const e = new THREE.Euler(), q = new THREE.Quaternion(), pv = new THREE.Vector3(), sv = new THREE.Vector3();
class Parts { // collects pieces per joint and material, then joins them
  constructor(pal) { this.b = new Map(); this.pal = pal || {}; }
  add(joint, m, geo, c, x = 0, y = 0, z = 0, { s = 1, rx = 0, ry = 0, rz = 0 } = {}) {
    const key = joint.uuid + m; if (!this.b.has(key)) this.b.set(key, { joint, m, l: [] });
    if (Array.isArray(s)) sv.set(...s); else sv.setScalar(s); this.b.get(key).l.push({ geo, color: lin(this.pal[c] || c, m === 'skin' || m === 'eye'), m4: new THREE.Matrix4().compose(pv.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), sv) });
  }
  done() { const out = []; for (const { joint, m, l } of this.b.values()) { const me = new THREE.Mesh(mergeGeos(l, { color: true }), mats()[m]); me.castShadow = true; me.receiveShadow = m !== 'eye'; joint.add(me); out.push([me, joint]); } this.b.clear(); return out; }
}

// ---------- a rigged character ----------
// kind: 'boy' | 'girl' (soldiers), 'ima', 'abba', 'meir', 'baby'.  opt: { outfit, pal: {colour: other colour}, apron }
export class Char {
  constructor(kind, opt = {}) {
    this.kind = kind; this.root = new THREE.Group(); this.t = Math.random() * 10; this.ph = 0; this.blinkT = 2 + Math.random() * 3; this.lookT = 2; this.look = 0; this.lookK = 0;
    this.speed = 0; this.pose = null; this.poseT = 0; this.squash = 0; this.heading = 0; this.lean = 0;
    const adult = kind === 'ima' || kind === 'abba', baby = kind === 'baby', girl = kind === 'girl', S = baby ? 0.62 : kind === 'meir' ? 0.78 : 1;
    const p = this.body = new THREE.Group(); this.root.add(p); p.scale.setScalar(S); const b = new Parts(opt.pal);
    let top, bottom, shoe, hair, OF = null;
    if (kind === 'boy' || girl) { OF = outfitOf(kind, opt.outfit); this.outfit = OF.id; top = OF.top; bottom = OF.bottom; shoe = OF.shoe; hair = opt.hair || (girl ? '#8a5530' : '#5e3b24'); }
    const uni = !!(OF && OF.uniform);
    if (kind === 'ima') { top = '#8fb8de'; bottom = '#34507a'; shoe = '#3b2b35'; hair = '#5b3f2a'; }
    if (kind === 'abba') { top = '#ffffff'; bottom = '#22252d'; shoe = '#1d1d22'; hair = '#5a3a28'; if (opt.robe) { top = opt.robe; bottom = opt.robe; shoe = '#7a5234'; } } const OLD = kind === 'abba' && opt.robe, MAN = opt.mantle || opt.robe;
    if (kind === 'meir') { top = '#7fbdea'; bottom = '#2c3550'; shoe = '#8a5a3c'; hair = '#c8924e'; }
    if (baby) { top = '#ffe39a'; bottom = '#ffe39a'; shoe = '#ffe39a'; hair = '#d9a868'; }
    const hip = this.hipY = adult ? 0.94 : baby ? 0.42 : 0.62, th = this.thigh = adult ? 0.42 : baby ? 0.14 : 0.27, sh = this.shin = hip - th - 0.1, sx = adult ? 0.12 : 0.115; this.oldHip = adult ? 0.82 : 0.57;
    const tt = this.torsoTop = adult ? 1.6 : baby ? 1.0 : 1.14;
    // ----- legs: hip → knee → foot
    this.legs = []; this.knees = [];
    for (const s of [-1, 1]) {
      const leg = new THREE.Group(), knee = new THREE.Group(); leg.position.set(s * sx, hip, 0); knee.position.y = -th; leg.add(knee); p.add(leg); this.legs.push(leg); this.knees.push(knee);
      const r = adult ? 0.105 : baby ? 0.12 : 0.092, lc = girl ? OF.legs : bottom;
      if (kind !== 'ima') { b.add(leg, 'cloth', caps(girl ? r * 0.8 : r, th - 0.04), lc, 0, -th / 2, 0); b.add(knee, 'cloth', caps(girl ? r * 0.7 : r * 0.88, sh - 0.02), lc, 0, -sh / 2, 0); if (!girl && !baby) b.add(knee, 'cloth', cyl(r * 0.98, r * 1.06, 0.06), lc, 0, -sh + 0.04, 0); }
      else b.add(knee, 'cloth', caps(0.07, sh - 0.05), '#6b5a55', 0, -sh / 2, 0);
      const f = adult ? 1.12 : 1; b.add(knee, 'gloss', box(0.155 * f, 0.045, 0.32 * f, 0.4), '#2a2320', 0, -sh - 0.078, 0.055); b.add(knee, 'gloss', ball(), shoe, 0, -sh - 0.045, 0.1, { s: [0.079 * f, 0.062, 0.115 * f] }); b.add(knee, 'gloss', ball(), shoe, 0, -sh - 0.03, -0.01, { s: [0.076 * f, 0.085, 0.095 * f] });
      if (!baby) b.add(knee, 'cloth', box(0.055, 0.012, 0.1, 0.4), kind === 'meir' ? '#ffffff' : '#111116', 0, -sh + 0.014, 0.1, { rx: 0.42 });
    }
    // ----- the trunk: everything that bends with the waist hangs on `trunk`
    const tr = this.trunk = new THREE.Group(); p.add(tr); const flat = [1, 1, adult ? 0.76 : 0.82], bodyL = (m, prof, c, o, sc = flat) => b.add(tr, m, lathe(prof, o), c, 0, 0, 0, { s: sc });
    this.stand = new THREE.Group(); this.seat = new THREE.Group(); tr.add(this.stand); p.add(this.seat); this.seat.visible = false; // a skirt has a standing and a sitting shape
    if (OLD) {
      bodyL('cloth', [[0, 0.95], [0.25, 0.96], [0.262, 1.1], [0.28, 1.32], [0.25, 1.5], [0.13, 1.6], [0, 1.62]], OLD); b.add(this.stand, 'cloth', lathe([[0, 0.1], [0.37, 0.1], [0.34, 0.4], [0.3, 0.75], [0.255, 1.0], [0, 1.01]], { folds: 13, amp: 0.05 }), OLD, 0, 0, 0, { s: [1, 1, 0.88] }); this.lap(b, OLD, 0.5, 0.6, hip, th, sh + 0.04);
      if (opt.mantle) { b.add(this.stand, 'both', lathe([[0.42, 0.3], [0.38, 0.6], [0.335, 0.95]], { from: 0.5, len: PI * 2 - 1.0 }), MAN, 0, 0, 0, { s: [1, 1, 0.88] }); bodyL('both', [[0.335, 0.94], [0.305, 1.1], [0.315, 1.34], [0.29, 1.5], [0.16, 1.62]], MAN, { from: 0.5, len: PI * 2 - 1.0 }, [1, 1, 0.86]); for (const s of [-1, 1]) { b.add(tr, 'cloth', box(0.06, 0.6, 0.025, 0.4), opt.trim || '#efe2c4', s * 0.16, 1.27, 0.225, { rz: s * 0.13, rx: -0.06 }); for (let k = 0; k < 4; k++) b.add(this.stand, 'cloth', cyl(0.007, 0.007, 0.24), '#ffffff', s * (0.2 + k * 0.014), 0.26, 0.31 - k * 0.012); } }
      b.add(tr, 'cloth', tor(0.262, 0.032), opt.sash || '#8a4a32', 0, 1.0, 0, { rx: PI / 2, s: [1, 0.82, 1.5] }); b.add(tr, 'cloth', box(0.07, 0.36, 0.025, 0.4), opt.sash || '#8a4a32', 0.09, 0.82, 0.255, { rz: 0.06, rx: -0.12 }); if (opt.patch) for (const [x, y, z, r] of [[-0.14, 1.28, 0.215, 0.2], [0.13, 1.14, 0.212, -0.25]]) b.add(tr, 'cloth', box(0.11, 0.1, 0.02, 0.2), opt.patch, x, y, z, { rz: r, ry: x * 1.6 });
    } else if (kind === 'abba') {
      bodyL('cloth', [[0, 0.86], [0.24, 0.87], [0.25, 1.0], [0.27, 1.3], [0.25, 1.5], [0.12, 1.6], [0, 1.62]], top); bodyL('cloth', [[0, 0.83], [0.245, 0.83], [0.25, 0.98], [0, 1.0]], bottom);
      bodyL('both', [[0.33, 0.6], [0.3, 0.85], [0.285, 1.02], [0.31, 1.3], [0.285, 1.5], [0.15, 1.61]], '#22252d', { from: 0.36, len: PI * 2 - 0.72 }, [1, 1, 0.84]); // the long jacket
      for (const s of [-1, 1]) { b.add(tr, 'cloth', box(0.075, 0.34, 0.02, 0.4), '#2f333d', s * 0.115, 1.38, 0.212, { rz: s * 0.24, rx: -0.12 }); b.add(tr, 'cloth', box(0.1, 0.02, 0.02, 0.4), '#3a3f4a', s * 0.2, 1.05, 0.215, { ry: s * 0.5 }); b.add(tr, 'cloth', box(0.09, 0.04, 0.05, 0.3), '#ffffff', s * 0.055, 1.59, 0.1, { rz: s * -0.45, rx: 0.3 }); for (let k = 0; k < 4; k++) b.add(tr, 'cloth', cyl(0.006, 0.006, 0.32), '#ffffff', s * (0.17 + k * 0.014), 0.74, 0.19 - k * 0.012, { rz: s * 0.05 * k }); }
      for (const y of [1.12, 1.24, 1.36, 1.48]) b.add(tr, 'gloss', ball(8), '#e6e6ea', 0, y, 0.2 - (y > 1.4 ? 0.03 : 0), { s: 0.013 }); b.add(tr, 'gloss', box(0.3, 0.045, 0.03), '#15151a', 0, 0.97, 0.182);
    } else if (kind === 'ima') {
      bodyL('cloth', [[0, 0.92], [0.255, 0.93], [0.25, 1.06], [0.27, 1.3], [0.245, 1.5], [0.11, 1.6], [0, 1.62]], top); b.add(tr, 'cloth', tor(0.115, 0.03), top, 0, 1.6, 0, { rx: PI / 2 }); b.add(tr, 'cloth', tor(0.252, 0.018), '#f6efe2', 0, 0.99, 0, { rx: PI / 2, s: [1, 0.78, 1] });
      b.add(this.stand, 'cloth', lathe([[0, 0.12], [0.41, 0.12], [0.37, 0.4], [0.31, 0.75], [0.25, 0.98], [0, 1.0]], { folds: 14, amp: 0.055 }), bottom, 0, 0, 0, { s: [1, 1, 0.86] });
      this.lap(b, bottom, 0.5, 0.52, hip, th, sh + 0.02);
      if (opt.apron !== false) { b.add(this.stand, 'both', lathe([[0.4, 0.42], [0.345, 0.7], [0.278, 0.96]], { from: -0.72, len: 1.44 }), '#fbf4e6', 0, 0, 0.005, { s: [1.02, 1, 0.9] }); b.add(this.stand, 'cloth', box(0.17, 0.13, 0.02, 0.3), '#e9a79b', 0.08, 0.72, 0.3, { rx: -0.16 }); b.add(tr, 'cloth', tor(0.262, 0.016), '#fbf4e6', 0, 0.975, 0, { rx: PI / 2, s: [1, 0.8, 1.6] }); }
      for (const y of [1.18, 1.3, 1.42]) b.add(tr, 'gloss', ball(8), '#fff6e6', 0, y, 0.206 - (y > 1.4 ? 0.012 : 0), { s: 0.014 }); b.add(tr, 'gloss', tor(0.1, 0.008), '#e8c873', 0, 1.575, 0.02, { rx: PI / 2 + 0.35 });
    } else if (baby) bodyL('cloth', [[0, 0.28], [0.25, 0.3], [0.29, 0.52], [0.25, 0.82], [0.14, 0.98], [0, 1.0]], top, 0, [1, 1, 0.92]);
    else {
      bodyL('cloth', [[0, 0.63], [0.232, 0.64], [0.243, 0.72], [0.25, 0.88], [0.225, 1.04], [0.11, 1.13], [0, 1.15]], top);
      if (!girl) bodyL('cloth', [[0, 0.5], [0.2, 0.52], [0.238, 0.6], [0.25, 0.69], [0, 0.7]], bottom);
      if (girl) { b.add(this.stand, 'cloth', lathe([[0, 0.2], [0.35, 0.2], [0.32, 0.36], [0.27, 0.56], [0.24, 0.72], [0, 0.74]], { folds: 13, amp: 0.075 }), bottom, 0, 0, 0, { s: [1, 1, 0.9] }); this.lap(b, bottom, 0.45, 0.33, hip, th, 0.17); if (!uni) b.add(tr, 'cloth', tor(0.242, 0.018), OF.band || bottom, 0, 0.72, 0, { rx: PI / 2, s: [1, 0.84, 1.2] }); }
      if (OF && !uni) {
        for (const s of [-1, 1]) b.add(tr, 'cloth', box(0.12, 0.03, 0.085, 0.4), OF.collar, s * 0.072, 1.105, 0.105, { ry: s * 0.45, rx: 0.5, rz: s * -0.25 });
        if (OF.id === 'sweater') { b.add(tr, 'cloth', tor(0.24, 0.022), top, 0, 0.6, 0, { rx: PI / 2, s: [1, 0.82, 1.4] }); for (const y of [0.8, 0.86]) b.add(tr, 'cloth', tor(0.249, 0.009), '#f4e9dc', 0, y, 0, { rx: PI / 2, s: [1, 0.83, 2] }); }
        else for (const y of [0.76, 0.86, 0.96, 1.05]) b.add(tr, 'gloss', ball(8), '#f3f3f3', 0, y, 0.205 - (y > 1 ? 0.025 : 0), { s: 0.013 });
        if (OF.id === 'check') for (const y of [0.66, 0.77, 0.88, 0.99]) b.add(tr, 'cloth', tor(0.2475 - (y > 0.95 ? 0.012 : 0), 0.006), '#f0d8c4', 0, y, 0, { rx: PI / 2, s: [1, 0.822, 2.4] });
        if (OF.vest) bodyL('both', [[0.25, 0.56], [0.262, 0.75], [0.265, 0.9], [0.238, 1.05], [0.15, 1.12]], OF.vest, { from: 0.32, len: PI * 2 - 0.64 }, [1, 1, 0.85]);
        if (!girl) for (const s of [-1, 1]) for (let k = 0; k < 4; k++) b.add(tr, 'cloth', cyl(0.005, 0.005, 0.24), '#ffffff', s * (0.19 + k * 0.012), 0.46, 0.1 - k * 0.012, { rz: s * 0.06 * k });
        if (girl && OF.id === 'shabbos') b.add(tr, 'cloth', ball(10), OF.band, 0, 1.07, 0.18, { s: [0.05, 0.03, 0.02] });
      }
      if (uni) { b.add(tr, 'gloss', tor(0.248, 0.024), '#2f5a9e', 0, 0.71, 0, { rx: PI / 2, s: [1, 0.83, 1.3] }); b.add(tr, 'gloss', box(0.09, 0.075, 0.03), '#f0b941', 0, 0.71, 0.212); for (const y of [0.8, 0.9, 1.0]) b.add(tr, 'gloss', ball(10), '#f0b941', 0, y, 0.206, { s: 0.02 }); for (const s of [-1, 1]) { b.add(tr, 'gloss', ball(), '#f0b941', s * 0.215, 1.075, 0, { s: [0.085, 0.03, 0.08] }); b.add(tr, 'cloth', box(0.085, 0.07, 0.02, 0.3), '#3f6fb5', s * 0.12, 0.93, 0.2, { ry: s * 0.35 }); } b.add(tr, 'cloth', tor(0.115, 0.026), '#2f5a9e', 0, 1.13, 0, { rx: PI / 2 }); }
      if (kind === 'meir') { for (const y of [0.8, 0.87, 0.94]) b.add(tr, 'cloth', tor(0.249, 0.013), '#ffffff', 0, y, 0, { rx: PI / 2, s: [1, 0.825, 1.8] }); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) b.add(tr, 'cloth', cyl(0.006, 0.006, 0.22), '#ffffff', s * (0.18 + k * 0.014), 0.47, 0.12); }
    }
    b.add(tr, 'skin', cyl(adult ? 0.075 : 0.07, adult ? 0.09 : 0.085, 0.16), SK, 0, tt + 0.03, 0);
    // ----- arms: shoulder → elbow → hand
    this.arms = []; const ua = adult ? 0.27 : baby ? 0.15 : 0.19, fa = adult ? 0.24 : baby ? 0.12 : 0.165, ar = adult ? 0.075 : baby ? 0.08 : 0.066, shX = adult ? 0.262 : baby ? 0.23 : 0.222, sleeve = OLD ? MAN : kind === 'abba' ? '#22252d' : top; this.ua = ua; this.fa = fa;
    for (const s of [-1, 1]) {
      const a = new THREE.Group(), el = new THREE.Group(), hand = new THREE.Object3D(); a.position.set(s * shX, tt - (adult ? 0.13 : 0.1), 0); el.position.y = -ua; a.add(el); tr.add(a); this.arms.push(a); a.userData.elbow = el;
      b.add(a, 'cloth', ball(), sleeve, 0, -0.005, 0, { s: [ar * 1.03, ar * 1.0, ar * 1.05] }); b.add(a, 'cloth', caps(ar, ua - 0.03), sleeve, 0, -ua / 2, 0); b.add(el, 'cloth', caps(ar * 0.9, fa - 0.05), sleeve, 0, -fa / 2 + 0.01, 0);
      b.add(el, 'cloth', cyl(ar * 0.95, ar * 0.98, 0.045), kind === 'abba' ? (OLD || '#ffffff') : uni ? '#2f5a9e' : OF && OF.collar && OF.id !== 'dress' ? OF.collar : sleeve, 0, -fa + 0.005, 0);
      if (OLD) b.add(el, 'both', lathe([[0.125, 0], [0.1, 0.12], [0.075, 0.24]]), MAN, 0, -fa - 0.005, 0);
      const h = adult ? 1.1 : 1, hy = -fa - 0.055 * h; b.add(el, 'skin', ball(), SK, 0, hy, 0, { s: [0.036 * h, 0.052 * h, 0.05 * h] }); for (let k = 0; k < 4; k++) b.add(el, 'skin', caps(0.0125, 0.034), SK, 0, hy - 0.052 * h, (-0.033 + k * 0.022) * h, { rx: (k - 1.5) * -0.1, rz: s * -0.12, s: h }); b.add(el, 'skin', caps(0.014, 0.03), SK, s * -0.014, hy - 0.008, 0.052 * h, { rx: -0.6, s: h });
      hand.position.set(0, -fa - 0.07, 0.04); el.add(hand); a.userData.hand = hand;
    }
    // ----- the head
    const hr = this.hr = adult ? 0.285 : baby ? 0.36 : kind === 'meir' ? 0.36 : 0.335, head = this.head = new THREE.Group(); head.position.y = tt + 0.075 + hr * 0.93; tr.add(head);
    this.faceMat = new THREE.MeshStandardMaterial({ map: faceTex(kind), roughness: 0.56, emissive: '#ff7a50', emissiveIntensity: 0.03 });
    { const f = new THREE.Mesh(headGeo(adult), this.faceMat); f.scale.set(hr, hr, hr * 0.97); f.castShadow = true; f.receiveShadow = true; head.add(f); }
    b.add(head, 'skin', ball(12), '#f2bfa2', 0, -hr * 0.15, hr * 0.97, { s: [hr * (adult ? 0.12 : 0.1), hr * (adult ? 0.12 : 0.085), hr * 0.12] }); if (adult) b.add(head, 'skin', ball(10), '#f3c6aa', 0, 0, hr * 0.93, { s: [hr * 0.06, hr * 0.17, hr * 0.07] });
    if (kind !== 'ima') for (const s of [-1, 1]) { b.add(head, 'skin', ball(12), SK, s * hr * 0.99, -hr * 0.06, -0.01, { s: [hr * 0.09, hr * 0.2, hr * 0.14], ry: s * 0.35 }); b.add(head, 'skin', ball(8), '#e8a98c', s * hr * 1.045, -hr * 0.05, 0.004, { s: [hr * 0.05, hr * 0.11, hr * 0.07], ry: s * 0.35 }); }
    // eyes
    const er = hr * (adult ? 0.17 : 0.215), iris = kind === 'baby' ? '#4a6f96' : girl ? '#5c3a1c' : kind === 'meir' ? '#4a6f96' : '#4a2c16'; this.lids = [];
    for (const s of [-1, 1]) {
      const g = new THREE.Group(), yaw = s * (adult ? 0.39 : 0.4); g.position.set(Math.sin(yaw) * hr * 0.86, hr * 0.05, Math.cos(yaw) * hr * 0.845); g.rotation.y = yaw * 0.62; g.scale.set(er * 0.93, er * 1.12, er * 0.62); head.add(g);
      b.add(g, 'eye', ball(20), '#fdfbf8'); b.add(g, 'eye', ball(18), iris, s * -0.06, 0, 0.55, { s: [0.62, 0.62, 0.53] }); b.add(g, 'eye', ball(14), '#120a06', s * -0.06, 0, 0.72, { s: [0.33, 0.33, 0.41] }); b.add(g, 'eye', ball(8), '#ffffff', 0.17, 0.25, 0.99, { s: 0.13 }); b.add(g, 'eye', ball(8), '#e8d8c8', -0.22, -0.24, 0.97, { s: 0.065 });
      const lid = new THREE.Group(); g.add(lid); b.add(lid, 'skin', cap(0.5, 20), '#eebfa3', 0, 0, 0, { s: 1.1 }); b.add(lid, 'skin', tor(1.1, girl || kind === 'ima' ? 0.085 : 0.06, PI), '#2a1810', 0, 0, 0, { rx: PI / 2 }); this.lids.push(lid);
      if (!baby) b.add(head, 'hair', G('brow' + adult, () => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.19, -0.035, 0), new THREE.Vector3(0, 0.07, 0.035), new THREE.Vector3(0.2, -0.05, -0.03)), 12, 0.03, 6)), kind === 'ima' ? '#5b3f2a' : hair, Math.sin(yaw) * hr * 0.98, hr * (adult ? 0.335 : 0.38), Math.cos(yaw) * hr * 0.93, { ry: yaw, rz: s * -0.06, s: [hr, hr * (kind === 'abba' ? 1.5 : 1), hr] });
    }
    // hair, hats, beards
    const shell = (th, tilt, k, c, y = 0.02, z = -0.02) => b.add(head, 'hair', cap(th, 36), c, 0, hr * y, hr * z, { s: [hr * k, hr * k, hr * k], rx: -tilt });
    const kip = (c, r = 1.075) => { b.add(head, 'cloth', cap(0.23, 32), c, 0, hr * 0.03, -hr * 0.05, { s: hr * r, rx: -0.38 }); b.add(head, 'cloth', G('kipR', () => new THREE.TorusGeometry(Math.sin(PI * 0.23), 0.016, 6, 36)), c === '#1f3f78' ? '#e8c873' : '#34343c', 0, hr * 0.03 + Math.cos(PI * 0.23) * hr * r * Math.cos(0.38), -hr * 0.05 - Math.cos(PI * 0.23) * hr * r * Math.sin(0.38), { rx: PI / 2 - 0.38, s: hr * r }); };
    if (kind === 'boy' || kind === 'meir') {
      shell(0.54, 0.62, 1.05, hair); for (let k = 0; k < 7; k++) { const a = -0.78 + k * 0.26; b.add(head, 'hair', ball(12), hair, Math.sin(a) * hr * 0.9, hr * (0.62 - Math.abs(a) * 0.12), Math.cos(a) * hr * 0.76, { s: [hr * 0.19, hr * 0.13, hr * 0.17], rz: -0.35 + a * 0.3, ry: a }); }
      for (const s of [-1, 1]) { b.add(head, 'hair', ball(12), hair, s * hr * 0.96, hr * 0.12, -hr * 0.05, { s: [hr * 0.1, hr * 0.26, hr * 0.25] }); b.add(head, 'hair', peyahGeo, hair, s * hr * 0.98, -hr * 0.02, hr * 0.24, { ry: s * 0.5, s: kind === 'meir' ? 0.7 : 1 }); }
      if (uni) { b.add(head, 'cloth', lathe([[0.9, 0], [0.98, 0.1], [1.14, 0.46], [1.06, 0.6], [0, 0.68]]), '#4a7fc8', 0, hr * 0.42, -hr * 0.04, { s: hr, rx: -0.08 }); b.add(head, 'cloth', lathe([[0.93, 0], [1.0, 0.0], [1.02, 0.16], [0.95, 0.17]]), '#f0b941', 0, hr * 0.4, -hr * 0.04, { s: hr, rx: -0.08 }); b.add(head, 'gloss', ball(), '#24467f', 0, hr * 0.42, hr * 0.86, { s: [hr * 0.72, hr * 0.04, hr * 0.42], rx: 0.25 }); b.add(head, 'gloss', ball(12), '#f7d36a', 0, hr * 0.72, hr * 0.98, { s: [hr * 0.13, hr * 0.15, hr * 0.04] }); } else kip(kind === 'meir' ? '#1f3f78' : '#17171c');
    }
    if (baby) { shell(0.3, 0.35, 1.03, hair); b.add(head, 'hair', ball(10), hair, 0.02, hr * 0.86, hr * 0.42, { s: [0.05, 0.06, 0.06], rx: 0.6 }); b.add(head, 'gloss', ball(12), '#7cc6ff', 0, -hr * 0.42, hr * 0.95, { s: [0.055, 0.045, 0.025] }); b.add(head, 'gloss', tor(0.025, 0.007), '#ffffff', 0, -hr * 0.42, hr * 1.04); }
    if (girl) {
      shell(0.53, 0.62, 1.07, hair); b.add(head, 'hair', ball(20), hair, 0, -hr * 0.12, -hr * 0.36, { s: [hr * 0.96, hr * 0.95, hr * 0.74] });
      for (let k = 0; k < 8; k++) { const a = -0.92 + k * 0.263; b.add(head, 'hair', ball(12), hair, Math.sin(a) * hr * 0.92, hr * (0.64 - Math.abs(a) * 0.2), Math.cos(a) * hr * 0.76, { s: [hr * 0.17, hr * 0.18, hr * 0.13], rz: -0.5 + a * 0.55, ry: a }); }
      for (const s of [-1, 1]) { b.add(head, 'hair', ball(12), hair, s * hr * 0.94, -hr * 0.05, hr * 0.02, { s: [hr * 0.14, hr * 0.42, hr * 0.27] }); for (let i = 0; i < 9; i++) b.add(head, 'hair', ball(12), hair, s * (hr * 0.98 + (i % 2 ? 0.012 : -0.012) - i * 0.006), -hr * 0.42 - i * 0.052, 0.02 + i * 0.008, { s: [0.052 - i * 0.0022, 0.045, 0.05 - i * 0.002], rz: (i % 2 ? 1 : -1) * 0.5 }); const y = -hr * 0.42 - 9 * 0.052; b.add(head, 'cloth', tor(0.034, 0.013), uni ? '#f0b941' : OF.band, s * (hr * 0.94 - 0.035), y + 0.015, 0.09, { rx: PI / 2 }); b.add(head, 'hair', ball(10), hair, s * (hr * 0.94 - 0.038), y - 0.035, 0.092, { s: [0.035, 0.055, 0.035] }); }
      if (!uni) { b.add(head, 'cloth', tor(1, 0.055, PI), OF.band, 0, 0, hr * 0.1, { s: [hr * 1.09, hr * 1.1, hr * 1.6], rx: -0.25 }); for (const s of [-1, 1]) b.add(head, 'cloth', ball(12), OF.band, hr * 0.62 + s * 0.05, hr * 0.98, hr * 0.0, { s: [0.055, 0.035, 0.025], rz: s * 0.4 - 0.5 }); b.add(head, 'cloth', ball(8), OF.band, hr * 0.62, hr * 0.98, 0.01, { s: 0.022 }); }
      else { b.add(head, 'cloth', box(0.5, 0.17, 0.3, 0.4), '#4a7fc8', 0.03, hr * 1.13, 0, { rz: -0.16 }); b.add(head, 'cloth', box(0.51, 0.04, 0.31, 0.3), '#f0b941', 0.02, hr * 1.13 - 0.07, 0, { rz: -0.16 }); b.add(head, 'gloss', ball(12), '#f7d36a', 0.13, hr * 1.12, 0.155, { s: [0.035, 0.04, 0.014] }); }
    }
    if (kind === 'ima') { // tichel: a wrapped scarf that covers all the hair
      const A = '#a8559b', B = '#8a3f80'; b.add(head, 'cloth', ball(28), A, 0, hr * 0.2, -hr * 0.22, { s: [hr * 1.1, hr * 1.02, hr * 1.02] }); b.add(head, 'cloth', cap(0.5, 36), A, 0, hr * 0.06, -hr * 0.06, { s: [hr * 1.1, hr * 1.12, hr * 1.1], rx: -0.42 });
      for (const [k, t, c, y] of [[0, 0.1, B, 0.36], [1, -0.16, A, 0.5], [2, 0.2, B, 0.66]]) b.add(head, 'cloth', G('fold' + k, () => new THREE.TorusGeometry(1, 0.11, 10, 44)), c, 0, hr * y, -hr * (0.1 + k * 0.05), { s: [hr * (1.04 - k * 0.08), hr * (1.05 - k * 0.09), hr * 0.95], rx: PI / 2 - 0.42, ry: t }); // the folds
      for (const s of [-1, 1]) b.add(head, 'cloth', ball(14), A, s * hr * 0.93, -hr * 0.12, -hr * 0.12, { s: [hr * 0.16, hr * 0.42, hr * 0.42] });
      b.add(head, 'cloth', ball(18), B, 0, -hr * 0.22, -hr * 1.1, { s: [hr * 0.5, hr * 0.44, hr * 0.38] }); b.add(head, 'cloth', tor(hr * 0.36, 0.028), A, 0, -hr * 0.2, -hr * 1.18, { rx: 0.3 }); for (const s of [-1, 1]) b.add(head, 'cloth', caps(0.045, 0.3), s > 0 ? A : B, s * 0.06, -hr * 1.05, -hr * 1.05, { rz: s * 0.14, rx: 0.12, s: [1, 1, 0.4] }); b.add(head, 'gloss', ball(12), '#e8c873', hr * 0.42, hr * 0.62, hr * 0.78, { s: [0.028, 0.028, 0.014] });
    }
    if (kind === 'abba') {
      shell(0.6, 0.75, 1.03, hair); const bd = lathe([[0, -1.0], [0.16, -0.96], [0.42, -0.66], [0.7, -0.25], [0.92, 0.08], [0.95, 0.3], [0.8, 0.32]], { folds: 11, amp: 0.05 }); b.add(head, 'hair', bd, hair, 0, -hr * (0.6 + (opt.beard ? (opt.beard - 1) * 0.3 : 0)), hr * 0.13, { s: [hr * 0.98, hr * 0.95 * (opt.beard || 1), hr * 0.88], rx: -0.16 });
      for (const s of [-1, 1]) { b.add(head, 'hair', ball(12), hair, s * hr * 0.9, -hr * 0.22, hr * 0.12, { s: [hr * 0.13, hr * 0.42, hr * 0.26] }); b.add(head, 'hair', caps(0.024, 0.075), hair, s * 0.045, -hr * 0.36, hr * 0.99, { rz: s * 1.18, ry: s * 0.3 }); if (OLD) { if (!opt.gentile) b.add(head, 'hair', peyahGeo, hair, s * hr * 0.98, -hr * 0.1, hr * 0.3, { ry: s * 0.5, s: 0.95 }); continue; } b.add(head, 'gloss', tor(0.068, 0.0075), '#33333a', s * hr * 0.345, hr * 0.03, hr * 0.985, { ry: s * 0.3 }); b.add(head, 'gloss', cyl(0.006, 0.006, 0.24), '#33333a', s * hr * 0.86, hr * 0.07, hr * 0.42, { rx: PI / 2, ry: s * -0.32 }); }
      if (OLD) { const A = opt.turban || '#f3ead6'; b.add(head, 'cloth', cap(0.5, 32), A, 0, hr * 0.32, -hr * 0.05, { s: [hr * 1.04, hr * 0.98, hr * 1.06], rx: -0.12 }); for (const [y, t, r, k] of [[0.42, 0.13, 1.0, 0.17], [0.6, -0.15, 0.95, 0.17], [0.8, 0.12, 0.82, 0.16]]) b.add(head, 'cloth', G('turb' + k, () => new THREE.TorusGeometry(1, k, 10, 44)), A, 0, hr * y, -hr * 0.05, { s: [hr * r * 1.0, hr * r * 1.04, hr * 1.1], rx: PI / 2 - 0.12, ry: t }); }
      else { b.add(head, 'gloss', cyl(0.006, 0.006, 0.065), '#33333a', 0, hr * 0.07, hr * 1.02, { rz: PI / 2 });
      const hy = hr * 0.52; b.add(head, 'cloth', brim(), '#1d1d22', 0, hy, -hr * 0.05, { s: [hr * 1.0, hr, hr * 1.06], rx: -0.09 }); b.add(head, 'cloth', fedora(), '#1d1d22', 0, hy, -hr * 0.05, { s: [hr * 1.06, hr * 1.12, hr * 1.12], rx: -0.09 }); b.add(head, 'gloss', lathe([[0.99, 0.02], [1.03, 0.1], [1.03, 0.24], [1.0, 0.27]]), '#3a3a44', 0, hy, -hr * 0.05, { s: [hr * 1.06, hr * 1.12, hr * 1.12], rx: -0.09 }); }
    }
    b.done(); this.height = (tt + hr * 2 + (adult ? 0.3 : 0.12)) * S;
    this.root.traverse(o => { if (o.isMesh) o.userData.char = this; }); this.update(0.001);
  }
  // the skirt while sitting: over the lap and down in front
  lap(b, c, w, drop, hip, th, sh) { const g = this.seat; b.add(g, 'cloth', box(w, 0.25, th + 0.24, 0.42), c, 0, hip - 0.01, th / 2 - 0.02); b.add(g, 'cloth', box(w * 0.98, drop, 0.17, 0.42), c, 0, hip - drop / 2 + 0.08, th + 0.04); }
  setPose(name, dur = 1) { this.pose = name; this.poseT = 0; this.poseDur = dur; }
  bounce() { this.squash = 1; }
  // a winter coat, scarf, gloves and woolly hat over the clothes
  setCoat(on, color) {
    if (this.coatParts) { for (const [m, par] of this.coatParts) { par.remove(m); m.geometry.dispose(); } this.coatParts = null; }
    this.coatOn = !!on; const K = this.kind, girl = K === 'girl' || K === 'ima'; if (!on || !(K === 'boy' || K === 'meir' || girl)) return;
    const b = new Parts(), C = new THREE.Color(color), dark = '#' + C.clone().multiplyScalar(0.68).getHexString(), top = this.torsoTop, tr = this.trunk, hr = this.hr, w = K === 'ima' ? 1.1 : 1, wool = girl ? '#f3d9e8' : '#c9483c', trim = girl ? '#fff6ee' : '#e9e2d6';
    const lo = K === 'ima' ? 0.45 : girl ? 0.34 : 0.42, prof = [[0, lo], [0.33 * w, lo], [0.3 * w, (lo + top) / 2 - 0.05], [0.285 * w, top - 0.3], [0.25 * w, top - 0.1], [0.14, top], [0, top + 0.02]];
    b.add(tr, 'cloth', lathe(prof, { folds: 9, amp: 0.03 }), color, 0, 0, 0, { s: [1, 1, 0.9] }); b.add(tr, 'cloth', tor(0.325 * w, 0.032), trim, 0, lo + 0.02, 0, { rx: PI / 2, s: [1.02, 0.92, 1.2] });
    const zf = y => 0.268 * w + (top - 0.2 - y) * 0.05; b.add(tr, 'cloth', box(0.035, top - lo - 0.12, 0.02, 0.4), dark, 0, (top + lo) / 2 - 0.05, zf((top + lo) / 2) - 0.008, { rx: -0.05 }); for (let k = 0; k < 4; k++) { const y = lo + 0.14 + k * (top - lo - 0.3) / 3; b.add(tr, 'gloss', caps(0.013, 0.05), '#5a3a26', 0, y, zf(y) + 0.008, { rz: PI / 2 }); }
    for (const s of [-1, 1]) b.add(tr, 'cloth', box(0.115, 0.1, 0.03, 0.35), dark, s * 0.16 * w, lo + 0.24, 0.235 * w, { ry: s * 0.5 });
    b.add(tr, 'cloth', G('scarf', () => new THREE.TorusGeometry(0.135, 0.052, 10, 28)), wool, 0, top + 0.02, 0.005, { rx: PI / 2, s: [1, 1, 1.15] }); b.add(tr, 'cloth', G('scarf2', () => new THREE.TorusGeometry(0.14, 0.04, 10, 28)), wool, 0, top + 0.062, 0.005, { rx: PI / 2 + 0.12 }); b.add(tr, 'cloth', box(0.09, 0.27, 0.035, 0.4), wool, 0.1, top - 0.13, 0.215 * w, { rz: 0.1, rx: -0.22 }); for (let k = 0; k < 2; k++) b.add(tr, 'cloth', box(0.092, 0.022, 0.037, 0.3), trim, 0.105 + k * 0.004, top - 0.2 - k * 0.04, 0.231 * w + k * 0.008, { rz: 0.1, rx: -0.22 });
    const ar = K === 'ima' ? 0.09 : 0.083; for (const a of this.arms) { const el = a.userData.elbow; b.add(a, 'cloth', ball(), color, 0, 0, 0, { s: ar * 1.08 }); b.add(a, 'cloth', caps(ar, this.ua - 0.02), color, 0, -this.ua / 2, 0); b.add(el, 'cloth', caps(ar * 0.96, this.fa - 0.05), color, 0, -this.fa / 2 + 0.01, 0); b.add(el, 'cloth', tor(ar * 0.86, 0.022), trim, 0, -this.fa + 0.015, 0, { rx: PI / 2 }); b.add(el, 'cloth', ball(), wool, 0, -this.fa - 0.075, 0.002, { s: [0.045, 0.078, 0.062] }); b.add(el, 'cloth', ball(10), wool, 0, -this.fa - 0.05, 0.062, { s: [0.024, 0.042, 0.024] }); }
    if (K !== 'ima') { const hc = girl ? '#f3d9e8' : '#33415c'; b.add(this.head, 'cloth', G('beanie', () => { const g = new THREE.SphereGeometry(1, 48, 16, 0, PI * 2, 0, PI * 0.46), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + Math.cos(a * 20) * 0.013; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return g; }), hc, 0, hr * 0.2, -hr * 0.07, { s: [hr * 1.17, hr * 1.12, hr * 1.17], rx: -0.2 }); b.add(this.head, 'cloth', G('beanR', () => new THREE.TorusGeometry(1, 0.13, 10, 40)), girl ? '#e2a9c6' : '#c9483c', 0, hr * 0.37, -hr * 0.09, { s: [hr * 1.09, hr * 1.09, hr * 1.25], rx: PI / 2 - 0.2 }); for (let k = 0; k < 9; k++) b.add(this.head, 'cloth', ball(8), girl ? '#ffffff' : '#e9e2d6', Math.cos(k * 2.4) * 0.03, hr * 1.38 + ((k * 7) % 5) * 0.012, -hr * 0.33 + Math.sin(k * 2.4) * 0.03, { s: 0.043 }); }
    this.coatParts = b.done();
  }
  update(dt) {
    this.t += dt; const sp = this.speed, B = this.body, L = this.legs, Kn = this.knees, A = this.arms, tr = this.trunk, adult = this.kind === 'ima' || this.kind === 'abba';
    // eyes: blinking
    this.blinkT -= dt; let lid = this.sleepy ? 1 : 0; if (this.blinkT < 0) { lid = Math.max(lid, Math.sin(Math.min(1, -this.blinkT / 0.16) * PI)); if (this.blinkT < -0.16) this.blinkT = 2.2 + Math.random() * 3.5; }
    for (const l of this.lids) l.rotation.x = -1.0 + lid * 1.45;
    // walking: every step swings a leg from the hip and bends the knee
    const w = Math.min(1, sp / 1.6), run = Math.max(0, Math.min(1, (sp - 2) / 1.4)); this.ph += dt * (6.5 + sp * 1.7) * (w > 0.02 ? 1 : 0); const ph = this.ph, sn = Math.sin(ph), amp = (0.5 + run * 0.22) * w;
    L[0].rotation.x = -sn * amp; L[1].rotation.x = sn * amp; Kn[0].rotation.x = Math.max(0, Math.cos(ph + 0.35)) * (0.75 + run * 0.4) * w + 0.05 * w; Kn[1].rotation.x = Math.max(0, -Math.cos(ph + 0.35)) * (0.75 + run * 0.4) * w + 0.05 * w;
    const br = Math.sin(this.t * 1.9); B.position.y = Math.abs(Math.cos(ph)) * 0.035 * w - 0.02 * w; B.position.x = 0; tr.position.y = br * 0.004 * (1 - w); tr.rotation.set((0.05 + run * 0.07) * w, sn * 0.1 * w, Math.sin(this.t * 0.7) * 0.012 * (1 - w)); this.seat.visible = !!this.sit; this.stand.visible = !this.sit;
    let aL = sn * 0.62 * w, aR = -sn * 0.62 * w, zL = -0.13 - 0.05 * w, zR = 0.13 + 0.05 * w, eL = -0.18 - (0.35 + run * 0.7) * w, eR = eL, hz = Math.sin(this.t * 0.9) * 0.025, hx = 0;
    if (this.sit) { const drop = (this.sitDrop ?? 0.42) + this.hipY - this.oldHip; B.position.y = -drop; const hh = this.hipY - drop, k = Math.asin(Math.max(0, Math.min(1, (hh - 0.1) / (this.shin + 0.02)))); for (const i of [0, 1]) { L[i].rotation.x = -1.5; Kn[i].rotation.x = k; } aL = aR = -0.55; eL = eR = -0.95; tr.rotation.set(0.02, 0, 0); }
    // looking around a little when standing still
    this.lookT -= dt; if (this.lookT < 0) { this.lookT = 2 + Math.random() * 4; this.look = Math.random() < 0.45 ? 0 : (Math.random() - 0.5) * 0.9; } this.lookK += ((w > 0.1 ? 0 : this.look) - this.lookK) * Math.min(1, dt * 3);
    if (this.pose) {
      this.poseT += dt; const k = Math.min(1, this.poseT / 0.25) * Math.min(1, Math.max(0, (this.poseDur - this.poseT) / 0.25)), mix = (a, b) => a + (b - a) * k, t = this.poseT;
      // arms[0] is the character's right arm
      if (this.pose === 'wave') { aL = mix(aL, 0); zL = mix(zL, -2.35); eL = mix(eL, -0.1); A[0].userData.elbow.rotation.z = Math.sin(t * 12) * 0.45 * k; hz -= 0.08 * k; } if (this.pose === 'kiss') { aL = mix(aL, -2.5); eL = mix(eL, -0.5); hx = -0.18 * k; }
      if (this.pose === 'cheer') { zL = mix(zL, -2.75); zR = mix(zR, 2.75); aL = aR = mix(aL, 0); eL = eR = mix(eL, -0.2 - Math.abs(Math.sin(t * 9)) * 0.4); hx = -0.2 * k; }
      if (this.pose === 'give') { aL = mix(aL, -1.25); aR = mix(aR, -1.25); zL = mix(zL, -0.05); zR = mix(zR, 0.05); eL = eR = mix(eL, -0.2); } if (this.pose === 'pour') { aL = mix(aL, -0.9) + Math.sin(t * 6) * 0.15 * k; aR = mix(aR, -0.8); eL = eR = mix(eL, -0.55); hx = 0.25 * k; } if (this.poseT > this.poseDur) this.pose = null;
    }
    if (this.pose !== 'wave') A[0].userData.elbow.rotation.z *= Math.max(0, 1 - dt * 8);
    if (this.point) { aL = -2.75; zL = -0.12; eL = -0.1; }
    if (this.carry) { aL = aR = -0.62; eL = eR = -0.85; zL = 0.02; zR = -0.02; }
    A[0].rotation.set(aL, 0, zL); A[1].rotation.set(aR, 0, zR); A[0].userData.elbow.rotation.x = eL; A[1].userData.elbow.rotation.x = eR;
    this.head.rotation.set(hx - tr.rotation.x * 0.8 + (this.nod || 0), this.lookK - tr.rotation.y, hz);
    if (this.squash > 0) { this.squash = Math.max(0, this.squash - dt * 2.2); const v = Math.sin(this.squash * PI * 2) * this.squash * 0.12; B.scale.y = B.scale.x * (1 + v); } else B.scale.y = B.scale.x;
    if (this.pose === 'cheer') B.position.y += Math.max(0, Math.sin(this.poseT * 7)) * 0.3;
  }
}
