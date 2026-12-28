/* Shared helpers for the file tools (PDF, images, spreadsheets). Everything runs in the browser. */
window.FT = (() => {
const U = window.MHU;
const size = b => b < 1024 ? b + " B" : b < 1048576 ? (b / 1024).toFixed(b < 10240 ? 1 : 0) + " KB" : (b / 1048576).toFixed(1) + " MB";
const base = n => String(n || "file").replace(/\.[^.]+$/, "");
const download = (blob, name) => {
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000);
};
const zip = async (files, name) => { const z = new JSZip(); files.forEach(f => z.file(f.name, f.blob)); download(await z.generateAsync({type: "blob"}), name); };
// Status line under a tool. kind: "", "ok", "err"
const say = (el, msg, kind = "") => { if (!el) return; el.textContent = msg || ""; el.dataset.kind = kind; };
const busy = async (btn, fn) => { const t = btn.textContent; btn.disabled = true; btn.textContent = "Working…"; try { return await fn(); } finally { btn.disabled = false; btn.textContent = t; } };

// Multi-file drop zone: <label class="drop"><input type="file"></label>
const drop = (input, onFiles) => {
  const zone = input.closest(".drop");
  input.addEventListener("change", () => { const f = [...input.files]; input.value = ""; if (f.length) onFiles(f); });
  ["dragenter", "dragover"].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.add("over"); }));
  ["dragleave", "drop"].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.remove("over"); }));
  zone.addEventListener("drop", e => { const f = [...e.dataTransfer.files]; if (f.length) onFiles(f); });
};
const isPdf = f => f.type === "application/pdf" || /\.pdf$/i.test(f.name);
const isImg = f => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i.test(f.name);
const isHeic = f => /heic|heif/i.test(f.type) || /\.(heic|heif)$/i.test(f.name);

// ---------- PDF ----------
const pdfjs = () => { const lib = window.pdfjsLib; lib.GlobalWorkerOptions.workerSrc = U.root + U.mh.pdfWorker; return lib; };
const openPdf = async buf => { try { return await pdfjs().getDocument({data: new Uint8Array(buf.slice(0)), isEvalSupported: false}).promise; }
  catch (e) { if (e && e.name === "PasswordException") throw new Error("This PDF has a password. Open it, save a copy without the password, then try again."); throw new Error("This file couldn't be read as a PDF."); } };
const loadPdf = async buf => {
  let doc; try { doc = await PDFLib.PDFDocument.load(buf, {ignoreEncryption: true}); } catch (e) { throw new Error("This file couldn't be read as a PDF."); }
  if (doc.isEncrypted) throw new Error("This PDF has a password or is locked against editing. Save a copy without the password, then try again.");
  return doc;
};
const renderPage = async (page, scale) => {
  const vp = page.getViewport({scale}), c = document.createElement("canvas");
  c.width = Math.max(1, Math.floor(vp.width)); c.height = Math.max(1, Math.floor(vp.height));
  const ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
  await page.render({canvasContext: ctx, viewport: vp}).promise; return c;
};
// Page thumbnails as buttons. Returns number of pages.
const thumbs = async (doc, el, width = 130) => {
  el.innerHTML = "";
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i), vp = page.getViewport({scale: 1});
    const c = await renderPage(page, width / vp.width);
    const b = document.createElement("button"); b.type = "button"; b.className = "pg"; b.dataset.i = i; b.setAttribute("aria-pressed", "false");
    b.innerHTML = `<span class="pv"></span><span class="n">${i}</span>`; b.querySelector(".pv").appendChild(c);
    el.appendChild(b);
  }
  return doc.numPages;
};
// "1-3, 5, 8-" -> [[1,3],[5,5],[8,max]]
const ranges = (s, max) => {
  const out = [];
  for (const part of String(s).split(/[,;]+/).map(x => x.trim()).filter(Boolean)) {
    const m = part.match(/^(\d+)?\s*(?:[-–to]+\s*(\d+)?)?$/i); if (!m || (!m[1] && !m[2])) throw new Error(`"${part}" isn't a page or a range like 2-5.`);
    const a = m[1] ? +m[1] : 1, b = /[-–]|to/i.test(part) ? (m[2] ? +m[2] : max) : a;
    if (a < 1 || b > max || a > b) throw new Error(`Pages ${part} don't exist. This PDF has ${max} page${max > 1 ? "s" : ""}.`);
    out.push([a, b]);
  }
  if (!out.length) throw new Error("Type the pages you want, like 1-3, 5.");
  return out;
};
const pdfBlob = async doc => new Blob([await doc.save()], {type: "application/pdf"});

// ---------- images ----------
const loadImage = async file => {
  if (isHeic(file)) throw new Error(`${file.name} is a HEIC photo from an iPhone. On the iPhone, set Camera > Formats to "Most Compatible", or share it as JPG first.`);
  try { return await createImageBitmap(file, {imageOrientation: "from-image"}); }
  catch (e) {
    return await new Promise((res, rej) => { const img = new Image(), u = URL.createObjectURL(file);
      img.onload = () => { res(img); URL.revokeObjectURL(u); }; img.onerror = () => rej(new Error(`${file.name} couldn't be opened as an image.`)); img.src = u; });
  }
};
const W = i => i.naturalWidth || i.width, H = i => i.naturalHeight || i.height;
const canvasOf = (img, w, h, bg) => {
  const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  const ctx = c.getContext("2d"); if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height); }
  ctx.imageSmoothingQuality = "high"; ctx.drawImage(img, 0, 0, c.width, c.height); return c;
};
const toBlob = (c, type = "image/jpeg", q = 0.92) => new Promise(r => c.toBlob(r, type, q));
// Smallest change that gets under maxBytes: lower quality first, then shrink the pixels.
const fitSize = async (c, type, maxBytes, minScale = 0.2) => {
  if (type === "image/png") {
    let cur = c, b = await toBlob(cur, type), s = 1;
    while (b.size > maxBytes && s > minScale) { s *= 0.85; cur = canvasOf(c, c.width * s, c.height * s); b = await toBlob(cur, type); }
    return {blob: b, q: 1, scale: s, w: cur.width, h: cur.height};
  }
  let s = 1, cur = c;
  for (;;) {
    let lo = 0.3, hi = 0.95, best = null;
    const top = await toBlob(cur, type, hi); if (top.size <= maxBytes) return {blob: top, q: hi, scale: s, w: cur.width, h: cur.height};
    for (let k = 0; k < 7; k++) { const q = (lo + hi) / 2, b = await toBlob(cur, type, q); if (b.size <= maxBytes) { best = {blob: b, q}; lo = q; } else hi = q; }
    if (best) return {...best, scale: s, w: cur.width, h: cur.height};
    if (s <= minScale) { const b = await toBlob(cur, type, 0.3); return {blob: b, q: 0.3, scale: s, w: cur.width, h: cur.height}; }
    s *= 0.85; cur = canvasOf(c, c.width * s, c.height * s, type === "image/jpeg" ? "#fff" : null);
  }
};
const EXT = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"};

// Drag-and-zoom cropper. Returns {set(img), out(w, h, bg) -> canvas}
const cropper = (wrap, {aspect = 1, circle = false, minZoom = 1, bg = "#ffffff", guide = ""} = {}) => {
  wrap.innerHTML = `<div class="crop" style="aspect-ratio:${aspect}"><canvas aria-label="Drag to move the photo"></canvas>${circle ? '<i class="ring"></i>' : ""}${guide}</div>
    <label class="f">Zoom<input type="range" min="${minZoom}" max="4" step="0.01" value="1"></label>`;
  const cv = wrap.querySelector("canvas"), zoom = wrap.querySelector("input"), ctx = cv.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1);
  let img = null, s = 1, ox = 0, oy = 0, fit = 1, fill = bg;
  const dims = () => [W(img) * fit * s, H(img) * fit * s];
  const clamp = () => { const [iw, ih] = dims();
    ox = iw >= cv.width ? Math.min(0, Math.max(cv.width - iw, ox)) : Math.max(0, Math.min(cv.width - iw, ox));
    oy = ih >= cv.height ? Math.min(0, Math.max(cv.height - ih, oy)) : Math.max(0, Math.min(cv.height - ih, oy)); };
  const draw = () => { if (!img) return; clamp(); const [iw, ih] = dims(); ctx.fillStyle = fill; ctx.fillRect(0, 0, cv.width, cv.height); ctx.drawImage(img, ox, oy, iw, ih); };
  const sizeCanvas = () => { const w = cv.parentElement.clientWidth || 300; cv.width = Math.round(w * dpr); cv.height = Math.round(w / aspect * dpr); };
  const set = i => { img = i; sizeCanvas(); fit = Math.max(cv.width / W(img), cv.height / H(img)); s = 1; zoom.value = 1; const [iw, ih] = dims(); ox = (cv.width - iw) / 2; oy = (cv.height - ih) / 2; draw(); };
  zoom.addEventListener("input", () => { if (!img) return; const cx = cv.width / 2, cy = cv.height / 2, px = (cx - ox) / (fit * s), py = (cy - oy) / (fit * s);
    s = +zoom.value; ox = cx - px * fit * s; oy = cy - py * fit * s; draw(); });
  let drag = null;
  cv.addEventListener("pointerdown", e => { drag = {x: e.clientX, y: e.clientY}; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", e => { if (!drag) return; ox += (e.clientX - drag.x) * dpr; oy += (e.clientY - drag.y) * dpr; drag = {x: e.clientX, y: e.clientY}; draw(); });
  cv.addEventListener("pointerup", () => drag = null); cv.addEventListener("pointercancel", () => drag = null);
  cv.addEventListener("wheel", e => { if (!img) return; e.preventDefault(); zoom.value = Math.min(4, Math.max(minZoom, s * (e.deltaY < 0 ? 1.06 : 0.94))); zoom.dispatchEvent(new Event("input")); }, {passive: false});
  addEventListener("resize", () => { if (!img) return; const k = (cv.parentElement.clientWidth * dpr) / cv.width; if (Math.abs(k - 1) < 0.01) return; sizeCanvas(); fit *= k; ox *= k; oy *= k; draw(); });
  const out = (w, h, background) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const k = w / cv.width, x = c.getContext("2d"), [iw, ih] = dims();
    x.fillStyle = background || fill; x.fillRect(0, 0, w, h); x.imageSmoothingQuality = "high"; x.drawImage(img, ox * k, oy * k, iw * k, ih * k); return c; };
  return {set, out, setBg: c => { fill = c; draw(); }, ready: () => !!img, redraw: draw};
};

// ---------- spreadsheets ----------
const readSheet = async file => {
  const isCsv = /\.(csv|tsv|txt)$/i.test(file.name) || /csv|text\/plain/.test(file.type);
  const wb = isCsv ? XLSX.read(await file.text(), {type: "string", raw: true, cellDates: false}) : XLSX.read(await file.arrayBuffer(), {type: "array", cellDates: true});
  if (!wb.SheetNames.length) throw new Error("That file has no sheets in it.");
  return {wb, isCsv};
};
const rowsOf = (wb, name) => XLSX.utils.sheet_to_json(wb.Sheets[name || wb.SheetNames[0]], {header: 1, raw: false, defval: "", blankrows: false});
const preview = (rows, el, n = 8) => {
  const w = Math.min(12, Math.max(0, ...rows.slice(0, n + 1).map(r => r.length)));
  el.innerHTML = rows.length ? `<div class="tbl"><table>${rows.slice(0, n + 1).map((r, i) => `<tr>${Array.from({length: w}, (_, j) => `<${i ? "td" : "th"}>${U.esc(String(r[j] ?? "")).slice(0, 60)}</${i ? "td" : "th"}>`).join("")}</tr>`).join("")}</table></div><p class="note">${rows.length.toLocaleString()} rows${rows.length > n + 1 ? `, showing the first ${n + 1}` : ""}.</p>` : "";
};
const csvBlob = rows => new Blob(["﻿" + XLSX.utils.sheet_to_csv(XLSX.utils.aoa_to_sheet(rows))], {type: "text/csv;charset=utf-8"});
const xlsxBlob = (rows, sheet = "Sheet1") => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), sheet.slice(0, 31)); return new Blob([XLSX.write(wb, {bookType: "xlsx", type: "array"})], {type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}); };

// ---------- file list UI ----------
const listHtml = (files, opts = {}) => files.map((f, i) => `<li class="fl"><span class="nm">${U.esc(f.name)}</span><small>${opts.meta ? opts.meta(f, i) : size(f.size)}</small>
  <span class="ctl">${opts.move ? `<button type="button" class="pill" data-up="${i}" aria-label="Move up"${i ? "" : " disabled"}>↑</button><button type="button" class="pill" data-down="${i}" aria-label="Move down"${i < files.length - 1 ? "" : " disabled"}>↓</button>` : ""}<button type="button" class="pill" data-rm="${i}" aria-label="Remove ${U.esc(f.name)}">×</button></span></li>`).join("");
const listCtl = (el, files, rerender) => el.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.rm !== undefined) files.splice(+d.rm, 1);
  else if (d.up !== undefined) { const i = +d.up; [files[i - 1], files[i]] = [files[i], files[i - 1]]; }
  else if (d.down !== undefined) { const i = +d.down; [files[i + 1], files[i]] = [files[i], files[i + 1]]; }
  else return;
  rerender();
});

return {size, base, download, zip, say, busy, drop, isPdf, isImg, isHeic, openPdf, loadPdf, renderPage, thumbs, ranges, pdfBlob,
        loadImage, W, H, canvasOf, toBlob, fitSize, EXT, cropper, readSheet, rowsOf, preview, csvBlob, xlsxBlob, listHtml, listCtl};
})();
