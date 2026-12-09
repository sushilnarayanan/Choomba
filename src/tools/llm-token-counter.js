/* Token counter: exact OpenAI (o200k) tokens, estimates for Claude, and what the text costs per call. */
(() => {
const {$, $$} = {$: s => document.querySelector(s), $$: s => [...document.querySelectorAll(s)]};
const txt = $("#tcText"), sel = $("#tcModel"), stats = $("#tcStats"), note = $("#tcNote");
AI.modelSelect(sel);
const custom = () => { $("#tcCustom").hidden = sel.value !== "custom"; };
let last = 0;
const show = (tok, exact) => {
  const m = AI.model(sel.value), t = AI.forModel(tok, m), out = Math.max(0, +$("#tcOut").value || 0), s = txt.value;
  const call = (t * m.in + out * m.out) / 1e6;
  const rows = [
    [AI.num(s.length), "characters"], [AI.num((s.match(/\S+/g) || []).length), "words"],
    [AI.num(tok), exact ? "OpenAI tokens (exact, o200k)" : "tokens (rough, loading tokenizer…)"],
    [AI.num(t), m.p === "OpenAI" ? `tokens for ${m.label}` : `tokens for ${m.label} (estimate)`],
    [AI.usd(call), `per call (${AI.num(t)} in + ${AI.num(out)} out)`, true],
    [AI.usd(call * 1000), "per 1,000 calls"],
    [(t / m.ctx * 100).toFixed(t / m.ctx < 0.01 ? 2 : 1) + "%", `of the ${AI.kfmt(m.ctx)} context window`]];
  stats.innerHTML = rows.map(([v, l, hi]) => `<div class="counter${hi ? " on" : ""}"><b>${v}</b><small>${l}</small></div>`).join("");
  note.textContent = m.note || (m.p === "OpenAI" ? "" : "Claude counts are estimated from the OpenAI count. Claude's tokenizer usually produces about 20% more tokens for English text and code.");
};
const run = AI.debounce(async () => {
  const s = txt.value; show(AI.rough(s), false);
  try { last = await AI.count(s); show(last, true); } catch (e) { note.textContent = e.message; }
}, 200);
[txt, $("#tcOut"), sel, ...$$("#tcCustom input")].forEach(el => el.addEventListener("input", () => { custom(); run(); }));
sel.addEventListener("change", () => { custom(); run(); });
FT.drop($("#tcFile"), async fs => { txt.value = (await Promise.all(fs.map(f => f.text()))).join("\n\n"); run(); });
custom(); run();
})();
