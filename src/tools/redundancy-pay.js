/* UK statutory redundancy pay and Australia NES redundancy pay (data-country on #rpTool). */
(() => {
const {$, n, money, stats, bind} = PAY, C = $("#rpTool").dataset.country;
const uk = () => {
  const age = Math.round(n("#rpAge", 16, 80)), yrs = Math.floor(n("#rpYears", 0, 60)), wk = n("#rpWeek"), ni = $("#rpRegion").value === "ni", capW = ni ? 783 : 751;
  const pay = Math.min(wk, capW), counted = Math.min(yrs, 20, Math.max(0, age - 15));
  if (yrs < 2) { $("#rpHead").textContent = "Not eligible"; $("#rpSub").textContent = "You need at least 2 full years with this employer to get statutory redundancy pay."; $("#rpStats").innerHTML = ""; return; }
  let weeks = 0, a = 0, b = 0, c = 0;
  for (let k = 1; k <= counted; k++) { const at = age - k; const m = at < 22 ? 0.5 : at < 41 ? 1 : 1.5; weeks += m; if (m === 0.5) a++; else if (m === 1) b++; else c++; }
  const amt = weeks * pay;
  $("#rpHead").textContent = money(amt, "GBP", 0);
  $("#rpSub").textContent = `${weeks} weeks' pay × ${money(pay, "GBP", 0)} a week${wk > capW ? ` (your pay is capped at ${money(capW, "GBP", 0)})` : ""}.`;
  stats($("#rpStats"), [[`${weeks} weeks`, "total weeks' pay"], [`${c} × 1.5`, "years worked aged 41 or over"], [`${b} × 1`, "years worked aged 22 to 40"], [`${a} × 0.5`, "years worked under 22"]]);
  $("#rpNote").textContent = yrs > 20 ? "Only your last 20 years count." : "";
};
const AU = [[1, 4], [2, 6], [3, 7], [4, 8], [5, 10], [6, 11], [7, 13], [8, 14], [9, 16], [10, 12]];
const au = () => {
  const y = n("#rpYears", 0, 60) + n("#rpMonths", 0, 11) / 12, wk = n("#rpWeek"), small = $("#rpSmall").checked, casual = $("#rpCasual").checked;
  const band = [...AU].reverse().find(([min]) => y >= min);
  if (small || casual || !band) {
    $("#rpHead").textContent = "No NES redundancy pay";
    $("#rpSub").textContent = small ? "Small business employers (fewer than 15 employees) don't have to pay it under the NES, though some awards do." : casual ? "Casual employees aren't covered by NES redundancy pay." : "You need at least 1 year of continuous service.";
    $("#rpStats").innerHTML = ""; return;
  }
  const amt = band[1] * wk;
  $("#rpHead").textContent = money(amt, "AUD", 0);
  $("#rpSub").textContent = `${band[1]} weeks at your base rate of ${money(wk, "AUD", 0)} a week, for ${Math.floor(y)} year${Math.floor(y) === 1 ? "" : "s"} of service.`;
  stats($("#rpStats"), AU.map(([min, w], i) => [`${w} weeks`, i < AU.length - 1 ? `${min} to ${min + 1} years` : "10 years or more", band[0] === min]));
};
const ie = () => {
  const y = n("#rpYears", 0, 60) + n("#rpDays", 0, 364) / 365, wk = n("#rpWeek"), pay = Math.min(wk, 600);
  if (y < 2) { $("#rpHead").textContent = "Not eligible"; $("#rpSub").textContent = "You need at least 104 weeks (2 years) of continuous service with this employer."; $("#rpStats").innerHTML = ""; return; }
  const weeks = 2 * y + 1, amt = weeks * pay;
  $("#rpHead").textContent = money(amt, "EUR", 0);
  $("#rpSub").textContent = `${weeks.toFixed(2)} weeks' pay × ${money(pay, "EUR", 0)} a week${wk > 600 ? " (your pay is capped at €600)" : ""}. Statutory redundancy is tax-free.`;
  stats($("#rpStats"), [[`${(2 * y).toFixed(2)} weeks`, `2 weeks for each of your ${y.toFixed(2)} years`], ["1 week", "the bonus week everyone gets"], [money(pay, "EUR", 0), "weekly pay used (capped at €600)"], [money(amt, "EUR", 0), "total, tax-free", true]]);
};
bind({uk, au, ie}[C]);
})();
