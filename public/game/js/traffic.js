// The traffic of the neighbourhood: cars and buses that keep to the right, stop at red lights and for people; crossings with lights
import * as THREE from 'three';
import * as CT from './city.js';
const { B, BX, CY } = CT, PI = Math.PI;

/* roads: you may step on them only at a crossing */
export const CROSS = [
  { id: 'park', x0: -2.4, x1: 2.9, z0: 12.5, z1: 17.5, axis: 'z', poles: [[3.4, 12.15, 0], [-2.9, 17.85, PI]] },
  { id: 'side', x0: 15, x1: 21, z0: 19.8, z1: 25.1, axis: 'x', poles: [[14.55, 19.4, -PI / 2], [21.45, 25.5, PI / 2]] },
  { id: 'school', x0: 39.9, x1: 46.1, z0: 44, z1: 50, axis: 'z', poles: [[46.5, 43.75, 0], [39.5, 50.3, PI]] },
  { id: 'super', x0: 70.8, x1: 74.2, z0: 44, z1: 50, axis: 'z', poles: [[74.7, 43.75, 0], [70.3, 50.3, PI]] },
];
export const ROADS = [[-26, 12.72, -2.4, 17.28], [2.9, 12.72, 20.8, 17.6], [15.22, 17.6, 20.8, 19.8], [15.22, 25.1, 20.8, 49.8], [20.8, 44.22, 39.9, 49.8], [46.1, 44.22, 70.8, 49.8], [74.2, 44.22, 104, 49.8]];
const EAST = [[-34, 16.25], [16.5, 16.25], [16.5, 48.2], [116, 48.2]], WEST = [[116, 45.7], [19.6, 45.7], [19.6, 13.85], [-34, 13.85]];
// stops: where the bus stands and where people wait. right-hand traffic: the door is on the pavement side
export const STOPS = { east: { home: { p: [7.6, 16.25], w: [8.6, 18.35] }, school: { p: [34.6, 48.2], w: [36.2, 51.0] }, super: { p: [65.4, 48.2], w: [67.2, 51.0] } }, west: { super: { p: [80.6, 45.7], w: [78.8, 43.2] }, school: { p: [52.6, 45.7], w: [50.8, 43.2] }, home: { p: [8.4, 13.85], w: [6.6, 12.0] } } };
export const STOP_NAME = { home: 'הביתה', school: 'לבתי הספר', super: 'לסופר' };
const ORDER = { east: ['home', 'school', 'super'], west: ['super', 'school', 'home'] };

function route(pts, r = 3) { // rounded corners, then a table of distances
  const out = [pts[0]]; for (let i = 1; i < pts.length - 1; i++) { const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]], d1 = Math.hypot(b[0] - a[0], b[1] - a[1]), d2 = Math.hypot(c[0] - b[0], c[1] - b[1]), p = [b[0] + (a[0] - b[0]) / d1 * r, b[1] + (a[1] - b[1]) / d1 * r], q = [b[0] + (c[0] - b[0]) / d2 * r, b[1] + (c[1] - b[1]) / d2 * r]; for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; out.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1]]); } } out.push(pts[pts.length - 1]);
  const cum = [0]; for (let i = 1; i < out.length; i++) cum.push(cum[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1])); const len = cum[cum.length - 1];
  const at = d => { let i = 1; while (i < out.length - 1 && cum[i] < d) i++; const k = Math.max(0, Math.min(1, (d - cum[i - 1]) / (cum[i] - cum[i - 1]))), a = out[i - 1], b = out[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  const cross = CROSS.map(c => { let a = null, b = null; for (let d = 0; d < len; d += 0.1) { const [x, z] = at(d); if (x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1) { a ??= d; b = d; } } return a === null ? null : { c, a, b }; }).filter(Boolean);
  const find = ([x, z]) => { let best = 0, bd = 1e9; for (let d = 0; d < len; d += 0.05) { const q = at(d), e = Math.hypot(q[0] - x, q[1] - z); if (e < bd) { bd = e; best = d; } } return best; };
  return { len, at, cross, find };
}
const R = { east: route(EAST), west: route(WEST) }, STOP_D = {}; for (const L of ['east', 'west']) { STOP_D[L] = {}; for (const s of ORDER[L]) STOP_D[L][s] = R[L].find(STOPS[L][s].p); }

export function buildSignals(g, solid) { // poles with a light for people and a light for cars
  const disc = (p, x, y, z, ry, r = 0.085) => { const m = new THREE.MeshBasicMaterial({ color: '#333' }), d = new THREE.Mesh(new THREE.CircleGeometry(r, 20), m); d.position.set(x, y, z); d.rotation.y = ry; p.add(d); return m; };
  const man = go => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(32, 13, 8, 0, 7); x.fill(); x.lineWidth = 9; x.strokeStyle = '#fff'; x.lineCap = 'round'; x.beginPath(); x.moveTo(32, 26); x.lineTo(32, 40); if (go) { x.lineTo(20, 57); x.moveTo(32, 40); x.lineTo(45, 56); x.moveTo(32, 28); x.lineTo(19, 37); x.moveTo(32, 28); x.lineTo(46, 35); } else { x.moveTo(27, 40); x.lineTo(27, 58); x.moveTo(37, 40); x.lineTo(37, 58); x.moveTo(23, 28); x.lineTo(22, 42); x.moveTo(41, 28); x.lineTo(42, 42); } x.stroke(); return new THREE.CanvasTexture(c); }, STAND = man(false), WALK = man(true);
  for (const c of CROSS) { c.lights = []; for (const [x, z, ry] of c.poles) { const p = new THREE.Group(); p.position.set(x, 0, z); g.add(p); CY(p, 0.09, 0.12, 0.2, CT.mats.metal, 0, 0.1, 0); CY(p, 0.05, 0.05, 3.3, CT.mats.metal, 0, 1.65, 0); solid(x - 0.12, z - 0.12, x + 0.12, z + 0.12);
      const h = new THREE.Group(); h.position.y = 2.15; h.rotation.y = ry; p.add(h); B(h, 0.36, 0.72, 0.22, '#1f242c', 0, 0, 0.14); const pr = new THREE.MeshBasicMaterial({ map: STAND, transparent: true }), pg = new THREE.MeshBasicMaterial({ map: WALK, transparent: true }); for (const [m, y] of [[pr, 0.17], [pg, -0.17]]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.28), m); d.position.set(0, y, 0.262); h.add(d); }
      const cars = []; for (const s of [-1, 1]) { const k = new THREE.Group(); k.position.y = 2.95; k.rotation.y = (c.axis === 'z' ? PI / 2 : 0) * s + (c.axis === 'x' && s < 0 ? PI : 0); p.add(k); B(k, 0.28, 0.78, 0.18, '#1f242c', 0, 0, 0.12); cars.push([0.24, 0, -0.24].map(y => disc(k, 0, y, 0.215, 0))); }
      c.lights.push({ pr, pg, cars }); p.userData.live = true; }
    c.state = 'car'; c.t = 8 + CROSS.indexOf(c) * 3; c.want = 0; paint(c); }
}
function paint(c) { const go = c.state === 'ped'; for (const l of c.lights) { l.pr.color.set(go ? '#3a1512' : '#ff3b2a'); l.pg.color.set(go ? '#38ff7a' : '#12301c'); for (const [r, y, g] of l.cars) { r.color.set(c.state === 'ped' || c.state === 'clear' ? '#ff3b2a' : '#3a1512'); y.color.set(c.state === 'yellow' ? '#ffc22a' : '#3a2e10'); g.color.set(c.state === 'car' ? '#38ff7a' : '#12301c'); } } }

export function makeTraffic({ g, makeBus }) {
  const cars = [], buses = {}; let call = null, now = 0;
  const COL = ['#e9e6df', '#d9772f', '#3f6fb0', '#c8402f', '#38b07a', '#a568c9'];
  const add = (m, L, d, half, v, door) => { const o = { m, L, d, half, v: 0, max: v, on: true, door }; m.userData.live = true; cars.push(o); return o; };
  COL.forEach((c, i) => { const m = CT.car(c); g.add(m); add(m, i % 2 ? 'west' : 'east', (i * 53 + 12) % R.east.len, 2.0, 5.2 + (i % 3) * 0.5); });
  for (const L of ['east', 'west']) { const b = makeBus(); buses[L] = add(b.g, L, 0, 4.6, 7.5, b.door); buses[L].on = false; buses[L].bus = true; buses[L].next = L === 'east' ? 20 : 45; buses[L].dw = 0; buses[L].done = {}; }
  const clearAt = (L, d, half) => !cars.some(o => o.on && o.L === L && Math.abs(o.d - d) < o.half + half + 3);
  const start = (b, d) => { while (d > 0 && !clearAt(b.L, d, b.half)) d -= 2; if (d <= 0 && !clearAt(b.L, 0, b.half)) return false; b.d = Math.max(0, d); b.on = true; b.v = b.max; b.dw = 0; b.done = {}; return true; };
  const T = {
    cars, buses, CROSS, get call() { return call; },
    // people = [[x, z], ...] who are outside. player = {x, z} or null
    tick(dt, people, player) { now += dt;
      for (const c of CROSS) { const inX = ([x, z]) => x > c.x0 - 0.1 && x < c.x1 + 0.1 && z > c.z0 - 0.1 && z < c.z1 + 0.1, busy = people.some(inX), near = player && !inX([player.x, player.z]) && (c.axis === 'z' ? player.x > c.x0 - 0.4 && player.x < c.x1 + 0.4 && Math.min(Math.abs(player.z - c.z0), Math.abs(player.z - c.z1)) < 1.0 : player.z > c.z0 - 0.4 && player.z < c.z1 + 0.4 && Math.min(Math.abs(player.x - c.x0), Math.abs(player.x - c.x1)) < 1.0);
        c.want = near ? c.want + dt : 0; c.t -= dt; const s = c.state; if (s === 'car' && ((c.want > 1.3 && c.t < 26) || c.t <= 0)) { c.state = 'yellow'; c.t = 1.1; } else if (s === 'yellow' && c.t <= 0) { c.state = 'clear'; } else if (s === 'clear') { if (!cars.some(o => o.on && R[o.L].cross.some(q => q.c === c && o.d + o.half > q.a - 0.4 && o.d - o.half < q.b + 0.4))) { c.state = 'ped'; c.t = 7; } } else if (s === 'ped' && c.t <= 0 && !busy) { c.state = 'car'; c.t = 30; } if (s !== c.state) paint(c); }
      for (const L of ['east', 'west']) { const b = buses[L]; if (!b.on) { b.next -= dt; if (b.next <= 0 && start(b, 0)) b.next = 70; } }
      for (const o of cars) { if (!o.on) continue; const r = R[o.L], front = o.d + o.half; let room = 99;
        for (const q of r.cross) { const line = q.a - 0.9; if (q.c.state === 'car') { if (front <= line + 0.35 && cars.some(u => u !== o && u.on && u.L === o.L && u.d > o.d && u.v < 2.5 && u.d - u.half < q.b + 2 * o.half + 2.2 && u.d + u.half > q.a)) room = Math.min(room, Math.max(0, line - front)); continue; } // never wait on the crossing itself
          if (front <= line + 0.35) { const gap = line - front; if (q.c.state !== 'yellow' || gap > o.v * o.v / 14) room = Math.min(room, gap); } }
        for (const u of cars) if (u !== o && u.on && u.L === o.L && u.d > o.d) room = Math.min(room, u.d - u.half - front - 1.2);
        const [x, z] = r.at(o.d), [x2, z2] = r.at(Math.min(r.len, o.d + 0.6)), dl = Math.hypot(x2 - x, z2 - z) || 1, ux = (x2 - x) / dl, uz = (z2 - z) / dl;
        for (const [px, pz] of people) { const a = (px - x) * ux + (pz - z) * uz, s = Math.abs((px - x) * uz - (pz - z) * ux); if (a > o.half - 0.5 && a < o.half + 7 && s < 1.7 && onRoad(px, pz)) room = Math.min(room, a - o.half - 1.4); }
        if (o.bus) { if (o.dw > 0) { o.dw -= dt; room = 0; if (o.dw <= 0) o.at = null; } else for (const s of ORDER[o.L]) { const sd = STOP_D[o.L][s]; if (o.done[s] || sd < o.d - 0.1) continue; const mine = call && call.L === o.L && ((call.stage === 'wait' && call.from === s) || (call.stage === 'ride' && call.to === s)); if (sd - o.d < 0.15) { o.done[s] = true; o.dw = mine ? 60 : 2.4; o.at = s; o.v = 0; room = 0; if (mine) T.onStop && T.onStop(s, o); } else room = Math.min(room, sd - o.d); break; } }
        const want = room <= 0.02 ? 0 : Math.min(o.max, Math.sqrt(2 * 5 * Math.max(0, room))); o.v = want < o.v ? Math.max(want, o.v - dt * 11) : Math.min(want, o.v + dt * 3.2); if (room < 0.02) o.v = 0; o.d += Math.min(o.v * dt, Math.max(0, room));
        if (o.d >= r.len) { if (o.bus) { o.on = false; o.m.visible = false; continue; } o.d = 0; if (!clearAt2(o)) o.d = -12; }
        const [nx, nz] = r.at(Math.max(0, o.d)), q1 = r.at(Math.max(0, o.d - o.half * 0.6)), q2 = r.at(Math.min(r.len, o.d + o.half * 0.6)); o.m.position.set((q1[0] + q2[0]) / 2, o.v > 0.5 ? Math.sin(now * 12 + o.half) * 0.01 : 0, (q1[1] + q2[1]) / 2); o.m.rotation.y = Math.atan2(-(q2[1] - q1[1]), q2[0] - q1[0]); o.m.visible = o.d >= 0; if (o.door) { o.k = Math.max(0, Math.min(1, (o.k || 0) + (o.dw > 0.4 ? dt * 2 : -dt * 2))); o.door.position.x = 2.0 - o.k * 1.3; } } },
    // going by bus: wait at a stop, ride, get off
    lineFor(from, to) { for (const L of ['east', 'west']) if (ORDER[L].indexOf(from) >= 0 && ORDER[L].indexOf(to) > ORDER[L].indexOf(from)) return L; return null; },
    ask(L, from, to) { call = { L, from, to, stage: 'wait' }; const b = buses[L], sd = STOP_D[L][from]; if (b.at === from && b.dw > 0) { b.dw = 60; T.onStop && T.onStop(from, b); return; } if (b.on && b.d < sd - 3) return; if ((b.on && b.d - sd < 45) || !start(b, sd - 55)) call.queued = true; },
    pump() { if (call && call.queued) { const b = buses[call.L], sd = STOP_D[call.L][call.from]; if ((!b.on || b.d - sd > 45) && start(b, sd - 55)) call.queued = false; else if (b.on && b.d < sd - 3) call.queued = false; } },
    boarded() { if (call) { call.stage = 'ride'; buses[call.L].dw = 0.9; } }, off() { if (call) { const b = buses[call.L]; b.dw = 1.2; } call = null; }, cancel() { if (call && call.stage === 'wait') { const b = buses[call.L]; if (b.dw > 2) b.dw = 1; } call = null; },
    crossingAt: (x, z) => CROSS.find(c => x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1) || null,
  };
  const clearAt2 = o => !cars.some(u => u !== o && u.on && u.L === o.L && u.d < u.half + o.half + 3 && u.d > -1);
  for (let k = 0; k < 1; k++) T.tick(0.016, [], null);
  return T;
}
export const onRoad = (x, z) => ROADS.some(r => x > r[0] && x < r[2] && z > r[1] && z < r[3]) || CROSS.some(c => x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1);
