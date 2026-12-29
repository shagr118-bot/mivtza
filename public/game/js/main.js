import * as THREE from 'three';
import { makeFx, makeSky, makeEnv } from './fx.js';
import * as CT from './city.js';
import { bake } from './bake.js';
import { makeBook } from './book.js';
import './book_more.js';
import { makeMissions } from './quests.js';
import { Char, T, mesh, rbox, OUTFITS, outfitOf, mat, COATS } from './chars.js';
import { STORIES } from './stories.js';
import * as GM from './games.js';
import { CATS, CATALOG, item, defaultRoom, FREE, applyRoom, animateRoom, cardArt } from './decor.js';
import { buildWorld, collide, roomAt, DOORS } from './world.js';
import { STOPS, STOP_NAME, onRoad } from './traffic.js';
import { dressWorld } from './dress.js';
import { sfx, sound, setMusic, setTheme, speak, hasVoice, setAmbience, naturalVoice, setTTS, ttsReady } from './audio.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- icons ---------- */
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2 6.1 20.4l1.3-6.5L2.5 9.3l6.6-.8z" fill="#ffd56b" stroke="#c98914" stroke-width="1.2"/></svg>';
const ICON = {
  water: '<svg viewBox="0 0 24 24"><rect x="10" y="2" width="4" height="14" rx="2" fill="#7cc6ff"/><rect x="9" y="14" width="6" height="8" rx="2" fill="#2f5a9e"/><path d="M10 3h4v4h-4z" fill="#fff"/></svg>',
  meal: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="7.5" fill="#fff" stroke="#2f5a9e" stroke-width="1.6"/><circle cx="12" cy="13" r="4" fill="#f0b941"/><path d="M3 4v6M5 4v6M3 7h2M4 10v10M20 4c-2 1-2 5 0 6v10" stroke="#2f5a9e" stroke-width="1.4" fill="none"/></svg>',
  moon: '<svg viewBox="0 0 24 24"><path d="M15 3a9 9 0 100 18 7 7 0 010-18z" fill="#f0b941"/><circle cx="18" cy="6" r="1" fill="#2f5a9e"/><circle cx="20" cy="11" r=".8" fill="#2f5a9e"/></svg>',
  cart: '<svg viewBox="0 0 24 24"><path d="M3 4h3l2 10h10l2-7H7" fill="none" stroke="#2f5a9e" stroke-width="2"/><circle cx="9" cy="19" r="1.8" fill="#e05a4f"/><circle cx="17" cy="19" r="1.8" fill="#e05a4f"/></svg>',
  school: '<svg viewBox="0 0 24 24"><path d="M3 6l9-3 9 3-9 3z" fill="#2f5a9e"/><path d="M6 8v6c0 2 3 3.5 6 3.5s6-1.5 6-3.5V8l-6 2z" fill="#4a7fc8"/><rect x="19.2" y="6" width="1.3" height="7" fill="#f0b941"/></svg>',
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
const MISSIONS = [
  { id: 'mezuzah', title: 'לנשק 3 מזוזות', icon: 'mezuzah', target: 3, stars: 3 },
  { id: 'tzedakah', title: 'צדקה מהכסף שלי', icon: 'coin', target: 1, stars: 2 },
  { id: 'toys', title: 'לסדר את החדר', icon: 'toy', game: true },
  { id: 'negel', title: 'נעגל וואסער', icon: 'cup', game: true },
  { id: 'bottle', title: 'בקבוק לשמוליק', icon: 'bottle', target: 1, stars: 3, req: true },
  { id: 'shoes', title: 'נעליים למאיר', icon: 'shoe', target: 1, stars: 3, req: true },
  { id: 'school', title: 'שיעור בבית הספר', icon: 'school', target: 1, stars: 3 },
  { id: 'shop', title: 'קניות במכולת', icon: 'cart', target: 1, stars: 3, req: true },
  { id: 'plant', title: 'להשקות את העציץ בסלון', icon: 'bottle', target: 1, stars: 2, req: true },
  { id: 'laundry', title: 'סל כביסה לאמא', icon: 'toy', target: 1, stars: 2, req: true },
  { id: 'trash', title: 'להוציא את הזבל לפח', icon: 'cart', target: 1, stars: 2, req: true },
  { id: 'table', title: 'לערוך את השולחן', icon: 'meal', target: 1, stars: 2, req: true },
  { id: 'siddur', title: 'הסידור של אבא', icon: 'school', target: 1, stars: 2, req: true },
  { id: 'water', title: 'כוס מים לאבא', icon: 'cup', target: 1, stars: 2, req: true },
  { id: 'toy', title: 'המכונית של מאיר שאבדה', icon: 'toy', target: 1, stars: 3, req: true },
  { id: 'mail', title: 'מכתבים מהתיבה לאמא', icon: 'mezuzah', target: 1, stars: 2, req: true },
  { id: 'sibbook', title: 'ספר בשביל אח/ות', icon: 'school', target: 1, stars: 2, req: true },
  { id: 'brush', title: 'לצחצח שיניים ולהתארגן', icon: 'water', target: 1, stars: 2 },
  { id: 'dinner', title: 'ארוחת ערב עם המשפחה', icon: 'meal', target: 1, stars: 2 },
  { id: 'sleep', title: 'קריאת שמע ולישון', icon: 'moon', target: 1, stars: 2 },
];
const COIN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#ffd56b" stroke="#c98914" stroke-width="1.6"/><circle cx="12" cy="12" r="5.8" fill="none" stroke="#e0a42a" stroke-width="1.3"/></svg>';
const CUPSVG = c => `<svg viewBox="0 0 24 24"><path d="M7 3h10v5a5 5 0 01-10 0z" fill="${c}" stroke="#8a5a0e" stroke-width="1"/><path d="M7 5H4v2a3 3 0 003 3M17 5h3v2a3 3 0 01-3 3" fill="none" stroke="${c}" stroke-width="1.8"/><rect x="11" y="12.5" width="2" height="4" fill="${c}"/><rect x="7.5" y="16.5" width="9" height="3.5" rx="1" fill="#6b4630"/></svg>`;
const ALLOWANCE = 10; // daily pocket money from Abba
// trophies in the personal cabinet (one per shelf slot)
const ACH = [
  { id: 's10', name: '10 כוכבים', icon: 'cupB', n: p => p.stars || 0, need: 10 },
  { id: 's50', name: '50 כוכבים', icon: 'cupS', n: p => p.stars || 0, need: 50 },
  { id: 's150', name: '150 כוכבים', icon: 'cupG', n: p => p.stars || 0, need: 150 },
  { id: 'tz10', name: '10 מטבעות לצדקה', icon: 'pushka', n: p => p.total.given, need: 10 },
  { id: 'tz50', name: '50 מטבעות לצדקה', icon: 'pushkaG', n: p => p.total.given, need: 50 },
  { id: 'mz30', name: '30 נשיקות למזוזה', icon: 'mezuzah', n: p => p.total.kisses, need: 30 },
  { id: 'td5', name: 'סידרתי את החדר 5 פעמים', icon: 'box', n: p => p.total.tidy, need: 5 },
  { id: 'ng7', name: 'נעגל וואסער 7 פעמים', icon: 'negel', n: p => p.total.negel, need: 7 },
  { id: 'all3', name: '3 ימים — כל המשימות', icon: 'star', n: p => p.total.alldays, need: 3 },
];
const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const lsGet = k => { try { return localStorage.getItem(k) } catch (e) { return null } }, lsSet = (k, v) => { try { localStorage.setItem(k, v) } catch (e) { } };
const url = new URL(location.href);
// ?k= our own family; ?g= an invitation for cousins (with &f= the private number of one family, for its other computers)
{ const g = url.searchParams.get('g'), f = url.searchParams.get('f'); if (g) lsSet('mivtza-guest-key', g); if (g && /^[a-z0-9]{12,32}$/.test(f || '')) lsSet('mivtza-fam', f); }
const ownKey = url.searchParams.get('k') || (url.searchParams.get('g') ? '' : lsGet('mivtza-family-key')) || '', guest = !ownKey && !!(url.searchParams.get('g') || lsGet('mivtza-guest-key'));
let famKey = ownKey || (guest ? url.searchParams.get('g') || lsGet('mivtza-guest-key') : '');
if (url.searchParams.get('k')) lsSet('mivtza-family-key', famKey);
const famSecret = guest ? lsGet('mivtza-fam') || [...crypto.getRandomValues(new Uint8Array(20))].map(x => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join('') : ''; if (guest) lsSet('mivtza-fam', famSecret);
const LOCAL = guest ? 'game-players-guest' : 'game-players-local';
let online = !!famKey; setTTS(famKey, famSecret);
// tell the server about problems (and a few game moments), so they can be looked at later
let reports = 0;
function report(kind, msg, where = '') { if (!online || reports++ > 25) return; try { fetch('/api/log', { method: 'POST', headers: { 'content-type': 'application/json', 'x-family-key': famKey, 'x-fam': famSecret }, body: JSON.stringify({ kind, msg, where, who: (typeof P !== 'undefined' && P && P.name) || '' }), keepalive: true }); } catch (e) { } }
addEventListener('error', e => report('error', e.message, `${(e.filename || '').split('/').pop()}:${e.lineno}:${e.colno} ${(e.error && e.error.stack || '').slice(0, 400)}`));
addEventListener('unhandledrejection', e => report('promise', String(e.reason && e.reason.message || e.reason), String(e.reason && e.reason.stack || '').slice(0, 400)));
async function api(path, body) {
  const r = await fetch(path, { method: body ? 'POST' : 'GET', cache: 'no-store', headers: { 'content-type': 'application/json', 'x-family-key': famKey, 'x-fam': famSecret }, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(r.status); return r.json();
}
let players = [];
/* our own children, and the cousins: everybody plays in the same world */
let fams = {}, seen = {}, ME = 'home', skew = 0;
const famOf = p => p.fam || 'home', isMine = p => famOf(p) === ME, famName = p => (fams[famOf(p)] || {}).name || '', famPlace = p => (fams[famOf(p)] || {}).place || '';
const famLine = p => [famName(p) && 'משפחת ' + famName(p), famPlace(p)].filter(Boolean).join(' · '), fullName = p => isMine(p) || !famName(p) ? p.name : `${p.name} ${famName(p)}`;
const isLive = p => Date.now() + skew - (seen[p.id] || 0) < 150000;
const ago = p => { if (isLive(p)) return p.kind === 'girl' ? 'משחקת עכשיו!' : 'משחק עכשיו!'; const t = seen[p.id] || p.updated || 0, d = (Date.now() + skew - t) / 86400000, g = p.kind === 'girl' ? 'שיחקה' : 'שיחק'; return !t ? '' : d < 0.04 ? `${g} לפני רגע` : d < 0.6 ? `${g} היום` : d < 2 ? `${g} אתמול` : d < 14 ? `${g} לפני ${Math.round(d)} ימים` : ''; };
function takeAll(j) { const keep = new Map(players.filter(p => (p === P && mode !== 'menu') || saveT[p.id]).map(p => [p.id, p])); ME = j.me || 'home'; fams = j.fams || {}; seen = j.seen || {}; skew = (j.now || Date.now()) - Date.now(); const was = new Map(players.map(p => [p.id, p])); players = (j.players || []).map(p => { const o = was.get(p.id); return keep.get(p.id) || (o && (p.fam || 'home') === ME && (o.updated || 0) > (p.updated || 0) ? o : p); }); for (const p of keep.values()) if (!players.includes(p)) players.push(p); lsSet(LOCAL, JSON.stringify(players)); }
async function loadPlayers() {
  if (online) { try { takeAll(await api('/api/game')); return; } catch (e) { online = false; } }
  try { players = JSON.parse(lsGet(LOCAL) || '[]'); } catch (e) { players = []; }
}
// every minute: tell the others we are here, and hear who else is playing now and what they achieved
async function hello() {
  if (!online || document.hidden || !P && mode !== 'menu') return; const playing = P && mode !== 'menu', old = new Map(players.map(p => [p.id, { live: isLive(p), best: p.best || {} }])), top = playing ? Object.fromEntries(Object.keys(GAMES).map(id => [id, (familyBest(id) || { v: 0 }).v])) : {};
  try { takeAll(await api('/api/game', playing ? { op: 'ping', id: P.id } : undefined)); } catch (e) { return; }
  if (!playing) { if ($('#players').classList.contains('on') && !document.querySelector('[data-sure]')) drawPlayers(); return; }
  if (P && mode !== 'menu') { meetCousins(); const news = []; for (const p of players) { if (p.id === P.id) continue; const o = old.get(p.id), g = p.kind === 'girl'; if (isMine(p)) continue; if (!o) news.push(`🎉 ${fullName(p)} ${g ? 'הצטרפה' : 'הצטרף'} למשחק!`); else if (isLive(p) && !o.live) news.push(`🟢 ${fullName(p)} ${g ? 'משחקת' : 'משחק'} עכשיו!`); for (const [id, v] of Object.entries(p.best || {})) if (GAMES[id] && gameOk(id) && top[id] && v > top[id] && v > ((o || {}).best || {})[id]) news.push(`🏆 ${fullName(p)} ${g ? 'שברה' : 'שבר'} את השיא ב${GAMES[id].name}: ${v}!`); }
    news.slice(0, 3).forEach((t, i) => setTimeout(() => { if (P && mode === 'play' && !cine) { toast(t, 4200); sfx.pop(); } }, 400 + i * 4600)); }
}
setInterval(hello, 60000);
const saveT = {}; // each child is saved on its own, so changing players quickly loses nothing
function savePlayer(p) {
  p.updated = Date.now(); if (p === P && mode !== 'menu') p.gm = Math.round(gm); const i = players.findIndex(x => x.id === p.id); if (i < 0) players.push(p); else players[i] = p;
  lsSet(LOCAL, JSON.stringify(players)); clearTimeout(saveT[p.id]);
  saveT[p.id] = setTimeout(() => { delete saveT[p.id]; if (online) api('/api/game', { op: 'save', player: p }).catch(() => { }); }, 700);
}
// levels: stars are experience; every level opens new things to buy for your room
const LV_NEED = L => 5 * (L - 1) * (L + 2) / 2; // 0, 10, 25, 45, 70, 100 ...
const levelOf = xp => { let L = 1; while (L < 30 && xp >= LV_NEED(L + 1)) L++; return L; };
const LV_TITLES = [['מתחיל', 'מתחילה'], ['עוזר קטן', 'עוזרת קטנה'], ['עוזר גדול', 'עוזרת גדולה'], ['זריז', 'זריזה'], ['חרוץ', 'חרוצה'], ['שמח', 'שמחה'], ['אלוף הבית', 'אלופת הבית'], ['כוכב', 'כוכבת'], ['כוכב זוהר', 'כוכבת זוהרת'], ['גיבור', 'גיבורה'], ['מנהיג', 'מנהיגה'], ['אלוף האלופים', 'אלופת האלופות']];
const lvTitle = p => LV_TITLES[Math.min(levelOf(p.stars || 0), LV_TITLES.length) - 1][p.kind === 'girl' ? 1 : 0];
const rankName = p => `רמה ${levelOf(p.stars || 0)} · ${lvTitle(p)}`;

/* ---------- three.js setup ---------- */
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.84;
const scene = new THREE.Scene(); scene.environment = makeEnv(renderer); scene.environmentIntensity = 0.6; const sky = makeSky(scene);
const hemi = new THREE.HemisphereLight('#e4ecff', '#b89470', 0.5); scene.add(hemi); scene.fog = new THREE.Fog('#dfe8f0', 30, 120);
const sun = new THREE.DirectionalLight('#ffe4c0', 2.6); sun.position.set(8, 13, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 70 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun, sun.target);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
/* picture quality: 3 = everything, 2 = lighter, 1 = plain. On 'auto' it goes down by itself when the computer is slow. */
const fx = makeFx(renderer, scene, camera); let gfx = lsGet('game-gfx') || 'auto', gT = 0, gN = 0, gWait = 4;
function setQuality(l) { fx.setLevel(l); renderer.setPixelRatio(Math.min(devicePixelRatio, [1, 1, 1.25, 1.6][l])); const m = l >= 2 ? 2048 : 1024; if (sun.shadow.mapSize.x !== m) { sun.shadow.mapSize.set(m, m); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } resize(); }
const gfxStart = () => { const q = +new URLSearchParams(location.search).get('q'); if (q) { gfx = 'q' + q; return q; } if (gfx === 'high') return 3; if (gfx === 'low') return 1; const kept = +lsGet('game-gfx-auto'); return kept || (matchMedia('(pointer: coarse)').matches ? 2 : 3); };
setQuality(gfxStart());
function gfxTick(raw) { if (gfx !== 'auto' || window.__fast || document.hidden || raw > 0.4) return; if (gWait > 0) { gWait -= raw; return; } gT += raw; gN++; if (gT > 4) { const fps = gN / gT; if (fps < 27 && fx.level > 1) { setQuality(fx.level - 1); lsSet('game-gfx-auto', String(fx.level)); report('event', 'gfx', `level ${fx.level} after ${fps.toFixed(0)} fps`); gWait = 3; } gT = gN = 0; } }
const gfxB = $('#gfxBtn'); gfxB.onclick = () => { const L = ['auto', 'high', 'low']; gfx = L[(L.indexOf(gfx) + 1) % 3]; lsSet('game-gfx', gfx); lsSet('game-gfx-auto', ''); gWait = 3; setQuality(gfxStart()); gfxB.textContent = GFX[gfx]; };
const GFX = { auto: '🖼️ תמונה: אוטומטי', high: '🖼️ תמונה: הכי יפה', low: '🖼️ תמונה: הכי מהיר' }; gfxB.textContent = GFX[gfx] || GFX.auto;

const W = buildWorld(scene);

// NPCs
const ima = new Char('ima'); ima.root.position.set(5.55, 0, -1.75); ima.heading = Math.PI; ima.root.rotation.y = Math.PI; scene.add(ima.root); // at the stove
const abba = new Char('abba'); abba.root.position.set(-4.65, 0, -1.6); abba.heading = 0; abba.sit = true; abba.sitDrop = 0.36; scene.add(abba.root); // in his armchair
const meir = new Char('meir'); meir.root.position.set(-7.4, 0, 2.4); meir.heading = 0.5; scene.add(meir.root); // playing on the rug
const baby = new Char('baby'); baby.root.position.copy(W.deco.cribPos); baby.heading = 0; scene.add(baby.root); // in the crib
const book = rbox(0.34, 0.44, 0.08, '#1f3f78', 0, 0, 0); abba.arms[1].userData.hand.add(book); book.position.set(-0.12, 0, 0.1);
dressWorld(W).then(() => { window.__dressed = true; if (P) applyRoom(K().custom, P.room); }).catch(e => { console.warn('models', e); window.__dressed = true; });
const npcs = [{ c: ima, name: 'אמא', room: 'kitchen', present: false }, { c: meir, name: 'מאיר', room: 'living' }, { c: abba, name: 'אבא', room: 'living', fixed: true, present: false }, { c: baby, name: 'שמוליק', room: 'parents', fixed: true }];
const NPC = { ima: npcs[0], abba: npcs[2] };
// teachers: the Rebbe in the Talmud Torah, the teacher in the girls' school
const rebbe = new Char('abba', { pal: { '#22252d': '#2b2f3a', '#5a3a28': '#9a9894' } }), morah = new Char('ima', { apron: false, pal: { '#a8559b': '#2f7a8a', '#8a3f80': '#245f6b', '#8fb8de': '#f3e7cf', '#34507a': '#4a4f5a' } });
for (const [c, k] of [[rebbe, 'boy'], [morah, 'girl']]) { const [x, z] = W.deco.school[k].teacherAt; c.root.position.set(x, 0, z); c.heading = 0; scene.add(c.root); npcs.push({ c, name: k === 'boy' ? 'הרבי' : 'המורה', room: W.deco.school[k].room }); W.obstacles.push({ x0: x - 0.3, z0: z - 0.3, x1: x + 0.3, z1: z + 0.3 }); }
const grocer = new Char('abba', { pal: { '#22252d': '#2f7f5c', '#2f333d': '#276b4d', '#5a3a28': '#3a2a20' } }); { const [x, z] = W.deco.shopkeeperAt; grocer.root.position.set(x, 0, z); grocer.heading = Math.PI; grocer.root.rotation.y = Math.PI; scene.add(grocer.root); npcs.push({ c: grocer, name: 'המוכר', room: 'grocery' }); }
const librarian = new Char('ima', { apron: false, pal: { '#a8559b': '#38a070', '#8a3f80': '#2c8a5c', '#8fb8de': '#fbf3df', '#34507a': '#5a3a28' } }); { const [x, z] = W.deco.librarianAt; librarian.root.position.set(x, 0, z); librarian.heading = Math.PI; librarian.root.rotation.y = Math.PI; scene.add(librarian.root); npcs.push({ c: librarian, name: 'הספרנית', room: 'library' }); }
// classmates: boys in the Talmud Torah, girls in the girls' school
const classmates = [];
for (const [k, room] of [['boy', 'cheder'], ['girl', 'gschool']]) {
  const r = W.rooms.find(q => q.id === room), cx = (r.x0 + r.x1) / 2, outfits = OUTFITS[k].filter(o => !o.uniform);
  [[cx - 2.9 - 0.35, 33.6], [cx - 2.9 + 0.35, 33.6], [cx + 0.35, 33.6], [cx + 2.9 - 0.35, 33.6], [cx - 2.9 + 0.35, 35.4], [cx - 0.35, 35.4], [cx + 2.9 - 0.35, 35.4], [cx + 2.9 + 0.35, 35.4]].forEach(([x, z], i) => {
    const c = new Char(k, { outfit: outfits[i % outfits.length].id }); c.root.position.set(x, 0, z + 0.55); c.heading = Math.PI; c.root.rotation.y = Math.PI; c.sit = true; c.sitDrop = 0.07; c.root.scale.setScalar(0.92 + (i % 3) * 0.04);
    scene.add(c.root); npcs.push({ c, name: '', room, fixed: true }); classmates.push({ c, room, t: Math.random() * 6 });
  });
}
// people walking in the street, and smoke from our chimney
let shopK = 0; const walkers = [], smoke = [];
{ const W1 = [[-24, 11.4], [12, 11.4]], W2 = [[24, 42.2], [101, 42.2]], W3 = [[17, 51.4], [100, 51.4]], W4 = [[-24, 18.7], [12, 18.7]];
  for (const [k, o, L, at, v, coat] of [['abba', { pal: { '#5a3a28': '#7a4a2c', '#22252d': '#2b3140' } }, W2, 0.2, 1.25], ['ima', { apron: false, pal: { '#a8559b': '#3f6aa0', '#8a3f80': '#2f5080', '#34507a': '#3a3f4a' } }, W2, 0.5, 1.1, '#6b4a5a'], ['boy', { outfit: 'check' }, W2, 0.78, 1.7, '#3f6b4a'], ['abba', { pal: { '#5a3a28': '#b8b4ae' } }, W1, 0.75, 0.95], ['girl', { outfit: 'school' }, W3, 0.4, 1.5, '#2f4d7a'], ['ima', { apron: false, pal: { '#a8559b': '#8a4a3a', '#8a3f80': '#6b362a', '#34507a': '#4a3a34' } }, W4, 0.4, 1.05, '#3f5f5a']]) {
    const c = new Char(k, o); if (coat) c.setCoat(true, coat); c.root.visible = false; scene.add(c.root); walkers.push({ c, L, d: at * Math.abs(L[1][0] - L[0][0]), v, dir: walkers.length % 2 ? 1 : -1, wait: 0 }); }
  const sm = new THREE.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })(), transparent: true, depthWrite: false, color: '#e6e8ec' });
  for (let k = 0; k < 9; k++) { const s = new THREE.Sprite(sm.clone()); s.userData.t = k / 9; scene.add(s); smoke.push(s); } }
function walkTick(dt) {
  const out = curRoom === 'street' || !me, p = me ? me.root.position : camTarget;
  for (const w of walkers) { const [[x0, z], [x1]] = w.L, len = x1 - x0, c = w.c, near = me && Math.hypot(c.root.position.x - p.x, z - p.z) < 1.3; if (near && !w.near) { c.setPose('wave', 1.3); w.wait = 1.4; } w.near = near; w.wait -= dt;
    if (w.wait > 0) c.speed = 0; else { w.d += w.v * w.dir * dt; // eslint-disable-line
      c.speed = w.v; if (w.d < 0 || w.d > len) { w.dir *= -1; w.d = Math.max(0, Math.min(len, w.d)); } } c.root.position.set(x0 + w.d, 0, z + Math.sin(w.d * 0.4) * 0.25);
    const want = w.wait > 0 && p ? Math.atan2(p.x - c.root.position.x, p.z - z) : w.dir > 0 ? Math.PI / 2 : -Math.PI / 2; let d = want - c.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); c.root.rotation.y += d * Math.min(1, dt * 6);
    c.root.visible = !!p && out && Math.abs(c.root.position.x - p.x) < 26 && Math.abs(z - p.z) < 30; if (c.root.visible) c.update(dt); }
  const ch = W.deco.chimney; for (const s of smoke) { s.visible = out && !!p && p.z < 34 && p.x < 40; if (!s.visible) continue; const t = s.userData.t = (s.userData.t + dt * 0.13) % 1; s.position.set(ch[0] + t * 2.2 + Math.sin(t * 9) * 0.15, ch[1] + t * 4, ch[2] - t); s.scale.setScalar(0.5 + t * 2.1); s.material.opacity = Math.sin(Math.min(1, t * 5) * Math.PI / 2) * (1 - t) * 0.55; }
}
function classTick(dt) { for (const m of classmates) { if (m.room !== curRoom) continue; m.t -= dt; m.c.update(dt); if (m.t < 0) { m.t = 3 + Math.random() * 7; const r = Math.random(); if (r < 0.3) m.c.setPose('wave', 1.2); else if (r < 0.6) { m.c.heading = Math.PI + (Math.random() - 0.5) * 1.2; setTimeout(() => m.c.heading = Math.PI, 1500); } else m.c.bounce(); } let d = m.c.heading - m.c.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); m.c.root.rotation.y += d * Math.min(1, dt * 6); } }
const teacher = () => P.kind === 'girl' ? morah : rebbe, tName = () => P.kind === 'girl' ? 'המורה' : 'הרבי';
const imaSpot = { id: 'ima', x: 5.55, z: -0.95, r: 1.3, label: 'לדבר עם אמא', room: 'kitchen', npc: 'ima' };
W.spots.push(imaSpot, { id: 'meir', x: -7.4, z: 3.3, r: 1.1, label: 'לדבר עם מאיר', room: 'living' }, { id: 'abba', x: -4.65, z: -0.55, r: 1.2, label: 'לדבר עם אבא', room: 'living', npc: 'abba' });
const ERR = { // Ima's errands: take something here, bring it there
  plant: { get: 'לקחת את המזלף', give: 'להשקות את העציץ', item: () => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.22, 16), T('#38b07a'))); g.add(mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.26, 8), T('#38b07a'), 0.16, 0.06, 0, { rz: -0.9 })); g.add(mesh(new THREE.TorusGeometry(0.08, 0.018, 6, 14, Math.PI), T('#2f8a5a'), -0.04, 0.12, 0)); return g; } },
  laundry: { by: 'ima', get: 'לקחת את סל הכביסה', give: 'לתת לאמא את סל הכביסה', item: () => { const g = new THREE.Group(); g.add(rbox(0.46, 0.24, 0.32, '#e9dcc6')); for (const [x, c] of [[-0.12, '#9fd0f5'], [0.05, '#f3d9e8'], [0.15, '#ffffff']]) g.add(mesh(new THREE.SphereGeometry(0.1, 10, 8), T(c), x, 0.13, 0)); return g; } },
  trash: { get: 'לקחת את שקית הזבל', give: 'לזרוק לפח הגדול', item: () => { const g = new THREE.Group(); g.add(mesh(new THREE.SphereGeometry(0.17, 14, 10), T('#2b3240'), 0, 0, 0, { s: [1, 1.15, 1] })); g.add(mesh(new THREE.ConeGeometry(0.06, 0.12, 8), T('#2b3240'), 0, 0.22, 0)); return g; } },
  siddur: { by: 'abba', get: 'לקחת את הסידור של אבא', give: 'לתת לאבא את הסידור', item: () => { const g = new THREE.Group(); g.add(rbox(0.22, 0.05, 0.3, '#2b3240')); g.add(rbox(0.2, 0.04, 0.28, '#f0b941', 0, 0.02, 0)); return g; } },
  water: { by: 'abba', get: 'למזוג כוס מים', give: 'לתת לאבא את הכוס', item: () => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.14, 12), new THREE.MeshStandardMaterial({ roughness: 0.1, color: '#bfe3ff', transparent: true, opacity: 0.8 }))); return g; } },
  toy: { by: 'meir', get: 'מצאת את המכונית של מאיר! לקחת', give: 'להחזיר למאיר את המכונית', item: () => { const g = new THREE.Group(); g.add(rbox(0.3, 0.1, 0.16, '#e05a4f')); g.add(rbox(0.16, 0.08, 0.14, '#bfe3ff', -0.03, 0.08, 0)); for (const x of [-0.1, 0.1]) for (const z of [-0.08, 0.08]) g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 10), T('#22252d'), x, -0.05, z, { rx: Math.PI / 2 })); return g; } },
  mail: { by: 'ima', get: 'להוציא את המכתבים מהתיבה', give: 'לתת לאמא את המכתבים', item: () => { const g = new THREE.Group(); for (let k = 0; k < 3; k++) g.add(rbox(0.26, 0.015, 0.16, ['#ffffff', '#fff1c9', '#dff1ff'][k], k * 0.02, k * 0.02, k * 0.015)); return g; } },
  sibbook: { by: 'sib', get: 'לקחת את הספר מהמדף', give: 'לתת את הספר', item: () => { const g = new THREE.Group(); g.add(rbox(0.24, 0.05, 0.32, '#4a7fc8')); g.add(rbox(0.22, 0.04, 0.3, '#fff6e0', 0, 0.02, 0)); return g; } },
  table: { get: 'לקחת צלחות', give: 'לערוך את השולחן', item: () => { const g = new THREE.Group(); for (let k = 0; k < 5; k++) g.add(mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.025, 20), T('#ffffff'), 0, k * 0.03, 0)); return g; } },
};
W.spots.push({ id: 'skate', kind: 'game', game: 'skate', x: -3, z: 23.6, r: 1.2, label: '⛸️ החלקה על האגם הקפוא — משחק', room: 'street' });
W.spots.push({ id: 'challah', kind: 'game', game: 'challah', x: 6.0, z: 2.2, r: 0.9, label: '🍞 אופים חלות — משחק', room: 'kitchen' }, { id: 'words', kind: 'game', game: 'words', x: 92.5, z: 33, r: 1.1, label: '🔎 תפזורת מילים — משחק', room: 'library' }, { id: 'cashier', kind: 'game', game: 'cashier', x: 75, z: 34.5, r: 1.1, label: '🧮 לעבוד כקופאי — משחק', room: 'grocery' });
const ERRSPOT = { siddur: [[-11.2, -0.8, 'living'], [0, 0, 'living']], water: [[9.2, -2.2, 'kitchen'], [0, 0, 'living']], toy: [[-10.5, -6.6, 'boys'], [0, 0, 'living']], mail: [[2.7, 10.5, 'street'], [0, 0, 'kitchen']], sibbook: [[-2.25, -9.6, 'girls'], [0, 0, 'living']], plant: [[5.2, 3.9, 'kitchen'], [-4.4, 3.2, 'living']], laundry: [[9.8, -6.2, 'bath'], [5.6, -10.0, 'parents']], trash: [[9.9, 1.0, 'kitchen'], [-3.0, 11.3, 'street']], table: [[8.0, -1.9, 'kitchen'], [1.6, 2.75, 'dining']] };
const errProps = {};
for (const [e, [[gx, gz, gr], [dx, dz, dr]]] of Object.entries(ERRSPOT)) {
  W.spots.push({ id: e + '_get', kind: 'errget', err: e, x: gx, z: gz, r: 0.8, label: ERR[e].get, room: gr, req: e }, { id: e + '_give', kind: 'errgive', err: e, x: dx, z: dz, r: 0.9, label: ERR[e].give, room: dr, req: e, need: e });
  const pr = ERR[e].item(); pr.position.set(gx + (e === 'table' ? 0 : 0.35), e === 'table' ? 0.92 : 0.15, gz - (e === 'table' ? 0.55 : 0.2)); pr.visible = false; scene.add(pr); errProps[e] = pr;
}
{ const mb = new THREE.Group(); mb.position.set(2.7, 0, 9.85); scene.add(mb); mb.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.0, 8), T('#2b3240'), 0, 0.5, 0)); mb.add(rbox(0.5, 0.36, 0.34, '#2f5a9e', 0, 1.15, 0)); mb.add(rbox(0.3, 0.04, 0.02, '#ffffff', 0, 1.22, 0.18)); W.obstacles.push({ x0: 2.5, z0: 9.7, x1: 2.9, z1: 10.0 }); }
{ const bin = new THREE.Group(); bin.position.set(-3.0, 0, 10.35); scene.add(bin); bin.add(rbox(0.9, 1.05, 0.7, '#2f7a52', 0, 0.53, 0)); bin.add(rbox(0.95, 0.1, 0.75, '#25623f', 0, 1.1, 0)); bin.add(rbox(0.92, 0.06, 0.72, '#ffffff', 0, 1.17, 0)); W.obstacles.push({ x0: -3.45, z0: 10.0, x1: -2.55, z1: 10.7 }); }
W.spots.find(s => s.id === 'fridge').req = 'bottle'; W.spots.find(s => s.id === 'shoes').req = 'shoes'; // only when Ima asked
for (const c of [meir]) { const s = c.root.position; W.obstacles.push({ x0: s.x - 0.32, z0: s.z - 0.32, x1: s.x + 0.32, z1: s.z + 0.32 }); }
const K = () => W.deco.kids[P && P.kind === 'girl' ? 'girl' : 'boy']; // the player's own room
const NIGHTS = ['', 'נר אחד', 'שני נרות', 'שלושה נרות', 'ארבעה נרות', 'חמישה נרות', 'שישה נרות', 'שבעה נרות', 'שמונה נרות'];
let curRoom = null;
const fade = document.createElement('div'); fade.style.cssText = 'position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:5'; document.body.append(fade);
function enterRoom(id, quiet) {
  const prev = curRoom; curRoom = id; W.setRoom(id); npcVis();
  if (P && me) { dressCoat(); if (id === 'street' && prev === 'entrance' && mode === 'play') goingOut(); if (id === 'entrance' && prev === 'street' && P.coatOn) setTimeout(() => { if (curRoom === 'entrance') say(me, '', 'לתלות את המעיל על המתלה 🧥', 2200); }, 300); }
  if (quiet) return;
  const r = $('#room'); r.innerHTML = `<small>אני ב</small>${esc(W.rooms.find(q => q.id === id).name)}`; r.classList.add('on'); r.classList.remove('pop'); void r.offsetWidth; r.classList.add('pop');
}
function npcVis() { for (const n of npcs) n.c.root.visible = !!curRoom && W.roomShown(n.room) && n.present !== false; }
function goingOut() {
  if (P.coatOn) { if (!P.done.coat) { P.done.coat = true; savePlayer(P); setTimeout(() => { toast(`${G('התלבשת', 'התלבשת')} חם לשלג! ⭐`, 2400); giveStars(1, me.root.position.clone().add(new THREE.Vector3(0, 2.2, 0))); }, 400); } return; }
  me.setPose('cheer', 0.6); for (let k = 0; k < 4; k++) setTimeout(() => { if (me) me.root.position.x += (k % 2 ? 0.04 : -0.04); }, k * 90);
  sparkle(me.root.position.clone().add(new THREE.Vector3(0, 1.4, 0)), 18, '#cfe8ff'); sfx.boop();
  say(me, '', `ברררר! 🥶 קר בחוץ… שכחתי את המעיל! הוא על המתלה ליד הדלת`, 3200);
}
function showHouse() { $('#room').classList.remove('on'); curRoom = null; W.setRoom('street'); gm = 9 * 60; for (const n of npcs) n.c.root.visible = false; } // the menu screens cover the scene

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
const goldMat = mat({ color: '#ffd24a', emissive: '#c88a10', emissiveIntensity: 0.5, gradientMap: T('#fff').gradientMap });

/* ---------- state ---------- */
let P = null, MS = null; // current player data; the missions
let me = null; // player Char
const keys = {}; let yaw = 0.16, pitch = 0.86, dist = 9.4, zoom = 1, camTarget = new THREE.Vector3();
let mode = 'menu'; // menu | play | toys | negel | dialog
let gm = 7 * 60; // game minutes of the current game day
let seq = null; // a short scripted scene (dinner, bedtime)
let outK = 0, camOverride = null; // test hook: [[x,y,z],[x,y,z]]
let carry = null, carryMesh = null, nearSpot = null, lastRoom = '', mg = null, bubbles = [];
const clock = new THREE.Clock();

function resetDay() { P.gday ||= 1; P.done ||= {}; P.prog ||= {}; P.kissed ||= {}; P.req ||= {}; P.best ||= {}; P.ach ||= {}; P.coins ||= 0; P.total = Object.assign({ given: 0, kisses: 0, tidy: 0, negel: 0, help: 0, alldays: 0 }, P.total || {}); }
function voiceOn() { return P && (P.voice ?? P.age < 8); }
const voiceKind = c => !c ? 'f' : c === me ? (P && P.kind === 'girl' ? 'cf' : 'cm') : c.kind === 'abba' ? 'm' : c.kind === 'ima' ? 'f' : c.kind === 'girl' ? 'cf' : 'cm';
function say(c, who, text, ms = 3200) {
  sfx.talk(); const el = document.createElement('div'); el.className = 'bub'; el.innerHTML = (who ? `<span class="who">${esc(who)}</span>` : '') + esc(text); $('#bubs').append(el);
  bubbles.push({ el, c, t: ms / 1000 }); speak(text, voiceOn(), voiceKind(c));
}
function toast(t, ms = 2200) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), ms); }
function plusAt(pos, text, html) { const v = pos.clone().project(camera); const el = document.createElement('div'); el.className = 'plus'; if (html) el.innerHTML = html; else el.textContent = text; el.style.left = (v.x * 0.5 + 0.5) * innerWidth + 'px'; el.style.top = (-v.y * 0.5 + 0.5) * innerHeight + 'px'; $('#bubs').append(el); setTimeout(() => el.remove(), 1300); }
function giveStars(n, pos) {
  if (n <= 0) return; const L0 = levelOf(P.stars || 0); P.stars = (P.stars || 0) + n; sfx.star(); const L1 = levelOf(P.stars); if (L1 > L0) setTimeout(() => levelUp(L1), 1400); plusAt(pos || me.root.position.clone().add(new THREE.Vector3(0, 2.4, 0)), `+${n} ★`);
  const s = $('#stars'); s.classList.add('pulse'); setTimeout(() => s.classList.remove('pulse'), 180); hud(); savePlayer(P);
}
/* ---------- my sticker album: things that are mine, collected day after day ---------- */
const STICKERS = [
  ['challah', '🍞', 'חלה', 1], ['apple', '🍎', 'תפוח', 1], ['grapes', '🍇', 'ענבים', 1], ['moon', '🌙', 'ירח', 1], ['star', '⭐', 'כוכב', 1], ['sheep', '🐑', 'כבש', 1], ['dove', '🕊️', 'היונה של נח', 1], ['books', '📚', 'ספרים', 1],
  ['candles', '🕯️', 'נרות שבת', 2], ['honey', '🍯', 'דבש', 2], ['kiddush', '🍷', 'כוס קידוש', 2], ['rainbow', '🌈', 'הקשת של נח', 2], ['camel', '🐪', 'הגמל של רבקה', 2], ['lion', '🦁', 'אריה יהודה', 2], ['matzah', '🫓', 'מצה', 2], ['etrog', '🍋', 'אתרוג', 2],
  ['menorah', '🕎', 'מנורה', 3], ['torah', '📜', 'ספר תורה', 3], ['shul', '🕍', 'בית כנסת', 3], ['sinai', '⛰️', 'הר סיני', 3], ['sea', '🌊', 'קריעת ים סוף', 3], ['magen', '✡️', 'מגן דוד', 3], ['crown', '👑', 'כתר תורה', 3], ['mikdash', '🏛️', 'בית המקדש', 3],
];
function grantSticker(why) {
  P.album ||= []; const miss = STICKERS.filter(s => !P.album.includes(s[0])); if (!miss.length) return;
  const pool = miss.flatMap(s => Array(4 - s[3]).fill(s)), st = pool[Math.floor(Math.random() * pool.length)]; P.album.push(st[0]); savePlayer(P);
  P.pendingSticker = [st[0], why]; savePlayer(P);
}
function showSticker(st, why) {
  sfx.fanfare(); const rare = ['', 'מדבקה', 'מדבקה נדירה', 'מדבקה מיוחדת במינה'][st[3]];
  openPanel('מדבקה חדשה לאלבום! 🎉', `<div class="stk new r${st[3]}"><span>${st[1]}</span></div><div style="text-align:center;font-size:24px;font-weight:800">${st[2]}</div><div style="text-align:center;color:#8a6a3a;font-weight:700">${rare} · ${esc(why)}</div><div style="text-align:center;margin-top:8px;color:#5b6b8b">${P.album.length} מתוך ${STICKERS.length} באלבום</div><div style="text-align:center;margin-top:10px"><button class="btn" id="toAlbum">📒 לאלבום שלי</button></div>`, b => b.querySelector('#toAlbum').onclick = () => { closePanel(); setTimeout(openAlbum, 200); });
}
function openAlbum() {
  P.album ||= [];
  openPanel(`האלבום שלי · ${P.album.length}/${STICKERS.length}`, `<div class="album">${STICKERS.map(s => P.album.includes(s[0]) ? `<div class="stk r${s[3]}"><span>${s[1]}</span><small>${s[2]}</small></div>` : `<div class="stk empty"><span>?</span><small>${['', '', 'נדירה', 'מיוחדת'][s[3]]}</small></div>`).join('')}</div><p style="text-align:center;color:#5b6b8b;margin:10px 0 0">מדבקה חדשה בכל לילה לפני השינה, ועוד אחת כשעוזרים לאמא בכל הבקשות של היום 💛</p>`);
}
function completeMission(id, stars) {
  if (P.done[id]) return false; P.done[id] = true; giveStars(stars); me.setPose('cheer', 1.2); me.bounce(); sparkle(me.root.position.clone().add(new THREE.Vector3(0, 1.4, 0)), 30);
  const m = MISSIONS.find(x => x.id === id); toast(`כל הכבוד! ${m.title} ✓`); sfx.fanfare(); hud(); savePlayer(P);
  if (MISSIONS.find(x => x.id === id).req && planDay().ids.every(q => P.done[q]) && P.done._helped !== P.gday) { P.done._helped = P.gday; grantSticker('עזרת לאמא בכל הבקשות של היום'); }
  if (P.req && P.req[id]) setTimeout(() => notify('ima', ['תודה רבה! עזרת לי מאוד', `${P.name}, איזה ${G('עוזר', 'עוזרת')} ${G('טוב', 'טובה')}!`, 'תודה! ככה בית שמח'][Math.floor(Math.random() * 3)]), 2200);
  allDoneCheck(); return true;
}
function allDoneCheck() {
  if (P.alldone !== P.gday && TODAY().every(id => P.done[id])) { P.alldone = P.gday; }
  if (P.alldone === P.gday && !P.done._all) { P.done._all = true; P.total.alldays++; savePlayer(P); setTimeout(() => { notify('ima', `וואו ${P.name}! סיימת את כל המשימות של היום!`); sparkle(me.root.position.clone().add(new THREE.Vector3(0, 2, 0)), 60); }, 1500); }
  checkAch();
}
/* ---------- wallet ---------- */
function addCoins(n, pos) {
  P.coins = Math.max(0, (P.coins || 0) + n); hud(); savePlayer(P);
  const c = $('#coins'); c.classList.add('pulse'); setTimeout(() => c.classList.remove('pulse'), 180);
  if (pos) plusAt(pos, '', `${n > 0 ? '+' : ''}${n} ${COIN}`);
}
const goldCoinMat = T('#ffd56b');
const coinGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.025, 18);
function coinMesh() { return mesh(coinGeo, goldCoinMat, 0, 0, 0, { rx: Math.PI / 2 }); }
/* ---------- trophies ---------- */
function trophyMesh(icon) {
  const g = new THREE.Group(), gold = '#ffd24a', silver = '#d7dee8', bronze = '#d08a4a';
  const cup = c => { g.add(rbox(0.16, 0.05, 0.12, '#6b4630', 0, 0.025, 0)); g.add(mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.1, 10), T(c), 0, 0.1, 0)); g.add(mesh(new THREE.CylinderGeometry(0.08, 0.04, 0.13, 18), T(c), 0, 0.21, 0)); for (const s of [-1, 1]) g.add(mesh(new THREE.TorusGeometry(0.035, 0.01, 6, 12), T(c), s * 0.085, 0.22, 0)); };
  if (icon === 'cupB') cup(bronze); if (icon === 'cupS') cup(silver); if (icon === 'cupG') cup(gold);
  if (icon === 'pushka' || icon === 'pushkaG') { g.add(rbox(0.16, 0.2, 0.12, icon === 'pushka' ? '#2f5a9e' : gold, 0, 0.1, 0)); g.add(mesh(new THREE.BoxGeometry(0.08, 0.01, 0.02), T('#1a1a22'), 0, 0.205, 0)); { const c = coinMesh(); c.scale.setScalar(0.6); c.position.set(0.02, 0.26, 0); g.add(c); } }
  if (icon === 'mezuzah') { g.add(rbox(0.14, 0.04, 0.1, '#6b4630', 0, 0.02, 0)); g.add(mesh(new THREE.BoxGeometry(0.05, 0.24, 0.04), T(silver), 0, 0.16, 0, { rz: -0.35 })); }
  if (icon === 'box') { g.add(rbox(0.2, 0.12, 0.14, '#ffc95c', 0, 0.06, 0)); g.add(mesh(new THREE.SphereGeometry(0.04, 10, 8), T('#4a7fc8'), 0.04, 0.15, 0)); g.add(rbox(0.06, 0.06, 0.06, '#e05a4f', -0.05, 0.15, 0)); }
  if (icon === 'negel') { g.add(mesh(new THREE.CylinderGeometry(0.1, 0.07, 0.06, 18), T('#e3ebf4'), 0, 0.03, 0)); g.add(mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.12, 14), T(silver), 0, 0.12, 0)); }
  if (icon === 'star') { const m = new THREE.Mesh(starGeo, goldMat); m.scale.setScalar(0.45); m.position.y = 0.16; g.add(m); g.add(rbox(0.14, 0.04, 0.1, '#6b4630', 0, 0.02, 0)); }
  return g;
}
function refreshCabinets() {
  for (const k of ['boy', 'girl']) { const cab = W.deco.kids[k].cab; for (const m of Object.values(cab.items)) cab.g.remove(m); cab.items = {}; }
  if (!P) return; const cab = K().cab;
  ACH.forEach((a, i) => { if (!P.ach[a.id]) return; const m = trophyMesh(a.icon); m.position.copy(cab.slots[i]); cab.g.add(m); cab.items[a.id] = m; });
}
function checkAch() {
  let got = null;
  for (const a of ACH) if (!P.ach[a.id] && a.n(P) >= a.need) { P.ach[a.id] = today(); got = a; }
  if (got) { savePlayer(P); refreshCabinets(); setTimeout(() => { toast(`פרס חדש בארון האישי שלך: ${got.name}!`, 3200); sfx.fanfare(); }, 900); }
}
/* ---------- close-up camera ---------- */
let cine = null;
function closeUp(target, o = {}) {
  const from = me ? me.root.position : target; let dx = from.x - target.x, dz = from.z - target.z, l = Math.hypot(dx, dz);
  if (o.face !== undefined) { dx = Math.sin(o.face); dz = Math.cos(o.face); } // in front of someone, by where they face
  else if (l < 0.3) { dx = Math.sin(me.root.rotation.y); dz = Math.cos(me.root.rotation.y); } else { dx /= l; dz /= l; }
  const a = o.ang ?? 0.5, c = Math.cos(a), sn = Math.sin(a), rx = dx * c - dz * sn, rz = dx * sn + dz * c, d = o.dist ?? 1.4;
  cine = { pos: o.pos ? o.pos.clone() : new THREE.Vector3(target.x + rx * d, target.y + (o.h ?? 0.35), target.z + rz * d), look: target.clone(), t: 0, dur: o.dur ?? 1.8 };
}
/* ---------- panels ---------- */
function openPanel(title, html, bind) { $('#panelT').textContent = title; $('#panelB').innerHTML = html; show('panel'); mode = 'dialog'; if (bind) bind($('#panelB')); speak(title, voiceOn()); sfx.pop(); }
function closePanel() { if (mode !== 'dialog') return; show(null); mode = 'play'; }
$('#panelX').onclick = closePanel;
function figSvg(o, girl) {
  const sk = '#fde3d3', legs = girl ? `<rect x="27" y="66" width="7" height="20" fill="${o.legs}"/><rect x="38" y="66" width="7" height="20" fill="${o.legs}"/><path d="M20 48h32l5 22H15z" fill="${o.bottom}"/>` : `<rect x="25" y="56" width="10" height="30" rx="3" fill="${o.bottom}"/><rect x="37" y="56" width="10" height="30" rx="3" fill="${o.bottom}"/>`;
  const head = o.uniform ? `<rect x="22" y="2" width="28" height="9" rx="3" fill="#4a7fc8"/><rect x="22" y="9" width="28" height="3" fill="#f0b941"/>` : (girl ? `<path d="M22 14a14 14 0 0128 0" fill="none" stroke="${o.band}" stroke-width="3"/>` : `<ellipse cx="38" cy="7" rx="10" ry="4" fill="#1d1d22"/>`);
  return `<svg class="fig" viewBox="0 0 72 96"><circle cx="36" cy="18" r="13" fill="${sk}"/>${legs}<rect x="20" y="31" width="32" height="27" rx="7" fill="${o.top}" stroke="#0002"/>${o.vest ? `<path d="M20 34h9v24h-9zM43 34h9v24h-9z" fill="${o.vest}"/>` : ''}<rect x="12" y="33" width="9" height="22" rx="4" fill="${o.top}" stroke="#0002"/><rect x="51" y="33" width="9" height="22" rx="4" fill="${o.top}" stroke="#0002"/><rect x="22" y="86" width="13" height="7" rx="3" fill="${o.shoe}"/><rect x="37" y="86" width="13" height="7" rx="3" fill="${o.shoe}"/>${head}</svg>`;
}
const coinRow = n => `<span class="coinrow">${COIN.repeat(Math.min(n, 10))}</span>`;
function achIcon(icon) { return { cupB: CUPSVG('#d08a4a'), cupS: CUPSVG('#cfd6e0'), cupG: CUPSVG('#ffd24a'), pushka: ICON.coin, pushkaG: ICON.coin, mezuzah: ICON.mezuzah, box: ICON.toy, negel: ICON.cup, star: STAR }[icon]; }
/* ---------- HUD ---------- */
function hud() {
  if (!P) return;
  $('#meName').textContent = P.name; $('#coins').innerHTML = COIN + (P.coins || 0); $('#meRank').textContent = rankName(P); { const L = levelOf(P.stars || 0), a = LV_NEED(L), b = LV_NEED(L + 1); $('#meXp').style.width = Math.min(100, ((P.stars || 0) - a) / (b - a) * 100) + '%'; }
  $('#stars').innerHTML = STAR + (P.stars || 0);
  { const L = levelOf(P.stars || 0), n = CATALOG.filter(i => i.price > 0 && i.lvl <= L && !(P.inv || []).includes(i.id) && i.price <= (P.coins || 0) && !(i.pic === 'tzivosG' && P.kind !== 'girl')).length, b = $('#tDecor'); b.dataset.n = n > 9 ? '9+' : n; b.classList.toggle('hot', n > 0); }
  const ph = phaseIdx();
  const dots = `<li class="phases">${PHASES.map((p, k) => `<span class="${k < ph ? 'ok' : k === ph ? 'now' : ''}" title="${p.title}">${p.icon}</span>`).join('<b></b>')}</li><li class="ptitle">${PHASES[ph].title}</li>`;
  const list = ph === 3 ? (TIER() === 0 ? FREE_SMALL : FREE_IDEAS).map(t => `<li class="idea${t.includes('לקשט') ? ' deco' : ''}">${t}</li>`).join('') : PHASES[ph].ms.filter(inPlan).map(id => MISSIONS.find(m => m.id === id)).map(m => {
    const d = !!P.done[m.id], prog = m.target > 1 ? ` ${Math.min(P.prog[m.id] || 0, m.target)}/${m.target}` : '';
    if (m.req && !d && !P.req[m.id]) return `<li class="wait"><i>${ICON[m.icon]}</i>${esc(m.title)}<em>אמא תבקש בקרוב</em></li>`;
    const reward = m.game ? 'עד 3★' : `${m.stars}★`;
    return `<li class="${d ? 'done' : ''}"><i>${d ? STAR : ICON[m.icon]}</i>${esc(m.title)}${prog}<em>${d ? 'בוצע' : reward}</em></li>`;
  }).join('');
  if (MS && P.mode !== 'free' && !MS.daily) { $('#book').classList.add('trip'); const h = MS.html(), e = $('#blist'); if (e._h !== h) { e._h = h; e.innerHTML = h; } $('#bday').textContent = `יום ${P.gday || 1}`; lastPhase = ph; return; } $('#book').classList.remove('trip'); $('#blist')._h = '';
  const q = questOf(), qs = questStep(); const qhtml = P.mode !== 'free' && q && qs ? `<li class="quest"><b>${q.icon} ${q.title}</b><span>${P.quest.step + 1}/${q.steps.length} · ${qs.text}</span></li>` : '';
  $('#blist').innerHTML = P.mode === 'free' ? `<li class="ptitle">🎈 מצב משחק חופשי</li>` + (TIER() === 0 ? FREE_SMALL : FREE_IDEAS).map(t => `<li class="idea${t.includes('לקשט') ? ' deco' : ''}">${t}</li>`).join('') : dots + qhtml + list; { const pl = P.plan && P.plan.day === P.gday ? P.plan : null, tl = pl && pl.timer && pl.t0 && !pl.closed ? Math.max(0, Math.ceil(pl.timer - (performance.now() - pl.t0) / 1000)) : null; $('#bday').textContent = `יום ${P.gday || 1} · רמת עזרה ${P.helpLv || 1}${tl !== null ? ` · ⏱ ${Math.floor(tl / 60)}:${String(tl % 60).padStart(2, '0')}` : ''}`; }
  if (lastPhase !== null && ph > lastPhase) { const was = lastPhase; lastPhase = ph; setTimeout(() => onPhase(ph, was), 1800); }
}
function tools() {
  $('#tSound').innerHTML = ICON.sound; $('#tMusic').innerHTML = ICON.music; $('#tVoice').innerHTML = ICON.voice; $('#tExit').innerHTML = ICON.exit;
  $('#tSound').classList.toggle('off', !sound.on); $('#tMusic').classList.toggle('off', !sound.music); $('#tVoice').classList.toggle('off', !voiceOn());
  $('#tVoice').title = hasVoice() ? 'הקראה בקול' : 'הקראה בקול (אין קול עברי במחשב הזה)';
}
$('#guide').onclick = e => { if (e.target.id === 'goBtn') { e.stopPropagation(); autoNav = !autoNav; if (autoNav) sfx.pop(); } if (e.target.id === 'byBus' && gBus()) { e.stopPropagation(); const s = gBus().spot; autoNav = false; moveTo = { x: s.x, z: s.z, spot: s }; sfx.pop(); toast('הולכים לתחנה 🚏', 1800); } };
const gBus = () => $('#guide')._far;
$('#prompt').onclick = e => { e.stopPropagation(); if (mode === 'play' && !cine) interact(); };
$('#tDecor').onclick = () => { if (mode === 'play' && !cine) openDecor(); };
function openMyBooks() {
  const mine = (P.room.books || []).map(item).filter(Boolean);
  openPanel('הספרים שלי 📚', mine.length ? `<div class="opts">${mine.map(b => `<button class="opt" data-b="${b.story}"><span style="font-size:40px;display:block;background:${b.spine};border-radius:12px;padding:6px">${b.ico}</span><span>${esc(b.name)}</span></button>`).join('')}</div>` : `<p style="text-align:center;font-size:19px">עוד אין לך ספרים משלך.<br>אפשר לקנות ספרים בכפתור "🎨 החדר שלי" ← "📚 הספרים שלי", מהדמי כיס.</p>`,
    b => b.querySelectorAll('[data-b]').forEach(btn => btn.onclick = () => { closePanel(); setTimeout(() => readBook(STORIES[+btn.dataset.b], 0), 250); }));
}
document.addEventListener('click', e => { if (e.target && e.target.id === 'myBooks') { closePanel(); setTimeout(openMyBooks, 200); } });
function setMode(m, quiet) {
  P.mode = m; savePlayer(P); document.body.classList.toggle('freeplay', m === 'free'); $('#tMode').innerHTML = m === 'free' ? '🎈 משחק חופשי' : '🧭 מצב משימות'; hud();
  if (!quiet && m === 'free') toast('מצב חופשי: מסתובבים ומשחקים בלי משימות 🎈', 2600);
  if (m === 'free') MS.pause(); else if (P.trip) MS.resume(); else { if (!quiet) toast('מצב משימות: זורמים עם החיים, ורואים מה קורה 👀', 2600); MS.soon(quiet ? 3 : 1.6); }
}
$('#tMode').onclick = () => { if (mode === 'play' && !cine) setMode(P.mode === 'free' ? 'quest' : 'free'); };
$('#tRec').onclick = () => { if (mode === 'play' && !cine) openRecords(); };
$('#tAlbum').onclick = () => { if (mode === 'play' && !cine) openAlbum(); };
$('#tClothes').onclick = () => { if (mode !== 'play' || cine) return; if (W.R[curRoom] && W.R[curRoom].bld === 'house') interact(W.spots.find(s => s.kind === 'wardrobe' && s.gender === (P.kind === 'girl' ? 'girl' : 'boy'))); else toast('את הבגדים מחליפים בבית, בארון 🏠', 2400); };
$('#tSound').onclick = () => { sound.on = !sound.on; lsSet('game-sound', sound.on ? '1' : '0'); tools(); };
$('#tMusic').onclick = () => { setMusic(!sound.music); lsSet('game-music', sound.music ? '1' : '0'); tools(); };
$('#tVoice').onclick = () => { P.voice = !voiceOn(); savePlayer(P); tools(); if (voiceOn()) speak('הקראה בקול פועלת', true); };
$('#tExit').onclick = () => { if (mode === 'play') showPlayers(); };
$('#book').onclick = e => { if (e.target.closest('[data-ms]')) { e.stopPropagation(); if (mode === 'play' && !cine) MS.hint(); return; } if (e.target.closest('li.deco')) { e.stopPropagation(); if (mode === 'play' && !cine) openDecor(); return; } $('#book').classList.toggle('min'); };

/* ---------- screens ---------- */
function show(id) { $$('.screen').forEach(s => s.classList.toggle('on', s.id === id)); $('#hud').classList.toggle('on', !id || id === 'res' || id === 'panel'); }
function showPlayers() {
  story.call = null; $('#call').classList.remove('on'); $('#notes').innerHTML = '';
  MS && MS.reset(); mode = 'menu'; if (me) { scene.remove(me.root); me = null; } dropCarry(); showHouse();
  if (guest && online && !fams[ME]) return askFam(); drawPlayers(); show('players'); hello();
}
const byLive = l => l.sort((a, b) => isLive(b) - isLive(a) || (seen[b.id] || b.updated || 0) - (seen[a.id] || a.updated || 0));
function cousinCards() { return byLive(players.filter(p => !isMine(p))).map(p => `<div class="ccard ${isLive(p) ? 'live' : ''}"><img src="img/${p.kind === 'girl' ? 'girl' : 'boy'}.png" alt=""><div><b>${esc(p.name)}</b><small>${esc(famLine(p))}</small><small>${esc(rankName(p))}</small><small class="ag">${ago(p)}</small></div><span class="st">★ ${p.stars | 0}</span></div>`).join(''); }
function drawPlayers() {
  const mine = players.filter(isMine), rest = cousinCards(), f = fams[ME];
  $('#famBar').innerHTML = online ? `<button id="famEdit">${f ? esc('משפחת ' + f.name + (f.place ? ' · ' + f.place : '')) + ' ✏️' : 'שם המשפחה שלנו ✏️'}</button>${guest ? '<button id="famLink">🔗 קישור למחשב נוסף שלנו</button>' : ''}` : '';
  if (online) { $('#famEdit').onclick = askFam; if (guest) $('#famLink').onclick = async e => { const l = `${location.origin}${location.pathname}?g=${famKey}&f=${famSecret}`; try { await navigator.clipboard.writeText(l); e.target.textContent = '✔ הועתק. הקישור הזה רק למשפחה שלכם'; } catch (x) { prompt('הקישור של המשפחה שלכם:', l); } }; }
  $('#cousins').innerHTML = rest ? `<h3 class="ttl">בני הדודים</h3><div class="clist">${rest}</div>` : '';
  $('#plist').innerHTML = mine.map(p => `<div class="pcard" data-id="${esc(p.id)}"><button class="del" data-del="${esc(p.id)}" title="מחיקה">✕</button><img src="img/${p.kind === 'girl' ? 'girl' : 'boy'}.png" alt=""><b>${esc(p.name)}</b><small>בן/בת ${esc(p.age)} · ${esc(rankName(p))}</small><span class="st">★ ${p.stars || 0}</span></div>`).join('') + `<div class="pcard new" id="addP"><span>+</span><b>שחקן חדש</b></div>`;
  $$('.pcard[data-id]').forEach(c => c.onclick = e => { if (e.target.dataset.del) return; startGame(players.find(p => p.id === c.dataset.id)); });
  $$('[data-del]').forEach(b => b.onclick = e => { e.stopPropagation(); if (b.dataset.sure) { players = players.filter(p => p.id !== b.dataset.del); lsSet(LOCAL, JSON.stringify(players)); if (online) api('/api/game', { op: 'delete', id: b.dataset.del }).catch(() => { }); drawPlayers(); } else { b.dataset.sure = 1; b.textContent = 'למחוק?'; b.style.color = '#e05a4f'; } });
  $('#addP').onclick = newPlayer;
}
function askFam() { const f = fams[ME]; $('#famT').textContent = f ? 'שם המשפחה' : guest ? 'ברוכים הבאים!' : 'שם המשפחה'; $('#famP').textContent = guest ? 'מצטרפים למשחק של כל בני הדודים. השמות הפרטיים והנקודות של הילדים יוצגו למשפחות האחרות במשחק.' : 'כך יראו אותנו בני הדודים במשחק.'; $('#gName').value = f ? f.name : ''; $('#gPlace').value = f ? f.place : ''; $('#famErr').textContent = ''; $('#gCancel').style.display = guest && !f ? 'none' : ''; show('famform'); }
$('#gCancel').onclick = () => showPlayers();
$('#gform').onsubmit = async e => { e.preventDefault(); const name = $('#gName').value.trim().replace(/^משפחת\s+/, ''); if (!name) return; try { takeAll(await api('/api/game', { op: 'fam', name, place: $('#gPlace').value.trim() })); showPlayers(); } catch (x) { $('#famErr').textContent = 'לא הצלחנו לשמור. כדאי לבדוק את החיבור ולנסות שוב.'; } };
let fKind = 'boy';
function newPlayer() {
  $('#fName').value = ''; $('#fAge').innerHTML = Array.from({ length: 16 }, (_, i) => `<option>${i + 3}</option>`).join(''); $('#fAge').value = '8';
  pickKind('boy'); show('newp'); setTimeout(() => $('#fName').focus(), 50);
}
function pickKind(k) { fKind = k; $$('#fKind button').forEach(b => b.classList.toggle('sel', b.dataset.k === k)); }
$$('#fKind button').forEach(b => b.onclick = () => pickKind(b.dataset.k));
$('#fName').oninput = () => { };
$('#fCancel').onclick = showPlayers;
$('#pform').onsubmit = e => {
  e.preventDefault(); const name = $('#fName').value.trim().slice(0, 20); if (!name) return;
  const p = { id: Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4), name, age: +$('#fAge').value, kind: fKind, stars: 0, day: today(), done: {}, prog: {}, kissed: {}, best: {}, created: Date.now() }; if (ME !== 'home') p.fam = ME;
  savePlayer(p); startGame(p);
};
setTimeout(() => { if (!naturalVoice() && !ttsReady()) $('#voiceTip').style.display = 'block'; }, 2500);
$('#startBtn').onclick = () => { sfx.pop(); setMusic(true); showPlayers(); };

/* ---------- start / play ---------- */
/* ---------- the neighbourhood games and the family records ---------- */
const GAMES = { snowball: { name: 'כדורי שלג', icon: '❄️', where: 'בגינה' }, sled: { name: 'מזחלות', icon: '🛷', where: 'בגינה' }, skate: { name: 'החלקה על הקרח', icon: '⛸️', where: 'בגינה' }, words: { name: 'תפזורת', icon: '🔎', where: 'בספרייה' }, cashier: { name: 'קופאי', icon: '🧮', where: 'בסופר' }, challah: { name: 'אפיית חלות', icon: '🍞', where: 'במטבח' }, memory: { name: 'משחק זיכרון', icon: '🧠', where: 'בסלון' },
  grocer: { name: 'המוכר הקטן', icon: '🛍️', where: 'בסופר', max: 0 }, shadows: { name: 'של מי הצל?', icon: '🌗', where: 'בספרייה', max: 0 }, odd: { name: 'מי לא שייך?', icon: '🤔', where: 'בספרייה', max: 0 }, missing: { name: 'מה נעלם?', icon: '🙈', where: 'בסלון', max: 1 }, pattern: { name: 'מה בא עכשיו?', icon: '🚂', where: 'בספרייה', max: 1 }, cart: { name: 'דוהרים לציפורי', icon: '🐴', where: 'בעיר של המשנה' }, market: { name: 'השוק של ציפורי', icon: '🧺', where: 'בעיר של המשנה' }, build: { name: 'הבנאים של ציפורי', icon: '🧱', where: 'בעיר של המשנה' }, hill: { name: 'הטיפוס להר', icon: '⛰️', where: 'בעיר של המשנה' } };
GAMES.words.min = 1; GAMES.cashier.min = 1; // reading and sums: not for the little ones
const gameOk = (id, t = TIER()) => t >= (GAMES[id].min ?? 0) && t <= (GAMES[id].max ?? 3);
const LITTLE = { cashier: 'grocer', words: 'shadows' }; // the same place in the world opens a game that fits the age
function familyBest(id) { let best = null; for (const p of players) { const v = p.id === P.id ? (P.best || {})[id] : (p.best || {})[id]; if (v > 0 && (!best || v > best.v)) best = { v, name: p.id === P.id ? P.name : fullName(p), me: p.id === P.id }; } return best; }
function playGame(id) {
  if (!gameOk(id)) id = LITTLE[id] || 'memory';
  if (mode !== 'play' || cine) return; if (['sled', 'skate', 'snowball'].includes(id) && !me.coatOn) { me.setCoat(true, coatColor()); me.tmpCoat = true; } // straight from the menu: warm clothes first
  const api = { open: openPanel, close: closePanel, sfx, tier: TIER(), girl: P.kind === 'girl', end: gameEnd, speak: t => speak(t, voiceOn()) };
  if (id === 'build' || id === 'hill') return goMishna(); if (id === 'market') return goMishna(((P.mw || {}).parts || []).includes(4) || (P.best || {}).market ? 'market' : undefined); if (id === 'cart') return goMishna(((P.mw || {}).parts || []).includes(1) || (P.best || {}).cart ? 'cart' : undefined); if (id === 'sled') return startSled(); if (id === 'memory') return startMemory(); if (id === 'skate') return startRink(); if (id === 'snowball') return startField();
  ({ snowball: GM.snowball, words: GM.wordSearch, cashier: GM.cashier, challah: GM.challah, grocer: GM.grocer, shadows: GM.shadows, odd: GM.odd, missing: GM.missing, pattern: GM.pattern })[id](api);
}
function gameEnd(id, score, stars, text) {
  if (me.tmpCoat) { me.tmpCoat = false; if (curRoom !== 'street') me.setCoat(false); else P.coatOn = true; }
  P.best ||= {}; P.plays ||= {}; const prevFam = familyBest(id), prev = P.best[id] || 0, today = (P.plays[id + ':' + P.gday] || 0) + 1; P.plays[id + ':' + P.gday] = today;
  let extra = '';
  if (score > prev) { P.best[id] = score; if (prev) extra += ` · שיא אישי חדש! (היה ${prev})`; }
  const famRecord = score > 0 && (!prevFam || (score > prevFam.v)) && players.length > 1;
  if (famRecord) extra += prevFam && !prevFam.me ? ` · 🏆 שברת את השיא של ${prevFam.name}!` : ' · 🏆 שיא משפחתי!'; else if (prevFam && !prevFam.me) extra += ` · השיא המשפחתי: ${prevFam.name} ${prevFam.v}`;
  const coins = stars * 2 + (score > prev && prev ? 3 : 0) + (famRecord ? 5 : 0), coinsNow = today > 8 ? Math.ceil(coins / 2) : coins;
  savePlayer(P);
  { const qs = questStep(); if (qs && qs.do === 'game' && qs.game === id && stars >= 1) setTimeout(advanceQuest, 2600); }
  let chBonus = 0; if (challenge && challenge.game === id) { if (score > challenge.target) { P.chWon ||= {}; P.chWon[challenge.key] = true; chBonus = 10; extra += ` · 🎉 ניצחת באתגר של ${challenge.sib.name}!`; } else extra += ` · באתגר של ${challenge.sib.name} צריך ${challenge.target + 1} — ננסה שוב?`; challenge = null; }
  results(stars ? (famRecord ? 'שיא משפחתי! 🏆' : chBonus ? 'ניצחת באתגר! 🎉' : 'כל הכבוד!') : 'כמעט!', stars, text + extra, () => {
    if (chBonus) setTimeout(() => addCoins(chBonus, me.root.position.clone().add(new THREE.Vector3(0, 2.6, 0))), 600);
    if (coinsNow) addCoins(coinsNow, me.root.position.clone().add(new THREE.Vector3(0, 2.3, 0)));
    if (stars && !P.done['g_' + id]) { P.done['g_' + id] = true; giveStars(stars); }
    if (famRecord) { sparkle(me.root.position.clone().add(new THREE.Vector3(0, 1.8, 0)), 40, '#ffd56b'); sfx.fanfare(); }
    hud(); savePlayer(P); checkAch();
  });
}
/* ---------- the city of the Mishnah: a world of its own behind the old gate in the park ---------- */
function swingDoors(to) { const D = W.deco.hallDoors; if (!D) return; const t0 = performance.now(), a = D.k || 0, f = () => { const k = Math.min(1, (performance.now() - t0) / 700), e = k * k * (3 - 2 * k); D.k = a + (to - a) * e; D.l.forEach((d, i) => { d.rotation.y = (i ? -1 : 1) * -(0.25 + D.k * 1.2); }); D.glow.opacity = 0.3 + D.k * 0.6; if (k < 1) requestAnimationFrame(f); }; f(); }
let mw = null, mwLoading = false, mwStars = 0; // stars won there are handed over on the way home
async function goMishna(what) {
  if (mode !== 'play' || cine || mwLoading) return; mwLoading = true; dropCarry(); swingDoors(1); moveTo = null; autoNav = false; sfx.whoosh(); fade.style.transition = 'opacity .4s'; fade.style.background = '#fff3d6'; fade.style.opacity = 1; const t0 = performance.now();
  try {
    mw ||= (await import('./mishna.js')).makeMishna({ renderer, env: scene.environment, exposure: renderer.toneMappingExposure, sfx, esc, G, tier: () => TIER(), level: () => fx.level, setTheme, day: today, speak: (t, k) => speak(t, voiceOn(), k), say: (t, k) => speak(t, true, k), kidVoice: () => P.kind === 'girl' ? 'cf' : 'cm', save: () => savePlayer(P), coins: n => { P.coins = (P.coins || 0) + n; sfx.coin(); savePlayer(P); }, stars: n => { mwStars += n; }, best: id => (P.best || {})[id] || 0,
      finish(id, score, stars) { P.best ||= {}; P.plays ||= {}; const top = familyBest(id), prev = P.best[id] || 0, n = P.plays[id + ':' + P.gday] = (P.plays[id + ':' + P.gday] || 0) + 1, family = players.length > 1 && (!top || score > top.v); if (score > prev) P.best[id] = score; let coins = stars * 2 + (score > prev && prev ? 3 : 0) + (family ? 5 : 0); if (n > 8) coins = Math.ceil(coins / 2); this.coins(coins); if (!P.done['g_' + id]) { P.done['g_' + id] = true; mwStars += stars; } report('event', 'cart end', `score=${score} stars=${stars}`); return { family, coins }; },
      onExit() { mode = 'play'; { const q = W.spots.find(s => s.id === 'mishna'); me.root.position.set(q.x, 0, q.z + 0.6); me.heading = me.root.rotation.y = 0; camTarget.copy(me.root.position); if (curRoom !== 'street') enterRoom('street', true); swingDoors(0); } clock.getDelta(); hud(); setTheme('street'); fade.style.opacity = 0; setTimeout(() => { fade.style.background = '#fff'; fade.style.transition = ''; }, 500); setTimeout(() => { if (mwStars && P) giveStars(mwStars); mwStars = 0; checkAch(); }, 900); } });
    await new Promise(r => setTimeout(r, Math.max(30, 750 - (performance.now() - t0)))); mode = 'dialog'; report('event', 'mishna', what || 'town'); mw.open(P, what); fade.style.opacity = 0;
  } catch (e) { report('error', 'mishna ' + e.message, (e.stack || '').slice(0, 400)); console.error(e); fade.style.opacity = 0; mode = 'play'; toast('השער נתקע רגע, אפשר לנסות שוב', 2600); } mwLoading = false;
}
async function openRecords() {
  try { if (online) await loadPlayers(); } catch (e) { }
  const fam = [...players.filter(isMine), ...players.filter(p => !isMine(p))].map(p => p.id === P.id ? P : p), all = Object.keys(GAMES).filter(id => gameOk(id) || fam.some(p => (p.best || {})[id])), ids = all.filter(id => gameOk(id)).sort((a, b) => TIER() === 0 ? ('max' in GAMES[b]) - ('max' in GAMES[a]) : (b === 'sled') - (a === 'sled'));
  openPanel('🎮 המשחקים והשיאים', `<div class="glist">${ids.map(id => { const mine = (P.best || {})[id] || 0, top = familyBest(id); return `<div class="gcard"><span class="gi">${GAMES[id].icon}</span><b>${GAMES[id].name}</b><small>${mine ? 'השיא שלי: ' + mine : 'עוד לא שיחקתי'}${top ? `<br>👑 ${esc(top.name)}: ${top.v}` : ''}</small><button class="gplay" data-g="${id}">לשחק ▶</button></div>`; }).join('')}</div>${cousinCards() ? `<h3 style="margin:16px 0 6px;text-align:center;color:var(--navy)">👋 בני הדודים</h3><div class="clist">${cousinCards()}</div>` : ''}${fam.length > 1 ? `<h3 style="margin:16px 0 6px;text-align:center;color:var(--navy)">🏆 טבלת השיאים</h3><div style="overflow:auto"><table class="rec"><tr><th></th>${fam.map(p => `<th>${esc(p.name)}${isMine(p) ? '' : `<small style="display:block;font-weight:500;font-size:12px">${esc(famName(p))}</small>`}</th>`).join('')}</tr>${all.map(id => { const vals = fam.map(p => (p.best || {})[id] || 0), top = Math.max(...vals); return `<tr><td>${GAMES[id].icon} ${GAMES[id].name}</td>${vals.map(v => `<td class="${v && v === top ? 'top' : ''}">${v ? (v === top ? '👑 ' : '') + v : '–'}</td>`).join('')}</tr>`; }).join('')}</table></div>` : ''}`);
  document.querySelectorAll('.gplay').forEach(b => b.onclick = () => { sfx.pop(); closePanel(); setTimeout(() => playGame(b.dataset.g), 80); });
}
/* ---------- the sled run, in the world itself: a long snowy slope beyond the park ---------- */
const SLX = 320; // far away from the neighbourhood, out of sight
let sl = null, slopeG = null;
function buildSlope() {
  if (slopeG) return slopeG;
  slopeG = new THREE.Group(); slopeG.visible = false; scene.add(slopeG);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 260), T('#dfe8f6', { surf: 'snow', surfOpt: { size: 5 } })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; slopeG.add(ground); slopeG.userData.ground = ground;
  const run = new THREE.Mesh(new THREE.PlaneGeometry(12.6, 260), T('#d3dff0', { surf: 'snow', surfOpt: { size: 2.4 } })); run.rotation.x = -Math.PI / 2; run.position.y = 0.012; run.receiveShadow = true; slopeG.add(run); slopeG.userData.run = run;
  hills(slopeG, 0, -125, 13, true); slopeG.userData.far = slopeG.children[slopeG.children.length - 1];
  { const tr = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.012, 0.62), T('#a9bcd8'), 240), z = new THREE.Matrix4().makeScale(0, 0, 0); for (let k = 0; k < 240; k++) tr.setMatrixAt(k, z); tr.frustumCulled = false; tr.receiveShadow = true; slopeG.add(tr); slopeG.userData.trail = { m: tr, i: 0, d: 0 }; }
  slopeG.userData.pool = { tree: [], star: [], rock: [], side: [], ramp: [], pole: [], boost: [], magnet: [], cocoa: [], shield: [], snowman: [], bigstar: [], gate: [], arch: [] };
  return slopeG;
}
const firs = []; // a few ready trees, copied when needed
function slopeTree(s = 1) { if (!firs.length) for (let k = 0; k < 4; k++) { const g = new THREE.Group(); CT.fir(g, 0, 0, 1.15); bake(g); firs.push(g); } const g = new THREE.Group(), o = firs[Math.floor(Math.random() * 4)].clone(); o.scale.setScalar(s); o.rotation.y = Math.random() * 6; g.add(o); return g; }
const goldM = new THREE.MeshStandardMaterial({ color: '#ffc62e', roughness: 0.22, metalness: 0.35, emissive: '#ff9d00', emissiveIntensity: 0.55 });
let starG = null;
function slopeStar() { if (!starG) { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.15 : 0.32; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); starG = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 3 }); starG.translate(0, 0, -0.025); } const g = new THREE.Group(), m = new THREE.Mesh(starG, goldM); m.castShadow = true; m.position.y = 0.95; g.add(m); return g; }
function slopeRock() { const g = new THREE.Group(), geo = new THREE.IcosahedronGeometry(0.6, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.86 + 0.26 * Math.abs(Math.sin(p.getX(i) * 9 + p.getY(i) * 7) * Math.cos(p.getZ(i) * 8)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } geo.computeVertexNormals(); g.add(mesh(geo, T('#8d929c', { surf: 'stone', surfOpt: { size: 3 } }), 0, 0.25, 0, { s: [1.2, 0.85, 1] })); g.add(mesh(new THREE.SphereGeometry(0.46, 18, 12), CT.mats.snow, 0, 0.62, 0, { s: [1.15, 0.3, 0.95] })); return g; }
function slopeRamp() { const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(1.5, 0); s.quadraticCurveTo(0, 0.05, -1.1, 0.75); s.lineTo(-1.25, 0); s.closePath(); const geo = new THREE.ExtrudeGeometry(s, { depth: 2.3, bevelEnabled: false, curveSegments: 10 }); geo.translate(0, 0, -1.15); g.add(mesh(geo, CT.mats.snow, 0, 0, 0, { ry: -Math.PI / 2 })); for (const x of [-1.2, 1.2]) { g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.7, 8), T('#d8473e'), x, 0.85, -1.05)); g.add(mesh(new THREE.PlaneGeometry(0.5, 0.3), T('#ffc62e', { side: THREE.DoubleSide }), x + 0.25, 1.52, -1.05)); } return g; }
function slopePole() { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 8), T('#d8473e'), 0, 0.75, 0)); g.add(mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.25, 8), T('#ffffff'), 0, 1.0, 0)); g.add(mesh(new THREE.SphereGeometry(0.06, 10, 8), T('#ffc62e'), 0, 1.52, 0)); return g; }
// white mountains around the horizon
function hills(g, x, z, h, arc) { const G = new THREE.Group(); G.position.set(x, 0, z); const M = new THREE.MeshStandardMaterial({ color: '#dfe9f5', roughness: 1, flatShading: true }), N = arc ? 9 : 16; for (let k = 0; k < N; k++) { const a = arc ? 0 : k / N * Math.PI * 2, r = arc ? 0 : 62, geo = new THREE.ConeGeometry(12 + (k * 5) % 7, h * (0.7 + ((k * 7) % 5) * 0.14), 9, 5), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const n = Math.sin(p.getX(i) * 1.3 + k) * Math.cos(p.getZ(i) * 1.7 + k) * 1.1; p.setXYZ(i, p.getX(i) + n, p.getY(i) + n * 0.6, p.getZ(i) + n); } geo.computeVertexNormals(); const m = new THREE.Mesh(geo, M); m.position.set(arc ? (k - 4) * 13 : Math.cos(a) * r, h * 0.3, arc ? -(k % 3) * 6 : Math.sin(a) * r); G.add(m); } g.add(G); return G; }
// things on the way
const slIcon = {}; function slIconTex(e, bg) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = bg; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 7; x.stroke(); x.font = '70px "Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, 64, 70); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function slopeBadge(e, bg) { const g = new THREE.Group(), m = slIcon[e] || (slIcon[e] = new THREE.SpriteMaterial({ map: slIconTex(e, bg), depthWrite: false, transparent: true, fog: false })), s = new THREE.Sprite(m); s.scale.setScalar(1.15); s.position.y = 1.05; g.add(s); return g; }
let boostM = null; function slopeBoost() { if (!boostM) { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#1f7ad6'; x.fillRect(0, 0, 128, 256); for (let k = 0; k < 3; k++) { x.strokeStyle = k === 1 ? '#fff' : '#ffe36b'; x.lineWidth = 20; x.lineJoin = 'round'; x.beginPath(); x.moveTo(24, 92 + k * 72); x.lineTo(64, 46 + k * 72); x.lineTo(104, 92 + k * 72); x.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; boostM = new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.55, roughness: 0.4 }); } const g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 3.4), boostM); m.rotation.x = -Math.PI / 2; m.position.y = 0.035; g.add(m); return g; }
function slopeGate() { const g = new THREE.Group(); for (const x of [-1.35, 1.35]) { g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.7, 8), T('#2f6aa8'), x, 0.85, 0)); g.add(mesh(new THREE.PlaneGeometry(0.62, 0.42), T('#3f8fe0', { side: THREE.DoubleSide }), x + (x < 0 ? -0.3 : 0.3), 1.42, 0)); } return g; }
function slopeArch(txt, col) { const g = new THREE.Group(), W = T('#8a5a3c', { surf: 'wood' }); for (const s of [-1, 1]) { g.add(mesh(new THREE.CylinderGeometry(0.17, 0.2, 4.6, 12), W, s * 6.3, 2.3, 0)); g.add(mesh(new THREE.SphereGeometry(0.6, 16, 10), CT.mats.snow, s * 6.3, 0.05, 0, { s: [1, 0.5, 1] })); }
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 1024, 128); if (txt === 'סיום') for (const o of [0, 824]) for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) { x.fillStyle = (a + b) % 2 ? '#fff' : '#1b1d24'; x.fillRect(o + a * 33.4, b * 32, 33.4, 32); } x.fillStyle = '#fff'; x.font = 'bold 92px Rubik, "Segoe UI", Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(txt, 512, 70); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; g.add(mesh(new THREE.BoxGeometry(12.8, 1.5, 0.16), T(col), 0, 4.1, 0)); g.add(mesh(new THREE.PlaneGeometry(12.6, 1.4), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), 0, 4.1, 0.09, { cast: false })); g.add(mesh(new THREE.PlaneGeometry(12.6, 1.4), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), 0, 4.1, -0.09, { cast: false, ry: Math.PI })); g.add(mesh(new THREE.BoxGeometry(13.1, 0.2, 0.42), CT.mats.snow, 0, 4.95, 0)); return g; }
// the end of the run: a big gate, a chequered line, balloons and cheering children
function buildFinish() { if (slopeG.userData.fin) return slopeG.userData.fin; const g = new THREE.Group(); slopeG.add(g); g.add(slopeArch('סיום', '#c9483c'));
  const c = document.createElement('canvas'); c.width = 512; c.height = 64; const x = c.getContext('2d'); for (let a = 0; a < 32; a++) for (let b = 0; b < 4; b++) { x.fillStyle = (a + b) % 2 ? '#fff' : '#22242c'; x.fillRect(a * 16, b * 16, 16, 16); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; g.add(mesh(new THREE.PlaneGeometry(12.4, 1.6), new THREE.MeshStandardMaterial({ map: t }), 0, 0.03, 0, { rx: -Math.PI / 2, cast: false }));
  const BC = ['#e0483c', '#f2b52e', '#3f8fe0', '#3fae6a', '#9a5fc0'], bg = new THREE.SphereGeometry(0.26, 16, 12); for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const y = 2.6 + (k % 3) * 0.42 + Math.random() * 0.3, bx = s * 7.0 + (k % 3 - 1) * 0.36, bz = 0.35 + Math.floor(k / 3) * 0.3; g.add(mesh(bg, CT.mats.paint(BC[k % 5]), bx, y, bz, { s: [1, 1.2, 1] })); g.add(mesh(new THREE.CylinderGeometry(0.006, 0.006, y, 4), T('#ffffff'), bx * 0.5 + s * 3.5, y / 2, bz, { cast: false })); }
  const crowd = []; const L = [['boy', '#3f6b4a'], ['girl', '#8a3a4a'], ['boy', '#c07a2a'], ['girl', '#2f4d7a'], ['boy', '#6a4c9c'], ['girl', '#3f5f5a']]; L.forEach(([k, col], i) => { const q = new Char(k), s = i % 2 ? 1 : -1; q.setCoat(true, col); q.root.position.set(s * (4.9 + (i % 3) * 0.35), 0, -3.4 - Math.floor(i / 2) * 1.9); q.root.rotation.y = -s * 0.9 ; q.root.scale.setScalar(0.88 + (i % 3) * 0.06); g.add(q.root); crowd.push(q); });
  return (slopeG.userData.fin = { g, crowd }); }
function confetti(p, n = 30) { for (const c of ['#ff6a5a', '#ffd24a', '#5ab0ff', '#6fdc8c', '#d08cff']) sparkle(p, Math.ceil(n / 5), c, 4); }
const KINDS2 = { magnet: ['🧲', '#d8473e'], cocoa: ['☕', '#a8693a'], shield: ['🛡️', '#3f8fe0'] };
function takeObj(kind) { const pool = slopeG.userData.pool[kind], o = pool.find(q => !q.visible) || (() => { const n = kind === 'tree' || kind === 'side' ? slopeTree(kind === 'side' ? 1.2 + Math.random() * 0.7 : 0.66) : kind === 'star' ? slopeStar() : KINDS2[kind] ? slopeBadge(...KINDS2[kind]) : kind === 'bigstar' ? (() => { const g = slopeStar(); g.scale.setScalar(1.9); return g; })() : kind === 'boost' ? slopeBoost() : kind === 'gate' ? slopeGate() : kind === 'arch' ? slopeArch('עוד קצת!', '#2f6aa8') : kind === 'snowman' ? (() => { const g = new THREE.Group(); CT.snowman(g, 0, 0, 0.95); bake(g); return g; })() : kind === 'ramp' ? slopeRamp() : kind === 'pole' ? slopePole() : slopeRock(); slopeG.add(n); pool.push(n); return n; })(); o.visible = true; return o; }
function sledModel() { const g = new THREE.Group(), W = T('#b5703a', { surf: 'wood' }), M = CT.mats.chrome; for (const x of [-0.24, -0.08, 0.08, 0.24]) g.add(rbox(0.145, 0.035, 1.25, W, x, 0.25, 0)); for (const z of [-0.4, 0.4]) g.add(rbox(0.6, 0.04, 0.08, T('#d8473e'), 0, 0.215, z)); const c = new THREE.CatmullRomCurve3([[0, 0.03, -0.75], [0, 0.03, 0.45], [0, 0.07, 0.68], [0, 0.22, 0.84], [0, 0.36, 0.76], [0, 0.37, 0.62]].map(p => new THREE.Vector3(...p))); const geo = new THREE.TubeGeometry(c, 36, 0.024, 8); for (const x of [-0.29, 0.29]) { g.add(mesh(geo, M, x, 0, 0)); for (const z of [-0.4, 0.4]) g.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.2, 8), M, x, 0.12, z)); } g.add(mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.62, 8), T('#d8473e'), 0, 0.37, 0.62, { rz: Math.PI / 2 })); return g; }
function startSled() {
  if (mode !== 'play' || cine || sl) return;
  const t = TIER(); buildSlope(); dropCarry(); moveTo = null; autoNav = false; $('#prompt').classList.remove('on');
  sl = { t, y: 0, vy: 0, rampIn: 40, L: [420, 620, 820, 980][t], t0: 0, boost: 0, magnet: 0, shield: 0, extra: 0, wayIn: 26, gates: 0, chk: 0, v: [8, 10, 12, 14][t], acc: [0.08, 0.14, 0.2, 0.28][t], lives: [5, 4, 3, 3][t], stars: 0, d: 0, x: 0, steer: 0, hurt: 0, objs: [], next: 6, back: me.root.position.clone(), end: false };
  mode = 'sled'; report('event', 'sled start', `${innerWidth}x${innerHeight} touch:${'ontouchstart' in window}`);
  fadeDo(() => {
    slopeG.visible = true; slopeG.position.set(SLX, 0, 0); Object.values(slopeG.userData.pool).flat().forEach(o => o.visible = false);
    { const f = buildFinish(); f.g.position.set(0, 0, -sl.L); f.crowd.forEach(c => { c.pose = null; }); } me.root.position.set(SLX, 0, 0); me.heading = Math.PI; me.root.rotation.y = Math.PI; me.sit = true; me.sitDrop = 0.32;
    const sled = sledModel(); me.root.add(sled); sl.sledM = sled;
    for (let z = 6; z > -110; z -= 6) for (const sx of [-1, 1]) { const o = takeObj('pole'); o.position.set(sx * 6.5, 0, z); sl.objs.push({ o, side: true }); }
    for (let z = 4; z > -110; z -= 3.6) for (const sx of [-1, 1]) { const o = takeObj('side'); o.position.set(sx * (8.6 + Math.random() * 13), 0, z + Math.random() * 3); sl.objs.push({ o, side: true }); }
    document.body.classList.add('sledding'); const h = document.createElement('div'); h.id = 'sledHud'; h.innerHTML = `<div class="sh"><span id="slS">⭐ 0</span><span id="slL"></span><span id="slP"></span></div><div class="slbar"><i id="slB"></i><b id="slK">🛷</b><em>🏁</em></div><button class="slx" id="slX">✖ יציאה</button><button class="slb" id="slLft">◀</button><button class="slb" id="slRgt">▶</button>`; document.body.append(h);
    const hold = (el, d) => { el.onpointerdown = e => { e.preventDefault(); sl && (sl.steer = d); }; el.onpointerup = el.onpointerleave = el.onpointercancel = () => { sl && sl.steer === d && (sl.steer = 0); }; };
    hold(h.querySelector('#slLft'), -1); hold(h.querySelector('#slRgt'), 1); h.querySelector('#slX').onclick = () => { if (sl && !sl.end && !sl.fin) { sl.quit = true; endSled(); } };
    say(me, '', 'יאללה, עד קו הסיום! 🏁', 2000); sfx.whoosh();
  }, 450);
}
function sledTick(dt) {
  if (!sl || sl.end || !slopeG.visible || !sl.sledM || !$('#slS')) return;
  if (sl.fin) return finishTick(dt);
  const k = (keys.ArrowLeft || keys.KeyA ? -1 : 0) + (keys.ArrowRight || keys.KeyD ? 1 : 0), dir = k || sl.steer;
  sl.t0 += dt; sl.v += sl.acc * dt; sl.boost = Math.max(0, sl.boost - dt); sl.magnet = Math.max(0, sl.magnet - dt); sl.bk = (sl.bk || 0) + ((sl.boost > 0 ? 1 : 0) - (sl.bk || 0)) * Math.min(1, dt * 5); const ve = sl.v * (1 + sl.bk * 0.65); sl.d += ve * dt; sl.x = Math.max(-5.6, Math.min(5.6, sl.x + dir * (5.5 + sl.v * 0.15) * dt)); sl.hurt -= dt;
  const z = -sl.d; const G = 15; if (sl.y > 0 || sl.vy > 0) { sl.vy -= G * dt; sl.y = Math.max(0, sl.y + sl.vy * dt); if (sl.y === 0) { sl.vy = 0; sfx.boop(); sparkle(new THREE.Vector3(SLX + sl.x, 0.2, z), 18, '#ffffff'); } }
  me.root.position.set(SLX + sl.x, sl.y, z); sl.tilt = (sl.tilt || 0) + (-dir * 0.16 - (sl.tilt || 0)) * Math.min(1, dt * 8); me.root.rotation.z = -sl.tilt; me.root.rotation.x = sl.y > 0 ? Math.max(-0.35, Math.min(0.3, -sl.vy * 0.05)) : 0;
  { const T0 = slopeG.userData.trail; if (sl.y === 0 && sl.d - T0.d > 0.55 || sl.d < T0.d) { T0.d = sl.d; const m = new THREE.Matrix4(); for (const sx of [-0.29, 0.29]) { m.makeTranslation(sl.x + sx, 0.018, z + 0.3); T0.m.setMatrixAt(T0.i++ % 240, m); } T0.m.instanceMatrix.needsUpdate = true; if (dir) sparkle(new THREE.Vector3(SLX + sl.x + dir * -0.4, 0.15, z + 0.5), 2, '#ffffff'); } } me.root.rotation.y = Math.PI;
  slopeG.userData.ground.position.z = slopeG.userData.run.position.z = z - 80; slopeG.userData.far.position.z = z - 118;
  // a jump now and then: fly over the trees and catch the stars in the air
  sl.rampIn -= ve * dt; const left = sl.L - sl.d - 70; { const f = slopeG.userData.fin; f.g.visible = sl.L - sl.d < 130; if (f.g.visible) f.crowd.forEach((c, i) => { if (!c.pose && sl.L - sl.d < 60) c.setPose(i % 2 ? 'cheer' : 'wave', 1.5 + i * 0.1); c.update(dt); }); }
  if (sl.boost > 0 && Math.random() < dt * 40) sparkle(new THREE.Vector3(SLX + sl.x, 0.2, z + 1), 1, '#8fd0ff');
  if (sl.d >= sl.L) return startFinish();
  if (sl.rampIn <= 0 && left > 45) { sl.rampIn = 75 + Math.random() * 45; const o = takeObj('ramp'), x = -3.5 + Math.random() * 7; o.position.set(x, 0, z - 78); o.rotation.y = 0; sl.objs.push({ o, kind: 'ramp', x }); const T = sl.v * 0.9; for (let k = 1; k <= 3; k++) { const q = takeObj('star'), u = k / 4; q.position.set(x, 4 * 1.55 * u * (1 - u) + 0.2, z - 79 - T * u); q.rotation.y = 0; sl.objs.push({ o: q, kind: 'star', x, y: q.position.y }); } sl.next = Math.max(sl.next, 13); }
  // special things: speed arrows, magnet, cocoa, shield, snowmen to burst, gates to pass, a giant star
  sl.wayIn -= ve * dt; if (sl.wayIn <= 0 && left > 14) { sl.wayIn = [30, 27, 25, 23][sl.t] + Math.random() * 14; const r = Math.random(), kind = r < 0.32 ? 'boost' : r < 0.5 ? 'gate' : r < 0.66 ? 'snowman' : r < 0.77 ? 'magnet' : r < 0.86 ? 'bigstar' : r < 0.93 ? 'shield' : (sl.lives < [5, 4, 3, 3][sl.t] ? 'cocoa' : 'boost'), o = takeObj(kind), x = -3.8 + Math.random() * 7.6; o.position.set(x, 0, z - 74); o.rotation.y = 0; sl.objs.push({ o, kind, x }); sl.next = Math.max(sl.next, 7); }
  { const c = Math.floor(sl.d / sl.L * 3); if (c > sl.chk) { sl.chk = c; sfx.fanfare(); say(me, '', c === 1 ? 'שליש מהדרך! 💪' : 'כמעט שם! 🏁', 1500); confetti(new THREE.Vector3(SLX, 3, z - 6), 20); } }
  // new things ahead
  sl.next -= ve * dt;
  if (sl.next <= 0 && left > 12) { sl.next = (5 + Math.random() * 6) * [1.4, 1.1, 0.95, 0.8][sl.t];
    const kind = Math.random() < 0.32 ? 'star' : Math.random() < 0.7 ? 'tree' : 'rock', o = takeObj(kind), x = -5 + Math.random() * 10; o.position.set(x, 0, z - 70); o.rotation.y = Math.random() * 6; sl.objs.push({ o, kind, x });
    if (sl.t >= 2 && Math.random() < 0.35) { const o2 = takeObj('tree'), x2 = Math.abs(x) > 2 ? -x * 0.6 : x + (x > 0 ? -4 : 4); o2.position.set(x2, 0, z - 74); sl.objs.push({ o: o2, kind: 'tree', x: x2 }); } }
  for (const s of sl.objs) { if (s.side && s.o.position.z > z + 10) s.o.position.z -= 112;
    if (s.kind === 'star' || s.kind === 'bigstar') s.o.rotation.y += dt * 3;
    if (KINDS2[s.kind]) s.o.position.y = Math.sin(performance.now() / 260) * 0.12;
    if (sl.magnet > 0 && (s.kind === 'star' || s.kind === 'bigstar') && !s.gone && s.o.position.z > z - 9 && s.o.position.z < z + 1) { const q = Math.min(1, dt * 7); s.x += (sl.x - s.x) * q; s.o.position.x = s.x; s.y = (s.y || 0) + (sl.y - (s.y || 0)) * q; s.o.position.y = s.y; }
    if (s.kind === 'gate') { if (!s.used && s.o.position.z > z - 0.3) { s.used = true; if (Math.abs(s.x - sl.x) < 1.35) { sl.gates++; sl.stars += 2; sfx.star(); sparkle(new THREE.Vector3(SLX + s.x, 1.2, z), 16, '#5ab0ff'); plusAt(me.root.position.clone().add(new THREE.Vector3(0, 2.3, 0)), '', 'שער! +2⭐'); } } continue; }
    if (s.kind === 'boost') { if (!s.used && sl.y < 0.4 && Math.abs(s.o.position.z - z) < 1.8 && Math.abs(s.x - sl.x) < 1.15) { s.used = true; sl.boost = 2.4; sfx.whoosh(); say(me, '', 'טורבו! 🚀', 1000); } continue; }
    if (s.kind === 'ramp') { if (!s.used && sl.y === 0 && Math.abs(s.o.position.z - z) < 1.2 && Math.abs(s.x - sl.x) < 1.3) { s.used = true; sl.vy = 6.7; sl.y = 0.3; sfx.whoosh(); say(me, '', 'יוהו! 🎉', 900); } continue; }
    if (s.kind !== 'star' && s.kind !== 'bigstar' && sl.y > 0.75) continue; if (s.kind === 'star' && Math.abs((s.y || 0) - sl.y) > 1.1) continue;
    if (!s.side && !s.gone && Math.abs(s.o.position.z - z) < 0.75 && Math.abs(s.x - sl.x) < (s.kind === 'tree' || s.kind === 'rock' ? 0.85 : 1.05)) {
      const at = new THREE.Vector3(SLX + s.x, 1.1, z), up = (t) => plusAt(me.root.position.clone().add(new THREE.Vector3(0, 2.3, 0)), '', t);
      if (s.kind === 'star') { s.gone = true; s.o.visible = false; sl.stars++; sfx.coin(); sparkle(new THREE.Vector3(SLX + s.x, 1, z), 12, '#ffd24a'); }
      else if (s.kind === 'bigstar') { s.gone = true; s.o.visible = false; sl.stars += 5; sfx.star(); sparkle(at, 30, '#ffd24a'); up('+5⭐'); }
      else if (s.kind === 'magnet') { s.gone = true; s.o.visible = false; sl.magnet = 7; sfx.star(); sparkle(at, 16, '#ff8a7a'); up('מגנט לכוכבים! 🧲'); }
      else if (s.kind === 'cocoa') { s.gone = true; s.o.visible = false; sl.lives = Math.min([5, 4, 3, 3][sl.t], sl.lives + 1); sfx.star(); sparkle(at, 16, '#ffb070'); up('שוקו חם! +❤️'); }
      else if (s.kind === 'shield') { s.gone = true; s.o.visible = false; sl.shield = 1; sfx.star(); sparkle(at, 16, '#8fd0ff'); up('מגן! 🛡️'); }
      else if (s.kind === 'snowman') { s.gone = true; s.o.visible = false; sl.stars += 1; sfx.pop(); sparkle(at, 40, '#ffffff', 4); up('פוף! ⛄ +1⭐'); }
      else if (sl.hurt <= 0 && (sl.shield > 0 || sl.boost > 0.3)) { sl.shield = sl.boost > 0.3 ? sl.shield : 0; s.gone = true; s.o.visible = false; sfx.pop(); sparkle(at, 30, '#ffffff', 4); up('עברנו! 💨'); }
      else if (sl.hurt <= 0) { if (sl.t > 0 || sl.lives > 1) sl.lives--; // the little ones never fall out
        sl.hurt = 1.2; sl.v *= 0.6; sfx.boop(); sparkle(me.root.position.clone().add(new THREE.Vector3(0, 1, 0)), 20, '#ffffff'); say(me, '', sl.lives > 0 ? 'אופס! 😵' : 'נפלתי לשלג! ⛄', 1200); } } }
  sl.objs = sl.objs.filter(s => { if (!s.side && (s.o.position.z > z + 2.2 || s.gone)) { s.o.visible = false; return false; } return true; });
  me.root.visible = sl.hurt <= 0 || Math.floor(performance.now() / 110) % 2 === 0;
  $('#slS').textContent = `⭐ ${sl.stars}`; $('#slL').textContent = '❤️'.repeat(Math.max(0, sl.lives)); $('#slP').textContent = (sl.boost > 0 ? '🚀' : '') + (sl.magnet > 0 ? '🧲' : '') + (sl.shield ? '🛡️' : ''); { const q = Math.min(100, sl.d / sl.L * 100); $('#slB').style.width = q + '%'; $('#slK').style.left = q + '%'; }
  if (sl.lives <= 0) endSled();
}
// crossing the line: slide to a stop, stand up, and everybody cheers
function startFinish() {
  sl.fin = 0.001; me.root.visible = true; sl.y = 0; me.root.position.y = 0; me.root.rotation.x = 0; sfx.fanfare(); Object.entries(slopeG.userData.pool).forEach(([k, l]) => { if (k !== 'side' && k !== 'pole') l.forEach(o => { o.visible = false; }); }); sl.objs = sl.objs.filter(s => s.side);
  const h = $('#sledHud'); h.classList.add('done'); h.insertAdjacentHTML('beforeend', `<div class="slfin">🏁 ${G('הגעת', 'הגעת')} לסיום!<small>⭐ ${sl.stars} · ⏱ ${Math.round(sl.t0)} שניות</small></div>`); speak('כל הכבוד! הגעת לקו הסיום!', voiceOn());
}
function finishTick(dt) {
  const v0 = sl.fin; sl.fin += dt; const v = Math.max(0, 9 * (1 - sl.fin / 1.5)); sl.d += v * dt; const z = -sl.d, p = me.root.position; sl.x += (0 - sl.x) * Math.min(1, dt * 2); p.set(SLX + sl.x, 0, z); me.root.rotation.z = 0;
  if (v > 0) sparkle(new THREE.Vector3(SLX + sl.x + (Math.random() - 0.5), 0.2, z), 2, '#ffffff');
  if (v0 < 1.6 && sl.fin >= 1.6) { me.sit = false; sl.sledM.position.x = 0.9; me.setPose('cheer', 3.4); sfx.star(); } // up, next to the sled
  if (Math.floor(v0 / 0.7) !== Math.floor(sl.fin / 0.7)) { confetti(new THREE.Vector3(SLX + (Math.random() - 0.5) * 7, 2.6 + Math.random() * 1.5, z - 1 - Math.random() * 2), 35); if (sl.fin > 1.2) sfx.pop(); }
  for (const c of slopeG.userData.fin.crowd) { if (!c.pose) c.setPose('cheer', 1.4 + Math.random()); c.update(dt); }
  if (sl.fin > 5.6) endSled();
}
function endSled() {
  const won = !!sl.fin, part = Math.min(1, sl.d / sl.L), bonus = won ? 200 + sl.lives * 20 + Math.max(0, Math.round((sl.L / [8, 10, 12, 14][sl.t] - sl.t0) * 5)) : 0;
  report('event', 'sled end', `d=${Math.round(sl.d)}/${sl.L} stars=${sl.stars} won=${won} t=${Math.round(sl.t0)}`); sl.end = true;
  const score = Math.floor(Math.min(sl.d, sl.L)) + sl.stars * 10 + bonus, stars = won ? (sl.stars >= [8, 14, 18, 20][sl.t] ? 3 : 2) : part >= 0.5 ? 1 : 0, text = won ? `הגעת לקו הסיום עם ${sl.stars} כוכבים — ${score} נקודות!` : `עברת ${Math.round(part * 100)} אחוז מהמסלול ואספת ${sl.stars} כוכבים. בפעם הבאה עד הסוף!`;
  setTimeout(() => fadeDo(() => {
    const h = $('#sledHud'); if (h) h.remove(); document.body.classList.remove('sledding'); me.root.remove(sl.sledM); me.sit = false; me.root.rotation.z = me.root.rotation.x = 0; me.root.position.y = 0; me.root.visible = true; slopeG.visible = false;
    me.root.position.copy(sl.back); camTarget.copy(me.root.position); sl = null; slopeG.userData.fin.g.visible = false; me.pose = null; mode = 'play'; gameEnd('sled', score, stars, text);
  }, 450), won ? 100 : 700);
}
/* ---------- more games in the world itself: skating on the frozen lake, and the snowball field ---------- */
let zg = null; // the running zone game
function zoneHud(html) { document.body.classList.add('sledding'); const h = document.createElement('div'); h.id = 'sledHud'; h.innerHTML = `<div class="sh">${html}</div><button class="slx" id="slX">✖ יציאה</button>`; document.body.append(h); h.querySelector('#slX').onclick = () => { if (zg && !zg.end) zg.left = 0; }; return h; }
function zoneLeave(id, score, stars, text) {
  report('event', id + ' end', `score=${score}`);
  setTimeout(() => fadeDo(() => { const h = $('#sledHud'); if (h) h.remove(); document.body.classList.remove('sledding'); if (zg.cleanup) zg.cleanup(); zg.g.visible = false; me.root.rotation.z = 0; me.root.visible = true; me.root.position.copy(zg.back); camTarget.copy(me.root.position); zg = null; mode = 'play'; gameEnd(id, score, stars, text); }, 450), 700);
}
const zoneTree = (g, x, z, s = 1.2) => { const t = slopeTree(s); t.position.set(x, 0, z); g.add(t); };
const zoneGround = g => { const m = new THREE.Mesh(new THREE.PlaneGeometry(170, 170), T('#dfe8f6', { surf: 'snow' })); m.rotation.x = -Math.PI / 2; m.position.y = -0.01; m.receiveShadow = true; g.add(m); };
function hut(g, x, z, ry, sign) { const h = new THREE.Group(); h.position.set(x, 0, z); h.rotation.y = ry; g.add(h); const L = T('#a8703f', { surf: 'siding', surfOpt: { size: 1.4 } }); CT.BX(h, 4.2, 2.6, 3, L, 0, 1.3, 0); for (const sd of [-1, 1]) CT.B(h, 4.9, 0.16, 2.35, T('#6b4a34', { surf: 'roof' }), 0, 3.15, sd * 0.95, { rx: sd * 0.62 }); for (const sd of [-1, 1]) CT.B(h, 4.95, 0.2, 2.2, CT.mats.snow, 0, 3.3, sd * 0.9, { rx: sd * 0.62, r: 0.45 }); const s = new THREE.Shape(); s.moveTo(-1.5, 0); s.lineTo(1.5, 0); s.lineTo(0, 1.05); s.closePath(); const gg = new THREE.ExtrudeGeometry(s, { depth: 4.2, bevelEnabled: false }); gg.translate(0, 0, -2.1); h.add(mesh(gg, L, 0, 2.6, 0, { ry: Math.PI / 2 })); CT.win(h, -1.1, 1.45, 1.5, 0.9, 1.0, { lit: true, shutter: '#4f7f78' }); CT.B(h, 0.95, 2.0, 0.08, T('#6b4028', { surf: 'wood' }), 0.95, 1.0, 1.5); CT.PL(h, 0.5, 0.6, CT.mats.lit, 0.95, 1.45, 1.55); CT.PL(h, 2.6, 0.38, CT.signMat(sign, '#6b4028'), 0, 2.4, 1.56); CT.icicles(h, -2.3, 2.3, 2.5, 1.95); }

/* the frozen lake: glide and collect the stars before time runs out */
const RKX = 420, rink = { g: null };
function buildRink() {
  if (rink.g) return rink.g; const g = rink.g = new THREE.Group(); g.visible = false; g.position.set(RKX, 0, 0); scene.add(g);
  zoneGround(g); hills(g, 0, 0, 17);
  const ice = new THREE.Mesh(new THREE.CircleGeometry(13, 72), new THREE.MeshStandardMaterial({ color: '#9fcbe4', envMapIntensity: 1.25 })); ice.material = T('#9ecbe6', { surf: 'ice', envMapIntensity: 1.3 }); ice.rotation.x = -Math.PI / 2; ice.position.y = 0.02; ice.scale.set(1.36, 1, 1); ice.receiveShadow = true; g.add(ice);
  for (let k = 0; k < 26; k++) { const a = k / 26 * Math.PI * 2; const l = mesh(new THREE.TorusGeometry(rnd(0.8, 3), 0.012, 3, 40, rnd(0.6, 2.6)), new THREE.MeshBasicMaterial({ color: '#e4f3fb' }), Math.cos(a) * rnd(2, 11), 0.024, Math.sin(a) * rnd(1, 8), { rx: -Math.PI / 2, rz: a * 3, cast: false }); g.add(l); }
  for (let k = 0; k < 46; k++) { const a = k / 46 * Math.PI * 2, z = Math.sin(a); if (z > 0.35) continue; zoneTree(g, Math.cos(a) * rnd(24, 34), z * rnd(19, 30), rnd(1.2, 2.1)); }
  for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2, b = (k + 1) / 40 * Math.PI * 2; CT.ridge(g, Math.cos(a) * 18.5, Math.sin(a) * 13.7, Math.cos(b) * 18.5, Math.sin(b) * 13.7, 0.8, 0.5); }
  for (let k = 0; k < 12; k++) { const a = Math.PI + k / 11 * Math.PI; CT.lamp(g, Math.cos(a) * 20.3, Math.sin(a) * 15.6); }
  hut(g, -9, -18.5, 0.12, 'מחליקיים להשאלה'); CT.bench(g, 0, -16.2, 0); CT.bench(g, 5, -16.4, -0.1); CT.snowman(g, 10, -16.6, 1.3); bake(g, { chunk: 30 });
  return g;
}
const rnd = (a, b) => a + Math.random() * (b - a);
function startRink() {
  if (mode !== 'play' || cine || zg) return; const t = TIER(); buildRink(); dropCarry(); moveTo = null; autoNav = false; $('#prompt').classList.remove('on');
  zg = { id: 'skate', g: rink.g, t, left: [50, 45, 45, 45][t], score: 0, n: 0, vx: 0, vz: 0, x: 0, z: 6, stars: [], cones: [], back: me.root.position.clone(), aim: null, end: false };
  mode = 'zone'; report('event', 'skate start', '');
  fadeDo(() => {
    rink.g.visible = true; me.root.position.set(RKX, 0, 6); me.heading = Math.PI; me.root.rotation.y = Math.PI;
    const blades = me.knees.map(k => { const b = rbox(0.022, 0.05, 0.4, CT.mats.chrome, 0, -me.shin - 0.12, 0.05); k.add(b); return b; }); zg.cleanup = () => { blades.forEach(b => b.parent.remove(b)); me.speed = 0; me.glide = false; me.root.position.y = 0; canvas.removeEventListener('pointerdown', pd); removeEventListener('pointermove', pm); removeEventListener('pointerup', pu); };
    for (let k = 0; k < 3; k++) rinkStar();
    for (let k = 0; k < [1, 2, 3, 4][t]; k++) { const ch = new Char(P.kind === 'girl' ? 'girl' : 'boy', { outfit: 'check' }); ch.setCoat(true, ['#3f6b4a', '#8a3a4a', '#6a4c9c', '#c07a2a'][k]); const c = ch.root; c.position.y = 0.03; rink.g.add(c); const o = { m: c, ch, // other children skating around: careful!
      a: rnd(0, 6), r: rnd(4, 9), s: rnd(0.3, 0.55) * (t < 1 ? 0.6 : 1) * (k % 2 ? 1 : -1) }; zg.cones.push(o); }
    zoneHud(`<span id="zS">⭐ 0</span><span id="zT"></span>`);
    const pd = e => { if (e.target !== canvas) return; zg && (zg.aim = [e.clientX, e.clientY]); }, pm = e => { if (zg && zg.aim) zg.aim = [e.clientX, e.clientY]; }, pu = () => { zg && (zg.aim = null); };
    canvas.addEventListener('pointerdown', pd); addEventListener('pointermove', pm); addEventListener('pointerup', pu);
    say(me, '', 'מחליקים! ⛸️ אוספים את הכוכבים', 2000); sfx.whoosh();
  }, 450);
}
function rinkStar() { const s = slopeStar(), big = Math.random() < 0.14; s.userData.n = big ? 3 : 1; s.scale.setScalar(big ? 2 : 1.2); let x, z; do { x = rnd(-15, 15); z = rnd(-11, 11); } while ((x * x) / 225 + (z * z) / 121 > 0.8 || Math.hypot(x - zg.x, z - zg.z) < 4); s.position.set(x, 0, z); rink.g.add(s); zg.stars.push(s); }
function rinkTick(dt) {
  if (!zg || zg.id !== 'skate' || zg.end || !$('#zS')) return; const t = zg.t;
  let ix = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0), iz = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
  if (zg.aim) { const dx = zg.aim[0] - innerWidth / 2, dy = zg.aim[1] - innerHeight * 0.55, l = Math.hypot(dx, dy); if (l > 20) { ix = dx / l; iz = dy / l; } }
  const l = Math.hypot(ix, iz); if (l) { ix /= l; iz /= l; }
  const acc = [9, 8, 7, 6.5][t], grip = [2.2, 1.5, 1.0, 0.7][t]; // the bigger, the more slippery
  zg.vx += ix * acc * dt; zg.vz += iz * acc * dt; const f = Math.exp(-grip * dt); zg.vx *= f; zg.vz *= f;
  const sp = Math.hypot(zg.vx, zg.vz), maxS = 7.5; if (sp > maxS) { zg.vx *= maxS / sp; zg.vz *= maxS / sp; }
  zg.x += zg.vx * dt; zg.z += zg.vz * dt; const e = (zg.x * zg.x) / (17 * 17) + (zg.z * zg.z) / (12.5 * 12.5); if (e > 1) { const k = 1 / Math.sqrt(e); zg.x *= k; zg.z *= k; zg.vx *= -0.5; zg.vz *= -0.5; sfx.boop(); }
  me.root.position.set(RKX + zg.x, 0.04, zg.z); me.speed = l ? Math.min(1.6, 0.6 + sp * 0.18) : 0; if (sp > 4.5 && Math.random() < dt * 14) sparkle(new THREE.Vector3(RKX + zg.x, 0.08, zg.z), 1, '#ffffff'); if (sp > 0.3) { const h = Math.atan2(zg.vx, zg.vz); let d = h - me.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); me.root.rotation.y += d * Math.min(1, dt * 8); } me.root.rotation.z = -ix * 0.15;
  for (const c of zg.cones) { c.a += c.s * dt; c.m.position.set(Math.cos(c.a) * c.r * 1.3, 0.03, Math.sin(c.a) * c.r); c.m.rotation.y = Math.atan2(-Math.sin(c.a) * 1.3 * c.s, Math.cos(c.a) * c.s); c.m.rotation.z = c.s * 0.25; c.ch.speed = 0.9; c.ch.update(dt * 0.55); if (Math.hypot(c.m.position.x - zg.x, c.m.position.z - zg.z) < 0.7 && !zg.hurt) { zg.hurt = 1; zg.vx *= -0.8; zg.vz *= -0.8; zg.score = Math.max(0, zg.score - 1); sfx.boop(); say(me, '', 'אופס! 🙃', 900); } }
  zg.hurt = Math.max(0, (zg.hurt || 0) - dt);
  for (let i = zg.stars.length - 1; i >= 0; i--) { const s = zg.stars[i]; s.rotation.y += dt * 3; if (Math.hypot(s.position.x - zg.x, s.position.z - zg.z) < 0.9) { rink.g.remove(s); zg.stars.splice(i, 1); zg.score += s.userData.n; if (s.userData.n > 1) say(me, '', 'כוכב ענק! שווה 3 ⭐', 1100); sfx.coin(); sparkle(new THREE.Vector3(RKX + s.position.x, 1, s.position.z), 14, '#ffd24a'); rinkStar(); } }
  zg.left -= dt; $('#zS').textContent = `⭐ ${zg.score}`; $('#zT').textContent = `⏱ ${Math.ceil(Math.max(0, zg.left))}`;
  if (zg.left <= 0) { zg.end = true; const g = [[6, 10, 14], [8, 13, 18], [9, 14, 20], [10, 16, 22]][t], stars = zg.score >= g[2] ? 3 : zg.score >= g[1] ? 2 : zg.score >= g[0] ? 1 : 0; for (const s of zg.stars) rink.g.remove(s); for (const c of zg.cones) rink.g.remove(c.m); zoneLeave('skate', zg.score * 10, stars, `אספת ${zg.score} כוכבים על הקרח! ⛸️`); }
}

/* the snowball field: targets pop up around you; tap them to throw */
const FLX = 520, field = { g: null, posts: [] };
function buildField() {
  if (field.g) return field.g; const g = field.g = new THREE.Group(); g.visible = false; g.position.set(FLX, 0, 0); scene.add(g);
  zoneGround(g); hills(g, 0, 0, 18); const S = CT.mats.snow;
  for (let k = 0; k < 40; k++) { const a = Math.PI + (k / 39) * Math.PI; zoneTree(g, Math.cos(a) * rnd(20, 32), Math.sin(a) * rnd(17, 28) - 2, rnd(1.3, 2.2)); }
  for (let k = 0; k < 9; k++) { const x = -9 + k * 2.25, z = -4.5 - (k % 3) * 2.4; for (let q = 0; q < 4; q++) CT.B(g, 0.5, 0.36, 0.42, S, x - 0.78 + q * 0.52, 0.17, z + 0.75, { r: 0.3 }); for (let q = 0; q < 3; q++) CT.B(g, 0.5, 0.34, 0.4, S, x - 0.52 + q * 0.52, 0.5, z + 0.75, { r: 0.3 }); for (const q of [-0.52, 0.52]) CT.B(g, 0.32, 0.22, 0.34, S, x + q, 0.76, z + 0.75, { r: 0.3 }); field.posts.push([x, z]); }
  hut(g, -13, -11, 0.5, 'שדה השלג'); CT.snowman(g, 11.4, -6.5, 1.35, '#2f6aa8'); CT.snowman(g, -11.6, -4.2, 1.1); for (let k = 0; k < 7; k++) CT.SP(g, 0.14, S, 3 + (k % 3) * 0.27, 0.12 + (k > 2 ? k > 4 ? 0.42 : 0.21 : 0), 2.6 + (k % 2) * 0.1); for (let q = 0; q < 7; q++) CT.B(g, 0.6, 0.42, 0.42, S, 0.4 + q * 0.62, 0.2, 1.9, { r: 0.3 });
  for (const x of [-12, 12]) CT.lamp(g, x, -9); bake(g, { chunk: 30 });
  return g;
}
function startField() {
  if (mode !== 'play' || cine || zg) return; const t = TIER(); buildField(); dropCarry(); moveTo = null; autoNav = false; $('#prompt').classList.remove('on');
  zg = { id: 'snowball', g: field.g, t, left: 40, score: 0, hits: 0, combo: 0, tg: [], balls: [], next: 0.6, back: me.root.position.clone(), end: false };
  mode = 'zone'; report('event', 'snowball start', '');
  fadeDo(() => {
    field.g.visible = true; me.root.position.set(FLX + 2.2, 0, 3.2); me.heading = Math.PI; me.root.rotation.y = Math.PI;
    zoneHud(`<span id="zS">🎯 0</span><span id="zT"></span>`);
    const pd = e => { if (e.target !== canvas || !zg) return; const v = new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(v, camera); const hits = ray.intersectObjects(zg.tg.map(q => q.m), true); let p; if (hits.length) p = hits[0].point; else { p = new THREE.Vector3(); if (!ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), 6), p)) return; } throwBall(p); };
    canvas.addEventListener('pointerdown', pd); zg.cleanup = () => { canvas.removeEventListener('pointerdown', pd); for (const q of zg.tg) field.g.remove(q.m); };
    say(me, '', 'לוחצים על המטרות כדי לזרוק! ❄️', 2200); sfx.whoosh();
  }, 450);
}
function throwBall(p) { const b = mesh(new THREE.SphereGeometry(0.16, 10, 8), T('#ffffff')); scene.add(b); const from = me.root.position.clone().add(new THREE.Vector3(0.3, 1.5, -0.3)); zg.balls.push({ b, from, to: p.clone(), t: 0, dur: Math.max(0.25, from.distanceTo(p) / 22) }); me.setPose('give', 0.4); sfx.whoosh(); }
function fieldTick(dt) {
  if (!zg || zg.id !== 'snowball' || zg.end || !$('#zS')) return; const t = zg.t, life = [2.4, 1.9, 1.5, 1.15][t];
  zg.next -= dt;
  if (zg.next <= 0) { zg.next = rnd(0.5, 1.0) * [1.2, 1, 0.85, 0.7][t]; const free = field.posts.filter(([x, z]) => !zg.tg.some(q => q.px === x)); if (free.length) { const [x, z] = free[Math.floor(Math.random() * free.length)], kid = t > 0 && Math.random() < 0.18, gold = !kid && Math.random() < 0.12;
    const m = new THREE.Group(); if (kid) { const c = new Char(Math.random() < 0.5 ? 'boy' : 'girl'); c.setCoat(true, ['#3f6b4a', '#8a3a4a', '#2f4d7a'][Math.floor(Math.random() * 3)]); c.setPose('wave', 9); for (let q = 0; q < 6; q++) c.update(0.06); c.root.scale.setScalar(0.85); m.add(c.root); const sg = mesh(new THREE.PlaneGeometry(1.1, 0.36), new THREE.MeshBasicMaterial({ map: zoneSign('לא אותי! 🙂') }), 0, 2.2, 0.1); m.add(sg); }
    else { m.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 6), T('#6b4630'), 0, 0.6, 0)); for (const [r, c, dz] of [[0.55, gold ? '#f0b941' : '#e05a4f', 0], [0.4, '#ffffff', 0.01], [0.25, gold ? '#f0b941' : '#e05a4f', 0.02], [0.1, '#ffffff', 0.03]]) m.add(mesh(new THREE.CylinderGeometry(r, r, 0.04, 20), T(c), 0, 1.5, dz, { rx: Math.PI / 2 })); }
    m.scale.setScalar(kid ? 1 : 1.45); m.position.set(x, -2, z); field.g.add(m); zg.tg.push({ m, px: x, kid, gold, t: 0, life: life * (gold ? 0.75 : 1), vx: t >= 2 && !kid ? rnd(-1, 1) * (t - 1) : 0 }); } }
  for (const q of zg.tg) { q.t += dt; const up = Math.min(1, q.t * 5, (q.life - q.t) * 5); q.m.position.y = -2 + up * 2; q.m.position.x += q.vx * dt; }
  zg.tg = zg.tg.filter(q => { if (q.t < q.life) return true; field.g.remove(q.m); return false; });
  for (const b of zg.balls) { b.t += dt / b.dur; const k = Math.min(1, b.t); b.b.position.lerpVectors(b.from, b.to, k); b.b.position.y += Math.sin(k * Math.PI) * 1.2;
    if (b.t >= 1 && !b.done) { b.done = true; scene.remove(b.b); const hit = zg.tg.find(q => { const w = q.m.getWorldPosition(new THREE.Vector3()); return Math.hypot(w.x - b.to.x, (w.y + 1.5 * q.m.scale.x) - b.to.y) < (q.kid ? 0.9 : 1.0) && q.t < q.life - 0.1; });
      if (hit) { field.g.remove(hit.m); zg.tg.splice(zg.tg.indexOf(hit), 1); if (hit.kid) { zg.score = Math.max(0, zg.score - 15); zg.combo = 0; sfx.boop(); say(me, '', 'סליחה! 😅', 900); } else { zg.combo++; zg.hits++; const pts = (hit.gold ? 30 : 10) + Math.min(20, (zg.combo - 1) * 2); zg.score += pts; sfx.pop(); sparkle(b.to.clone(), 16, hit.gold ? '#ffd24a' : '#ffffff'); } }
      else { zg.combo = 0; sparkle(b.to.clone(), 6, '#ffffff'); } } }
  zg.balls = zg.balls.filter(b => !b.done);
  zg.left -= dt; $('#zS').textContent = `🎯 ${zg.score}${zg.combo > 2 ? ` · רצף ×${zg.combo}` : ''}`; $('#zT').textContent = `⏱ ${Math.ceil(Math.max(0, zg.left))}`;
  if (zg.left <= 0) { zg.end = true; const g = [[60, 120, 180], [100, 200, 300], [150, 280, 420], [200, 360, 520]][t], stars = zg.score >= g[2] ? 3 : zg.score >= g[1] ? 2 : zg.score >= g[0] ? 1 : 0; zoneLeave('snowball', zg.score, stars, `פגעת ב־${zg.hits} מטרות — ${zg.score} נקודות!`); }
}
function zoneSign(txt) { const signCache = zoneSign.c || (zoneSign.c = {}); if (signCache[txt]) return signCache[txt]; const c = document.createElement('canvas'); c.width = 256; c.height = 84; const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 84); x.strokeStyle = '#e05a4f'; x.lineWidth = 6; x.strokeRect(3, 3, 250, 78); x.fillStyle = '#c0392b'; x.font = 'bold 34px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(txt, 128, 44); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (signCache[txt] = t); }
/* ---------- family life: Ima, Abba and the children move around the house, each doing something ---------- */
const PI = Math.PI;
const ACTS = {
  ima: [['kitchen', 5.55, -1.75, PI, 0], ['parents', 5.3, -10.9, 0.3, 0], ['living', -10.0, 3.0, 0.6, 0], ['dining', -1.9, 3.5, 0.3, 0], ['entrance', -0.9, 6.6, 0, 0], ['kitchen', 8.6, 1.2, -1.2, 0]],
  abba: [['living', -4.65, -1.6, 0, 0.36], ['dining', 1.6, -0.05, 0, 0.06], ['living', -8.6, -1.2, 1.4, 0], ['hall', 2.0, -4.3, 0, 0], ['entrance', 0.6, 7.4, PI, 0]],
  kid: [['girls', -2.1, -7.3, 0.4, 0], ['boys', -8.4, -7.2, -0.3, 0], ['dining', -0.6, -0.05, 0, 0.06], ['dining', 0.5, 2.05, PI, 0.06], ['living', -6.2, 3.4, -0.8, 0], ['living', -6.6, 1.2, 2.6, 0], ['kitchen', 7.2, 0.6, 1.6, 0], ['hall', -3.2, -4.2, 0.3, 0], ['street', -6.0, 7.9, 0.4, 0], ['street', 0.5, 29.5, 2.2, 0], ['street', -3.5, 26.5, -0.6, 0]],
  cousin: [['street', -3.4, 10.7, 0.2, 0], ['street', -10.5, 10.8, 0.3, 0], ['street', 3.4, 27.2, -2.6, 0], ['street', -7.5, 26.6, 2.6, 0], ['street', 14.5, 11.0, -0.2, 0], ['street', 8.2, 26.4, 2.8, 0]],
};
const life = [];
function lifeInit() {
  life.length = 0;
  life.push({ c: ima, n: NPC.ima, who: 'ima', t: 20 + Math.random() * 20 }, { c: abba, n: NPC.abba, who: 'abba', t: 30 + Math.random() * 30 });
  for (const s of sibs) life.push({ c: s.c, n: s.n, who: 'kid', sib: s, own: s.p.kind === 'girl' ? 'girls' : 'boys', t: 15 + Math.random() * 40 });
  for (const s of cous) life.push(cousinLife(s));
  NPC.ima.present = true; NPC.abba.present = true; ima.root.position.set(5.55, 0, -1.75); NPC.ima.room = 'kitchen';
}
function lifeTaken(a, self) { return life.some(m => m !== self && m.act && m.act[1] === a[1] && m.act[2] === a[2]); }
function lifeTick(dt) {
  if (!P || seq || mode === 'menu') return;
  for (const m of life) {
    const c = m.c, p = c.root.position; if (m.hold) continue;
    if (m.path && m.path.length) { // walking somewhere
      const g = m.path[0], dx = g.x - p.x, dz = g.z - p.z, d = Math.hypot(dx, dz), v = 1.7;
      if (d < 0.12) { m.path.shift(); if (m.path.length) continue; }
      if (m.path.length) { const k = Math.min(1, v * dt / d); p.x += dx * k; p.z += dz * k; c.speed = v; const h = Math.atan2(dx, dz); let dh = h - c.root.rotation.y; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); c.root.rotation.y += dh * Math.min(1, dt * 8); c.heading = c.root.rotation.y;
      const r = roomAt(W.rooms, p.x, p.z); if (r && r.id !== m.n.room) { m.n.room = r.id; npcVis(); if (m.who === 'kid') { const o = r.id === 'street'; if (!!c.coatOn !== o) c.setCoat(o, COATS[m.sib.p.kind === 'girl' ? 'girl' : 'boy'][(m.sib.p.coat | 0) % 3][0]); } }
      }
      if (!m.path.length) { const a = m.act; p.set(a[1], 0, a[2]); c.speed = 0; c.heading = a[3]; c.root.rotation.y = a[3]; if (a[4]) { c.sit = true; c.sitDrop = a[4]; m.n.fixed = true; } m.n.room = a[0]; npcVis(); }
      continue;
    }
    if (MS && MS.heldBy(c)) continue; m.t -= dt; if (m.t > 0) continue;
    m.t = 45 + Math.random() * 60;
    if (carry && ERR[carry] && ((ERR[carry].by === m.who) || (ERR[carry].by === 'sib' && m.sib && m.sib.p.id === planDay().sib))) continue; // stay put while someone brings you something
    let opts = ACTS[m.who].filter(a => !lifeTaken(a, m) && Math.hypot(a[1] - p.x, a[2] - p.z) > 1);
    if (m.who === 'kid') opts = opts.filter(a => a[0] !== (m.own === 'girls' ? 'boys' : 'girls'));
    if (!opts.length) continue;
    const a = opts[Math.floor(Math.random() * opts.length)], path = findPath(p, { x: a[1], z: a[2] });
    if (!path) continue; c.sit = false; m.n.fixed = false; m.act = a; m.path = path;
  }
  // the places where you talk to them follow them
  const face = (c, sp) => { sp.x = c.root.position.x + Math.sin(c.root.rotation.y) * 0.9; sp.z = c.root.position.z + Math.cos(c.root.rotation.y) * 0.9; };
  face(ima, imaSpot); imaSpot.room = NPC.ima.room; const as = W.spots.find(q => q.id === 'abba'); if (as) { face(abba, as); as.room = NPC.abba.room; }
  for (const s of sibs) { face(s.c, s.spot); s.spot.room = s.n.room; } for (const s of cous) face(s.c, s.spot);
}
/* ---------- story missions: small adventures in the neighbourhood, each one happens once ---------- */
function freeNear(x, z) { const G = navGrid(), ok = (a, b) => { const i = Math.floor((a - G.x0) / G.c), j = Math.floor((b - G.z0) / G.c); return i >= 0 && j >= 0 && i < G.nx && j < G.nz && !G.bl[j * G.nx + i]; }; if (ok(x, z)) return [x, z]; for (let r = 0.25; r < 2; r += 0.25) for (let a = 0; a < 16; a++) { const px = x + Math.cos(a / 16 * Math.PI * 2) * r, pz = z + Math.sin(a / 16 * Math.PI * 2) * r; if (ok(px, pz)) return [px, pz]; } return [x, z]; }
const GROCER = () => { const [x, z] = W.deco.shopkeeperAt; return freeNear(x, z - 1.2); };
const QUESTS_OFF = [
  { id: 'kitten', title: 'החתולה שנעלמה', icon: '🐱', reward: 25, steps: [
    { do: 'talk', who: 'המוכר', at: () => [...GROCER(), 'grocery'], text: 'לדבר עם המוכר בסופר', line: 'אוי, טוב שבאת! מיצי, החתולה של הסופר, ברחה הבוקר. היא אוהבת לטייל בגינה… אולי תוכלו לעזור למצוא אותה?' },
    { do: 'find', prop: 'paws', at: () => [-10, 23.6, 'street'], text: 'לחפש סימנים בגינה, ליד הספסל', line: 'עקבות קטנות בשלג! 🐾 הן הולכות לכיוון הרחוב הראשי…' },
    { do: 'talk', who: 'הספרנית', at: () => [...freeNear(91.4, 37.6), 'library'], text: 'לשאול את הספרנית אם ראתה חתולה', line: 'חתולה אפורה? כן! ראיתי אותה מהחלון — היא ישבה ליד תחנת האוטובוס של בתי הספר.' },
    { do: 'find', prop: 'kitten', at: () => [45.4, 42.9, 'street'], text: 'למצוא את מיצי ליד תחנת האוטובוס', line: 'מצאתי אותה! היא רועדת ורעבה… צריך להביא לה משהו.' },
    { do: 'buy', cost: 3, prop: 'milk', at: () => [66, 30.3, 'grocery'], text: 'לקנות חלב למיצי במקרר של הסופר (3 מטבעות)', line: 'קניתי שקית חלב קטנה 🥛' },
    { do: 'give', prop: 'kitten', at: () => [45.4, 42.9, 'street'], text: 'לתת למיצי לשתות ולהחזיר אותה', line: 'מיצי שתתה ומגרגרת… היא באה איתי! 🐱' },
    { do: 'talk', who: 'המוכר', at: () => [...GROCER(), 'grocery'], text: 'להחזיר את מיצי למוכר', line: 'מיצי! איזה נס! תודה רבה רבה — זה בשבילך 😊' },
  ] },
  { id: 'book', title: 'הספר שנעלם', icon: '📕', reward: 25, steps: [
    { do: 'talk', who: 'הספרנית', at: () => [...freeNear(91.4, 37.6), 'library'], text: 'לגשת לספרנית', line: 'יש לי בעיה: הספר "מעשה בנר של חנוכה" לא הוחזר. לפי הכרטיס, ילד מהתלמוד תורה לקח אותו… תוכלו לעזור לי?' },
    { do: 'talk', who: P => P.kind === 'girl' ? 'המורה' : 'הרב', at: () => { const s = W.deco.school[P.kind === 'girl' ? 'girl' : 'boy']; return [...freeNear(s.teacherAt[0], s.teacherAt[1] + 1.2), s.room]; }, text: 'לשאול את המלמד/ת בכיתה שלך', line: 'הספר? כן, ראיתי ילד קורא בו בהפסקה ליד בית הכנסת. אולי שכח אותו שם על הספסל.' },
    { do: 'find', prop: 'book', at: () => [96.4, 41.6, 'street'], text: 'לחפש ליד בית הכנסת', line: 'הנה הוא! קצת רטוב משלג, אבל שלם 📕' },
    { do: 'talk', who: 'הספרנית', at: () => [...freeNear(91.4, 37.6), 'library'], text: 'להחזיר את הספר לספרייה', line: 'הצלת את הספר! מגיע לך פרס — ואפשר לקרוא בו מתי שרוצים 😊' },
  ] },
  { id: 'surprise', title: 'הפתעה לאמא', icon: '💐', reward: 35, steps: [
    { do: 'talk', who: 'אבא', at: () => [-4.0, 0.6, 'living'], text: 'אבא רוצה לספר לך סוד — בסלון', line: 'ששש… 🤫 אמא עובדת כל כך קשה. בואו נכין לה הפתעה! קודם — זר פרחים מהסופר.' },
    { do: 'buy', cost: 5, prop: 'flowers', at: () => [67.5, 38.8, 'grocery'], text: 'לקנות זר פרחים בסופר (5 מטבעות)', line: 'איזה זר יפה! 💐' },
    { do: 'make', at: () => { const c = K().custom.center; return [c[0], c[1], K().room]; }, text: 'להכין כרטיס ברכה בחדר שלך', line: 'כתבתי: "אמא, תודה על הכול! אוהב/ת אותך" 💌' },
    { do: 'game', game: 'challah', text: 'לאפות חלה במטבח (לפחות כוכב אחד)', line: 'החלה יצאה מעולה! 🍞' },
    { do: 'give', prop: 'table', at: () => [0.5, 2.75, 'dining'], text: 'לסדר הכול על שולחן האוכל ולקרוא לאמא', line: 'אמא! בואי רגע לפינת האוכל… 💐💌🍞' },
  ] },
];
const QUESTS = []; let questProps = [];
function questOf() { return P && P.quest ? QUESTS.find(q => q.id === P.quest.id) : null; }
function questStep() { const q = questOf(); return q ? q.steps[P.quest.step] : null; }
function nextQuest() { const done = P.questsDone || []; return QUESTS.find(q => !done.includes(q.id)); }
function ensureQuest() { if (P.mode === 'free' || P.quest) return; const q = nextQuest(); if (q && P.done.school) { P.quest = { id: q.id, step: 0 }; savePlayer(P); syncQuest(); setTimeout(() => notify('both', `📜 משימה חדשה: "${q.title}" ${q.icon} — ${q.steps[0].text}`, 7000), 1500); } }
function syncQuest() { // the spot and the little things in the world for the current step
  for (const o of questProps) scene.remove(o); questProps = []; const i = W.spots.findIndex(s => s.kind === 'quest'); if (i >= 0) W.spots.splice(i, 1);
  const q = questOf(), st = questStep(); if (!q || !st || !st.at) { hud(); return; }
  const [x, z, room] = st.at(); W.spots.push({ id: 'quest', kind: 'quest', x, z, r: 1.15, label: `📜 ${st.text}`, room });
  const add = o => { o.position.set(x, 0, z); scene.add(o); questProps.push(o); };
  if (st.prop === 'paws') { const g = new THREE.Group(); for (let k = 0; k < 7; k++) { const p = mesh(new THREE.CircleGeometry(0.07, 10), T('#9aa8bc'), 0.35 * k, 0.03, Math.sin(k) * 0.15, { rx: -Math.PI / 2 }); g.add(p); } add(g); }
  if (st.prop === 'kitten' && st.do === 'find') add(makeKitten());
  if (st.prop === 'book') { const g = new THREE.Group(); g.add(rbox(0.32, 0.06, 0.24, '#c0392b', 0, 0.5, 0)); g.add(rbox(0.3, 0.04, 0.22, '#fff6e0', 0, 0.535, 0)); add(g); }
  if (st.prop === 'flowers') { const g = new THREE.Group(); g.add(rbox(0.4, 0.4, 0.4, '#5b6b8b', 0, 0.2, 0)); for (let k = 0; k < 9; k++) { g.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.4, 5), T('#3f8a5a'), -0.12 + (k % 3) * 0.12, 0.55, -0.12 + Math.floor(k / 3) * 0.12)); g.add(mesh(new THREE.SphereGeometry(0.07, 8, 6), T(['#e05a4f', '#f3c6d8', '#f0b941'][k % 3]), -0.12 + (k % 3) * 0.12, 0.78, -0.12 + Math.floor(k / 3) * 0.12)); } add(g); }
  if (st.prop === 'milk') { const g = new THREE.Group(); g.add(rbox(0.16, 0.26, 0.12, '#ffffff', 0, 0.95, 0)); g.add(rbox(0.16, 0.08, 0.12, '#4a7fc8', 0, 1.02, 0)); add(g); }
  hud();
}
function makeKitten() {
  const g = new THREE.Group(), fur = T('#9aa0ab');
  g.add(mesh(new THREE.SphereGeometry(0.2, 14, 10), fur, 0, 0.2, 0, { s: [0.9, 0.8, 1.3] })); g.add(mesh(new THREE.SphereGeometry(0.14, 14, 10), fur, 0, 0.36, 0.22));
  for (const sx of [-0.07, 0.07]) { g.add(mesh(new THREE.ConeGeometry(0.045, 0.1, 6), fur, sx, 0.49, 0.22)); g.add(mesh(new THREE.SphereGeometry(0.022, 8, 6), T('#2b3240'), sx * 0.8, 0.39, 0.34)); }
  g.add(mesh(new THREE.SphereGeometry(0.02, 6, 6), T('#e88aa0'), 0, 0.35, 0.36)); g.add(mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.36, 6), fur, 0, 0.32, -0.3, { rx: -0.9 }));
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.userData.kitten = true; return g;
}
function questDo() {
  const q = questOf(), st = questStep(); if (!q || !st) return;
  if (st.do === 'buy') { if ((P.coins || 0) < st.cost) { toast(`צריך ${st.cost} מטבעות — אפשר להרוויח במשחקים 🪙`, 2600); return; } addCoins(-st.cost); sfx.coin(); }
  if (st.do === 'make') { openPanel('כרטיס ברכה לאמא 💌', `<div style="text-align:center"><div style="font-size:19px;margin-bottom:8px">בוחרים ציור לכרטיס:</div><div class="opts">${['💐', '❤️', '🌈', '⭐', '🕯️', '🍯'].map(e => `<button class="opt" data-e="${e}"><span style="font-size:46px">${e}</span></button>`).join('')}</div></div>`, b => b.querySelectorAll('[data-e]').forEach(btn => btn.onclick = () => { P.card = btn.dataset.e; closePanel(); advanceQuest(); })); return; }
  if (st.do === 'give' && q.id === 'surprise') { surpriseScene(); return; }
  advanceQuest();
}
function advanceQuest() {
  const q = questOf(), st = questStep(); if (!q || !st) return;
  const who = typeof st.who === 'function' ? st.who(P) : st.who, speaker = who === 'המוכר' ? grocer : who === 'הספרנית' ? librarian : who === 'אבא' ? abba : who === 'הרב' ? rebbe : who === 'המורה' ? morah : null;
  if (speaker) { speaker.setPose('wave', 1); say(speaker, who, st.line, 4200); } else say(me, '', st.line, 3400);
  sfx.pop(); sparkle(me.root.position.clone().add(new THREE.Vector3(0, 1.6, 0)), 16, '#ffe9a8');
  if (st.prop === 'kitten' && st.do === 'give') { const k = makeKitten(); k.scale.setScalar(0.8); me.root.add(k); k.position.set(0.45, 0, -0.2); P.kittenWith = true; questProps.push(k); }
  P.quest.step++; savePlayer(P);
  if (P.quest.step >= q.steps.length) { const kit = me.root.children.find(c => c.userData && c.userData.kitten); if (kit) me.root.remove(kit); finishQuest(q); return; }
  syncQuest(); setTimeout(() => toast(`📜 ${questStep().text}`, 3200), 2600);
}
function finishQuest(q) {
  P.questsDone = [...(P.questsDone || []), q.id]; P.quest = null; savePlayer(P); syncQuest();
  setTimeout(() => results(`סיימת את "${q.title}"! ${q.icon}`, 3, `משימה מיוחדת — ${q.reward} מטבעות ומדבקה לאלבום`, () => { addCoins(q.reward, me.root.position.clone().add(new THREE.Vector3(0, 2.4, 0))); giveStars(3); grantSticker(`המשימה "${q.title}"`); if (q.id === 'book' && !(P.room.books || []).includes('bk5')) { P.inv.push('bk5'); P.room.books = [...(P.room.books || []), 'bk5']; applyRoom(K().custom, P.room); toast('קיבלת ספר במתנה לחדר! 📕', 2600); } savePlayer(P); setTimeout(ensureQuest, 4000); }), 1800);
}
function surpriseScene() {
  mode = 'seq'; seq = { kind: 'surprise' };
  fadeDo(() => { const g = new THREE.Group(); g.add(rbox(0.36, 0.36, 0.36, '#5b6b8b', 0, 0.98, 0)); for (let k = 0; k < 7; k++) g.add(mesh(new THREE.SphereGeometry(0.08, 8, 6), T(['#e05a4f', '#f3c6d8', '#f0b941'][k % 3]), -0.12 + (k % 3) * 0.12, 1.3, -0.1 + Math.floor(k / 3) * 0.1)); g.add(rbox(0.3, 0.02, 0.22, '#fff6e0', 0.45, 0.84, 0.1)); g.position.set(0.5, 0, 1.0); scene.add(g); questProps.push(g);
    NPC.ima.present = true; NPC.ima.room = 'dining'; ima.root.position.set(-1.0, 0, 2.6); ima.heading = Math.PI * 0.75; ima.root.rotation.y = ima.heading; enterRoom('dining', true);
    seq.cam = [new THREE.Vector3(1.2, 5.4, 5.2), new THREE.Vector3(0.2, 0.8, 1.2)]; });
  setTimeout(() => { say(ima, 'אמא', 'מה זה?! פרחים… כרטיס… וחלה?! 😮', 2600); ima.setPose('cheer', 1.4); }, 1300);
  setTimeout(() => { say(ima, 'אמא', `${P.name}, ${G('אתה', 'את')} ${G('הילד', 'הילדה')} הכי ${G('מתוק', 'מתוקה')} בעולם! תודה 💛`, 3200); sparkle(new THREE.Vector3(0.5, 1.6, 1.0), 40, '#ffd6e6'); sfx.fanfare(); }, 4300);
  setTimeout(() => fadeDo(() => { seq = null; mode = 'play'; NPC.ima.present = false; ima.root.visible = false; advanceQuest(); }), 7800);
}
/* ---------- brothers and sisters: everyone who plays is at home too ---------- */
let sibs = [];
const SIB_AT = { girl: [['girls', -2.1, -7.3, 0.4, false], ['dining', -0.6, -0.05, 0, true], ['living', -6.2, 3.4, -0.8, false]], boy: [['boys', -8.4, -7.2, -0.3, false], ['dining', 0.5, 2.05, Math.PI, true], ['living', -6.6, 1.2, 2.6, false]] };
function makeSiblings() {
  for (const s of sibs) { scene.remove(s.c.root); const i = npcs.indexOf(s.n); if (i >= 0) npcs.splice(i, 1); const j = W.spots.indexOf(s.spot); if (j >= 0) W.spots.splice(j, 1); }
  sibs = []; const used = new Set(); for (const s of cous) dropCousin(s); cous = [];
  for (const p of players.filter(q => q.id !== P.id && isMine(q))) {
    const g = p.kind === 'girl' ? 'girl' : 'boy', at = [...SIB_AT[g], ...SIB_AT[g === 'girl' ? 'boy' : 'girl']].find(a => !used.has(a[0] + a[1])); if (!at) break; used.add(at[0] + at[1]);
    const [room, x, z, h, sit] = at, c = new Char(g, { outfit: p.outfit }); c.root.position.set(x, 0, z); c.heading = h; c.root.rotation.y = h; if (sit) { c.sit = true; c.sitDrop = 0.06; }
    c.root.scale.setScalar(Math.max(0.84, Math.min(1.14, 1 + ((p.age || 9) - (P.age || 9)) * 0.022))); c.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(c.root);
    const n = { c, name: p.name, room, fixed: !!sit }; npcs.push(n);
    const spot = { id: 'sib_' + p.id, kind: 'sib', sib: p, x: x + Math.sin(h) * 0.9, z: z + Math.cos(h) * 0.9, r: 1.1, label: `${p.name}`, room }; W.spots.push(spot);
    sibs.push({ c, n, spot, p });
  }
  meetCousins(true);
}
/* ---------- the cousins: they walk around the neighbourhood, first of all whoever is playing right now ---------- */
let cous = [];
const COUS_AT = [[-3.4, 10.7, 0.2], [-10.5, 10.8, 0.3], [3.4, 27.2, -2.6], [-7.5, 26.6, 2.6], [14.5, 11.0, -0.2]];
function dropCousin(s) { scene.remove(s.c.root); let i = npcs.indexOf(s.n); if (i >= 0) npcs.splice(i, 1); i = W.spots.indexOf(s.spot); if (i >= 0) W.spots.splice(i, 1); i = life.findIndex(m => m.c === s.c); if (i >= 0) life.splice(i, 1); s.tag.material.map.dispose(); s.tag.material.dispose(); }
function cousinTag(p) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 150; const x = c.getContext('2d'), live = isLive(p), line = famLine(p); x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '700 58px Rubik, system-ui'; const w1 = x.measureText(p.name).width + (live ? 50 : 0); x.font = '500 36px Rubik, system-ui'; const w = Math.min(500, Math.max(w1, x.measureText(line).width) + 60);
  x.fillStyle = 'rgba(19,33,63,.86)'; x.beginPath(); x.roundRect(256 - w / 2, 6, w, line ? 136 : 88, 34); x.fill(); x.fillStyle = '#fff'; x.font = '700 58px Rubik, system-ui'; x.fillText(p.name, 256 - (live ? 20 : 0), 48, 400);
  if (live) { x.fillStyle = '#4ee08a'; x.beginPath(); x.arc(256 + w1 / 2 - 6, 48, 13, 0, 7); x.fill(); } if (line) { x.fillStyle = '#ffd56b'; x.font = '500 36px Rubik, system-ui'; x.fillText(line, 256, 106, 470); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, fog: false })); m.scale.set(1.75, 0.51, 1); m.position.y = 2.42; m.userData.key = `${live}|${p.name}|${line}`; return m;
}
function meetCousins(fresh) {
  const all = byLive(players.filter(p => p.id !== P.id && !isMine(p))), want = all.slice(0, 4), busy = s => challenge && challenge.sib.id === s.p.id;
  for (const s of sibs) { const p = players.find(q => q.id === s.p.id); if (p) { s.p = p; s.spot.sib = p; } }
  for (const s of [...cous]) { const p = players.find(q => q.id === s.p.id); if (!p || (!want.includes(p) && !busy(s) && curRoom !== 'street')) { dropCousin(s); cous.splice(cous.indexOf(s), 1); continue; } s.p = p; s.spot.sib = p; if (s.tag.userData.key !== `${isLive(p)}|${p.name}|${famLine(p)}`) { s.c.root.remove(s.tag); s.tag = cousinTag(p); s.c.root.add(s.tag); } }
  for (const p of want) {
    if (cous.length >= 4) break; if (cous.some(s => s.p.id === p.id)) continue; const at = COUS_AT.find(a => !cous.some(s => s.home === a) && (fresh || curRoom !== 'street' || Math.hypot(a[0] - me.root.position.x, a[1] - me.root.position.z) > 7)); if (!at) break;
    const g = p.kind === 'girl' ? 'girl' : 'boy', c = new Char(g, { outfit: p.outfit }), [x, z] = freeNear(at[0], at[1]); c.root.position.set(x, 0, z); c.heading = c.root.rotation.y = at[2]; c.setCoat(true, (COATS[g][(p.coat | 0) % 3] || COATS[g][0])[0]);
    c.root.scale.setScalar(Math.max(0.84, Math.min(1.14, 1 + ((p.age || 9) - (P.age || 9)) * 0.022))); c.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); const tag = cousinTag(p); c.root.add(tag); scene.add(c.root);
    const n = { c, name: p.name, room: 'street', fixed: false }, spot = { id: 'cous_' + p.id, kind: 'sib', sib: p, x, z, r: 1.2, label: p.name, room: 'street' }, s = { c, n, spot, p, tag, home: at }; npcs.push(n); W.spots.push(spot); cous.push(s);
    if (!fresh) life.push(cousinLife(s));
  }
  if (!fresh) npcVis();
}
const cousinLife = s => ({ c: s.c, n: s.n, who: 'cousin', sib: s, t: 12 + Math.random() * 40 });
let challenge = null; // { sib, game, target }
function sibChallenge(p) { if (TIER() === 0) return null; // a real challenge: one of the sibling's actual records that you haven't beaten yet; one per sibling a day
  const recs = Object.keys(GAMES).map(k => [k, (p.best || {})[k] || 0]).filter(r => gameOk(r[0]) && r[1] > 0 && !(P.chWon || {})[`${p.id}:${r[0]}:${P.gday}`]);
  if (!recs.length) return null; const i = Math.abs([...(p.id + P.gday)].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)) % recs.length; return recs[i];
}
function sibTalk(p) {
  const s = sibs.find(x => x.p.id === p.id) || cous.find(x => x.p.id === p.id); if (!s) return;
  if (P.mode !== 'free' && (isMine(p) || MS.on)) { const L = MS.on ? [`בהצלחה במשימה! ${MS.run.m.ico}`, `${G('אתה', 'את')} באמצע ״${MS.run.m.name}״? איזה כיף!`, 'צריך עזרה? לעקוב אחרי החץ הצהוב!'] : ['מעניין מה יקרה היום…', 'שמעת את הטלפון?']; s.c.setPose('wave', 1); say(s.c, p.name, L[Math.floor(Math.random() * L.length)], 2800); return; }
  const ch = sibChallenge(p);
  if (TIER() === 0) { const ids = Object.keys(GAMES).filter(id => gameOk(id)), gk = ids[Math.floor(Math.random() * ids.length)], g = GAMES[gk]; s.c.setPose('wave', 1); // with a little one: an invitation, not a contest
    openPanel(`${p.name} ${p.kind === 'girl' ? 'רוצה' : 'רוצה'} לשחק איתך!`, `<div style="text-align:center"><div style="font-size:90px">${g.icon}</div><div style="font-size:26px;font-weight:800;margin:6px 0 14px">${g.name}</div><button class="btn" id="siGo" style="background:#9be3a8;font-size:26px;padding:14px 34px">${G('בוא', 'בואי')} נשחק! ▶</button></div>`, b => { b.querySelector('#siGo').onclick = () => { closePanel(); setTimeout(() => playGame(gk), 200); }; });
    speak(`${G('בוא', 'בואי')} נשחק ביחד! ${g.name}`, voiceOn(), p.kind === 'girl' ? 'cf' : 'cm'); return; }
  if (!ch) { s.c.setPose('wave', 1); const girl = p.kind === 'girl', lines = [`עוד לא קבעתי שיאים… כש${girl ? 'אשחק' : 'אשחק'}, אני אאתגר אותך! 😄`, `יש לי ${(p.album || []).length} מדבקות באלבום. כמה יש לך?`, `קניתי כבר ${(p.inv || []).length} דברים לחדר שלי!`]; say(s.c, p.name, lines[Math.floor(Math.random() * lines.length)], 3200); return; }
  const [gk, target] = ch, goal = target, key = `${p.id}:${gk}:${P.gday}`, won = (P.chWon || {})[key];
  s.c.setPose('wave', 1); s.c.root.rotation.y = Math.atan2(me.root.position.x - s.c.root.position.x, me.root.position.z - s.c.root.position.z);
  const line = won ? `כבר ניצחת אותי היום ב${GAMES[gk].name}… 😅 מחר אני אתאמן!` : target ? `${p.kind === 'girl' ? 'אני מאתגרת' : 'אני מאתגר'} אותך! השיא שלי ב${GAMES[gk].name} הוא ${target}. ${G('תצליח', 'תצליחי')} לעבור אותו? 😄` : `בוא${P.kind === 'girl' ? 'י' : ''} נראה אותך ב${GAMES[gk].name}! אם ${G('תעשה', 'תעשי')} יותר מ־${goal} — ${G('ניצחת', 'ניצחת')}!`;
  say(s.c, p.name, line, 3400);
  if (won) return;
  openPanel(`אתגר מ${p.name} ${GAMES[gk].icon}`, `<div style="text-align:center;font-size:20px;line-height:1.5"><div style="font-size:54px">${GAMES[gk].icon}</div><b>${esc(p.name)}</b> ${p.kind === 'girl' ? 'מאתגרת' : 'מאתגר'} אותך ב<b>${GAMES[gk].name}</b> (${GAMES[gk].where}).<br>צריך לעבור <b style="color:#2f5a9e;font-size:26px">${goal}</b> נקודות.<br><span style="color:#5b6b8b;font-size:17px">ניצחון באתגר = 10 מטבעות בונוס 🪙</span></div><div style="display:flex;gap:12px;justify-content:center;margin-top:14px"><button class="btn" id="chGo" style="background:#9be3a8;font-size:20px">יאללה, ${G('מתחיל', 'מתחילה')}! 💪</button><button class="btn" id="chNo">אחר כך</button></div>`,
    b => { b.querySelector('#chNo').onclick = closePanel; b.querySelector('#chGo').onclick = () => { closePanel(); challenge = { sib: p, game: gk, target: goal, key }; setTimeout(() => playGame(gk), 250); }; });
}
function startGame(p) {
  MS.reset(); P = p; P.quest = null; resetDay(); gm = 9 * 60; savePlayer(P); makeSiblings(); lifeInit(); setTimeout(() => { syncQuest(); setMode(P.mode || 'quest', true); }, 100);
  if (me) scene.remove(me.root);
  const k = K(); makeMe(); me.root.position.set(k.spawn.x, 0, k.spawn.z); me.heading = 0.3; me.root.rotation.y = 0.3;
  P.room = Object.assign(defaultRoom(P.kind === 'girl' ? 'girl' : 'boy'), P.room || {}); P.inv ||= [];
  for (const g of ['boy', 'girl']) applyRoom(W.deco.kids[g].custom, g === (P.kind === 'girl' ? 'girl' : 'boy') ? P.room : defaultRoom(g));
  refreshCabinets(); portrait(); checkAch();
  camTarget.copy(me.root.position); mode = 'play'; show(null); hud(); tools(); lastRoom = '';
  enterRoom(k.room);
  // the room is already tidy if the toys game was done today (the other kids' room stays as it is)
  for (const g of ['boy', 'girl']) W.deco.kids[g].mess.forEach(m => m.visible = g !== (P.kind === 'girl' ? 'girl' : 'boy') || !P.done.toys);
  baby.sleepy = !!P.done.bottle;
  const first = !P.visited; P.visited = true; savePlayer(P);
  NPC.ima.present = false; NPC.abba.present = Math.random() < 0.5; enterRoom(curRoom, true); // Abba is sometimes home, Ima comes when she calls
  story = { nextT: 25 + Math.random() * 10, call: null, leaveT: 0 }; ride = null; TR.cancel(); seq = null; lightNow();
  lastPhase = phaseIdx(); if (lastPhase === 1) setTimeout(() => onPhase(1), 6000);
  const pay = P.allowDay !== P.gday; if (pay) { P.allowDay = P.gday; savePlayer(P); }
  setTimeout(() => { notify('both', `שלום ${P.name}! 💛 ${P.mode !== 'free' ? 'מעניין מה יקרה היום…' : `טוב ש${G('באת', 'באת')}!`}${pay ? ` דמי כיס: ${ALLOWANCE} מטבעות.` : ''}`, 8000); if (pay) for (let i = 0; i < ALLOWANCE; i++) setTimeout(() => { sfx.coin(); addCoins(1); }, 500 + i * 200); }, 700);
}

function makeMe() {
  const old = me, c = new Char(P.kind === 'girl' ? 'girl' : 'boy', { outfit: P.outfit });
  if (old) { c.root.position.copy(old.root.position); c.root.rotation.y = old.root.rotation.y; c.heading = old.heading; scene.remove(old.root); }
  c.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(c.root); me = c; dressCoat();
}
const coatColor = () => { const L = COATS[P.kind === 'girl' ? 'girl' : 'boy']; return (L.find(x => x[0] === P.coatC) || L[0])[0]; };
function dressCoat() { if (me && P) me.setCoat(!!P.coatOn && !['cheder', 'gschool'].includes(curRoom), coatColor()); }
// the HUD picture is a small render of the player's own character, in the clothes they chose
let pr = null;
function portrait() {
  try {
    if (!pr) { pr = { r: new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), s: new THREE.Scene(), cam: new THREE.PerspectiveCamera(30, 1, 0.1, 20) }; pr.r.setSize(128, 128); pr.r.outputColorSpace = THREE.SRGBColorSpace; pr.s.add(new THREE.HemisphereLight('#ffffff', '#e8c9a0', 1.7)); const d = new THREE.DirectionalLight('#fff1d6', 2); d.position.set(2, 3, 4); pr.s.add(d); pr.s.environment = scene.environment; pr.s.environmentIntensity = 0.5; pr.cam.position.set(0, 1.55, 2.0); pr.cam.lookAt(0, 1.47, 0); }
    if (pr.c) pr.s.remove(pr.c.root); pr.c = new Char(P.kind === 'girl' ? 'girl' : 'boy', { outfit: P.outfit }); pr.s.add(pr.c.root); pr.c.update(0.01); pr.r.render(pr.s, pr.cam); $('#meImg').src = pr.r.domElement.toDataURL();
  } catch (e) { $('#meImg').src = `img/${P.kind === 'girl' ? 'girl' : 'boy'}.png`; }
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
  if (e.code === 'Escape' && mode === 'dialog' && $('#panel').classList.contains('on')) closePanel();
  if (e.code === 'Escape' && mode === 'decor') closeDecor();
  if (e.code === 'Escape' && mode === 'shop' && sh) { sh.stage = 'done'; endShop(); }
  if (e.code === 'Escape' && mode === 'snow' && sg) endSnow(false);
});
addEventListener('keyup', e => { keys[e.code] = false; });
let drag = null;
canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), moved: false }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => { if (!drag) return; if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 8) return; drag.moved = true; holdWalk(e.clientX, e.clientY); }); // the camera never turns: dragging just walks there
canvas.addEventListener('pointerup', e => { if (drag && !drag.moved && performance.now() - drag.t < 600) clickWalk(e.clientX, e.clientY); drag = null; });
canvas.addEventListener('wheel', e => { zoom = Math.max(0.75, Math.min(1.3, zoom + Math.sign(e.deltaY) * 0.08)); e.preventDefault(); }, { passive: false });
function holdWalk(cx, cy) { if (!me || mode !== 'play' || cine) return; const v = new THREE.Vector2(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(v, camera); const pt = new THREE.Vector3(); if (!ray.ray.intersectPlane(floorPlane, pt)) return; moveTo = { x: pt.x, z: pt.z, direct: true }; autoNav = false; stuckT = 0; }
$$('#hands button').forEach(b => b.onclick = () => negelPress(b.dataset.h));

/* ---------- interactions ---------- */
function dropCarry() { if (carryMesh) carryMesh.parent && carryMesh.parent.remove(carryMesh); carry = null; carryMesh = null; if (me) me.carry = false; }
function takeItem(kind) {
  dropCarry(); carry = kind; carryMesh = kind === 'bottle' ? makeBottle() : kind === 'shoes' ? makeShoes() : ERR[kind].item();
  carryMesh.position.set(0, kind === 'bottle' ? 0.95 : 0.85, 0.42); me.body.add(carryMesh); me.carry = true; sfx.pop(); sparkle(me.root.position.clone().add(new THREE.Vector3(0, 1, 0.4)), 10);
}
function interact(over) {
  const s = over || nearSpot; if (!s || cine) return;
  const pos = new THREE.Vector3(s.x, 1.5, s.z);
  const wp = s.mesh ? s.mesh.getWorldPosition(new THREE.Vector3()) : s.at ? s.at : s.look ? new THREE.Vector3(s.look.x, s.look.y, s.look.z) : pos;
  if (!over) face(wp);
  if (s.kind === 'bus') { const t = MS.on && nextTask(), far = t && t.room === 'street' ? busFor(t.s.x, t.s.z) : null; goByBus(s, far && far.spot === s ? far.to : null); return; }
  if (s.kind === 'info') { toast(s.text, 3200); speak(s.text, voiceOn()); return; }
  if (s.kind === 'coat') { P.coatOn = !P.coatOn; savePlayer(P); closeUp(me.root.position.clone().add(new THREE.Vector3(0, 1.0, 0)), { dist: 2.4, h: 0.5, ang: 0.3, dur: 1.4 }); sfx.whoosh(); setTimeout(() => { dressCoat(); me.bounce(); sparkle(me.root.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 20); sfx.pop(); portrait(); }, 350); return; }
  if (s.kind === 'errget') { takeItem(s.err); const to = W.rooms.find(r => r.id === [].concat(W.spots.find(q => q.id === s.err + '_give').room)[0]).name; toast(`${ERR[s.err].give.replace(/^ל/, 'עכשיו ל')} — ${to}`, 2600); return; }
  if (s.kind === 'errgive') { if (carry !== s.err) return; const e = s.err; dropCarry(); me.setPose('give', 1); sparkle(new THREE.Vector3(s.x, 1.0, s.z), 22, e === 'plant' ? '#9be3a8' : '#ffe9a8'); sfx.pop();
    if (e === 'siddur' || e === 'water') { abba.setPose('wave', 1); say(abba, 'אבא', e === 'water' ? 'אהה, בדיוק מה שהייתי צריך. תודה! 😊' : 'הסידור שלי! יישר כוח 📖', 2600); }
    if (e === 'toy') { meir.bounce(); say(meir, 'מאיר', 'המכונית שלי!!! 🚗 תודה!', 2200); }
    if (e === 'mail') { say(ima, 'אמא', 'תודה! מכתב מסבתא — איזה כיף 💌', 2600); }
    if (e === 'sibbook') { const sb = sibs.find(q => q.p.id === planDay().sib); if (sb) { sb.c.setPose('cheer', 1); say(sb.c, sb.p.name, 'הספר שלי! חיפשתי אותו כל היום. תודה! 📘', 2600); } }
    if (e === 'laundry') { ima.setPose('cheer', 1.2); say(ima, 'אמא', `תודה ${G('חמוד', 'חמודה')}! עכשיו אני אקפל 💛`, 2600); }
    if (e === 'trash') { sfx.boop(); say(me, '', 'הופ! לפח 🗑️', 1600); }
    if (e === 'plant') say(me, '', 'שתה, עציץ! 💧', 1600);
    if (e === 'table') say(me, '', 'השולחן ערוך! 🍽️', 1600);
    setTimeout(() => completeMission(e, MISSIONS.find(m => m.id === e).stars), 500); return; }
  if (s.kind === 'trip') { MS.interact(s); return; }
  if (s.kind === 'quest') { questDo(); return; }
  if (s.kind === 'sib') { sibTalk(s.sib); return; }
  if (s.kind === 'mishna') { goMishna(); return; }
  if (s.kind === 'game') { playGame(s.game); return; }
  if (s.kind === 'brush') { if (P.done.brush) { say(me, '', 'כבר צחצחתי היום ✨', 1600); return; } mode = 'seq'; closeUp(new THREE.Vector3(8.2, 1.4, -9.0), { dist: 1.8, h: 0.2, ang: Math.PI / 2, dur: 3.2 }); me.setPose('kiss', 2.6); sfx.whoosh();
    for (let k = 0; k < 8; k++) setTimeout(() => { sparkle(me.root.position.clone().add(new THREE.Vector3(-0.15, 1.35, 0)), 6, '#ffffff'); sfx.pop(); }, 300 + k * 300);
    setTimeout(() => { mode = 'play'; say(me, '', 'שיניים נקיות, פנים רחוצות — מוכנ' + G('', 'ה') + ' ליום! ✨', 2400); completeMission('brush', 2); }, 2900); return; }
  if (s.kind === 'quiz') { startQuiz(); return; }
  if (s.kind === 'dinner') { startDinner(); return; }
  if (s.kind === 'sleep') { startSleep(); return; }
  if (s.kind === 'letters') { startLetters(); return; }
  if (s.kind === 'shoplist') { startShop(); return; }
  if (s.kind === 'treats') { openTreats(); return; }
  if (s.kind === 'snowgame') { startSnow(); return; }
  if (s.kind === 'memory') { startMemory(); return; }
  if (s.kind === 'books') { openBooks(); return; }
  if (s.kind === 'sortbooks') { startSortBooks(); return; }
  if (s.kind === 'mezuzah') {
    me.setPose('kiss', 1.0); sfx.kiss(); closeUp(wp, { dist: 1.2, h: 0.05, ang: 1.0, dur: 1.7 });
    setTimeout(() => { sparkle(wp, 14); P.total.kisses++; if (!P.kissed[s.id]) { P.kissed[s.id] = 1; P.prog.mezuzah = (P.prog.mezuzah || 0) + 1; giveStars(1, wp.clone()); if (P.prog.mezuzah >= 3) completeMission('mezuzah', 3); else toast(`מזוזה ${P.prog.mezuzah} מתוך 3`); hud(); } else toast('כבר נישקת את המזוזה הזו היום — יש עוד מזוזות בבית'); checkAch(); savePlayer(P); }, 450);
    return;
  }
  switch (s.id) {
    case 'pushka': {
      if (!(P.coins > 0)) { say(me, '', 'אין לי מטבעות בארנק... אפשר להרוויח: סידור החדר, וכל יום דמי כיס מאבא ואמא', 3800); break; }
      const opts = [1, 2, 3, 5, 10].filter(n => n <= P.coins); if (!opts.includes(P.coins) && P.coins <= 20) opts.push(P.coins);
      openPanel('כמה מטבעות לתת לצדקה?', `<div class="wal"><span>יש לי בארנק: ${COIN} ${P.coins}</span></div><div class="opts">${opts.map(n => `<button class="opt" data-n="${n}">${coinRow(n)}<span>${n === P.coins && n > 1 ? `הכול (${n})` : n}</span></button>`).join('')}</div>`,
        b => b.querySelectorAll('[data-n]').forEach(btn => btn.onclick = () => { closePanel(); giveTzedakah(s, +btn.dataset.n); }));
      break;
    }
    case 'fridge': takeItem('bottle'); say(ima, 'אמא', 'תודה! תביא את הבקבוק לשמוליק — הוא בעריסה בחדר ההורים', 3200); break;
    case 'shoes': takeItem('shoes'); toast('יש לך את הנעליים של מאיר — מאיר משחק בסלון'); break;
    case 'baby':
      if (carry === 'bottle') { dropCarry(); me.setPose('give', 1); baby.bounce(); baby.sleepy = true; sfx.baby(); closeUp(baby.root.position.clone().add(new THREE.Vector3(0, 0.55, 0)), { dist: 1.5, h: 0.5, face: 0.3, dur: 2.4 }); sparkle(baby.root.position.clone().add(new THREE.Vector3(0, 0.8, 0)), 24, '#ffb3c7'); say(baby, 'שמוליק', 'מממ... 😊', 2200); P.total.help++; completeMission('bottle', 3); }
      else if (P.done.bottle) say(baby, 'שמוליק', 'זזז... (שמוליק ישן)', 2200);
      else if (P.req.bottle) { sfx.baby(); say(baby, 'שמוליק', 'ווא! ווא! (שמוליק רעב — הבקבוק במקרר במטבח)', 3200); }
      else { baby.bounce(); say(baby, 'שמוליק', 'גוּ גוּ! (שמוליק משחק בעריסה)', 2400); }
      break;
    case 'meir':
      if (carry === 'shoes') { dropCarry(); me.setPose('give', 1); meir.setPose('cheer', 1.4); sfx.pop(); closeUp(meir.root.position.clone().add(new THREE.Vector3(0, 0.6, 0)), { dist: 1.9, h: 0.5, face: meir.heading + 0.5, dur: 2.2 }); say(meir, 'מאיר', 'תודה! עכשיו אני יכול ללכת לגינה!', 3000); P.total.help++; completeMission('shoes', 3); }
      else if (P.done.shoes) { meir.setPose('wave', 1.5); say(meir, 'מאיר', 'תשחק איתי בקוביות?', 2500); }
      else if (P.req.shoes) { meir.setPose('wave', 1.5); say(meir, 'מאיר', 'אני רוצה לצאת לגינה, אבל אין לי נעליים... הן על המדף בכניסה', 3400); }
      else { meir.setPose('wave', 1.5); say(meir, 'מאיר', 'בוא נבנה מגדל מקוביות!', 2500); }
      break;
    case 'abba': {
      abba.setPose('wave', 1.4);
      const n = W.deco.chanukahNight; const lines = ['אני לומד עכשיו. תזכור — כשנכנסים לחדר מנשקים את המזוזה!', `${P.name}, אני גאה בך!`, 'מי שעוזר בבית — שמח בבית!', 'כשאמא קוראת — באים מהר. זה כיבוד הורים!'];
      if (n) lines.push(`חנוכה שמח! ראית את החנוכייה ליד הדלת? הערב מדליקים ${NIGHTS[n]}`, `חנוכה שמח! הערב מדליקים ${NIGHTS[n]}`);
      say(abba, 'אבא', lines[Math.floor(Math.random() * lines.length)], 3600); break;
    }
    case 'ima': { ima.setPose('wave', 1.4); const next = MISSIONS.find(m => !P.done[m.id] && (!m.req || P.req[m.id])); const hint = { mezuzah: 'יש מזוזה על כל משקוף בבית (חוץ מחדר הרחצה) — תנשק שלוש מזוזות', tzedakah: 'יש לך מטבעות בארנק — אפשר לתת מהם צדקה. יש קופה כמעט בכל חדר!', toys: 'החדר שלך מבולגן... צעצועים לארגז, ספרים למדף, בגדים לארון!', negel: 'הספל והקערה של הנעגל וואסער ליד המיטה שלך', bottle: 'שמוליק רעב! הבקבוק כאן, במקרר', shoes: 'מאיר בסלון מחפש את הנעליים שלו — הן על המדף בכניסה' }; say(ima, 'אמא', next ? (hint[next.id] || `עכשיו: ${next.title}`) : 'סיימת הכול היום! איזה חייל/חיילת!', 3800); break; }
    case 'toys': startToys(); break;
    case 'negel': startNegel(); break;
    case 'window': {
      const L = s.look, at = new THREE.Vector3(L.x - L.nx * 1.2, L.y, L.z - L.nz * 1.2);
      closeUp(at, { pos: new THREE.Vector3(L.x + L.nx * 0.75, L.y + 0.05, L.z + L.nz * 0.75), dur: 3.6 });
      const ch = W.deco.chanukahNight, night = W.deco.night;
      say(me, '', night ? (ch ? 'רואים חנוכיות בחלונות של השכנים — פרסומי ניסא!' : 'כמה כוכבים בשמיים! מה רבו מעשיך ה׳') : ['איזה יום יפה! ה׳ ברא עולם כל כך יפה', 'רואים עצים ושמיים כחולים — מה רבו מעשיך ה׳'][Math.floor(Math.random() * 2)], 3400);
      break;
    }
    case 'wardrobe': {
      const g = P.kind === 'girl' ? 'girl' : 'boy', cur = outfitOf(g, P.outfit).id;
      const cc = coatColor();
      openPanel('ארון הבגדים — מה ללבוש?', `<div class="opts">${OUTFITS[g].map(o => `<button class="opt${o.id === cur ? ' sel' : ''}" data-o="${o.id}">${figSvg(o, g === 'girl')}<span>${o.name}</span></button>`).join('')}</div><h4 style="margin:14px 0 6px">🧥 המעיל לחורף</h4><div class="opts">${COATS[g].map(([c, n]) => `<button class="opt${c === cc ? ' sel' : ''}" data-c="${c}"><span style="display:block;width:56px;height:56px;border-radius:14px;margin:4px auto;background:${c}"></span><span>${n}</span></button>`).join('')}</div>`,
        b => { b.querySelectorAll('[data-o]').forEach(btn => btn.onclick = () => { closePanel(); changeOutfit(btn.dataset.o); }); b.querySelectorAll('[data-c]').forEach(btn => btn.onclick = () => { P.coatC = btn.dataset.c; savePlayer(P); closePanel(); if (!P.coatOn) { P.coatOn = true; savePlayer(P); } changeOutfit(P.outfit); }); });
      break;
    }
    case 'cabinet': {
      closeUp(s.at, { dist: 1.9, h: 0.25, dur: 1.1 });
      checkAch(); setTimeout(() => openPanel('הארון האישי שלי', `<div style="text-align:center;margin-bottom:8px"><button class="btn" onclick="document.getElementById('tAlbum').click()">📒 האלבום שלי (${(P.album || []).length}/${STICKERS.length})</button> <button class="btn" id="myBooks">📚 הספרים שלי (${(P.room.books || []).length})</button></div><div class="wal"><span>${COIN} ${P.coins || 0} מטבעות בארנק</span><span>${STAR} ${P.stars || 0} כוכבים</span></div><div class="wal" style="font-size:17px;color:#5b6b8b">נתתי לצדקה עד היום: ${P.total.given} מטבעות</div><div class="ach">${ACH.map(a => { const v = Math.min(a.need, a.n(P)), got = !!P.ach[a.id]; return `<div class="${got ? 'got' : ''}"><i>${achIcon(a.icon)}</i>${esc(a.name)}<div class="bar"><b style="width:${v / a.need * 100}%"></b></div><small>${got ? 'זכיתי!' : `${v}/${a.need}`}</small></div>`; }).join('')}</div>`), 650);
      break;
    }
    case 'door': sfx.boop(); toast('הרחוב, המכולת ובית הספר — בקרוב מאוד!', 3200); break;
  }
}
function giveTzedakah(s, n) {
  const at = s.mesh.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.3, 0)); face(at);
  me.setPose('give', 0.7 + n * 0.25); closeUp(at, { dist: 1.35, h: 0.3, ang: 0.9, dur: 1.5 + Math.min(n, 10) * 0.25 });
  P.coins -= n; P.total.given += n; hud(); savePlayer(P);
  const shown = Math.min(n, 10);
  for (let i = 0; i < shown; i++) setTimeout(() => { const c = coinMesh(); scene.add(c); fly(c, me.root.position.clone().add(new THREE.Vector3(0, 1.1, 0.2)), at, 0.4, () => { scene.remove(c); sfx.coin(); sparkle(at, 6); s.mesh.scale.set(1.12, 0.9, 1.12); setTimeout(() => s.mesh.scale.set(1, 1, 1), 110); }); }, 450 + i * 260);
  setTimeout(() => { if (!P.done.tzedakah) completeMission('tzedakah', 2); else toast(`נתת ${n} ${n === 1 ? 'מטבע' : 'מטבעות'} מהכסף שלך — כל הכבוד!`); checkAch(); savePlayer(P); }, 700 + shown * 260);
}
function changeOutfit(id) {
  closeUp(me.root.position.clone().add(new THREE.Vector3(0, 1.0, 0)), { dist: 2.4, h: 0.5, ang: 0.2, dur: 2.0 });
  sfx.whoosh(); sparkle(me.root.position.clone().add(new THREE.Vector3(0, 1, 0)), 30, '#ffffff');
  setTimeout(() => { dropCarry(); P.outfit = id; makeMe(); me.setPose('cheer', 1.0); me.bounce(); sparkle(me.root.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 24); sfx.star(); portrait(); savePlayer(P); }, 450);
}
function face(target) { const d = new THREE.Vector3().subVectors(target, me.root.position); me.heading = Math.atan2(d.x, d.z); }
const flying = [];
function fly(obj, from, to, dur, done) { obj.position.copy(from); flying.push({ obj, from: from.clone(), to: to.clone(), dur, t: 0, done }); }

/* ---------- mini-game: tidy the room — every thing to its place ---------- */
const TIDY = { toy: { name: 'צעצועים', to: 'לארגז הצעצועים' }, book: { name: 'ספרים', to: 'למדף הספרים' }, clothes: { name: 'בגדים', to: 'לארון הבגדים' } };
const toyColors = ['#e05a4f', '#4a7fc8', '#38b07a', '#a568c9', '#f0b941', '#ff8fb1'];
const iconTex = {}; // round icons floating above the places things go
function tidyIcon(type) {
  if (iconTex[type]) return iconTex[type];
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill(); x.lineWidth = 8; x.strokeStyle = '#f0b941'; x.stroke();
  if (type === 'toy') { x.fillStyle = '#e05a4f'; x.fillRect(26, 56, 36, 36); x.fillStyle = '#4a7fc8'; x.beginPath(); x.arc(82, 58, 20, 0, 7); x.fill(); }
  if (type === 'book') { x.fillStyle = '#2f5a9e'; x.fillRect(34, 30, 56, 70); x.fillStyle = '#fff'; x.fillRect(84, 34, 6, 62); x.fillStyle = '#ffd56b'; x.fillRect(44, 48, 32, 6); }
  if (type === 'clothes') { x.fillStyle = '#38b07a'; x.beginPath(); x.moveTo(44, 30); x.lineTo(84, 30); x.lineTo(104, 50); x.lineTo(92, 62); x.lineTo(86, 56); x.lineTo(86, 100); x.lineTo(42, 100); x.lineTo(42, 56); x.lineTo(36, 62); x.lineTo(24, 50); x.closePath(); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 32, 9, 0, Math.PI); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (iconTex[type] = t);
}
function tidyMesh(type) {
  const c = toyColors[Math.floor(Math.random() * toyColors.length)], r = Math.random(), g = new THREE.Group();
  if (type === 'toy') g.add(r < 0.45 ? rbox(0.3, 0.3, 0.3, c, 0, 0, 0) : r < 0.8 ? mesh(new THREE.SphereGeometry(0.18, 16, 12), T(c)) : mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.38, 14), T(c), 0, 0, 0, { rz: Math.PI / 2 }));
  if (type === 'book') { g.add(rbox(0.34, 0.08, 0.26, ['#1f3f78', '#7a2a2a', '#2f5a9e', '#38b07a'][Math.floor(r * 4)], 0, 0, 0)); g.add(mesh(new THREE.BoxGeometry(0.3, 0.06, 0.02), T('#ffffff'), 0, 0, 0.125, { noline: true })); }
  if (type === 'clothes') { g.add(rbox(0.36, 0.07, 0.3, c, 0, 0, 0)); g.add(rbox(0.12, 0.04, 0.06, '#ffffff', 0, 0.04, -0.11)); }
  return g;
}
function freePoint() {
  const [ax0, az0, ax1, az1] = K().area; for (let k = 0; k < 40; k++) { const x = ax0 + Math.random() * (ax1 - ax0), z = az0 + Math.random() * (az1 - az0); const p = { x, z }; let ok = !W.obstacles.some(b => x > b.x0 - 0.35 && x < b.x1 + 0.35 && z > b.z0 - 0.35 && z < b.z1 + 0.35); if (ok && Math.hypot(x - me.root.position.x, z - me.root.position.z) > 1.2) return p; }
  return { x: (ax0 + ax1) / 2, z: (az0 + az1) / 2 };
}
function spawnTidy(type) {
  if (!type) { const r = Math.random(); type = TIER() === 0 ? (r < 0.6 ? 'toy' : 'book') : r < 0.45 ? 'toy' : r < 0.75 ? 'book' : 'clothes'; }
  const p = freePoint(), m = type === 'coin' ? coinMesh() : tidyMesh(type);
  m.position.set(p.x, 0.2, p.z); m.scale.setScalar(0.01); scene.add(m); mg.items.push({ m, type, born: 0 });
}
function startToys() {
  mode = 'toys'; const tr = TIER(), young = tr === 0; dropCarry();
  mg = { kind: 'toys', time: [75, 60, 60, 50][tr], score: 0, items: [], carry: [], spawnT: 0, coins: 0, coinT: 6 + Math.random() * 8, hintT: 0, goals: [[4, 7, 10], [6, 10, 14], [8, 13, 18], [10, 15, 20]][tr], marks: {} };
  K().mess.forEach(m => m.visible = false);
  for (let i = 0; i < 7; i++) spawnTidy();
  for (const [type, d] of Object.entries(K().dests)) { if (young && type === 'clothes') continue; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tidyIcon(type), depthTest: false })); sp.position.set(...d.mark); sp.position.y += 0.35; sp.scale.setScalar(0.55); sp.renderOrder = 5; scene.add(sp); mg.marks[type] = sp; }
  $('#mg').classList.add('on'); $('#prompt').classList.remove('on');
  say(me, '', young ? 'מסדרים! צעצועים לארגז, ספרים למדף' : 'מסדרים! כל דבר למקום שלו: צעצועים לארגז, ספרים למדף, בגדים לארון', 3600); sfx.whoosh();
}
function updateToys(dt) {
  mg.time -= dt; mg.spawnT -= dt; mg.coinT -= dt; mg.hintT -= dt;
  if (mg.spawnT < 0 && mg.items.filter(i => i.type !== 'coin').length < 8) { spawnTidy(); mg.spawnT = [1.6, 1.3, 1.1, 0.9][TIER()]; }
  if (mg.coinT < 0 && mg.coins < 3) { spawnTidy('coin'); mg.coinT = 10 + Math.random() * 8; mg.coins++; }
  for (const t of mg.items) { t.born += dt; const sc = Math.min(1, t.born * 4); t.m.scale.setScalar(sc * (1 + Math.sin(t.born * 5) * 0.06)); t.m.position.y = 0.2 + Math.abs(Math.sin(t.born * 3)) * 0.08; t.m.rotation.y += dt * (t.type === 'coin' ? 4 : 1); }
  const p = me.root.position, fwd = new THREE.Vector3(Math.sin(me.root.rotation.y), 0, Math.cos(me.root.rotation.y));
  // pick up (hands hold up to 3 things)
  for (let i = mg.items.length - 1; i >= 0; i--) {
    const t = mg.items[i]; if (Math.hypot(t.m.position.x - p.x, t.m.position.z - p.z) > 0.6) continue;
    if (t.type === 'coin') { mg.items.splice(i, 1); scene.remove(t.m); sfx.coin(); sparkle(t.m.position.clone(), 12); addCoins(1, t.m.position.clone().add(new THREE.Vector3(0, 0.8, 0))); toast('מצאת מטבע! הוא נכנס לארנק שלך', 1600); continue; }
    if (mg.carry.length >= 3) { if (mg.hintT < 0) { toast('הידיים מלאות — קודם לשים במקום!', 1500); mg.hintT = 2.5; } continue; }
    mg.items.splice(i, 1); mg.carry.push(t); t.m.scale.setScalar(0.85); t.m.rotation.set(0, 0, 0); sfx.pop();
  }
  mg.carry.forEach((t, i) => { t.m.position.set(p.x + fwd.x * 0.42, 0.95 + i * 0.13, p.z + fwd.z * 0.42); t.m.rotation.y = me.root.rotation.y; });
  me.carry = mg.carry.length > 0;
  // put things in their places
  for (const [type, d] of Object.entries(K().dests)) {
    if (!mg.marks[type]) continue;
    const near = Math.hypot(d.x - p.x, d.z - p.z) < 1.0, mk = mg.marks[type];
    const want = mg.carry.some(t => t.type === type); mk.scale.setScalar(want ? 0.62 + Math.sin(performance.now() / 150) * 0.06 : 0.45); mk.material.opacity = want || !mg.carry.length ? 1 : 0.5; mk.material.transparent = true;
    if (!near || !mg.carry.length) continue;
    const go = mg.carry.filter(t => t.type === type);
    if (!go.length) { if (mg.hintT < 0) { const t = mg.carry[0].type; toast(`${TIDY[t].name} הולכים ${TIDY[t].to}`, 1800); speak(`${TIDY[t].name} הולכים ${TIDY[t].to}`, voiceOn()); mg.hintT = 3; } continue; }
    mg.carry = mg.carry.filter(t => t.type !== type);
    const to = new THREE.Vector3(...d.mark);
    go.forEach((t, k) => setTimeout(() => fly(t.m, t.m.position.clone(), to, 0.45, () => { scene.remove(t.m); sparkle(to, 8); sfx.pop(); }), k * 120));
    mg.score += go.length; plusAt(to.clone().add(new THREE.Vector3(0, 0.6, 0)), `+${go.length}`);
    if (go.length === 3) { mg.score++; setTimeout(() => { plusAt(to.clone().add(new THREE.Vector3(0, 1.1, 0)), '+1 בונוס!'); sfx.star(); }, 300); }
  }
  const tl = Math.max(0, Math.ceil(mg.time));
  $('#mgTime').textContent = `⏱ ${tl}`; $('#mgTime').classList.toggle('warn', tl <= 10); $('#mgScore').textContent = `סידרתי: ${mg.score}`;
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
  if (g && g.kind === 'toys') { g.items.concat(g.carry).forEach(t => scene.remove(t.m)); Object.values(g.marks).forEach(m => scene.remove(m)); me.carry = false; }
  if (g && g.kind === 'negel') { if (g.cup) g.cup.parent.remove(g.cup); K().cup.visible = true; }
  mode = 'play';
  if (quit || !g) { if (!P.done.toys) K().mess.forEach(m => m.visible = true); return; }
  let stars = 0, text = '';
  if (g.kind === 'toys') { stars = g.score >= g.goals[2] ? 3 : g.score >= g.goals[1] ? 2 : g.score >= g.goals[0] ? 1 : 0; text = `סידרת ${g.score} דברים במקום!`; if (stars) P.total.tidy++; P.best.toys = Math.max(P.best.toys || 0, g.score); if (!stars) K().mess.forEach(m => m.visible = !P.done.toys); }
  if (g.kind === 'negel') { P.total.negel++; if (!P.done.negel) setTimeout(() => { if (P) addCoins(g.mistakes === 0 ? 3 : g.mistakes <= 2 ? 2 : 1, me.root.position.clone().add(new THREE.Vector3(0, 2.2, 0))); }, 1200); stars = g.mistakes === 0 ? 3 : g.mistakes <= 2 ? 2 : 1; text = g.mistakes === 0 ? 'בלי אף טעות!' : `${g.mistakes} טעויות — בפעם הבאה יותר טוב`; }
  const first = !P.done[g.kind] && stars > 0;
  results(stars ? 'כל הכבוד!' : 'כמעט!', stars, text + (stars ? '' : ` צריך לפחות ${g.goals[0]}`), () => {
    if (first) { P.done[g.kind] = true; giveStars(stars); me.setPose('cheer', 1.2); sfx.fanfare(); hud(); savePlayer(P);
      if (g.kind === 'toys') setTimeout(() => { notify('ima', `תודה על החדר המסודר! הנה ${stars} ${stars === 1 ? 'מטבע' : 'מטבעות'} בשבילך`); addCoins(stars, me.root.position.clone().add(new THREE.Vector3(0, 2.2, 0))); sfx.coin(); }, 900);
      allDoneCheck(); }
    else if (stars) toast('כבר קיבלת כוכבים על זה היום — אבל זה היה כיף!');
    checkAch(); savePlayer(P);
  });
}
function results(title, stars, text, after) {
  $('#resT').textContent = title; $('#resP').textContent = text;
  $('#resS').innerHTML = [0, 1, 2].map(() => STAR).join(''); show('res'); mode = 'dialog';
  [...$('#resS').children].forEach((s, i) => { if (i < stars) setTimeout(() => { s.classList.add('on'); sfx.star(); }, 300 + i * 350); });
  speak(title + ' ' + text, voiceOn());
  $('#resOk').onclick = () => { show(null); mode = 'play'; after && after(); };
}

/* ---------- messages from Ima and Abba, and Ima calling ---------- */
const TIER = () => !P ? 1 : P.age <= 6 ? 0 : P.age <= 9 ? 1 : P.age <= 12 ? 2 : 3; // difficulty by the age given at registration
const G = (m, f) => P && P.kind === 'girl' ? f : m;
const FACE = {
  ima: '<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="29" fill="#f3e4f1"/><circle cx="30" cy="34" r="16" fill="#fde3d3"/><path d="M13 32c0-14 8-20 17-20s17 6 17 20c-3-6-9-9-17-9s-14 3-17 9z" fill="#a8559b"/><circle cx="24" cy="35" r="2" fill="#5a3a28"/><circle cx="36" cy="35" r="2" fill="#5a3a28"/><path d="M25 42q5 4 10 0" stroke="#b5443e" stroke-width="2" fill="none"/><circle cx="20" cy="40" r="3" fill="#f7b3a3"/><circle cx="40" cy="40" r="3" fill="#f7b3a3"/></svg>',
  abba: '<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="29" fill="#e7ebf2"/><circle cx="30" cy="31" r="15" fill="#fde3d3"/><path d="M17 36c2 14 24 14 26 0-4 4-8 5-13 5s-9-1-13-5z" fill="#5a3a28"/><rect x="10" y="17" width="40" height="3" rx="1.5" fill="#1d1d22"/><path d="M17 18c0-8 5-11 13-11s13 3 13 11z" fill="#1d1d22"/><circle cx="24" cy="30" r="2" fill="#3a2a20"/><circle cx="36" cy="30" r="2" fill="#3a2a20"/></svg>',
};
FACE.both = `<svg viewBox="0 0 60 60"><g transform="translate(-2 4) scale(.62)">${FACE.abba.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><g transform="translate(23 4) scale(.62)">${FACE.ima.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg>`;
const WHO = { ima: 'הודעה מאמא', abba: 'הודעה מאבא', both: 'מאבא ואמא' };
function notify(who, text, ms = 6500) {
  const el = document.createElement('div'); el.className = 'note ' + who; el.innerHTML = `${FACE[who]}<div><b>${WHO[who]}</b>${esc(text)}</div>`;
  $('#notes').append(el); { const all = [...$('#notes').children]; all.slice(0, -2).forEach(n => n.remove()); } sfx.talk(); speak(text, voiceOn(), who === 'abba' ? 'm' : 'f');
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, ms);
}
// Ima's requests during the day; she sometimes calls you to come to her
let story = { nextT: 40, call: null, leaveT: 0 };
const IMA_AT = { kitchen: [5.55, -1.75, Math.PI], living: [-10.0, 3.0, 0.6], parents: [5.3, -10.9, 0.3], entrance: [-0.9, 6.6, 0], boys: [-8.0, -8.6, 0.3], girls: [-2.4, -8.4, 0.3], hall: [2.0, -4.0, 0], dining: [-1.9, 3.5, 0.3] };
const REQS = {
  bottle: { rooms: ['parents', 'kitchen'], say: () => `שמוליק רעב! ${G('תביא', 'תביאי')} לו בבקשה בקבוק חלב מהמקרר במטבח. הוא בעריסה בחדר ההורים` },
  shoes: { rooms: ['living', 'entrance'], say: () => `מאיר רוצה לצאת לגינה. ${G('תביא', 'תביאי')} לו בבקשה את הנעליים שלו מהמדף בכניסה — הוא בסלון` },
  shop: { rooms: ['kitchen'], say: () => `חסרים לי כמה דברים מהמכולת. ${G('לך', 'לכי')} בבקשה ${G('ותקנה', 'ותקני')} לפי הרשימה — הרשימה אצל המוכר. המכולת ברחוב, ליד הבית` },
  toys: { rooms: ['own'], say: () => `החדר שלך מבולגן... ${G('תסדר', 'תסדרי')} אותו בבקשה: צעצועים לארגז, ספרים למדף, בגדים לארון` },
};
function imaGoTo(room) {
  const [x, z, h] = IMA_AT[room]; ima.root.position.set(x, 0, z); ima.heading = h; ima.root.rotation.y = h;
  NPC.ima.room = room; NPC.ima.present = true; imaSpot.room = room; imaSpot.x = x + Math.sin(h) * 0.9; imaSpot.z = z + Math.cos(h) * 0.9;
  ima.root.visible = curRoom === room;
}
function nextRequest() { const ph = phaseIdx(), away = ['street', 'cheder', 'gschool', 'library', 'grocery'].includes(curRoom); const allowed = ph === 0 ? ['bottle'] : ph === 2 && !away ? ['shop', 'shoes'] : []; return allowed.find(id => !P.req[id] && !P.done[id]); }
const REQ_TXT = { siddur: 'לאבא — הסידור שלו מהמדף בסלון 📖', water: 'לאבא — כוס מים מהמטבח 🥛', toy: 'למאיר — למצוא את המכונית שהלכה לאיבוד בבית 🚗', mail: 'לאמא — המכתבים מהתיבה שליד הגדר ✉️', toys: 'לסדר את החדר 🧸', bottle: 'בקבוק חלב לשמוליק 🍼', plant: 'להשקות את העציץ בסלון 🪴', shop: 'קניות קטנות בסופר 🛒', shoes: 'להביא למאיר את הנעליים 👟', laundry: 'להביא לי את סל הכביסה מחדר הרחצה 🧺', trash: 'להוציא את שקית הזבל לפח שבחוץ 🗑️', table: 'לערוך את השולחן לארוחת הערב 🍽️' };
const reqsOf = ph => PHASES[ph].ms.filter(id => planDay().ids.includes(id));
const reqLine = ph => reqsOf(ph).map(id => id === 'sibbook' ? `ל${(sibs.find(q => q.p.id === planDay().sib) || { p: { name: 'אח' } }).p.name} — הספר מהמדף בחדר 📘` : REQ_TXT[id]).join(' · ');
function helpDayDone(pl) {
  P.helpDays = (P.helpDays || 0) + 1; const fast = pl.timer && pl.t0 && (performance.now() - pl.t0) / 1000 <= pl.timer;
  if (fast) setTimeout(() => { toast('זריז! עזרת בכל הבקשות בזמן ⚡ +15', 2800); addCoins(15, me.root.position.clone().add(new THREE.Vector3(0, 2.4, 0))); }, 1200);
  if (P.helpDays % 2 === 0 && (P.helpLv || 1) < 5) { P.helpLv = (P.helpLv || 1) + 1; const what = ['', '', 'מעכשיו יהיו שתי בקשות ביום', 'מעכשיו שלוש בקשות — וחלק מחוץ לבית', 'מעכשיו יש גם שעון: מי שמסיים בזמן מקבל בונוס ⚡', 'ארבע בקשות ביום, עם שעון — רמת המומחים!'][P.helpLv]; setTimeout(() => notify('both', `עלית לרמת עזרה ${P.helpLv}! 💪 ${what}`, 8000), 2400); }
  savePlayer(P);
}
function storyTick(dt) { // Ima asks a few sensible things each day (said once, in the plan) and goes about her day in the house
  if (!P || !me) return;
  const ph = phaseIdx(); let ch = false;
  for (const id of reqsOf(2)) if (!P.req[id] && ph >= 2) { P.req[id] = true; ch = true; const pl = planDay(); if (pl.timer && !pl.t0) pl.t0 = performance.now(); }
  if (ch) { hud(); savePlayer(P); }
  if (mode === 'play' && !seq) ensureQuest();
  if (P.pendingSticker && mode === 'play' && !cine && !seq && !$('#panel').classList.contains('on')) { const [id, why] = P.pendingSticker; P.pendingSticker = null; savePlayer(P); const st = STICKERS.find(x => x[0] === id); if (st) setTimeout(() => { if (mode === 'play') showSticker(st, why); else P.pendingSticker = [id, why]; }, 1500); }
  if (seq) return;
  const want = ph === 2 && P.req.laundry && !P.done.laundry ? 'parents' : ph === 3 ? 'living' : 'kitchen';

  { const pl = planDay(), who = { ima, abba, meir }; for (const e of pl.ids) { const er = ERR[e]; if (!er || !er.by) continue; const sp = W.spots.find(q => q.id === e + '_give'); let c = who[er.by], room = er.by === 'ima' ? NPC.ima.room : er.by === 'abba' ? NPC.abba.room : 'living';
      if (er.by === 'sib') { const sb = sibs.find(q => q.p.id === pl.sib); if (!sb) continue; c = sb.c; room = sb.n.room; }
      sp.x = c.root.position.x + Math.sin(c.root.rotation.y) * 0.85; sp.z = c.root.position.z + Math.cos(c.root.rotation.y) * 0.85; sp.room = room; }
    if (pl.ids.includes('toy') && !pl.toyAt) { const cand = [[-10.5, -6.6, 'boys'], [2.6, -6.2, 'hall'], [-11.0, 4.2, 'living'], [9.6, 3.9, 'kitchen'], [-4.6, -6.4, 'girls'], [10.2, -6.0, 'bath']]; const c = cand[Math.floor(Math.random() * cand.length)], f = freeNear(c[0], c[1]); pl.toyAt = [f[0], f[1], c[2]]; savePlayer(P); }
    if (pl.toyAt) { const sp = W.spots.find(q => q.id === 'toy_get'); [sp.x, sp.z, sp.room] = pl.toyAt; errProps.toy.position.set(sp.x, 0.06, sp.z); }
    if (pl.ids.includes('sibbook')) { const sb = sibs.find(q => q.p.id === pl.sib), sp = W.spots.find(q => q.id === 'sibbook_get'); if (sb) { const g = sb.p.kind === 'girl'; [sp.x, sp.z, sp.room] = g ? [0.3, -9.0, 'girls'] : [-6.4, -11.2, 'boys']; const f = freeNear(sp.x, sp.z); sp.x = f[0]; sp.z = f[1]; } }
    if (pl.ids.every(id => P.done[id]) && pl.ids.length && !pl.closed) { pl.closed = true; helpDayDone(pl); } }
  for (const [e, pr] of Object.entries(errProps)) pr.visible = !!P.req[e] && !P.done[e] && carry !== e && W.roomShown([].concat(W.spots.find(q => q.id === e + '_get').room)[0]);
}
function arrived(c) {
  story.call = null; $('#call').classList.remove('on'); story.leaveT = 14;
  const fast = c.t <= c.limit; ima.heading = Math.atan2(me.root.position.x - ima.root.position.x, me.root.position.z - ima.root.position.z); ima.setPose('wave', 1.2);
  closeUp(ima.root.position.clone().add(new THREE.Vector3(0, 1.4, 0)), { dist: 2.3, h: 0.2, face: ima.heading, dur: 2.6 });
  P.total.came = (P.total.came || 0) + 1;
  if (fast) { giveStars(1, ima.root.position.clone().add(new THREE.Vector3(0, 2.6, 0))); toast(`${G('באת', 'באת')} מהר כשאמא קראה — כיבוד אם! ★`, 2600); }
  const hello = fast ? `תודה ש${G('באת', 'באת')} כל כך מהר!` : `יופי ש${G('באת', 'באת')}. בפעם הבאה — כשאמא קוראת באים מהר!`;
  if (c.req) { P.req[c.req] = true; hud(); say(ima, 'אמא', `${hello} ${REQS[c.req].say()}`, 5200); story.nextT = 80 + Math.random() * 50; }
  else { P.treats = (P.treats || 0) + 1; say(ima, 'אמא', `${hello} אפיתי עוגיות — הנה אחת בשבילך!`, 4200); sparkle(me.root.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 20); sfx.pop(); story.nextT = 110 + Math.random() * 60; }
  savePlayer(P); checkAch();
}

/* ---------- my room: buying and decorating ---------- */
let dec = null; // { cat, slot, sel, saved }
const has = id => FREE.has(id) || P.inv.includes(id);
function curOf(cat, slot) { const v = P.room[cat]; return Array.isArray(v) ? v[slot] : v; }
function cfgWith(cat, slot, id) { const c = JSON.parse(JSON.stringify(P.room)); if (Array.isArray(c[cat])) c[cat][slot] = id; else c[cat] = id; return c; }
function decorCamFor(cat, slot) {
  const cu = K().custom, [cx, cz] = cu.center;
  if (cat === 'pic') { const p = cu.pics[slot], w = p.getWorldPosition(new THREE.Vector3()), n = new THREE.Vector3(0, 0, 1).applyQuaternion(p.getWorldQuaternion(new THREE.Quaternion())); return { pos: w.clone().add(n.multiplyScalar(2.6)).add(new THREE.Vector3(0, 0.3, 0)), look: w }; }
  if (cat === 'shelf') { const w = cu.shelf[slot].g.getWorldPosition(new THREE.Vector3()), n = new THREE.Vector3(0, 0, 1).applyQuaternion(cu.shelf[slot].g.getWorldQuaternion(new THREE.Quaternion())); return { pos: w.clone().add(n.multiplyScalar(1.8)).add(new THREE.Vector3(0, 0.2, 0)), look: w.clone().add(new THREE.Vector3(0, 0.15, 0)) }; }
  if (cat === 'furn') { const f = cu.furn[slot], look = new THREE.Vector3(f.x, 0.5, f.z), d = new THREE.Vector3(cx - f.x, 0, cz - f.z).normalize(); return { pos: look.clone().add(d.multiplyScalar(2.8)).add(new THREE.Vector3(0, 1.7, 0)), look }; }
  if (cat === 'floor') { const f = cu.floor[slot], look = new THREE.Vector3(f.x, 0.4, f.z), d = new THREE.Vector3(cx - f.x, 0, cz - f.z).normalize(); return { pos: look.clone().add(d.multiplyScalar(2.4)).add(new THREE.Vector3(0, 1.6, 0)), look }; }
  if (cat === 'book') return decorCamFor('shelf', 0);
  if (cat === 'curtain' && cu.curtains && cu.curtains[0]) { const w = cu.curtains[0].parent.getWorldPosition(new THREE.Vector3()), n = new THREE.Vector3(0, 0, 1).applyQuaternion(cu.curtains[0].parent.getWorldQuaternion(new THREE.Quaternion())); return { pos: w.clone().add(n.multiplyScalar(2.6)).add(new THREE.Vector3(0, 0.3, 0)), look: w }; }
  if (cat === 'blanket') { const [x, y, z] = cu.bedAt; return { pos: new THREE.Vector3(x + 2.6, y + 1.8, z + 1.8), look: new THREE.Vector3(x, y, z) }; }
  return { pos: new THREE.Vector3(cx + 1.2, 6.2, cz + 5.2), look: new THREE.Vector3(cx, 0.6, cz - 0.4) };
}
function openDecor() {
  const k = K(); if (curRoom !== k.room) { me.root.position.set(k.spawn.x, 0, k.spawn.z); enterRoom(k.room); }
  dropCarry(); mode = 'decor'; dec = { cat: 'paint', slot: 0, sel: null, saved: JSON.parse(JSON.stringify(P.room)) };
  $('#decor').classList.add('on'); $('#book').style.display = 'none'; $('#map').style.display = 'none'; $('#prompt').classList.remove('on');
  sfx.whoosh(); renderDecor();
}
function closeDecor() {
  if (!dec) return; applyRoom(K().custom, P.room); dec = null; mode = 'play';
  $('#decor').classList.remove('on'); $('#book').style.display = ''; $('#map').style.display = ''; sfx.pop();
}
function renderDecor() {
  const L = levelOf(P.stars || 0), cat = CATS.find(c => c.id === dec.cat);
  const owned = P.inv.filter(id => (item(id) || {}).price > 0).length;
  $('#dWal').innerHTML = `<span>${COIN} ${P.coins || 0}</span><span>${STAR} רמה ${L}</span><span title="דברים שקנית לחדר">🏠 ${owned}</span><button class="ghost" id="dX">✕</button>`;
  $('#dX').onclick = closeDecor;
  const canIn = c => CATALOG.some(i => i.cat === c && i.price > 0 && i.lvl <= L && !P.inv.includes(i.id) && i.price <= (P.coins || 0));
  $('#dTabs').innerHTML = CATS.map(c => `<button data-c="${c.id}" class="${c.id === dec.cat ? 'on' : ''}${canIn(c.id) ? ' can' : ''}">${c.icon} ${c.name}</button>`).join('');
  $('#dTabs').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { dec.cat = b.dataset.c; dec.slot = 0; dec.sel = null; applyRoom(K().custom, P.room); sfx.pop(); renderDecor(); });
  $('#dSlots').innerHTML = cat.slots ? `איזה מקום? ${Array.from({ length: cat.slots }, (_, i) => `<button data-s="${i}" class="${i === dec.slot ? 'on' : ''}">${i + 1}</button>`).join('')}` : '';
  $('#dSlots').querySelectorAll('[data-s]').forEach(b => b.onclick = () => { dec.slot = +b.dataset.s; dec.sel = null; applyRoom(K().custom, P.room); sfx.pop(); renderDecor(); });
  const list = CATALOG.filter(i => i.cat === dec.cat && !(i.pic === 'tzivosG' && P.kind !== 'girl') && !(i.pic === 'tzivos' && P.kind === 'girl'));
  const cur = curOf(dec.cat, dec.slot);
  $('#dGrid').innerHTML = list.map(i => { const own = has(i.id), lock = !own && i.lvl > L; const can = !own && !lock && i.price <= (P.coins || 0); return `<button class="it${i.id === (dec.sel || cur) ? ' sel' : ''}${i.id === cur ? ' cur' : ''}${lock ? ' lock' : ''}${can ? ' can' : ''}" data-i="${i.id}">${cardArt(i)}<span>${esc(i.name)}</span><small>${own ? (i.cat === 'book' ? 'שלי · לקרוא 📖' : i.price ? 'שלי' : 'חינם') : lock ? `🔒 רמה ${i.lvl}` : `${COIN} ${i.price}`}</small></button>`; }).join('');
  $('#dGrid').querySelectorAll('[data-i]').forEach(b => b.onclick = () => pickDecor(b.dataset.i));
  decorBar();
}
function decorBar() {
  const id = dec.sel, bar = $('#dBar');
  if (!id) { bar.innerHTML = `<span class="msg">${dec.cat === 'pic' || dec.cat === 'floor' || dec.cat === 'shelf' || dec.cat === 'furn' ? 'בוחרים מקום, ואז לוחצים על משהו כדי לראות איך זה נראה' : 'לוחצים על משהו כדי לראות איך זה נראה בחדר'}</span><button class="go" id="dDone">סיימתי</button>`; $('#dDone').onclick = closeDecor; return; }
  const it = item(id), L = levelOf(P.stars || 0);
  if (it.lvl > L && !has(id)) bar.innerHTML = `<span class="msg">🔒 נפתח ברמה ${it.lvl} — עוד ${LV_NEED(it.lvl) - (P.stars || 0)} כוכבים</span><button class="ghost" id="dBack">חזרה</button>`;
  else if ((P.coins || 0) < it.price) bar.innerHTML = `<span class="msg">חסרים לך ${it.price - (P.coins || 0)} מטבעות. אפשר להרוויח בסידור החדר ובמשחקונים!</span><button class="ghost" id="dBack">חזרה</button>`;
  else bar.innerHTML = `<span class="msg">${esc(it.name)}</span><button class="go" id="dBuy">לקנות ב־${it.price} ${COIN}</button>`;
  const back = $('#dBack'); if (back) back.onclick = () => { dec.sel = null; applyRoom(K().custom, P.room); renderDecor(); };
  const buy = $('#dBuy'); if (buy) buy.onclick = () => { P.coins -= it.price; P.inv.push(id); sfx.coin(); setTimeout(() => sfx.fanfare(), 150); if (it.cat === 'book') { P.room.books = [...(P.room.books || []), id]; applyRoom(K().custom, P.room); dec.sel = null; savePlayer(P); hud(); renderDecor(); toast(`הספר "${it.name}" שלך! הוא על המדף בחדר — לוחצים עליו כדי לקרוא 📖`, 3400); return; } setChoice(id); toast(`קנית: ${it.name}! 🎉`, 2400); };
}
function setChoice(id) {
  P.room = cfgWith(dec.cat, dec.slot, id); applyRoom(K().custom, P.room); dec.sel = null; savePlayer(P); hud();
  const c = decorCamFor(dec.cat, dec.slot); sparkle(c.look.clone(), 26); renderDecor();
}
function pickDecor(id) {
  const it = item(id); sfx.pop();
  if (it.cat === 'book') { if (has(id)) { closeDecor(); setTimeout(() => readBook(STORIES[it.story], 0), 300); return; } dec.sel = id; applyRoom(K().custom, { ...P.room, books: [...(P.room.books || []), id] }); renderDecor(); return; }
  if (has(id)) { setChoice(id); return; }
  dec.sel = id; applyRoom(K().custom, cfgWith(dec.cat, dec.slot, id)); renderDecor(); // try it on
}
function levelUp(L) {
  if (!P) return; const bonus = 5 * L, opened = CATALOG.filter(i => i.lvl === L);
  sfx.fanfare(); setTimeout(() => sfx.fanfare(), 400); for (let i = 0; i < 4; i++) setTimeout(() => sparkle(me.root.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 2, 1.5 + Math.random(), (Math.random() - 0.5) * 2)), 40), i * 250);
  P.coins = (P.coins || 0) + bonus; savePlayer(P); hud();
  if (mode !== 'play') { toast(`עלית לרמה ${L}! קיבלת ${bonus} מטבעות בונוס`, 3200); return; }
  openPanel(`עלית לרמה ${L}!`, `<div class="lvlup"><div class="lvnum">⭐ ${L} ⭐</div><div style="font-size:22px;font-weight:800;margin:6px 0">${esc(P.name)} — ${esc(lvTitle(P))}</div><div class="wal"><span>מתנה: ${COIN} ${bonus} מטבעות</span></div>${opened.length ? `<div style="margin-top:10px;font-weight:700">עכשיו אפשר לקנות לחדר:</div><div class="unl">${opened.slice(0, 6).map(i => `<div class="it">${cardArt(i)}<span>${esc(i.name)}</span></div>`).join('')}</div>` : ''}</div>`);
}

/* ---------- the bus: line 5 drives along the real road — from our street to the schools, and back ---------- */
const hhmm = m => { m = Math.round(m) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
let ride = null; const TR = W.deco.traffic;
function streetTick(dt) { // lights, cars and buses; nothing pops up on the screen
  if (!P) return; dayClock(dt); const live = mode === 'play' || mode === 'ride'; if (!live) return;
  const p = me && me.root.position, out = p && curRoom === 'street' && mode === 'play', people = out ? [[p.x, p.z]] : [];
  if (MS) for (const f of MS.followers) { const q = f.w.c.root.position; people.push([q.x, q.z]); } for (const m of life) if (m.n.room === 'street') people.push([m.c.root.position.x, m.c.root.position.z]);
  TR.tick(dt, people, out ? { x: p.x, z: p.z } : null); TR.pump();
  if (TR.call && TR.call.stage === 'wait' && out) { const [x, z] = STOPS[TR.call.L][TR.call.from].w; if (Math.hypot(p.x - x, p.z - z) > 5) { TR.cancel(); toast('יורדים מהתור? אפשר לחזור לתחנה מתי שרוצים', 2400); } }
  if (mode === 'ride' && ride) { const b = ride.bus.m.position; p.set(b.x, 0, b.z); }
}
TR.onStop = (s, b) => { const k = TR.call; if (!k || !me) return; if (k.stage === 'wait') { setTimeout(() => { if (TR.call !== k || mode !== 'play') { TR.cancel(); return; } mode = 'ride'; dropCarry(); me.root.visible = false; for (const f of MS.followers) f.w.c.root.visible = false; $('#prompt').classList.remove('on'); sfx.pop(); moveTo = null; autoNav = false; ride = { bus: b, to: k.to }; TR.boarded(); toast('נוסעים! 🚌', 1800); }, 700); }
  else setTimeout(() => { if (!ride) return; const [x, z] = STOPS[k.L][k.to].w; ride = null; me.root.position.set(x, 0, z); me.heading = z > 48 || (z > 15 && z < 20) ? 0 : Math.PI; me.root.rotation.y = me.heading; me.root.visible = true; for (const f of MS.followers) { f.w.c.root.visible = true; f.w.c.root.position.set(x + 0.7, 0, z); } me.bounce(); mode = 'play'; sfx.pop(); camTarget.copy(me.root.position); TR.off(); MS.arrived(k.to); }, 800); };
function goByBus(s, to) { // at a stop: choose where to, then the bus comes
  const dests = ['home', 'school', 'super'].filter(d => TR.lineFor(s.stop, d) === s.line); if (TR.call) { toast('האוטובוס כבר בדרך 🚌', 1800); return; }
  const go = d => { TR.ask(s.line, s.stop, d); toast('האוטובוס בדרך. מחכים על המדרכה 🚌', 2600); }; if (to && dests.includes(to)) return go(to); if (dests.length === 1) return go(dests[0]);
  openPanel('לאן נוסעים?', `<div class="opts">${dests.map(d => `<button class="opt" data-d="${d}"><span style="font-size:46px">${{ home: '🏠', school: '🏫', super: '🛒' }[d]}</span><span>${STOP_NAME[d]}</span></button>`).join('')}</div>`, b => b.querySelectorAll('[data-d]').forEach(e => e.onclick = () => { closePanel(); go(e.dataset.d); }));
}
// a far errand can be done by bus: which stop to wait at, and where to get off
function busFor(x, z) { const p = me.root.position, zone = (a, b) => a < 24 && b < 40 ? 'home' : a < 58 ? 'school' : 'super', A = zone(p.x, p.z), B2 = zone(x, z); if (A === B2 || curRoom !== 'street' || Math.hypot(x - p.x, z - p.z) < 40) return null; const L = TR.lineFor(A, B2); return L ? { spot: W.spots.find(s => s.kind === 'bus' && s.line === L && s.stop === A), to: B2 } : null; }
/* crossing the road: only at a crossing, and only on green */
let roadSay = 0;
function roadRules(p, ox, oz, dt) { roadSay -= dt; const a = TR.crossingAt(ox, oz), b = TR.crossingAt(p.x, p.z); if (b && !a && b.state !== 'ped') { p.x = ox; p.z = oz; if (roadSay <= 0) { roadSay = 7; toast('אדום 🔴 מחכים רגע לירוק', 2000); } return true; } return false; }
function roadHint(ox, oz, dx, dz) { if (roadSay > 0 || curRoom !== 'street') return; const x = ox + dx * 0.6, z = oz + dz * 0.6; if (onRoad(x, z) && !TR.crossingAt(x, z)) { roadSay = 9; toast('עוברים רק במעבר חצייה 🚸', 2200); } }

/* ---------- the day in order: morning at home → school → afternoon → free time ---------- */
const HELPS = ['bottle', 'plant', 'shop', 'shoes', 'laundry', 'trash', 'table', 'siddur', 'water', 'toy', 'mail', 'sibbook'];
const HELP_OUT = ['shop', 'trash', 'mail'];
const PHASES = [
  { id: 'morning', icon: '☀️', title: '☀️ בוקר טוב', ms: ['negel', 'brush'] },
  { id: 'school', icon: '🏫', title: '🏫 לבית הספר', ms: ['school'] },
  { id: 'help', icon: '💛', title: '💛 עוזרים לאמא', ms: HELPS },
  { id: 'free', icon: '🎈', title: '🎈 זמן חופשי — מה בא לך?', ms: [] },
];
const FREE_IDEAS = ['🎨 לקשט את החדר שלי', '⛄ בגינה: איש שלג, כדורי שלג, מזחלות', '🧮 בסופר: קניות וקופאי', '🔎 בספרייה: סיפורים ותפזורת', '🍞 במטבח: אופים חלות', '🧠 בסלון: משחק זיכרון', '🏆 לשבור שיא של האחים!', '😴 כשמתעייפים — קריאת שמע ולישון במיטה'];
const FREE_SMALL = ['🎨 לקשט את החדר שלי', '⛄ בגינה: איש שלג ומזחלות', '🛍️ בסופר: המוכר הקטן', '🌗 בספרייה: של מי הצל?', '🧠 בסלון: משחק זיכרון', '🎮 עוד משחקים — בכפתור למטה', '😴 כשמתעייפים — לישון במיטה'];
let lastPhase = null;
function planDay() { // today's help: how many and how hard grows with your help level
  if (P.plan && P.plan.day === P.gday) return P.plan;
  const small = TIER() === 0, lv = Math.min(small ? 3 : 5, P.helpLv || 1), n = (small ? [1, 1, 2] : [1, 2, 3, 3, 4])[lv - 1], ids = [], last = (P.plan && P.plan.ids) || [];
  const pool = HELPS.filter(id => !last.includes(id) && (id !== 'sibbook' || sibs.length) && !(small && HELP_OUT.includes(id)) && (lv >= 2 || !HELP_OUT.includes(id) || id === 'shop')).sort(() => Math.random() - 0.5);
  if (lv >= 3 && !small) { const o = pool.find(id => HELP_OUT.includes(id)); if (o) ids.push(o); }
  for (const id of pool) { if (ids.length >= n) break; if (!ids.includes(id)) ids.push(id); }
  P.plan = { day: P.gday, ids, lv, sib: sibs.length ? sibs[Math.floor(Math.random() * sibs.length)].p.id : null, timer: lv >= 4 ? 240 : 0 }; savePlayer(P); return P.plan;
}
const inPlan = id => { const m = MISSIONS.find(x => x.id === id); return !m || !m.req || planDay().ids.includes(id); };
const phaseIdx = () => { if (!P) return 0; for (let i = 0; i < 3; i++) if (PHASES[i].ms.some(id => inPlan(id) && !P.done[id])) return i; return 3; };
const TODAY = () => ['negel', 'brush', 'school', ...planDay().ids, 'sleep'];
function onPhase() { // a part of the day is done: now life may surprise you
  if (!P || mode === 'menu' || P.mode === 'free' || !MS.daily) return; sfx.fanfare(); P.trip = null; P.lifeTurn = true; savePlayer(P); hud(); toast(['', 'מאורגנים ומוכנים ליום! ☀️', 'יופי של שיעור! 🌟', `עזרה גדולה בבית! כל הכבוד ${P.name} 💛`][phaseIdx()] || 'כל הכבוד!', 2600); MS.soon(5);
}
function dailyStart() { // the ordinary part of the day begins by itself
  const ph = phaseIdx(); lastPhase = ph;
  if (ph === 0) notify('ima', 'בוקר טוב! נוטלים ידיים, מצחצחים שיניים ומתארגנים', 6000);
  if (ph === 1) notify('ima', 'הגיע הזמן ללימודים! אפשר לנסוע באוטובוס מהתחנה ליד הבית, או ללכת ברגל 🚶', 6500);
  if (ph === 2) { const pl = planDay(); notify('ima', `אפשר עזרה קטנה בבית? ${reqLine(2)}${pl.timer ? ` · ⏱ מי שמסיים תוך ${pl.timer / 60} דקות מקבל בונוס!` : ''}`, 8000); }
}
/* ---------- the clock of the game day, and its light ---------- */
const RATE = [1 / 4, 1 / 4, 1 / 3, 1 / 1.5, 1 / 3], CAP = [8 * 60 + 40, 12 * 60 + 50, 17 * 60 + 45, 24 * 60, 21 * 60 + 30];
let lastMin = -1;
function dayClock(dt) { // no running clock: it is day until you go to bed
  if (!P || seq || mode === 'seq') return; gm = 9 * 60;
  if ((lastMin += dt) > 3) { lastMin = 0; hud(); }
}
const LIGHT = { // sun colour, sun strength, sky colour, ground colour, sky strength
  night: ['#8fa2e0', 0.35, '#7f8fc0', '#3a3040', 0.5], dawn: ['#ffc08a', 2.0, '#d8e0f5', '#a88a6a', 1.35], day: ['#ffe2bd', 2.75, '#dfe9ff', '#b89470', 1.7],
  gold: ['#ffb070', 2.2, '#f0dcc8', '#a07850', 1.45], dusk: ['#ff8a60', 0.9, '#a8a8d8', '#604858', 0.9], lamp: ['#ffcf90', 0.9, '#ffe0b8', '#7a5a40', 1.25],
};
const LKEYS = [[0, 'night'], [6 * 60 + 15, 'night'], [6 * 60 + 50, 'dawn'], [7 * 60 + 40, 'day'], [16 * 60, 'day'], [17 * 60 + 45, 'gold'], [19 * 60, 'dusk'], [20 * 60, 'night'], [24 * 60, 'night']];
const Lcur = { sun: new THREE.Color(), si: 2.6, sky: new THREE.Color(), gnd: new THREE.Color(), hi: 1.7 };
function lightTarget() {
  const t = ((gm % 1440) + 1440) % 1440; let i = 0; while (i < LKEYS.length - 2 && LKEYS[i + 1][0] <= t) i++;
  const [t0, a] = LKEYS[i], [t1, b] = LKEYS[i + 1], k = t1 > t0 ? (t - t0) / (t1 - t0) : 0, A = LIGHT[a], B = LIGHT[b];
  const o = { sun: new THREE.Color(A[0]).lerp(new THREE.Color(B[0]), k), si: A[1] + (B[1] - A[1]) * k, sky: new THREE.Color(A[2]).lerp(new THREE.Color(B[2]), k), gnd: new THREE.Color(A[3]).lerp(new THREE.Color(B[3]), k), hi: A[4] + (B[4] - A[4]) * k };
  const r = curRoom && W.R[curRoom], indoor = r && !r.outdoor;
  if (indoor) { const L = LIGHT.lamp, dark = Math.max(0, Math.min(1, (1.6 - o.si) / 1.3)); o.sun.lerp(new THREE.Color(L[0]), dark); o.si += (L[1] - o.si) * dark; o.sky.lerp(new THREE.Color(L[2]), dark); o.gnd.lerp(new THREE.Color(L[3]), dark); o.hi += (L[4] - o.hi) * dark; } // lamps are on inside in the evening
  o.bg = t < 6 * 60 + 30 || t >= 19 * 60 + 45 ? 'night' : t >= 17 * 60 + 50 || t < 7 * 60 + 5 ? 'dusk' : 'day'; return o;
}
const SKYC = { day: ['#4f8fd3', '#e3edf5', '#ffffff', 0, 1], dusk: ['#5a5f9a', '#f3b083', '#ffd9c0', 0.2, 1.2], night: ['#0b1430', '#33426e', '#46527c', 1, 0] }, tmpC = new THREE.Color();
function lightApply() { sun.color.copy(Lcur.sun); sun.intensity = Lcur.si; hemi.color.copy(Lcur.sky); hemi.groundColor.copy(Lcur.gnd); hemi.intensity = Lcur.hi * 0.24; const r = curRoom && W.R[curRoom], ind = r && !r.outdoor; scene.environmentIntensity = Lcur.hi * (ind ? 0.27 : 0.27); }
function skyTick(dt, bg) { const u = sky.material.uniforms, S = SKYC[bg], k = 1 - Math.pow(0.2, dt); u.a.value.lerp(tmpC.set(S[0]), k); u.b.value.lerp(tmpC.set(S[1]), k); u.cl.value.lerp(tmpC.set(S[2]), k); u.st.value += (S[3] - u.st.value) * k; u.sk.value += (S[4] - u.sk.value) * k; u.t.value += dt; scene.fog.color.copy(u.b.value); }
function lightNow() { const o = lightTarget(); Object.assign(Lcur, { si: o.si, hi: o.hi }); Lcur.sun.copy(o.sun); Lcur.sky.copy(o.sky); Lcur.gnd.copy(o.gnd); skyTick(99, o.bg); lightApply(); }
// the opening picture: the two soldiers in front of the house
const heroes = ['girl', 'boy'].map((k, i) => { const c = new Char(k, { outfit: 'uniform' }); c.root.position.set(i ? -0.35 : 0.95, 0, 11.9); c.root.rotation.y = i ? 0.22 : -0.12; scene.add(c.root); return c; });
function heroTick(dt) { const on = !me; for (const [i, c] of heroes.entries()) { c.root.visible = on; if (!on) continue; if (!c.pose && Math.random() < dt * 0.13) c.setPose(Math.random() < 0.7 ? 'wave' : 'cheer', 1.6); c.update(dt); } }
function lightTick(dt) { heroTick(dt); const o = lightTarget(), k = 1 - Math.pow(0.2, dt); Lcur.sun.lerp(o.sun, k); Lcur.sky.lerp(o.sky, k); Lcur.gnd.lerp(o.gnd, k); Lcur.si += (o.si - Lcur.si) * k; Lcur.hi += (o.hi - Lcur.hi) * k; skyTick(dt, o.bg); lightApply(); }

/* ---------- evening: dinner with the family, then Shema and bed, then a new day ---------- */
function fadeDo(fn, hold = 450) { fade.style.transition = 'opacity .45s'; fade.style.opacity = '1'; setTimeout(() => { fn(); fade.style.opacity = '0'; }, hold); }
const sitAt = (c, x, z, h, drop = 0.06) => { c.root.position.set(x, 0, z); c.heading = h; c.root.rotation.y = h; c.sit = true; c.sitDrop = drop; };
function startDinner() {
  if (seq) return; mode = 'seq'; dropCarry(); moveTo = null; autoNav = false; $('#prompt').classList.remove('on'); $('#call').classList.remove('on'); story.call = null;
  seq = { kind: 'dinner', abba: [abba.root.position.clone(), abba.heading, abba.sitDrop, npcs[2].room], meir: [meir.root.position.clone(), meir.heading, npcs[1].room] };
  fadeDo(() => {
    sitAt(me, 0.5, -0.05, 0); sitAt(abba, 2.55, 1.0, -Math.PI / 2); sitAt(ima, -1.55, 1.0, Math.PI / 2); sitAt(meir, 1.6, 2.05, Math.PI, 0.02);
    npcs[2].room = 'dining'; NPC.abba.present = true; NPC.ima.room = 'dining'; NPC.ima.present = true; npcs[1].room = 'dining'; npcs[0].fixed = npcs[1].fixed = true;
    enterRoom('dining', true);
    seq.cam = [new THREE.Vector3(1.2, 5.4, 5.0), new THREE.Vector3(0.5, 0.7, 0.9)];
  });
  const pn = W.deco.quiz && W.deco.quiz.own && W.deco.quiz.name, learned = pn ? `למדנו על פרשת ${pn}!` : 'למדנו דברים מעניינים!';
  const T0 = [[1300, () => say(abba, 'אבא', `${P.name}, מה ${G('למדת', 'למדת')} היום ב${P.kind === 'girl' ? 'בית הספר' : 'תלמוד תורה'}?`, 3200)],
    [4800, () => { say(me, '', learned, 3000); me.setPose('wave', 1.2); }],
    [8200, () => { say(ima, 'אמא', `כל הכבוד! ${G('אתה', 'את')} ${G('ממש חכם', 'ממש חכמה')} 😊`, 3000); sparkle(new THREE.Vector3(0.5, 1.4, 1.0), 26); }],
    [11400, () => { say(meir, 'מאיר', 'אני רוצה עוד פתיתים!', 2600); meir.bounce(); sfx.pop(); }],
    [14600, () => fadeDo(endDinner)]];
  for (const [ms, f] of T0) setTimeout(() => { if (seq && seq.kind === 'dinner') f(); }, ms);
}
function endDinner() {
  const s = seq; seq = null; me.sit = false; me.root.position.set(0.5, 0, -0.75); me.heading = Math.PI; me.root.rotation.y = Math.PI;
  abba.root.position.copy(s.abba[0]); abba.heading = s.abba[1]; abba.sitDrop = s.abba[2]; npcs[2].room = s.abba[3]; abba.root.rotation.y = abba.heading; abba.sit = true;
  meir.sit = false; meir.root.position.copy(s.meir[0]); meir.heading = s.meir[1]; npcs[1].room = s.meir[2]; npcs[0].fixed = npcs[1].fixed = false;
  ima.sit = false; NPC.ima.present = false; ima.root.visible = false; enterRoom('dining', true); mode = 'play'; camTarget.copy(me.root.position);
  completeMission('dinner', 2);
  setTimeout(() => notify('ima', `איזו ארוחה נעימה! עכשיו — ${G('לך', 'לכי')} לחדר, קריאת שמע ולישון. מחר יום חדש 🌙`, 7000), 2200);
}
function startSleep() {
  if (seq) return; mode = 'seq'; dropCarry(); moveTo = null; autoNav = false; $('#prompt').classList.remove('on');
  const girl = P.kind === 'girl', at = girl ? [-4.02, -10.6, Math.PI / 2] : [-9.4, -10.75, 0];
  seq = { kind: 'sleep' };
  fadeDo(() => {
    sitAt(me, at[0], at[1], at[2], 0.04); gm = Math.max(gm, 20 * 60 + 30); lightNow();
    const f = new THREE.Vector3(Math.sin(at[2]), 0, Math.cos(at[2])), p = me.root.position;
    seq.cam = [new THREE.Vector3(p.x + f.x * 2.3, 1.5, p.z + f.z * 2.3), new THREE.Vector3(p.x, 0.75, p.z)];
  });
  const T0 = [[1500, () => { say(me, '', 'שמע ישראל, ה׳ אלוקינו, ה׳ אחד', 4200); me.setPose('kiss', 1.4); }],
    [6200, () => { completeMission('sleep', 2); grantSticker('עוד יום יפה נגמר'); }],
    [9000, () => night()]];
  for (const [ms, f] of T0) setTimeout(() => { if (seq && seq.kind === 'sleep') f(); }, ms);
}
function night() {
  const el = document.createElement('div'); el.id = 'nightT'; el.innerHTML = `<div class="moon">🌙</div><b>לילה טוב, ${esc(P.name)}</b><small>מחר — יום ${(P.gday || 1) + 1}</small>`; document.body.append(el);
  requestAnimationFrame(() => el.classList.add('on')); sfx.whoosh();
  setTimeout(() => { newDay(); }, 3200);
  setTimeout(() => { el.classList.remove('on'); setTimeout(() => el.remove(), 900); }, 4200);
}
function newDay() {
  P.gday = (P.gday || 1) + 1; P.done = {}; P.prog = {}; P.plays = {}; P.kissed = {}; P.req = {}; P.treats = 0; P.gave = false;
  gm = 9 * 60; lastPhase = 0; lastMin = 0; story = { nextT: 30 + Math.random() * 10, call: null, leaveT: 0 }; ride = null; TR.cancel();
  for (const g of ['boy', 'girl']) W.deco.kids[g].mess.forEach(m => m.visible = true); baby.sleepy = false;
  seq = null; me.sit = false; const s = spotOf(x => x.id === 'sleep'); me.root.position.set(s.x, 0, s.z); me.bounce();
  NPC.ima.present = false; ima.root.visible = false; NPC.abba.present = Math.random() < 0.5; enterRoom(K().room, true); camTarget.copy(me.root.position);
  mode = 'play'; lightNow(); hud(); P.allowDay = P.gday; savePlayer(P); if (P.mode !== 'free') { P.lifeTurn = false; MS.soon(6); }
  setTimeout(() => { notify('both', `בוקר טוב ${P.name}! ☀️ יום ${P.gday}. דמי כיס: ${ALLOWANCE} מטבעות`, 8000); for (let i = 0; i < ALLOWANCE; i++) setTimeout(() => { sfx.coin(); addCoins(1); }, 500 + i * 200); }, 1500);
}

// where the next task is, and the way there
function spotOf(f) { const g = P.kind === 'girl' ? 'girl' : 'boy'; return W.spots.find(s => f(s) && (!s.gender || s.gender === g)); }
function nextTask() {
  if (!P || seq || P.mode === 'free') return null; if (MS && MS.on) return MS.nextTask(); if (!MS || !MS.daily) return null; const ph = phaseIdx();
  const qs = questStep(); if (qs && ph >= 2 && !(ph === 2 && P.req[planDay().ids[0]] && carry === planDay().ids[0])) { const sp = qs.do === 'game' ? spotOf(x => x.kind === 'game' && x.game === qs.game) : W.spots.find(x => x.kind === 'quest'); if (sp) return { m: { id: 'quest', title: qs.text, icon: 'star' }, s: sp, room: [].concat(sp.room).includes(curRoom) ? curRoom : [].concat(sp.room)[0] }; }
  if (ph === 3) return null;
  for (const id of PHASES[ph].ms) { if (!inPlan(id)) continue;
    if (P.done[id]) continue; const m = MISSIONS.find(x => x.id === id);
    if (m.req && !P.req[id]) continue;
    let s = null;
    if (id === 'negel') s = spotOf(x => x.id === 'negel');
    if (id === 'toys') s = spotOf(x => x.id === 'toys');
    if (id === 'mezuzah') { const list = W.spots.filter(x => x.kind === 'mezuzah' && !P.kissed[x.id]); s = list.find(x => [].concat(x.room).includes(curRoom)) || list[0]; }
    if (id === 'bottle') s = carry === 'bottle' ? spotOf(x => x.id === 'baby') : spotOf(x => x.id === 'fridge');
    if (id === 'shoes') s = carry === 'shoes' ? spotOf(x => x.id === 'meir') : spotOf(x => x.id === 'shoes');
    if (id === 'school') { const cls = W.deco.school[P.kind === 'girl' ? 'girl' : 'boy'].room; s = spotOf(x => x.id === 'quiz' && x.room === cls); }
    if (id === 'shop') s = spotOf(x => x.id === 'shoplist');
    if (ERR[id]) s = spotOf(x => x.id === id + (carry === id ? '_give' : '_get'));
    if (id === 'dinner') s = spotOf(x => x.id === 'dinner');
    if (id === 'sleep') s = spotOf(x => x.id === 'sleep');
    if (id === 'tzedakah') s = W.spots.find(x => x.kind === 'pushka' && x.room === curRoom) || W.spots.find(x => x.kind === 'pushka' && x.room === 'hall');
    if (s) return { m, s, room: [].concat(s.room)[0] === undefined ? curRoom : ([].concat(s.room).includes(curRoom) ? curRoom : [].concat(s.room)[0]) };
  }
  return null;
}
// one walking map for the whole world: rooms, doors, the street — the character finds the way around everything
let NAV = null;
function navGrid() {
  if (NAV) return NAV; const c = 0.25, x0 = -43, z0 = -23, nx = Math.ceil(148 / c), nz = Math.ceil(90 / c), bl = new Uint8Array(nx * nz), rad = 0.3;
  for (const b of W.obstacles) { const i0 = Math.max(0, Math.floor((b.x0 - rad - x0) / c)), i1 = Math.min(nx - 1, Math.floor((b.x1 + rad - x0) / c)), j0 = Math.max(0, Math.floor((b.z0 - rad - z0) / c)), j1 = Math.min(nz - 1, Math.floor((b.z1 + rad - z0) / c)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = x0 + (i + 0.5) * c, z = z0 + (j + 0.5) * c; if (x > b.x0 - rad && x < b.x1 + rad && z > b.z0 - rad && z < b.z1 + rad) bl[j * nx + i] = 1; } }
  return (NAV = { x0, z0, c, nx, nz, bl });
}
function routeNext() { return null; }
const guide = new THREE.Group(); scene.add(guide); guide.visible = false;
{ const gm2 = new THREE.MeshBasicMaterial({ color: '#ffc341' }); const cone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 16), gm2); cone.rotation.x = Math.PI; cone.position.y = 2.3; guide.add(cone); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 8, 32), gm2); ring.rotation.x = Math.PI / 2; ring.position.y = 0.05; guide.add(ring); guide.userData = { cone, ring }; }
let guideAt = null, autoNav = false;
function guideTick(dt) {
  guideAt = null; const t = nextTask(), gEl = $('#guide');
  if (!t || mode !== 'play' || !me) { guide.visible = false; gEl.classList.remove('on'); autoNav = false; return; }
  let x = t.s.x, z = t.s.z, where = '';
  let wx = x, wz = z;
  if (t.room !== curRoom) where = `אל ${W.rooms.find(r => r.id === t.room).name}`;
  guideAt = { x, z, final: t.room === curRoom, spot: t.s };
  const near = Math.hypot(me.root.position.x - x, me.root.position.z - z) < 1.0;
  guide.visible = !near || !guideAt.final; guide.position.set(x, 0, z); const k = performance.now() / 1000; guide.userData.cone.position.y = 2.3 + Math.sin(k * 4) * 0.15; guide.userData.ring.scale.setScalar(1 + Math.sin(k * 4) * 0.08);
  const far = t.room === 'street' || W.R[t.room]?.bld !== 'house' || curRoom === 'street' ? busFor(t.s.x, t.s.z) : null; gEl._far = far; const html = `<span>➡️ ${esc(t.m.title)}${where ? ` · ${esc(where)}` : ''}</span><button id="goBtn">${autoNav ? '⏸ עצור' : '🧭 קח אותי'}</button>${far && !autoNav ? '<button id="byBus">🚌 באוטובוס</button>' : ''}`; if (gEl._h !== html) { gEl._h = html; gEl.innerHTML = html; } gEl.classList.add('on');
  const close = Math.hypot(me.root.position.x - wx, me.root.position.z - wz) < 0.4;
  if (autoNav) { if (guideAt.final && close) { autoNav = false; moveTo = null; sfx.pop(); } else if (!moveTo || !moveTo.auto || Math.abs(moveTo.x - wx) + Math.abs(moveTo.z - wz) > 0.01) moveTo = { x: wx, z: wz, auto: true }; }
}
// walking by clicking or tapping on the floor
let moveTo = null, stuckT = 0, goCool = 0;
const ray = new THREE.Raycaster(), floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function clickWalk(cx, cy) {
  if (!me || !['play', 'toys', 'shop', 'snow'].includes(mode) || cine) return;
  const v = new THREE.Vector2(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(v, camera);
  const pt = new THREE.Vector3(); if (!ray.ray.intersectPlane(floorPlane, pt)) return;
  let target = { x: pt.x, z: pt.z };
  if (mode === 'play') { const g = P.kind === 'girl' ? 'girl' : 'boy'; let best = null, bd = 1.1; for (const s of W.spots) { if (s.room && ![].concat(s.room).includes(curRoom)) continue; if (s.gender && s.gender !== g) continue; const d = Math.hypot(s.x - pt.x, s.z - pt.z); if (d < bd) { bd = d; best = s; } } if (best) target = { x: best.x, z: best.z, spot: best }; }
  moveTo = target; autoNav = false; stuckT = 0; clickFx(pt);
}
const clickRing = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.32, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false })); clickRing.rotation.x = -Math.PI / 2; clickRing.visible = false; scene.add(clickRing);
function clickFx(p) { clickRing.position.set(p.x, 0.04, p.z); clickRing.visible = true; clickRing.scale.setScalar(0.5); clickRing.userData.t = 0; }
function findPath(from, to) {
  const G = navGrid(), { x0, z0, c, nx, nz, bl } = G, cell = (x, z) => [Math.floor((x - x0) / c), Math.floor((z - z0) / c)];
  let [si, sj] = cell(from.x, from.z), [ti, tj] = cell(to.x, to.z); if (si < 0 || sj < 0 || si >= nx || sj >= nz || ti < 0 || tj < 0 || ti >= nx || tj >= nz) return null;
  const free = (i, j) => i >= 0 && j >= 0 && i < nx && j < nz && !bl[j * nx + i];
  const near = (i0, j0) => { if (free(i0, j0)) return [i0, j0]; for (let r = 1; r <= 6; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) if ((Math.abs(di) === r || Math.abs(dj) === r) && free(i0 + di, j0 + dj)) return [i0 + di, j0 + dj]; return null; };
  const T0 = near(ti, tj), S0 = near(si, sj); if (!T0 || !S0) return null; [ti, tj] = T0; [si, sj] = S0;
  const N = nx * nz, g = new Float32Array(N).fill(1e9), came = new Int32Array(N).fill(-1), closed = new Uint8Array(N), start = sj * nx + si, goal = tj * nx + ti, h = k => 1.25 * Math.hypot(k % nx - ti, Math.floor(k / nx) - tj);
  const heap = [], push = (f, k) => { heap.push([f, k]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  g[start] = 0; push(h(start), start); let it = 0;
  while (heap.length && it++ < 260000) {
    const [f, cur] = pop(); if (cur === goal) break; if (f - h(cur) > g[cur] + 1e-3) continue; if (closed[cur]) continue; closed[cur] = 1; const ci = cur % nx, cj = Math.floor(cur / nx);
    for (const [di, dj, w] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.41], [1, -1, 1.41], [-1, 1, 1.41], [-1, -1, 1.41]]) { const ni = ci + di, nj = cj + dj; if (!free(ni, nj)) continue; if (di && dj && (!free(ci + di, cj) || !free(ci, cj + dj))) continue; const nk = nj * nx + ni, ng = g[cur] + w; if (ng < g[nk]) { g[nk] = ng; came[nk] = cur; push(ng + h(nk), nk); } }
  }
  if (came[goal] < 0 && goal !== start) return null;
  const pts = []; for (let k = goal; k !== start && k >= 0; k = came[k]) pts.push({ x: x0 + (k % nx + 0.5) * c, z: z0 + (Math.floor(k / nx) + 0.5) * c }); pts.reverse();
  // straighten: keep a point only where the way bends
  const out = []; let last = { x: from.x, z: from.z };
  const clear = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / (c * 0.5)); for (let k = 1; k < n; k++) { const x = a.x + (b.x - a.x) * k / n, z = a.z + (b.z - a.z) * k / n, [i, j] = cell(x, z); if (!free(i, j)) return false; } return true; };
  for (let k = 0; k < pts.length; k++) { const nxt = pts[k + 1]; if (!nxt || !clear(last, nxt)) { out.push(pts[k]); last = pts[k]; } }
  const end = { x: to.x, z: to.z }, [ei, ej] = cell(to.x, to.z); if (free(ei, ej)) out.push(end); else if (!out.length) out.push(pts[pts.length - 1] || end);
  return out;
}
function walkGoal() { // where to head now: along a path around furniture and walls, through doors, out to the street
  if (!moveTo) return null; if (moveTo.direct) return { x: moveTo.x, z: moveTo.z, last: true }; const T = moveTo, key = `${T.x.toFixed(2)},${T.z.toFixed(2)}`;
  if (moveTo.pathKey !== key) { moveTo.pathKey = key; moveTo.path = findPath(me.root.position, T) || [{ x: T.x, z: T.z }]; }
  const p = me.root.position; while (moveTo.path.length > 1 && Math.hypot(moveTo.path[0].x - p.x, moveTo.path[0].z - p.z) < 0.35) moveTo.path.shift();
  const g = moveTo.path[0]; g.last = moveTo.path.length === 1; return g;
}
// help through doorways: line up with the doorway when walking into it
function doorAssist(p, dx, dz, dt) {
  for (const o of DOORS) { if (!o.rooms.includes(curRoom)) continue;
    const H = o.line === 'z', mid = (o.a + o.b) / 2, u = (H ? p.x : p.z) - mid, v = (H ? p.z : p.x) - o.c, across = Math.abs(H ? dz : dx);
    if (Math.abs(v) < 1.1 && Math.abs(u) < (o.b - o.a) / 2 + 0.6 && across > 0.4) { const pull = Math.sign(u) * Math.min(Math.abs(u), dt * 3.2); if (H) p.x -= pull; else p.z -= pull; }
  }
}

/* ---------- going between the house, the street and the schools ---------- */
function goTo(to) {
  goCool = 1.6; moveTo = null;
  for (const b of bubbles) b.el.remove(); bubbles.length = 0;
  sfx.whoosh(); dropCarry(); fade.style.transition = 'none'; fade.style.opacity = '1';
  setTimeout(() => { me.root.position.set(to.x, 0, to.z); me.heading = to.h; me.root.rotation.y = to.h; enterRoom(to.room, true); const r = $('#room'); r.innerHTML = `<small>אני ב</small>${esc(W.rooms.find(q => q.id === to.room).name)}`; r.classList.add('on'); camTarget.copy(me.root.position); fade.style.transition = 'opacity .45s'; fade.style.opacity = '0';
    if (to.room === 'street' && !P.seenStreet) { P.seenStreet = true; savePlayer(P); setTimeout(() => say(me, '', 'וואו, שלג! התלמוד תורה ובית הספר כאן ברחוב', 3400), 700); }
    if (to.room === 'library') setTimeout(() => { librarian.setPose('wave', 1.4); say(librarian, 'הספרנית', `שלום ${P.name}! ${G('ברוך הבא', 'ברוכה הבאה')} לספרייה. בפינת הקריאה יש סיפורים — ${G('בחר', 'בחרי')} ספר!`, 3800); }, 600);
    if (to.room === 'grocery') setTimeout(() => { grocer.setPose('wave', 1.4); say(grocer, 'המוכר', `שלום ${P.name}! ${G('ברוך הבא', 'ברוכה הבאה')} למכולת. רשימת הקניות של אמא — כאן אצלי בקופה`, 3800); }, 600);
    if (W.deco.school.boy.room === to.room || W.deco.school.girl.room === to.room) setTimeout(() => { teacher().setPose('wave', 1.4); say(teacher(), tName(), `שלום ${P.name}! ${W.deco.quiz.name ? `השבוע אנחנו לומדים פרשת ${W.deco.quiz.name}.` : ''} ${G('בוא', 'בואי')} לחידון, או לשחק בתופסים אותיות!`, 4200); }, 600);
  }, 260);
}
/* ---------- school: a light parsha quiz ---------- */
let qz = null;
function startQuiz() {
  if (TIER() === 0) { say(teacher(), tName(), 'חידון תמונות! מוכנים?', 1600); GM.picQuiz({ open: openPanel, close: closePanel, sfx, tier: 0, speak: t => speak(t, voiceOn(), P.kind === 'girl' ? 'f' : 'm') }, (stars, ok) => { teacher().setPose('cheer', 1.4); sparkle(me.root.position.clone().add(new THREE.Vector3(0, 1.6, 0)), 30); schoolDone(stars, ok); }); return; }
  const Q = W.deco.quiz, tr = TIER(), pool = Q.qs.slice().sort(() => Math.random() - 0.5).slice(0, [3, 4, 5, 5][tr]);
  qz = { i: 0, ok: 0, list: pool.map(([q, ...a]) => ({ q, right: a[0], opts: a.slice(0, [2, 3, 4, 4][tr]).sort(() => Math.random() - 0.5) })) };
  closeUp(teacher().root.position.clone().add(new THREE.Vector3(0, 1.5, 0)), { dist: 2.6, h: 0.1, face: 0, dur: 1.4 });
  say(teacher(), tName(), Q.own ? `חידון על פרשת ${Q.name}! מוכנים?` : 'חידון קטן על התורה! מוכנים?', 2400);
  setTimeout(quizStep, 900);
}
function quizStep() {
  const it = qz.list[qz.i], Q = W.deco.quiz;
  openPanel(`${Q.own ? `פרשת ${Q.name}` : 'חידון תורה'} · שאלה ${qz.i + 1} מתוך ${qz.list.length}`, `<div style="font-size:26px;font-weight:800;text-align:center;margin:8px 0 14px">${esc(it.q)}</div><div class="opts">${it.opts.map((o, k) => `<button class="opt qa" data-k="${k}" style="min-width:150px;font-size:22px">${esc(o)}</button>`).join('')}</div><div id="qFb" style="min-height:34px;text-align:center;font-size:21px;font-weight:800"></div>`,
    b => b.querySelectorAll('[data-k]').forEach(btn => btn.onclick = () => quizAnswer(btn, it)));
  speak(it.q + '. ' + it.opts.join(', '), voiceOn(), P.kind === 'girl' ? 'f' : 'm');
}
function quizAnswer(btn, it) {
  if (qz.locked) return; qz.locked = true; const ok = btn.textContent === it.right;
  $('#panelB').querySelectorAll('[data-k]').forEach(b => { if (b.textContent === it.right) { b.style.borderColor = '#38b07a'; b.style.background = '#e6f8ee'; } else if (b === btn) { b.style.borderColor = '#e05a4f'; b.style.background = '#fdecea'; } });
  if (ok) { qz.ok++; sfx.star(); $('#qFb').innerHTML = ['נכון מאוד! ⭐', 'יפה מאוד! ⭐', 'צדקת! ⭐'][qz.i % 3]; teacher().setPose('cheer', 0.9); }
  else { sfx.boop(); $('#qFb').innerHTML = `כמעט! התשובה: ${esc(it.right)}`; }
  speak(ok ? 'נכון מאוד!' : `כמעט. התשובה: ${it.right}`, voiceOn(), P.kind === 'girl' ? 'f' : 'm');
  setTimeout(() => { qz.locked = false; qz.i++; if (qz.i < qz.list.length) quizStep(); else quizEnd(); }, ok ? 1100 : 2000);
}
function quizEnd() {
  const n = qz.list.length, ok = qz.ok, stars = ok === n ? 3 : ok >= Math.ceil(n / 2) ? 2 : ok > 0 ? 1 : 0; closePanel();
  sparkle(me.root.position.clone().add(new THREE.Vector3(0, 1.6, 0)), 30); teacher().setPose('cheer', 1.4);
  say(teacher(), tName(), ok === n ? `מצוין! ענית נכון על הכול!` : `כל הכבוד! ${ok} תשובות נכונות מתוך ${n}`, 3400);
  schoolDone(stars, ok);
}
function schoolDone(stars, coins) {
  if (!P.done.school && stars) completeMission('school', stars);
  else if (stars) toast('כבר קיבלת כוכבים על השיעור היום — אבל היה כיף!');
  const pay = P.done.schoolPaid ? 0 : coins; P.done.schoolPaid = true;
  if (pay > 0) setTimeout(() => { addCoins(pay, me.root.position.clone().add(new THREE.Vector3(0, 2.3, 0))); sfx.coin(); toast(`פרס מ${tName()}: ${pay} מטבעות`, 2400); }, 1200);
  savePlayer(P);
}
/* ---------- school: catch the letters ---------- */
const ALEF = 'אבגדהוזחטיכלמנסעפצקרשת', LOOK = { 'ב': 'כ', 'כ': 'ב', 'ד': 'ר', 'ר': 'ד', 'ו': 'ז', 'ז': 'ו', 'ח': 'ת', 'ת': 'ח', 'ה': 'ח', 'ס': 'ם', 'ע': 'צ', 'נ': 'ג', 'ג': 'נ' };
let lg = null;
const WORDS2 = ['שבת', 'תורה', 'משה', 'אהרן', 'שלום', 'ברכה', 'צדקה', 'מצוה', 'סידור', 'חלה', 'נר'], WORDS3 = ['ירושלים', 'בראשית', 'מצוות', 'חנוכה', 'משכן', 'תפילין', 'מזוזה', 'ציצית', 'חומש', 'שבטים', 'מנורה'];
function startLetters() {
  mode = 'dialog'; const tr = TIER(), young = tr === 0, c = document.createElement('canvas'); c.id = 'lgame';
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:60;background:linear-gradient(#bfe0ff,#eaf4ff)'; document.body.append(c); c.width = innerWidth; c.height = innerHeight;
  lg = { c, x: c.getContext('2d'), t: young ? 50 : 45, score: 0, miss: 0, items: [], spawn: 0, px: innerWidth / 2, target: ALEF[Math.floor(Math.random() * (young ? 11 : 22))], left: 0, right: 0, young, last: performance.now(), pops: [] };
  lg.tr = tr; lg.speed = [100, 140, 165, 190][tr]; lg.goals = [[3, 6, 9], [5, 9, 13], [7, 12, 17], [9, 14, 20]][tr];
  if (tr >= 2) { const qn = (W.deco.quiz.name || '').replace(/[ ־]/g, ''); lg.words = (tr === 2 ? WORDS2 : WORDS3).slice().sort(() => Math.random() - 0.5); if (qn && tr === 2) lg.words.unshift(qn); lg.word = lg.words.shift(); lg.wi = 0; lg.target = lg.word[0]; }
  const say1 = () => speak(lg.word ? `${G('תפוס', 'תפסי')} את האותיות של המילה ${lg.word}` : `${G('תפוס', 'תפסי')} את האות ${lg.target}`, voiceOn());
  say1(); lg.newT = young ? 14 : 10; $('#hud').classList.remove('on');
  lg.key = e => { if (e.code === 'ArrowLeft') lg.left = e.type === 'keydown'; if (e.code === 'ArrowRight') lg.right = e.type === 'keydown'; if (e.code === 'Escape' && e.type === 'keydown') endLetters(true); };
  lg.mouse = e => { lg.px = e.clientX; }; addEventListener('keydown', lg.key); addEventListener('keyup', lg.key); c.addEventListener('mousemove', lg.mouse);
  lg.say = say1; requestAnimationFrame(letterLoop);
}
function letterLoop(now) {
  if (!lg) return; const g = lg, x = g.x, W2 = g.c.width, H = g.c.height, dt = Math.min(0.05, (now - g.last) / 1000); g.last = now;
  g.t -= dt; g.spawn -= dt; g.newT -= dt;
  if (!g.word && g.newT < 0) { g.target = ALEF[Math.floor(Math.random() * (g.young ? 11 : 22))]; g.newT = g.young ? 14 : 10; g.say(); sfx.whoosh(); }
  if (g.spawn < 0) { const right = Math.random() < 0.45, L = right ? g.target : (g.tr >= 1 && LOOK[g.target] && Math.random() < 0.5 ? LOOK[g.target] : ALEF[Math.floor(Math.random() * (g.young ? 11 : 22))]); g.items.push({ L, x: 60 + Math.random() * (W2 - 120), y: -40, v: g.speed + Math.random() * 60, c: ['#e05a4f', '#4a7fc8', '#38b07a', '#a568c9', '#f0a030'][Math.floor(Math.random() * 5)], w: Math.random() * 6 }); g.spawn = g.young ? 1.0 : 0.75; }
  g.px += ((g.right ? 1 : 0) - (g.left ? 1 : 0)) * 620 * dt; g.px = Math.max(70, Math.min(W2 - 70, g.px));
  x.clearRect(0, 0, W2, H);
  // ground and basket
  x.fillStyle = '#ffffff'; x.fillRect(0, H - 60, W2, 60);
  const bx = g.px, by = H - 90; x.fillStyle = '#c98d5a'; x.beginPath(); x.moveTo(bx - 70, by - 30); x.lineTo(bx + 70, by - 30); x.lineTo(bx + 55, by + 30); x.lineTo(bx - 55, by + 30); x.closePath(); x.fill(); x.strokeStyle = '#8a5a3c'; x.lineWidth = 5; x.stroke(); x.beginPath(); x.ellipse(bx, by - 30, 70, 12, 0, 0, 7); x.stroke();
  for (let i = g.items.length - 1; i >= 0; i--) { const it = g.items[i]; it.y += it.v * dt; it.w += dt; const ix = it.x + Math.sin(it.w * 2) * 10;
    x.strokeStyle = '#7f93a8'; x.lineWidth = 2; x.beginPath(); x.moveTo(ix, it.y + 40); x.quadraticCurveTo(ix + 8, it.y + 60, ix, it.y + 80); x.stroke();
    x.fillStyle = it.c; x.beginPath(); x.ellipse(ix, it.y, 38, 44, 0, 0, 7); x.fill(); x.fillStyle = '#ffffff55'; x.beginPath(); x.ellipse(ix - 12, it.y - 16, 9, 13, -0.4, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.font = 'bold 46px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(it.L, ix, it.y + 2);
    if (it.y > by - 50 && it.y < by + 10 && Math.abs(ix - bx) < 75) { g.items.splice(i, 1); if (it.L === g.target) { g.score++; sfx.pop(); g.pops.push({ x: ix, y: it.y, t: 0, txt: '+1', c: '#38b07a' }); if (g.word) { g.wi++; if (g.wi >= g.word.length) { g.score += 2; sfx.fanfare(); g.pops.push({ x: W2 / 2, y: H / 2, t: 0, txt: `${g.word}! +2`, c: '#f0a030' }); g.word = g.words.shift() || WORDS2[Math.floor(Math.random() * WORDS2.length)]; g.wi = 0; setTimeout(() => g.say && g.say(), 600); } g.target = g.word[g.wi]; } } else { g.miss++; sfx.boop(); g.pops.push({ x: ix, y: it.y, t: 0, txt: 'אופס!', c: '#e05a4f' }); } continue; }
    if (it.y > H + 50) g.items.splice(i, 1); }
  for (let i = g.pops.length - 1; i >= 0; i--) { const p = g.pops[i]; p.t += dt; x.globalAlpha = Math.max(0, 1 - p.t); x.fillStyle = p.c; x.font = 'bold 40px Arial'; x.fillText(p.txt, p.x, p.y - p.t * 80); x.globalAlpha = 1; if (p.t > 1) g.pops.splice(i, 1); }
  // top bar
  x.fillStyle = 'rgba(19,33,63,.88)'; x.beginPath(); x.roundRect(W2 / 2 - 220, 14, 440, 128, 26); x.fill();
  x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = 'bold 26px Arial'; x.fillText(g.word ? `${G('תפוס', 'תפסי')} את המילה` : `${G('תפוס', 'תפסי')} את האות`, W2 / 2, 42);
  if (g.word) { const n = g.word.length, sp = 50; for (let k = 0; k < n; k++) { const cx = W2 / 2 + ((n - 1) / 2 - k) * sp; x.fillStyle = k < g.wi ? '#7be0a0' : k === g.wi ? '#ffd56b' : '#ffffff66'; x.font = `bold ${k === g.wi ? 64 : 52}px Arial`; x.fillText(g.word[k], cx, 98); } } else { x.fillStyle = '#ffd56b'; x.font = 'bold 76px Arial'; x.fillText(g.target, W2 / 2, 98); }
  for (const [tx, txt] of [[90, `⏱ ${Math.max(0, Math.ceil(g.t))}`], [W2 - 90, `✓ ${g.score}`]]) { x.fillStyle = 'rgba(19,33,63,.88)'; x.beginPath(); x.roundRect(tx - 70, 20, 140, 60, 20); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 34px Arial'; x.fillText(txt, tx, 52); }
  x.fillStyle = '#13213f'; x.font = '20px Arial'; x.fillText('חיצים או עכבר — להזיז את הסל · Esc — יציאה', W2 / 2, H - 25);
  if (g.t <= 0) return endLetters();
  requestAnimationFrame(letterLoop);
}
function endLetters(quit) {
  const g = lg; if (!g) return; lg = null; removeEventListener('keydown', g.key); removeEventListener('keyup', g.key); g.c.remove(); mode = 'play'; $('#hud').classList.add('on');
  if (quit) return;
  const goals = g.goals, stars = goals.filter(v => g.score >= v).length;
  results(stars ? "כל הכבוד!" : "כמעט!", stars, `תפסת ${g.score} אותיות נכונות!`, () => schoolDone(stars, Math.min(3, stars)));
}

/* ---------- the grocery: Ima's shopping list ---------- */
let sh = null;
function startShop() {
  const tr = TIER(), all = Object.values(W.deco.products), n = [2, 4, 5, 6][tr];
  const list = all.slice().sort(() => Math.random() - 0.5).slice(0, n);
  sh = { list, got: [], time: [240, 80, 75, 70][tr], total: list.reduce((a, b) => a + b.price, 0), stage: 'shop', hintT: 0, tr };
  mode = 'shop'; dropCarry(); $('#book').style.display = 'none'; $('#prompt').classList.remove('on');
  const box = document.createElement('div'); box.id = 'slist'; document.body.append(box); renderList();
  $('#mg').classList.add('on');
  grocer.setPose('give', 1); say(grocer, 'המוכר', `הנה הרשימה של אמא: ${list.map(p => p.name).join(', ')}. בהצלחה!`, 4200); sfx.whoosh();
}
function renderList() {
  const b = $('#slist'); if (!b || !sh) return;
  b.innerHTML = `<h4>🛒 הרשימה של אמא</h4>${sh.list.map(p => `<div class="${sh.got.includes(p.id) ? 'got' : ''}"><span class="e">${p.ico}</span>${esc(p.name)}${sh.tr >= 1 ? `<small>${p.price} ₪</small>` : ''}</div>`).join('')}${sh.stage === 'pay' ? '<p>✓ יש הכול! לקופה</p>' : ''}`;
}
function shopTick(dt) {
  sh.time -= dt; sh.hintT -= dt; const p = me.root.position;
  if (sh.stage === 'shop') for (const pr of Object.values(W.deco.products)) {
    if (Math.hypot(pr.x - p.x, pr.z - p.z) > 0.75 || sh.got.includes(pr.id)) continue;
    if (sh.list.includes(pr)) { sh.got.push(pr.id); sfx.pop(); sparkle(new THREE.Vector3(pr.x, 1.2, pr.z), 14); plusAt(new THREE.Vector3(pr.x, 2, pr.z), '', `${pr.ico} ✓`); me.carry = true; renderList(); if (sh.got.length === sh.list.length) { sh.stage = 'pay'; renderList(); toast('יש הכול! עכשיו לקופה', 2200); speak('יש הכול! עכשיו לקופה', voiceOn()); } }
    else if (sh.hintT < 0) { sh.hintT = 2.5; toast(`${pr.name} — זה לא ברשימה`, 1500); }
  }
  if (sh.stage === 'pay' && Math.hypot(74.0 - p.x, 36.8 - p.z) < 0.9) { sh.stage = 'done'; payShop(); }
  const tl = Math.max(0, Math.ceil(sh.time)); $('#mgTime').textContent = `⏱ ${tl}`; $('#mgTime').classList.toggle('warn', tl <= 10); $('#mgScore').textContent = `${sh.got.length}/${sh.list.length}`;
  if (sh.time <= 0 && sh.stage !== 'done') { sh.stage = 'done'; endShop(); }
}
function payShop() {
  const g = sh; closeUp(grocer.root.position.clone().add(new THREE.Vector3(0, 1.3, 0)), { dist: 2.4, face: Math.PI, dur: 1.5 });
  if (g.tr === 0) { say(grocer, 'המוכר', 'תודה רבה! אמא כבר שילמה. להתראות!', 2600); setTimeout(() => endShop(), 1400); return; }
  const wrong = [g.total + (Math.random() < 0.5 ? 2 : -2), g.total + (Math.random() < 0.5 ? 5 : -3)].filter(v => v > 0 && v !== g.total);
  const opts = [g.total, ...new Set(wrong)].sort(() => Math.random() - 0.5);
  setTimeout(() => openPanel('כמה זה ביחד?', `<div style="text-align:center;font-size:22px;margin-bottom:8px">${g.list.map(p => `${p.ico} ${p.price}`).join(' + ')} = ?</div><div class="opts">${opts.map(v => `<button class="opt" data-v="${v}" style="font-size:30px;min-width:110px">${v} ₪</button>`).join('')}</div>`, b => b.querySelectorAll('[data-v]').forEach(btn => btn.onclick = () => {
    const ok = +btn.dataset.v === g.total; closePanel(); g.mathOk = ok; mode = 'shop';
    say(grocer, 'המוכר', ok ? `נכון! ${g.total} שקלים. איזה ${G('חשבונאי', 'חשבונאית')}!` : `כמעט — זה ${g.total} שקלים. לא נורא!`, 3000); if (ok) sfx.star(); setTimeout(() => endShop(), 1300);
  })), 700);
}
function endShop() {
  const g = sh; if (!g) return; sh = null; const b = $('#slist'); if (b) b.remove(); $('#book').style.display = ''; $('#mg').classList.remove('on'); me.carry = false; mode = 'play';
  const frac = g.got.length / g.list.length, stars = frac === 1 ? (g.time > [240, 80, 75, 70][g.tr] * 0.3 ? 3 : 2) : frac >= 0.5 ? 1 : 0;
  results(stars ? 'קניות מוצלחות!' : 'כמעט!', stars, `מצאת ${g.got.length} מתוך ${g.list.length} דברים`, () => {
    if (stars && !P.done.shop) { P.req.shop = true; completeMission('shop', stars); setTimeout(() => { notify('ima', `תודה על הקניות! הנה ${stars + (g.mathOk ? 1 : 0)} מטבעות עודף בשבילך`); addCoins(stars + (g.mathOk ? 1 : 0)); }, 1500); }
    else if (stars) { toast('כבר עשית קניות היום — אבל היה כיף!'); if (g.mathOk) addCoins(1); }
  });
}
const TREATS = [{ id: 'lolly', name: 'סוכרייה על מקל', ico: '🍭', price: 2 }, { id: 'cocoa', name: 'שוקו חם', ico: '☕', price: 3 }, { id: 'pop', name: 'פופקורן', ico: '🍿', price: 3 }, { id: 'bagel', name: 'בייגלה', ico: '🥨', price: 4 }];
function openTreats() {
  openPanel('מה לקנות לי?', `<div class="wal"><span>יש לי: ${COIN} ${P.coins || 0}</span></div><div class="opts">${TREATS.map(t => `<button class="opt" data-t="${t.id}" ${(P.coins || 0) < t.price ? 'disabled style="opacity:.45"' : ''}><span style="font-size:44px">${t.ico}</span><span>${t.name}</span><small>${COIN.replace('<svg', '<svg style="width:18px;height:18px"')} ${t.price}</small></button>`).join('')}</div><div style="text-align:center;color:#5b6b8b">לפני שאוכלים — לא לשכוח ברכה!</div>`,
    b => b.querySelectorAll('[data-t]').forEach(btn => btn.onclick = () => { const t = TREATS.find(x => x.id === btn.dataset.t); if ((P.coins || 0) < t.price) return; closePanel(); P.coins -= t.price; hud(); savePlayer(P); sfx.coin(); grocer.setPose('give', 1); me.setPose('cheer', 1); setTimeout(() => { plusAt(me.root.position.clone().add(new THREE.Vector3(0, 2.3, 0)), '', `<span style="font-size:40px">${t.ico}</span>`); say(me, '', t.id === 'cocoa' || t.id === 'lolly' ? 'שהכל נהיה בדברו! ממממ' : t.id === 'bagel' ? 'בורא מיני מזונות! ממממ' : 'בורא פרי האדמה! ממממ', 2600); sparkle(me.root.position.clone().add(new THREE.Vector3(0, 1.8, 0)), 16); }, 500); }));
}

/* ---------- the park: build a snowman ---------- */
let sg = null;
const SNOW_NEED = [[7, 5, 3.5], [10, 7, 5], [12, 8, 6], [14, 10, 7]]; // metres of rolling for the big, middle and small ball
function startSnow() {
  const tr = TIER(); mode = 'snow'; dropCarry();
  sg = { tr, part: 0, roll: 0, time: [150, 120, 110, 100][tr], ball: null, last: me.root.position.clone(), built: [], need: SNOW_NEED[tr] };
  newBall(); $('#mg').classList.add('on'); $('#prompt').classList.remove('on');
  say(me, '', 'מגלגלים כדור שלג! הולכים בשלג והכדור גדל — ואז מביאים אותו לעיגול', 3800); sfx.whoosh();
}
function newBall() { sg.ball = mesh(new THREE.SphereGeometry(1, 20, 14), T('#ffffff')); sg.ball.scale.setScalar(0.15); scene.add(sg.ball); sg.roll = 0; }
function snowTick(dt) {
  const p = me.root.position, inPark = p.z > 7.6 && p.z < 19, moved = Math.hypot(p.x - sg.last.x, p.z - sg.last.z); sg.last.copy(p);
  const target = [0.6, 0.44, 0.31][sg.part];
  if (inPark && sg.roll < sg.need[sg.part]) sg.roll = Math.min(sg.need[sg.part], sg.roll + moved);
  const r = 0.15 + (target - 0.15) * (sg.roll / sg.need[sg.part]); sg.ball.scale.setScalar(r);
  const fwd = new THREE.Vector3(Math.sin(me.root.rotation.y), 0, Math.cos(me.root.rotation.y)); sg.ball.position.set(p.x + fwd.x * (0.45 + r), r, p.z + fwd.z * (0.45 + r)); sg.ball.rotation.x += moved / Math.max(0.2, r);
  const site = W.deco.snowSite, full = sg.roll >= sg.need[sg.part];
  if (full && !sg.fullSaid) { sg.fullSaid = true; sfx.star(); toast(['הכדור הגדול מוכן! לעיגול', 'הכדור האמצעי מוכן! לעיגול', 'הראש מוכן! לעיגול'][sg.part], 2000); }
  if (full && Math.hypot(site.x - p.x, site.z - p.z) < 1.6) {
    const ys = [0.6, 0.6 * 2 + 0.44 - 0.12, 0.6 * 2 + 0.44 * 2 + 0.31 - 0.24]; sg.ball.position.set(site.x, ys[sg.part], site.z); sg.built.push(sg.ball); sparkle(sg.ball.position.clone(), 20); sfx.pop();
    sg.part++; sg.fullSaid = false; if (sg.part < 3) newBall(); else { sg.ball = null; return decorateSnowman(); }
  }
  sg.time -= dt; const tl = Math.max(0, Math.ceil(sg.time)); $('#mgTime').textContent = `⏱ ${tl}`; $('#mgTime').classList.toggle('warn', tl <= 10);
  $('#mgScore').textContent = `${['כדור גדול', 'כדור אמצעי', 'ראש'][sg.part]} ${Math.round(sg.roll / sg.need[sg.part] * 100)}%`;
  if (sg.time <= 0) endSnow(false);
}
function decorateSnowman() {
  mode = 'dialog'; const site = W.deco.snowSite, head = new THREE.Vector3(site.x, 2.5, site.z); closeUp(head.clone().add(new THREE.Vector3(0, -0.6, 0)), { dist: 3.4, face: 0.3, h: 0.4, dur: 2.2 });
  openPanel('איך לקשט את איש השלג?', `<div style="text-align:center;font-weight:700;margin-bottom:6px">כובע</div><div class="opts" id="hatO">${[['#1d1d22', 'שחור'], ['#e05a4f', 'אדום'], ['#2f5a9e', 'כחול']].map(([c, n]) => `<button class="opt" data-h="${c}"><span class="sw" style="display:block;width:50px;height:34px;border-radius:8px;background:${c}"></span>${n}</button>`).join('')}</div><div style="text-align:center;font-weight:700;margin:6px 0">צעיף</div><div class="opts" id="scO">${[['#f0b941', 'צהוב'], ['#38b07a', 'ירוק'], ['#a568c9', 'סגול']].map(([c, n]) => `<button class="opt" data-s="${c}"><span class="sw" style="display:block;width:50px;height:34px;border-radius:8px;background:${c}"></span>${n}</button>`).join('')}</div>`, b => {
    let hat = null, sc = null; const done = () => { if (hat && sc) { closePanel(); dressSnowman(hat, sc); } };
    b.querySelectorAll('[data-h]').forEach(x => x.onclick = () => { hat = x.dataset.h; b.querySelectorAll('[data-h]').forEach(y => y.classList.toggle('sel', y === x)); sfx.pop(); done(); });
    b.querySelectorAll('[data-s]').forEach(x => x.onclick = () => { sc = x.dataset.s; b.querySelectorAll('[data-s]').forEach(y => y.classList.toggle('sel', y === x)); sfx.pop(); done(); });
  });
}
function dressSnowman(hat, scarf) {
  const s = W.deco.snowSite, g = new THREE.Group(); g.position.set(s.x, 0, s.z); scene.add(g); sg.dress = g;
  const yH = 0.6 * 2 + 0.44 * 2 + 0.31 - 0.24; g.add(mesh(new THREE.ConeGeometry(0.06, 0.3, 8), T('#f08a3a'), 0, yH, 0.38, { rx: Math.PI / 2 }));
  for (const k of [-1, 1]) { g.add(mesh(new THREE.SphereGeometry(0.04, 8, 6), T('#222'), k * 0.1, yH + 0.1, 0.27)); g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 6), T('#6b4630'), k * 0.65, 1.55, 0, { rz: k * 1.0 })); }
  g.add(mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.12, 18), T(scarf), 0, yH - 0.3, 0)); g.add(mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.36, 18), T(hat), 0, yH + 0.42, 0)); g.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 18), T(hat), 0, yH + 0.26, 0));
  for (const y of [1.05, 1.25, 1.45]) g.add(mesh(new THREE.SphereGeometry(0.045, 8, 6), T('#222'), 0, y, 0.43));
  sparkle(new THREE.Vector3(s.x, 2.4, s.z), 50); sfx.fanfare(); setTimeout(() => endSnow(true), 1600);
}
function endSnow(ok) {
  const g = sg; if (!g) return; sg = null; $('#mg').classList.remove('on'); mode = 'play'; if (g.ball) scene.remove(g.ball);
  const tmax = [150, 120, 110, 100][g.tr], stars = ok ? (g.time > tmax * 0.45 ? 3 : g.time > tmax * 0.2 ? 2 : 1) : 0;
  if (!ok) { g.built.forEach(b => scene.remove(b)); }
  else setTimeout(() => { g.built.forEach(b => scene.remove(b)); if (g.dress) scene.remove(g.dress); }, 60000); // it melts after a minute
  results(ok ? 'איזה איש שלג!' : 'נגמר הזמן', stars, ok ? 'בנית איש שלג משלך!' : 'אפשר לנסות שוב', () => bonusGame('snow', stars));
}
function bonusGame(id, stars) { // the smaller games: coins every time you play, stars the first time each day
  if (!stars) return; const first = !P.done['b_' + id]; P.done['b_' + id] = true; P.plays ||= {}; const n = P.plays[id + ':' + P.gday] = (P.plays[id + ':' + P.gday] || 0) + 1;
  if (first) giveStars(stars); addCoins(n > 8 ? 1 : stars * 2, me.root.position.clone().add(new THREE.Vector3(0, 2.3, 0))); sfx.coin(); hud(); savePlayer(P); checkAch();
}

/* ---------- memory cards ---------- */
const MEM = ['🕯️', '🕎', '🍷', '🍎', '🍯', '📖', '⭐', '🎁', '🧸', '🚌', '⛄', '🦁', '🐟', '🌳', '🥨'];
function startMemory() {
  const tr = TIER(), pairs = [(P.best || {}).memory ? 6 : 4, 6, 8, 10][tr], cols = [4, 4, 4, 5][tr];
  const deck = MEM.slice().sort(() => Math.random() - 0.5).slice(0, pairs).flatMap(e => [e, e]).sort(() => Math.random() - 0.5);
  const st = { open: [], found: 0, moves: 0, lock: false, pairs, t0: performance.now() };
  openPanel('משחק זיכרון — למצוא זוגות', `<div id="memG" style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:10px;max-width:${cols * 104}px;margin:0 auto">${deck.map((e, i) => `<button class="mc" data-i="${i}" data-e="${e}"><span>${e}</span></button>`).join('')}</div><div id="memS" style="text-align:center;margin-top:10px;font-weight:700;font-size:18px">מהלכים: 0</div>`, b => {
    b.querySelectorAll('.mc').forEach(c => c.onclick = () => {
      if (st.lock || c.classList.contains('up')) return; c.classList.add('up'); sfx.pop(); st.open.push(c);
      if (st.open.length < 2) return; st.moves++; $('#memS').textContent = `מהלכים: ${st.moves}`; const [a, d] = st.open; st.open = [];
      if (a.dataset.e === d.dataset.e) { st.found++; setTimeout(() => { a.classList.add('ok'); d.classList.add('ok'); sfx.star(); }, 200); if (st.found === st.pairs) setTimeout(() => { closePanel(); const extra = st.moves - st.pairs, stars = extra <= st.pairs * 0.6 ? 3 : extra <= st.pairs * 1.3 ? 2 : 1; gameEnd('memory', Math.max(10, st.pairs * 12 - extra * 4), stars, `מצאת את כל ${st.pairs} הזוגות ב־${st.moves} מהלכים!`); }, 900); }
      else { st.lock = true; setTimeout(() => { a.classList.remove('up'); d.classList.remove('up'); st.lock = false; }, 850); }
    });
  });
}

/* ---------- the library: stories to read, books to sort ---------- */
function openBooks() {
  P.read ||= [];
  openPanel('סיפורי חז״ל — איזה סיפור לקרוא?', `<div class="wal" style="font-size:17px"><span>📖 קראת ${P.read.length} מתוך ${STORIES.length} ספרים</span></div><div class="opts">${STORIES.map(b => `<button class="opt book" data-b="${b.id}" style="background:linear-gradient(160deg,${b.color},${b.color}cc);color:#fff;width:150px;min-height:180px;justify-content:space-between">${b.pic ? `<img src="${b.pic}" alt="" style="width:132px;height:92px;object-fit:cover;border-radius:10px;border:3px solid #f6ecd6">` : `<span style="font-size:58px">${b.cover}</span>`}<span style="font-size:18px;line-height:1.2">${esc(b.title)}</span><small style="color:#fff">${P.read.includes(b.id) ? '✓ קראתי' : 'חדש!'}</small></button>`).join('')}</div>`,
    b => b.querySelectorAll('[data-b]').forEach(btn => btn.onclick = () => readBook(STORIES.find(x => x.id === btn.dataset.b), 0)));
}
let pbook = null;
function bookDone(bk) { P.read ||= []; const fresh = !P.read.includes(bk.id); if (fresh) P.read.push(bk.id); savePlayer(P); sparkle(me.root.position.clone().add(new THREE.Vector3(0, 1.8, 0)), 30); results('קראת ספר שלם!', fresh ? 3 : 2, `"${bk.title}" — ${fresh ? 'ספר חדש לרשימה שלך!' : 'כיף לקרוא שוב!'}`, () => bonusGame('read', fresh ? 3 : 2)); }
function readBook(bk, i) {
  pbook ||= makeBook({ renderer, env: scene.environment, sfx, esc, speak: t => speak(t, voiceOn() || TIER() === 0), onEnd: b => { mode = 'play'; bookDone(b); }, onClose: () => { mode = 'play'; } });
  if (pbook.has(bk.id)) { show(null); mode = 'dialog'; pbook.open(bk); return; } // a painted, living book
  const [pic, text] = bk.pages[i], last = i === bk.pages.length - 1;
  openPanel(bk.title, `<div style="text-align:center"><div style="font-size:110px;line-height:1.2;animation:pop .5s">${pic}</div><p style="font-size:${TIER() === 0 ? 26 : 23}px;line-height:1.55;font-weight:600;margin:6px 10px 14px;min-height:110px">${esc(text)}</p><div style="display:flex;justify-content:space-between;align-items:center"><button class="ghost" id="bkPrev" style="font-size:19px;padding:10px 18px;${i ? '' : 'visibility:hidden'}">→ הקודם</button><span style="color:#8a96b0">עמוד ${i + 1} מתוך ${bk.pages.length}${bk.src && last ? ` · מקור: ${esc(bk.src)}` : ''}</span><button class="go" id="bkNext" style="font-size:21px;padding:10px 26px;background:var(--gold);color:var(--navy);border:none;border-radius:16px;font-weight:800">${last ? 'סוף! ⭐' : 'הבא ←'}</button></div></div>`, () => {
    $('#bkPrev').onclick = () => { sfx.whoosh(); readBook(bk, i - 1); };
    $('#bkNext').onclick = () => { sfx.whoosh(); if (!last) return readBook(bk, i + 1); closePanel(); bookDone(bk); };
  });
  speak(text, voiceOn() || TIER() === 0);
}
const SORT_WORDS = ['אבא', 'בית', 'גשם', 'דג', 'הר', 'ורד', 'זית', 'חלה', 'טלית', 'יום', 'כוכב', 'לחם', 'מים', 'נר', 'סוס', 'עץ', 'פרח', 'צדקה', 'קופה', 'רכבת', 'שמש', 'תורה'];
function startSortBooks() {
  const tr = TIER(), n = [5, 5, 6, 8][tr];
  let items;
  if (tr === 0) items = Array.from({ length: n }, (_, k) => ({ key: k, label: '●'.repeat(k + 1) }));
  else if (tr === 1) items = ALEF.split('').sort(() => Math.random() - 0.5).slice(0, n).sort((a, b) => ALEF.indexOf(a) - ALEF.indexOf(b)).map((c, k) => ({ key: k, label: c }));
  else items = SORT_WORDS.slice().sort(() => Math.random() - 0.5).slice(0, n).sort((a, b) => a.localeCompare(b, 'he')).map((w, k) => ({ key: k, label: w }));
  const cols = ['#e05a4f', '#4a7fc8', '#38b07a', '#f0b941', '#a568c9', '#ff8fb1', '#2f5a9e', '#f08a3a'];
  const st = { next: 0, miss: 0 }, shuffled = items.map((it, k) => ({ ...it, c: cols[k % cols.length], h: 120 + ((k * 37) % 4) * 14 })).sort(() => Math.random() - 0.5);
  const how = tr === 0 ? 'מהספר עם הכי מעט נקודות — להכי הרבה' : tr === 1 ? 'לפי סדר האלף־בית' : 'לפי סדר האלף־בית של המילים';
  openPanel('מסדרים את הספרים על המדף', `<div style="text-align:center;font-weight:700;margin-bottom:8px">${how}</div><div id="sbShelf" style="display:flex;gap:6px;justify-content:center;align-items:flex-end;min-height:170px;border-bottom:10px solid #8a5a3c;padding:0 8px;margin-bottom:14px;flex-direction:row-reverse"></div><div id="sbCart" style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;align-items:flex-end">${shuffled.map(it => `<button class="spine" data-k="${it.key}" style="background:${it.c};height:${it.h}px">${esc(it.label)}</button>`).join('')}</div><div id="sbMsg" style="text-align:center;min-height:30px;font-weight:800;margin-top:8px"></div>`, b => {
    b.querySelectorAll('.spine').forEach(btn => btn.onclick = () => {
      if (+btn.dataset.k === st.next) { st.next++; sfx.pop(); $('#sbShelf').append(btn); btn.onclick = null; btn.classList.add('in');
        if (st.next === items.length) { sfx.fanfare(); $('#sbMsg').textContent = 'המדף מסודר! 📚'; setTimeout(() => { closePanel(); const stars = st.miss === 0 ? 3 : st.miss <= 2 ? 2 : 1; results('הספרייה מסודרת!', stars, st.miss ? `עם ${st.miss} טעויות קטנות` : 'בלי אף טעות!', () => bonusGame('sort', stars)); }, 1100); } }
      else { st.miss++; sfx.boop(); btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake'); $('#sbMsg').textContent = 'לא זה — נסה עוד אחד'; }
    });
  });
}
/* ---------- the little map ---------- */
const mapC = $('#map'), mx = mapC.getContext('2d');
const MAPN = { boys: 'בנים', girls: 'בנות', parents: 'הורים', bath: 'רחצה', hall: 'מסדרון', living: 'סלון', dining: 'פינת אוכל', kitchen: 'מטבח', entrance: 'כניסה' };
let mapT = 0;
function drawMap(dt) {
  mapT -= dt; if (mapT > 0 || !me || mode === 'menu') return; mapT = 0.1;
  const inHouse = !!MAPN[curRoom]; if (mode !== 'decor') mapC.style.display = inHouse ? '' : 'none'; if (!inHouse) return;
  const Wd = mapC.width, Hd = mapC.height, pad = 14, sx = (Wd - pad * 2) / 23, sz = (Hd - pad * 2) / 21, X = x => pad + (x + 12) * sx, Z = z => pad + (z + 12) * sz;
  mx.clearRect(0, 0, Wd, Hd); mx.lineWidth = 3; mx.textAlign = 'center'; mx.textBaseline = 'middle'; mx.direction = 'rtl';
  for (const r of W.rooms) { if (!MAPN[r.id]) continue; const cur = r.id === curRoom; mx.fillStyle = cur ? '#ffe7ab' : '#eef3fc'; mx.strokeStyle = cur ? '#f0b941' : '#9fb3d8'; mx.fillRect(X(r.x0) + 2, Z(r.z0) + 2, (r.x1 - r.x0) * sx - 4, (r.z1 - r.z0) * sz - 4); mx.strokeRect(X(r.x0) + 2, Z(r.z0) + 2, (r.x1 - r.x0) * sx - 4, (r.z1 - r.z0) * sz - 4); mx.fillStyle = cur ? '#13213f' : '#5b6b8b'; mx.font = `bold ${r.id === 'hall' ? 20 : 24}px Rubik, Arial`; mx.fillText(MAPN[r.id], X((r.x0 + r.x1) / 2), Z((r.z0 + r.z1) / 2) + (r.id === 'hall' ? 0 : 14)); }
  const dot = (c, x, z, rad, label) => { mx.fillStyle = c; mx.beginPath(); mx.arc(X(x), Z(z), rad, 0, 7); mx.fill(); mx.strokeStyle = '#fff'; mx.lineWidth = 3; mx.stroke(); if (label) { mx.fillStyle = '#fff'; mx.font = 'bold 15px Rubik, Arial'; mx.fillText(label, X(x), Z(z) + 1); } };
  if (NPC.ima.present) { if (story.call) { mx.strokeStyle = '#e05a4f'; mx.lineWidth = 4; mx.beginPath(); mx.arc(X(ima.root.position.x), Z(ima.root.position.z), 14 + (performance.now() / 60) % 16, 0, 7); mx.stroke(); } dot('#a8559b', ima.root.position.x, ima.root.position.z, 11, 'א'); }
  if (NPC.abba.present) dot('#22252d', abba.root.position.x, abba.root.position.z, 11, 'א'); dot('#4a7fc8', meir.root.position.x, meir.root.position.z, 10, 'מ'); dot('#f0b941', baby.root.position.x, baby.root.position.z, 10, 'ש');
  const p = me.root.position, a = me.root.rotation.y; mx.save(); mx.translate(X(p.x), Z(p.z)); mx.rotate(-a); mx.fillStyle = '#e05a4f'; mx.beginPath(); mx.moveTo(0, 16); mx.lineTo(11, -9); mx.lineTo(0, -4); mx.lineTo(-11, -9); mx.closePath(); mx.fill(); mx.strokeStyle = '#fff'; mx.stroke(); mx.restore();
}

/* ---------- main loop ---------- */
const v3 = new THREE.Vector3();
function update(dt) {
  // movement relative to the camera
  if (me && (mode === 'play' || mode === 'toys' || mode === 'shop' || mode === 'snow') && !cine) {
    let ix = 0, iz = 0;
    if (keys.ArrowUp || keys.KeyW) iz -= 1; if (keys.ArrowDown || keys.KeyS) iz += 1;
    if (keys.ArrowLeft || keys.KeyA) ix -= 1; if (keys.ArrowRight || keys.KeyD) ix += 1;
    let len = Math.hypot(ix, iz), dx = 0, dz = 0;
    if (len) { moveTo = null; autoNav = false; ix /= len; iz /= len; const cs = Math.cos(yaw), sn = Math.sin(yaw); dx = ix * cs + iz * sn; dz = -ix * sn + iz * cs; }
    else if (moveTo) { const g = walkGoal(), p = me.root.position, ddx = g.x - p.x, ddz = g.z - p.z, d = Math.hypot(ddx, ddz);
      if (d < 0.22 && g.last) { const sp2 = moveTo.spot; moveTo = null; if (sp2 && mode === 'play') setTimeout(() => { if (nearSpot === sp2 && mode === 'play') interact(); }, 120); }
      else { dx = ddx / d; dz = ddz / d; len = 1; } }
    if (len) {
      const sp = mode === 'toys' ? 3.8 : 3.3;
      const p = me.root.position, ox = p.x, oz = p.z; p.x += dx * sp * dt; p.z += dz * sp * dt; doorAssist(p, dx, dz, dt); if (curRoom === 'street') roadHint(ox, oz, dx, dz); collide(W.obstacles, p, 0.26); const redWait = curRoom === 'street' && roadRules(p, ox, oz, dt); if (redWait) stuckT = 0;
      if (moveTo) { const moved = Math.hypot(p.x - ox, p.z - oz); stuckT = moved < sp * dt * 0.25 && !redWait ? stuckT + dt : 0; if (stuckT > 0.7) { if (!moveTo.retried) { moveTo.retried = true; moveTo.pathKey = null; stuckT = 0; } else { moveTo = null; autoNav = false; stuckT = 0; } } } if (NPC.ima.present && NPC.ima.room === curRoom) { const q = ima.root.position, ddx = p.x - q.x, ddz = p.z - q.z, dd = Math.hypot(ddx, ddz); if (dd < 0.6 && dd > 1e-4) { p.x = q.x + ddx / dd * 0.6; p.z = q.z + ddz / dd * 0.6; } }
      me.heading = Math.atan2(dx, dz); me.speed = Math.min(3, me.speed + dt * 12);
      me._step = (me._step || 0) + dt; if (me._step > 0.32) { me._step = 0; sfx.step(); }
    } else me.speed = Math.max(0, me.speed - dt * 14);
  } else if (me) me.speed = 0;
  // smooth turning
  for (const n of npcs) { const c = n.c; if (c === ima || c === abba || c === meir || c === baby || (n.fixed && !n.name) || !c.root.visible) continue; let d = c.heading - c.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); c.root.rotation.y += d * Math.min(1, dt * 8); c.update(dt); }
  for (const c of [me, ima, abba, meir, baby]) { if (!c) continue; let d = c.heading - c.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); c.root.rotation.y += d * Math.min(1, dt * 10); c.update(dt); }
  // NPC life: look at the player when near, wave sometimes
  if (me) for (const n of npcs) { if (n.fixed || n.room !== curRoom) continue; const d = n.c.root.position.distanceTo(me.root.position); if (d < 3.2) { const t = new THREE.Vector3().subVectors(me.root.position, n.c.root.position); n.c.heading = Math.atan2(t.x, t.z); if (!n.waved) { n.waved = true; n.c.setPose('wave', 1.2); } } else if (d > 5) n.waved = false; }
  abba.carry = true; // holding his book
  // camera
  if (me) {
    const busP = mode === 'ride' && ride ? ride.bus.m.position : null;
    const tgt = mode === 'negel' ? me.root.position.clone().add(new THREE.Vector3(0, 0.6, 0)) : (busP ? busP.clone() : me.root.position.clone()).add(new THREE.Vector3(0, 0.9, 0));
    const out = curRoom === 'street'; if (out) { tgt.z -= 1.0; tgt.y += 0.5; }
    camTarget.lerp(tgt, Math.min(1, dt * (busP ? 3 : 5))); outK += ((out ? 1 : 0) - outK) * Math.min(1, dt * 2.5);
    const dd = mode === 'negel' ? 4.0 : (dist + outK * 3.6) * zoom, pp = mode === 'negel' ? 0.5 : pitch - outK * 0.42 + (shopK += ((['grocery', 'bakery', 'toyshop', 'judaica'].includes(curRoom) ? 1 : 0) - shopK) * Math.min(1, dt * 3)) * 0.24, yy = mode === 'negel' ? Math.PI / 2 : yaw;
    camera.position.set(camTarget.x + Math.sin(yy) * Math.cos(pp) * dd, camTarget.y + Math.sin(pp) * dd, camTarget.z + Math.cos(yy) * Math.cos(pp) * dd);
    if (mode === 'zone' && zg && zg.g.visible) { const p = me.root.position; if (zg.id === 'skate') { camera.position.set(RKX + (p.x - RKX) * 0.55, 9.5, p.z * 0.55 + 12.5); camera.lookAt(RKX + (p.x - RKX) * 0.65, 0, p.z * 0.65 - 1); } else { camera.position.set(FLX - 0.6, 3.6, 8.5); camera.lookAt(FLX, 1.3, -5); } }
    else if (mode === 'sled' && sl && slopeG && slopeG.visible) { const p = me.root.position; const f = sl.fin ? Math.min(1, Math.max(0, (sl.fin - 0.9) / 1.3)) : 0, e = f * f * (3 - 2 * f), a = e * 2.6, bk = sl.bk || 0; if (!e) { camera.position.set(p.x * 0.85 + SLX * 0.15, 3.4 - bk * 0.5, p.z + 6.2 + bk * 0.9); camera.lookAt(SLX + (p.x - SLX) * 0.5, 0.6, p.z - 7); } else { { const R = 6.2 + e * 2.6; camera.position.set(p.x + Math.sin(a) * R, 3.4 - e * 1.2, p.z + Math.cos(a) * R); camera.lookAt(p.x, 0.6 + e * 1.3, p.z - 7 * (1 - e) + e * 1.5); } } }
    else if (mode === 'ride' && ride) { }
    else if (mode === 'decor' && dec) { const c = decorCamFor(dec.cat, dec.slot), k = 1 - Math.pow(0.03, dt); dec.cam = (dec.cam || camera.position.clone()).lerp(c.pos, k); dec.look = (dec.look || camTarget.clone()).lerp(c.look, k); camera.position.copy(dec.cam); camera.lookAt(dec.look); me.root.visible = true; }
    else if (cine) { // a short close-up, then back
      cine.t += dt; const ss = x => x * x * (3 - 2 * x), k = ss(Math.min(1, cine.t / 0.4)) * ss(Math.min(1, Math.max(0, (cine.dur - cine.t) / 0.5)));
      camera.position.lerp(cine.pos, k); camera.lookAt(camTarget.clone().lerp(cine.look, k)); if (cine.t >= cine.dur) cine = null;
      me.root.visible = camera.position.distanceTo(me.root.position.clone().add(new THREE.Vector3(0, 1.1, 0))) > 1.3; // don't block the view
    } else { camera.lookAt(camTarget); me.root.visible = true; }
  } else { const t = performance.now() / 9000, wide = innerWidth > innerHeight; camera.position.set(0.3 + Math.sin(t) * 1.5, 2.15 + Math.sin(t * 0.7) * 0.12, wide ? 17.4 : 20); camera.lookAt(0.3, wide ? 1.2 : 1.0, 11); camTarget.set(0.3, 0.9, 11); outK = 1; }
  if (seq && seq.cam) { const k = 1 - Math.pow(0.05, dt); seq.cp = (seq.cp || camera.position.clone()).lerp(seq.cam[0], k); seq.cl = (seq.cl || camTarget.clone()).lerp(seq.cam[1], k); camera.position.copy(seq.cp); camera.lookAt(seq.cl); }
  if (camOverride) { camera.position.set(...camOverride[0]); camera.lookAt(...camOverride[1]); }
  lightTick(dt); walkTick(dt); sky.position.copy(camera.position);
  lifeTick(dt); MS.tick(dt);
  if (mode === 'sled') sledTick(dt); if (mode === 'zone') { rinkTick(dt); fieldTick(dt); }
  W.update(dt, camera.position, me ? me.root.position : null); if (curRoom) npcVis();
  // nearest interactive spot
  if (me && mode === 'play') {
    const p = me.root.position; let best = null, bd = 9;
    const myG = P.kind === 'girl' ? 'girl' : 'boy';
    const noGames = P.mode !== 'free' && MS && MS.on;
    for (const s of W.spots) { if (noGames && (s.req || ['game', 'memory', 'letters', 'sortbooks', 'snowgame', 'treats', 'shoplist', 'quiz', 'books'].includes(s.kind) || ['fridge', 'shoes', 'toys', 'negel', 'brush'].includes(s.id))) continue; if (s.room && !(Array.isArray(s.room) ? s.room.includes(curRoom) : s.room === curRoom)) continue; if (s.gender && s.gender !== myG) continue; if (s.npc && !NPC[s.npc].present) continue; if (s.req && !(P.req[s.req] && !P.done[s.req])) continue; if (s.need && carry !== s.need) continue; if ((s.kind === 'negel' || s.kind === 'toys') && P.done[s.kind]) continue; if (s.eve && (phaseIdx() !== 3 || P.done[s.kind] || seq)) continue; const d = Math.hypot(s.x - p.x, s.z - p.z) - (s.kind === 'trip' ? 1.2 : s.kind === 'quest' || (s.kind === 'errgive' && carry === s.err) ? 0.6 : 0); if (d < s.r && d < bd) { best = s; bd = d; } }
    nearSpot = best; const pr = $('#prompt');
    if (best) { let label = best.label; if (best.kind === 'game' && !gameOk(best.game)) { const q = GAMES[LITTLE[best.game] || 'memory']; label = `${q.icon} ${q.name} — משחק`; } if (best.id === 'baby' && carry !== 'bottle') label = P.done.bottle ? 'להסתכל על שמוליק' : 'מה שמוליק רוצה?'; if (best.id === 'meir' && carry === 'shoes') label = 'לתת למאיר את הנעליים'; if (best.kind === 'coat') label = P.coatOn ? 'לתלות את המעיל 🧥' : 'ללבוש מעיל וכובע 🧥'; if (best.kind === 'sib') { const ch = P.mode === 'free' || (!isMine(best.sib) && !MS.on) ? sibChallenge(best.sib) : null; label = ch ? `🏆 ${best.sib.name} ${best.sib.kind === 'girl' ? 'מאתגרת' : 'מאתגר'} אותך ב${GAMES[ch[0]].name}` : `לדבר עם ${best.sib.name}`; } $('#promptT').textContent = label; pr.classList.add('on'); } else pr.classList.remove('on');
  }
  if (me && mode !== 'menu') { const room = roomAt(W.rooms, me.root.position.x, me.root.position.z); if (room && room.id !== curRoom) enterRoom(room.id); }
  if (mode === 'toys' && mg) updateToys(dt);
  guideTick(dt); if (clickRing.visible) { clickRing.userData.t += dt; clickRing.scale.setScalar(0.5 + clickRing.userData.t * 2); clickRing.material.opacity = Math.max(0, 0.8 - clickRing.userData.t * 1.6); if (clickRing.userData.t > 0.5) clickRing.visible = false; }
  if (mode !== 'menu') setTheme(['toys', 'shop', 'snow', 'negel'].includes(mode) || lg ? 'game' : curRoom === 'library' ? 'library' : ['grocery', 'bakery', 'toyshop', 'judaica'].includes(curRoom) ? 'grocery' : ['cheder', 'gschool'].includes(curRoom) ? 'school' : curRoom === 'street' ? 'street' : 'home');
  classTick(dt); setAmbience(['cheder', 'gschool'].includes(curRoom) && mode !== 'menu' && !$('#panel').classList.contains('on') ? 'class' : null);
  storyTick(dt); streetTick(dt); if (mode === 'shop' && sh) shopTick(dt); if (mode === 'snow' && sg) snowTick(dt);
  if (P) animateRoom(K().custom, performance.now() / 1000);
  drawMap(dt);
  // flying objects
  for (let i = flying.length - 1; i >= 0; i--) { const f = flying[i]; f.t += dt; const k = Math.min(1, f.t / f.dur); f.obj.position.lerpVectors(f.from, f.to, k); f.obj.position.y += Math.sin(k * Math.PI) * 1.0; f.obj.rotation.x += dt * 8; if (k >= 1) { flying.splice(i, 1); f.done && f.done(); } }
  // particles
  for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.t += dt; q.s.position.addScaledVector(q.v, dt); q.v.y -= (q.g ? 6 : 4) * dt; q.s.material.opacity = Math.max(0, 1 - q.t / q.life); if (q.t > q.life) { scene.remove(q.s); q.s.material.dispose(); parts.splice(i, 1); } }
  // bubbles follow their speaker
  for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.t -= dt; if (b.c.root.visible) { const head = b.c.root.position.clone(); head.y += (b.c.height || 2) + 0.4 - (b.c.sit ? 0.4 : 0); const v = head.project(camera); b.el.style.left = (v.x * 0.5 + 0.5) * innerWidth + 'px'; b.el.style.top = (-v.y * 0.5 + 0.5) * innerHeight + 'px'; } else { b.el.style.left = '50%'; b.el.style.top = '22%'; } if (b.t < 0) { b.el.remove(); bubbles.splice(i, 1); } }
  // the toy box breathes a little, the mezuzot glint
  { const zone = mode === 'sled' || mode === 'zone', R = zone ? 24 : 12 + outK * 13, sc = sun.shadow.camera; if (Math.abs(sc.right - R) > 0.5) { sc.left = sc.bottom = -R; sc.right = sc.top = R; sc.updateProjectionMatrix(); } const st = R * 2 / sun.shadow.mapSize.x * 8, f = camTarget, tx = Math.round(f.x / st) * st, tz = Math.round((f.z - outK * 5 - (zone ? 9 : 0)) / st) * st; sun.position.set(tx + 15, 26, tz + 18); sun.target.position.set(tx, 0, tz); }
}
function loop() { if (pbook && pbook.on) { pbook.frame(Math.min(0.05, clock.getDelta())); requestAnimationFrame(loop); return; }
  if (mw && mw.on) { gfxTick(mw.frame()); requestAnimationFrame(loop); return; }
  const raw = clock.getDelta(), n = window.__fast ? Math.min(6, Math.ceil(raw / 0.05)) : 1; for (let i = 0; i < n; i++) update(Math.min(0.05, raw / n)); gfxTick(raw); if (!window.__nodraw) fx.render(); requestAnimationFrame(loop); }

MS = makeMissions({ W, scene, sfx, NPC, npcs, life, ima, abba, meir, baby, grocer, librarian, teacher, COIN, G, TIER, esc, say, speak, voiceOn, notify, toast, sparkle, confetti, plusAt, addCoins, giveStars, grantSticker, results, openPanel, closePanel, hud, npcVis, freeNear, phaseIdx, setMode,
  roomAt: (x, z) => (roomAt(W.rooms, x, z) || {}).id, one: l => l[Math.floor(Math.random() * l.length)], save: () => savePlayer(P), get P() { return P; }, get me() { return me; }, get mode() { return mode; }, get cous() { return cous; }, get players() { return players; }, hello, get curRoom() { return curRoom; }, get sibs() { return sibs; }, get carry() { return carry; }, get busy() { return !!(cine || seq || ride || $('#panel').classList.contains('on')); },
  dailyStart, findPath, goByBus, busSpot: (L, s) => W.spots.find(q => q.kind === 'bus' && q.line === L && q.stop === s), ring: () => { sfx.tick(); sfx.coin(); }, sayVoice: (t, c) => speak(t, voiceOn(), voiceKind(c)), });

/* ---------- boot ---------- */
sound.on = lsGet('game-sound') !== '0'; sound.music = lsGet('game-music') !== '0';
(async () => {
  await loadPlayers();
  showHouse(); lightNow(); show('title'); loop(); requestAnimationFrame(() => requestAnimationFrame(() => { const l = $('#loading'); l.classList.add('done'); setTimeout(() => l.remove(), 650); }));
})();
window.__G = { TR, goMishna, get mw() { return mw; }, get MS() { return MS; }, findPath, freeNear, get nearSpot() { return nearSpot; }, openStory: id => readBook(STORIES.find(s => s.id === id), 0), get pbook() { return pbook; },  get zg() { return zg; }, camera,  get stats() { return { calls: fx.info && fx.info.calls, tris: fx.info && fx.info.tris, level: fx.level, geo: renderer.info.memory.geometries, tex: renderer.info.memory.textures }; }, setQuality,  get life() { return life.map(m => [m.who, m.n.room, +m.c.root.position.x.toFixed(1), +m.c.root.position.z.toFixed(1), !!(m.path && m.path.length)]); }, questStep, setMode, get quest() { return P && P.quest; }, get sl() { return sl; }, playGame, openRecords, gameEnd, get sibs() { return sibs; }, walkTo: (x, z) => { moveTo = { x, z }; stuckT = 0; }, get moveTo() { return moveTo; }, get curRoom() { return curRoom; }, get ride() { return ride; }, newDay, startDinner, startSleep, get seq() { return seq; }, hud, clickWalk, nextTask, get guideAt() { return guideAt; }, set autoNav(v) { autoNav = v; }, phaseIdx, openBooks, readBook: (i, p) => readBook(STORIES[i], p), startSortBooks, startShop, get sh() { return sh; }, startSnow, get sg() { return sg; }, startMemory, get gm() { return gm; }, set gm(v) { gm = v; }, get ride() { return ride; }, goByBus, goTo, startQuiz, startLetters, get lg() { return lg; }, get qz() { return qz; }, openDecor, closeDecor, pickDecor, get dec() { return dec; }, levelUp, get story() { return story; }, NPC, get cine() { return cine; }, set cam(v) { camOverride = v; }, get room() { return curRoom; }, enterRoom, npcs, get P() { return P; }, get mode() { return mode; }, get cous() { return cous; }, get players() { return players; }, hello, keys, interact, startToys, startNegel, negelPress, negelPour, W, get me() { return me; }, startGame, showPlayers, completeMission, get mg() { return mg; }, endMini };
