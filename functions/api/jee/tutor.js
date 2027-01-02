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
  if (mode === 'doubt') return `${Q}\n\nWhile watching the lesson "${ctx.title || ''}" the student asked: "${ctx.doubt || ''}". Teach only that doubt, in 6 to 14 steps. Set "answer" to empty.`;
  if (mode === 'reteach') {
    const c = ctx.check || {};
    return `${Q}\n\nThe student then got this check question wrong:\n${c.q || ''}\nOptions: ${(c.o || []).map((o, i) => `${i}) ${o}`).join(' | ')}\nCorrect: ${c.a}. The student chose: ${ctx.chosen}.\n` +
      `Work out what misunderstanding leads to that choice. Teach that exact gap. Put a "?" step where the board should show their slip, and add "slip": {"say": "<one spoken sentence naming their mistake>", "lines": ["<two lines, each at most 38 characters>"]} to the JSON. Then give a fresh check question.`;
  }
  return Q;
}

const VERIFY = `Solve the problem yourself, independently and carefully. Then answer the check question.
Only after that, compare your final answer with the proposed answer below: "agrees" is true if they say the same thing in any form (same value, equivalent expression, same conclusion), false if they differ, null if the problem has no single answer.
Reply with one JSON object only: {"final": "<your final answer in a few characters>", "check": <index 0-3 of the correct option>, "agrees": true | false | null}`;

// GET tells the page whether the tutor is switched on, so it can fall back to practice if not.
export async function onRequestGet({ env }) {
  return json({ ok: true, on: ready(env) });
}

export async function onRequestPost({ request, env }) {
  if (!ready(env)) return json({ ok: false, error: 'not_configured' }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ ok: false, error: 'bad_json' }, 400); }
  const mode = ['lesson', 'again', 'reteach', 'doubt', 'verify'].includes(body.mode) ? body.mode : 'lesson';
  const lang = LANGS[body.lang] ? body.lang : 'en';
  const q = String(body.q || '').slice(0, 2000).trim();
  const image = typeof body.image === 'string' && /^data:image\/(png|jpe?g|webp);base64,/.test(body.image) && body.image.length < 4.5e6 ? body.image : null;
  const ctx = body.ctx && typeof body.ctx === 'object' ? body.ctx : {};
  if (!q && !image) return json({ ok: false, error: 'empty' }, 400);
  const model = modelOf(env);

  // Second, independent solve. The page asks for it while the lesson is already playing, so the student
  // doesn't wait for it. Only lessons this server produced can be verified (signed token, 20 minutes).
  if (mode === 'verify') {
    const L = { answer: txt(ctx.answer, 60), check: ctx.check || null };
    if (!(await validToken(env, ctx.ts, L, ctx.token))) return json({ ok: false, error: 'bad_token' }, 403);
    let verified = null, checkOk = !!L.check;
    try {
      const vq = `${q ? 'Problem:\n' + q : 'The problem is in the photo.'}\n\nCheck question:\n${L.check ? L.check.q + '\nOptions: ' + L.check.o.map((o, i) => `${i}) ${o}`).join(' | ') : '(none)'}\n\n${VERIFY}\n\nProposed answer: ${L.answer || '(none)'}`;
      const vc = image ? [{ type: 'text', text: vq }, { type: 'image_url', image_url: { url: image } }] : vq;
      const v = await ask(env, model, [{ role: 'user', content: vc }], 0);
      if (L.answer && v) {
        if (v.agrees === true || v.agrees === false) verified = v.agrees || (typeof v.final === 'string' && v.final.trim() ? same(L.answer, v.final) : false);
        else if (typeof v.final === 'string' && v.final.trim()) verified = same(L.answer, v.final) || null;
      }
      if (L.check && v && Number.isInteger(+v.check)) checkOk = +v.check === L.check.a;
      else if (L.check) checkOk = false; // couldn't confirm the key: don't test on it
    } catch { checkOk = false; }
    return json({ ok: true, verified, checkOk });
  }

  const left = await useOne(request, env);
  if (left < 0) return json({ ok: false, error: 'limit', limit: cap(env) }, 429);
  const content = image ? [{ type: 'text', text: userPrompt(mode, q, ctx) }, { type: 'image_url', image_url: { url: image } }] : userPrompt(mode, q, ctx);
  let lesson;
  try {
    lesson = clean(await ask(env, model, [{ role: 'system', content: system(lang) }, { role: 'user', content }], 0.4), mode);
  } catch (e) {
    return json({ ok: false, error: 'model', detail: String(e.message || e).slice(0, 200) }, 502);
  }
  if (!lesson) return json({ ok: false, error: 'bad_lesson' }, 502);
  const needsCheck = mode !== 'doubt' && !!(lesson.answer || lesson.check);
  const ts = Date.now();
  return json({ ok: true, lesson, verified: null, left, verify: needsCheck ? { ts, token: await sign(env, ts, lesson) } : null });
}

async function sign(env, ts, L) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode('v1:' + (env.TUTOR_SALT || env.OA_KEY)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const msg = `${ts}|${L.answer || ''}|${JSON.stringify(L.check || null)}`;
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(msg)))].map(b => b.toString(16).padStart(2, '0')).join('');
}
async function validToken(env, ts, L, token) {
  ts = +ts;
  if (!ts || Date.now() - ts > 20 * 60e3 || typeof token !== 'string') return false;
  return (await sign(env, ts, L)) === token;
}

const cap = env => Math.max(1, parseInt(env.FREE_PER_DAY || '15', 10) || 15);
async function useOne(request, env) {
  if (!env.JEE_DB) return cap(env);
  const ip = request.headers.get('cf-connecting-ip') || '0';
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode((env.TUTOR_SALT || 'samjho') + ip));
  const who = [...new Uint8Array(buf)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
  const day = new Date().toISOString().slice(0, 10);
  const r = await env.JEE_DB.prepare('INSERT INTO tutor_usage (day, who, n) VALUES (?1, ?2, 1) ON CONFLICT(day, who) DO UPDATE SET n = n + 1 RETURNING n')
    .bind(day, who).first();
  return cap(env) - (r ? r.n : 1);
}

async function ask(env, model, messages, temperature) {
  const url = base(env).replace(/\/+$/, '') + '/chat/completions';
  const call = async withFormat => {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 90000);
    try {
      return await fetch(url, {
        method: 'POST', signal: ac.signal,
        headers: { 'content-type': 'application/json', authorization: 'Bearer ' + env.OA_KEY },
        body: JSON.stringify({ model, messages, temperature, max_tokens: 8000, ...(withFormat ? { response_format: { type: 'json_object' } } : {}) }),
      });
    } finally { clearTimeout(t); }
  };
  let r = await call(true);
  if (r.status === 400) r = await call(false); // some models reject response_format
  if (!r.ok) throw new Error('upstream ' + r.status + ' ' + (await r.text()).slice(0, 120));
  const data = await r.json();
  const msg = data?.choices?.[0]?.message || {};
  return parseJSON(msg.content || msg.reasoning_content || '');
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
