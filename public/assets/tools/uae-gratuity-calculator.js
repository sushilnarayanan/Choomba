(() => {
const {$, n, money, stats, bind} = PAY, AED = x => money(x, "AED", 0), DAY = 864e5;
const today = new Date(); $("#ugEnd").value = today.toISOString().slice(0, 10);
const calc = () => {
  const basic = n("#ugBasic"), s = Date.parse($("#ugStart").value), e = Date.parse($("#ugEnd").value), unpaid = n("#ugUnpaid", 0, 10000);
  if (isNaN(s) || isNaN(e) || e < s) { $("#ugHead").textContent = "Check your dates"; $("#ugSub").textContent = "The last working day must be after the joining date."; $("#ugStats").innerHTML = ""; return; }
  const days = Math.max(0, (e - s) / DAY + 1 - unpaid), years = days / 365, daily = basic / 30;
  if (years < 1) { $("#ugHead").textContent = "Not eligible yet"; $("#ugSub").textContent = `Gratuity starts after one full year of continuous service. You have ${Math.floor(days)} days.`; $("#ugStats").innerHTML = ""; return; }
  const d1 = Math.min(years, 5) * 21, d2 = Math.max(0, years - 5) * 30, raw = (d1 + d2) * daily, cap = basic * 24, amt = Math.min(raw, cap);
  $("#ugHead").textContent = AED(amt);
  $("#ugSub").textContent = `for ${years.toFixed(2)} years of service on a basic salary of ${AED(basic)} a month.${raw > cap ? " Capped at two years' basic salary." : ""}`;
  stats($("#ugStats"), [[AED(daily), "daily basic wage (basic ÷ 30)"], [`${d1.toFixed(1)} days`, `for the first ${Math.min(years, 5).toFixed(2)} years at 21 days a year`],
    [`${d2.toFixed(1)} days`, d2 ? `for ${(years - 5).toFixed(2)} years after year 5 at 30 days a year` : "after year 5 (none yet)"], [AED(cap), "the most you can get: 2 years' basic"]]);
};
bind(calc);
})();
