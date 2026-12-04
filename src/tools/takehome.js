/* Take-home pay after tax for the UK, Australia, New Zealand, Ireland and Singapore (data-country on #thTool).
   Rates: UK 2026/27 (GOV.UK, gov.scot), Australia 2026-27 (ATO), NZ 2026/27 (IRD), Ireland 2026 and 2027 (Revenue, Budget 2027), Singapore YA2027 rates and CPF (IRAS, CPF Board). */
(() => {
const {$, n, money} = PAY, C = $("#thTool").dataset.country;
const band = (x, bands) => { let tax = 0, prev = 0; for (const [top, rate] of bands) { if (x > prev) tax += (Math.min(x, top) - prev) * rate; prev = top; } return tax; };
const CCY = {uk: "GBP", au: "AUD", nz: "NZD", ie: "EUR", sg: "SGD"}[C], m = x => money(x, CCY, 0);
const BIG = 1e15;

const uk = () => {
  const gross = n("#thSalary"), pen = n("#thPension", 0, 60) / 100, scot = $("#thRegion").value === "scot";
  const pay = gross * (1 - pen);                        // pension by salary sacrifice comes off before tax and NI
  const pa = Math.max(0, 12570 - Math.max(0, pay - 100000) / 2), ti = Math.max(0, pay - pa);
  // bands are on taxable income (pay minus the Personal Allowance); the top band starts at £125,140 of taxable income
  const tax = scot ? band(ti, [[3967, 0.19], [16956, 0.20], [31092, 0.21], [62430, 0.42], [125140, 0.45], [BIG, 0.48]])
                   : band(ti, [[37700, 0.20], [125140, 0.40], [BIG, 0.45]]);
  const ni = band(pay, [[12570, 0], [50270, 0.08], [BIG, 0.02]]);
  return {gross, rows: [["Income tax", tax], ["National Insurance", ni], ["Pension (salary sacrifice)", gross * pen]], net: pay - tax - ni,
          note: pay > 100000 ? "Your Personal Allowance shrinks by £1 for every £2 over £100,000, so part of your pay is taxed at an effective 60%." : ""};
};
const au = () => {
  const gross = n("#thSalary"), ti = gross;   // Medicare low-income thresholds are the 2025-26 figures until the 2026-27 ones are published
  let tax = band(ti, [[18200, 0], [45000, 0.15], [135000, 0.30], [190000, 0.37], [BIG, 0.45]]);
  const lito = ti <= 37500 ? 700 : ti <= 45000 ? 700 - (ti - 37500) * 0.05 : ti <= 66667 ? 325 - (ti - 45000) * 0.015 : 0;
  tax = Math.max(0, tax - Math.max(0, lito));
  const lo = 28011, hi = 35013, med = ti <= lo ? 0 : ti <= hi ? (ti - lo) * 0.1 : ti * 0.02;
  return {gross, rows: [["Income tax (after the low income tax offset)", tax], ["Medicare levy", med]], net: gross - tax - med,
          extra: [["Super your employer adds on top (12%)", gross * 0.12]], note: ""};
};
const nz = () => {
  const gross = n("#thSalary"), ks = +$("#thKs").value / 100;
  const tax = band(gross, [[15600, 0.105], [53500, 0.175], [78100, 0.30], [180000, 0.33], [BIG, 0.39]]);
  const acc = Math.min(gross, 156641) * 0.0175, kiwi = gross * ks;
  return {gross, rows: [["PAYE income tax", tax], ["ACC earners' levy (1.75%)", acc], [`KiwiSaver (${$("#thKs").value}%)`, kiwi]], net: gross - tax - acc - kiwi,
          extra: ks ? [["Your employer adds to KiwiSaver (3.5%, before ESCT tax)", gross * 0.035]] : [], note: ""};
};
const IE = {2026: {band: 44000, credits: 4000, usc2: 28700, prsi: 0.042 * 0.75 + 0.0435 * 0.25}, 2027: {band: 46500, credits: 4250, usc2: 30300, prsi: 0.0435 * 0.75 + 0.045 * 0.25}};
const ie = () => {
  const gross = n("#thSalary"), k = IE[$("#thYear").value], ae = $("#thAe").checked;
  const tax = Math.max(0, band(gross, [[k.band, 0.20], [BIG, 0.40]]) - k.credits);
  const usc = gross <= 13000 ? 0 : band(gross, [[12012, 0.005], [k.usc2, 0.02], [70044, 0.03], [BIG, 0.08]]);
  const prsi = gross / 52 <= 352 ? 0 : gross * k.prsi, my = ae ? gross * 0.015 : 0;
  return {gross, rows: [["Income tax (after credits)", tax], ["USC", usc], ["PRSI", prsi], ["MyFutureFund pension (1.5%)", my]], net: gross - tax - usc - prsi - my,
          extra: ae ? [["Your employer adds to MyFutureFund (1.5%)", Math.min(gross, 80000) * 0.015], ["The State adds", Math.min(gross, 80000) * 0.005]] : [], note: ""};
};
const CPF = {2026: [[55, 20], [60, 18], [65, 12.5], [70, 7.5], [999, 5]], 2027: [[55, 20], [60, 19], [65, 13], [70, 7.5], [999, 5]]};
const sg = () => {
  const gross = n("#thSalary"), age = n("#thAge", 15, 99), yr = $("#thYear").value, pr = $("#thRes").value;
  const ee = pr === "foreign" ? 0 : CPF[yr].find(([max]) => age <= max)[1] / 100;
  const cpf = Math.floor(Math.min(gross / 12, 8000) * ee) * 12;
  const chargeable = Math.max(0, gross - cpf - (age < 55 ? 1000 : age < 60 ? 6000 : 8000));
  const tax = band(chargeable, [[20000, 0], [30000, 0.02], [40000, 0.035], [80000, 0.07], [120000, 0.115], [160000, 0.15], [200000, 0.18], [240000, 0.19], [280000, 0.195], [320000, 0.20], [500000, 0.22], [1000000, 0.23], [BIG, 0.24]]);
  return {gross, rows: [["CPF (your share)", cpf], ["Income tax, paid once a year", tax]], net: gross - cpf - tax,
          note: pr === "foreign" ? "Foreigners on an Employment Pass don't pay CPF." : "Singapore income tax isn't taken from your monthly pay. You pay it the following year, so set this amount aside."};
};

const calc = () => {
  const r = {uk, au, nz, ie, sg}[C](), g = r.gross || 1, eff = 1 - r.net / g;
  $("#thHead").textContent = m(r.net / 12);
  $("#thSub").textContent = `a month after tax, from ${m(r.gross)} a year. That's ${m(r.net)} a year or ${m(r.net / 52)} a week.`;
  PAY.stats($("#thStats"), [...r.rows.filter(([, v]) => v > 0).map(([l, v]) => [m(v), l + " a year"]), [`${(eff * 100).toFixed(1)}%`, "of your pay goes on deductions", true], ...(r.extra || []).map(([l, v]) => [m(v), l])]);
  const parts = [["Take-home", r.net, "var(--mint)"], ...r.rows.filter(([, v]) => v > 0).map(([l, v], i) => [l, v, ["var(--org)", "var(--lav)", "var(--yel)", "var(--pink)"][i]])];
  $("#thBar").innerHTML = parts.map(([l, v, c]) => `<span style="width:${Math.max(0, v / g * 100)}%;background:${c}" title="${MHU.esc(l)}: ${m(v)}"></span>`).join("");
  $("#thLegend").innerHTML = parts.map(([l, v, c]) => `<span><i style="background:${c}"></i>${MHU.esc(l.replace(/ \(.*\)/, ""))}: ${Math.round(v / g * 100)}%</span>`).join("");
  $("#thNote").textContent = r.note || "";
};
PAY.bind(calc);
})();
