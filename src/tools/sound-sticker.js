/* WhatsApp sound sticker maker. Everything runs in this browser tab.
   Video sticker: selfie camera or a video → square 512×512, up to 5 s, person cut out with a white sticker outline,
   backgrounds, caption styles, voice effects, bounce-in. Saved as MP4 (H.264) with WebCodecs, MediaRecorder as fallback.
   Sound only: up to 10 s of a voice recording, an audio file or a video's sound, with effects, as MP3 or WAV.
   Libraries, loaded only when needed: MediaPipe Selfie Segmentation (Apache-2.0), Mediabunny (MPL-2.0), lamejs (LGPL). */
(() => {
const $ = s => document.querySelector(s), U = window.MHU || {};
const st = $("#ssStatus"), say = (m, k) => FT.say(st, m, k);
const track = (e, p) => U.track && U.track(e, Object.assign({tool: "whatsapp-sound-sticker-maker"}, p));
const SIZE = 512, FPS = 15, VMAX = 5, AMAX = 10, SR = 44100;
const VEND = (U.root || "") + "assets/vendor/";
const fmt = t => (Math.round(t * 10) / 10).toFixed(1) + " s";
const mk = (w, h = w) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
let AC = null; const ac = () => AC || (AC = new (window.AudioContext || window.webkitAudioContext)());
const prog = (p, label) => { const el = $("#ssProg"); el.hidden = p == null; if (p != null) el.value = p; if (label) say(label); };

// ---------- lazy libraries ----------
let MB = null; const mb = () => MB || (MB = import(VEND + "mediabunny.min.mjs"));
const script = src => new Promise((ok, bad) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => bad(new Error("load")); document.head.appendChild(s); });
let SEG = null, SEGREADY = false, segDone = null;
const seg = () => SEG || (SEG = (async () => {
  await script(VEND + "selfie/selfie_segmentation.js");
  const s = new window.SelfieSegmentation({locateFile: f => VEND + "selfie/" + f});
  s.setOptions({modelSelection: 0, selfieMode: false});
  s.onResults(r => { const m = r.segmentationMask, c = mk(m.width, m.height), x = c.getContext("2d"); x.drawImage(m, 0, 0);
    // sharpen the edge: alpha below 0.35 goes, above 0.65 stays solid
    const id = x.getImageData(0, 0, c.width, c.height), d = id.data; for (let i = 3; i < d.length; i += 4) { const a = (d[i] / 255 - 0.35) / 0.3; d[i] = a <= 0 ? 0 : a >= 1 ? 255 : Math.round(a * a * (3 - 2 * a) * 255); } x.putImageData(id, 0, 0);
    if (segDone) { const d = segDone; segDone = null; d(c); } });
  await s.initialize(); SEGREADY = true; return s;
})());
const maskOf = async img => { const s = await seg(); const p = new Promise(r => segDone = r); await s.send({image: img}); return p; };

// ---------- state ----------
let mode = "video", file = null, buf = null, mirror = false;
let frames = [], masks = [], srcLen = 0, people = 0;
const v = $("#ssVideo");
const S = {cut: true, bg: "sunburst", cap: "", capStyle: "meme", pos: "bottom", fx: "none", bounce: true};

// ---------- templates ----------
const TPL = [
  ["Salary credited", {cap: "SALARY CREDITED 🙏", capStyle: "label", bg: "confetti", fx: "chipmunk", pos: "bottom"}],
  ["You're on mute", {cap: "YOU'RE ON MUTE", capStyle: "bubble", bg: "yellow", fx: "echo", pos: "top"}],
  ["Who scheduled this?!", {cap: "WHO SCHEDULED THIS?!", capStyle: "meme", bg: "sunburst", fx: "deep", pos: "bottom"}],
  ["Leave approved", {cap: "LEAVE APPROVED", capStyle: "neon", bg: "purple", fx: "stadium", pos: "bottom"}],
  ["Per my last email", {cap: "PER MY LAST EMAIL", capStyle: "bubble", bg: "blur", fx: "radio", pos: "top"}],
  ["Monday again", {cap: "MONDAY AGAIN 💀", capStyle: "meme", bg: "blur", fx: "deep", pos: "bottom"}],
  ["Happy birthday", {cap: "HAPPY BIRTHDAY!", capStyle: "label", bg: "confetti", fx: "chipmunk", pos: "top"}],
  ["OK boss", {cap: "OK BOSS 🫡", capStyle: "neon", bg: "green", fx: "robot", pos: "bottom"}],
];
const tplBox = document.createElement("div"); tplBox.id = "ssTpl"; tplBox.className = "tpls";
TPL.forEach(([name, t]) => { const b = document.createElement("button"); b.type = "button"; b.className = "chip tpl"; b.textContent = name;
  b.addEventListener("click", () => { Object.assign(S, t); syncForm(); tplBox.querySelectorAll(".chip").forEach(x => x.setAttribute("aria-pressed", String(x === b))); afterStyle(); track("template_used", {name}); });
  tplBox.appendChild(b); });
const syncChips = () => document.querySelectorAll(".chips[data-for]").forEach(g => { const sel = document.getElementById(g.dataset.for); if (sel) g.querySelectorAll("[data-v]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === sel.value))); });
document.querySelectorAll(".chips[data-for]").forEach(g => g.addEventListener("click", ev => { const b = ev.target.closest("[data-v]"); if (!b) return; const sel = document.getElementById(g.dataset.for); sel.value = b.dataset.v; sel.dispatchEvent(new Event("input")); syncChips(); }));
const syncForm = () => { $("#ssCut").checked = S.cut; $("#ssBg").value = S.bg; $("#ssCap").value = S.cap; $("#ssCapStyle").value = S.capStyle; $("#ssCapPos").value = S.pos; $("#ssFxV").value = S.fx; $("#ssBounce").checked = S.bounce; syncChips(); };
const readForm = () => { S.cut = $("#ssCut").checked; S.bg = $("#ssBg").value; S.cap = $("#ssCap").value; S.capStyle = $("#ssCapStyle").value; S.pos = $("#ssCapPos").value; S.fx = $("#ssFxV").value; S.bounce = $("#ssBounce").checked; };
["#ssCut", "#ssBg", "#ssCap", "#ssCapStyle", "#ssCapPos", "#ssFxV", "#ssBounce"].forEach(s => $(s).addEventListener("input", () => { readForm(); afterStyle(); }));
function afterStyle() { audioOut = null; stopSound(); $("#ssCutNote").hidden = !(S.cut && frames.length && masks.length && !people); }

// ---------- drawing ----------
const L = mk(SIZE), lx = L.getContext("2d"), SIL = mk(SIZE), sx = SIL.getContext("2d");
const BG = {green: "#25D366", yellow: "#FFD43B", pink: "#FF5C8A", purple: "#B48CFF", sky: "#7CD3FF"};
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function drawBg(ctx, t, img) {
  const b = S.bg;
  if (b === "photo" || b === "blur") {
    if (b === "blur") { ctx.filter = "blur(14px) saturate(1.3)"; ctx.drawImage(img, -24, -24, SIZE + 48, SIZE + 48); ctx.filter = "none"; ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(0, 0, SIZE, SIZE); }
    else ctx.drawImage(img, 0, 0, SIZE, SIZE);
    return;
  }
  if (b === "sunburst") {
    ctx.fillStyle = "#FFB020"; ctx.fillRect(0, 0, SIZE, SIZE); ctx.save(); ctx.translate(SIZE / 2, SIZE * 0.55); ctx.rotate(t * 0.5); ctx.fillStyle = "#FFD43B";
    for (let k = 0; k < 16; k++) { ctx.rotate(Math.PI / 8); if (k % 2) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(SIZE, -SIZE * 0.2); ctx.lineTo(SIZE, SIZE * 0.2); ctx.closePath(); ctx.fill(); } }
    ctx.restore(); return;
  }
  if (b === "confetti") {
    ctx.fillStyle = "#EDE4FF"; ctx.fillRect(0, 0, SIZE, SIZE); const r = rnd(7), cols = ["#FF5C8A", "#FFD43B", "#25D366", "#7CD3FF", "#B48CFF", "#FF9F5A"];
    for (let k = 0; k < 70; k++) { const x = r() * SIZE, sp = 40 + r() * 60, y = ((r() * SIZE + t * sp) % (SIZE + 20)) - 10, a = r() * 6 + t * (r() * 4 - 2);
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = cols[k % cols.length]; ctx.fillRect(-7, -3, 14, 6); ctx.restore(); }
    return;
  }
  ctx.fillStyle = BG[b] || "#fff"; ctx.fillRect(0, 0, SIZE, SIZE);
}
const pop = t => !S.bounce ? 1 : t < 0.14 ? 0.55 + 0.6 * (t / 0.14) : t < 0.28 ? 1.15 - 0.15 * ((t - 0.14) / 0.14) : 1;
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function subject(ctx, img, mask, t) {
  const s = pop(t); ctx.save(); ctx.translate(SIZE / 2, SIZE * 0.6); ctx.scale(s, s); ctx.translate(-SIZE / 2, -SIZE * 0.6);
  if (S.cut && mask) {
    lx.globalCompositeOperation = "copy"; lx.drawImage(img, 0, 0, SIZE, SIZE); lx.globalCompositeOperation = "destination-in";
    lx.filter = "blur(1.5px)"; lx.drawImage(mask, 0, 0, SIZE, SIZE); lx.filter = "none"; lx.globalCompositeOperation = "source-over";
    sx.globalCompositeOperation = "copy"; sx.drawImage(L, 0, 0); sx.globalCompositeOperation = "source-in"; sx.fillStyle = "#fff"; sx.fillRect(0, 0, SIZE, SIZE); sx.globalCompositeOperation = "source-over";
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.3)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 5; ctx.drawImage(SIL, 0, 6); ctx.restore();
    const R = 10; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; ctx.drawImage(SIL, Math.cos(a) * R, Math.sin(a) * R); }
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.2; ctx.drawImage(SIL, Math.cos(a) * R * 0.5, Math.sin(a) * R * 0.5); }
    ctx.drawImage(L, 0, 0);
  } else if (S.bg !== "photo" && S.bg !== "blur") {
    // no cut-out: a tilted photo card with a white border on the background
    const m = SIZE * 0.13, w = SIZE - 2 * m; ctx.translate(SIZE / 2, SIZE / 2); ctx.rotate(-0.05); ctx.translate(-SIZE / 2, -SIZE / 2);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.3)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; ctx.fillStyle = "#fff"; rr(ctx, m - 12, m - 12, w + 24, w + 24, 26); ctx.fill(); ctx.restore();
    ctx.save(); rr(ctx, m, m, w, w, 16); ctx.clip(); ctx.drawImage(img, m, m, w, w); ctx.restore();
  } else if (S.bg === "blur") { const m = SIZE * 0.1; ctx.save(); rr(ctx, m, m, SIZE - 2 * m, SIZE - 2 * m, 20); ctx.clip(); ctx.drawImage(img, m, m, SIZE - 2 * m, SIZE - 2 * m); ctx.restore(); }
  ctx.restore();
}
const FONT = s => `900 ${s}px Impact, Anton, "Arial Black", system-ui, sans-serif`;
function fit(ctx, text, maxW) {
  for (let fs = 64; fs >= 30; fs -= 2) { ctx.font = FONT(fs); if (ctx.measureText(text).width <= maxW) return {fs, lines: [text]}; }
  const w = text.split(" "); if (w.length > 1) { let best = null;
    for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(" "), b = w.slice(i).join(" ");
      for (let fs = 56; fs >= 22; fs -= 2) { ctx.font = FONT(fs); if (Math.max(ctx.measureText(a).width, ctx.measureText(b).width) <= maxW) { if (!best || fs > best.fs) best = {fs, lines: [a, b]}; break; } } }
    if (best) return best; }
  return {fs: 22, lines: [text]};
}
function caption(ctx, t) {
  const text = S.cap.trim(); if (!text) return; const sty = S.capStyle, top = S.pos === "top";
  const pad = sty === "meme" || sty === "neon" ? 0 : 22; ctx.save(); const f = fit(ctx, text, SIZE * 0.86 - pad * 2), lh = f.fs * 1.05, H = lh * f.lines.length;
  const cy = top ? SIZE * 0.05 + H / 2 + (pad ? 12 : 0) : SIZE * 0.95 - H / 2 - (pad ? 12 : 0);
  const s = !S.bounce ? 1 : t < 0.2 ? 0 : t < 0.32 ? (t - 0.2) / 0.12 * 1.1 : t < 0.4 ? 1.1 - (t - 0.32) / 0.08 * 0.1 : 1;
  if (s <= 0) return ctx.restore();
  ctx.translate(SIZE / 2, cy); ctx.scale(s, s); ctx.font = FONT(f.fs); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  const W = Math.max(...f.lines.map(l => ctx.measureText(l).width)) + pad * 2, ys = f.lines.map((_, i) => (i - (f.lines.length - 1) / 2) * lh);
  if (sty === "bubble") { ctx.fillStyle = "#fff"; ctx.strokeStyle = "#111"; ctx.lineWidth = 5; const d = top ? 1 : -1, ty = d * (H / 2 + 12);
    rr(ctx, -W / 2, -H / 2 - 12, W, H + 24, 26); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-26, ty - d * 3); ctx.lineTo(-10, ty + 26 * d); ctx.lineTo(6, ty - d * 3); ctx.fill(); ctx.beginPath(); ctx.moveTo(-26, ty); ctx.lineTo(-10, ty + 26 * d); ctx.lineTo(6, ty); ctx.stroke();
    ctx.fillStyle = "#111"; f.lines.forEach((l, i) => ctx.fillText(l, 0, ys[i])); }
  else if (sty === "label") { ctx.rotate(-0.06); ctx.fillStyle = "#FFD43B"; ctx.strokeStyle = "#111"; ctx.lineWidth = 5; rr(ctx, -W / 2, -H / 2 - 10, W, H + 20, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#111"; f.lines.forEach((l, i) => ctx.fillText(l, 0, ys[i])); }
  else if (sty === "neon") { ctx.lineWidth = 6; ctx.strokeStyle = "#ff2fd8"; ctx.shadowColor = "#ff2fd8"; ctx.shadowBlur = 22; ctx.fillStyle = "#fff";
    f.lines.forEach((l, i) => { ctx.strokeText(l, 0, ys[i]); ctx.strokeText(l, 0, ys[i]); }); ctx.shadowColor = "#2ff3ff"; ctx.shadowBlur = 12; f.lines.forEach((l, i) => ctx.fillText(l, 0, ys[i])); }
  else { ctx.lineWidth = Math.max(6, f.fs * 0.17); ctx.strokeStyle = "#000"; ctx.fillStyle = "#fff"; f.lines.forEach((l, i) => { ctx.strokeText(l, 0, ys[i]); ctx.fillText(l, 0, ys[i]); }); }
  ctx.restore();
}
function compose(ctx, img, mask, t) { ctx.save(); ctx.clearRect(0, 0, SIZE, SIZE); drawBg(ctx, t, img); subject(ctx, img, mask, t); caption(ctx, t); ctx.restore(); }

// ---------- effects and timing ----------
const FX = {none: {r: 1}, chipmunk: {r: 1.45}, deep: {r: 0.75}, robot: {r: 1, robot: 1}, echo: {r: 1, echo: 1}, radio: {r: 1, radio: 1}, stadium: {r: 1, hall: 1}};
const rateV = () => (FX[S.fx] || FX.none).r;
const outLen = () => Math.min(VMAX, srcLen / rateV());
const frameAt = t => Math.min(frames.length - 1, Math.max(0, Math.round(t * rateV() * FPS)));
const impulse = (c, sec) => { const n = Math.floor(c.sampleRate * sec), ir = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); } return ir; };
async function renderAudio(src, a, len, fxName, boost, maxOut) {
  const fx = FX[fxName] || FX.none; len = Math.min(len, src.duration - a); const out = Math.min(maxOut, len / fx.r), ch = Math.min(2, src.numberOfChannels);
  if (!(out > 0.05)) return null;
  const c = new OfflineAudioContext(ch, Math.ceil(out * SR), SR), s = c.createBufferSource(); s.buffer = src; s.playbackRate.value = fx.r; let node = s;
  if (fx.radio) { const hp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 600; const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3000;
    const ws = c.createWaveShaper(), k = 30, cv = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; cv[i] = (1 + k) * x / (1 + k * Math.abs(x)); } ws.curve = cv; node.connect(hp); hp.connect(lp); lp.connect(ws); node = ws; }
  if (fx.robot) { const g = c.createGain(); g.gain.value = 0; const o = c.createOscillator(); o.frequency.value = 55; o.connect(g.gain); o.start(0); node.connect(g); node = g; }
  const mix = c.createGain(); node.connect(mix);
  if (fx.echo) { const d = c.createDelay(1); d.delayTime.value = 0.22; const fb = c.createGain(); fb.gain.value = 0.38; node.connect(d); d.connect(fb); fb.connect(d); d.connect(mix); }
  if (fx.hall) { const cv = c.createConvolver(); cv.buffer = impulse(c, 2.2); const wet = c.createGain(); wet.gain.value = 0.55; node.connect(cv); cv.connect(wet); wet.connect(mix); }
  let last = mix; if (boost) { const comp = c.createDynamicsCompressor(); comp.threshold.value = -24; comp.ratio.value = 6; last.connect(comp); last = comp; }
  last.connect(c.destination); s.start(0, a, len); const res = await c.startRendering();
  const fi = Math.floor(0.02 * SR), fo = Math.floor(Math.min(0.3, out / 4) * SR); let peak = 0;
  for (let k = 0; k < res.numberOfChannels; k++) { const d = res.getChannelData(k), n = d.length; for (let i = 0; i < fi && i < n; i++) d[i] *= i / fi; for (let i = 0; i < fo && i < n; i++) d[n - 1 - i] *= i / fo; for (let i = 0; i < n; i++) { const x = Math.abs(d[i]); if (x > peak) peak = x; } }
  if (boost && peak > 0) { const g = 0.94 / peak; for (let k = 0; k < res.numberOfChannels; k++) { const d = res.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] *= g; } }
  return res;
}

// ---------- sources ----------
const isVid = f => /^video\//.test(f.type) || (!/^audio\//.test(f.type) && /\.(mp4|mov|webm|mkv|m4v|3gp)$/i.test(f.name));
const isAud = f => /^audio\//.test(f.type) || /\.(mp3|m4a|aac|wav|ogg|opus|oga|flac|amr|weba)$/i.test(f.name);
const decode = async blob => { const ab = await blob.arrayBuffer(); return new Promise((ok, bad) => { const p = ac().decodeAudioData(ab, ok, bad); if (p && p.then) p.then(ok, bad); }); };
const show = id => { id = id || "#ssHome"; ["#ssHome", "#ssCamBox", "#ssSrcBox", "#ssEdit", "#ssSoundBox"].forEach(s => $(s).hidden = s !== id);
  const slot = id === "#ssCamBox" ? "cam" : id === "#ssEdit" ? "edit" : null; if (slot) $(`[data-slot=${slot}]`).appendChild(tplBox);
  document.body.dataset.screen = id.slice(3).toLowerCase(); if (id !== "#ssHome") scrollTo({top: 0, behavior: "smooth"}); demos(id === "#ssHome"); };
function setMode(m) {
  mode = m; stopAll(); if (m !== "video") stopCam();
  if (m === "sound") { show("#ssSoundBox"); $("#ssSoundCtl").hidden = !buf; $("#ssWave").hidden = !buf; if (buf) setupSound(); }
  else if (frames.length) { show("#ssEdit"); startLoop(); } else if (file && isVid(file) && v.videoWidth) { show("#ssSrcBox"); drawSrc(); } else show(null);
}
document.querySelector('[data-go="selfie"]').addEventListener("click", () => { mode = "video"; openCam(); });
document.querySelector('[data-go="voice"]').addEventListener("click", () => { file = null; buf = null; setMode("sound"); say(""); });
document.querySelectorAll(".ssBack").forEach(b => b.addEventListener("click", () => { stopCam(); stopAll(); frames = []; masks = []; $("#ssDone").hidden = true; prog(null); say(""); $("#ssInfo").textContent = ""; show(null); }));
document.querySelectorAll(".dock [data-tab]").forEach(b => b.addEventListener("click", () => { document.querySelectorAll(".dock [data-tab]").forEach(x => x.setAttribute("aria-selected", String(x === b)));
  document.querySelectorAll(".panel[data-panel]").forEach(p => p.hidden = p.dataset.panel !== b.dataset.tab); }));

async function openFile(f, fromCam) {
  if (!isVid(f) && !isAud(f)) return say("Choose a video (MP4, MOV, WebM) or an audio file (MP3, M4A, WAV, OGG, Opus).", "err");
  stopCam(); stopAll(); file = f; buf = null; frames = []; masks = []; mirror = !!fromCam; $("#ssOutV").hidden = true; $("#ssShare").hidden = true; $("#ssDone").hidden = true;
  say(fromCam ? "Got it. Cutting you out…" : "Opening…");
  try { buf = await decode(f); } catch (e) { buf = null; }
  $("#ssInfo").textContent = fromCam ? "" : `${f.name} · ${FT.size(f.size)}`;
  track("file_added", {kind: fromCam ? "camera" : isVid(f) ? "video" : "audio"});
  if (!isVid(f) || (mode === "sound" && !fromCam)) { if (!buf) return say("This file's sound couldn't be read. Try MP3, M4A or WAV.", "err"); say(""); return setMode("sound"); }
  if (fromCam) { srcLen = Math.min(VMAX, camSecs || VMAX); framing = {z: 1, x: 50, y: 40}; v.removeAttribute("src"); return make(0, srcLen); }
  v.src = URL.createObjectURL(f);
  try { await new Promise((ok, bad) => { v.onloadedmetadata = ok; v.onerror = bad; }); } catch (e) { return say("This browser can't open that video. iPhone HEVC (.mov) files often open only in Safari; otherwise save it as MP4 first.", "err"); }
  if (!isFinite(v.duration)) { v.currentTime = 1e9; await new Promise(r => v.ondurationchange = r); }
  if (!v.videoWidth) { if (buf) { say("That file has sound but no picture, so here it is as Sound only."); return setMode("sound"); } return say("That video couldn't be read.", "err"); }
  $("#ssInfo").textContent += ` · ${v.videoWidth}×${v.videoHeight} · ${fmt(v.duration)}`;
  const s = $("#ssStart"); s.max = Math.max(0, v.duration - 0.3).toFixed(2); s.value = 0; $("#ssLen").max = Math.min(VMAX, v.duration).toFixed(1); $("#ssLen").value = Math.min(3, v.duration).toFixed(1);
  framing = {z: 1, x: 50, y: 50}; $("#ssZoom").value = 1; $("#ssX").value = 50; $("#ssY").value = 50;
  if (mode !== "video") setMode("video"); show("#ssSrcBox"); await seek(0); drawSrc(); srcLabels();
  say(buf ? "Pick the moment and frame it, then tap Make my sticker." : "This video has no sound we can read. You can still make a sticker and add your voice in WhatsApp.");
  seg().catch(() => {});
}
FT.drop($("#ssFile"), fs => { mode = "video"; openFile(fs[0]); });
FT.drop($("#ssFileA"), fs => { mode = "sound"; openFile(fs[0]); });

// framing on the source video
let framing = {z: 1, x: 50, y: 50};
const seek = t => new Promise(res => { const d = () => { v.removeEventListener("seeked", d); res(); }; v.addEventListener("seeked", d); v.currentTime = Math.max(0, Math.min(t, v.duration || 0)); });
const crop = (vw, vh) => { const side = Math.min(vw, vh) / framing.z; return {s: side, x: (vw - side) * framing.x / 100, y: (vh - side) * framing.y / 100}; };
function square(img, vw, vh) { const c = mk(SIZE), x = c.getContext("2d"), b = crop(vw, vh); if (mirror) { x.translate(SIZE, 0); x.scale(-1, 1); } x.drawImage(img, b.x, b.y, b.s, b.s, 0, 0, SIZE, SIZE); return c; }
const fc = $("#ssFrame"); fc.width = fc.height = SIZE;
function drawSrc() { if (!v.videoWidth) return; fc.getContext("2d").drawImage(square(v, v.videoWidth, v.videoHeight), 0, 0); }
function srcLabels() { $("#ssStartL").textContent = fmt(+$("#ssStart").value); $("#ssLenL").textContent = fmt(+$("#ssLen").value); }
$("#ssStart").addEventListener("input", async () => { srcLabels(); await seek(+$("#ssStart").value); drawSrc(); });
$("#ssLen").addEventListener("input", srcLabels);
[["#ssZoom", "z"], ["#ssX", "x"], ["#ssY", "y"]].forEach(([s, k]) => $(s).addEventListener("input", () => { framing[k] = +$(s).value; drawSrc(); }));
$("#ssMake").addEventListener("click", () => FT.busy($("#ssMake"), () => { srcLen = Math.min(VMAX, +$("#ssLen").value, v.duration - +$("#ssStart").value); return make(+$("#ssStart").value, srcLen); }));

// pull frames (Mediabunny, else seeking), then find the person in each
let srcStart = 0;
async function grab(a, len) {
  const times = []; for (let t = 0; t < len - 1e-6; t += 1 / FPS) times.push(a + t);
  const out = [];
  try {
    const M = await mb(); const input = new M.Input({source: new M.BlobSource(file), formats: M.ALL_FORMATS}); const tr = await input.getPrimaryVideoTrack();
    if (!tr || !(await tr.canDecode())) throw new Error("decode");
    const sink = new M.CanvasSink(tr, {poolSize: 0}); let i = 0, last = null;
    for await (const w of sink.canvasesAtTimestamps(times)) { const c = w ? w.canvas : last; if (c) { out.push(square(c, c.width, c.height)); last = c; } i++; prog(0.05 + 0.45 * i / times.length, `Reading frames… ${i} of ${times.length}`); }
    if (out.length < times.length * 0.6) throw new Error("short");
  } catch (e) {
    out.length = 0; if (!v.getAttribute("src")) { v.src = URL.createObjectURL(file); await new Promise((ok, bad) => { v.onloadedmetadata = ok; v.onerror = bad; }); if (!isFinite(v.duration)) { v.currentTime = 1e9; await new Promise(r => v.ondurationchange = r); } }
    for (let i = 0; i < times.length; i++) { await seek(times[i]); out.push(square(v, v.videoWidth, v.videoHeight)); prog(0.05 + 0.45 * (i + 1) / times.length, `Reading frames… ${i + 1} of ${times.length}`); }
  }
  return out;
}
async function make(a, len) {
  srcStart = a; prog(0.02, "Reading frames…");
  try { frames = await grab(a, len); } catch (e) { frames = []; }
  if (!frames.length) { prog(null); return say("Couldn't read frames from this video. Try an MP4.", "err"); }
  masks = []; people = 0; let ok = true;
  try { if (!SEGREADY) prog(0.5, "Finding you… (the first time loads a 6 MB cut-out model)"); await seg(); } catch (e) { ok = false; }
  if (ok) for (let i = 0; i < frames.length; i++) {
    let m = null; try { m = await maskOf(frames[i]); } catch (e) { ok = false; break; }
    masks.push(m); if (i % 3 === 0 && m && coverage(m) > 0.04) people++;
    prog(0.5 + 0.48 * (i + 1) / frames.length, `Cutting you out… ${i + 1} of ${frames.length}`);
  }
  if (!ok) { masks = []; S.cut = false; }
  prog(null); audioOut = null; syncForm(); $("#ssMirror").checked = mirror;
  $("#ssCutNote").hidden = !(ok && S.cut && !people);
  say(!ok ? "The cut-out doesn't work in this browser, so the sticker keeps its frame." : people ? "Here's your sticker. Try a template or a style, then save it." : "No person found. Turn off Cut me out for pets and objects.", ok && people ? "ok" : "");
  $("#ssRedo").textContent = mirror ? "Record again" : "Change the moment";
  show("#ssEdit"); startLoop(); track("sticker_built", {frames: frames.length, person: !!people, camera: mirror});
}
function coverage(m) { const c = mk(32), x = c.getContext("2d"); x.drawImage(m, 0, 0, 32, 32); const d = x.getImageData(0, 0, 32, 32).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) n++; return n / 1024; }

// ---------- preview loop ----------
const pv = $("#ssPrev"), px = pv.getContext("2d"); pv.width = pv.height = SIZE;
let raf = 0, t0 = 0, audioOut = null, player = null;
function startLoop() { cancelAnimationFrame(raf); t0 = performance.now(); const tick = () => { const len = outLen() || 1; let t = (performance.now() - t0) / 1000;
  if (player && t >= len) stopSound(); t = t % len; const i = frameAt(t); if (frames[i]) compose(px, frames[i], S.cut ? masks[i] : null, t); raf = requestAnimationFrame(tick); }; tick(); }
function stopSound() { if (player) { const p = player; player = null; try { p.stop(); } catch (e) {} } $("#ssPlay").textContent = "▶ Play with sound"; }
function stopAll() { cancelAnimationFrame(raf); stopSound(); if (playA) { const p = playA; playA = null; try { p.stop(); } catch (e) {} } }
const getAudio = async () => { if (!buf) return null; if (!audioOut) audioOut = await renderAudio(buf, srcStart, outLen() * rateV(), S.fx, true, VMAX); return audioOut; };
$("#ssPlay").addEventListener("click", async () => { if (player) return stopSound(); const a = await getAudio(); const c = ac(); if (c.state === "suspended") await c.resume();
  t0 = performance.now(); if (!a) return say("This clip has no sound. Record a selfie, or add sound later in WhatsApp.");
  const s = c.createBufferSource(); s.buffer = a; s.connect(c.destination); s.start(); player = s; $("#ssPlay").textContent = "■ Stop"; s.onended = () => { if (player === s) stopSound(); }; });
$("#ssRedo").addEventListener("click", () => { stopAll(); frames = []; masks = []; $("#ssDone").hidden = true; if (mirror) openCam(); else { show("#ssSrcBox"); drawSrc(); } });
$("#ssMirror").addEventListener("input", () => { mirror = $("#ssMirror").checked;
  const flip = c => { if (!c) return c; const o = mk(c.width, c.height), x = o.getContext("2d"); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); return o; };
  frames = frames.map(flip); masks = masks.map(flip); });

// ---------- save ----------
let lastFile = null;
async function exportMB(a) {
  if (!window.VideoEncoder) throw new Error("no webcodecs"); const M = await mb();
  const vc = (await M.canEncodeVideo("avc", {width: SIZE, height: SIZE})) ? "avc" : (await M.canEncodeVideo("vp9", {width: SIZE, height: SIZE})) ? "vp9" : null; if (!vc) throw new Error("no codec");
  const mp4 = vc === "avc", ach = !a ? null : mp4 ? ((await M.canEncodeAudio("aac")) ? "aac" : (await M.canEncodeAudio("opus")) ? "opus" : null) : ((await M.canEncodeAudio("opus")) ? "opus" : null);
  if (a && !ach) throw new Error("no audio codec");
  const out = new M.Output({format: mp4 ? new M.Mp4OutputFormat({fastStart: "in-memory"}) : new M.WebMOutputFormat(), target: new M.BufferTarget()});
  const c = mk(SIZE), x = c.getContext("2d"), vs = new M.CanvasSource(c, {codec: vc, bitrate: 3e6, keyFrameInterval: 1}); out.addVideoTrack(vs, {frameRate: FPS});
  let as = null; if (a) { as = new M.AudioBufferSource({codec: ach, bitrate: 128e3}); out.addAudioTrack(as); }
  await out.start(); const len = outLen(), n = Math.max(1, Math.round(len * FPS));
  for (let j = 0; j < n; j++) { const t = j / FPS, i = frameAt(t); compose(x, frames[i], S.cut ? masks[i] : null, t); await vs.add(t, 1 / FPS); prog(j / n, `Saving… ${Math.round(100 * j / n)}%`); }
  if (as) await as.add(a); await out.finalize();
  return {blob: new Blob([out.target.buffer], {type: mp4 ? "video/mp4" : "video/webm"}), ext: mp4 ? "mp4" : "webm", codec: vc + (ach ? "+" + ach : "")};
}
async function exportMR(a) {
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) throw new Error("This browser can't save video. Use Chrome, Edge or Safari.");
  const c = mk(SIZE), x = c.getContext("2d"), stream = c.captureStream(FPS);
  let src = null; if (a) { const cx = ac(); if (cx.state === "suspended") await cx.resume(); const d = cx.createMediaStreamDestination(); src = cx.createBufferSource(); src.buffer = a; src.connect(d); d.stream.getAudioTracks().forEach(t => stream.addTrack(t)); }
  const types = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=avc1,mp4a.40.2", "video/mp4;codecs=avc1.42E01E,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"];
  const mime = types.find(t => MediaRecorder.isTypeSupported(t)) || "", r = new MediaRecorder(stream, mime ? {mimeType: mime, videoBitsPerSecond: 3e6} : {}), chunks = [];
  r.ondataavailable = e => e.data.size && chunks.push(e.data); const done = new Promise(res => r.onstop = res);
  const len = outLen(); compose(x, frames[0], S.cut ? masks[0] : null, 0); r.start(100); if (src) src.start(); const st0 = performance.now();
  await new Promise(res => { const tick = () => { const t = (performance.now() - st0) / 1000; if (t >= len) return res(); const i = frameAt(t); compose(x, frames[i], S.cut ? masks[i] : null, t); prog(t / len, `Saving… ${Math.round(100 * t / len)}%`); requestAnimationFrame(tick); }; tick(); });
  r.stop(); await done; const type = (mime || "video/webm").split(";")[0];
  return {blob: new Blob(chunks, {type}), ext: type === "video/mp4" ? "mp4" : "webm", codec: mime || "default"};
}
$("#ssSave").addEventListener("click", () => FT.busy($("#ssSave"), async () => {
  if (!frames.length) return; stopSound(); const a = await getAudio(); let res;
  try { res = await exportMB(a); } catch (e) { try { res = await exportMR(a); } catch (e2) { prog(null); return say(e2.message || "Saving failed in this browser.", "err"); } }
  prog(null); const slug = (S.cap || "sticker").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "sticker";
  const name = `${slug}-choomba.${res.ext}`; lastFile = new File([res.blob], name, {type: res.blob.type}); FT.download(res.blob, name);
  const out = $("#ssOutV"); out.src = URL.createObjectURL(res.blob); out.hidden = false; $("#ssDone").hidden = false; setTimeout(() => $("#ssDone").scrollIntoView({behavior: "smooth", block: "nearest"}), 100);
  $("#ssShare").hidden = !(navigator.canShare && navigator.canShare({files: [lastFile]}));
  say(`Saved ${name} (${fmt(outLen())}, ${FT.size(res.blob.size)}).` + (res.ext === "webm" ? " This browser could only save WebM, which some phone galleries hide. Chrome or Safari save MP4." : " Now add it in WhatsApp with the steps below."), "ok");
  window.__ssLast = res.codec; track("result_downloaded", {kind: "video", format: res.ext, codec: res.codec, cut: S.cut, bg: S.bg, fx: S.fx});
}));
$("#ssShare").addEventListener("click", async () => { if (!lastFile) return; try { await navigator.share({files: [lastFile], text: "Made with choomba.site"}); track("result_shared", {kind: "sticker"}); } catch (e) {} });

// ---------- selfie camera ----------
let cam = null, camRec = null, camSecs = 0, liveRaf = 0, liveBusy = false, liveMask = null, countdown = 0, recT0 = 0;
const cv = $("#ssCamV"), lc = $("#ssLive"), lctx = lc.getContext("2d"); lc.width = lc.height = SIZE;
async function openCam() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return say("This browser can't use the camera. Try Chrome or Safari, or drop a video instead.", "err");
  stopAll(); try { cam = await navigator.mediaDevices.getUserMedia({video: {facingMode: "user", width: {ideal: 1280}, height: {ideal: 720}}, audio: {echoCancellation: true, noiseSuppression: true}}); }
  catch (e) { cam = null; return say("Camera or microphone blocked. Allow both for this site in your browser settings, then try again.", "err"); }
  cv.srcObject = cam; try { await cv.play(); } catch (e) {} mirror = true; framing = {z: 1, x: 50, y: 40};
  show("#ssCamBox"); say(""); seg().catch(() => {}); live(); track("camera_opened");
}
function live() { cancelAnimationFrame(liveRaf); const tick = () => {
    if (!cam) return;
    if (cv.videoWidth) { const f = square(cv, cv.videoWidth, cv.videoHeight);
      if (SEGREADY && !liveBusy && S.cut) { liveBusy = true; maskOf(f).then(m => { liveMask = coverage(m) > 0.03 ? m : null; liveBusy = false; }).catch(() => { liveBusy = false; }); }
      compose(lctx, f, S.cut ? liveMask : null, 1);
      if (countdown) { lctx.fillStyle = "rgba(0,0,0,.35)"; lctx.fillRect(0, 0, SIZE, SIZE); lctx.font = FONT(220); lctx.textAlign = "center"; lctx.textBaseline = "middle"; lctx.fillStyle = "#fff"; lctx.fillText(countdown, SIZE / 2, SIZE / 2); }
      if (camRec) { const s = (performance.now() - recT0) / 1000; lctx.fillStyle = "#FF3B30"; lctx.beginPath(); lctx.arc(34, 34, 12, 0, 7); lctx.fill(); lctx.fillStyle = "rgba(255,255,255,.9)"; lctx.fillRect(0, SIZE - 10, SIZE * Math.min(1, s / VMAX), 10); } }
    liveRaf = requestAnimationFrame(tick); }; tick(); }
function stopCam() { cancelAnimationFrame(liveRaf); if (camRec) { try { camRec.onstop = null; camRec.stop(); } catch (e) {} camRec = null; } if (cam) cam.getTracks().forEach(t => t.stop()); cam = null; liveMask = null; }
$("#ssCamOff").addEventListener("click", () => { stopCam(); show(null); say(""); });
$("#ssShoot").innerHTML = "<span>Record</span>";
$("#ssShoot").addEventListener("click", async () => {
  if (camRec) return camRec.stop(); if (!cam || countdown) return;
  const b = $("#ssShoot"); for (const n of [3, 2, 1]) { countdown = n; await new Promise(r => setTimeout(r, 700)); } countdown = 0; if (!cam) return; b.innerHTML = "<span>Stop</span>"; b.classList.add("on");
  const types = ["video/mp4", "video/webm;codecs=vp8,opus", "video/webm"], mime = types.find(t => MediaRecorder.isTypeSupported(t)) || "";
  const chunks = []; camRec = new MediaRecorder(cam, mime ? {mimeType: mime} : {}); camRec.ondataavailable = e => e.data.size && chunks.push(e.data);
  recT0 = performance.now(); const timer = setInterval(() => { if (camRec && (performance.now() - recT0) / 1000 >= VMAX) camRec.stop(); }, 100);
  camRec.onstop = async () => { clearInterval(timer); camSecs = Math.min(VMAX, (performance.now() - recT0) / 1000); camRec = null; b.innerHTML = "<span>Record</span>"; b.classList.remove("on");
    const type = (mime || "video/webm").split(";")[0], f = new File([new Blob(chunks, {type})], "selfie." + (type === "video/mp4" ? "mp4" : "webm"), {type});
    if (camSecs < 0.6) return say("That was too short. Record for at least a second.", "err");
    await openFile(f, true); };
  camRec.start(100);
});

// ---------- sound only ----------
let playA = null, head = -1, recA = null;
const wv = $("#ssWave"), wx = wv.getContext("2d");
function setupSound() { const s = $("#ssStartA"); s.max = Math.max(0, buf.duration - 0.2).toFixed(2); if (+s.value > +s.max) s.value = 0; $("#ssLenA").max = Math.min(AMAX * 1.5, buf.duration).toFixed(1); if (!$("#ssLenA").dataset.set) $("#ssLenA").value = Math.min(AMAX, buf.duration).toFixed(1); soundLabels(); requestAnimationFrame(drawWave); }
const rateA = () => (FX[$("#ssFx").value] || FX.none).r;
function soundLabels() { const r = rateA(); $("#ssStartAL").textContent = fmt(+$("#ssStartA").value); $("#ssLenAL").textContent = fmt(+$("#ssLenA").value) + (r !== 1 ? ` → ${fmt(Math.min(AMAX, +$("#ssLenA").value / r))} with the effect` : ""); }
function drawWave() {
  if (!buf) return; const W = wv.width = Math.max(300, Math.round(wv.clientWidth * devicePixelRatio)), H = wv.height = Math.round(90 * devicePixelRatio), d = buf.getChannelData(0), step = Math.max(1, Math.floor(d.length / W));
  const a = +$("#ssStartA").value / buf.duration, b = Math.min(1, (+$("#ssStartA").value + +$("#ssLenA").value) / buf.duration);
  let peak = 0; for (let i = 0; i < d.length; i += 64) peak = Math.max(peak, Math.abs(d[i])); const sc = peak > 0 ? 0.92 / peak : 1;
  wx.clearRect(0, 0, W, H); wx.fillStyle = "rgba(37,211,102,.18)"; wx.fillRect(a * W, 0, (b - a) * W, H);
  for (let x = 0; x < W; x += 2) { let m = 0; for (let i = x * step, e = Math.min(d.length, i + step * 2); i < e; i += 4) { const y = Math.abs(d[i]); if (y > m) m = y; }
    const h = Math.max(2, m * sc * H * 0.9); wx.fillStyle = x >= a * W && x <= b * W ? "#128C4A" : "rgba(128,128,128,.4)"; wx.fillRect(x, (H - h) / 2, 1.5, h); }
  if (head >= 0) { wx.fillStyle = "#FF5C8A"; wx.fillRect(head * W, 0, 2 * devicePixelRatio, H); }
}
["#ssStartA", "#ssLenA", "#ssFx"].forEach(s => $(s).addEventListener("input", () => { if (s === "#ssLenA") $("#ssLenA").dataset.set = 1; soundLabels(); drawWave(); }));
addEventListener("resize", () => mode === "sound" && buf && drawWave());
wv.addEventListener("click", e => { if (!buf) return; const r = wv.getBoundingClientRect(); $("#ssStartA").value = Math.max(0, Math.min(+$("#ssStartA").max, (e.clientX - r.left) / r.width * buf.duration - 0.1)).toFixed(2); soundLabels(); drawWave(); });
const renderA = () => renderAudio(buf, +$("#ssStartA").value, +$("#ssLenA").value, $("#ssFx").value, $("#ssBoost").checked, AMAX);
$("#ssPlayA").addEventListener("click", async () => {
  if (playA) { const p = playA; playA = null; try { p.stop(); } catch (e) {} return; } const out = await renderA(); if (!out) return; const c = ac(); if (c.state === "suspended") await c.resume();
  const s = c.createBufferSource(); s.buffer = out; s.connect(c.destination); playA = s; const st0 = c.currentTime, a = +$("#ssStartA").value, r = rateA(); $("#ssPlayA").textContent = "■ Stop"; s.start();
  s.onended = () => { if (playA === s) playA = null; };
  const tick = () => { if (playA !== s) { head = -1; drawWave(); $("#ssPlayA").textContent = "▶ Play"; return; } head = (a + (c.currentTime - st0) * r) / buf.duration; drawWave(); requestAnimationFrame(tick); }; tick();
});
const wav = ab => { const ch = ab.numberOfChannels, n = ab.length, bytes = 44 + n * ch * 2, dv = new DataView(new ArrayBuffer(bytes)); let p = 0;
  const w = s => { for (const c of s) dv.setUint8(p++, c.charCodeAt(0)); }, u32 = x => { dv.setUint32(p, x, true); p += 4; }, u16 = x => { dv.setUint16(p, x, true); p += 2; };
  w("RIFF"); u32(bytes - 8); w("WAVE"); w("fmt "); u32(16); u16(1); u16(ch); u32(ab.sampleRate); u32(ab.sampleRate * ch * 2); u16(ch * 2); u16(16); w("data"); u32(n * ch * 2);
  const cs = [...Array(ch)].map((_, k) => ab.getChannelData(k)); for (let i = 0; i < n; i++) for (let k = 0; k < ch; k++) { const x = Math.max(-1, Math.min(1, cs[k][i])); dv.setInt16(p, x < 0 ? x * 0x8000 : x * 0x7fff, true); p += 2; }
  return new Blob([dv], {type: "audio/wav"}); };
const i16 = d => { const o = new Int16Array(d.length); for (let i = 0; i < d.length; i++) { const x = Math.max(-1, Math.min(1, d[i])); o[i] = x < 0 ? x * 0x8000 : x * 0x7fff; } return o; };
const mp3 = ab => { const ch = ab.numberOfChannels, enc = new lamejs.Mp3Encoder(ch, ab.sampleRate, 128), Lc = i16(ab.getChannelData(0)), R = ch > 1 ? i16(ab.getChannelData(1)) : null, parts = [];
  for (let i = 0; i < Lc.length; i += 1152) { const a = Lc.subarray(i, i + 1152), m = ch > 1 ? enc.encodeBuffer(a, R.subarray(i, i + 1152)) : enc.encodeBuffer(a); if (m.length) parts.push(new Uint8Array(m)); }
  const e = enc.flush(); if (e.length) parts.push(new Uint8Array(e)); return new Blob(parts, {type: "audio/mpeg"}); };
const saveA = kind => FT.busy($(kind === "mp3" ? "#ssMp3" : "#ssWav"), async () => {
  if (!buf) return; const out = await renderA(); if (!out) return; const blob = kind === "mp3" ? mp3(out) : wav(out), name = `sticker-sound-${FT.base(file.name).slice(0, 30)}.${kind}`;
  FT.download(blob, name); say(`Saved ${name}: ${fmt(out.duration)}, ${FT.size(blob.size)}. Now add it to a sticker in WhatsApp with the steps below.`, "ok"); track("result_downloaded", {kind: "sound", format: kind, fx: $("#ssFx").value}); });
$("#ssMp3").addEventListener("click", () => saveA("mp3"));
$("#ssWav").addEventListener("click", () => saveA("wav"));
$("#ssRec").addEventListener("click", async () => {
  if (recA) return recA.stop();
  if (!navigator.mediaDevices || !window.MediaRecorder) return say("This browser can't record sound. Try Chrome, Edge, Firefox or Safari.", "err");
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true}}); } catch (e) { return say("Microphone blocked. Allow microphone access for this site, then try again.", "err"); }
  const chunks = []; recA = new MediaRecorder(stream); recA.ondataavailable = e => e.data.size && chunks.push(e.data); const t0r = Date.now(), b = $("#ssRec"); b.innerHTML = "<span>Stop</span>"; b.classList.add("on");
  const tm = setInterval(() => { const s = (Date.now() - t0r) / 1000; say(`Recording… ${s.toFixed(1)} of ${AMAX} s`); if (s >= AMAX && recA) recA.stop(); }, 100);
  recA.onstop = async () => { clearInterval(tm); stream.getTracks().forEach(t => t.stop()); b.innerHTML = "<span>Record</span>"; b.classList.remove("on"); const type = (recA.mimeType || "audio/webm").split(";")[0].replace("video/", "audio/"); recA = null;
    await openFile(new File([new Blob(chunks, {type})], "my-voice." + (/mp4/.test(type) ? "m4a" : /ogg/.test(type) ? "ogg" : "webm"), {type})); };
  recA.start();
});

const DEMO = [{cap: "SALARY CREDITED 🙏", capStyle: "label", bg: "confetti", pos: "bottom"}, {cap: "YOU'RE ON MUTE", capStyle: "bubble", bg: "sunburst", pos: "top"}, {cap: "OK BOSS", capStyle: "neon", bg: "purple", pos: "bottom"}];
let demoRaf = 0, demoImg = null;
function demos(on) {
  cancelAnimationFrame(demoRaf); if (!on) return; const cs = [...document.querySelectorAll("canvas.demo")]; if (!cs.length) return;
  const go = () => { const t0d = performance.now(); const tick = () => { const t = ((performance.now() - t0d) / 1000) % 3.2, keep = Object.assign({}, S);
      cs.forEach((c, k) => { if (c.width !== SIZE) c.width = c.height = SIZE; Object.assign(S, DEMO[k % DEMO.length], {cut: true, bounce: true}); compose(c.getContext("2d"), demoImg, demoImg, (t + k * 0.35) % 3.2); });
      Object.assign(S, keep); demoRaf = requestAnimationFrame(tick); }; tick(); };
  if (demoImg) return go(); const im = new Image(); im.onload = () => { demoImg = mk(SIZE); const x = demoImg.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(im, 96, 120, 320, 320); go(); }; im.src = (U.root || "") + "assets/sticker/robot.png";
}
syncForm(); show(null);
})();
