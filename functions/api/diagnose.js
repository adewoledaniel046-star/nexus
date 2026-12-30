// Cloudflare Pages adapter: runs the shared handler in api/diagnose.js unchanged.
import h from "../../api/diagnose.js";
export async function onRequest({ request, env }) {
  globalThis.process = globalThis.process || {};
  process.env = process.env || {};
  for (const k of ["ANTHROPIC_API_KEY", "MODEL"]) if (env && env[k]) process.env[k] = env[k];
  let body = {};
  if (request.method === "POST") { try { body = await request.json(); } catch (e) {} }
  const headers = Object.fromEntries(request.headers);
  if (headers["cf-connecting-ip"]) headers["x-forwarded-for"] = headers["cf-connecting-ip"];
  let code = 200, out = null;
  const res = { status(c) { code = c; return res; }, json(j) { out = j; return res; }, end() { return res; } };
  await h({ method: request.method, headers, body }, res);
  return out === null ? new Response(null, { status: code }) : new Response(JSON.stringify(out), { status: code, headers: { "content-type": "application/json" } });
}
