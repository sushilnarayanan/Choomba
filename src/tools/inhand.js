/* India in-hand salary from CTC, tax year 2026-27, under both regimes.
   New regime: slabs 4/8/12/16/20/24 lakh, standard deduction 75,000, 87A rebate up to 12 lakh taxable (with marginal relief).
   Old regime: slabs 2.5/5/10 lakh, standard deduction 50,000, 87A rebate up to 5 lakh, 80C capped at 1.5 lakh.
   Surcharge 10% / 15% / 25% (old regime 37% above 5 crore) with marginal relief, then 4% cess. Budget 2026 left all of this unchanged. */
(() => {
const {$, n, money} = PAY, r = x => money(x, "INR", 0), BIG = 1e15;
const band = (x, b) => { let t = 0, p = 0; for (const [top, rate] of b) { if (x > p) t += (Math.min(x, top) - p) * rate; p = top; } return t; };
const NEW = [[400000, 0], [800000, 0.05], [1200000, 0.10], [1600000, 0.15], [2000000, 0.20], [2400000, 0.25], [BIG, 0.30]];
const OLD = [[250000, 0], [500000, 0.05], [1000000, 0.20], [BIG, 0.30]];
const surcharge = (ti, tax, slabs, maxRate) => {
  const steps = [[5e6, 0.10], [1e7, 0.15], [2e7, 0.25], [5e7, 0.37]].filter(([, s]) => s <= maxRate);
  let rate = 0, at = 0; for (const [th, s] of steps) if (ti > th) { rate = s; at = th; }
  if (!rate) return 0;
  const prevRate = (steps.filter(([th]) => th < at).pop() || [0, 0])[1];
  const capAtThreshold = band(at, slabs) * (1 + prevRate) + (ti - at);   // marginal relief: no more than the income above the threshold
  return Math.max(0, Math.min(tax * rate, capAtThreshold - tax));
};
const taxNew = ti => { let t = band(ti, NEW); if (ti <= 1200000) t = 0; else t = Math.min(t, ti - 1200000); return (t + surcharge(ti, t, NEW, 0.25)) * 1.04; };
const taxOld = ti => { let t = band(ti, OLD); if (ti <= 500000) t = 0; return (t + surcharge(ti, t, OLD, 0.37)) * 1.04; };

const calc = () => {
  const ctc = n("#ihCtc"), basic = ctc * n("#ihBasic", 0, 100) / 100, varPay = Math.min(n("#ihVar"), ctc), pt = n("#ihPt", 0, 2500), mode = $("#ihPf").value;
  const pf = mode === "basic" ? basic * 0.12 : mode === "cap" ? Math.min(basic, 180000) * 0.12 : 0;   // 15,000 a month wage ceiling
  const grat = $("#ihGrat").checked ? basic * 0.0481 : 0;
  const gross = Math.max(0, ctc - pf - grat);                // employer PF and gratuity are in CTC but not paid out
  const tNew = taxNew(Math.max(0, gross - 75000));
  const c80 = Math.min(150000, pf + n("#ih80c")), oldDed = 50000 + pt + c80 + n("#ihOther");
  const tOld = taxOld(Math.max(0, gross - oldDed));
  const best = tNew <= tOld ? "new" : "old", tax = best === "new" ? tNew : tOld;
  const monthly = (gross - varPay - pf - pt - tax) / 12;
  $("#ihHead").textContent = r(monthly);
  $("#ihSub").textContent = `in hand each month from a CTC of ${r(ctc)}, under the ${best} regime${varPay ? `, plus ${r(varPay)} variable pay when it's paid (after tax)` : ""}. That's ${Math.round(monthly * 12 / ctc * 100)}% of your CTC.`;
  PAY.stats($("#ihStats"), [
    [r(gross / 12), "gross salary a month"],
    [r(pf / 12), "your PF a month (your employer adds the same)"],
    [r(tNew / 12), `income tax a month, new regime${best === "new" ? " (lower)" : ""}`, best === "new"],
    [r(tOld / 12), `income tax a month, old regime${best === "old" ? " (lower)" : ""}`, best === "old"],
    [r(pt / 12), "professional tax a month"],
    [r(grat), "gratuity in your CTC (paid after 5 years)"]]);
  const diff = Math.abs(tNew - tOld);
  $("#ihNote").textContent = diff < 1 ? "Both regimes cost the same here." : `The ${best} regime saves you ${r(diff)} a year with these numbers.${best === "new" ? " Add your HRA exemption and investments under old regime deductions to check." : ""}`;
};
PAY.bind(calc);
})();
