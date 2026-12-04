/* Small helpers for the country pay calculators. */
window.PAY = {
  $: s => document.querySelector(s),
  n: (id, lo = 0, hi = 1e12) => Math.min(hi, Math.max(lo, +document.querySelector(id).value || 0)),
  money: (x, ccy, dp) => { try { return new Intl.NumberFormat(ccy === "INR" ? "en-IN" : ccy === "AED" ? "en-AE" : ccy === "GBP" ? "en-GB" : ccy === "AUD" ? "en-AU" : ccy === "SGD" ? "en-SG" : ccy === "CAD" ? "en-CA" : ccy === "NZD" ? "en-NZ" : ccy === "EUR" ? "en-IE" : "en-US",
    {style: "currency", currency: ccy, maximumFractionDigits: dp ?? (Math.abs(x) < 1000 ? 2 : 0), minimumFractionDigits: dp ?? 0}).format(x); } catch (e) { return ccy + " " + Math.round(x).toLocaleString(); } },
  stats: (el, rows) => { el.innerHTML = rows.map(([b, s, on]) => `<div class="counter${on ? " on" : ""}"><b>${b}</b><small>${s}</small></div>`).join(""); },
  // grow a pot: yearly contributions c(yearIndex), return r, n years; contributions added through the year (half a year's growth)
  project: (start, years, r, c) => { let pot = start; const rows = []; for (let i = 0; i < years; i++) { const add = c(i); pot = pot * (1 + r) + add * (1 + r / 2); rows.push(pot); } return {pot, rows}; },
  bind: fn => { document.querySelectorAll("#try input, #try select").forEach(x => x.addEventListener("input", fn)); fn(); },
};
