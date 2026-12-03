/* Your 2026 at work: hours, meetings, commute, leave and cups, as a shareable card. */
(() => {
const U = window.MHU, S = U.share, $ = s => document.querySelector(s);
const IDS = ["Name", "Hours", "Days", "Leave", "Hol", "Meet", "Commute", "Office", "Cups", "Pay", "Ccy", "ShowPay"];
const el = k => $("#ww" + k);
const saved = U.store.get("wrapped26", null);
el("Ccy").value = U.ccy;
if (saved) IDS.forEach(k => { if (saved[k] === undefined) return; if (k === "ShowPay") el(k).checked = saved[k]; else el(k).value = saved[k]; });
const num = (k, max) => Math.min(max, Math.max(0, +el(k).value || 0));
const fmt = n => Math.round(n).toLocaleString();
const money = (n, c) => { try { return new Intl.NumberFormat(c === "INR" ? "en-IN" : undefined, {style: "currency", currency: c, maximumFractionDigits: n < 100 ? 1 : 0}).format(n); } catch (e) { return c + " " + Math.round(n); } };

// weekdays in 2026 for a 4, 5 or 6-day week (Mon-Thu, Mon-Fri, Mon-Sat)
const weekdays = per => { let n = 0; for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2027, 0, 1); t += 864e5) { const d = new Date(t).getUTCDay(); if (d >= 1 && d <= per) n++; } return n; };

let last = null;
const calc = () => {
  const per = +el("Days").value || 5, hours = num("Hours", 18), wd = Math.max(0, weekdays(per) - num("Hol", 60) - num("Leave", 200));
  const weeks = wd / per, worked = wd * hours, meet = num("Meet", 60) * weeks, commute = num("Commute", 240) * 2 / 60 * Math.min(per, num("Office", 7)) * weeks;
  const cups = num("Cups", 20) * wd, pay = num("Pay", 1e12), perHour = worked ? pay / worked : 0, ccy = el("Ccy").value;
  // persona: the stat furthest above a typical level wins
  const P = [
    [num("Meet", 60) / 10, "The Meeting Marathoner", `${fmt(meet)} hours in meetings. That's ${fmt(meet / hours)} full workdays.`],
    [commute / 200, "The Road Warrior", `${fmt(commute)} hours commuting. That's ${fmt(commute / 24)} whole days on the road.`],
    [hours / 9.5, "The Last One Out", `${hours}-hour days, ${fmt(worked)} hours in all.`],
    [num("Cups", 20) / 4, "Powered by Caffeine", `${fmt(cups)} cups of tea and coffee kept this year running.`],
    [num("Leave", 200) / 22, "The Work-Life Balancer", `${num("Leave", 200)} days of leave actually taken. Respect.`],
  ];
  if (num("Leave", 200) <= 4) P.push([1.15, "The Leave Hoarder", `Only ${num("Leave", 200)} days of leave taken. Plan some breaks for 2027.`]);
  const top = P.reduce((a, b) => b[0] > a[0] ? b : a, [1, "The Steady Shipper", `${fmt(wd)} workdays and still standing.`]);
  return last = {wd, worked, meet, commute, cups, pay, perHour, ccy, persona: top[1], line: top[2], hours, name: el("Name").value.trim().slice(0, 20), leave: num("Leave", 200), showPay: el("ShowPay").checked && pay > 0};
};

const render = () => {
  U.store.set("wrapped26", Object.fromEntries(IDS.map(k => [k, k === "ShowPay" ? el(k).checked : el(k).value])));
  const r = calc();
  $("#wwKick").textContent = (r.name ? r.name + "'s" : "Your") + " 2026 at work";
  $("#wwHead").textContent = r.persona;
  $("#wwSub").textContent = r.line;
  const stats = [
    [fmt(r.worked), "hours worked", `over ${fmt(r.wd)} workdays`],
    [fmt(r.meet), "hours in meetings", `${fmt(r.meet / Math.max(1, r.hours))} full workdays`],
    [fmt(r.commute), "hours commuting", r.commute ? `about ${fmt(r.commute / 2.5)} films' worth` : "nice, no commute"],
    [fmt(r.cups), "cups of tea and coffee", `${r.leave} days of leave taken`],
  ];
  if (r.pay) stats.push([money(r.perHour, r.ccy), "earned per hour worked", "before tax"]);
  $("#wwStats").innerHTML = stats.map(([b, s, x]) => `<div class="counter"><b>${b}</b><small>${s}</small><small>${x}</small></div>`).join("");
  refresh();
};

const shareData = () => {
  const r = last || calc();
  const rows = [["Hours in meetings", `${fmt(r.meet)} (${fmt(r.meet / Math.max(1, r.hours))} workdays)`], ["Hours commuting", fmt(r.commute)], ["Tea and coffee", `${fmt(r.cups)} cups`]];
  rows.push(r.showPay ? ["Earned per hour", money(r.perHour, r.ccy)] : ["Leave taken", `${r.leave} days`]);
  const card = {color: "#CDB6F2", kicker: (r.name ? r.name + "'s" : "My") + " 2026 at work", big: `${fmt(r.worked)} hours`, sub: `${r.persona}. ${r.line}`, rows, foot: "Get your work wrapped at"};
  const text = `My 2026 at work: ${fmt(r.worked)} hours worked, ${fmt(r.meet)} in meetings. I'm "${r.persona}". What's yours?`;
  return {text, card, url: S.linkWith({card, text}), file: "my-2026-at-work"};
};
const refresh = S.shareBar($("#wwShare"), shareData);
document.querySelectorAll("#try input, #try select").forEach(x => x.addEventListener(x.type === "checkbox" || x.tagName === "SELECT" ? "change" : "input", render));
render();
})();
