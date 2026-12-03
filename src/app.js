/* MustHire client script. Pages are fully rendered at build time; this only adds behaviour. */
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
  const list = ix.tools.filter(t => saved.has(t.slug));
  savedList.innerHTML = list.length ? list.map(t => `<article class="tool card press"><div class="t">${fav(t)}<h4><a href="${esc(t.link)}" target="_blank" rel="noopener" data-slug="${esc(t.slug)}">${esc(t.name)}</a></h4><button class="star" aria-pressed="true" data-save="${esc(t.slug)}"><svg class="i"><use href="#star"/></svg></button></div><p>${esc(t.desc)}</p><div class="meta"><span class="tg">${esc(t.cat)}</span><span class="go" aria-hidden="true"><svg class="i"><use href="#out"/></svg></span></div></article>`).join("")
    : `<div class="savedempty panel" style="grid-column:1/-1"><h2 class="x">No saved tools yet</h2><p>Tap the star on any tool and it will show up here. Saved tools stay in this browser only.</p><a class="pill o" href="${ROOT}">Browse tools</a></div>`;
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
  try { await navigator.clipboard.writeText(text); return true; }
  catch (e) {
    const ta = document.createElement("textarea"); ta.value = text; ta.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch (_) {} ta.remove(); return ok;
  }
};
// Read a PDF (ArrayBuffer) with pdf.js: returns pages with positioned text items and the text in reading order.
const readPdf = async buf => {
  const lib = window.pdfjsLib; if (!lib) throw new Error("PDF reader not loaded");
  lib.GlobalWorkerOptions.workerSrc = ROOT + MH.pdfWorker;
  const doc = await lib.getDocument({data: buf}).promise, pages = [];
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
window.MHU = {toast, copy: copyText, esc, readPdf, bindDrop, store, root: ROOT, mh: MH, tzRegion, ccy: CCY_FOR[tzRegion] || "USD", bump};
})();
