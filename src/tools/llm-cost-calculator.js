/* LLM API cost calculator: monthly cost of an AI feature or agent across models, with prompt caching and batch. */
(() => {
const $ = s => document.querySelector(s);
const v = id => Math.max(0, parseFloat($(id).value) || 0);
const calc = () => {
  const calls = v("#lcCalls") * (+$("#lcPer").value), tin = v("#lcIn"), tout = v("#lcOut"), steps = Math.max(1, v("#lcSteps"));
  const cached = Math.min(100, v("#lcCache")) / 100, batch = $("#lcBatch").checked ? 0.5 : 1;
  const rows = AI.PRICES.concat($("#lcCustomOn").checked ? [AI.model("custom")] : []).map(m => {
    const ti = tin, to = tout;
    const perStep = (ti * (1 - cached) * m.in + ti * cached * (m.cache || m.in) + to * m.out) / 1e6;
    const month = perStep * steps * calls * batch;
    return {m, month, per: perStep * steps * batch};
  }).sort((a, b) => a.month - b.month);
  const best = rows[0], worst = rows[rows.length - 1];
  $("#lcHead").textContent = AI.usd(best.month) + " – " + AI.usd(worst.month);
  $("#lcSub").textContent = `a month for ${AI.num(calls)} runs of ${steps} step${steps > 1 ? "s" : ""}, ${AI.num(tin)} tokens in and ${AI.num(tout)} out per step${cached ? `, ${Math.round(cached * 100)}% of input cached` : ""}${batch < 1 ? ", batch pricing" : ""}.`;
  $("#lcTable").innerHTML = `<thead><tr><th>Model</th><th>Per run</th><th>Per month</th><th>Per year</th></tr></thead><tbody>` +
    rows.map(r => `<tr${r === best ? ' class="best"' : ""}><td>${r.m.label}${r.m.note ? `<small> ${r.m.note}</small>` : ""}</td><td>${AI.usd(r.per)}</td><td><b>${AI.usd(r.month)}</b></td><td>${AI.usd(r.month * 12)}</td></tr>`).join("") + "</tbody>";
  $("#lcNote").textContent = `${worst.m.label} costs ${(worst.month / Math.max(best.month, 1e-9)).toFixed(0)}× more than ${best.m.label} for the same work.`;
};
document.querySelectorAll("#try input, #try select").forEach(el => el.addEventListener("input", () => { $("#lcCustom").hidden = !$("#lcCustomOn").checked; calc(); }));
calc();
})();
