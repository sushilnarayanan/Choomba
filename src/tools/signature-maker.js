(() => {
const $ = s => document.querySelector(s), out = $("#sgOut"), pad = $("#sgPad"), ctx = pad.getContext("2d");
const dpr = Math.min(2, devicePixelRatio || 1);
let strokes = [], cur = null, tab = "draw";
const fit = () => { const w = pad.clientWidth; pad.width = w * dpr; pad.height = w * 0.38 * dpr; redraw(); };
const pen = () => ({color: $("#sgColor").value, width: +$("#sgWidth").value * dpr});
const line = (pts, p) => {
  ctx.strokeStyle = p.color; ctx.lineWidth = p.width; ctx.lineCap = ctx.lineJoin = "round"; ctx.beginPath();
  if (pts.length === 1) { ctx.arc(pts[0][0], pts[0][1], p.width / 2, 0, 7); ctx.fillStyle = p.color; ctx.fill(); return; }
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
  const l = pts[pts.length - 1]; ctx.lineTo(l[0], l[1]); ctx.stroke();
};
const redraw = () => { ctx.clearRect(0, 0, pad.width, pad.height); strokes.forEach(s => line(s.pts, s.p)); if (cur) line(cur.pts, cur.p); };
const pt = e => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr]; };
pad.addEventListener("pointerdown", e => { pad.setPointerCapture(e.pointerId); cur = {pts: [pt(e)], p: pen()}; redraw(); });
pad.addEventListener("pointermove", e => { if (!cur) return; cur.pts.push(pt(e)); redraw(); });
const end = () => { if (cur) { strokes.push(cur); cur = null; redraw(); } };
pad.addEventListener("pointerup", end); pad.addEventListener("pointercancel", end);
$("#sgUndo").addEventListener("click", () => { strokes.pop(); redraw(); });
$("#sgClear").addEventListener("click", () => { strokes = []; redraw(); });
["#sgColor", "#sgWidth"].forEach(id => $(id).addEventListener("input", () => { strokes.forEach(s => s.p = pen()); redraw(); typed(); }));
addEventListener("resize", () => { const old = pad.width; fit(); const k = pad.width / old; if (k && isFinite(k) && k !== 1) { strokes.forEach(s => s.pts = s.pts.map(([x, y]) => [x * k, y * k])); redraw(); } });
// typed signatures
const FONTS = ["Caveat", "Dancing Script", "Great Vibes", "Homemade Apple"];
const typed = () => {
  const t = $("#sgName").value.trim() || "Your Name";
  $("#sgFonts").innerHTML = FONTS.map((f, i) => `<label class="sgf"><input type="radio" name="sgFont" value="${i}"${i === (+($("#sgFonts").dataset.sel || 0)) ? " checked" : ""}><span style="font-family:'${f}',cursive;color:${$("#sgColor").value}">${MHU.esc(t)}</span></label>`).join("");
};
$("#sgFonts").addEventListener("change", e => { $("#sgFonts").dataset.sel = e.target.value; });
$("#sgName").addEventListener("input", typed);
document.querySelectorAll("[data-sgtab]").forEach(b => b.addEventListener("click", () => {
  tab = b.dataset.sgtab; document.querySelectorAll("[data-sgtab]").forEach(x => x.setAttribute("aria-pressed", x === b));
  $("#sgDraw").hidden = tab !== "draw"; $("#sgType").hidden = tab !== "type"; if (tab === "draw") fit(); else typed();
}));
// build a tight, transparent canvas of the signature
const render = async () => {
  let src;
  if (tab === "draw") { if (!strokes.length) throw new Error("Draw your signature in the box first."); src = pad; }
  else {
    const f = FONTS[+($("#sgFonts").dataset.sel || 0)], t = $("#sgName").value.trim(); if (!t) throw new Error("Type your name first.");
    await document.fonts.load(`120px "${f}"`);
    src = document.createElement("canvas"); const x = src.getContext("2d"); x.font = `120px "${f}"`; const w = x.measureText(t).width;
    src.width = Math.ceil(w + 120); src.height = 260; x.font = `120px "${f}"`; x.fillStyle = $("#sgColor").value; x.textBaseline = "middle"; x.fillText(t, 60, 130);
  }
  const d = src.getContext("2d").getImageData(0, 0, src.width, src.height).data; let x0 = src.width, y0 = src.height, x1 = 0, y1 = 0;
  for (let y = 0; y < src.height; y++) for (let x = 0; x < src.width; x++) if (d[(y * src.width + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 <= x0) throw new Error("The signature is empty.");
  const m = 16, c = document.createElement("canvas"); c.width = x1 - x0 + m * 2; c.height = y1 - y0 + m * 2;
  c.getContext("2d").drawImage(src, x0, y0, x1 - x0, y1 - y0, m, m, x1 - x0, y1 - y0); return c;
};
$("#sgPng").addEventListener("click", async () => { try { const c = await render(); FT.download(await FT.toBlob(c, "image/png"), "signature.png"); FT.say(out, `Done. Transparent PNG, ${c.width}×${c.height} px. Place it on a document in Word, Google Docs or a PDF signing tool.`, "ok"); } catch (err) { FT.say(out, err.message, "err"); } });
$("#sgJpg").addEventListener("click", async () => {
  try {
    const c = await render(), W = +$("#sgW").value || 0, H = +$("#sgH").value || 0, kb = +$("#sgKb").value || 0;
    let tw = W || c.width, th = H || Math.round(c.height * tw / c.width);
    const o = document.createElement("canvas"); o.width = tw; o.height = th; const x = o.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, tw, th);
    const s = Math.min(tw / c.width, th / c.height); x.drawImage(c, (tw - c.width * s) / 2, (th - c.height * s) / 2, c.width * s, c.height * s);
    const r = kb ? await FT.fitSize(o, "image/jpeg", kb * 1024, 0.9) : {blob: await FT.toBlob(o, "image/jpeg", 0.95)};
    FT.download(r.blob, `signature-${o.width}x${o.height}.jpg`);
    FT.say(out, `Done. ${o.width}×${o.height} px JPG on white, ${FT.size(r.blob.size)}${kb && r.blob.size > kb * 1024 ? ". It's still above your limit, so try a smaller size" : ""}.`, r.blob.size > kb * 1024 && kb ? "err" : "ok");
  } catch (err) { FT.say(out, err.message, "err"); }
});
fit(); typed();
})();
