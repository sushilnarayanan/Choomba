(() => {
const $ = s => document.querySelector(s), out = $("#pjOut");
let file = null, n = 0;
FT.drop($("#pjFile"), async fs => {
  const f = fs.find(FT.isPdf); if (!f) return FT.say(out, "Choose a PDF file.", "err");
  try { const d = await FT.openPdf(await f.arrayBuffer()); file = f; n = d.numPages; $("#pjInfo").textContent = `${f.name}: ${n} page${n > 1 ? "s" : ""}`; $("#pjRanges").placeholder = `All pages (1-${n})`; $("#pjGo").disabled = false; FT.say(out, ""); }
  catch (err) { FT.say(out, err.message, "err"); }
});
$("#pjGo").addEventListener("click", e => FT.busy(e.target, async () => {
  try {
    const doc = await FT.openPdf(await file.arrayBuffer()), type = $("#pjType").value, scale = +$("#pjQ").value;
    const pages = []; ($("#pjRanges").value.trim() ? FT.ranges($("#pjRanges").value, n) : [[1, n]]).forEach(([a, b]) => { for (let i = a; i <= b; i++) if (!pages.includes(i)) pages.push(i); });
    if (pages.length > 200) throw new Error("That's more than 200 pages. Pick a smaller range.");
    const parts = [], ext = FT.EXT[type];
    for (const i of pages) { FT.say(out, `Converting page ${i}…`); const c = await FT.renderPage(await doc.getPage(i), scale); parts.push({name: `${FT.base(file.name)}-page-${i}.${ext}`, blob: await FT.toBlob(c, type, 0.92)}); }
    if (parts.length === 1) FT.download(parts[0].blob, parts[0].name); else await FT.zip(parts, `${FT.base(file.name)}-images.zip`);
    FT.say(out, `Done. ${parts.length} image${parts.length > 1 ? "s" : ""}${parts.length > 1 ? " in a ZIP file" : ""}.`, "ok");
  } catch (err) { FT.say(out, err.message, "err"); }
}));
})();
