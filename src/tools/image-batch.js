/* Shared by the image compressor, resizer and converter (data-mode on #ibTool). */
(() => {
const $ = s => document.querySelector(s), out = $("#ibOut"), MODE = $("#ibTool").dataset.mode, files = [];
const preset = new URLSearchParams(location.search).get("kb") || $("#ibTool").dataset.kb;
if (preset && $("#ibTarget")) { $("#ibTarget").value = preset; const r = document.querySelector('input[name="ibHow"][value="target"]'); if (r) r.checked = true; }
const how = () => (document.querySelector('input[name="ibHow"]:checked') || {}).value;
const sync = () => {
  if ($("#ibQRow")) $("#ibQRow").hidden = how() !== "quality";
  if ($("#ibTargetRow")) $("#ibTargetRow").hidden = how() !== "target";
  if ($("#ibPxRow")) { $("#ibPxRow").hidden = how() !== "px"; $("#ibPctRow").hidden = how() !== "pct"; }
  if ($("#ibQVal")) $("#ibQVal").textContent = $("#ibQ").value + "%";
};
document.querySelectorAll('input[name="ibHow"], #ibQ').forEach(r => r.addEventListener("input", sync)); sync();
if ($("#ibPreset")) $("#ibPreset").addEventListener("change", e => { const [w, h] = e.target.value.split("x"); if (w) { $("#ibW").value = w; $("#ibH").value = h; $("#ibLock").checked = false; } });
const render = () => { $("#ibList").innerHTML = FT.listHtml(files); $("#ibGo").disabled = !files.length; $("#ibRes").innerHTML = ""; };
FT.drop($("#ibFile"), fs => { const imgs = fs.filter(FT.isImg); FT.say(out, imgs.length < fs.length ? "Only images can be added, so the other files were skipped." : "", imgs.length < fs.length ? "err" : ""); files.push(...imgs); render(); });
FT.listCtl($("#ibList"), files, render);

const outType = f => { const v = $("#ibFormat").value; if (v !== "same") return v; return /png/.test(f.type) ? "image/png" : /webp/.test(f.type) ? "image/webp" : "image/jpeg"; };
const dims = img => {
  const w = FT.W(img), h = FT.H(img);
  if (MODE !== "resize") return [w, h];
  if (how() === "pct") { const p = Math.max(1, +$("#ibPct").value || 100) / 100; return [w * p, h * p]; }
  let W = +$("#ibW").value || 0, H = +$("#ibH").value || 0;
  if ($("#ibLock").checked) { if (W && !H) H = h * W / w; else if (H && !W) W = w * H / h; else if (W && H) { const s = Math.min(W / w, H / h); W = w * s; H = h * s; } }
  return [W || w, H || h];
};
$("#ibGo").addEventListener("click", e => FT.busy(e.target, async () => {
  const res = [], rows = [];
  try {
    for (const f of files) {
      FT.say(out, `Working on ${f.name}…`);
      let img; try { img = await FT.loadImage(f); } catch (err) { rows.push(`<li class="fl"><span class="nm">${MHU.esc(f.name)}</span><small class="bad">${MHU.esc(err.message)}</small></li>`); continue; }
      const type = outType(f), [w, h] = dims(img);
      if (w > 12000 || h > 12000) throw new Error("That size is too large. Keep it under 12,000 pixels a side.");
      const c = FT.canvasOf(img, w, h, type === "image/jpeg" ? "#fff" : null);
      let blob, note = "";
      if (how() === "target") { const max = (+$("#ibTarget").value || 100) * 1024; const r = await FT.fitSize(c, type, max); blob = r.blob; note = r.scale < 1 ? ` · resized to ${r.w}×${r.h}` : ""; if (blob.size > max) note += " · couldn't reach the target"; }
      else blob = await FT.toBlob(c, type, MODE === "compress" ? +$("#ibQ").value / 100 : 0.92);
      if (MODE === "compress" && blob.size >= f.size && type === f.type) { blob = f; note += " · already small, original kept"; }
      const name = `${FT.base(f.name)}${MODE === "compress" ? "-compressed" : MODE === "resize" ? `-${c.width}x${c.height}` : ""}.${FT.EXT[type]}`;
      res.push({name, blob});
      const saved = 1 - blob.size / f.size, url = URL.createObjectURL(blob);
      rows.push(`<li class="fl"><span class="nm">${MHU.esc(name)}</span><small>${FT.size(f.size)} → <b>${FT.size(blob.size)}</b>${MODE === "compress" ? ` (${saved > 0 ? Math.round(saved * 100) + "% smaller" : blob === f ? "no change" : "bigger than the original"})` : ""} · ${c.width}×${c.height}${note}</small><span class="ctl"><a class="pill" href="${url}" download="${MHU.esc(name)}">Download</a></span></li>`);
    }
    $("#ibRes").innerHTML = rows.join("") + (res.length > 1 ? `<li class="fl"><button type="button" class="pill o" id="ibZip">Download all (${res.length}) as ZIP</button></li>` : "");
    if ($("#ibZip")) $("#ibZip").onclick = () => FT.zip(res, MODE === "compress" ? "compressed-images.zip" : MODE === "resize" ? "resized-images.zip" : "converted-images.zip");
    if (res.length === 1) FT.download(res[0].blob, res[0].name);
    FT.say(out, res.length ? `Done. ${res.length} image${res.length > 1 ? "s" : ""} ready.` : "None of the files could be opened.", res.length ? "ok" : "err");
  } catch (err) { FT.say(out, err.message, "err"); }
}));
render();
})();
