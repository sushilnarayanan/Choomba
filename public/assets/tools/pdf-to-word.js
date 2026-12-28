/* PDF to Word: rebuild a PDF's text, tables and pictures as an editable .docx. Runs in the browser. */
(() => {
const $ = s => document.querySelector(s), U = window.MHU, out = $("#pwOut"), list = $("#pwList");
const MAX_PAGES = 300, TW = pt => Math.round(pt * 20), EMU = pt => Math.round(pt * 12700);
const x = s => String(s).replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const BULLET = /^\s*[•◦▪▫‣●○■□◆➢➤✓✔·\uF0B7\uF0A7\uF0D8]\s*|^\s*[–—*-]\s+/;
const NUMBERED = /^\s*(\d{1,3}|[a-zA-Z]|[ivxIVX]{1,5})[.)]\s+/;
const CJK = /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/;
const mode = (a, f, w = () => 1) => { const m = new Map(); a.forEach(v => m.set(f(v), (m.get(f(v)) || 0) + w(v))); return [...m].sort((p, q) => q[1] - p[1])[0]?.[0]; };

// ---------- read one page ----------
const fontInfo = (page, id, style) => {
  let name = ""; try { name = page.commonObjs.get(id).name || ""; } catch (e) {}
  const n = name.replace(/^[A-Z]{6}\+/, ""), fam = style?.fontFamily || "";
  const known = [[/calibri/i, "Calibri"], [/cambria/i, "Cambria"], [/georgia/i, "Georgia"], [/verdana/i, "Verdana"], [/garamond/i, "Garamond"], [/times/i, "Times New Roman"], [/courier|consol|mono/i, "Courier New"], [/arial|helvetica|liberation ?sans/i, "Arial"]].find(([re]) => re.test(n));
  return {font: known ? known[1] : /mono/.test(fam) ? "Courier New" : /(^|[^-])serif/.test(fam) ? "Times New Roman" : "Arial",
          bold: /bold|black|heavy|semib|demi/i.test(n), italic: /italic|oblique/i.test(n)};
};

// Where pictures and ruled lines are drawn, in top-left page coordinates.
const graphics = async (page, vp) => {
  const O = pdfjsLib.OPS, M = pdfjsLib.Util.transform, ops = await page.getOperatorList(), images = [], rules = [];
  let ctm = vp.transform.slice(); const stack = [];
  const box = (x0, y0, x1, y1) => {
    const p = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(q => pdfjsLib.Util.applyTransform(q, ctm)), xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return {x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys)};
  };
  ops.fnArray.forEach((fn, i) => {
    const a = ops.argsArray[i];
    if (fn === O.save) stack.push(ctm.slice());
    else if (fn === O.restore) ctm = stack.pop() || ctm;
    else if (fn === O.transform) ctm = M(ctm, a);
    else if (fn === O.paintFormXObjectBegin) { stack.push(ctm.slice()); if (a[0]) ctm = M(ctm, a[0]); }
    else if (fn === O.paintFormXObjectEnd) ctm = stack.pop() || ctm;
    else if (fn === O.paintImageXObject || fn === O.paintInlineImageXObject || fn === O.paintImageXObjectRepeat) images.push(box(0, 0, 1, 1));
    else if (fn === O.constructPath && a[2]) { const [mx0, mx1, my0, my1] = a[2]; if (mx1 >= mx0) rules.push(box(mx0, my0, mx1, my1)); }
  });
  return {images, rules};
};

const readPage = async (doc, n) => {
  const page = await doc.getPage(n), vp = page.getViewport({scale: 1});
  const g = await graphics(page, vp); // also loads the fonts, so their real names are known
  const tc = await page.getTextContent(), fonts = {};
  const items = tc.items.filter(it => it.str && it.str.trim()).map(it => {
    const t = pdfjsLib.Util.transform(vp.transform, it.transform), size = Math.hypot(t[2], t[3]) || 10;
    fonts[it.fontName] ||= fontInfo(page, it.fontName, tc.styles[it.fontName]);
    return {str: it.str, x: t[4], y: t[5], w: it.width, size, rtl: it.dir === "rtl", ...fonts[it.fontName]};
  }).filter(it => it.x > -5 && it.x < vp.width && it.y > 0 && it.y < vp.height + 5);
  return {page, n, width: vp.width, height: vp.height, items, ...g};
};

// ---------- layout ----------
// Group items into visual lines, and split each line into segments wherever there's a wide gap.
const toLines = items => {
  const rows = [];
  for (const it of [...items].sort((a, b) => a.y - b.y || a.x - b.x)) {
    const r = rows[rows.length - 1];
    if (r && Math.abs(it.y - r.y) <= Math.max(2, Math.min(r.size, it.size) * 0.45)) { r.items.push(it); r.size = Math.max(r.size, it.size); }
    else rows.push({y: it.y, size: it.size, items: [it]});
  }
  return rows.map(r => {
    r.items.sort((a, b) => a.x - b.x);
    const segs = []; let prev = null;
    for (const it of r.items) {
      const gap = prev ? it.x - (prev.x + prev.w) : 0, last = segs[segs.length - 1];
      if (!last || gap > Math.max(9, it.size * 1.4)) segs.push({x0: it.x, x1: it.x + it.w, runs: [{...it, text: it.str}]});
      else {
        const run = last.runs[last.runs.length - 1], space = gap > it.size * 0.17 && !/\s$/.test(run.text) && !/^\s/.test(it.str) ? " " : "";
        if (run.bold === it.bold && run.italic === it.italic && run.font === it.font && Math.abs(run.size - it.size) < 0.6) run.text += space + it.str;
        else { run.text += space; last.runs.push({...it, text: it.str}); }
        last.x1 = Math.max(last.x1, it.x + it.w);
      }
      prev = it;
    }
    // A bullet sitting a tab's width before its text is one piece, not two table cells.
    if (segs.length > 1 && !segs[0].runs.map(r => r.text).join("").replace(BULLET, "").trim()) {
      const [b, t] = segs; b.runs[b.runs.length - 1].text += " "; segs.splice(0, 2, {x0: b.x0, x1: t.x1, runs: [...b.runs, ...t.runs]});
    }
    return {y: r.y, size: r.size, segs, x0: segs[0].x0, x1: Math.max(...segs.map(s => s.x1))};
  });
};
const textOf = seg => seg.runs.map(r => r.text).join("");

// Two-column pages: find an empty vertical strip with real prose on both sides, then read left before right.
const readingOrder = p => {
  const lines = toLines(p.items);
  let best = null;
  for (let g = p.width * 0.28; g <= p.width * 0.72; g += 3) {
    const crossing = p.items.filter(it => it.x < g - 3 && it.x + it.w > g + 3).length;
    const left = p.items.filter(it => it.x + it.w <= g), right = p.items.filter(it => it.x >= g);
    if (crossing > p.items.length * 0.06 || left.length < 8 || right.length < 8) continue;
    const L = toLines(left), R = toLines(right), span = a => Math.max(...a.map(l => l.x1)) - Math.min(...a.map(l => l.x0));
    const prose = a => { const w = span(a); return a.filter(l => l.x1 - l.x0 > w * 0.6).length / a.length; };
    if (L.length < 8 || R.length < 8 || prose(L) < 0.4 || prose(R) < 0.4) continue;
    if (!best || crossing < best.crossing) best = {g, crossing};
  }
  if (!best) return [{lines, left: null}];
  const g = best.g, flows = []; let L = [], R = [], full = [];
  const flushCols = () => { if (L.length) flows.push({lines: toLines(L)}); if (R.length) flows.push({lines: toLines(R)}); L = []; R = []; };
  const flushFull = () => { if (full.length) flows.push({lines: toLines(full)}); full = []; };
  for (const line of lines) {
    const items = line.segs.flatMap(s => s.runs), spans = p.items.filter(it => Math.abs(it.y - line.y) <= Math.max(2, line.size * 0.45));
    if (spans.some(it => it.x < g - 3 && it.x + it.w > g + 3)) { flushCols(); full.push(...spans); }
    else if (items.length) { flushFull(); spans.forEach(it => (it.x >= g - 3 ? R : L).push(it)); }
  }
  flushCols(); flushFull();
  return flows;
};

// Consecutive lines whose segments fall into the same columns become a table.
const findTable = (lines, i, right) => {
  if (lines[i].segs.length < 2) return null;
  let cols = [], end = i;
  for (let j = i; j < lines.length; j++) {
    const l = lines[j]; if (l.segs.length < 2 || (j > i && l.y - lines[j - 1].y > l.size * 3.2)) break;
    const next = cols.map(c => ({...c}));
    let ok = true;
    for (const s of l.segs) {
      const hit = next.filter(c => s.x0 < c.x1 + 4 && s.x1 > c.x0 - 4);
      if (hit.length > 1) { ok = false; break; }
      if (hit.length) { hit[0].x0 = Math.min(hit[0].x0, s.x0); hit[0].x1 = Math.max(hit[0].x1, s.x1); }
      else next.push({x0: s.x0, x1: s.x1});
    }
    if (!ok || (j > i && next.length > cols.length + 1)) break;
    cols = next.sort((a, b) => a.x0 - b.x0); end = j + 1;
  }
  const rows = lines.slice(i, end);
  if (cols.length < 2 || rows.length < 2) return null;
  // Two columns with a ragged, right-aligned second column is a "title ... date" layout, not a table.
  if (cols.length === 2) {
    const starts = rows.map(l => l.segs[l.segs.length - 1].x0), aligned = starts.filter(v => Math.abs(v - cols[1].x0) < 4).length;
    if (rows.length < 3 || aligned < rows.length * 0.8) return null;
  }
  return {cols, rows, end};
};

// ---------- Word XML ----------
const run = (r, text) => {
  const sz = Math.max(2, Math.round(r.size * 2)), rtl = r.rtl ? "<w:rtl/>" : "";
  return `<w:r><w:rPr><w:rFonts w:ascii="${r.font}" w:hAnsi="${r.font}" w:cs="${r.font}"/>${r.bold ? "<w:b/><w:bCs/>" : ""}${r.italic ? "<w:i/><w:iCs/>" : ""}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/>${rtl}</w:rPr><w:t xml:space="preserve">${x(text)}</w:t></w:r>`;
};
const para = (p, inner) => `<w:p><w:pPr>${p.style ? `<w:pStyle w:val="${p.style}"/>` : ""}${p.bullet ? '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>' : ""}` +
  `${p.tabs?.length ? `<w:tabs>${p.tabs.map(t => `<w:tab w:val="${t.type}" w:pos="${TW(Math.max(0, t.pos))}"/>`).join("")}</w:tabs>` : ""}${p.rtl ? "<w:bidi/>" : ""}` +
  `<w:spacing w:before="${TW(p.before || 0)}" w:after="0"/>${p.ind ? `<w:ind w:left="${TW(p.ind)}"${p.hang ? ` w:hanging="${TW(p.hang)}"` : ""}/>` : ""}` +
  `${p.align ? `<w:jc w:val="${p.align}"/>` : ""}</w:pPr>${inner}</w:p>`;

const tableXml = (t, box, bordered) => {
  const edges = [box.left, ...t.cols.slice(1).map(c => c.x0 - 4), Math.max(box.right, t.cols[t.cols.length - 1].x1)];
  const widths = t.cols.map((c, i) => Math.max(18, edges[i + 1] - edges[i]));
  const b = bordered ? "single" : "nil";
  const borders = ["top", "left", "bottom", "right", "insideH", "insideV"].map(s => `<w:${s} w:val="${b}" w:sz="4" w:color="808080"/>`).join("");
  const rows = t.rows.map(l => `<w:tr>${t.cols.map((c, i) => {
    const segs = l.segs.filter(s => s.x0 < c.x1 + 4 && s.x1 > c.x0 - 4);
    return `<w:tc><w:tcPr><w:tcW w:w="${TW(widths[i])}" w:type="dxa"/></w:tcPr>${para({}, segs.map(s => s.runs.map(r => run(r, r.text)).join("")).join(""))}</w:tc>`;
  }).join("")}</w:tr>`).join("");
  return `<w:tbl><w:tblPr><w:tblW w:w="${TW(widths.reduce((a, b) => a + b, 0))}" w:type="dxa"/><w:tblBorders>${borders}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="60" w:type="dxa"/><w:right w:w="60" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${widths.map(w => `<w:gridCol w:w="${TW(w)}"/>`).join("")}</w:tblGrid>${rows}</w:tbl>`;
};

const pictureXml = (id, w, h, before = 0) => para({before}, `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${EMU(w)}" cy="${EMU(h)}"/><wp:docPr id="${id}" name="Picture ${id}"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${id}" name="image${id}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="img${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${EMU(w)}" cy="${EMU(h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`);

// Turn a run of lines into paragraphs and tables. Returns [{y, xml}].
const blocks = (flow, p, box, body) => {
  const lines = flow.lines, res = [];
  if (!lines.length) return res;
  const fx0 = Math.min(...lines.map(l => l.x0)), fx1 = Math.max(...lines.map(l => l.x1));
  const isColumn = fx1 - fx0 < (box.right - box.left) * 0.62 && lines.length > 6;
  const L = isColumn ? fx0 : box.left, R = isColumn ? fx1 : box.right;
  const single = lines.filter(l => l.segs.length === 1), wrapAt = single.length ? Math.max(...single.map(l => l.x1)) : R;
  let prevBottom = null, i = 0;
  const gapBefore = l => prevBottom === null ? 0 : Math.min(48, Math.max(0, l.y - l.size - prevBottom - l.size * 0.2));
  while (i < lines.length) {
    const t = findTable(lines, i, R);
    if (t) {
      const top = t.rows[0].y - t.rows[0].size, bot = t.rows[t.rows.length - 1].y;
      const bordered = p.rules.filter(r => r.y1 > top - 8 && r.y0 < bot + 8 && r.x1 > t.cols[0].x0 && r.x0 < t.cols[t.cols.length - 1].x1 && (r.y1 - r.y0 < 40 || r.x1 - r.x0 < 4)).length >= 3;
      res.push({y: top, xml: tableXml(t, {left: L, right: R}, bordered) + para({}, "")});
      prevBottom = bot; i = t.end; continue;
    }
    const first = lines[i], group = [first];
    const size = mode(first.segs.flatMap(s => s.runs), r => Math.round(r.size * 2) / 2, r => r.text.length);
    const bulletM = textOf(first.segs[0]).match(BULLET), numM = !bulletM && textOf(first.segs[0]).match(NUMBERED);
    const allBold = l => l.segs.every(s => s.runs.every(r => r.bold || !r.text.trim()));
    let j = i + 1;
    while (j < lines.length) {
      const a = lines[j - 1], b = lines[j];
      if (a.segs.length > 1 || b.segs.length > 1) break;
      if (Math.abs(a.size - b.size) > 0.8 || b.y - a.y > a.size * 1.75 || BULLET.test(textOf(b.segs[0])) || NUMBERED.test(textOf(b.segs[0]))) break;
      if (allBold(a) !== allBold(b)) break;
      const t = textOf(b.segs[0]), firstWord = (b.x1 - b.x0) / t.length * (t.split(/\s/)[0].length + 1);
      const centred = Math.abs((a.x0 + a.x1) / 2 - (b.x0 + b.x1) / 2) < 3 && Math.abs(a.x0 - b.x0) > 4;
      if (!centred && a.x1 + firstWord < wrapAt - 2) break; // the previous line stopped early: it ended the paragraph
      if (!centred && !bulletM && !numM && b.x0 - group[group.length - 1].x0 > size * 1.2) break;
      group.push(b); j++;
    }
    const last = group[group.length - 1];
    let skip = bulletM ? bulletM[0].length : 0;
    const attrs = {before: gapBefore(first), rtl: first.segs[0].runs[0].rtl};
    let segs = first.segs;
    const pageMid = (L + R) / 2;
    if (segs.length === 1 && group.every(l => Math.abs((l.x0 + l.x1) / 2 - pageMid) < 5 && l.x0 - L > 12)) attrs.align = "center";
    else if (segs.length === 1 && group.every(l => Math.abs(l.x1 - R) < 4 && l.x0 - L > (R - L) * 0.4)) attrs.align = "right";
    else {
      if (group.length > 2 && group.slice(0, -1).every(l => Math.abs(l.x1 - R) < 3)) attrs.align = "both";
      if (bulletM) { attrs.bullet = true; attrs.ind = Math.max(18, first.x0 - L + 18); attrs.hang = 18; }
      else if (numM) { const hang = group[1] ? Math.max(0, group[1].x0 - first.x0) : 18; attrs.hang = hang; attrs.ind = Math.max(0, first.x0 - L) + hang; }
      else attrs.ind = Math.max(0, (group[1] || first).x0 - L) > 3 ? (group[1] || first).x0 - L : 0;
    }
    const chars = group.reduce((n, l) => n + l.segs.reduce((m, s) => m + textOf(s).length, 0), 0);
    if (!bulletM && chars < 140 && size >= body * 1.18) attrs.style = size >= body * 1.6 ? "Heading1" : size >= body * 1.24 ? "Heading2" : "Heading3";
    let inner = "";
    const strip = (k, r) => { if (k || !skip) return r.text; const cut = Math.min(skip, r.text.length); skip -= cut; const t = r.text.slice(cut); return skip ? t : t.replace(/^\s+/, ""); };
    if (segs.length > 1) { // one line with wide gaps: keep positions with tab stops
      attrs.align = undefined;
      attrs.tabs = segs.slice(1).map(s => Math.abs(s.x1 - R) < 5 ? {type: "right", pos: R - L} : {type: "left", pos: s.x0 - L});
      inner = segs.map((s, k) => (k ? "<w:r><w:tab/></w:r>" : "") + s.runs.map(r => run(r, strip(k, r))).join("")).join("");
    } else {
      group.forEach((l, k) => {
        const runs = l.segs.flatMap(s => s.runs);
        runs.forEach((r, m) => {
          let text = r.text;
          if (k === 0 && bulletM) { const cut = Math.min(skip, text.length); skip -= cut; text = text.slice(cut); if (cut && !skip) text = text.replace(/^\s+/, ""); }
          if (numM && k === 0 && m === 0) { const n = text.match(NUMBERED); if (n) { inner += run(r, n[0].trim()) + "<w:r><w:tab/></w:r>"; text = text.slice(n[0].length); } }
          if (m === runs.length - 1 && k < group.length - 1 && !/-$/.test(text) && !CJK.test(text.slice(-1))) text = text.replace(/\s*$/, " ");
          if (text) inner += run(r, text);
        });
      });
    }
    res.push({y: first.y - first.size, xml: para(attrs, inner)});
    prevBottom = last.y; i = j;
  }
  return res;
};

// Crop areas of a rendered page to PNG.
const crop = async (canvas, s, b) => {
  const c = document.createElement("canvas"); c.width = Math.max(1, Math.round((b.x1 - b.x0) * s)); c.height = Math.max(1, Math.round((b.y1 - b.y0) * s));
  c.getContext("2d").drawImage(canvas, b.x0 * s, b.y0 * s, c.width, c.height, 0, 0, c.width, c.height);
  return c;
};

const convert = async (file, progress) => {
  let doc;
  doc = await FT.openPdf(await file.arrayBuffer());
  if (doc.numPages > MAX_PAGES) throw new Error(`That PDF has ${doc.numPages} pages. The limit is ${MAX_PAGES}: split it first.`);
  const pages = [];
  for (let n = 1; n <= doc.numPages; n++) { progress(`Reading page ${n} of ${doc.numPages}…`); pages.push(await readPage(doc, n)); }
  const all = pages.flatMap(p => p.items);
  const body = mode(all, i => Math.round(i.size * 2) / 2, i => i.str.length) || 11;
  const media = [], sections = []; let scans = 0, picId = 0;
  const addPicture = async (canvas, type) => { const id = ++picId, ext = type === "image/png" ? "png" : "jpg"; media.push({id, ext, blob: await FT.toBlob(canvas, type, 0.9)}); return id; };

  for (const p of pages) {
    progress(`Building page ${p.n} of ${pages.length}…`);
    const chars = p.items.reduce((n, i) => n + i.str.trim().length, 0);
    const junk = p.items.reduce((n, i) => n + (i.str.match(/[\uE000-\uF8FF\uFFFD\u0000-\u0008]/g) || []).length, 0);
    const scan = chars < 8 ? p.images.length + p.rules.length > 0 : junk > chars * 0.3;
    let xml = "", margin;
    if (scan) {
      scans++; margin = {top: 18, bottom: 18, left: 18, right: 18};
      const c = await FT.renderPage(p.page, Math.min(2.2, 2400 / Math.max(p.width, p.height)));
      const k = Math.min((p.width - 36) / p.width, (p.height - 48) / p.height);
      xml = pictureXml(await addPicture(c, "image/jpeg"), p.width * k, p.height * k);
    } else {
      const xs = p.items.map(i => i.x), xe = p.items.map(i => i.x + i.w), ys = p.items.map(i => i.y - i.size), ye = p.items.map(i => i.y);
      const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
      const left = clamp(Math.min(...xs, p.width), 18, 90), rightEdge = clamp(Math.max(...xe, 0), p.width - 90, p.width - 18);
      margin = p.items.length ? {left, right: p.width - rightEdge, top: clamp(Math.min(...ys) - 4, 18, 90), bottom: clamp(p.height - Math.max(...ye) - 18, 18, 54)} : {top: 72, bottom: 72, left: 72, right: 72};
      const box = {left: margin.left, right: p.width - margin.right};
      const parts = readingOrder(p).flatMap(f => blocks(f, p, box, body));
      // Pictures: crop them out of the rendered page, skipping tiny ones and backgrounds that sit behind text.
      const pics = p.images.map(b => ({x0: Math.max(0, b.x0), y0: Math.max(0, b.y0), x1: Math.min(p.width, b.x1), y1: Math.min(p.height, b.y1)}))
        .filter(b => b.x1 - b.x0 > 24 && b.y1 - b.y0 > 24 && p.items.filter(i => i.x > b.x0 && i.x < b.x1 && i.y > b.y0 && i.y < b.y1).length < 4).slice(0, 30);
      if (pics.length) {
        const s = Math.min(2, 2400 / Math.max(p.width, p.height)), c = await FT.renderPage(p.page, s);
        for (const b of pics) {
          const k = Math.min(1, (box.right - box.left) / (b.x1 - b.x0)), pic = pictureXml(await addPicture(await crop(c, s, b), "image/png"), (b.x1 - b.x0) * k, (b.y1 - b.y0) * k, 6);
          const at = parts.findIndex(q => q.y > b.y0);
          const k2 = at < 0 ? parts.length : at;
          // The picture now fills the space the next paragraph was skipping over.
          if (parts[k2]) parts[k2].xml = parts[k2].xml.replace(/w:before="\d+"/, 'w:before="120"');
          parts.splice(k2, 0, {y: b.y0, xml: pic});
        }
      }
      xml = parts.map(q => q.xml).join("") || para({}, "");
    }
    const size = [Math.round(p.width), Math.round(p.height)];
    const sect = `<w:sectPr><w:pgSz w:w="${TW(size[0])}" w:h="${TW(size[1])}"${size[0] > size[1] ? ' w:orient="landscape"' : ""}/><w:pgMar w:top="${TW(margin.top)}" w:right="${TW(margin.right)}" w:bottom="${TW(margin.bottom)}" w:left="${TW(margin.left)}" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr>`;
    sections.push({xml, sect});
    p.page.cleanup();
  }
  // Each PDF page is its own Word section, so sizes and page breaks match the original.
  const bodyXml = sections.map((s, i) => i === sections.length - 1 ? s.xml + s.sect : s.xml + `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/>${s.sect}</w:pPr></w:p>`).join("");

  const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main", R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", PK = "http://schemas.openxmlformats.org/package/2006";
  const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const fontName = mode(all, i => i.font, i => i.str.length) || "Arial";
  const heading = (n, s) => `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:outlineLvl w:val="${n - 1}"/></w:pPr><w:rPr><w:b/><w:sz w:val="${Math.round(body * s * 2)}"/></w:rPr></w:style>`;
  const z = new JSZip();
  z.file("[Content_Types].xml", `${head}<Types xmlns="${PK}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpg" ContentType="image/jpeg"/>${["document.main:document", "styles:styles", "numbering:numbering"].map(s => { const [t, f] = s.split(":"); return `<Override PartName="/word/${f}.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.${t}+xml"/>`; }).join("")}</Types>`);
  z.file("_rels/.rels", `${head}<Relationships xmlns="${PK}/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>`);
  z.file("word/_rels/document.xml.rels", `${head}<Relationships xmlns="${PK}/relationships"><Relationship Id="rId1" Type="${R}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${R}/numbering" Target="numbering.xml"/>${media.map(m => `<Relationship Id="img${m.id}" Type="${R}/image" Target="media/image${m.id}.${m.ext}"/>`).join("")}</Relationships>`);
  z.file("word/styles.xml", `${head}<w:styles xmlns:w="${W}"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${fontName}" w:hAnsi="${fontName}" w:cs="${fontName}"/><w:sz w:val="${Math.round(body * 2)}"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>${heading(1, 1.8)}${heading(2, 1.45)}${heading(3, 1.25)}</w:styles>`);
  z.file("word/numbering.xml", `${head}<w:numbering xmlns:w="${W}"><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="360" w:hanging="360"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`);
  z.file("word/document.xml", `${head}<w:document xmlns:w="${W}" xmlns:r="${R}" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>${bodyXml}</w:body></w:document>`);
  media.forEach(m => z.file(`word/media/image${m.id}.${m.ext}`, m.blob));
  const blob = await z.generateAsync({type: "blob", compression: "DEFLATE", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"});
  const pagesN = pages.length; doc.destroy();
  return {blob, pages: pagesN, scans};
};

// ---------- page ----------
let queue = Promise.resolve();
const card = file => {
  const li = document.createElement("li"); li.className = "fl";
  li.innerHTML = `<span class="nm">${U.esc(file.name)}</span><small>Waiting…</small><span class="ctl"></span>`;
  list.appendChild(li); return li;
};
const handle = async (file, li) => {
  const note = li.querySelector("small");
  try {
    const r = await convert(file, m => note.textContent = m), name = FT.base(file.name) + ".docx";
    note.textContent = `${r.pages} page${r.pages > 1 ? "s" : ""}, ${FT.size(r.blob.size)}` +
      (r.scans ? `. ${r.scans === r.pages ? "This is a scan" : r.scans + " scanned or unreadable"}: added as picture${r.scans > 1 ? "s" : ""}, so that text can't be edited.` : "");
    if (r.scans) note.className = "bad";
    const b = document.createElement("button"); b.type = "button"; b.className = "pill o"; b.textContent = "Download Word file";
    b.addEventListener("click", () => FT.download(r.blob, name)); li.querySelector(".ctl").appendChild(b);
    FT.download(r.blob, name);
    FT.say(out, "Done. Your Word file has downloaded.", "ok");
  } catch (e) {
    console.error(e); note.className = "bad"; note.textContent = e.message || "Couldn't convert that file."; FT.say(out, "", "");
  }
};
FT.drop($("#pwFile"), files => {
  const pdfs = files.filter(FT.isPdf);
  if (!pdfs.length) return FT.say(out, "That isn't a PDF. Choose a file ending in .pdf.", "err");
  FT.say(out, "Converting…");
  pdfs.forEach(f => { const li = card(f); queue = queue.then(() => handle(f, li)); });
});
})();
