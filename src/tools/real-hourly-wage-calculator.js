/* Real hourly wage: take-home pay over all the time work takes, minus what work costs. */
(() => {
const U = window.MHU, S = U.share, $ = s => document.querySelector(s);
const PAY = {USD: 4500, EUR: 3000, GBP: 2600, INR: 75000, CAD: 4500, AUD: 5500, SGD: 5000, AED: 15000, ZAR: 25000, JPY: 300000, BRL: 6000};
const IDS = ["Pay", "Ccy", "Contract", "Actual", "Commute", "Office", "Ready", "Costs", "ShowPay"], el = k => $("#rh" + k);
const saved = U.store.get("realwage", null);
el("Ccy").value = U.ccy;
if (saved) IDS.forEach(k => { if (saved[k] === undefined) return; if (k === "ShowPay") el(k).checked = saved[k]; else el(k).value = saved[k]; });
if (!el("Pay").value) el("Pay").value = PAY[el("Ccy").value];
if (!el("Costs").value) el("Costs").value = Math.round(PAY[el("Ccy").value] * 0.08);
const n = (k, hi) => Math.min(hi, Math.max(0, +el(k).value || 0));
const money = x => { const c = el("Ccy").value; try { return new Intl.NumberFormat(c === "INR" ? "en-IN" : undefined, {style: "currency", currency: c, maximumFractionDigits: x < 100 ? 2 : 0}).format(x); } catch (e) { return c + " " + x.toFixed(2); } };
const W = 52 / 12;

let last;
const render = () => {
  U.store.set("realwage", Object.fromEntries(IDS.map(k => [k, k === "ShowPay" ? el(k).checked : el(k).value])));
  const pay = n("Pay", 1e12), contract = Math.max(1, n("Contract", 80)), actual = Math.max(contract, n("Actual", 100)), office = n("Office", 7);
  const commute = n("Commute", 240) * 2 * office / 60, ready = n("Ready", 180) * office / 60, extra = actual - contract;
  const paper = pay / (contract * W), realHours = actual + commute + ready, realPay = Math.max(0, pay - n("Costs", 1e12)), real = realPay / (realHours * W);
  const drop = paper ? 1 - real / paper : 0;
  last = {paper, real, drop, contract, realHours, commute, extra, ready};
  el("Paper").textContent = money(paper);
  el("Real").textContent = money(real);
  $("#rhDrop").textContent = drop > 0 ? `an hour: ${Math.round(drop * 100)}% less than your payslip says` : "an hour: the same as your payslip";
  const parts = [["Paid hours", contract, "var(--mint)"], ["Unpaid overtime", extra, "var(--pink)"], ["Commute", commute, "var(--org)"], ["Getting ready", ready, "var(--lav)"]].filter(p => p[1] > 0);
  $("#rhBar").innerHTML = parts.map(([l, h, c]) => `<span style="width:${h / realHours * 100}%;background:${c}" title="${l}: ${h.toFixed(1)} h"></span>`).join("");
  $("#rhLegend").innerHTML = parts.map(([l, h, c]) => `<span><i style="background:${c}"></i>${l}: ${h % 1 ? h.toFixed(1) : h} h a week</span>`).join("");
  refresh();
};

const shareData = () => {
  const r = last; if (!r) return null;
  const pct = Math.max(0, Math.round(r.drop * 100)), show = el("ShowPay").checked;
  const rows = [["Hours I'm paid for", `${r.contract} a week`], ["Hours work really takes", `${r.realHours.toFixed(1).replace(/\.0$/, "")} a week`]];
  if (show) rows.push(["Payslip vs real, per hour", `${money(r.paper)} → ${money(r.real)}`]); else rows.push(["Unpaid commute", `${r.commute.toFixed(1).replace(/\.0$/, "")} hours a week`]);
  const card = {color: "#9FE3B9", kicker: "My real hourly wage is", big: `${pct}% lower`, sub: "than my payslip says, once I count the commute, unpaid overtime and what work costs.", rows, foot: "Work out yours at"};
  const text = `My real hourly wage is ${pct}% lower than my payslip says once I count the commute, unpaid overtime and work costs. Check yours:`;
  return {text, card, url: S.linkWith({card, text}), file: "my-real-hourly-wage"};
};
const refresh = S.shareBar($("#rhShare"), shareData);
document.querySelectorAll("#try input, #try select").forEach(x => x.addEventListener(x.type === "checkbox" || x.tagName === "SELECT" ? "change" : "input", render));
el("Ccy").addEventListener("change", () => { el("Pay").value = PAY[el("Ccy").value]; el("Costs").value = Math.round(PAY[el("Ccy").value] * 0.08); render(); });
render();
})();
