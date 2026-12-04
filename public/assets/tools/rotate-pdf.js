(() => {
const $ = s => document.querySelector(s), out = $("#rpOut"), grid = $("#rpPages");
let file = null, rot = [];
const show = () => grid.querySelectorAll(".pg").forEach(b => { const r = rot[b.dataset.i - 1]; b.querySelector(".pv").style.transform = `rotate(${r}deg)`; b.setAttribute("aria-pressed", r ? "true" : "false"); b.title = r ? `Rotated ${r}°` : "Click to rotate"; });
FT.drop($("#rpFile"), async fs => {
  const f = fs.find(FT.isPdf); if (!f) return FT.say(out, "Choose a PDF file.", "err");
  try { FT.say(out, "Loading pages…"); const doc = await FT.openPdf(await f.arrayBuffer()); file = f; rot = Array(doc.numPages).fill(0);
        await FT.thumbs(doc, grid); show(); $("#rpTools").hidden = false; FT.say(out, "Click a page to turn it 90° clockwise."); }
  catch (err) { FT.say(out, err.message, "err"); }
});
grid.addEventListener("click", e => { const b = e.target.closest(".pg"); if (!b) return; const i = b.dataset.i - 1; rot[i] = (rot[i] + 90) % 360; show(); });
$("#rpLeft").addEventListener("click", () => { rot = rot.map(r => (r + 270) % 360); show(); });
$("#rpRight").addEventListener("click", () => { rot = rot.map(r => (r + 90) % 360); show(); });
$("#rpReset").addEventListener("click", () => { rot = rot.map(() => 0); show(); });
$("#rpGo").addEventListener("click", e => FT.busy(e.target, async () => {
  try {
    if (!rot.some(Boolean)) throw new Error("Nothing is rotated yet. Click the pages you want to turn.");
    const doc = await FT.loadPdf(await file.arrayBuffer());
    doc.getPages().forEach((p, i) => { if (rot[i]) p.setRotation(PDFLib.degrees((p.getRotation().angle + rot[i]) % 360)); });
    const blob = await FT.pdfBlob(doc); FT.download(blob, FT.base(file.name) + "-rotated.pdf");
    FT.say(out, `Done. ${rot.filter(Boolean).length} page${rot.filter(Boolean).length > 1 ? "s" : ""} rotated.`, "ok");
  } catch (err) { FT.say(out, err.message, "err"); }
}));
})();
