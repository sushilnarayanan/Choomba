(() => {
const $ = s => document.querySelector(s), out = $("#lpOut");
const crop = FT.cropper($("#lpCrop"), {aspect: 1, circle: true, minZoom: 0.6, bg: $("#lpBg").value});
let name = "profile";
FT.drop($("#lpFile"), async fs => {
  const f = fs.find(FT.isImg); if (!f) return FT.say(out, "Choose a photo.", "err");
  try { const img = await FT.loadImage(f); name = FT.base(f.name); $("#lpStage").hidden = false; crop.set(img); prev(); FT.say(out, "Drag to move, and use the slider to zoom. Keep your face in the middle of the circle."); }
  catch (err) { FT.say(out, err.message, "err"); }
});
const prev = () => { if (!crop.ready()) return; const c = crop.out(200, 200, $("#lpBg").value); $("#lpPrev").src = c.toDataURL("image/jpeg", 0.9); };
$("#lpBg").addEventListener("input", () => { crop.setBg($("#lpBg").value); prev(); });
$("#lpCrop").addEventListener("pointerup", prev); $("#lpCrop").addEventListener("input", prev); $("#lpCrop").addEventListener("wheel", () => setTimeout(prev, 50));
$("#lpGo").addEventListener("click", async () => {
  if (!crop.ready()) return FT.say(out, "Choose a photo first.", "err");
  const px = +$("#lpSize").value, blob = await FT.toBlob(crop.out(px, px, $("#lpBg").value), "image/jpeg", 0.92);
  FT.download(blob, `${name}-linkedin-${px}.jpg`); FT.say(out, `Done. ${px}×${px} JPG, ${FT.size(blob.size)}. LinkedIn shows it as a circle, like the preview.`, "ok");
});
})();
