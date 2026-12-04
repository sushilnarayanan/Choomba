(() => {
const $ = s => document.querySelector(s), out = $("#ppOut");
// w, h in mm; px = digital size; kb = upload limit
const SPEC = {
  "in-upload": {label: "India passport (Passport Seva upload)", w: 35, h: 45, px: [630, 810], kb: 250},
  "in-print": {label: "India passport (printed)", w: 35, h: 45, px: [413, 531]},
  us: {label: "US passport or visa", w: 50.8, h: 50.8, px: [600, 600], kb: 240},
  uk: {label: "UK passport", w: 35, h: 45, px: [600, 750]},
  schengen: {label: "Schengen visa / EU", w: 35, h: 45, px: [413, 531]},
  ca: {label: "Canada passport", w: 50, h: 70, px: [591, 827]},
  au: {label: "Australia passport", w: 35, h: 45, px: [413, 531]},
};
let crop = null, name = "photo", img = null;
const spec = () => SPEC[$("#ppSpec").value];
const guide = '<i class="oval" aria-hidden="true"></i>';
const setup = () => { const s = spec(); crop = FT.cropper($("#ppCrop"), {aspect: s.w / s.h, minZoom: 0.5, bg: "#ffffff", guide}); if (img) crop.set(img);
  $("#ppSpecTxt").textContent = `${s.w === 50.8 ? "2 × 2 inches (51 × 51 mm)" : s.w + " × " + s.h + " mm"} · digital file ${s.px[0]} × ${s.px[1]} px${s.kb ? ` · under ${s.kb} KB` : ""}`; };
$("#ppSpec").addEventListener("change", setup); setup();
FT.drop($("#ppFile"), async fs => {
  const f = fs.find(FT.isImg); if (!f) return FT.say(out, "Choose a photo.", "err");
  try { img = await FT.loadImage(f); name = FT.base(f.name); $("#ppStage").hidden = false; setup(); FT.say(out, "Drag and zoom so your face fills the oval: top of the head near the top of the oval, chin near the bottom."); }
  catch (err) { FT.say(out, err.message, "err"); }
});
$("#ppDigital").addEventListener("click", async () => {
  if (!img) return FT.say(out, "Choose a photo first.", "err");
  const s = spec(), c = crop.out(s.px[0], s.px[1], "#ffffff");
  const r = s.kb ? await FT.fitSize(c, "image/jpeg", s.kb * 1024, 0.9) : {blob: await FT.toBlob(c, "image/jpeg", 0.92)};
  FT.download(r.blob, `${name}-${$("#ppSpec").value}-${c.width}x${c.height}.jpg`);
  FT.say(out, `Done. ${c.width}×${c.height} px JPG, ${FT.size(r.blob.size)}.`, "ok");
});
$("#ppSheet").addEventListener("click", async () => {
  if (!img) return FT.say(out, "Choose a photo first.", "err");
  const s = spec(), dpi = 300, mm = v => Math.round(v / 25.4 * dpi), pw = mm(s.w), ph = mm(s.h), photo = crop.out(pw, ph, "#ffffff");
  const sheet = document.createElement("canvas"); sheet.width = 6 * dpi; sheet.height = 4 * dpi; // 6x4 inch landscape
  const x = sheet.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, sheet.width, sheet.height);
  const gap = mm(3), cols = Math.floor((sheet.width - gap) / (pw + gap)), rows = Math.floor((sheet.height - gap) / (ph + gap));
  const ox = (sheet.width - cols * pw - (cols - 1) * gap) / 2, oy = (sheet.height - rows * ph - (rows - 1) * gap) / 2;
  x.strokeStyle = "#bbb"; x.lineWidth = 2;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const px = ox + c * (pw + gap), py = oy + r * (ph + gap); x.drawImage(photo, px, py); x.strokeRect(px, py, pw, ph); }
  const blob = await FT.toBlob(sheet, "image/jpeg", 0.95);
  FT.download(blob, `${name}-${$("#ppSpec").value}-print-sheet-6x4.jpg`);
  FT.say(out, `Done. ${cols * rows} photos on one 6 × 4 inch (4R) print at 300 DPI. Print it at actual size, then cut along the grey lines.`, "ok");
});
})();
