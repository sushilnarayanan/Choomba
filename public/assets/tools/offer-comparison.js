/* Job offer comparison: base, bonus, equity, sign-on, retirement match and benefits, side by side. */
(() => {
const U = window.MHU, $ = s => document.querySelector(s);
const CCY = ["USD","EUR","GBP","INR","CAD","AUD","SGD","AED","ZAR","JPY","BRL"];
const FIELDS = [["base", "Base salary (per year)", 1000], ["bonus", "Target bonus (% of base)", 1], ["signon", "Sign-on bonus (one-off)", 1000],
                ["equity", "Equity grant (total value)", 1000], ["vest", "Vesting period (years)", 1], ["match", "Retirement match (% of base)", 0.5], ["other", "Other benefits (per year)", 500]];
const defaults = c => {
  const k = c === "INR" ? 15 : c === "JPY" ? 120 : 1;
  return [
    {name: "Offer A", base: 120000 * k, bonus: 10, signon: 10000 * k, equity: 80000 * k, vest: 4, match: 4, other: 5000 * k},
    {name: "Offer B", base: 135000 * k, bonus: 0, signon: 0, equity: 0, vest: 4, match: 3, other: 3000 * k},
  ];
};
let ccy = U.ccy, offers = defaults(ccy);
$("#ofCcy").innerHTML = CCY.map(c => `<option${c === ccy ? " selected" : ""}>${c}</option>`).join("");
const money = n => { try { return new Intl.NumberFormat(ccy === "INR" ? "en-IN" : undefined, {style: "currency", currency: ccy, maximumFractionDigits: 0}).format(n); } catch (e) { return ccy + " " + Math.round(n).toLocaleString(); } };
const calc = o => {
  const v = k => Math.max(0, +o[k] || 0), years = Math.max(1, v("vest"));
  const bonus = v("base") * v("bonus") / 100, eq = v("equity") / years, match = v("base") * v("match") / 100;
  const recurring = v("base") + bonus + eq + match + v("other");
  return {base: v("base"), bonus, eq, match, other: v("other"), signon: v("signon"), first: recurring + v("signon"), avg: recurring + v("signon") / years, years};
};
const cards = () => {
  $("#ofList").innerHTML = offers.map((o, i) => `<div class="offer card" data-i="${i}"><label class="f"><span class="sr">Offer name</span><input class="inp" type="text" data-k="name" value="${U.esc(o.name)}"></label>
    ${FIELDS.map(([k, label, step]) => `<label class="f">${label}<input class="inp" type="number" inputmode="decimal" min="0" step="${step}" data-k="${k}" value="${o[k]}"></label>`).join("")}
    ${offers.length > 2 ? '<button class="pill" type="button" data-remove>Remove this offer</button>' : ""}</div>`).join("");
  $("#ofAdd").hidden = offers.length >= 3;
};
const table = () => {
  const r = offers.map(calc), best = r.reduce((b, x, i) => x.avg > r[b].avg ? i : b, 0);
  document.querySelectorAll(".offer").forEach((el, i) => el.classList.toggle("best", offers.length > 1 && i === best && r[i].avg > 0));
  const rows = [["Base salary", "base"], ["Bonus (at target)", "bonus"], ["Equity per year", "eq"], ["Retirement match", "match"], ["Other benefits", "other"], ["Sign-on bonus (year one)", "signon"]];
  $("#ofTable").innerHTML = `<thead><tr><th>Per year, before tax</th>${offers.map(o => `<th>${U.esc(o.name)}</th>`).join("")}</tr></thead><tbody>
    ${rows.map(([l, k]) => `<tr><td>${l}</td>${r.map(x => `<td>${money(x[k])}</td>`).join("")}</tr>`).join("")}
    <tr class="total"><td>First-year total</td>${r.map(x => `<td>${money(x.first)}</td>`).join("")}</tr>
    <tr class="total"><td>Yearly average over vesting</td>${r.map(x => `<td>${money(x.avg)}</td>`).join("")}</tr></tbody>`;
  const max = Math.max(...r.map(x => x.avg), 1);
  $("#ofBars").innerHTML = r.map((x, i) => `<div><b>${U.esc(offers[i].name)}</b><span style="width:${x.avg / max * 100}%;${i === best ? "background:var(--mint)" : ""}"></span><em>${money(x.avg)}</em></div>`).join("") +
    (offers.length > 1 && r[best].avg > 0 ? `<p class="note">${U.esc(offers[best].name)} is worth ${money(r[best].avg - Math.max(...r.filter((_, i) => i !== best).map(x => x.avg)))} more a year on average, if the bonus and equity pay out as listed.</p>` : "");
  U.store.set("offers", {ccy, offers});
};
$("#ofList").addEventListener("input", e => { const k = e.target.dataset.k, i = +e.target.closest(".offer").dataset.i; if (!k) return; offers[i][k] = k === "name" ? e.target.value : e.target.value; table(); });
$("#ofList").addEventListener("click", e => { if (!e.target.closest("[data-remove]")) return; offers.splice(+e.target.closest(".offer").dataset.i, 1); cards(); table(); });
$("#ofAdd").addEventListener("click", () => { offers.push({name: "Offer C", base: offers[0].base, bonus: 0, signon: 0, equity: 0, vest: 4, match: 0, other: 0}); cards(); table(); });
$("#ofCcy").addEventListener("change", e => { ccy = e.target.value; offers = defaults(ccy); cards(); table(); });
const saved = U.store.get("offers", null);
if (saved && saved.offers?.length) { ccy = saved.ccy; offers = saved.offers; $("#ofCcy").value = ccy; }
cards(); table();
})();
