/* JSONL dataset validator for fine-tuning and evals (OpenAI chat format, Claude on Bedrock, or any keys you list),
   with token counts per example and a CSV to JSONL converter. */
(() => {
const $ = s => document.querySelector(s);
let lines = [], name = "dataset";
const ROLES = new Set(["system", "developer", "user", "assistant", "tool"]);
const checkOpenAI = o => {
  const e = [], w = [];
  if (!Array.isArray(o.messages)) return {e: ['No "messages" array'], w};
  if (!o.messages.length) e.push('"messages" is empty');
  o.messages.forEach((m, i) => {
    if (!m || typeof m !== "object") return e.push(`Message ${i + 1} isn't an object`);
    if (!ROLES.has(m.role)) e.push(`Message ${i + 1} has role "${m.role}"`);
    const hasTool = m.role === "assistant" && Array.isArray(m.tool_calls) && m.tool_calls.length;
    if (m.content == null && !hasTool) e.push(`Message ${i + 1} (${m.role}) has no content`);
    else if (typeof m.content === "string" && !m.content.trim() && !hasTool) w.push(`Message ${i + 1} (${m.role}) is empty`);
    if ("weight" in m && ![0, 1].includes(m.weight)) e.push(`Message ${i + 1}: weight must be 0 or 1`);
  });
  if (!o.messages.some(m => m && m.role === "assistant")) e.push("No assistant message to learn from");
  const last = o.messages[o.messages.length - 1];
  if (last && last.role !== "assistant") w.push("Doesn't end with an assistant message");
  return {e, w};
};
const checkClaude = o => {
  const e = [], w = [];
  if ("system" in o && typeof o.system !== "string") e.push('"system" must be a string');
  if (!Array.isArray(o.messages) || !o.messages.length) return {e: e.concat('No "messages" array'), w};
  o.messages.forEach((m, i) => {
    if (!["user", "assistant"].includes(m && m.role)) e.push(`Message ${i + 1} has role "${m && m.role}" (only user and assistant)`);
    if (i && m && o.messages[i - 1] && m.role === o.messages[i - 1].role) e.push(`Messages ${i} and ${i + 1} are both ${m.role}: roles must alternate`);
    if (!m || m.content == null || (typeof m.content === "string" && !m.content.trim())) e.push(`Message ${i + 1} is empty`);
  });
  if (o.messages[0] && o.messages[0].role !== "user") e.push("First message must be from the user");
  if (o.messages[o.messages.length - 1].role !== "assistant") e.push("Last message must be from the assistant");
  return {e, w};
};
const checkKeys = (o, keys) => ({e: keys.filter(k => !(k in o)).map(k => `Missing "${k}"`), w: keys.filter(k => k in o && (o[k] === "" || o[k] == null)).map(k => `"${k}" is empty`)});
const validate = async () => {
  if (!lines.length) return;
  const fmt = $("#jvFmt").value, keys = $("#jvKeys").value.split(",").map(s => s.trim()).filter(Boolean);
  await AI.loadTok();
  const seen = new Map(), rows = [], toks = [];
  let bad = 0, warn = 0, blank = 0;
  lines.forEach((raw, i) => {
    if (!raw.trim()) { blank++; return; }
    let o, r;
    try { o = JSON.parse(raw); } catch (e) { bad++; rows.push([i + 1, "err", "Not valid JSON: " + e.message]); return; }
    if (!o || typeof o !== "object" || Array.isArray(o)) { bad++; rows.push([i + 1, "err", "Each line must be one JSON object"]); return; }
    r = fmt === "openai" ? checkOpenAI(o) : fmt === "claude" ? checkClaude(o) : checkKeys(o, keys);
    const k = raw.trim(); if (seen.has(k)) r.w.push(`Duplicate of line ${seen.get(k)}`); else seen.set(k, i + 1);
    const text = fmt === "keys" ? JSON.stringify(o) : (o.system || "") + " " + (o.messages || []).map(m => typeof m.content === "string" ? m.content : JSON.stringify(m.content || m.tool_calls || "")).join(" ");
    toks.push(GPTTok.count(text) + (fmt === "keys" ? 0 : 4 * (o.messages || []).length));
    if (r.e.length) { bad++; rows.push([i + 1, "err", r.e.join("; ")]); }
    else if (r.w.length) { warn++; rows.push([i + 1, "warn", r.w.join("; ")]); }
  });
  const n = lines.length - blank, ok = n - bad, sum = toks.reduce((a, b) => a + b, 0), sorted = toks.slice().sort((a, b) => a - b);
  $("#jvRes").hidden = false;
  $("#jvHead").textContent = bad ? `${bad} of ${n} examples have errors` : `All ${n} examples are valid`;
  $("#jvSub").textContent = `${warn} with warnings${blank ? `, ${blank} blank lines skipped` : ""}. About ${AI.num(sum)} tokens in total (OpenAI count).`;
  $("#jvHead").dataset.kind = bad ? "err" : "ok";
  $("#jvStats").innerHTML = [[AI.num(ok), "valid examples", true], [AI.num(sorted[0] || 0), "fewest tokens"], [AI.num(sum / Math.max(1, toks.length)), "average tokens"], [AI.num(sorted[sorted.length - 1] || 0), "most tokens"],
    [AI.num(sum), "tokens per epoch"]].map(([v, l, hi]) => `<div class="counter${hi ? " on" : ""}"><b>${v}</b><small>${l}</small></div>`).join("");
  $("#jvRows").innerHTML = rows.slice(0, 200).map(([l, k, m]) => `<tr class="${k}"><td>${l}</td><td>${k === "err" ? "Error" : "Warning"}</td><td>${MHU.esc(m)}</td></tr>`).join("") + (rows.length > 200 ? `<tr><td colspan="3">…and ${rows.length - 200} more</td></tr>` : "");
  $("#jvTable").hidden = !rows.length;
  $("#jvClean").disabled = !bad && !warn;
};
const setText = (t, n) => { lines = t.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n"); name = (n || "dataset").replace(/\.[^.]+$/, ""); validate(); };
FT.drop($("#jvFile"), async fs => { const f = fs[0];
  if (/\.(csv|tsv|xlsx?)$/i.test(f.name)) return fromSheet(f);
  setText(await f.text(), f.name); });
$("#jvPaste").addEventListener("input", AI.debounce(() => setText($("#jvPaste").value, "pasted"), 400));
$("#jvFmt").addEventListener("change", () => { $("#jvKeysRow").hidden = $("#jvFmt").value !== "keys"; validate(); });
$("#jvKeys").addEventListener("change", validate);
$("#jvClean").addEventListener("click", () => {
  const fmt = $("#jvFmt").value, keys = $("#jvKeys").value.split(",").map(s => s.trim()).filter(Boolean), seen = new Set(), keep = [];
  lines.forEach(raw => { const k = raw.trim(); if (!k || seen.has(k)) return; let o; try { o = JSON.parse(k); } catch (e) { return; }
    const r = fmt === "openai" ? checkOpenAI(o) : fmt === "claude" ? checkClaude(o) : checkKeys(o, keys); if (r.e.length) return; seen.add(k); keep.push(JSON.stringify(o)); });
  FT.download(new Blob([keep.join("\n") + "\n"], {type: "application/jsonl"}), name + "-clean.jsonl");
  FT.say($("#jvStatus"), `Saved ${keep.length} valid, de-duplicated examples.`, "ok");
});
// CSV or Excel -> JSONL in the chosen chat format
const fromSheet = async f => {
  const wb = XLSX.read(await f.arrayBuffer(), {type: "array"}), rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {defval: ""});
  if (!rows.length) return FT.say($("#jvStatus"), "That sheet is empty.", "err");
  const cols = Object.keys(rows[0]), find = re => cols.find(c => re.test(c.trim()));
  const sys = find(/^(system|system_prompt|instructions?)$/i), usr = find(/^(user|prompt|input|question|instruction)$/i), asst = find(/^(assistant|completion|output|answer|response|expected|ideal)$/i);
  if (!usr || !asst) return FT.say($("#jvStatus"), `Need a prompt column and an answer column. Found: ${cols.join(", ")}. Name them "prompt" and "completion".`, "err");
  const fmt = $("#jvFmt").value === "claude" ? "claude" : "openai";
  if ($("#jvFmt").value === "keys") $("#jvFmt").value = "openai";
  const out = rows.map(r => fmt === "claude"
    ? JSON.stringify(Object.assign(sys && r[sys] ? {system: String(r[sys])} : {}, {messages: [{role: "user", content: String(r[usr])}, {role: "assistant", content: String(r[asst])}]}))
    : JSON.stringify({messages: [...(sys && r[sys] ? [{role: "system", content: String(r[sys])}] : []), {role: "user", content: String(r[usr])}, {role: "assistant", content: String(r[asst])}]}));
  FT.download(new Blob([out.join("\n") + "\n"], {type: "application/jsonl"}), f.name.replace(/\.[^.]+$/, "") + ".jsonl");
  FT.say($("#jvStatus"), `Converted ${out.length} rows to JSONL (columns used: ${[sys, usr, asst].filter(Boolean).join(", ")}). Checking it below.`, "ok");
  setText(out.join("\n"), f.name);
};
})();
