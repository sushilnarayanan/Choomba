(() => {
const $ = s => document.querySelector(s), list = $("#weRows");
const saved = MHU.store.get("workexp", null) || [{c: "", s: "2021-07-01", e: "2023-03-31", now: false}, {c: "", s: "2023-04-15", e: "", now: true}];
const row = (r, i) => `<div class="werow" data-i="${i}"><label class="f">Company<input class="inp" data-k="c" value="${MHU.esc(r.c)}" placeholder="Company ${i + 1}"></label>
  <label class="f">Joined<input class="inp" type="date" data-k="s" value="${r.s}"></label><label class="f">Left<input class="inp" type="date" data-k="e" value="${r.e}"${r.now ? " disabled" : ""}></label>
  <label class="tick"><input type="checkbox" data-k="now"${r.now ? " checked" : ""}> Still here</label><button class="pill" type="button" data-rm="${i}" aria-label="Remove this job">×</button></div>`;
const draw = () => { list.innerHTML = saved.map(row).join(""); calc(); };
const ym = days => { const y = Math.floor(days / 365.2425), m = Math.floor((days - y * 365.2425) / 30.436875); return [y, m]; };
const fmt = ([y, m]) => `${y} year${y === 1 ? "" : "s"}${m ? ` ${m} month${m === 1 ? "" : "s"}` : ""}`;
const calc = () => {
  MHU.store.set("workexp", saved);
  const today = Date.now(), spans = saved.map(r => [Date.parse(r.s), r.now ? today : Date.parse(r.e), r.c]).filter(([a, b]) => !isNaN(a) && !isNaN(b) && b >= a).sort((x, y) => x[0] - y[0]);
  const merged = []; for (const [a, b] of spans) { const l = merged[merged.length - 1]; if (l && a <= l[1] + 864e5) l[1] = Math.max(l[1], b); else merged.push([a, b]); }
  const days = merged.reduce((t, [a, b]) => t + (b - a) / 864e5 + 1, 0), raw = spans.reduce((t, [a, b]) => t + (b - a) / 864e5 + 1, 0);
  const gaps = []; for (let i = 1; i < merged.length; i++) { const g = (merged[i][0] - merged[i - 1][1]) / 864e5 - 1; if (g >= 30) gaps.push(g); }
  const [y, m] = ym(days);
  $("#weHead").textContent = spans.length ? fmt([y, m]) : "Add your jobs";
  $("#weSub").textContent = spans.length ? `That's ${(days / 365.2425).toFixed(1)} years, the way most forms ask for it.${raw - days > 1 ? ` Overlapping dates are counted once (${Math.round(raw - days)} days of overlap).` : ""}` : "";
  $("#weGaps").textContent = gaps.length ? `Career gap${gaps.length > 1 ? "s" : ""}: ${gaps.map(g => fmt(ym(g)).replace(/^0 years /, "")).join(", ")}.` : "";
};
list.addEventListener("input", e => { const w = e.target.closest(".werow"); if (!w) return; const r = saved[+w.dataset.i], k = e.target.dataset.k; if (k === "now") { r.now = e.target.checked; w.querySelector('[data-k="e"]').disabled = r.now; } else r[k] = e.target.value; calc(); });
list.addEventListener("click", e => { const b = e.target.closest("[data-rm]"); if (!b) return; saved.splice(+b.dataset.rm, 1); draw(); });
$("#weAdd").addEventListener("click", () => { saved.push({c: "", s: "", e: "", now: false}); draw(); });
draw();
})();
