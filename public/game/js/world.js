// The house: rooms, walls with doorways and mezuzot, furniture, collision boxes and interactive spots
import * as THREE from 'three';
import { T, mesh, rbox, toonGrad } from './chars.js';

export const WH = 1.5; // cut-away wall height, so the camera always sees inside
const TH = 0.2;

export function buildWorld(scene) {
  const obstacles = [], spots = [], rooms = [], deco = {};
  const solid = (x0, z0, x1, z1) => obstacles.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });
  const add = (o) => { scene.add(o); return o; };
  const box = (w, h, d, c, x, y, z, o = {}) => add(mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'string' ? T(c) : c, x, y, z, o));
  const rb = (w, h, d, c, x, y, z, o = {}) => add(rbox(w, h, d, c, x, y, z, o));
  const furn = (w, h, d, c, x, y, z, o = {}) => { const m = rb(w, h, d, c, x, y, z, o); if (!o.ghost) solid(x - w / 2, z - d / 2, x + w / 2, z + d / 2); return m; };

  // ground + garden
  const grass = add(mesh(new THREE.CircleGeometry(40, 48), T('#8fd06a'), 0, -0.02, 0, { rx: -Math.PI / 2, noline: true, cast: false }));
  for (const [x, z, s] of [[-12, -9, 1.2], [11, -10, 1], [-13, 6, 1.1], [13, 7, 1.3], [-4, 11, 0.9], [9, 12, 1]]) {
    add(mesh(new THREE.CylinderGeometry(0.18 * s, 0.25 * s, 1.4 * s, 10), T('#8a5a3c'), x, 0.7 * s, z));
    add(mesh(new THREE.SphereGeometry(1.1 * s, 18, 14), T('#5cb85c'), x, 1.9 * s, z));
    add(mesh(new THREE.SphereGeometry(0.8 * s, 16, 12), T('#6cc86a'), x + 0.6 * s, 2.4 * s, z + 0.2));
  }
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; add(mesh(new THREE.SphereGeometry(0.5, 12, 10), T('#69c36a'), Math.cos(a) * 15, 0.3, Math.sin(a) * 11, { s: [1.4, 0.8, 1] })); }
  // path to the front door
  add(mesh(new THREE.PlaneGeometry(1.6, 6), T('#e8d6b0'), 5.7, 0.005, 9, { rx: -Math.PI / 2, noline: true, cast: false }));

  // floors
  const tile = (a, b) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = a; x.fillRect(0, 0, 64, 64); x.fillStyle = b; x.fillRect(0, 0, 32, 32); x.fillRect(32, 32, 32, 32); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t; };
  const planks = (a, b) => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d'); x.fillStyle = a; x.fillRect(0, 0, 64, 64); x.fillStyle = b; for (let i = 0; i < 4; i++) x.fillRect(i * 16, 0, 1.5, 64); x.fillRect(0, 20, 16, 1.2); x.fillRect(32, 44, 16, 1.2); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; };
  const floor = (name, x0, z0, x1, z1, tex, rep) => {
    tex.repeat.set((x1 - x0) / rep, (z1 - z0) / rep);
    add(mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshToonMaterial({ map: tex, gradientMap: toonGrad }), (x0 + x1) / 2, 0.01, (z0 + z1) / 2, { rx: -Math.PI / 2, noline: true, cast: false }));
    rooms.push({ name, x0, z0, x1, z1 });
  };
  floor('חדר הילדים', -8, -6, 0, 0, planks('#e7c696', '#cfa874'), 2);
  floor('המטבח', 0, -6, 8, 0, tile('#f4efe6', '#cfe0ef'), 1.2);
  floor('הסלון', -8, 0, 3, 6, planks('#d9b27e', '#bf955f'), 2);
  floor('הכניסה', 3, 0, 8, 6, tile('#efe3cf', '#d8c6a6'), 1);

  // walls with doorways: openings = [[a,b],...] along the wall
  const wallMat = T('#fbf5e8'), trim = T('#2f5a9e'), top = T('#ffffff');
  function wall(x0, z0, x1, z1, openings = [], outer = false) {
    const horiz = z0 === z1, a0 = horiz ? x0 : z0, a1 = horiz ? x1 : z1;
    const cuts = [a0, ...openings.flat(), a1];
    for (let i = 0; i < cuts.length; i += 2) {
      const s = cuts[i], e = cuts[i + 1]; if (e - s < 0.01) continue;
      const len = e - s, mid = (s + e) / 2;
      const [cx, cz, w, d] = horiz ? [mid, z0, len, TH] : [x0, mid, TH, len];
      add(mesh(new THREE.BoxGeometry(w, WH, d), outer ? T('#f3e7cf') : wallMat, cx, WH / 2, cz));
      add(mesh(new THREE.BoxGeometry(w + 0.02, 0.06, d + 0.06), top, cx, WH + 0.03, cz, { cast: false }));
      add(mesh(new THREE.BoxGeometry(w + 0.01, 0.18, d + 0.03), trim, cx, 0.09, cz, { noline: true, cast: false }));
      solid(cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2);
    }
    for (const [s, e] of openings) for (const q of [s, e]) { // door posts
      const [cx, cz] = horiz ? [q, z0] : [x0, q];
      add(rbox(0.16, 2.0, 0.26, '#9a6542', cx, 1.0, cz, { ry: horiz ? 0 : Math.PI / 2 }));
    }
  }
  wall(-8, -6, 8, -6, [], true); wall(-8, -6, -8, 6, [], true); wall(8, -6, 8, 6, [], true);
  wall(-8, 6, 8, 6, [[5, 6.4]], true);
  wall(-8, 0, 8, 0, [[-5, -3.6], [5, 6.4]]);
  wall(0, -6, 0, 0, [[-3.6, -2.2]]);
  wall(3, 0, 3, 6, [[1.6, 3.0]]);
  // windows on outer walls
  const glass = T('#a8dcff');
  for (const x of [-6, -2, 2.5, 6.5]) { box(1.4, 0.7, 0.04, glass, x, 0.95, -5.88, { noline: true, cast: false }); box(1.5, 0.08, 0.1, '#ffffff', x, 0.58, -5.85); }
  for (const z of [-3, 3]) { box(0.04, 0.7, 1.4, glass, -7.88, 0.95, z, { noline: true, cast: false }); box(0.04, 0.7, 1.4, glass, 7.88, 0.95, z, { noline: true, cast: false }); }
  for (const x of [-5.5, -1]) box(1.4, 0.7, 0.04, glass, x, 0.95, 5.88, { noline: true, cast: false });

  // front door (closed — the street opens later)
  const door = rb(1.3, 2.1, 0.12, '#b5653a', 5.7, 1.05, 6.0); solid(5, 5.9, 6.4, 6.1);
  add(mesh(new THREE.SphereGeometry(0.06, 10, 8), T('#f0b941'), 5.2, 1.05, 5.92));
  deco.frontDoor = door;
  spots.push({ id: 'door', x: 5.7, z: 5.3, r: 1.1, label: 'לצאת לרחוב' });

  // mezuzot on the right doorpost when entering
  const mezuzot = [[-3.6, 0, 'h'], [6.4, 0, 'h'], [0, -2.2, 'v'], [3, 3.0, 'v'], [6.4, 6, 'h']];
  mezuzot.forEach(([x, z, o], i) => {
    const h = o === 'h';
    const mx = h ? x - 0.1 : x, mz = h ? z : z - 0.1;
    const m = add(rbox(h ? 0.04 : 0.09, 0.38, h ? 0.09 : 0.04, '#d4dde9', mx, 1.45, mz, { rx: h ? 0.35 : 0, rz: h ? 0 : -0.35 }));
    add(mesh(new THREE.SphereGeometry(0.025, 8, 6), T('#2f5a9e'), h ? mx - 0.03 : mx, 1.55, h ? mz : mz - 0.03));
    spots.push({ id: 'mezuzah' + i, kind: 'mezuzah', x: h ? x - 0.5 : x, z: h ? z : z - 0.5, r: 0.9, label: 'לנשק את המזוזה', mesh: m });
  });

  // ---------- kids room ----------
  for (const [x, c] of [[-7.0, '#4a7fc8'], [-4.9, '#e05a4f']]) {
    furn(1.4, 0.45, 2.6, '#8a5a3c', x, 0.32, -4.5); rb(1.32, 0.22, 2.5, '#ffffff', x, 0.62, -4.5); rb(1.36, 0.2, 1.6, c, x, 0.78, -4.0);
    rb(0.9, 0.22, 0.5, '#fff8e8', x, 0.86, -5.45); rb(1.4, 1.0, 0.14, '#8a5a3c', x, 0.7, -5.86);
  }
  // negel vasser cup + basin by the bed
  const basin = add(mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.16, 24), T('#e3ebf4'), -6.05, 0.08, -2.9));
  const cup = add(mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.22, 16), T('#cdd8e6'), -6.05, 0.27, -2.9));
  deco.cup = cup; deco.basin = basin;
  spots.push({ id: 'negel', x: -6.0, z: -2.5, r: 1.0, label: 'נעגל וואסער — משחקון' });
  // toy box + shelf + rug
  const toyBox = furn(1.1, 0.65, 0.8, '#ffc95c', -1.0, 0.33, -1.0); rb(1.16, 0.1, 0.86, '#e8a63a', -1.0, 0.7, -1.0);
  deco.toyBox = toyBox;
  spots.push({ id: 'toys', x: -1.0, z: -0.25, r: 1.1, label: 'לסדר את החדר — משחקון' });
  furn(2.2, 1.3, 0.4, '#8a5a3c', -2.6, 0.65, -5.7);
  ['#2f5a9e', '#e05a4f', '#1f3f78', '#f0b941', '#4a7fc8', '#38b07a', '#a568c9'].forEach((c, i) => rb(0.2, 0.42, 0.3, c, -3.4 + i * 0.26, 1.0, -5.65));
  add(mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.03, 48), T('#ffc95c'), -3.6, 0.02, -2.4, { noline: true, cast: false }));
  add(mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.035, 48), T('#e05a4f'), -3.6, 0.025, -2.4, { noline: true, cast: false }));
  // messy toys (cleaned by the mini-game)
  deco.mess = [];
  [['#e05a4f', -2.8, -1.6], ['#4a7fc8', -4.4, -1.2], ['#38b07a', -2.2, -3.4], ['#a568c9', -5.0, -2.2]].forEach(([c, x, z], i) => deco.mess.push(i % 2 ? add(mesh(new THREE.SphereGeometry(0.17, 16, 12), T(c), x, 0.17, z)) : rb(0.3, 0.3, 0.3, c, x, 0.15, z, { ry: i })));

  // ---------- kitchen ----------
  furn(5.4, 0.9, 0.7, '#f6efe2', 3.0, 0.45, -5.55); rb(5.5, 0.08, 0.76, '#cfa874', 3.0, 0.94, -5.55);
  rb(0.8, 0.05, 0.5, '#9fb3c8', 1.6, 0.99, -5.5); rb(0.7, 0.05, 0.5, '#3b3b44', 4.3, 0.99, -5.5);
  for (const x of [4.1, 4.5]) add(mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 16), T('#555'), x, 1.03, -5.5));
  add(mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.22, 16), T('#e05a4f'), 4.3, 1.14, -5.5));
  const fridge = furn(1.2, 2.0, 0.8, '#e9f1f8', 7.1, 1.0, -5.45); rb(0.06, 0.6, 0.06, '#9fb3c8', 6.6, 1.3, -5.03);
  spots.push({ id: 'fridge', x: 7.1, z: -4.4, r: 1.0, label: 'לקחת בקבוק חלב לשמוליק' });
  furn(1.8, 0.08, 1.1, '#cfa874', 4.2, 0.78, -2.6); for (const [x, z] of [[3.5, -2.2], [4.9, -2.2], [3.5, -3.0], [4.9, -3.0]]) rb(0.08, 0.76, 0.08, '#a8835a', x, 0.38, z);
  for (const [x, z] of [[3.6, -1.6], [4.8, -1.6], [3.6, -3.6], [4.8, -3.6]]) { rb(0.5, 0.06, 0.5, '#e05a4f', x, 0.48, z); rb(0.5, 0.5, 0.06, '#e05a4f', x, 0.75, z + (z > -2.6 ? 0.22 : -0.22)); solid(x - 0.25, z - 0.25, x + 0.25, z + 0.25); }
  add(mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.12, 16), T('#ffffff'), 4.2, 0.88, -2.6)); add(mesh(new THREE.SphereGeometry(0.08, 10, 8), T('#e05a4f'), 4.15, 0.95, -2.6)); add(mesh(new THREE.SphereGeometry(0.08, 10, 8), T('#f0b941'), 4.28, 0.95, -2.55));

  // ---------- living room ----------
  furn(4.0, 0.1, 1.3, '#ffffff', -4.0, 0.8, 2.6); for (const [x, z] of [[-5.8, 2.1], [-2.2, 2.1], [-5.8, 3.1], [-2.2, 3.1]]) rb(0.1, 0.76, 0.1, '#8a5a3c', x, 0.38, z);
  for (const x of [-5.4, -4.0, -2.6]) for (const z of [1.5, 3.7]) { rb(0.5, 0.06, 0.5, '#8a5a3c', x, 0.48, z); rb(0.5, 0.55, 0.06, '#8a5a3c', x, 0.78, z + (z < 2.6 ? -0.22 : 0.22)); solid(x - 0.25, z - 0.25, x + 0.25, z + 0.25); }
  for (const x of [-4.25, -3.75]) { add(mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.35, 10), T('#d4dde9'), x, 1.03, 2.4)); add(mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffcf5a' }), x, 1.24, 2.4)); }
  rb(0.7, 0.14, 0.4, '#1f3f78', -4.0, 0.92, 2.85); // challah cover
  furn(0.9, 0.5, 2.4, '#7a4f9a', -7.4, 0.25, 4.4); rb(0.3, 0.6, 2.4, '#7a4f9a', -7.75, 0.6, 4.4); rb(0.9, 0.4, 0.3, '#7a4f9a', -7.4, 0.45, 3.2); rb(0.9, 0.4, 0.3, '#7a4f9a', -7.4, 0.45, 5.6);
  furn(2.6, 1.4, 0.4, '#8a5a3c', -1.0, 0.7, 5.7); ['#1f3f78', '#7a2a2a', '#1f3f78', '#3b2b35', '#7a2a2a', '#1f3f78', '#3b2b35', '#7a2a2a', '#1f3f78'].forEach((c, i) => rb(0.22, 0.46, 0.3, c, -2.05 + i * 0.26, 1.1, 5.65));
  add(mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.03, 48), T('#7cc6ff'), -1.2, 0.02, 3.8, { noline: true, cast: false }));
  // crib
  furn(1.2, 0.12, 1.5, '#ffffff', 2.1, 0.4, 4.9);
  for (let i = 0; i < 7; i++) { rb(0.05, 0.6, 0.05, '#ffffff', 1.5 + i * 0.2, 0.75, 4.15); rb(0.05, 0.6, 0.05, '#ffffff', 1.5 + i * 0.2, 0.75, 5.65); }
  for (let i = 0; i < 8; i++) { rb(0.05, 0.6, 0.05, '#ffffff', 1.5, 0.75, 4.2 + i * 0.2); rb(0.05, 0.6, 0.05, '#ffffff', 2.7, 0.75, 4.2 + i * 0.2); }
  rb(1.25, 0.06, 0.06, '#ffffff', 2.1, 1.05, 4.15); rb(1.25, 0.06, 0.06, '#ffffff', 2.1, 1.05, 5.65);
  deco.cribPos = new THREE.Vector3(2.1, 0.46, 4.9);
  spots.push({ id: 'baby', x: 2.1, z: 3.6, r: 1.0, label: 'לתת את הבקבוק לשמוליק' });
  // blocks on the rug near Meir
  [['#e05a4f', -1.6, 3.4], ['#f0b941', -1.3, 3.6], ['#38b07a', -1.45, 3.5]].forEach(([c, x, z], i) => rb(0.22, 0.22, 0.22, c, x, 0.11 + (i === 2 ? 0.22 : 0), z, { ry: i * 0.4 }));

  // ---------- entrance ----------
  furn(1.4, 0.5, 0.45, '#8a5a3c', 4.0, 0.25, 5.6); rb(1.4, 0.04, 0.45, '#8a5a3c', 4.0, 0.52, 5.6);
  const shoes = []; for (const [x, c] of [[3.6, '#e05a4f'], [4.0, '#2c3550'], [4.4, '#7c5337']]) for (const d of [-0.07, 0.07]) shoes.push(rb(0.12, 0.1, 0.26, c, x + d, 0.6, 5.55));
  deco.meirShoes = shoes.slice(2, 4);
  spots.push({ id: 'shoes', x: 4.0, z: 4.7, r: 1.0, label: 'לקחת את הנעליים של מאיר' });
  furn(0.7, 0.75, 0.5, '#8a5a3c', 7.5, 0.38, 3.4);
  const pushka = rb(0.26, 0.3, 0.2, '#2f5a9e', 7.5, 0.92, 3.4); add(mesh(new THREE.BoxGeometry(0.12, 0.02, 0.03), T('#222'), 7.5, 1.08, 3.4));
  deco.pushka = pushka;
  spots.push({ id: 'pushka', x: 6.8, z: 3.4, r: 1.0, label: 'לשים מטבע בקופת הצדקה' });
  add(mesh(new THREE.PlaneGeometry(1.4, 0.8), T('#c0392b'), 5.7, 0.02, 5.2, { rx: -Math.PI / 2, noline: true, cast: false }));
  for (const z of [1.2, 1.8, 2.4]) { add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.18, 8), T('#8a5a3c'), 7.85, 1.3, z, { rz: Math.PI / 2 })); }
  rb(0.1, 0.6, 0.4, '#1f3f78', 7.82, 1.0, 1.2); rb(0.1, 0.5, 0.35, '#e05a4f', 7.82, 1.05, 1.8);

  return { obstacles, spots, rooms, deco };
}

export function roomAt(rooms, x, z) { const r = rooms.find(r => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1); return r ? r.name : ''; }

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
