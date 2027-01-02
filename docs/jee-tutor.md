# Samjho live tutor: setup

The Ask tab calls `functions/api/jee/tutor.js`, which calls OpenAdapter (OpenAI-compatible).

## 1. Variables (Workers & Pages → musthire → Settings → Variables and Secrets)

The site is a Worker (config in `wrangler.jsonc`, entry `worker/index.js`). Only `/api/*` runs code; everything else is served straight from `public/`. Dashboard variables survive deploys because of `keep_vars`.

Set these for **Production** and **Preview**:

| Name | Type | Value |
|---|---|---|
| `OA_KEY` | Secret | your OpenAdapter API key |
| `OA_BASE_URL` | Text | OpenAdapter base URL, e.g. `https://api.openadapter.in` (`/v1` is added if missing; `OA_Base_URL` and `OA_ENDPOINT` also work) |
| `OA_MODEL` | Text | optional: overrides the default model `DeepSeek-V4-Flash-Vision` (used for text and photos) |
| `FREE_PER_DAY` | Text | free questions per person per day (default 15) |
| `TUTOR_SALT` | Secret | any long random string (hashes visitor IPs) |

Without `OA_KEY` and `OA_BASE_URL` the tutor answers "not switched on yet".

## 2. Database (for the daily free limit)

Create a D1 database, run `docs/jee-schema.sql` once in its console, then add it to `wrangler.jsonc` as `d1_databases` with binding `JEE_DB` (a binding added only in the dashboard is replaced on the next deploy).
Without it the app works, but there is no daily cap.

## 3. How a question is answered

1. The model writes a board lesson (steps in the `flow.js` format) plus a multiple-choice check question, in the chosen language.
2. A second, independent call solves the problem again and answers the check question.
3. If the final answers disagree, the board shows a "couldn't double-check" warning. If the check question's key disagrees, the check question is dropped rather than shown.
4. Each lesson costs 2 model calls; "Explain differently", doubts and re-teaching cost 1–2 more.

Modes: `lesson`, `again` (explain differently), `doubt` (typed mid-lesson, also works on the real JEE questions), `reteach` (after a wrong check answer: finds the slip, shows it in red, gives a new check).

## How an answer is checked before the student sees it

1. The tutor solves the question and writes the board lesson.
2. A separate examiner call solves it again on its own, checks every line, and solves the check question.
3. If the examiner finds a mistake or a different answer, the lesson is rewritten once with its notes and checked again.
4. If it still fails, nothing is shown: the student gets "We couldn't confirm a correct lesson" (`error: unverified`).
5. A check question whose answer key the examiner doesn't confirm is dropped.

The API streams NDJSON (`application/x-ndjson`): `{t:"ping"}` every few seconds to keep the connection open, then one `{t:"done",...}`. It sends no stages or model working, so the student never sees the review or a rejected draft. While it waits, the board shows friendly steps that tick by time ("Reading your question", "Picking out the concepts and formulas it needs", ...), and after 50 s a "tough one" note.

## Samjho Pro: trial, passes and the paywall

Pro stays **off** (everything free, old daily cap per IP) until `DODO_PRODUCT_JAN` or `DODO_PRODUCT_APR` is set.

**How it works**
- First visit: the browser makes a random device ID. That device gets a 48-hour trial with 5 AI questions (new questions and doubts count; "explain differently" and re-teaching a slip don't; a lesson we couldn't confirm is refunded). One network gets at most 10 trial questions per 48 hours.
- After the trial: a hard paywall on every tab. Pay → Dodo emails a licence key → the student pastes it (or opens `choomba.site/jee/?key=KEY`).
- The key is activated on that device through Dodo's public `/licenses/activate` (no Dodo API key needed). The product ID tells us which pass it is. Access ends 31 Jan 2027 (January pass) or 30 Apr 2027 (April pass), whatever Dodo's licence length says. Keys are re-checked with Dodo's `/licenses/validate` every 6 hours, so a refunded key stops working within 6 hours.
- Fair use: 100 AI calls per key per day (`PRO_DAILY`).

**Dodo setup**
1. Entitlements → + → License Key. Activation limit **3**. License length: **60 days** for January, **150 days** for April (longer than our end dates, so our dates decide).
2. Two one-time products: "Samjho Pro until JEE Main January" ₹300, "Samjho Pro until JEE Main April" ₹600, each with that licence entitlement attached.
3. Each product's payment link, with the redirect / return URL set to `https://choomba.site/jee/?paid=1`.

**Cloudflare variables (Text)**

| Name | Value |
|---|---|
| `DODO_PRODUCT_JAN` / `DODO_PRODUCT_APR` | product IDs (`pdt_…`) |
| `DODO_LINK_JAN` / `DODO_LINK_APR` | payment-link URLs |
| `SUPPORT_EMAIL` | shown on the paywall |
| `DODO_MODE` | `test` only while testing with Dodo test-mode products |
| optional | `PASS_JAN_END`, `PASS_APR_END`, `PASS_JAN_SALE_END`, `TRIAL_HOURS`, `TRIAL_AI`, `PRO_DAILY` |

The D1 database (`JEE_DB`, name `samjho`) is created automatically on deploy; tables are created on first use.

**Limits to know**
- The AI is enforced on the server. The question bank and mocks are static files, so the paywall on them is in the app: a technical user could read the files directly.
- Clearing browser storage gives a new trial, capped per network as above.

## Speed (still checked before showing)
- Doubts, "explain differently" and re-teaching send the lesson's confirmed answer (`ctx.key`: NTA's key for past-paper questions, or the answer our checker passed). The checker checks every line against it instead of re-solving.
- New questions: the checker's blind solve runs in parallel with the lesson; the line check then uses that answer.
- Lessons that passed are cached in D1 (`tutor_cache`, 30 days); not for photos or "explain differently".
- Every reply logs timings (`ms`) to the browser console (`[samjho] …`) and to Cloudflare Worker logs.
- Thinking effort per step (DeepSeek V4 defaults to high, which took 100+ s per write): writer `low`, doubt/explain/re-teach writer `none` (the checked lesson and its answer are passed in), checker `low`, blind solve default. Override with `OA_THINK_WRITE`, `OA_THINK_ANCHORED`, `OA_THINK_CHECK`, `OA_THINK_SOLVE` (`none|low|high|max|default`). If the provider rejects the switch, the call is retried without it (`p: think-param-rejected` in the timings).
- Hard limits: 90 s per write, 75 s per check, 100 s for the blind solve.
- Timings per call: `w1`/`c1` = `{ms, r: thinking chars, c: answer chars, f: finish reason, p: params used, cut}`.
- Optional models: `OA_FAST_MODEL` (doubt/explain writer), `OA_REVIEW_MODEL` (checker and blind solve).

### Model choice (from live timings, 2 Jan)
`DeepSeek-V4-Flash-Vision` on OpenAdapter accepts the "thinking off" switch but ignores it: a doubt thought ~20,000 characters, wrote nothing and hit the length limit (61 s, twice). So:
- Doubt / explain / re-teach writers: fast models in order (`OA_FAST_MODEL`, comma list; default `DeepSeek-V4.1-Flash,0G-GLM-5`; text-only ones skipped for photos), then the main model. A fast model that thinks past ~4,000 characters after being told not to is cut off and skipped for 30 min.
- Main model writes new questions and does the checks, with room to think (16k tokens).
- Speed test: set `ADMIN_TOKEN`, open `/api/jee/tutor?bench=<ADMIN_TOKEN>`. It times each model once with thinking off and default (`ms`, `r` = thinking chars, `ok`).
