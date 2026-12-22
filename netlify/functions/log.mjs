// Reports from the game in the children's browsers (errors and a few game events), so problems can be found later in the logs.
export default async (req) => {
  const fam = Netlify.env.get("FAMILY_KEY");
  if (!fam || req.headers.get("x-family-key") !== fam || req.method !== "POST") return new Response("no", { status: 401 });
  const b = await req.json().catch(() => null);
  if (b && typeof b === "object") console.log("game-report", JSON.stringify({ kind: String(b.kind || "").slice(0, 20), msg: String(b.msg || "").slice(0, 400), where: String(b.where || "").slice(0, 600), who: String(b.who || "").slice(0, 30), ua: (req.headers.get("user-agent") || "").slice(0, 160) }));
  return new Response(null, { status: 204 });
};
export const config = { path: "/api/log" };
