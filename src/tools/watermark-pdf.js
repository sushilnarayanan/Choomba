(() => {
const $ = s => document.querySelector(s), out = $("#wmOut");
let file = null;
FT.drop($("#wmFile"), async fs => {
  const f = fs.find(FT.isPdf); if (!f) return FT.say(out, "Choose a PDF file.", "err");
  try { const d = await FT.loadPdf(await f.arrayBuffer()); file = f; $("#wmInfo").textContent = `${f.name}: ${d.getPageCount()} pages`; $("#wmGo").disabled = false; FT.say(out, ""); preview(); }
  catch (err) { FT.say(out, err.message, "err"); }
});
// The text is drawn on a canvas, so any language and the site font work.
const stamp = () => {
  const text = $("#wmText").value.trim() || "COPY", c = document.createElement("canvas"), x = c.getContext("2d"), px = 96;
  x.font = `700 ${px}px Outfit, "Segoe UI", sans-serif`; const w = Math.ceil(x.measureText(text).width) + 40;
  c.width = w; c.height = px * 1.4; x.font = `700 ${px}px Outfit, "Segoe UI", sans-serif`; x.fillStyle = $("#wmColor").value; x.textBaseline = "middle"; x.fillText(text, 20, c.height / 2);
  return c;
};
const preview = () => { const c = stamp(), p = $("#wmPrev"); p.innerHTML = ""; c.style.cssText = `max-width:100%;opacity:${$("#wmOpacity").value / 100};transform:rotate(${$("#wmPos").value === "diagonal" ? -35 : 0}deg)`; p.appendChild(c); };
["#wmText", "#wmColor", "#wmOpacity", "#wmPos"].forEach(id => $(id).addEventListener("input", preview)); preview();
$("#wmGo").addEventListener("click", e => FT.busy(e.target, async () => {
  try {
    const doc = await FT.loadPdf(await file.arrayBuffer()), c = stamp(), png = await doc.embedPng(new Uint8Array(await (await FT.toBlob(c, "image/png")).arrayBuffer()));
    const pos = $("#wmPos").value, op = $("#wmOpacity").value / 100, scaleK = +$("#wmSize").value / 100;
    for (const page of doc.getPages()) {
      const {width: W, height: H} = page.getSize();
      if (pos === "diagonal") {
        const ang = Math.atan2(H, W), len = Math.hypot(W, H) * 0.7 * scaleK, w = Math.min(len, len), h = w * c.height / c.width;
        const cx = W / 2, cy = H / 2, x = cx - (w / 2) * Math.cos(ang) + (h / 2) * Math.sin(ang), y = cy - (w / 2) * Math.sin(ang) - (h / 2) * Math.cos(ang);
        page.drawImage(png, {x, y, width: w, height: h, rotate: PDFLib.radians(ang), opacity: op});
      } else {
        const w = W * 0.5 * scaleK, h = w * c.height / c.width, y = pos === "top" ? H - h - 24 : pos === "bottom" ? 24 : (H - h) / 2;
        page.drawImage(png, {x: (W - w) / 2, y, width: w, height: h, opacity: op});
      }
    }
    const blob = await FT.pdfBlob(doc); FT.download(blob, FT.base(file.name) + "-watermarked.pdf");
    FT.say(out, `Done. Watermark added to ${doc.getPageCount()} page${doc.getPageCount() > 1 ? "s" : ""}.`, "ok");
  } catch (err) { FT.say(out, err.message, "err"); }
}));
})();
