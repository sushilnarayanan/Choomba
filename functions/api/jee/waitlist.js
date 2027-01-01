// POST /api/jee/waitlist {email}. Stores only the email and when it was added.
// Needs a D1 database bound as JEE_DB (Pages project > Settings > Bindings). Schema: docs/jee-schema.sql
export async function onRequestPost({ request, env }) {
  let body;
  try { body = await request.json(); } catch { return json({ ok: false, error: 'bad_json' }, 400); }
  const email = String(body.email || '').trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ ok: false, error: 'bad_email' }, 400);
  if (!env.JEE_DB) return json({ ok: false, error: 'no_db' }, 503);
  await env.JEE_DB.prepare('INSERT INTO waitlist (email, created_at) VALUES (?1, ?2) ON CONFLICT(email) DO NOTHING')
    .bind(email, new Date().toISOString()).run();
  return json({ ok: true });
}
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });
