// The house: nine furnished rooms. Only the room the player is in is shown;
// walls between the camera and the player drop down low so the room is always visible.
import * as THREE from 'three';
import { T, mesh, toonGrad, mat } from './chars.js';
import { RoundedBoxGeometry } from '../lib/RoundedBoxGeometry.js';
import { quizFor } from './parsha.js';

export const WH = 2.8, DH = 2.15, TH = 0.15, LOW = 0.42;

/* ---------- small helpers ---------- */
const geoCache = new Map();
const RBG = (w, h, d) => { const k = `${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)}`; if (!geoCache.has(k)) geoCache.set(k, new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.18)); return geoCache.get(k); };
const mt = c => typeof c === 'string' ? T(c) : c;
const B = (p, w, h, d, c, x, y, z, o = {}) => mesh(RBG(w, h, d), mt(c), x, y, z, { ...o, p });
const BX = (p, w, h, d, c, x, y, z, o = {}) => mesh(new THREE.BoxGeometry(w, h, d), mt(c), x, y, z, { ...o, p });
const CY = (p, rt, rb, h, c, x, y, z, o = {}) => mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg || 20), mt(c), x, y, z, { ...o, p });
const SP = (p, r, c, x, y, z, o = {}) => mesh(new THREE.SphereGeometry(r, 16, 12), mt(c), x, y, z, { ...o, p });
const PL = (p, w, h, m, x, y, z, o = {}) => mesh(new THREE.PlaneGeometry(w, h), m, x, y, z, { noline: true, cast: false, ...o, p });
const basic = (map) => new THREE.MeshBasicMaterial({ map });
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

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
  { id: 'street', name: 'הרחוב', x0: 30, z0: -12, x1: 96, z1: 20, outdoor: true, wall: '#ffffff', floor: ['snow', '#f4f8ff', '#dde8f6', 4] },
  { id: 'schoolst', name: 'רחוב בתי הספר', x0: 30, z0: 60, x1: 96, z1: 92, outdoor: true, wall: '#ffffff', floor: ['snow', '#f4f8ff', '#dde8f6', 4] },
  { id: 'cheder', name: 'התלמוד תורה', x0: 30, z0: 30, x1: 40, z1: 38, wall: '#e3eefa', wains: '#c9dcef', floor: ['planks', '#d9b27e', '#bf955f'] },
  { id: 'grocery', name: 'הסופרמרקט', x0: 62, z0: 28, x1: 78, z1: 40, wall: '#f7fbff', wains: '#d9ecf7', floor: ['tile', '#ffffff', '#e8eef5', 1.0] },
  { id: 'library', name: 'הספרייה', x0: 82, z0: 30, x1: 94, z1: 40, wall: '#fbf3e4', wains: '#e3c79d', floor: ['planks', '#c99a66', '#ad7f4f'] },
  { id: 'gschool', name: 'בית הספר', x0: 46, z0: 30, x1: 56, z1: 38, wall: '#f6e8f3', wains: '#ead0e3', floor: ['planks', '#dcb684', '#c29a66'] },
];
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
  { line: 'z', c: 9, a: -0.4, b: 1.0, rooms: ['entrance'], into: 'entrance', front: true },
  { line: 'z', c: 38, a: 34.3, b: 35.7, rooms: ['cheder'], into: 'cheder', front: true },
  { line: 'z', c: 40, a: 69.3, b: 70.7, rooms: ['grocery'], into: 'grocery', front: true },
  { line: 'z', c: 40, a: 87.3, b: 88.7, rooms: ['library'], into: 'library', front: true },
  { line: 'z', c: 38, a: 50.3, b: 51.7, rooms: ['gschool'], into: 'gschool', front: true },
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
  const hour = new Date().getHours(), NIGHT = hour >= 17 || hour < 7, CH = chanukahNight(); deco.night = NIGHT;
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
    const t = floorTex(r.floor); t.wrapS = t.wrapT = THREE.RepeatWrapping; const rep = r.floor[3] || 2; t.repeat.set((r.x1 - r.x0) / rep, (r.z1 - r.z0) / rep);
    if (r.floor[0] === 'tile') t.magFilter = THREE.NearestFilter;
    PL(r.g, r.x1 - r.x0, r.z1 - r.z0, mat({ map: t, gradientMap: toonGrad }), (r.x0 + r.x1) / 2, 0.01, (r.z0 + r.z1) / 2, { rx: -Math.PI / 2, recv: true });
  }

  /* walls: every room has its own four walls, each with a tall and a low version */
  for (const r of ROOMS) {
    if (r.outdoor) { r.sides = {}; continue; }
    const wallMat = (r.id === 'boys' || r.id === 'girls') ? mat({ color: r.wall, gradientMap: toonGrad }) : T(r.wall); r.wallMat = wallMat; const _u = 0, wainsMat = r.wains ? T(r.wains) : null, cap = T('#ffffff');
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
        mesh(new THREE.BoxGeometry(w + (d.ax === 'x' ? 0 : 0.03), 0.12, dd + (d.ax === 'x' ? 0.03 : 0)), T('#b08a62'), cx, y0 + 0.06, cz, { p: g, cast: false, noline: true });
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
    if (round) { const a = mesh(new THREE.CylinderGeometry(w, w, 0.02, 48), T(c1), x, 0.02, z, { p: r.g, noline: true, cast: false }); const b = c2 ? mesh(new THREE.CylinderGeometry(w * 0.78, w * 0.78, 0.022, 48), T(c2), x, 0.022, z, { p: r.g, noline: true, cast: false }) : null; return [a, b]; }
    else { BX(r.g, w, 0.02, d, c1, x, 0.02, z, { noline: true, cast: false }); if (c2) BX(r.g, w - 0.3, 0.022, d - 0.3, c2, x, 0.022, z, { noline: true, cast: false }); }
  };

  /* ---------- furniture builders (local coordinates, floor at y=0) ---------- */
  const WOOD = '#8a5a3c', LWOOD = '#c99a66', WHITE = '#fbfbf7';
  function bed(p, w, l, blanket, wood = WOOD, pillow = '#fff8e8') {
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
  function sofa(p, w, c, c2) {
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
    for (const s of [-1, 1]) B(g, 0.26, h + 0.32, 0.06, curtain, s * (w / 2 + 0.2), 0.02, 0.1);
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
    if (o.front) { // the front door stays closed for now
      const [x, z] = P((o.a + o.b) / 2, across); const d = new THREE.Group(); g.add(d); BX(d, H ? o.b - o.a : 0.08, DH, H ? 0.08 : o.b - o.a, '#b5653a', x, DH / 2, z);
      BX(d, 0.5, 0.6, 0.02, '#a8dcff', x, 1.5, z - 0.05, { noline: true }); SP(d, 0.05, '#f0b941', x + (o.b - o.a) / 2 - 0.15, 1.05, z - 0.07);
      solid(o.a, across - 0.1, o.b, across + 0.1); o.slab = d;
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
    windowOn(r, 'w', -7.3, 1.2, 1.0, 1.5, '#9fd0f5'); windowOn(r, 'n', -6.55, 0.95, 0.8, 1.8, '#9fd0f5');
    const pics = [picture(r, 'n', -9.4, 1.6, 1.0, 0.75, tex('tzivos', false), '#f0b941'), picture(r, 'e', -6.9, 1.55, 0.9, 0.65, tex('alefbet'), '#e05a4f'), picture(r, 'n', -8.0, 1.7, 0.55, 0.7, tex('landscape'))];
    const shelf = shelfOnWall(r, 'e', -10.6, 1.45, 1.2, () => { });
    const custom = { r, blankets: bk.userData.blankets, rugs: rg, pics, floor: [{ x: -7.25, z: -9.6 }, { x: -10.7, z: -5.75 }], shelf: [{ g: shelf }], furn: [{ x: -7.75, z: -11.4, ry: 0 }, { x: -11.45, z: -8.2, ry: Math.PI / 2 }, { x: -6.5, z: -5.6, ry: Math.PI }], bedAt: [-11.27, 0.9, -10.6], center: [-8.7, -8.5] };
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
    windowOn(r, 'n', -3.55, 0.9, 0.85, 1.75, '#ffc0d4');
    const pics = [picture(r, 'w', -10.3, 1.6, 0.9, 0.68, tex('tzivos', true), '#f0b941'), picture(r, 'e', -8.6, 1.65, 0.6, 0.72, tex('flowers')), picture(r, 'n', -1.45, 1.75, 0.6, 0.7, tex('landscape'))];
    const shelf = shelfOnWall(r, 'w', -8.6, 1.5, 1.0, () => { });
    const custom = { r, blankets: gb, rugs: rg, pics, floor: [{ x: -1.0, z: -5.8 }, { x: -3.55, z: -10.4 }], shelf: [{ g: shelf }], furn: [{ x: -1.3, z: -11.4, ry: 0 }, { x: 0.5, z: -10.4, ry: -Math.PI / 2 }, { x: -4.9, z: -5.6, ry: Math.PI }], bedAt: [-3.55, 0.8, -10.85], center: [-2.25, -8.5] };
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
    spots.push({ id: 'go', kind: 'go', x: 0.15, z: 8.2, r: 0.85, label: 'לצאת לרחוב', room: 'entrance', to: { room: 'street', x: 36, z: -0.4, h: 0 } });
  }

  /* ======================= OUTSIDE: two snowy streets joined by a bus line ======================= */
  const QZ = quizFor();
  deco.school = {}; deco.buses = {};
  const snowMat = T('#ffffff');
  function street(r, zo, buildings, extra) {
    const g = new THREE.Group(); g.position.z = zo; r.g.add(g);
    const sol = (x0, z0, x1, z1) => solid(x0, z0 + zo, x1, z1 + zo);
    BX(g, 66, 0.02, 4.5, '#6a7180', 63, 0.02, 3.75, { noline: true, cast: false });
    for (let x = 32; x < 96; x += 3) BX(g, 1.4, 0.022, 0.15, '#ffffff', x, 0.025, 3.75, { noline: true, cast: false });
    BX(g, 66, 0.04, 3.4, '#c9d2de', 63, 0.03, -0.3, { noline: true, cast: false }); BX(g, 66, 0.04, 1.6, '#c9d2de', 63, 0.03, 6.8, { noline: true, cast: false });
    for (const z of [1.45, 6.0]) BX(g, 66, 0.16, 0.16, '#b8c2cf', 63, 0.08, z, { noline: true });
    for (let x = 31; x < 96; x += 1.2) BX(g, 1.15, 0.012, 3.3, (Math.floor(x) % 2) ? '#c3ccd8' : '#cfd7e2', x, 0.05, -0.3, { noline: true, cast: false });
    sol(29, -12, 30, 20); sol(96, -12, 97, 20); sol(30, -12, 96, -10.2); sol(30, 19.5, 96, 20);
    const building = (cx, w, h, color, roofC, label, opts = {}) => {
      const d = 8, cz = -6, b = new THREE.Group(); b.position.set(cx, 0, cz); g.add(b);
      B(b, w, h, d, color, 0, h / 2, 0); B(b, w + 0.2, 0.3, d + 0.2, '#ffffff', 0, 0.15, 0);
      const front = d / 2 + 0.02;
      if (opts.flat) { // a city building: flat roof, rows of windows, balconies
        const floors = Math.max(1, Math.round((h - 3.2) / 2.1)), cols = Math.max(2, Math.round(w / 2.4)), ft = tex('facade', color, floors, cols, Math.round(cx * 7) + 3);
        PL(b, w - 0.3, h - 3.4, mat({ map: ft, gradientMap: toonGrad }), 0, 3.2 + (h - 3.4) / 2, front + 0.01);
        for (const sd of [-1, 1]) PL(b, d - 0.4, h - 3.4, mat({ map: ft, gradientMap: toonGrad }), sd * (w / 2 + 0.01), 3.2 + (h - 3.4) / 2, 0, { ry: sd * Math.PI / 2 });
        B(b, w + 0.3, 0.35, d + 0.3, '#eef3fa', 0, h + 0.1, 0); B(b, w + 0.25, 0.14, d + 0.25, snowMat, 0, h + 0.33, 0);
        for (let k = 0; k < 2; k++) { B(b, 1.0, 0.6, 0.6, '#d7dee8', -w / 4 + k * w / 2, h + 0.7, -1); CY(b, 0.25, 0.25, 1.0, '#ffffff', -w / 4 + k * w / 2 + 0.9, h + 0.7, -1, { rz: Math.PI / 2 }); }
        B(b, w, 0.25, 0.4, opts.band || '#5b6b8b', 0, 3.05, front + 0.15);
        if (!opts.store) { // ground floor: an entrance and two shop windows with awnings
          const lit = new THREE.MeshBasicMaterial({ color: NIGHT ? '#ffd87a' : '#d6ecff' });
          for (const sx of [-1, 1]) { const x = sx * w * 0.3; B(b, w * 0.28, 1.7, 0.1, '#ffffff', x, 1.45, front); PL(b, w * 0.26, 1.5, lit, x, 1.45, front + 0.06); for (let k = 0; k < 5; k++) B(b, w * 0.3 / 5, 0.1, 0.9, k % 2 ? '#ffffff' : opts.awning || '#38b07a', x - w * 0.12 + k * w * 0.06, 2.55, front + 0.4, { rx: 0.4 }); }
        }
      } else {
        for (const sd of [-1, 1]) { B(b, w + 0.5, 0.22, d * 0.62, roofC, 0, h + 0.95, sd * d * 0.24, { rx: sd * 0.55 }); B(b, w + 0.55, 0.12, d * 0.6, snowMat, 0, h + 1.12, sd * d * 0.24 - sd * 0.02, { rx: sd * 0.55 }); }
        B(b, w, 1.9, 0.2, color, 0, h + 0.7, d * 0.02);
        const lit = new THREE.MeshBasicMaterial({ color: NIGHT ? '#ffd87a' : '#cfe8ff' });
        const rows = h > 5 ? [1.7, 3.9] : [1.7], cols = Math.max(1, Math.floor((w - 2.4) / 2.2));
        for (const y of rows) for (let k = 0; k < cols * 2; k++) { const x = (k < cols ? -1 : 1) * (1.6 + (k % cols) * 2.0 + 0.4); if (Math.abs(x) > w / 2 - 0.6) continue; if (y < 2 && Math.abs(x) < 1.4) continue; B(b, 1.15, 1.25, 0.1, '#ffffff', x, y, front); PL(b, 0.95, 1.05, lit, x, y, front + 0.06); BX(b, 0.05, 1.05, 0.02, '#ffffff', x, y, front + 0.07, { noline: true }); B(b, 1.3, 0.12, 0.25, snowMat, x, y - 0.66, front + 0.1); }
      }
      if (opts.store) { // a big-city supermarket front: glass all along, sliding doors, a lit sign
        const glassM = new THREE.MeshBasicMaterial({ color: NIGHT ? '#fff1c4' : '#cfeaff' });
        PL(b, w - 0.8, 2.4, glassM, 0, 1.55, front + 0.03); for (let k = 0; k <= 6; k++) B(b, 0.08, 2.5, 0.12, '#c7d3df', -(w - 0.8) / 2 + k * (w - 0.8) / 6, 1.55, front + 0.06);
        for (let k = 0; k < 5; k++) for (let r2 = 0; r2 < 2; r2++) B(b, 0.6, 0.35, 0.3, ['#e05a4f', '#f0b941', '#38b07a', '#4a7fc8', '#a568c9'][(k + r2) % 5], -w / 2 + 1.4 + k * 0.8 + (k > 2 ? w - 5.6 : 0), 0.8 + r2 * 0.5, front - 0.2);
        B(b, 2.2, 2.4, 0.08, '#9fd0f5', 0, 1.35, front + 0.08); BX(b, 0.04, 2.3, 0.02, '#7f93a8', 0, 1.35, front + 0.13, { noline: true });
        B(b, w * 0.8, 1.1, 0.25, '#38b07a', 0, 3.6, front + 0.15); PL(b, w * 0.75, 0.9, basic(tex('storesign')), 0, 3.6, front + 0.29);
      } else {
        B(b, 1.6, 2.5, 0.12, '#8a5a3c', 0, 1.25, front); B(b, 1.3, 2.25, 0.06, opts.door || '#b5653a', 0, 1.15, front + 0.07); SP(b, 0.06, '#f0b941', 0.45, 1.15, front + 0.12);
        B(b, 2.2, 0.15, 0.6, '#ffffff', 0, 2.65, front + 0.3);
      }
      if (label && !opts.store) PL(b, Math.min(4.2, w - 1), 0.9, basic(tex('sign', label)), 0, opts.flat ? 3.85 : h - 0.75, front + 0.07);
      sol(cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2);
      return b;
    };
    const made = buildings.map(a => building(...a));
    const lamp = (x, z) => { CY(g, 0.06, 0.08, 3.4, '#2b3240', x, 1.7, z); CY(g, 0.2, 0.25, 0.08, '#2b3240', x, 3.45, z); SP(g, 0.17, new THREE.MeshBasicMaterial({ color: '#fff1b8' }), x, 3.3, z, { noline: true }); SP(g, 0.2, snowMat, x, 3.5, z, { s: [1, 0.4, 1] }); };
    for (let x = 33; x < 96; x += 8) { lamp(x, 1.2); if (Math.abs(x + 4 - 52) > 3) lamp(x + 4, 7.3); }
    const tree = (x, z, sc = 1) => { CY(g, 0.12 * sc, 0.16 * sc, 0.8 * sc, '#6b4630', x, 0.4 * sc, z); for (let k = 0; k < 3; k++) { const y = (0.9 + k * 0.75) * sc, rr = (1.1 - k * 0.28) * sc; mesh(new THREE.ConeGeometry(rr, 1.1 * sc, 10), T('#2f7a52'), x, y + 0.4 * sc, z, { p: g }); mesh(new THREE.ConeGeometry(rr * 0.75, 0.4 * sc, 10), snowMat, x, y + 0.82 * sc, z, { p: g }); } sol(x - 0.3, z - 0.3, x + 0.3, z + 0.3); };
    for (const [x, z, sc] of [[32, 13, 1.2], [35, 17, 1.4], [41, 14, 1], [44, 17.5, 1.3], [62, 16, 1.2], [70, 17, 1.4], [79, 13, 1.1], [84, 17, 1.3], [93, 12, 1.2], [31, -9, 1.1], [42, -9.5, 1.2], [56.3, -9, 1], [70, -9, 1.1], [82, -9.5, 1.2], [94.5, -9, 1]]) tree(x, z, sc);
    for (let k = 0; k < 26; k++) SP(g, 0.5 + (k % 4) * 0.15, snowMat, 30.8 + (k * 2.6) % 65, 0.1, k % 2 ? 19 : 9.6 + (k % 3) * 0.5, { s: [1.6, 0.45, 1] });
    // the city behind: tall buildings in the distance
    for (let k = 0; k < 11; k++) { const x = 30 + k * 6.4 + (k % 2) * 1.5, h = 12 + ((k * 7) % 5) * 2.6, w = 5.6, col = ['#dfe7f3', '#f1e3d3', '#e3efe3', '#efe0ea', '#e8e8f0'][k % 5]; const bb = new THREE.Group(); bb.position.set(x, 0, -17 - (k % 3) * 2); g.add(bb); B(bb, w, h, 5, col, 0, h / 2, 0); PL(bb, w - 0.3, h - 1, mat({ map: tex('facade', col, Math.round(h / 2.1), 3, k * 13 + 5), gradientMap: toonGrad }), 0, h / 2, 2.52); B(bb, w + 0.2, 0.25, 5.2, snowMat, 0, h + 0.1, 0); }
    // crosswalk, traffic lights, benches, bins
    for (let k = 0; k < 7; k++) BX(g, 0.5, 0.025, 4.2, '#ffffff', 45 + k * 0.9, 0.03, 3.75, { noline: true, cast: false });
    for (const [x, z, ry] of [[44.3, 1.0, Math.PI], [51.5, 6.5, 0]]) { const tl = new THREE.Group(); tl.position.set(x, 0, z); tl.rotation.y = ry; g.add(tl); CY(tl, 0.06, 0.07, 3.0, '#2b3240', 0, 1.5, 0); B(tl, 0.36, 0.95, 0.3, '#2b3240', 0, 3.1, 0); SP(tl, 0.1, new THREE.MeshBasicMaterial({ color: '#e05a4f' }), 0, 3.4, 0.16, { noline: true }); SP(tl, 0.1, new THREE.MeshBasicMaterial({ color: '#5a5a3a' }), 0, 3.1, 0.16, { noline: true }); SP(tl, 0.1, new THREE.MeshBasicMaterial({ color: '#38e07a' }), 0, 2.8, 0.16, { noline: true }); }
    for (const x of [40, 62, 80]) { const bn = new THREE.Group(); bn.position.set(x, 0, 0.9); bn.rotation.y = Math.PI; g.add(bn); B(bn, 1.6, 0.07, 0.45, '#8a5a3c', 0, 0.45, 0); B(bn, 1.6, 0.4, 0.06, '#8a5a3c', 0, 0.72, -0.2); for (const sx of [-0.7, 0.7]) B(bn, 0.07, 0.45, 0.4, '#2b3240', sx, 0.22, 0); CY(g, 0.22, 0.2, 0.7, '#38b07a', x + 1.3, 0.35, 0.9); }
    // cars: some parked, two driving along the far lane
    const car = (c) => { const cg = new THREE.Group(); B(cg, 3.0, 0.75, 1.5, c, 0, 0.62, 0); B(cg, 1.7, 0.6, 1.35, c, -0.2, 1.25, 0); for (const sd of [-1, 1]) PL(cg, 1.4, 0.45, new THREE.MeshBasicMaterial({ color: '#bfe3ff' }), -0.2, 1.27, sd * 0.68, { ry: sd > 0 ? 0 : Math.PI }); PL(cg, 1.2, 0.45, new THREE.MeshBasicMaterial({ color: '#bfe3ff' }), 0.66, 1.25, 0, { ry: Math.PI / 2 }); for (const x of [-0.95, 0.95]) for (const sd of [-0.72, 0.72]) CY(cg, 0.3, 0.3, 0.22, '#22252d', x, 0.3, sd, { rx: Math.PI / 2 }); B(cg, 1.75, 0.1, 1.4, snowMat, -0.2, 1.6, 0); return cg; };
    const movers = [['#a568c9', 0], ['#38b07a', 33]].map(([c, off]) => { const m = car(c); m.rotation.y = Math.PI; m.position.set(96 - off, 0, 2.7); g.add(m); return m; });
    deco.cars = deco.cars || []; deco.cars.push({ room: r.id, list: movers, zo });
    // bus stop: shelter, sign with the timetable
    const st = new THREE.Group(); st.position.set(52, 0, 7.6); g.add(st);
    for (const sx of [-1.4, 1.4]) CY(st, 0.05, 0.05, 2.5, '#2b3240', sx, 1.25, 0.5);
    B(st, 3.2, 0.12, 1.4, '#2f5a9e', 0, 2.55, 0.1); B(st, 3.25, 0.1, 1.45, snowMat, 0, 2.66, 0.1); PL(st, 3.0, 2.0, new THREE.MeshBasicMaterial({ color: '#dff1ff', transparent: true, opacity: 0.35 }), 0, 1.4, 0.75, { ry: Math.PI });
    B(st, 2.2, 0.08, 0.4, '#8a5a3c', 0, 0.5, 0.45); B(st, 2.2, 0.06, 0.42, snowMat, 0, 0.56, 0.45);
    CY(st, 0.04, 0.04, 2.8, '#7f93a8', 2.0, 1.4, -0.2); { const sg = new THREE.Group(); sg.position.set(2.0, 2.7, -0.2); st.add(sg); CY(sg, 0.32, 0.32, 0.05, '#38b07a', 0, 0, 0, { rx: Math.PI / 2 }); PL(sg, 0.5, 0.36, basic(tex('busnum')), 0, 0, 0.03); }
    sol(50.5, 7.6, 53.5, 8.6);
    // the bus (drives east along the near lane)
    const bus = new THREE.Group(); bus.position.set(52, 0, 4.9); g.add(bus); bus.visible = false;
    B(bus, 9, 2.6, 2.5, '#f0b941', 0, 1.75, 0); B(bus, 9.05, 0.35, 2.55, '#2f5a9e', 0, 1.0, 0); B(bus, 8.8, 0.2, 2.3, '#ffffff', 0, 3.1, 0);
    const glass = new THREE.MeshBasicMaterial({ color: '#bfe3ff' });
    for (let k = 0; k < 6; k++) for (const sd of [-1, 1]) { if (sd > 0 && k === 4) continue; PL(bus, 1.1, 0.9, glass, -3.4 + k * 1.35, 2.25, sd * 1.265, { ry: sd > 0 ? 0 : Math.PI }); }
    PL(bus, 2.2, 1.1, glass, 4.51, 2.2, 0, { ry: Math.PI / 2 }); PL(bus, 2.2, 1.0, glass, -4.51, 2.25, 0, { ry: -Math.PI / 2 });
    PL(bus, 1.6, 0.45, basic(tex('busfront')), 4.52, 2.95, 0, { ry: Math.PI / 2 });
    PL(bus, 1.3, 0.4, basic(tex('busfront')), 1.0, 2.95, 1.27);
    for (const x of [-2.9, 2.9]) for (const sd of [-1, 1]) { CY(bus, 0.5, 0.5, 0.35, '#22252d', x, 0.5, sd * 1.15, { rx: Math.PI / 2 }); CY(bus, 0.25, 0.25, 0.37, '#b8c6d4', x, 0.5, sd * 1.15, { rx: Math.PI / 2 }); }
    for (const sd of [-0.7, 0.7]) SP(bus, 0.16, new THREE.MeshBasicMaterial({ color: '#fff6cf' }), 4.5, 1.1, sd, { noline: true });
    const door = new THREE.Group(); door.position.set(2.0, 0, 1.26); bus.add(door);
    B(door, 1.25, 2.4, 0.06, '#9fc8ef', 0, 1.6, 0); BX(door, 0.03, 2.3, 0.02, '#2b3240', 0, 1.6, 0.04, { noline: true });
    deco.buses[r.id] = { g: bus, door, stopX: 52, z: 4.9, zo };
    spots.push({ id: 'bus', kind: 'bus', x: 53.5, z: 6.9 + zo, r: 2.4, label: 'תחנת אוטובוס', room: r.id });
    if (extra) extra(g, sol);
    return { g, made };
  }
  {
    const r = R.street;
    street(r, 0, [[36, 9, 5.2, '#e9d3b0', '#a0522d', 'הבית שלנו'], [46.5, 6.5, 11.5, '#cfe6d6', '#3f7d62', '', { flat: true, awning: '#e05a4f' }], [56.8, 7.5, 13.5, '#f1dcc4', '#7a4f3a', '', { flat: true, awning: '#4a7fc8' }], [69.5, 12, 7.5, '#eef3f8', '#38b07a', 'סופרמרקט', { flat: true, store: true, band: '#38b07a' }], [83, 10, 6.8, '#f3e7cf', '#6b4630', 'בית כנסת', { door: '#6b4630' }], [92.5, 6, 12.5, '#e3e3ef', '#5b6b8b', '', { flat: true }]], (g, sol) => {
      const sm = new THREE.Group(); sm.position.set(66, 0, 12.5); g.add(sm); SP(sm, 0.6, snowMat, 0, 0.55, 0); SP(sm, 0.45, snowMat, 0, 1.4, 0); SP(sm, 0.32, snowMat, 0, 2.05, 0); mesh(new THREE.ConeGeometry(0.06, 0.32, 8), T('#f08a3a'), 0, 2.05, 0.42, { p: sm, rx: Math.PI / 2 }); for (const s2 of [-1, 1]) { SP(sm, 0.04, '#222', s2 * 0.11, 2.15, 0.28); CY(sm, 0.02, 0.02, 0.8, '#6b4630', s2 * 0.7, 1.55, 0, { rz: s2 * 1.0 }); } CY(sm, 0.35, 0.35, 0.1, '#e05a4f', 0, 1.78, 0); CY(sm, 0.2, 0.22, 0.4, '#1d1d22', 0, 2.5, 0); CY(sm, 0.32, 0.32, 0.04, '#1d1d22', 0, 2.3, 0); for (const y of [1.25, 1.45]) SP(sm, 0.05, '#222', 0, y, 0.44); sol(65.4, 11.9, 66.6, 13.1);
      { const b2 = new THREE.Group(); b2.position.set(72, 0, 11.5); g.add(b2); B(b2, 1.8, 0.08, 0.5, '#8a5a3c', 0, 0.45, 0); B(b2, 1.8, 0.5, 0.08, '#8a5a3c', 0, 0.75, -0.22); for (const sx of [-0.8, 0.8]) B(b2, 0.08, 0.45, 0.45, '#2b3240', sx, 0.22, 0); B(b2, 1.8, 0.08, 0.5, snowMat, 0, 0.52, 0); sol(71.1, 11.2, 72.9, 11.8); }
      { const sl = new THREE.Group(); sl.position.set(53.5, 0, 11.5); sl.rotation.y = 0.5; g.add(sl); B(sl, 0.6, 0.06, 1.2, '#e05a4f', 0, 0.18, 0); for (const sx of [-0.27, 0.27]) B(sl, 0.05, 0.05, 1.3, '#d7dee8', sx, 0.06, 0.05); }
    });
    spots.push({ id: 'go', kind: 'go', x: 36, z: -1.3, r: 1.1, label: 'להיכנס הביתה', room: 'street', to: { room: 'entrance', x: 0.3, z: 7.5, h: Math.PI } });
    spots.push({ id: 'go', kind: 'go', x: 69.5, z: -1.3, r: 1.1, label: 'להיכנס למכולת', room: 'street', to: { room: 'grocery', x: 70, z: 38.9, h: Math.PI } });
    spots.push({ id: 'info', kind: 'info', x: 83, z: -1.3, r: 1.1, label: 'בית הכנסת', room: 'street', text: 'בית הכנסת — בקרוב נוכל להיכנס!' });
  }
  {
    const r = R.schoolst, zo = 72;
    street(r, zo, [[37, 9, 6.4, '#e8e0f3', '#6b4630', 'ספרייה', { door: '#6b4630' }], [49.5, 11, 6.2, '#d7e6f5', '#2f5a9e', 'תלמוד תורה', { door: '#2f5a9e' }], [63.5, 11, 6.2, '#f3e0ec', '#8a5aa0', 'בית ספר לבנות', { door: '#8a5aa0' }], [77.5, 8, 12.5, '#d9ecd9', '#3f7d62', '', { flat: true, awning: '#f0a030' }], [89, 9, 14.5, '#f1dcc4', '#a0522d', '', { flat: true }]], (g, sol) => {
      for (let k = 0; k < 4; k++) { const sm = new THREE.Group(); sm.position.set(70 + k * 2.2, 0, 13); g.add(sm); SP(sm, 0.4 - k * 0.04, snowMat, 0, 0.35, 0); SP(sm, 0.28, snowMat, 0, 0.9, 0); }
    });
    spots.push({ id: 'go', kind: 'go', gender: 'boy', x: 49.5, z: -1.3 + zo, r: 1.1, label: 'להיכנס לתלמוד תורה', room: 'schoolst', to: { room: 'cheder', x: 35, z: 36.6, h: Math.PI } });
    spots.push({ id: 'info', kind: 'info', gender: 'girl', x: 49.5, z: -1.3 + zo, r: 1.1, label: 'התלמוד תורה', room: 'schoolst', text: 'זה התלמוד תורה של הבנים. בית הספר שלך — הבניין הסגול!' });
    spots.push({ id: 'go', kind: 'go', gender: 'girl', x: 63.5, z: -1.3 + zo, r: 1.1, label: 'להיכנס לבית הספר', room: 'schoolst', to: { room: 'gschool', x: 51, z: 36.6, h: Math.PI } });
    spots.push({ id: 'info', kind: 'info', gender: 'boy', x: 63.5, z: -1.3 + zo, r: 1.1, label: 'בית הספר לבנות', room: 'schoolst', text: 'זה בית הספר של הבנות. התלמוד תורה שלך — הבניין הכחול!' });
    spots.push({ id: 'go', kind: 'go', x: 37, z: -1.3 + zo, r: 1.1, label: 'להיכנס לספרייה', room: 'schoolst', to: { room: 'library', x: 88, z: 38.9, h: Math.PI } });
  }
  { // falling snow follows the camera outside
    const N = 900, pos = new Float32Array(N * 3); for (let k = 0; k < N; k++) { pos[k * 3] = (Math.random() - 0.5) * 40; pos[k * 3 + 1] = Math.random() * 14; pos[k * 3 + 2] = (Math.random() - 0.5) * 30; }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const flakes = new THREE.Points(pg, new THREE.PointsMaterial({ color: '#ffffff', size: 0.13, transparent: true, opacity: 0.9, depthWrite: false })); flakes.visible = false; scene.add(flakes); deco.snow = flakes;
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
    spots.push({ id: 'go', kind: 'go', x: cx, z: 37.2, r: 0.8, label: 'לצאת לרחוב', room: id, to: { room: 'schoolst', x: girl ? 63.5 : 49.5, z: 71.5, h: 0 } });
  }
  deco.quiz = QZ;
  // the snowman-building place in the park, and the memory game on the living-room table
  { const g = R.street.g; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; SP(g, 0.12, '#9fc8ef', 58 + Math.cos(a) * 0.9, 0.05, 12.6 + Math.sin(a) * 0.9, { s: [1, 0.4, 1], noline: true }); } deco.snowSite = new THREE.Vector3(58, 0, 12.6); }
  spots.push({ id: 'snowgame', kind: 'snowgame', x: 58, z: 11.0, r: 1.2, label: 'לבנות איש שלג — משחקון', room: 'street' });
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
    { const p = put(r, 70, 28.62, 0, [14.6, 0.85]); B(p, 14.6, 2.3, 0.1, '#e9f1f8', 0, 1.15, -0.35); B(p, 14.6, 0.3, 0.8, '#e9f1f8', 0, 0.15, 0); B(p, 14.6, 0.18, 0.8, '#e9f1f8', 0, 2.21, 0); for (const sx of [-7.25, 7.25]) B(p, 0.1, 2.3, 0.8, '#e9f1f8', sx, 1.15, 0); BX(p, 14.2, 1.85, 0.02, '#d6f0ff', 0, 1.15, -0.29, { noline: true }); for (let l = 1; l < 4; l++) BX(p, 14.4, 0.03, 0.6, '#f4f8fc', 0, 0.3 + l * 0.46, -0.05, { noline: true }); fillShelf(p, 14, 4, 0.3, 0.46, 0.3, 0.05, ['#ffffff', '#dcecff', '#ffd24a', '#7a2a5a', '#f6efe2', '#ff8fb1']);
      PL(p, 14.2, 1.85, new THREE.MeshBasicMaterial({ color: '#e8f6ff', transparent: true, opacity: 0.25 }), 0, 1.15, 0.41); for (let k = 0; k <= 7; k++) BX(p, 0.06, 1.9, 0.04, '#b8c6d4', -7.1 + k * 2.03, 1.15, 0.42, { noline: true }); B(p, 14.6, 0.35, 0.85, '#38b07a', 0, 2.45, 0); PL(p, 3.2, 0.3, basic(tex('sign', 'מוצרי חלב')), -3.5, 2.45, 0.44); PL(p, 3.2, 0.3, basic(tex('sign', 'משקאות')), 3.5, 2.45, 0.44); }
    const fr = (id, name, ico, price, x, c, shape) => at(id, name, ico, price, x, 29.75, q => { for (let k = 0; k < 6; k++) { const px = x - 0.55 + (k % 3) * 0.55, py = 0.78 + Math.floor(k / 3) * 0.46; if (shape === 'box') { B(q, 0.2, 0.32, 0.16, c[0], px, py + 0.1, 28.6); B(q, 0.2, 0.08, 0.16, c[1], px, py + 0.2, 28.61); } else if (shape === 'round') CY(q, 0.13, 0.13, 0.1, c[0], px, py + 0.03, 28.6); else { CY(q, 0.07, 0.08, 0.36, c[0], px, py + 0.14, 28.6); CY(q, 0.03, 0.03, 0.06, c[1], px, py + 0.35, 28.6); } } });
    fr('milk', 'חלב', '🥛', 5, 64.6, ['#ffffff', '#4a7fc8'], 'box'); fr('cheese', 'גבינה', '🧀', 9, 67.4, ['#ffd24a'], 'round'); fr('juice', 'מיץ ענבים', '🍇', 10, 72.6, ['#7a2a5a', '#ffffff'], 'bottle');
    at('eggs', 'ביצים', '🥚', 11, 75.4, 29.75, q => { for (let k = 0; k < 6; k++) { const px = 74.85 + (k % 3) * 0.55, py = 0.78 + Math.floor(k / 3) * 0.46; B(q, 0.26, 0.1, 0.18, '#d8c6a6', px, py + 0.05, 28.6); for (let e = 0; e < 3; e++) SP(q, 0.035, '#fff6ea', px - 0.08 + e * 0.08, py + 0.12, 28.6, { s: [1, 1.25, 1] }); } });
    // fruit and vegetables along the west wall
    const crate = (z, c, n, sc = 1) => { const p = put(r, 62.75, z, Math.PI / 2, [1.3, 0.9]); B(p, 1.3, 0.75, 0.8, '#b07a4a', 0, 0.45, 0, { rx: -0.3 }); B(p, 1.32, 0.08, 0.82, '#38b07a', 0, 0.9, -0.05, { rx: -0.3 }); for (let k = 0; k < n; k++) SP(p, 0.09 * sc, c, -0.5 + (k % 6) * 0.2, 0.95 + Math.floor(k / 6) * 0.07, -0.15 + Math.floor(k / 6) * 0.14 + (k % 2) * 0.03); return p; };
    at('apples', 'תפוחים', '🍎', 6, 64.0, 31.2, () => crate(31.2, '#e05a4f', 18));
    at('bananas', 'בננות', '🍌', 5, 64.0, 32.8, () => { const p = crate(32.8, '#f0d040', 0); for (let k = 0; k < 5; k++) mesh(new THREE.TorusGeometry(0.15, 0.045, 6, 12, Math.PI * 0.8), T('#f0d040'), -0.45 + k * 0.22, 1.0, 0, { p, rx: Math.PI / 2, rz: 0.5 }); return p; });
    at('tomatoes', 'עגבניות', '🍅', 4, 64.0, 34.4, () => crate(34.4, '#d8392b', 18, 0.9));
    { const p = put(r, 62.75, 36.0, Math.PI / 2, [1.3, 0.9]); B(p, 1.3, 0.75, 0.8, '#b07a4a', 0, 0.45, 0, { rx: -0.3 }); for (let k = 0; k < 12; k++) SP(p, 0.1, '#5ab84a', -0.5 + (k % 6) * 0.2, 0.95, -0.1 + Math.floor(k / 6) * 0.15, { s: [1.6, 0.8, 0.8] }); deco.vegCrate = p; }
    PL(g, 3.4, 0.4, basic(tex('sign', 'פירות וירקות')), 62.17, 2.5, 33.6, { ry: Math.PI / 2 });
    // three aisles of shelves
    const gondola = (x, label) => { const p = put(r, x, 34, 0, [1.0, 4.8]); B(p, 0.12, 1.9, 4.8, '#d7dee8', 0, 0.95, 0); for (const sd of [-1, 1]) { for (let l = 0; l < 4; l++) B(p, 0.45, 0.04, 4.8, '#eef3f8', sd * 0.28, 0.15 + l * 0.48, 0); const q = new THREE.Group(); q.rotation.y = sd * Math.PI / 2; q.position.x = sd * 0.28; p.add(q); fillShelf(q, 4.6, 4, 0.15, 0.48, 0.3, 0, PAL); } B(p, 1.0, 0.1, 4.9, '#38b07a', 0, 1.95, 0);
      const sg = new THREE.Group(); sg.position.set(x, 2.6, 34); g.add(sg); CY(sg, 0.01, 0.01, 0.5, '#7f93a8', 0, 0.35, 0, { noline: true }); for (const ry of [0, Math.PI]) PL(sg, 1.8, 0.42, basic(tex('sign', label)), 0, 0, 0, { ry: ry + Math.PI / 2 }); return p; };
    gondola(67.0, 'מוצרי יסוד'); gondola(70.3, 'שבת וחג'); gondola(73.6, 'חטיפים ומתוקים'); deco.gondolas = [67.0, 70.3, 73.6];
    const onG = (id, name, ico, price, gx, side, z, build) => at(id, name, ico, price, gx + side * 1.0, z, q => build(q, gx + side * 0.42, z));
    onG('rice', 'אורז', '🍚', 7, 67.0, -1, 32.4, (q, x, z) => { for (let k = 0; k < 6; k++) { B(q, 0.16, 0.3, 0.24, '#ffffff', x, 0.4 + Math.floor(k / 3) * 0.48, z - 0.3 + (k % 3) * 0.3); B(q, 0.165, 0.1, 0.245, '#e05a4f', x, 0.36 + Math.floor(k / 3) * 0.48, z - 0.3 + (k % 3) * 0.3); } });
    onG('oil', 'שמן', '🫒', 12, 67.0, -1, 34.2, (q, x, z) => { for (let k = 0; k < 6; k++) { CY(q, 0.08, 0.09, 0.38, '#c9b53a', x, 0.38 + Math.floor(k / 3) * 0.48, z - 0.3 + (k % 3) * 0.3); CY(q, 0.03, 0.03, 0.06, '#38b07a', x, 0.6 + Math.floor(k / 3) * 0.48, z - 0.3 + (k % 3) * 0.3); } });
    onG('pasta', 'פסטה', '🍝', 6, 67.0, 1, 33.0, (q, x, z) => { for (let k = 0; k < 6; k++) B(q, 0.12, 0.26, 0.22, '#f0b941', x, 0.36 + Math.floor(k / 3) * 0.48, z - 0.3 + (k % 3) * 0.3); });
    onG('candles', 'נרות שבת', '🕯️', 8, 70.3, -1, 35.2, (q, x, z) => { for (let k = 0; k < 6; k++) B(q, 0.16, 0.16, 0.28, k % 2 ? '#1f3f78' : '#ffffff', x, 0.27 + Math.floor(k / 3) * 0.48, z - 0.3 + (k % 3) * 0.3); });
    onG('honey', 'דבש', '🍯', 9, 70.3, 1, 32.8, (q, x, z) => { for (let k = 0; k < 6; k++) { CY(q, 0.08, 0.08, 0.16, '#f0a030', x, 0.27 + Math.floor(k / 3) * 0.48, z - 0.3 + (k % 3) * 0.3); CY(q, 0.085, 0.085, 0.04, '#e05a4f', x, 0.37 + Math.floor(k / 3) * 0.48, z - 0.3 + (k % 3) * 0.3); } });
    onG('cookies', 'עוגיות', '🍪', 6, 73.6, -1, 33.4, (q, x, z) => { for (let k = 0; k < 6; k++) B(q, 0.12, 0.22, 0.26, ['#f0a030', '#a568c9'][k % 2], x, 0.32 + Math.floor(k / 3) * 0.48, z - 0.3 + (k % 3) * 0.3); });
    onG('choc', 'שוקולד', '🍫', 7, 73.6, 1, 35.0, (q, x, z) => { for (let k = 0; k < 6; k++) B(q, 0.06, 0.24, 0.16, ['#6b3a1f', '#e05a4f'][k % 2], x, 0.33 + Math.floor(k / 3) * 0.48, z - 0.3 + (k % 3) * 0.3); });
    // bakery on the east wall
    { const p = put(r, 77.35, 33.4, -Math.PI / 2, [3.4, 0.9]); B(p, 3.4, 0.9, 0.8, '#c99a66', 0, 0.45, 0); BX(p, 3.3, 0.9, 0.04, '#e8f6ff', 0, 1.35, 0.3, { noline: true }); B(p, 3.4, 0.06, 0.8, '#8a5a3c', 0, 1.8, 0); B(p, 3.6, 0.4, 0.9, '#e05a4f', 0, 2.4, 0.1); PL(p, 2.6, 0.32, basic(tex('sign', 'מאפייה')), 0, 2.4, 0.56); }
    at('bread', 'לחם', '🍞', 6, 76.4, 32.6, q => { for (let k = 0; k < 4; k++) B(q, 0.3, 0.2, 0.2, '#c9884a', 77.25, 0.98, 32.0 + k * 0.38); });
    at('challah', 'חלה', '🥖', 8, 76.4, 34.3, q => { for (let k = 0; k < 4; k++) SP(q, 0.16, '#d99a4a', 77.25, 1.0, 33.75 + k * 0.38, { s: [0.9, 0.8, 1.6] }); });
    // checkouts by the doors, carts, banners
    const till = (x, staffed) => { const p = put(r, x, 37.9, 0, [2.6, 0.75]); B(p, 2.6, 0.95, 0.7, '#4a7fc8', 0, 0.48, 0); BX(p, 1.8, 0.04, 0.5, '#2b2b33', -0.3, 0.98, 0, { noline: true }); B(p, 0.45, 0.32, 0.36, '#3b3b44', 0.85, 1.12, 0); B(p, 0.4, 0.24, 0.04, '#7cc6ff', 0.85, 1.4, -0.12, { rx: -0.3 }); CY(p, 0.03, 0.03, 0.7, '#7f93a8', 1.2, 1.3, -0.3); SP(p, 0.12, new THREE.MeshBasicMaterial({ color: staffed ? '#38e07a' : '#888' }), 1.2, 1.7, -0.3, { noline: true }); return p; };
    till(65.2, false); till(74.4, true);
    { const p = put(r, 74.4 - 1.5, 37.8, 0, [0.4, 0.4]); B(p, 0.4, 1.3, 0.35, '#f0b941', 0, 0.65, 0); for (let k = 0; k < 9; k++) SP(p, 0.045, ['#e05a4f', '#38b07a', '#4a7fc8'][k % 3], -0.12 + (k % 3) * 0.12, 0.5 + Math.floor(k / 3) * 0.3, 0.2, { noline: true }); }
    for (let k = 0; k < 4; k++) { const p = new THREE.Group(); p.position.set(63.2 + k * 0.35, 0, 38.9); g.add(p); BX(p, 0.6, 0.45, 0.85, '#b8c6d4', 0, 0.75, 0, { noline: true }); for (const sx of [-0.25, 0.25]) for (const sz of [-0.35, 0.35]) CY(p, 0.06, 0.06, 0.04, '#222', sx, 0.06, sz, { rz: Math.PI / 2 }); B(p, 0.6, 0.06, 0.06, '#e05a4f', 0, 1.05, 0.45); } solid(62.9, 38.4, 64.5, 39.4);
    deco.shopkeeperAt = [74.4, 38.65];
    picture(r, 's', 66.5, 2.2, 2.4, 0.6, tex('storesign'), '#38b07a');
    windowOn(r, 'e', 37.6, 1.2, 0.9, 1.8, '#ffffff');
    spots.push({ id: 'shoplist', kind: 'shoplist', x: 74.0, z: 36.8, r: 0.8, label: 'רשימת קניות של אמא — משחקון', room: 'grocery', pay: [74.0, 36.8] });
    spots.push({ id: 'treats', kind: 'treats', x: 72.6, z: 36.9, r: 0.7, label: 'לקנות לי משהו טעים', room: 'grocery' });
    spots.push({ id: 'go', kind: 'go', x: 70, z: 39.2, r: 0.7, label: 'לצאת לרחוב', room: 'grocery', to: { room: 'street', x: 69.5, z: -0.5, h: 0 } });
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
    spots.push({ id: 'go', kind: 'go', x: 88, z: 39.2, r: 0.7, label: 'לצאת לרחוב', room: 'library', to: { room: 'schoolst', x: 37, z: 71.5, h: 0 } });
  }

  /* ---------- showing one room at a time ---------- */
  let current = null;
  function setRoom(id) {
    current = R[id] || null;
    for (const r of ROOMS) r.g.visible = r === current;
    for (const o of doors) o.g.visible = !!current && o.rooms.includes(current.id);
  }
  function showAll() { current = null; for (const r of ROOMS) { r.g.visible = true; for (const s of Object.values(r.sides)) { s.tall.visible = false; s.low.visible = true; } } for (const o of doors) o.g.visible = true; }
  let t = 0;
  function update(dt, cam) {
    t += dt;
    if (deco.snow) deco.snow.visible = !!(current && current.outdoor);
    if (deco.snow && current && current.outdoor) { const sn = deco.snow; sn.position.set(cam.x, 0, cam.z - 8); const a = sn.geometry.attributes.position, v = a.array; for (let i = 0; i < v.length; i += 3) { v[i + 1] -= dt * (1.2 + (i % 7) * 0.12); v[i] += Math.sin(t + i) * dt * 0.2; if (v[i + 1] < 0) v[i + 1] += 14; } a.needsUpdate = true; }
    if (current) {
      const r = current, cut = { n: cam.z < r.z0, s: cam.z > r.z1, w: cam.x < r.x0, e: cam.x > r.x1 };
      for (const k in r.sides) { const s = r.sides[k]; s.cut = cut[k]; s.tall.visible = !s.cut; s.low.visible = s.cut; }
      // door frames in a lowered wall turn see-through
      for (const o of doors) {
        if (!o.g.visible) continue;
        const side = o.line === 'z' ? (o.c === r.z0 ? 'n' : o.c === r.z1 ? 's' : null) : (o.c === r.x0 ? 'w' : o.c === r.x1 ? 'e' : null);
        const ghost = !!(side && r.sides[side].cut);
        if (o.ghost !== ghost) { o.ghost = ghost; o.fm.opacity = ghost ? 0.18 : 1; o.fm.depthWrite = !ghost; for (const m of o.frame) m.userData.outlineParameters = { visible: !ghost }; if (o.front) o.slab.visible = !ghost; for (const sg of o.signs) sg.visible = !ghost; }
      }
    }
    for (let i = 0; i < deco.flames.length; i++) { const f = deco.flames[i], k = 1 + Math.sin(t * 13 + i * 2.1) * 0.12 + Math.sin(t * 29 + i) * 0.06; f.scale.set(0.8 * (2 - k) * 0.9, 1.7 * k, 0.8); f.rotation.z = Math.sin(t * 7 + i) * 0.08; }
    if (deco.mobile) deco.mobile.rotation.y += dt * 0.5;
    if (deco.duck) { deco.duck.position.y = 0.53 + Math.sin(t * 2) * 0.012; deco.duck.rotation.y = Math.sin(t * 0.7) * 0.4; }
  }
  // window spots must not sit inside furniture
  for (const s of spots) if (s.kind === 'window') for (let k = 0; k < 10 && obstacles.some(b => s.x > b.x0 - 0.3 && s.x < b.x1 + 0.3 && s.z > b.z0 - 0.3 && s.z < b.z1 + 0.3); k++) { s.x += s.look.nx * 0.2; s.z += s.look.nz * 0.2; s.r += 0.15; }
  const rooms = ROOMS.map(r => ({ id: r.id, name: r.name, x0: r.x0, z0: r.z0, x1: r.x1, z1: r.z1 }));
  return { obstacles, spots, rooms, deco, R, setRoom, showAll, update, get current() { return current && current.id; } };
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
