(() => {
const $ = s => document.querySelector(s);
$("#hsCcy").value = MHU.ccy;
const money = n => { const c = $("#hsCcy").value; try { return new Intl.NumberFormat(c === "INR" ? "en-IN" : undefined, {style: "currency", currency: c, maximumFractionDigits: n < 100 ? 2 : 0}).format(n); } catch (e) { return c + " " + n.toFixed(2); } };
const calc = () => {
  const amt = Math.max(0, +$("#hsAmt").value || 0), per = $("#hsPer").value, hpw = Math.max(1, +$("#hsHours").value || 40), dpw = Math.max(1, +$("#hsDays").value || 5), wks = Math.max(1, +$("#hsWeeks").value || 52);
  const perYear = {hour: hpw * wks, day: dpw * wks, week: wks, month: 12, year: 1}[per], year = amt * perYear;
  const rows = [["Per hour", year / (hpw * wks)], ["Per day", year / (dpw * wks)], ["Per week", year / wks], ["Per month", year / 12], ["Per year", year]];
  $("#hsStats").innerHTML = rows.map(([l, x]) => `<div class="counter${l.toLowerCase().endsWith(per) ? " on" : ""}"><b>${money(x)}</b><small>${l}</small></div>`).join("");
};
document.querySelectorAll("#try input, #try select").forEach(x => x.addEventListener("input", calc)); calc();
})();
