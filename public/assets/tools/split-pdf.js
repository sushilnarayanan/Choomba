(() => {
const $ = s => document.querySelector(s), out = $("#spOut");
let file = null, n = 0;
const mode = () => document.querySelector('input[name="spMode"]:checked').value;
const sync = () => { $("#spRanges").closest("label").hidden = mode() !== "ranges"; $("#spEvery").closest("label").hidden = mode() !== "every"; };
document.querySelectorAll('input[name="spMode"]').forEach(r => r.addEventListener("change", sync)); sync();
FT.drop($("#spFile"), async fs => {
  const f = fs.find(FT.isPdf); if (!f) return FT.say(out, "Choose a PDF file.", "err");
  try { const d = await FT.loadPdf(await f.arrayBuffer()); file = f; n = d.getPageCount(); $("#spInfo").textContent = `${f.name}: ${n} page${n > 1 ? "s" : ""}`; $("#spGo").disabled = false; FT.say(out, ""); }
  catch (err) { FT.say(out, err.message, "err"); }
});
$("#spGo").addEventListener("click", e => FT.busy(e.target, async () => {
  try {
    if (!file) throw new Error("Choose a PDF first.");
    const src = await FT.loadPdf(await file.arrayBuffer()), m = mode();
    let groups;
    if (m === "all") groups = Array.from({length: n}, (_, i) => [i + 1, i + 1]);
    else if (m === "every") { const k = Math.max(1, Math.round(+$("#spEvery").value || 1)); groups = []; for (let a = 1; a <= n; a += k) groups.push([a, Math.min(n, a + k - 1)]); }
    else groups = FT.ranges($("#spRanges").value, n);
    if (groups.length > 300) throw new Error("That would make more than 300 files. Try larger ranges.");
    const parts = [];
    for (const [a, b] of groups) {
      const d = await PDFLib.PDFDocument.create();
      (await d.copyPages(src, Array.from({length: b - a + 1}, (_, i) => a - 1 + i))).forEach(p => d.addPage(p));
      parts.push({name: `${FT.base(file.name)}-${a === b ? "page-" + a : "pages-" + a + "-" + b}.pdf`, blob: await FT.pdfBlob(d)});
    }
    if (parts.length === 1) FT.download(parts[0].blob, parts[0].name);
    else await FT.zip(parts, FT.base(file.name) + "-split.zip");
    FT.say(out, `Done. ${parts.length} PDF${parts.length > 1 ? "s" : ""}${parts.length > 1 ? " in a ZIP file" : ""}.`, "ok");
  } catch (err) { FT.say(out, err.message, "err"); }
}));
})();
