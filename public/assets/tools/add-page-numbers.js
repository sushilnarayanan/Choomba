(() => {
const $ = s => document.querySelector(s), out = $("#pnOut");
let file = null;
FT.drop($("#pnFile"), async fs => {
  const f = fs.find(FT.isPdf); if (!f) return FT.say(out, "Choose a PDF file.", "err");
  try { const d = await FT.loadPdf(await f.arrayBuffer()); file = f; $("#pnInfo").textContent = `${f.name}: ${d.getPageCount()} pages`; $("#pnGo").disabled = false; FT.say(out, ""); }
  catch (err) { FT.say(out, err.message, "err"); }
});
const label = (fmt, i, total) => fmt === "page" ? `Page ${i}` : fmt === "of" ? `Page ${i} of ${total}` : fmt === "slash" ? `${i} / ${total}` : `${i}`;
const ex = () => { $("#pnEx").textContent = `Example: ${label($("#pnFmt").value, 3, 12)}`; };
$("#pnFmt").addEventListener("change", ex); ex();
$("#pnGo").addEventListener("click", e => FT.busy(e.target, async () => {
  try {
    const doc = await FT.loadPdf(await file.arrayBuffer()), font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    const pages = doc.getPages(), skip = $("#pnSkip").checked ? 1 : 0, start = Math.round(+$("#pnStart").value || 1), size = +$("#pnSize").value, pos = $("#pnPos").value, fmt = $("#pnFmt").value;
    const total = pages.length - skip + start - 1;
    pages.forEach((p, idx) => {
      if (idx < skip) return;
      const t = label(fmt, idx - skip + start, total), {width: W, height: H} = p.getSize(), w = font.widthOfTextAtSize(t, size), m = 28;
      const x = pos.endsWith("left") ? m : pos.endsWith("right") ? W - m - w : (W - w) / 2, y = pos.startsWith("top") ? H - m - size : m;
      p.drawText(t, {x, y, size, font, color: PDFLib.rgb(0.1, 0.1, 0.1)});
    });
    const blob = await FT.pdfBlob(doc); FT.download(blob, FT.base(file.name) + "-numbered.pdf");
    FT.say(out, `Done. Numbered ${pages.length - skip} pages.`, "ok");
  } catch (err) { FT.say(out, err.message, "err"); }
}));
})();
