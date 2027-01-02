# Samjho live tutor: setup

The Ask tab calls `functions/api/jee/tutor.js`, which calls OpenAdapter (OpenAI-compatible).

## 1. Variables (Workers & Pages → musthire → Settings → Variables and Secrets)

The site is a Worker (config in `wrangler.jsonc`, entry `worker/index.js`). Only `/api/*` runs code; everything else is served straight from `public/`. Dashboard variables survive deploys because of `keep_vars`.

Set these for **Production** and **Preview**:

| Name | Type | Value |
|---|---|---|
| `OA_KEY` | Secret | your OpenAdapter API key |
| `OA_BASE_URL` | Text | OpenAdapter's OpenAI-compatible base URL, including `/v1` |
| `OA_MODEL` | Text | model id for text questions (a strong reasoning model) |
| `OA_VISION_MODEL` | Text | model id that accepts images (for photo questions) |
| `FREE_PER_DAY` | Text | free questions per person per day (default 15) |
| `TUTOR_SALT` | Secret | any long random string (hashes visitor IPs) |

Without `OA_KEY`, `OA_BASE_URL` and `OA_MODEL` the tutor answers "not switched on yet".

## 2. Database (for the daily free limit)

Create a D1 database, run `docs/jee-schema.sql` once in its console, then add it to `wrangler.jsonc` as `d1_databases` with binding `JEE_DB` (a binding added only in the dashboard is replaced on the next deploy).
Without it the app works, but there is no daily cap.

## 3. How a question is answered

1. The model writes a board lesson (steps in the `flow.js` format) plus a multiple-choice check question, in the chosen language.
2. A second, independent call solves the problem again and answers the check question.
3. If the final answers disagree, the board shows a "couldn't double-check" warning. If the check question's key disagrees, the check question is dropped rather than shown.
4. Each lesson costs 2 model calls; "Explain differently", doubts and re-teaching cost 1–2 more.

Modes: `lesson`, `again` (explain differently), `doubt` (typed mid-lesson, also works on the real JEE questions), `reteach` (after a wrong check answer: finds the slip, shows it in red, gives a new check).
