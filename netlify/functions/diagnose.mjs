// Netlify adapter: runs the shared handler in api/diagnose.js unchanged.
import h from "../../api/diagnose.js";
export default async (req) => {
  if (typeof Netlify !== "undefined") for (const k of ["ANTHROPIC_API_KEY", "MODEL"]) { const v = Netlify.env.get(k); if (v && !process.env[k]) process.env[k] = v; }
  let body = {}; try { body = await req.json(); } catch (e) {}
  let code = 200, out = null;
  const res = { status(c) { code = c; return res; }, json(j) { out = j; return res; }, end() { return res; } };
  await h({ method: req.method, headers: Object.fromEntries(req.headers), body }, res);
  return out === null ? new Response(null, { status: code }) : new Response(JSON.stringify(out), { status: code, headers: { "content-type": "application/json" } });
};
export const config = { path: "/api/diagnose" };
