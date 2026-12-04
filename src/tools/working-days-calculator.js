(() => {
const $ = s => document.querySelector(s), DAY = 864e5;
// 2027 public holidays (same sources as the long weekend planner); custom dates can be added for any year
const LISTS = Object.fromEntries([...Object.entries(window.HOLIDAYS).map(([k, v]) => [k, v.days.map(([d]) => "2027-" + d)]), ["none", []]]);
const t = s => Date.parse(s + "T00:00:00Z"), iso = n => new Date(n).toISOString().slice(0, 10);
const nice = n => new Date(n).toLocaleDateString("en-GB", {weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC"});
const today = new Date(), td = iso(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
$("#wdFrom").value = td; $("#wdTo").value = iso(t(td) + 30 * DAY); $("#wdStart").value = td;
$("#wdList").innerHTML = Object.entries(window.HOLIDAYS).map(([k, v]) => `<option value="${k}">${v.name}: ${v.note}</option>`).join("") + '<option value="none">None</option>';
$("#wdList").value = window.HOLIDAY_DEFAULT;
const setup = () => {
  const we = new Set(($("#wdWeekend").value).split(",").map(Number));
  const hol = new Set([...LISTS[$("#wdList").value], ...$("#wdCustom").value.split(/[\s,]+/).filter(s => /^\d{4}-\d{2}-\d{2}$/.test(s))]);
  const isWork = n => !we.has(new Date(n).getUTCDay()) && !hol.has(iso(n));
  return {we, hol, isWork};
};
const calc = () => {
  const {we, hol, isWork} = setup();
  // between two dates
  let a = t($("#wdFrom").value), b = t($("#wdTo").value);
  if (!isNaN(a) && !isNaN(b)) {
    if (b < a) [a, b] = [b, a];
    const incl = $("#wdIncl").checked; let work = 0, wkend = 0, hols = 0, total = 0;
    if ((b - a) / DAY > 3700) { $("#wdHead").textContent = "Pick dates within 10 years"; } else {
      for (let n = incl ? a : a + DAY; n <= b; n += DAY) { total++; if (we.has(new Date(n).getUTCDay())) wkend++; else if (hol.has(iso(n))) hols++; else work++; }
      $("#wdHead").textContent = `${work.toLocaleString()} working day${work === 1 ? "" : "s"}`;
      $("#wdSub").textContent = `${total.toLocaleString()} days in total: ${wkend} weekend days and ${hols} holiday${hols === 1 ? "" : "s"} taken off.`;
    }
  }
  // add N working days
  const s = t($("#wdStart").value), k = Math.round(+$("#wdAdd").value || 0);
  if (!isNaN(s) && Math.abs(k) <= 2000) {
    let n = s, left = Math.abs(k), dir = k < 0 ? -1 : 1; while (left > 0) { n += dir * DAY; if (isWork(n)) left--; }
    $("#wdResult").textContent = k ? `${Math.abs(k)} working day${Math.abs(k) === 1 ? "" : "s"} ${k < 0 ? "before" : "after"} ${nice(s)} is ${nice(n)}.` : "";
  }
};
document.querySelectorAll("#try input, #try select, #try textarea").forEach(x => x.addEventListener("input", calc)); calc();
})();
