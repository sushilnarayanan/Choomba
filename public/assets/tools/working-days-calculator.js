(() => {
const $ = s => document.querySelector(s), DAY = 864e5;
// 2027 public holidays (same sources as the long weekend planner); custom dates can be added for any year
const LISTS = {
  india: ["2027-01-26","2027-03-10","2027-03-23","2027-03-26","2027-04-15","2027-04-19","2027-05-17","2027-05-20","2027-06-16","2027-08-15","2027-08-25","2027-10-02","2027-10-09","2027-10-29","2027-11-14","2027-12-25"],
  us: ["2027-01-01","2027-01-18","2027-02-15","2027-05-31","2027-06-18","2027-07-05","2027-09-06","2027-10-11","2027-11-11","2027-11-25","2027-12-24","2027-12-31"],
  uk: ["2027-01-01","2027-03-26","2027-03-29","2027-05-03","2027-05-31","2027-08-30","2027-12-27","2027-12-28"], none: []};
const t = s => Date.parse(s + "T00:00:00Z"), iso = n => new Date(n).toISOString().slice(0, 10);
const nice = n => new Date(n).toLocaleDateString("en-GB", {weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC"});
const today = new Date(), td = iso(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
$("#wdFrom").value = td; $("#wdTo").value = iso(t(td) + 30 * DAY); $("#wdStart").value = td;
$("#wdList").value = MHU.tzRegion === "us" ? "us" : MHU.tzRegion === "uk" ? "uk" : MHU.tzRegion === "india" ? "india" : "none";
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
