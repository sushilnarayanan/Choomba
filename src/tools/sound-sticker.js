/* WhatsApp sound sticker maker, all in the browser.
   Video sticker: square 512×512 clip, up to 5 s, with captions and louder sound (MP4 where the browser can, else WebM).
   Sound only: up to 10 s from a voice recording, an audio file or a video's soundtrack, with effects, as MP3 or WAV. */
(() => {
const $ = s => document.querySelector(s);
const st = $("#ssStatus"), say = (m, k) => FT.say(st, m, k);
const VMAX = 5, AMAX = 10, SIZE = 512, SR = 44100;
const fmt = t => (Math.round(t * 10) / 10).toFixed(1) + " s";
let AC = null; const ac = () => AC || (AC = new (window.AudioContext || window.webkitAudioContext)());
let file = null, vurl = "", buf = null, mode = "video", isVideo = false, playing = null;
const v = $("#ssVideo"), pv = $("#ssPrev"), px = pv.getContext("2d");
pv.width = pv.height = SIZE;

// ---------- tabs ----------
const setMode = m => {
  mode = m; document.querySelectorAll("#ssTabs [data-m]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.m === m)));
  $("#ssVideoBox").hidden = m !== "video" || !isVideo; $("#ssSoundBox").hidden = m !== "sound" || !buf;
  $("#ssNeedVideo").hidden = !(m === "video" && file && !isVideo);
  if (m === "sound" && buf) drawWave();
  if (m === "video" && isVideo) drawFrame();
};
document.querySelectorAll("#ssTabs [data-m]").forEach(b => b.addEventListener("click", () => setMode(b.dataset.m)));

// ---------- open a file ----------
const isVid = f => /^video\//.test(f.type) || (!/^audio\//.test(f.type) && /\.(mp4|mov|webm|mkv|m4v|3gp)$/i.test(f.name));
const isAud = f => /^audio\//.test(f.type) || /\.(mp3|m4a|aac|wav|ogg|opus|oga|flac|amr|weba)$/i.test(f.name);
const decode = async blob => { const ab = await blob.arrayBuffer(); return await new Promise((ok, bad) => { const p = ac().decodeAudioData(ab, ok, bad); if (p && p.then) p.then(ok, bad); }); };
const open = async f => {
  if (!isVid(f) && !isAud(f)) return say("Choose a video (MP4, MOV, WebM) or an audio file (MP3, M4A, WAV, OGG, Opus).", "err");
  stop(); file = f; isVideo = isVid(f); buf = null;
  say(isVideo ? "Opening video…" : "Reading sound…");
  if (isVideo) {
    if (vurl) URL.revokeObjectURL(vurl); vurl = URL.createObjectURL(f); v.src = vurl;
    try { await new Promise((ok, bad) => { v.onloadedmetadata = ok; v.onerror = () => bad(); }); }
    catch (e) { isVideo = false; say("This browser can't play that video. iPhone HEVC (.mov) files often need Safari; or save it as MP4 first.", "err"); }
    if (isVideo && !v.videoWidth) isVideo = false;
    if (isVideo) {
      if (!isFinite(v.duration)) { v.currentTime = 1e9; await new Promise(r => v.ondurationchange = r); }
      const s = $("#ssStart"); s.max = Math.max(0, v.duration - 0.2).toFixed(2); s.value = 0;
      $("#ssLen").max = Math.min(VMAX, v.duration).toFixed(1); $("#ssLen").value = Math.min(3, v.duration).toFixed(1);
      await seek(0);
    }
  }
  if (f.size > 400 * 1048576) say("That's a big file. The sound is read into memory, so very long videos may be slow.");
  try { buf = await decode(f); } catch (e) { buf = null; }
  if (buf) { const s = $("#ssStartA"); s.max = Math.max(0, buf.duration - 0.2).toFixed(2); s.value = 0; $("#ssLenA").max = Math.min(AMAX * 1.5, buf.duration).toFixed(1); $("#ssLenA").value = Math.min(AMAX, buf.duration).toFixed(1); }
  $("#ssPanel").hidden = false;
  $("#ssInfo").textContent = `${f.name} · ${FT.size(f.size)}` + (isVideo ? ` · ${v.videoWidth}×${v.videoHeight} · ${fmt(v.duration)}` : buf ? ` · ${fmt(buf.duration)}` : "");
  if (!isVideo && !buf) return say("This file's sound couldn't be read. Try MP3, M4A or WAV.", "err");
  if (isVideo && !buf) say("The video has no sound this browser can read. You can still make a silent video sticker, or record your voice instead.");
  else say("");
  setMode(isVideo ? (mode === "sound" ? "sound" : "video") : "sound");
  syncLabels(); MHU.track && MHU.track("file_added", {tool: "whatsapp-sound-sticker-maker", kind: isVideo ? "video" : "audio"});
};
FT.drop($("#ssFile"), fs => open(fs[0]));

// ---------- record your voice ----------
let rec = null, recTimer = 0;
$("#ssRec").addEventListener("click", async () => {
  if (rec) return rec.stop();
  if (!navigator.mediaDevices || !window.MediaRecorder) return say("This browser can't record sound. Try Chrome, Edge, Firefox or Safari.", "err");
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true}}); }
  catch (e) { return say("Microphone blocked. Allow microphone access for this site in your browser, then try again.", "err"); }
  const chunks = []; rec = new MediaRecorder(stream); rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  const t0 = Date.now(); const btn = $("#ssRec"); btn.textContent = "Stop recording"; btn.classList.add("o");
  recTimer = setInterval(() => { const s = (Date.now() - t0) / 1000; say(`Recording… ${s.toFixed(1)} of ${AMAX} s`); if (s >= AMAX) rec.stop(); }, 100);
  rec.onstop = async () => { clearInterval(recTimer); stream.getTracks().forEach(t => t.stop()); btn.textContent = "Record your voice"; btn.classList.remove("o");
    const blob = new Blob(chunks, {type: rec.mimeType || "audio/webm"}); rec = null;
    await open(new File([blob], "my-voice." + (/mp4/.test(blob.type) ? "m4a" : /ogg/.test(blob.type) ? "ogg" : "webm"), {type: blob.type.split(";")[0].replace("video/", "audio/")}));
    setMode("sound"); };
  rec.start();
});

// ---------- video sticker ----------
const seek = t => new Promise(res => { const done = () => { v.removeEventListener("seeked", done); res(); }; v.addEventListener("seeked", done); v.currentTime = Math.max(0, Math.min(t, v.duration || 0)); });
const box = () => { const vw = v.videoWidth, vh = v.videoHeight, z = +$("#ssZoom").value || 1, side = Math.min(vw, vh) / z;
  return {s: side, x: (vw - side) * (+$("#ssX").value / 100), y: (vh - side) * (+$("#ssY").value / 100)}; };
const caption = (ctx, text, top) => {
  text = text.trim(); if (!text) return;
  let fs = SIZE * 0.12; ctx.font = `900 ${fs}px Impact, "Anton", "Arial Black", sans-serif`;
  while (ctx.measureText(text).width > SIZE * 0.92 && fs > 18) { fs -= 2; ctx.font = `900 ${fs}px Impact, "Anton", "Arial Black", sans-serif`; }
  ctx.textAlign = "center"; ctx.textBaseline = top ? "top" : "bottom"; ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(4, fs * 0.16); ctx.strokeStyle = "#000"; ctx.fillStyle = "#fff";
  const y = top ? SIZE * 0.04 : SIZE * 0.96; ctx.strokeText(text, SIZE / 2, y); ctx.fillText(text, SIZE / 2, y);
};
const paint = ctx => { if (!v.videoWidth) return; const b = box(); ctx.fillStyle = "#000"; ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.drawImage(v, b.x, b.y, b.s, b.s, 0, 0, SIZE, SIZE); caption(ctx, $("#ssTop").value, true); caption(ctx, $("#ssBottom").value, false); };
const drawFrame = () => paint(px);
["#ssX", "#ssY", "#ssZoom", "#ssTop", "#ssBottom"].forEach(s => $(s).addEventListener("input", drawFrame));
$("#ssStart").addEventListener("input", async () => { syncLabels(); await seek(+$("#ssStart").value); drawFrame(); });
$("#ssLen").addEventListener("input", syncLabels);
$("#ssGain").addEventListener("input", syncLabels);
function syncLabels() {
  $("#ssStartL").textContent = fmt(+$("#ssStart").value); $("#ssLenL").textContent = fmt(+$("#ssLen").value); $("#ssGainL").textContent = Math.round(+$("#ssGain").value * 100) + "%";
  const r = rate(); $("#ssStartAL").textContent = fmt(+$("#ssStartA").value);
  $("#ssLenAL").textContent = fmt(+$("#ssLenA").value) + (r !== 1 ? ` → ${fmt(+$("#ssLenA").value / r)} with the effect` : "");
}
// one audio graph for the video element: element → gain → speakers + recorder
let vg = null; const vGraph = () => { if (vg) return vg; const c = ac(), src = c.createMediaElementSource(v), g = c.createGain(), dst = c.createMediaStreamDestination(), comp = c.createDynamicsCompressor();
  src.connect(g); g.connect(comp); comp.connect(dst); comp.connect(c.destination); vg = {g, dst}; return vg; };
const playSpan = async (a, b, onFrame) => { await seek(a); v.muted = false; const g = vGraph(); g.g.gain.value = +$("#ssGain").value; if (ac().state === "suspended") await ac().resume();
  await v.play(); await new Promise(r => { const t = () => { if (onFrame) onFrame(); if (v.currentTime >= b || v.ended || v.paused) { v.pause(); r(); } else (v.requestVideoFrameCallback ? v.requestVideoFrameCallback(t) : requestAnimationFrame(t)); }; t(); }); };
$("#ssPlayV").addEventListener("click", () => FT.busy($("#ssPlayV"), async () => { const a = +$("#ssStart").value, b = Math.min(v.duration, a + +$("#ssLen").value); await playSpan(a, b, drawFrame); await seek(a); drawFrame(); }));
$("#ssGoV").addEventListener("click", () => FT.busy($("#ssGoV"), async () => {
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return say("This browser can't save video. Use Chrome, Edge or Safari, or the Sound only tab.", "err");
  const a = +$("#ssStart").value, b = Math.min(v.duration, a + Math.min(VMAX, +$("#ssLen").value));
  if (b - a < 0.3) return say("Pick a longer moment.", "err");
  const oc = document.createElement("canvas"); oc.width = oc.height = SIZE; const ox = oc.getContext("2d");
  const stream = oc.captureStream(30); if (buf) vGraph().dst.stream.getAudioTracks().forEach(t => stream.addTrack(t));
  const types = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=avc1,mp4a.40.2", "video/mp4;codecs=avc1.42E01E,opus", "video/mp4;codecs=avc1", "video/webm;codecs=vp8,opus", "video/webm;codecs=vp9,opus", "video/webm", "video/mp4"];
  const mime = types.find(t => MediaRecorder.isTypeSupported(t)) || "";
  const r = new MediaRecorder(stream, mime ? {mimeType: mime, videoBitsPerSecond: 4e6, audioBitsPerSecond: 128e3} : {}), chunks = [];
  r.ondataavailable = e => e.data.size && chunks.push(e.data); const done = new Promise(res => r.onstop = res);
  await seek(a); paint(ox); r.start(200);
  await playSpan(a, b, () => { paint(ox); drawFrame(); say(`Making your sticker… ${fmt(v.currentTime - a)} of ${fmt(b - a)}`); });
  r.stop(); await done;
  const type = (mime || "video/webm").split(";")[0], blob = new Blob(chunks, {type}), ext = type === "video/mp4" ? "mp4" : "webm";
  const name = `sound-sticker-${FT.base(file.name).slice(0, 30)}.${ext}`;
  const out = $("#ssOutV"); out.src = URL.createObjectURL(blob); out.hidden = false;
  FT.download(blob, name); lastV = {blob, name};
  say(`Saved a ${SIZE}×${SIZE}, ${fmt(b - a)} ${ext.toUpperCase()} (${FT.size(blob.size)}).` + (ext === "webm" ? " This browser saves WebM, which some phone galleries hide. If WhatsApp can't find it, make it in Chrome on a computer or in Safari, or use the Sound only tab." : " Now follow the steps below to add it in WhatsApp."), "ok");
  $("#ssStepsNote").hidden = false; MHU.track && MHU.track("result_downloaded", {tool: "whatsapp-sound-sticker-maker", kind: "video", format: ext});
}));
let lastV = null;

// ---------- sound only ----------
const FX = {
  none: {r: 1}, chipmunk: {r: 1.45}, deep: {r: 0.75}, robot: {r: 1, robot: true}, echo: {r: 1, echo: true}, radio: {r: 1, radio: true}, stadium: {r: 1, hall: true}
};
const rate = () => (FX[$("#ssFx").value] || FX.none).r;
const impulse = (c, sec) => { const n = Math.floor(c.sampleRate * sec), ir = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); } return ir; };
const render = async () => {
  const fx = FX[$("#ssFx").value] || FX.none, a = +$("#ssStartA").value, len = Math.min(+$("#ssLenA").value, buf.duration - a);
  const outLen = Math.min(AMAX, len / fx.r), ch = Math.min(2, buf.numberOfChannels);
  const c = new OfflineAudioContext(ch, Math.ceil(outLen * SR), SR);
  const src = c.createBufferSource(); src.buffer = buf; src.playbackRate.value = fx.r;
  let node = src;
  if (fx.radio) { const hp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 600; const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3000;
    const ws = c.createWaveShaper(), k = 30, curve = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; curve[i] = (1 + k) * x / (1 + k * Math.abs(x)); } ws.curve = curve;
    node.connect(hp); hp.connect(lp); lp.connect(ws); node = ws; }
  if (fx.robot) { const g = c.createGain(); g.gain.value = 0; const o = c.createOscillator(); o.frequency.value = 55; o.connect(g.gain); o.start(0); node.connect(g); node = g; }
  const mix = c.createGain(); node.connect(mix);
  if (fx.echo) { const d = c.createDelay(1); d.delayTime.value = 0.22; const fb = c.createGain(); fb.gain.value = 0.38; node.connect(d); d.connect(fb); fb.connect(d); d.connect(mix); }
  if (fx.hall) { const cv = c.createConvolver(); cv.buffer = impulse(c, 2.2); const wet = c.createGain(); wet.gain.value = 0.55; node.connect(cv); cv.connect(wet); wet.connect(mix); }
  let last = mix; if ($("#ssBoost").checked) { const comp = c.createDynamicsCompressor(); comp.threshold.value = -24; comp.ratio.value = 6; last.connect(comp); last = comp; }
  last.connect(c.destination); src.start(0, a, len);
  const out = await c.startRendering();
  // fades, then normalise
  const fi = Math.floor(0.02 * SR), fo = Math.floor(Math.min(0.3, outLen / 4) * SR); let peak = 0;
  for (let k = 0; k < out.numberOfChannels; k++) { const d = out.getChannelData(k), n = d.length;
    for (let i = 0; i < fi && i < n; i++) d[i] *= i / fi; for (let i = 0; i < fo && i < n; i++) d[n - 1 - i] *= i / fo;
    for (let i = 0; i < n; i++) { const x = Math.abs(d[i]); if (x > peak) peak = x; } }
  if ($("#ssBoost").checked && peak > 0) { const gain = 0.94 / peak; for (let k = 0; k < out.numberOfChannels; k++) { const d = out.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] *= gain; } }
  return out;
};
const wav = ab => { const ch = ab.numberOfChannels, n = ab.length, bytes = 44 + n * ch * 2, dv = new DataView(new ArrayBuffer(bytes)); let p = 0;
  const w = s => { for (const c of s) dv.setUint8(p++, c.charCodeAt(0)); }, u32 = x => { dv.setUint32(p, x, true); p += 4; }, u16 = x => { dv.setUint16(p, x, true); p += 2; };
  w("RIFF"); u32(bytes - 8); w("WAVE"); w("fmt "); u32(16); u16(1); u16(ch); u32(ab.sampleRate); u32(ab.sampleRate * ch * 2); u16(ch * 2); u16(16); w("data"); u32(n * ch * 2);
  const cs = [...Array(ch)].map((_, k) => ab.getChannelData(k)); for (let i = 0; i < n; i++) for (let k = 0; k < ch; k++) { const x = Math.max(-1, Math.min(1, cs[k][i])); dv.setInt16(p, x < 0 ? x * 0x8000 : x * 0x7fff, true); p += 2; }
  return new Blob([dv], {type: "audio/wav"}); };
const i16 = d => { const o = new Int16Array(d.length); for (let i = 0; i < d.length; i++) { const x = Math.max(-1, Math.min(1, d[i])); o[i] = x < 0 ? x * 0x8000 : x * 0x7fff; } return o; };
const mp3 = ab => { const ch = ab.numberOfChannels, enc = new lamejs.Mp3Encoder(ch, ab.sampleRate, 128), L = i16(ab.getChannelData(0)), R = ch > 1 ? i16(ab.getChannelData(1)) : null, parts = [];
  for (let i = 0; i < L.length; i += 1152) { const a = L.subarray(i, i + 1152), m = ch > 1 ? enc.encodeBuffer(a, R.subarray(i, i + 1152)) : enc.encodeBuffer(a); if (m.length) parts.push(new Uint8Array(m)); }
  const e = enc.flush(); if (e.length) parts.push(new Uint8Array(e)); return new Blob(parts, {type: "audio/mpeg"}); };

const wv = $("#ssWave"), wx = wv.getContext("2d");
let head = -1;
function drawWave() {
  if (!buf) return; const W = wv.width = wv.clientWidth * devicePixelRatio || 600, H = wv.height = 90 * devicePixelRatio, d = buf.getChannelData(0), step = Math.max(1, Math.floor(d.length / W));
  const a = +$("#ssStartA").value / buf.duration, b = Math.min(1, (+$("#ssStartA").value + +$("#ssLenA").value) / buf.duration);
  wx.clearRect(0, 0, W, H); wx.fillStyle = "rgba(180,140,255,.28)"; wx.fillRect(a * W, 0, (b - a) * W, H);
  const css = getComputedStyle(document.documentElement), ink = css.getPropertyValue("--ink").trim() || "#222";
  for (let x = 0; x < W; x++) { let m = 0; for (let i = x * step, e = Math.min(d.length, i + step); i < e; i += 4) { const y = Math.abs(d[i]); if (y > m) m = y; }
    const h = Math.max(1, m * H * 0.9), inSel = x >= a * W && x <= b * W; wx.fillStyle = inSel ? ink : "rgba(128,128,128,.45)"; wx.fillRect(x, (H - h) / 2, 1, h); }
  if (head >= 0) { wx.fillStyle = "#FF5C8A"; wx.fillRect(head * W, 0, 2 * devicePixelRatio, H); }
}
["#ssStartA", "#ssLenA", "#ssFx"].forEach(s => $(s).addEventListener("input", () => { syncLabels(); drawWave(); }));
addEventListener("resize", () => mode === "sound" && drawWave());
wv.addEventListener("click", e => { if (!buf) return; const r = wv.getBoundingClientRect(), t = (e.clientX - r.left) / r.width * buf.duration;
  $("#ssStartA").value = Math.max(0, Math.min(+$("#ssStartA").max, t - 0.1)).toFixed(2); syncLabels(); drawWave(); });
function stop() { if (playing) { try { playing.stop(); } catch (e) {} playing = null; } head = -1; if (!v.paused) v.pause(); }
$("#ssPlayA").addEventListener("click", () => FT.busy($("#ssPlayA"), async () => {
  if (!buf) return; stop(); const out = await render(), c = ac(); if (c.state === "suspended") await c.resume();
  const s = c.createBufferSource(); s.buffer = out; s.connect(c.destination); playing = s; const t0 = c.currentTime, a = +$("#ssStartA").value, r = rate();
  s.start(); await new Promise(res => { s.onended = res; const tick = () => { if (playing !== s) return res(); head = (a + (c.currentTime - t0) * r) / buf.duration; drawWave(); if (c.currentTime - t0 < out.duration) requestAnimationFrame(tick); }; tick(); });
  head = -1; drawWave(); }));
const saveA = kind => FT.busy($(kind === "mp3" ? "#ssMp3" : "#ssWav"), async () => {
  if (!buf) return; const out = await render(), blob = kind === "mp3" ? mp3(out) : wav(out), name = `sticker-sound-${FT.base(file.name).slice(0, 30)}.${kind}`;
  FT.download(blob, name); say(`Saved ${name}: ${fmt(out.duration)}, ${FT.size(blob.size)}. Now add it to a sticker in WhatsApp with the steps below.`, "ok");
  $("#ssStepsNote").hidden = false; MHU.track && MHU.track("result_downloaded", {tool: "whatsapp-sound-sticker-maker", kind: "sound", format: kind}); });
$("#ssMp3").addEventListener("click", () => saveA("mp3"));
$("#ssWav").addEventListener("click", () => saveA("wav"));
$("#ssShare").addEventListener("click", async () => { if (!lastV) return say("Make the video sticker first.", "err");
  const f = new File([lastV.blob], lastV.name, {type: lastV.blob.type});
  if (navigator.canShare && navigator.canShare({files: [f]})) { try { await navigator.share({files: [f]}); } catch (e) {} } else say("Sharing files isn't supported here. Use the downloaded file instead.", "err"); });
setMode("video"); syncLabels();
})();
