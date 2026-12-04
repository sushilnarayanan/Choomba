(() => {
const $ = s => document.querySelector(s), inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
const v = (id, lo, hi) => Math.min(hi, Math.max(lo, +$(id).value || 0));
const short = n => n >= 1e7 ? "₹" + (n / 1e7).toFixed(2) + " crore" : n >= 1e5 ? "₹" + (n / 1e5).toFixed(2) + " lakh" : inr(n);
const calc = () => {
  const basic = v("#epBasic", 0, 1e8), age = Math.round(v("#epAge", 15, 70)), ret = Math.round(v("#epRet", age + 1, 75)), inc = v("#epInc", 0, 50) / 100, rate = v("#epRate", 0, 20) / 100;
  const vpf = v("#epVpf", 0, 88) / 100, start = v("#epBal", 0, 1e10), capped = $("#epCap").checked;
  let bal = start, b = basic, emp = 0, er = 0, interest = 0; const rows = [];
  for (let y = age; y < ret; y++) {
    let yi = 0;
    for (let m = 0; m < 12; m++) {
      const w = capped ? Math.min(b, 15000) : b;                      // PF wage: full basic + DA, or capped at 15,000
      const eps = Math.min(w, 15000) * 0.0833;                         // employer's pension (EPS) share never goes to EPF
      const e1 = w * 0.12 + b * vpf, e2 = Math.max(0, w * 0.12 - eps);
      yi += bal * rate / 12; bal += e1 + e2; emp += e1; er += e2;
    }
    bal += yi; interest += yi; rows.push([y + 1, b, bal]); b *= 1 + inc;
  }
  const yrs = ret - age;
  $("#epHead").textContent = short(bal);
  $("#epSub").textContent = `in your EPF at ${ret}, after ${yrs} year${yrs > 1 ? "s" : ""} at ${(rate * 100).toFixed(2)}% a year.`;
  $("#epStats").innerHTML = [[short(emp), "you put in"], [short(er), "your employer puts in"], [short(interest), "interest earned"], [short(start), "today's balance"]]
    .map(([a, b]) => `<div class="counter"><b>${a}</b><small>${b}</small></div>`).join("");
  const step = Math.max(1, Math.ceil(rows.length / 12));
  $("#epTable").innerHTML = `<table><tr><th>Age</th><th>Basic + DA a month</th><th>EPF balance</th></tr>${rows.filter((r, i) => i % step === step - 1 || i === rows.length - 1).map(r => `<tr><td>${r[0]}</td><td>${inr(r[1])}</td><td>${inr(r[2])}</td></tr>`).join("")}</table>`;
};
document.querySelectorAll("#try input").forEach(x => x.addEventListener("input", calc)); calc();
})();
