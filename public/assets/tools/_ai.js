/* Shared helpers for the AI tools: model prices, token counting and small formatters.
   OpenAI counts are exact (o200k_base, the tokenizer behind GPT-4o and GPT-5 models). Claude and Gemini don't publish
   browser tokenizers, so their counts are estimates from the OpenAI count. Prices: USD per 1M tokens, standard tier,
   checked 9 December 2026 against openai.com/api/pricing and platform.claude.com/docs/en/about-claude/pricing. */
window.AI = (() => {
const U = window.MHU;
const PRICES = [
  // id, label, provider, input, cached input, output, context window (tokens), note
  {id: "gpt-5.5", label: "GPT-5.5", p: "OpenAI", in: 5, cache: 0.5, out: 30, ctx: 270000},
  {id: "gpt-5.4", label: "GPT-5.4", p: "OpenAI", in: 2.5, cache: 0.25, out: 15, ctx: 270000},
  {id: "gpt-5.4-mini", label: "GPT-5.4 mini", p: "OpenAI", in: 0.75, cache: 0.075, out: 4.5, ctx: 270000},
  {id: "gpt-5.4-nano", label: "GPT-5.4 nano", p: "OpenAI", in: 0.2, cache: 0.02, out: 1.25, ctx: 270000},
  {id: "claude-opus-5-5", label: "Claude Opus 5.5", p: "Anthropic", in: 4, cache: 0.2, out: 20, ctx: 1000000},
  {id: "claude-sonnet-5-5", label: "Claude Sonnet 5.5", p: "Anthropic", in: 2, cache: 0.1, out: 10, ctx: 1000000},
  {id: "claude-haiku-5-5", label: "Claude Haiku 5.5", p: "Anthropic", in: 0.1, cache: 0.01, out: 0.5, ctx: 1000000, note: "Prompts up to 100K tokens. Above that: $0.50 in, $2.50 out."},
];
// Gemini prices are mid-change (promotional rates end 31 Dec 2026), so Google models use the custom price fields.
const CHECKED = "9 December 2026";
// Estimates relative to OpenAI's o200k count, for languages like English and code. Claude's tokenizer produces more tokens than o200k.
const RATIO = {OpenAI: 1, Anthropic: 1.2, Other: 1.05};

let tokP = null;
const loadTok = () => tokP || (tokP = new Promise((ok, bad) => {
  if (window.GPTTok) return ok(window.GPTTok);
  const s = document.createElement("script"); s.src = U.root + "assets/vendor/o200k.min.js"; s.async = true;
  s.onload = () => ok(window.GPTTok); s.onerror = () => { tokP = null; bad(new Error("The tokenizer couldn't load. Check your connection and try again.")); };
  document.head.appendChild(s);
}));
// Fast estimate while the tokenizer loads (about 4 characters per token for English)
const rough = s => Math.ceil((s || "").length / 4);
const count = async s => (await loadTok()).count(s || "");
const forModel = (openaiTokens, m) => Math.round(openaiTokens * (RATIO[m.p] || 1));
const usd = x => x === 0 ? "$0" : x < 0.01 ? "$" + x.toPrecision(2) : x < 100 ? "$" + x.toFixed(2) : "$" + Math.round(x).toLocaleString("en-US");
const num = n => Math.round(n).toLocaleString("en-US");
const kfmt = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + "M" : n >= 1e3 ? (n / 1e3).toFixed(n >= 1e4 ? 0 : 1) + "K" : String(n);
const modelSelect = (sel, def = "claude-sonnet-5-5") => {
  sel.innerHTML = ["OpenAI", "Anthropic"].map(p => `<optgroup label="${p}">` + PRICES.filter(m => m.p === p).map(m => `<option value="${m.id}"${m.id === def ? " selected" : ""}>${m.label}</option>`).join("") + "</optgroup>").join("")
    + '<optgroup label="Other"><option value="custom">Gemini or another model (enter prices)</option></optgroup>';
};
// "custom" reads prices from #aiIn / #aiOut / #aiCache when the page has them
const model = id => {
  if (id === "custom") { const v = s => Math.max(0, parseFloat((document.querySelector(s) || {}).value) || 0);
    return {id, label: "Custom model", p: "Other", in: v("#aiIn"), cache: v("#aiCache"), out: v("#aiOut"), ctx: 1000000}; }
  return PRICES.find(m => m.id === id) || PRICES[0];
};
const debounce = (fn, ms = 250) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
return {PRICES, CHECKED, RATIO, loadTok, count, rough, forModel, usd, num, kfmt, modelSelect, model, debounce};
})();
