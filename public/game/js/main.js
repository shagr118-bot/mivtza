import * as THREE from 'three';
import { OutlineEffect } from '../lib/OutlineEffect.js';
import { Char, T, mesh, rbox } from './chars.js';
import { buildWorld, collide, roomAt } from './world.js';
import { sfx, sound, setMusic, speak, hasVoice } from './audio.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- icons ---------- */
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2 6.1 20.4l1.3-6.5L2.5 9.3l6.6-.8z" fill="#ffd56b" stroke="#c98914" stroke-width="1.2"/></svg>';
const ICON = {
  mezuzah: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="18" rx="2" fill="#d4dde9" stroke="#2f5a9e" stroke-width="1.5" transform="rotate(15 12 12)"/><circle cx="12.6" cy="8" r="1.4" fill="#2f5a9e"/></svg>',
  coin: '<svg viewBox="0 0 24 24"><rect x="5" y="9" width="14" height="12" rx="2" fill="#2f5a9e"/><rect x="9" y="11" width="6" height="1.6" fill="#13213f"/><circle cx="12" cy="6" r="4" fill="#ffd56b" stroke="#c98914"/></svg>',
  toy: '<svg viewBox="0 0 24 24"><rect x="3" y="12" width="18" height="9" rx="2" fill="#ffc95c" stroke="#c98914"/><rect x="5" y="6" width="6" height="6" rx="1" fill="#e05a4f"/><circle cx="16" cy="8" r="3.2" fill="#4a7fc8"/></svg>',
  cup: '<svg viewBox="0 0 24 24"><path d="M7 5h10l-1.5 13h-7z" fill="#cdd8e6" stroke="#2f5a9e" stroke-width="1.4"/><path d="M7 8H4.5v4H7M17 8h2.5v4H17" fill="none" stroke="#2f5a9e" stroke-width="1.4"/><circle cx="10" cy="21" r="1" fill="#7cc6ff"/><circle cx="14" cy="22" r="1" fill="#7cc6ff"/></svg>',
  bottle: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="8" height="13" rx="2.5" fill="#fff" stroke="#2f5a9e" stroke-width="1.4"/><path d="M10 8V6h4v2" fill="#ffd56b" stroke="#c98914"/><ellipse cx="12" cy="4.5" rx="1.6" ry="1.8" fill="#f2a3a3"/><rect x="8.6" y="14" width="6.8" height="6" rx="2" fill="#e8f2ff"/></svg>',
  shoe: '<svg viewBox="0 0 24 24"><path d="M3 15c0-3 2-6 4-6l3 3h4c3 0 7 1 7 4v2H3z" fill="#e05a4f" stroke="#8a2a20" stroke-width="1.2"/><rect x="3" y="18" width="18" height="2" rx="1" fill="#fff"/></svg>',
  sound: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#2f5a9e"/><path d="M16 8c1.5 1.2 1.5 6.8 0 8M18.5 5.5c3 2.5 3 10.5 0 13" stroke="#2f5a9e" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  music: '<svg viewBox="0 0 24 24"><path d="M9 18V5l10-2v13" stroke="#2f5a9e" stroke-width="2" fill="none"/><circle cx="6.5" cy="18" r="3" fill="#2f5a9e"/><circle cx="16.5" cy="16" r="3" fill="#2f5a9e"/></svg>',
  voice: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="4" fill="#2f5a9e"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6" fill="#2f5a9e"/><path d="M17 6c1.5 1.5 1.5 4.5 0 6M19.5 4c2.8 2.8 2.8 7.2 0 10" stroke="#2f5a9e" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
  exit: '<svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="3.5" fill="#2f5a9e"/><path d="M2 20c0-3.5 2.6-5.5 6-5.5s6 2 6 5.5" fill="#2f5a9e"/><path d="M15 9h7m0 0l-3-3m3 3l-3 3" stroke="#e05a4f" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  hand: '<svg viewBox="0 0 24 24"><path d="M7 21c-2-2-3-5-3-8V9a1.5 1.5 0 013 0v3V5a1.5 1.5 0 013 0v6V4a1.5 1.5 0 013 0v7V5.5a1.5 1.5 0 013 0V14l1-2a1.6 1.6 0 012.8 1.4L17 19c-1 1.6-2.5 2-4 2z" fill="#fde3d3" stroke="#c98a6a" stroke-width="1.2"/></svg>',
};

/* ---------- settings / data ---------- */
const RANKS = [{ n: 3, m: 'חסיד', f: 'חסידית' }, { n: 6, m: "עובד ה'", f: "עובדת ה'" }, { n: 10, m: 'חייל מצטיין', f: 'חיילת מצטיינת' }, { n: 15, m: 'תמים', f: 'תמימה' }];
const MIVTZA_KIDS = [{ id: 'k1', name: 'שיינא' }, { id: 'k2', name: 'לוי' }, { id: 'k3', name: 'ישראליק' }, { id: 'k4', name: 'פריידי' }];
const MISSIONS = [
  { id: 'mezuzah', title: 'לנשק 3 מזוזות', icon: 'mezuzah', target: 3, stars: 3 },
  { id: 'tzedakah', title: 'צדקה בקופה', icon: 'coin', target: 1, stars: 2 },
  { id: 'toys', title: 'לסדר את החדר', icon: 'toy', game: true },
  { id: 'negel', title: 'נעגל וואסער', icon: 'cup', game: true },
  { id: 'bottle', title: 'בקבוק לשמוליק', icon: 'bottle', target: 1, stars: 3 },
  { id: 'shoes', title: 'נעליים למאיר', icon: 'shoe', target: 1, stars: 3 },
];
const STREET_STARS = 30; // players who are not in the mivtza open the street with stars
const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const lsGet = k => { try { return localStorage.getItem(k) } catch (e) { return null } }, lsSet = (k, v) => { try { localStorage.setItem(k, v) } catch (e) { } };
const url = new URL(location.href);
let famKey = url.searchParams.get('k') || lsGet('mivtza-family-key') || '';
if (url.searchParams.get('k')) lsSet('mivtza-family-key', famKey);
const LOCAL = 'game-players-local';
let online = !!famKey;
async function api(path, body) {
  const r = await fetch(path, { method: body ? 'POST' : 'GET', cache: 'no-store', headers: { 'content-type': 'application/json', 'x-family-key': famKey }, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(r.status); return r.json();
}
let players = [], mivtza = null;
async function loadPlayers() {
  if (online) { try { const j = await api('/api/game'); players = j.players || []; lsSet(LOCAL, JSON.stringify(players)); return; } catch (e) { online = false; } }
  try { players = JSON.parse(lsGet(LOCAL) || '[]'); } catch (e) { players = []; }
}
async function loadMivtza() { if (!famKey) return; try { mivtza = await api('/api/data'); } catch (e) { mivtza = null; } }
let saveT = 0;
function savePlayer(p) {
  p.updated = Date.now(); const i = players.findIndex(x => x.id === p.id); if (i < 0) players.push(p); else players[i] = p;
  lsSet(LOCAL, JSON.stringify(players)); clearTimeout(saveT);
  saveT = setTimeout(() => { if (online) api('/api/game', { op: 'save', player: p }).catch(() => { }); }, 700);
}
// rank of a mivtza kid, computed from the mivtza app's marks (same rules as the app)
function mivtzaRank(kidId) {
  if (!mivtza || !kidId) return -1;
  const cfg = mivtza.config || {}, start = cfg.start || '2026-12-01', sw = +cfg.switchHour || 14, keep = cfg.keepRank !== false;
  const kidCfg = (cfg.kids || []).find(k => k.id === kidId); const shema = kidCfg && typeof kidCfg.shema === 'boolean' ? kidCfg.shema : (kidCfg && kidCfg.e ? /שמע/.test(kidCfg.e) : kidId !== 'k4');
  const items = shema ? ['prep', 'shema', 'wash', 'basin'] : ['prep', 'wash', 'basin'];
  const log = {}; for (const key of mivtza.marks || []) { const [, kid, day, item] = key.split('/'); if (kid === kidId) (log[day] = log[day] || {})[item] = 1; }
  const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, fromKey = k => { const [a, b, c] = k.split('-').map(Number); return new Date(a, b - 1, c, 12); };
  const add = (k, n) => { const d = fromKey(k); d.setDate(d.getDate() + n); return keyOf(d); };
  const now = new Date(); let cur = keyOf(now); if (now.getHours() >= sw) cur = add(cur, 1);
  let run = 0, best = 0;
  for (let k = start; k <= cur; k = add(k, 1)) { const d = log[k] || {}; if (items.every(i => d[i])) { run++; best = Math.max(best, run); } else if (k < cur) run = 0; }
  const lvl = keep ? best : run; let ri = -1; RANKS.forEach((r, i) => { if (lvl >= r.n) ri = i; }); return ri;
}
const rankName = p => { const ri = mivtzaRank(p.mivtza); if (ri < 0) return p.mivtza ? (p.kind === 'girl' ? 'חיילת' : 'חייל') : `${p.stars} כוכבים`; return RANKS[ri][p.kind === 'girl' ? 'f' : 'm']; };
const streetOpen = p => p.mivtza ? mivtzaRank(p.mivtza) >= 0 : p.stars >= STREET_STARS;

/* ---------- three.js setup ---------- */
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
const fx = new OutlineEffect(renderer, { defaultThickness: 0.004, defaultColor: [0.16, 0.11, 0.14] });
const scene = new THREE.Scene();
{ const c = document.createElement('canvas'); c.width = 2; c.height = 256; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#8fb3ea'); g.addColorStop(1, '#eaf1ff'); x.fillStyle = g; x.fillRect(0, 0, 2, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; }
scene.add(new THREE.HemisphereLight('#ffffff', '#e8c9a0', 1.5));
const sun = new THREE.DirectionalLight('#fff1d6', 2.4); sun.position.set(6, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 40 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; scene.add(sun);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

const W = buildWorld(scene);

// NPCs
const ima = new Char('ima'); ima.root.position.set(5.55, 0, -1.75); ima.heading = Math.PI; ima.root.rotation.y = Math.PI; scene.add(ima.root); // at the stove
const abba = new Char('abba'); abba.root.position.set(-4.65, 0, -1.6); abba.heading = 0; abba.sit = true; abba.sitDrop = 0.36; scene.add(abba.root); // in his armchair
const meir = new Char('meir'); meir.root.position.set(-7.4, 0, 2.4); meir.heading = 0.5; scene.add(meir.root); // playing on the rug
const baby = new Char('baby'); baby.root.position.copy(W.deco.cribPos); baby.heading = 0; scene.add(baby.root); // in the crib
const book = rbox(0.34, 0.44, 0.08, '#1f3f78', 0, 0, 0); abba.arms[1].userData.hand.add(book); book.position.set(-0.12, 0, 0.1);
const npcs = [{ c: ima, name: 'אמא', room: 'kitchen' }, { c: meir, name: 'מאיר', room: 'living' }, { c: abba, name: 'אבא', room: 'living', fixed: true }, { c: baby, name: 'שמוליק', room: 'parents', fixed: true }];
W.spots.push({ id: 'ima', x: 5.55, z: -0.95, r: 1.2, label: 'לדבר עם אמא', room: 'kitchen' }, { id: 'meir', x: -7.4, z: 3.3, r: 1.1, label: 'לדבר עם מאיר', room: 'living' }, { id: 'abba', x: -4.65, z: -0.55, r: 1.2, label: 'לדבר עם אבא', room: 'living' });
for (const c of [ima, meir]) { const s = c.root.position; W.obstacles.push({ x0: s.x - 0.32, z0: s.z - 0.32, x1: s.x + 0.32, z1: s.z + 0.32 }); }
const K = () => W.deco.kids[P && P.kind === 'girl' ? 'girl' : 'boy']; // the player's own room
const NIGHTS = ['', 'נר אחד', 'שני נרות', 'שלושה נרות', 'ארבעה נרות', 'חמישה נרות', 'שישה נרות', 'שבעה נרות', 'שמונה נרות'];
let curRoom = null;
const fade = document.createElement('div'); fade.style.cssText = 'position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:5'; document.body.append(fade);
function enterRoom(id, quiet) {
  curRoom = id; W.setRoom(id);
  for (const n of npcs) n.c.root.visible = n.room === id;
  if (quiet) return;
  fade.style.transition = 'none'; fade.style.opacity = '0.5'; requestAnimationFrame(() => { fade.style.transition = 'opacity .3s'; fade.style.opacity = '0'; });
  const r = $('#room'); r.textContent = W.rooms.find(q => q.id === id).name; r.classList.add('on'); clearTimeout(r._t); r._t = setTimeout(() => r.classList.remove('on'), 1800);
}
function showHouse() { curRoom = null; W.setRoom(null); for (const n of npcs) n.c.root.visible = false; } // the menu screens cover the scene

// carried items
function makeBottle() { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.28, 16), T('#ffffff'))); g.add(mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.14, 16), T('#fdf3d6'), 0, -0.05, 0)); g.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.06, 12), T('#ffd56b'), 0, 0.17, 0)); g.add(mesh(new THREE.SphereGeometry(0.045, 10, 8), T('#f2a3a3'), 0, 0.23, 0, { s: [1, 1.4, 1] })); return g; }
function makeShoes() { const g = new THREE.Group(); for (const d of [-0.08, 0.08]) g.add(rbox(0.13, 0.11, 0.28, '#e05a4f', d, 0, 0)); return g; }

// sparkles
const sc = document.createElement('canvas'); sc.width = sc.height = 64; { const x = sc.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,245,200,1)'); g.addColorStop(0.35, 'rgba(255,215,110,.7)'); g.addColorStop(1, 'rgba(255,215,110,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
const glowTex = new THREE.CanvasTexture(sc);
const parts = [];
function sparkle(pos, n = 18, color = '#ffd56b', up = 2.5) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
    const s = new THREE.Sprite(m); s.position.copy(pos); s.scale.setScalar(0.18 + Math.random() * 0.2); scene.add(s);
    const a = Math.random() * Math.PI * 2, sp = 1 + Math.random() * 2;
    parts.push({ s, v: new THREE.Vector3(Math.cos(a) * sp, up * (0.5 + Math.random()), Math.sin(a) * sp), life: 0.8 + Math.random() * 0.5, t: 0 });
  }
}
function water(pos) { for (let i = 0; i < 10; i++) { const m = new THREE.SpriteMaterial({ map: glowTex, color: '#7cc6ff', depthWrite: false, transparent: true }); const s = new THREE.Sprite(m); s.position.copy(pos); s.position.x += (Math.random() - 0.5) * 0.1; s.scale.setScalar(0.12); scene.add(s); parts.push({ s, v: new THREE.Vector3((Math.random() - 0.5) * 0.5, -1 - Math.random(), (Math.random() - 0.5) * 0.5), life: 0.5, t: 0, g: true }); } }
// floating stars to look at in the house
const starGeo = (() => { const ss = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? 0.12 : 0.27; i ? ss.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ss.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } return new THREE.ExtrudeGeometry(ss, { depth: 0.07, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2 }); })();
const goldMat = new THREE.MeshToonMaterial({ color: '#ffd24a', emissive: '#c88a10', emissiveIntensity: 0.5, gradientMap: T('#fff').gradientMap });

/* ---------- state ---------- */
let P = null; // current player data
let me = null; // player Char
const keys = {}; let yaw = 0.35, pitch = 0.8, dist = 9.5, camTarget = new THREE.Vector3();
let mode = 'menu'; // menu | play | toys | negel | dialog
let camOverride = null; // test hook: [[x,y,z],[x,y,z]]
let carry = null, carryMesh = null, nearSpot = null, lastRoom = '', mg = null, bubbles = [];
const clock = new THREE.Clock();

function resetDay() { if (P.day !== today()) { P.day = today(); P.done = {}; P.prog = {}; P.kissed = {}; P.gave = false; } P.done ||= {}; P.prog ||= {}; P.kissed ||= {}; P.best ||= {}; }
function voiceOn() { return P && (P.voice ?? P.age < 8); }
function say(c, who, text, ms = 3200) {
  sfx.talk(); const el = document.createElement('div'); el.className = 'bub'; el.innerHTML = (who ? `<span class="who">${esc(who)}</span>` : '') + esc(text); $('#bubs').append(el);
  bubbles.push({ el, c, t: ms / 1000 }); speak(text, voiceOn());
}
function toast(t, ms = 2200) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), ms); }
function plusAt(pos, text) { const v = pos.clone().project(camera); const el = document.createElement('div'); el.className = 'plus'; el.textContent = text; el.style.left = (v.x * 0.5 + 0.5) * innerWidth + 'px'; el.style.top = (-v.y * 0.5 + 0.5) * innerHeight + 'px'; $('#bubs').append(el); setTimeout(() => el.remove(), 1300); }
function giveStars(n, pos) {
  if (n <= 0) return; P.stars = (P.stars || 0) + n; sfx.star(); plusAt(pos || me.root.position.clone().add(new THREE.Vector3(0, 2.4, 0)), `+${n} ★`);
  const s = $('#stars'); s.classList.add('pulse'); setTimeout(() => s.classList.remove('pulse'), 180); hud(); savePlayer(P);
}
function completeMission(id, stars) {
  if (P.done[id]) return false; P.done[id] = true; giveStars(stars); me.setPose('cheer', 1.2); me.bounce(); sparkle(me.root.position.clone().add(new THREE.Vector3(0, 1.4, 0)), 30);
  const m = MISSIONS.find(x => x.id === id); toast(`כל הכבוד! ${m.title} ✓`); sfx.fanfare(); hud(); savePlayer(P);
  if (MISSIONS.every(x => P.done[x.id])) setTimeout(() => { say(ima, 'אמא', `וואו ${P.name}! סיימת את כל המשימות של היום!`, 4000); sparkle(me.root.position.clone().add(new THREE.Vector3(0, 2, 0)), 60); }, 1500);
  return true;
}

/* ---------- HUD ---------- */
function hud() {
  if (!P) return;
  $('#meImg').src = `img/${P.kind}.png`; $('#meName').textContent = P.name; $('#meRank').textContent = rankName(P);
  $('#stars').innerHTML = STAR + (P.stars || 0);
  $('#blist').innerHTML = MISSIONS.map(m => {
    const d = !!P.done[m.id], prog = m.target > 1 ? ` ${Math.min(P.prog[m.id] || 0, m.target)}/${m.target}` : '';
    const reward = m.game ? 'עד 3★' : `${m.stars}★`;
    return `<li class="${d ? 'done' : ''}"><i>${d ? STAR : ICON[m.icon]}</i>${esc(m.title)}${prog}<em>${d ? 'בוצע' : reward}</em></li>`;
  }).join('');
}
function tools() {
  $('#tSound').innerHTML = ICON.sound; $('#tMusic').innerHTML = ICON.music; $('#tVoice').innerHTML = ICON.voice; $('#tExit').innerHTML = ICON.exit;
  $('#tSound').classList.toggle('off', !sound.on); $('#tMusic').classList.toggle('off', !sound.music); $('#tVoice').classList.toggle('off', !voiceOn());
  $('#tVoice').title = hasVoice() ? 'הקראה בקול' : 'הקראה בקול (אין קול עברי במחשב הזה)';
}
$('#tSound').onclick = () => { sound.on = !sound.on; lsSet('game-sound', sound.on ? '1' : '0'); tools(); };
$('#tMusic').onclick = () => { setMusic(!sound.music); lsSet('game-music', sound.music ? '1' : '0'); tools(); };
$('#tVoice').onclick = () => { P.voice = !voiceOn(); savePlayer(P); tools(); if (voiceOn()) speak('הקראה בקול פועלת', true); };
$('#tExit').onclick = () => { if (mode === 'play') showPlayers(); };
$('#book').onclick = () => $('#book').classList.toggle('min');

/* ---------- screens ---------- */
function show(id) { $$('.screen').forEach(s => s.classList.toggle('on', s.id === id)); $('#hud').classList.toggle('on', !id || id === 'res'); }
function showPlayers() {
  mode = 'menu'; if (me) { scene.remove(me.root); me = null; } dropCarry(); showHouse();
  const kidsLeft = players.length;
  $('#plist').innerHTML = players.map(p => `<div class="pcard" data-id="${esc(p.id)}"><button class="del" data-del="${esc(p.id)}" title="מחיקה">✕</button><img src="img/${p.kind === 'girl' ? 'girl' : 'boy'}.png" alt=""><b>${esc(p.name)}</b><small>בן/בת ${esc(p.age)} · ${esc(rankName(p))}</small><span class="st">★ ${p.stars || 0}</span></div>`).join('') + `<div class="pcard new" id="addP"><span>+</span><b>שחקן חדש</b></div>`;
  $$('.pcard[data-id]').forEach(c => c.onclick = e => { if (e.target.dataset.del) return; startGame(players.find(p => p.id === c.dataset.id)); });
  $$('[data-del]').forEach(b => b.onclick = e => { e.stopPropagation(); if (b.dataset.sure) { players = players.filter(p => p.id !== b.dataset.del); lsSet(LOCAL, JSON.stringify(players)); if (online) api('/api/game', { op: 'delete', id: b.dataset.del }).catch(() => { }); showPlayers(); } else { b.dataset.sure = 1; b.textContent = 'למחוק?'; b.style.color = '#e05a4f'; } });
  $('#addP').onclick = newPlayer; show('players');
}
let fKind = 'boy';
function newPlayer() {
  $('#fName').value = ''; $('#fAge').innerHTML = Array.from({ length: 16 }, (_, i) => `<option>${i + 3}</option>`).join(''); $('#fAge').value = '8';
  $('#fMiv').innerHTML = '<option value="">לא במבצע</option>' + MIVTZA_KIDS.map(k => `<option value="${k.id}">כן — ${k.name}</option>`).join('');
  pickKind('boy'); show('newp'); setTimeout(() => $('#fName').focus(), 50);
}
function pickKind(k) { fKind = k; $$('#fKind button').forEach(b => b.classList.toggle('sel', b.dataset.k === k)); }
$$('#fKind button').forEach(b => b.onclick = () => pickKind(b.dataset.k));
$('#fName').oninput = () => { const v = $('#fName').value.trim(); const k = MIVTZA_KIDS.find(k => k.name === v); if (k) { $('#fMiv').value = k.id; const ages = { k1: 12, k2: 10, k3: 8, k4: 5 }; $('#fAge').value = String(ages[k.id]); pickKind(k.id === 'k1' || k.id === 'k4' ? 'girl' : 'boy'); } };
$('#fCancel').onclick = showPlayers;
$('#pform').onsubmit = e => {
  e.preventDefault(); const name = $('#fName').value.trim().slice(0, 20); if (!name) return;
  const p = { id: Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4), name, age: +$('#fAge').value, kind: fKind, mivtza: $('#fMiv').value, stars: 0, day: today(), done: {}, prog: {}, kissed: {}, best: {}, created: Date.now() };
  savePlayer(p); startGame(p);
};
$('#startBtn').onclick = () => { sfx.pop(); setMusic(lsGet('game-music') !== '0'); showPlayers(); };

/* ---------- start / play ---------- */
function startGame(p) {
  P = p; resetDay(); savePlayer(P);
  if (me) scene.remove(me.root);
  const k = K(); me = new Char(P.kind === 'girl' ? 'girl' : 'boy'); me.root.position.set(k.spawn.x, 0, k.spawn.z); me.heading = 0.3; scene.add(me.root);
  me.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  camTarget.copy(me.root.position); mode = 'play'; show(null); hud(); tools(); lastRoom = '';
  enterRoom(k.room);
  // the room is already tidy if the toys game was done today (the other kids' room stays as it is)
  for (const g of ['boy', 'girl']) W.deco.kids[g].mess.forEach(m => m.visible = g !== (P.kind === 'girl' ? 'girl' : 'boy') || !P.done.toys);
  baby.sleepy = !!P.done.bottle;
  const first = !P.visited; P.visited = true; savePlayer(P);
  setTimeout(() => say(ima, 'אמא (מהמטבח)', first ? `שלום ${P.name}! ברוך הבא הביתה. יש לנו משימות היום — הן כתובות בפנקס למעלה` : `שלום ${P.name}! טוב שבאת`, 4200), 600);
  $('#keys').style.opacity = 1; setTimeout(() => $('#keys').style.opacity = 0.0, 14000);
}

/* ---------- input ---------- */
addEventListener('keydown', e => {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
  keys[e.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (mode === 'play' && (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') && !e.repeat) interact();
  if (e.code === 'KeyM' && mode !== 'menu') $('#book').classList.toggle('min');
  if (mode === 'negel' && !e.repeat) { if (e.code === 'ArrowRight') negelPress('R'); if (e.code === 'ArrowLeft') negelPress('L'); if (e.code === 'Space' && mg && mg.step === 'pour') negelPour(); }
  if (e.code === 'Escape' && (mode === 'toys' || mode === 'negel')) endMini(true);
});
addEventListener('keyup', e => { keys[e.code] = false; });
let drag = null;
canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => { if (!drag) return; yaw -= (e.clientX - drag.x) * 0.006; pitch = Math.max(0.45, Math.min(1.35, pitch + (e.clientY - drag.y) * 0.004)); drag = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', () => drag = null);
canvas.addEventListener('wheel', e => { dist = Math.max(4.5, Math.min(14, dist + Math.sign(e.deltaY) * 0.8)); e.preventDefault(); }, { passive: false });
$$('#hands button').forEach(b => b.onclick = () => negelPress(b.dataset.h));

/* ---------- interactions ---------- */
function dropCarry() { if (carryMesh) carryMesh.parent && carryMesh.parent.remove(carryMesh); carry = null; carryMesh = null; if (me) me.carry = false; }
function takeItem(kind) {
  dropCarry(); carry = kind; carryMesh = kind === 'bottle' ? makeBottle() : makeShoes();
  carryMesh.position.set(0, kind === 'bottle' ? 0.95 : 0.85, 0.42); me.body.add(carryMesh); me.carry = true; sfx.pop(); sparkle(me.root.position.clone().add(new THREE.Vector3(0, 1, 0.4)), 10);
}
function interact() {
  const s = nearSpot; if (!s) return;
  const pos = new THREE.Vector3(s.x, 1.5, s.z);
  face(s.mesh ? s.mesh.position : pos);
  if (s.kind === 'mezuzah') {
    me.setPose('kiss', 1.0); sfx.kiss();
    setTimeout(() => { sparkle(s.mesh.position.clone(), 14); if (!P.kissed[s.id]) { P.kissed[s.id] = 1; P.prog.mezuzah = (P.prog.mezuzah || 0) + 1; giveStars(1, s.mesh.position.clone()); if (P.prog.mezuzah >= 3) completeMission('mezuzah', 3); else toast(`מזוזה ${P.prog.mezuzah} מתוך 3`); hud(); } else toast('כבר נישקת את המזוזה הזו היום — יש עוד מזוזות בבית'); }, 450);
    return;
  }
  switch (s.id) {
    case 'pushka':
      me.setPose('give', 1.0); sfx.coin();
      { const coin = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 16), T('#ffd56b'), 0, 0, 0, { rx: Math.PI / 2 }); scene.add(coin); const from = me.root.position.clone().add(new THREE.Vector3(0, 1.3, 0)), to = s.mesh.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.25, 0)); fly(coin, from, to, 0.55, () => { scene.remove(coin); sparkle(to, 12); sfx.coin(); if (!P.done.tzedakah) completeMission('tzedakah', 2); else toast('צדקה זה תמיד טוב!'); }); }
      break;
    case 'fridge': takeItem('bottle'); say(ima, 'אמא', 'תודה! תביא את הבקבוק לשמוליק — הוא בעריסה בחדר ההורים', 3200); break;
    case 'shoes': takeItem('shoes'); toast('יש לך את הנעליים של מאיר — מאיר משחק בסלון'); break;
    case 'baby':
      if (carry === 'bottle') { dropCarry(); me.setPose('give', 1); baby.bounce(); baby.sleepy = true; sfx.baby(); sparkle(baby.root.position.clone().add(new THREE.Vector3(0, 0.8, 0)), 24, '#ffb3c7'); say(baby, 'שמוליק', 'מממ... 😊', 2200); completeMission('bottle', 3); }
      else if (P.done.bottle) say(baby, 'שמוליק', 'זזז... (שמוליק ישן)', 2200);
      else { sfx.baby(); say(baby, 'שמוליק', 'ווא! ווא! (שמוליק רעב — הבקבוק במקרר במטבח)', 3200); }
      break;
    case 'meir':
      if (carry === 'shoes') { dropCarry(); me.setPose('give', 1); meir.setPose('cheer', 1.4); sfx.pop(); say(meir, 'מאיר', 'תודה! עכשיו אני יכול ללכת לגינה!', 3000); completeMission('shoes', 3); }
      else if (P.done.shoes) { meir.setPose('wave', 1.5); say(meir, 'מאיר', 'תשחק איתי בקוביות?', 2500); }
      else { meir.setPose('wave', 1.5); say(meir, 'מאיר', 'אני רוצה לצאת לגינה, אבל אין לי נעליים... הן על המדף בכניסה', 3400); }
      break;
    case 'abba': { abba.setPose('wave', 1.4); const n = W.deco.chanukahNight; const lines = ['אני לומד עכשיו. תזכור — כשנכנסים לחדר מנשקים את המזוזה!', `${P.name}, אני גאה בך!`, 'מי שעוזר בבית — שמח בבית!']; if (n) lines.push(`חנוכה שמח! ראית את החנוכייה ליד הדלת? הערב מדליקים ${NIGHTS[n]}`, `חנוכה שמח! ראית את החנוכייה ליד הדלת? הערב מדליקים ${NIGHTS[n]}`); say(abba, 'אבא', lines[Math.floor(Math.random() * lines.length)], 3600); break; }
    case 'ima': { ima.setPose('wave', 1.4); const next = MISSIONS.find(m => !P.done[m.id]); const hint = { mezuzah: 'יש מזוזה על כל משקוף בבית (חוץ מחדר הרחצה) — תנשק שלוש מזוזות', tzedakah: 'יש קופת צדקה בכניסה, במסדרון, כאן במטבח, וגם בחדר שלך', toys: 'החדר שלך מבולגן... ארגז הצעצועים מחכה!', negel: 'הספל והקערה של הנעגל וואסער ליד המיטה שלך', bottle: 'שמוליק רעב! הבקבוק כאן, במקרר', shoes: 'מאיר בסלון מחפש את הנעליים שלו — הן על המדף בכניסה' }; say(ima, 'אמא', next ? hint[next.id] : 'סיימת הכול היום! איזה חייל/חיילת!', 3600); break; }
    case 'toys': startToys(); break;
    case 'negel': startNegel(); break;
    case 'door': sfx.boop(); { const need = P.mivtza ? `נפתח בדרגת ${P.kind === 'girl' ? 'חסידית' : 'חסיד'} במבצע` : `נפתח ב-${STREET_STARS} כוכבים`; toast(streetOpen(P) ? 'הרחוב, המכולת והחיידר — בשלב הבא של המשחק!' : `הרחוב ${need}`, 3200); } break;
  }
}
function face(target) { const d = new THREE.Vector3().subVectors(target, me.root.position); me.heading = Math.atan2(d.x, d.z); }
const flying = [];
function fly(obj, from, to, dur, done) { obj.position.copy(from); flying.push({ obj, from: from.clone(), to: to.clone(), dur, t: 0, done }); }

/* ---------- mini-game: tidy the room ---------- */
const toyColors = ['#e05a4f', '#4a7fc8', '#38b07a', '#a568c9', '#f0b941', '#ff8fb1'];
function freePoint() {
  const [ax0, az0, ax1, az1] = K().area; for (let k = 0; k < 40; k++) { const x = ax0 + Math.random() * (ax1 - ax0), z = az0 + Math.random() * (az1 - az0); const p = { x, z }; let ok = !W.obstacles.some(b => x > b.x0 - 0.35 && x < b.x1 + 0.35 && z > b.z0 - 0.35 && z < b.z1 + 0.35); if (ok && Math.hypot(x - me.root.position.x, z - me.root.position.z) > 1.2) return p; }
  return { x: (ax0 + ax1) / 2, z: (az0 + az1) / 2 };
}
function spawnToy() {
  const p = freePoint(), c = toyColors[Math.floor(Math.random() * toyColors.length)], t = Math.random();
  const m = t < 0.4 ? rbox(0.32, 0.32, 0.32, c, 0, 0, 0) : t < 0.75 ? mesh(new THREE.SphereGeometry(0.19, 16, 12), T(c)) : mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.4, 14), T(c), 0, 0, 0, { rz: Math.PI / 2 });
  m.position.set(p.x, 0.2, p.z); m.scale.setScalar(0.01); scene.add(m); mg.toys.push({ m, born: 0 });
}
function startToys() {
  mode = 'toys'; const young = P.age < 7;
  mg = { kind: 'toys', time: 60, score: 0, toys: [], spawnT: 0, goals: young ? [4, 7, 10] : [6, 10, 15] };
  K().mess.forEach(m => m.visible = false);
  for (let i = 0; i < 8; i++) spawnToy();
  $('#mg').classList.add('on'); $('#prompt').classList.remove('on');
  say(me, '', 'מסדרים! הולכים לכל צעצוע והוא קופץ לארגז', 2600); sfx.whoosh();
}
function updateToys(dt) {
  mg.time -= dt; mg.spawnT -= dt;
  if (mg.spawnT < 0 && mg.toys.length < 9) { spawnToy(); mg.spawnT = 1.4; }
  for (const t of mg.toys) { t.born += dt; const s = Math.min(1, t.born * 4); t.m.scale.setScalar(s * (1 + Math.sin(t.born * 5) * 0.06)); t.m.position.y = 0.2 + Math.abs(Math.sin(t.born * 3)) * 0.08; t.m.rotation.y += dt; }
  const p = me.root.position;
  for (let i = mg.toys.length - 1; i >= 0; i--) {
    const t = mg.toys[i]; if (Math.hypot(t.m.position.x - p.x, t.m.position.z - p.z) < 0.65) {
      mg.toys.splice(i, 1); mg.score++; sfx.pop(); plusAt(t.m.position.clone().add(new THREE.Vector3(0, 0.5, 0)), '+1');
      const tb = K().toyBox, to = tb.position.clone().add(new THREE.Vector3(0, 0.6, 0));
      fly(t.m, t.m.position.clone(), to, 0.5, () => { scene.remove(t.m); sparkle(to, 8); tb.scale.set(1.1, 0.9, 1.1); setTimeout(() => tb.scale.set(1, 1, 1), 120); });
    }
  }
  const tl = Math.max(0, Math.ceil(mg.time));
  $('#mgTime').textContent = `⏱ ${tl}`; $('#mgTime').classList.toggle('warn', tl <= 10); $('#mgScore').textContent = `צעצועים: ${mg.score}`;
  if (tl <= 5 && Math.ceil(mg.time + dt) !== tl) sfx.tick();
  if (mg.time <= 0) endMini();
}

/* ---------- mini-game: negel vasser ---------- */
const SEQ = ['R', 'L', 'R', 'L', 'R', 'L'];
function startNegel() {
  mode = 'negel'; mg = { kind: 'negel', i: 0, mistakes: 0, step: 'wash', t0: performance.now() };
  const k = K(); dropCarry(); me.root.position.set(k.stand.x, 0, k.stand.z); me.heading = Math.PI / 2; me.root.rotation.y = Math.PI / 2; // face the camera so the hands show
  const cup = makeCupMesh(); me.arms[0].userData.hand.add(cup); mg.cup = cup; k.cup.visible = false;
  $('#hR').innerHTML = ICON.hand + 'יד ימין'; $('#hL').innerHTML = `<span style="transform:scaleX(-1);display:block">${ICON.hand}</span>יד שמאל`;
  $('#hdots').innerHTML = SEQ.map(() => '<i></i>').join(''); $('#hands').classList.add('on'); $('#prompt').classList.remove('on');
  $('#mg').classList.add('on'); $('#mgTime').textContent = 'נעגל וואסער'; $('#mgScore').textContent = 'ימין, שמאל — 3 פעמים';
  say(me, '', 'מודה אני לפניך! עכשיו נוטלים: יד ימין, יד שמאל — לסירוגין, שלוש פעמים', 4200);
  negelHint();
}
function makeCupMesh() { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.22, 16), T('#cdd8e6'))); for (const s of [-1, 1]) g.add(mesh(new THREE.TorusGeometry(0.05, 0.015, 6, 12), T('#cdd8e6'), s * 0.11, 0, 0, { ry: Math.PI / 2 })); g.position.set(0, -0.05, 0.12); return g; }
function negelHint() { const n = SEQ[mg.i]; $('#hR').classList.toggle('next', n === 'R'); $('#hL').classList.toggle('next', n === 'L'); }
function negelPress(h) {
  if (mode !== 'negel' || mg.step !== 'wash') return;
  const need = SEQ[mg.i];
  if (h !== need) { mg.mistakes++; sfx.boop(); toast(need === 'R' ? 'אופס — עכשיו יד ימין' : 'אופס — עכשיו יד שמאל', 1400); speak(need === 'R' ? 'יד ימין' : 'יד שמאל', voiceOn()); return; }
  me.setPose('pour', 0.6); sfx.water();
  const hand = me.arms[h === 'R' ? 0 : 1].userData.hand; const wp = new THREE.Vector3(); hand.getWorldPosition(wp); water(wp.add(new THREE.Vector3(0, 0.2, 0.1)));
  $$('#hdots i')[mg.i].classList.add('on'); mg.i++;
  if (mg.i >= SEQ.length) { mg.step = 'pour'; $('#hR').classList.remove('next'); $('#hL').classList.remove('next'); $('#mgScore').textContent = 'עכשיו — רווח: לשפוך את המים'; say(me, '', 'ידיים טהורות! עכשיו שופכים את המים', 2600); }
  else negelHint();
}
function negelPour() { sfx.water(); sfx.whoosh(); sparkle(K().basin.position.clone().add(new THREE.Vector3(0, 0.3, 0)), 16, '#7cc6ff', 1.5); mg.step = 'done'; setTimeout(() => endMini(), 900); }

function endMini(quit) {
  const g = mg; mg = null; $('#mg').classList.remove('on'); $('#hands').classList.remove('on');
  if (g && g.kind === 'toys') g.toys.forEach(t => scene.remove(t.m));
  if (g && g.kind === 'negel') { if (g.cup) g.cup.parent.remove(g.cup); K().cup.visible = true; }
  mode = 'play';
  if (quit || !g) { if (!P.done.toys) K().mess.forEach(m => m.visible = true); return; }
  let stars = 0, text = '';
  if (g.kind === 'toys') { stars = g.score >= g.goals[2] ? 3 : g.score >= g.goals[1] ? 2 : g.score >= g.goals[0] ? 1 : 0; text = `סידרת ${g.score} צעצועים!`; P.best.toys = Math.max(P.best.toys || 0, g.score); if (!stars) K().mess.forEach(m => m.visible = !P.done.toys); }
  if (g.kind === 'negel') { stars = g.mistakes === 0 ? 3 : g.mistakes <= 2 ? 2 : 1; text = g.mistakes === 0 ? 'בלי אף טעות!' : `${g.mistakes} טעויות — בפעם הבאה יותר טוב`; }
  const first = !P.done[g.kind] && stars > 0;
  results(stars ? 'כל הכבוד!' : 'כמעט!', stars, text + (stars ? '' : ` צריך לפחות ${g.goals[0]}`), () => {
    if (first) { P.done[g.kind] = true; giveStars(stars); me.setPose('cheer', 1.2); sfx.fanfare(); hud(); savePlayer(P); }
    else if (stars) toast('כבר קיבלת כוכבים על זה היום — אבל זה היה כיף!');
  });
}
function results(title, stars, text, after) {
  $('#resT').textContent = title; $('#resP').textContent = text;
  $('#resS').innerHTML = [0, 1, 2].map(() => STAR).join(''); show('res'); mode = 'dialog';
  [...$('#resS').children].forEach((s, i) => { if (i < stars) setTimeout(() => { s.classList.add('on'); sfx.star(); }, 300 + i * 350); });
  speak(title + ' ' + text, voiceOn());
  $('#resOk').onclick = () => { show(null); mode = 'play'; after && after(); };
}

/* ---------- main loop ---------- */
const v3 = new THREE.Vector3();
function update(dt) {
  // movement relative to the camera
  if (me && (mode === 'play' || mode === 'toys')) {
    let ix = 0, iz = 0;
    if (keys.ArrowUp || keys.KeyW) iz -= 1; if (keys.ArrowDown || keys.KeyS) iz += 1;
    if (keys.ArrowLeft || keys.KeyA) ix -= 1; if (keys.ArrowRight || keys.KeyD) ix += 1;
    const len = Math.hypot(ix, iz);
    if (len) {
      ix /= len; iz /= len; const cs = Math.cos(yaw), sn = Math.sin(yaw);
      const dx = ix * cs + iz * sn, dz = -ix * sn + iz * cs, sp = mode === 'toys' ? 3.8 : 3.3;
      const p = me.root.position; p.x += dx * sp * dt; p.z += dz * sp * dt; collide(W.obstacles, p, 0.3);
      me.heading = Math.atan2(dx, dz); me.speed = Math.min(3, me.speed + dt * 12);
      me._step = (me._step || 0) + dt; if (me._step > 0.32) { me._step = 0; sfx.step(); }
    } else me.speed = Math.max(0, me.speed - dt * 14);
  } else if (me) me.speed = 0;
  // smooth turning
  for (const c of [me, ima, abba, meir, baby]) { if (!c) continue; let d = c.heading - c.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); c.root.rotation.y += d * Math.min(1, dt * 10); c.update(dt); }
  // NPC life: look at the player when near, wave sometimes
  if (me) for (const n of npcs) { if (n.fixed || n.room !== curRoom) continue; const d = n.c.root.position.distanceTo(me.root.position); if (d < 3.2) { const t = new THREE.Vector3().subVectors(me.root.position, n.c.root.position); n.c.heading = Math.atan2(t.x, t.z); if (!n.waved) { n.waved = true; n.c.setPose('wave', 1.2); } } else if (d > 5) n.waved = false; }
  abba.carry = true; // holding his book
  // camera
  if (me) {
    const tgt = mode === 'negel' ? me.root.position.clone().add(new THREE.Vector3(0, 0.6, 0)) : me.root.position.clone().add(new THREE.Vector3(0, 0.9, 0));
    if (mode !== 'negel' && curRoom) { const r = W.rooms.find(q => q.id === curRoom); if (r.x1 - r.x0 < 10) tgt.x += ((r.x0 + r.x1) / 2 - tgt.x) * 0.45; if (r.z1 - r.z0 < 10) tgt.z += ((r.z0 + r.z1) / 2 - tgt.z) * 0.45; } // keep the room framed
    camTarget.lerp(tgt, Math.min(1, dt * 6));
    const dd = mode === 'negel' ? 4.0 : dist, pp = mode === 'negel' ? 0.5 : pitch, yy = mode === 'negel' ? Math.PI / 2 : yaw;
    camera.position.set(camTarget.x + Math.sin(yy) * Math.cos(pp) * dd, camTarget.y + Math.sin(pp) * dd, camTarget.z + Math.cos(yy) * Math.cos(pp) * dd);
    camera.lookAt(camTarget);
  } else { const t = performance.now() / 12000; camera.position.set(-0.5 + Math.sin(t) * 21, 19, -1.5 + Math.cos(t) * 21); camera.lookAt(-0.5, 0, -1.5); }
  if (camOverride) { camera.position.set(...camOverride[0]); camera.lookAt(...camOverride[1]); }
  W.update(dt, camera.position);
  // nearest interactive spot
  if (me && mode === 'play') {
    const p = me.root.position; let best = null, bd = 9;
    const myG = P.kind === 'girl' ? 'girl' : 'boy';
    for (const s of W.spots) { if (s.room && !(Array.isArray(s.room) ? s.room.includes(curRoom) : s.room === curRoom)) continue; if (s.gender && s.gender !== myG) continue; const d = Math.hypot(s.x - p.x, s.z - p.z); if (d < s.r && d < bd) { best = s; bd = d; } }
    nearSpot = best; const pr = $('#prompt');
    if (best) { let label = best.label; if (best.id === 'baby' && carry !== 'bottle') label = P.done.bottle ? 'להסתכל על שמוליק' : 'מה שמוליק רוצה?'; if (best.id === 'meir' && carry === 'shoes') label = 'לתת למאיר את הנעליים'; $('#promptT').textContent = label; pr.classList.add('on'); } else pr.classList.remove('on');
  }
  if (me && mode !== 'menu') { const room = roomAt(W.rooms, me.root.position.x, me.root.position.z); if (room && room.id !== curRoom) enterRoom(room.id); }
  if (mode === 'toys' && mg) updateToys(dt);
  // flying objects
  for (let i = flying.length - 1; i >= 0; i--) { const f = flying[i]; f.t += dt; const k = Math.min(1, f.t / f.dur); f.obj.position.lerpVectors(f.from, f.to, k); f.obj.position.y += Math.sin(k * Math.PI) * 1.0; f.obj.rotation.x += dt * 8; if (k >= 1) { flying.splice(i, 1); f.done && f.done(); } }
  // particles
  for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.t += dt; q.s.position.addScaledVector(q.v, dt); q.v.y -= (q.g ? 6 : 4) * dt; q.s.material.opacity = Math.max(0, 1 - q.t / q.life); if (q.t > q.life) { scene.remove(q.s); q.s.material.dispose(); parts.splice(i, 1); } }
  // bubbles follow their speaker
  for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.t -= dt; if (b.c.root.visible) { const head = b.c.root.position.clone(); head.y += (b.c.height || 2) + 0.4 - (b.c.sit ? 0.4 : 0); const v = head.project(camera); b.el.style.left = (v.x * 0.5 + 0.5) * innerWidth + 'px'; b.el.style.top = (-v.y * 0.5 + 0.5) * innerHeight + 'px'; } else { b.el.style.left = '50%'; b.el.style.top = '22%'; } if (b.t < 0) { b.el.remove(); bubbles.splice(i, 1); } }
  // the toy box breathes a little, the mezuzot glint
  sun.position.set(camTarget.x + 6, 14, camTarget.z + 9); sun.target.position.copy(camTarget); sun.target.updateMatrixWorld();
}
function loop() { const dt = Math.min(0.05, clock.getDelta()); update(dt); fx.render(scene, camera); requestAnimationFrame(loop); }

/* ---------- boot ---------- */
sound.on = lsGet('game-sound') !== '0'; sound.music = lsGet('game-music') !== '0';
(async () => {
  await Promise.all([loadPlayers(), loadMivtza()]);
  $('#loading').remove(); show('title'); loop();
})();
window.__G = { set cam(v) { camOverride = v; }, get room() { return curRoom; }, enterRoom, npcs, get P() { return P; }, get mode() { return mode; }, keys, interact, startToys, startNegel, negelPress, negelPour, W, get me() { return me; }, startGame, showPlayers, completeMission, get mg() { return mg; }, endMini };
