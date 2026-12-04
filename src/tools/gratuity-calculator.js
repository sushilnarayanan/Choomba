(() => {
const $ = s => document.querySelector(s), inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
const calc = () => {
  const wage = Math.max(0, +$("#grWage").value || 0), y = Math.max(0, Math.floor(+$("#grYears").value || 0)), m = Math.min(11, Math.max(0, Math.floor(+$("#grMonths").value || 0)));
  const type = $("#grType").value, covered = $("#grCovered").checked;
  // Covered employers: 15/26, a part year of 6 months or more counts as a full year. Others: 15/30, completed years only.
  const yrs = covered ? y + (m >= 6 ? 1 : 0) : y, div = covered ? 26 : 30, need = type === "fixed" ? 1 : 5, served = y + m / 12;
  const amount = wage * 15 / div * yrs, ok = served >= need || type === "death";
  $("#grHead").textContent = ok ? inr(amount) : "Not eligible yet";
  $("#grSub").textContent = ok ? `${inr(wage)} × 15 ÷ ${div} × ${yrs} year${yrs === 1 ? "" : "s"}${covered && m >= 6 ? ` (${y} years and ${m} months round up to ${yrs})` : ""}.`
    : `${type === "fixed" ? "Fixed-term employees qualify after one year" : "Permanent employees usually qualify after five years"} of continuous service. You have ${y} year${y === 1 ? "" : "s"}${m ? ` and ${m} month${m > 1 ? "s" : ""}` : ""}.`;
  $("#grNote").textContent = covered ? "" : "Not covered by the gratuity law: many employers still pay it as a policy, often on this 15/30 basis. Check your offer letter or HR policy.";
};
document.querySelectorAll("#try input, #try select").forEach(x => x.addEventListener("input", calc)); calc();
})();
