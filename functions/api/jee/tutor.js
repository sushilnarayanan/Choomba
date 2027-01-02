import { proOn, charge } from './_pro.js';
// POST /api/jee/tutor — the live AI whiteboard tutor.
// Body: { mode: 'lesson'|'again'|'reteach'|'doubt', q: string, image?: dataURL, lang?: 'en'|'hi'|'ta',
//         ctx?: { title, answer, check, chosen, doubt } }
// Returns a lesson in the board's step format (see src/jee/flow.js) plus a check question.
//
// Settings (Pages project > Settings > Variables and secrets):
//   OA_KEY          secret, the OpenAdapter API key (required)
//   OA_BASE_URL     optional override of OA_URL below
//   OA_MODEL        optional override of OA_AUTO below (OpenAdapter picks a text or vision model itself)
//   FREE_PER_DAY    free questions per person per day (optional, default 15)
//   TUTOR_SALT      any random string, used to hash visitor IPs (optional)
// Binding: D1 database as JEE_DB with the tutor_usage table (docs/jee-schema.sql). Without it the cap is off.

// OpenAdapter's OpenAI-compatible endpoint and its auto-routing model name. Only OA_KEY has to be set in Cloudflare.
// DeepSeek-V4-Flash-Vision: the strongest reasoning score in OpenAdapter's list that also reads photos, so one model does both.
const OA_URL = '';
const OA_AUTO = 'DeepSeek-V4-Flash-Vision';
// Accept the base URL under any of these names, with or without /v1 at the end.
const base = env => {
  const u = String(env.OA_BASE_URL || env.OA_Base_URL || env.OA_ENDPOINT || env.OA_URL || OA_URL).trim().replace(/\/+$/, '').replace(/\/chat\/completions$/, '');
  return !u || /\/v\d+$/.test(u) ? u : u + '/v1';
};
const modelOf = env => env.OA_MODEL || OA_AUTO;
const ready = env => !!(env.OA_KEY && base(env) && modelOf(env));

const LANGS = {
  en: { name: 'English', rule: 'Write everything in simple Indian English.' },
  hi: { name: 'Hindi', rule: 'Write every caption and board line in Hindi (Devanagari script). Keep formulas, symbols, numbers and units as they are. You may add the English term in brackets after a Hindi technical term the first time, e.g. "त्वरण (acceleration)".' },
  ta: { name: 'Tamil', rule: 'Write every caption and board line in Tamil script. Keep formulas, symbols, numbers and units as they are. You may add the English term in brackets after a Tamil technical term the first time.' },
};

const UNITS = {
  Physics: ['Kinematics', 'Optics', 'Electrostatics', 'Properties of Solids and Liquids', 'Rotational Motion', 'Units and Measurements', 'Atoms and Nuclei', 'Magnetic Effects of Current and Magnetism', 'Thermodynamics', 'Oscillations and Waves', 'Electronic Devices', 'Current Electricity', 'Work, Energy and Power', 'Dual Nature of Matter and Radiation', 'Electromagnetic Induction and AC', 'Kinetic Theory of Gases', 'Electromagnetic Waves', 'Laws of Motion', 'Gravitation', 'Experimental Skills'],
  Chemistry: ['Solutions', 'Atomic Structure', 'Chemical Thermodynamics', 'Equilibrium', 'Chemical Kinetics', 'Chemical Bonding and Molecular Structure', 'Classification of Elements and Periodicity in Properties', 'p-Block Elements', 'Co-ordination Compounds', 'Principles Related to Practical Chemistry', 'Purification and Characterisation of Organic Compounds', 'Some Basic Principles of Organic Chemistry', 'Hydrocarbons', 'Organic Compounds Containing Halogens', 'Organic Compounds Containing Oxygen', 'Organic Compounds Containing Nitrogen', 'Biomolecules', 'Redox Reactions and Electrochemistry', 'd- and f-Block Elements', 'Some Basic Concepts in Chemistry'],
  Maths: ['Sets, Relations and Functions', 'Matrices and Determinants', 'Sequence and Series', 'Permutations and Combinations', 'Binomial Theorem and its Simple Applications', 'Statistics and Probability', 'Co-ordinate Geometry', 'Trigonometry', 'Three Dimensional Geometry', 'Vector Algebra', 'Limit, Continuity and Differentiability', 'Integral Calculus', 'Differential Equations', 'Complex Numbers and Quadratic Equations'],
};

const BOARD_RULES = `You teach on a whiteboard. A pen writes your lesson line by line while a caption is read out.
Return the lesson as "steps": an array of short strings, each one of these kinds:
- "S:<caption>" a spoken sentence (max ~20 words) that introduces what comes next. Start the lesson with one. Use one before each new idea.
- "#<heading>" a short heading, at most 24 characters.
- "<line>" a board line in black ink, at most 34 characters (longer lines wrap; keep them short).
- "b:<line>" blue ink for what is given or set up. "r:<line>" red ink for a warning or common mistake. "g:<line>" green ink for a key rule.
- "!<result>" the boxed final result, at most 26 characters.
- ">" move to the right half of the board (use it once, around the middle of the lesson).
Write maths as plain text with Unicode: x², √, π, θ, Δ, →, ×, ÷, ≤, ≥, ½, squares and cubes only as ² ³. Never use LaTeX, markdown, emoji, underscores or subscript characters: write Rmax, ux, v0, H2O, not R_max or uₓ.
Teach like a patient JEE teacher: start from what the student knows, one idea per line, show every step of working, then the result. 12 to 24 steps.`;

const SCHEMA = `Reply with one JSON object only, no other text:
{"title": "<at most 40 characters>",
 "subject": "Physics" | "Chemistry" | "Maths" | "Other",
 "unit": "<one unit name from the list for that subject, or empty>",
 "answer": "<the final answer in a few characters, or empty if the question has no single answer>",
 "steps": ["S:...", "#...", "..."],
 "check": {"q": "<a new short multiple-choice question testing the same idea>", "o": ["<4 options>"], "a": <index 0-3 of the correct option>, "why": "<one sentence>"}}`;

const unitList = () => Object.entries(UNITS).map(([s, u]) => `${s}: ${u.join('; ')}`).join('\n');

function system(lang) {
  const L = LANGS[lang] || LANGS.en;
  return `You are Samjho, a whiteboard tutor for Indian students preparing for JEE Main (Physics, Chemistry, Maths).
Be correct above all: work the problem out fully before you write the lesson. If a photo is unreadable or the question is not about study, say so briefly in the steps and leave answer empty.
${L.rule}
${BOARD_RULES}
Units by subject:
${unitList()}
${SCHEMA}`;
}

function userPrompt(mode, q, ctx) {
  const Q = q ? `Student's question:\n${q}` : 'The question is in the photo.';
  if (mode === 'again') return `${Q}\n\nThe student watched a lesson titled "${ctx.title || ''}" and asked you to explain it differently. Use a different approach or analogy, not the same steps.`;
  if (mode === 'doubt') return `${Q}\n\nWhile watching the lesson "${ctx.title || ''}" the student asked: "${ctx.doubt || ''}". Teach only that doubt, briefly, in 4 to 10 steps. If they ask for an example, use one new, simple example with easy numbers, put "#Example" before it, work it out fully, then link it back to the original problem in one line. Set "answer" to empty.`;
  if (mode === 'reteach') {
    const c = ctx.check || {};
    return `${Q}\n\nThe student then got this check question wrong:\n${c.q || ''}\nOptions: ${(c.o || []).map((o, i) => `${i}) ${o}`).join(' | ')}\nCorrect: ${c.a}. The student chose: ${ctx.chosen}.\n` +
      `Work out what misunderstanding leads to that choice. Teach that exact gap. Put a "?" step where the board should show their slip, and add "slip": {"say": "<one spoken sentence naming their mistake>", "lines": ["<two lines, each at most 38 characters>"]} to the JSON. Then give a fresh check question.`;
  }
  return Q;
}

const REVIEW = `You are a strict JEE examiner. A tutor wrote the lesson below for a student. Nothing reaches the student unless you pass it.
1. Solve the problem yourself, independently and carefully, before reading the lesson's working.
2. Check every line of the lesson for mathematical, scientific, factual or logical errors, including wrong formulas, arithmetic, units, signs and misleading statements. Ignore style and language.
3. Compare the lesson's final answer with yours: "agrees" is true if they say the same thing in any form, false if they differ, null if there is no single answer.
4. Solve the check question yourself and give the index of the correct option.
Reply with one JSON object only: {"final": "<your answer in a few characters>", "agrees": true | false | null, "errors": ["<one short line per real error; empty if none>"], "check": <index 0-3, or null if there is no check question>}`;

// GET tells the page whether the tutor is switched on, so it can fall back to practice if not.
export async function onRequestGet({ request, env }) {
  const t = new URL(request.url).searchParams.get('bench');
  if (t && env.ADMIN_TOKEN && t === env.ADMIN_TOKEN && ready(env)) return json({ ok: true, results: await bench(env) });
  return json({ ok: true, on: ready(env) });
}

export async function onRequestPost({ request, env }) {
  if (!ready(env)) return json({ ok: false, error: 'not_configured' }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ ok: false, error: 'bad_json' }, 400); }
  const mode = ['lesson', 'again', 'reteach', 'doubt'].includes(body.mode) ? body.mode : 'lesson';
  const lang = LANGS[body.lang] ? body.lang : 'en';
  const q = String(body.q || '').slice(0, 2000).trim();
  const image = typeof body.image === 'string' && /^data:image\/(png|jpe?g|webp);base64,/.test(body.image) && body.image.length < 4.5e6 ? body.image : null;
  const ctx = body.ctx && typeof body.ctx === 'object' ? body.ctx : {};
  if (!q && !image) return json({ ok: false, error: 'empty' }, 400);
  // Pro on: trial or paid key decides. Pro off (not configured): the old free daily cap per IP.
  let left, undo = null, who = null;
  if (proOn(env)) {
    const c = await charge(env, request, body.dev, body.key, mode);
    if (!c.ok) return json({ ok: false, error: c.error, who: c.who }, c.status);
    undo = c.undo; who = c.who; left = who.st === 'trial' ? who.aiLeft : null;
  } else {
    left = await useOne(request, env);
    if (left < 0) return json({ ok: false, error: 'limit', limit: cap(env) }, 429);
  }

  // Stream progress as NDJSON so the student watches the tutor work, then the reviewed lesson.
  const { readable, writable } = new TransformStream();
  const w = writable.getWriter(), enc = new TextEncoder();
  const send = o => w.write(enc.encode(JSON.stringify(o) + '\n')).catch(() => {});
  (async () => {
    try {
      const r = await pipeline(env, mode, lang, q, image, ctx, send);
      console.log(JSON.stringify({ tutor: mode, lang, ok: r.ok, cached: !!r.cached, anchored: !!ctx.key, photo: !!image, ms: r.ms }));
      // A lesson we couldn't confirm doesn't use up the student's question.
      if (!r.ok && undo) { await undo().catch(() => {}); if (who && who.st === 'trial') left = who.aiLeft + 1; }
      await send({ t: 'done', ...r, left });
    }
    catch (e) { if (undo) await undo().catch(() => {}); await send({ t: 'error', error: 'model', detail: String(e.message || e).slice(0, 200) }); }
    finally { w.close().catch(() => {}); }
  })();
  return new Response(readable, { headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store', 'x-accel-buffering': 'no' } });
}

// Write the lesson, have an independent examiner review it, fix it once if needed.
// A lesson the examiner still doesn't pass is never shown.
// Nothing is shown until it passes a check. To keep the wait short:
//  - Doubts, "explain differently" and re-teaching come from a lesson whose answer is already confirmed
//    (NTA's key for past-paper questions, or the answer our checker passed). The checker is given that
//    answer and checks every line against it, instead of re-solving the whole problem.
//  - For a new question, the checker's blind solve runs at the same time as the tutor writes the lesson.
//  - A lesson that passed is cached, so the same question is answered instantly next time.
async function pipeline(env, mode, lang, q, image, ctx, send) {
  const model = modelOf(env), rmodel = env.OA_REVIEW_MODEL || model, T0 = Date.now(), ms = {};
  const withImg = text => image ? [{ type: 'text', text }, { type: 'image_url', image_url: { url: image } }] : text;
  let lastPing = 0; const ping = () => { const n = Date.now(); if (n - lastPing > 5000) { lastPing = n; send({ t: 'ping' }); } };
  const known = txt(ctx.key, 200);
  const board = typeof ctx.board === 'string' ? ctx.board.slice(0, 2500) : '';
  const E = { write: known ? (env.OA_THINK_ANCHORED || 'none') : (env.OA_THINK_WRITE || 'low'), check: env.OA_THINK_CHECK || 'low', solve: env.OA_THINK_SOLVE || 'default' };
  // Who writes: for doubts / explain / re-teach (answer known), fast models that really stop thinking when told;
  // for new questions, the main model with room to think.
  const writers = known ? fastModels(env, !!image, model) : [model];
  const task = mode === 'doubt' ? `Problem:\n${q || '(in the photo)'}\n\nThe student's doubt: ${ctx.doubt || ''}` : `Problem:\n${q || '(in the photo)'}`;

  const ck = await cacheKey(mode, lang, q, image, ctx);
  if (ck) { const hit = await cacheGet(env, ck); if (hit) { ms.total = Date.now() - T0; return { ok: true, lesson: hit, verified: true, cached: true, ms }; } }

  // Blind independent solve, started now, in parallel with the lesson (new questions only).
  const solveP = !known && mode === 'lesson'
    ? askStream(env, rmodel, [{ role: 'user', content: withImg(`${task}\n\n${SOLVE}`) }], 0, ping, 16000, { effort: E.solve, cap: 100000, info: (ms.solveInfo = {}) }).then(v => { ms.solve = Date.now() - T0; return v; }).catch(() => null)
    : null;

  let feedback = '';
  for (let attempt = 1; attempt <= 2; attempt++) {
    const t1 = Date.now();
    const prompt = userPrompt(mode, q, ctx) + (known ? `\n\nThe confirmed correct answer to the problem is: ${known}. Everything you teach must agree with it.` : '') +
      (board ? `\n\nThe lesson the student watched (already checked and correct):\n${board}` : '') +
      (feedback ? `\n\nAn examiner rejected your previous lesson for these reasons. Fix them; be careful:\n${feedback}` : '');
    const wi = ms['w' + attempt] = {};
    const raw = await writeWith(env, writers, [{ role: 'system', content: system(lang) }, { role: 'user', content: withImg(prompt) }], attempt === 1 ? 0.4 : 0.2, ping, known, wi);
    const lesson = clean(raw, mode);
    ms['write' + attempt] = Date.now() - t1;
    if (!lesson) { feedback = '- The reply was not valid JSON in the required format.'; continue; }
    const lessonText = [`Title: ${lesson.title}`, `Final answer: ${lesson.answer || '(none)'}`, 'Board lines:', ...lesson.steps.filter(x => x !== '>' && x !== '?'),
      ...(lesson.slip ? [`Shown as the student's slip: ${lesson.slip.lines.join(' ')}`] : []),
      lesson.check ? `Check question: ${lesson.check.q}\nOptions: ${lesson.check.o.map((o, i) => `${i}) ${o}`).join(' | ')}\nTutor's key: ${lesson.check.a}` : 'Check question: (none)'].join('\n');

    let ref = known, src = 'official';
    if (!ref && solveP) { const sv = await solveP; if (sv && typeof sv.final === 'string' && sv.final.trim()) { ref = txt(sv.final, 120); src = 'independent'; } }
    const t2 = Date.now();
    let v = null;
    try {
      v = await askStream(env, rmodel, [{ role: 'user', content: withImg(`${task}\n\n--- LESSON ---\n${lessonText}\n--- END ---\n\n${ref ? CHECK(ref, src, mode) : REVIEW}`) }], 0, ping, 16000, { effort: E.check, cap: 90000, info: (ms['c' + attempt] = {}) });
    } catch { v = null; }
    ms['check' + attempt] = Date.now() - t2;
    if (!v) { feedback = ''; if (attempt === 2) break; continue; }
    const errors = Array.isArray(v.errors) ? v.errors.map(e => txt(e, 200)).filter(Boolean).slice(0, 5) : [];
    // The checker's own verdict decides. "agrees: false" rejects, unless the checker's own stated answer
    // is plainly the same as the lesson's (the same answer written in another form).
    const final = typeof v.final === 'string' && v.final.trim() ? v.final : (ref || '');
    const disagree = !!lesson.answer && mode !== 'doubt' && v.agrees === false && !(typeof v.final === 'string' && v.final.trim() && same(lesson.answer, v.final));
    if (errors.length || disagree) {
      feedback = [...errors.map(e => '- ' + e), ...(disagree ? [`- The correct answer is ${txt(final, 60)}, not ${lesson.answer}.`] : [])].join('\n');
      continue;
    }
    if (lesson.check && !(Number.isInteger(+v.check) && +v.check === lesson.check.a)) lesson.check = null; // never test on an unconfirmed key
    ms.total = Date.now() - T0; ms.attempts = attempt;
    if (ck) await cachePut(env, ck, lesson);
    return { ok: true, lesson, verified: true, ms };
  }
  ms.total = Date.now() - T0;
  return { ok: false, error: 'unverified', ms };
}

// Models that ignore "thinking off" can spend a minute thinking and write nothing. We try fast
// models in order, cut any that keeps thinking after being told not to, and remember which failed.
const BAD = new Map(); // model -> time it last failed, per Worker instance
function fastModels(env, image, main) {
  const list = (env.OA_FAST_MODEL ? env.OA_FAST_MODEL.split(',') : ['DeepSeek-V4.1-Flash', '0G-GLM-5']).map(x => x.trim()).filter(Boolean);
  const TEXT_ONLY = /glm|hy3/i;
  const ok = list.filter(m => !(image && TEXT_ONLY.test(m)) && !(BAD.get(m) > Date.now() - 30 * 60e3));
  return [...new Set([...ok, main])];
}
async function writeWith(env, models, messages, temperature, ping, known, wi) {
  for (const m of models) {
    const info = wi[m] = {};
    const fast = known && m !== models[models.length - 1];
    try {
      const out = await askStream(env, m, messages, temperature, ping, fast ? 6000 : 16000,
        { effort: known ? 'none' : 'low', cap: fast ? 45000 : 90000, maxThink: fast ? 4000 : 0, info });
      if (out && Array.isArray(out.steps)) { wi.by = m; return out; }
      info.err = 'no lesson';
    } catch (e) { info.err = String(e.message || e).slice(0, 60); }
    if (fast) BAD.set(m, Date.now());
  }
  return null;
}

// GET /api/jee/tutor?bench=<ADMIN_TOKEN>: time each model once on a tiny request. Set ADMIN_TOKEN first.
export async function bench(env) {
  const models = [...new Set([...(env.OA_FAST_MODEL ? env.OA_FAST_MODEL.split(',') : []), 'DeepSeek-V4.1-Flash', '0G-GLM-5', 'Hy3', 'auto-lite', modelOf(env)].map(x => x.trim()).filter(Boolean))];
  const msg = [{ role: 'user', content: 'Reply with JSON only: {"steps": ["S:In a concave mirror, 1/v + 1/u = 1/f.", "!f = R/2"]}' }];
  const run = async (m, effort) => { const info = {}; let ok = false; try { const o = await askStream(env, m, msg, 0, null, 3000, { effort, cap: 60000, info }); ok = !!(o && o.steps); } catch (e) { info.err = String(e.message || e).slice(0, 80); } return { model: m, effort, ok, ...info }; };
  return Promise.all(models.flatMap(m => [run(m, 'none'), run(m, 'default')]));
}

const SOLVE = `Solve this JEE problem yourself, carefully. Reply with one JSON object only: {"final": "<the final answer in a few characters: option text, number with unit, or expression>"}`;
const CHECK = (ref, src, mode) => `You are a strict JEE examiner. A tutor wrote the ${mode === 'doubt' ? 'answer to a student\'s doubt' : 'lesson'} below. Nothing reaches the student unless you pass it.
The correct final answer to the original problem${src === 'official' ? ' (confirmed)' : ' (from an independent solve)'} is: ${ref}
You do not need to re-solve the whole problem. Instead:
1. Check every line for mathematical, scientific, factual or logical errors, including wrong formulas, arithmetic, units, signs and misleading statements, and anything that contradicts the correct answer to the original problem. Ignore style and language.${mode === 'doubt' ? '\n   A doubt answer may work a separate example with its own numbers: check that example on its own terms. Its result is not an error just because it differs from the original problem\'s answer.' : ''}
2. "agrees": true if the lesson's final answer says the same as the correct answer in any form, false if it differs, null if the lesson has no single final answer.
3. Solve the check question yourself and give the index of the correct option.
Reply with one JSON object only: {"final": "<the correct answer>", "agrees": true | false | null, "errors": ["<one short line per real error; empty if none>"], "check": <index 0-3, or null if there is no check question>}`;

// Cache of lessons that passed the check. Not for photos or "explain differently" (that must differ each time).
const norm = s => String(s || '').toLowerCase().replace(/<[^>]+>/g, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
async function cacheKey(mode, lang, q, image, ctx) {
  if (image || mode === 'again' || !q) return null;
  const raw = [mode, lang, norm(q), norm(ctx.doubt), norm(ctx.key), mode === 'reteach' ? JSON.stringify([ctx.check && ctx.check.q, ctx.chosen]) : ''].join('|');
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
let cacheReady = false;
async function cacheInit(db) { if (!cacheReady) { await db.prepare('CREATE TABLE IF NOT EXISTS tutor_cache (k TEXT PRIMARY KEY, v TEXT NOT NULL, at INTEGER NOT NULL)').run(); cacheReady = true; } }
async function cacheGet(env, k) {
  if (!env.JEE_DB) return null;
  try { await cacheInit(env.JEE_DB); const r = await env.JEE_DB.prepare('SELECT v, at FROM tutor_cache WHERE k = ?1').bind(k).first();
    return r && Date.now() - r.at < 30 * 864e5 ? JSON.parse(r.v) : null; } catch { return null; }
}
async function cachePut(env, k, lesson) {
  if (!env.JEE_DB) return;
  try { await cacheInit(env.JEE_DB); await env.JEE_DB.prepare('INSERT OR REPLACE INTO tutor_cache (k, v, at) VALUES (?1, ?2, ?3)').bind(k, JSON.stringify(lesson), Date.now()).run(); } catch {}
}

const cap = env => Math.max(1, parseInt(env.FREE_PER_DAY || '15', 10) || 15);
async function useOne(request, env) {
  if (!env.JEE_DB) return cap(env);
  const ip = request.headers.get('cf-connecting-ip') || '0';
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode((env.TUTOR_SALT || 'samjho') + ip));
  const who = [...new Uint8Array(buf)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
  const day = new Date().toISOString().slice(0, 10);
  await env.JEE_DB.prepare('CREATE TABLE IF NOT EXISTS tutor_usage (day TEXT NOT NULL, who TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, who))').run();
  const r = await env.JEE_DB.prepare('INSERT INTO tutor_usage (day, who, n) VALUES (?1, ?2, 1) ON CONFLICT(day, who) DO UPDATE SET n = n + 1 RETURNING n')
    .bind(day, who).first();
  return cap(env) - (r ? r.n : 1);
}

// How hard the model may think. DeepSeek V4 thinks at "high" by default, which can take 100+ s.
// Providers spell the switch differently, so we send the common forms and drop them if rejected.
const thinkParams = e => !e || e === 'default' ? {}
  : e === 'none' ? { thinking: { type: 'disabled' }, reasoning: { enabled: false }, reasoning_effort: 'none' }
  : { reasoning_effort: e, reasoning: { effort: e } };
async function askStream(env, model, messages, temperature, onThink, maxTokens = 8000, opt = {}) {
  const url = base(env).replace(/\/+$/, '') + '/chat/completions';
  const ac = new AbortController(), info = opt.info || {}, t0 = Date.now();
  let idle; const poke = () => { clearTimeout(idle); idle = setTimeout(() => ac.abort(), 45000); };
  const hard = setTimeout(() => { info.cut = 'time'; ac.abort(); }, opt.cap || 90000);
  const extra = thinkParams(opt.effort);
  const call = (fmt, ext) => fetch(url, {
    method: 'POST', signal: ac.signal,
    headers: { 'content-type': 'application/json', authorization: 'Bearer ' + env.OA_KEY },
    body: JSON.stringify({ model, messages, temperature, max_tokens: maxTokens, stream: true, ...(ext ? extra : {}), ...(fmt ? { response_format: { type: 'json_object' } } : {}) }),
  });
  poke();
  try {
    const hasExtra = Object.keys(extra).length > 0;
    let r = await call(true, hasExtra); info.p = hasExtra ? 'think:' + opt.effort : 'plain';
    if (r.status === 400) { r = await call(false, hasExtra); }                       // some models reject response_format
    if (r.status === 400 && hasExtra) { r = await call(false, false); info.p = 'think-param-rejected'; } // or the thinking switch
    if (!r.ok) throw new Error('upstream ' + r.status + ' ' + (await r.text()).slice(0, 120));
    if (!(r.headers.get('content-type') || '').includes('event-stream')) { // provider ignored stream:true
      const j = await r.json(), ch = j?.choices?.[0] || {}, msg = ch.message || {};
      info.f = ch.finish_reason; info.r = (msg.reasoning_content || '').length; info.c = (msg.content || '').length;
      return parseJSON(msg.content || msg.reasoning_content || '');
    }
    const rd = r.body.getReader(), dec = new TextDecoder();
    let buf = '', content = '', reasoning = '';
    for (;;) {
      const { value, done } = await rd.read(); if (done) break; poke();
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (!line.startsWith('data:')) continue;
        const d = line.slice(5).trim(); if (d === '[DONE]') continue;
        let j; try { j = JSON.parse(d); } catch { continue; }
        const c0 = j?.choices?.[0] || {}, delta = c0.delta || {};
        if (c0.finish_reason) info.f = c0.finish_reason;
        const th = delta.reasoning_content || delta.reasoning || '';
        if (th && typeof th === 'string') { reasoning += th; onThink && onThink(th);
          if (opt.maxThink && !content && reasoning.length > opt.maxThink) { info.cut = 'overthink'; info.r = reasoning.length; ac.abort(); throw new Error('overthink'); } }
        if (delta.content) content += delta.content;
      }
    }
    info.r = reasoning.length; info.c = content.length;
    return parseJSON(content || reasoning);
  } finally { clearTimeout(idle); clearTimeout(hard); info.ms = Date.now() - t0; }
}

function parseJSON(s) {
  s = String(s).replace(/^```(?:json)?\s*|\s*```$/g, '').trim();
  try { return JSON.parse(s); } catch {}
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a >= 0 && b > a) { try { return JSON.parse(s.slice(a, b + 1)); } catch {} }
  return null;
}

const SUB = { '₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9','ₓ':'x','ᵧ':'y','ₐ':'a','ₑ':'e','ₒ':'o','ᵢ':'i','ⱼ':'j','ₖ':'k','ₙ':'n','ₘ':'m','ₚ':'p','ₛ':'s','ₜ':'t','₊':'+','₋':'-' };
const plain = s => s.replace(/[₀-₉ₓᵧₐₑₒᵢⱼₖₙₘₚₛₜ₊₋]/g, c => SUB[c] || c).replace(/(\w)_\{?(\w+)\}?/g, '$1$2').replace(/\\\(|\\\)|\$/g, '');
const txt = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
function clean(o, mode) {
  if (!o || !Array.isArray(o.steps)) return null;
  let steps = o.steps.filter(s => typeof s === 'string').map(s => txt(s, 160)).filter(Boolean).slice(0, 60)
    .map(plain).map(s => s.startsWith('#') ? '#' + txt(s.slice(1), 27) : s.startsWith('!') ? '!' + txt(s.slice(1), 54) : s);
  const slip = o.slip && Array.isArray(o.slip.lines) ? { say: txt(o.slip.say, 160), lines: o.slip.lines.slice(0, 2).map(l => txt(plain(String(l)), 38)).filter(Boolean) } : null;
  if (!(mode === 'reteach' && slip && slip.lines.length)) steps = steps.filter(s => s !== '?');
  if (!steps.some(s => !s.startsWith('S:'))) return null;
  if (!steps[0].startsWith('S:')) steps.unshift('S:Let’s work through it.');
  const subject = UNITS[o.subject] ? o.subject : 'Other';
  const unit = subject !== 'Other' && UNITS[subject].includes(o.unit) ? o.unit : '';
  let check = null;
  const c = o.check;
  if (mode !== 'doubt' && c && Array.isArray(c.o) && c.o.length === 4 && Number.isInteger(+c.a) && +c.a >= 0 && +c.a < 4 && c.q) {
    const opts = c.o.map(x => txt(plain(String(x)), 120));
    if (new Set(opts).size === 4) check = { q: txt(plain(String(c.q)), 400), o: opts, a: +c.a, why: txt(plain(String(c.why || '')), 300) };
  }
  return { title: txt(plain(String(o.title || '')), 40) || 'Lesson', subject, unit, answer: txt(o.answer, 60), steps, check, slip: mode === 'reteach' ? slip : null };
}

// Do two short answers agree? Numbers within 1%, otherwise normalised text.
function same(a, b) {
  const n = s => String(s).toLowerCase().replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/[()[\]{}]/g, '');
  const num = s => { const t = n(s), f = t.match(/(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)/); if (f && +f[2]) return +f[1] / +f[2]; const m = t.match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; };
  const x = num(a), y = num(b);
  if (x !== null && y !== null) return Math.abs(x - y) <= 0.01 * Math.max(Math.abs(x), Math.abs(y), 1e-9);
  return n(a) === n(b) || n(a).includes(n(b)) || n(b).includes(n(a));
}

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
