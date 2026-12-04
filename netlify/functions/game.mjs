import { getStore } from "@netlify/blobs";

// Game players: one JSON per player at p/<id>, in the same family store as the mivtza.
const store = () => getStore({ name: "mivtza", consistency: "strong", region: "eu-central-1" });
const json = (o, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const ID = /^[a-z0-9]{6,24}$/;

export default async (req) => {
  const key = Netlify.env.get("FAMILY_KEY");
  if (!key || req.headers.get("x-family-key") !== key) return json({ error: "unauthorized" }, 401);
  const st = store();
  if (req.method === "GET") {
    const { blobs } = await st.list({ prefix: "p/" });
    const players = (await Promise.all(blobs.map((b) => st.get(b.key, { type: "json" }).catch(() => null)))).filter(Boolean);
    players.sort((a, b) => (a.created || 0) - (b.created || 0));
    return json({ players });
  }
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== "object") return json({ error: "bad request" }, 400);
  if (b.op === "save") {
    const p = b.player;
    if (!p || typeof p !== "object" || !ID.test(p.id || "") || JSON.stringify(p).length > 20000) return json({ error: "bad player" }, 400);
    await st.setJSON(`p/${p.id}`, p);
    return json({ ok: true });
  }
  if (b.op === "delete") {
    if (!ID.test(b.id || "")) return json({ error: "bad id" }, 400);
    await st.delete(`p/${b.id}`);
    return json({ ok: true });
  }
  return json({ error: "unknown op" }, 400);
};

export const config = { path: "/api/game" };
