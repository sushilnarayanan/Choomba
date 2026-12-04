(() => {
const $ = s => document.querySelector(s), inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
const NEW_METROS = ["Bengaluru", "Hyderabad", "Pune", "Ahmedabad"];
const calc = () => {
  const basic = Math.max(0, +$("#hrBasic").value || 0), hra = Math.max(0, +$("#hrHra").value || 0), rent = Math.max(0, +$("#hrRent").value || 0), months = Math.min(12, Math.max(1, +$("#hrMonths").value || 12));
  const fy = $("#hrFy").value, city = $("#hrCity").value;
  const metro = city === "metro4" || (city === "metro8" && fy === "2026");
  const pct = metro ? 0.5 : 0.4;
  const a = hra * months, b = Math.max(0, rent - 0.1 * basic) * months, c = basic * pct * months, ex = Math.min(a, b, c);
  $("#hrHead").textContent = inr(ex);
  $("#hrSub").textContent = `of your ${inr(a)} HRA is tax-free for the year. ${inr(a - ex)} is taxable.`;
  const rows = [["HRA you received", a], ["Rent paid minus 10% of basic", b], [`${metro ? 50 : 40}% of basic (${metro ? "metro" : "non-metro"})`, c]];
  const min = Math.min(a, b, c);
  $("#hrRows").innerHTML = rows.map(([l, x]) => `<div class="counter${x === min ? " on" : ""}"><b>${inr(x)}</b><small>${l}${x === min ? " · lowest, so this is your exemption" : ""}</small></div>`).join("");
  $("#hrCityNote").textContent = city === "metro8" && fy === "2025" ? `${NEW_METROS.join(", ")} count as metros only from 1 April 2026. For 2025-26 they use 40%.` : "";
  $("#hrLandlord").textContent = rent * months > 100000 ? "Your rent is over ₹1 lakh a year, so your employer will ask for your landlord's PAN." : "";
};
document.querySelectorAll("#try input, #try select").forEach(x => x.addEventListener("input", calc)); calc();
})();
