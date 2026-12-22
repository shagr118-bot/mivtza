// The bigger games of the neighbourhood: each one by age (tier 0: little ones … tier 3: big ones), with a score for the family records.
// Each game gets an api: { open(title, html, bind), close(), sfx, tier, end(id, score, stars, text) }

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const alive = cv => cv && document.body.contains(cv) && document.getElementById('panel').classList.contains('on');
function fitCanvas(cv, w, h) { const r = Math.min(2, window.devicePixelRatio || 1); cv.width = w * r; cv.height = h * r; const x = cv.getContext('2d'); x.setTransform(r, 0, 0, r, 0, 0); return x; }
const pos = (cv, e, W, H) => { const b = cv.getBoundingClientRect(); return { x: (e.clientX - b.left) / b.width * W, y: (e.clientY - b.top) / b.height * H }; };
const hud = (x, W, left, right) => { x.font = 'bold 20px system-ui,sans-serif'; x.fillStyle = 'rgba(19,33,63,.75)'; x.beginPath(); x.roundRect(8, 8, W - 16, 34, 12); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'right'; x.fillText(left, W - 20, 32); x.textAlign = 'left'; x.fillText(right, 20, 32); };

/* ---------- snowball throw: hit the targets, not your friends ---------- */
export function snowball(api) {
  const t = api.tier, W = 600, H = 380, life = [2300, 1700, 1250, 950][t], size = [46, 40, 34, 28][t], T = 35;
  api.open('קליעה בכדורי שלג ❄️', `<canvas id="gcv" style="width:100%;border-radius:16px;touch-action:none;cursor:crosshair"></canvas><p style="text-align:center;margin:6px 0 0;color:#5b6b8b">לוחצים על המטרות לפני שהן נעלמות. ${t ? 'לא לפגוע בילדים עם השלט! 🙂' : ''}</p>`, b => {
    const cv = b.querySelector('#gcv'), x = fitCanvas(cv, W, H), st = { score: 0, hits: 0, combo: 0, left: T, targets: [], balls: [], pops: [], next: 0.3, last: performance.now() };
    const spawn = () => { const kid = t > 0 && Math.random() < 0.16, gold = !kid && Math.random() < 0.1; st.targets.push({ x: rnd(50, W - 50), y: rnd(90, H - 110), r: size * (gold ? 0.8 : 1), kid, gold, t: 0, life: life * (gold ? 0.7 : 1) / 1000, vx: t >= 2 && !kid ? rnd(-60, 60) * (t - 1) : 0 }); };
    cv.onpointerdown = e => { const p = pos(cv, e, W, H); st.balls.push({ x0: W / 2, y0: H + 10, x: p.x, y: p.y, t: 0 }); api.sfx.whoosh(); };
    const hit = (bx, by) => {
      for (let i = st.targets.length - 1; i >= 0; i--) { const g = st.targets[i]; if (Math.hypot(g.x - bx, g.y - by) < g.r + 8) { st.targets.splice(i, 1);
        if (g.kid) { st.score = Math.max(0, st.score - 15); st.combo = 0; st.pops.push({ x: g.x, y: g.y, s: 'אופס! −15', c: '#e05a4f', t: 0 }); api.sfx.boop(); }
        else { st.combo++; const pts = (g.gold ? 30 : 10) + Math.min(20, (st.combo - 1) * 2); st.score += pts; st.hits++; st.pops.push({ x: g.x, y: g.y, s: '+' + pts, c: g.gold ? '#f0b941' : '#2f5a9e', t: 0 }); api.sfx.pop(); }
        return; } }
      st.combo = 0; st.pops.push({ x: bx, y: by, s: '💨', c: '#7f93a8', t: 0 });
    };
    const frame = now => {
      if (!alive(cv)) return; const dt = Math.min(0.05, (now - st.last) / 1000); st.last = now; st.left -= dt; st.next -= dt;
      if (st.next <= 0) { spawn(); st.next = rnd(0.35, 0.9) * [1.3, 1, 0.8, 0.65][t]; }
      for (const g of st.targets) { g.t += dt; g.x += g.vx * dt; if (g.x < 40 || g.x > W - 40) g.vx *= -1; } st.targets = st.targets.filter(g => g.t < g.life);
      for (const b of st.balls) { b.t += dt / 0.28; if (b.t >= 1 && !b.done) { b.done = true; hit(b.x, b.y); } } st.balls = st.balls.filter(b => b.t < 1.05);
      // draw: snowy field, hills, the targets on posts
      const sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#9dc3ea'); sky.addColorStop(1, '#e9f2fb'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
      x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(120, H, 260, 120, 0, 0, Math.PI * 2); x.ellipse(480, H + 10, 280, 130, 0, 0, Math.PI * 2); x.fill();
      for (const [px, s] of [[60, 1], [540, 1.2], [300, 0.8]]) { x.fillStyle = '#2f7a52'; x.beginPath(); x.moveTo(px, 170 - 60 * s); x.lineTo(px - 30 * s, 190); x.lineTo(px + 30 * s, 190); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(px, 170 - 60 * s); x.lineTo(px - 10 * s, 150 - 20 * s); x.lineTo(px + 10 * s, 150 - 20 * s); x.fill(); }
      for (const g of st.targets) { const k = Math.min(1, g.t * 6, (g.life - g.t) * 6); x.save(); x.translate(g.x, g.y); x.scale(k, k);
        if (g.kid) { x.font = `${g.r * 1.7}px serif`; x.textAlign = 'center'; x.fillText('🧒', 0, g.r * 0.6); x.fillStyle = '#e05a4f'; x.font = 'bold 14px system-ui'; x.fillText('לא אותי!', 0, -g.r - 4); }
        else { for (const [r, c] of [[1, g.gold ? '#f0b941' : '#e05a4f'], [0.7, '#fff'], [0.4, g.gold ? '#f0b941' : '#e05a4f'], [0.15, '#fff']]) { x.fillStyle = c; x.beginPath(); x.arc(0, 0, g.r * r, 0, Math.PI * 2); x.fill(); } }
        x.restore(); }
      for (const b of st.balls) { const k = Math.min(1, b.t), bx = b.x0 + (b.x - b.x0) * k, by = b.y0 + (b.y - b.y0) * k - Math.sin(k * Math.PI) * 60; x.fillStyle = '#fff'; x.strokeStyle = '#b8c6d4'; x.beginPath(); x.arc(bx, by, 10 * (1.4 - k * 0.6), 0, Math.PI * 2); x.fill(); x.stroke(); }
      for (const p of st.pops) { p.t += dt; x.globalAlpha = Math.max(0, 1 - p.t); x.fillStyle = p.c; x.font = 'bold 22px system-ui'; x.textAlign = 'center'; x.fillText(p.s, p.x, p.y - p.t * 40); x.globalAlpha = 1; } st.pops = st.pops.filter(p => p.t < 1);
      hud(x, W, `🎯 ${st.score}${st.combo > 2 ? `  ·  רצף ×${st.combo}` : ''}`, `⏱ ${Math.ceil(Math.max(0, st.left))}`);
      if (st.left <= 0) { const g = [[60, 120, 180], [100, 200, 300], [150, 280, 420], [200, 360, 520]][t], stars = st.score >= g[2] ? 3 : st.score >= g[1] ? 2 : st.score >= g[0] ? 1 : 0; api.close(); api.end('snowball', st.score, stars, `פגעת ב־${st.hits} מטרות — ${st.score} נקודות!`); return; }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}

/* ---------- word search: find the hidden words ---------- */
const WORDS = [
  ['אבא', 'אמא', 'בית', 'חלה', 'נר', 'דג', 'עץ', 'שמש', 'ספר', 'כוס', 'יין', 'פרח'],
  ['שבת', 'תורה', 'מזוזה', 'צדקה', 'סידור', 'כיפה', 'שלג', 'גשם', 'חנוכה', 'סוכה', 'שופר', 'מצה', 'לחם', 'ספרייה'],
  ['קידוש', 'הבדלה', 'פרשה', 'משנה', 'גמרא', 'ברכה', 'תפילה', 'מצווה', 'חסד', 'אמונה', 'שמחה', 'ירושלים', 'מקדש', 'כנרת'],
  ['ויגש', 'ויחי', 'שמות', 'וארא', 'משה', 'אהרן', 'יוסף', 'יעקב', 'מצרים', 'פרעה', 'מדבר', 'ברית', 'נבואה', 'קדושה', 'התבוננות', 'ענווה'],
];
const ABC = 'אבגדהוזחטיכלמנסעפצקרשת';
export function wordSearch(api) {
  const t = api.tier, N = [6, 8, 10, 11][t], count = [4, 6, 8, 9][t];
  const dirs = [[-1, 0], [0, 1], [-1, 1], [-1, -1], [1, 0], [0, -1], [1, 1], [1, -1]].slice(0, [1, 2, 4, 8][t]); // right-to-left first
  let grid, placed;
  for (let tries = 0; tries < 40; tries++) {
    grid = Array.from({ length: N }, () => Array(N).fill('')); placed = [];
    for (const w of WORDS[t].filter(w => w.length <= N).sort(() => Math.random() - 0.5)) {
      if (placed.length >= count) break;
      for (let k = 0; k < 80; k++) { const [dx, dy] = pick(dirs), sx = Math.floor(Math.random() * N), sy = Math.floor(Math.random() * N), cells = [];
        for (let i = 0; i < w.length; i++) { const cx = sx + dx * i, cy = sy + dy * i; if (cx < 0 || cy < 0 || cx >= N || cy >= N || (grid[cy][cx] && grid[cy][cx] !== w[i])) { cells.length = 0; break; } cells.push([cx, cy]); }
        if (cells.length === w.length) { cells.forEach(([cx, cy], i) => grid[cy][cx] = w[i]); placed.push({ w, cells, found: false }); break; } }
    }
    if (placed.length >= Math.min(count, 4)) break;
  }
  for (const row of grid) for (let i = 0; i < N; i++) if (!row[i]) row[i] = pick(ABC);
  const cell = Math.min(42, Math.floor(Math.min(520, innerWidth - 70) / N));
  api.open('תפזורת — למצוא את המילים 🔎', `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><span id="wsT" style="font-weight:800;font-size:19px">⏱ 0</span><span style="color:#5b6b8b;font-size:14px">לוחצים על האות הראשונה ואז על האחרונה</span></div>
    <ul id="wsL" style="list-style:none;padding:0;margin:0 0 8px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;font-size:18px;font-weight:800">${placed.map((p, i) => `<li data-i="${i}" style="background:#eef4ff;border-radius:10px;padding:2px 10px">${p.w}</li>`).join('')}</ul>
    <div id="ws" style="display:grid;grid-template-columns:repeat(${N},${cell}px);gap:3px;direction:ltr;touch-action:none;user-select:none;justify-content:center">${grid.map((row, y) => row.map((c, x2) => `<div class="wsc" data-x="${x2}" data-y="${y}" style="width:${cell}px;height:${cell}px;font-size:${cell * 0.55}px">${c}</div>`).join('')).join('')}</div>`, b => {
    const st = { a: null, t0: performance.now(), found: 0 }, el = (x2, y) => b.querySelector(`.wsc[data-x="${x2}"][data-y="${y}"]`);
    const timer = setInterval(() => { if (!b.isConnected || !document.getElementById('panel').classList.contains('on')) return clearInterval(timer); b.querySelector('#wsT').textContent = `⏱ ${Math.floor((performance.now() - st.t0) / 1000)}`; }, 500);
    b.querySelectorAll('.wsc').forEach(c => c.onclick = () => {
      const x2 = +c.dataset.x, y = +c.dataset.y; api.sfx.pop();
      if (!st.a) { st.a = [x2, y]; c.classList.add('sel'); return; }
      const [ax, ay] = st.a; el(ax, ay).classList.remove('sel'); st.a = null;
      const hitW = placed.find(p => !p.found && ((p.cells[0][0] === ax && p.cells[0][1] === ay && p.cells.at(-1)[0] === x2 && p.cells.at(-1)[1] === y) || (p.cells.at(-1)[0] === ax && p.cells.at(-1)[1] === ay && p.cells[0][0] === x2 && p.cells[0][1] === y)));
      if (!hitW) { if (ax !== x2 || ay !== y) { st.a = [x2, y]; c.classList.add('sel'); } return; }
      hitW.found = true; st.found++; api.sfx.star(); hitW.cells.forEach(([cx, cy]) => el(cx, cy).classList.add('ok')); b.querySelector(`#wsL [data-i="${placed.indexOf(hitW)}"]`).classList.add('done');
      if (st.found === placed.length) { clearInterval(timer); const sec = Math.round((performance.now() - st.t0) / 1000), par = [60, 100, 160, 220][t], score = placed.length * 20 + Math.max(0, par * 2 - sec) * 2, stars = sec <= par * 0.7 ? 3 : sec <= par * 1.2 ? 2 : 1; setTimeout(() => { api.close(); api.end('words', score, stars, `מצאת ${placed.length} מילים ב־${sec} שניות — ${score} נקודות!`); }, 700); }
    });
  });
}

/* ---------- the cashier: give the right change ---------- */
const GOODS = [['🍞', 'לחם', 6], ['🥛', 'חלב', 7], ['🍎', 'תפוחים', 9], ['🧀', 'גבינה', 12], ['🍯', 'דבש', 18], ['🕯️', 'נרות', 8], ['🍪', 'עוגיות', 11], ['🧃', 'מיץ', 5], ['🍫', 'שוקולד', 4], ['🥚', 'ביצים', 14], ['🍝', 'פסטה', 6], ['🍷', 'מיץ ענבים', 16]];
export function cashier(api) {
  const t = api.tier, T = [75, 70, 70, 75][t], coins = t === 0 ? [1, 2, 5] : t === 3 ? [0.5, 1, 2, 5, 10, 20, 50] : [1, 2, 5, 10, 20];
  const nis = v => (Math.round(v * 10) / 10).toString().replace('.5', '.50');
  api.open('הקופאי בסופר 🧮', `<div id="cs" style="text-align:center"></div>`, b => {
    const st = { score: 0, served: 0, left: T, t0: performance.now(), giving: 0 }, box = b.querySelector('#cs');
    const newCustomer = () => {
      const n = [1, 1 + (st.served > 3 ? 1 : 0), 2, 3][t], items = Array.from({ length: n }, () => pick(t <= 1 ? GOODS.filter(g => g[2] <= 9) : GOODS)), half = t === 3 && Math.random() < 0.5;
      let total = items.reduce((a, i) => a + i[2], 0) + (half ? 0.5 : 0);
      if (t === 0) total = Math.min(total, 10);
      const paid = t === 0 ? total : [10, 20, 50, 100].find(v => v > total) || 100;
      st.c = { items, total, paid, change: Math.round((paid - total) * 10) / 10 }; st.giving = 0; st.given = []; draw();
    };
    const draw = () => {
      const c = st.c, ask = t === 0 ? `צריך לשלם ${nis(c.total)} ₪ — ${'בחר'} מטבעות בדיוק בסכום` : `הלקוח שילם ${c.paid} ₪. כמה עודף?`;
      box.innerHTML = `<div style="display:flex;justify-content:space-between;font-weight:800;font-size:19px"><span>⏱ <b id="csT">${Math.ceil(st.left)}</b></span><span>🧾 לקוחות: ${st.served} · ${st.score} נק׳</span></div>
        <div style="font-size:46px;margin:6px 0">🧑‍🦱 ${c.items.map(i => i[0]).join(' ')}</div>
        <div style="font-size:18px;font-weight:700">${c.items.map(i => `${i[1]} ${i[2]}₪`).join(' + ')}${c.total % 1 ? ' + שקית 0.50₪' : ''} = <b style="font-size:24px;color:#2f5a9e">${nis(c.total)} ₪</b></div>
        <div style="margin:6px 0;font-size:19px">${ask}</div>
        <div style="font-size:30px;min-height:46px;background:#f4f1e8;border-radius:12px;padding:4px" id="csG">${st.given.map(v => `<span class="coin">${nis(v)}</span>`).join('') || '<span style="color:#aaa;font-size:18px">כאן שמים את הכסף</span>'}</div>
        <div style="font-weight:800;margin:4px 0">${t === 0 ? 'שמת' : 'נתת'}: ${nis(st.giving)} ₪</div>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">${coins.map(v => `<button class="coinb" data-v="${v}">${nis(v)}</button>`).join('')}</div>
        <div style="margin-top:10px;display:flex;gap:10px;justify-content:center"><button class="btn" id="csUndo">↩️ להחזיר</button><button class="btn" id="csOk" style="background:#9be3a8">✔️ ${t === 0 ? 'לשלם' : 'לתת עודף'}</button></div>`;
      box.querySelectorAll('.coinb').forEach(q => q.onclick = () => { const v = +q.dataset.v; st.given.push(v); st.giving = Math.round((st.giving + v) * 10) / 10; api.sfx.coin(); draw(); });
      box.querySelector('#csUndo').onclick = () => { const v = st.given.pop(); if (v) st.giving = Math.round((st.giving - v) * 10) / 10; draw(); };
      box.querySelector('#csOk').onclick = () => {
        const want = t === 0 ? c.total : c.change;
        if (Math.abs(st.giving - want) < 0.01) { st.served++; const fast = Math.max(0, 10 - Math.round((performance.now() - (st.cT || st.t0)) / 1000)); st.score += 10 + fast + (st.given.length <= minCoins(want) ? 5 : 0); st.cT = performance.now(); api.sfx.star(); flash('#9be3a8', st.given.length <= minCoins(want) ? 'מדויק ובמעט מטבעות! ⭐' : 'נכון! תודה רבה 😊'); newCustomer(); }
        else { api.sfx.boop(); st.score = Math.max(0, st.score - 3); flash('#ffb4ac', st.giving > want ? 'יותר מדי…' : 'חסר עוד…'); }
      };
    };
    const minCoins = v => { let n = 0; for (const c of coins.slice().sort((a, b) => b - a)) while (v >= c - 0.001) { v = Math.round((v - c) * 10) / 10; n++; } return n; };
    const flash = (col, txt) => { const f = document.createElement('div'); f.textContent = txt; f.style.cssText = `position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);background:${col};padding:10px 18px;border-radius:14px;font-weight:800;font-size:22px;pointer-events:none;transition:opacity .8s`; box.style.position = 'relative'; box.append(f); setTimeout(() => f.style.opacity = 0, 500); setTimeout(() => f.remove(), 1300); };
    newCustomer();
    const timer = setInterval(() => {
      if (!box.isConnected || !document.getElementById('panel').classList.contains('on')) return clearInterval(timer);
      st.left -= 0.25; const e = box.querySelector('#csT'); if (e) e.textContent = Math.ceil(st.left);
      if (st.left <= 0) { clearInterval(timer); const g = [[30, 60, 90], [40, 80, 120], [40, 75, 110], [40, 75, 110]][t], stars = st.score >= g[2] ? 3 : st.score >= g[1] ? 2 : st.score >= g[0] ? 1 : 0; api.close(); api.end('cashier', st.score, stars, `שירתת ${st.served} לקוחות — ${st.score} נקודות!`); }
    }, 250);
  });
}

/* ---------- baking challah: remember the order of the ingredients ---------- */
const ING = [['🌾', 'קמח', '#f3e2b8'], ['💧', 'מים', '#bfe3ff'], ['🍬', 'סוכר', '#ffd6e6'], ['🫒', 'שמן', '#d6e8a8'], ['🥚', 'ביצה', '#fff4cf'], ['🧂', 'מלח', '#e5ebf3'], ['🟤', 'שמרים', '#e8cfb0'], ['✨', 'שומשום', '#f6e7c8']];
export function challah(api) {
  const t = api.tier, n = [3, 5, 6, 8][t], speed = [1100, 750, 600, 480][t], ings = ING.slice(0, n);
  api.open('אופים חלות לשבת 🍞', `<div style="text-align:center"><div id="chM" style="font-size:20px;font-weight:800;min-height:30px">מסתכלים טוב…</div><div style="font-size:64px;margin:4px" id="chB">🥣</div>
    <div id="chG" style="display:grid;grid-template-columns:repeat(${n > 6 ? 4 : n > 4 ? 3 : 2},1fr);gap:10px;max-width:420px;margin:0 auto">${ings.map((g, i) => `<button class="ing" data-i="${i}" style="background:${g[2]}"><span>${g[0]}</span><small>${g[1]}</small></button>`).join('')}</div>
    <div style="margin-top:8px;font-weight:700;color:#5b6b8b">שלב <b id="chL">1</b></div></div>`, b => {
    const seq = [], st = { i: 0, lock: true, level: 0 }, btns = [...b.querySelectorAll('.ing')], msg = b.querySelector('#chM');
    const lit = (k, on) => btns[k].classList.toggle('lit', on);
    const play = () => { st.lock = true; st.i = 0; msg.textContent = 'מסתכלים טוב…'; b.querySelector('#chL').textContent = seq.length;
      seq.forEach((k, j) => { setTimeout(() => { if (!b.isConnected) return; lit(k, true); api.sfx.pop(); }, 500 + j * speed); setTimeout(() => lit(k, false), 500 + j * speed + speed * 0.6); });
      setTimeout(() => { st.lock = false; msg.textContent = 'עכשיו אתם — באותו סדר!'; }, 500 + seq.length * speed); };
    const grow = () => { seq.push(Math.floor(Math.random() * n)); play(); };
    btns.forEach(btn => btn.onclick = () => {
      if (st.lock) return; const k = +btn.dataset.i; lit(k, true); setTimeout(() => lit(k, false), 180);
      if (k !== seq[st.i]) { st.lock = true; api.sfx.boop(); const score = seq.length - 1, g = [[2, 3, 5], [4, 6, 8], [5, 7, 10], [6, 9, 12]][t], stars = score >= g[2] ? 3 : score >= g[1] ? 2 : score >= g[0] ? 1 : 0; msg.textContent = 'אוי, התבלבלנו…'; setTimeout(() => { api.close(); api.end('challah', score, stars, score ? `זכרת ${score} מצרכים ברצף — החלה ${stars >= 2 ? 'יצאה מושלמת! 🍞✨' : 'יצאה טעימה! 🍞'}` : 'ננסה שוב — הפעם לאט 🙂'); }, 900); return; }
      api.sfx.coin(); st.i++; if (st.i === seq.length) { st.lock = true; msg.textContent = 'נכון! 👏'; b.querySelector('#chB').textContent = ['🥣', '🫓', '🥖', '🍞'][Math.min(3, Math.floor(seq.length / 3))]; setTimeout(grow, 700); }
    });
    grow();
  });
}

/* ---------- sled run down the hill: dodge the trees, collect stars ---------- */
export function sled(api) {
  const t = api.tier, W = 420, H = 460, lives0 = [5, 3, 3, 3][t];
  api.open('מזחלות במורד הגבעה 🛷', `<canvas id="gcv" style="width:min(100%,420px);display:block;margin:0 auto;border-radius:16px;touch-action:none"></canvas><p style="text-align:center;margin:6px 0 0;color:#5b6b8b">חיצים ⬅️➡️ או לוחצים על צד המסך</p>`, b => {
    const cv = b.querySelector('#gcv'), x = fitCanvas(cv, W, H), st = { x: W / 2, v: [140, 170, 200, 230][t], d: 0, lives: lives0, stars: 0, obs: [], next: 0, hurt: 0, dir: 0, last: performance.now() };
    const key = e => { if (!alive(cv)) return document.removeEventListener('keydown', key), document.removeEventListener('keyup', keyU); if (e.key === 'ArrowLeft') st.dir = -1; if (e.key === 'ArrowRight') st.dir = 1; }, keyU = e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') st.dir = 0; };
    document.addEventListener('keydown', key); document.addEventListener('keyup', keyU);
    cv.onpointerdown = e => { st.dir = pos(cv, e, W, H).x < W / 2 ? -1 : 1; }; cv.onpointerup = cv.onpointerleave = () => { st.dir = 0; };
    const frame = now => {
      if (!alive(cv)) { document.removeEventListener('keydown', key); document.removeEventListener('keyup', keyU); return; }
      const dt = Math.min(0.05, (now - st.last) / 1000); st.last = now; st.v += dt * [4, 6, 8, 10][t]; st.d += st.v * dt; st.next -= st.v * dt; st.hurt -= dt;
      st.x = Math.max(30, Math.min(W - 30, st.x + st.dir * 260 * dt));
      if (st.next <= 0) { st.next = rnd(70, 150) * [1.4, 1.1, 0.95, 0.85][t]; const star = Math.random() < 0.3; st.obs.push({ x: rnd(30, W - 30), y: -30, star, r: star ? 14 : rnd(18, 26) }); if (t >= 2 && Math.random() < 0.3) st.obs.push({ x: rnd(30, W - 30), y: -80, star: false, r: 20 }); }
      for (const o of st.obs) o.y += st.v * dt;
      for (let i = st.obs.length - 1; i >= 0; i--) { const o = st.obs[i]; if (Math.hypot(o.x - st.x, o.y - (H - 70)) < o.r + 16) { st.obs.splice(i, 1); if (o.star) { st.stars++; api.sfx.coin(); } else if (st.hurt <= 0) { st.lives--; st.hurt = 1; api.sfx.boop(); } } }
      st.obs = st.obs.filter(o => o.y < H + 40);
      x.fillStyle = '#f4f8ff'; x.fillRect(0, 0, W, H); x.strokeStyle = '#dde8f6'; x.lineWidth = 2; for (let k = 0; k < 8; k++) { const yy = (k * 70 + st.d * 0.9) % (H + 70) - 35; x.beginPath(); x.moveTo(0, yy); x.quadraticCurveTo(W / 2, yy + 30, W, yy); x.stroke(); }
      for (const o of st.obs) { if (o.star) { x.font = '28px serif'; x.textAlign = 'center'; x.fillText('⭐', o.x, o.y + 10); } else { x.fillStyle = '#6b4630'; x.fillRect(o.x - 4, o.y + o.r * 0.6, 8, 12); x.fillStyle = '#2f7a52'; x.beginPath(); x.moveTo(o.x, o.y - o.r * 1.3); x.lineTo(o.x - o.r, o.y + o.r * 0.7); x.lineTo(o.x + o.r, o.y + o.r * 0.7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(o.x, o.y - o.r * 1.3); x.lineTo(o.x - o.r * 0.4, o.y - o.r * 0.5); x.lineTo(o.x + o.r * 0.4, o.y - o.r * 0.5); x.fill(); } }
      if (st.hurt <= 0 || Math.floor(now / 100) % 2) { x.save(); x.translate(st.x, H - 70); x.rotate(st.dir * 0.2); x.fillStyle = '#e05a4f'; x.beginPath(); x.roundRect(-18, -8, 36, 22, 6); x.fill(); x.fillStyle = '#8a5a3c'; x.fillRect(-20, 14, 40, 4); x.font = '30px serif'; x.textAlign = 'center'; x.fillText(api.girl ? '👧' : '👦', 0, -6); x.restore(); }
      hud(x, W, `⭐ ${st.stars}   ${'❤️'.repeat(Math.max(0, st.lives))}`, `${Math.floor(st.d / 10)} מ׳`);
      if (st.lives <= 0) { const score = Math.floor(st.d / 10) + st.stars * 10, g = [[80, 160, 260], [120, 240, 380], [160, 320, 500], [200, 400, 650]][t], stars = score >= g[2] ? 3 : score >= g[1] ? 2 : score >= g[0] ? 1 : 0; api.close(); api.end('sled', score, stars, `גלשת ${Math.floor(st.d / 10)} מטר ואספת ${st.stars} כוכבים — ${score} נקודות!`); return; }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}

/* ================= games for the little ones: pictures and voice only — nothing to read, no sums, no clock ================= */
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const PICS = ['🍎', '🍌', '🍇', '🍓', '🍊', '🍐', '🥕', '🍞', '🚗', '🚌', '🚂', '✈️', '⚽', '🎈', '🧸', '☂️', '⭐', '🌙', '🌳', '🌷', '🦋', '🐟', '🐑', '🐤', '🐢', '🏠', '🔑', '🎩', '🥁', '⛄'];
// a run of picture questions. make(i) → { say, html, opts: [html…], right, after }
function rounds(api, id, title, n, make, praise) {
  api.open(title, '<div id="lgq" class="lgq"></div>', b => {
    const box = b.querySelector('#lgq'); let i = 0, first = 0;
    const live = () => box.isConnected && document.getElementById('panel').classList.contains('on');
    const next = () => {
      if (!live()) return; const q = make(i); let clean = true, done = false;
      const bar = `<div class="lgd">${Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'ok' : k === i ? 'now' : ''}"></i>`).join('')}</div>`;
      const ask = () => {
        if (!live()) return;
        box.innerHTML = `${bar}<div class="lgh">${q.html}</div><button class="lgs" title="לשמוע שוב">🔊</button><div class="lgo">${q.opts.map((o, k) => `<button data-k="${k}">${o}</button>`).join('')}</div>`;
        box.querySelector('.lgs').onclick = () => api.speak(q.say); api.speak(q.say);
        box.querySelectorAll('.lgo button').forEach(btn => btn.onclick = () => {
          if (done || btn.classList.contains('no')) return;
          if (+btn.dataset.k === q.right) { done = true; btn.classList.add('yes'); if (clean) first++; api.sfx.star(); if (q.after) q.after(box); api.speak(pick(['יופי!', 'נכון מאוד!', 'כל הכבוד!'])); i++; setTimeout(() => { if (!live()) return; if (i < n) next(); else { api.close(); const s = first >= n - 1 ? 3 : first >= n * 0.6 ? 2 : 1; api.end(id, first * 10 + n * 2, s, praise(first, n)); } }, 1300); }
          else { clean = false; btn.classList.add('no'); api.sfx.boop(); api.speak('כמעט, ננסה עוד פעם'); }
        });
      };
      if (q.before) { box.innerHTML = `${bar}<div class="lgh">${q.before}</div>`; api.speak(q.sayBefore); setTimeout(ask, q.wait); } else ask();
    };
    next();
  });
}
const wellDone = (f, n) => f === n ? 'הכול נכון! איזה יופי!' : 'שיחקנו ממש יפה!';
export function shadows(api) { // which shadow belongs to the picture?
  rounds(api, 'shadows', 'של מי הצל? 🌗', 7, i => { const c = shuf(PICS.filter(p => p !== '⭐')).slice(0, [2, 3, 3, 3, 4, 4, 4][i]), r = Math.floor(Math.random() * c.length); return { say: 'איזה צל מתאים לתמונה?', html: `<span class="lgbig">${c[r]}</span>`, opts: c.map(p => `<span class="shade">${p}</span>`), right: r, after: b => b.querySelectorAll('.shade').forEach(s => s.classList.remove('shade')) }; }, wellDone);
}
export function missing(api) { // look well: one of them hides
  const more = api.tier * 2;
  rounds(api, 'missing', 'מה נעלם? 🙈', 6, i => { const k = Math.min(8, [3, 3, 4, 4, 5, 5][i] + more), all = shuf(PICS), show = all.slice(0, k), r = Math.floor(Math.random() * k), opts = shuf([show[r], ...all.slice(k, k + 2 + (api.tier ? 1 : 0))]), row = q => `<div class="lgr">${show.map((p, j) => `<span>${q && j === r ? '❓' : p}</span>`).join('')}</div>`; return { sayBefore: 'תסתכלו טוב טוב, משהו עומד להיעלם', before: row(false), wait: 2600 + k * 500, say: 'מה נעלם?', html: row(true), opts: opts.map(p => `<span>${p}</span>`), right: opts.indexOf(show[r]) }; }, wellDone);
}
const GROUPS = [['פירות', '🍎🍌🍇🍓🍊🍐'], ['דברים שנוסעים', '🚗🚌🚂🚕🚜🚒'], ['חיות', '🐑🐤🐢🐟🐄🐴'], ['בגדים', '👕🧦🧤🧣🧥👟'], ['דברים בשמיים', '☀️🌙☁️🌈⭐'], ['כלי נגינה', '🥁🎺🎻🎹🎸'], ['כלים של המטבח', '🥄🍽️🍳🥣🔪'.replace('🔪', '🫖')]].map(([n, s]) => [n, [...new Intl.Segmenter('he', { granularity: 'grapheme' }).segment(s)].map(x => x.segment)]);
export function odd(api) { // three belong together, one does not
  let last = null;
  rounds(api, 'odd', 'מי לא שייך? 🤔', 7, () => { const [a, c] = shuf(GROUPS.filter(g => g !== last)).slice(0, 2); last = a; const o = shuf(c[1])[0], opts = shuf([...shuf(a[1]).slice(0, 3), o]); return { say: 'מי לא שייך לכולם?', html: '<span class="lgt">מי לא שייך?</span>', opts: opts.map(p => `<span>${p}</span>`), right: opts.indexOf(o), after: () => setTimeout(() => api.speak(`נכון! כל השאר הם ${a[0]}`), 100) }; }, wellDone);
}
export function pattern(api) { // what comes next in the row?
  const kinds = [[[0, 1], [0, 1], [0, 0, 1], [0, 1, 1], [0, 1, 2], [0, 1, 2], [0, 0, 1, 1]], [[0, 0, 1], [0, 1, 2], [0, 1, 1, 2], [0, 0, 1, 2], [0, 1, 0, 2], [0, 1, 2, 1], [0, 1, 2, 3]]][Math.min(1, api.tier)], sets = ['🔴🔵🟡🟢', '🟦🟨🟥🟩', '🍎🍌🍇🍊', '⭐🌙☁️🌈', '🚗🚌🚂🚜', '🌷🦋🌳🐤'].map(s => [...new Intl.Segmenter('he', { granularity: 'grapheme' }).segment(s)].map(x => x.segment));
  rounds(api, 'pattern', 'מה בא עכשיו? 🚂', 7, i => { const p = kinds[i], s = shuf(pick(sets)), len = Math.max(5, p.length * 2) + Math.floor(Math.random() * 2), seq = Array.from({ length: len }, (_, k) => s[p[k % p.length]]), ans = s[p[len % p.length]], opts = shuf([ans, ...shuf(s.filter(q => q !== ans)).slice(0, api.tier ? 3 : 2)]); return { say: 'מה בא עכשיו בשורה?', html: `<div class="lgr sm">${seq.map(q => `<span>${q}</span>`).join('')}<span class="hole">❓</span></div>`, opts: opts.map(q => `<span>${q}</span>`), right: opts.indexOf(ans), after: b => { const h = b.querySelector('.hole'); h.textContent = ans; h.classList.add('pop'); } }; }, wellDone);
}
// a little shopkeeper: hear and see what the customer wants, and put it in the bag
const SHELF = [['🍎', 'תפוח'], ['🍞', 'לחם'], ['🥛', 'חלב'], ['🧀', 'גבינה'], ['🍌', 'בננה'], ['🥚', 'ביצה'], ['🍯', 'דבש'], ['🥕', 'גזר'], ['🍪', 'עוגייה'], ['🍇', 'ענבים'], ['🍅', 'עגבנייה'], ['🧃', 'מיץ']];
export function grocer(api) {
  api.open('המוכר הקטן 🛍️', '<div id="lgq" class="lgq"></div>', b => {
    const box = b.querySelector('#lgq'), sizes = [1, 1, 2, 2, 3, 3], n = sizes.length, faces = shuf(['🧔', '👵', '👴', '🧕', '👦', '👧']); let i = 0, miss = 0;
    const live = () => box.isConnected && document.getElementById('panel').classList.contains('on');
    const next = () => { if (!live()) return; const shelf = shuf(SHELF).slice(0, 4 + Math.min(4, i)), want = shuf(shelf).slice(0, sizes[i]), got = new Set(), line = `שלום! אני רוצה ${want.map(w => w[1]).join(', ו').replace(/, ו([^,]*)$/, ' ו$1').replace(/, ו/g, ', ')}, בבקשה`;
      box.innerHTML = `<div class="lgd">${sizes.map((_, k) => `<i class="${k < i ? 'ok' : k === i ? 'now' : ''}"></i>`).join('')}</div><div class="lgc"><span class="lgbig">${faces[i]}</span><div class="lgbub">${want.map(w => `<span data-w="${w[0]}">${w[0]}</span>`).join('')}</div></div><button class="lgs">🔊</button><div class="lgo">${shelf.map(w => `<button data-g="${w[0]}"><span>${w[0]}</span></button>`).join('')}</div><div class="lgbag">🛍️<span></span></div>`;
      box.querySelector('.lgs').onclick = () => api.speak(line); api.speak(line);
      box.querySelectorAll('.lgo button').forEach(btn => btn.onclick = () => { const g = btn.dataset.g; if (got.has(g) || got.size === want.length) return;
        if (want.some(w => w[0] === g)) { got.add(g); btn.classList.add('yes'); api.sfx.pop(); box.querySelector(`[data-w="${g}"]`).classList.add('in'); box.querySelector('.lgbag span').textContent += g; if (got.size === want.length) { api.sfx.star(); api.speak('תודה רבה! איזה מוכר חרוץ'.replace('מוכר חרוץ', api.girl ? 'מוכרת חרוצה' : 'מוכר חרוץ')); i++; setTimeout(() => { if (!live()) return; if (i < n) next(); else { api.close(); api.end('grocer', Math.max(20, 80 - miss * 5), miss <= 1 ? 3 : miss <= 4 ? 2 : 1, 'כל הלקוחות יצאו שמחים!'); } }, 1700); } }
        else { miss++; api.sfx.boop(); btn.classList.add('shake'); setTimeout(() => btn.classList.remove('shake'), 500); api.speak('לא את זה. ' + line.replace('שלום! ', '')); } }); };
    next();
  });
}
// a picture quiz for the little class
const PICQ = [['מה מדליקים לכבוד שבת?', '🕯️', '🎈', '🚗'], ['על מה עושים המוציא בשבת?', '🍞', '🍎', '🧃'], ['מה שמים על הראש של ילד?', 'kippa', '🧦', '🧤'], ['מה תוקעים בראש השנה?', '📯', '🥁', '🎺'], ['איפה גרים בחג הסוכות?', '🛖', '🚌', '⛺'], ['מה טובלים בדבש בראש השנה?', '🍎', '🥕', '🧀'], ['מאיפה מתפללים?', '📖', '📱', '⚽'], ['מי נכנסו לתיבה של נח?', '🐘', '🚗', '🎩'], ['מה הופיע בשמיים אחרי המבול?', '🌈', '✈️', '🎈'], ['מה מדליקים בחנוכה?', '🕎', '🔦', '🚦'], ['מה עושים כשקמים בבוקר ונוטלים ידיים?', '💧', '🍫', '🎨'], ['מה נותנים לצדקה?', '🪙', '🍂', '🧦'], ['מה אוכלים בליל הסדר?', '🫓', '🥐', '🍕'], ['מה שומרים ביום שבת וקוראים בו בבית הכנסת?', '📜', '📺', '📰']]
  .filter(q => q[1] !== 'kippa' && !/ונוטלים|וקוראים/.test(q[0])).concat([['במה נוטלים ידיים?', '💧', '🍫', '🎨'], ['ממה קוראים את התורה בבית הכנסת?', '📜', '📺', '📰']]);
export function picQuiz(api, done) { const qs = shuf(PICQ).slice(0, 5); rounds({ ...api, end: (id, score, s) => done(s, Math.round((score - 10) / 10)) }, 'pq', 'חידון תמונות 🌟', 5, i => { const q = qs[i], opts = shuf(q.slice(1)); return { say: q[0], html: `<span class="lgt">${q[0]}</span>`, opts: opts.map(o => `<span>${o}</span>`), right: opts.indexOf(q[1]) }; }, wellDone); }
