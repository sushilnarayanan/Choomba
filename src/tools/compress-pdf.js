(() => {
const $ = s => document.querySelector(s), out = $("#cpOut");
let file = null;
// [render scale, JPEG quality] from best to smallest
const STEPS = [[2, 0.82], [1.7, 0.72], [1.45, 0.62], [1.25, 0.55], [1.05, 0.48], [0.9, 0.42], [0.75, 0.36], [0.6, 0.3]];
const PRESET = {high: 1, medium: 3, small: 5};
const mode = () => document.querySelector('input[name="cpMode"]:checked').value;
const sync = () => { $("#cpLevel").closest("label").hidden = mode() !== "level"; $("#cpTargetRow").hidden = mode() !== "target"; };
document.querySelectorAll('input[name="cpMode"]').forEach(r => r.addEventListener("change", sync)); sync();
FT.drop($("#cpFile"), async fs => {
  const f = fs.find(FT.isPdf); if (!f) return FT.say(out, "Choose a PDF file.", "err");
  try { const d = await FT.openPdf(await f.arrayBuffer()); file = f; $("#cpInfo").textContent = `${f.name}: ${d.numPages} page${d.numPages > 1 ? "s" : ""}, ${FT.size(f.size)}`; $("#cpGo").disabled = false; FT.say(out, ""); }
  catch (err) { FT.say(out, err.message, "err"); }
});
const build = async (pdf, step, label) => {
  const [scale, q] = STEPS[step], doc = await PDFLib.PDFDocument.create();
  for (let i = 1; i <= pdf.numPages; i++) {
    FT.say(out, `${label}: page ${i} of ${pdf.numPages}…`);
    const page = await pdf.getPage(i), vp1 = page.getViewport({scale: 1}), c = await FT.renderPage(page, scale);
    const img = await doc.embedJpg(new Uint8Array(await (await FT.toBlob(c, "image/jpeg", q)).arrayBuffer()));
    doc.addPage([vp1.width, vp1.height]).drawImage(img, {x: 0, y: 0, width: vp1.width, height: vp1.height});
  }
  return FT.pdfBlob(doc);
};
$("#cpGo").addEventListener("click", e => FT.busy(e.target, async () => {
  try {
    const pdf = await FT.openPdf(await file.arrayBuffer());
    let blob;
    if (mode() === "level") blob = await build(pdf, PRESET[$("#cpLevel").value], "Compressing");
    else {
      const target = (+$("#cpTarget").value || 0) * ($("#cpUnit").value === "MB" ? 1048576 : 1024);
      if (target < 10240) throw new Error("Set a target of at least 10 KB.");
      for (let s = 0; s < STEPS.length; s++) { blob = await build(pdf, s, `Trying level ${s + 1} of ${STEPS.length}`); if (blob.size <= target) break; }
      if (blob.size > target) { FT.download(blob, FT.base(file.name) + "-compressed.pdf"); return FT.say(out, `The smallest we could get is ${FT.size(blob.size)}, still above your target. Try splitting the PDF or removing pages first.`, "err"); }
    }
    if (blob.size >= file.size) return FT.say(out, `This PDF is already well compressed: the new version would be ${FT.size(blob.size)}, bigger than the original ${FT.size(file.size)}. Keep your original.`, "err");
    FT.download(blob, FT.base(file.name) + "-compressed.pdf");
    FT.say(out, `Done. ${FT.size(file.size)} → ${FT.size(blob.size)} (${Math.round((1 - blob.size / file.size) * 100)}% smaller).`, "ok");
  } catch (err) { FT.say(out, err.message, "err"); }
}));
})();
