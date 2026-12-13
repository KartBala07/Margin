/* Cloudflare Worker — optional hosted bridge for the Canvas token connection.
   Canvas sends no CORS headers, so this forwards GET requests to your Canvas.

   Deploy (free): https://workers.cloudflare.com → create a Worker → paste this
   → Deploy. Then put the workers.dev URL in Margin → Canvas → Advanced → bridge URL.

   Security: the token arrives per request in X-Canvas-Token and is never stored.
   Set ALLOWED_ORIGIN below to your site so others can't reuse the worker.
*/
const ALLOWED_ORIGIN = "https://kartbala07.github.io";

addEventListener("fetch", (event) => event.respondWith(handle(event.request)));

async function handle(request) {
  const origin = request.headers.get("Origin") || "";
  const allow = ALLOWED_ORIGIN === "*" || origin === ALLOWED_ORIGIN || origin === "";
  const headers = {
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, X-Canvas-Token, X-Canvas-Base",
    "Access-Control-Max-Age": "600",
    Vary: "Origin",
  };
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (!allow) return new Response("Origin not allowed", { status: 403, headers });
  if (request.method !== "GET") return new Response("GET only", { status: 405, headers });

  const url = new URL(request.url);
  const path = url.searchParams.get("p");
  const base = (request.headers.get("X-Canvas-Base") || "").replace(/\/+$/, "");
  const token = request.headers.get("X-Canvas-Token") || "";
  if (!path || !base || !token) {
    return new Response(JSON.stringify({ error: "Missing p, X-Canvas-Base, or X-Canvas-Token" }), { status: 400, headers });
  }
  let upstream;
  try { upstream = new URL(base + path); } catch { return new Response("Bad base", { status: 400, headers }); }
  if (upstream.protocol !== "https:") return new Response("Canvas base must be https", { status: 400, headers });

  const r = await fetch(upstream, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json", "User-Agent": "MarginBridge/1.0" },
    redirect: "follow",
  });
  const out = new Headers(headers);
  out.set("Content-Type", r.headers.get("content-type") || "application/json");
  const link = r.headers.get("link");
  if (link) out.set("Link", link);
  return new Response(r.body, { status: r.status, headers: out });
}
