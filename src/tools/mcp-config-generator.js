/* MCP config generator: one list of servers, written out for Claude Code, Claude Desktop, Cursor, VS Code and Windsurf.
   Paste any existing config to convert it. Formats checked 9 December 2026 against each client's docs. */
(() => {
const $ = s => document.querySelector(s);
let servers = [{name: "playwright", type: "stdio", command: "npx", args: "-y @playwright/mcp@latest", env: "", url: "", headers: ""}];
const PRESETS = {
  playwright: {name: "playwright", type: "stdio", command: "npx", args: "-y @playwright/mcp@latest"},
  filesystem: {name: "filesystem", type: "stdio", command: "npx", args: "-y @modelcontextprotocol/server-filesystem /path/to/folder"},
  github: {name: "github", type: "http", url: "https://api.githubcopilot.com/mcp/", headers: "Authorization: Bearer ${GITHUB_TOKEN}"},
  context7: {name: "context7", type: "http", url: "https://mcp.context7.com/mcp"},
  notion: {name: "notion", type: "http", url: "https://mcp.notion.com/mcp"},
};
const splitArgs = s => (s.match(/"[^"]*"|'[^']*'|\S+/g) || []).map(a => a.replace(/^(["'])(.*)\1$/, "$2"));
const kv = (s, sep) => Object.fromEntries(s.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => { const i = l.indexOf(sep); return i < 0 ? [l, ""] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
// Secrets: turn ${NAME} into each client's variable syntax
const vars = (obj, client) => {
  if (!obj) return obj;
  const map = v => typeof v !== "string" ? v : v.replace(/\$\{(?:env:)?([A-Z0-9_]+)\}/g, (m, n) => client === "cursor" || client === "windsurf" ? "${env:" + n + "}" : client === "vscode" ? "${input:" + n.toLowerCase().replace(/_/g, "-") + "}" : "${" + n + "}");
  return Array.isArray(obj) ? obj.map(map) : Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, map(v)]));
};
const entry = (s, client) => {
  const env = kv(s.env || "", "="), headers = kv(s.headers || "", ":"), e = {};
  if (s.type === "stdio") {
    if (client === "vscode" || client === "claude-code") e.type = "stdio";
    e.command = s.command; const a = splitArgs(s.args || ""); if (a.length) e.args = vars(a, client);
    if (Object.keys(env).length) e.env = vars(env, client);
  } else {
    if (client === "claude-desktop") {   // Desktop's JSON file runs local commands; bridge remote servers with mcp-remote
      e.command = "npx"; e.args = ["-y", "mcp-remote", s.url, ...Object.entries(headers).flatMap(([k, v]) => ["--header", `${k}:${v}`])];
      return e;
    }
    if (client === "vscode" || client === "claude-code") e.type = s.type === "sse" ? "sse" : "http";
    e[client === "windsurf" ? "serverUrl" : "url"] = s.url;
    if (Object.keys(headers).length) e.headers = vars(headers, client);
  }
  return e;
};
const CLIENTS = {
  "claude-code": {label: "Claude Code", file: ".mcp.json (project root) or ~/.claude.json", key: "mcpServers"},
  "claude-desktop": {label: "Claude Desktop", file: "macOS: ~/Library/Application Support/Claude/claude_desktop_config.json · Windows: %APPDATA%\\Claude\\claude_desktop_config.json", key: "mcpServers"},
  cursor: {label: "Cursor", file: ".cursor/mcp.json (project) or ~/.cursor/mcp.json (global)", key: "mcpServers"},
  vscode: {label: "VS Code", file: ".vscode/mcp.json in your workspace", key: "servers"},
  windsurf: {label: "Windsurf", file: "~/.codeium/windsurf/mcp_config.json", key: "mcpServers"},
};
const build = client => {
  const c = CLIENTS[client], body = {};
  servers.filter(s => s.name && (s.type === "stdio" ? s.command : s.url)).forEach(s => body[s.name] = entry(s, client));
  const out = {};
  if (client === "vscode") {
    const ids = new Set(); JSON.stringify(body).replace(/\$\{input:([a-z0-9-]+)\}/g, (m, id) => ids.add(id));
    if (ids.size) out.inputs = [...ids].map(id => ({type: "promptString", id, description: id.replace(/-/g, " "), password: true}));
  }
  out[c.key] = body;
  return JSON.stringify(out, null, 2);
};
const cli = () => servers.filter(s => s.name && (s.type === "stdio" ? s.command : s.url)).map(s => {
  const q = a => /[\s"'$]/.test(a) ? `'${a.replace(/'/g, "'\\''")}'` : a;
  if (s.type === "stdio") return `claude mcp add ${Object.entries(kv(s.env || "", "=")).map(([k, v]) => `--env ${k}=${q(v)} `).join("")}${q(s.name)} -- ${q(s.command)} ${splitArgs(s.args || "").map(q).join(" ")}`.trim();
  return `claude mcp add --transport ${s.type === "sse" ? "sse" : "http"} ${Object.entries(kv(s.headers || "", ":")).map(([k, v]) => `--header ${q(k + ": " + v)} `).join("")}${q(s.name)} ${q(s.url)}`;
}).join("\n");
let tab = "claude-code";
const renderOut = () => {
  document.querySelectorAll("#mcTabs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.c === tab));
  $("#mcFile").textContent = "Save as: " + CLIENTS[tab].file;
  $("#mcOut").textContent = build(tab);
  $("#mcCli").textContent = cli();
  $("#mcCliRow").hidden = tab !== "claude-code";
  const hasSecret = servers.some(s => /token|key|secret|password|bearer/i.test((s.env || "") + (s.headers || "")) && !/\$\{/.test((s.env || "") + (s.headers || "")));
  $("#mcWarn").textContent = hasSecret ? "This config has what looks like a real token or key. Use ${NAME} instead and set NAME in your environment, so the secret never ends up in git." : "";
};
const row = (s, i) => `<fieldset class="mcs" data-i="${i}"><div class="three">
<label class="f">Name<input class="inp" data-k="name" value="${MHU.esc(s.name || "")}" placeholder="github"></label>
<label class="f">Type<select class="inp" data-k="type"><option value="stdio"${s.type === "stdio" ? " selected" : ""}>Local command (stdio)</option><option value="http"${s.type === "http" ? " selected" : ""}>Remote URL (HTTP)</option><option value="sse"${s.type === "sse" ? " selected" : ""}>Remote URL (SSE, older)</option></select></label>
${s.type === "stdio" ? `<label class="f">Command<input class="inp" data-k="command" value="${MHU.esc(s.command || "")}" placeholder="npx"></label>` : `<label class="f">URL<input class="inp" data-k="url" value="${MHU.esc(s.url || "")}" placeholder="https://example.com/mcp"></label>`}</div>
${s.type === "stdio" ? `<label class="f">Arguments<input class="inp" data-k="args" value="${MHU.esc(s.args || "")}" placeholder="-y @scope/server --flag"></label>
<label class="f">Environment variables, one per line<textarea class="inp" rows="2" data-k="env" placeholder="API_KEY=\${API_KEY}">${MHU.esc(s.env || "")}</textarea></label>`
 : `<label class="f">Headers, one per line<textarea class="inp" rows="2" data-k="headers" placeholder="Authorization: Bearer \${API_TOKEN}">${MHU.esc(s.headers || "")}</textarea></label>`}
<button class="pill" type="button" data-rm="${i}">Remove</button></fieldset>`;
const renderForm = () => { $("#mcList").innerHTML = servers.map(row).join(""); renderOut(); };
$("#mcList").addEventListener("input", e => { const f = e.target.closest(".mcs"), k = e.target.dataset.k; if (!f || !k) return; servers[f.dataset.i][k] = e.target.value; if (k === "type") renderForm(); else renderOut(); });
$("#mcList").addEventListener("click", e => { const i = e.target.dataset.rm; if (i == null) return; servers.splice(+i, 1); renderForm(); });
$("#mcAdd").addEventListener("click", () => { servers.push({name: "", type: "stdio", command: "npx", args: "", env: ""}); renderForm(); });
$("#mcPresets").addEventListener("click", e => { const p = PRESETS[e.target.dataset.p]; if (!p) return; servers = servers.filter(s => s.name !== p.name); servers.push(Object.assign({env: "", headers: "", args: ""}, p)); renderForm(); });
$("#mcTabs").addEventListener("click", e => { if (e.target.dataset.c) { tab = e.target.dataset.c; renderOut(); } });
$("#mcCopy").addEventListener("click", () => MHU.copy($("#mcOut").textContent).then(() => FT.say($("#mcStatus"), "Copied.", "ok")));
$("#mcCopyCli").addEventListener("click", () => MHU.copy($("#mcCli").textContent).then(() => FT.say($("#mcStatus"), "Commands copied.", "ok")));
$("#mcDl").addEventListener("click", () => FT.download(new Blob([build(tab)], {type: "application/json"}), CLIENTS[tab].file.match(/[\w.]+\.json/)[0]));
// Import any existing config
$("#mcImport").addEventListener("click", () => {
  const st = $("#mcStatus");
  let o; try { o = JSON.parse($("#mcPaste").value); } catch (e) { return FT.say(st, "That isn't valid JSON. Try the JSON repair tool first.", "err"); }
  const src = o.mcpServers || o.servers || (o.mcp && o.mcp.servers) || o;
  const got = Object.entries(src).filter(([, v]) => v && typeof v === "object" && (v.command || v.url || v.serverUrl)).map(([name, v]) => {
    const env = v.env ? Object.entries(v.env).map(([k, x]) => `${k}=${String(x).replace(/\$\{(?:env:|input:)?([\w-]+)\}/g, (m, n) => "${" + n.toUpperCase().replace(/-/g, "_") + "}")}`).join("\n") : "";
    const headers = v.headers ? Object.entries(v.headers).map(([k, x]) => `${k}: ${String(x).replace(/\$\{(?:env:|input:)?([\w-]+)\}/g, (m, n) => "${" + n.toUpperCase().replace(/-/g, "_") + "}")}`).join("\n") : "";
    if (v.command === "npx" && (v.args || []).includes("mcp-remote")) { const a = v.args, u = a.find(x => /^https?:/.test(x)); return {name, type: "http", url: u || "", headers}; }
    return v.command ? {name, type: "stdio", command: v.command, args: (v.args || []).map(a => /\s/.test(a) ? `"${a}"` : a).join(" "), env} : {name, type: v.type === "sse" ? "sse" : "http", url: v.url || v.serverUrl, headers};
  });
  if (!got.length) return FT.say(st, "No servers found. Paste a file with mcpServers or servers in it.", "err");
  servers = got; renderForm(); FT.say(st, `Imported ${got.length} server${got.length > 1 ? "s" : ""}. Pick a tab to get the config for that app.`, "ok");
});
renderForm();
})();
