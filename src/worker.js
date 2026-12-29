// The family site on Cloudflare: the pages come from /public, and this Worker answers /api/*.
// Everything is kept in one D1 database (table kv), with the same keys the Netlify version used:
//   m/<kid>/<day>/<item>  mivtza marks     config  mivtza settings
//   p/<id>                game players     v1/<voice>/<hash>  narration audio
//   f/<family>            families of the cousins     s/<player>  when each child last played
// The cousins come in with an invitation key made from FAMILY_KEY: it opens the game (and the voice), never the mivtza app.
// Secrets live only in the Worker's settings: FAMILY_KEY and ELEVENLABS_KEY.

const json = (o, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const audio = (buf) => new Response(buf, { headers: { "content-type": "audio/mpeg", "cache-control": "private, max-age=31536000, immutable" } });

let ready = null;
function store(env) {
  const db = env.DB;
  if (!ready) ready = db.exec("CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v BLOB, t INTEGER)").catch((e) => { ready = null; throw e; });
  const st = {
    async get(k, type) {
      await ready;
      const r = await db.prepare("SELECT v FROM kv WHERE k = ?").bind(k).first();
      if (!r) return null;
      if (type === "json") return JSON.parse(typeof r.v === "string" ? r.v : new TextDecoder().decode(new Uint8Array(r.v)));
      if (type === "arrayBuffer") return new Uint8Array(r.v).buffer;
      return r.v;
    },
    async set(k, v) {
      await ready;
      const val = v instanceof ArrayBuffer ? v : typeof v === "string" ? v : JSON.stringify(v);
      await db.prepare("INSERT INTO kv (k, v, t) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, t = excluded.t").bind(k, val, Date.now()).run();
    },
    async del(k) { await ready; await db.prepare("DELETE FROM kv WHERE k = ?").bind(k).run(); },
    async keys(prefix) {
      await ready;
      const { results } = await db.prepare("SELECT k FROM kv WHERE k >= ? AND k < ? ORDER BY k").bind(prefix, prefix + "\uffff").all();
      return results.map((r) => r.k);
    },
    async values(prefix) {
      await ready;
      const { results } = await db.prepare("SELECT v FROM kv WHERE k >= ? AND k < ?").bind(prefix, prefix + "\uffff").all();
      return results.map((r) => { try { return JSON.parse(r.v); } catch { return null; } }).filter(Boolean);
    },
  };
  return st;
}

// ---------- /api/data: the mivtza app ----------
const KID = /^k[1-4]$/, DAY = /^\d{4}-\d{2}-\d{2}$/, ITEM = /^(prep|shema|wash|basin)$/;
const okItem = (kid, day, item) => KID.test(kid) && DAY.test(day) && ITEM.test(item);

async function data(req, st) {
  if (req.method === "GET") return json({ marks: await st.keys("m/"), config: await st.get("config", "json") });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== "object") return json({ error: "bad request" }, 400);
  if (b.op === "mark") {
    if (!okItem(b.kid, b.day, b.item)) return json({ error: "bad mark" }, 400);
    const k = `m/${b.kid}/${b.day}/${b.item}`;
    if (b.on) await st.set(k, String(Date.now())); else await st.del(k);
    return json({ ok: true });
  }
  if (b.op === "config") {
    const s = JSON.stringify(b.config || null);
    if (!b.config || typeof b.config !== "object" || s.length > 20000) return json({ error: "bad config" }, 400);
    await st.set("config", s);
    return json({ ok: true });
  }
  if (b.op === "import") {
    if (!Array.isArray(b.items) || b.items.length > 20000) return json({ error: "bad import" }, 400);
    const want = new Set(b.items.filter((x) => Array.isArray(x) && okItem(x[0], x[1], x[2])).map((x) => `m/${x[0]}/${x[1]}/${x[2]}`));
    const have = await st.keys("m/");
    for (const k of have) if (!want.has(k)) await st.del(k);
    const hs = new Set(have);
    for (const k of want) if (!hs.has(k)) await st.set(k, String(Date.now()));
    return json({ ok: true, count: want.size });
  }
  return json({ error: "unknown op" }, 400);
}

// ---------- /api/game: the game's players, ours and the cousins' ----------
const ID = /^[a-z0-9]{6,24}$/, HOME = "home";
const clean = (t, n) => String(t || "").replace(/[<>&"`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
const nums = (o) => Object.fromEntries(Object.entries(o && typeof o === "object" ? o : {}).filter(([k, v]) => /^[a-z]{2,12}$/.test(k) && Number.isFinite(v)).slice(0, 60));
const famOf = (p) => p.fam || HOME;
async function everyone(st, who) {
  const players = await st.values("p/"), seen = {}, fams = {};
  players.sort((a, b) => (a.created || 0) - (b.created || 0));
  for (const x of await st.values("s/")) seen[x.id] = x.t;
  for (const f of await st.values("f/")) fams[f.id] = { name: f.name, place: f.place };
  return json({ players, seen, fams, me: who.fam, now: Date.now() });
}
async function game(req, st, who) {
  if (req.method === "GET") return everyone(st, who);
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== "object") return json({ error: "bad request" }, 400);
  if (b.op === "fam") { // the family's name and city, as the others see them
    const name = clean(b.name, 24), place = clean(b.place, 24);
    if (!name) return json({ error: "no name" }, 400);
    if (!(await st.get(`f/${who.fam}`)) && (await st.keys("f/")).length >= 60) return json({ error: "full" }, 409);
    await st.set(`f/${who.fam}`, JSON.stringify({ id: who.fam, name, place }));
    return everyone(st, who);
  }
  const id = b.op === "save" ? b.player && b.player.id : b.id;
  if (!ID.test(id || "")) return json({ error: "bad id" }, 400);
  const had = await st.get(`p/${id}`, "json"), mine = !had || famOf(had) === who.fam;
  if (b.op === "ping") { if (had && mine) await st.set(`s/${id}`, JSON.stringify({ id, t: Date.now() })); return everyone(st, who); }
  if (b.op === "save") {
    const p = b.player;
    if (!mine) return json({ error: "not yours" }, 403);
    if (who.fam !== HOME) {
      if (!(await st.get(`f/${who.fam}`))) return json({ error: "no family" }, 403);
      if (!had && (await st.values("p/")).filter((q) => famOf(q) === who.fam).length >= 15) return json({ error: "full" }, 409);
      p.name = clean(p.name, 20) || "?"; p.kind = p.kind === "girl" ? "girl" : "boy"; p.age = Math.min(99, Math.max(1, p.age | 0)); p.stars = Math.max(0, p.stars | 0); p.best = nums(p.best); p.fam = who.fam;
    } else delete p.fam;
    if (JSON.stringify(p).length > 20000) return json({ error: "bad player" }, 400);
    await st.set(`p/${id}`, JSON.stringify(p));
    return json({ ok: true });
  }
  if (b.op === "delete") {
    if (!mine && who.fam !== HOME) return json({ error: "not yours" }, 403);
    await st.del(`p/${id}`); await st.del(`s/${id}`);
    return json({ ok: true });
  }
  return json({ error: "unknown op" }, 400);
}

// ---------- /api/tts: natural narration (ElevenLabs), each line made once and kept ----------
const VOICES = { f: "EXAVITQu4vr4xnSDxMaL", cf: "pFZP5JQG7iQjIQuC4Bku", m: "JBFqnCBsd6RMkjVDRZzb", cm: "TX3LPaxmHKxFdv7VOQHJ" };
const MODEL = "eleven_v3";
async function hash(s) { const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join(""); }

const cleanKey = (env) => String(env.ELEVENLABS_KEY || "").replace(/^["'\s]+|["'\s]+$/g, "");
const eleven = (api, voice, text) => fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_64`, {
  method: "POST",
  headers: { "xi-api-key": api, "content-type": "application/json", accept: "audio/mpeg" },
  body: JSON.stringify({ text, model_id: MODEL, voice_settings: { stability: 0.5 } }),
});
const why = async (r) => { const t = await r.text().catch(() => ""); try { const d = JSON.parse(t).detail; return [d && d.status, d && d.code, d && d.message].filter(Boolean).join(" | ").replace(/sk_\w+/g, "***").slice(0, 260) || "unknown"; } catch { return "unreadable"; } };

// /api/voice-check: open to all, says only whether the voice service answers and why not. Really asks at most once in 5 minutes.
async function voiceCheck(st, env) {
  const last = await st.get("voicecheck2", "json").catch(() => null);
  if (last && Date.now() - last.at < 300000) return json(last);
  const api = cleanKey(env), o = { at: Date.now(), key: !!api, looksRight: /^sk_[0-9a-f]{40,}$/.test(api), trimmed: api !== String(env.ELEVENLABS_KEY || "") };
  if (api) { const r = await eleven(api, VOICES.f, "שלום").catch(() => null); o.status = r ? r.status : 0; o.ok = !!(r && r.ok); if (r && !r.ok) o.reason = await why(r); else if (r) o.bytes = (await r.arrayBuffer()).byteLength; }
  o.kept = (await st.keys("v1/")).length;
  await st.set("voicecheck2", JSON.stringify(o)); return json(o);
}

const GUEST_DAY = 1500; // new narration for the cousins: at most this many letters a day, all together (what was recorded once is free)
async function tts(req, st, env, who) {
  const api = cleanKey(env);
  if (req.method === "GET") return json({ ready: !!api, model: MODEL });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const b = await req.json().catch(() => null);
  const text = b && typeof b.text === "string" ? b.text.replace(/\s+/g, " ").trim().slice(0, 700) : "";
  const kind = b && VOICES[b.kind] ? b.kind : "f";
  if (!text) return json({ error: "no text" }, 400);
  const key = `v1/${kind}/${await hash(MODEL + "|" + kind + "|" + text)}`;
  const kept = await st.get(key, "arrayBuffer").catch(() => null);
  if (kept) return audio(kept);
  if (!api) return json({ error: "no key" }, 503);
  const off = await st.get("ttsoff", "json").catch(() => null); // the monthly quota is used up: answer at once, ask again every 10 minutes
  if (off && Date.now() - off.at < 600000) return json({ error: "tts", status: 401, reason: "quota" }, 502);
  const day = `gq/${new Date().toISOString().slice(0, 10)}`, used = who.fam === HOME ? 0 : (await st.get(day, "json").catch(() => 0)) || 0;
  if (who.fam !== HOME && used + text.length > GUEST_DAY) return json({ error: "tts", reason: "day" }, 502);
  const r = await eleven(api, VOICES[kind], text);
  if (r.ok && who.fam !== HOME) await st.set(day, String(used + text.length)).catch(() => null);
  if (!r.ok) { const reason = await why(r); console.log("elevenlabs", r.status, reason); if (/quota/.test(reason)) await st.set("ttsoff", JSON.stringify({ at: Date.now() })).catch(() => null); return json({ error: "tts", status: r.status, reason }, 502); }
  const buf = await r.arrayBuffer();
  await st.set(key, buf).catch(() => null);
  return audio(buf);
}

// ---------- /api/log: reports from the game in the children's browsers ----------
async function log(req) {
  if (req.method !== "POST") return new Response("no", { status: 405 });
  const b = await req.json().catch(() => null);
  if (b && typeof b === "object") console.log("game-report", JSON.stringify({ kind: String(b.kind || "").slice(0, 20), msg: String(b.msg || "").slice(0, 400), where: String(b.where || "").slice(0, 600), who: String(b.who || "").slice(0, 30), ua: (req.headers.get("user-agent") || "").slice(0, 160) }));
  return new Response(null, { status: 204 });
}

// ---------- /api/migrate: one-time copy of the family's data from the old Netlify site ----------
async function migrate(req, st, env) {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const old = (env.OLD_SITE || "https://mivtza-chayalim.netlify.app").replace(/\/$/, "");
  const h = { "x-family-key": env.FAMILY_KEY };
  const out = { players: 0, marks: 0, config: false };
  const g = await fetch(old + "/api/game", { headers: h }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const d = await fetch(old + "/api/data", { headers: h }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (!g && !d) return json({ error: "old site unreachable" }, 502);
  for (const p of (g && g.players) || []) if (p && ID.test(p.id || "")) {
    if (!(await st.get(`p/${p.id}`))) { await st.set(`p/${p.id}`, JSON.stringify(p)); out.players++; } // never overwrite progress made here
  }
  for (const k of (d && d.marks) || []) { const [, kid, day, item] = k.split("/"); if (okItem(kid, day, item)) { await st.set(k, String(Date.now())); out.marks++; } }
  if (d && d.config && !(await st.get("config"))) { await st.set("config", JSON.stringify(d.config)); out.config = true; }
  return json({ ok: true, ...out });
}

// Who is asking: our own family, or a family of cousins (its number is made from a secret kept in its own link)
async function whoIs(req, env) {
  const key = req.headers.get("x-family-key") || "";
  if (!env.FAMILY_KEY || !key) return null;
  if (key === env.FAMILY_KEY) return { fam: HOME };
  if (key !== (await hash("guest|" + env.FAMILY_KEY)).slice(0, 16)) return null;
  const f = req.headers.get("x-fam") || "";
  return /^[a-z0-9]{12,32}$/.test(f) ? { fam: "f" + (await hash("fam|" + f)).slice(0, 10) } : null;
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (!u.pathname.startsWith("/api/")) return env.ASSETS.fetch(req);
    if (u.pathname === "/api/voice-check" && req.method === "GET") return voiceCheck(store(env), env).catch(() => json({ error: "server" }, 500));
    const who = await whoIs(req, env);
    if (!who) return json({ error: "unauthorized" }, 401);
    if (who.fam !== HOME && !["/api/game", "/api/tts", "/api/log"].includes(u.pathname)) return json({ error: "unauthorized" }, 401);
    const st = store(env);
    try {
      // First visit after the move: copy the family's data from the old Netlify site once, by itself.
      if (who.fam === HOME && u.pathname !== "/api/migrate" && !(await st.get("migrated"))) {
        const r = await migrate(new Request(u, { method: "POST" }), st, env).then((x) => x.json()).catch(() => null);
        if (r && r.ok) await st.set("migrated", JSON.stringify({ at: Date.now(), ...r }));
      }
      switch (u.pathname) {
        case "/api/data": return await data(req, st);
        case "/api/game": return await game(req, st, who);
        case "/api/tts": return await tts(req, st, env, who);
        case "/api/log": return await log(req);
        case "/api/migrate": return await migrate(req, st, env);
      }
      return json({ error: "not found" }, 404);
    } catch (e) {
      console.log("api-error", u.pathname, String((e && e.stack) || e).slice(0, 500));
      return json({ error: "server" }, 500);
    }
  },
};
