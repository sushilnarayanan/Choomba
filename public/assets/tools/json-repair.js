/* JSON repair: fix the broken JSON that LLMs return (code fences, prose around it, trailing commas, single quotes,
   comments, Python literals, unquoted keys, smart quotes, cut-off output) and validate it. */
(() => {
const $ = s => document.querySelector(s);
const repair = (input) => {
  const fixes = [];
  let s = input;
  const note = m => { if (!fixes.includes(m)) fixes.push(m); };
  // 1. take the JSON out of code fences or surrounding prose
  const fence = s.match(/```(?:json|JSON|jsonc)?\s*([\s\S]*?)```/);
  if (fence) { s = fence[1]; note("Removed the ``` code fence"); }
  const start = s.search(/[\[{]/);
  if (start > 0 && /\S/.test(s.slice(0, start))) { s = s.slice(start); note("Removed text before the JSON"); }
  // 2. smart quotes
  if (/[“”‘’]/.test(s)) { s = s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'"); note("Replaced curly quotes"); }
  // 3. walk the text, rebuilding strings and tracking brackets
  let out = "", stack = [], i = 0, inStr = false, q = "", end = -1;
  const n = s.length;
  while (i < n) {
    const c = s[i];
    if (inStr) {
      if (c === "\\") { out += c + (s[i + 1] || ""); i += 2; continue; }
      if (c === q) { out += '"'; inStr = false; i++; continue; }
      if (c === '"' && q === "'") { out += '\\"'; i++; continue; }
      if (c === "\n") { out += "\\n"; note("Escaped line breaks inside strings"); i++; continue; }
      if (c === "\t") { out += "\\t"; i++; continue; }
      out += c; i++; continue;
    }
    if (c === '"' || c === "'") { if (c === "'") note("Changed single quotes to double quotes"); inStr = true; q = c; out += '"'; i++; continue; }
    if (c === "/" && s[i + 1] === "/") { const e = s.indexOf("\n", i); i = e < 0 ? n : e; note("Removed comments"); continue; }
    if (c === "/" && s[i + 1] === "*") { const e = s.indexOf("*/", i + 2); i = e < 0 ? n : e + 2; note("Removed comments"); continue; }
    if (c === "#" ) { const e = s.indexOf("\n", i); i = e < 0 ? n : e; note("Removed comments"); continue; }
    if (c === "{" || c === "[") { stack.push(c); out += c; i++; continue; }
    if (c === "}" || c === "]") {
      out = out.replace(/,\s*$/, m => { note("Removed trailing commas"); return ""; });
      stack.pop(); out += c; i++;
      if (!stack.length) { end = i; break; }
      continue;
    }
    // bare words: true/false/null, Python literals, unquoted keys
    const w = s.slice(i).match(/^[A-Za-z_$][\w$-]*/);
    if (w) {
      const word = w[0], after = s.slice(i + word.length).match(/^\s*:/);
      if (after) { out += JSON.stringify(word); note("Quoted unquoted keys"); }
      else if (word === "True" || word === "False") { out += word.toLowerCase(); note("Converted Python True/False"); }
      else if (word === "None" || word === "undefined" || word === "NaN") { out += "null"; note(`Converted ${word} to null`); }
      else if (/^(true|false|null)$/.test(word)) out += word;
      else { out += JSON.stringify(word); note("Quoted bare words"); }
      i += word.length; continue;
    }
    // missing commas between values: "a" "b" or } {
    out += c; i++;
  }
  const rest = end >= 0 ? s.slice(end).trim() : "";
  if (rest) note("Removed text after the JSON");
  // 4. cut-off output: close what's still open
  if (inStr) { out += '"'; note("Closed a cut-off string"); }
  if (stack.length) {
    out = out.replace(/,\s*$/, "").replace(/:\s*$/, ": null").replace(/,\s*"[^"]*"\s*$/, "");
    while (stack.length) out += stack.pop() === "{" ? "}" : "]";
    note("Closed brackets left open (the output was cut off)");
  }
  // 5. missing commas between adjacent values
  out = out.replace(/("|\d|true|false|null|[}\]])(\s+)(?=["{\[])/g, (m, a, ws) => { note("Added missing commas"); return a + "," + ws; });
  return {text: out, fixes};
};
const run = () => {
  const src = $("#jrIn").value, st = $("#jrStatus");
  if (!src.trim()) { $("#jrOut").value = ""; FT.say(st, ""); $("#jrFixes").innerHTML = ""; return; }
  try { const v = JSON.parse(src); $("#jrOut").value = JSON.stringify(v, null, +$("#jrIndent").value || 0); FT.say(st, "Already valid JSON. Nothing to fix.", "ok"); $("#jrFixes").innerHTML = ""; return; } catch (e) {}
  const r = repair(src);
  try {
    const v = JSON.parse(r.text);
    $("#jrOut").value = JSON.stringify(v, null, +$("#jrIndent").value || 0);
    FT.say(st, `Fixed. ${r.fixes.length} kind${r.fixes.length === 1 ? "" : "s"} of problem repaired.`, "ok");
  } catch (e) {
    $("#jrOut").value = r.text;
    FT.say(st, "Still not valid after repair: " + e.message + ". The best attempt is below.", "err");
  }
  $("#jrFixes").innerHTML = r.fixes.map(f => `<li>${MHU.esc(f)}</li>`).join("");
};
$("#jrIn").addEventListener("input", AI.debounce(run, 200));
$("#jrIndent").addEventListener("change", run);
$("#jrCopy").addEventListener("click", () => MHU.copy($("#jrOut").value).then(() => FT.say($("#jrStatus"), "Copied.", "ok")));
$("#jrSample").addEventListener("click", () => { $("#jrIn").value = "Sure! Here's the JSON you asked for:\n\n```json\n{\n  name: 'Choomba',\n  'tools': 58,\n  \"free\": True,\n  \"tags\": [\"pdf\", \"salary\",],  // trailing comma\n  \"owner\": None,\n  \"notes\": \"Line one\nline two\",\n  \"next\": {\"step\": \"ship\", \"eta\": \n```\n\nLet me know if you need anything else!"; run(); });
window.JSONRepair = repair;
})();
