/* Meeting cost calculator with a live ticker. */
(() => {
const U = window.MHU, S = U.share, $ = s => document.querySelector(s);
const PAY = {USD: 85000, EUR: 55000, GBP: 45000, INR: 1200000, CAD: 80000, AUD: 95000, SGD: 80000, AED: 200000, ZAR: 450000, JPY: 6000000, BRL: 120000};
const saved = U.store.get("meetcost", null);
$("#mcCcy").value = saved?.ccy || U.ccy;
$("#mcPay").value = saved?.pay || PAY[$("#mcCcy").value];
if (saved) { $("#mcPeople").value = saved.people; $("#mcMins").value = saved.mins; $("#mcRepeat").value = saved.repeat; $("#mcHours").value = saved.hours; }
const money = (n, d = 0) => { const c = $("#mcCcy").value; try { return new Intl.NumberFormat(c === "INR" ? "en-IN" : undefined, {style: "currency", currency: c, maximumFractionDigits: d, minimumFractionDigits: d}).format(n); } catch (e) { return c + " " + n.toFixed(d); } };
const v = (id, lo, hi) => Math.min(hi, Math.max(lo, +$(id).value || 0));
const perSecond = () => v("#mcPeople", 1, 500) * v("#mcPay", 0, 1e12) / v("#mcHours", 500, 3500) / 3600;

let last;
const render = () => {
  const people = v("#mcPeople", 1, 500), mins = v("#mcMins", 1, 600), repeat = +$("#mcRepeat").value, ps = perSecond(), cost = ps * mins * 60;
  U.store.set("meetcost", {ccy: $("#mcCcy").value, pay: $("#mcPay").value, people: $("#mcPeople").value, mins: $("#mcMins").value, repeat: $("#mcRepeat").value, hours: $("#mcHours").value});
  const hrs = people * mins / 60;
  last = {people, mins, repeat, cost, perMin: ps * 60, hrs, year: cost * repeat};
  $("#mcHead").textContent = money(cost);
  $("#mcSub").textContent = `${people} people for ${mins} minutes. That's ${hrs % 1 ? hrs.toFixed(1) : hrs} hours of combined work time.`;
  const often = {250: "every workday", 52: "every week", 26: "every two weeks", 12: "every month"}[repeat];
  $("#mcStats").innerHTML = [
    [money(ps * 60, ps * 60 < 10 ? 2 : 0), "per minute"],
    [money(ps * 3600 / people), "per person, per hour"],
    repeat ? [money(cost * repeat), `a year, held ${often}`] : [money(cost * 52), "a year, if it were weekly"],
    repeat ? [`${Math.round(hrs * repeat).toLocaleString()} hours`, "of work time a year"] : [money(cost * 250), "a year, if it were daily"],
  ].map(([b, s]) => `<div class="counter"><b>${b}</b><small>${s}</small></div>`).join("");
  refresh();
};

const shareData = () => {
  const r = last; if (!r) return null;
  const rows = [["People in the room", `${r.people}`], ["Length", `${r.mins} minutes`], ["Cost per minute", money(r.perMin, r.perMin < 10 ? 2 : 0)]];
  if (r.repeat) rows.push(["Over a year", money(r.year)]);
  const card = {color: "#FF9F5A", kicker: "This meeting cost", big: money(r.cost), sub: "in salary alone. Could it have been an email?", rows, foot: "Price your next meeting at"};
  const text = `This ${r.mins}-minute meeting with ${r.people} people cost ${money(r.cost)} in salary. Could it have been an email?`;
  return {text, card, url: S.linkWith({card, text}), file: "meeting-cost"};
};
const refresh = S.shareBar($("#mcShare"), shareData);

// live ticker
let t0 = 0, raf = 0;
const tick = () => {
  const s = (performance.now() - t0) / 1000;
  $("#mcLive").textContent = money(perSecond() * s, 2);
  $("#mcClock").textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  raf = requestAnimationFrame(tick);
};
$("#mcStart").addEventListener("click", () => { t0 = performance.now(); $("#mcStart").hidden = true; $("#mcStop").hidden = false; tick(); });
$("#mcStop").addEventListener("click", () => {
  cancelAnimationFrame(raf); $("#mcStart").hidden = false; $("#mcStop").hidden = true; $("#mcStart").textContent = "Start again";
  const mins = Math.max(1, Math.round((performance.now() - t0) / 60000)); $("#mcMins").value = mins; render(); U.toast(`Meeting length set to ${mins} minute${mins > 1 ? "s" : ""}`);
});
$("#mcLive").textContent = money(0, 2);
$("#mcCcy").addEventListener("change", () => { $("#mcPay").value = PAY[$("#mcCcy").value]; render(); });
["#mcPeople", "#mcMins", "#mcPay", "#mcHours"].forEach(id => $(id).addEventListener("input", render));
$("#mcRepeat").addEventListener("change", render);
render();
})();
