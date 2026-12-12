"""Batch 5: tools for AI builders and AI video makers. All run in the browser: no API keys, no uploads, no AI credits spent."""
from tool_pages_2 import drop, status, radios, PRIV
from tool_pages_3 import num, result

AI_LIBS = ["ai"]
CHK = "Prices checked 9 December 2026."

def stats(id_):
    return f'<div class="counters" id="{id_}"></div>'

def src(*links):
    return '<h2 class="x">Sources</h2><ul class="srcs">' + "".join(f'<li><a href="{u}" target="_blank" rel="noopener">{t}</a></li>' for t, u in links) + "</ul>"

MODEL_SEL = lambda id_, label="Model": f'<label class="f">{label}<select class="inp" id="{id_}"></select></label>'
CUSTOM = ('<div class="three" id="{p}Custom" hidden>' + num("aiIn", "Input $ per 1M tokens", 1) + num("aiOut", "Output $ per 1M tokens", 5) + num("aiCache", "Cached input $ per 1M", 0.1) + "</div>")
PRICE_TABLE = '''<h2 class="x">Prices used</h2><p>Standard API prices in US dollars per million tokens, checked 9 December 2026:</p>
<div class="tbl"><table><thead><tr><th>Model</th><th>Input</th><th>Cached input</th><th>Output</th></tr></thead><tbody>
<tr><td>GPT-5.5</td><td>$5.00</td><td>$0.50</td><td>$30.00</td></tr><tr><td>GPT-5.4</td><td>$2.50</td><td>$0.25</td><td>$15.00</td></tr>
<tr><td>GPT-5.4 mini</td><td>$0.75</td><td>$0.075</td><td>$4.50</td></tr><tr><td>GPT-5.4 nano</td><td>$0.20</td><td>$0.02</td><td>$1.25</td></tr>
<tr><td>Claude Opus 5.5</td><td>$4.00</td><td>$0.20</td><td>$20.00</td></tr><tr><td>Claude Sonnet 5.5</td><td>$2.00</td><td>$0.10</td><td>$10.00</td></tr>
<tr><td>Claude Haiku 5.5 (prompts up to 100K)</td><td>$0.10</td><td>$0.01</td><td>$0.50</td></tr></tbody></table></div>
<p>Gemini's paid prices change on 1 January 2027 when promotional rates end, so pick "Gemini or another model" and enter the current rates from Google's pricing page.</p>'''
PRICE_SRC = src(("OpenAI API pricing", "https://openai.com/api/pricing/"), ("Claude API pricing", "https://platform.claude.com/docs/en/about-claude/pricing"), ("Gemini API pricing", "https://ai.google.dev/gemini-api/docs/pricing"))

AI_PAGES = [
dict(slug="llm-token-counter", icon="hash", color="#B48CFF", name="Token counter", h1="Token counter for GPT and Claude",
  title="Token counter: count GPT and Claude tokens, free", tile="Exact GPT tokens, Claude estimates and what each prompt costs.",
  desc="Count tokens in any prompt or file. Exact counts for GPT-5 and GPT-4o models, estimates for Claude, and the cost per call and per 1,000 calls. Runs in your browser.",
  intro="Paste a prompt or drop a file to see exactly how many tokens it uses, what it costs per call, and how much of the context window it fills. Your text never leaves this tab.",
  libs=AI_LIBS, widget=f'''<div class="tool-ui" id="try"><label class="f">Your prompt or text<textarea class="inp" id="tcText" rows="9" placeholder="Paste a system prompt, a document or a conversation"></textarea></label>
{drop("tcFile", ".txt,.md,.json,.jsonl,.csv,.xml,.html,.js,.ts,.py,.java,.go,.rs,.rb,.php,.c,.cpp,.cs,.sql,.yaml,.yml,text/*", "Or drop text files here", "Code, markdown, JSON, CSV", True)}
<div class="three">{MODEL_SEL("tcModel")}{num("tcOut", "Expected reply length (tokens)", 500, "50")}</div>{CUSTOM.format(p="tc")}
{stats("tcStats")}<p class="note" id="tcNote"></p>{PRIV.replace("Your files stay", "Your text stays")}</div>''',
  guide=f'''<h2 class="x">How tokens work</h2><p>Models don't read words, they read tokens: chunks of about four characters of English. "Choomba is free" is 5 tokens. Code, numbers, JSON and non-English text use more tokens per word, which is why the same prompt can cost very different amounts.</p>
<h2 class="x">Exact for GPT, estimated for Claude</h2><p>OpenAI publishes its tokenizer, so GPT counts here are exact (the o200k tokenizer used by GPT-4o, GPT-4.1 and the GPT-5 family). Anthropic and Google don't publish theirs for browsers, so Claude counts are estimated at about 20% more tokens than GPT for English text and code. For an exact Claude count, use the token counting endpoint in Anthropic's API.</p>
<h2 class="x">Ways to use fewer tokens</h2><ul><li>Send data as <a href="../json-to-toon/">TOON or CSV instead of pretty JSON</a>. Tables often shrink by 30–60%.</li><li>Keep a stable system prompt at the top so it can be cached. Cached input costs a tenth or less of normal input.</li><li>Trim your <a href="../agent-rules-converter/">AGENTS.md or CLAUDE.md</a>: it's sent with every request.</li></ul>
{PRICE_TABLE}{PRICE_SRC}''', related=["llm-cost-calculator", "json-to-toon"]),
dict(slug="llm-cost-calculator", icon="calc", color="#FF9F5A", name="LLM API cost calculator", h1="LLM API cost calculator",
  title="LLM API cost calculator: GPT-5.5 vs Claude Opus 5.5", tile="Monthly cost of an AI feature or agent across models, with caching.",
  desc="Work out what an AI feature or agent will cost per month on GPT-5.5, GPT-5.4, Claude Opus 5.5, Sonnet 5.5 and Haiku 5.5, with prompt caching and batch discounts. Free.",
  intro="An agent making 10,000 runs a day can cost $40 or $4,000 a month depending on the model and whether you cache. Enter your traffic and token counts to compare every major model side by side.",
  libs=AI_LIBS, widget=f'''<div class="tool-ui" id="try"><div class="three">{num("lcCalls", "Runs", 1000, "1")}
<label class="f">Per<select class="inp" id="lcPer"><option value="30">day</option><option value="4.345">week</option><option value="1">month</option></select></label>{num("lcSteps", "Model calls per run (agent steps)", 1, "1", "1")}</div>
<div class="three">{num("lcIn", "Input tokens per call", 3000, "100")}{num("lcOut", "Output tokens per call", 500, "50")}{num("lcCache", "Share of input that's cached (%)", 0, "5", "0", "100")}</div>
<div class="actions"><label class="tick"><input type="checkbox" id="lcBatch"> Use the Batch API (50% off, results within 24 hours)</label><label class="tick"><input type="checkbox" id="lcCustomOn"> Add a model with my own prices</label></div>
{CUSTOM.format(p="lc")}{result("lc", "Monthly cost, cheapest to dearest")}<div class="tbl"><table id="lcTable"></table></div></div>''',
  guide=f'''<h2 class="x">How the cost is worked out</h2><p>Each call costs (input tokens × input price) + (output tokens × output price). Cached input is charged at the cached rate instead. An agent that takes 8 steps to finish a task makes 8 calls, and each step usually sends the whole conversation so far, so set input tokens to the average across steps.</p>
<h2 class="x">The three biggest savings</h2><ol><li><b>Prompt caching.</b> System prompts, tool definitions and documents that repeat across calls can be cached. Cached reads cost 90–95% less: $0.20 instead of $4 per million on Claude Opus 5.5.</li><li><b>Smaller models for simple steps.</b> Routing, classification and extraction rarely need the biggest model. Haiku 5.5 is 40 times cheaper than Opus 5.5 on input.</li><li><b>Batch.</b> Work that can wait up to a day costs half.</li></ol>
<h2 class="x">Output costs more than input</h2><p>Output tokens cost 5–6 times as much as input. Long answers, verbose JSON and reasoning-heavy settings push costs up fastest, so ask for exactly the format you need.</p>
{PRICE_TABLE}{PRICE_SRC}''', related=["llm-token-counter", "repo-to-prompt"]),
dict(slug="repo-to-prompt", icon="layers", color="#7CD3FF", name="Repo to prompt", h1="Repo to prompt: pack your code for an LLM",
  title="Repo to prompt: turn a codebase into one LLM prompt", tile="Pack a folder of code into one file with exact token counts.",
  desc="Drop a project folder or ZIP and get one prompt file with a file tree and every source file, ready for ChatGPT, Claude or Gemini. Respects .gitignore, skips binaries, counts tokens. Nothing uploaded.",
  intro="Drop a project folder and get one text file containing the file tree and every source file, ready to paste into ChatGPT, Claude or Gemini. It reads .gitignore, skips binaries and lock files, and shows which files eat the most tokens.",
  libs=AI_LIBS + ["jszip"], widget=f'''<div class="tool-ui" id="try"><div class="rpdrop drop"><svg class="i" style="width:34px;height:34px"><use href="#upload"/></svg><b>Drop a project folder here</b><small>Or choose one below. Your code stays on this device.</small>
<div class="actions" style="justify-content:center"><label class="pill o">Choose folder<input type="file" id="rpDir" webkitdirectory directory multiple hidden></label><label class="pill">Choose a ZIP<input type="file" id="rpZip" accept=".zip,application/zip" hidden></label></div></div>
<details class="more"><summary>Options</summary><div class="three"><label class="f">Format<select class="inp" id="rpFmt"><option value="xml">XML tags (best for Claude)</option><option value="md">Markdown</option></select></label>{num("rpMax", "Skip files bigger than (KB)", 300, "10", "1")}{MODEL_SEL("rpModel", "Check it fits in")}</div>
<div class="actions"><label class="tick"><input type="checkbox" id="rpTree" checked> Include file tree</label><label class="tick"><input type="checkbox" id="rpBlank" checked> Collapse blank lines</label><label class="tick"><input type="checkbox" id="rpComments"> Remove full-line comments</label><label class="tick"><input type="checkbox" id="rpLocks"> Include lock files</label></div>
<label class="f">Also ignore (one pattern per line, .gitignore style)<textarea class="inp" id="rpIgnore" rows="2" placeholder="*.test.js&#10;docs/"></textarea></label></details>
{status("rpStatus")}<div id="rpResult" hidden>{result("rp", "Your prompt")}<p class="note" id="rpWarn" style="color:var(--pink)"></p><p class="note" id="rpSkipped"></p>
<div class="actions"><button class="pill o" type="button" id="rpCopy">Copy prompt</button><button class="pill" type="button" id="rpDl">Download</button></div>
<p class="note">Files by token count. Untick any you don't need:</p><div class="rpfiles" id="rpFiles"></div></div>{PRIV.replace("Your files stay", "Your code stays")}</div>''',
  guide='''<h2 class="x">Why pack a repo into one prompt?</h2><p>Chat apps work best when they can see the whole picture: how files relate, what the config says, where a function is called. Uploading files one at a time loses that. One packed file with a tree at the top gives the model the full map, and it works in any chat app, even ones without file uploads.</p>
<h2 class="x">What gets skipped</h2><ul><li>Anything your <code>.gitignore</code> files exclude, including nested ones.</li><li>Build and dependency folders: <code>node_modules</code>, <code>dist</code>, <code>build</code>, <code>.next</code>, <code>vendor</code>, <code>__pycache__</code>, <code>.venv</code>, <code>target</code> and more.</li><li>Binary files (images, fonts, archives, models) and lock files, unless you include them.</li><li>Files over the size limit, 300 KB by default.</li></ul>
<h2 class="x">Getting it to fit</h2><p>The file list is sorted by tokens, so the biggest offenders are at the top: usually generated files, fixtures, snapshots and data. Untick them and the total updates instantly. XML tags (<code>&lt;file path="…"&gt;</code>) are what Anthropic recommends for long documents in Claude prompts; Markdown works well everywhere else.</p>
<h2 class="x">Your code stays private</h2><p>Unlike online repo-to-text services, nothing is uploaded: the folder is read by your browser. That makes it safe for work code under NDA. Token counts use OpenAI's o200k tokenizer; Claude estimates add about 20%.</p>''',
  related=["llm-token-counter", "agent-rules-converter"]),
dict(slug="json-to-toon", icon="swap", color="#9FE3B9", name="JSON to TOON", h1="JSON to TOON converter",
  title="JSON to TOON converter: cut LLM prompt tokens", tile="Same data, 30-60% fewer tokens for tables of records.",
  desc="Convert JSON to TOON (Token-Oriented Object Notation) and see exactly how many tokens you save in your LLM prompts compared with pretty and minified JSON. Free, in your browser.",
  intro="Paste JSON and get TOON, a compact format built for LLM prompts. Lists of records with the same fields shrink the most, often by 30–60%, because field names are written once instead of on every row.",
  libs=AI_LIBS, widget=f'''<div class="tool-ui" id="try"><div class="row2"><label class="f">JSON<textarea class="inp mono" id="ttIn" rows="12" placeholder='{{"users": [{{"id": 1, "name": "Asha"}}, {{"id": 2, "name": "Ben"}}]}}'></textarea></label>
<label class="f">TOON<textarea class="inp mono" id="ttOut" rows="12" readonly></textarea></label></div>
<div class="actions"><button class="pill" type="button" id="ttSample">Try an example</button><button class="pill o" type="button" id="ttCopy">Copy TOON</button></div>
{drop("ttFile", ".json,application/json", "Or drop a .json file", "")}{status("ttStatus")}{stats("ttStats")}</div>''',
  guide='''<h2 class="x">What TOON looks like</h2><p>A list of records becomes a header with the field names, then one line per record:</p>
<pre class="mono">flights[2]{id,airline,price}:
  1,Indigo,42
  2,Akasa,39</pre><p>Objects use indentation like YAML (<code>key: value</code>), and simple lists go on one line (<code>tags[3]: a,b,c</code>). The <code>[2]</code> tells the model how many rows to expect, which helps it check nothing is missing.</p>
<h2 class="x">When it saves the most</h2><ul><li><b>Big savings:</b> lists of records with the same fields, such as search results, product catalogues, logs, CRM rows and tool outputs.</li><li><b>Small savings:</b> deeply nested or irregular data. Minified JSON may be just as compact there, and the token counts above show you which wins.</li></ul>
<h2 class="x">Will the model understand it?</h2><p>Current models read TOON well because it looks like YAML and CSV, which they have seen plenty of. For outputs you parse with code, keep asking for JSON: TOON is best for data you send in, not data you need back. Test on your own prompts before switching a production system.</p>''',
  related=["llm-token-counter", "json-repair"]),
dict(slug="json-repair", icon="wrench", color="#FFD43B", name="JSON repair", h1="JSON repair: fix broken JSON from AI",
  title="JSON repair: fix broken JSON from ChatGPT and Claude", tile="Fix code fences, trailing commas, quotes and cut-off output.",
  desc="Fix invalid JSON from ChatGPT, Claude or any LLM: code fences, text around it, trailing commas, single quotes, comments, True/None, unquoted keys and cut-off output. Free, in your browser.",
  intro="Paste the broken JSON an AI model gave you, extra text and all. It strips the chatter, fixes quotes, commas and Python-style values, closes anything left open when the output was cut off, and tells you what it changed.",
  libs=AI_LIBS, widget=f'''<div class="tool-ui" id="try"><div class="row2"><label class="f">Broken JSON<textarea class="inp mono" id="jrIn" rows="12" placeholder="Paste the model's reply here"></textarea></label>
<label class="f">Fixed JSON<textarea class="inp mono" id="jrOut" rows="12" readonly></textarea></label></div>
<div class="actions"><button class="pill" type="button" id="jrSample">Try a broken example</button><label class="f" style="min-width:140px"><span class="sr">Indent</span><select class="inp" id="jrIndent"><option value="2">2-space indent</option><option value="4">4-space indent</option><option value="0">Minified</option></select></label><button class="pill o" type="button" id="jrCopy">Copy fixed JSON</button></div>
{status("jrStatus")}<ul class="fixes" id="jrFixes"></ul></div>''',
  guide='''<h2 class="x">What it fixes</h2><ul><li>Code fences (<code>```json</code>) and text before or after the JSON, such as "Sure! Here's the data:".</li><li>Trailing commas, single quotes, curly "smart" quotes and unquoted keys.</li><li>Comments (<code>//</code>, <code>/* */</code>, <code>#</code>).</li><li>Python values: <code>True</code>, <code>False</code>, <code>None</code>, plus <code>undefined</code> and <code>NaN</code>.</li><li>Line breaks inside strings, and missing commas between values.</li><li>Output that stopped mid-way: it closes open strings, objects and arrays so you keep what was generated.</li></ul>
<h2 class="x">Stop it happening in the first place</h2><p>Most APIs now offer structured outputs: you pass a JSON Schema and the model is constrained to match it. Use that for anything in production. Cut-off JSON usually means the reply hit its max tokens limit, so raise it or ask for less. Repair is for the times you're working in a chat app or with a model that doesn't support schemas.</p>''',
  related=["json-to-toon", "jsonl-validator"]),
dict(slug="jsonl-validator", icon="check", color="#FF5C8A", name="JSONL dataset validator", h1="JSONL validator for fine-tuning and evals",
  title="JSONL validator for fine-tuning and eval datasets", tile="Check fine-tuning and eval files before you pay to train.",
  desc="Validate JSONL datasets for OpenAI fine-tuning, Claude fine-tuning on Bedrock or your own evals: per-line errors, duplicates, token counts. Convert CSV to JSONL too. Nothing uploaded.",
  intro="Drop a .jsonl file before you upload it for fine-tuning or run an eval. It checks every line, flags the exact problems, counts tokens per example, removes duplicates, and converts a CSV of prompts and answers into JSONL.",
  libs=AI_LIBS + ["xlsx"], widget=f'''<div class="tool-ui" id="try">{drop("jvFile", ".jsonl,.json,.ndjson,.txt,.csv,.tsv,.xlsx,.xls", "Drop a .jsonl file, or a CSV or Excel file to convert", "Up to tens of thousands of lines")}
<div class="three"><label class="f">Format<select class="inp" id="jvFmt"><option value="openai">OpenAI chat fine-tuning</option><option value="claude">Claude fine-tuning (Bedrock)</option><option value="keys">Eval set: my own keys</option></select></label>
<label class="f" id="jvKeysRow" hidden>Required keys, comma separated<input class="inp" id="jvKeys" value="input, expected"></label></div>
<details class="more"><summary>Or paste JSONL</summary><textarea class="inp mono" id="jvPaste" rows="6" placeholder='{{"messages": [{{"role": "user", "content": "Hi"}}, {{"role": "assistant", "content": "Hello!"}}]}}'></textarea></details>
{status("jvStatus")}<div id="jvRes" hidden>{result("jv")}<div class="tbl" id="jvTable" hidden><table><thead><tr><th>Line</th><th>Level</th><th>Problem</th></tr></thead><tbody id="jvRows"></tbody></table></div>
<div class="actions"><button class="pill o" type="button" id="jvClean" disabled>Download a clean copy</button></div></div>{PRIV}</div>''',
  guide='''<h2 class="x">What it checks</h2><ul><li><b>Every line is one valid JSON object.</b> A single bad line makes most upload pages reject the whole file.</li><li><b>OpenAI chat format:</b> a <code>messages</code> array, valid roles (system, developer, user, assistant, tool), content on every message, at least one assistant reply, and <code>weight</code> set only to 0 or 1.</li><li><b>Claude on Bedrock:</b> an optional <code>system</code> string, then messages that alternate user and assistant, starting with the user and ending with the assistant.</li><li><b>Eval sets:</b> the keys you name are present and not empty.</li><li><b>Duplicates:</b> identical examples waste training money and skew evals.</li></ul>
<h2 class="x">Converting a spreadsheet</h2><p>Name your columns <code>prompt</code> and <code>completion</code> (or input/output, question/answer), plus <code>system</code> if you have one. Drop the CSV or Excel file and you get a JSONL file in the format you picked, checked straight away.</p>
<h2 class="x">Token counts</h2><p>The total is roughly what one epoch of training sees, using OpenAI's tokenizer. Training cost is usually tokens × epochs × the training price, so check the provider's fine-tuning pricing before you start.</p>''',
  related=["json-repair", "llm-token-counter"]),
dict(slug="mcp-config-generator", icon="plug", color="#B48CFF", name="MCP config generator", h1="MCP config generator",
  title="MCP config generator for Claude, Cursor and VS Code", tile="One server list, the right config file for every app.",
  desc="Build MCP server configs for Claude Code, Claude Desktop, Cursor, VS Code and Windsurf from one list, or paste a config to convert it. Gets url, serverUrl, servers and type right. Free.",
  libs=["kit"], intro="Every app wants a slightly different MCP file: VS Code uses servers, Windsurf wants serverUrl, Claude Code needs a type on remote servers. Add your servers once and copy the right file for each app, or paste a config you already have to convert it.",
  widget=f'''<div class="tool-ui" id="try"><div class="actions" id="mcPresets"><span class="note">Add a popular server:</span><button class="pill" type="button" data-p="playwright">Playwright</button><button class="pill" type="button" data-p="github">GitHub</button><button class="pill" type="button" data-p="context7">Context7</button><button class="pill" type="button" data-p="notion">Notion</button><button class="pill" type="button" data-p="filesystem">Filesystem</button></div>
<div id="mcList"></div><div class="actions"><button class="pill" type="button" id="mcAdd">Add another server</button></div>
<div class="segbtns" id="mcTabs" role="group" aria-label="App"><button type="button" class="pill" data-c="claude-code">Claude Code</button><button type="button" class="pill" data-c="claude-desktop">Claude Desktop</button><button type="button" class="pill" data-c="cursor">Cursor</button><button type="button" class="pill" data-c="vscode">VS Code</button><button type="button" class="pill" data-c="windsurf">Windsurf</button></div>
<p class="note" id="mcFile"></p><pre class="code" id="mcOut"></pre><p class="note" id="mcWarn" style="color:var(--pink)"></p>
<div class="actions"><button class="pill o" type="button" id="mcCopy">Copy config</button><button class="pill" type="button" id="mcDl">Download file</button></div>
<div id="mcCliRow"><p class="note">Or add them from your terminal:</p><pre class="code" id="mcCli"></pre><div class="actions"><button class="pill" type="button" id="mcCopyCli">Copy commands</button></div></div>
<details class="more"><summary>Convert a config you already have</summary><textarea class="inp mono" id="mcPaste" rows="6" placeholder='Paste a claude_desktop_config.json, .cursor/mcp.json, .vscode/mcp.json…'></textarea><div class="actions"><button class="pill o" type="button" id="mcImport">Import</button></div></details>
{status("mcStatus")}</div>''',
  guide='''<h2 class="x">The differences that break configs</h2><div class="tbl"><table><thead><tr><th>App</th><th>File</th><th>Top-level key</th><th>Remote server</th><th>Variables</th></tr></thead><tbody>
<tr><td>Claude Code</td><td>.mcp.json</td><td>mcpServers</td><td>"type": "http" + url (type is required)</td><td>${NAME}</td></tr>
<tr><td>Claude Desktop</td><td>claude_desktop_config.json</td><td>mcpServers</td><td>Add it under Settings → Connectors, or bridge with mcp-remote</td><td>values in env</td></tr>
<tr><td>Cursor</td><td>.cursor/mcp.json</td><td>mcpServers</td><td>url</td><td>${env:NAME}</td></tr>
<tr><td>VS Code</td><td>.vscode/mcp.json</td><td><b>servers</b></td><td>"type": "http" + url</td><td>${input:id} prompts</td></tr>
<tr><td>Windsurf</td><td>~/.codeium/windsurf/mcp_config.json</td><td>mcpServers</td><td><b>serverUrl</b></td><td>${env:NAME}</td></tr></tbody></table></div>
<p>A config copied from one app to another often fails without an error: Windsurf ignores <code>url</code>, VS Code ignores <code>mcpServers</code> in .vscode/mcp.json, and Claude Code treats a server with a url but no type as a local command.</p>
<h2 class="x">Keep secrets out of the file</h2><p>Write <code>${GITHUB_TOKEN}</code> instead of the token itself and set it in your shell. The generator converts it to each app's syntax, and for VS Code it adds an input prompt so you're asked for the value. Then the file is safe to commit.</p>''' + src(("Claude Code: MCP", "https://code.claude.com/docs/en/mcp"), ("VS Code: MCP configuration reference", "https://code.visualstudio.com/docs/copilot/reference/mcp-configuration"), ("Windsurf: MCP", "https://docs.windsurf.com/windsurf/cascade/mcp"), ("Cursor: MCP", "https://cursor.com/docs/context/mcp")) + '<p class="note">Formats checked 9 December 2026.</p>',
  related=["agent-rules-converter", "repo-to-prompt"]),
dict(slug="agent-rules-converter", icon="swap", color="#FF9F5A", name="AGENTS.md converter", h1="AGENTS.md to CLAUDE.md converter",
  title="AGENTS.md to CLAUDE.md and Cursor rules converter", tile="One set of agent rules for every coding tool, plus a token check.",
  desc="Convert agent instructions between AGENTS.md, CLAUDE.md, Cursor .mdc rules, Copilot, GEMINI.md and Windsurf, and see what the file costs in tokens on every request. Free.",
  intro="Paste your AGENTS.md, CLAUDE.md or Cursor rules and get the same instructions in the right file for every coding agent. It also shows how many tokens the file adds to every single request, and what to cut.",
  libs=AI_LIBS + ["jszip"], widget=f'''<div class="tool-ui" id="try"><label class="f">Your rules (any format)<textarea class="inp mono" id="arIn" rows="10" placeholder="# Project rules&#10;- Run npm test before committing&#10;- Use TypeScript strict mode"></textarea></label>
{drop("arFile", ".md,.mdc,.txt,.cursorrules,.windsurfrules", "Or drop AGENTS.md, CLAUDE.md, .cursorrules or a .mdc file", "")}
<div class="segbtns" id="arTabs" role="group" aria-label="Target"><button type="button" class="pill" data-t="agents">AGENTS.md</button><button type="button" class="pill" data-t="claude">CLAUDE.md</button><button type="button" class="pill" data-t="cursor">Cursor</button><button type="button" class="pill" data-t="copilot">Copilot</button><button type="button" class="pill" data-t="gemini">GEMINI.md</button><button type="button" class="pill" data-t="windsurf">Windsurf</button></div>
<label class="f" id="arDescRow" hidden>Rule description (Cursor)<input class="inp" id="arDesc" value="Project rules"></label>
<p class="note" id="arPath"></p><p class="note" id="arNote"></p><pre class="code" id="arOut"></pre>
<div class="actions"><button class="pill o" type="button" id="arCopy">Copy</button><button class="pill" type="button" id="arDl">Download all six as a ZIP</button></div>{status("arStatus")}
<h3 class="x" style="margin:8px 0 0">What it costs you</h3><div class="three">{MODEL_SEL("arModel", "Model")}</div>{stats("arStats")}<ul class="fixes" id="arTips"></ul></div>''',
  guide='''<h2 class="x">Which file does each agent read?</h2><ul><li><b>AGENTS.md</b>: the shared standard, read by OpenAI Codex, Cursor, GitHub Copilot, Google Jules, Zed, Aider and others.</li><li><b>CLAUDE.md</b>: Claude Code. It can import other files, so a CLAUDE.md containing just <code>@AGENTS.md</code> keeps one source of truth.</li><li><b>.cursor/rules/*.mdc</b>: Cursor project rules, with front matter that says when the rule applies.</li><li><b>.github/copilot-instructions.md</b>: GitHub Copilot repository instructions.</li><li><b>GEMINI.md</b>: Gemini CLI. <b>.windsurf/rules/</b>: Windsurf.</li></ul>
<h2 class="x">Your rules file is a recurring cost</h2><p>Agents load these files into every request. A 3,000-token CLAUDE.md in a session of 200 requests is 600,000 input tokens: about $1.20 on Sonnet 5.5 uncached, or $0.06 once cached. Across a team that adds up, and long rules also dilute the instructions that matter.</p>
<h2 class="x">What makes a good rules file</h2><ul><li>The exact commands to build, test and lint.</li><li>Project-specific conventions the agent can't guess, not generic advice like "write clean code".</li><li>Pointers to files instead of pasted examples.</li><li>Capitals for the two or three rules that really matter, not every line.</li></ul>''',
  related=["mcp-config-generator", "llm-token-counter"]),
]

VID = "video/*,.mp4,.mov,.webm,.mkv,.m4v"
def vwidget(mode, controls):
    return f'''<div class="tool-ui" id="try"><div id="vtTool" data-mode="{mode}" hidden></div>{drop("vtFile", VID, "Choose a video or drop it here", "MP4, MOV or WebM. It stays on your device.", icon="upload")}
<div id="vtPanel" hidden style="display:grid;gap:12px"><p class="note" id="vtInfo"></p><video id="vtVideo" playsinline preload="auto" style="width:100%;max-height:360px;border:2.5px solid var(--line);border-radius:14px;background:#000"></video>
{controls}</div>{status("vtStatus")}<div id="vtShotBox" hidden><img id="vtShot" alt="Captured frame" style="max-width:100%;border:2.5px solid var(--line);border-radius:12px"><p class="note" id="vtShotInfo"></p></div>
<p class="note">Your video stays on your device. Frames are captured by this browser tab, and nothing is uploaded.</p></div>'''
FMT = '<label class="f">Format<select class="inp" id="vtFmt"><option value="image/png">PNG (lossless)</option><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option></select></label>'
SCRUB = '<label class="f">Move to any moment <span id="vtTime" class="note">0:00.00</span><input type="range" id="vtScrub" min="0" max="1" step="0.0167" value="0"></label>'

VIDEO_PAGES = [
dict(slug="video-last-frame", icon="image", color="#FF5C8A", name="Last frame extractor", h1="Extract the last frame of a video",
  title="Extract the last frame of a video, free (for AI video)", tile="Grab the final frame to start your next AI clip from it.",
  desc="Get the last frame of any video as a full-resolution PNG, to chain clips in Veo, Sora, Kling, Runway or Luma with image-to-video. Or grab any frame. Free, nothing uploaded.",
  intro="Drop a clip and get its last frame as a full-resolution image in one click. Feed it into image-to-video in Veo, Sora, Kling, Runway or Luma to continue the shot seamlessly, without paying to regenerate a starting frame.",
  libs=["kit"], script="video-tools", widget=vwidget("last", SCRUB + f'''<div class="actions"><button class="pill o" type="button" id="vtLast">Last frame</button><button class="pill" type="button" id="vtFirst">First frame</button><button class="pill" type="button" id="vtBack">Back 1 frame</button><button class="pill" type="button" id="vtHere">This frame</button></div>
<div class="three">{FMT}</div><div class="actions"><button class="pill o" type="button" id="vtSave">Download frame</button><button class="pill" type="button" id="vtCopyImg">Copy image</button></div>'''),
  guide='''<h2 class="x">Why the last frame matters for AI video</h2><p>Most AI video models make clips of 5 to 10 seconds. To build a longer scene, you start each new clip from the final frame of the previous one using image-to-video, so the character, lighting and camera position carry over. Screenshots from a video player are often blurry, scaled down or a frame early; this tool reads the frame straight from the file at full resolution.</p>
<h2 class="x">How to chain clips</h2><ol><li>Generate your first clip and download it.</li><li>Drop it here and press <b>Last frame</b>, then <b>Download frame</b> as PNG.</li><li>Upload the PNG as the start image for your next generation, with a prompt for what happens next.</li><li>Repeat, then join the clips in any editor.</li></ol>
<h2 class="x">Tips</h2><ul><li>If the last frame is a fade or motion blur, press <b>Back 1 frame</b> a few times for a sharper start image.</li><li>PNG keeps every detail. Use JPG if your video tool limits upload size.</li><li>iPhone videos in HEVC may only open in Safari. If a file won't load, convert it to MP4 (H.264) first.</li></ul>''',
  related=["video-to-frames", "video-crop-9-16"]),
dict(slug="video-to-frames", icon="layers", color="#7CD3FF", name="Video to frames", h1="Video to frames",
  title="Video to frames: extract images every N seconds, free", tile="Pull frames every few seconds, or a set number, as images.",
  desc="Extract frames from a video every N seconds, or a set number spread evenly, as PNG, JPG or WebP in a ZIP. For thumbnails, storyboards and AI reference images. Free, in your browser.",
  intro="Turn a video into images: one frame every few seconds, or a set number spread evenly across the clip. Use them as thumbnails, storyboard panels or reference images for AI image and video tools.",
  libs=["jszip"], script="video-tools", widget=vwidget("frames", f'''{radios("vtHow", [("every", "Every N seconds"), ("count", "N frames in total")], "every")}
<div class="three">{num("vtN", "N", 2, "0.5", "0.05")}{num("vtW", "Width (px, blank = full size)", "", "10", "16")}{FMT}</div><div class="actions"><button class="pill o" type="button" id="vtGo">Extract frames</button></div>'''),
  guide='''<h2 class="x">Two ways to pick frames</h2><ul><li><b>Every N seconds:</b> one frame at 0s, 2s, 4s and so on. Good for storyboards and reviewing a long clip quickly.</li><li><b>N frames in total:</b> spread evenly from the first frame to the last. Good for picking a thumbnail or building a reference set for an AI tool.</li></ul>
<h2 class="x">Uses</h2><ul><li>Reference images to keep a character consistent across AI generations.</li><li>Storyboards and shot reviews for clients.</li><li>Thumbnails and social images.</li><li>Training or evaluation images for vision models.</li></ul><p>You get a ZIP when there's more than one frame. Up to 600 frames per run.</p>''',
  related=["video-last-frame", "video-to-gif"]),
dict(slug="video-to-gif", icon="spark", color="#FFD43B", name="Video to GIF", h1="Video to GIF converter",
  title="Video to GIF converter: free, private, no watermark", tile="Turn a clip into a GIF with your own size, speed and length.",
  desc="Convert MP4, MOV or WebM to GIF in your browser. Pick the start, end, width and frame rate. No watermark, no upload, no sign-up. Great for showing off AI video and product demos.",
  intro="Turn a short clip into a GIF for Slack, GitHub READMEs, docs or social posts. Pick the part you want, the width and the frame rate. No watermark, and the video never leaves your device.",
  libs=["gifenc"], script="video-tools", widget=vwidget("gif", f'''<div class="three">{num("vtStart", "Start (seconds)", 0, "0.1")}{num("vtEnd", "End (seconds)", 4, "0.1")}{num("vtFps", "Frames per second", 12, "1", "2", "30")}</div>
<div class="three">{num("vtW", "Width (px)", 480, "10", "80")}<label class="tick" style="align-self:end"><input type="checkbox" id="vtLoop" checked> Loop forever</label></div><div class="actions"><button class="pill o" type="button" id="vtGo">Make GIF</button></div>'''),
  guide='''<h2 class="x">Getting a small, sharp GIF</h2><p>GIF size grows with width × height × frames. The fastest wins: keep it short (2–6 seconds), drop to 10–12 frames per second, and use a width of 480–640px. A 4-second, 480px, 12 fps GIF is usually 2–6 MB.</p>
<h2 class="x">Size limits worth knowing</h2><ul><li>GitHub shows images up to 10 MB in READMEs and issues.</li><li>Slack and Discord preview large GIFs but load them slowly on mobile.</li><li>For anything longer than about 10 seconds, a muted MP4 is smaller and sharper than a GIF.</li></ul>
<p>Colours are reduced to 256 per frame, which GIF requires. Smooth gradients may band slightly; that's the format, not the converter.</p>''',
  related=["video-crop-9-16", "video-to-frames"]),
dict(slug="video-crop-9-16", icon="crop", color="#9FE3B9", name="Crop video to 9:16", h1="Crop video to 9:16, 1:1 or 4:5",
  title="Crop video to 9:16 for Reels, Shorts and TikTok, free", tile="Reframe and trim a clip for Reels, Shorts, TikTok or feeds.",
  desc="Crop and trim a video to 9:16 for Reels, Shorts and TikTok, or 1:1 and 4:5 for feeds, in your browser. Move the frame, keep the sound, no watermark and no upload.",
  intro="Turn a 16:9 clip, including AI-generated video, into 9:16 for Reels, Shorts and TikTok, or 1:1 and 4:5 for feeds. Slide the frame to keep the subject in view, trim the start and end, and download. No watermark.",
  libs=["kit"], script="video-tools", widget=vwidget("crop", SCRUB + f'''<div class="three"><label class="f">Shape<select class="inp" id="vtRatio"><option value="9:16">9:16 (Reels, Shorts, TikTok)</option><option value="1:1">1:1 (square)</option><option value="4:5">4:5 (Instagram feed)</option><option value="16:9">16:9 (YouTube)</option><option value="orig">Keep original</option></select></label>
<label class="f">Frame position, left to right<input type="range" id="vtX" min="0" max="100" value="50"></label><label class="f">Top to bottom<input type="range" id="vtY" min="0" max="100" value="50"></label></div>
<div class="row2" style="align-items:start"><canvas id="vtPrev" style="border:2.5px solid var(--line);border-radius:12px;background:#000;max-width:100%"></canvas><div style="display:grid;gap:10px">
<div class="three">{num("vtStart", "Start (seconds)", 0, "0.1")}{num("vtEnd", "End (seconds)", 10, "0.1")}</div><label class="f">Resolution (longest side)<select class="inp" id="vtRes"><option value="1920">1920 (1080×1920 for 9:16)</option><option value="1280">1280 (720×1280)</option><option value="1080">1080</option></select></label>
<label class="tick"><input type="checkbox" id="vtAudio" checked> Keep the sound</label><p class="note" id="vtOut"></p></div></div>
<div class="actions"><button class="pill o" type="button" id="vtGo">Crop and download</button></div><p class="note">The clip plays once while it's recorded, so a 30-second clip takes 30 seconds. Keep this tab open.</p>'''),
  guide='''<h2 class="x">The sizes each platform wants</h2><div class="tbl"><table><thead><tr><th>Where</th><th>Shape</th><th>Size</th></tr></thead><tbody>
<tr><td>Instagram Reels, YouTube Shorts, TikTok</td><td>9:16</td><td>1080×1920</td></tr><tr><td>Instagram and LinkedIn feed</td><td>4:5 or 1:1</td><td>1080×1350 or 1080×1080</td></tr><tr><td>YouTube, X, LinkedIn video</td><td>16:9</td><td>1920×1080</td></tr></tbody></table></div>
<h2 class="x">Reframing AI video</h2><p>Most AI video models default to 16:9. Cropping to 9:16 keeps only the middle third, so slide the frame to follow your subject, or generate in 9:16 from the start if your model supports it.</p>
<h2 class="x">About the file</h2><p>Chrome and Edge save MP4 where they can; other browsers save WebM, which TikTok, YouTube and most editors accept. The video is re-encoded at a high bitrate, so quality stays close to the original.</p>''',
  related=["video-last-frame", "video-to-gif"]),
]

PAGES_5 = AI_PAGES + VIDEO_PAGES

SS_SRC = src(("iGeeksBlog: WhatsApp now lets you create stickers with audio", "https://www.igeeksblog.com/whatsapp-sound-stickers-iphone-android/"),
              ("WABetaInfo: sticker messages with audio on iOS", "https://wabetainfo.com/whatsapp-is-rolling-out-sticker-messages-with-audio-on-ios/"),
              ("Android Headlines: sound stickers in Android beta", "https://www.androidheadlines.com/2026/11/whatsapp-testing-sound-stickers-android-beta.html"))
SS_RANGE = lambda id_, label, mn, mx, step, val: f'<label class="f">{label} <span class="note" id="{id_}L"></span><input type="range" id="{id_}" min="{mn}" max="{mx}" step="{step}" value="{val}"></label>'
STICKER_PAGES = [
dict(slug="whatsapp-sound-sticker-maker", app="sticker", icon="spark", color="#25D366", name="WhatsApp sound sticker maker", h1="WhatsApp sound sticker maker",
  title="WhatsApp Sound Sticker Maker: stickers that talk | Choomba", tile="Selfie stickers that talk: cut-out, captions, voice effects.",
  desc="Make WhatsApp sound stickers of yourself: record a 5-second selfie, get cut out with a white sticker border, add a caption and a voice effect, save an MP4. Or turn any clip into a sticker sound. Free, nothing uploaded.",
  intro="Record 5 seconds of you saying your line. You're cut out with a white sticker border, dropped on a fun background with a caption and a voice effect, and saved as a video WhatsApp turns into a sticker that talks. It all happens on your phone or computer; nothing is uploaded.",
  libs=["kit", "lame"], script="sound-sticker", widget=f'''<div class="tool-ui" id="try">
<div class="segbtns" id="ssTabs" role="group" aria-label="Sticker type"><button type="button" class="pill" data-m="video">Video sticker (up to 5 s)</button><button type="button" class="pill" data-m="sound">Sound only (up to 10 s)</button></div>
<div class="ssstart"><button class="pill o ssbig" type="button" id="ssCam">Make a selfie sticker</button><button class="pill o ssbig" type="button" id="ssRec" hidden>● Record your voice</button>
{drop("ssFile", "video/*,audio/*,.mp4,.mov,.webm,.m4v,.3gp,.mp3,.m4a,.aac,.wav,.ogg,.opus,.amr,.flac", "Or drop a video or a sound", "MP4, MOV, WebM, MP3, M4A, WAV, OGG", icon="upload")}</div>
<div id="ssTplWrap"><p class="note" style="margin:0 0 6px">Start from a template, or write your own caption later:</p><div class="actions" id="ssTpl"></div></div>
<progress id="ssProg" max="1" value="0" hidden style="width:100%"></progress>{status("ssStatus")}<p class="note" id="ssInfo"></p>
<div id="ssCamBox" hidden class="ssstage"><video id="ssCamV" muted playsinline hidden></video><canvas id="ssLive" class="sscanvas" aria-label="Camera preview"></canvas>
<div class="actions" style="justify-content:center"><button class="pill o ssbig" type="button" id="ssShoot">● Record</button><button class="pill" type="button" id="ssCamOff">Close camera</button></div>
<p class="note" style="text-align:center">3, 2, 1, then up to 5 seconds. Say your line loud. The cut-out appears once its model loads.</p></div>
<div id="ssSrcBox" hidden><video id="ssVideo" playsinline preload="auto" muted hidden></video><div class="row2" style="align-items:start"><canvas id="ssFrame" class="sscanvas" aria-label="Frame preview"></canvas>
<div style="display:grid;gap:10px">{SS_RANGE("ssStart", "Start at", 0, 1, 0.05, 0)}{SS_RANGE("ssLen", "Length", 0.5, 5, 0.1, 3)}{SS_RANGE("ssZoom", "Zoom", 1, 3, 0.05, 1)}
<label class="f">Left to right<input type="range" id="ssX" min="0" max="100" value="50"></label><label class="f">Top to bottom<input type="range" id="ssY" min="0" max="100" value="50"></label>
<button class="pill o ssbig" type="button" id="ssMake">Make my sticker</button></div></div></div>
<div id="ssEdit" hidden><div class="row2" style="align-items:start"><div class="ssstage"><canvas id="ssPrev" class="sscanvas" aria-label="Sticker preview"></canvas>
<div class="actions" style="justify-content:center"><button class="pill" type="button" id="ssPlay">▶ Play with sound</button><button class="pill" type="button" id="ssRedo">Redo</button></div></div>
<div style="display:grid;gap:10px"><label class="tick"><input type="checkbox" id="ssCut" checked> Cut me out (white sticker border)</label><p class="note" id="ssCutNote" hidden>No person found in this clip, so it stays framed.</p>
<label class="f">Background<select class="inp" id="ssBg"><option value="sunburst">Sunburst</option><option value="confetti">Confetti</option><option value="blur">Blurred original</option><option value="photo">Original</option><option value="green">Green</option><option value="yellow">Yellow</option><option value="pink">Pink</option><option value="purple">Purple</option><option value="sky">Sky</option></select></label>
<label class="f">Caption<input class="inp" id="ssCap" maxlength="40" placeholder="SALARY CREDITED"></label>
<div class="three"><label class="f">Style<select class="inp" id="ssCapStyle"><option value="meme">Meme</option><option value="bubble">Speech bubble</option><option value="neon">Neon</option><option value="label">Label</option></select></label>
<label class="f">Where<select class="inp" id="ssCapPos"><option value="bottom">Bottom</option><option value="top">Top</option></select></label>
<label class="f">Voice<select class="inp" id="ssFxV"><option value="none">Normal</option><option value="chipmunk">Chipmunk</option><option value="deep">Deep villain</option><option value="robot">Robot</option><option value="echo">Echo</option><option value="radio">Old radio</option><option value="stadium">Stadium</option></select></label></div>
<div class="actions"><label class="tick"><input type="checkbox" id="ssBounce" checked> Bounce in</label><label class="tick"><input type="checkbox" id="ssMirror"> Mirror</label></div>
<div class="actions"><button class="pill o ssbig" type="button" id="ssSave">Save sticker</button><button class="pill" type="button" id="ssShare" hidden>Share to WhatsApp</button></div>
<video id="ssOutV" controls playsinline hidden style="max-width:200px;border-radius:14px;border:2.5px solid var(--line)"></video></div></div></div>
<div id="ssSoundBox" hidden style="display:grid;gap:12px"><canvas id="ssWave" style="width:100%;height:90px;border:2.5px solid var(--line);border-radius:14px;background:var(--paper);cursor:pointer" title="Click to start here"></canvas>
<div class="three">{SS_RANGE("ssStartA", "Start at", 0, 1, 0.05, 0)}{SS_RANGE("ssLenA", "Length", 0.5, 10, 0.1, 10)}
<label class="f">Voice effect<select class="inp" id="ssFx"><option value="none">None</option><option value="chipmunk">Chipmunk</option><option value="deep">Deep villain</option><option value="robot">Robot</option><option value="echo">Echo</option><option value="radio">Old radio</option><option value="stadium">Stadium</option></select></label></div>
<label class="tick"><input type="checkbox" id="ssBoost" checked> Make it louder and even</label>
<div class="actions"><button class="pill" type="button" id="ssPlayA">▶ Play</button><button class="pill o" type="button" id="ssMp3">Download MP3</button><button class="pill" type="button" id="ssWav">Download WAV</button></div></div>
<p class="note">Your camera, voice and files stay on your device. Nothing is uploaded or stored anywhere else.</p></div>''',
  guide='''<h2 class="x">Add it in WhatsApp</h2><ol><li>Open a chat, tap the sticker icon, then <b>Create</b> (the + tile).</li><li><b>Video sticker:</b> pick the video you saved here from your gallery and keep its original sound.</li><li><b>Sound only:</b> pick any photo or sticker, tap the sound option and choose the MP3 you saved here (or record straight into WhatsApp).</li><li>Preview it and send. Your friends tap the speaker icon on the sticker to hear it.</li></ol>
<p>WhatsApp started rolling out sound stickers on 24 November 2026, a few accounts at a time. If you don't see the sound option yet, update WhatsApp and check again in a few days.</p>
<h2 class="x">The limits</h2><div class="tbl"><table><thead><tr><th>Sticker made from</th><th>Sound you can add</th><th>Longest sound</th></tr></thead><tbody>
<tr><td>A video</td><td>The video's own sound, a built-in effect, a file or your voice</td><td>5 seconds</td></tr>
<tr><td>A photo or an existing sticker</td><td>A built-in effect, an audio file or your voice</td><td>10 seconds</td></tr></tbody></table></div>
<p>This tool cuts your clip to fit, makes quiet audio louder and adds a short fade so the sound doesn't click.</p>
<h2 class="x">How the cut-out works</h2><p>A small model from Google (MediaPipe Selfie Segmentation) finds the person in each frame, right in your browser. It works best with one person, face and shoulders in view, and good light. Pets and objects aren\'t detected, so turn off <b>Cut me out</b> for those and they\'ll sit in a tilted photo frame instead.</p>
<h2 class="x">Ideas that land in group chats</h2><ul><li>"Who scheduled this meeting?!" in your own voice with the Deep villain effect.</li><li>Your pet's best 3 seconds with a caption.</li><li>A chipmunk "Happy birthday" for the family group.</li><li>A "Salary credited" scream on the 1st of the month.</li></ul>
<p class="note">Use clips you have the right to share. Movie scenes and songs belong to their owners, so keep those for chats with friends.</p>
<h2 class="x">Video sticker or sound only?</h2><p>Pick <b>Video sticker</b> when the moment is visual: a reaction, a face, a pet. Pick <b>Sound only</b> when the line is the joke: you get up to 10 seconds and can put it on any sticker you already love.</p>''' + SS_SRC + '<p class="note">WhatsApp details checked 11 December 2026.</p>',
  related=["video-to-gif", "video-crop-9-16"]),
]
PAGES_5 = PAGES_5 + STICKER_PAGES
