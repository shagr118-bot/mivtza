// Room decoration: the catalog of things a child can buy for their own room, and how they look.
import * as THREE from 'three';
import { T, mesh, rbox, toonGrad, mat } from './chars.js';
import { tex as wtex } from './world.js';
import { place as placeModel, has as hasModel } from './models.js';

/* ---------- textures ---------- */
function cv(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData.canvas = c; return t;
}
const star = (x, cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); };
const heb = (x, t, cx, cy, size, c) => { x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.font = `bold ${size}px Arial, sans-serif`; x.fillText(t, cx, cy); };
const PICS = {
  tzivos: () => wtex('tzivos', false), tzivosG: () => wtex('tzivos', true), alefbet: () => wtex('alefbet'), flowers: () => wtex('flowers'), landscape: () => wtex('landscape'), jerusalem: () => wtex('jerusalem'),
  kotel: () => cv(256, 200, (x) => { x.fillStyle = '#bfe3ff'; x.fillRect(0, 0, 256, 200); for (let r = 0; r < 9; r++) for (let c = 0; c < 8; c++) { x.fillStyle = ['#e8d3a6', '#dcc391', '#d1b682'][(r * 3 + c) % 3]; x.fillRect(c * 36 - (r % 2) * 18 + 2, 40 + r * 18, 33, 15); } for (const [a, b] of [[40, 60], [120, 95], [200, 70], [90, 140]]) { x.fillStyle = '#6aa85a'; x.beginPath(); x.ellipse(a, b, 9, 4, 0.4, 0, 7); x.fill(); } x.fillStyle = '#fff'; for (const a of [70, 150, 210]) x.fillRect(a, 118 + (a % 3) * 10, 5, 3); }),
  candles: () => cv(220, 260, (x) => { x.fillStyle = '#1f3f78'; x.fillRect(0, 0, 220, 260); for (const cx of [75, 145]) { x.fillStyle = '#d7dee8'; x.fillRect(cx - 18, 210, 36, 10); x.fillRect(cx - 6, 140, 12, 72); x.fillStyle = '#fff'; x.fillRect(cx - 8, 70, 16, 72); x.fillStyle = '#ffc341'; x.beginPath(); x.ellipse(cx, 55, 9, 16, 0, 0, 7); x.fill(); x.fillStyle = '#fff4c2'; x.beginPath(); x.ellipse(cx, 59, 4, 8, 0, 0, 7); x.fill(); } heb(x, 'שבת שלום', 110, 240, 28, '#ffd56b'); }),
  sea: () => cv(256, 190, (x) => { const g = x.createLinearGradient(0, 0, 0, 190); g.addColorStop(0, '#ffd9a8'); g.addColorStop(0.5, '#ffb8a0'); g.addColorStop(0.55, '#3f8fd0'); g.addColorStop(1, '#1f5fa0'); x.fillStyle = g; x.fillRect(0, 0, 256, 190); x.fillStyle = '#ffe28a'; x.beginPath(); x.arc(128, 100, 26, Math.PI, 0); x.fill(); x.fillStyle = '#7a4f3a'; x.beginPath(); x.moveTo(60, 130); x.lineTo(120, 130); x.lineTo(110, 142); x.lineTo(70, 142); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(90, 128); x.lineTo(90, 80); x.lineTo(116, 126); x.fill(); x.strokeStyle = '#ffffff88'; x.lineWidth = 3; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(20 + i * 50, 160 + (i % 2) * 10); x.lineTo(50 + i * 50, 160 + (i % 2) * 10); x.stroke(); } }),
  snow: () => cv(256, 190, (x) => { x.fillStyle = '#9fc8ef'; x.fillRect(0, 0, 256, 190); x.fillStyle = '#e8f2ff'; x.beginPath(); x.moveTo(0, 150); x.lineTo(80, 50); x.lineTo(140, 130); x.lineTo(190, 70); x.lineTo(256, 150); x.lineTo(256, 190); x.lineTo(0, 190); x.fill(); x.fillStyle = '#7f93a8'; x.beginPath(); x.moveTo(80, 50); x.lineTo(110, 88); x.lineTo(95, 84); x.lineTo(80, 98); x.lineTo(66, 82); x.lineTo(55, 82); x.fill(); x.fillStyle = '#3f7d62'; for (const a of [30, 60, 200, 230]) { x.beginPath(); x.moveTo(a, 180); x.lineTo(a + 12, 150); x.lineTo(a + 24, 180); x.fill(); } x.fillStyle = '#fff'; for (let i = 0; i < 30; i++) x.fillRect((i * 53) % 256, (i * 37) % 150, 3, 3); }),
  chanukiah: () => cv(256, 200, (x) => { x.fillStyle = '#13213f'; x.fillRect(0, 0, 256, 200); x.strokeStyle = '#e0c070'; x.lineWidth = 6; x.beginPath(); x.moveTo(128, 175); x.lineTo(128, 95); x.stroke(); for (let i = 0; i < 8; i++) { const cx = 30 + i * 28 + (i >= 4 ? 28 : 0) - 14; x.beginPath(); x.moveTo(128, 150); x.lineTo(cx, 95); x.stroke(); x.fillStyle = '#ffc341'; x.beginPath(); x.ellipse(cx, 80, 5, 10, 0, 0, 7); x.fill(); } x.fillStyle = '#ffc341'; x.beginPath(); x.ellipse(128, 62, 5, 10, 0, 0, 7); x.fill(); x.fillStyle = '#e0c070'; x.fillRect(98, 172, 60, 10); heb(x, 'נס גדול היה פה', 128, 20, 22, '#ffd56b'); }),
  space: () => cv(256, 190, (x) => { x.fillStyle = '#101a3c'; x.fillRect(0, 0, 256, 190); x.fillStyle = '#fff'; for (let i = 0; i < 40; i++) x.fillRect((i * 67) % 256, (i * 29) % 190, 2, 2); x.fillStyle = '#f0a030'; x.beginPath(); x.arc(200, 50, 26, 0, 7); x.fill(); x.strokeStyle = '#ffd56b'; x.lineWidth = 4; x.beginPath(); x.ellipse(200, 50, 40, 10, -0.3, 0, 7); x.stroke(); x.fillStyle = '#eef3fc'; x.beginPath(); x.moveTo(80, 60); x.quadraticCurveTo(100, 90, 96, 140); x.lineTo(64, 140); x.quadraticCurveTo(60, 90, 80, 60); x.fill(); x.fillStyle = '#e05a4f'; x.beginPath(); x.moveTo(64, 140); x.lineTo(54, 158); x.lineTo(70, 148); x.fill(); x.beginPath(); x.moveTo(96, 140); x.lineTo(106, 158); x.lineTo(90, 148); x.fill(); x.fillStyle = '#7cc6ff'; x.beginPath(); x.arc(80, 100, 9, 0, 7); x.fill(); x.fillStyle = '#ffc341'; x.beginPath(); x.moveTo(68, 144); x.lineTo(80, 178); x.lineTo(92, 144); x.fill(); }),
  mitzvah: () => cv(256, 190, (x) => { x.fillStyle = '#fff6e0'; x.fillRect(0, 0, 256, 190); x.strokeStyle = '#38b07a'; x.lineWidth = 10; x.strokeRect(8, 8, 240, 174); heb(x, 'מצווה', 128, 70, 56, '#2f5a9e'); heb(x, 'גוררת מצווה!', 128, 130, 40, '#e05a4f'); star(x, 34, 34, 14, '#f0b941'); star(x, 222, 156, 14, '#f0b941'); }),
  shalom: () => cv(256, 190, (x) => { x.fillStyle = '#e9f6ff'; x.fillRect(0, 0, 256, 190); for (let i = 0; i < 6; i++) { x.fillStyle = ['#e05a4f', '#f0a030', '#f0d040', '#38b07a', '#4a7fc8', '#a568c9'][i]; x.beginPath(); x.arc(128, 170, 150 - i * 16, Math.PI, 0); x.arc(128, 170, 136 - i * 16, 0, Math.PI, true); x.fill(); } heb(x, 'ה׳ שומר עליי', 128, 40, 30, '#13213f'); }),
};
const picCache = {};
export const picTex = id => picCache[id] ||= PICS[id]();

/* ---------- the catalog: price in coins, level needed ---------- */
export const CATS = [
  { id: 'paint', name: 'צבע לקיר', icon: '🎨' },
  { id: 'blanket', name: 'שמיכה', icon: '🛏️' },
  { id: 'rug', name: 'שטיח', icon: '🟠' },
  { id: 'pic', name: 'תמונות', icon: '🖼️', slots: 3 },
  { id: 'furn', name: 'רהיטים', icon: '🛋️', slots: 3 },
  { id: 'floor', name: 'חפצים לחדר', icon: '🧸', slots: 2 },
  { id: 'shelf', name: 'על המדף', icon: '⏰', slots: 1 },
  { id: 'curtain', name: 'וילונות', icon: '🪟' },
  { id: 'parquet', name: 'רצפה', icon: '🟫' },
  { id: 'book', name: 'הספרים שלי', icon: '📚' },
];
export const CATALOG = [
  { id: 'cu0', cat: 'curtain', name: 'הווילונות המקוריים', price: 0, lvl: 1, color: null },
  { id: 'cu_white', cat: 'curtain', name: 'לבן נקי', price: 8, lvl: 1, color: '#f6f3ec' },
  { id: 'cu_sky', cat: 'curtain', name: 'תכלת', price: 8, lvl: 1, color: '#9fd0f5' },
  { id: 'cu_pink', cat: 'curtain', name: 'ורוד עדין', price: 8, lvl: 1, color: '#f3c6d8' },
  { id: 'cu_green', cat: 'curtain', name: 'ירוק עשב', price: 10, lvl: 2, color: '#8fcf9a' },
  { id: 'cu_navy', cat: 'curtain', name: 'כחול לילה', price: 10, lvl: 2, color: '#34507a' },
  { id: 'cu_dots', cat: 'curtain', name: 'משבצות', price: 14, lvl: 3, color: '#f6d585', pattern: 'checks' },
  { id: 'cu_stripe', cat: 'curtain', name: 'פסים', price: 14, lvl: 3, color: '#9fd0f5', pattern: 'stripes' },
  { id: 'cu_stars', cat: 'curtain', name: 'כוכבים', price: 18, lvl: 4, color: '#2f4d7a', pattern: 'stars' },
  { id: 'pq0', cat: 'parquet', name: 'הרצפה המקורית', price: 0, lvl: 1, floor: null },
  { id: 'pq_light', cat: 'parquet', name: 'פרקט בהיר', price: 20, lvl: 1, floor: ['planks', '#f1dcb6', '#d9bd8e'], ico: '🟨' },
  { id: 'pq_dark', cat: 'parquet', name: 'פרקט כהה', price: 22, lvl: 2, floor: ['planks', '#a87a50', '#8a6038'], ico: '🟫' },
  { id: 'pq_honey', cat: 'parquet', name: 'פרקט דבש', price: 24, lvl: 2, floor: ['planks', '#e2b36e', '#c8944f'], ico: '🟧' },
  { id: 'pq_tile', cat: 'parquet', name: 'אריחים לבנים', price: 26, lvl: 3, floor: ['tile', '#ffffff', '#e5ebf3'], ico: '⬜' },
  { id: 'pq_check', cat: 'parquet', name: 'משבצות כחולות', price: 30, lvl: 4, floor: ['tile', '#ffffff', '#bcd6f2'], ico: '🟦' },
  { id: 'pq_carpet', cat: 'parquet', name: 'שטיח מקיר לקיר', price: 35, lvl: 5, floor: ['carpet', '#c9b8e6', '#bba8dc'], ico: '🟪' },
  { id: 'pq_green', cat: 'parquet', name: 'שטיח ירוק רך', price: 35, lvl: 5, floor: ['carpet', '#a8d8b0', '#97caa0'], ico: '🟩' },
  { id: 'bk0', cat: 'book', name: 'הלל הזקן על הגג', price: 8, lvl: 1, story: 0, ico: '❄️', spine: '#7cc6ff' },
  { id: 'bk1', cat: 'book', name: 'חוני והעץ של הנכדים', price: 8, lvl: 1, story: 1, ico: '🌳', spine: '#38b07a' },
  { id: 'bk2', cat: 'book', name: 'רבי עקיבא והאבן', price: 10, lvl: 2, story: 2, ico: '💧', spine: '#4a7fc8' },
  { id: 'bk3', cat: 'book', name: 'אי אפשר להכעיס את הלל', price: 10, lvl: 2, story: 3, ico: '😊', spine: '#f0b941' },
  { id: 'bk4', cat: 'book', name: 'גם זו לטובה', price: 12, lvl: 3, story: 4, ico: '🎁', spine: '#a568c9' },
  { id: 'bk5', cat: 'book', name: 'הנר שדלק בחומץ', price: 12, lvl: 3, story: 5, ico: '🕯️', spine: '#e05a4f' },
  { id: 'paint0', cat: 'paint', name: 'הצבע המקורי', price: 0, lvl: 1, color: null },
  { id: 'paint1', cat: 'paint', name: 'תכלת שמיים', price: 15, lvl: 1, color: '#cfe8fb' },
  { id: 'paint2', cat: 'paint', name: 'ירוק מנטה', price: 15, lvl: 1, color: '#d4f1df' },
  { id: 'paint3', cat: 'paint', name: 'צהוב שמש', price: 20, lvl: 2, color: '#fff0b8' },
  { id: 'paint4', cat: 'paint', name: 'אפרסק', price: 20, lvl: 2, color: '#ffdcc8' },
  { id: 'paint5', cat: 'paint', name: 'לילך', price: 25, lvl: 3, color: '#e6daf7' },
  { id: 'paint6', cat: 'paint', name: 'ורוד עדין', price: 25, lvl: 3, color: '#fde1ea' },
  { id: 'paint7', cat: 'paint', name: 'כחול לילה', price: 35, lvl: 5, color: '#9fb6e0' },
  { id: 'paint8', cat: 'paint', name: 'ירוק יער', price: 35, lvl: 6, color: '#a9d3a8' },
  { id: 'paint9', cat: 'paint', name: 'טפט כוכבים', price: 60, lvl: 8, color: '#c7d8f5', pattern: 'stars' },
  { id: 'paint10', cat: 'paint', name: 'טפט פסים', price: 50, lvl: 7, color: '#ffffff', pattern: 'stripes' },
  { id: 'bl0', cat: 'blanket', name: 'השמיכה המקורית', price: 0, lvl: 1, color: null },
  { id: 'bl1', cat: 'blanket', name: 'אדומה', price: 10, lvl: 1, color: '#e05a4f' },
  { id: 'bl2', cat: 'blanket', name: 'צהובה', price: 10, lvl: 1, color: '#f0c040' },
  { id: 'bl3', cat: 'blanket', name: 'טורקיז', price: 12, lvl: 2, color: '#3fb8b0' },
  { id: 'bl4', cat: 'blanket', name: 'כוכבים', price: 30, lvl: 4, color: '#2f4d8a', pattern: 'stars' },
  { id: 'bl5', cat: 'blanket', name: 'משבצות', price: 30, lvl: 5, color: '#e05a4f', pattern: 'checks' },
  { id: 'bl6', cat: 'blanket', name: 'עננים', price: 40, lvl: 7, color: '#8fc8f5', pattern: 'clouds' },
  { id: 'rug0', cat: 'rug', name: 'השטיח המקורי', price: 0, lvl: 1, color: null },
  { id: 'rug1', cat: 'rug', name: 'ירוק', price: 15, lvl: 1, color: '#5ab87a', color2: '#a8e0b8' },
  { id: 'rug2', cat: 'rug', name: 'כתום', price: 15, lvl: 2, color: '#f0a030', color2: '#ffd9a0' },
  { id: 'rug3', cat: 'rug', name: 'סגול', price: 20, lvl: 3, color: '#8a6cc0', color2: '#d0c0ee' },
  { id: 'rug4', cat: 'rug', name: 'לוח שחמט', price: 40, lvl: 5, color: '#ffffff', pattern: 'checks2' },
  { id: 'rug5', cat: 'rug', name: 'מסלול מכוניות', price: 45, lvl: 6, color: '#7fbf6a', pattern: 'road' },
  { id: 'rug6', cat: 'rug', name: 'קשת בענן', price: 50, lvl: 8, color: '#ffffff', pattern: 'rainbow' },
  { id: 'pic_none', cat: 'pic', name: 'בלי תמונה', price: 0, lvl: 1, pic: null },
  { id: 'pic_tz', cat: 'pic', name: 'צבאות ה׳', price: 0, lvl: 1, pic: 'tzivos' },
  { id: 'pic_tzg', cat: 'pic', name: 'חיילת בצבאות ה׳', price: 0, lvl: 1, pic: 'tzivosG' },
  { id: 'pic_ab', cat: 'pic', name: 'אלף־בית', price: 0, lvl: 1, pic: 'alefbet' },
  { id: 'pic_fl', cat: 'pic', name: 'פרחים', price: 0, lvl: 1, pic: 'flowers' },
  { id: 'pic_ls', cat: 'pic', name: 'נוף', price: 0, lvl: 1, pic: 'landscape' },
  { id: 'pic_jr', cat: 'pic', name: 'ירושלים', price: 20, lvl: 1, pic: 'jerusalem' },
  { id: 'pic_mz', cat: 'pic', name: 'מצווה גוררת מצווה', price: 20, lvl: 2, pic: 'mitzvah' },
  { id: 'pic_cn', cat: 'pic', name: 'נרות שבת', price: 25, lvl: 2, pic: 'candles' },
  { id: 'pic_kt', cat: 'pic', name: 'הכותל המערבי', price: 30, lvl: 3, pic: 'kotel' },
  { id: 'pic_sea', cat: 'pic', name: 'ים וסירה', price: 25, lvl: 3, pic: 'sea' },
  { id: 'pic_ch', cat: 'pic', name: 'חנוכייה', price: 30, lvl: 4, pic: 'chanukiah' },
  { id: 'pic_sn', cat: 'pic', name: 'הרים מושלגים', price: 30, lvl: 4, pic: 'snow' },
  { id: 'pic_rb', cat: 'pic', name: 'ה׳ שומר עליי', price: 35, lvl: 5, pic: 'shalom' },
  { id: 'pic_sp', cat: 'pic', name: 'חללית', price: 40, lvl: 6, pic: 'space' },
  { id: 'fu_none', cat: 'furn', name: 'מקום ריק', price: 0, lvl: 1, model: null },
  { id: 'fu_plant', cat: 'furn', name: 'עציץ ירוק', price: 12, lvl: 1, model: [['pottedPlant', 1.1]], ico: '🪴' },
  { id: 'fu_coat', cat: 'furn', name: 'מתלה מעילים', price: 12, lvl: 1, model: [['coatRackStanding', 1.7]], ico: '🧥' },
  { id: 'fu_lamp', cat: 'furn', name: 'מנורה עומדת', price: 18, lvl: 1, model: [['lampRoundFloor', 1.5]], ico: '💡' },
  { id: 'fu_bear', cat: 'furn', name: 'דובי גדול', price: 20, lvl: 1, model: [['bear', 0.75]], ico: '🧸' },
  { id: 'fu_night', cat: 'furn', name: 'שידה עם מנורה', price: 25, lvl: 2, model: [['sideTableDrawers', 0.55], ['lampSquareTable', 0.42, 0, 0.55]], ico: '🛏️' },
  { id: 'fu_books', cat: 'furn', name: 'כוננית ספרים', price: 30, lvl: 2, model: [['bookcaseOpenLow', 0.8], ['books', 0.14, 0, 0.8]], ico: '📚' },
  { id: 'fu_pouf', cat: 'furn', name: 'הדום רך', price: 22, lvl: 2, model: [['loungeSofaOttoman', 0.42]], ico: '🟫' },
  { id: 'fu_chair', cat: 'furn', name: 'כורסה נוחה', price: 35, lvl: 3, model: [['loungeChair', 0.85]], ico: '🪑' },
  { id: 'fu_table', cat: 'furn', name: 'שולחן קטן עם עציץ', price: 28, lvl: 3, model: [['tableCoffee', 0.45, 0, 0, 0.9], ['plantSmall2', 0.25, 0, 0.45]], ico: '🌱' },
  { id: 'fu_dchair', cat: 'furn', name: 'כורסת מעצבים', price: 45, lvl: 4, model: [['loungeDesignChair', 0.85]], ico: '💺' },
  { id: 'fu_round', cat: 'furn', name: 'כיסא עגול', price: 30, lvl: 4, model: [['chairRounded', 0.9]], ico: '🪑' },
  { id: 'fu_sofa', cat: 'furn', name: 'ספה קטנה', price: 70, lvl: 6, model: [['loungeDesignSofa', 0.85, 0, 0, 1.6]], ico: '🛋️' },
  { id: 'fl_none', cat: 'floor', name: 'מקום ריק', price: 0, lvl: 1, build: null },
  { id: 'fl_plant', cat: 'floor', name: 'עציץ גדול', price: 15, lvl: 1, build: 'plant', ico: '🪴' },
  { id: 'fl_bear', cat: 'floor', name: 'דובי ענק', price: 20, lvl: 1, build: 'bear', ico: '🧸' },
  { id: 'fl_train', cat: 'floor', name: 'רכבת צעצוע', price: 30, lvl: 2, build: 'train', ico: '🚂' },
  { id: 'fl_books', cat: 'floor', name: 'ערימת ספרים', price: 25, lvl: 2, build: 'books', ico: '📚' },
  { id: 'fl_globe', cat: 'floor', name: 'גלובוס', price: 30, lvl: 3, build: 'globe', ico: '🌍' },
  { id: 'fl_lamp', cat: 'floor', name: 'מנורת לילה', price: 25, lvl: 3, build: 'lamp', ico: '💡' },
  { id: 'fl_bean', cat: 'floor', name: 'פוף ישיבה', price: 35, lvl: 4, build: 'bean', ico: '🛋️' },
  { id: 'fl_fish', cat: 'floor', name: 'אקווריום עם דגים', price: 50, lvl: 5, build: 'fish', ico: '🐠' },
  { id: 'fl_scope', cat: 'floor', name: 'טלסקופ', price: 45, lvl: 6, build: 'scope', ico: '🔭' },
  { id: 'fl_castle', cat: 'floor', name: 'טירה מקוביות', price: 55, lvl: 7, build: 'castle', ico: '🏰' },
  { id: 'fl_robot', cat: 'floor', name: 'רובוט', price: 60, lvl: 8, build: 'robot', ico: '🤖' },
  { id: 'fl_rocket', cat: 'floor', name: 'חללית צעצוע', price: 80, lvl: 10, build: 'rocket', ico: '🚀' },
  { id: 'sh_none', cat: 'shelf', name: 'מדף ריק', price: 0, lvl: 1, build: null },
  { id: 'sh_clock', cat: 'shelf', name: 'שעון מעורר', price: 15, lvl: 1, build: 'clock', ico: '⏰' },
  { id: 'sh_plant', cat: 'shelf', name: 'עציץ קטן', price: 10, lvl: 1, build: 'splant', ico: '🌱' },
  { id: 'sh_cars', cat: 'shelf', name: 'מכוניות', price: 20, lvl: 2, build: 'cars', ico: '🚗' },
  { id: 'sh_globe', cat: 'shelf', name: 'כדור שלג', price: 25, lvl: 3, build: 'snowglobe', ico: '🔮' },
  { id: 'sh_ship', cat: 'shelf', name: 'ספינה בבקבוק', price: 35, lvl: 5, build: 'ship', ico: '⛵' },
  { id: 'sh_kos', cat: 'shelf', name: 'גביע קידוש', price: 40, lvl: 6, build: 'kos', ico: '🍷' },
  { id: 'sh_pushka', cat: 'shelf', name: 'קופת צדקה מוזהבת', price: 45, lvl: 7, build: 'gpushka', ico: '🪙' },
];
export const item = id => CATALOG.find(i => i.id === id);
export const defaultRoom = g => ({ paint: 'paint0', blanket: 'bl0', rug: 'rug0', pic: g === 'girl' ? ['pic_tzg', 'pic_fl', 'pic_none'] : ['pic_tz', 'pic_ab', 'pic_none'], floor: ['fl_none', 'fl_none'], shelf: ['sh_none'], furn: ['fu_none', 'fu_none', 'fu_none'], curtain: 'cu0', parquet: 'pq0', books: [] });
export const MODELS = [...new Set(CATALOG.filter(i => i.model).flatMap(i => i.model.map(m => 'furn/' + m[0])))];
export const FREE = new Set(CATALOG.filter(i => i.price === 0).map(i => i.id));

/* ---------- patterns ---------- */
const patCache = {};
function pattern(kind, color) {
  return patCache[kind + color] ||= cv(128, 128, (x) => {
    x.fillStyle = color; x.fillRect(0, 0, 128, 128);
    if (kind === 'stars') for (const [a, b, r] of [[24, 26, 10], [88, 40, 7], [50, 92, 9], [110, 104, 6], [10, 80, 5]]) star(x, a, b, r, '#ffd56b');
    if (kind === 'stripes') for (let i = 0; i < 8; i += 2) { x.fillStyle = '#bfe0f5'; x.fillRect(i * 16, 0, 16, 128); }
    if (kind === 'checks') { x.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) x.fillRect(i * 32, j * 32, 32, 32); x.fillStyle = '#00000022'; for (let i = 0; i < 4; i++) x.fillRect(i * 32 + 14, 0, 4, 128); }
    if (kind === 'clouds') { x.fillStyle = '#ffffff'; for (const [a, b] of [[30, 30], [90, 80], [40, 100]]) for (const d of [-14, 0, 14]) { x.beginPath(); x.arc(a + d, b + (d ? 4 : 0), 13, 0, 7); x.fill(); } }
    if (kind === 'checks2') { x.fillStyle = '#2b2b33'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) x.fillRect(i * 16, j * 16, 16, 16); }
    if (kind === 'road') { x.fillStyle = '#555'; x.fillRect(0, 50, 128, 28); x.fillRect(50, 0, 28, 128); x.fillStyle = '#fff'; for (let i = 0; i < 128; i += 16) { x.fillRect(i, 63, 8, 2); x.fillRect(63, i, 2, 8); } x.fillStyle = '#e05a4f'; x.fillRect(14, 20, 16, 9); x.fillStyle = '#4a7fc8'; x.fillRect(96, 96, 9, 16); }
    if (kind === 'rainbow') { const cs = ['#e05a4f', '#f0a030', '#f0d040', '#38b07a', '#4a7fc8', '#a568c9']; for (let i = 0; i < 6; i++) { x.strokeStyle = cs[i]; x.lineWidth = 9; x.beginPath(); x.arc(64, 64, 58 - i * 9, 0, 7); x.stroke(); } }
  });
}
const floorCache = {};
function floorMat([kind, a, b], r) { const k = kind + a + b + r.id; if (floorCache[k]) return floorCache[k]; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = a; x.fillRect(0, 0, 64, 64); x.fillStyle = b;
  if (kind === 'tile') { x.fillRect(0, 0, 32, 32); x.fillRect(32, 32, 32, 32); } else if (kind === 'carpet') { for (let i = 0; i < 160; i++) x.fillRect((i * 37) % 64, (i * 23 + i * i) % 64, 1.5, 1.5); } else { for (let i = 0; i < 4; i++) x.fillRect(i * 16, 0, 1.5, 64); x.fillRect(0, 20, 16, 1.2); x.fillRect(32, 44, 16, 1.2); x.fillRect(16, 52, 16, 1.2); x.fillRect(48, 8, 16, 1.2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; const rep = kind === 'tile' ? 1 : 2; t.repeat.set((r.x1 - r.x0) / rep, (r.z1 - r.z0) / rep); if (kind === 'tile') t.magFilter = THREE.NearestFilter; return (floorCache[k] = kind === 'tile' ? mat({ map: t, surf: 'tiles' }) : mat({ color: a, surf: kind === 'carpet' ? 'carpet' : 'planks' })); }
const patMat = (kind, color, rep = 1) => { const t = pattern(kind, color).clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.needsUpdate = true; return mat({ map: t, surf: 'fabric' }); };

/* ---------- small 3D things to put in the room ---------- */
const S = (r, c, x, y, z, o) => mesh(new THREE.SphereGeometry(r, 16, 12), T(c), x, y, z, o);
const C = (rt, rb, h, c, x, y, z, o) => mesh(new THREE.CylinderGeometry(rt, rb, h, 18), T(c), x, y, z, o);
const R = (w, h, d, c, x, y, z, o) => rbox(w, h, d, c, x, y, z, o);
const BUILD = {
  plant: g => { g.add(C(0.22, 0.17, 0.4, '#c96f4a', 0, 0.2, 0)); for (const [x, y, z, r] of [[0, 0.75, 0, 0.28], [0.18, 0.62, 0.08, 0.2], [-0.16, 0.66, -0.06, 0.21], [0.04, 0.98, 0.03, 0.19]]) g.add(S(r, r > 0.22 ? '#4fa84f' : '#6cc86a', x, y, z)); },
  bear: g => { const c = '#c98d5a'; g.add(S(0.3, c, 0, 0.3, 0, { s: [1, 1.05, 0.9] })); g.add(S(0.24, c, 0, 0.72, 0.02)); for (const s of [-1, 1]) { g.add(S(0.09, c, s * 0.17, 0.92, 0)); g.add(S(0.11, c, s * 0.27, 0.12, 0.16)); g.add(S(0.09, c, s * 0.3, 0.42, 0.06)); } g.add(S(0.09, '#f3dcc4', 0, 0.67, 0.2)); g.add(S(0.025, '#222', -0.08, 0.78, 0.2)); g.add(S(0.025, '#222', 0.08, 0.78, 0.2)); g.add(R(0.3, 0.06, 0.05, '#e05a4f', 0, 0.52, 0.2)); },
  train: g => { g.add(R(0.42, 0.28, 0.26, '#e05a4f', 0.1, 0.24, 0)); g.add(R(0.2, 0.22, 0.24, '#2f5a9e', 0.22, 0.46, 0)); g.add(C(0.05, 0.05, 0.16, '#333', -0.04, 0.46, 0)); g.add(R(0.32, 0.22, 0.24, '#38b07a', -0.32, 0.2, 0)); g.add(R(0.32, 0.22, 0.24, '#f0b941', -0.7, 0.2, 0)); for (const x of [-0.8, -0.6, -0.42, -0.22, 0, 0.2]) g.add(C(0.07, 0.07, 0.3, '#222', x, 0.08, 0, { rx: Math.PI / 2 })); },
  books: g => { const cs = ['#e05a4f', '#4a7fc8', '#38b07a', '#f0b941', '#a568c9', '#1f3f78']; for (let i = 0; i < 6; i++) g.add(R(0.42 - i * 0.02, 0.08, 0.3, cs[i], 0, 0.05 + i * 0.085, 0, { ry: (i % 3 - 1) * 0.15 })); },
  globe: g => { g.add(C(0.14, 0.18, 0.05, '#6b4630', 0, 0.03, 0)); g.add(C(0.02, 0.02, 0.5, '#6b4630', 0, 0.28, 0)); const e = S(0.22, '#4a90d9', 0, 0.62, 0); g.add(e); for (const [x, y, z] of [[0.12, 0.08, 0.15], [-0.1, -0.05, 0.17], [0.05, 0.15, -0.16]]) e.add(S(0.08, '#5ab87a', x, y, z, { s: [1.3, 0.8, 0.5] })); g.add(mesh(new THREE.TorusGeometry(0.25, 0.012, 6, 30, Math.PI), T('#c9a35a'), 0, 0.62, 0, { rz: 0.4 })); g.userData.spin = e; },
  lamp: g => { g.add(C(0.16, 0.18, 0.05, '#2f5a9e', 0, 0.03, 0)); g.add(C(0.02, 0.02, 0.8, '#2f5a9e', 0, 0.43, 0)); g.add(mesh(new THREE.ConeGeometry(0.22, 0.28, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#ffe9a8', side: THREE.DoubleSide }), 0, 0.92, 0, { noline: true })); g.add(S(0.06, '#fff6cf', 0, 0.86, 0, { noline: true })); },
  bean: g => { g.add(S(0.42, '#e05a4f', 0, 0.3, 0, { s: [1, 0.7, 1] })); g.add(S(0.3, '#e05a4f', 0, 0.48, -0.18, { s: [1.1, 0.8, 0.6] })); },
  fish: g => { g.add(R(0.8, 0.5, 0.4, '#6b4630', 0, 0.25, 0)); g.add(mesh(new THREE.BoxGeometry(0.74, 0.44, 0.34), new THREE.MeshBasicMaterial({ color: '#7cc6ff', transparent: true, opacity: 0.45 }), 0, 0.74, 0, { noline: true })); g.add(R(0.78, 0.04, 0.38, '#2f3a4a', 0, 0.97, 0)); g.add(mesh(new THREE.BoxGeometry(0.72, 0.04, 0.32), T('#e8d3a6'), 0, 0.54, 0, { noline: true })); const fish = []; for (const [c, y] of [['#f08a3a', 0.72], ['#ffd24a', 0.82], ['#e05a4f', 0.66]]) { const f = new THREE.Group(); f.add(S(0.045, c, 0, 0, 0, { s: [1.4, 1, 0.6], noline: true })); f.add(mesh(new THREE.ConeGeometry(0.03, 0.05, 6), T(c), -0.07, 0, 0, { rz: Math.PI / 2, noline: true })); f.position.y = y; g.add(f); fish.push(f); } g.add(S(0.05, '#6cc86a', 0.25, 0.62, 0.05, { s: [0.5, 1.5, 0.5], noline: true })); g.userData.fish = fish; },
  scope: g => { for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; g.add(C(0.015, 0.015, 0.8, '#6b4630', Math.cos(a) * 0.15, 0.38, Math.sin(a) * 0.15, { rx: Math.sin(a) * 0.35, rz: -Math.cos(a) * 0.35 })); } g.add(C(0.07, 0.05, 0.7, '#2f5a9e', 0, 0.85, 0, { rz: 1.0 })); g.add(C(0.08, 0.08, 0.05, '#ffd24a', -0.29, 1.05, 0, { rz: 1.0 })); },
  castle: g => { const cs = ['#e05a4f', '#4a7fc8', '#38b07a', '#f0b941']; let k = 0; for (let y = 0; y < 3; y++) for (let x = -1; x <= 1; x++) if (!(y === 2 && x === 0)) g.add(R(0.2, 0.2, 0.2, cs[k++ % 4], x * 0.21, 0.1 + y * 0.21, 0)); for (const x of [-0.21, 0.21]) g.add(mesh(new THREE.ConeGeometry(0.13, 0.22, 4), T('#a568c9'), x, 0.74, 0, { ry: Math.PI / 4 })); },
  robot: g => { g.add(R(0.34, 0.4, 0.24, '#b8c6d4', 0, 0.42, 0)); g.add(R(0.26, 0.22, 0.22, '#d7dee8', 0, 0.78, 0)); for (const s of [-1, 1]) { g.add(R(0.08, 0.3, 0.08, '#9fb3c8', s * 0.23, 0.42, 0)); g.add(R(0.1, 0.22, 0.12, '#7f93a8', s * 0.09, 0.11, 0)); g.add(S(0.035, '#7cc6ff', s * 0.06, 0.8, 0.115, { noline: true })); } g.add(C(0.01, 0.01, 0.12, '#7f93a8', 0, 0.95, 0)); g.add(S(0.03, '#e05a4f', 0, 1.02, 0)); g.add(R(0.16, 0.08, 0.02, '#38b07a', 0, 0.48, 0.125)); },
  rocket: g => { g.add(mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.8, 20), T('#eef3fc'), 0, 0.6, 0)); g.add(mesh(new THREE.ConeGeometry(0.18, 0.35, 20), T('#e05a4f'), 0, 1.17, 0)); for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; g.add(R(0.04, 0.3, 0.2, '#e05a4f', Math.cos(a) * 0.2, 0.3, Math.sin(a) * 0.2, { ry: -a })); } g.add(S(0.07, '#7cc6ff', 0, 0.75, 0.17, { noline: true })); g.add(mesh(new THREE.ConeGeometry(0.12, 0.2, 14), new THREE.MeshBasicMaterial({ color: '#ffc341' }), 0, 0.1, 0, { rx: Math.PI, noline: true })); },
  clock: g => { g.add(C(0.1, 0.1, 0.06, '#e05a4f', 0, 0.13, 0, { rx: Math.PI / 2 })); g.add(C(0.08, 0.08, 0.065, '#ffffff', 0, 0.13, 0.002, { rx: Math.PI / 2, noline: true })); for (const s of [-1, 1]) g.add(S(0.035, '#ffd24a', s * 0.07, 0.23, 0)); },
  splant: g => { g.add(C(0.07, 0.05, 0.1, '#c96f4a', 0, 0.05, 0)); for (const [x, y] of [[0, 0.18], [0.05, 0.14], [-0.05, 0.15]]) g.add(S(0.05, '#6cc86a', x, y, 0)); },
  cars: g => { for (const [x, c] of [[-0.2, '#e05a4f'], [0.05, '#4a7fc8'], [0.28, '#f0b941']]) { g.add(R(0.18, 0.07, 0.09, c, x, 0.06, 0)); g.add(R(0.1, 0.06, 0.08, c, x - 0.01, 0.12, 0)); } },
  snowglobe: g => { g.add(C(0.08, 0.09, 0.05, '#6b4630', 0, 0.03, 0)); g.add(mesh(new THREE.SphereGeometry(0.1, 18, 12), new THREE.MeshBasicMaterial({ color: '#dff1ff', transparent: true, opacity: 0.35 }), 0, 0.14, 0, { noline: true })); g.add(S(0.035, '#ffffff', 0, 0.09, 0, { noline: true })); g.add(S(0.025, '#ffffff', 0, 0.14, 0, { noline: true })); },
  ship: g => { g.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.32, 14), new THREE.MeshBasicMaterial({ color: '#cfeeff', transparent: true, opacity: 0.35 }), 0, 0.08, 0, { rz: Math.PI / 2, noline: true })); g.add(R(0.16, 0.04, 0.05, '#7a4f3a', 0, 0.05, 0)); g.add(mesh(new THREE.ConeGeometry(0.04, 0.08, 3), T('#ffffff'), 0, 0.1, 0, { noline: true })); },
  kos: g => { g.add(C(0.06, 0.07, 0.02, '#d7dee8', 0, 0.01, 0)); g.add(C(0.012, 0.015, 0.1, '#d7dee8', 0, 0.07, 0)); g.add(C(0.06, 0.035, 0.1, '#d7dee8', 0, 0.17, 0)); },
  gpushka: g => { g.add(R(0.16, 0.2, 0.12, '#ffd24a', 0, 0.1, 0)); g.add(mesh(new THREE.BoxGeometry(0.08, 0.01, 0.02), T('#1a1a22'), 0, 0.205, 0)); },
};
export function buildItem(id) { const it = item(id), g = new THREE.Group();
  if (it && it.model) { if (!it.model.every(m => hasModel('furn/' + m[0]))) return null; for (const [n, h, dx = 0, y = 0, w] of it.model) placeModel('furn/' + n, g, dx, y, 0, w ? { w } : { h }); return g; }
  if (it && it.build) BUILD[it.build](g); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }

/* ---------- applying a room's choices ---------- */
const orig = new WeakMap();
export function applyRoom(custom, cfg) {
  const { r } = custom, it = k => item(k) || {};
  // walls
  if (!orig.has(r)) orig.set(r, { wall: r.wallMat.color.getHexString(), blankets: custom.blankets.map(b => b.material), rugs: custom.rugs.map(m => m && m.material), pics: custom.pics.map(p => p.userData.plane.material), curtains: (custom.curtains || []).map(m => m.material), floor: custom.floorMesh && custom.floorMesh.material });
  const o = orig.get(r), pnt = it(cfg.paint);
  r.wallMat.color.set(pnt.color || '#' + o.wall); r.wallMat.map = pnt.pattern ? patMat(pnt.pattern, pnt.color, 1).map : null; if (r.wallMat.map) { r.wallMat.map.repeat.set(2, 1.2); r.wallMat.color.set('#ffffff'); } r.wallMat.needsUpdate = true;
  const bl = it(cfg.blanket); custom.blankets.forEach((b, i) => b.material = bl.color ? (bl.pattern ? patMat(bl.pattern, bl.color, 1) : T(bl.color)) : o.blankets[i]);
  const rg = it(cfg.rug); custom.rugs.forEach((m, i) => { if (!m) return; if (!rg.color) m.material = o.rugs[i]; else if (rg.pattern) { m.material = i === 0 ? patMat(rg.pattern, rg.color, 1.2) : patMat(rg.pattern, rg.color, 1); m.visible = i === 0; } else { m.material = T(i === 0 ? rg.color : rg.color2); m.visible = true; } if (!rg.pattern) m.visible = true; });
  custom.pics.forEach((p, i) => { const pi = it(cfg.pic[i]); p.visible = !!pi.pic; if (pi.pic) p.userData.plane.material = new THREE.MeshBasicMaterial({ map: picTex(pi.pic) }); });
  const cu = it(cfg.curtain); (custom.curtains || []).forEach((m, i) => m.material = cu.color ? (cu.pattern ? patMat(cu.pattern, cu.color, 0.6) : T(cu.color)) : o.curtains[i]);
  if (custom.floorMesh) { const pq = it(cfg.parquet); custom.floorMesh.material = pq.floor ? floorMat(pq.floor, r) : o.floor; }
  // my own books stand on the shelf
  { const sh = custom.shelf[0] && custom.shelf[0].g; if (sh) { if (sh.userData.books) sh.remove(sh.userData.books); const bg = new THREE.Group(); sh.add(bg); sh.userData.books = bg; (cfg.books || []).forEach((id, k) => { const b = item(id); if (!b) return; const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2 + (k % 3) * 0.02, 0.15), T(b.spine)); m.position.set(0.16 + k * 0.058, 0.13 + (k % 3) * 0.01, 0.13); m.castShadow = true; bg.add(m); }); } }
  // things on the floor and on the shelf
  custom.placed ||= {};
  const place = (key, parent, pos, id, ry = 0) => { const old = custom.placed[key]; if (old && old.userData.id === id) return; if (old) old.parent.remove(old); delete custom.placed[key]; if (!id || !item(id) || !(item(id).build || item(id).model)) return; const g = buildItem(id); if (!g) return; g.userData.id = id; g.position.copy(pos); g.rotation.y = ry; parent.add(g); custom.placed[key] = g; };
  custom.floor.forEach((f, i) => place('f' + i, r.g, new THREE.Vector3(f.x, 0, f.z), cfg.floor[i]));
  (custom.furn || []).forEach((f, i) => place('m' + i, r.g, new THREE.Vector3(f.x, 0, f.z), (cfg.furn || [])[i], f.ry));
  custom.shelf.forEach((s, i) => place('s' + i, s.g, new THREE.Vector3(0, 0.03, 0.13), cfg.shelf[i]));
}
export function animateRoom(custom, t) {
  if (!custom || !custom.placed) return;
  for (const g of Object.values(custom.placed)) {
    if (g.userData.spin) g.userData.spin.rotation.y = t * 0.6;
    if (g.userData.fish) g.userData.fish.forEach((f, i) => { const a = t * (0.8 + i * 0.3) + i * 2; f.position.x = Math.sin(a) * 0.25; f.position.z = Math.cos(a * 0.7) * 0.08; f.rotation.y = Math.cos(a) > 0 ? 0 : Math.PI; });
  }
}
// a small picture for the shop card
export function cardArt(it) {
  if (it.cat === 'pic') return it.pic ? `<img src="${picTex(it.pic).userData.canvas ? picTex(it.pic).userData.canvas.toDataURL() : picTex(it.pic).image.toDataURL()}" alt="">` : '<span class="ico">✖️</span>';
  if (it.cat === 'curtain' && !it.color) return '<span class="ico">↩️</span>';
  if (it.cat === 'curtain') { if (it.pattern) return `<img src="${pattern(it.pattern, it.color).userData.canvas.toDataURL()}" alt="" class="sw">`; return `<span class="sw" style="background:${it.color}"></span>`; }
  if (it.cat === 'parquet' && !it.floor) return '<span class="ico">↩️</span>';
  if (it.cat === 'book') return `<span class="ico" style="background:${it.spine};border-radius:8px;padding:4px 10px">${it.ico}</span>`;
  if (it.cat === 'paint' || it.cat === 'blanket' || it.cat === 'rug') { if (!it.color) return '<span class="ico">↩️</span>'; if (it.pattern) return `<img src="${pattern(it.pattern, it.color).userData.canvas.toDataURL()}" alt="" class="sw${it.cat === 'rug' ? ' rnd' : ''}">`; return `<span class="sw${it.cat === 'rug' ? ' rnd' : ''}" style="background:${it.color}${it.color2 ? `;box-shadow:inset 0 0 0 10px ${it.color2}` : ''}"></span>`; }
  return `<span class="ico">${it.ico || '✖️'}</span>`;
}
