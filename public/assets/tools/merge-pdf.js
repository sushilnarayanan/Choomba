(() => {
const $ = s => document.querySelector(s), out = $("#mpOut"), files = [];
const render = () => { $("#mpList").innerHTML = FT.listHtml(files, {move: true}); $("#mpGo").disabled = files.length < 2; $("#mpGo").textContent = files.length < 2 ? "Add at least two PDFs" : `Merge ${files.length} PDFs`; };
FT.drop($("#mpFile"), fs => { const pdfs = fs.filter(FT.isPdf); FT.say(out, pdfs.length < fs.length ? "Only PDF files can be merged, so the other files were skipped." : "", pdfs.length < fs.length ? "err" : ""); files.push(...pdfs); render(); });
FT.listCtl($("#mpList"), files, render);
$("#mpGo").addEventListener("click", e => FT.busy(e.target, async () => {
  try {
    const doc = await PDFLib.PDFDocument.create();
    for (const f of files) {
      let src; try { src = await FT.loadPdf(await f.arrayBuffer()); } catch (err) { throw new Error(`${f.name}: ${err.message}`); }
      (await doc.copyPages(src, src.getPageIndices())).forEach(p => doc.addPage(p));
    }
    const blob = await FT.pdfBlob(doc); FT.download(blob, "merged.pdf");
    FT.say(out, `Done. ${files.length} files merged into one PDF of ${doc.getPageCount()} pages (${FT.size(blob.size)}).`, "ok");
  } catch (err) { FT.say(out, err.message, "err"); }
}));
render();
})();
