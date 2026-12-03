/* AI slop checker: highlights overused, AI-sounding words and phrases. Rule-based; runs in the browser. */
(() => {
const U = window.MHU, $ = s => document.querySelector(s);

// [pattern, weight 3 = strong tell / 1 = overused, suggestion]
const RULES = [
  // stock openings and closings
  ["i am writing to (express|apply|submit)( my)?( strong)? interest", 3, "Open with why this role, e.g. \"I'd like to apply for the analyst role because…\""],
  ["i am (excited|thrilled|delighted) to (apply|submit|express)", 3, "Cut it. Start with the most relevant thing you've done."],
  ["i am confident that my (skills|experience|background)", 3, "Show it with an example instead of saying it."],
  ["i would welcome the opportunity", 1, "\"I'd be glad to talk\" or just ask for the interview."],
  ["thank you for (your time and )?consideration", 1, "Fine once, but keep it short."],
  ["in today'?s (fast-paced|ever-changing|rapidly evolving|digital|competitive) (world|landscape|environment|market)", 3, "Delete. Get to your point."],
  ["fast-paced environment", 3, "Say what was fast: \"weekly releases\", \"20 clients at once\"."],
  ["ever-(evolving|changing)", 3, "Delete or name the change."],
  ["(rapidly )?evolving landscape", 3, "Name the actual change."],
  ["(navigate|navigating) the complexities", 3, "\"handle\" or say which problems."],
  ["(a|is a|stands as a) testament to", 3, "\"shows\""],
  ["rich tapestry|tapestry of", 3, "Delete; say the actual mix."],
  ["(delve|delves|delving) into", 3, "\"look at\", \"dig into\", \"study\""],
  ["\\bdelve\\b", 3, "\"look at\", \"dig into\""],
  ["in the realm of|the realm of", 3, "\"in\""],
  ["unlock(ing)? (the )?(full )?potential", 3, "Say what improved, with a number."],
  ["(at|in) the intersection of", 1, "Name both things plainly."],
  ["(it'?s|it is) (worth noting|important to note) that", 3, "Delete; just say it."],
  ["not only (.{3,60}?) but also", 1, "Often padding. Try two short sentences."],
  ["(i am|i'm) passionate about", 1, "Show it: what have you built or done because of it?"],
  ["proven track record", 3, "Give the record: \"shipped 4 products in 2 years\"."],
  ["results-driven|results-oriented|detail-oriented|self-starter|go-getter|team player|think outside the box", 3, "Empty claim. Replace with evidence."],
  ["dynamic (team|environment|professional|individual)", 3, "Delete \"dynamic\"."],
  ["(highly )?motivated (individual|professional)", 3, "Delete; show motivation with an example."],
  ["wealth of (experience|knowledge)", 3, "Say how many years, doing what."],
  ["(excellent|strong) communication skills", 1, "Show it: \"presented to the board\", \"wrote the onboarding guide\"."],
  ["cutting-edge|state-of-the-art|best-in-class|world-class|game-chang(er|ing)", 3, "Name the technology or the result."],
  ["\\b(spearhead(ed|ing)?)\\b", 3, "\"led\", \"started\""],
  ["\\b(leverag(e|ed|es|ing))\\b", 1, "\"use\", \"used\""],
  ["\\b(utiliz(e|ed|es|ing)|utilis(e|ed|es|ing))\\b", 1, "\"use\", \"used\""],
  ["\\bsynerg(y|ies|ize|istic)\\b", 3, "Say who worked together and what came of it."],
  ["\\bseamless(ly)?\\b", 1, "\"smooth\", or say what made it easy."],
  ["\\brobust\\b", 1, "\"reliable\", or give the number (uptime, load)."],
  ["\\bpivotal\\b", 1, "\"key\", \"important\""],
  ["\\bmeticulous(ly)?\\b", 1, "\"careful\", or show the detail."],
  ["\\bunwavering\\b", 3, "Delete."],
  ["\\b(foster(ed|ing)?)\\b", 1, "\"built\", \"encouraged\""],
  ["\\b(showcas(e|ed|ing))\\b", 1, "\"show\", \"showed\""],
  ["\\b(elevat(e|ed|ing))\\b", 1, "\"improve\", \"raise\""],
  ["\\b(harness(ed|ing)?)\\b", 1, "\"use\""],
  ["\\b(streamlin(e|ed|ing))\\b", 1, "Say what you removed or sped up."],
  ["\\bholistic\\b", 1, "Delete or say \"whole\"."],
  ["\\bmyriad\\b", 1, "\"many\""],
  ["\\bparamount\\b", 1, "\"most important\""],
  ["\\bcommendable\\b|\\bnoteworthy\\b", 1, "Delete."],
  ["\\bembark(ed|ing)? on\\b", 1, "\"start\""],
  ["\\b(adept|well-versed) (at|in)\\b", 1, "\"good at\", or show it."],
  ["\\b(thrive|thriving) in\\b", 1, "Show an example of doing well there."],
  ["\\b(align(s|ed)?) (perfectly )?with\\b", 1, "Say which part of the role matches what you've done."],
  ["\\bkeen eye for\\b", 1, "Show the detail you caught."],
  ["\\b(invaluable|instrumental)\\b", 1, "Say what you did and what changed."],
  ["\\bmoreover\\b|\\bfurthermore\\b|\\badditionally\\b", 1, "\"also\", or start a new sentence."],
];
const RX = RULES.map(([p, w, tip]) => ({re: new RegExp(p, "gi"), w, tip, p}));

function analyse(text) {
  const words = (text.match(/\b[\w'’-]+\b/g) || []).length;
  const hits = [];
  for (const r of RX) for (const m of text.matchAll(r.re)) hits.push({s: m.index, e: m.index + m[0].length, w: r.w, tip: r.tip, text: m[0]});
  hits.sort((a, b) => a.s - b.s || b.e - a.e);
  const kept = []; let end = -1;
  for (const h of hits) if (h.s >= end) { kept.push(h); end = h.e; }
  const dashes = (text.match(/—|–| - /g) || []).length;
  const sentences = text.split(/(?<=[.!?])\s+/).map(s => (s.match(/\b[\w'’-]+\b/g) || []).length).filter(n => n > 2);
  let uniform = 0;
  if (sentences.length >= 6) {
    const mean = sentences.reduce((a, b) => a + b, 0) / sentences.length;
    const sd = Math.sqrt(sentences.reduce((a, b) => a + (b - mean) ** 2, 0) / sentences.length);
    uniform = sd / mean < 0.28 ? 1 : 0;
  }
  const per100 = words ? kept.reduce((a, h) => a + h.w, 0) / words * 100 : 0;
  const dashPer100 = words ? dashes / words * 100 : 0;
  const score = Math.min(100, Math.round(per100 * 9 + Math.max(0, dashPer100 - 0.5) * 12 + uniform * 12));
  return {words, kept, dashes, dashPer100, uniform, score, sentences: sentences.length};
}

const render = (text, r) => {
  $("#slOut").hidden = false;
  const ring = $("#slRing"); ring.style.setProperty("--p", r.score);
  ring.style.setProperty("--c", r.score < 25 ? "var(--mint)" : r.score < 55 ? "var(--yel)" : "var(--pink)");
  $("#slScore").textContent = r.score;
  $("#slHead").textContent = r.score < 25 ? "Reads like a person wrote it" : r.score < 55 ? "Some generic phrasing" : "Reads like a template";
  $("#slSub").textContent = `${r.kept.length} flagged phrase${r.kept.length === 1 ? "" : "s"} in ${r.words} words. 0 is plain and specific; 100 leans heavily on stock phrases. This measures style, not who wrote it.`;
  let html = "", pos = 0;
  for (const h of r.kept) { html += U.esc(text.slice(pos, h.s)) + `<mark class="slop${h.w < 3 ? " mid" : ""}" title="${U.esc(h.tip)}" tabindex="0">${U.esc(text.slice(h.s, h.e))}</mark>`; pos = h.e; }
  $("#slHl").innerHTML = html + U.esc(text.slice(pos));
  const groups = new Map();
  for (const h of r.kept) { const k = h.text.toLowerCase(); const g = groups.get(k) || {text: h.text, tip: h.tip, w: h.w, n: 0}; g.n++; groups.set(k, g); }
  const items = [...groups.values()].sort((a, b) => b.w - a.w || b.n - a.n).map(g =>
    `<li class="${g.w === 3 ? "bad" : "warn"}"><i>${g.w === 3 ? "✕" : "!"}</i><div><b>“${U.esc(g.text)}”${g.n > 1 ? ` ×${g.n}` : ""}</b><span>${U.esc(g.tip)}</span></div></li>`);
  if (r.dashPer100 > 0.8) items.push(`<li class="warn"><i>!</i><div><b>${r.dashes} dashes</b><span>Heavy dash use is a common AI tell. Use commas, full stops or brackets for most of them.</span></div></li>`);
  if (r.uniform) items.push(`<li class="warn"><i>!</i><div><b>Sentences are all about the same length</b><span>Mix short sentences with longer ones. It reads more naturally.</span></div></li>`);
  if (!items.length) items.push(`<li class="ok"><i>✓</i><div><b>Nothing flagged</b><span>No stock phrases found. Check it still has specific details: names, numbers, results.</span></div></li>`);
  $("#slList").innerHTML = items.join("");
};
const run = () => {
  const t = $("#slIn").value;
  if (t.trim().split(/\s+/).length < 15) return U.toast("Paste at least a few sentences.");
  render(t, analyse(t)); U.store.set("slop-draft", t);
};
$("#slRun").addEventListener("click", run);
$("#slSample").addEventListener("click", () => {
  $("#slIn").value = `Dear Hiring Manager,

I am writing to express my strong interest in the Marketing Manager position at your company. In today's fast-paced digital landscape, I am confident that my skills and proven track record make me an ideal fit.

As a results-driven professional with a wealth of experience, I have spearheaded cross-functional initiatives that leveraged data to unlock growth. I am passionate about crafting seamless customer journeys and fostering a culture of innovation. My meticulous attention to detail is a testament to my commitment to excellence.

Moreover, I thrive in dynamic environments and am adept at navigating the complexities of an ever-evolving market. I would welcome the opportunity to delve into how I can elevate your brand.

Thank you for your time and consideration.`;
  run();
});
const draft = U.store.get("slop-draft", ""); if (draft) $("#slIn").value = draft;
})();
