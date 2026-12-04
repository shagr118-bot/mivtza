import { getStore } from "@netlify/blobs";

// One family store. Each done task is one key: m/<kid>/<day>/<item>. Deleting the key un-marks it,
// so two phones marking at the same time never overwrite each other.
const store = () => getStore({ name: "mivtza", consistency: "strong", region: "eu-central-1" });
const json = (o, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const KID = /^k[1-4]$/, DAY = /^\d{4}-\d{2}-\d{2}$/, ITEM = /^(prep|shema|wash|basin)$/;
const okItem = (kid, day, item) => KID.test(kid) && DAY.test(day) && ITEM.test(item);

export default async (req) => {
  const key = Netlify.env.get("FAMILY_KEY");
  if (!key || req.headers.get("x-family-key") !== key) return json({ error: "unauthorized" }, 401);
  const st = store();

  if (req.method === "GET") {
    const { blobs } = await st.list({ prefix: "m/" });
    const config = await st.get("config", { type: "json" });
    return json({ marks: blobs.map((b) => b.key), config });
  }
  if (req.method !== "POST") return json({ error: "method" }, 405);

  const b = await req.json().catch(() => null);
  if (!b || typeof b !== "object") return json({ error: "bad request" }, 400);

  if (b.op === "mark") {
    if (!okItem(b.kid, b.day, b.item)) return json({ error: "bad mark" }, 400);
    const k = `m/${b.kid}/${b.day}/${b.item}`;
    if (b.on) await st.set(k, String(Date.now()));
    else await st.delete(k);
    return json({ ok: true });
  }
  if (b.op === "config") {
    const s = JSON.stringify(b.config || null);
    if (!b.config || typeof b.config !== "object" || s.length > 20000) return json({ error: "bad config" }, 400);
    await st.setJSON("config", b.config);
    return json({ ok: true });
  }
  if (b.op === "import") {
    if (!Array.isArray(b.items) || b.items.length > 20000) return json({ error: "bad import" }, 400);
    const want = new Set(b.items.filter((x) => Array.isArray(x) && okItem(x[0], x[1], x[2])).map((x) => `m/${x[0]}/${x[1]}/${x[2]}`));
    const { blobs } = await st.list({ prefix: "m/" });
    for (const bl of blobs) if (!want.has(bl.key)) await st.delete(bl.key);
    const have = new Set(blobs.map((x) => x.key));
    for (const k of want) if (!have.has(k)) await st.set(k, String(Date.now()));
    return json({ ok: true, count: want.size });
  }
  return json({ error: "unknown op" }, 400);
};

export const config = { path: "/api/data" };
