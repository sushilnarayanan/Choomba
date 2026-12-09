/* Agent rules converter and linter: one set of instructions as AGENTS.md, CLAUDE.md, Cursor rules, Copilot, Gemini and Windsurf files,
   plus what the file costs in tokens on every request and what to tighten. */
(() => {
const $ = s => document.querySelector(s);
const TARGETS = {
  agents: {label: "AGENTS.md", path: "AGENTS.md", note: "The shared format. Codex, Cursor, Copilot, Jules, Zed and many other agents read it."},
  claude: {label: "CLAUDE.md", path: "CLAUDE.md", note: "Claude Code reads CLAUDE.md. To keep one source, make it a single line: @AGENTS.md"},
  cursor: {label: "Cursor rule", path: ".cursor/rules/project.mdc", note: "A Cursor project rule. alwaysApply: true loads it in every chat."},
  copilot: {label: "Copilot", path: ".github/copilot-instructions.md", note: "Repository instructions for GitHub Copilot."},
  gemini: {label: "GEMINI.md", path: "GEMINI.md", note: "Gemini CLI reads GEMINI.md from the project root."},
  windsurf: {label: "Windsurf", path: ".windsurf/rules/project.md", note: "A Windsurf workspace rule."},
};
let tab = "agents";
const body = () => $("#arIn").value.replace(/^---\n[\s\S]*?\n---\n?/, "").trim();   // drop any front matter (e.g. from a .mdc file)
const forTarget = t => {
  const b = body(); if (!b) return "";
  if (t === "cursor") return `---\ndescription: ${($("#arDesc").value || "Project rules").replace(/\n/g, " ")}\nglobs:\nalwaysApply: true\n---\n\n${b}\n`;
  if (t === "windsurf") return `---\ntrigger: always_on\n---\n\n${b}\n`;
  return b + "\n";
};
const VAGUE = /\b(best practices?|clean code|be careful|as needed|where appropriate|if necessary|make sure to|try to|good quality|properly|etc\.?)\b/gi;
const SHOUT = /\b(IMPORTANT|MUST|NEVER|ALWAYS|CRITICAL|DO NOT)\b/g;
const SECRET = /(sk-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16}|xox[bp]-[A-Za-z0-9-]{20,}|AIza[0-9A-Za-z_-]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY)/;
const lint = AI.debounce(async () => {
  const b = body(), st = $("#arStats"), list = $("#arTips");
  if (!b) { st.innerHTML = ""; list.innerHTML = ""; return; }
  await AI.loadTok();
  const tok = GPTTok.count(b), m = AI.model($("#arModel").value), mt = AI.forModel(tok, m);
  const per1k = mt * m.in / 1e6 * 1000, per1kC = mt * (m.cache || m.in) / 1e6 * 1000;
  st.innerHTML = [[AI.num(tok), "tokens (OpenAI count)"], [AI.num(mt), `tokens for ${m.label}${m.p === "OpenAI" ? "" : " (estimate)"}`, true],
    [AI.usd(per1k), "per 1,000 requests, uncached"], [AI.usd(per1kC), "per 1,000 requests, cached"], [AI.num(b.split("\n").length), "lines"]]
    .map(([v, l, hi]) => `<div class="counter${hi ? " on" : ""}"><b>${v}</b><small>${l}</small></div>`).join("");
  const tips = [], lines = b.split("\n").map(l => l.trim()).filter(Boolean);
  if (tok > 2500) tips.push(["warn", `It's long: ${AI.num(tok)} tokens ride along with every request. Move rarely-needed detail into separate docs the agent can open when it needs them.`]);
  const dup = lines.filter((l, i) => l.length > 20 && lines.indexOf(l) !== i); if (dup.length) tips.push(["warn", `${dup.length} repeated line${dup.length > 1 ? "s" : ""}, e.g. "${dup[0].slice(0, 70)}"`]);
  const vague = [...new Set((b.match(VAGUE) || []).map(x => x.toLowerCase()))]; if (vague.length) tips.push(["tip", `Vague wording the agent can't act on: ${vague.slice(0, 6).map(v => `"${v}"`).join(", ")}. Say exactly what to do, e.g. "run npm test before committing".`]);
  const shout = (b.match(SHOUT) || []).length; if (shout > 8) tips.push(["tip", `${shout} words in capitals (MUST, NEVER…). When everything is urgent nothing is: keep capitals for the two or three rules that really matter.`]);
  const code = (b.match(/```[\s\S]*?```/g) || []).reduce((a, c) => a + c.length, 0); if (code > b.length * 0.4) tips.push(["tip", "Over 40% of the file is code blocks. Point to example files in the repo instead of pasting them."]);
  if (SECRET.test(b)) tips.push(["err", "This looks like it contains an API key or private key. Remove it before you commit the file."]);
  if (!/\b(test|lint|build|run)\b/i.test(b)) tips.push(["tip", "No commands found. Agents work best when you list the exact build, test and lint commands."]);
  if (!tips.length) tips.push(["ok", "Looks tight. Nothing to fix."]);
  list.innerHTML = tips.map(([k, t]) => `<li class="${k}">${MHU.esc(t)}</li>`).join("");
}, 300);
const render = () => {
  document.querySelectorAll("#arTabs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.t === tab));
  $("#arPath").textContent = "Save as: " + TARGETS[tab].path;
  $("#arNote").textContent = TARGETS[tab].note;
  $("#arOut").textContent = forTarget(tab) || "Paste your rules above to see the converted file.";
  $("#arDescRow").hidden = tab !== "cursor";
  lint();
};
$("#arTabs").addEventListener("click", e => { if (e.target.dataset.t) { tab = e.target.dataset.t; render(); } });
["#arIn", "#arDesc"].forEach(s => $(s).addEventListener("input", render));
$("#arModel").addEventListener("change", lint);
$("#arCopy").addEventListener("click", () => MHU.copy(forTarget(tab)).then(() => FT.say($("#arStatus"), "Copied.", "ok")));
$("#arDl").addEventListener("click", async () => {
  if (!body()) return;
  const z = new JSZip(); Object.entries(TARGETS).forEach(([k, t]) => z.file(t.path, forTarget(k)));
  FT.download(await z.generateAsync({type: "blob"}), "agent-rules.zip");
  FT.say($("#arStatus"), "Downloaded all six files in a ZIP, in the right folders. Unzip it at your project root.", "ok");
});
FT.drop($("#arFile"), async fs => { $("#arIn").value = await fs[0].text(); render(); });
AI.modelSelect($("#arModel"), "claude-sonnet-5-5");
render();
})();
