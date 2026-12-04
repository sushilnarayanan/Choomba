(() => {
const $ = s => document.querySelector(s), out = $("#jpOut"), files = [];
const SIZES = {a4: [595.28, 841.89], letter: [612, 792]};
const render = () => { $("#jpList").innerHTML = FT.listHtml(files, {move: true}); $("#jpGo").disabled = !files.length; };
FT.drop($("#jpFile"), fs => { const imgs = fs.filter(FT.isImg); FT.say(out, imgs.length < fs.length ? "Only images can be added, so the other files were skipped." : "", imgs.length < fs.length ? "err" : ""); files.push(...imgs); render(); });
FT.listCtl($("#jpList"), files, render);
$("#jpGo").addEventListener("click", e => FT.busy(e.target, async () => {
  try {
    const doc = await PDFLib.PDFDocument.create(), size = $("#jpSize").value, orient = $("#jpOrient").value, margin = +$("#jpMargin").value;
    for (const f of files) {
      let img; try { img = await FT.loadImage(f); } catch (err) { throw new Error(err.message); }
      const max = 2400, k = Math.min(1, max / Math.max(FT.W(img), FT.H(img))), png = /png|gif/.test(f.type);
      const c = FT.canvasOf(img, FT.W(img) * k, FT.H(img) * k, png ? null : "#fff");
      const bytes = new Uint8Array(await (await FT.toBlob(c, png ? "image/png" : "image/jpeg", 0.9)).arrayBuffer());
      const emb = png ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
      let pw, ph;
      if (size === "fit") { pw = c.width * 0.75; ph = c.height * 0.75; }
      else { [pw, ph] = SIZES[size]; const land = orient === "landscape" || (orient === "auto" && c.width > c.height); if (land) [pw, ph] = [ph, pw]; }
      const page = doc.addPage([pw + (size === "fit" ? margin * 2 : 0), ph + (size === "fit" ? margin * 2 : 0)]);
      const W = page.getWidth() - margin * 2, H = page.getHeight() - margin * 2, s = Math.min(W / c.width, H / c.height);
      page.drawImage(emb, {x: (page.getWidth() - c.width * s) / 2, y: (page.getHeight() - c.height * s) / 2, width: c.width * s, height: c.height * s});
    }
    const blob = await FT.pdfBlob(doc); FT.download(blob, files.length === 1 ? FT.base(files[0].name) + ".pdf" : "images.pdf");
    FT.say(out, `Done. ${files.length} image${files.length > 1 ? "s" : ""} in one PDF (${FT.size(blob.size)}).`, "ok");
  } catch (err) { FT.say(out, err.message, "err"); }
}));
render();
})();
