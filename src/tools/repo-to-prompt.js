/* Repo to prompt: pack a folder or ZIP of code into one text file for an LLM, with a file tree and exact token counts.
   Respects .gitignore, skips binaries, build folders and lock files. Nothing is uploaded. */
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const out = $("#rpOut"), stat = $("#rpStatus");
const SKIP_DIRS = /(^|\/)(\.git|node_modules|bower_components|dist|build|out|\.next|\.nuxt|\.svelte-kit|\.turbo|\.cache|coverage|__pycache__|\.pytest_cache|\.mypy_cache|\.venv|venv|env|target|\.gradle|\.idea|vendor|Pods|DerivedData|\.terraform)(\/|$)/;
const LOCKS = /(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lockb?|poetry\.lock|Pipfile\.lock|Cargo\.lock|composer\.lock|Gemfile\.lock|go\.sum|uv\.lock)$/;
const BIN = /\.(png|jpe?g|gif|webp|avif|ico|bmp|tiff?|psd|svgz|pdf|zip|gz|tgz|bz2|xz|7z|rar|tar|jar|war|class|exe|dll|so|dylib|bin|dat|o|a|lib|wasm|mp3|mp4|m4a|mov|avi|mkv|webm|wav|flac|ogg|woff2?|ttf|otf|eot|sqlite3?|db|pyc|pkl|pt|onnx|safetensors|h5|npy|parquet|DS_Store)$/i;
let files = [];   // {path, size, file|zipEntry, text, tokens, on, why}
let rootName = "";

// ---------- .gitignore ----------
const globRe = (pat, base) => {
  let neg = false, p = pat.trim();
  if (!p || p.startsWith("#")) return null;
  if (p.startsWith("!")) { neg = true; p = p.slice(1); }
  const dirOnly = p.endsWith("/"); if (dirOnly) p = p.slice(0, -1);
  const anchored = p.includes("/") && !p.startsWith("**/");
  p = p.replace(/^\//, "");
  let re = p.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*\*\/?/g, "\u0000").replace(/\*/g, "[^/]*").replace(/\?/g, "[^/]").replace(/\u0000/g, "(?:.*/)?");
  re = (base ? base.replace(/[.+^${}()|[\]\\]/g, "\\$&") + "/" : "") + (anchored ? "" : "(?:.*/)?") + re + (dirOnly ? "/" : "(?:/|$)");
  return {neg, re: new RegExp("^" + re)};
};
const ignoredBy = (rules, path) => { let hit = false; for (const r of rules) if (r.re.test(path)) hit = !r.neg; return hit; };

// ---------- reading ----------
const readEntry = entry => new Promise(res => {
  if (entry.isFile) return entry.file(f => res([[entry.fullPath.replace(/^\//, ""), f]]), () => res([]));
  const rd = entry.createReader(), all = [];
  const next = () => rd.readEntries(async ents => { if (!ents.length) { const sub = await Promise.all(all.map(readEntry)); return res(sub.flat()); } all.push(...ents); next(); }, () => res([]));
  next();
});
const fromList = list => list.map(([path, f]) => ({path, size: f.size, src: f}));
const strip = arr => {   // drop the common top folder ("my-repo/src/a.js" -> "src/a.js")
  const first = arr[0] && arr[0].path.split("/")[0];
  if (first && arr.every(x => x.path.startsWith(first + "/"))) { rootName = first; arr.forEach(x => x.path = x.path.slice(first.length + 1)); }
  return arr;
};
const load = async raw => {
  stat.textContent = "Reading files…";
  files = strip(raw).filter(x => x.path);
  const gi = files.filter(x => /(^|\/)\.gitignore$/.test(x.path));
  const rules = [];
  for (const g of gi) { const base = g.path.replace(/\/?\.gitignore$/, ""); (await text(g)).split(/\r?\n/).forEach(l => { const r = globRe(l, base); if (r) rules.push(r); }); }
  const extra = $("#rpIgnore").value.split(/\r?\n/).map(l => globRe(l, "")).filter(Boolean);
  const maxKB = Math.max(1, +$("#rpMax").value || 300), locks = $("#rpLocks").checked;
  files.forEach(x => {
    x.why = SKIP_DIRS.test(x.path) ? "build or dependency folder" : BIN.test(x.path) ? "binary file" : !locks && LOCKS.test(x.path) ? "lock file"
      : ignoredBy(rules, x.path) ? ".gitignore" : ignoredBy(extra, x.path) ? "your ignore list" : x.size > maxKB * 1024 ? `over ${maxKB} KB` : "";
    x.on = !x.why;
  });
  const keep = files.filter(x => x.on);
  stat.textContent = `Reading ${keep.length} files…`;
  for (const x of keep) { x.text = await text(x); if (x.text.slice(0, 8000).includes("\u0000")) { x.on = false; x.why = "binary file"; x.text = ""; } }
  stat.textContent = "Counting tokens…";
  await AI.loadTok();
  keep.forEach(x => { if (x.on) x.tokens = GPTTok.count(clean(x.text)); });
  render();
};
const text = async x => x.src.async ? x.src.async("string") : x.src.text();

// ---------- output ----------
const clean = s => {
  if ($("#rpBlank").checked) s = s.replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n");
  if ($("#rpComments").checked) s = s.replace(/^[ \t]*(\/\/|#(?!!)|--)(?!\s*(eslint|@ts-|type:|noqa|pragma)).*$\n?/gm, "");
  return s;
};
const tree = paths => {
  const root = {};
  paths.forEach(p => p.split("/").reduce((n, part) => (n[part] = n[part] || {}), root));
  const lines = [];
  const walk = (n, pre) => { const ks = Object.keys(n).sort((a, b) => (Object.keys(n[b]).length > 0) - (Object.keys(n[a]).length > 0) || a.localeCompare(b));
    ks.forEach((k, i) => { const last = i === ks.length - 1; lines.push(pre + (last ? "└── " : "├── ") + k); walk(n[k], pre + (last ? "    " : "│   ")); }); };
  walk(root, ""); return (rootName || ".") + "\n" + lines.join("\n");
};
const lang = p => (p.match(/\.([a-z0-9]+)$/i) || [, ""])[1].toLowerCase().replace(/^(mjs|cjs)$/, "js").replace(/^yml$/, "yaml");
const build = () => {
  const on = files.filter(x => x.on).sort((a, b) => a.path.localeCompare(b.path)), md = $("#rpFmt").value === "md";
  const head = $("#rpTree").checked ? (md ? "# Repository: " + (rootName || "project") + "\n\n## File tree\n\n```\n" + tree(on.map(x => x.path)) + "\n```\n\n## Files\n\n" : `<repository name="${rootName || "project"}">\n<file_tree>\n${tree(on.map(x => x.path))}\n</file_tree>\n`) : (md ? "" : `<repository name="${rootName || "project"}">\n`);
  const body = on.map(x => md ? `### ${x.path}\n\n\`\`\`${lang(x.path)}\n${clean(x.text).replace(/\n$/, "")}\n\`\`\`\n` : `<file path="${x.path}">\n${clean(x.text).replace(/\n$/, "")}\n</file>`).join(md ? "\n" : "\n");
  return head + body + (md ? "" : "\n</repository>\n");
};
const render = () => {
  const on = files.filter(x => x.on), tok = on.reduce((a, x) => a + (x.tokens || 0), 0), m = AI.model($("#rpModel").value), mt = AI.forModel(tok, m);
  $("#rpResult").hidden = false;
  $("#rpHead").textContent = AI.num(tok) + " tokens";
  $("#rpSub").textContent = `${on.length} of ${files.length} files. For ${m.label} that's about ${AI.num(mt)} tokens: ${(mt / m.ctx * 100).toFixed(1)}% of its ${AI.kfmt(m.ctx)} context window, ${AI.usd(mt * m.in / 1e6)} to send once${m.cache ? ` (${AI.usd(mt * m.cache / 1e6)} when cached)` : ""}.`;
  $("#rpWarn").textContent = mt > m.ctx ? `Too big for ${m.label}. Untick the largest files below, or add folders to the ignore list.` : "";
  const skipped = files.filter(x => !x.on && x.why);
  const why = skipped.reduce((a, x) => (a[x.why] = (a[x.why] || 0) + 1, a), {});
  $("#rpSkipped").textContent = skipped.length ? "Skipped: " + Object.entries(why).map(([k, n]) => `${n} × ${k}`).join(", ") + "." : "";
  const list = files.filter(x => x.tokens != null).sort((a, b) => b.tokens - a.tokens);
  $("#rpFiles").innerHTML = list.map((x, i) => `<label class="rpf"><input type="checkbox" data-i="${files.indexOf(x)}"${x.on ? " checked" : ""}><span>${MHU.esc(x.path)}</span><b>${AI.num(x.tokens)}</b><i style="width:${Math.max(1, x.tokens / (list[0].tokens || 1) * 100)}%"></i></label>`).join("");
  stat.textContent = "";
};
$("#rpFiles").addEventListener("change", e => { const i = e.target.dataset.i; if (i == null) return; files[i].on = e.target.checked; render(); });
["#rpModel", "#rpFmt", "#rpTree"].forEach(s => $(s).addEventListener("change", () => files.length && render()));
["#rpBlank", "#rpComments"].forEach(s => $(s).addEventListener("change", () => { files.forEach(x => { if (x.text != null && x.tokens != null) x.tokens = GPTTok.count(clean(x.text)); }); files.length && render(); }));
["#rpIgnore", "#rpMax", "#rpLocks"].forEach(s => $(s).addEventListener("change", () => { if (files.length) load(files.map(x => ({path: (rootName ? rootName + "/" : "") + x.path, size: x.size, src: x.src}))); }));
$("#rpCopy").addEventListener("click", async () => { await MHU.copy(build()); FT.say(stat, "Copied. Paste it into your chat.", "ok"); });
$("#rpDl").addEventListener("click", () => FT.download(new Blob([build()], {type: "text/plain"}), (rootName || "repo") + ($("#rpFmt").value === "md" ? "-prompt.md" : "-prompt.txt")));

// ---------- inputs ----------
$("#rpDir").addEventListener("change", e => { const fs = [...e.target.files]; e.target.value = ""; if (fs.length) load(fs.map(f => ({path: f.webkitRelativePath || f.name, size: f.size, src: f}))); });
$("#rpZip").addEventListener("change", async e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  stat.textContent = "Opening ZIP…";
  try { const z = await JSZip.loadAsync(f); const arr = []; z.forEach((p, ent) => { if (!ent.dir) arr.push({path: p, size: ent._data ? ent._data.uncompressedSize || 0 : 0, src: ent}); }); load(arr); }
  catch (err) { FT.say(stat, "That ZIP couldn't be opened.", "err"); }
});
const zone = $(".rpdrop");
["dragenter", "dragover"].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.add("over"); }));
["dragleave", "drop"].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.remove("over"); }));
zone.addEventListener("drop", async e => {
  const items = [...(e.dataTransfer.items || [])].map(i => i.webkitGetAsEntry && i.webkitGetAsEntry()).filter(Boolean);
  if (items.length) { stat.textContent = "Reading folder…"; const list = (await Promise.all(items.map(readEntry))).flat(); if (list.length) return load(fromList(list)); }
  const f = e.dataTransfer.files[0]; if (f && /\.zip$/i.test(f.name)) { const dt = new DataTransfer(); dt.items.add(f); $("#rpZip").files = dt.files; $("#rpZip").dispatchEvent(new Event("change")); }
});
AI.modelSelect($("#rpModel"), "claude-sonnet-5-5");
})();
