// The house: nine furnished rooms. Only the room the player is in is shown;
// walls between the camera and the player drop down low so the room is always visible.
import * as THREE from 'three';
import { T, mesh, toonGrad, mat, surfT } from './chars.js';
import * as CT from './city.js';
import { buildTown } from './town.js';
import { makeTraffic, buildSignals, CROSS, ROADS, STOPS } from './traffic.js';
import { bake } from './bake.js';
import { RoundedBoxGeometry } from '../lib/RoundedBoxGeometry.js';
import { quizFor } from './parsha.js';

export const WH = 2.8, DH = 2.15, TH = 0.15, LOW = 0.42;

/* ---------- small helpers ---------- */
const geoCache = new Map();
const RBG = (w, h, d) => { const k = `${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)}`; if (!geoCache.has(k)) geoCache.set(k, new RoundedBoxGeometry(w, h, d, 1, Math.min(w, h, d) * 0.14)); return geoCache.get(k); };
// colours that are really a material: brown is wood, and so on
const WOODS = new Set(['#8a5a3c', '#c99a66', '#7a4f3a', '#b8864e', '#cfa874', '#6b4630', '#b08a62', '#c99a66', '#9a6542', '#b07a4a', '#a8743c', '#e8d3a6']);
const mt = c => typeof c === 'string' ? (WOODS.has(c) ? surfT(c, 'wood') : T(c)) : c;
const B = (p, w, h, d, c, x, y, z, o = {}) => mesh(RBG(w, h, d), mt(c), x, y, z, { ...o, p });
const BX = (p, w, h, d, c, x, y, z, o = {}) => mesh(new THREE.BoxGeometry(w, h, d), mt(c), x, y, z, { ...o, p });
const CY = (p, rt, rb, h, c, x, y, z, o = {}) => mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg || 20), mt(c), x, y, z, { ...o, p });
const SP = (p, r, c, x, y, z, o = {}) => mesh(new THREE.SphereGeometry(r, 16, 12), mt(c), x, y, z, { ...o, p });
const PL = (p, w, h, m, x, y, z, o = {}) => mesh(new THREE.PlaneGeometry(w, h), m, x, y, z, { noline: true, cast: false, ...o, p });
const basic = (map) => new THREE.MeshBasicMaterial({ map });
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

let _leaf; const leafGeo = () => { if (_leaf) return _leaf; const g = new THREE.SphereGeometry(1, 8, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = (p.getY(i) + 1) / 2, w = Math.sin(Math.min(1, y * 1.02) * Math.PI) * 0.17 + 0.012; p.setXYZ(i, p.getX(i) * w * 1.15, y, p.getZ(i) * 0.022 + y * y * 0.32); } g.computeVertexNormals(); return (_leaf = g); };
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function textTex(lines, { w = 512, h = 256, bg = '#ffffff', fg = '#1f3f78', size = 90, border = null, sub = null } = {}) {
  return canvasTex(w, h, (x) => {
    x.fillStyle = bg; x.fillRect(0, 0, w, h);
    if (border) { x.strokeStyle = border; x.lineWidth = 14; x.strokeRect(14, 14, w - 28, h - 28); }
    x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = fg;
    const L = [].concat(lines);
    L.forEach((t, i) => { x.font = `bold ${i === 0 ? size : size * 0.55}px Arial, sans-serif`; x.fillText(t, w / 2, h / 2 + (i - (L.length - 1) / 2) * size * 1.05); });
    if (sub) sub(x, w, h);
  });
}
const star = (x, cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); };
const TEX = {
  night: (ch) => canvasTex(256, 256, (x) => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#0d1634'); g.addColorStop(1, '#2b3f73'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    let q = 3; const rr = () => (q = (q * 16807) % 2147483647) / 2147483647;
    x.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { x.globalAlpha = 0.4 + rr() * 0.6; x.fillRect(rr() * 256, rr() * 130, 2, 2); } x.globalAlpha = 1;
    x.fillStyle = '#fff6cf'; x.beginPath(); x.arc(196, 52, 20, 0, 7); x.fill(); x.fillStyle = '#16224a'; x.beginPath(); x.arc(186, 46, 18, 0, 7); x.fill();
    for (const [bx, bw, bh] of [[0, 70, 110], [74, 60, 140], [138, 64, 96], [206, 50, 124]]) { x.fillStyle = '#1b2547'; x.fillRect(bx, 256 - bh, bw, bh);
      for (let wy = 256 - bh + 14; wy < 240; wy += 30) for (let wx = bx + 8; wx < bx + bw - 14; wx += 22) { const lit = rr() > 0.4; x.fillStyle = lit ? '#ffd56b' : '#33406b'; x.fillRect(wx, wy, 14, 16);
        if (lit && ch && rr() > 0.45) { x.fillStyle = '#7a5a20'; x.fillRect(wx + 1, wy + 13, 12, 2); for (let k = 0; k <= Math.min(ch, 8); k++) { x.fillStyle = '#ff9a1f'; x.fillRect(wx + 1 + k * 1.4, wy + (k === 0 ? 7 : 9), 1.2, 3); } } } } }),
  sky: () => canvasTex(128, 128, (x) => { const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#79bdf5'); g.addColorStop(1, '#dff1ff'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); x.fillStyle = '#fff'; for (const [a, b, r] of [[34, 34, 12], [48, 30, 15], [62, 36, 11]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } x.fillStyle = '#86c96a'; x.beginPath(); x.ellipse(40, 140, 90, 40, 0, 0, 7); x.fill(); x.fillStyle = '#6db35a'; x.beginPath(); x.ellipse(120, 135, 70, 30, 0, 0, 7); x.fill(); x.fillStyle = '#5a9e4c'; x.beginPath(); x.arc(98, 92, 14, 0, 7); x.fill(); }),
  landscape: () => canvasTex(256, 180, (x) => { x.fillStyle = '#bfe3ff'; x.fillRect(0, 0, 256, 180); x.fillStyle = '#ffd56b'; x.beginPath(); x.arc(200, 45, 22, 0, 7); x.fill(); x.fillStyle = '#7fbf6a'; x.beginPath(); x.moveTo(0, 130); x.quadraticCurveTo(70, 70, 140, 120); x.quadraticCurveTo(200, 90, 256, 115); x.lineTo(256, 180); x.lineTo(0, 180); x.fill(); x.fillStyle = '#5c9e54'; x.beginPath(); x.moveTo(0, 160); x.quadraticCurveTo(120, 120, 256, 160); x.lineTo(256, 180); x.lineTo(0, 180); x.fill(); x.fillStyle = '#e8f4ff'; x.fillRect(150, 120, 3, 3); }),
  jerusalem: () => canvasTex(256, 180, (x) => { x.fillStyle = '#ffe9c2'; x.fillRect(0, 0, 256, 180); x.fillStyle = '#e8c88f'; for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) { x.fillStyle = (r + c) % 2 ? '#e3c38a' : '#d9b77c'; x.fillRect(c * 30 - (r % 2) * 15, 70 + r * 18, 28, 16); } x.fillStyle = '#7fbf6a'; x.beginPath(); x.ellipse(40, 72, 26, 8, 0, 0, 7); x.fill(); x.fillStyle = '#1f3f78'; x.font = 'bold 34px Arial'; x.textAlign = 'center'; x.direction = 'rtl'; x.fillText('ירושלים', 128, 44); }),
  flowers: () => canvasTex(200, 240, (x) => { x.fillStyle = '#fff6ea'; x.fillRect(0, 0, 200, 240); x.fillStyle = '#6aa85a'; for (const a of [70, 100, 130]) x.fillRect(a, 110, 5, 90); x.fillStyle = '#7ab0d8'; x.beginPath(); x.moveTo(60, 190); x.lineTo(140, 190); x.lineTo(128, 236); x.lineTo(72, 236); x.fill(); for (const [a, b, c] of [[72, 100, '#ff8fb1'], [102, 80, '#ffd56b'], [132, 102, '#a568c9']]) { x.fillStyle = c; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(a + Math.cos(i) * 14, b + Math.sin(i) * 14, 11, 0, 7); x.fill(); } x.fillStyle = '#fff3b0'; x.beginPath(); x.arc(a, b, 8, 0, 7); x.fill(); } }),
  tzivos: (girl) => textTex([girl ? 'חיילת בצבאות ה׳' : 'צבאות ה׳', girl ? 'מוכנה לכל משימה!' : 'אני חייל של ה׳!'], { w: 400, h: 300, bg: '#2f5a9e', fg: '#ffffff', size: 56, sub: (x) => { star(x, 200, 62, 38, '#ffd24a'); } }),
  alefbet: () => canvasTex(360, 260, (x) => { x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 360, 260); const L = 'אבגדהוזחטיכלמנסעפצקרשת'; const col = ['#e05a4f', '#2f5a9e', '#38b07a', '#a568c9', '#f0a030']; x.font = 'bold 40px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < L.length; i++) { const r = Math.floor(i / 6), c = 5 - (i % 6); x.fillStyle = col[i % 5]; x.fillText(L[i], 35 + c * 58, 38 + r * 60); } }),
  bracha: () => textTex(['ברכת הבית', 'שלום · ברכה · שמחה'], { w: 400, h: 260, bg: '#fbf3df', fg: '#7a4a1e', size: 62, border: '#c9a35a' }),
  shabbos: () => textTex('שבת שלום', { w: 512, h: 160, bg: '#1f3f78', fg: '#ffd56b', size: 92 }),
  sign: (t) => textTex(t, { w: 512, h: 146, bg: '#fffaf0', fg: '#1f3f78', size: 72, border: '#c9a35a' }),
  busnum: () => textTex(['5', 'תחנה'], { w: 256, h: 180, bg: '#38b07a', fg: '#ffffff', size: 90 }),
  busfront: () => textTex(['5', 'תלמוד תורה · בית ספר'], { w: 512, h: 150, bg: '#13213f', fg: '#ffd56b', size: 70 }),
  facade: (color, floors, cols, seed0) => canvasTex(256, 64 * floors, (x, w, h) => { let q = seed0; const rr = () => (q = (q * 16807) % 2147483647) / 2147483647;
    x.fillStyle = color; x.fillRect(0, 0, w, h); x.fillStyle = '#00000010'; for (let y = 0; y < h; y += 8) x.fillRect(0, y, w, 1);
    const cw = w / cols; for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) { const wx = c * cw + cw * 0.2, wy = f * 64 + 14, ww = cw * 0.6, wh = 34; x.fillStyle = '#ffffff'; x.fillRect(wx - 3, wy - 3, ww + 6, wh + 6); x.fillStyle = rr() < 0.55 ? '#ffe39a' : '#9fc4e6'; x.fillRect(wx, wy, ww, wh); x.fillStyle = '#ffffff'; x.fillRect(wx + ww / 2 - 1, wy, 2, wh); x.fillStyle = '#eef3fa'; x.fillRect(wx - 5, wy + wh + 2, ww + 10, 4);
      if (rr() < 0.3) { x.fillStyle = '#5b6b8b'; x.fillRect(wx - 6, wy + wh - 6, ww + 12, 3); for (let k = 0; k < 6; k++) x.fillRect(wx - 6 + k * (ww + 12) / 5, wy + wh - 6, 2, 14); x.fillRect(wx - 6, wy + wh + 8, ww + 12, 3); } } }),
  storesign: () => textTex('סופרמרקט השכונה', { w: 768, h: 128, bg: '#38b07a', fg: '#ffffff', size: 84 }),
  welcome: () => textTex('ברוכים הבאים', { w: 512, h: 160, bg: '#fff6e0', fg: '#2f5a9e', size: 80, border: '#e05a4f' }),
  tzedaka: () => textTex('צדקה', { w: 128, h: 96, bg: '#2f5a9e', fg: '#ffffff', size: 52 }),
  milk: () => textTex('חלבי', { w: 256, h: 120, bg: '#dcecff', fg: '#2f5a9e', size: 76 }),
  meat: () => textTex('בשרי', { w: 256, h: 120, bg: '#ffe0dc', fg: '#b03a2e', size: 76 }),
  stars: (bg, fg) => canvasTex(128, 128, (x) => { x.fillStyle = bg; x.fillRect(0, 0, 128, 128); for (const [a, b] of [[30, 30], [90, 50], [50, 95], [105, 105]]) star(x, a, b, 12, fg); }),
};
const texCache = {};
export const tex = (k, ...a) => texCache[k + a.join()] ||= TEX[k](...a);

/* ---------- the plan ---------- */
export const ROOMS = [
  { id: 'boys', name: 'חדר הבנים', x0: -12, z0: -12, x1: -5.5, z1: -5, wall: '#d6e9fb', floor: ['planks', '#e7c696', '#cfa874'] },
  { id: 'girls', name: 'חדר הבנות', x0: -5.5, z0: -12, x1: 1, z1: -5, wall: '#f1e4f6', floor: ['planks', '#ead1a8', '#d4b483'] },
  { id: 'parents', name: 'חדר ההורים', x0: 1, z0: -12, x1: 7.5, z1: -5, wall: '#f5ecdc', floor: ['planks', '#d9b27e', '#bf955f'] },
  { id: 'bath', name: 'חדר הרחצה', x0: 7.5, z0: -12, x1: 11, z1: -5, wall: '#d9f1f2', wains: '#bfe4ea', floor: ['tile', '#ffffff', '#cfe8ee', 0.6] },
  { id: 'hall', name: 'המסדרון', x0: -12, z0: -5, x1: 11, z1: -3, wall: '#fbf1df', wains: '#e9d3b0', floor: ['planks', '#d6ad78', '#bd925c'] },
  { id: 'living', name: 'הסלון', x0: -12, z0: -3, x1: -3, z1: 5, wall: '#fdf0d6', wains: '#e8cfa6', floor: ['planks', '#d9b27e', '#bf955f'] },
  { id: 'dining', name: 'פינת האוכל', x0: -3, z0: -3, x1: 4, z1: 5, wall: '#f8ead4', wains: '#e3c79d', floor: ['planks', '#dcb684', '#c29a66'] },
  { id: 'kitchen', name: 'המטבח', x0: 4, z0: -3, x1: 11, z1: 5, wall: '#eaf5e6', floor: ['tile', '#f4efe6', '#cfe0ef', 1.0] },
  { id: 'entrance', name: 'הכניסה', x0: -3, z0: 5, x1: 2, z1: 9, wall: '#f3e7cf', floor: ['tile', '#efe3cf', '#d8c6a6', 0.9] },
  { id: 'cheder', name: 'התלמוד תורה', x0: 30, z0: 30, x1: 40, z1: 40, wall: '#e3eefa', wains: '#c9dcef', floor: ['planks', '#d9b27e', '#bf955f'] },
  { id: 'grocery', name: 'הסופרמרקט', x0: 62, z0: 28, x1: 78, z1: 40, wall: '#f3e8d2', wains: '#5d8a72', floor: ['tile', '#f1e6d2', '#dcc9a8', 1.0] },
  { id: 'library', name: 'הספרייה', x0: 82, z0: 30, x1: 94, z1: 40, wall: '#fbf3e4', wains: '#e3c79d', floor: ['planks', '#c99a66', '#ad7f4f'] },
  { id: 'gschool', name: 'בית הספר', x0: 46, z0: 30, x1: 56, z1: 40, wall: '#f6e8f3', wains: '#ead0e3', floor: ['planks', '#dcb684', '#c29a66'] },
  { id: 'toyshop', name: 'חנות הצעצועים', x0: 23.8, z0: 32, x1: 29.4, z1: 40, wall: '#e6eefb', wains: '#c3d3ee', floor: ['planks', '#e0c08e', '#c29a66'] },
  { id: 'bakery', name: 'המאפייה', x0: 40.5, z0: 32, x1: 45.5, z1: 40, wall: '#fbeed6', wains: '#e0bf8e', floor: ['tile', '#f6e6c8', '#d9a878', 0.9] },
  { id: 'judaica', name: 'חנות היודאיקה', x0: 56.5, z0: 32, x1: 61.5, z1: 40, wall: '#f3ead6', wains: '#b89468', floor: ['planks', '#b98a5a', '#9a6f45'] },
  { id: 'street', name: 'השכונה', x0: -42, z0: -22, x1: 104, z1: 66, outdoor: true, wall: '#ffffff', floor: ['snow', '#f4f8ff', '#dde8f6', 4] },
];
export const BLD = { boys: 'house', girls: 'house', parents: 'house', bath: 'house', hall: 'house', living: 'house', dining: 'house', kitchen: 'house', entrance: 'house', cheder: 'cheder', gschool: 'gschool', grocery: 'grocery', library: 'library', toyshop: 'toyshop', bakery: 'bakery', judaica: 'judaica', street: null };
// doorways: line 'z' = a wall running along x at z=c (opening a..b in x); line 'x' = a wall along z at x=c
export const DOORS = [
  { line: 'z', c: -5, a: -9.6, b: -8.2, rooms: ['hall', 'boys'], into: 'boys' },
  { line: 'z', c: -5, a: -3.1, b: -1.7, rooms: ['hall', 'girls'], into: 'girls' },
  { line: 'z', c: -5, a: 3.5, b: 4.9, rooms: ['hall', 'parents'], into: 'parents' },
  { line: 'z', c: -5, a: 8.5, b: 9.9, rooms: ['hall', 'bath'], into: 'bath', noMezuzah: true },
  { line: 'z', c: -3, a: -8.1, b: -6.7, rooms: ['hall', 'living'], into: 'living' },
  { line: 'z', c: -3, a: 0, b: 1.4, rooms: ['hall', 'dining'], into: 'dining' },
  { line: 'z', c: -3, a: 7, b: 8.4, rooms: ['hall', 'kitchen'], into: 'kitchen' },
  { line: 'x', c: -3, a: 0.2, b: 2.0, rooms: ['living', 'dining'], into: 'living' },
  { line: 'x', c: 4, a: 1, b: 2.4, rooms: ['dining', 'kitchen'], into: 'kitchen' },
  { line: 'z', c: 5, a: -1, b: 0.4, rooms: ['entrance', 'dining'], into: 'dining' },
  { line: 'z', c: 9, a: -0.4, b: 1.0, rooms: ['entrance'], into: 'entrance', front: true, out: 'street' },
  { line: 'z', c: 40, a: 34.3, b: 35.7, rooms: ['cheder'], into: 'cheder', front: true, out: 'street' },
  { line: 'z', c: 40, a: 69.3, b: 70.7, rooms: ['grocery'], into: 'grocery', front: true, out: 'street' },
  { line: 'z', c: 40, a: 87.3, b: 88.7, rooms: ['library'], into: 'library', front: true, out: 'street' },
  { line: 'z', c: 40, a: 50.3, b: 51.7, rooms: ['gschool'], into: 'gschool', front: true, out: 'street' },
  { line: 'z', c: 40, a: 25.9, b: 27.3, rooms: ['toyshop'], into: 'toyshop', front: true, out: 'street' },
  { line: 'z', c: 40, a: 42.3, b: 43.7, rooms: ['bakery'], into: 'bakery', front: true, out: 'street' },
  { line: 'z', c: 40, a: 58.3, b: 59.7, rooms: ['judaica'], into: 'judaica', front: true, out: 'street' },
];

// how many Chanukah candles tonight (0 when it is not Chanukah); evening counts as the next day
export function chanukahNight(now = new Date()) {
  try {
    const f = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long' });
    const d = new Date(now); if (d.getHours() >= 17) d.setDate(d.getDate() + 1);
    for (let k = 0; k < 8; k++) {
      const q = new Date(d); q.setDate(d.getDate() - k);
      const parts = f.formatToParts(q), day = +parts.find(p => p.type === 'day').value, mon = parts.find(p => p.type === 'month').value;
      if (mon === 'Kislev' && day === 25) return k + 1;
    }
  } catch (e) { }
  return 0;
}

export function buildWorld(scene) {
  const obstacles = [], spots = [], deco = { kids: {}, flames: [] };
  const NIGHT = false, CH = chanukahNight(); deco.night = NIGHT; // the game has its own clock; windows show day
  const solid = (x0, z0, x1, z1) => obstacles.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });
  const R = {}; ROOMS.forEach(r => { R[r.id] = r; r.g = new THREE.Group(); r.g.visible = false; scene.add(r.g); });

  /* floors */
  const floorTex = ([kind, a, b]) => canvasTex(64, 64, (x) => {
    x.fillStyle = a; x.fillRect(0, 0, 64, 64); x.fillStyle = b;
    if (kind === 'snow') { for (let i = 0; i < 70; i++) { x.globalAlpha = 0.5; x.fillRect((i * 37) % 64, (i * 23 + i * i) % 64, 2 + (i % 3), 2); } x.globalAlpha = 1; return; }
    if (kind === 'tile') { x.fillRect(0, 0, 32, 32); x.fillRect(32, 32, 32, 32); }
    else { for (let i = 0; i < 4; i++) x.fillRect(i * 16, 0, 1.5, 64); x.fillRect(0, 20, 16, 1.2); x.fillRect(32, 44, 16, 1.2); x.fillRect(16, 52, 16, 1.2); x.fillRect(48, 8, 16, 1.2); }
  });
  for (const r of ROOMS) {
    let fm; if (r.floor[0] === 'tile') { const t = floorTex(r.floor); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(r.x1 - r.x0, r.z1 - r.z0); t.magFilter = THREE.NearestFilter; fm = mat({ map: t, surf: 'tiles' }); } else fm = r.outdoor ? mat({ color: '#e4ebf7', surf: 'snow' }) : mat({ color: r.floor[1], surf: 'planks' });
    r.floorMesh = PL(r.g, r.x1 - r.x0, r.z1 - r.z0, fm, (r.x0 + r.x1) / 2, r.outdoor ? 0.0 : 0.012, (r.z0 + r.z1) / 2, { rx: -Math.PI / 2, recv: true });
  }

  /* walls: every room has its own four walls, each with a tall and a low version */
  for (const r of ROOMS) {
    if (r.outdoor) { r.sides = {}; continue; }
    const wallMat = mat({ color: r.wall, surf: 'paint' }); r.wallMat = wallMat; const wainsMat = r.wains ? (r.id === 'bath' ? surfT(r.wains, 'wetiles') : surfT(r.wains, 'siding', { size: 0.8, swap: true })) : null, cap = T('#ffffff');
    const defs = {
      n: { ax: 'x', a0: r.x0, a1: r.x1, c: r.z0, at: m => [m, r.z0 + TH / 2] },
      s: { ax: 'x', a0: r.x0, a1: r.x1, c: r.z1, at: m => [m, r.z1 - TH / 2] },
      w: { ax: 'z', a0: r.z0 + TH, a1: r.z1 - TH, c: r.x0, at: m => [r.x0 + TH / 2, m] },
      e: { ax: 'z', a0: r.z0 + TH, a1: r.z1 - TH, c: r.x1, at: m => [r.x1 - TH / 2, m] },
    };
    r.sides = {};
    for (const [k, d] of Object.entries(defs)) {
      const tall = new THREE.Group(), low = new THREE.Group(); low.visible = false; r.g.add(tall, low);
      const ops = DOORS.filter(o => o.line === (d.ax === 'x' ? 'z' : 'x') && Math.abs(o.c - d.c) < 1e-6 && o.rooms.includes(r.id)).map(o => [o.a, o.b]).sort((p, q) => p[0] - q[0]);
      const piece = (g, s, e, y0, y1, withCap) => {
        const len = e - s, [cx, cz] = d.at((s + e) / 2), h = y1 - y0, [w, dd] = d.ax === 'x' ? [len, TH] : [TH, len];
        mesh(new THREE.BoxGeometry(w, h, dd), wallMat, cx, y0 + h / 2, cz, { p: g, cast: false });
        if (wainsMat && y0 < 0.9) { const hh = Math.min(y1, 0.9) - y0; mesh(new THREE.BoxGeometry(w + (d.ax === 'x' ? 0 : 0.02), hh, dd + (d.ax === 'x' ? 0.02 : 0)), wainsMat, cx, y0 + hh / 2, cz, { p: g, cast: false, noline: true }); if (y1 > 0.9) mesh(new THREE.BoxGeometry(w + (d.ax === 'x' ? 0 : 0.04), 0.05, dd + (d.ax === 'x' ? 0.04 : 0)), cap, cx, 0.92, cz, { p: g, cast: false, noline: true }); }
        mesh(new THREE.BoxGeometry(w + (d.ax === 'x' ? 0 : 0.03), 0.12, dd + (d.ax === 'x' ? 0.03 : 0)), surfT('#a87c52', 'wood'), cx, y0 + 0.06, cz, { p: g, cast: false, noline: true });
        if (withCap) mesh(new THREE.BoxGeometry(w + 0.02, 0.05, dd + 0.04), cap, cx, y1 + 0.025, cz, { p: g, cast: false, noline: true });
      };
      const cuts = [d.a0, ...ops.flat(), d.a1];
      for (let i = 0; i < cuts.length; i += 2) {
        const s = cuts[i], e = cuts[i + 1]; if (e - s < 0.01) continue;
        piece(tall, s, e, 0, WH, true); piece(low, s, e, 0, LOW, true);
        const [cx, cz] = d.at((s + e) / 2), [w, dd] = d.ax === 'x' ? [e - s, TH] : [TH, e - s]; solid(cx - w / 2, cz - dd / 2, cx + w / 2, cz + dd / 2);
      }
      for (const [s, e] of ops) { const len = e - s, [cx, cz] = d.at((s + e) / 2), [w, dd] = d.ax === 'x' ? [len, TH] : [TH, len]; mesh(new THREE.BoxGeometry(w, WH - DH, dd), wallMat, cx, (WH + DH) / 2, cz, { p: tall, cast: false }); mesh(new THREE.BoxGeometry(w + 0.02, 0.05, dd + 0.04), cap, cx, WH + 0.025, cz, { p: tall, cast: false, noline: true }); }
      r.sides[k] = { tall, low, cut: false };
    }
  }
  // a group on the inner face of a wall; local +z points into the room
  const onWall = (r, side, along, y) => {
    const g = new THREE.Group(), o = 0.005;
    if (side === 'n') { g.position.set(along, y, r.z0 + TH + o); }
    if (side === 's') { g.position.set(along, y, r.z1 - TH - o); g.rotation.y = Math.PI; }
    if (side === 'w') { g.position.set(r.x0 + TH + o, y, along); g.rotation.y = Math.PI / 2; }
    if (side === 'e') { g.position.set(r.x1 - TH - o, y, along); g.rotation.y = -Math.PI / 2; }
    r.sides[side].tall.add(g); return g;
  };
  // a piece of furniture: local front = +z, footprint w × d becomes a collision box
  const put = (r, x, z, ry = 0, fp = null, side = null) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; (side ? r.sides[side].tall : r.g).add(g);
    if (fp) { let [w, d] = fp; if (Math.abs(Math.sin(ry)) > 0.5) [w, d] = [d, w]; solid(x - w / 2, z - d / 2, x + w / 2, z + d / 2); }
    return g;
  };
  const rug = (r, x, z, w, d, c1, c2, round = false) => {
    if (round) { const a = mesh(new THREE.CylinderGeometry(w, w, 0.02, 48), surfT(c1, 'carpet'), x, 0.02, z, { p: r.g, noline: true, cast: false }); const b = c2 ? mesh(new THREE.CylinderGeometry(w * 0.78, w * 0.78, 0.022, 48), surfT(c2, 'carpet'), x, 0.022, z, { p: r.g, noline: true, cast: false }) : null; return [a, b]; }
    else { BX(r.g, w, 0.02, d, surfT(c1, 'carpet'), x, 0.02, z, { noline: true, cast: false }); if (c2) BX(r.g, w - 0.3, 0.022, d - 0.3, surfT(c2, 'carpet'), x, 0.022, z, { noline: true, cast: false }); }
  };

  /* ---------- furniture builders (local coordinates, floor at y=0) ---------- */
  const WOOD = '#8a5a3c', LWOOD = '#c99a66', WHITE = '#fbfbf7';
  function bed(p, w, l, blanket, wood = WOOD, pillow = '#fff8e8') { blanket = surfT(blanket, 'fabric');
    B(p, w, 0.3, l, wood, 0, 0.2, 0); B(p, w - 0.08, 0.2, l - 0.1, '#ffffff', 0, 0.44, 0);
    const bl = B(p, w + 0.02, 0.12, l * 0.62, blanket, 0, 0.56, l * 0.17); B(p, w + 0.04, 0.07, 0.2, '#ffffff', 0, 0.6, l * 0.17 - l * 0.31 + 0.1);
    B(p, w * 0.68, 0.14, 0.36, pillow, 0, 0.62, -l / 2 + 0.3);
    B(p, w + 0.06, 0.95, 0.1, wood, 0, 0.55, -l / 2 + 0.03); B(p, w + 0.06, 0.55, 0.08, wood, 0, 0.35, l / 2 - 0.02);
    return [bl];
  }
  function bunk(p, w, l, c1, c2) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(p, 0.1, 2.0, 0.1, WOOD, sx * (w / 2 - 0.05), 1.0, sz * (l / 2 - 0.05));
    for (const y of [0.25, 1.4]) { B(p, w - 0.06, 0.16, l - 0.06, WOOD, 0, y, 0); B(p, w - 0.14, 0.16, l - 0.16, '#ffffff', 0, y + 0.15, 0); }
    const b1 = B(p, w - 0.1, 0.1, l * 0.6, c1, 0, 0.47, l * 0.17); B(p, w * 0.66, 0.12, 0.34, '#fff8e8', 0, 0.5, -l / 2 + 0.3);
    const b2 = B(p, w - 0.1, 0.1, l * 0.6, c2, 0, 1.62, l * 0.17); p.userData.blankets = [b1, b2]; B(p, w * 0.66, 0.12, 0.34, '#fff8e8', 0, 1.65, -l / 2 + 0.3);
    B(p, 0.06, 0.12, l * 0.62, WOOD, w / 2 - 0.05, 1.82, -l * 0.17); // safety rail
    for (const sz of [-1, 1]) B(p, w, 0.12, 0.06, WOOD, 0, 1.82, sz * (l / 2 - 0.05));
    for (const dz of [-0.2, 0.2]) B(p, 0.05, 1.7, 0.05, LWOOD, w / 2 + 0.06, 0.85, l / 2 - 0.42 + dz); // ladder
    for (let i = 0; i < 5; i++) B(p, 0.05, 0.04, 0.42, LWOOD, w / 2 + 0.06, 0.3 + i * 0.32, l / 2 - 0.42);
  }
  function desk(p, w, d, c = LWOOD) {
    B(p, w, 0.06, d, c, 0, 0.74, 0); B(p, 0.06, 0.72, d - 0.04, c, -w / 2 + 0.05, 0.36, 0);
    B(p, 0.42, 0.7, d - 0.04, c, w / 2 - 0.23, 0.36, 0); for (const y of [0.2, 0.45]) { BX(p, 0.36, 0.01, 0.01, '#6b4630', w / 2 - 0.23, y + 0.11, d / 2 - 0.01, { noline: true }); SP(p, 0.025, '#f0b941', w / 2 - 0.23, y, d / 2); }
  }
  function chair(p, c = WOOD, cushion = null) {
    B(p, 0.44, 0.06, 0.44, c, 0, 0.46, 0); B(p, 0.44, 0.52, 0.06, c, 0, 0.76, -0.2);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) BX(p, 0.05, 0.44, 0.05, c, sx * 0.18, 0.22, sz * 0.18);
    if (cushion) B(p, 0.38, 0.05, 0.38, cushion, 0, 0.51, 0.02);
  }
  function wardrobe(p, w, h, d, c = '#e9dcc6', knob = '#c9a35a') {
    B(p, w, h, d, c, 0, h / 2, 0); BX(p, 0.015, h - 0.2, 0.01, '#9c8a70', 0, h / 2, d / 2 + 0.003, { noline: true });
    for (const s of [-1, 1]) B(p, 0.05, 0.22, 0.04, knob, s * 0.08, h * 0.55, d / 2 + 0.02);
    B(p, w + 0.06, 0.08, d + 0.06, c, 0, h + 0.03, 0); B(p, w, 0.1, d - 0.02, '#9c8a70', 0, 0.05, 0);
  }
  const SEFORIM = ['#1f2a4a', '#5a1e1e', '#2b2b2f', '#3d2a1c', '#1f3f78', '#6b1f2b', '#203a2c'];
  const KIDBOOKS = ['#e05a4f', '#4a7fc8', '#38b07a', '#f0b941', '#a568c9', '#ff8fb1', '#2f5a9e'];
  function bookcase(p, w, h, d, c = WOOD, pal = SEFORIM, fill = 1) {
    B(p, w, h, 0.04, c, 0, h / 2, -d / 2 + 0.02); for (const s of [-1, 1]) B(p, 0.05, h, d, c, s * (w / 2 - 0.025), h / 2, 0);
    const n = Math.max(2, Math.round(h / 0.42)), sh = (h - 0.06) / n;
    for (let i = 0; i <= n; i++) B(p, w, 0.04, d, c, 0, 0.03 + i * sh, 0);
    const list = [];
    for (let i = 0; i < n; i++) { let x = -w / 2 + 0.07; while (x < w / 2 - 0.1) { const bw = 0.045 + rnd() * 0.05, bh = sh * (0.62 + rnd() * 0.28); if (rnd() < fill) list.push([x + bw / 2, 0.05 + i * sh + bh / 2, bw, bh, pal[Math.floor(rnd() * pal.length)]]); x += bw + 0.004; } }
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), T('#ffffff'), list.length), m4 = new THREE.Matrix4(), col = new THREE.Color();
    list.forEach(([x, y, bw, bh, cc], i) => { m4.makeScale(bw, bh, d * 0.78); m4.setPosition(x, y, 0.02); im.setMatrixAt(i, m4); im.setColorAt(i, col.set(cc)); });
    im.userData.outlineParameters = { visible: false }; im.castShadow = true; p.add(im);
  }
  function sofa(p, w, c, c2) { c = surfT(c, 'fabric'); c2 = surfT(c2, 'fabric');
    B(p, w, 0.4, 0.9, c, 0, 0.24, 0); B(p, w, 0.62, 0.22, c, 0, 0.66, -0.34);
    for (const s of [-1, 1]) B(p, 0.2, 0.62, 0.9, c, s * (w / 2 - 0.1), 0.38, 0);
    const n = Math.max(1, Math.round((w - 0.4) / 0.75)), cw = (w - 0.4) / n;
    for (let i = 0; i < n; i++) { const x = -w / 2 + 0.2 + cw * (i + 0.5); B(p, cw - 0.03, 0.16, 0.64, c2, x, 0.52, 0.08); B(p, cw - 0.06, 0.42, 0.14, c2, x, 0.78, -0.18, { rx: -0.12 }); }
  }
  function table(p, w, d, h, c = LWOOD, cloth = null) {
    B(p, w, 0.07, d, c, 0, h, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(p, 0.08, h, 0.08, c, sx * (w / 2 - 0.12), h / 2, sz * (d / 2 - 0.12));
    if (cloth) { BX(p, w + 0.14, 0.2, d + 0.14, cloth, 0, h - 0.06, 0); }
  }
  function plant(p0, s = 1, pot = '#c96f4a') {
    { const p = new THREE.Group(); p0.add(p); CY(p, 0.21 * s, 0.15 * s, 0.34 * s, pot, 0, 0.17 * s, 0); mesh(new THREE.TorusGeometry(0.2 * s, 0.022 * s, 8, 24), mt(pot), 0, 0.34 * s, 0, { p, rx: Math.PI / 2 }); CY(p, 0.18 * s, 0.18 * s, 0.03 * s, '#4a3226', 0, 0.33 * s, 0, { noline: true }); for (let k = 0; k < 26; k++) { const a = k * 2.4, t = k / 26, len = (0.34 + t * 0.3) * s, tilt = 1.15 - t * 0.95, m = mesh(leafGeo(), T(['#3f8f48', '#55a552', '#2f7a40'][k % 3], 0), 0, (0.34 + t * 0.12) * s, 0, { p, s: [len, len, len] }); m.rotation.set(0, a, 0); m.rotateX(tilt); } return p; }
    const p = new THREE.Group(); p0.add(p);
    CY(p, 0.2 * s, 0.15 * s, 0.36 * s, pot, 0, 0.18 * s, 0); CY(p, 0.18 * s, 0.18 * s, 0.03 * s, '#5a3a28', 0, 0.36 * s, 0, { noline: true });
    for (const [x, y, z, r] of [[0, 0.62, 0, 0.24], [0.14, 0.52, 0.06, 0.18], [-0.13, 0.55, -0.05, 0.19], [0.03, 0.82, 0.03, 0.17], [-0.06, 0.48, 0.14, 0.15]]) SP(p, r * s, r > 0.2 ? '#4fa84f' : '#6cc86a', x * s, y * s, z * s);
    return p;
  }
  function floorLamp(p) { CY(p, 0.18, 0.2, 0.04, '#3b3b44', 0, 0.02, 0); CY(p, 0.02, 0.02, 1.5, '#3b3b44', 0, 0.77, 0); CY(p, 0.16, 0.26, 0.32, '#fff2cf', 0, 1.6, 0, { seg: 24 }); }
  function deskLamp(p, x, y, z) { CY(p, 0.07, 0.08, 0.03, '#2f5a9e', x, y + 0.015, z); CY(p, 0.012, 0.012, 0.3, '#2f5a9e', x, y + 0.16, z, { rz: 0.25 }); CY(p, 0.04, 0.09, 0.1, '#ffd56b', x - 0.06, y + 0.32, z); }
  function pushka(p, x, y, z, ry = 0) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
    B(g, 0.24, 0.28, 0.18, '#2f5a9e', 0, 0.14, 0); BX(g, 0.12, 0.012, 0.03, '#1a1a22', 0, 0.285, 0, { noline: true });
    PL(g, 0.2, 0.14, basic(tex('tzedaka')), 0, 0.14, 0.091); return g;
  }
  function picture(r, side, along, y, w, h, t, frame = '#b8864e') {
    const g = onWall(r, side, along, y); B(g, w + 0.1, h + 0.1, 0.05, frame, 0, 0, 0.02); g.userData.plane = PL(g, w, h, basic(t), 0, 0, 0.05); g.userData.wh = [w, h]; return g;
  }
  function windowOn(r, side, along, w = 1.2, h = 1.0, y = 1.55, curtain = '#f6d585') {
    const g = onWall(r, side, along, y);
    PL(g, w, h, basic(NIGHT ? tex('night', CH) : tex('sky')), 0, 0, 0.004);
    { const n = { n: [0, 1], s: [0, -1], w: [1, 0], e: [-1, 0] }[side], p = g.position; spots.push({ id: 'window', kind: 'window', x: p.x + n[0] * 1.0, z: p.z + n[1] * 1.0, r: 1.0, label: 'להסתכל מהחלון', room: r.id, look: { x: p.x, y: p.y, z: p.z, nx: n[0], nz: n[1], w } }); }
    for (const s of [-1, 1]) { B(g, 0.07, h + 0.1, 0.08, WHITE, s * (w / 2 + 0.01), 0, 0.03); B(g, w + 0.12, 0.07, 0.08, WHITE, 0, s * (h / 2 + 0.01), 0.03); }
    BX(g, 0.035, h, 0.03, WHITE, 0, 0, 0.02, { noline: true }); BX(g, w, 0.035, 0.03, WHITE, 0, 0, 0.02, { noline: true });
    B(g, w + 0.3, 0.06, 0.2, WHITE, 0, -h / 2 - 0.07, 0.08); // sill
    CY(g, 0.02, 0.02, w + 0.7, '#8a5a3c', 0, h / 2 + 0.16, 0.1, { rz: Math.PI / 2 });
    g.userData.curtains = [-1, 1].map(s => B(g, 0.26, h + 0.32, 0.06, curtain, s * (w / 2 + 0.2), 0.02, 0.1));
    return g;
  }
  function clock(r, side, along, y) { const g = onWall(r, side, along, y); CY(g, 0.22, 0.22, 0.05, '#ffffff', 0, 0, 0.03, { rx: Math.PI / 2, seg: 28 }); mesh(new THREE.TorusGeometry(0.22, 0.025, 8, 28), T('#2f5a9e'), 0, 0, 0.05, { p: g }); BX(g, 0.02, 0.14, 0.01, '#222', 0, 0.06, 0.06, { noline: true }); BX(g, 0.1, 0.02, 0.01, '#222', 0.04, 0, 0.06, { noline: true }); }
  function shelfOnWall(r, side, along, y, w, items) { const g = onWall(r, side, along, y); B(g, w, 0.05, 0.26, LWOOD, 0, 0, 0.13); items(g); return g; }
  // a glass display cabinet for the trophies a child has earned; 9 slots on 3 shelves
  function trophyCab(p, back) {
    for (const sx of [-1, 1]) B(p, 0.06, 1.75, 0.42, LWOOD, sx * 0.42, 0.875, -0.02); B(p, 0.9, 0.08, 0.44, LWOOD, 0, 1.73, -0.02); B(p, 0.9, 0.1, 0.42, LWOOD, 0, 0.05, -0.02); BX(p, 0.8, 1.62, 0.03, back, 0, 0.88, -0.2, { noline: true });
    for (const y of [0.12, 0.55, 1.0, 1.45]) B(p, 0.84, 0.04, 0.36, LWOOD, 0, y, 0.0);
    const glass = new THREE.MeshBasicMaterial({ color: '#dff1ff', transparent: true, opacity: 0.18, depthWrite: false });
    PL(p, 0.8, 1.6, glass, 0, 0.9, 0.2); B(p, 0.04, 0.12, 0.03, '#f0b941', 0.33, 0.9, 0.22);
    PL(p, 0.5, 0.14, basic(tex('sign', 'הארון שלי')), 0, 1.69, 0.2);
    const slots = []; for (const y of [1.47, 1.02, 0.57]) for (const x of [-0.27, 0, 0.27]) slots.push(new THREE.Vector3(x, y, 0.0));
    return { g: p, slots, items: {} };
  }
  function toyBoxAt(p) { B(p, 1.0, 0.56, 0.62, '#ffc95c', 0, 0.3, 0); B(p, 1.06, 0.08, 0.68, '#e8a63a', 0, 0.62, 0); for (const [x, c] of [[-0.25, '#e05a4f'], [0, '#4a7fc8'], [0.25, '#38b07a']]) B(p, 0.16, 0.16, 0.02, c, x, 0.32, 0.32); }
  function teddy(p, x, y, z, c = '#c98d5a') { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); SP(g, 0.13, c, 0, 0.12, 0, { s: [1, 1.1, 0.9] }); SP(g, 0.1, c, 0, 0.3, 0.01); for (const s of [-1, 1]) { SP(g, 0.04, c, s * 0.07, 0.38, 0); SP(g, 0.05, c, s * 0.11, 0.05, 0.06); } SP(g, 0.035, '#f3dcc4', 0, 0.28, 0.09); return g; }
  function negelSet(p, x, z) { const basin = CY(p, 0.26, 0.19, 0.15, '#e3ebf4', x, 0.075, z); const cup = new THREE.Group(); cup.position.set(x, 0.26, z); p.add(cup); CY(cup, 0.1, 0.08, 0.22, '#cdd8e6', 0, 0, 0); for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(0.05, 0.015, 6, 12), T('#cdd8e6'), s * 0.11, 0, 0, { p: cup, ry: Math.PI / 2 }); return { basin, cup }; }
  function counter(p, w, d = 0.65, c = '#f6efe2', top = '#cfa874') {
    B(p, w, 0.86, d, c, 0, 0.45, 0); B(p, w + 0.04, 0.06, d + 0.04, top, 0, 0.91, 0); BX(p, w - 0.04, 0.1, d - 0.08, '#9c8a70', 0, 0.05, 0.02);
    const n = Math.max(1, Math.round(w / 0.6)); for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * w / n; BX(p, 0.012, 0.66, 0.01, '#d8cdb8', x - w / n / 2 + 0.01, 0.48, d / 2 + 0.003, { noline: true }); B(p, 0.16, 0.035, 0.035, '#9fb3c8', x, 0.72, d / 2 + 0.02); }
  }
  function upperCab(r, side, along, w, c = '#f6efe2') { const g = onWall(r, side, along, 1.95); B(g, w, 0.7, 0.36, c, 0, 0, 0.18); const n = Math.max(1, Math.round(w / 0.6)); for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * w / n; B(g, 0.035, 0.14, 0.035, '#9fb3c8', x + 0.1, -0.22, 0.37); } return g; }
  function sinkOn(p, x, z, towel) { BX(p, 0.6, 0.04, 0.42, '#b8c6d4', x, 0.93, z); BX(p, 0.5, 0.03, 0.34, '#7f93a8', x, 0.945, z, { noline: true }); CY(p, 0.025, 0.025, 0.28, '#c7d3df', x, 1.06, z - 0.18); CY(p, 0.018, 0.018, 0.16, '#c7d3df', x, 1.2, z - 0.11, { rx: Math.PI / 2 }); B(p, 0.3, 0.36, 0.03, towel, x, 0.6, 0.35); }
  function candlesticks(p, x, y, z) { for (const dx of [-0.13, 0.13]) { CY(p, 0.06, 0.08, 0.03, '#d7dee8', x + dx, y + 0.015, z); CY(p, 0.022, 0.03, 0.3, '#d7dee8', x + dx, y + 0.17, z); CY(p, 0.035, 0.03, 0.04, '#d7dee8', x + dx, y + 0.34, z); CY(p, 0.018, 0.018, 0.16, '#ffffff', x + dx, y + 0.44, z); } }

  /* ---------- doorways: frames, thresholds, mezuzot (shared by both rooms) ---------- */
  const doors = [];
  let mz = 0;
  for (const o of DOORS) {
    const g = new THREE.Group(); g.visible = false; scene.add(g); o.g = g; doors.push(o);
    const H = o.line === 'z', one = o.rooms.length === 1, rc = R[o.rooms[0]];
    const rcAcross = H ? (rc.z0 + rc.z1) / 2 : (rc.x0 + rc.x1) / 2;
    const across = one ? o.c + (rcAcross < o.c ? -TH / 2 : TH / 2) : o.c, depth = (one ? TH : 2 * TH) + 0.08;
    const P = (al, ac) => H ? [al, ac] : [ac, al];
    const fm = T('#9a6542', { transparent: true }); o.fm = fm; o.frame = [];
    for (const al of [o.a - 0.07, o.b + 0.07]) { const [x, z] = P(al, across); o.frame.push(BX(g, H ? 0.14 : depth, DH + 0.14, H ? depth : 0.14, fm, x, (DH + 0.14) / 2, z, { cast: false })); }
    { const [x, z] = P((o.a + o.b) / 2, across); o.frame.push(BX(g, H ? o.b - o.a + 0.28 : depth, 0.14, H ? depth : o.b - o.a + 0.28, fm, x, DH + 0.07, z, { cast: false })); BX(g, H ? o.b - o.a : depth, 0.01, H ? depth : o.b - o.a, '#c99a66', x, 0.015, z, { noline: true, cast: false }); }
    o.signs = [];
    for (const rid of (one ? [o.rooms[0]] : o.rooms)) { // a sign facing each room, naming where the door leads
      const ri = R[rid], other = one ? null : R[o.rooms.find(q => q !== rid)], label = other ? other.name : 'החוצה';
      const ric = H ? (ri.z0 + ri.z1) / 2 : (ri.x0 + ri.x1) / 2, dir = ric > o.c ? 1 : -1, off = (one ? TH / 2 : TH) + 0.012;
      const [x, z] = P((o.a + o.b) / 2, o.c + dir * off), sg = PL(g, 1.05, 0.3, basic(tex('sign', label)), x, DH + 0.38, z, { ry: H ? (dir > 0 ? 0 : Math.PI) : (dir > 0 ? Math.PI / 2 : -Math.PI / 2) });
      o.signs.push(sg);
    }
    if (!o.noMezuzah) {
      const ri = R[o.into], intoC = H ? (ri.z0 + ri.z1) / 2 : (ri.x0 + ri.x1) / 2, dIn = intoC > o.c ? 1 : -1; // direction of walking in
      // right hand side when walking in: facing -z → +x, facing +z → -x, facing +x → +z, facing -x → -z
      const rightPos = H ? -dIn : dIn, al = rightPos > 0 ? o.b - 0.03 : o.a + 0.03;
      const ac = one ? across - dIn * 0.0 : across - dIn * (depth / 2 - 0.08); // outer handbreadth
      const [x, z] = P(al, ac);
      const m = BX(g, H ? 0.05 : 0.07, 0.34, H ? 0.07 : 0.05, '#d4dde9', x, 1.55, z, H ? { rx: dIn * 0.35 } : { rz: -dIn * 0.35 });
      SP(g, 0.022, '#2f5a9e', x, 1.66, z);
      const [sx, sz] = P(al - rightPos * 0.35, one ? across + dIn * 0.6 : across);
      spots.push({ id: 'mezuzah' + mz++, kind: 'mezuzah', x: sx, z: sz, r: 0.95, label: 'לנשק את המזוזה', mesh: m, room: o.rooms });
    }
  }

  /* ======================= ROOMS ======================= */
  const kidsRoom = (r, gender, o) => { deco.kids[gender] = { room: r.id, ...o }; };

  // ---------- boys ----------
  {
    const r = R.boys;
    const bk = put(r, -11.27, -10.6, 0, [1.1, 2.2]); bunk(bk, 1.06, 2.2, '#4a7fc8', '#38b07a');
    bed(put(r, -9.4, -11.38, Math.PI / 2, [0.85, 1.6]), 0.85, 1.6, '#e05a4f');
    teddy(r.g, -10.0, 0.66, -11.35, '#d9a35a');
    desk(put(r, -6.55, -11.47, 0, [1.3, 0.66]), 1.3, 0.66); chair(put(r, -6.55, -10.8, Math.PI, [0.46, 0.46]), '#2f5a9e');
    B(r.g, 0.2, 0.05, 0.28, '#1f2a4a', -6.85, 0.8, -11.42); B(r.g, 0.16, 0.012, 0.22, '#f0b941', -6.85, 0.83, -11.42, { noline: true }); // siddur
    for (let i = 0; i < 3; i++) B(r.g, 0.26, 0.06, 0.2, KIDBOOKS[i], -6.3, 0.8 + i * 0.06, -11.55, { ry: i * 0.2 });
    deskLamp(r.g, -5.95, 0.77, -11.6);
    const pk1 = pushka(r.g, -6.55, 0.77, -11.6);
    spots.push({ id: 'pushka', kind: 'pushka', x: -6.55, z: -10.3, r: 0.9, label: 'לשים מטבע בקופת הצדקה', mesh: pk1, room: 'boys' });
    wardrobe(put(r, -5.97, -9.1, -Math.PI / 2, [1.6, 0.6], 'e'), 1.6, 2.0, 0.6, '#cfe0f0', '#2f5a9e');
    const tb = put(r, -6.0, -6.9, -Math.PI / 2, [1.06, 0.7]); toyBoxAt(tb);
    const rg = rug(r, -8.6, -7.9, 1.45, 0, '#4a7fc8', '#9fd0f5', true);
    const cw = [windowOn(r, 'w', -7.3, 1.2, 1.0, 1.5, '#9fd0f5'), windowOn(r, 'n', -6.55, 0.95, 0.8, 1.8, '#9fd0f5')].flatMap(g => g.userData.curtains);
    const pics = [picture(r, 'n', -9.4, 1.6, 1.0, 0.75, tex('tzivos', false), '#f0b941'), picture(r, 'e', -6.9, 1.55, 0.9, 0.65, tex('alefbet'), '#e05a4f'), picture(r, 'n', -8.0, 1.7, 0.55, 0.7, tex('landscape'))];
    const shelf = shelfOnWall(r, 'e', -10.6, 1.45, 1.2, () => { });
    const custom = { r, blankets: bk.userData.blankets, rugs: rg, pics, floor: [{ x: -7.25, z: -9.6 }, { x: -10.7, z: -5.75 }], curtains: cw, floorMesh: r.floorMesh, shelf: [{ g: shelf }], furn: [{ x: -7.75, z: -11.4, ry: 0 }, { x: -11.45, z: -8.2, ry: Math.PI / 2 }, { x: -6.5, z: -5.6, ry: Math.PI }], bedAt: [-11.27, 0.9, -10.6], center: [-8.7, -8.5] };
    const ns = negelSet(r.g, -10.42, -8.85); negelSet(r.g, -8.35, -10.75);
    const mess = [['#e05a4f', -9.1, -6.9, 0], ['#4a7fc8', -7.5, -8.7, 1], ['#38b07a', -9.8, -8.0, 0], ['#a568c9', -7.3, -6.3, 1]].map(([c, x, z, s], i) => s ? SP(r.g, 0.17, c, x, 0.17, z) : B(r.g, 0.3, 0.3, 0.3, c, x, 0.15, z, { ry: i }));
    const cab = trophyCab(put(r, -11.6, -5.85, Math.PI / 2, [0.9, 0.45]), '#cfe0f0');
    spots.push({ id: 'cabinet', kind: 'cabinet', gender: 'boy', x: -10.85, z: -5.85, r: 0.9, label: 'הארון האישי שלי', room: 'boys', at: new THREE.Vector3(-11.6, 1.1, -5.85) });
    spots.push({ id: 'wardrobe', kind: 'wardrobe', gender: 'boy', x: -6.75, z: -9.1, r: 0.9, label: 'ארון הבגדים — להחליף בגדים', room: 'boys', at: new THREE.Vector3(-5.97, 1.1, -9.1) });
    kidsRoom(r, 'boy', { custom, cab, dests: { toy: { x: -6.65, z: -6.9, mark: [-6.0, 1.25, -6.9] }, book: { x: -6.55, z: -10.4, mark: [-6.55, 1.45, -11.47] }, clothes: { x: -6.65, z: -9.1, mark: [-5.97, 2.35, -9.1] } }, mess, toyBox: tb, cup: ns.cup, basin: ns.basin, stand: { x: -10.97, z: -8.85 }, spawn: { x: -8.6, z: -7.0 }, area: [-11.5, -9.3, -6.6, -5.6] });
    spots.push({ id: 'toys', kind: 'toys', gender: 'boy', x: -6.9, z: -6.9, r: 1.0, label: 'לסדר את החדר — משחקון', room: 'boys' });
    spots.push({ id: 'sleep', kind: 'sleep', eve: true, gender: 'boy', x: -9.4, z: -10.2, r: 0.9, label: 'קריאת שמע ולישון 🌙', room: 'boys' });
    spots.push({ id: 'negel', kind: 'negel', gender: 'boy', x: -10.6, z: -8.4, r: 0.9, label: 'נעגל וואסער — משחקון', room: 'boys' });
  }
  // ---------- girls ----------
  {
    const r = R.girls;
    const gb = [...bed(put(r, -4.75, -10.85, 0, [1.0, 2.0]), 1.0, 2.0, '#ff8fb1', '#e9dcc6'), ...bed(put(r, -2.35, -10.85, 0, [1.0, 2.0]), 1.0, 2.0, '#a568c9', '#e9dcc6')];
    teddy(r.g, -2.35, 0.66, -11.35, '#e0b07a');
    { const p = put(r, -3.55, -11.55, 0, [0.55, 0.5]); B(p, 0.55, 0.55, 0.5, '#e9dcc6', 0, 0.28, 0); deskLamp(p, 0, 0.55, -0.05); }
    bookcase(put(r, -0.4, -11.62, 0, [1.2, 0.4], 'n'), 1.2, 1.8, 0.4, '#e9dcc6', KIDBOOKS, 0.8);
    desk(put(r, 0.5, -8.6, -Math.PI / 2, [1.3, 0.66]), 1.3, 0.66, '#e9dcc6'); chair(put(r, -0.15, -8.6, Math.PI / 2, [0.46, 0.46]), '#ff8fb1');
    const pk = pushka(r.g, 0.55, 0.77, -8.15, -Math.PI / 2);
    spots.push({ id: 'pushka', kind: 'pushka', x: -0.6, z: -8.25, r: 0.9, label: 'לשים מטבע בקופת הצדקה', mesh: pk, room: 'girls' });
    for (let i = 0; i < 3; i++) B(r.g, 0.26, 0.06, 0.2, KIDBOOKS[i + 3], 0.5, 0.8 + i * 0.06, -9.0, { ry: i * 0.3 });
    wardrobe(put(r, -5.03, -7.3, Math.PI / 2, [1.6, 0.6], 'w'), 1.6, 2.0, 0.6, '#f3d9e8', '#a568c9');
    const tb = put(r, -4.95, -5.85, Math.PI / 2, [1.06, 0.7]); toyBoxAt(tb);
    { const p = put(r, 0.35, -6.2, -Math.PI / 2, [0.9, 0.6]); B(p, 0.9, 0.55, 0.55, '#ffe9c2', 0, 0.28, 0); mesh(new THREE.ConeGeometry(0.62, 0.38, 4), T('#e05a4f'), 0, 0.74, 0, { p, ry: Math.PI / 4, s: [1, 1, 0.65] }); for (const x of [-0.22, 0.22]) BX(p, 0.16, 0.16, 0.01, '#a8dcff', x, 0.32, 0.28, { noline: true }); BX(p, 0.14, 0.24, 0.01, '#b5653a', 0, 0.12, 0.28, { noline: true }); }
    const rg = rug(r, -2.4, -7.8, 1.3, 0, '#ffc0d4', '#ffe3ec', true);
    const cw = windowOn(r, 'n', -3.55, 0.9, 0.85, 1.75, '#ffc0d4').userData.curtains;
    const pics = [picture(r, 'w', -10.3, 1.6, 0.9, 0.68, tex('tzivos', true), '#f0b941'), picture(r, 'e', -8.6, 1.65, 0.6, 0.72, tex('flowers')), picture(r, 'n', -1.45, 1.75, 0.6, 0.7, tex('landscape'))];
    const shelf = shelfOnWall(r, 'w', -8.6, 1.5, 1.0, () => { });
    const custom = { r, blankets: gb, rugs: rg, pics, floor: [{ x: -1.0, z: -5.8 }, { x: -3.55, z: -10.4 }], curtains: cw, floorMesh: r.floorMesh, shelf: [{ g: shelf }], furn: [{ x: -1.3, z: -11.4, ry: 0 }, { x: 0.5, z: -10.4, ry: -Math.PI / 2 }, { x: -4.9, z: -5.6, ry: Math.PI }], bedAt: [-3.55, 0.8, -10.85], center: [-2.25, -8.5] };
    const ns = negelSet(r.g, -4.15, -9.35);
    const mess = [['#ff8fb1', -3.3, -7.0, 0], ['#ffd56b', -1.5, -8.0, 1], ['#a568c9', -2.0, -6.2, 0], ['#38b07a', -3.9, -8.3, 1]].map(([c, x, z, s], i) => s ? SP(r.g, 0.17, c, x, 0.17, z) : B(r.g, 0.3, 0.3, 0.3, c, x, 0.15, z, { ry: i }));
    const cab = trophyCab(put(r, 0.6, -7.25, -Math.PI / 2, [0.9, 0.45]), '#f3d9e8');
    spots.push({ id: 'cabinet', kind: 'cabinet', gender: 'girl', x: -0.15, z: -7.1, r: 0.8, label: 'הארון האישי שלי', room: 'girls', at: new THREE.Vector3(0.6, 1.1, -7.25) });
    spots.push({ id: 'wardrobe', kind: 'wardrobe', gender: 'girl', x: -4.25, z: -7.3, r: 0.9, label: 'ארון הבגדים — להחליף בגדים', room: 'girls', at: new THREE.Vector3(-5.03, 1.1, -7.3) });
    kidsRoom(r, 'girl', { custom, cab, dests: { toy: { x: -4.3, z: -5.85, mark: [-4.95, 1.25, -5.85] }, book: { x: -0.4, z: -10.95, mark: [-0.4, 2.2, -11.62] }, clothes: { x: -4.4, z: -7.3, mark: [-5.03, 2.35, -7.3] } }, mess, toyBox: tb, cup: ns.cup, basin: ns.basin, stand: { x: -4.7, z: -9.35 }, spawn: { x: -2.6, z: -7.0 }, area: [-4.9, -9.2, -0.7, -5.6] });
    spots.push({ id: 'toys', kind: 'toys', gender: 'girl', x: -4.15, z: -5.85, r: 1.0, label: 'לסדר את החדר — משחקון', room: 'girls' });
    spots.push({ id: 'sleep', kind: 'sleep', eve: true, gender: 'girl', x: -3.55, z: -10.35, r: 0.9, label: 'קריאת שמע ולישון 🌙', room: 'girls' });
    spots.push({ id: 'negel', kind: 'negel', gender: 'girl', x: -4.5, z: -8.95, r: 0.9, label: 'נעגל וואסער — משחקון', room: 'girls' });
  }
  // ---------- parents ----------
  {
    const r = R.parents;
    bed(put(r, 1.75, -10.85, 0, [1.0, 2.0]), 1.0, 2.0, '#2f5a9e', '#7a4f3a');
    bed(put(r, 3.95, -10.85, 0, [1.0, 2.0]), 1.0, 2.0, '#2f5a9e', '#7a4f3a');
    { const p = put(r, 2.85, -11.55, 0, [0.55, 0.5]); B(p, 0.55, 0.55, 0.5, '#7a4f3a', 0, 0.28, 0); deskLamp(p, 0.08, 0.55, 0); B(p, 0.14, 0.04, 0.2, '#1f2a4a', -0.12, 0.58, 0.05); }
    // crib with a mobile
    const cp = put(r, 6.35, -11.4, 0, [1.3, 0.8]);
    B(cp, 1.3, 0.12, 0.8, '#ffffff', 0, 0.38, 0); B(cp, 1.2, 0.1, 0.7, '#dff1ff', 0, 0.46, 0);
    for (let i = 0; i < 8; i++) { const x = -0.6 + i * 0.172; for (const z of [-0.38, 0.38]) BX(cp, 0.04, 0.62, 0.04, '#ffffff', x, 0.72, z); }
    for (let i = 0; i < 4; i++) { const z = -0.3 + i * 0.2; for (const x of [-0.63, 0.63]) BX(cp, 0.04, 0.62, 0.04, '#ffffff', x, 0.72, z); }
    for (const z of [-0.38, 0.38]) B(cp, 1.32, 0.06, 0.07, '#ffffff', 0, 1.04, z); for (const x of [-0.63, 0.63]) B(cp, 0.07, 0.06, 0.82, '#ffffff', x, 1.04, 0);
    for (const [x, y, z] of [[-0.6, 0.2, -0.38], [0.6, 0.2, -0.38], [-0.6, 0.2, 0.38], [0.6, 0.2, 0.38]]) BX(cp, 0.06, 0.4, 0.06, '#ffffff', x, y, z);
    CY(cp, 0.012, 0.012, 0.9, '#ffffff', 0.55, 1.45, -0.38); CY(cp, 0.012, 0.012, 0.5, '#ffffff', 0.3, 1.9, -0.38, { rz: Math.PI / 2 });
    const mob = new THREE.Group(); mob.position.set(0.05, 1.78, 0); cp.add(mob); deco.mobile = mob;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; SP(mob, 0.06, ['#ffd56b', '#ff8fb1', '#7cc6ff', '#a5e07a'][i], Math.cos(a) * 0.22, -0.12, Math.sin(a) * 0.22); CY(mob, 0.004, 0.004, 0.12, '#ffffff', Math.cos(a) * 0.22, -0.04, Math.sin(a) * 0.22, { noline: true }); }
    deco.cribPos = new THREE.Vector3(6.35, 0.46, -11.4);
    spots.push({ id: 'baby', kind: 'baby', x: 6.35, z: -10.3, r: 1.1, label: 'לתת את הבקבוק לשמוליק', room: 'parents' });
    { const p = put(r, 5.2, -9.7, -0.5, [0.7, 0.7]); B(p, 0.62, 0.08, 0.6, LWOOD, 0, 0.45, 0); B(p, 0.62, 0.7, 0.07, LWOOD, 0, 0.8, -0.28, { rx: -0.15 }); for (const s of [-1, 1]) { B(p, 0.05, 0.4, 0.05, LWOOD, s * 0.27, 0.22, 0.2); B(p, 0.05, 0.4, 0.05, LWOOD, s * 0.27, 0.22, -0.2); B(p, 0.05, 0.05, 0.85, LWOOD, s * 0.27, 0.03, 0, { rx: 0.06 }); } B(p, 0.5, 0.06, 0.5, '#a5c8e8', 0, 0.5, 0.02); }
    wardrobe(put(r, 1.47, -7.3, Math.PI / 2, [1.8, 0.62], 'w'), 1.8, 2.1, 0.62, '#d9c3a0', '#8a5a3c');
    { const p = put(r, 7.05, -8.0, -Math.PI / 2, [1.4, 0.58]); B(p, 1.4, 0.88, 0.56, '#7a4f3a', 0, 0.44, 0); for (const y of [0.25, 0.6]) for (const x of [-0.35, 0.35]) B(p, 0.2, 0.035, 0.035, '#f0b941', x, y, 0.29); B(p, 0.24, 0.3, 0.16, '#f6efe2', 0.45, 1.03, 0); plant(p, 0.5, '#a5c8e8').position.set(-0.45, 0.88, 0); }
    { const g = onWall(R.parents, 'e', -8.0, 1.62); B(g, 0.84, 0.92, 0.05, '#b8864e', 0, 0, 0.02); PL(g, 0.72, 0.8, new THREE.MeshBasicMaterial({ color: '#cfe6f6' }), 0, 0, 0.05); BX(g, 0.08, 0.6, 0.004, '#ffffff', -0.15, 0.05, 0.053, { noline: true, rz: 0.5 }); }
    { const p = put(r, 1.4, -9.2, Math.PI / 2, [0.9, 0.36]); bookcase(p, 0.9, 0.9, 0.34, '#7a4f3a'); }
    rug(r, 3.7, -8.4, 2.2, 1.5, '#7a2a2a', '#c98d5a');
    windowOn(r, 'n', 2.85, 0.9, 0.85, 1.85, '#e8d5b0');
    picture(r, 'n', 5.15, 1.95, 0.9, 0.62, tex('landscape'));
    picture(r, 's', 2.2, 1.6, 0.8, 0.55, tex('jerusalem'));
    clock(r, 'w', -10.2, 1.9);
  }
  // ---------- bath (no toilet in this room) ----------
  {
    const r = R.bath;
    { const p = put(r, 9.25, -11.36, 0, [3.0, 0.96]); B(p, 3.0, 0.58, 0.95, '#ffffff', 0, 0.29, 0); BX(p, 2.7, 0.02, 0.66, '#9ed8f5', 0, 0.5, 0, { noline: true });
      for (const [x, z, s] of [[-0.8, -0.1, 0.1], [-0.6, 0.12, 0.08], [-0.95, 0.15, 0.07], [0.6, -0.1, 0.09]]) SP(p, s, '#ffffff', x, 0.53, z);
      const duck = new THREE.Group(); duck.position.set(0.2, 0.53, 0.05); p.add(duck); SP(duck, 0.09, '#ffd24a', 0, 0.04, 0, { s: [1.2, 0.9, 1] }); SP(duck, 0.06, '#ffd24a', 0.07, 0.13, 0); CY(duck, 0.015, 0.03, 0.05, '#f08a3a', 0.13, 0.12, 0, { rz: Math.PI / 2 }); deco.duck = duck;
      CY(p, 0.025, 0.025, 0.3, '#c7d3df', -1.3, 0.75, -0.4); CY(p, 0.02, 0.02, 0.18, '#c7d3df', -1.3, 0.88, -0.32, { rx: Math.PI / 2 }); }
    { const p = put(r, 7.95, -9.0, Math.PI / 2, [0.9, 0.56]); B(p, 0.9, 0.8, 0.54, '#e9f1f8', 0, 0.4, 0); BX(p, 0.94, 0.05, 0.58, '#ffffff', 0, 0.82, 0); CY(p, 0.2, 0.15, 0.1, '#ffffff', 0, 0.86, 0.02); CY(p, 0.02, 0.02, 0.22, '#c7d3df', 0, 0.98, -0.2); CY(p, 0.016, 0.016, 0.12, '#c7d3df', 0, 1.08, -0.14, { rx: Math.PI / 2 });
      CY(p, 0.07, 0.055, 0.15, '#cdd8e6', 0.32, 0.92, 0.05); B(p, 0.1, 0.16, 0.06, '#7cc6ff', -0.33, 0.93, -0.1); }
    { const g = onWall(r, 'w', -9.0, 1.65); B(g, 0.7, 0.8, 0.05, '#ffffff', 0, 0, 0.02); PL(g, 0.6, 0.7, new THREE.MeshBasicMaterial({ color: '#cfe6f6' }), 0, 0, 0.05); BX(g, 0.07, 0.5, 0.004, '#ffffff', -0.12, 0.05, 0.053, { noline: true, rz: 0.5 }); }
    { const p = put(r, 10.5, -9.4, -Math.PI / 2, [0.7, 0.66]); B(p, 0.7, 0.86, 0.64, '#f4f7fa', 0, 0.43, 0); CY(p, 0.22, 0.22, 0.03, '#b8c6d4', 0, 0.42, 0.32, { rx: Math.PI / 2, seg: 28 }); CY(p, 0.17, 0.17, 0.035, '#8fc4e8', 0, 0.42, 0.33, { rx: Math.PI / 2, seg: 28 }); B(p, 0.5, 0.08, 0.04, '#cfd8e2', 0, 0.76, 0.32); }
    { const g = onWall(r, 'e', -7.5, 1.3); CY(g, 0.02, 0.02, 1.0, '#c7d3df', 0, 0, 0.08, { rz: Math.PI / 2 }); B(g, 0.38, 0.6, 0.05, '#ff8fb1', -0.22, -0.3, 0.08); B(g, 0.38, 0.6, 0.05, '#7cc6ff', 0.22, -0.3, 0.08); }
    { const p = put(r, 10.4, -6.0, 0, [0.5, 0.5]); CY(p, 0.24, 0.2, 0.5, '#e9dcc6', 0, 0.25, 0); for (const [c, x] of [['#7cc6ff', -0.05], ['#ffffff', 0.08]]) SP(p, 0.12, c, x, 0.5, 0); }
    rug(r, 9.25, -10.35, 1.2, 0.6, '#7cc6ff', '#bfe6ff');
    spots.push({ id: 'brush', kind: 'brush', x: 8.65, z: -9.0, r: 0.8, label: 'לצחצח שיניים ולהתארגן 🪥', room: 'bath' });
    windowOn(r, 'n', 9.25, 0.7, 0.55, 2.05, '#bfe6ff');
  }
  // ---------- hall ----------
  {
    const r = R.hall;
    BX(r.g, 21, 0.02, 0.95, '#7a2a2a', -0.5, 0.02, -4.0, { noline: true, cast: false }); BX(r.g, 20.7, 0.022, 0.65, '#b0453a', -0.5, 0.022, -4.0, { noline: true, cast: false });
    picture(r, 'n', -11.0, 1.6, 0.8, 0.55, tex('landscape'));
    picture(r, 'n', -5.8, 1.6, 0.85, 0.55, tex('bracha'), '#c9a35a');
    picture(r, 'n', 0.9, 1.6, 0.9, 0.62, tex('jerusalem'));
    picture(r, 'n', 6.6, 1.6, 0.55, 0.66, tex('flowers'));
    picture(r, 's', -4.5, 1.6, 0.8, 0.55, tex('landscape'));
    picture(r, 's', 4.0, 1.6, 0.6, 0.72, tex('flowers'));
    { const p = put(r, -11.62, -4.0, Math.PI / 2, [0.9, 0.4]); B(p, 0.9, 0.05, 0.38, LWOOD, 0, 0.8, 0); for (const sx of [-1, 1]) B(p, 0.05, 0.8, 0.34, LWOOD, sx * 0.42, 0.4, 0); plant(p, 0.55).position.y = 0.82; }
    const pk = pushka(r.g, -11.62, 0.83, -3.65, Math.PI / 2);
    spots.push({ id: 'pushka', kind: 'pushka', x: -10.9, z: -3.8, r: 0.9, label: 'לשים מטבע בקופת הצדקה', mesh: pk, room: 'hall' });
    plant(put(r, 10.5, -4.0, 0, [0.45, 0.45]), 1.1);
    clock(r, 'n', -3.7, 2.1);
  }
  // ---------- living room ----------
  {
    const r = R.living;
    bookcase(put(r, -10.2, -2.62, 0, [2.6, 0.45], 'n'), 2.6, 2.35, 0.44);
    bookcase(put(r, -4.65, -2.62, 0, [2.4, 0.45], 'n'), 2.4, 2.35, 0.44);
    sofa(put(r, -11.38, 1.0, Math.PI / 2, [2.6, 0.92]), 2.6, '#7a4f9a', '#9a6fbb');
    sofa(put(r, -8.6, 4.38, Math.PI, [2.2, 0.92]), 2.2, '#2f5a9e', '#4a7fc8');
    // Abba's armchair
    const ac = put(r, -4.65, -1.65, 0, [1.1, 0.95]); sofa(ac, 1.1, '#7a2a2a', '#9a3a3a'); deco.armchair = ac;
    { const p = put(r, -5.6, -1.85, 0, [0.45, 0.45]); CY(p, 0.22, 0.22, 0.04, LWOOD, 0, 0.6, 0); CY(p, 0.04, 0.06, 0.58, LWOOD, 0, 0.3, 0); CY(p, 0.05, 0.04, 0.1, '#f6efe2', 0.05, 0.67, 0); CY(p, 0.04, 0.04, 0.02, '#a0582a', 0.05, 0.71, 0, { noline: true }); }
    floorLamp(put(r, -3.45, -1.7, 0, [0.35, 0.35]));
    { const p = put(r, -9.3, 1.0, Math.PI / 2, [1.2, 0.7]); table(p, 1.2, 0.7, 0.42, LWOOD); B(p, 0.24, 0.06, 0.32, '#1f2a4a', 0.2, 0.48, 0, { ry: 0.2 }); B(p, 0.2, 0.012, 0.28, '#f0b941', 0.2, 0.51, 0, { ry: 0.2, noline: true }); CY(p, 0.12, 0.08, 0.08, '#ffffff', -0.25, 0.49, 0); for (const [x, z, c] of [[-0.27, 0.02, '#e05a4f'], [-0.22, -0.04, '#ffd56b']]) SP(p, 0.045, c, x, 0.55, z); }
    rug(r, -8.6, 1.3, 4.4, 3.4, '#b0453a', '#e8c99a');
    // Meir's corner: blocks and a little train
    for (const [x, z, y, c] of [[-6.8, 2.8, 0.11, '#e05a4f'], [-6.55, 2.95, 0.11, '#f0b941'], [-6.68, 2.87, 0.33, '#38b07a'], [-7.0, 3.15, 0.11, '#4a7fc8']]) B(r.g, 0.22, 0.22, 0.22, c, x, y, z, { ry: x });
    { const t = new THREE.Group(); t.position.set(-7.9, 0, 3.0); t.rotation.y = 0.4; r.g.add(t); B(t, 0.34, 0.24, 0.22, '#e05a4f', 0, 0.2, 0); B(t, 0.16, 0.18, 0.2, '#2f5a9e', 0.12, 0.38, 0); CY(t, 0.04, 0.04, 0.14, '#333', -0.12, 0.38, 0); B(t, 0.28, 0.18, 0.2, '#38b07a', -0.38, 0.17, 0); for (const x of [-0.46, -0.3, -0.1, 0.1]) CY(t, 0.06, 0.06, 0.24, '#222', x, 0.07, 0, { rx: Math.PI / 2 }); }
    // the chanukiah — in the doorway, on the left side (opposite the mezuzah)
    { const p = put(r, -6.3, -2.45, 0, [0.4, 0.4]); B(p, 0.4, 0.46, 0.4, '#7a4f3a', 0, 0.23, 0);
      const ch = new THREE.Group(); ch.position.set(0, 0.46, 0); p.add(ch); const sil = '#e0c070';
      CY(ch, 0.1, 0.13, 0.03, sil, 0, 0.015, 0); CY(ch, 0.018, 0.022, 0.28, sil, 0, 0.16, 0);
      const night = chanukahNight(); deco.chanukahNight = night;
      for (let i = 0; i < 8; i++) { const x = -0.245 + i * 0.07, y = 0.3; BX(ch, Math.hypot(x, 0.14), 0.012, 0.012, sil, x / 2, 0.23, 0, { rz: Math.atan2(0.14, x), noline: true }); CY(ch, 0.016, 0.012, 0.03, sil, x, y, 0); }
      BX(ch, 0.56, 0.012, 0.02, sil, 0, 0.285, 0, { noline: true });
      CY(ch, 0.018, 0.014, 0.05, sil, 0, 0.36, 0.04); // shamash, higher
      const flameMat = new THREE.MeshBasicMaterial({ color: '#ffc341' }), flameIn = new THREE.MeshBasicMaterial({ color: '#fff4c2' });
      const lit = (x, y, z) => { CY(ch, 0.009, 0.009, 0.07, '#f7f2e6', x, y + 0.05, z, { noline: true }); const f = mesh(new THREE.SphereGeometry(0.018, 8, 6), flameMat, x, y + 0.11, z, { p: ch, noline: true, cast: false, s: [0.8, 1.7, 0.8] }); mesh(new THREE.SphereGeometry(0.009, 6, 5), flameIn, 0, -0.004, 0.006, { p: f, noline: true, cast: false }); deco.flames.push(f); };
      if (night) { lit(0, 0.38, 0.04); for (let i = 0; i < night; i++) lit(0.245 - i * 0.07, 0.31, 0); } // candles are added from the right
    }
    windowOn(r, 'w', 1.0, 1.6, 1.0, 1.65, '#e8c99a'); windowOn(r, 's', -6.0, 1.4, 1.0, 1.55, '#e8c99a');
    picture(r, 'e', -1.4, 1.65, 0.9, 0.62, tex('jerusalem'));
    picture(r, 'e', 3.7, 1.6, 0.8, 0.55, tex('landscape'));
    clock(r, 'n', -7.4, 2.45);
    plant(put(r, -11.4, 4.4, 0, [0.45, 0.45]), 1.3); plant(put(r, -3.6, 4.4, 0, [0.45, 0.45]), 1.1);
    floorLamp(put(r, -11.4, 2.75, 0, [0.35, 0.35]));
  }
  // ---------- dining room ----------
  {
    const r = R.dining;
    const tp = put(r, 0.5, 1.0, 0, [3.2, 1.3]); table(tp, 3.2, 1.3, 0.76, '#7a4f3a', '#ffffff');
    candlesticks(tp, -1.05, 0.8, -0.2); B(tp, 0.62, 0.12, 0.4, '#1f3f78', 1.05, 0.86, 0); B(tp, 0.5, 0.01, 0.3, '#f0b941', 1.05, 0.925, 0, { noline: true });
    CY(tp, 0.05, 0.03, 0.12, '#d7dee8', 0.55, 0.86, 0.2); CY(tp, 0.04, 0.04, 0.02, '#d7dee8', 0.55, 0.81, 0.2);
    for (const x of [-0.6, 0.5, 1.6]) { chair(put(r, x, -0.05, 0, [0.46, 0.46]), '#7a4f3a', '#b0453a'); chair(put(r, x, 2.05, Math.PI, [0.46, 0.46]), '#7a4f3a', '#b0453a'); }
    chair(put(r, -1.55, 1.0, Math.PI / 2, [0.46, 0.46]), '#7a4f3a', '#b0453a'); chair(put(r, 2.55, 1.0, -Math.PI / 2, [0.46, 0.46]), '#7a4f3a', '#b0453a');
    for (const [x, w] of [[-1.75, 1.9], [2.75, 1.8]]) { const p = put(r, x, -2.58, 0, [w, 0.5], 'n'); B(p, w, 0.85, 0.5, '#6b4630', 0, 0.43, 0); B(p, w - 0.1, 1.15, 0.36, '#6b4630', 0, 1.45, -0.05); BX(p, w - 0.3, 0.95, 0.01, '#cfe6f6', 0, 1.45, 0.135, { noline: true });
      for (let i = 0; i < 4; i++) { CY(p, 0.05, 0.04, 0.16, '#d7dee8', -w / 2 + 0.3 + i * (w - 0.6) / 3, 1.18, 0); CY(p, 0.03, 0.05, 0.14, '#d7dee8', -w / 2 + 0.35 + i * (w - 0.6) / 3, 1.62, 0); } B(p, w + 0.04, 0.06, 0.4, '#6b4630', 0, 2.05, -0.05); }
    { const g = onWall(r, 'w', -1.6, 2.3); PL(g, 1.1, 0.34, basic(tex('shabbos')), 0, 0, 0.02); }
    { const p = put(r, 2.4, 4.58, Math.PI, [1.6, 0.48]); B(p, 1.6, 0.8, 0.46, '#6b4630', 0, 0.4, 0); CY(p, 0.09, 0.07, 0.24, '#7cc6ff', 0.4, 0.92, 0); for (const [x, z, c] of [[0.4, 0, '#ff8fb1'], [0.33, 0.06, '#ffd56b'], [0.47, -0.04, '#ffffff']]) SP(p, 0.06, c, x, 1.08, z); }
    windowOn(r, 's', 3.0, 0.9, 0.9, 1.6, '#e3c79d');
    picture(r, 'w', -1.6, 1.6, 0.8, 0.55, tex('landscape')); picture(r, 'w', 3.6, 1.6, 0.6, 0.72, tex('flowers'));
    plant(put(r, -2.45, 4.4, 0, [0.45, 0.45]), 1.2); plant(put(r, 3.45, 4.45, 0, [0.45, 0.45]), 1.0);
    rug(r, 0.5, 1.0, 4.6, 2.8, '#2f4d7a', '#3f6aa0');
    spots.push({ id: 'dinner', kind: 'dinner', eve: true, x: 0.5, z: -0.75, r: 1.1, label: 'לשבת לארוחת ערב עם המשפחה', room: 'dining' });
  }
  // ---------- kitchen ----------
  {
    const r = R.kitchen;
    const cn = put(r, 5.55, -2.52, 0, [2.5, 0.66]); counter(cn, 2.5);
    // stove + oven + pot with steam
    BX(cn, 0.7, 0.03, 0.55, '#2b2b33', 0, 0.955, 0); for (const [x, z] of [[-0.17, -0.12], [0.17, -0.12], [-0.17, 0.12], [0.17, 0.12]]) CY(cn, 0.09, 0.09, 0.02, '#555', x, 0.975, z, { noline: true });
    BX(cn, 0.62, 0.42, 0.02, '#2b2b33', 0, 0.42, 0.335); BX(cn, 0.42, 0.22, 0.01, '#f0a050', 0, 0.44, 0.347, { noline: true }); B(cn, 0.46, 0.04, 0.04, '#9fb3c8', 0, 0.7, 0.36);
    CY(cn, 0.17, 0.15, 0.2, '#e05a4f', -0.17, 1.08, 0.12); CY(cn, 0.18, 0.18, 0.03, '#c0392b', -0.17, 1.19, 0.12); SP(cn, 0.03, '#222', -0.17, 1.22, 0.12);
    deco.steamAt = new THREE.Vector3(5.38, 1.3, -2.4);
    CY(cn, 0.12, 0.1, 0.14, '#4a7fc8', 0.17, 1.04, -0.12); B(cn, 0.4, 0.04, 0.3, '#cfa874', -0.85, 0.96, 0); for (let i = 0; i < 3; i++) SP(cn, 0.045, '#e05a4f', -0.9 + i * 0.07, 1.01, 0.02); // board with tomatoes
    { const g = onWall(r, 'n', 5.55, 1.95); B(g, 0.8, 0.34, 0.5, '#d7dee8', 0, 0.05, 0.25); }
    upperCab(r, 'n', 4.65, 0.8); upperCab(r, 'n', 6.45, 0.8);
    // fridge
    { const p = put(r, 10.35, -2.47, 0, [0.95, 0.76]); B(p, 0.95, 2.0, 0.74, '#e9f1f8', 0, 1.0, 0); BX(p, 0.9, 0.012, 0.01, '#b8c6d4', 0, 1.3, 0.373, { noline: true }); B(p, 0.05, 0.4, 0.05, '#9fb3c8', -0.36, 1.55, 0.4); B(p, 0.05, 0.4, 0.05, '#9fb3c8', -0.36, 0.95, 0.4);
      for (const [x, y, c] of [[0.1, 1.6, '#ffd56b'], [0.25, 1.5, '#7cc6ff'], [0.15, 1.1, '#ff8fb1']]) B(p, 0.1, 0.1, 0.02, c, x, y, 0.38); deco.fridge = p; }
    spots.push({ id: 'fridge', kind: 'fridge', x: 9.7, z: -1.6, r: 1.0, label: 'לקחת בקבוק חלב לשמוליק', room: 'kitchen' });
    { const p = put(r, 9.2, -2.52, 0, [1.3, 0.66]); counter(p, 1.3); B(p, 0.46, 0.3, 0.32, '#c96f4a', -0.2, 1.1, 0); B(p, 0.3, 0.2, 0.3, '#f6efe2', 0.35, 1.04, 0); }
    // long counter with two sinks: milk and meat
    const ec = put(r, 10.52, 0.7, -Math.PI / 2, [5.4, 0.66]); counter(ec, 5.4);
    sinkOn(ec, -1.2, 0, '#4a7fc8'); sinkOn(ec, 1.3, 0, '#e05a4f'); // milk (blue) and meat (red)
    { const g = onWall(r, 'e', -0.5, 1.25); PL(g, 0.45, 0.21, basic(tex('milk')), 0, 0, 0.02); } { const g = onWall(r, 'e', 2.0, 1.25); PL(g, 0.45, 0.21, basic(tex('meat')), 0, 0, 0.02); }
    { const p = new THREE.Group(); p.position.set(10.55, 0.94, 0.65); r.g.add(p); B(p, 0.4, 0.04, 0.5, '#cfd8e2', 0, 0, 0); for (let i = 0; i < 4; i++) CY(p, 0.14, 0.14, 0.02, '#ffffff', 0, 0.16, -0.18 + i * 0.12, { rz: Math.PI / 2, seg: 24 }); }
    const pk = pushka(r.g, 10.55, 0.94, 3.05, -Math.PI / 2);
    spots.push({ id: 'pushka', kind: 'pushka', x: 9.6, z: 3.05, r: 0.9, label: 'לשים מטבע בקופת הצדקה', mesh: pk, room: 'kitchen' });
    windowOn(r, 'e', 0.65, 1.1, 0.8, 1.75, '#ffd56b'); upperCab(r, 'e', -1.4, 1.1); upperCab(r, 'e', 2.7, 1.1);
    const kt = put(r, 7.3, 2.6, 0, [1.6, 1.0]); table(kt, 1.6, 1.0, 0.76, LWOOD); CY(kt, 0.2, 0.14, 0.1, '#ffffff', 0, 0.85, 0); for (const [x, z, c] of [[-0.06, 0, '#e05a4f'], [0.07, 0.04, '#ffd56b'], [0.02, -0.07, '#a5e07a']]) SP(kt, 0.07, c, x, 0.93, z);
    for (const x of [6.9, 7.7]) { chair(put(r, x, 1.75, 0, [0.46, 0.46]), LWOOD, '#38b07a'); chair(put(r, x, 3.45, Math.PI, [0.46, 0.46]), LWOOD, '#38b07a'); }
    { const p = put(r, 8.55, 2.6, -Math.PI / 2, [0.5, 0.5]); for (const sx of [-1, 1]) for (const sz of [-1, 1]) BX(p, 0.04, 0.9, 0.04, '#ffffff', sx * 0.2, 0.45, sz * 0.2); B(p, 0.44, 0.06, 0.44, '#ffffff', 0, 0.62, 0); B(p, 0.44, 0.4, 0.05, '#ffffff', 0, 0.84, -0.2); B(p, 0.5, 0.04, 0.3, '#7cc6ff', 0, 0.85, 0.28); }
    { const p = put(r, 4.55, 4.5, 0, [0.4, 0.4]); CY(p, 0.18, 0.16, 0.5, '#9fb3c8', 0, 0.25, 0); CY(p, 0.19, 0.19, 0.04, '#7f93a8', 0, 0.51, 0); }
    rug(r, 9.75, 0.65, 0.7, 1.6, '#e05a4f', '#ffb0a0');
    windowOn(r, 's', 7.3, 1.2, 0.9, 1.6, '#ffd56b');
    clock(r, 'w', -1.4, 2.0);
  }
  // ---------- entrance ----------
  {
    const r = R.entrance;
    const sr = put(r, -2.62, 7.0, Math.PI / 2, [1.3, 0.42]); B(sr, 1.3, 0.05, 0.4, WOOD, 0, 0.6, 0); B(sr, 1.3, 0.05, 0.4, WOOD, 0, 0.3, 0); for (const s of [-1, 1]) B(sr, 0.05, 0.62, 0.4, WOOD, s * 0.63, 0.31, 0);
    const shoes = []; for (const [x, y, c] of [[-0.42, 0.38, '#2c3550'], [-0.12, 0.38, '#7c5337'], [0.2, 0.68, '#e05a4f'], [0.45, 0.38, '#3b2b35'], [-0.35, 0.68, '#1d1d22']]) for (const d of [-0.07, 0.07]) { const m = B(sr, 0.12, 0.1, 0.26, c, x + d, y, 0); if (c === '#e05a4f') shoes.push(m); }
    deco.meirShoes = shoes;
    spots.push({ id: 'shoes', kind: 'shoes', x: -1.9, z: 7.0, r: 1.0, label: 'לקחת את הנעליים של מאיר', room: 'entrance' });
    spots.push({ id: 'coat', kind: 'coat', x: -1.75, z: 8.3, r: 0.75, label: 'ללבוש מעיל וכובע 🧥', room: 'entrance' });
    { const p = put(r, -2.35, 8.35, 0, [0.4, 0.4]); CY(p, 0.2, 0.22, 0.04, WOOD, 0, 0.02, 0); CY(p, 0.025, 0.03, 1.8, WOOD, 0, 0.9, 0); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; CY(p, 0.012, 0.012, 0.22, WOOD, Math.cos(a) * 0.1, 1.72, Math.sin(a) * 0.1, { rz: Math.cos(a) * 0.9, rx: -Math.sin(a) * 0.9 }); }
      B(p, 0.34, 0.8, 0.16, '#1d1d22', 0.12, 1.3, 0); B(p, 0.3, 0.7, 0.16, '#2f4d7a', -0.12, 1.32, 0.05); B(p, 0.24, 0.5, 0.14, '#4a7fc8', 0, 1.42, -0.12); }
    const con = put(r, 1.62, 6.6, -Math.PI / 2, [1.0, 0.4]); B(con, 1.0, 0.05, 0.38, LWOOD, 0, 0.85, 0); for (const s of [-1, 1]) B(con, 0.05, 0.85, 0.34, LWOOD, s * 0.47, 0.42, 0); CY(con, 0.1, 0.07, 0.05, '#c96f4a', 0.28, 0.9, 0);
    const pk = pushka(r.g, 1.62, 0.88, 6.45, -Math.PI / 2);
    spots.push({ id: 'pushka', kind: 'pushka', x: 0.85, z: 6.45, r: 0.9, label: 'לשים מטבע בקופת הצדקה', mesh: pk, room: 'entrance' });
    { const g = onWall(r, 'e', 6.6, 1.65); B(g, 0.6, 0.9, 0.05, '#b8864e', 0, 0, 0.02); PL(g, 0.5, 0.8, new THREE.MeshBasicMaterial({ color: '#cfe6f6' }), 0, 0, 0.05); }
    { const g = onWall(r, 'e', 7.9, 1.75); PL(g, 1.0, 0.31, basic(tex('welcome')), 0, 0, 0.02); }
    BX(r.g, 1.2, 0.025, 0.7, '#8a5a3c', 0.3, 0.02, 8.4, { noline: true, cast: false }); BX(r.g, 1.0, 0.027, 0.5, '#a8743c', 0.3, 0.02, 8.4, { noline: true, cast: false });
    { const p = put(r, 1.5, 8.45, 0, [0.35, 0.35]); CY(p, 0.14, 0.12, 0.5, '#2f5a9e', 0, 0.25, 0); for (const [x, c] of [[-0.04, '#e05a4f'], [0.05, '#1d1d22']]) CY(p, 0.015, 0.015, 0.8, c, x, 0.5, 0, { rz: x }); }
    plant(put(r, 1.45, 5.55, 0, [0.45, 0.45]), 1.0);
    picture(r, 'w', 5.8, 1.6, 0.5, 0.6, tex('flowers'));
  }

  /* ======================= OUTSIDE: one snowy neighbourhood — house, park, shops and schools all joined ======================= */
  const QZ = quizFor();
  deco.school = {}; deco.buses = {}; deco.shells = {}; deco.cars = []; deco.leaves = [];
  const snowMat = CT.mats.snow;
  const g = R.street.g;
  const sol = solid;
  const flat = (w, d, c, x, y, z) => BX(g, w, 0.02, d, c, x, y, z, { noline: true, cast: false });
  const ROAD = surfT('#7b7f88', 'asphalt'), WALK = surfT('#c9c6c2', 'pavers'), PAINT = mat({ color: '#eef0f2', surf: 'asphalt', surfOpt: { bump: 0.6 } });
  // roads: the home lane, the side road, the main road
  for (const [x0, z0, x1, z1] of [[-42, 12.5, 21, 17.5], [15, 17.5, 21, 50], [15, 44, 104, 50]]) flat(x1 - x0, z1 - z0, ROAD, (x0 + x1) / 2, 0.02, (z0 + z1) / 2);
  for (let x = -39; x < 13; x += 3) if (Math.abs(x - 0.3) > 3) flat(1.4, 0.15, PAINT, x, 0.03, 15);
  for (let z = 27; z < 43; z += 3) flat(0.15, 1.4, PAINT, 18, 0.03, z);
  for (let x = 24; x < 103; x += 3) if (Math.abs(x - 43) > 4 && Math.abs(x - 72.5) > 3) flat(1.4, 0.15, PAINT, x, 0.03, 47);
  for (let k = 0; k < 6; k++) flat(0.5, 4.6, PAINT, -2.0 + k * 0.9, 0.032, 15); // crossing from the house to the park
  for (let k = 0; k < 6; k++) flat(5.6, 0.5, PAINT, 18, 0.032, 20.2 + k * 0.9); // across the side road
  for (let k = 0; k < 7; k++) flat(0.5, 5.6, PAINT, 40.3 + k * 0.9, 0.032, 47); // in front of the schools
  for (let k = 0; k < 4; k++) flat(0.5, 5.6, PAINT, 71.2 + k * 0.9, 0.032, 47); // by the supermarket
  for (const [x, z, a, b] of [[-3.4, 16.2, 0.3, 2.3], [3.9, 13.85, 0.3, 2.3], [16.6, 18.8, 2.7, 0.3], [19.5, 26.1, 2.7, 0.3], [38.9, 48.4, 0.3, 2.6], [47.1, 45.6, 0.3, 2.6], [69.8, 48.4, 0.3, 2.6], [75.2, 45.6, 0.3, 2.6]]) flat(a, b, PAINT, x, 0.031, z); // where cars stop
  // sidewalks and curbs
  for (const [x0, z0, x1, z1] of [[-42, 9.6, 15, 12.5], [-42, 17.5, 15, 19.2], [13.2, 19.2, 15, 44], [21, 12.5, 23, 40], [21, 40, 104, 44], [15, 50, 104, 52.4], [13, 9.6, 21, 12.5]]) {
    flat(x1 - x0, z1 - z0, WALK, (x0 + x1) / 2, 0.026, (z0 + z1) / 2);
  }
  for (const [ax, c, a0, a1] of [['x', 12.5, -42, 15], ['x', 17.5, -42, 15], ['z', 15, 17.5, 44], ['z', 21, 12.5, 44], ['x', 44, 21, 104], ['x', 50, 15, 104]]) { const len = a1 - a0, m = (a0 + a1) / 2; if (ax === 'x') B(g, len, 0.14, 0.2, surfT('#aaa59d', 'plaster'), m, 0.06, c); else B(g, 0.2, 0.14, len, surfT('#aaa59d', 'plaster'), c, 0.06, m); }
  // the front path of our house
  flat(1.6, 0.8, surfT('#c9b59a', 'pavers'), 0.3, 0.03, 9.3);
  // shovelled snow along the kerbs
  for (const [x0, z0, x1, z1] of [[-41, 12.25, -34.5, 12.25], [-29.5, 12.25, -14, 12.25], [-12, 12.25, -5, 12.25], [9.4, 12.25, 13, 12.25], [-41, 17.8, -9, 17.8], [-7, 17.8, -3, 17.8], [10.6, 17.8, 13, 17.8], [21.3, 27, 21.3, 38], [14.7, 27, 14.7, 42], [24, 43.75, 32, 43.75], [37.6, 43.75, 40.2, 43.75], [54, 43.75, 69.5, 43.75], [82, 43.75, 85.4, 43.75], [90.6, 43.75, 101, 43.75], [22, 50.4, 33, 50.4], [47, 50.4, 64, 50.4], [75.5, 50.4, 101, 50.4]]) CT.ridge(g, x0, z0, x1, z1);

  /* --- pieces of the street --- */
  const tree = (x, z, sc = 1, block = true) => { CT.fir(g, x, z, sc * 1.25); if (block) { const q = 0.92 * sc; sol(x - q, z - q * 0.75, x + q, z + q * 0.75); sol(x - q * 0.75, z - q, x + q * 0.75, z + q); } };
  const bush = (x, z, s = 1) => { CT.bush(g, x, z, s * 1.15); sol(x - 0.5 * s, z - 0.4 * s, x + 0.5 * s, z + 0.4 * s); };
  const lamp = (x, z) => { CT.lamp(g, x, z); sol(x - 0.12, z - 0.12, x + 0.12, z + 0.12); };
  const bench = (x, z, ry = 0) => { CT.bench(g, x, z, ry); const s = Math.abs(Math.sin(ry)) > 0.5; sol(x - (s ? 0.3 : 0.9), z - (s ? 0.9 : 0.3), x + (s ? 0.3 : 0.9), z + (s ? 0.9 : 0.3)); };
  const car = CT.car;
  const pile = (x, z, s = 1) => SP(g, 0.6 * s, snowMat, x, 0.0, z, { s: [1.7, 0.32, 1.1], cast: false });

  /* --- outer walls, windows and roofs of buildings you can walk into ---
     the rooms inside have their own walls; these stand just outside them and are hidden while you are inside */
  const EXT = 0.14, OFF = 0.02;
  const wallSeg = (p, m, ax, c, a0, a1, h, cut, baseM) => {
    const parts = cut ? [[a0, cut[0]], [cut[1], a1]] : [[a0, a1]];
    for (const [s, e] of parts) { if (e - s < 0.01) continue; const len = e - s, mid = (s + e) / 2;
      if (ax === 'x') { BX(p, len, h, EXT, m, mid, h / 2, c, { cast: true }); BX(p, len + 0.02, 0.45, EXT + 0.05, baseM, mid, 0.225, c, { noline: true }); }
      else { BX(p, EXT, h, len, m, c, h / 2, mid, { cast: true }); BX(p, EXT + 0.05, 0.45, len + 0.02, baseM, c, 0.225, mid, { noline: true }); } }
    if (cut) { const len = cut[1] - cut[0], mid = (cut[0] + cut[1]) / 2, hh = h - DH - 0.12; if (ax === 'x') BX(p, len, hh, EXT, m, mid, DH + 0.12 + hh / 2, c); else BX(p, EXT, hh, len, m, c, DH + 0.12 + hh / 2, mid); }
  };
  const winOn = (p, ax, c, along, y, out, w = 1.1, h = 1.2, frame = '#f7f3ea', shutter = null) => {
    const d = out * EXT / 2, gw = new THREE.Group(); p.add(gw);
    if (ax === 'x') { gw.position.set(along, y, c + d); gw.rotation.y = out > 0 ? 0 : Math.PI; } else { gw.position.set(c + d, y, along); gw.rotation.y = out > 0 ? Math.PI / 2 : -Math.PI / 2; }
    CT.win(gw, 0, 0, 0, w, h, { frame, shutter, lit: Math.round(along * 7 + c) % 3 === 0 }); return gw;
  };
  const gable = (p, m, x, z0, z1, y, rise, thick = EXT) => { // a triangle at the end of a roof running along x
    const s = new THREE.Shape(); s.moveTo(z0, 0); s.lineTo(z1, 0); s.lineTo((z0 + z1) / 2, rise); s.lineTo(z0, 0);
    const geo = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false }); const me = new THREE.Mesh(geo, m); me.rotation.y = -Math.PI / 2; me.position.set(x + thick / 2, y, 0); me.castShadow = true; p.add(me); return me;
  };
  const roofX = (p, x0, x1, z0, z1, y, rise, color) => { // a pitched roof, ridge along x
    const hd = (z1 - z0) / 2, L = Math.hypot(hd, rise), a = Math.atan2(rise, hd), cz = (z0 + z1) / 2, cx = (x0 + x1) / 2, w = x1 - x0;
    for (const sd of [-1, 1]) { const zc = cz + sd * hd / 2; B(p, w, 0.18, L + 0.1, surfT(color, 'roof'), cx, y + rise / 2, zc, { rx: sd * a }); B(p, w + 0.05, 0.16, L * 0.66, snowMat, cx, y + rise / 2 + 0.13 + rise * 0.12, zc - sd * L * 0.12, { rx: sd * a }); }
    B(p, w + 0.1, 0.16, 0.3, snowMat, cx, y + rise + 0.04, cz);
  };
  const roofZ = (p, z0, z1, x0, x1, y, rise, color) => { // ridge along z
    const hd = (x1 - x0) / 2, L = Math.hypot(hd, rise), a = Math.atan2(rise, hd), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, d = z1 - z0;
    for (const sd of [-1, 1]) { const xc = cx + sd * hd / 2; B(p, L + 0.1, 0.18, d, surfT(color, 'roof', { swap: true }), xc, y + rise / 2, cz, { rz: -sd * a }); B(p, L * 0.66, 0.16, d + 0.05, snowMat, xc - sd * L * 0.12, y + rise / 2 + 0.13 + rise * 0.12, cz, { rz: -sd * a }); }
    B(p, 0.3, 0.16, d + 0.1, snowMat, cx, y + rise + 0.04, cz);
  };
  const doorLeaf = (p, a, b, z, color = '#b5653a', glass = '#a8dcff') => { // a front door that swings open when someone comes near
    const hinge = new THREE.Group(); hinge.position.set(a, 0, z); p.add(hinge); const w = b - a, leaf = new THREE.Group(); leaf.position.x = w / 2; hinge.add(leaf);
    const dm = glass === '#9fd0f5' ? CT.mats.paint('#5f7f95') : surfT(color, 'wood'); B(leaf, w, DH, 0.07, dm, 0, DH / 2, 0); PL(leaf, w * 0.56, 0.62, CT.mats.lit, 0, 1.55, 0.04); for (const sx of [-1, 1]) B(leaf, w * 0.34, 0.72, 0.04, dm, sx * w * 0.21, 0.62, 0.035); BX(leaf, w * 0.6, 0.04, 0.03, dm, 0, 1.22, 0.05); BX(leaf, 0.04, 0.62, 0.03, dm, 0, 1.55, 0.05); SP(leaf, 0.045, CT.mats.chrome, w / 2 - 0.13, 1.08, 0.07); bake(leaf); hinge.userData.live = true;
    deco.leaves.push({ hinge, x: (a + b) / 2, z, open: 0 }); return hinge;
  };
  function shop(id, rooms, { x0, z0, x1, z1, h, color, roof, door, sign, store, roofType = 'pitch', frame = '#f7f3ea', wall = 'stone', shutter = null, small = null, upper = null }) {
    const p = new THREE.Group(); scene.add(p); const wm = surfT(color, wall), bm = surfT('#a89e90', 'stone');
    const zs = z1 + OFF + EXT / 2, zn = z0 - OFF - EXT / 2, xw = x0 - OFF - EXT / 2, xe = x1 + OFF + EXT / 2;
    wallSeg(p, wm, 'x', zn, x0 - OFF - EXT, x1 + OFF + EXT, h, null, bm); wallSeg(p, wm, 'x', zs, x0 - OFF - EXT, x1 + OFF + EXT, h, door, bm);
    wallSeg(p, wm, 'z', xw, z0 - OFF, z1 + OFF, h, null, bm); wallSeg(p, wm, 'z', xe, z0 - OFF, z1 + OFF, h, null, bm);
    const front = zs + EXT / 2 + 0.01, dm = (door[0] + door[1]) / 2;
    if (small) { CT.shopFront(p, dm, front - 0.02, x1 - x0, { ...small, open: true, dw: 1.62 }); B(p, x1 - x0 + 0.3, 0.16, 0.34, '#efe6d6', (x0 + x1) / 2, h - 0.05, front + 0.05); const b = new THREE.Group(); b.position.set((x0 + x1) / 2, h, (z0 + z1) / 2); p.add(b); CT.building(b, x1 - x0 + 0.32, z1 - z0 + 0.32, upper.h, { ...upper, seed: Math.round(x0 * 3 + z0) }); }
    else if (store) { // a big glass shop front
      for (const [s, e] of [[x0 + 0.5, door[0] - 0.6], [door[1] + 0.6, x1 - 0.5]]) { CT.shopFront(p, (s + e) / 2, front - 0.02, e - s, { color: '#2f6b55', aw: '#3a9a6e', kind: 1 }); }
      B(p, x1 - x0, 1.05, 0.25, CT.mats.paint('#2f8a62'), (x0 + x1) / 2, h - 0.75, front + 0.1); B(p, x1 - x0 + 0.1, 0.1, 0.36, snowMat, (x0 + x1) / 2, h - 0.17, front + 0.12); for (let x = x0 + 1.5; x < x1; x += 2.6) { CY(p, 0.02, 0.02, 0.5, CT.mats.metal, x, h - 0.12, front + 0.42, { rx: 1.2 }); CY(p, 0.05, 0.13, 0.12, CT.mats.metal, x, h - 0.1, front + 0.66, { rx: 0.5 }); SP(p, 0.055, CT.mats.bulb, x, h - 0.17, front + 0.68, { cast: false }); } PL(p, 6.4, 0.9, CT.signMat('סופרמרקט השכונה', '#2f8a62', '#ffffff'), (x0 + x1) / 2, h - 0.75, front + 0.24);
    } else {
      for (let x = x0 + 1.4; x < x1 - 0.8; x += 2.3) { if (Math.abs(x - dm) > 1.5) winOn(p, 'x', zs, x, 1.65, 1, 1.0, 1.35, frame, shutter); if (h > 5) winOn(p, 'x', zs, x, 4.35, 1, 1.0, 1.35, frame, shutter); }
      if (sign) { B(p, 3.6, 0.8, 0.12, frame, dm, DH + 0.62, front + 0.04); PL(p, 3.4, 0.68, basic(tex('sign', sign)), dm, DH + 0.62, front + 0.11); }
      B(p, 2.2, 0.12, 0.8, frame, dm, DH + 0.15, front + 0.4); B(p, 2.2, 0.1, 0.78, snowMat, dm, DH + 0.24, front + 0.4); // little roof over the door
    }
    if (!small) for (const sd of [-1, 1]) for (let z = z0 + 1.6; z < z1 - 1; z += 2.6) { winOn(p, 'z', sd < 0 ? xw : xe, z, 1.5, sd, 1.0, 1.1, frame); if (h > 5) winOn(p, 'z', sd < 0 ? xw : xe, z, 4.0, sd, 1.0, 1.1, frame); }
    if (small) { /* the floors above are the roof */ } else if (roofType === 'flat') { B(p, x1 - x0 + 0.6, 0.3, z1 - z0 + 0.6, '#e6ebf2', (x0 + x1) / 2, h + 0.15, (z0 + z1) / 2); B(p, x1 - x0 + 0.5, 0.12, z1 - z0 + 0.5, snowMat, (x0 + x1) / 2, h + 0.35, (z0 + z1) / 2); }
    else { roofX(p, x0 - 0.5, x1 + 0.5, z0 - 0.5, z1 + 0.5, h, 2.0, roof); for (const x of [xw, xe]) gable(p, wm, x, z0 - OFF, z1 + OFF, h, 1.95); }
    doorLeaf(p, door[0], door[1], front - 0.02, '#8a5a3c', store ? '#9fd0f5' : '#a8dcff'); if (!small) CT.icicles(p, x0 - 0.3, x1 + 0.3, h + 0.02, z1 + (roofType === 'flat' ? 0.36 : 0.62));
    for (const sd of [-1, 1]) if (!store && !small) { const lx = dm + sd * 1.25; B(p, 0.12, 0.3, 0.12, CT.mats.metal, lx, 2.05, front + 0.12); SP(p, 0.09, CT.mats.bulb, lx, 1.98, front + 0.16, { cast: false }); CT.planter(p, dm + sd * 1.85, front + 0.38); }
    deco.shells[id] = { g: p, rooms, door: { x: dm, z: front } };
  }
  /* our house: the outside walls of all the rooms together */
  {
    const p = new THREE.Group(); scene.add(p); const wm = surfT('#ecdcbd', 'siding'), bm = surfT('#a89e90', 'stone'), H = 3.3, roofC = '#a84a36';
    const n = -12 - OFF - EXT / 2, w = -12 - OFF - EXT / 2, e = 11 + OFF + EXT / 2, s = 5 + OFF + EXT / 2;
    wallSeg(p, wm, 'x', n, -12 - OFF - EXT, 11 + OFF + EXT, H, null, bm);
    wallSeg(p, wm, 'z', w, -12 - OFF, 5 + OFF, H, null, bm); wallSeg(p, wm, 'z', e, -12 - OFF, 5 + OFF, H, null, bm);
    wallSeg(p, wm, 'x', s, -12 - OFF - EXT, -3 - OFF, H, null, bm); wallSeg(p, wm, 'x', s, 2 + OFF, 11 + OFF + EXT, H, null, bm);
    const ew = -3 - OFF - EXT / 2, ee = 2 + OFF + EXT / 2, es = 9 + OFF + EXT / 2;
    wallSeg(p, wm, 'z', ew, 5 + OFF, 9 + OFF + EXT, 3.0, null, bm); wallSeg(p, wm, 'z', ee, 5 + OFF, 9 + OFF + EXT, 3.0, null, bm);
    wallSeg(p, wm, 'x', es, -3 - OFF - EXT, 2 + OFF + EXT, 3.0, [-0.4, 1.0], bm);
    const fr = '#fbf8f0', SH = '#4f7f78';
    for (const x of [-9.6, -6.0]) winOn(p, 'x', s, x, 1.55, 1, 1.1, 1.3, fr, SH); for (const x of [6.2, 9.0]) winOn(p, 'x', s, x, 1.55, 1, 1.1, 1.3, fr, SH);
    for (const z of [-9.5, -1.0]) { winOn(p, 'z', w, z, 1.55, -1, 1.1, 1.3, fr, SH); winOn(p, 'z', e, z, 1.55, 1, 1.1, 1.3, fr, SH); }
    for (const x of [-8.7, -2.2, 4.3, 9.2]) winOn(p, 'x', n, x, 1.6, -1, 1.0, 1.2, fr, SH);
    roofX(p, -12.6, 11.6, -12.6, 5.6, H, 2.6, roofC); for (const x of [w, e]) gable(p, wm, x, -12 - OFF, 5 + OFF, H, 2.55);
    roofZ(p, 5.1, 9.7, -3.5, 2.5, 3.0, 1.2, roofC);
    { const s2 = new THREE.Shape(); s2.moveTo(-3 - OFF, 0); s2.lineTo(2 + OFF, 0); s2.lineTo(-0.5, 1.18); s2.lineTo(-3 - OFF, 0); const geo = new THREE.ExtrudeGeometry(s2, { depth: EXT, bevelEnabled: false }); const m = new THREE.Mesh(geo, wm); m.position.set(0, 3.0, es - EXT / 2); p.add(m); }
    B(p, 0.8, 1.9, 0.8, surfT('#96543f', 'brick'), 6.5, H + 2.0, -6.5); B(p, 0.95, 0.12, 0.95, '#d9d2c4', 6.5, H + 2.92, -6.5); CT.icicles(p, -12.5, -3.4, H - 0.05, 5.55); CT.icicles(p, 2.5, 11.5, H - 0.05, 5.55); deco.chimney = [6.5, H + 3.1, -6.5];
    for (const sx of [-1.1, 1.7]) { B(p, 0.12, 0.28, 0.12, CT.mats.metal, sx, 1.95, es + 0.17); SP(p, 0.085, CT.mats.bulb, sx, 1.88, es + 0.21, { cast: false }); } B(p, 0.8, 0.12, 0.8, snowMat, 6.5, H + 3.02, -6.5); // chimney
    B(p, 1.0, 0.36, 0.06, '#fff6e0', 0.3, DH + 0.45, es + EXT / 2 + 0.02); PL(p, 0.95, 0.3, basic(tex('sign', 'משפחת שלנו')), 0.3, DH + 0.45, es + EXT / 2 + 0.06);
    B(p, 1.9, 0.1, 0.9, '#8a5a3c', 0.3, DH + 0.2, es + 0.5); B(p, 1.9, 0.1, 0.88, snowMat, 0.3, DH + 0.29, es + 0.5);
    for (const x of [-0.75, 1.35]) CY(p, 0.05, 0.05, DH + 0.15, '#8a5a3c', x, (DH + 0.15) / 2, es + 0.85);
    doorLeaf(p, -0.4, 1.0, es + EXT / 2 + 0.01);
    deco.shells.house = { g: p, rooms: ['boys', 'girls', 'parents', 'bath', 'hall', 'living', 'dining', 'kitchen', 'entrance'], door: { x: 0.3, z: 9.2 } };
    const pick = new THREE.ConeGeometry(0.085, 0.12, 4);
    // the front garden: a low fence, bushes, a small snowman
    for (const [a, b] of [[-12, -0.9], [1.5, 11]]) { const len = b - a, mid = (a + b) / 2, FW = '#fbf8f0'; for (const y of [0.72, 0.34]) BX(g, len, 0.07, 0.04, FW, mid, y, 9.42); for (let x = a; x <= b + 0.01; x += 0.22) { BX(g, 0.12, 0.86, 0.035, FW, x, 0.45, 9.46); mesh(pick, T(FW), x, 0.93, 9.46, { p: g, ry: Math.PI / 4, s: [1, 1, 0.35] }); } B(g, len, 0.05, 0.1, snowMat, mid, 0.78, 9.4); sol(a, 9.38, b, 9.52); }
    for (const x of [-10.5, -7.5, -5, 4.5, 7.2, 9.8]) bush(x, 7.0, 0.9);
    CT.snowman(g, -8.5, 8.3, 1);
  }
  shop('cheder', ['cheder'], { x0: 30, z0: 30, x1: 40, z1: 40, h: 6.2, color: '#e3d8c3', roof: '#3f5f8f', door: [34.3, 35.7], sign: 'תלמוד תורה', wall: 'stone' });
  shop('gschool', ['gschool'], { x0: 46, z0: 30, x1: 56, z1: 40, h: 6.2, color: '#c98f7c', roof: '#6d5a78', door: [50.3, 51.7], sign: 'בית ספר לבנות', wall: 'brick' });
  shop('grocery', ['grocery'], { x0: 62, z0: 28, x1: 78, z1: 40, h: 5.0, color: '#d9d3c8', wall: 'plaster', door: [69.3, 70.7], store: true, roofType: 'flat' });
  shop('library', ['library'], { x0: 82, z0: 30, x1: 94, z1: 40, h: 6.0, color: '#a8624e', roof: '#4c5a50', door: [87.3, 88.7], sign: 'ספרייה', frame: '#fff6e0', wall: 'brick' });

  /* --- city buildings around (you can't go in) --- */
  const cityBlock = (x0, z0, x1, z1, h, face, opt) => { const side = face === 'w' || face === 'e', b = new THREE.Group(); b.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); b.rotation.y = { s: 0, n: Math.PI, w: -Math.PI / 2, e: Math.PI / 2 }[face]; g.add(b); CT.building(b, side ? z1 - z0 : x1 - x0, side ? x1 - x0 : z1 - z0, h, { ...opt, seed: Math.round(x0 * 3 + z0) }); sol(x0, z0, x1, z1); };
  const sg = CT.signMat;
  shop('toyshop', ['toyshop'], { x0: 23.8, z0: 32, x1: 29.4, z1: 40, h: 3.4, color: '#d8c4a4', wall: 'stone', door: [25.9, 27.3], small: { color: '#5a3f6b', aw: '#8a5fa8', kind: 1, sign: sg('צעצועים', '#5a3f6b') }, upper: { h: 8.8, wall: 'stone', color: '#d8c4a4', shutter: '#6b7f94' } });
  shop('bakery', ['bakery'], { x0: 40.5, z0: 32, x1: 45.5, z1: 40, h: 3.4, color: '#e2c79a', wall: 'plaster', door: [42.3, 43.7], small: { color: '#6b3a2e', aw: '#c9483c', kind: 0, sign: sg('מאפיית השכונה', '#6b3a2e') }, upper: { h: 5.8, wall: 'plaster', color: '#e2c79a', roof: 'mansard', shutter: '#5f7f6a' } });
  shop('judaica', ['judaica'], { x0: 56.5, z0: 32, x1: 61.5, z1: 40, h: 3.4, color: '#a65a45', wall: 'brick', door: [58.3, 59.7], small: { color: '#24476b', aw: '#2f6aa8', kind: 1, sign: sg('ספרים ויודאיקה', '#24476b') }, upper: { h: 9.2, wall: 'brick', color: '#a65a45' } });
  { // the side of the toy shop, along the side street: windows, flower boxes and a bench
    const p = new THREE.Group(); p.position.set(23.62, 0, 36); p.rotation.y = -Math.PI / 2; g.add(p); for (const y of [1.75, 5.0, 8.3]) for (const x of [-2.5, 0, 2.5]) CT.win(p, x, y, 0, 1.15, y < 2 ? 1.5 : 1.7, { lit: (y + x) % 2 < 1, shutter: y > 2 ? '#6b7f94' : null, balcony: y === 5.0 && x === 0 }); for (const x of [-2.5, 2.5]) CT.planter(p, x, 0.4); }
  CT.bench(g, 23.1, 30.9, -Math.PI / 2); sol(22.8, 30, 23.5, 31.8); sol(23.0, 32.8, 23.8, 34.2); sol(23.0, 37.8, 23.8, 39.2);
  sol(23.5, 30, 29.8, 32); sol(40, 30, 46, 32); sol(56.3, 30, 61.8, 32);
  cityBlock(78.4, 30, 81.6, 39.8, 10, 's', { wall: 'stone', color: '#e0cfae', balconies: 0.5, roof: 'mansard', roofC: '#5a4a48' });
  cityBlock(23.4, 13.5, 29.5, 29.0, 10, 'w', { wall: 'brick', color: '#b9775c', shop: { color: '#2f5a4a', aw: '#d9a13a', kind: 2, sign: sg('פרחים', '#2f5a4a') }, balconies: 0.4, roof: 'mansard' });
  // across the main road: a low hedge, trees and snow (the camera looks from this side, so nothing tall stands here)
  for (let x = 16; x < 103; x += 1.05) CT.bush(g, x, 53.2, 1.25);
  for (let x = 20; x < 102; x += 11) tree(x, 54.6, 1.3, false);
  // the synagogue, at the end of the shops
  { const b = new THREE.Group(); b.position.set(98.1, 0, 34.9); g.add(b); const ST = surfT('#ead9b4', 'stone'), TR = surfT('#f3ead6', 'plaster'), gold = new THREE.MeshStandardMaterial({ color: '#d9a93f', roughness: 0.25, metalness: 0.8 });
    BX(b, 7.4, 7.5, 9.8, ST, 0, 3.75, 0); BX(b, 7.6, 0.6, 10, surfT('#b8a98a', 'stone'), 0, 0.3, 0); B(b, 7.8, 0.3, 10.2, TR, 0, 7.55, 0); B(b, 7.6, 0.2, 10, snowMat, 0, 7.8, 0);
    CY(b, 2.1, 2.2, 1.0, TR, 0, 8.3, 0, { seg: 28 }); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; B(b, 0.35, 0.6, 0.06, CT.mats.lit, Math.sin(a) * 2.14, 8.35, Math.cos(a) * 2.14, { ry: a }); } mesh(new THREE.SphereGeometry(2.15, 36, 18, 0, 7, 0, Math.PI / 2), surfT('#5f8f8a', 'roof', { size: 1.2 }), 0, 8.8, 0, { p: b, s: [1, 0.92, 1] }); mesh(new THREE.SphereGeometry(2.2, 32, 10, 0, 7, 0, Math.PI * 0.24), snowMat, 0, 8.82, 0, { p: b, s: [1, 0.92, 1] }); CY(b, 0.03, 0.05, 0.6, gold, 0, 11.0, 0);
    { const st = new THREE.Group(); st.position.set(0, 11.5, 0); b.add(st); for (const r of [0, Math.PI]) mesh(new THREE.TorusGeometry(0.28, 0.035, 4, 3), gold, 0, 0, 0, { p: st, rz: Math.PI / 2 + r }); }
    for (const x of [-2.5, 2.5]) { CT.win(b, x, 4.1, 4.9, 1.0, 2.9, { lit: true, arch: true }); for (let k = 0; k < 6; k++) BX(b, 0.14, 0.2, 0.02, ['#3f6aa8', '#b5443e', '#3f8a5a'][k % 3], x - 0.28 + (k % 2) * 0.56, 3.1 + Math.floor(k / 2) * 0.75, 4.96); }
    for (const x of [-3.5, -1.45, 1.45, 3.5]) { CY(b, 0.17, 0.2, 5.6, TR, x, 3.2, 5.05); B(b, 0.5, 0.22, 0.45, TR, x, 6.1, 5.02); B(b, 0.52, 0.35, 0.5, TR, x, 0.35, 5.05); }
    for (const sx of [-0.5, 0.5]) { B(b, 0.98, 2.8, 0.12, surfT('#6b4028', 'wood'), sx, 1.55, 4.92); for (const y of [0.85, 2.05]) B(b, 0.66, 0.95, 0.05, surfT('#7d4e33', 'wood'), sx, y, 5.0); SP(b, 0.05, gold, sx * 0.25, 1.5, 5.03); } B(b, 2.5, 0.2, 0.3, TR, 0, 3.06, 4.95); for (const [w, y, z] of [[3.4, 0.07, 5.5], [2.9, 0.16, 5.3]]) BX(b, w, 0.14, 0.7, TR, 0, y, z);
    B(b, 4.2, 0.85, 0.12, TR, 0, 6.72, 4.96); PL(b, 4.0, 0.56, CT.signMat('בית הכנסת', '#f3ead6', '#7a4a1e'), 0, 6.72, 5.03);
    sol(94.4, 30, 101.8, 39.8); }
  spots.push({ id: 'info', kind: 'info', x: 98.1, z: 41.4, r: 1.2, label: 'בית הכנסת', room: 'street', text: 'בית הכנסת של השכונה. בשבת כל המשפחה הולכת לכאן!' });
  // the city far away
  for (let k = 0; k < 22; k++) { const x = -30 + k * 6.6, h = 14 + ((k * 7) % 5) * 3, col = ['#dfe7f3', '#f1e3d3', '#e3efe3', '#efe0ea', '#e8e8f0'][k % 5]; const bb = new THREE.Group(); bb.position.set(x, 0, -30 - (k % 3) * 3); g.add(bb); B(bb, 5.6, h, 5, col, 0, h / 2, 0); PL(bb, 5.3, h - 1, mat({ map: tex('facade', col, Math.round(h / 2.2), 3, k * 13 + 5) }), 0, h / 2, 2.52); B(bb, 5.8, 0.2, 5.2, snowMat, 0, h + 0.1, 0); }

  /* --- the park across from our house --- */
  for (const [x, z, s] of [[-24, 21, 1.2], [-20, 24, 1.4], [-24, 30, 1.1], [-22, 38, 1.3], [-17, 46, 1.2], [-9, 49, 1.4], [-2, 48, 1.1], [6, 47, 1.3], [11, 41, 1.2], [11, 32, 1.1], [10.5, 23, 1.3], [-13, 21.5, 1.0], [-15, 34, 1.4], [3, 37, 1.0]]) tree(x, z, s);
  for (const [x, z, ry] of [[-10, 25, 0], [4, 25, 0], [-18, 32, Math.PI / 2], [-6, 44, Math.PI]]) bench(x, z, ry);
  for (const [x, z] of [[-14, 27], [7, 30], [-1, 41], [-20, 44]]) bush(x, z, 1.1);
  { // a slide and swings
    const sl = new THREE.Group(); sl.position.set(-12, 0, 39); g.add(sl); for (const sx of [-0.5, 0.5]) { CY(sl, 0.05, 0.05, 2.0, '#e05a4f', sx, 1.0, -1.2); CY(sl, 0.05, 0.05, 2.0, '#e05a4f', sx, 1.0, -0.4); } B(sl, 1.1, 0.1, 0.9, '#f0b941', 0, 2.0, -0.8); B(sl, 0.9, 0.06, 2.6, '#4a7fc8', 0, 1.0, 0.75, { rx: 0.65 }); for (let k = 0; k < 5; k++) BX(sl, 0.9, 0.05, 0.08, '#2b3240', 0, 0.35 + k * 0.38, -1.25); sol(-12.6, 37.6, -11.4, 40.6);
    const sw = new THREE.Group(); sw.position.set(-4, 0, 36); g.add(sw); for (const sx of [-1.4, 1.4]) { CY(sw, 0.06, 0.06, 2.6, '#38b07a', sx, 1.25, -0.6, { rx: 0.2 }); CY(sw, 0.06, 0.06, 2.6, '#38b07a', sx, 1.25, 0.6, { rx: -0.2 }); } CY(sw, 0.06, 0.06, 2.9, '#38b07a', 0, 2.5, 0, { rz: Math.PI / 2 });
    for (const sx of [-0.6, 0.6]) { for (const dx of [-0.22, 0.22]) CY(sw, 0.01, 0.01, 1.8, '#7f93a8', sx + dx, 1.6, 0); B(sw, 0.55, 0.06, 0.25, '#e05a4f', sx, 0.7, 0); } sol(-5.5, 35.3, -2.5, 36.7);
  }
  // the snowball range and the sledding hill
  { const tg = new THREE.Group(); tg.position.set(-6, 0, 31.2); g.add(tg); CY(tg, 0.05, 0.05, 1.2, '#6b4630', 0, 0.6, 0); for (const [r, c, z] of [[0.55, '#e05a4f', 0], [0.4, '#ffffff', 0.01], [0.25, '#e05a4f', 0.02], [0.1, '#ffffff', 0.03]]) CY(tg, r, r, 0.04, c, 0, 1.45, z, { rx: Math.PI / 2 }); for (let k = 0; k < 6; k++) SP(g, 0.14, snowMat, -7.2 + (k % 3) * 0.3, 0.12 + Math.floor(k / 3) * 0.22, 29.6); sol(-6.3, 30.9, -5.7, 31.5); }
  spots.push({ id: 'snowball', kind: 'game', game: 'snowball', x: -6, z: 29.2, r: 1.2, label: '❄️ קליעה בכדורי שלג — משחק', room: 'street' });
  { mesh(new THREE.SphereGeometry(3.4, 40, 24), snowMat, -23.2, -1.5, 31.5, { p: g, s: [1.2, 1, 1.1] }); const sl = new THREE.Group(); sl.position.set(-21.2, 0, 30.4); sl.rotation.y = -0.6; g.add(sl); B(sl, 0.6, 0.06, 1.2, '#4a7fc8', 0, 0.18, 0); for (const sx of [-0.27, 0.27]) B(sl, 0.05, 0.05, 1.3, '#d7dee8', sx, 0.06, 0.05); sol(-26, 29, -21.8, 34); }
  CT.gameGate(g, 6.6, 22.2, '🛷 מזחלות', '#c9483c'); for (const sx of [-1.45, 1.45]) sol(6.6 + sx - 0.2, 22.0, 6.6 + sx + 0.2, 22.4);
  mesh(new THREE.SphereGeometry(2.2, 36, 18), snowMat, 6.6, -1.35, 20.7, { p: g, s: [1.25, 1, 0.55] }); deco.sledAt = [8.75, 23.2];
  CT.gameGate(g, -3, 22.0, '⛸️ החלקה על הקרח', '#2f6aa8'); for (const sx of [-1.45, 1.45]) sol(-3 + sx - 0.2, 21.8, -3 + sx + 0.2, 22.2);
  CT.gameGate(g, -6, 32.6, '❄️ כדורי שלג', '#3f8a5a'); for (const sx of [-1.45, 1.45]) sol(-6 + sx - 0.2, 32.4, -6 + sx + 0.2, 32.8);
  spots.push({ id: 'sled', kind: 'game', game: 'sled', x: 6.6, z: 23.5, r: 1.6, label: '🛷 לגלוש במזחלת!', room: 'street' });
  spots.push({ id: 'sled2', kind: 'game', game: 'sled', x: -20.6, z: 29.0, r: 1.2, label: '🛷 מזחלות במורד הגבעה — משחק', room: 'street' });
  flat(60, 90, snowMat, -72, -0.02, 22); flat(60, 5, ROAD, -72, 0.02, 15); flat(60, 2.9, WALK, -72, 0.026, 11.05); flat(60, 1.7, WALK, -72, 0.026, 18.35); for (const [x, z, s] of [[-46, 6, 1.5], [-50, 1, 1.7], [-54, 7, 1.4], [-47, -4, 1.6], [-59, 3, 1.8], [-46, 22, 1.4], [-51, 26, 1.7], [-47, 32, 1.5], [-56, 21, 1.6], [-48, 41, 1.6], [-64, 8, 1.7], [-62, 25, 1.8]]) tree(x, z, s, false); // the street goes on
  // the stone study hall at the end of our street: behind its door, the city of the Mishnah
  CT.studyHall(g, -32, 3.2, deco); sol(-37.2, -1.4, -26.8, 7.8); for (const x of [-35.0, -33.4, -30.6, -29.0]) sol(x - 0.3, 8.3, x + 0.3, 8.9); spots.push({ id: 'mishna', kind: 'mishna', x: -32, z: 9.4, r: 1.5, label: '📜 להיכנס לבית המדרש', room: 'street' });
  for (const [x, z, s] of [[-39.4, 3, 1.3], [-40, 8, 1.0], [-39.6, -4, 1.4], [-25.6, -4, 1.1], [-38, 23, 1.3], [-33, 28, 1.2], [-39, 32, 1.4], [-30, 36, 1.1], [-37, 41, 1.3], [-30, 46, 1.2]]) tree(x, z, s); bench(-34, 22, 0); bush(-29, 22.5, 1.1); bush(-35.5, 35, 1.2); for (const x of [-37.4, -26.4]) { CT.bareTree(g, x, 11.2, 1.2); sol(x - 0.2, 11, x + 0.2, 11.4); }
  // the snowman place
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; SP(g, 0.12, '#9fc8ef', 2 + Math.cos(a) * 0.9, 0.05, 30 + Math.sin(a) * 0.9, { s: [1, 0.4, 1], noline: true }); } deco.snowSite = new THREE.Vector3(2, 0, 30);
  spots.push({ id: 'snowgame', kind: 'snowgame', x: 2, z: 28.4, r: 1.2, label: 'לבנות איש שלג — משחקון', room: 'street' });
  { const sl = new THREE.Group(); sl.position.set(-0.5, 0, 31.5); sl.rotation.y = 0.5; g.add(sl); B(sl, 0.6, 0.06, 1.2, '#e05a4f', 0, 0.18, 0); for (const sx of [-0.27, 0.27]) B(sl, 0.05, 0.05, 1.3, '#d7dee8', sx, 0.06, 0.05); }
  for (let k = 0; k < 30; k++) pile(-25 + (k * 3.7) % 38, 19.8 + ((k * 13) % 30), 0.6 + (k % 3) * 0.2);
  // gardens around the house
  for (const [x, z, s] of [[-24, -10, 1.3], [-20, -6, 1.1], [-15, -10.5, 1.2], [12.4, -10.5, 1.0], [12.4, -4, 1.1], [12.4, 3, 1.0]]) tree(x, z, s);
  for (let x = -24; x < 24; x += 1.2) BX(g, 0.08, 1.2, 0.08, '#8a5a3c', x, 0.6, -12.5, { noline: true }); BX(g, 50, 0.08, 0.06, '#8a5a3c', 0, 1.0, -12.5, { noline: true });
  // lamps, benches, bins along the roads
  for (let x = -40; x < 14; x += 9) { if (x === -31) continue; lamp(x, 12.2); if (Math.abs(x + 4) > 1) lamp(x + 4.5, 17.9); }
  for (let z = 22; z < 43; z += 8) { lamp(14.5, z); lamp(21.6, z + 4); }
  for (let x = 25; x < 102; x += 9) { if (Math.abs(x - 43) > 3) lamp(x, 43.6); if (Math.abs(x - 70) > 2) lamp(x + 4.5, 50.6); }
  for (const x of [26, 32, 38.4, 55.5, 59, 64.5, 84.6, 91.6, 96]) { CT.bareTree(g, x, 43.0, 1.15); sol(x - 0.2, 42.8, x + 0.2, 43.2); }
  for (const [x, z] of [[-22.6, 11.2], [-9.5, 11.4], [11.2, 11.4]]) { CT.bareTree(g, x, z, 1.2); sol(x - 0.2, z - 0.2, x + 0.2, z + 0.2); }
  for (const [x, z] of [[33, 40.6], [56.4, 40.7], [81.9, 40.6]]) { CT.bin(g, x, z); sol(x - 0.2, z - 0.2, x + 0.2, z + 0.2); } for (const [x, z] of [[62, 43.3], [22.4, 41.6], [-16, 12.0]]) { CT.hydrant(g, x, z); sol(x - 0.15, z - 0.15, x + 0.15, z + 0.15); }
  for (const x of [47.2, 85.6]) bench(x, 40.9, 0);
  for (let k = 0; k < 40; k++) pile(16 + (k * 2.3) % 86, k % 2 ? 51.9 : 43.7, 0.5);
  for (const [a, b, c2, d] of ROADS) sol(a, b, c2, d); // the road itself: you cross only at the crossings
  // outer edges: where you can't walk
  sol(-43, -22, -42, 66); sol(102.2, -22, 104, 44); sol(102.2, 50, 104, 66); sol(-42.5, -22, 24, -12.45); sol(23, -22, 104, 28); sol(-42, 52.6, 104, 66); sol(56.3, 28, 62, 30); sol(78, 28, 82, 30); sol(94, 28, 104, 30);
  sol(40, 28, 46, 31); sol(29.5, 28, 30, 30.5);

  /* --- the bus: line 5, from our street to the schools and back --- */
  const makeBus = () => {
    const bus = new THREE.Group(); g.add(bus); bus.visible = false;
    const door = CT.busBody(bus, basic(tex('busfront'))); bus.userData.live = true;
    return { g: bus, door };
  };
  deco.traffic = makeTraffic({ g, makeBus }); buildSignals(g, sol);
  const shelter = (x, z, ry, name) => {
    const st = new THREE.Group(); st.position.set(x, 0, z); st.rotation.y = ry; g.add(st);
    for (const sx of [-1.4, 1.4]) CY(st, 0.05, 0.05, 2.5, '#2b3240', sx, 1.25, -0.5);
    B(st, 3.2, 0.12, 1.4, '#2f5a9e', 0, 2.55, -0.1); B(st, 3.25, 0.1, 1.45, snowMat, 0, 2.66, -0.1); { const gl = new THREE.MeshStandardMaterial({ color: '#cfe4f0', roughness: 0.05, transparent: true, opacity: 0.32 }); PL(st, 3.0, 2.0, gl, 0, 1.4, -0.75); for (const sx of [-1.45, 1.45]) PL(st, 0.8, 2.0, gl, sx, 1.4, -0.4, { ry: Math.PI / 2 }); }
    B(st, 2.2, 0.08, 0.4, '#8a5a3c', 0, 0.5, -0.45); B(st, 2.2, 0.06, 0.42, snowMat, 0, 0.56, -0.45);
    CY(st, 0.04, 0.04, 2.8, '#7f93a8', 2.0, 1.4, 0.2); { const sg = new THREE.Group(); sg.position.set(2.0, 2.7, 0.2); st.add(sg); CY(sg, 0.32, 0.32, 0.05, '#38b07a', 0, 0, 0, { rx: Math.PI / 2 }); PL(sg, 0.5, 0.36, basic(tex('busnum')), 0, 0, 0.03); }
    PL(st, 1.6, 0.4, basic(tex('sign', name)), 0, 2.25, -0.72);
  };
  for (const [x, z, ry, n] of [[6, 11.0, 0, 'תחנה: הבית'], [8.6, 19.6, Math.PI, 'תחנה: הבית'], [50.2, 42.2, 0, 'תחנה: בתי הספר'], [36.2, 52.0, Math.PI, 'תחנה: בתי הספר'], [78.4, 42.2, 0, 'תחנה: הסופר'], [67.2, 52.0, Math.PI, 'תחנה: הסופר']]) { shelter(x, z, ry, n); const k = ry ? 1 : -1; sol(x - 1.5, z + k * 0.35, x + 1.5, z + k * 0.8); }
  for (const [L, s] of [['east', 'home'], ['east', 'school'], ['west', 'super'], ['west', 'school']]) { const [x, z] = STOPS[L][s].w; spots.push({ id: 'bus', kind: 'bus', line: L, stop: s, x, z, r: 1.5, label: 'לחכות לאוטובוס 🚌', room: 'street' }); }

  { // falling snow follows the camera outside
    const N = 900, pos = new Float32Array(N * 3); for (let k = 0; k < N; k++) { pos[k * 3] = (Math.random() - 0.5) * 40; pos[k * 3 + 1] = Math.random() * 14; pos[k * 3 + 2] = (Math.random() - 0.5) * 30; }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const flakes = new THREE.Points(pg, new THREE.PointsMaterial({ color: '#ffffff', size: 0.12, transparent: true, opacity: 0.95, depthWrite: false, map: canvasTex(32, 32, (x) => { const g = x.createRadialGradient(16, 16, 1, 16, 16, 15); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); }) })); flakes.visible = false; scene.add(flakes); deco.snow = flakes;
  }
  // classrooms: the boys' Talmud Torah and the girls' school
  for (const [id, girl] of [['cheder', false], ['gschool', true]]) {
    const r = R[id], cx = (r.x0 + r.x1) / 2, acc = girl ? '#a568c9' : '#2f5a9e';
    const board = onWall(r, 'n', cx, 1.65); B(board, 3.4, 1.5, 0.08, '#8a5a3c', 0, 0, 0.03);
    PL(board, 3.15, 1.28, basic(canvasTex(512, 208, (x) => { x.fillStyle = '#2d5a45'; x.fillRect(0, 0, 512, 208); x.direction = 'rtl'; x.textAlign = 'center'; x.fillStyle = '#f4f1e6'; x.font = 'bold 40px Arial'; x.fillText('בס״ד', 470, 36); x.font = 'bold 58px Arial'; x.fillText(QZ.name ? `פרשת ${QZ.name}` : 'שלום כיתה!', 256, 105); x.font = '34px Arial'; x.fillStyle = '#ffd56b'; x.fillText(girl ? 'בנות יקרות — בהצלחה!' : 'ילדים יקרים — בהצלחה!', 256, 168); })), 0, 0, 0.08);
    B(board, 3.2, 0.06, 0.12, '#8a5a3c', 0, -0.78, 0.08);
    const td = put(r, cx, 31.4, Math.PI, [1.7, 0.8]); desk(td, 1.7, 0.8, '#7a4f3a');
    for (let i = 0; i < 3; i++) B(r.g, 0.28, 0.06, 0.22, KIDBOOKS[i + (girl ? 3 : 0)], cx - 0.5, 0.8 + i * 0.06, 31.45, { ry: i * 0.2 });
    SP(r.g, 0.08, '#e05a4f', cx + 0.6, 0.85, 31.5);
    const pk = pushka(r.g, cx + 0.2, 0.77, 31.5);
    spots.push({ id: 'pushka', kind: 'pushka', x: cx + 0.2, z: 32.5, r: 0.7, label: 'לשים מטבע בקופת הכיתה', mesh: pk, room: id });
    for (const z of [33.6, 35.4]) for (const x of [cx - 2.9, cx, cx + 2.9]) {
      const d = put(r, x, z, 0, [1.4, 0.6]); B(d, 1.4, 0.05, 0.6, LWOOD, 0, 0.7, 0); for (const sx of [-0.62, 0.62]) B(d, 0.05, 0.7, 0.55, '#7f93a8', sx, 0.35, 0);
      B(d, 0.36, 0.02, 0.26, '#ffffff', -0.3, 0.74, 0, { ry: 0.1 }); B(d, 0.36, 0.02, 0.26, '#ffffff', 0.32, 0.74, 0, { ry: -0.15 }); CY(d, 0.012, 0.012, 0.18, '#f0b941', 0.1, 0.735, 0.1, { rz: Math.PI / 2 });
      for (const sx of [-0.35, 0.35]) chair(put(r, x + sx, z + 0.55, Math.PI), girl ? '#a568c9' : '#4a7fc8');
    }
    bookcase(put(r, r.x0 + 0.4, 32.6, Math.PI / 2, [1.6, 0.4], 'w'), 1.6, 1.9, 0.38, '#8a5a3c', KIDBOOKS);
    picture(r, 'w', 35.4, 1.6, 1.0, 0.72, tex('alefbet'), '#e05a4f');
    picture(r, 'e', 35.8, 1.6, 0.9, 0.66, tex('jerusalem'));
    windowOn(r, 'e', 32.4, 1.3, 1.0, 1.55, girl ? '#f3d9e8' : '#cfe0f0');
    clock(r, 'n', cx + 2.6, 2.3);
    plant(put(r, r.x1 - 0.45, 37.4, 0, [0.45, 0.45]), 1.1); plant(put(r, r.x0 + 0.45, 37.4, 0, [0.45, 0.45]), 1.1);
    { const g2 = onWall(r, 's', cx - 2.6, 1.5); for (let i = 0; i < 4; i++) { CY(g2, 0.02, 0.02, 0.12, '#8a5a3c', -0.6 + i * 0.4, 0.1, 0.06, { rx: Math.PI / 2 }); B(g2, 0.3, 0.38, 0.14, [acc, '#e05a4f', '#38b07a', '#f0b941'][i], -0.6 + i * 0.4, -0.15, 0.1); } }
    rug(r, cx, 34.5, 7.5, 3.4, girl ? '#e3c0dc' : '#bcd2ea');
    deco.school[girl ? 'girl' : 'boy'] = { room: id, teacherAt: [cx + 0.7, 30.65] };
    spots.push({ id: 'quiz', kind: 'quiz', x: cx - 0.3, z: 32.45, r: 0.75, label: girl ? 'חידון פרשת השבוע עם המורה' : 'חידון פרשת השבוע עם הרבי', room: id });
    spots.push({ id: 'letters', kind: 'letters', x: r.x0 + 1.1, z: 35.4, r: 0.9, label: 'תופסים אותיות — משחקון', room: id });
  }
  deco.quiz = QZ;
  spots.push({ id: 'memory', kind: 'memory', x: -9.3, z: 2.3, r: 0.8, label: 'משחק זיכרון', room: 'living' });
  // ---------- the supermarket ----------
  {
    const r = R.grocery, g = r.g;
    const prod = {}; deco.products = prod;
    const at = (id, name, ico, price, x, z, build) => { const grp = new THREE.Group(); g.add(grp); const ret = build(grp); prod[id] = { id, name, ico, price, x, z, g: grp, crate: ret && ret.isObject3D ? ret : null }; };
    const fillShelf = (p, w, levels, y0, dy, depth, zf, pal) => { const list = []; for (let l = 0; l < levels; l++) { let x = -w / 2 + 0.08; while (x < w / 2 - 0.1) { const bw = 0.14 + rnd() * 0.12, bh = 0.18 + rnd() * 0.16; list.push([x + bw / 2, y0 + l * dy + bh / 2 + 0.03, bw, bh, pal[Math.floor(rnd() * pal.length)]]); x += bw + 0.02; } }
      const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), T('#ffffff'), list.length), m4 = new THREE.Matrix4(), col = new THREE.Color(); list.forEach(([x, y, bw, bh, cc], k) => { m4.makeScale(bw, bh, depth); m4.setPosition(x, y, zf); im.setMatrixAt(k, m4); im.setColorAt(k, col.set(cc)); }); im.userData.outlineParameters = { visible: false }; im.userData.fill = true; p.add(im); };
    const PAL = ['#e05a4f', '#f0b941', '#38b07a', '#4a7fc8', '#a568c9', '#ff8fb1', '#f08a3a', '#ffffff', '#2f5a9e', '#d8392b'];
    // fridges with glass doors along the back wall
    { const p = put(r, 70, 28.62, 0, [14.6, 0.85]); CT.fridgeWall(p, 14.6); fillShelf(p, 14, 4, 0.3, 0.46, 0.3, 0.05, ['#ffffff', '#dcecff', '#ffd24a', '#7a2a5a', '#f6efe2', '#ff8fb1']); for (const [x, t] of [[-4.6, 'מוצרי חלב'], [0, 'גבינות וביצים'], [4.6, 'משקאות']]) PL(p, 2.7, 0.38, CT.signMat(t, '#2f6b55', '#fff6dc'), x, 2.57, 0.505); }
    const fr = (id, name, ico, price, x, c, shape) => at(id, name, ico, price, x, 29.75, q => { for (let k = 0; k < 6; k++) { const px = x - 0.55 + (k % 3) * 0.55, py = 0.78 + Math.floor(k / 3) * 0.46; if (shape === 'box') { B(q, 0.2, 0.32, 0.16, c[0], px, py + 0.1, 28.6); B(q, 0.2, 0.08, 0.16, c[1], px, py + 0.2, 28.61); } else if (shape === 'round') CY(q, 0.13, 0.13, 0.1, c[0], px, py + 0.03, 28.6); else { CY(q, 0.07, 0.08, 0.36, c[0], px, py + 0.14, 28.6); CY(q, 0.03, 0.03, 0.06, c[1], px, py + 0.35, 28.6); } } });
    fr('milk', 'חלב', '🥛', 5, 64.6, ['#ffffff', '#4a7fc8'], 'box'); fr('cheese', 'גבינה', '🧀', 9, 67.4, ['#ffd24a'], 'round'); fr('juice', 'מיץ ענבים', '🍇', 10, 72.6, ['#7a2a5a', '#ffffff'], 'bottle');
    at('eggs', 'ביצים', '🥚', 11, 75.4, 29.75, q => { for (let k = 0; k < 6; k++) { const px = 74.85 + (k % 3) * 0.55, py = 0.78 + Math.floor(k / 3) * 0.46; B(q, 0.26, 0.1, 0.18, '#d8c6a6', px, py + 0.05, 28.6); for (let e = 0; e < 3; e++) SP(q, 0.035, '#fff6ea', px - 0.08 + e * 0.08, py + 0.12, 28.6, { s: [1, 1.25, 1] }); } });
    // fruit and vegetables along the west wall
    const crate = (z, c, n, sc = 1) => { const p = put(r, 62.75, z, Math.PI / 2, [1.3, 0.9]); CT.produceStand(p, { 31.2: 'תפוחים|6', 32.8: 'בננות|5', 34.4: 'עגבניות|4' }[z]); for (let k = 0; k < n; k++) SP(p, 0.09 * sc, c, -0.5 + (k % 6) * 0.2, 0.95 + Math.floor(k / 6) * 0.07, -0.15 + Math.floor(k / 6) * 0.14 + (k % 2) * 0.03); return p; };
    at('apples', 'תפוחים', '🍎', 6, 64.0, 31.2, () => crate(31.2, '#e05a4f', 18));
    at('bananas', 'בננות', '🍌', 5, 64.0, 32.8, () => { const p = crate(32.8, '#f0d040', 0); for (let k = 0; k < 5; k++) mesh(new THREE.TorusGeometry(0.15, 0.045, 6, 12, Math.PI * 0.8), T('#f0d040'), -0.45 + k * 0.22, 1.0, 0, { p, rx: Math.PI / 2, rz: 0.5 }); return p; });
    at('tomatoes', 'עגבניות', '🍅', 4, 64.0, 34.4, () => crate(34.4, '#d8392b', 18, 0.9));
    { const p = put(r, 62.75, 36.0, Math.PI / 2, [1.3, 0.9]); CT.produceStand(p, 'ברוקולי|7'); for (let k = 0; k < 12; k++) SP(p, 0.1, '#5ab84a', -0.5 + (k % 6) * 0.2, 0.95, -0.1 + Math.floor(k / 6) * 0.15, { s: [1.6, 0.8, 0.8] }); deco.vegCrate = p; }
    { const a = new THREE.Group(); a.position.set(62.12, 0, 33.6); a.rotation.y = Math.PI / 2; g.add(a); CT.awning(a, 0, 2.5, 0, 6.2, '#3f8a5a'); CT.B(a, 3.9, 0.56, 0.08, '#8a5a3c', 0, 3.0, 0.04); PL(a, 3.7, 0.44, CT.signMat('פירות וירקות', '#2f6b55', '#fff6dc'), 0, 3.0, 0.09); }
    // three aisles of shelves
    const gondola = (x, label, col) => { const p = put(r, x, 34, 0, [1.0, 4.8]); CT.shelfUnit(p, col); for (const sd of [-1, 1]) { const q = new THREE.Group(); q.rotation.y = sd * Math.PI / 2; q.position.x = sd * 0.28; p.add(q); fillShelf(q, 4.6, 4, 0.15, 0.48, 0.3, 0, PAL); }
      const sg = new THREE.Group(); sg.position.set(x, 2.75, 32.6); g.add(sg); CT.aisleSign(sg, label, col); return p; };
    gondola(67.0, 'מוצרי יסוד', '#2f6b55'); gondola(70.3, 'שבת וחג', '#24476b'); gondola(73.6, 'חטיפים ומתוקים', '#a8433a'); deco.gondolas = [67.0, 70.3, 73.6];
    const onG = (id, name, ico, price, gx, side, z, build) => at(id, name, ico, price, gx + side * 1.0, z, q => build(q, gx + side * 0.42, z));
    onG('rice', 'אורז', '🍚', 7, 67.0, -1, 32.4, (q, x, z) => { for (let k = 0; k < 6; k++) { B(q, 0.16, 0.3, 0.24, '#ffffff', x, 0.4 + Math.floor(k / 3) * 0.48, z - 0.3 + (k % 3) * 0.3); B(q, 0.165, 0.1, 0.245, '#e05a4f', x, 0.36 + Math.floor(k / 3) * 0.48, z - 0.3 + (k % 3) * 0.3); } });
    onG('oil', 'שמן', '🫒', 12, 67.0, -1, 34.2, (q, x, z) => { for (let k = 0; k < 6; k++) { CY(q, 0.08, 0.09, 0.38, '#c9b53a', x, 0.38 + Math.floor(k / 3) * 0.48, z - 0.3 + (k % 3) * 0.3); CY(q, 0.03, 0.03, 0.06, '#38b07a', x, 0.6 + Math.floor(k / 3) * 0.48, z - 0.3 + (k % 3) * 0.3); } });
    onG('pasta', 'פסטה', '🍝', 6, 67.0, 1, 33.0, (q, x, z) => { for (let k = 0; k < 6; k++) B(q, 0.12, 0.26, 0.22, '#f0b941', x, 0.36 + Math.floor(k / 3) * 0.48, z - 0.3 + (k % 3) * 0.3); });
    onG('candles', 'נרות שבת', '🕯️', 8, 70.3, -1, 35.2, (q, x, z) => { for (let k = 0; k < 6; k++) B(q, 0.16, 0.16, 0.28, k % 2 ? '#1f3f78' : '#ffffff', x, 0.27 + Math.floor(k / 3) * 0.48, z - 0.3 + (k % 3) * 0.3); });
    onG('honey', 'דבש', '🍯', 9, 70.3, 1, 32.8, (q, x, z) => { for (let k = 0; k < 6; k++) { CY(q, 0.08, 0.08, 0.16, '#f0a030', x, 0.27 + Math.floor(k / 3) * 0.48, z - 0.3 + (k % 3) * 0.3); CY(q, 0.085, 0.085, 0.04, '#e05a4f', x, 0.37 + Math.floor(k / 3) * 0.48, z - 0.3 + (k % 3) * 0.3); } });
    onG('cookies', 'עוגיות', '🍪', 6, 73.6, -1, 33.4, (q, x, z) => { for (let k = 0; k < 6; k++) B(q, 0.12, 0.22, 0.26, ['#f0a030', '#a568c9'][k % 2], x, 0.32 + Math.floor(k / 3) * 0.48, z - 0.3 + (k % 3) * 0.3); });
    onG('choc', 'שוקולד', '🍫', 7, 73.6, 1, 35.0, (q, x, z) => { for (let k = 0; k < 6; k++) B(q, 0.06, 0.24, 0.16, ['#6b3a1f', '#e05a4f'][k % 2], x, 0.33 + Math.floor(k / 3) * 0.48, z - 0.3 + (k % 3) * 0.3); });
    // bakery on the east wall
    { const p = put(r, 77.35, 33.4, -Math.PI / 2, [3.4, 0.9]); CT.bakeryCase(p, 3.4); PL(p, 2.6, 0.4, CT.signMat('מאפייה', '#6b3a2e', '#fff0cc'), 0, 3.05, -0.3); }
    at('bread', 'לחם', '🍞', 6, 76.4, 32.6, q => { for (let k = 0; k < 4; k++) B(q, 0.3, 0.2, 0.2, '#c9884a', 77.25, 0.98, 32.0 + k * 0.38); });
    at('challah', 'חלה', '🥖', 8, 76.4, 34.3, q => { for (let k = 0; k < 4; k++) SP(q, 0.16, '#d99a4a', 77.25, 1.0, 33.75 + k * 0.38, { s: [0.9, 0.8, 1.6] }); });
    // checkouts by the doors, carts, banners
    const till = (x, staffed) => { const p = put(r, x, 37.9, 0, [2.6, 0.75]); CT.checkout(p, staffed ? 1 : 2, staffed); return p; B(p, 2.6, 0.95, 0.7, '#4a7fc8', 0, 0.48, 0); BX(p, 1.8, 0.04, 0.5, '#2b2b33', -0.3, 0.98, 0, { noline: true }); B(p, 0.45, 0.32, 0.36, '#3b3b44', 0.85, 1.12, 0); B(p, 0.4, 0.24, 0.04, '#7cc6ff', 0.85, 1.4, -0.12, { rx: -0.3 }); CY(p, 0.03, 0.03, 0.7, '#7f93a8', 1.2, 1.3, -0.3); SP(p, 0.12, new THREE.MeshBasicMaterial({ color: staffed ? '#38e07a' : '#888' }), 1.2, 1.7, -0.3, { noline: true }); return p; };
    till(65.2, false); till(74.4, true);
    { const p = put(r, 74.4 - 1.5, 37.8, 0, [0.4, 0.4]); CT.candyRack(p); }
    for (let k = 0; k < 4; k++) CT.cart(g, 63.2 + k * 0.3, 38.95, Math.PI / 2);
    CT.BX(g, 1.9, 0.02, 1.2, surfT('#5a5048', 'carpet'), 70, 0.02, 39.2, { cast: false });
    solid(62.9, 38.4, 64.5, 39.4);
    deco.shopkeeperAt = [74.4, 38.65];
    picture(r, 's', 66.5, 2.2, 2.4, 0.6, tex('storesign'), '#38b07a');
    windowOn(r, 'e', 37.6, 1.2, 0.9, 1.8, '#ffffff');
    spots.push({ id: 'shoplist', kind: 'shoplist', x: 74.0, z: 36.8, r: 0.8, label: 'רשימת קניות של אמא — משחקון', room: 'grocery', pay: [74.0, 36.8] });
    spots.push({ id: 'treats', kind: 'treats', x: 72.6, z: 36.9, r: 0.7, label: 'לקנות לי משהו טעים', room: 'grocery' });
  }
  // ---------- the library ----------
  {
    const r = R.library, g = r.g;
    for (const [x, z, ry, w] of [[84.2, 30.45, 0, 3.6], [88, 30.45, 0, 3.6], [91.8, 30.45, 0, 3.6]]) bookcase(put(r, x, z, ry, [w, 0.45], 'n'), w, 2.5, 0.42, '#8a5a3c', KIDBOOKS.concat(SEFORIM.slice(0, 3)), 0.95);
    for (const z of [32.6, 35.6]) bookcase(put(r, 82.45, z, Math.PI / 2, [2.6, 0.45], 'w'), 2.6, 2.3, 0.42, '#8a5a3c', KIDBOOKS, 0.95);
    bookcase(put(r, 93.55, 32.2, -Math.PI / 2, [2.6, 0.45], 'e'), 2.6, 2.3, 0.42, '#8a5a3c', KIDBOOKS, 0.95);
    // a free-standing low shelf in the middle, and a display of picture books
    { const p = put(r, 87.2, 34.3, 0, [3.0, 0.8]); bookcase(p, 3.0, 1.2, 0.38, '#c99a66', KIDBOOKS, 0.9); const q = new THREE.Group(); q.rotation.y = Math.PI; p.add(q); bookcase(q, 3.0, 1.2, 0.38, '#c99a66', KIDBOOKS, 0.9); }
    { const p = put(r, 90.6, 34.3, 0, [1.2, 0.8]); B(p, 1.2, 0.9, 0.7, '#e05a4f', 0, 0.45, 0); for (let k = 0; k < 3; k++) { B(p, 0.32, 0.42, 0.03, KIDBOOKS[k + 1], -0.38 + k * 0.38, 1.12, 0.12, { rx: -0.35 }); B(p, 0.32, 0.42, 0.03, KIDBOOKS[k + 3], -0.38 + k * 0.38, 1.12, -0.12, { rx: 0.35 }); } }
    // reading corner
    rug(r, 85.0, 37.4, 1.6, 0, '#f0b941', '#ffe39a', true);
    for (const [x, z, c] of [[84.0, 36.9, '#e05a4f'], [85.9, 36.6, '#4a7fc8'], [84.4, 38.5, '#38b07a']]) { const p = put(r, x, z, 0, [0.8, 0.8]); SP(p, 0.42, c, 0, 0.3, 0, { s: [1, 0.7, 1] }); SP(p, 0.3, c, 0, 0.48, -0.2, { s: [1.1, 0.8, 0.6] }); }
    { const p = put(r, 85.4, 37.6, 0, [0.7, 0.5]); table(p, 0.7, 0.5, 0.4, LWOOD); B(p, 0.3, 0.03, 0.22, '#ffffff', -0.1, 0.45, 0, { ry: 0.3 }); B(p, 0.26, 0.06, 0.2, '#a568c9', 0.18, 0.46, 0.05); }
    // the librarian's desk by the door
    { const p = put(r, 91.2, 38.0, 0, [2.2, 0.7]); B(p, 2.2, 0.95, 0.7, '#7a4f3a', 0, 0.48, 0); B(p, 2.3, 0.06, 0.8, '#e8d3a6', 0, 0.98, 0); for (let k = 0; k < 4; k++) B(p, 0.26, 0.06, 0.2, KIDBOOKS[k], -0.7, 1.04 + k * 0.06, 0, { ry: k * 0.2 }); B(p, 0.4, 0.3, 0.05, '#2b2b33', 0.5, 1.2, -0.1, { rx: -0.2 }); CY(p, 0.06, 0.05, 0.1, '#e05a4f', 0.0, 1.06, 0.1); }
    deco.librarianAt = [91.4, 38.85];
    { const p = put(r, 89.4, 31.8, 0, [0.9, 0.6]); B(p, 0.9, 0.5, 0.55, '#4a7fc8', 0, 0.35, 0); for (const sx of [-0.35, 0.35]) for (const sz of [-0.22, 0.22]) CY(p, 0.06, 0.06, 0.04, '#222', sx, 0.06, sz, { rz: Math.PI / 2 }); for (let k = 0; k < 7; k++) B(p, 0.07, 0.3, 0.24, KIDBOOKS[k % 7], -0.3 + k * 0.1, 0.75, 0, { rz: (k % 3 - 1) * 0.1 }); deco.bookCart = p; }
    picture(r, 'w', 37.8, 1.6, 0.9, 0.65, tex('sign', 'שקט — קוראים!'), '#8a5a3c');
    picture(r, 'e', 35.8, 1.7, 0.9, 0.66, tex('jerusalem')); windowOn(r, 'e', 37.8, 1.1, 0.9, 1.6, '#e3c79d');
    plant(put(r, 82.6, 39.4, 0, [0.45, 0.45]), 1.2); plant(put(r, 93.4, 35.2, 0, [0.45, 0.45]), 1.1);
    { const g2 = onWall(r, 'n', 88, 2.7); PL(g2, 2.4, 0.42, basic(tex('sign', 'ספריית השכונה')), 0, 0, 0.47); }
    spots.push({ id: 'books', kind: 'books', x: 85.0, z: 36.2, r: 1.1, label: 'פינת הקריאה — לבחור ספר', room: 'library' });
    spots.push({ id: 'books', kind: 'books', x: 90.6, z: 37.3, r: 0.8, label: 'הספרנית — להשאיל ספר', room: 'library' });
    spots.push({ id: 'sortbooks', kind: 'sortbooks', x: 89.4, z: 32.6, r: 0.8, label: 'מסדרים את הספרים — משחקון', room: 'library' });
  }

  buildTown({ R, g, put, onWall, solid, deco, spots, rug, pushka, walls: { wallSeg, winOn, roofX, gable, icicles: CT.icicles } });

  /* ---------- what is shown: the building you are in shows its rooms (front walls low), every other building shows its outside ---------- */
  let current = null, inside = null;
  const shellOf = id => { for (const [k, v] of Object.entries(deco.shells)) if (v.rooms.includes(id)) return k; return null; };
  for (const r of ROOMS) r.bld = shellOf(r.id);
  R.street.g.visible = true;
  function setRoom(id) { current = R[id] || null; inside = current ? current.bld : null; }
  function showAll() { current = null; inside = null; for (const r of ROOMS) { r.g.visible = true; for (const s of Object.values(r.sides)) { s.tall.visible = false; s.low.visible = true; } } for (const o of doors) o.g.visible = true; for (const v of Object.values(deco.shells)) v.g.visible = false; }
  const shown = {}; // building -> its rooms are drawn
  const roomShown = id => { const r = R[id]; return !!r && (r.outdoor || !!shown[r.bld]); };
  let t = 0;
  function update(dt, cam, me) {
    t += dt;
    const out = !current || current.outdoor;
    if (deco.snow) deco.snow.visible = out && !!current;
    if (deco.snow && deco.snow.visible) { const sn = deco.snow; sn.position.set(cam.x, 0, cam.z - 8); const a = sn.geometry.attributes.position, v = a.array; for (let i = 0; i < v.length; i += 3) { v[i + 1] -= dt * (1.2 + (i % 7) * 0.12); v[i] += Math.sin(t + i) * dt * 0.2; if (v[i + 1] < 0) v[i + 1] += 14; } a.needsUpdate = true; }
    if (!current) return;
    for (const [k, v] of Object.entries(deco.shells)) {
      const near = me ? Math.hypot(me.x - v.door.x, me.z - v.door.z) < 6 : false, isIn = k === inside;
      shown[k] = isIn || near; v.g.visible = !isIn;
      for (const id of v.rooms) { const r = R[id]; r.g.visible = shown[k]; for (const sk in r.sides) { const sd = r.sides[sk], cut = isIn && sk === 's'; sd.tall.visible = !cut; sd.low.visible = cut; } }
    }
    for (const o of doors) { const r = R[o.rooms[0]]; o.g.visible = shown[r.bld]; const H = o.line === 'z', ghost = !!(H && inside === r.bld && o.rooms.every(id => R[id].bld === inside) && o.rooms.some(id => R[id].z1 === o.c)) || (H && inside === r.bld && o.out);
      if (o.ghost !== ghost) { o.ghost = ghost; o.fm.opacity = ghost ? 0.18 : 1; o.fm.depthWrite = !ghost; for (const sg of o.signs) sg.visible = !ghost; } }
    for (const l of deco.leaves) { const want = me && Math.hypot(me.x - l.x, me.z - l.z) < 2.6 ? 1 : 0; l.open += (want - l.open) * Math.min(1, dt * 6); l.hinge.rotation.y = l.open * 1.45; }
    for (let i = 0; i < deco.flames.length; i++) { const f = deco.flames[i], k = 1 + Math.sin(t * 13 + i * 2.1) * 0.12 + Math.sin(t * 29 + i) * 0.06; f.scale.set(0.8 * (2 - k) * 0.9, 1.7 * k, 0.8); f.rotation.z = Math.sin(t * 7 + i) * 0.08; }
    if (deco.mobile) deco.mobile.rotation.y += dt * 0.5;
    if (deco.duck) { deco.duck.position.y = 0.53 + Math.sin(t * 2) * 0.012; deco.duck.rotation.y = Math.sin(t * 0.7) * 0.4; }
  }
  // join the still pieces; whatever the game moves or changes later stays separate
  { const seen = new Set(), live = (o, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 6) return; seen.add(o); if (o.isObject3D) { o.userData.live = true; return; } if (o.isMaterial || o.isTexture || ArrayBuffer.isView(o)) return; for (const v of Object.values(o)) live(v, d + 1); };
    const { shells, ...rest } = deco; live(rest, 0); for (const s of spots) if (s.mesh) s.mesh.userData.live = true; R.street.floorMesh.userData.live = true;
    for (const r of ROOMS) { for (const sd of Object.values(r.sides)) { sd.tall.userData.live = sd.low.userData.live = true; const v = sd.low.visible; sd.low.visible = true; bake(sd.tall); bake(sd.low); sd.low.visible = v; } const v = r.g.visible; r.g.visible = true; r.floorMesh.userData.live = true; bake(r.g, { chunk: r.outdoor ? 22 : 0 }); r.g.visible = v; } for (const v of Object.values(shells)) bake(v.g); }
  // window spots must not sit inside furniture
  for (const s of spots) if (s.kind === 'window') for (let k = 0; k < 10 && obstacles.some(b => s.x > b.x0 - 0.3 && s.x < b.x1 + 0.3 && s.z > b.z0 - 0.3 && s.z < b.z1 + 0.3); k++) { s.x += s.look.nx * 0.2; s.z += s.look.nz * 0.2; s.r += 0.15; }
  const rooms = ROOMS.map(r => ({ id: r.id, name: r.name, x0: r.x0, z0: r.z0, x1: r.x1, z1: r.z1 }));
  return { obstacles, spots, rooms, deco, R, setRoom, showAll, update, roomShown, get inside() { return inside; }, get current() { return current && current.id; } };
}

export function roomAt(rooms, x, z) { return rooms.find(r => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) || null; }

// keep a circle (radius rad) out of the boxes
export function collide(obstacles, p, rad) {
  for (const b of obstacles) {
    const cx = Math.max(b.x0, Math.min(p.x, b.x1)), cz = Math.max(b.z0, Math.min(p.z, b.z1));
    const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
    if (d2 < rad * rad) {
      if (d2 > 1e-6) { const d = Math.sqrt(d2), push = (rad - d); p.x += dx / d * push; p.z += dz / d * push; }
      else { const l = p.x - b.x0, r = b.x1 - p.x, u = p.z - b.z0, dn = b.z1 - p.z, m = Math.min(l, r, u, dn); if (m === l) p.x = b.x0 - rad; else if (m === r) p.x = b.x1 + rad; else if (m === u) p.z = b.z0 - rad; else p.z = b.z1 + rad; }
    }
  }
}
