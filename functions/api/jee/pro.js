// POST /api/jee/pro  { dev, key? }  →  what this browser may use right now.
// With a key, it also activates the key on this device (via Dodo) the first time.
import { proOn, resolve } from './_pro.js';

const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export async function onRequestPost({ request, env }) {
  if (!proOn(env)) return json({ on: false });
  let b = {};
  try { b = await request.json(); } catch {}
  try { return json(await resolve(env, request, b.dev, b.key)); }
  catch (e) { return json({ on: true, st: 'error', error: String(e.message || e).slice(0, 160) }, 500); }
}
export const onRequestGet = ({ env }) => json({ on: proOn(env) });
