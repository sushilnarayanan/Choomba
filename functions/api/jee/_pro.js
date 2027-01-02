// Samjho Pro: free trial per device, then a hard paywall. Paid access is a Dodo Payments
// licence key that Dodo emails to the buyer. We only use Dodo's public licence endpoints
// (activate / validate), so no Dodo API key is stored anywhere.
//
// Settings (Cloudflare → Worker → Settings → Variables, all plain text):
//   DODO_PRODUCT_JAN, DODO_PRODUCT_APR   Dodo product IDs of the two passes (pdt_…). Pro is off until one is set.
//   DODO_LINK_JAN,    DODO_LINK_APR      Dodo checkout / payment-link URLs for the two passes.
//   DODO_MODE                            "test" while testing with Dodo test mode; leave unset for live.
//   PASS_JAN_END, PASS_APR_END           optional overrides, ISO dates. Defaults below.
//   PASS_JAN_SALE_END                    optional: when the January pass stops being sold.
//   SUPPORT_EMAIL                        shown on the paywall for key problems.
//   TRIAL_HOURS (48), TRIAL_AI (5), PRO_DAILY (100: hidden fair-use cap per key per day)
// Database: the JEE_DB D1 binding (created automatically on deploy). Tables are created on first use.

const DAY = 864e5;
const D = {
  PASS_JAN_END: '2027-02-01T00:00:00+05:30',      // through 31 January (Session 1 is 20–31 Jan)
  PASS_APR_END: '2027-05-01T00:00:00+05:30',      // through 30 April (Session 2 is in early April)
  PASS_JAN_SALE_END: '2027-01-30T00:00:00+05:30',
};
const num = (v, d) => (Number.isFinite(+v) && +v > 0 ? +v : d);
const when = (env, k) => Date.parse(env[k] || D[k]);

export const proOn = env => !!(env.JEE_DB && (env.DODO_PRODUCT_JAN || env.DODO_PRODUCT_APR));

export function plans(env, now = Date.now()) {
  const out = [];
  if (env.DODO_PRODUCT_JAN && now < when(env, 'PASS_JAN_SALE_END') && now < when(env, 'PASS_JAN_END'))
    out.push({ id: 'jan', price: 300, until: when(env, 'PASS_JAN_END'), url: env.DODO_LINK_JAN || '' });
  if (env.DODO_PRODUCT_APR && now < when(env, 'PASS_APR_END'))
    out.push({ id: 'apr', price: 600, until: when(env, 'PASS_APR_END'), url: env.DODO_LINK_APR || '' });
  return out;
}
function planOf(env, productId) {
  if (productId && productId === env.DODO_PRODUCT_JAN) return { plan: 'jan', until: when(env, 'PASS_JAN_END') };
  if (productId && productId === env.DODO_PRODUCT_APR) return { plan: 'apr', until: when(env, 'PASS_APR_END') };
  return null;
}

let ready = false;
async function init(db) {
  if (ready) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS trial (dev TEXT PRIMARY KEY, ip TEXT, t0 INTEGER NOT NULL, used INTEGER NOT NULL DEFAULT 0)'),
    db.prepare('CREATE INDEX IF NOT EXISTS trial_ip ON trial (ip, t0)'),
    db.prepare('CREATE TABLE IF NOT EXISTS pass (k TEXT PRIMARY KEY, plan TEXT NOT NULL, until INTEGER NOT NULL, ok INTEGER NOT NULL DEFAULT 1, checked INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS seat (k TEXT NOT NULL, dev TEXT NOT NULL, inst TEXT, at INTEGER, PRIMARY KEY (k, dev))'),
    db.prepare('CREATE TABLE IF NOT EXISTS pro_usage (k TEXT NOT NULL, day TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (k, day))'),
    db.prepare('CREATE TABLE IF NOT EXISTS tutor_usage (day TEXT NOT NULL, who TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, who))'),
  ]);
  ready = true;
}

export async function ipHash(request, env) {
  const ip = request.headers.get('cf-connecting-ip') || '0';
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode((env.TUTOR_SALT || 'samjho') + ip));
  return [...new Uint8Array(buf)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
}
export const cleanDev = d => (typeof d === 'string' && /^[a-z0-9]{16,64}$/i.test(d) ? d : '');
export const cleanKey = k => { k = typeof k === 'string' ? k.trim() : ''; return /^[A-Za-z0-9_-]{6,120}$/.test(k) ? k : ''; };

const dodo = env => env.DODO_BASE || (env.DODO_MODE === 'test' ? 'https://test.dodopayments.com' : 'https://live.dodopayments.com');
async function dodoPost(env, path, body) {
  const r = await fetch(dodo(env) + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  let j = null; try { j = await r.json(); } catch {}
  return { status: r.status, j };
}

// Who is this browser, and what may it do? Activates a key on this device the first time it's seen.
export async function resolve(env, request, devIn, keyIn, now = Date.now()) {
  const db = env.JEE_DB; await init(db);
  const dev = cleanDev(devIn), key = cleanKey(keyIn);
  const base = { on: true, plans: plans(env, now), support: env.SUPPORT_EMAIL || '' };
  if (!dev) return { ...base, st: 'ended', reason: 'no_device' };

  if (keyIn) {
    if (!key) return { ...base, st: 'bad_key', error: 'not_found' };
    let seat = await db.prepare('SELECT inst FROM seat WHERE k = ?1 AND dev = ?2').bind(key, dev).first();
    let pass = await db.prepare('SELECT plan, until, ok, checked FROM pass WHERE k = ?1').bind(key).first();
    if (!seat) {
      let a;
      try { a = await dodoPost(env, '/licenses/activate', { license_key: key, name: 'Samjho ' + dev.slice(0, 6) }); }
      catch { return { ...base, st: 'bad_key', error: 'dodo_down' }; }
      if (a.status === 404) return { ...base, st: 'bad_key', error: 'not_found' };
      if (a.status === 403) return { ...base, st: 'bad_key', error: 'inactive' };
      if (a.status === 422) return { ...base, st: 'bad_key', error: 'device_limit' };
      if (a.status >= 400 || !a.j) return { ...base, st: 'bad_key', error: 'dodo_down' };
      const p = planOf(env, (a.j.product && a.j.product.product_id) || a.j.product_id);
      if (!p) return { ...base, st: 'bad_key', error: 'wrong_product' };
      await db.batch([
        db.prepare('INSERT INTO pass (k, plan, until, ok, checked) VALUES (?1, ?2, ?3, 1, ?4) ON CONFLICT(k) DO UPDATE SET plan = ?2, until = ?3, ok = 1, checked = ?4').bind(key, p.plan, p.until, now),
        db.prepare('INSERT OR REPLACE INTO seat (k, dev, inst, at) VALUES (?1, ?2, ?3, ?4)').bind(key, dev, a.j.id || null, now),
      ]);
      pass = { plan: p.plan, until: p.until, ok: 1, checked: now }; seat = { inst: a.j.id || null };
    } else if (pass && now - pass.checked > 6 * 3600e3) {
      // Re-check with Dodo now and then, so a refunded or revoked key stops working.
      try {
        const v = await dodoPost(env, '/licenses/validate', { license_key: key, ...(seat.inst ? { license_key_instance_id: seat.inst } : {}) });
        if (v.status < 500 && v.j && typeof v.j.valid === 'boolean') {
          pass.ok = v.j.valid ? 1 : 0;
          await db.prepare('UPDATE pass SET ok = ?2, checked = ?3 WHERE k = ?1').bind(key, pass.ok, now).run();
        }
      } catch {} // Dodo unreachable: keep the last known answer
    }
    if (!pass) return { ...base, st: 'bad_key', error: 'not_found' };
    if (!pass.ok) return { ...base, st: 'bad_key', error: 'inactive' };
    if (now >= pass.until) return { ...base, st: 'ended', reason: 'pass_over', plan: pass.plan };
    return { ...base, st: 'pro', plan: pass.plan, until: pass.until, key };
  }

  // No key: the free trial for this device.
  const hours = num(env.TRIAL_HOURS, 48), per = num(env.TRIAL_AI, 5), ip = await ipHash(request, env);
  await db.prepare('INSERT OR IGNORE INTO trial (dev, ip, t0, used) VALUES (?1, ?2, ?3, 0)').bind(dev, ip, now).run();
  const t = await db.prepare('SELECT t0, used FROM trial WHERE dev = ?1').bind(dev).first();
  // One network can't farm trials by clearing storage: at most two trials' worth of AI per IP per trial window.
  const s = await db.prepare('SELECT COALESCE(SUM(used), 0) AS n FROM trial WHERE ip = ?1 AND t0 > ?2').bind(ip, now - hours * 3600e3).first();
  const ends = t.t0 + hours * 3600e3;
  const aiLeft = Math.max(0, Math.min(per - t.used, per * 2 - (s ? s.n : 0)));
  if (now >= ends) return { ...base, st: 'ended', reason: 'trial_over' };
  return { ...base, st: 'trial', ends, aiLeft, aiTotal: per };
}

// Called by the tutor before it spends anything. Returns { ok, undo } or { ok:false, error, status }.
export async function charge(env, request, dev, key, mode, now = Date.now()) {
  const who = await resolve(env, request, dev, key, now);
  const db = env.JEE_DB;
  if (who.st === 'pro') {
    const day = new Date(now + 5.5 * 3600e3).toISOString().slice(0, 10);
    const r = await db.prepare('INSERT INTO pro_usage (k, day, n) VALUES (?1, ?2, 1) ON CONFLICT(k, day) DO UPDATE SET n = n + 1 RETURNING n').bind(who.key, day).first();
    if (r && r.n > num(env.PRO_DAILY, 100)) {
      await db.prepare('UPDATE pro_usage SET n = n - 1 WHERE k = ?1 AND day = ?2').bind(who.key, day).run();
      return { ok: false, status: 429, error: 'fair_use', who };
    }
    return { ok: true, who, undo: () => db.prepare('UPDATE pro_usage SET n = n - 1 WHERE k = ?1 AND day = ?2').bind(who.key, day).run() };
  }
  if (who.st === 'trial') {
    // New questions and doubts use up the trial; "explain differently" and re-teaching a slip don't.
    if (mode !== 'lesson' && mode !== 'doubt') return { ok: true, who, undo: null };
    if (who.aiLeft <= 0) return { ok: false, status: 402, error: 'trial_ai', who };
    const d = cleanDev(dev);
    await db.prepare('UPDATE trial SET used = used + 1 WHERE dev = ?1').bind(d).run();
    return { ok: true, who: { ...who, aiLeft: who.aiLeft - 1 }, undo: () => db.prepare('UPDATE trial SET used = MAX(0, used - 1) WHERE dev = ?1').bind(d).run() };
  }
  return { ok: false, status: who.st === 'bad_key' ? 403 : 402, error: who.st === 'bad_key' ? 'bad_key' : 'paywall', who };
}
