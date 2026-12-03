/* Long weekend planner 2027: picks leave days that bridge holidays and weekends into the most days off. */
(() => {
const U = window.MHU, S = U.share, $ = s => document.querySelector(s);
const YEAR = 2027;
// Sources: India, DoPT O.M. 12/2/2023-JCA of 16 July 2026 (Delhi/New Delhi gazetted list); US, OPM 2027 observed dates; UK, GOV.UK England and Wales.
const LISTS = {
  india: {label: "India's 2027 holidays", days: [["01-26","Republic Day"],["03-10","Id-ul-Fitr"],["03-23","Holi"],["03-26","Good Friday"],["04-15","Ram Navami"],["04-19","Mahavir Jayanti"],["05-17","Bakrid"],["05-20","Buddha Purnima"],["06-16","Muharram"],["08-15","Independence Day and Milad-un-Nabi"],["08-25","Janmashtami"],["10-02","Gandhi Jayanti"],["10-09","Dussehra"],["10-29","Diwali"],["11-14","Guru Nanak Jayanti"],["12-25","Christmas"]]},
  us: {label: "US federal holidays 2027", days: [["01-01","New Year's Day"],["01-18","Martin Luther King Jr. Day"],["02-15","Presidents' Day"],["05-31","Memorial Day"],["06-18","Juneteenth (observed)"],["07-05","Independence Day (observed)"],["09-06","Labor Day"],["10-11","Columbus Day"],["11-11","Veterans Day"],["11-25","Thanksgiving"],["12-24","Christmas (observed)"],["12-31","New Year's Day 2028 (observed)"]]},
  uk: {label: "UK bank holidays 2027", days: [["01-01","New Year's Day"],["03-26","Good Friday"],["03-29","Easter Monday"],["05-03","Early May bank holiday"],["05-31","Spring bank holiday"],["08-30","Summer bank holiday"],["12-27","Christmas (substitute day)"],["12-28","Boxing Day (substitute day)"]]},
  none: {label: "my holidays", days: []},
};
const DAY = 864e5, START = Date.UTC(YEAR, 0, 1), N = 365;
const iso = i => new Date(START + i * DAY).toISOString().slice(0, 10);
const idxOf = s => Math.round((Date.parse(s + "T00:00:00Z") - START) / DAY);
const dow = i => new Date(START + i * DAY).getUTCDay();
const short = i => new Date(START + i * DAY).toLocaleDateString("en-GB", {day: "numeric", month: "short", timeZone: "UTC"});
const range = (a, b) => { const A = new Date(START + a * DAY), B = new Date(START + b * DAY);
  return A.getUTCMonth() === B.getUTCMonth() ? `${A.getUTCDate()}–${B.getUTCDate()} ${A.toLocaleDateString("en-GB", {month: "short", timeZone: "UTC"})}` : `${short(a)} – ${short(b)}`; };

const reg = U.tzRegion === "india" ? "india" : U.tzRegion === "us" ? "us" : U.tzRegion === "uk" ? "uk" : "india";
let st = U.store.get("lw27", null) || {list: reg, leave: 10, weekend: U.tzRegion === "middle-east" ? "56" : "60", off: [], custom: []};
$("#lwList").value = st.list; $("#lwLeave").value = st.leave; $("#lwWeekend").value = st.weekend;

const holidays = () => [...LISTS[st.list].days.map(([d, n]) => ({d: YEAR + "-" + d, n})), ...st.custom].sort((a, b) => a.d < b.d ? -1 : 1);
const weekendSet = () => new Set(st.weekend === "56" ? [5, 6] : st.weekend === "0" ? [0] : [6, 0]);

const plan = () => {
  const we = weekendSet(), hol = new Map();
  holidays().forEach(h => { if (!st.off.includes(h.d)) hol.set(idxOf(h.d), h.n); });
  const type = [...Array(N).keys()].map(i => we.has(dow(i)) ? "w" : hol.has(i) ? "h" : "d"); // d = workday
  const isWork = i => i < 0 || i >= N || type[i] === "d";
  const budget = Math.max(0, Math.min(40, Math.round(+st.leave || 0))), cap = Math.min(budget, 9);
  // candidate breaks: maximal stretches [s,e] (day before and after are workdays) costing 1..cap leave days
  const C = [];
  for (let s = 0; s < N; s++) {
    if (!isWork(s - 1)) continue;
    let cost = 0;
    for (let e = s; e < N; e++) {
      if (type[e] === "d") cost++;
      if (cost > cap) break;
      if (cost > 0 && isWork(e + 1) && e - s + 1 >= 3) {
        const len = e - s + 1, hasHol = [...Array(len).keys()].some(k => type[s + k] === "h");
        // only breaks that use a holiday (any break if there are no holidays); longer breaks score more than their length
        if (hasHol || !hol.size) C.push({s, e, cost, len, val: Math.round(Math.pow(len, 1.3) * 1000) * 10 - cost});
      }
    }
  }
  C.sort((a, b) => a.e - b.e);
  // p[k] = number of candidates that end at least two days before C[k] starts (a workday must sit between breaks)
  const ends = C.map(c => c.e), p = C.map(c => { let lo = 0, hi = C.length; while (lo < hi) { const m = (lo + hi) >> 1; if (ends[m] <= c.s - 2) lo = m + 1; else hi = m; } return lo; });
  const B = budget + 1, f = new Float64Array((C.length + 1) * B);
  for (let k = 1; k <= C.length; k++) { const c = C[k - 1];
    for (let b = 0; b < B; b++) { let v = f[(k - 1) * B + b]; if (c.cost <= b) v = Math.max(v, f[p[k - 1] * B + b - c.cost] + c.val); f[k * B + b] = v; } }
  let b = budget; const best = f[C.length * B + budget]; while (b > 0 && f[C.length * B + b - 1] === best) b--;
  const pick = []; for (let k = C.length; k > 0;) { const c = C[k - 1];
    if (c.cost <= b && f[k * B + b] === f[p[k - 1] * B + b - c.cost] + c.val && f[k * B + b] !== f[(k - 1) * B + b]) { pick.push(c); b -= c.cost; k = p[k - 1]; } else k--; }
  pick.reverse();
  // natural long weekends: 3+ days off in a row with no leave
  const free = []; for (let i = 0; i < N;) { if (type[i] === "d") { i++; continue; } let j = i; while (j + 1 < N && type[j + 1] !== "d") j++; if (j - i + 1 >= 3 && [...Array(j - i + 1).keys()].some(k => type[i + k] === "h")) free.push({s: i, e: j}); i = j + 1; }
  const freeOnly = free.filter(f => !pick.some(c => c.s <= f.e && f.s <= c.e));
  return {type, hol, pick, free: freeOnly, used: pick.reduce((a, c) => a + c.cost, 0), days: pick.reduce((a, c) => a + c.len, 0), budget};
};

const holChips = () => {
  const we = weekendSet();
  $("#lwHols").innerHTML = holidays().map(h => { const i = idxOf(h.d), onWe = we.has(dow(i)), off = st.off.includes(h.d), cust = st.custom.some(c => c.d === h.d);
    return `<button type="button" class="kw hol${off ? "" : " ok"}${onWe ? " we" : ""}" data-d="${h.d}" aria-pressed="${!off}" title="${onWe ? "Falls on a weekend" : ""}">${short(i)} · ${U.esc(h.n)}${cust ? ' <span data-del="' + h.d + '" aria-label="Remove">×</span>' : ""}</button>`; }).join("") || '<p class="note">No holidays yet. Add your company\'s list on the left.</p>';
};

let last = null;
const render = () => {
  U.store.set("lw27", st);
  holChips();
  const r = last = plan(), L = LISTS[st.list].label;
  $("#lwHead").textContent = r.used ? `${r.used} leave day${r.used > 1 ? "s" : ""} → ${r.days} days off` : "No leave plan yet";
  $("#lwSub").textContent = r.used ? `${r.pick.length} breaks in 2027 using ${L}, averaging ${(r.days / r.used).toFixed(1)} days off for every leave day.${r.used < r.budget ? ` You'll still have ${r.budget - r.used} leave day${r.budget - r.used > 1 ? "s" : ""} spare.` : ""}` + (r.free.length ? ` Plus ${r.free.length} long weekend${r.free.length > 1 ? "s" : ""} you get without any leave.` : "")
    : "Add at least one leave day to see your plan.";
  $("#lwBreaks").innerHTML = r.pick.map(c => {
    const leaves = [], hols = [];
    for (let i = c.s; i <= c.e; i++) { if (r.type[i] === "d") leaves.push(short(i)); if (r.type[i] === "h") hols.push(r.hol.get(i)); }
    return `<div class="brk card"><b class="x">${range(c.s, c.e)}</b><span class="len">${c.len} days off</span><span>Take ${c.cost === 1 ? "1 day" : c.cost + " days"}: ${leaves.join(", ")}</span>${hols.length ? `<small>${U.esc(hols.join(" + "))}</small>` : "<small>Weekend break</small>"}</div>`; }).join("");
  // calendar
  const inBreak = new Set(); r.pick.forEach(c => { for (let i = c.s; i <= c.e; i++) inBreak.add(i); });
  const leaveDays = new Set([...inBreak].filter(i => r.type[i] === "d"));
  let html = "";
  for (let m = 0; m < 12; m++) {
    const first = idxOf(`${YEAR}-${String(m + 1).padStart(2, "0")}-01`), dim = new Date(Date.UTC(YEAR, m + 1, 0)).getUTCDate(), lead = (dow(first) + 6) % 7;
    let cells = '<i></i>'.repeat(lead);
    for (let d = 0; d < dim; d++) { const i = first + d, t = leaveDays.has(i) ? "l" : r.type[i];
      cells += `<i class="${t}${inBreak.has(i) ? " in" : ""}" title="${short(i)}${r.hol.has(i) ? ": " + U.esc(r.hol.get(i)) : ""}">${d + 1}</i>`; }
    html += `<div class="mon"><b>${new Date(Date.UTC(YEAR, m, 1)).toLocaleDateString("en-GB", {month: "long", timeZone: "UTC"})}</b><div class="dg"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>${cells}</div></div>`;
  }
  $("#lwYear").innerHTML = html;
  refresh && refresh();
};

const shareData = () => {
  const r = last; if (!r || !r.used) return null;
  const top = [...r.pick].sort((a, b) => b.len - a.len || a.s - b.s).slice(0, 4).sort((a, b) => a.s - b.s);
  const card = {color: "#FFD43B", kicker: "My 2027 leave plan", big: `${r.days} days off`, sub: `from just ${r.used} leave days, using ${LISTS[st.list].label}.`,
    rows: top.map(c => [`Take ${c.cost} day${c.cost > 1 ? "s" : ""} off`, `${range(c.s, c.e)} · ${c.len} days`]), foot: "Plan yours free at"};
  const text = `I turned ${r.used} leave days into ${r.days} days off in 2027. Plan yours:`;
  return {text, card, url: S.linkWith({card, text}), file: "my-2027-leave-plan"};
};
const refresh = S.shareBar($("#lwShare"), shareData);

$("#lwList").addEventListener("change", e => { st.list = e.target.value; st.off = []; render(); });
$("#lwLeave").addEventListener("input", e => { st.leave = e.target.value; render(); });
$("#lwWeekend").addEventListener("change", e => { st.weekend = e.target.value; render(); });
$("#lwHols").addEventListener("click", e => {
  const del = e.target.closest("[data-del]"); if (del) { st.custom = st.custom.filter(c => c.d !== del.dataset.del); render(); return; }
  const b = e.target.closest("[data-d]"); if (!b) return; const d = b.dataset.d;
  st.off = st.off.includes(d) ? st.off.filter(x => x !== d) : [...st.off, d]; render();
});
$("#lwAdd").addEventListener("click", () => {
  const d = $("#lwAddDate").value; if (!d || !d.startsWith(YEAR + "-")) return U.toast("Pick a date in 2027");
  if (holidays().some(h => h.d === d)) return U.toast("That date is already a holiday");
  st.custom.push({d, n: ($("#lwAddName").value.trim() || "Holiday").slice(0, 40)}); $("#lwAddName").value = ""; render();
});
render();
})();
