/* 401(k), UK workplace pension, Australian super, Singapore CPF and Canada CPP/EI (data-country on #rtTool). */
(() => {
const {$, n, money, stats, project, bind} = PAY, C = $("#rtTool").dataset.country;
const big = (pot, ccy) => money(pot, ccy, 0);
const tableRows = (el, rows, age, ccy) => { const step = Math.max(1, Math.ceil(rows.length / 10)); el.innerHTML = rows.length ? `<table><tr><th>Age</th><th>Projected balance</th></tr>${rows.map((p, i) => [age + i + 1, p]).filter((r, i) => i % step === step - 1 || i === rows.length - 1).map(([a, p]) => `<tr><td>${a}</td><td>${big(p, ccy)}</td></tr>`).join("")}</table>` : ""; };

const us = () => {
  const sal = n("#rtSalary"), pct = n("#rtPct", 0, 100) / 100, match = n("#rtMatch", 0, 200) / 100, upTo = n("#rtUpTo", 0, 100) / 100, age = Math.round(n("#rtAge", 18, 80)), ret = Math.max(age + 1, Math.round(n("#rtRet", 19, 85)));
  const r = n("#rtReturn", 0, 20) / 100, g = n("#rtGrow", 0, 20) / 100, bal = n("#rtBal");
  const limit = a => 24500 + (a >= 60 && a <= 63 ? 11250 : a >= 50 ? 8000 : 0);
  const yearAt = i => { const s = sal * Math.pow(1 + g, i), me = Math.min(s * pct, limit(age + i)), er = s * Math.min(pct, upTo) * match; return {me, er, s}; };
  const y0 = yearAt(0), {pot, rows} = project(bal, ret - age, r, i => { const y = yearAt(i); return y.me + y.er; });
  const lost = pct < upTo ? sal * (upTo - pct) * match : 0;
  $("#rtHead").textContent = big(pot, "USD");
  $("#rtSub").textContent = `in your 401(k) at ${ret}, at ${(r * 100).toFixed(1)}% a year. Not adjusted for inflation.`;
  stats($("#rtStats"), [[big(y0.me, "USD"), `you put in this year${sal * pct > limit(age) ? ` (capped at the ${big(limit(age), "USD")} limit)` : ""}`], [big(y0.er, "USD"), "your employer's match this year"],
    [big(limit(age), "USD"), `your 2026 limit at age ${age}`], lost ? [big(lost, "USD"), "free match you're leaving on the table each year", true] : ["Full match", "you're getting all of it", true]]);
  tableRows($("#rtTable"), rows, age, "USD");
};
const uk = () => {
  const sal = n("#rtSalary"), emp = n("#rtPct", 0, 100) / 100, er = n("#rtEr", 0, 100) / 100, basis = $("#rtBasis").value, age = Math.round(n("#rtAge", 16, 80)), ret = Math.max(age + 1, Math.round(n("#rtRet", 17, 85)));
  const r = n("#rtReturn", 0, 20) / 100, g = n("#rtGrow", 0, 20) / 100, bal = n("#rtBal");
  const base = s => basis === "qe" ? Math.max(0, Math.min(s, 50270) - 6240) : s;
  const b0 = base(sal), me = b0 * emp, them = b0 * er, net = me * 0.8;
  const {pot, rows} = project(bal, ret - age, r, i => base(sal * Math.pow(1 + g, i)) * (emp + er));
  $("#rtHead").textContent = big(pot, "GBP");
  $("#rtSub").textContent = `in your workplace pension at ${ret}, at ${(r * 100).toFixed(1)}% a year. Not adjusted for inflation.`;
  stats($("#rtStats"), [[big(me, "GBP"), "goes in from you each year, including tax relief"], [big(net, "GBP"), "what it costs you if you pay basic-rate tax (20% relief)"], [big(them, "GBP"), "your employer puts in each year"],
    [emp + er < 0.08 ? "Below 8%" : `${Math.round((emp + er) * 1000) / 10}%`, emp + er < 0.08 ? "the legal minimum is 8% of qualifying earnings" : "total going in", emp + er < 0.08]]);
  tableRows($("#rtTable"), rows, age, "GBP");
};
const au = () => {
  const sal = n("#rtSalary"), extra = n("#rtExtra"), age = Math.round(n("#rtAge", 16, 80)), ret = Math.max(age + 1, Math.round(n("#rtRet", 17, 85)));
  const r = n("#rtReturn", 0, 20) / 100, g = n("#rtGrow", 0, 20) / 100, bal = n("#rtBal"), MAXB = 270830, CAP = 32500;
  const sg = s => Math.min(s, MAXB) * 0.12;
  const conc = sg(sal) + extra, over = Math.max(0, conc - CAP);
  const {pot, rows} = project(bal, ret - age, r, i => (sg(sal * Math.pow(1 + g, i)) + extra) * 0.85);
  $("#rtHead").textContent = big(pot, "AUD");
  $("#rtSub").textContent = `in your super at ${ret}, after 15% contributions tax, at ${(r * 100).toFixed(1)}% a year. Not adjusted for inflation.`;
  stats($("#rtStats"), [[big(sg(sal), "AUD"), "your employer must pay this year (12%)"], [big(conc, "AUD"), "concessional contributions this year"], [big(conc * 0.85, "AUD"), "lands in your fund after 15% tax"],
    over ? [big(over, "AUD"), `over the ${big(CAP, "AUD")} cap. Extra tax applies`, true] : [big(CAP - conc, "AUD"), `room left under the ${big(CAP, "AUD")} cap`, true]]);
  tableRows($("#rtTable"), rows, age, "AUD");
};
const CPF = {2026: [[55, 17, 20], [60, 16, 18], [65, 12.5, 12.5], [70, 9, 7.5], [999, 7.5, 5]], 2027: [[55, 17, 20], [60, 16.5, 19], [65, 13, 13], [70, 9, 7.5], [999, 7.5, 5]]};
const sg = () => {
  const w = n("#rtSalary"), age = n("#rtAge", 15, 99), yr = $("#rtYear").value, [, er, ee] = CPF[yr].find(([max]) => age <= max), ow = Math.min(w, 8000);
  if (w <= 750) { $("#rtHead").textContent = "Lower rates apply"; $("#rtSub").textContent = "For monthly wages of $750 or less, CPF uses graduated rates. Use the CPF Board's calculator for this case."; $("#rtStats").innerHTML = ""; return; }
  const total = Math.round(ow * (er + ee) / 100), you = Math.floor(ow * ee / 100), them = total - you;
  $("#rtHead").textContent = money(w - you, "SGD", 0);
  $("#rtSub").textContent = `take-home a month after your CPF, before income tax. Rates for ${yr}, age ${age > 55 ? "above " + [55, 60, 65, 70].filter(x => age > x).pop() : "55 and below"}.`;
  stats($("#rtStats"), [[money(you, "SGD", 0), `you pay (${ee}%)`], [money(them, "SGD", 0), `your employer pays (${er}%)`], [money(total, "SGD", 0), "total into your CPF a month"], [money(total * 12, "SGD", 0), "a year, on ordinary wages"]]);
  $("#rtNote").textContent = w > 8000 ? `Only the first $8,000 of your monthly salary attracts CPF (the Ordinary Wage ceiling).` : "";
};
const CPP = {2026: {ympe: 74600, yampe: 85000, r1: 0.0595, mie: 68900, ei: 0.0163}, 2027: {ympe: 76700, yampe: 87400, r1: 0.0575, mie: 70800, ei: 0.0164}};
const ca = () => {
  const s = n("#rtSalary"), k = CPP[$("#rtYear").value];
  const c1 = Math.max(0, Math.min(s, k.ympe) - 3500) * k.r1, c2 = Math.max(0, Math.min(s, k.yampe) - k.ympe) * 0.04, ei = Math.min(s, k.mie) * k.ei, all = c1 + c2 + ei;
  $("#rtHead").textContent = money(all, "CAD", 0);
  $("#rtSub").textContent = `comes off your pay for CPP and EI in ${$("#rtYear").value}: about ${money(all / 12, "CAD", 0)} a month. Income tax is extra.`;
  stats($("#rtStats"), [[money(c1, "CAD", 2), `CPP at ${(k.r1 * 100).toFixed(2)}% (between $3,500 and $${k.ympe.toLocaleString()})`], [money(c2, "CAD", 2), `CPP2 at 4% (between $${k.ympe.toLocaleString()} and $${k.yampe.toLocaleString()})`],
    [money(ei, "CAD", 2), `EI at ${(k.ei * 100).toFixed(2)}% (up to $${k.mie.toLocaleString()})`], [money(c1 + c2 + ei * 1.4, "CAD", 0), "your employer pays (same CPP, 1.4 × EI)"]]);
};
const nz = () => {
  const sal = n("#rtSalary"), pct = +$("#rtKs").value / 100, age = Math.round(n("#rtAge", 16, 80)), ret = Math.max(age + 1, Math.round(n("#rtRet", 17, 85)));
  const r = n("#rtReturn", 0, 20) / 100, g = n("#rtGrow", 0, 20) / 100, bal = n("#rtBal");
  const esct = x => x <= 18720 ? 0.105 : x <= 64200 ? 0.175 : x <= 93720 ? 0.30 : x <= 216000 ? 0.33 : 0.39;   // on salary + employer contributions
  const yr = s => { const me = s * pct, erGross = s * 0.035, er = erGross * (1 - esct(s + erGross)), gov = s <= 180000 && age < 65 ? Math.min(me * 0.25, 260.72) : 0; return {me, er, erGross, gov}; };
  const y0 = yr(sal), {pot, rows} = project(bal, ret - age, r, i => { const y = yr(sal * Math.pow(1 + g, i)); return y.me + y.er + (age + i < 65 ? y.gov : 0); });
  $("#rtHead").textContent = big(pot, "NZD");
  $("#rtSub").textContent = `in your KiwiSaver at ${ret}, at ${(r * 100).toFixed(1)}% a year after fund fees and tax. Not adjusted for inflation.`;
  stats($("#rtStats"), [[big(y0.me, "NZD"), `you put in each year (${$("#rtKs").value}%)`], [big(y0.er, "NZD"), `your employer puts in, after ESCT (3.5% before tax: ${big(y0.erGross, "NZD")})`],
    [big(y0.gov, "NZD"), y0.gov ? "government contribution each year (25c per $1, up to $260.72)" : "no government contribution (income over $180,000)"], [big(y0.me + y0.er + y0.gov, "NZD"), "total going in this year", true]]);
  tableRows($("#rtTable"), rows, age, "NZD");
};
const AE = y => y <= 2028 ? [0.015, 0.015, 0.005] : y <= 2031 ? [0.03, 0.03, 0.01] : y <= 2034 ? [0.045, 0.045, 0.015] : [0.06, 0.06, 0.02];
const ie = () => {
  const sal = n("#rtSalary"), age = Math.round(n("#rtAge", 16, 80)), ret = Math.max(age + 1, Math.round(n("#rtRet", 17, 85))), start = 2027;
  const r = n("#rtReturn", 0, 20) / 100, g = n("#rtGrow", 0, 20) / 100, bal = n("#rtBal");
  const yr = (s, y) => { const [ee, er, st] = AE(y), cap = Math.min(s, 80000); return {me: s * ee, er: cap * er, st: cap * st, ee}; };
  const y0 = yr(sal, start), {pot, rows} = project(bal, ret - age, r, i => { const y = yr(sal * Math.pow(1 + g, i), start + i); return y.me + y.er + y.st; });
  $("#rtHead").textContent = big(pot, "EUR");
  $("#rtSub").textContent = `in MyFutureFund at ${ret}, with contributions rising from 1.5% to 6% by 2035, at ${(r * 100).toFixed(1)}% a year. Not adjusted for inflation.`;
  stats($("#rtStats"), [[big(y0.me, "EUR"), `you put in during ${start} (${y0.ee * 100}%)`], [big(y0.er, "EUR"), "your employer matches"], [big(y0.st, "EUR"), "the State adds (€1 for every €3 you pay)"],
    [sal > 80000 ? "Capped" : "Full match", sal > 80000 ? "employer and State only count the first €80,000 of pay" : "on all of your pay", true]]);
  tableRows($("#rtTable"), rows, age, "EUR");
};
bind({us, uk, au, sg, ca, nz, ie}[C]);
})();
