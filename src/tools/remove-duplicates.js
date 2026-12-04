(() => {
const $ = s => document.querySelector(s), out = $("#rdOut");
let rows = [], file = null, isCsv = true, last = null;
const hasHead = () => $("#rdHeader").checked;
const cols = () => { const n = Math.max(0, ...rows.slice(0, 50).map(r => r.length)); return Array.from({length: n}, (_, i) => hasHead() && rows[0] && String(rows[0][i] ?? "").trim() ? String(rows[0][i]) : `Column ${XLSX.utils.encode_col(i)}`); };
const drawCols = () => { $("#rdCols").innerHTML = cols().map((c, i) => `<label class="kw ok"><input type="checkbox" value="${i}" checked> ${MHU.esc(c).slice(0, 40)}</label>`).join(""); };
FT.drop($("#rdFile"), async fs => {
  try { const r = await FT.readSheet(fs[0]); file = fs[0]; isCsv = r.isCsv; rows = FT.rowsOf(r.wb); if (!rows.length) throw new Error("empty");
        FT.preview(rows, $("#rdPrev"), 5); drawCols(); $("#rdStage").hidden = false; $("#rdRes").innerHTML = ""; FT.say(out, ""); }
  catch (err) { FT.say(out, "That file couldn't be read, or it's empty. Use a .csv, .xlsx or .xls file.", "err"); }
});
$("#rdHeader").addEventListener("change", drawCols);
$("#rdAll").addEventListener("click", () => document.querySelectorAll("#rdCols input").forEach(c => c.checked = true));
$("#rdNone").addEventListener("click", () => document.querySelectorAll("#rdCols input").forEach(c => c.checked = false));
$("#rdGo").addEventListener("click", () => {
  const pick = [...document.querySelectorAll("#rdCols input:checked")].map(c => +c.value);
  if (!pick.length) return FT.say(out, "Tick at least one column to compare.", "err");
  const ci = $("#rdCase").checked, tr = $("#rdTrim").checked, start = hasHead() ? 1 : 0, seen = new Map(), keep = rows.slice(0, start), dup = rows.slice(0, start);
  for (let i = start; i < rows.length; i++) {
    const key = pick.map(j => { let v = String(rows[i][j] ?? ""); if (tr) v = v.trim().replace(/\s+/g, " "); if (ci) v = v.toLowerCase(); return v; }).join("\u0001");
    if (seen.has(key)) dup.push(rows[i]); else { seen.set(key, i); keep.push(rows[i]); }
  }
  const n = dup.length - start; last = {keep, dup};
  $("#rdRes").innerHTML = n ? `<div class="counters"><div class="counter"><b>${n.toLocaleString()}</b><small>duplicate rows removed</small></div><div class="counter"><b>${(keep.length - start).toLocaleString()}</b><small>rows left</small></div></div>
    <div class="actions"><button class="pill o" type="button" id="rdDl">Download cleaned file</button><button class="pill" type="button" id="rdDup">Download just the duplicates</button></div>` : "";
  FT.say(out, n ? "" : "No duplicates found with those columns.", n ? "" : "ok");
  if (n) {
    const save = (r, suffix) => isCsv ? FT.download(FT.csvBlob(r), `${FT.base(file.name)}-${suffix}.csv`) : FT.download(FT.xlsxBlob(r), `${FT.base(file.name)}-${suffix}.xlsx`);
    $("#rdDl").onclick = () => save(last.keep, "no-duplicates"); $("#rdDup").onclick = () => save(last.dup, "duplicates");
  }
});
})();
