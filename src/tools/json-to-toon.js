/* JSON to TOON (Token-Oriented Object Notation): same data, fewer tokens for LLM prompts. Shows exact token savings. */
(() => {
const $ = s => document.querySelector(s);
const isPrim = v => v === null || ["string", "number", "boolean"].includes(typeof v);
const needQ = s => s === "" || /^\s|\s$/.test(s) || /[,:"\\\n\r\t\[\]{}#]/.test(s) || /^-/.test(s) || /^(true|false|null)$/.test(s) || /^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(s);
const str = s => needQ(s) ? JSON.stringify(s) : s;
const prim = v => v === null ? "null" : typeof v === "string" ? str(v) : typeof v === "number" ? (Number.isFinite(v) ? String(v) : "null") : String(v);
const key = k => /^[A-Za-z_][\w.]*$/.test(k) ? k : JSON.stringify(k);
const tabular = a => a.length > 0 && a.every(o => o && typeof o === "object" && !Array.isArray(o)) && (() => {
  const ks = Object.keys(a[0]); return ks.length > 0 && a.every(o => { const k2 = Object.keys(o); return k2.length === ks.length && k2.every((k, i) => k === ks[i] && isPrim(o[k])); }) && ks;
})();
const enc = (v, ind, name) => {
  const pad = "  ".repeat(ind), head = name == null ? "" : key(name);
  if (Array.isArray(v)) {
    const n = v.length;
    if (v.every(isPrim)) return [`${pad}${head}[${n}]:${n ? " " + v.map(prim).join(",") : ""}`];
    const ks = tabular(v);
    if (ks) return [`${pad}${head}[${n}]{${ks.map(key).join(",")}}:`, ...v.map(o => `${pad}  ${ks.map(k => prim(o[k])).join(",")}`)];
    const lines = [`${pad}${head}[${n}]:`];
    v.forEach(it => {
      if (isPrim(it)) lines.push(`${pad}  - ${prim(it)}`);
      else if (Array.isArray(it)) { const sub = enc(it, ind + 2, null); lines.push(`${pad}  - ${sub[0].trim()}`, ...sub.slice(1)); }
      else { const ks2 = Object.keys(it); if (!ks2.length) { lines.push(`${pad}  -`); return; }
        const sub = ks2.flatMap(k => enc(it[k], ind + 2, k)); lines.push(`${pad}  - ${sub[0].trim()}`, ...sub.slice(1)); }
    });
    return lines;
  }
  if (v && typeof v === "object") {
    const ks = Object.keys(v);
    if (name == null) return ks.flatMap(k => enc(v[k], ind, k));
    return ks.length ? [`${pad}${head}:`, ...ks.flatMap(k => enc(v[k], ind + 1, k))] : [`${pad}${head}:`];
  }
  return [`${pad}${head}${name == null ? "" : ": "}${prim(v)}`];
};
const toToon = v => enc(v, 0, null).join("\n");
const toCsv = a => { const ks = tabular(a); if (!ks) return null; const c = x => { const s = x === null ? "" : String(x); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }; return [ks.join(","), ...a.map(o => ks.map(k => c(o[k])).join(","))].join("\n"); };
const run = AI.debounce(async () => {
  const src = $("#ttIn").value.trim(), st = $("#ttStatus");
  if (!src) { $("#ttOut").value = ""; $("#ttStats").innerHTML = ""; return; }
  let data; try { data = JSON.parse(src); } catch (e) { FT.say(st, "That isn't valid JSON: " + e.message.replace(/^JSON\.parse: /, "") + ". Try the JSON repair tool first.", "err"); return; }
  FT.say(st, "");
  const toon = toToon(data); $("#ttOut").value = toon;
  await AI.loadTok();
  const t = s => GPTTok.count(s), pretty = t(JSON.stringify(data, null, 2)), mini = t(JSON.stringify(data)), tt = t(toon), csv = Array.isArray(data) && toCsv(data);
  const rows = [[AI.num(pretty), "tokens as pretty JSON"], [AI.num(mini), "tokens as minified JSON"], [AI.num(tt), "tokens as TOON", true],
    [Math.round((1 - tt / pretty) * 100) + "%", "fewer tokens than pretty JSON"], [Math.round((1 - tt / mini) * 100) + "%", "fewer than minified JSON"]];
  if (csv) rows.push([AI.num(t(csv)), "tokens as CSV (loses types and nesting)"]);
  $("#ttStats").innerHTML = rows.map(([v, l, hi]) => `<div class="counter${hi ? " on" : ""}"><b>${v}</b><small>${l}</small></div>`).join("");
}, 250);
$("#ttIn").addEventListener("input", run);
$("#ttCopy").addEventListener("click", () => MHU.copy($("#ttOut").value).then(() => FT.say($("#ttStatus"), "TOON copied.", "ok")));
$("#ttSample").addEventListener("click", () => { $("#ttIn").value = JSON.stringify({context: {task: "Pick the cheapest flight", currency: "USD"}, flights: [
  {id: 1, airline: "Indigo", from: "MAA", to: "BLR", price: 42, stops: 0}, {id: 2, airline: "Air India", from: "MAA", to: "BLR", price: 55, stops: 0},
  {id: 3, airline: "Akasa", from: "MAA", to: "BLR", price: 39, stops: 1}, {id: 4, airline: "SpiceJet", from: "MAA", to: "BLR", price: 37, stops: 1}], tags: ["domestic", "morning"]}, null, 2); run(); });
FT.drop($("#ttFile"), async fs => { $("#ttIn").value = await fs[0].text(); run(); });
window.TOON = {toToon};
})();
