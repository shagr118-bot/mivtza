// Dressing the world with real models: products on the supermarket shelves, things on tables and counters.
import * as THREE from 'three';
import { loadModels, place, instances, sizeOf } from './models.js';
import { MODELS as DECOR_MODELS } from './decor.js';
import { island } from './city.js';
import { bake } from './bake.js';

const F = n => 'food/' + n, U = n => 'furn/' + n;
const NEED = ['bag', 'can', 'canSmall', 'peanutButter', 'bottleKetchup', 'bottleMusterd', 'bottleOil', 'wineRed', 'wineWhite', 'honey', 'sodaBottle', 'soda', 'sodaCan', 'chocolateWrapper', 'candyBar', 'cookieChocolate', 'donut', 'carton', 'cartonSmall', 'cheese', 'loaf', 'loafRound', 'loafBaguette', 'croissant', 'muffin', 'cupcake', 'apple', 'banana', 'tomato', 'broccoli', 'orange', 'pear', 'lemon', 'plate', 'glassWine', 'mug', 'grapes', 'watermelon', 'pineapple', 'lollypop'].map(F)
  .concat(['kitchenMicrowave', 'kitchenCoffeeMachine', 'toaster', 'books', 'lampRoundTable', 'lampRoundFloor', 'pottedPlant', 'plantSmall1', 'plantSmall2', 'plantSmall3', 'laptop', 'radio', 'bear', 'rugRound', 'speakerSmall'].map(U));

export async function dressWorld(W) {
  await loadModels([...new Set(NEED.concat(DECOR_MODELS))]);
  const R = W.R, d = W.deco;
  supermarket(R.grocery.g, d);
  home(R, d);
  schools(R, d);
}

// lay products along a shelf: a row of one model, spaced by its own width
function row(parent, model, x, y, z0, z1, h, opt = {}) {
  const s = sizeOf(F(model)); if (!s) return; const k = h / s.y, step = Math.max(s.x, s.z) * k + (opt.gap ?? 0.03), list = [];
  for (let z = z0 + step / 2; z <= z1 - step / 2 + 1e-3; z += step) list.push([x, y, z, opt.ry ?? 0]);
  instances(F(model), parent, list, { h });
}
function supermarket(g, d) {
  // the plain coloured boxes go; real products come instead
  const drop = []; g.traverse(o => { if (o.isInstancedMesh && o.userData.fill) drop.push(o); }); drop.forEach(o => o.parent.remove(o));
  const busy = { '67.0:-1': [32.4, 34.2], '67.0:1': [33.0], '70.3:-1': [35.2], '70.3:1': [32.8], '73.6:-1': [33.4], '73.6:1': [35.0] };
  const THEME = { 67.0: [['bag', 0.36], ['can', 0.28], ['peanutButter', 0.24], ['bottleKetchup', 0.3]], 70.3: [['wineRed', 0.42], ['wineWhite', 0.42], ['honey', 0.22], ['sodaBottle', 0.38]], 73.6: [['soda', 0.3], ['sodaCan', 0.22], ['cookieChocolate', 0.07], ['donut', 0.08]] };
  const ALT = { 67.0: ['canSmall', 'bottleMusterd', 'bottleOil', 'can'], 70.3: ['wineWhite', 'wineRed', 'sodaBottle', 'honey'], 73.6: ['sodaCan', 'soda', 'candyBar', 'chocolateWrapper'] };
  for (const gx of d.gondolas) for (const sd of [-1, 1]) {
    const skip = busy[`${gx.toFixed(1)}:${sd}`] || [];
    for (let l = 0; l < 4; l++) {
      const y = 0.17 + l * 0.48, [m, h] = THEME[gx][l], alt = ALT[gx][l], x = gx + sd * 0.3;
      let z = 31.7; const segs = []; for (const c of skip.slice().sort((a, b) => a - b)) { segs.push([z, c - 0.5]); z = c + 0.5; } segs.push([z, 36.3]);
      segs.forEach(([a, b], i) => { if (b - a > 0.2) row(d.gondolaRoot || g, i % 2 ? alt : m, x, y, a, b, alt === 'candyBar' || alt === 'chocolateWrapper' ? (i % 2 ? 0.06 : h) : h, { ry: sd > 0 ? Math.PI / 2 : -Math.PI / 2 }); });
    }
  }
  // the fridges: milk, small milk, bottles
  const FR = [['carton', 0.32], ['cartonSmall', 0.24], ['sodaBottle', 0.36], ['cheese', 0.13]];
  for (let l = 0; l < 4; l++) {
    const y = 0.32 + l * 0.46, clusters = l === 1 || l === 2 ? [64.6, 67.4, 72.6, 75.4] : [], z = 28.6;
    let x = 63.0; const segs = []; for (const c of clusters) { segs.push([x, c - 0.85]); x = c + 0.85; } segs.push([x, 77.1]);
    for (const [a, b] of segs) if (b - a > 0.2) { const [m, h] = FR[(l + Math.round(a)) % FR.length], s = sizeOf(F(m)), k = h / s.y, step = Math.max(s.x, s.z) * k + 0.03, list = []; for (let xx = a + step / 2 + 0.02; xx <= b - step / 2; xx += step) list.push([xx, y, z, 0]); instances(F(m), g, list, { h }); }
  }
  // the product spots on the list keep their place but get real products
  const swap = { milk: ['carton', 0.32], cheese: ['cheese', 0.13], juice: ['wineRed', 0.4], rice: ['bag', 0.34], oil: ['bottleOil', 0.38], honey: ['honey', 0.22], choc: ['chocolateWrapper', 0.06], bread: ['loaf', 0.22], challah: ['loafRound', 0.2] };
  for (const [id, [m, h]] of Object.entries(swap)) {
    const p = d.products[id]; if (!p) continue; const spots = new Map();
    p.g.children.forEach(ch => { if (!ch.geometry) return; ch.geometry.computeBoundingBox(); const bb = ch.geometry.boundingBox, bottom = ch.position.y + bb.min.y * ch.scale.y, key = `${Math.round(ch.position.x * 5)}:${Math.round(ch.position.z * 5)}:${Math.round(bottom * 2)}`; if (!spots.has(key) || spots.get(key)[1] > bottom) spots.set(key, [ch.position.x, bottom, ch.position.z]); });
    p.g.clear(); const ry = id === 'bread' || id === 'challah' ? Math.PI / 2 : 0;
    instances(F(m), p.g, [...spots.values()].map(([x, y, z]) => [x, y, z, ry]), { h });
  }
  // fruit and vegetable crates
  const crateFill = (p, model, h, n = 30) => { if (!p) return; p.children.slice().forEach(o => { if (o.geometry && (o.geometry.type === 'SphereGeometry' || o.geometry.type === 'TorusGeometry')) p.remove(o); }); const list = []; for (let k = 0; k < n; k++) { const r = Math.floor(k / 6); list.push([-0.5 + (k % 6) * 0.2 + (r % 2) * 0.03, 0.91 - r * 0.019, -0.31 + r * 0.15, k * 1.3]); if (k % 6 < 5 && r < 4) list.push([-0.4 + (k % 6) * 0.2, 0.91 - r * 0.019 + h * 0.62, -0.24 + r * 0.15, k * 2.1]); }; instances(F(model), p, list, { h }); };
  crateFill(d.products.apples.crate, 'apple', 0.16); crateFill(d.products.bananas.crate, 'banana', 0.12, 12); crateFill(d.products.tomatoes.crate, 'tomato', 0.13); crateFill(d.vegCrate, 'broccoli', 0.2, 12);
  // bakery: pastries on the upper shelf, baguettes
  { const list = [], list2 = []; for (let k = 0; k < 7; k++) (k % 2 ? list2 : list).push([77.3, 1.83, 31.9 + k * 0.48, 0]); instances(F('croissant'), g, list, { h: 0.14 }); instances(F('muffin'), g, list2, { h: 0.16 }); }
  // a fruit stand by the entrance
  { const t = new THREE.Group(); t.position.set(68.05, 0, 37.9); g.add(t); island(t); bake(t); const pile = (m, h, x, y, z, n, s) => { const l = []; for (let k = 0; k < n; k++) l.push([x - 0.25 + (k % 4) * 0.165, y + Math.floor(k / 8) * h * 0.6, z - 0.1 + (Math.floor(k / 4) % 2) * 0.19, k * 1.7]); instances(F(m), t, l, { h }); }; pile('orange', 0.15, -0.38, 0.56, 0.2, 15); pile('pear', 0.18, 0.38, 0.56, 0.2, 15); pile('lemon', 0.13, 0, 0.78, -0.25, 15); place(F('pineapple'), t, 0.62, 0.5, -0.28, { h: 0.45 }); place(F('watermelon'), t, -0.58, 0.5, -0.25, { h: 0.3 }); }
}
function home(R, d) {
  const k = R.kitchen.g; place(U('kitchenMicrowave'), k, 6.45, 0.94, -2.6, { h: 0.32 }); place(U('kitchenCoffeeMachine'), k, 8.95, 0.94, -2.62, { h: 0.34 }); place(U('toaster'), k, 9.55, 0.94, -2.6, { h: 0.18 });
  instances(F('apple'), k, [[7.05, 0.8, 2.85, 0], [7.15, 0.8, 2.75, 1]], { h: 0.1 }); place(F('banana'), k, 7.6, 0.8, 2.85, { h: 0.08, ry: 0.6 }); place(F('mug'), k, 6.9, 0.8, 2.3, { h: 0.1 });
  const dn = R.dining.g, seats = [[-0.6, 0.55], [0.5, 0.55], [1.6, 0.55], [-0.6, 1.45], [0.5, 1.45], [1.6, 1.45], [-0.75, 1.0], [1.75, 1.0]];
  instances(F('plate'), dn, seats.map(([x, z]) => [x, 0.84, z, 0]), { w: 0.3 }); instances(F('glassWine'), dn, seats.map(([x, z]) => [x + 0.18, 0.84, z + (z < 1 ? 0.1 : -0.1), 0]), { h: 0.14 });
  const lv = R.living.g; place(U('books'), lv, -9.3, 0.46, 1.35, { h: 0.12, ry: 0.4 }); place(U('lampRoundTable'), lv, -5.6, 0.62, -1.85, { h: 0.45 }); place(U('pottedPlant'), lv, -3.6, 0, 3.2, { h: 1.1 });
  place(U('books'), R.boys.g, -6.15, 0.77, -11.35, { h: 0.12, ry: -0.3 }); place(U('plantSmall2'), R.boys.g, -7.05, 0.77, -11.55, { h: 0.25 });
  place(U('books'), R.girls.g, 0.5, 0.77, -9.1, { h: 0.12, ry: 0.3 }); place(U('plantSmall3'), R.girls.g, -3.55, 0.55, -11.4, { h: 0.22 });
  place(U('plantSmall1'), R.parents.g, 2.6, 0.55, -11.55, { h: 0.22 });
  place(U('pottedPlant'), R.hall.g, 3.0, 0, -4.4, { h: 1.0 }); place(U('pottedPlant'), R.entrance.g, -2.4, 0, 5.6, { h: 1.0 });
}
function schools(R, d) {
  for (const id of ['cheder', 'gschool']) {
    const r = R[id], g = r.g, cx = (r.x0 + r.x1) / 2;
    for (const z of [33.6, 35.4]) for (const x of [cx - 2.9, cx, cx + 2.9]) place(U('books'), g, x + 0.05, 0.73, z - 0.12, { h: 0.08, ry: (x + z) % 1 });
    place(U('pottedPlant'), g, cx + 1.4, 0.77, 31.55, { h: 0.35 }); place(F('apple'), g, cx + 0.6, 0.78, 31.5, { h: 0.1 });
  }
  const L = R.library.g; place(U('lampRoundFloor'), L, 83.1, 0, 36.0, { h: 1.6 }); place(U('books'), L, 85.4, 0.45, 37.7, { h: 0.14, ry: 0.5 }); place(U('pottedPlant'), L, 93.3, 0, 38.9, { h: 1.1 }); place(U('lampRoundTable'), L, 90.3, 0.98, 38.0, { h: 0.4 });
}
