/* Shared by "Delete PDF pages" and "Extract PDF pages" (data-mode on #ppTool). */
(() => {
const $ = s => document.querySelector(s), out = $("#ppOut"), grid = $("#ppPages"), MODE = $("#ppTool").dataset.mode;
let file = null, sel = new Set(), n = 0;
const verb = MODE === "delete" ? "delete" : "keep";
const show = () => {
  grid.querySelectorAll(".pg").forEach(b => { const on = sel.has(+b.dataset.i); b.classList.toggle(MODE === "delete" ? "del" : "sel", on); b.setAttribute("aria-pressed", on); });
  $("#ppCount").textContent = sel.size ? `${sel.size} page${sel.size > 1 ? "s" : ""} selected to ${verb}` : `Click the pages you want to ${verb}.`;
  $("#ppGo").disabled = !sel.size;
};
FT.drop($("#ppFile"), async fs => {
  const f = fs.find(FT.isPdf); if (!f) return FT.say(out, "Choose a PDF file.", "err");
  try { FT.say(out, "Loading pages…"); const doc = await FT.openPdf(await f.arrayBuffer()); file = f; n = doc.numPages; sel = new Set();
        await FT.thumbs(doc, grid); $("#ppTools").hidden = false; show(); FT.say(out, ""); }
  catch (err) { FT.say(out, err.message, "err"); }
});
grid.addEventListener("click", e => { const b = e.target.closest(".pg"); if (!b) return; const i = +b.dataset.i; sel.has(i) ? sel.delete(i) : sel.add(i); show(); });
$("#ppApply").addEventListener("click", () => { try { FT.ranges($("#ppRanges").value, n).forEach(([a, b]) => { for (let i = a; i <= b; i++) sel.add(i); }); show(); FT.say(out, ""); } catch (err) { FT.say(out, err.message, "err"); } });
$("#ppClear").addEventListener("click", () => { sel.clear(); show(); });
$("#ppGo").addEventListener("click", e => FT.busy(e.target, async () => {
  try {
    const keep = [...Array(n).keys()].filter(i => MODE === "delete" ? !sel.has(i + 1) : sel.has(i + 1));
    if (!keep.length) throw new Error("That would leave no pages. Keep at least one.");
    const src = await FT.loadPdf(await file.arrayBuffer()), doc = await PDFLib.PDFDocument.create();
    (await doc.copyPages(src, keep)).forEach(p => doc.addPage(p));
    const blob = await FT.pdfBlob(doc); FT.download(blob, `${FT.base(file.name)}-${MODE === "delete" ? "edited" : "extracted"}.pdf`);
    FT.say(out, `Done. Your new PDF has ${keep.length} page${keep.length > 1 ? "s" : ""} (${FT.size(blob.size)}).`, "ok");
  } catch (err) { FT.say(out, err.message, "err"); }
}));
})();
