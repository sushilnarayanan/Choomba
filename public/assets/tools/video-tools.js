/* AI video helpers, all in the browser: grab the last (or any) frame for image-to-video, export frames,
   make a GIF, or crop and trim to 9:16 / 1:1 / 4:5. #vtTool data-mode = last | frames | gif | crop. */
(() => {
const $ = s => document.querySelector(s);
const MODE = $("#vtTool").dataset.mode, st = $("#vtStatus");
const v = $("#vtVideo"), cv = document.createElement("canvas"), cx = cv.getContext("2d", {willReadFrequently: true});
let file = null, url = "";
const say = (m, k) => FT.say(st, m, k);
const seek = t => new Promise(res => { const done = () => { v.removeEventListener("seeked", done); requestAnimationFrame(() => res()); };
  v.addEventListener("seeked", done); v.currentTime = Math.max(0, Math.min(t, v.duration)); });
const fmtT = t => { const m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s.toFixed(2).padStart(5, "0")}`; };
const ext = () => ({"image/png": "png", "image/jpeg": "jpg", "image/webp": "webp"})[$("#vtFmt") ? $("#vtFmt").value : "image/png"];
const grab = (w = v.videoWidth, h = v.videoHeight) => { cv.width = w; cv.height = h; cx.drawImage(v, 0, 0, w, h); return cv; };
const blobOf = (c, type, q = 0.95) => new Promise(r => c.toBlob(r, type, q));
const base = () => (file ? file.name : "video").replace(/\.[^.]+$/, "");

const open = async f => {
  if (!/^video\//.test(f.type) && !/\.(mp4|mov|webm|mkv|m4v|avi)$/i.test(f.name)) return say("Choose a video file (MP4, MOV or WebM).", "err");
  file = f; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(f);
  say("Opening video…");
  v.src = url; v.muted = MODE !== "crop";
  try { await new Promise((ok, bad) => { v.onloadedmetadata = ok; v.onerror = () => bad(); }); }
  catch (e) { return say("Your browser can't play this video. HEVC (H.265) .mov files from iPhones often need Safari, or convert the file to MP4 (H.264) first.", "err"); }
  if (!isFinite(v.duration)) { v.currentTime = 1e9; await new Promise(r => v.ondurationchange = r); }
  $("#vtPanel").hidden = false;
  $("#vtInfo").textContent = `${f.name}: ${v.videoWidth}×${v.videoHeight}, ${fmtT(v.duration)} long, ${FT.size(f.size)}`;
  const sc = $("#vtScrub"); if (sc) { sc.max = v.duration; sc.step = 1 / 60; sc.value = 0; }
  ["#vtStart", "#vtEnd"].forEach((s, i) => { const el = $(s); if (el) { el.max = v.duration.toFixed(2); el.value = i ? Math.min(v.duration, MODE === "gif" ? 4 : v.duration).toFixed(2) : 0; } });
  say("");
  if (MODE === "last") await showLast();
  if (MODE === "crop") drawCrop();
};
FT.drop($("#vtFile"), fs => open(fs[0]));
const sc = $("#vtScrub");
if (sc) sc.addEventListener("input", async () => { await seek(+sc.value); $("#vtTime").textContent = fmtT(v.currentTime); if (MODE === "crop") drawCrop(); });

// ---------- last / any frame ----------
const preview = async () => { const c = grab(); $("#vtShot").src = URL.createObjectURL(await blobOf(c, "image/png")); $("#vtShotBox").hidden = false;
  $("#vtShotInfo").textContent = `Frame at ${fmtT(v.currentTime)} · ${c.width}×${c.height}px`; };
const showLast = async () => { await seek(v.duration - 0.001); if (sc) sc.value = v.currentTime; $("#vtTime").textContent = fmtT(v.currentTime); await preview(); };
if (MODE === "last") {
  $("#vtLast").addEventListener("click", showLast);
  $("#vtFirst").addEventListener("click", async () => { await seek(0); sc.value = 0; $("#vtTime").textContent = fmtT(0); await preview(); });
  $("#vtHere").addEventListener("click", preview);
  $("#vtBack").addEventListener("click", async () => { await seek(v.currentTime - 1 / 30); sc.value = v.currentTime; $("#vtTime").textContent = fmtT(v.currentTime); await preview(); });
  $("#vtSave").addEventListener("click", async () => { const c = grab(); FT.download(await blobOf(c, $("#vtFmt").value), `${base()}-frame-${v.currentTime.toFixed(2)}s.${ext()}`); say("Saved at full resolution.", "ok"); });
  $("#vtCopyImg").addEventListener("click", async () => {
    try { const b = await blobOf(grab(), "image/png"); await navigator.clipboard.write([new ClipboardItem({"image/png": b})]); say("Frame copied. Paste it straight into your video tool.", "ok"); }
    catch (e) { say("Your browser blocked copying images. Use Download instead.", "err"); }
  });
}

// ---------- every N seconds ----------
if (MODE === "frames") $("#vtGo").addEventListener("click", () => FT.busy($("#vtGo"), async () => {
  const how = document.querySelector('input[name="vtHow"]:checked').value, n = Math.max(0.05, +$("#vtN").value || 1);
  const times = how === "every" ? Array.from({length: Math.floor(v.duration / n) + 1}, (_, i) => i * n) : Array.from({length: Math.max(1, Math.round(n))}, (_, i, a) => a.length === 1 ? 0 : i * (v.duration - 0.001) / (a.length - 1));
  if (times.length > 600) return say(`That's ${times.length} frames. Pick a longer gap (600 at most).`, "err");
  const scale = Math.min(1, (+$("#vtW").value || v.videoWidth) / v.videoWidth), w = Math.round(v.videoWidth * scale), h = Math.round(v.videoHeight * scale), out = [];
  for (let i = 0; i < times.length; i++) { say(`Capturing frame ${i + 1} of ${times.length}…`); await seek(times[i]);
    out.push({name: `${base()}-${String(i + 1).padStart(3, "0")}-${times[i].toFixed(2)}s.${ext()}`, blob: await blobOf(grab(w, h), $("#vtFmt").value)}); }
  if (out.length === 1) FT.download(out[0].blob, out[0].name); else await FT.zip(out, `${base()}-frames.zip`);
  say(`Saved ${out.length} frame${out.length > 1 ? "s" : ""}.`, "ok");
}));

// ---------- GIF ----------
if (MODE === "gif") $("#vtGo").addEventListener("click", () => FT.busy($("#vtGo"), async () => {
  const {GIFEncoder, quantize, applyPalette} = window.GIFENC;
  const a = Math.max(0, +$("#vtStart").value || 0), b = Math.min(v.duration, +$("#vtEnd").value || v.duration), fps = Math.min(30, Math.max(2, +$("#vtFps").value || 10));
  const w = Math.min(v.videoWidth, Math.max(80, +$("#vtW").value || 480)), h = Math.round(v.videoHeight * w / v.videoWidth);
  const n = Math.floor((b - a) * fps); if (n < 2) return say("Pick a longer clip.", "err"); if (n > 600) return say(`That's ${n} frames. Shorten the clip or lower the frame rate.`, "err");
  const g = GIFEncoder(), delay = Math.round(1000 / fps);
  for (let i = 0; i < n; i++) { say(`Encoding frame ${i + 1} of ${n}…`); await seek(a + i / fps);
    const d = grab(w, h); const px = cx.getImageData(0, 0, w, h).data; const pal = quantize(px, 256); g.writeFrame(applyPalette(px, pal), w, h, {palette: pal, delay, repeat: $("#vtLoop").checked ? 0 : -1}); }
  g.finish(); const blob = new Blob([g.bytes()], {type: "image/gif"});
  $("#vtShot").src = URL.createObjectURL(blob); $("#vtShotBox").hidden = false; $("#vtShotInfo").textContent = `${w}×${h}px, ${n} frames, ${FT.size(blob.size)}`;
  FT.download(blob, `${base()}.gif`); say(`GIF saved: ${FT.size(blob.size)}.${blob.size > 15e6 ? " That's big for chat apps; try a smaller width or lower frame rate." : ""}`, "ok");
}));

// ---------- crop + trim ----------
const ratio = () => { const r = $("#vtRatio") && $("#vtRatio").value; if (!r || r === "orig") return v.videoWidth / v.videoHeight; const [a, b] = r.split(":").map(Number); return a / b; };
const cropBox = () => { const vw = v.videoWidth, vh = v.videoHeight, r = ratio(); let w = vw, h = vh; if (vw / vh > r) w = vh * r; else h = vw / r;
  const fx = (+$("#vtX").value) / 100, fy = (+$("#vtY").value) / 100; return {sx: (vw - w) * fx, sy: (vh - h) * fy, w, h}; };
const outSize = () => { const b = cropBox(), long = +$("#vtRes").value || 1080, s = Math.min(1, long / Math.max(b.w, b.h)); return {W: Math.round(b.w * s / 2) * 2, H: Math.round(b.h * s / 2) * 2}; };
const pv = $("#vtPrev"), pc = pv && pv.getContext("2d");
const drawCrop = () => { if (!pv || !v.videoWidth) return; const b = cropBox(), s = Math.min(320 / b.w, 320 / b.h); pv.width = Math.round(b.w * s); pv.height = Math.round(b.h * s);
  pc.drawImage(v, b.sx, b.sy, b.w, b.h, 0, 0, pv.width, pv.height); const o = outSize(); $("#vtOut").textContent = `Output: ${o.W}×${o.H}px`; };
if (MODE === "crop") {
  ["#vtRatio", "#vtX", "#vtY", "#vtRes"].forEach(s => $(s).addEventListener("input", drawCrop));
  $("#vtGo").addEventListener("click", () => FT.busy($("#vtGo"), async () => {
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return say("Your browser can't record video. Try Chrome, Edge or Firefox on a computer.", "err");
    const a = Math.max(0, +$("#vtStart").value || 0), b = Math.min(v.duration, +$("#vtEnd").value || v.duration);
    if (b - a < 0.2) return say("Pick a longer clip.", "err");
    const box = cropBox(), {W, H} = outSize(), oc = document.createElement("canvas"); oc.width = W; oc.height = H; const ox = oc.getContext("2d");
    const stream = oc.captureStream(30);
    if ($("#vtAudio").checked) { try { const ac = new (window.AudioContext || window.webkitAudioContext)(); if (!v._src) v._src = ac.createMediaElementSource(v); const dst = ac.createMediaStreamDestination(); v._src.connect(dst); dst.stream.getAudioTracks().forEach(t => stream.addTrack(t)); } catch (e) {} }
    const types = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
    const mime = types.find(t => MediaRecorder.isTypeSupported(t)) || "";
    const rec = new MediaRecorder(stream, mime ? {mimeType: mime, videoBitsPerSecond: 8e6} : {}), chunks = [];
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    await seek(a); v.muted = false;
    const draw = () => { ox.drawImage(v, box.sx, box.sy, box.w, box.h, 0, 0, W, H); say(`Recording ${fmtT(v.currentTime - a)} of ${fmtT(b - a)}… keep this tab open.`); if (!v.paused && v.currentTime < b) (v.requestVideoFrameCallback ? v.requestVideoFrameCallback(draw) : requestAnimationFrame(draw)); };
    const done = new Promise(r => rec.onstop = r);
    draw(); rec.start(250); await v.play(); draw();
    await new Promise(r => { const t = () => { if (v.currentTime >= b || v.ended) { v.pause(); r(); } else requestAnimationFrame(t); }; t(); });
    rec.stop(); await done;
    const type = (mime || "video/webm").split(";")[0], blob = new Blob(chunks, {type});
    FT.download(blob, `${base()}-${($("#vtRatio").value || "crop").replace(":", "x")}.${type === "video/mp4" ? "mp4" : "webm"}`);
    say(`Saved ${W}×${H} ${type === "video/mp4" ? "MP4" : "WebM"}, ${FT.size(blob.size)}.${type !== "video/mp4" ? " Your browser records WebM. Most AI video tools and social apps accept it; convert to MP4 if one doesn't." : ""}`, "ok");
  }));
}
})();
