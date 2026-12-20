import { getStore } from "@netlify/blobs";

// Narration with natural voices (ElevenLabs). Every line is made once and kept, so the free monthly quota lasts.
// The API key lives only in the Netlify environment variable ELEVENLABS_KEY.
const VOICES = { // default voices that every account may use
  f: "EXAVITQu4vr4xnSDxMaL", // Sarah — Ima, the teacher, the librarian
  cf: "pFZP5JQG7iQjIQuC4Bku", // Lily — the girls
  m: "JBFqnCBsd6RMkjVDRZzb", // George — Abba, the Rebbe, the grocer
  cm: "TX3LPaxmHKxFdv7VOQHJ", // Liam — the boys
};
const MODEL = "eleven_v3";
const store = () => getStore({ name: "tts", consistency: "strong", region: "eu-central-1" });
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const audio = (buf) => new Response(buf, { headers: { "content-type": "audio/mpeg", "cache-control": "private, max-age=31536000, immutable" } });

async function hash(s) { const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join(""); }

export default async (req) => {
  const fam = Netlify.env.get("FAMILY_KEY");
  if (!fam || req.headers.get("x-family-key") !== fam) return json({ error: "unauthorized" }, 401);
  const api = Netlify.env.get("ELEVENLABS_KEY");
  if (req.method === "GET") return json({ ready: !!api, model: MODEL });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const b = await req.json().catch(() => null);
  const text = b && typeof b.text === "string" ? b.text.replace(/\s+/g, " ").trim().slice(0, 320) : "";
  const kind = b && VOICES[b.kind] ? b.kind : "f";
  if (!text) return json({ error: "no text" }, 400);
  const st = store(), key = `v1/${kind}/${await hash(MODEL + "|" + kind + "|" + text)}`;
  const kept = await st.get(key, { type: "arrayBuffer" }).catch(() => null);
  if (kept) return audio(kept);
  if (!api) return json({ error: "no key" }, 503);
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICES[kind]}?output_format=mp3_44100_64`, {
    method: "POST",
    headers: { "xi-api-key": api, "content-type": "application/json", accept: "audio/mpeg" },
    body: JSON.stringify({ text, model_id: MODEL, voice_settings: { stability: 0.5 } }),
  });
  if (!r.ok) { const msg = (await r.text().catch(() => "")).slice(0, 300); console.log("elevenlabs", r.status, msg); return json({ error: "tts", status: r.status, detail: msg }, 502); }
  const buf = await r.arrayBuffer();
  await st.set(key, buf).catch(() => null);
  return audio(buf);
};

export const config = { path: "/api/tts" };
