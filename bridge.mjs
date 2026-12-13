#!/usr/bin/env node
/* Margin bridge — serves the site and proxies Canvas API calls for the token
   connection. Canvas API sends no CORS headers, so a browser can't call it
   directly; this keeps the token on your machine and forwards GETs only.

   Usage: node bridge.mjs            (http://127.0.0.1:8788)
   Env:   PORT, HOST
*/
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { join, extname, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
const PORT = Number(process.env.PORT || 8788);
const HOST = process.env.HOST || "127.0.0.1";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".md": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
};

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, X-Canvas-Token, X-Canvas-Base, Content-Type");
  res.setHeader("Access-Control-Allow-Private-Network", "true");
  res.setHeader("Access-Control-Max-Age", "600");
  res.setHeader("Vary", "Origin");
}

async function proxy(req, res, url) {
  cors(res);
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
  if (req.method !== "GET") { res.writeHead(405); return res.end("GET only"); }

  const path = url.searchParams.get("p");
  const base = (req.headers["x-canvas-base"] || "").replace(/\/+$/, "");
  const token = req.headers["x-canvas-token"] || "";

  if (!path || !base || !token) {
    res.writeHead(400, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ error: "Missing p, X-Canvas-Base, or X-Canvas-Token" }));
  }
  let upstream;
  try { upstream = new URL(base + path); }
  catch { res.writeHead(400); return res.end("Bad Canvas base URL"); }
  if (upstream.protocol !== "https:" && upstream.hostname !== "127.0.0.1" && upstream.hostname !== "localhost") {
    res.writeHead(400); return res.end("Canvas base must be https");
  }

  try {
    const r = await fetch(upstream, {
      headers: {
        Authorization: "Bearer " + token,
        Accept: "application/json",
        "User-Agent": "MarginBridge/1.0",
      },
      redirect: "follow",
    });
    const body = Buffer.from(await r.arrayBuffer());
    const out = { "Content-Type": r.headers.get("content-type") || "application/json" };
    const link = r.headers.get("link");
    if (link) out.Link = link;
    res.writeHead(r.status, out);
    res.end(body);
  } catch (e) {
    res.writeHead(502, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Upstream failed: " + e.message }));
  }
}

async function staticFile(req, res, pathname) {
  let rel = decodeURIComponent(pathname);
  if (rel === "/") rel = "/index.html";
  const file = normalize(join(ROOT, rel));
  if (!file.startsWith(ROOT.endsWith(sep) ? ROOT : ROOT + sep)) { res.writeHead(403); return res.end("Forbidden"); }
  try {
    const st = await stat(file);
    if (st.isDirectory()) throw new Error("dir");
    res.writeHead(200, {
      "Content-Type": TYPES[extname(file).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-cache",
    });
    createReadStream(file).pipe(res);
  } catch {
    // SPA hash routing needs no fallback, but keep unknown paths human.
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found");
  }
}

createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || HOST}`);
  if (url.pathname === "/api/canvas") return proxy(req, res, url);
  if (url.pathname === "/health") { res.writeHead(200, { "Content-Type": "application/json" }); return res.end('{"ok":true}'); }
  return staticFile(req, res, url.pathname);
}).listen(PORT, HOST, () => {
  console.log(`\n  Margin bridge running\n  → http://${HOST}:${PORT}\n  Canvas proxy: /api/canvas\n`);
});
