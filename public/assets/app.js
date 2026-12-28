/* Choomba client script. Pages are fully rendered at build time; this only adds behaviour. */
(() => {
const MH = window.MH || {};
const ROOT = document.documentElement.dataset.root || "";
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const RM = matchMedia("(prefers-reduced-motion: reduce)");
const REG = {global:"Global",remote:"Remote",us:"US",uk:"UK",europe:"Europe",canada:"Canada",australia:"Australia & NZ",apac:"Asia-Pacific","middle-east":"Middle East",latam:"Latin America",africa:"Africa",india:"India"};

// ---- toast ----
const toast = m => { const t = $("#toast"); if (!t) return; t.textContent = m; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 1800); };

// ---- favicon fallback: letter tile when the image can't load ----
document.addEventListener("error", e => { const im = e.target; if (im.tagName === "IMG" && im.dataset.l) im.replaceWith(document.createTextNode(im.dataset.l)); }, true);

// ---- saved tools (this browser only) ----
let saved = new Set();
try { saved = new Set(JSON.parse(localStorage.getItem("mh-saved") || "[]")); } catch (e) {}
const persist = () => { try { localStorage.setItem("mh-saved", JSON.stringify([...saved])); } catch (e) {} $$(".savedCount").forEach(el => el.textContent = saved.size); };
const syncStars = () => $$("[data-save]").forEach(b => { const on = saved.has(b.dataset.save); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", (on ? "Remove from" : "Save to") + " saved tools"); });

// ---- where the visitor is (timezone only; nothing is sent anywhere) ----
let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
const tzRegion = (z => {
  if (/^Asia\/(Kolkata|Calcutta)$/.test(z)) return "india";
  if (/^Europe\/London$/.test(z)) return "uk";
  if (/^Europe\//.test(z)) return "europe";
  if (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Montreal)$/.test(z)) return "canada";
  if (/^America\/(Sao_Paulo|Mexico_City|Bogota|Argentina\/.*|Buenos_Aires|Lima|Santiago|Caracas|Montevideo|Guayaquil|La_Paz|Asuncion|Panama|Costa_Rica|Guatemala)$/.test(z)) return "latam";
  if (/^(America|Pacific\/Honolulu)/.test(z)) return "us";
  if (/^(Australia\/|Pacific\/Auckland)/.test(z)) return "australia";
  if (/^Asia\/(Dubai|Riyadh|Qatar|Bahrain|Kuwait|Muscat)$/.test(z)) return "middle-east";
  if (/^Africa\//.test(z)) return "africa";
  if (/^Asia\/(Singapore|Kuala_Lumpur|Manila|Jakarta|Bangkok|Ho_Chi_Minh|Saigon|Hong_Kong|Tokyo|Seoul|Taipei|Shanghai)$/.test(z)) return "apac";
  return "";
})(tz);

// "Job boards near you" link on job-board pages
const nearLink = $("#nearLink");
if (nearLink && tzRegion && MH.regionPaths && MH.regionPaths[tzRegion]) {
  nearLink.href = ROOT + MH.regionPaths[tzRegion]; nearLink.querySelector("span").textContent = `Job boards in ${MH.regionNames[tzRegion]}`; nearLink.hidden = false;
}

// ---- list filters (pages with a .bar) ----
const bar = $(".bar");
if (bar) {
  const state = {q: "", reg: "", pri: "", ind: "", saved: false};
  const cards = $$(".tool[data-text]");
  const near = $("#near");
  if (near && tzRegion && cards.some(c => c.dataset.region === tzRegion)) {
    near.hidden = false; near.textContent = `Near you: ${REG[tzRegion]}`;
    near.addEventListener("click", () => { state.reg = state.reg === tzRegion ? "" : tzRegion; $("#fReg").value = state.reg; apply(); });
  }
  const apply = () => {
    const q = state.q.trim().toLowerCase();
    let shown = 0;
    for (const c of cards) {
      const r = c.dataset.region;
      const ok = (!q || c.dataset.text.includes(q)) && (!state.reg || r === state.reg || r === "global" || r === "remote") &&
        (!state.pri || c.dataset.pricing === state.pri) && (!state.ind || c.dataset.industry === state.ind) && (!state.saved || saved.has(c.dataset.slug));
      c.hidden = !ok; if (ok) shown++;
    }
    // hide headings whose lists are now empty
    $$(".tools").forEach(list => { const any = [...list.children].some(c => !c.hidden); list.hidden = !any; const h = list.previousElementSibling; if (h && h.classList.contains("sub")) h.hidden = !any; });
    $$(".group,.sect[data-list]").forEach(g => { g.hidden = !g.querySelector(".tool:not([hidden])"); });
    const empty = $("#empty"); if (empty) { empty.hidden = shown > 0; $("#emptyMsg").textContent = state.saved ? "You haven't saved any tools on this page yet. Tap the star on a tool to keep it." : "Try a shorter search, or a different region, industry or price."; }
    $("#fSaved")?.setAttribute("aria-pressed", state.saved);
    if (q) searchLog("list", shown);
    near?.setAttribute("aria-pressed", !!state.reg && state.reg === tzRegion);
    const n = $("#shownCount"); if (n) n.textContent = shown;
  };
  $("#q")?.addEventListener("input", e => { state.q = e.target.value; apply(); });
  $("#fReg")?.addEventListener("change", e => { state.reg = e.target.value; apply(); });
  $("#fPri")?.addEventListener("change", e => { state.pri = e.target.value; apply(); });
  $("#fInd")?.addEventListener("change", e => { state.ind = e.target.value; apply(); });
  $("#fSaved")?.addEventListener("click", () => { state.saved = !state.saved; apply(); });
  $("#clear")?.addEventListener("click", () => { Object.assign(state, {q: "", reg: "", pri: "", ind: "", saved: false}); $("#q").value = ""; ["#fReg", "#fPri", "#fInd"].forEach(s => { const el = $(s); if (el) el.value = ""; }); apply(); });
  document.addEventListener("mh:saved", () => { if (state.saved) apply(); });
}

// ---- star buttons + outbound click beacon ----
document.addEventListener("click", e => {
  const s = e.target.closest("[data-save]");
  if (s) { const k = s.dataset.save, on = !saved.has(k); on ? saved.add(k) : saved.delete(k); persist(); syncStars();
    toast(on ? "Saved. Find it under Saved tools." : "Removed from saved tools."); document.dispatchEvent(new Event("mh:saved")); return; }
  const out = e.target.closest("a[data-slug]");
  if (out && MH.trackUrl) { try { navigator.sendBeacon(MH.trackUrl, JSON.stringify({slug: out.dataset.slug, page: location.pathname, t: Date.now()})); } catch (err) {} }
});

// ---- search index (loaded on first use) ----
let INDEX = null;
const loadIndex = async () => { if (INDEX) return INDEX; try { const r = await fetch(ROOT + "tools.json"); INDEX = await r.json(); } catch (e) { INDEX = {tools: [], pages: []}; } return INDEX; };
const fav = t => { let host = ""; try { host = new URL(t.url).hostname; } catch (e) {}
  return `<span class="fav" style="--c:${t.c || "#fff"};--ic:#000"><img alt="" loading="lazy" src="https://www.google.com/s2/favicons?domain=${esc(host)}&sz=64" data-l="${esc(t.name[0])}"></span>`; };

// ---- search dialog ----
const dlg = $("#dlg"), dq = $("#dq"), dres = $("#dres"); let sel = 0, hits = [];
const drawRes = async () => {
  const ix = await loadIndex(), q = dq.value.trim().toLowerCase();
  const pages = q ? ix.pages.filter(p => p.title.toLowerCase().includes(q)).slice(0, 3) : [];
  const tools = (q ? ix.tools.filter(t => t.text.includes(q)) : ix.tools.filter(t => t.featured).concat(ix.tools)).slice(0, 8 - pages.length);
  hits = [...pages.map(p => ({href: ROOT + p.path, html: `<span class="fav" style="--c:var(--mint)">→</span><span><b>${esc(p.title)}</b><small>${esc(p.kind)}</small></span>`, page: true})),
          ...tools.map(t => ({href: t.link, slug: t.slug, html: `${fav(t)}<span><b>${esc(t.name)}</b><small>${esc(t.cat)}: ${esc(t.desc)}</small></span>`}))];
  sel = Math.min(sel, Math.max(hits.length - 1, 0));
  if (q) searchLog("dialog", hits.length);
  dres.innerHTML = hits.length ? hits.map((h, i) => `<li><a role="option" aria-selected="${i === sel}" href="${esc(h.href)}"${h.page ? "" : ` target="_blank" rel="noopener" data-slug="${esc(h.slug)}"`}>${h.html}</a></li>`).join("")
    : `<li style="padding:14px">Nothing matches “${esc(dq.value)}”. Try resume, salary, remote or a country.</li>`;
};
const openDlg = (q = "") => { if (!dlg || dlg.open) return; dlg.showModal(); dq.value = q; sel = 0; drawRes(); dq.focus(); closeMenu(); };
$$(".openSearch").forEach(b => b.addEventListener("click", () => openDlg()));
dq?.addEventListener("input", () => { sel = 0; drawRes(); });
dq?.addEventListener("keydown", e => {
  if ((e.key === "ArrowDown" || e.key === "ArrowUp") && hits.length) { e.preventDefault(); sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length; drawRes().then(() => dres.querySelector('[aria-selected="true"]')?.scrollIntoView({block: "nearest"})); }
  if (e.key === "Enter" && hits[sel]) { e.preventDefault(); dres.querySelector('[aria-selected="true"]')?.click(); }
  if (e.key === "Escape") { e.preventDefault(); dlg.close(); } });
dlg?.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openDlg(); }
  else if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openDlg(); } });
$("#finder")?.addEventListener("submit", e => { e.preventDefault(); openDlg($("#heroQ").value); });

// ---- mobile menu ----
const side = $("#side"), mb = $("#menuBtn");
function closeMenu() { side?.classList.remove("open"); mb?.setAttribute("aria-expanded", "false"); }
mb?.addEventListener("click", () => { const o = side.classList.toggle("open"); mb.setAttribute("aria-expanded", o); });

// ---- saved page ----
const savedList = $("#savedList");
if (savedList) loadIndex().then(ix => {
  const mine = (ix.mine || []).filter(t => saved.has(t.k));
  const mineHtml = mine.map(t => `<article class="fold card press" style="--c:${esc(t.c)}"><div class="r"><span class="sq" style="--c:${esc(t.c)}"><svg class="i"><use href="#${esc(t.icon)}"/></svg></span><button class="star" aria-pressed="true" data-save="${esc(t.k)}"><svg class="i"><use href="#star"/></svg></button></div><h3><a href="${ROOT}${esc(t.path)}">${esc(t.name)}</a></h3><p>${esc(t.desc)}</p></article>`).join("");
  const list = ix.tools.filter(t => saved.has(t.slug));
  savedList.innerHTML = (mine.length ? `<div class="cats" style="grid-column:1/-1">${mineHtml}</div>` : "") + (list.length || mine.length ? list.map(t => `<article class="tool card press"><div class="t">${fav(t)}<h4><a href="${esc(t.link)}" target="_blank" rel="noopener" data-slug="${esc(t.slug)}">${esc(t.name)}</a></h4><button class="star" aria-pressed="true" data-save="${esc(t.slug)}"><svg class="i"><use href="#star"/></svg></button></div><p>${esc(t.desc)}</p><div class="meta"><span class="tg">${esc(t.cat)}</span><span class="go" aria-hidden="true"><svg class="i"><use href="#out"/></svg></span></div></article>`).join("")
    : `<div class="savedempty panel" style="grid-column:1/-1"><h2 class="x">No saved tools yet</h2><p>Tap the star on any tool and it will show up here. Saved tools stay in this browser only.</p><a class="pill o" href="${ROOT}">Browse tools</a></div>`);
  syncStars();
});

// ---- calculators ----
const bump = el => { el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); };
const pad = n => String(n).padStart(2, "0");

if ($("#hCcy")) {
  const CCY = ["USD","EUR","GBP","INR","CAD","AUD","SGD","AED","ZAR","JPY","BRL"];
  const ccyFor = {us:"USD",uk:"GBP",europe:"EUR",canada:"CAD",australia:"AUD",apac:/Tokyo/.test(tz) ? "JPY" : "SGD","middle-east":"AED",latam:/Sao_Paulo/.test(tz) ? "BRL" : "USD",africa:/Johannesburg/.test(tz) ? "ZAR" : "USD",india:"INR"};
  const start = ccyFor[tzRegion] || "USD";
  $("#hCcy").innerHTML = CCY.map(c => `<option${c === start ? " selected" : ""}>${c}</option>`).join("");
  const defaults = c => c === "INR" ? [800000, 1100000] : c === "JPY" ? [6000000, 7500000] : [60000, 75000];
  let mode = "compare";
  const money = n => { const c = $("#hCcy").value; try { return new Intl.NumberFormat(c === "INR" ? "en-IN" : undefined, {style: "currency", currency: c, maximumFractionDigits: 0}).format(n); } catch (e) { return c + " " + Math.round(n).toLocaleString(); } };
  const fill = () => { const [a, b] = defaults($("#hCcy").value); $("#hCur").value = a; $("#hNew").value = b; $("#hPctIn").value = 20; };
  const calc = () => {
    const a = parseFloat($("#hCur").value);
    if (mode === "compare") {
      const b = parseFloat($("#hNew").value);
      if (!(a > 0) || !(b >= 0)) { $("#hPct").textContent = "–"; $("#hTxt").textContent = "Enter both salaries as yearly amounts."; return; }
      const p = (b - a) / a * 100, diff = b - a;
      $("#hPct").textContent = (p >= 0 ? "+" : "") + p.toFixed(1) + "%";
      $("#hTxt").textContent = diff >= 0 ? `${money(diff)} more a year, about ${money(diff / 12)} a month before tax.` : `${money(-diff)} a year less than you earn now.`;
    } else {
      const p = parseFloat($("#hPctIn").value);
      if (!(a > 0) || isNaN(p)) { $("#hPct").textContent = "–"; $("#hTxt").textContent = "Enter your current salary and a hike percentage."; return; }
      const b = a * (1 + p / 100);
      $("#hPct").textContent = money(b);
      $("#hTxt").textContent = `New yearly salary after a ${p}% hike: ${money(b - a)} more a year, about ${money((b - a) / 12)} a month before tax.`;
    }
    bump($("#hOut"));
  };
  $$("[data-mode]").forEach(b => b.addEventListener("click", () => { mode = b.dataset.mode;
    $$("[data-mode]").forEach(x => x.setAttribute("aria-pressed", x === b));
    $("#fNew").hidden = mode !== "compare"; $("#fPct").hidden = mode === "compare"; calc(); }));
  ["#hCur", "#hNew", "#hPctIn"].forEach(s => $(s).addEventListener("input", calc));
  $("#hCcy").addEventListener("change", () => { fill(); calc(); });
  fill(); calc();
}

if ($("#nDate")) {
  const today = new Date(); let unit = "calendar";
  $("#nDate").value = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
  $("#nPre").innerHTML = [14, 30, 60, 90].map(d => `<button type="button" class="pill" data-d="${d}" aria-pressed="${d === 30}">${d} days</button>`).join("");
  const lastDay = (start, n) => {
    if (unit === "calendar") return new Date(start.getFullYear(), start.getMonth(), start.getDate() + n - 1);
    const d = new Date(start); let count = 0;
    while (true) { const wd = d.getDay(); if (wd !== 0 && wd !== 6) { count++; if (count === n) return d; } d.setDate(d.getDate() + 1); }
  };
  const calc = () => {
    const v = $("#nDate").value, n = parseInt($("#nDays").value, 10);
    $$("#nPre [data-d]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.d === n));
    if (!v || !(n >= 1) || n > 730) { $("#nDay").textContent = "–"; $("#nTxt").textContent = "Pick a date and a notice period between 1 and 730 days."; return; }
    const [y, m, d] = v.split("-").map(Number), end = lastDay(new Date(y, m - 1, d), n);
    const left = Math.round((end - new Date(today.getFullYear(), today.getMonth(), today.getDate())) / 864e5);
    $("#nDay").textContent = end.toLocaleDateString(undefined, {day: "numeric", month: "short", year: "numeric"});
    $("#nTxt").textContent = `${end.toLocaleDateString(undefined, {weekday: "long"})}. ${left > 0 ? left + " days from today." : left === 0 ? "That's today." : Math.abs(left) + " days ago."}`;
    bump($("#nOut"));
  };
  $("#nPre").addEventListener("click", e => { const b = e.target.closest("[data-d]"); if (b) { $("#nDays").value = b.dataset.d; calc(); } });
  $$("[data-unit]").forEach(b => b.addEventListener("click", () => { unit = b.dataset.unit; $$("[data-unit]").forEach(x => x.setAttribute("aria-pressed", x === b)); calc(); }));
  ["#nDate", "#nDays"].forEach(s => $(s).addEventListener("input", calc));
  calc();
}

persist(); syncStars();

// ---- helpers shared with the per-tool scripts ----
const copyText = async text => {
  try { await navigator.clipboard.writeText(text); document.dispatchEvent(new Event("mh:win")); return true; }
  catch (e) {
    const ta = document.createElement("textarea"); ta.value = text; ta.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch (_) {} ta.remove(); if (ok) document.dispatchEvent(new Event("mh:win")); return ok;
  }
};
// Read a PDF (ArrayBuffer) with pdf.js: returns pages with positioned text items and the text in reading order.
const readPdf = async buf => {
  const lib = window.pdfjsLib; if (!lib) throw new Error("PDF reader not loaded");
  lib.GlobalWorkerOptions.workerSrc = ROOT + MH.pdfWorker;
  const doc = await lib.getDocument({data: buf, isEvalSupported: false}).promise, pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i), vp = page.getViewport({scale: 1}), tc = await page.getTextContent();
    const items = tc.items.filter(it => "str" in it).map(it => ({str: it.str, x: it.transform[4], y: it.transform[5], w: it.width, h: it.height, eol: !!it.hasEOL}));
    const text = items.map(it => it.str + (it.eol ? "\n" : "")).join("").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n");
    pages.push({n: i, width: vp.width, height: vp.height, items, text});
  }
  return {pages, text: pages.map(p => p.text).join("\n\n")};
};
const bindDrop = (input, onFile) => {
  const zone = input.closest(".drop"), name = document.getElementById(input.id + "Name");
  const take = f => { if (!f) return; if (name) name.textContent = f.name; onFile(f); };
  input.addEventListener("change", () => take(input.files[0]));
  ["dragenter", "dragover"].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.add("over"); }));
  ["dragleave", "drop"].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.remove("over"); }));
  zone.addEventListener("drop", e => take(e.dataTransfer.files[0]));
};
const store = {get: (k, d) => { try { const v = localStorage.getItem("mh-" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
               set: (k, v) => { try { localStorage.setItem("mh-" + k, JSON.stringify(v)); } catch (e) {} }};
const CCY_FOR = {us:"USD",uk:"GBP",europe:"EUR",canada:"CAD",australia:"AUD",apac:/Tokyo/.test(tz) ? "JPY" : "SGD","middle-east":"AED",latam:/Sao_Paulo/.test(tz) ? "BRL" : "USD",africa:/Johannesburg/.test(tz) ? "ZAR" : "USD",india:"INR"};
// ---- sharing: results packed into the link, a 1080x1350 image card, and share buttons ----
const pack = o => { const b = new TextEncoder().encode(JSON.stringify(o)); let s = ""; b.forEach(x => s += String.fromCharCode(x)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const unpack = s => { try { const bin = atob(String(s).replace(/-/g, "+").replace(/_/g, "/")); return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)))); } catch (e) { return null; } };
const pageUrl = () => location.origin + location.pathname;
const linkWith = o => pageUrl() + "#d=" + pack(o);
const fromLink = () => { const m = location.hash.match(/[#&]d=([^&]+)/); return m ? unpack(m[1]) : null; };
const wrap = (ctx, text, maxW) => {
  const out = []; String(text).split("\n").forEach(par => { let line = "";
    par.split(" ").forEach(w => { const t = line ? line + " " + w : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; });
    out.push(line); });
  return out;
};
const rrect = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
const box = (ctx, x, y, w, h, r, fill) => { ctx.fillStyle = "#000"; rrect(ctx, x + 10, y + 10, w, h, r); ctx.fill(); ctx.fillStyle = fill; rrect(ctx, x, y, w, h, r); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "#000"; ctx.stroke(); };
// opts: {color, kicker, big, sub, rows:[[label,value]], foot, slug}
const drawCard = async o => {
  try { await Promise.all(["800 100px Outfit", "600 40px Outfit", "400 30px Outfit"].map(f => document.fonts.load(f))); } catch (e) {}
  const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H;
  const ctx = c.getContext("2d"), F = (w, s) => `${w} ${s}px Outfit, "Segoe UI", sans-serif`;
  ctx.fillStyle = "#FFF8EC"; ctx.fillRect(0, 0, W, H);
  const rows = (o.rows || []).slice(0, 4), rh = 112, bh = rows.length ? rows.length * rh + 30 : 0;
  let size = 150; ctx.font = F(800, size); while (ctx.measureText(o.big).width > W - 240 && size > 60) { size -= 6; ctx.font = F(800, size); }
  ctx.font = F(600, 44); const lines = wrap(ctx, o.sub || "", W - 240).slice(0, 5);
  const maxTop = H - 200 - (bh ? bh + 50 : 0) - 60, topH = maxTop;
  box(ctx, 60, 60, W - 130, topH, 44, o.color || "#CDB6F2");
  ctx.fillStyle = "#000"; ctx.font = F(600, 38); ctx.fillText(o.kicker || "", 110, 150);
  ctx.font = F(800, size); ctx.fillText(o.big, 106, 150 + size * 1.05);
  ctx.font = F(600, 44); let y = 150 + size * 1.05 + 74;
  lines.forEach(l => { if (y < 60 + topH - 20) ctx.fillText(l, 110, y); y += 58; });
  if (rows.length) {
    const top = 60 + topH + 50;
    box(ctx, 60, top, W - 130, bh, 36, "#FFFFFF");
    rows.forEach(([l, v], i) => { const ry = top + 40 + i * rh;
      ctx.fillStyle = "#4D4659"; ctx.font = F(400, 30); ctx.fillText(l, 110, ry + 26);
      ctx.fillStyle = "#000"; ctx.font = F(800, 46); ctx.fillText(String(v), 110, ry + 80);
      if (i < rows.length - 1) { ctx.fillStyle = "#E7E1D6"; ctx.fillRect(110, ry + rh - 8, W - 230, 3); } });
  }
  ctx.fillStyle = "#121014"; rrect(ctx, 60, H - 150, W - 120, 96, 48); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = F(600, 34); ctx.fillText(o.foot || "Made free at", 110, H - 90);
  ctx.fillStyle = "#DDF35A"; ctx.font = F(800, 36); const site = "choomba.site"; ctx.fillText(site, W - 110 - ctx.measureText(site).width, H - 90);
  return c;
};
const toBlob = c => new Promise(r => c.toBlob(r, "image/png"));
const download = (blob, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
// Renders share buttons into `el`. get() -> {text, url, card: opts|null, file}
const shareBar = (el, get) => {
  el.classList.add("sharebar");
  el.innerHTML = `<div class="actions"><button class="pill o" type="button" data-s="img">Share image</button><button class="pill" type="button" data-s="dl">Download image</button><button class="pill" type="button" data-s="link">Copy link</button>
    <a class="pill" data-s="wa" target="_blank" rel="noopener">WhatsApp</a><a class="pill" data-s="li" target="_blank" rel="noopener">LinkedIn</a><a class="pill" data-s="x" target="_blank" rel="noopener">X</a></div>
    <figure class="cardprev" hidden><img alt="Preview of the image you'll share"><figcaption>This is the image you'll share.</figcaption></figure>`;
  const img = el.querySelector("img"), fig = el.querySelector("figure");
  let last = "";
  const refresh = async () => {
    const d = get(); if (!d) return;
    el.querySelector('[data-s="wa"]').href = "https://wa.me/?text=" + encodeURIComponent(d.text + "\n" + d.url);
    el.querySelector('[data-s="x"]').href = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(d.text) + "&url=" + encodeURIComponent(d.url);
    el.querySelector('[data-s="li"]').href = "https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(d.url);
    const key = JSON.stringify(d.card); if (!d.card || key === last) return; last = key;
    const c = await drawCard(d.card); img.src = c.toDataURL("image/png"); fig.hidden = false;
  };
  el.addEventListener("click", async e => {
    const b = e.target.closest("[data-s]"); if (!b) return; const d = get(); if (!d) return;
    if (b.dataset.s === "link") { if (await copyText(d.url)) toast("Link copied"); return; }
    if (b.dataset.s !== "img" && b.dataset.s !== "dl") return;
    const blob = await toBlob(await drawCard(d.card)), name = (d.file || "choomba") + ".png";
    if (b.dataset.s === "img") {
      const file = new File([blob], name, {type: "image/png"});
      if (navigator.canShare && navigator.canShare({files: [file]})) { try { await navigator.share({files: [file], text: d.text + " " + d.url}); return; } catch (err) { if (err.name === "AbortError") return; } }
      toast("Image downloaded. Attach it to your post.");
    }
    download(blob, name);
  });
  return refresh;
};
const share = {pack, unpack, linkWith, fromLink, drawCard, shareBar, pageUrl};
// Someone opened a shared result: show their card above the tool, with a nudge to try it.
(() => {
  const d = fromLink(), ui = $(".tool-ui"); if (!d || !ui || !d.card || typeof d.card !== "object") return;
  const s = (v, n) => String(v ?? "").slice(0, n), c = d.card;
  const card = {color: /^#[0-9a-f]{6}$/i.test(c.color) ? c.color : "#CDB6F2", kicker: s(c.kicker, 60), big: s(c.big, 30), sub: s(c.sub, 160), foot: s(c.foot, 40),
                rows: (Array.isArray(c.rows) ? c.rows : []).slice(0, 4).map(r => [s(r && r[0], 40), s(r && r[1], 40)])};
  const sec = document.createElement("section"); sec.className = "shared panel";
  sec.innerHTML = `<div><h2 class="x">Someone shared their result with you</h2><p>${esc(s(d.text, 220))}</p><a class="pill k" href="#try">Now work out yours</a></div><img alt="${esc(card.kicker + " " + card.big)}">`;
  ui.before(sec);
  drawCard(card).then(cv => { sec.querySelector("img").src = cv.toDataURL("image/png"); });
})();
// Country versions of a tool: point out the visitor's own country.
(() => { const nav = $(".ctry"); if (!nav) return; const me = /Singapore/.test(tz) ? "sg" : /Dubai|Muscat/.test(tz) ? "ae" : /Dublin/.test(tz) ? "ie" : /Auckland|Chatham/.test(tz) ? "nz" : tzRegion;
  const a = nav.querySelector(`[data-reg="${me}"]`); if (a && !a.classList.contains("on")) { a.classList.add("you"); a.insertAdjacentHTML("beforeend", " <small>(yours)</small>"); } })();
// ---- GitHub star count (cached for an hour; hidden if GitHub can't be reached)
(() => { const links = $$("[data-gh]"); if (!links.length) return;
  const repo = links[0].dataset.gh, key = "gh-stars", put = n => links.forEach(l => { const b = l.querySelector(".ghn"); if (b && n != null) { b.textContent = n >= 1000 ? (n / 1000).toFixed(1) + "k" : n; b.hidden = false; } });
  let c = null; try { c = JSON.parse(sessionStorage.getItem(key) || "null"); } catch (e) {}
  if (c && Date.now() - c.t < 36e5) return put(c.n);
  fetch("https://api.github.com/repos/" + repo).then(r => r.ok ? r.json() : null).then(d => { if (!d || typeof d.stargazers_count !== "number") return; put(d.stargazers_count); try { sessionStorage.setItem(key, JSON.stringify({n: d.stargazers_count, t: Date.now()})); } catch (e) {} }).catch(() => {});
  links.forEach(l => l.addEventListener("click", () => track("github_click")));
})();
// ---- Choomba on the homepage: says hi on its own, then cycles tips; tap for the next one (and a hop)
(() => { const b = $("#palBtn"), say = $("#palSay"); if (!b) return;
  const lines = [`Hi, I'm Choomba. ${b.dataset.n || "50+"} free tools for your 9-5. Tap me for tips.`, "Everything here is free. No sign-up, ever.",
    "Payslip looks off? The take-home calculators will tell you why.", "Long weekends in 2027: calculated. Want them?",
    "Your files never leave your browser. I ran the scan.", "Need a PDF merged? I've got you.", "Is this meeting worth it? I can price it.",
    "Tap Save on any tool and I'll keep it for you."];
  let i = 0, timer;
  const show = () => { say.textContent = lines[i++ % lines.length]; say.hidden = false; };
  const loop = () => { clearInterval(timer); if (!matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(() => { if (!document.hidden) show(); }, 7000); };
  setTimeout(() => { show(); loop(); }, 900);
  b.addEventListener("click", () => { b.classList.remove("hop"); void b.offsetWidth; b.classList.add("hop"); show(); loop(); track("mascot_click"); });
})();
// ---- analytics: PostHog in cookieless mode, loaded after the page is idle. Never sends typed text, file names, results or share-link data.
const PH_KEY = document.documentElement.dataset.ph;
const phOff = () => store.get("no-analytics", false) || navigator.doNotTrack === "1" || navigator.globalPrivacyControl === true || /^(localhost|127\.|0\.0\.0\.0)/.test(location.hostname);
// PostHog itself is set up by the snippet in <head> (queues calls until its script loads)
const track = (ev, props = {}) => { if (!PH_KEY || phOff() || !window.posthog || !window.posthog.capture) return; try { window.posthog.capture(ev, props); } catch (e) {} };
const PAGE = (location.pathname.match(/\/(tools|calculators)\/([^/]+)\//) || [])[2] || "";
// search: only whether it found anything and how many results, never the words typed (logged once typing pauses)
let srT; function searchLog(place, n) { clearTimeout(srT); srT = setTimeout(() => track("search_done", {place, found: n > 0, results: n, page: PAGE || location.pathname.split("/")[1] || "home"}), 1500); }
// what we count: tool use (once per page), files added (count and type only), shares, saves, outbound and sponsor clicks
if (PAGE && $(".tool-ui")) {
  let used = false;
  const once = () => { if (used) return; used = true; track("tool_used", {tool: PAGE}); };
  ["input", "change"].forEach(t => $(".tool-ui").addEventListener(t, once, {passive: true}));
  $(".tool-ui").addEventListener("click", e => { if (e.target.closest("button, .seg, label")) once(); });
}
document.addEventListener("change", e => { const i = e.target; if (i.type === "file" && i.files && i.files.length) track("file_added", {tool: PAGE, files: i.files.length, kind: [...new Set([...i.files].map(f => (f.type || "other").split("/")[1] || "other"))].slice(0, 3).join(",")}); }, true);
document.addEventListener("drop", e => { const fs = e.dataTransfer && e.dataTransfer.files; if (fs && fs.length && e.target.closest && e.target.closest(".drop")) track("file_added", {tool: PAGE, files: fs.length, via: "drop"}); }, true);
document.addEventListener("click", e => {
  const t = e.target.closest("a, button"); if (!t) return;
  if (t.matches("[data-save]")) return track("tool_saved", {item: t.dataset.save, on: t.getAttribute("aria-pressed") !== "true"});
  if (t.closest(".sharebar") && t.dataset.s) return track("result_shared", {tool: PAGE, method: t.dataset.s});
  if (t.matches("[data-sponsor]")) return track("sponsor_click", {place: t.dataset.sponsor});
  if (t.matches(".slot")) return track("sponsor_slot_click", {slot: t.dataset.slug || "open"});
  if (t.closest(".ctry") && t.matches("a")) return track("country_switch", {from: PAGE, to: (t.getAttribute("href").match(/([^/]+)\/?$/) || [])[1], yours: t.classList.contains("you")});
  // every file a tool gives back goes through an <a download> (the tools' download helpers click one); only the file type is sent
  if (t.matches("a[download]")) return track("result_downloaded", {tool: PAGE, type: (t.getAttribute("download").match(/\.([a-z0-9]{2,5})$/i) || [, "file"])[1].toLowerCase()});
  // copy buttons in a tool (the label is read here, never sent)
  if (PAGE && t.closest(".tool-ui") && /copy/i.test((t.textContent || "") + " " + (t.getAttribute("aria-label") || ""))) track("result_copied", {tool: PAGE});
  // moving from one of our tools to another: which links send people on
  const nx = (t.getAttribute("href") || "").match(/(?:^|\/)(tools|calculators)\/([^/#?]+)\/?$/);
  if (PAGE && nx && nx[2] !== PAGE && !t.closest(".ctry")) track("next_tool", {from: PAGE, to: nx[2], where: t.closest(".related, .rel") ? "related" : t.closest("nav, .side") ? "menu" : t.closest("footer") ? "footer" : "page"});
  const href = t.getAttribute("href") || "";
  if (/x\.com\/(intent\/follow|messages)|x\.com\/thesingularitea/.test(href)) return track("x_click", {where: t.closest(".xcard") ? "home_card" : t.closest(".plan") ? "plans" : "other"});
  if (t.target === "_blank" && /^https?:/.test(href) && !href.startsWith(location.origin)) {
    let host = ""; try { host = new URL(href).hostname.replace(/^www\./, ""); } catch (err) {}
    if (!/x\.com|twitter\.com|github\.com|wa\.me|linkedin\.com\/sharing/.test(host + href)) track("outbound_click", {site: t.dataset.slug || host, domain: host, sponsored: /sponsored/.test(t.rel)});
  }
}, true);
// privacy page: switch measurement off or on for this browser
(() => { const b = $("#phToggle"), st = $("#phState"); if (!b) return;
  const show = () => { const off = store.get("no-analytics", false); b.textContent = off ? "Turn measurement back on" : "Turn off measurement"; st.textContent = off ? "Measurement is off in this browser." : navigator.doNotTrack === "1" || navigator.globalPrivacyControl ? "Your browser asks sites not to track, so measurement is already off." : "Measurement is on."; };
  b.addEventListener("click", () => { store.set("no-analytics", !store.get("no-analytics", false)); show(); if (store.get("no-analytics", false) && window.posthog && window.posthog.__loaded) window.posthog.opt_out_capturing(); });
  show(); })();
// ---- support popup: after a tool gives a result, ask if it helped, then for sponsorship and ideas ----
(() => {
  if (!PAGE || !$(".tool-ui, .studio")) return; // .studio: the sticker maker has its own layout
  const DAY = 864e5, snooze = days => store.set("support-until", Date.now() + days * DAY);
  let shown = false, timer;
  const busy = () => document.hidden || $("dialog[open]") || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName);
  const queue = ms => {
    if (shown || store.get("support-until", 0) > Date.now()) return;
    clearTimeout(timer); timer = setTimeout(() => busy() ? queue(4000) : open(), ms);
  };
  // a file downloaded or something copied
  document.addEventListener("mh:win", () => queue(2500));
  document.addEventListener("click", e => { if (e.target.closest && e.target.closest("a[download]")) queue(2500); }, true);
  // calculators and on-screen tools have neither: wait until the visitor has stopped changing things
  if ($(".tool-ui") && !$('.tool-ui input[type="file"]') && PAGE !== "interview-practice")
    ["input", "change"].forEach(t => $(".tool-ui").addEventListener(t, () => queue(25000), {passive: true}));

  function open() {
    if (shown || store.get("support-until", 0) > Date.now()) return;
    shown = true; snooze(7);
    const pay = ($("a[data-sponsor]") || {}).href || "";
    const mail = (($('footer a[href^="mailto:"]') || {}).href || "mailto:sushilnarayanan@gmail.com").split("?")[0];
    const css = document.createElement("style");
    css.textContent = `.sup{--k:#121014;width:min(420px,calc(100vw - 28px));max-height:calc(100dvh - 28px);margin:auto;padding:0;overflow:auto;box-sizing:border-box;border:3px solid var(--k);border-radius:28px;background:#FFF4D6;color:var(--k);box-shadow:0 8px 0 var(--k);font-size:15px;line-height:1.45;text-align:center}
.sup[open]{animation:supIn .45s cubic-bezier(.3,.7,.4,1.4)}.sup::backdrop{background:rgba(27,21,48,.62);backdrop-filter:blur(3px)}
.sup:focus{outline:none}.sup [hidden]{display:none!important}
.sup-top{position:relative;height:128px;background:#B48CFF radial-gradient(rgba(255,255,255,.45) 1.5px,transparent 2px) 0 0/18px 18px;border-bottom:3px solid var(--k)}
.sup-bot{position:absolute;left:50%;bottom:-3px;width:112px;height:112px;margin-left:-56px;image-rendering:pixelated;animation:supHop 1.5s ease-in-out infinite}
.sup-bit{position:absolute;width:11px;height:11px;border:2px solid var(--k);animation:supBit 2.4s ease-in-out infinite alternate}
.sup-body{padding:18px 22px 20px}.sup h2{margin:0 0 6px;font-size:25px;line-height:1.15;font-weight:800;color:var(--k)}.sup p{margin:0 0 14px}
.sup button,.sup a.sup-pay{font:inherit;font-weight:800;cursor:pointer;border:2.5px solid var(--k);border-radius:999px;background:#fff;color:var(--k);padding:11px 18px;text-decoration:none;box-shadow:0 4px 0 var(--k)}
.sup button:hover,.sup a.sup-pay:hover{transform:translateY(-2px)}.sup button:active,.sup a.sup-pay:active{transform:translateY(3px);box-shadow:0 1px 0 var(--k)}
.sup button:focus-visible,.sup a:focus-visible,.sup textarea:focus-visible{outline:3px solid #2D6BF0;outline-offset:3px}
.sup .sup-x{position:absolute;top:12px;right:12px;width:34px;height:34px;padding:0;font-size:21px;line-height:1;box-shadow:0 3px 0 var(--k)}
.sup .sup-row{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}.sup .sup-yes{background:#DDF35A}
.sup a.sup-pay{display:block;background:#FF5C8A;font-size:18px;padding:13px;margin-bottom:18px}
.sup .sup-chips button{font-size:13px;font-weight:700;padding:6px 11px;border-width:2px;box-shadow:0 3px 0 var(--k)}.sup .sup-chips button[aria-pressed="true"]{background:#39F5E8;transform:translateY(2px);box-shadow:0 1px 0 var(--k)}
.sup textarea{box-sizing:border-box;width:100%;min-height:72px;margin:14px 0 12px;padding:10px 13px;font:inherit;color:var(--k);background:#fff;border:2.5px solid var(--k);border-radius:16px;resize:vertical}
.sup .sup-send{background:#FFD43B}.sup small{display:block;margin-top:12px;font-size:12px;opacity:.7}
@keyframes supIn{from{opacity:0;transform:translateY(24px) scale(.85)}}@keyframes supHop{50%{transform:translateY(-9px)}}@keyframes supBit{to{transform:translateY(14px) rotate(140deg)}}
@media(prefers-reduced-motion:reduce){.sup[open],.sup-bot,.sup-bit{animation:none}}`;
    document.head.appendChild(css);
    const bot = mood => `${ROOT}assets/choomba-${mood}.svg`;
    const bits = [["9%", 24, "#FFD43B"], ["21%", 80, "#FF5C8A"], ["30%", 30, "#39F5E8"], ["68%", 22, "#DDF35A"], ["77%", 84, "#FFD43B"], ["89%", 62, "#FF5C8A"]]
      .map(([x, y, c], i) => `<i class="sup-bit" style="left:${x};top:${y}px;background:${c};animation-delay:-${i * .4}s" aria-hidden="true"></i>`).join("");
    const chips = [["More work tools", "&#129520;"], ["Make this tool better", "&#128295;"], ["Fun break games", "&#127918;"], ["Company at work", "&#129309;"]]
      .map(([v, icon]) => `<button type="button" aria-pressed="false" data-v="${v}">${icon} ${v}</button>`).join("");
    const box = document.createElement("dialog");
    box.className = "sup"; box.tabIndex = -1; box.setAttribute("aria-label", "Did Choomba help you?");
    box.innerHTML = `<div class="sup-top">${bits}<img class="sup-bot" src="${bot("happy")}" alt="Choomba, the pixel robot"><button class="sup-x" type="button" aria-label="Close">&times;</button></div>
<div class="sup-body">
<div data-step="ask"><h2>Boom! Did that help?</h2><p>Choomba here. Give me the verdict.</p>
<div class="sup-row"><button type="button" class="sup-yes" data-helped="yes">Heck yes! &#127881;</button><button type="button" data-helped="no">Not quite</button></div></div>
<div data-step="form" hidden><h2></h2><p class="sup-why"></p>
${pay ? `<a class="sup-pay" data-sponsor="popup" href="${esc(pay)}" target="_blank" rel="noopener">&#9889; Sponsor Choomba</a>` : ""}
<p><b class="sup-q"></b></p>
<div class="sup-row sup-chips">${chips}</div>
<textarea maxlength="1000" aria-label="Your feedback or idea"></textarea>
<button type="button" class="sup-send"></button><small>We only get what you pick or type here. Skip the personal stuff.</small></div>
<div data-step="done" hidden><h2>You legend! &#128588;</h2><p class="sup-done"></p></div></div>`;
    document.body.appendChild(box);
    box.showModal(); box.focus();
    track("support_shown", {tool: PAGE});

    let helped = "";
    const close = () => { box.close(); box.remove(); css.remove(); };
    const dismiss = () => { if (store.get("support-until", 0) < Date.now() + 14 * DAY) snooze(14); close(); };
    box.addEventListener("cancel", e => { e.preventDefault(); dismiss(); }); // Esc
    const step = n => box.querySelectorAll("[data-step]").forEach(d => d.hidden = d.dataset.step !== n);
    box.addEventListener("click", e => {
      if (e.target === box) return dismiss(); // click on the dimmed page
      const b = e.target.closest("button, a"); if (!b) return;
      if (b.matches(".sup-x")) return dismiss();
      if (b.matches(".sup-pay")) return snooze(90); // sponsor_click is counted by the page-wide listener
      if (b.dataset.helped) {
        helped = b.dataset.helped; track("support_answer", {tool: PAGE, helped});
        const yes = helped === "yes", f = box.querySelector('[data-step="form"]');
        f.querySelector("h2").innerHTML = yes ? "High five! &#9995;" : "Rematch time! &#128170;";
        f.querySelector(".sup-why").textContent = yes ? "Choomba is free and indie. Sponsors power the next tool. Want in?" : "Tell us what tripped you up and we'll level it up.";
        f.querySelector(".sup-q").textContent = yes ? "What should we build next?" : "What needs fixing?";
        f.querySelector("textarea").placeholder = yes ? "Throw your wildest idea at us" : "What did you expect to happen?";
        f.querySelector(".sup-send").innerHTML = yes ? "Send my idea &#128640;" : "Send it over &#128640;";
        const p = f.querySelector(".sup-pay"); if (p) p.hidden = !yes;
        if (!yes) box.querySelector(".sup-bot").src = bot("sad");
        step("form"); return box.focus();
      }
      if (b.closest(".sup-chips")) return b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
      if (b.matches(".sup-send")) {
        const ideas = [...box.querySelectorAll('.sup-chips [aria-pressed="true"]')].map(c => c.dataset.v).join(", ");
        const message = box.querySelector("textarea").value.trim();
        if (!ideas && !message) return box.querySelector("textarea").focus();
        snooze(90);
        const live = window.posthog && window.posthog.__loaded && !phOff();
        if (live) track("feedback_sent", {tool: PAGE, helped, ideas, message});
        else location.href = `${mail}?subject=${encodeURIComponent("Choomba feedback: " + PAGE)}&body=${encodeURIComponent(`Helped: ${helped}\nIdeas: ${ideas}\n\n${message}`)}`;
        box.querySelector(".sup-done").textContent = live ? "Your idea just landed. Thanks for building Choomba with us." : "Your email app should pop up. Hit send and it's ours.";
        box.querySelector(".sup-bot").src = bot("happy");
        step("done"); box.focus();
      }
    });
  }
})();
window.MHU = {toast, copy: copyText, esc, readPdf, bindDrop, store, root: ROOT, mh: MH, tzRegion, tz, ccy: CCY_FOR[tzRegion] || "USD", bump, share, track};
})();
