// Missions: real-life errands with several stops — collect, buy, bring, arrange, take the little ones along
import * as THREE from 'three';
import { Char, T, mesh, rbox, COATS } from './chars.js';
import * as CT from './city.js';
import { openChallenge } from './challenges.js';
import { STOPS, STOP_NAME, onRoad } from './traffic.js';
const { B, BX, CY, SP, TO } = CT, PI = Math.PI;

/* ---------- things you carry: [name, icon, price, shape, colours] ---------- */
const IT = {
  challah: ['חלות', '🍞', 8, 'loaf', '#d99a4a'], cake: ['עוגה', '🎂', 12, 'cake', '#fff1dc', '#e58fa6'], rolls: ['לחמניות', '🥯', 5, 'loaf', '#c98544'], rugelach: ['רוגלך', '🥐', 6, 'loaf', '#a8622e'], bread: ['לחם', '🍞', 6, 'loaf', '#b5702f'],
  juice: ['מיץ ענבים', '🍇', 10, 'bottle', '#7a2a5a'], milk: ['חלב', '🥛', 5, 'box', '#ffffff', '#4a7fc8'], eggs: ['ביצים', '🥚', 11, 'eggs', '#d8c6a6'], cheese: ['גבינה', '🧀', 9, 'round', '#ffd24a'], candles: ['נרות שבת', '🕯️', 8, 'box', '#ffffff', '#1f3f78'], honey: ['דבש', '🍯', 9, 'jar', '#f0a030'], cookies: ['עוגיות', '🍪', 6, 'box', '#f0a030', '#a8693a'], choc: ['שוקולד', '🍫', 7, 'box', '#6b3a1f', '#e05a4f'], rice: ['אורז', '🍚', 7, 'sack', '#fbf6ea'], oil: ['שמן', '🫒', 12, 'bottle', '#c9b53a'], pasta: ['פסטה', '🍝', 6, 'box', '#f0b941', '#e05a4f'], apples: ['תפוחים', '🍎', 6, 'fruit', '#e05a4f'], bananas: ['בננות', '🍌', 5, 'fruit', '#f0d040'], tomatoes: ['עגבניות', '🍅', 4, 'fruit', '#d8392b'],
  flour: ['קמח', '🌾', 6, 'sack', '#f6efdf'], sugar: ['סוכר', '🍚', 5, 'sack', '#ffffff'], flowers: ['זר פרחים', '💐', 7, 'flowers'], plant: ['עציץ', '🪴', 9, 'flowers'], gift: ['מתנה', '🎁', 15, 'gift', '#4a7fc8', '#ffd24a'], car: ['מכונית אדומה', '🚗', 14, 'car', '#e05a4f'], ball: ['כדור', '⚽', 9, 'ball', '#4a7fc8'], blocks: ['קוביות', '🧱', 12, 'blocks'], teddy: ['דובי', '🧸', 13, 'teddy', '#c98d5a'], balloons: ['בלונים', '🎈', 4, 'balloon'], puzzle: ['פאזל', '🧩', 10, 'box', '#38b07a', '#f0b941'],
  mezuzah: ['מזוזה', '📜', 20, 'mezuzah'], siddur: ['סידור', '📖', 10, 'book', '#1f2a4a'], chumash: ['חומש', '📗', 12, 'book', '#203a2c'], book: ['ספר', '📘', 0, 'book', '#4a7fc8'], pushka: ['קופת צדקה', '🪙', 8, 'box', '#2f5a9e', '#ffd24a'], cup: ['גביע קידוש', '🏆', 18, 'cup', '#cfd6e0'],
  soup: ['סיר מרק', '🍲', 0, 'pot', '#c9483c'], tea: ['כוס תה חם', '🍵', 0, 'tea', '#e05a4f'], cups: ['כוסות', '🥤', 0, 'cups'], plates: ['צלחות', '🍽️', 0, 'plates'], blanket: ['שמיכה', '🧣', 0, 'cloth', '#5f7f9a'], cloth: ['מפה לבנה', '⬜', 0, 'cloth', '#ffffff'], shoes: ['נעליים', '👟', 0, 'shoes', '#e05a4f'], coat: ['מעיל', '🧥', 0, 'cloth', '#3f6b4a'], mitten: ['כפפות', '🧤', 0, 'cloth', '#c9483c'], pacifier: ['מוצץ', '🍼', 0, 'ball', '#7fbdea'], bottle: ['בקבוק', '🍼', 0, 'jar', '#ffffff'], shovel: ['את חפירה', '🥄', 0, 'shovel'], salt: ['חול לשלג', '🪣', 0, 'bucket'], hammer: ['פטיש', '🔨', 0, 'hammer'], nails: ['מסמרים', '📌', 0, 'box', '#8f959e', '#5b6b8b'], glasses: ['משקפיים', '👓', 0, 'box', '#22252d', '#5a3a28'], bag: ['תיק', '💼', 0, 'box', '#5a3a28', '#c9a24a'], sandwich: ['כריך', '🥪', 0, 'loaf', '#e0b878'], lego: ['צעצוע', '🧸', 0, 'blocks'], laundry: ['כביסה', '🧺', 0, 'bucket'], basket: ['סלסלה', '🧺', 0, 'basket'], box: ['ארגז', '📦', 0, 'box', '#c79a5a', '#a87c46'], letter: ['מכתב', '✉️', 0, 'cloth', '#fffaf0'], chair: ['כיסא', '🪑', 0, 'chair'], cards: ['כרטיס ברכה', '💌', 0, 'cloth', '#ffd6e0'], carrots: ['גזר', '🥕', 4, 'fruit', '#ee7d2a'], potatoes: ['תפוחי אדמה', '🥔', 5, 'fruit', '#c9a068'], vest: ['אפוד זוהר', '🦺', 0, 'cloth', '#ff8a1f'], keys: ['צרור מפתחות', '🔑', 0, 'keys'], pouch: ['שקית שנמצאה', '👝', 0, 'sack', '#8a5fa8'],
};
export function itemMesh(id) {
  const [, , , sh, a = '#e05a4f', b = '#ffffff'] = IT[id], g = new THREE.Group();
  if (sh === 'loaf') for (let r = 0; r < 2; r++) for (let q = 0; q < 5; q++) SP(g, 0.1, T(q % 2 ? a : CT.B ? '#e0aa62' : a), (r - 0.5) * 0.24, 0.09, -0.2 + q * 0.1, { s: [1, 0.8 + Math.sin(q / 4 * PI) * 0.35, 1] });
  else if (sh === 'cake') { CY(g, 0.26, 0.26, 0.02, '#ffffff', 0, 0.01, 0, { seg: 28 }); CY(g, 0.21, 0.21, 0.13, a, 0, 0.09, 0, { seg: 28 }); CY(g, 0.215, 0.215, 0.04, b, 0, 0.15, 0, { seg: 28 }); for (let k = 0; k < 8; k++) SP(g, 0.03, T('#e0353f'), Math.cos(k / 8 * PI * 2) * 0.15, 0.19, Math.sin(k / 8 * PI * 2) * 0.15); }
  else if (sh === 'bottle') { CY(g, 0.075, 0.08, 0.28, a, 0, 0.14, 0); CY(g, 0.028, 0.05, 0.1, a, 0, 0.33, 0); CY(g, 0.032, 0.032, 0.04, '#e8b93f', 0, 0.39, 0); CY(g, 0.079, 0.082, 0.1, '#fff6e0', 0, 0.14, 0); }
  else if (sh === 'box') { B(g, 0.28, 0.34, 0.16, a, 0, 0.17, 0); B(g, 0.285, 0.1, 0.165, b, 0, 0.2, 0); }
  else if (sh === 'eggs') { B(g, 0.38, 0.08, 0.2, a, 0, 0.04, 0); for (let k = 0; k < 8; k++) SP(g, 0.045, T('#fff3e4'), -0.13 + (k % 4) * 0.088, 0.1, k < 4 ? -0.05 : 0.05, { s: [1, 1.25, 1] }); }
  else if (sh === 'round') CY(g, 0.17, 0.17, 0.12, a, 0, 0.06, 0, { seg: 28 });
  else if (sh === 'jar') { CY(g, 0.1, 0.1, 0.2, a, 0, 0.1, 0); CY(g, 0.105, 0.105, 0.05, '#c9483c', 0, 0.22, 0); }
  else if (sh === 'sack') { SP(g, 0.17, T(a), 0, 0.16, 0, { s: [1, 1.1, 0.8] }); CY(g, 0.08, 0.05, 0.09, a, 0, 0.36, 0); TO(g, 0.055, 0.013, T('#c9483c'), 0, 0.32, 0, { rx: PI / 2 }); }
  else if (sh === 'fruit') { CY(g, 0.18, 0.13, 0.1, '#c79a5a', 0, 0.05, 0); for (let k = 0; k < 7; k++) SP(g, 0.075, T(a), Math.cos(k) * 0.09 * (k ? 1 : 0), 0.13 + (k > 4 ? 0.08 : 0), Math.sin(k) * 0.09 * (k ? 1 : 0)); }
  else if (sh === 'flowers') { CY(g, id === 'plant' ? 0.12 : 0.1, id === 'plant' ? 0.09 : 0.03, id === 'plant' ? 0.18 : 0.26, id === 'plant' ? '#b5734a' : '#fff0f4', 0, 0.12, 0); for (let k = 0; k < 14; k++) { const q = k * 2.4, d = 0.13 * Math.sqrt(k / 14); SP(g, 0.055, T(k % 4 === 3 ? '#4f9a52' : ['#e0503f', '#f4c94a', '#c47ad8', '#ffffff'][k % 4]), Math.cos(q) * d, 0.34 + (k % 3) * 0.035, Math.sin(q) * d, { s: [1, 0.8, 1] }); } }
  else if (sh === 'gift') { B(g, 0.32, 0.26, 0.32, a, 0, 0.13, 0); B(g, 0.33, 0.265, 0.06, b, 0, 0.133, 0); B(g, 0.06, 0.265, 0.33, b, 0, 0.133, 0); for (const s of [-1, 1]) TO(g, 0.055, 0.018, T(b), s * 0.05, 0.3, 0, { ry: s * 0.5 }); }
  else if (sh === 'car') { B(g, 0.38, 0.1, 0.19, a, 0, 0.1, 0); B(g, 0.2, 0.09, 0.17, '#cfe8ff', -0.02, 0.19, 0); for (const x of [-0.12, 0.12]) CY(g, 0.05, 0.05, 0.21, '#22252d', x, 0.05, 0, { rx: PI / 2 }); }
  else if (sh === 'ball') { SP(g, id === 'pacifier' ? 0.09 : 0.16, T(a), 0, 0.16, 0); TO(g, id === 'pacifier' ? 0.07 : 0.161, 0.014, T('#ffffff'), 0, id === 'pacifier' ? 0.05 : 0.16, 0, { rx: 1.2 }); }
  else if (sh === 'blocks') for (let k = 0; k < 4; k++) B(g, 0.14, 0.14, 0.14, ['#e05a4f', '#4a7fc8', '#38b07a', '#f0b941'][k], [-0.09, 0.08, 0, 0.02][k], [0.07, 0.07, 0.21, 0.35][k], 0, { ry: k * 0.3 });
  else if (sh === 'teddy') { SP(g, 0.13, T(a), 0, 0.13, 0); SP(g, 0.1, T(a), 0, 0.32, 0.02); for (const s of [-1, 1]) { SP(g, 0.04, T(a), s * 0.075, 0.41, 0); SP(g, 0.05, T(a), s * 0.12, 0.17, 0.05); SP(g, 0.055, T(a), s * 0.08, 0.04, 0.1); SP(g, 0.013, T('#1c1c20'), s * 0.035, 0.34, 0.115); } }
  else if (sh === 'balloon') for (let k = 0; k < 3; k++) { SP(g, 0.13, T(['#e05a4f', '#4a7fc8', '#f0b941'][k]), (k - 1) * 0.17, 0.75 + (k % 2) * 0.12, 0, { s: [1, 1.2, 1] }); BX(g, 0.006, 0.62, 0.006, '#ffffff', (k - 1) * 0.085, 0.35, 0, { rz: -(k - 1) * 0.27 }); }
  else if (sh === 'mezuzah') { B(g, 0.09, 0.4, 0.07, '#d4dde9', 0, 0.22, 0); SP(g, 0.025, T('#2f5a9e'), 0, 0.36, 0.035); }
  else if (sh === 'book') { B(g, 0.26, 0.07, 0.34, a, 0, 0.04, 0); B(g, 0.24, 0.05, 0.335, '#fff6e0', 0.012, 0.04, 0.008); B(g, 0.14, 0.012, 0.18, '#e8b93f', 0, 0.076, 0); }
  else if (sh === 'cup') { CY(g, 0.1, 0.05, 0.16, CT.mats.chrome, 0, 0.24, 0); CY(g, 0.016, 0.016, 0.12, CT.mats.chrome, 0, 0.11, 0); CY(g, 0.08, 0.09, 0.02, CT.mats.chrome, 0, 0.01, 0); }
  else if (sh === 'pot') { CY(g, 0.2, 0.18, 0.2, a, 0, 0.1, 0, { seg: 28 }); CY(g, 0.205, 0.205, 0.025, CT.mats.chrome, 0, 0.21, 0, { seg: 28 }); SP(g, 0.03, T('#22252d'), 0, 0.245, 0); for (const s of [-1, 1]) TO(g, 0.045, 0.014, T('#22252d'), s * 0.22, 0.14, 0); }
  else if (sh === 'tea') { CY(g, 0.075, 0.055, 0.14, a, 0, 0.08, 0); TO(g, 0.045, 0.012, T(a), 0.09, 0.08, 0); CY(g, 0.066, 0.066, 0.01, '#a8622e', 0, 0.148, 0); }
  else if (sh === 'cups') for (let k = 0; k < 4; k++) CY(g, 0.07, 0.05, 0.13, ['#e05a4f', '#4a7fc8', '#38b07a', '#f0b941'][k], k % 2 ? 0.08 : -0.08, 0.07, k < 2 ? -0.07 : 0.07);
  else if (sh === 'plates') for (let k = 0; k < 5; k++) CY(g, 0.19, 0.15, 0.022, '#ffffff', 0, 0.02 + k * 0.028, 0, { seg: 28 });
  else if (sh === 'cloth') { B(g, 0.36, 0.07, 0.26, a, 0, 0.04, 0); B(g, 0.34, 0.05, 0.24, a, 0, 0.1, 0); }
  else if (sh === 'shoes') for (const s of [-1, 1]) { B(g, 0.12, 0.09, 0.26, a, s * 0.08, 0.05, 0); B(g, 0.12, 0.03, 0.27, '#ffffff', s * 0.08, 0.015, 0); }
  else if (sh === 'shovel') { CY(g, 0.018, 0.018, 0.9, '#8a5a3c', 0, 0.62, 0); B(g, 0.32, 0.3, 0.04, '#4a7fc8', 0, 0.15, 0.02); B(g, 0.16, 0.03, 0.03, '#22252d', 0, 1.07, 0); }
  else if (sh === 'bucket') { CY(g, 0.17, 0.13, 0.22, id === 'laundry' ? '#e9dcc6' : '#4a7fc8', 0, 0.11, 0); for (let k = 0; k < 5; k++) SP(g, 0.075, T(id === 'laundry' ? ['#9fd0f5', '#ffffff', '#f3d9a8'][k % 3] : '#d8b878'), Math.cos(k * 1.3) * 0.08, 0.22, Math.sin(k * 1.3) * 0.08, { s: [1, 0.6, 1] }); }
  else if (sh === 'hammer') { CY(g, 0.02, 0.02, 0.4, '#a8743c', 0, 0.2, 0); B(g, 0.2, 0.08, 0.08, '#7f8794', 0, 0.42, 0); }
  else if (sh === 'chair') { B(g, 0.42, 0.05, 0.42, '#a8743c', 0, 0.45, 0); B(g, 0.42, 0.45, 0.05, '#a8743c', 0, 0.7, -0.19); for (const x of [-1, 1]) for (const z of [-1, 1]) BX(g, 0.045, 0.44, 0.045, '#8a5a3c', x * 0.17, 0.22, z * 0.17); }
  else if (sh === 'keys') { TO(g, 0.1, 0.016, CT.mats.chrome, 0, 0.3, 0); for (const s of [-1, 0, 1]) { B(g, 0.035, 0.2, 0.02, s ? '#d9a832' : '#9aa5b5', s * 0.07, 0.12, s * 0.02, { rz: s * 0.35 }); B(g, 0.05, 0.03, 0.02, s ? '#d9a832' : '#9aa5b5', s * 0.09 + 0.02, 0.05, s * 0.02); } }
  else if (sh === 'basket') { CY(g, 0.22, 0.16, 0.2, '#c79a5a', 0, 0.1, 0); TO(g, 0.2, 0.016, T('#a87c46'), 0, 0.2, 0); }
  return g;
}
function pileMesh() { const g = new THREE.Group(); SP(g, 0.62, CT.mats.snow, 0, 0, 0, { s: [1, 0.62, 0.85] }); SP(g, 0.36, CT.mats.snow, 0.4, 0, 0.16, { s: [1, 0.6, 1] }); return g; }

export function makeMissions(c) {
  const { W, scene, G, esc } = c, sfx = c.sfx, D = W.deco;
  const nm = id => IT[id][0], ico = id => IT[id][1], price = id => IT[id][2];
  /* ---------- the people of the neighbourhood ---------- */
  const PEOPLE = {}; // id -> { c, name, n, at() }
  const person = (id, kind, name, opt, x, z, h, room, vis = true) => { const ch = new Char(kind, opt); ch.root.position.set(x, 0, z); ch.heading = h; ch.root.rotation.y = h; scene.add(ch.root); ch.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); const n = { c: ch, name, room, fixed: true, present: vis }; c.npcs.push(n); PEOPLE[id] = { c: ch, name, n }; return PEOPLE[id]; };
  const beard = s => ({ '#5a3a28': s }), S = D.shopAt, H = D.homes;
  const keeper = (id, shop, kind, name, opt) => { const s = S[shop], [x, z] = s.keeper, p = person(id, kind, name, opt, x, z, s.face || 0, shop === 'florist' ? 'street' : shop); p.at = () => s.pay; W.obstacles.push({ x0: x - 0.3, z0: z - 0.3, x1: x + 0.3, z1: z + 0.3 }); };
  keeper('baker', 'bakery', 'abba', 'האופה', { pal: { '#22252d': '#f3ead6', '#2f333d': '#e6d9bd', '#5a3a28': '#8a5a34' } });
  keeper('toyman', 'toyshop', 'abba', 'מוכר הצעצועים', { pal: { '#22252d': '#4a6fa8', '#2f333d': '#3d5f94', '#5a3a28': '#c8752e' } });
  keeper('sofer', 'judaica', 'abba', 'ר׳ מענדל הסופר', { pal: { '#5a3a28': '#e6e1d8' } });
  keeper('florist', 'florist', 'ima', 'מוכרת הפרחים', { apron: false, pal: { '#a8559b': '#c9793a', '#8a3f80': '#a8602a', '#34507a': '#3f5f4a' } }); PEOPLE.florist.c.setCoat(true, '#3f6b5a');
  const home = (id, kind, name, opt, coat) => { const h = H[id], p = person(id, kind, name, opt, h.x, h.z, 0, 'street', false); p.at = () => [h.x, h.out]; p.home = true; if (coat) p.c.setCoat(true, coat); };
  home('savta', 'ima', 'סבתא רבקה', { apron: false, pal: { '#a8559b': '#7a6aa0', '#8a3f80': '#5f5284', '#34507a': '#4a4456', '#8fb8de': '#efe6f5' } });
  home('friedman', 'ima', 'גברת פרידמן', { apron: true, pal: { '#a8559b': '#c0504a', '#8a3f80': '#9a3c38' } });
  home('zalman', 'abba', 'ר׳ זלמן', { pal: { '#5a3a28': '#f0ede6' } });
  person('gabbai', 'abba', 'הגבאי', { pal: { '#5a3a28': '#9a8f84' } }, 98.1, 40.45, 0, 'street', false).at = () => [98.1, 41.6]; PEOPLE.gabbai.home = true;
  person('yanki', 'boy', 'יענקי', { outfit: 'check' }, H.friedman.x + 0.7, H.friedman.z + 0.3, 0, 'street', false).at = () => [H.friedman.x + 0.5, H.friedman.out]; PEOPLE.yanki.c.root.scale.setScalar(0.82); PEOPLE.yanki.c.setCoat(true, '#8a5fa8');
  const front = (ch, d = 0.9) => [ch.root.position.x + Math.sin(ch.root.rotation.y) * d, ch.root.position.z + Math.cos(ch.root.rotation.y) * d];
  Object.assign(PEOPLE, {
    ima: { c: c.ima, name: 'אמא', at: () => front(c.ima), room: () => c.NPC.ima.room }, abba: { c: c.abba, name: 'אבא', at: () => front(c.abba), room: () => c.NPC.abba.room },
    meir: { c: c.meir, name: 'מאיר', n: c.npcs.find(n => n.c === c.meir), at: () => front(c.meir) }, baby: { c: c.baby, name: 'שמוליק', at: () => [6.35, -10.3] },
    grocer: { c: c.grocer, name: 'המוכר', at: () => [74.0, 36.8] }, librarian: { c: c.librarian, name: 'הספרנית', at: () => [90.6, 37.3] },
    teacher: { get c() { return c.teacher(); }, get name() { return G('הרבי', 'המורה'); }, at: () => { const s = D.school[G('boy', 'girl')]; return [s.teacherAt[0], s.teacherAt[1] + 1.2]; } },
  });
  const who = id => { if (!id) return null; if (id === 'me') return { c: c.me, name: '', at: () => [0, 0] }; if (id.startsWith('sib:')) { const s = c.sibs.find(q => 'sib:' + q.p.id === id); return s && { c: s.c, name: s.p.name, n: s.n, at: () => front(s.c), room: () => s.n.room }; } return PEOPLE[id]; };
  const meirHome = { x: c.meir.root.position.x, z: c.meir.root.position.z, h: 0.5 }, meirBox = W.obstacles.find(o => Math.abs((o.x0 + o.x1) / 2 - meirHome.x) < 0.02 && Math.abs((o.z0 + o.z1) / 2 - meirHome.z) < 0.02);

  /* ---------- places ---------- */
  const OWN = () => G('boys', 'girls'), HOME_PTS = [[-10.5, -6.6], [-4.6, -6.4], [2.6, -6.2], [-11.0, 4.2], [9.6, 3.9], [10.2, -6.0], [-2.2, 4.3], [3.2, -2.3], [-4.0, 4.2], [9.8, -4.1], [-11.2, -4.2], [-10.8, -1.6], [1.2, 6.4], [-6.6, -6.4], [-2.4, 0.4]];
  const PARK = [[-8, 27], [0.5, 26.5], [-15.5, 30], [5, 34], [-9, 35.2], [1, 43.5], [-14.5, 43], [7.5, 37.5], [-17.5, 27], [-2, 45], [4, 40]];
  const homePts = () => HOME_PTS.filter(([x, z]) => { const r = c.roomAt(x, z); return r !== G('girls', 'boys'); });
  const AT = { table: [0.5, 2.9], counter: [6.0, 2.2], fridge: [9.7, -1.6], stove: [5.55, -0.9], entrance: [-1.9, 7.0], door: [0.3, 10.6], closet: [5.6, -9.9], linen: [9.8, -6.2], shelf: [-11.2, -0.8], cups: [8.0, -1.9], swings: [-4, 37.6], slide: [-12, 41.6], till: [74.0, 36.8] };
  const prod = id => { const p = D.products[id]; return p ? [p.x, p.z] : [66.0, 30.4]; };
  const shelf = (shop, k) => S[shop].shelf[k % S[shop].shelf.length];

  /* ---------- building blocks: targets ---------- */
  const get = (item, at, o = {}) => ({ act: 'get', item, at, y: 0.75, ...o });
  const buyAt = (shop, items) => items.map((it, k) => get(it, shop === 'grocery' ? prod(it) : shelf(shop, k)));
  const pay = (w, items) => ({ act: 'pay', who: w, items });
  const give = (w, items, line, o = {}) => ({ act: 'give', who: w, items: [].concat(items), line, ...o });
  const talk = (w, line, o = {}) => ({ act: 'talk', who: w, line, ...o });
  const put = (items, at, y = 0.82, o = {}) => ({ act: 'put', items: [].concat(items), at, y, ...o });
  const clear = (kind, at, label, icon, o = {}) => ({ act: 'clear', kind, at, label, icon, ...o });
  const press = (at, hits, label, icon, o = {}) => ({ act: 'press', at, hits, label, icon, ...o });
  const take = (w, line) => ({ act: 'take', who: w, line });
  const drop = (at, label, line) => ({ act: 'drop', at, label, line, icon: '👋' });
  const ask = (w, q, opts, ok, line, o = {}) => ({ act: 'ask', who: w, q, opts, ok, line, ...o });
  const cook = (at, title, need, line, o = {}) => ({ act: 'cook', at, title, need, line, icon: '👩‍🍳', ...o });
  const step = (text, list, o = {}) => ({ text, list, ...o });
  const ride = (L, from, to) => ({ act: 'ride', at: STOPS[L][from].w, line: L, stop: from, to, label: `לנסוע באוטובוס ${STOP_NAME[to]}`, icon: '🚌' });
  const chal = (game, where, label, story, line, o = {}) => ({ act: 'chal', game, ...(typeof where === 'string' ? { who: where } : { at: where }), label, story, line, icon: '🧩', o });

  /* ---------- the missions. k = { t: tier, n(a,b,c,d): by tier, pick(list,n), sib } ---------- */
  const M = {
    shabbos: { ico: '🕯️', name: 'קניות לשבת', from: 'ima', tiers: [0, 3], brief: k => 'שבת מתקרבת, ובבית חסרים כמה דברים. קונים בחנויות, מביאים הביתה ועורכים את השולחן.', steps: k => { const bk = k.pick(['challah', 'cake', 'rugelach'], k.n(1, 2, 2, 3), ['challah']), gr = k.pick(['juice', 'candles', 'eggs', 'apples', 'oil', 'tomatoes'], k.n(1, 2, 3, 4), ['juice']), fl = k.t >= 1 ? ['flowers'] : []; return [
      step('לקחת סלסלה ליד הדלת', [get('basket', AT.entrance)]),
      step('במאפייה: לאסוף מהמדפים', buyAt('bakery', bk)), step('לשלם לאופה', [pay('baker', bk)]),
      step('בסופר: לאסוף את מה שברשימה', buyAt('grocery', gr)), step('לשלם בקופה', [pay('grocer', gr)]),
      ...(fl.length ? [step('זר פרחים לשבת, אצל מוכרת הפרחים', [get('flowers', S.florist.shelf[1])]), step('לשלם למוכרת הפרחים', [pay('florist', fl)])] : []),
      step('הביתה! לערוך את שולחן השבת', [put([...bk, ...fl, ...gr.filter(x => x === 'juice' || x === 'candles')], AT.table)]),
      step('לספר לאמא שהכול מוכן', [give('ima', ['basket', ...gr], 'שבת שלום! השולחן נראה נפלא. תודה רבה!')])]; } },
    savta: { ico: '🍲', name: 'סבתא רבקה חולה', from: 'ima', tiers: [0, 3], brief: k => 'השכנה סבתא רבקה מצוננת. מבקרים אותה ומביאים לה כל מה שעוזר להבריא.', steps: k => { const gr = k.pick(['honey', 'apples', 'milk', 'bananas'], k.n(1, 1, 2, 3), ['honey']); return [
      step('להכין בבית: מרק, שמיכה וכוס תה', [get('soup', AT.stove), get('blanket', AT.closet), ...(k.t ? [get('tea', AT.cups)] : [])]),
      ...(k.t ? [step('בסופר: דברים טובים לחולה', buyAt('grocery', gr)), step('לשלם בקופה', [pay('grocer', gr)])] : []),
      step('לדפוק בדלת של סבתא רבקה (הבית הצהוב)', [give('savta', ['soup', 'blanket', 'tea', ...gr].filter(x => k.t || (x !== 'tea' && !gr.includes(x))), 'אוי, איזה לב טוב! ביקור חולים — כבר יותר טוב לי. אבל השביל שלי מלא שלג…')]),
      step('לפנות את השלג מהשביל של סבתא', k.some([[-21.3, 10.4], [-19.0, 10.6], [-17.4, 10.3], [-23.6, 10.5], [-20.2, 11.4]], k.n(2, 3, 4, 5)).map(p => clear('pile', p, 'לפנות את השלג', '❄️'))),
      step('להגיד לסבתא רבקה ״רפואה שלמה״', [talk('savta', 'תודה, מתוקים שלי! ה׳ ישלח לכם הרבה ברכה.')])]; } },
    birthday: { ico: '🎈', name: 'הפתעה למאיר', from: 'both', tiers: [0, 3], brief: k => 'למאיר יש היום יום הולדת, והוא לא יודע שמכינים לו מסיבה. צריך מתנה, עוגה וקישוטים!', steps: k => { const [ok, clue] = k.one([['car', 'הוא אוהב דברים שנוסעים, בצבע אדום'], ['blocks', 'הוא אוהב לבנות מגדלים'], ['ball', 'הוא אוהב לבעוט ולרוץ'], ['teddy', 'הוא אוהב לישון עם משהו רך']]), sib = k.sib; return [
      ...(k.t ? [step('לשאול את אמא מה מאיר אוהב', [talk('ima', `מתנה למאיר? ${clue}. ומחנות הצעצועים צריך גם בלונים!`)])] : []),
      step('בחנות הצעצועים: לבחור מתנה מתאימה', [ask('toyman', `מתנה לילד קטן? ספרו לי: ${clue}. אז מה לארוז?`, k.mix(['car', 'blocks', 'ball', 'teddy'], k.n(2, 3, 4, 4), ok).map(x => [ico(x), nm(x)]), nm(ok), 'בחירה מצוינת! ארזתי יפה.', { gives: 'gift' })]),
      step('לקחת בלונים ולשלם', [get('balloons', shelf('toyshop', 1)), pay('toyman', ['gift', 'balloons'])], { order: true }),
      step('במאפייה: עוגה חגיגית', [get('cake', shelf('bakery', 0)), pay('baker', ['cake'])], { order: true }),
      step('בבית: לקשט את פינת האוכל', [press([-1.9, 3.6], 1, 'לתלות בלון', '🎈', { leaves: 'balloons' }), press([2.9, 3.6], 1, 'לתלות בלון', '🎈', { leaves: 'balloons' }), put(['cake', 'gift'], AT.table)]),
      ...(sib && k.t ? [step('לקרוא לאורחים בבית — בשקט!', [talk(sib, 'מסיבה למאיר? אני בא!'.replace('בא', k.sibGirl ? 'באה' : 'בא')), talk('ima', 'ששש… אני כבר מגיעה!')])] : []),
      step('להביא את מאיר…', [take('meir', 'לאן הולכים?')]), step('לפינת האוכל. הפתעה!', [drop([-0.6, 3.6], 'הפתעה!!!', 'וואו! בשבילי?! תודה!!!')])]; } },
    gan: { ico: '🛝', name: 'לוקחים את הקטנים לגינה', from: 'ima', tiers: [0, 3], brief: k => 'אמא מבקשת לקחת את מאיר ואת יענקי של השכנים לגינה. מלבישים חם, הולכים יחד, משחקים ומחזירים הביתה.', steps: k => [
      step('להכין למאיר בגדים חמים', [get('shoes', AT.entrance), get('coat', [-1.75, 8.3]), ...(k.t ? [get('mitten', k.one(homePts()))] : [])], { find: k.t > 1 }),
      step('להלביש את מאיר ולצאת יחד', [{ ...take('meir', 'יש! הולכים לגינה!'), items: ['shoes', 'coat', 'mitten'] }]),
      step('לאסוף את יענקי מבית פרידמן (הבית הכחול)', [take('yanki', 'אני מוכן! אמא, להתראות!')]),
      step('ללכת עם שניהם לנדנדות', [drop(AT.swings, 'להושיב על הנדנדות', 'גבוה! עוד יותר גבוה!')]),
      step('לנדנד אותם', [press(AT.swings, k.n(4, 6, 8, 8), 'לדחוף את הנדנדה', '🎠')]),
      step('אוי, כפפה נפלה בשלג! לחפש בגינה', [get('mitten', k.one(PARK), { y: 0.15 })], { find: k.t > 1 }),
      step('זמן לחזור. לקרוא לשניהם', [{ ...take('meir', 'כבר?? היה כיף!'), also: ['yanki'], at: AT.swings }]),
      step('להחזיר את יענקי הביתה', [{ ...drop([H.friedman.x, H.friedman.out], 'להחזיר את יענקי', ''), only: 'yanki', who: 'friedman', line: 'תודה! יענקי חזר עם לחיים אדומות ומאושר.' }]),
      step('להחזיר את מאיר לאמא', [{ ...drop(null, 'להחזיר את מאיר לאמא', ''), who: 'ima', line: 'איזה אח גדול ואחראי! מאיר חזר שמח.'.replace('אח גדול ואחראי', G('אח גדול ואחראי', 'אחות גדולה ואחראית')) }])] },
    guests: { ico: '🚪', name: 'אורחים בדרך!', from: 'ima', tiers: [1, 3], brief: k => 'הטלפון צלצל: ר׳ זלמן בא לבקר, והבית עוד לא מוכן. מסדרים מהר, מכינים כיבוד ומקבלים את פניו.', steps: k => [
      step('לאסוף את הצעצועים שמפוזרים בבית', k.some(homePts(), k.n(2, 4, 5, 6)).map(p => get('lego', p, { y: 0.12 }))),
      step('להחזיר אותם לארגז בחדר שלך', [put(['lego'], [D.kids[G('boy', 'girl')].custom.center[0], D.kids[G('boy', 'girl')].custom.center[1]], 0.1)]),
      step('להביא כיבוד מהמטבח', [get('plates', AT.cups), get('cups', AT.counter), get('cookies', AT.fridge)]),
      step('לסדר את השולחן יפה', [put(['plates', 'cups', 'cookies'], AT.table)]),
      ...(k.t ? [step('יש עוד זמן לקנות משהו מתוק?', [get('rugelach', shelf('bakery', 2)), pay('baker', ['rugelach']), put(['rugelach'], AT.table)], { order: true })] : []),
      step('לקבל את ר׳ זלמן ליד הדלת שלו', [take('zalman', 'שלום עליכם! איזה כבוד, באו ללוות אותי.')]),
      step('ללוות אותו לשולחן', [drop([-0.8, 3.7], 'להזמין את ר׳ זלמן לשבת', 'הכנסת אורחים כמו של אברהם אבינו! תזכו למצוות.')])] },
    orders: { ico: '🥐', name: 'השליחים של המאפייה', from: 'baker', tiers: [0, 3], brief: k => 'לאופה נגמרו החומרים, ויש לו הזמנות דחופות. עוזרים לו לאפות, ואז מביאים לכל אחד בדיוק מה שהזמין.', steps: k => { const men = k.some(['savta', 'friedman', 'zalman', 'gabbai', 'florist'], k.n(1, 2, 3, 4)), goods = k.some(['challah', 'cake', 'rolls', 'rugelach'], men.length), ing = k.pick(['flour', 'eggs', 'sugar', 'oil'], k.n(1, 2, 3, 4), ['flour']), note = men.map((w, i) => `${PEOPLE[w].name} — ${nm(goods[i])}`).join(', '); return [
      step('בסופר: חומרים לאופה', ing.map((it, i) => get(it, D.products[it] ? prod(it) : [[66.0, 32.4], [66.0, 35.6], [68.0, 35.2]][i % 3]))), step('לשלם בקופה', [pay('grocer', ing)]),
      step('להביא את החומרים לאופה', [give('baker', ing, 'הצלתם אותי! בואו נלוש יחד.')]),
      step('ללוש את הבצק', [cook(S.bakery.pay, 'מה שמים בקערה, ובאיזה סדר?', k.n(['flour', 'eggs'], ['flour', 'eggs', 'sugar'], ['flour', 'sugar', 'eggs', 'oil'], ['flour', 'sugar', 'eggs', 'oil']), `יצא נהדר! ההזמנות: ${note}`)]),
      step('לקחת את ההזמנות מהמדף', goods.map((it, i) => get(it, shelf('bakery', i)))),
      step(k.t > 1 ? 'לחלק את ההזמנות — זוכרים מי הזמין מה?' : `לחלק: ${note}`, men.map((w, i) => ({ ...give(w, [goods[i]], k.one(['תודה רבה! זה עוד חם!', 'בדיוק מה שהזמנתי. ישר כוח!', 'איזה ריח! תודה רבה.'])), match: k.t > 1 ? goods : null }))),
      step('לחזור לאופה', [talk('baker', 'כולם התקשרו להודות! הנה התשלום שמגיע לשליחים שלי.')])]; } },
    books: { ico: '📚', name: 'הספרים חוזרים הביתה', from: 'librarian', tiers: [0, 3], brief: k => 'הספרנית מחכה לספרים שהשאלתם, והגבאי מחכה לסידורים. לכל ספר יש מקום!', steps: k => [
      step('למצוא בבית את ספרי הספרייה', k.some(homePts(), k.n(2, 3, 4, 5)).map(p => get('book', p, { y: 0.3 })), { find: k.t > 1 }),
      step('להחזיר לספרנית', [give('librarian', ['book'], 'כל הספרים חזרו בזמן! אפשר לעזור לי? צריך לסדר כמה ספרים במקום.')]),
      step('לסדר את הספרים על המדפים', k.some([[84.2, 31.6], [88.0, 31.6], [91.4, 31.8], [83.6, 33.0], [86.4, 35.4]], k.n(1, 2, 3, 4)).map(p => press(p, 1, 'לשים את הספר במדף', '📘'))),
      ...(k.t ? [step('בחנות היודאיקה: לקחת סידורים לבית הכנסת', k.some([0, 1, 2, 3], k.n(1, 1, 2, 3)).map(i => get('siddur', shelf('judaica', i)))), step('ר׳ מענדל רוצה לומר משהו', [talk('sofer', 'הסידורים האלה — תרומה! תמסרו לגבאי ד״ש ממני.')]), step('להביא את הסידורים לגבאי', [give('gabbai', ['siddur'], 'סידורים חדשים! מחר ילדים יתפללו מהם, והזכות שלכם.')])] : [step('לקבל תודה מהספרנית', [talk('librarian', 'המדפים מסודרים. תודה רבה!')])])] },
    snow: { ico: '❄️', name: 'צוות השלג', from: 'abba', tiers: [0, 3], brief: k => 'בלילה ירד המון שלג, והשכנים לא יכולים לצאת. לוקחים את ומפנים דרך לכולם.', steps: k => [
      step('לקחת את חפירה, ליד הבית', [get('shovel', [2.0, 10.6], { y: 0.05 }), ...(k.t ? [get('salt', [-1.9, 10.6], { y: 0.05 })] : [])]),
      step('לפנות את המדרכה ליד הבית', k.some([[-2.0, 11.2], [3.2, 11.3], [5.0, 10.9], [-5.0, 11.2], [0.4, 11.6]], k.n(2, 3, 4, 5)).map(p => clear('pile', p, 'לפנות את השלג', '❄️'))),
      step('לפנות לשכנים: סבתא רבקה ומשפחת פרידמן', k.some([[-19.6, 10.4], [-21.4, 10.8], [17.6, 10.4], [19.4, 10.8], [15.4, 10.7]], k.n(2, 3, 4, 5)).map(p => clear('pile', p, 'לפנות את השלג', '❄️'))),
      ...(k.t ? [step('לפזר חול על מעבר החצייה, שלא יחליקו', k.some([[0.3, 13.4], [0.3, 15], [0.3, 16.6]], k.n(1, 2, 3, 3)).map(p => press(p, 1, 'לפזר חול', '🪣')))] : []),
      step('השכנים רוצים להודות', k.some(['savta', 'friedman'], k.n(1, 2, 2, 2)).map(w => talk(w, k.one(['עכשיו אפשר לצאת! תודה רבה!', 'איזה שכנים טובים יש לנו!'])))),
      step('הביתה, לאמא יש שוקו חם', [talk('ima', 'הנה שוקו חם לשליח הכי חרוץ בשכונה!'.replace('לשליח הכי חרוץ', G('לשליח הכי חרוץ', 'לשליחה הכי חרוצה')))])] },
    lost: { ico: '🔎', name: 'השבת אבידה', from: 'gabbai', tiers: [1, 3], brief: k => 'מישהו איבד שקית בגינה. מצווה להחזיר אבידה, אבל רק למי שיודע לתת סימנים!', steps: k => { const [sign, cl] = k.one([['סרט צהוב קשור עליה', 'צהוב'], ['כתם קטן של צבע בתחתית', 'כתם'], ['כפתור כחול בצד', 'כחול']]), men = k.some(['savta', 'friedman', 'zalman'], k.n(2, 2, 3, 3)), own = k.one(men), bad = ['נדמה לי ש… היא שקית רגילה?', 'סימן? לא שמתי לב. אולי היא גדולה?']; let b = 0; return [
      step('לחפש את השקית בגינה', [get('pouch', k.one(PARK), { y: 0.1 })], { find: k.t > 1 }),
      step('להסתכל: איזה סימן יש לשקית?', [ask('me', `על השקית יש ${sign}. מה הסימן שצריך לזכור?`, k.mix2([['🎀', 'סרט צהוב קשור עליה'], ['🎨', 'כתם קטן של צבע בתחתית'], ['🔵', 'כפתור כחול בצד']]), sign, 'נזכור את הסימן, ולא נגלה אותו לאף אחד.')]),
      step('לשאול את הגבאי מי חיפש שקית', [talk('gabbai', `${men.map(m => PEOPLE[m].name).join(' ו')} איבדו משהו השבוע. תשאלו כל אחד מה הסימן!`)]),
      step('לשאול כל אחד: מה הסימן?', men.map(m => talk(m, m === own ? `איבדתי שקית! יש עליה ${sign}.` : bad[b++ % 2]))),
      step('למי מחזירים? לגשת לבית הנכון', [{ ...give(own, ['pouch'], 'השקית שלי! חיפשתי אותה בכל מקום. תודה על היושר!'), choose: men, wrong: 'רגע, הסימן שלי לא התאים… זה לא שלי.' }]),
      step('לספר לגבאי', [talk('gabbai', 'השבת אבידה כהלכה! ישר כוח.')])]; } },
    mezuzah: { ico: '📜', name: 'מזוזה לבית חדש', from: 'friedman', tiers: [1, 3], brief: k => 'משפחת פרידמן הוסיפה חדר, וחסרה שם מזוזה. מביאים מזוזה, כלים וכיבוד — ועושים קביעת מזוזה.', steps: k => [
      step('לקחת מהבית פטיש ומסמרים', [get('hammer', k.one(homePts())), get('nails', AT.cups)], { find: k.t > 1 }),
      step('אצל ר׳ מענדל הסופר: לקחת מזוזה', [get('mezuzah', shelf('judaica', 0))]), step('לשלם לר׳ מענדל', [pay('sofer', ['mezuzah'])]),
      step('ר׳ מענדל שואל שאלה', [ask('sofer', 'באיזה צד של הדלת קובעים מזוזה, כשנכנסים?', [['👉', 'בצד ימין'], ['👈', 'בצד שמאל'], ['⬆️', 'למעלה באמצע']], 'בצד ימין', 'נכון מאוד! בצד ימין של הנכנס.')]),
      step('במאפייה: עוגיות לכבוד המצווה', [get('rugelach', shelf('bakery', 1)), pay('baker', ['rugelach'])], { order: true }),
      step('להביא הכול לגברת פרידמן', [give('friedman', ['mezuzah', 'rugelach', 'nails'], 'איזה יופי! עכשיו קובעים.')]),
      step('לעזור לקבוע את המזוזה', [press([H.friedman.x + 0.55, H.friedman.out], k.n(3, 3, 5, 5), 'להכות בעדינות בפטיש', '🔨', { line: 'אמן! המזוזה שומרת על הבית.', uses: 'hammer' })])] },
    siyum: { ico: '🎉', name: 'סיום בכיתה', from: 'teacher', tiers: [1, 3], brief: k => `${G('הכיתה סיימה פרק משניות', 'הכיתה סיימה ללמוד ספר שלם')}, והיום חוגגים! צריך להביא כיבוד ולסדר את הכיתה בזמן.`, steps: k => { const gr = k.pick(['juice', 'apples', 'cookies', 'choc', 'bananas'], k.n(1, 2, 2, 3), ['juice']), s = D.school[G('boy', 'girl')], r = W.rooms.find(q => q.id === s.room), cx = (r.x0 + r.x1) / 2; return [
      step('לקחת כוסות וצלחות מהבית', [get('cups', AT.counter), get('plates', AT.cups)]),
      step('במאפייה: עוגה גדולה', [get('cake', shelf('bakery', 0)), ...(k.t > 1 ? [get('rolls', shelf('bakery', 3))] : [])]), step('לשלם לאופה', [pay('baker', k.t > 1 ? ['cake', 'rolls'] : ['cake'])]),
      step('בסופר: שתייה ומתוקים', buyAt('grocery', gr)), step('לשלם בקופה', [pay('grocer', gr)]),
      step('לסדר בכיתה', [put(['cake', 'rolls', 'cups'], [cx - 3.9, 36.6], 0.1), put(['plates', ...gr], [cx + 3.9, 36.6], 0.1)]),
      step(`לקרוא ל${G('רבי', 'מורה')}`, [talk('teacher', 'איזה סיום! ״הדרן עלך״ — נחזור אליך. מזל טוב לכולם!')])]; } },
    tea: { ico: '🍵', name: 'תה חם לעובדים בקור', from: 'ima', tiers: [0, 3], brief: k => 'בחוץ קפוא, ויש אנשים שעובדים שם כל היום. מכינים תה חם ומחלקים לפני שיתקרר!', steps: k => { const men = k.some(['florist', 'gabbai', 'zalman', 'savta', 'friedman'], k.n(1, 2, 3, 4), ['florist']); return [
      step('להביא למטבח: כוסות, דבש ותה', [get('cups', AT.cups), get('honey', AT.fridge), get('tea', AT.counter)]),
      step('להכין את התה', [cook(AT.stove, 'איך מכינים תה?', k.n([['💧', 'מים'], ['🍵', 'תה']], [['💧', 'מים'], ['🍵', 'תה'], ['🍯', 'דבש']], [['💧', 'מים'], ['🔥', 'להרתיח'], ['🍵', 'תה'], ['🍯', 'דבש']], [['💧', 'מים'], ['🔥', 'להרתיח'], ['🍵', 'תה'], ['🍯', 'דבש']]), 'התה מוכן! מהר, לפני שיתקרר.', { gives: 'tea', n: men.length, eats: ['cups', 'honey', 'tea'] })]),
      step('לחלק את התה החם', men.map(w => give(w, ['tea'], k.one(['אחח, זה מחמם את הלב!', 'תה בקור כזה? איזו מתנה!', 'שהכל נהיה בדברו… תודה רבה!']))), { rush: k.n(0, 90, 110, 120) }),
      step('לחזור לאמא', [talk('ima', 'ראיתי מהחלון איך כולם חייכו. איזה יופי!')])]; } },
    home: { ico: '🧹', name: 'הבית מתארגן לשבת', from: 'ima', tiers: [0, 3], brief: k => 'עוד מעט שבת, ובבית יש המון עבודה. כל אחד עושה חלק, ואתם על המשמרת!', steps: k => [
      step('לאסוף כביסה מהחדרים', k.some(homePts(), k.n(2, 3, 4, 5)).map(p => get('laundry', p, { y: 0.05 }))),
      step('להביא את הכביסה לחדר הרחצה', [put(['laundry'], AT.linen, 0.05)]),
      step('לפרוש מפה לבנה על השולחן', [get('cloth', AT.closet), put(['cloth'], AT.table, 0.82)], { order: true }),
      step('להביא נרות, חלות וגביע', [get('candles', AT.shelf), get('challah', AT.counter), get('cup', [-10.8, -1.6])]),
      step('לערוך את השולחן', [put(['candles', 'challah', 'cup'], AT.table)]),
      step('לספר לאמא', [talk('ima', 'איזה בית מאיר! עכשיו אפשר לקבל את השבת.')])] },
    shmulik: { ico: '👶', name: 'שמוליק בוכה', from: 'ima', tiers: [0, 1], brief: k => 'שמוליק בוכה ואמא עסוקה. מה הוא צריך? מוצאים לו הכול ומרגיעים אותו.', steps: k => [
      step('לחפש את המוצץ והדובי בבית', k.two(homePts()).map((p, i) => get(i ? 'teddy' : 'pacifier', p, { y: 0.15 }))),
      step('לתת אותם לשמוליק', [give('baby', ['pacifier', 'teddy'], 'גו… גו… ווא! (הוא גם רעב)')]),
      step('בקבוק חלב מהמקרר', [get('bottle', AT.fridge)]), step('להביא לשמוליק', [give('baby', ['bottle'], 'מממ… 😊')]),
      step('לשיר לו בשקט', [press([6.35, -10.3], k.n(4, 5, 5, 5), 'לשיר ולנדנד', '🎵', { line: 'ששש… הוא נרדם!', sleep: true })]),
      step('לספר לאמא', [talk('ima', 'שקט בבית! איזה עוזר יש לי.'.replace('עוזר', G('עוזר', 'עוזרת')))])] },
    abbabag: { ico: '💼', name: 'אבא שכח את התיק', from: 'abba', tiers: [1, 3], brief: k => 'אבא יצא לבית הכנסת ושכח חצי מהדברים. מוצאים הכול ורצים אליו לפני שהשיעור מתחיל!', steps: k => { const th = k.some(['glasses', 'siddur', 'sandwich', 'chumash'], k.n(1, 2, 3, 4)); return [
      step('למצוא בבית את הדברים של אבא', ['bag', ...th].map((it, i) => get(it, k.spots[i % k.spots.length], { y: 0.3 })), { find: k.t > 1 }),
      ...(k.t > 1 ? [step('בדרך: לחמניות לכל הלומדים', [get('rolls', shelf('bakery', 2)), pay('baker', ['rolls'])], { order: true })] : []),
      step('לרוץ לבית הכנסת, אל הגבאי', [give('gabbai', ['bag', ...th, 'rolls'], 'הגעתם בדיוק בזמן! השיעור מתחיל, ואבא שמח מאוד.')], { rush: k.n(0, 75, 60, 55) })]; } },
    lunch: { ico: '🥪', name: 'האוכל נשאר בבית', from: 'teacher', tiers: [0, 3], brief: k => '', steps: k => [
      step('להכין שקית אוכל במטבח', [get('sandwich', AT.counter), get('apples', AT.fridge), ...(k.t ? [get('bottle', AT.cups)] : [])]),
      step('לתחנה! נוסעים באוטובוס לבתי הספר', [ride('east', 'home', 'school')]),
      step(`לתת את האוכל ל${G('רבי', 'מורה')}`, [give('teacher', ['sandwich', 'apples', 'bottle'], 'תודה! עכשיו יש לו כוח ללמוד. איזה לב טוב!')]),
      step('לחזור הביתה באוטובוס', [ride('west', 'school', 'home')]),
      step('לספר לאמא', [talk('ima', 'נסעת לבד וחזרת בשלום! אני גאה בך.')])] },
    guard: { ico: '🦺', name: 'משמרות זהירות', from: 'abba', tiers: [0, 3], brief: k => '', steps: k => [
      step('לקחת אפוד זוהר ליד הדלת', [get('vest', AT.entrance)]),
      step('יענקי רוצה לגינה. לאסוף אותו מהבית', [take('yanki', 'אמא אמרה שלא עוברים לבד את הכביש!')]),
      step('לעבור עם יענקי במעבר החצייה, רק בירוק', [{ ...drop([0.3, 18.6], 'עברנו בשלום!', 'איזה כיף, הגענו! תודה!'), only: 'yanki' }]),
      ...(k.t ? [step('השלט ״זהירות, ילדים״ נפל. להרים אותו', [press([3.6, 18.7], k.n(1, 3, 4, 5), 'לתקוע את השלט', '🚸')])] : []),
      step('סבתא רבקה מחכה שיעזרו לה לחצות', [take('savta', 'יד ביד, לאט לאט. קשה לי עם כל השלג הזה.')]),
      step('לעבור עם סבתא רבקה לספסל בגינה', [{ ...drop([4, 26.2], 'להושיב את סבתא', 'תזכו למצוות! ״מפני שיבה תקום״ — ממש ככה.'), only: 'savta' }]),
      step('להחזיר את האפוד ולספר לאבא', [give('abba', ['vest'], 'שמרת על כולם. זו אחריות אמיתית!')])] },
    mail: { ico: '✉️', name: 'המכתבים התבלבלו', from: 'zalman', tiers: [1, 3], brief: k => '', steps: k => { const RID = { savta: 'הדלת שלי ירוקה, ובחורף אני אוהבת מרק חם', friedman: 'הדלת שלי אדומה, ויענקי גר אצלי', baker: 'אני קם לפני כולם, והידיים שלי מלאות קמח', florist: 'אצלי צבעוני גם כשהכול לבן', gabbai: 'אצלי יש הכי הרבה סידורים בשכונה', toyman: 'אני מתקן דובים ומכוניות' }, all = Object.keys(RID), men = k.some(all, k.n(2, 2, 3, 4)); return [
      step('לקחת את המכתבים מר׳ זלמן (הדלת הכחולה)', [{ ...talk('zalman', 'הדוור שם אצלי את כל המכתבים של השכונה! השמות נמחקו מהשלג, ונשארו רק חידות.'), gives: 'letter', n: men.length }]),
      ...men.map((m, i) => step(`על המכתב כתוב: ״${RID[m]}״. למי הוא?`, [{ ...give(m, ['letter'], k.one(['המכתב הזה בשבילי! חיכיתי לו.', 'מאיפה ידעת? תודה רבה!', 'סוף סוף! תודה.'])), one: true, choose: k.some(all, k.n(3, 3, 5, 6), [m]), wrong: 'לא, המכתב הזה לא בשבילי. לקרוא שוב את החידה?', hint: `זה בשביל ${PEOPLE[m].name}` }])),
      step('לספר לר׳ זלמן שהכול הגיע', [talk('zalman', 'שליח מצווה כזה הדואר עוד לא ראה!')])]; } },
    bigshop: { ico: '🛍️', name: 'הקניות הגדולות', from: 'ima', tiers: [0, 3], brief: k => '', steps: k => { const gr = k.some(['rice', 'oil', 'eggs', 'pasta', 'cheese', 'juice', 'milk', 'apples'], k.n(2, 3, 5, 6)); return [
      step('לקחת סלסלה ליד הדלת', [get('basket', AT.entrance)]),
      step('הדרך ארוכה. נוסעים באוטובוס לסופר', [ride('east', 'home', 'super')]),
      step('לאסוף את כל הרשימה', buyAt('grocery', gr)), step('לשלם בקופה', [pay('grocer', gr)]),
      step('השקיות כבדות! חוזרים באוטובוס', [ride('west', 'super', 'home')]),
      step('לסדר במטבח', [put(['basket', ...gr], AT.counter, 0.1)]),
      step('לשבת לנוח עם אמא', [talk('ima', 'המקרר מלא! עכשיו מגיע לך משהו טעים.')])]; } },
    toysgive: { ico: '🧸', name: 'צעצועים שמשמחים', from: 'both', tiers: [0, 3], brief: k => 'בבית יש צעצועים שכבר גדלנו מהם. אוספים, מתקנים, ומשמחים ילדים אחרים.', steps: k => [
      step('לאסוף צעצועים בבית', k.some(homePts(), k.n(2, 3, 4, 5)).map((p, i) => get(['lego', 'ball', 'teddy', 'car', 'puzzle'][i % 5], p, { y: 0.12 }))),
      ...(k.t ? [step('להביא למוכר הצעצועים, שיתקן ויארוז', [{ ...give('toyman', ['lego', 'ball', 'teddy', 'car', 'puzzle'], 'קצת דבק, קצת צבע, ונייר יפה — כמו חדשים!'), gives: 'gift', n: 2 }])] : []),
      ...(k.t ? [step('לשמח ילדים: יענקי, ושכנה עם נכדים', [give('friedman', ['gift'], 'יענקי יקפוץ משמחה! תודה.'), give('savta', ['gift'], 'הנכדים שלי באים מחר. איזו שמחה!')])] : [step('לשמח את יענקי, בבית הכחול', [give('friedman', ['lego', 'ball', 'teddy', 'car', 'puzzle'], 'יענקי יקפוץ משמחה! תודה.')])]),
      step('לספר בבית', [talk('ima', 'לוותר בשביל אחרים, זה גדול באמת.')])] },
    soup: { ico: '🥕', name: 'סיר מרק גדול', from: 'ima', tiers: [0, 3], brief: k => 'היום מבשלים מרק לכל המשפחה, ומנה אחת הולכת למי שגר לבד.', steps: k => { const v = k.some(['carrots', 'potatoes', 'tomatoes', 'rice'], k.n(2, 2, 3, 4)), sp = [[64.0, 34.4], [64.0, 32.8], [64.0, 31.2], [64.0, 36.0]]; return [
      step('בסופר: ירקות למרק', v.map((it, i) => get(it, it === 'rice' ? prod('rice') : sp[i]))), step('לשלם בקופה', [pay('grocer', v)]),
      step('להביא את הירקות למטבח ולבשל', [cook(AT.stove, 'מה קודם? מבשלים לפי הסדר', k.n([['💧', 'מים'], ['🥕', 'ירקות']], [['💧', 'מים'], ['🥕', 'ירקות'], ['🧂', 'מלח']], [['🔪', 'לחתוך (עם אמא)'], ['💧', 'מים'], ['🥕', 'ירקות'], ['🧂', 'מלח']], [['🔪', 'לחתוך (עם אמא)'], ['💧', 'מים'], ['🥕', 'ירקות'], ['🧂', 'מלח']]), 'מממ, איזה ריח! ממלאים גם סיר קטן לר׳ זלמן.', { gives: 'soup', eats: v })]),
      step('לערוך את השולחן', [get('plates', AT.cups), put(['plates'], AT.table)], { order: true }),
      step(`להביא מרק ל${k.t ? 'ר׳ זלמן (הדלת הכחולה, ליד הסופר)' : 'סבתא רבקה'}`, [give(k.t ? 'zalman' : 'savta', ['soup'], 'מרק חם! לא ציפיתי. ה׳ יברך אתכם!')], { rush: k.n(0, 100, 85, 80) }),
      step('לשבת לאכול בבית', [talk('ima', 'חיכינו לך. לתיאבון!')])]; } },
  };

  /* ---------- a problem on the way: something is stuck, and there is a way to solve it ----------
     [next to which step, before/after, tiers, steps] ; the kit picks one or two for each mission */
  const lockAt = (k, at, what) => [step(`${what} נעול! המפתח מסתובב איפשהו בבית`, [get('keys', k.one(homePts()), { y: 0.25 })], { find: k.t > 1, prob: true }), step(`לפתוח את ${what}`, [chal('keys', at, 'לנסות מפתחות', 'בצרור יש הרבה מפתחות. איזה מהם פותח?', 'קליק! נפתח.', { uses: 'keys' })])];
  const one = (text, t) => [step(text, [t], { prob: true })];
  const SHOPWAY = [70, 41.5], sv = () => [H.savta.x, H.savta.out], fr = () => [H.friedman.x, H.friedman.out], cls = () => { const r = W.rooms.find(q => q.id === D.school[G('boy', 'girl')].room); return [(r.x0 + r.x1) / 2, r.z1 - 1.6]; };
  const iceP = (at, line) => one('המדרכה קפואה! מוצאים איפה בטוח לדרוך', chal('ice', at, 'לעבור על הקרח', 'רק חלק מהאבנים לא מחליקות. זוכרים את הדרך!', line || 'עברנו בשלום!'));
  const PR = {
    lunch: [[/^לתחנה/, 0, 0, 3, () => iceP([5.4, 11.0])], [/^לתת את האוכל/, 0, 1, 3, () => one('השער של בית הספר נעול. פותחים בקוד', chal('code', [G(35, 51), 41.2], 'לפתוח את השער', 'השומר השאיר רמז על השער.', 'השער נפתח!'))]],
    guard: [[/^סבתא רבקה מחכה/, 0, 0, 3, () => one('הרמזור התקלקל! עוזרים לתקן את החוטים', chal('pipes', [3.4, 11.4], 'לתקן את הרמזור', 'מסובבים את החלקים עד שהזרם מגיע לרמזור.', 'הרמזור עובד שוב!', { elec: true, end: '🚦' }))]],
    mail: [[/^לספר לר׳ זלמן/, 0, 1, 3, () => one('לר׳ זלמן נתקע המפתח. עוזרים לו', chal('keys', 'zalman', 'למצוא מפתח', 'בצרור יש הרבה מפתחות. איזה פותח את הדלת?', 'נפתח! תודה.'))]],
    bigshop: [[/^לשלם בקופה/, 0, 0, 3, () => one('שוקלים את השקיות לפני שמשלמים', chal('weigh', 'grocer', 'לשקול', 'שמים משקולות עד ששני הצדדים שווים.', 'בדיוק!', { thing: '🛍️' }))], [/^לסדר במטבח/, 0, 1, 3, () => one('השקית עומדת להיקרע! נושאים בזהירות', chal('timing', AT.entrance, 'לצעוד בזהירות', 'כל צעד — רק כשהשקית ישרה.', 'הכול הגיע שלם!', { thing: '🛍️', verb: 'צעד! 👣' }))]],
    shabbos: [[/^בסופר/, 0, 0, 3, () => iceP(SHOPWAY)], [/^הביתה/, 1, 0, 3, () => one('לסדר את הפמוטים יפה, מהקטן לגדול', chal('sort', AT.table, 'לסדר פמוטים', '', 'כמה יפה!', { thing: '🕯️' }))], [/^לשלם בקופה/, 0, 1, 3, () => one('המשקל בסופר התבלבל. עוזרים למוכר לשקול', chal('weigh', 'grocer', 'לשקול', 'צריך ששני הצדדים יהיו שווים.', 'בדיוק! עכשיו אפשר לשלם.', { thing: '🍎' }))]],
    savta: [[/^לדפוק/, 0, 0, 3, () => one('המרק מלא עד הסוף! מתקרבים בלי לשפוך', chal('timing', sv(), 'לצעוד בזהירות', 'כל צעד — רק כשהסיר ישר.', 'לא נשפכה אפילו טיפה!', { thing: '🍲', verb: 'צעד! 👣' }))], [/^להגיד/, 0, 0, 3, () => one('קר אצל סבתא! הצינור של החימום התנתק', chal('pipes', 'savta', 'לחבר את הצינור', 'מסובבים את החלקים עד שהמים החמים מגיעים.', 'אחח, נהיה חמים! יש לכם ידי זהב.', { end: '🔥' }))]],
    birthday: [[/^בבית: לקשט/, 0, 0, 3, () => one('ארון הקישוטים נעול בקוד', chal('code', AT.closet, 'לפתוח את המנעול', 'מישהו השאיר רמז על הדלת.', 'נפתח! יש כאן סרטים וקישוטים.'))], [/^במאפייה/, 1, 0, 3, () => one('העוגה גבוהה ומתנדנדת! נושאים אותה בזהירות', chal('timing', S.bakery.pay, 'להרים בזהירות', 'צועדים רק כשהעוגה ישרה.', 'העוגה שלמה!', { thing: '🎂', verb: 'צעד! 👣' }))]],
    gan: [[/^ללכת עם שניהם/, 0, 0, 3, () => iceP([0.4, 18.8], 'כולם עברו, יד ביד!')], [/^להכין למאיר/, 0, 1, 3, k => lockAt(k, AT.entrance, 'ארון המעילים')]],
    guests: [[/^להביא כיבוד/, 0, 1, 3, k => lockAt(k, AT.counter, 'ארון הכלים')], [/^לקבל/, 0, 1, 3, () => one('אוי, המנורה בפינת האוכל כבתה! מחברים את החוטים', chal('pipes', AT.table, 'לתקן עם אבא', 'מסובבים עד שהזרם מגיע למנורה.', 'ויהי אור! 💡', { elec: true }))]],
    orders: [[/^ללוש/, 0, 0, 3, () => one('האופה צריך כמות מדויקת של קמח', chal('weigh', 'baker', 'לשקול קמח', 'שמים משקולות עד ששני הצדדים שווים.', 'מדויק! ככה יוצאות חלות טובות.', { thing: '🌾' }))], [/^ללוש/, 1, 0, 3, () => one('להוציא את המגשים מהתנור בדיוק בזמן', chal('timing', 'baker', 'להוציא מהתנור', 'לא מוקדם ולא מאוחר — רק כשזה זהוב!', 'זהוב ומושלם!', { thing: '🍞', verb: 'להוציא!' }))]],
    books: [[/^להחזיר לספרנית/, 1, 0, 3, () => one('כל הספרים התערבבו. מסדרים אותם', chal('sort', 'librarian', 'לסדר ספרים', '', 'עכשיו כל אחד ימצא את הספר שלו!', { abc: true, thing: '📘' }))], [/^ר׳ מענדל/, 0, 1, 3, () => one('ארון הסידורים נעול, ור׳ מענדל שכח את הקוד', chal('code', 'sofer', 'לפתוח את המנעול', 'הוא זוכר רק את הרמז שכתב לעצמו.', 'הצלתם אותי! נפתח.'))]],
    snow: [[/^לקחת את חפירה/, 0, 1, 3, k => lockAt(k, [2.0, 10.6], 'מחסן הכלים')], [/^השכנים/, 0, 0, 3, () => one('הצינור של משפחת פרידמן קפא! מעבירים את המים', chal('pipes', fr(), 'לתקן את הצינור', 'מסובבים את החלקים עד שהמים זורמים.', 'המים חזרו!'))]],
    lost: [[/^לשאול את הגבאי/, 0, 1, 3, () => iceP([97.5, 42.2])], [/^למי מחזירים/, 0, 1, 3, () => one('השער של השכנים נתקע. פותחים את המנעול', chal('code', [80.8, 41.6], 'לפתוח את המנעול', 'על השער יש רמז.', 'נפתח!'))]],
    mezuzah: [[/^לקחת מהבית/, 0, 1, 3, k => lockAt(k, AT.shelf, 'ארגז הכלים')], [/^לעזור לקבוע/, 0, 1, 3, () => one('מחזיקים את המזוזה ישר, בלי לזוז', chal('timing', 'friedman', 'להחזיק ישר', 'לוחצים רק כשהכול ישר.', 'מושלם. עכשיו המסמרים!', { thing: '📜', verb: 'ישר! ✋' }))]],
    siyum: [[/^לסדר בכיתה/, 0, 1, 3, () => one('החשמל בכיתה נפל! מחברים את החוטים', chal('pipes', cls(), 'לתקן את החשמל', 'מסובבים עד שהזרם מגיע למנורה.', 'האור חזר! אפשר לחגוג.', { elec: true }))], [/^בסופר/, 0, 1, 3, () => iceP(SHOPWAY)]],
    tea: [[/^להכין את התה/, 0, 0, 3, () => one('אין מים בברז! מחברים את הצינור', chal('pipes', AT.stove, 'לתקן את הצינור', 'מסובבים את החלקים עד שהמים מגיעים.', 'יש מים!', { end: '🫖' }))], [/^לחלק/, 0, 0, 3, () => one('הכוסות מלאות! מתאמנים בנשיאת המגש', chal('timing', AT.entrance, 'לשאת את המגש', 'צועדים רק כשהמגש ישר.', 'מלצרים אמיתיים!', { thing: '🍵', verb: 'צעד! 👣' }))]],
    home: [[/^להביא נרות/, 0, 0, 3, k => lockAt(k, AT.shelf, 'ארון הכסף')], [/^לפרוש/, 0, 0, 3, () => one('מכונת הכביסה לא מקבלת מים. מתקנים!', chal('pipes', AT.linen, 'לחבר את הצינור', 'מסובבים את החלקים עד שהמים מגיעים.', 'היא עובדת! וררר…', { end: '🧺' }))]],
    shmulik: [[/^בקבוק/, 0, 0, 1, () => one('שמוליק רוצה מגדל! מסדרים את הטבעות', chal('sort', 'baby', 'לסדר טבעות', '', 'שמוליק צוחק! 😄', { thing: '⭕' }))], [/^להביא לשמוליק/, 0, 0, 1, () => one('לחמם את הבקבוק: לא קר ולא חם מדי', chal('timing', AT.stove, 'לחמם', 'עוצרים כשזה פושר, בירוק.', 'בדיוק נעים!', { thing: '🍼', verb: 'מוכן!' }))]],
    abbabag: [[/^(בדרך|לרוץ)/, 0, 1, 3, () => one('לתיק של אבא יש מנעול. צריך להכניס את הדברים', chal('code', AT.entrance, 'לפתוח את התיק', 'אבא השאיר רמז על התווית.', 'נפתח, והכול בפנים!'))], [/^למצוא בבית/, 0, 1, 3, k => lockAt(k, AT.shelf, 'ארון הספרים')]],
    toysgive: [[/^לשמח/, 0, 0, 3, () => one('הרכבת מקולקלת! מחברים את המסילה', chal('pipes', fr(), 'לתקן את המסילה', 'מסובבים את החלקים עד שיש דרך עד הסוף.', 'צ׳ו צ׳ו! היא נוסעת.', { end: '🚂', elec: true }))], [/^להביא למוכר/, 0, 1, 3, () => iceP([26.6, 41.6])]],
    soup: [[/^לשלם בקופה/, 0, 0, 3, () => one('שוקלים את הירקות לפני שמשלמים', chal('weigh', 'grocer', 'לשקול ירקות', 'שמים משקולות עד ששני הצדדים שווים.', 'מצוין! עכשיו לקופה.', { thing: '🥕' }))], [/^להביא מרק/, 0, 0, 3, () => one('הסיר מלא עד הסוף. יוצאים בלי לשפוך', chal('timing', AT.entrance, 'לצעוד בזהירות', 'כל צעד — רק כשהסיר ישר.', 'אפילו טיפה לא נשפכה!', { thing: '🍲', verb: 'צעד! 👣' }))]],
  };
  function addProblems(id, steps, k) { const l = k.some((PR[id] || []).filter(q => k.t >= q[2] && k.t <= q[3]).map((q, i) => i).concat(), 2), all = (PR[id] || []).filter(q => k.t >= q[2] && k.t <= q[3]); if (!all.length) return; for (const i of l.slice(0, k.n(1, 1, 2, 2))) { const q = all[i]; if (!q) continue; const at = steps.findIndex(s => q[0].test(s.text)); if (at >= 0) steps.splice(at + q[1], 0, ...q[4](k)); } }

  /* ---------- the running mission ---------- */
  let run = null, spots = [], props = [], placed = [], followers = [], trail = [], bagMesh = null, quiet = 0, rushT = 0, lastHtml = '';
  const P = () => c.P, tr = () => P().trip, on = () => !!(P() && P().mode !== 'free' && tr() && tr().id !== 'daily' && run);
  const rngOf = seed => { let s = seed % 2147483646 + 1; return () => (s = (s * 48271) % 2147483647) / 2147483647; };
  function kit(seed) { const r = rngOf(seed), t = c.TIER(), some = (l, n, must = []) => { const a = [...l].filter(x => !must.includes(x)); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return [...must, ...a].slice(0, Math.max(1, n)); };
    const sibs = [...c.sibs], sb = sibs.length ? sibs[Math.floor(r() * sibs.length)] : null; r();
    const k = { t, n: (...a) => a[t], some, pick: some, one: l => l[Math.floor(r() * l.length)], mix2: l => some(l, l.length), mix: (l, n, ok) => some(some(l, n, [ok]), n), sib: sb && 'sib:' + sb.p.id, sibGirl: sb && sb.p.kind === 'girl' }; k.two = l => some(l, 2); k.spots = some(homePts(), 6); return k; }
  const near = (() => { const m = {}; return (x, z) => m[x + ',' + z] ||= c.freeNear(x, z); })();
  function posOf(t) { let p, room; if (t.who === 'me' && !t.at) p = c.freeNear(c.me.root.position.x, c.me.root.position.z); else if (t.at) p = near(...t.at); else { const w = who(t.who) || PEOPLE.ima; const a = w.at(); p = w.room || t.who === 'meir' ? c.freeNear(...a) : near(...a); } room = c.roomAt(p[0], p[1]); return [p[0], p[1], room]; }
  const cur = () => run && run.steps[tr().step], left = () => { const s = cur(); return s ? s.list.map((t, i) => [t, i]).filter(([, i]) => !tr().got[i]) : []; };
  const openTargets = () => { const l = left(), s = cur(); return s && s.order ? l.slice(0, 1) : l; };
  const labelOf = t => { const w = t.who && who(t.who), n = w ? w.name : ''; return t.act === 'get' ? `לקחת: ${nm(t.item)} ${ico(t.item)}` : t.act === 'pay' ? `לשלם ל${toWho(n)} 🪙` : t.act === 'give' ? `לתת ל${toWho(n)}` : t.act === 'put' ? 'לסדר כאן' : t.act === 'take' ? `לקחת את ${n}` : t.act === 'chal' ? t.label + ' 🧩' : t.act === 'cook' ? 'להתחיל להכין' : t.act === 'talk' || t.act === 'ask' ? (t.who === 'me' ? 'להסתכל מקרוב 🔎' : `לדבר עם ${n}`) : t.label; };
  const iconOf = t => t.icon || (t.act === 'get' ? ico(t.item) : t.act === 'pay' ? '🪙' : t.act === 'give' ? '🤲' : t.act === 'put' ? '✨' : t.act === 'take' ? '🧒' : t.act === 'ask' ? '❓' : '💬');
  const shortOf = t => t.act === 'get' ? nm(t.item) : t.act === 'chal' ? t.label : t.who && t.who !== 'me' ? who(t.who)?.name || '' : t.label || (t.act === 'put' ? 'לסדר' : t.act === 'cook' ? 'להכין' : 'להסתכל');

  function clearStep() { for (const s of spots) { const i = W.spots.indexOf(s); if (i >= 0) W.spots.splice(i, 1); } spots = []; for (const o of props) scene.remove(o); props = []; }
  function ring(g, col) { const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.75, depthWrite: false }); g.add(mesh(new THREE.TorusGeometry(0.36, 0.028, 8, 32), m, 0, 0.04, 0, { rx: PI / 2, cast: false })); }
  function sync(fresh) { if (on() && cur()) for (const t of cur().list) if (t.who === 'ima' || t.who === 'abba') c.NPC[t.who].present = true; // spots and things in the world for the current step
    clearStep(); const s = cur(); if (!on() || !s) return; if (fresh) { rushT = s.rush || 0; }
    for (const [t, i] of openTargets()) { const [x, z, room] = posOf(t); const sp = { id: 'trip', kind: 'trip', x, z, r: t.act === 'get' || t.act === 'clear' ? 1.05 : 1.3, label: labelOf(t), room, t, i }; spots.push(sp); W.spots.push(sp);
      if (t.choose) for (const m of t.choose.filter(q => q !== t.who)) { const [ax, az] = near(...who(m).at()), q = { ...sp, x: ax, z: az, label: `לתת ל${toWho(who(m).name)}`, bad: m, i }; spots.push(q); W.spots.push(q); }
      let g = null; if (t.act === 'get') { g = new THREE.Group(); const m = itemMesh(t.item); m.scale.setScalar(1.35); m.position.y = t.y; m.userData.y = t.y; g.add(m); g.userData.spin = m; ring(g, '#ffc341'); } else if (t.act === 'clear') { g = new THREE.Group(); const m = t.kind === 'pile' ? pileMesh() : itemMesh(t.kind); m.scale.setScalar(1.35); g.add(m); const q = new THREE.Group(); q.scale.setScalar(2.1); ring(q, '#5ab0ff'); g.add(q); } else if (t.at) { g = new THREE.Group(); ring(g, '#7fd8a0'); }
      if (g) { g.position.set(x, 0, z); g.userData.room = room; scene.add(g); props.push(g); sp.prop = g; } }
    for (const id of Object.keys(PEOPLE)) if (PEOPLE[id].home && !followers.some(f => f.id === id)) PEOPLE[id].n.present = false;
    c.npcVis(); }
  function drawBag() { if (bagMesh) { bagMesh.parent && bagMesh.parent.remove(bagMesh); bagMesh = null; } const me = c.me, bag = on() ? tr().bag : []; if (!me) return; if (!bag.length) { if (!c.carry) me.carry = false; return; }
    const g = new THREE.Group(), one = bag.length === 1 && bag[0] !== 'basket'; if (!one) { CY(g, 0.24, 0.18, 0.2, '#c79a5a', 0, 0, 0, { seg: 24 }); TO(g, 0.23, 0.018, T('#a87c46'), 0, 0.1, 0, { rx: PI / 2 }); } bag.filter(b => b !== 'basket').slice(-4).forEach((b, i, a) => { const m = itemMesh(b); m.scale.setScalar(one ? 0.95 : 0.62); m.position.set(one ? 0 : ((i % 2) - 0.5) * (a.length > 1 ? 0.2 : 0), one ? -0.06 : 0.02, one ? 0 : (i > 1 ? 0.08 : -0.06)); g.add(m); }); g.position.set(0, 0.82, 0.42); me.body.add(g); bagMesh = g; me.carry = true; }

  /* ---------- people who walk with you ---------- */
  function addFollower(id) { if (followers.some(f => f.id === id)) return; const w = who(id); if (!w) return; followers.push({ id, w }); w.c.sit = false; if (w.n) { w.n.fixed = true; w.n.present = true; } if (id === 'meir') { const i = W.obstacles.indexOf(meirBox); if (i >= 0) W.obstacles.splice(i, 1); } const l = c.life.find(m => m.c === w.c); if (l) { l.path = null; l.hold = true; } }
  function sendHome(id) { const w = who(id); if (!w) return; w.c.speed = 0; if (id === 'meir') { w.c.root.position.set(meirHome.x, 0, meirHome.z); w.c.heading = w.c.root.rotation.y = meirHome.h; w.n.room = 'living'; w.n.fixed = false; w.c.setCoat(false); if (!W.obstacles.includes(meirBox)) W.obstacles.push(meirBox); } else if (PEOPLE[id] && PEOPLE[id].home || id === 'yanki') { const h = id === 'yanki' ? { x: H.friedman.x + 0.7, z: H.friedman.z + 0.3 } : H[id] || { x: 98.1, z: 40.45 }; w.c.root.position.set(h.x, 0, h.z); w.c.heading = w.c.root.rotation.y = 0; w.n.room = 'street'; w.n.present = false; } const l = c.life.find(m => m.c === w.c); if (l) l.hold = false; }
  function followTick(dt) { const me = c.me; if (!me) return; const p = me.root.position, last = trail[0]; if (!last || Math.hypot(last.x - p.x, last.z - p.z) > 0.18) { trail.unshift({ x: p.x, z: p.z }); if (trail.length > 60) trail.pop(); }
    followers.forEach((f, i) => { if (f.stay) return; const ch = f.w.c, q = ch.root.position, g = trail[Math.min(trail.length - 1, 5 + i * 5)]; if (!g) return; let dx = g.x - q.x, dz = g.z - q.z, d = Math.hypot(dx, dz); if (d > 9) { q.set(g.x, 0, g.z); d = 0; } if (d > 0.12) { const v = Math.min(d > 2 ? 5.4 : 3.5, d / dt), k = v * dt / d; q.x += dx * k; q.z += dz * k; ch.speed = Math.min(3, v); ch.heading = Math.atan2(dx, dz); } else { ch.speed = Math.max(0, ch.speed - dt * 10); ch.heading = Math.atan2(p.x - q.x, p.z - q.z); }
      const r = c.roomAt(q.x, q.z); if (f.w.n && r && r !== f.w.n.room) { f.w.n.room = r; if (f.id === 'meir') ch.setCoat(r === 'street', '#3f6b4a'); if (f.id.startsWith('sib:')) ch.setCoat(r === 'street', COATS[ch.kind === 'girl' ? 'girl' : 'boy'][1][0]); c.npcVis(); } }); }

  /* ---------- panels ---------- */
  const toWho = n => n.replace(/^ה(?=אופה|מוכר|ספרנית|גבאי|רבי|מורה)/, '');
  function payPanel(items, w, done) { const t = c.TIER(), list = [...items], sum = list.reduce((a, i) => a + price(i), 0), COIN = c.COIN; const row = list.map(i => `<span class="pit"><span>${ico(i)}</span>${t === 0 ? '' : nm(i)}<b>${t === 0 ? '' : price(i)}</b></span>`).join('');
    if (t === 0) { const n = Math.min(6, Math.max(2, list.length * 2 + 1)); let k = 0; const draw = b => { b.innerHTML = `<div class="pay"><div class="pits">${row}</div><p>נותנים ${n} מטבעות. לוחצים על המטבע!</p><div class="dots">${Array.from({ length: n }, (_, i) => `<i class="${i < k ? 'on' : ''}">${i < k ? COIN : ''}</i>`).join('')}</div><button class="coinb" id="cb">${COIN}</button></div>`; b.querySelector('#cb').onclick = () => { if (k >= n) return; k++; sfx.coin(); c.speak(['', 'אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש'][k], c.voiceOn()); draw(b); if (k >= n) setTimeout(() => { c.closePanel(); done(); }, 650); }; }; c.openPanel('משלמים ל' + toWho(w.name), '', draw); return; }
    const note = t === 3 ? (sum <= 45 ? 50 : 100) : 0, goal = note ? note - sum : sum; let got = [], bad = 0; const coins = [1, 2, 5, 10, ...(goal > 25 ? [20] : [])];
    const draw = b => { const s = got.reduce((a, x) => a + x, 0); b.innerHTML = `<div class="pay"><div class="pits">${row}</div><p>${note ? `נותנים שטר של <b>${note}</b>. כמה עודף צריך לקבל?` : t === 1 ? `צריך לשלם <b>${sum}</b> מטבעות` : 'כמה זה ביחד? שמים בדיוק את הסכום'}</p><div class="tray">${got.length ? got.map((x, i) => `<button class="cn c${x}" data-r="${i}">${x}</button>`).join('') : '<small>לוחצים על מטבעות</small>'}${t === 1 ? `<em>${s}</em>` : ''}</div><div class="cns">${coins.map(x => `<button class="cn c${x}" data-c="${x}">${x}</button>`).join('')}</div><button class="btn" id="pOk">${note ? 'זה העודף' : 'לשלם'} ✓</button></div>`;
      b.querySelectorAll('[data-c]').forEach(e => e.onclick = () => { if (got.length < 14) got.push(+e.dataset.c); sfx.coin(); draw(b); }); b.querySelectorAll('[data-r]').forEach(e => e.onclick = () => { got.splice(+e.dataset.r, 1); sfx.pop(); draw(b); });
      b.querySelector('#pOk').onclick = () => { const v = got.reduce((a, x) => a + x, 0); if (v === goal) { c.closePanel(); done(); } else { sfx.boop(); tr().miss = (tr().miss || 0) + 1; b.querySelector('p').innerHTML = v > goal ? 'קצת יותר מדי. אפשר ללחוץ על מטבע שבמגש כדי להחזיר' : 'עוד לא מספיק, חסר קצת'; if (++bad >= 2) b.querySelector('p').innerHTML += `<br>💡 ${bad < 4 && note ? `ביחד הכול עולה ${sum}. כמה חסר עד ${note}?` : `צריך לשים בדיוק ${goal}`}`; } }; };
    c.openPanel('משלמים ל' + toWho(w.name), '', draw); }
  function askPanel(t, w, done) { const lines = t.q; c.openPanel(w && w.name ? w.name + ' שואל' + (w.c && w.c.kind === 'ima' ? 'ת' : '') : 'שמים לב', `<p style="text-align:center;font-size:21px;font-weight:600;margin:4px 0 10px">${esc(lines)}</p><div class="opts">${t.opts.map(([e, n]) => `<button class="opt" data-n="${esc(n)}"><span style="font-size:50px">${e}</span><span>${esc(n)}</span></button>`).join('')}</div>`, b => b.querySelectorAll('[data-n]').forEach(e => e.onclick = () => { if (e.dataset.n === esc(t.ok) || e.dataset.n === t.ok) { c.closePanel(); done(); } else { sfx.boop(); e.style.opacity = 0.35; e.disabled = true; tr().miss = (tr().miss || 0) + 1; } })); setTimeout(() => c.speak(lines, c.voiceOn()), 500); }
  function cookPanel(t, done) { let bad = 0; const need = t.need.map(x => Array.isArray(x) ? x : [ico(x), nm(x)]); let k = 0; const mix = [...need].map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); c.openPanel(t.title, `<div class="pay"><div class="bowl" id="bowl">🥣</div><div class="opts">${mix.map(([e, n]) => `<button class="opt" data-n="${esc(n)}"><span style="font-size:50px">${e}</span><span>${esc(n)}</span></button>`).join('')}</div>${c.TIER() < 2 ? `<p>קודם ${esc(need[0][1])}…</p>` : '<p>לפי הסדר הנכון</p>'}</div>`, b => b.querySelectorAll('[data-n]').forEach(e => e.onclick = () => { if (k >= need.length) return; if (e.dataset.n === esc(need[k][1])) { k++; sfx.pop(); e.style.visibility = 'hidden'; const bw = b.querySelector('#bowl'); bw.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25) rotate(8deg)' }, { transform: 'scale(1)' }], 350); if (k >= need.length) setTimeout(() => { c.closePanel(); done(); }, 600); else if (c.TIER() < 2) b.querySelector('p').textContent = `עכשיו ${need[k][1]}`; } else { sfx.boop(); e.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 240); if (++bad >= 2) b.querySelector('p').textContent = `💡 עכשיו ${need[k][1]}`; tr().miss = (tr().miss || 0) + 1; } })); }

  /* ---------- doing things ---------- */
  function interact(sp) { const t = sp.t, i = sp.i; if (!cur() || cur().list[i] !== t || quiet > 0) return; const live = f => () => { if (run && cur() && cur().list[i] === t && !tr().got[i]) f(); }; const w = t.who && who(t.who), me = c.me; if (tr().got[i]) return; const at = new THREE.Vector3(sp.x, 1.1, sp.z);
    if (sp.bad) { const b = who(sp.bad); c.say(b.c, b.name, t.wrong, 2600); tr().miss = (tr().miss || 0) + 1; return; }
    if (w && w.c && w.c !== me && t.act !== 'take') w.c.setPose('wave', 1.1);
    const bag = tr().bag, rem = l => { for (const x of l) for (let q = bag.length - 1; q >= 0; q--) if (bag[q] === x) bag.splice(q, 1); }, ok = line => { if (line) c.say(w && w.c !== me && w.c ? w.c : me, w && t.who !== 'me' ? w.name : '', line, Math.max(2800, line.length * 75)); done1(i, at, sp); };
    if (t.act === 'get') { bag.push(t.item); me.setPose('give', 0.6); sfx.pop(); c.plusAt(at, '', `<span style="font-size:34px">${ico(t.item)}</span>`); drawBag(); ok(); }
    else if (t.act === 'pay') payPanel(t.items, w, live(() => { sfx.coin(); ok(c.one(['תודה רבה! יום נעים!', 'הכול בסדר. תודה, ולהתראות!', 'בדיוק! תודה רבה.'])); }));
    else if (t.act === 'give') { const fin = () => { const n1 = bag.indexOf(t.items[0]), solo = t.one || (t.items.length === 1 && cur().list.length > 1); if (solo) { if (n1 >= 0) bag.splice(n1, 1); } else rem(t.items); me.setPose('give', 0.9); gain(t); drawBag(); ok(t.line); };
      if (t.match) askPanel({ q: `מה ${w.name} הזמי${w.c.kind === 'ima' ? 'נה' : 'ן'}?`, opts: t.match.filter(x => bag.includes(x)).map(x => [ico(x), nm(x)]), ok: nm(t.items[0]) }, { name: '' }, live(fin)); else fin(); }
    else if (t.act === 'talk') { gain(t); ok(t.line); }
    else if (t.act === 'put') { const its = t.items.filter(x => bag.includes(x)); its.forEach((x, q) => { const a = q / Math.max(1, its.length) * PI * 2, m = itemMesh(x), onTable = t.at === AT.table; m.scale.setScalar(onTable ? 0.95 : 1.1); if (onTable) m.position.set(0.5 + (q - (its.length - 1) / 2) * 0.42, 0.8, 1.0 + (q % 2) * 0.2); else m.position.set(sp.x + Math.cos(a) * 0.4, t.y, sp.z - 0.35 + Math.sin(a) * 0.3); if (x === 'cloth' && onTable) { m.clear(); B(m, 2.3, 0.02, 1.5, '#ffffff', 0, 0.0, 0); m.position.set(0.5, 0.8, 1.0); m.scale.setScalar(1); } m.userData.room = sp.room; scene.add(m); placed.push(m); }); rem(t.items); drawBag(); sfx.pop(); c.sparkle(at, 26, '#ffe9a8'); ok(); }
    else if (t.act === 'clear') { me.setPose('give', 0.7); sfx.whoosh(); c.sparkle(at.clone().setY(0.5), 22, '#ffffff', 3.4); ok(); }
    else if (t.act === 'press') { tr().hits = (tr().hits || 0) + 1; me.setPose('give', 0.5); sfx.pop(); c.sparkle(at, 8, '#ffe9a8'); for (const f of followers) if (f.stay) f.w.c.bounce(); if (tr().hits < t.hits) { c.plusAt(at, '', `<b style="font-size:26px">${tr().hits}/${t.hits}</b>`); hudNow(); return; } tr().hits = 0; if (t.leaves) { const m = itemMesh(t.leaves); m.position.set(sp.x, 0.9, sp.z); m.userData.room = sp.room; scene.add(m); placed.push(m); } if (t.uses) rem([t.uses]); if (t.sleep) c.baby.sleepy = true; drawBag(); ok(t.line); }
    else if (t.act === 'take') { if (t.items) rem(t.items); addFollower(t.who); for (const a of t.also || []) addFollower(a); for (const f of followers) f.stay = false; w.c.setPose('cheer', 1); tr().follow = followers.map(f => f.id); drawBag(); ok(t.line); }
    else if (t.act === 'drop') { const go = followers.filter(f => !t.only || f.id === t.only); go.forEach((f, q) => { f.stay = true; f.w.c.speed = 0; f.w.c.setPose('cheer', 1.6); }); const f0 = go[0]; if (t.line) { const sp2 = t.who ? w : f0 && f0.w; if (sp2) c.say(sp2.c, sp2.name, t.line, 3600); } if (t.only || t.who) { for (const f of go) { followers.splice(followers.indexOf(f), 1); setTimeout(() => sendHome(f.id), 2600); } } rem(['mitten', 'balloons']); drawBag(); tr().follow = followers.map(f => f.id); c.confetti(at.clone().setY(1.6), 20); done1(i, at, sp); }
    else if (t.act === 'ask') askPanel(t, w, live(() => { gain(t); drawBag(); ok(t.line); }));
    else if (t.act === 'chal') { if (t.o.uses && !bag.includes(t.o.uses)) bag.push(t.o.uses); openChallenge(c, t.game, t.label, t.story, { me: G('👦', '👧'), ...t.o }, live(() => { if (t.o.uses) rem([t.o.uses]); drawBag(); me.setPose('cheer', 1); c.sparkle(at, 34, '#ffe9a8', 3); ok(t.line); })); }
    else if (t.act === 'ride') c.goByBus(c.busSpot(t.line, t.stop), t.to);
    else if (t.act === 'cook') cookPanel(t, live(() => { if (t.eats) rem(t.eats); gain(t); drawBag(); c.sparkle(at, 30, '#fff3d0'); ok(t.line); }));
  }
  function arrived(to) { if (!on() || !cur()) return; const i = cur().list.findIndex((t, q) => t.act === 'ride' && t.to === to && !tr().got[q]); if (i < 0) return; const sp = spots.find(q => q.i === i); if (sp) done1(i, c.me.root.position.clone().setY(1.1), sp); }
  function gain(t) { if (t.gives) for (let q = 0; q < (t.n || 1); q++) tr().bag.push(t.gives); }
  function done1(i, at, sp) { tr().got[i] = 1; hintLv = 0; stuckT = 0; c.sparkle(at, 14, '#ffd56b'); const k = spots.indexOf(sp); if (sp.prop) { scene.remove(sp.prop); props.splice(props.indexOf(sp.prop), 1); } if (k >= 0) spots.splice(k, 1); const k2 = W.spots.indexOf(sp); if (k2 >= 0) W.spots.splice(k2, 1);
    const s = cur(); if (left().length) { if (s.order) sync(); c.save(); hudNow(); return; }
    if (s.rush && rushT > 0) { tr().fast = (tr().fast || 0) + 1; } tr().step++; tr().got = {}; tr().hits = 0; c.save(); sfx.star(); clearStep(); quiet = sp.t.line ? 1.4 : 0.5; hudNow(); }
  function announce() { const s = cur(); if (!s) return; const e = document.createElement('div'); e.className = 'stepup' + (s.twist ? ' twist' : ''); e.innerHTML = `<b>${s.twist ? '⚡' : tr().step + 1}</b><span>${esc(s.text)}</span>${s.rush ? `<i>⏱ ${s.rush}</i>` : ''}`; document.querySelectorAll('.stepup').forEach(x => x.remove()); document.body.append(e); setTimeout(() => e.classList.add('out'), 2600); setTimeout(() => e.remove(), 3100); if (c.TIER() < 2) setTimeout(() => c.speak(s.text, c.voiceOn()), 300); }

  function begin(id, resume) { const p = P(); if (!resume) p.trip = { id, step: 0, seed: Math.floor(Math.random() * 1e9), got: {}, bag: [], follow: [], time: 0, miss: 0, fast: 0 }; const m = M[id]; if (!m || !p.trip) { p.trip = null; run = null; return; } const k = kit(p.trip.seed), steps = m.steps(k); if (!resume) p.trip.pv = 1; if (p.trip.pv) addProblems(id, steps, k); if (!resume) p.trip.tw = planTwist(steps, k); if (p.trip.tw) addTwist(steps, p.trip.tw, k); run = { m, k, steps, id }; if (id === 'abbabag') c.NPC.abba.present = false; if (p.trip.step >= steps.length) p.trip.step = 0;
    if (resume) for (const f of p.trip.follow || []) { addFollower(f); const w = who(f); if (w && c.me) w.c.root.position.copy(c.me.root.position); } sync(true); drawBag(); hudNow(); c.save(); setTimeout(announce, 500); }
  function wipe() { c.NPC.abba.present = true; clearStep(); for (const o of placed) scene.remove(o); placed = []; for (const f of [...followers]) sendHome(f.id); followers = []; run = null; if (P()) { P().trip = null; } drawBag(); for (const id in PEOPLE) if (PEOPLE[id].home) PEOPLE[id].n.present = false; document.querySelectorAll('.stepup').forEach(x => x.remove()); c.npcVis(); }
  function finish() { const p = P(), m = run.m, T0 = tr(), stops = run.steps.length, t = c.TIER(), clean = (T0.miss || 0) <= 1, rush = run.steps.filter(s => s.rush).length, quick = rush && (T0.fast || 0) >= rush, stars = 1 + (clean ? 1 : 0) + (!rush || quick || t === 0 ? 1 : 0), coins = 8 + stops + t * 3 + (quick ? 5 : 0);
    p.missions = (p.missions || 0) + 1; p.msLog = [run.id, ...(p.msLog || [])].slice(0, 9); const rank = rankOf(p.missions), up = rankOf(p.missions - 1) !== rank; run.over = true;
    c.me.setPose('cheer', 1.6); c.confetti(c.me.root.position.clone().add(new THREE.Vector3(0, 2, 0)), 50); sfx.fanfare(); hudNow();
    setTimeout(() => c.results(`${m.ico} ${m.name} — בוצע!`, stars, `${quick ? 'ובזמן! ⚡ ' : ''}+${coins} מטבעות. ${up ? `דרגה חדשה: ${rank}!` : (p.missions === 1 ? 'המשימה הראשונה שלך!' : `${p.missions} משימות עד היום`)}`, () => { wipe(); c.addCoins(coins, c.me.root.position.clone().add(new THREE.Vector3(0, 2.4, 0))); c.giveStars(stars); if (p.missions % 3 === 0) c.grantSticker(`${p.missions} משימות`); c.save(); p.lifeTurn = false; c.save(); c.hud(); want = 5 + Math.random() * 4; }), 2600); }
  const rankOf = n => n >= 40 ? G('אלוף השליחים 👑', 'אלופת השליחות 👑') : n >= 25 ? G('שליח זהב 🥇', 'שליחת זהב 🥇') : n >= 15 ? G('שליח מומחה 🏅', 'שליחה מומחית 🏅') : n >= 8 ? G('שליח זריז ⚡', 'שליחה זריזה ⚡') : n >= 3 ? G('שליח חרוץ 💪', 'שליחה חרוצה 💪') : G('שליח חדש 🌱', 'שליחה חדשה 🌱');

  /* ---------- nothing is chosen: life happens, and a mission comes to you ---------- */
  const okTier = id => { const t = c.TIER(); return t >= M[id].tiers[0] && t <= M[id].tiers[1]; };
  const WAY = { phone: ['📞', 'הטלפון מצלצל!'], door: ['🚪', 'דופקים בדלת!'], call: ['📣', ''], note: ['📝', 'מצאת פתק!'] };
  const HOOK = { // [how, who speaks, what they say]
    shabbos: ['call', 'ima', () => 'רגע, שבת מתקרבת והמקרר כמעט ריק! צריך לקפוץ לחנויות, ומהר.'],
    savta: ['phone', 'savta', () => 'אפצ׳י! סליחה, קצת התקררתי, ואין לי כוח לצאת מהבית… אולי אפשר לבקר אותי?'],
    birthday: ['note', 'abba', () => 'ששש… היום יום ההולדת של מאיר, והוא לא יודע כלום. עושים לו הפתעה!'],
    gan: ['call', 'meir', () => 'אני רוצה לגינה! ויענקי גם רוצה! לוקחים אותנו? בבקשה, בבקשה!'],
    guests: ['phone', 'zalman', () => 'שלום! אני בשכונה, וחשבתי לבקר אתכם עוד מעט. זה בסדר?'],
    orders: ['phone', 'baker', () => 'הצילו! נגמר לי הקמח, והזמנות מחכות. מי בא לעזור לי במאפייה?'],
    books: ['phone', 'librarian', () => 'שלום, כאן הספרייה. הספרים שהשאלתם צריכים לחזור היום. אפשר להביא?'],
    snow: ['call', 'abba', () => 'תסתכלו מהחלון! כל השכונה מכוסה שלג, והשכנים תקועים בבית. מי בא איתי לפנות דרך?'],
    lost: ['phone', 'gabbai', () => 'מישהו איבד שקית בגינה, ומחפש אותה בכל מקום. אפשר לעזור למצוא?'],
    mezuzah: ['door', 'friedman', () => 'שלום! יש לנו חדר חדש, ואין בו מזוזה. אפשר לעזור לנו?'],
    siyum: ['phone', 'teacher', () => 'הכיתה סיימה ללמוד, והיום חוגגים סיום! אבל עוד אין כיבוד…'],
    tea: ['call', 'ima', () => 'איזה קור בחוץ! ראיתי מהחלון אנשים קופאים. בואו נכין להם תה חם.'],
    home: ['call', 'ima', () => 'אוי, עוד מעט שבת והבית הפוך! מי עוזר לי?'],
    shmulik: ['call', 'baby', () => 'וואאא! וואאא!'],
    abbabag: ['phone', 'gabbai', () => 'שלום! אבא שלך כאן, והוא שכח את התיק בבית. השיעור מתחיל עוד מעט!'],
    lunch: ['phone', 'teacher', () => 'שלום! תלמיד אחד שכח את האוכל בבית, והוא רעב. אפשר להביא לו משהו?'],
    guard: ['call', 'abba', () => 'הרבה מכוניות היום בכביש, והקטנים רוצים לגינה. מי שומר שיעברו בזהירות?'],
    mail: ['phone', 'zalman', () => 'משהו מוזר! הדוור השאיר אצלי ערימה של מכתבים, ואף אחד מהם לא שלי…'],
    bigshop: ['call', 'ima', () => 'היום קונים לכל השבוע! זה המון, אז כדאי לנסוע באוטובוס.'],
    toysgive: ['call', 'abba', () => 'תראו כמה צעצועים שכבר לא משחקים בהם. אני מכיר ילדים שישמחו בהם מאוד!'],
    soup: ['call', 'ima', () => 'בא לי לבשל סיר ענק של מרק, אבל אין ירקות בבית!'],
  };
  let pending = null;
  function ringFor(how) { if (how === 'phone') { for (let q = 0; q < 6; q++) setTimeout(() => sfx.tick && c.mode !== 'menu' && c.ring(), q * 90 + (q > 2 ? 700 : 0)); } else if (how === 'door') for (let q = 0; q < 3; q++) setTimeout(() => sfx.boop(), q * 190); else if (how === 'note') sfx.star(); else sfx.pop(); }
  function next() { const p = P(); if (!p || c.mode !== 'play' || c.busy) { want = 1; return; }
    if (c.phaseIdx() < 3 && !p.lifeTurn) { p.trip = { id: 'daily' }; c.save(); c.hud(); c.dailyStart(); return; } // the day goes on: morning, school, helping
    const out = W.R[c.curRoom] && W.R[c.curRoom].bld !== 'house', all = Object.keys(M).filter(i => okTier(i) && !(out && i === 'shmulik')), log = p.msLog || [], fresh = all.filter(i => !log.slice(0, Math.max(3, all.length - 4)).includes(i)), id = c.one(fresh.length ? fresh : all); surprise(id); }
  function surprise(id) { const [how0, w, say] = HOOK[id], away = W.R[c.curRoom] && W.R[c.curRoom].bld !== 'house', how = away ? 'phone' : how0, [ic, head] = WAY[how], ps = w === 'savta' && c.TIER() < 0 ? null : who(w), line = say(), isBaby = w === 'baby'; ringFor(how); pending = id;
    c.openPanel(head || (isBaby ? 'שמוליק בוכה!' : `${ps.name} קורא${ps.c.kind === 'ima' ? 'ת' : ''} לך`), `<div class="evt"><div class="evi ${how}">${ic}</div><div class="evt2"><b>${esc(ps.name)}</b><p>${esc(line)}</p></div><button class="btn evgo" id="evGo">${G('אני בא!', 'אני באה!')} 🏃</button></div>`, b => { b.querySelector('#evGo').onclick = () => c.closePanel(); });
    setTimeout(() => { if (pending) c.sayVoice(line, ps.c); }, how === 'phone' ? 1300 : 900); }
  /* no skipping: there is always a way on. Hints: first where to look, then the arrow itself */
  let hintLv = 0, stuckT = 0;
  const areaOf = (x, z, room) => { if (room !== 'street') return `ב${W.R[room].name.replace(/^ה/, '')}`; if (z > 18 && x < 12) return x < -9 && z > 36 ? 'בגינה, ליד המגלשה' : z < 32 ? 'בגינה, קרוב לכניסה' : z > 41 ? 'בגינה, בצד הרחוק' : 'בגינה, ליד הנדנדות'; return x < 24 ? 'ברחוב, קרוב לבית' : 'ברחוב של החנויות'; };
  function hint() { const s = cur(); if (!on() || !s || c.mode !== 'play' || quiet > 0) return; const p = c.me.root.position, sp = spots.filter(q => !q.bad).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; if (!sp) return; hintLv++; stuckT = 0; sfx.pop(); let msg;
    if (sp.t.hint && hintLv < 2) msg = sp.t.hint; else if (sp.t.choose && hintLv < 2) msg = `מי ידע את הסימן הנכון? ${run.steps.find(q => q.list.some(t => t.act === 'ask' && t.who === 'me')).list[0].ok}`; else if (s.find && hintLv < 2) msg = `כדאי לחפש ${areaOf(sp.x, sp.z, sp.room)}`; else { hintLv = Math.max(hintLv, 2); msg = `${labelOf(sp.t)} — ${areaOf(sp.x, sp.z, sp.room)}. החץ הצהוב מראה את הדרך!`; }
    c.toast('💡 ' + msg, 4200); if (c.TIER() < 2) c.speak(msg, c.voiceOn()); hudNow(); }

  /* small things that happen on the way */
  const TW = { apples: ['אוי! שקית של שכן נקרעה, והתפוחים התגלגלו. עוזרים לאסוף!', '🍎', 'להרים תפוח', 'apples'], letters: ['הרוח העיפה לדוור את המכתבים! תופסים אותם!', '✉️', 'לתפוס מכתב', 'letter'], snowfall: ['בום! גוש שלג נפל מהגג וחסם את הדרך. מפנים!', '❄️', 'לפנות את השלג', 'pile'], ice: ['זהירות, קרח על המדרכה! מפזרים חול, שאף אחד לא יחליק', '🪣', 'לפזר חול', null], ball: ['כדורים של ילדים התגלגלו לרחוב. אוספים, שלא יאבדו!', '⚽', 'להרים כדור', 'ball'] };
  function streetMid(a, b) { const path = c.findPath({ x: a[0], z: a[1] }, { x: b[0], z: b[1] }); if (!path) return null; const pts = [{ x: a[0], z: a[1] }, ...path], out = []; for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], n = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.z - p.z))); for (let k = 0; k < n; k++) { const x = p.x + (q.x - p.x) * k / n, z = p.z + (q.z - p.z) * k / n; if (c.roomAt(x, z) === 'street' && !(z > 12.8 && z < 17.2) && !(x > 15.3 && x < 20.7) && z < 43.6 && !onRoad(x, z)) out.push([x, z]); } } return out.length > 12 ? out[Math.floor(out.length * 0.45)] : null; }
  function planTwist(steps, k) { if (steps.length < 3 || Math.random() > 0.7) return null; const cand = []; for (let i = 1; i < steps.length; i++) { const a = steps[i - 1].list, t0 = steps[i].list[0]; if (steps[i].rush || steps[i].find || a.some(t => t.act === 'ride') || t0.act === 'ride' || a[a.length - 1].who === 'me' || t0.who === 'me') continue; const p = posOf(a[a.length - 1]), q = posOf(t0); if (p[2] === q[2]) continue; const m = streetMid(p, q); if (m) cand.push([i, m]); } if (!cand.length) return null; const [i, m] = c.one(cand); return { i, x: m[0], z: m[1], kind: c.one(Object.keys(TW)) }; }
  function addTwist(steps, w, k) { const [text, icon, label, kind] = TW[w.kind], n = k.n(2, 3, 4, 5), l = []; for (let q = 0; q < 40 && l.length < n; q++) { const a = q * 2.4, d = 0.8 + q * 0.16, [x, z] = c.freeNear(w.x + Math.cos(a) * d, w.z + Math.sin(a) * d * 0.6); if (c.roomAt(x, z) !== 'street' || onRoad(x, z) || l.some(o => Math.hypot(o.at[0] - x, o.at[1] - z) < 1.5)) continue; l.push(kind ? clear(kind, [x, z], label, icon) : press([x, z], 1, label, icon)); } steps.splice(w.i, 0, step(text, l, { twist: true })); }

  /* ---------- on screen ---------- */
  function html() { if (!on()) return `<li class="ptitle">🧭 מצב משימות</li><li class="mst" style="text-align:center">מסתובבים… תכף משהו יקרה 👀</li>`; const T0 = tr(), s = cur(), n = run.steps.length; if (!s) return `<li class="ptitle">${run.m.ico} ${run.m.name}</li><li class="msp"><i style="width:100%"></i></li>`;
    const grp = []; s.list.forEach((t, i) => { const key = iconOf(t) + shortOf(t), g = grp.find(q => q.key === key) || (grp.push({ key, t, n: 0, d: 0 }), grp[grp.length - 1]); g.n++; if (T0.got[i]) g.d++; });
    const rows = grp.map(({ t, n: m, d }) => { const ok = d >= m, h = t.hits > 1 && !ok ? ` ${T0.hits || 0}/${t.hits}` : m > 1 ? ` ${d}/${m}` : ''; return `<span class="msc${ok ? ' ok' : ''}">${ok ? '✓' : iconOf(t)} ${esc(shortOf(t))}${h}</span>`; }).join(''), bag = [...new Set(T0.bag.filter(x => x !== 'basket'))].map(x => { const q = T0.bag.filter(y => y === x).length; return ico(x) + (q > 1 ? `<sub>${q}</sub>` : ''); }).join(' ');
    return `<li class="ptitle">${run.m.ico} ${run.m.name}</li><li class="msp"><i style="width:${T0.step / n * 100}%"></i><b>${T0.step + 1}/${n}</b></li><li class="mst">${esc(s.text)}${s.rush ? `<u class="${rushT <= 0 ? 'late' : ''}">⏱ ${rushT > 0 ? Math.ceil(rushT) : 'לאט אבל בטוח'}</u>` : ''}</li><li class="mcs">${rows}</li>${bag ? `<li class="mbg">🧺 ${bag}</li>` : ''}${followers.length ? `<li class="mbg">איתך: ${followers.map(f => esc(f.w.name)).join(' ו')}</li>` : ''}<li class="msn"><button data-ms="hint">💡 צריך רמז?</button></li>`; }
  function hudNow() { lastHtml = ''; c.hud(); }
  function nextTask() { if (!on() || quiet > 0) return null; const s = cur(); if (!s || !c.me) return null; const p = c.me.root.position; let best = null, bd = 1e9; for (const sp of spots) { if (sp.bad) continue; const d = Math.hypot(sp.x - p.x, sp.z - p.z) + (sp.room === c.curRoom ? 0 : 12); if (d < bd) { bd = d; best = sp; } } if (!best) return null; if (hintLv < 2 && (s.find || (best.t.choose && c.TIER() > 0))) return null; return { m: { id: 'trip', title: s.text }, s: best, room: best.room }; }
  let doorT = 0, want = 0;
  function tick(dt) { if (!P() || !c.me) return; if (want > 0 && c.mode === 'play' && !c.busy && P().mode !== 'free') { want -= dt; if (want <= 0 && !tr()) next(); }
    if (pending && c.mode === 'play' && !document.querySelector('#panel').classList.contains('on')) { const id = pending; pending = null; if (P().mode !== 'free' && !tr()) begin(id); } if (!on()) { if (followers.length) followTick(dt); return; } followTick(dt);
    const p = c.me.root.position, t = performance.now() / 1000; if (c.mode === 'play') { tr().time += dt; if (quiet <= 0 && cur() && (cur().find || spots.some(q => q.bad)) && hintLv < 2 && (stuckT += dt) > [20, 35, 50, 60][c.TIER()]) hint(); if (rushT > 0 && quiet <= 0) { const a = Math.ceil(rushT); rushT -= dt; if (Math.ceil(rushT) !== a) { c.hud(); if (a <= 6) sfx.pop(); } } }
    if (quiet <= 0 && cur() && c.mode === 'play' && c.curRoom === 'street') for (const [t] of openTargets()) if (t.act === 'ride') { const d = STOPS[t.line][t.to].w; if (Math.hypot(p.x - d[0], p.z - d[1]) < 9) { arrived(t.to); break; } } // walked there instead
    if (quiet > 0) { quiet -= dt; if (quiet <= 0 && !run.over) { if (!cur()) finish(); else { sync(true); announce(); hudNow(); } } }
    for (const g of props) { g.visible = W.roomShown(g.userData.room); const m = g.userData.spin; if (m) { m.rotation.y = t * 1.3; m.position.y = m.userData.y + Math.sin(t * 2.6 + g.position.x) * 0.06; } } for (const o of placed) o.visible = W.roomShown(o.userData.room);
    for (const sp of spots) { const id = sp.bad || sp.t.who, w = id && who(id); if (!w || sp.t.at) continue; if (w.room || id === 'meir') { const a = c.freeNear(...w.at()); sp.x = a[0]; sp.z = a[1]; sp.room = c.roomAt(a[0], a[1]); const l = c.life.find(m => m.c === w.c); if (l && !(l.path && l.path.length)) l.t = Math.max(l.t, 4); }
      if (w.home || id === 'yanki') { const nr = Math.hypot(p.x - sp.x, p.z - sp.z) < 5.5; if (nr && !w.n.present) { w.n.present = true; if (t - doorT > 2) { doorT = t; sfx.boop(); } w.c.setPose('wave', 1.3); c.npcVis(); } } }
    if (tr().bag.length && !bagMesh && !c.carry) drawBag(); if (bagMesh) c.me.carry = true; }
  const heldBy = ch => on() && (followers.some(f => f.w.c === ch) || spots.some(s => { const w = s.t.who && who(s.t.who); return w && w.c === ch; }));
  return { c, openChallenge, get on() { return on(); }, get daily() { return !!(P() && P().trip && P().trip.id === 'daily'); }, M, IT, HOOK, next, surprise, hint, arrived, PR, get hintLv() { return hintLv; }, soon(s = 1.2) { want = s; }, get pending() { return pending; }, begin, wipe, interact, html, nextTask, tick, heldBy, PEOPLE, kit, okTier, posOf, who, get spots() { return spots; }, get run() { return run; }, cur, get followers() { return followers; }, resume() { const T0 = P().trip; run = null; followers = []; if (T0 && T0.id !== 'daily' && M[T0.id]) begin(T0.id, true); else if (T0 && T0.id !== 'daily') P().trip = null; }, reset() { pending = null; want = 0; clearStep(); for (const o of placed) scene.remove(o); placed = []; for (const f of [...followers]) sendHome(f.id); followers = []; run = null; if (bagMesh) { bagMesh.parent && bagMesh.parent.remove(bagMesh); bagMesh = null; } }, pause() { pending = null; want = 0; clearStep(); if (bagMesh) { bagMesh.parent && bagMesh.parent.remove(bagMesh); bagMesh = null; c.me.carry = false; } } };
}
