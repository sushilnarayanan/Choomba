/* Office Secret Santa: draws names, makes one private link per person. Nothing leaves the browser. */
(() => {
const U = window.MHU, $ = s => document.querySelector(s);
const KEY = "mh-santa-v1";
// light scrambling so a match isn't readable at a glance in the link (not encryption)
const xor = bytes => bytes.map((b, i) => b ^ KEY.charCodeAt(i % KEY.length));
const seal = o => { const b = xor([...new TextEncoder().encode(JSON.stringify(o))]); return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const open = s => { try { const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/")); return JSON.parse(new TextDecoder().decode(new Uint8Array(xor([...bin].map(c => c.charCodeAt(0)))))); } catch (e) { return null; } };
const base = () => location.origin + location.pathname;
const fmtDate = d => { if (!d) return ""; const x = new Date(d + "T12:00:00"); return isNaN(x) ? "" : x.toLocaleDateString(undefined, {weekday: "long", day: "numeric", month: "long"}); };

// ---------- the reveal page a participant sees ----------
const tok = (location.hash.match(/[#&]s=([^&]+)/) || [])[1];
const data = tok && open(tok);
if (data && data.g && data.r) {
  $("#ssForm").hidden = true;
  const el = $("#ssReveal"); el.hidden = false;
  const when = fmtDate(data.d), extra = [data.b ? `Budget: <b>${U.esc(data.b)}</b>` : "", when ? `Exchange: <b>${U.esc(when)}</b>` : ""].filter(Boolean).join("<br>");
  el.innerHTML = `<div class="reveal panel"><p class="kick">${U.esc(data.e || "Secret Santa")}</p><h2 class="x">Hi ${U.esc(data.g)}, you're the Secret Santa for…</h2>
    <button class="gift" type="button" id="ssOpen" aria-label="Reveal who you're buying for"><svg class="i"><use href="#gift"/></svg><span>Tap to reveal</span></button>
    <p class="who x" id="ssWho" hidden>${U.esc(data.r)}</p>
    <p class="extra">${extra}</p><p class="note">Keep it to yourself. Only this link shows your match.</p></div>
    <div class="actions"><a class="pill o" href="${base()}" id="ssOwn">Organise your own Secret Santa</a></div>`;
  $("#ssOpen").addEventListener("click", () => { $("#ssOpen").hidden = true; const w = $("#ssWho"); w.hidden = false; U.bump(w); });
  return;
}

// ---------- organiser ----------
const names = () => {
  const seen = new Set(), out = [], dup = [];
  $("#ssNames").value.split(/\n|,/).map(s => s.trim().replace(/\s+/g, " ")).filter(Boolean).forEach(n => { const k = n.toLowerCase(); if (seen.has(k)) dup.push(n); else { seen.add(k); out.push(n); } });
  return {list: out, dup};
};
const rules = list => {
  const idx = new Map(list.map((n, i) => [n.toLowerCase(), i])), bad = new Set(), unknown = [];
  $("#ssRules").value.split("\n").map(l => l.split(/,|\band\b|&|\//).map(s => s.trim()).filter(Boolean)).filter(p => p.length >= 2).forEach(p => {
    const ids = p.map(n => idx.get(n.toLowerCase()));
    p.forEach((n, j) => { if (ids[j] === undefined) unknown.push(n); });
    ids.forEach(a => ids.forEach(b => { if (a !== undefined && b !== undefined && a !== b) bad.add(a + ">" + b); }));
  });
  return {bad, unknown};
};
const rand = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
const draw = (n, bad) => {
  for (let t = 0; t < 20000; t++) {
    const p = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) { const j = rand(i + 1); [p[i], p[j]] = [p[j], p[i]]; }
    if (p.every((r, g) => r !== g && !bad.has(g + ">" + r))) return p;
  }
  return null;
};
const err = m => { $("#ssErr").textContent = m || ""; };
let state = U.store.get("santa", null);

const render = () => {
  if (!state) { $("#ssOut").hidden = true; return; }
  const {list, perm, e, b, d} = state;
  const rows = list.map((g, i) => {
    const url = base() + "#s=" + seal({g, r: list[perm[i]], e, b, d});
    const msg = `Hi ${g}! Your ${e || "Secret Santa"} match is ready. Open this link to see who you're buying for (keep it secret): ${url}`;
    return {g, url, msg};
  });
  $("#ssList").innerHTML = rows.map((x, i) => `<li class="card"><b>${U.esc(x.g)}</b><span class="actions"><button class="pill" type="button" data-copy="${i}">Copy link</button><a class="pill" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(x.msg)}">WhatsApp</a><a class="pill" href="mailto:?subject=${encodeURIComponent((e || "Secret Santa") + ": your match")}&body=${encodeURIComponent(x.msg)}">Email</a></span></li>`).join("");
  $("#ssList").onclick = async ev => { const btn = ev.target.closest("[data-copy]"); if (!btn) return; if (await U.copy(rows[+btn.dataset.copy].msg)) { U.toast(`Copied ${rows[+btn.dataset.copy].g}'s message`); btn.textContent = "Copied"; btn.classList.add("on"); } };
  $("#ssCsv").onclick = async () => { if (await U.copy(rows.map(x => `${x.g}: ${x.url}`).join("\n"))) U.toast("All links copied. Don't paste them in the group."); };
  $("#ssOut").hidden = false;
};

const run = () => {
  err();
  const {list, dup} = names();
  if (list.length < 3) return err("Add at least three names, one per line.");
  const {bad, unknown} = rules(list);
  if (unknown.length) return err(`These names in "who shouldn't draw whom" aren't in the list: ${[...new Set(unknown)].join(", ")}. Check the spelling.`);
  const perm = draw(list.length, bad);
  if (!perm) return err("There's no way to draw names with those rules. Remove a rule or add more people.");
  state = {list, perm, e: $("#ssEvent").value.trim().slice(0, 60), b: $("#ssBudget").value.trim().slice(0, 30), d: $("#ssDate").value};
  U.store.set("santa", state);
  render();
  if (dup.length) U.toast(`Removed duplicate: ${dup.join(", ")}`);
  $("#ssOut").scrollIntoView({behavior: "smooth", block: "start"});
};

if (state) { $("#ssNames").value = state.list.join("\n"); $("#ssEvent").value = state.e || "Office Secret Santa"; $("#ssBudget").value = state.b || ""; $("#ssDate").value = state.d || ""; render(); }
$("#ssDraw").addEventListener("click", run);
$("#ssRedraw").addEventListener("click", () => { if (confirmRedraw()) run(); });
const confirmRedraw = () => { const b = $("#ssRedraw"); if (b.dataset.armed) { delete b.dataset.armed; b.textContent = "Redraw"; return true; } b.dataset.armed = 1; b.textContent = "Old links will stop matching. Tap again to redraw"; setTimeout(() => { delete b.dataset.armed; b.textContent = "Redraw"; }, 4000); return false; };
$("#ssSample").addEventListener("click", () => { $("#ssNames").value = "Priya\nRahul\nSam\nAlex\nMeera\nJohn"; $("#ssRules").value = "Priya, Rahul"; $("#ssBudget").value = U.ccy === "INR" ? "₹500" : U.ccy === "GBP" ? "£15" : U.ccy === "EUR" ? "€20" : "$25"; run(); });
})();
