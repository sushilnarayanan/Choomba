/* Job search email templates: fill in a few details, copy a short draft. Values are remembered in this browser. */
(() => {
const U = window.MHU, $ = s => document.querySelector(s);
const F = {
  you: ["Your name", "Priya Sharma"], them: ["Their name", "Alex"], company: ["Company", "Brightpay"], role: ["Role", "Product Analyst"],
  when: ["When it happened", "on Tuesday"], detail: ["One specific thing you discussed or noticed", "how the team is rebuilding onboarding"],
  ref: ["How you know them", "we worked together at Loopa"], link: ["Job link (optional)", ""],
  ask: ["What you're asking for", "a base salary of 1,250,000"], why: ["Why (one line)", "it's in line with the market rate for this level and my experience with payments"],
  start: ["Start date", "Monday 5 January"], last: ["Your last working day", "Friday 30 January"], reason: ["Short reason (optional)", "I've accepted another offer that's a closer fit for my goals right now"],
  manager: ["Manager's name", "Sam"],
};
const T = [
  {id: "thanks", label: "Thank you after an interview", f: ["you", "them", "role", "company", "when", "detail"],
   subj: v => `Thank you – ${v.role} interview`,
   body: v => `Hi ${v.them},\n\nThank you for your time ${v.when}. I enjoyed hearing about ${v.detail}, and it made me even more interested in the ${v.role} role at ${v.company}.\n\nIf it would help to see examples of my work or speak to a reference, I'm happy to send them.\n\nBest,\n${v.you}`,
   tip: "Send it within 24 hours, and to each interviewer separately if you can."},
  {id: "follow-app", label: "Follow up on an application", f: ["you", "them", "role", "company", "when", "link"],
   subj: v => `Following up: ${v.role} application – ${v.you}`,
   body: v => `Hi ${v.them},\n\nI applied for the ${v.role} role at ${v.company} ${v.when} and wanted to check whether you need anything else from me.${v.link ? ` (Posting: ${v.link})` : ""}\n\nThe role is a strong match for what I've been doing, and I'd welcome the chance to talk.\n\nThanks,\n${v.you}`,
   tip: "Wait about a week after applying. Send one follow-up, not several."},
  {id: "follow-int", label: "Follow up after an interview", f: ["you", "them", "role", "when"],
   subj: v => `Checking in – ${v.role} interview`,
   body: v => `Hi ${v.them},\n\nI hope you're well. I'm checking in on the ${v.role} role after our conversation ${v.when}. I'm still very interested and would be glad to share anything else that would help with your decision.\n\nThanks again,\n${v.you}`,
   tip: "Send it once the date they gave you has passed, or after about a week if they didn't give one."},
  {id: "referral", label: "Ask for a referral", f: ["you", "them", "ref", "role", "company", "link"],
   subj: v => `Quick question about the ${v.role} role at ${v.company}`,
   body: v => `Hi ${v.them},\n\nHope you're doing well. ${v.ref.charAt(0).toUpperCase() + v.ref.slice(1)}, and I saw that ${v.company} is hiring a ${v.role}.${v.link ? `\n\n${v.link}` : ""}\n\nWould you be comfortable referring me? I've attached my resume, and I'm happy to send a short note you could forward. No worries at all if it's not a good fit.\n\nThanks,\n${v.you}`,
   tip: "Make it easy to say yes or no. Attach your resume and offer a ready-made blurb."},
  {id: "negotiate", label: "Negotiate an offer", f: ["you", "them", "role", "company", "ask", "why"],
   subj: v => `${v.role} offer – ${v.you}`,
   body: v => `Hi ${v.them},\n\nThank you for the offer for the ${v.role} role. I'm excited about joining ${v.company}.\n\nBefore I accept, I'd like to ask whether there's flexibility on the package. I'm looking for ${v.ask}, as ${v.why}.\n\nIf we can get there, I'm ready to accept and confirm my start date.\n\nBest,\n${v.you}`,
   tip: "Ask for one specific figure, and say you'll accept if they meet it, but only if that's true."},
  {id: "accept", label: "Accept an offer", f: ["you", "them", "role", "company", "start"],
   subj: v => `Accepting the ${v.role} offer – ${v.you}`,
   body: v => `Hi ${v.them},\n\nI'm delighted to accept the offer for the ${v.role} role at ${v.company}, as set out in the offer letter. I'm confirming a start date of ${v.start}.\n\nPlease let me know what you need from me before then.\n\nBest,\n${v.you}`,
   tip: "Check the written offer matches what you agreed before you send this."},
  {id: "decline", label: "Decline an offer", f: ["you", "them", "role", "company", "reason"],
   subj: v => `${v.role} offer – ${v.you}`,
   body: v => `Hi ${v.them},\n\nThank you for offering me the ${v.role} role at ${v.company}, and for your time throughout the process. After a lot of thought, I've decided not to accept${v.reason ? `: ${v.reason}` : ""}.\n\nI enjoyed meeting the team and hope our paths cross again.\n\nBest wishes,\n${v.you}`,
   tip: "Decline quickly and kindly. You may want to work with these people later."},
  {id: "resign", label: "Resignation letter", f: ["you", "manager", "role", "company", "last"],
   subj: v => `Resignation – ${v.you}`,
   body: v => `Hi ${v.manager},\n\nPlease accept this as formal notice of my resignation from my role as ${v.role} at ${v.company}. My last working day will be ${v.last}.\n\nThank you for the support and opportunities over my time here. I'll do everything I can to hand over my work smoothly before I leave.\n\nBest,\n${v.you}`,
   tip: "Tell your manager in person or on a call first, then send this. Work out the date with the last working day calculator."},
  {id: "withdraw", label: "Withdraw an application", f: ["you", "them", "role", "company", "reason"],
   subj: v => `Withdrawing my application – ${v.role}`,
   body: v => `Hi ${v.them},\n\nThank you for considering me for the ${v.role} role at ${v.company}. I'd like to withdraw my application${v.reason ? `, as ${v.reason}` : ""}.\n\nI appreciate your time and hope to stay in touch.\n\nBest,\n${v.you}`,
   tip: "Withdraw as soon as you know, so they can move on with other candidates."},
];
let cur = T[0], vals = U.store.get("email-fields", {});
$("#emList").innerHTML = T.map(t => `<button class="pill" type="button" role="tab" data-t="${t.id}" aria-selected="${t === cur}" aria-pressed="${t === cur}">${t.label}</button>`).join("");
const v = () => Object.fromEntries(Object.keys(F).map(k => [k, (vals[k] ?? "").trim() || (k === "link" || k === "reason" ? "" : `[${F[k][0].toLowerCase()}]`)]));
const fields = () => {
  $("#emFields").innerHTML = cur.f.map(k => `<label class="f">${F[k][0]}<input class="inp" type="text" data-k="${k}" placeholder="${U.esc(F[k][1])}" value="${U.esc(vals[k] ?? "")}"></label>`).join("");
};
const out = () => {
  const x = v(), subj = cur.subj(x), body = cur.body(x);
  $("#emOut").innerHTML = `<span class="subj">Subject: ${U.esc(subj)}</span>${U.esc(body).replace(/\[([^\]]+)\]/g, '<mark class="slop mid">[$1]</mark>')}`;
  $("#emMail").href = `mailto:?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
  $("#emTip").textContent = cur.tip;
  U.store.set("email-fields", vals);
  return {subj, body};
};
$("#emList").addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (!b) return; cur = T.find(t => t.id === b.dataset.t);
  document.querySelectorAll("#emList [data-t]").forEach(x => { x.setAttribute("aria-pressed", x === b); x.setAttribute("aria-selected", x === b); }); fields(); out(); });
$("#emFields").addEventListener("input", e => { if (e.target.dataset.k) { vals[e.target.dataset.k] = e.target.value; out(); } });
$("#emCopy").addEventListener("click", async () => {
  const {subj, body} = out(), ok = await U.copy(`Subject: ${subj}\n\n${body}`);
  U.toast(!ok ? "Copy failed. Select the text and copy it." : /\[[^\]]+\]/.test(subj + body) ? "Copied. Fill in the highlighted [brackets] before sending." : "Email copied.");
});
const hash = location.hash.slice(1); if (T.some(t => t.id === hash)) { cur = T.find(t => t.id === hash); document.querySelectorAll("#emList [data-t]").forEach(x => x.setAttribute("aria-pressed", x.dataset.t === hash)); }
fields(); out();
})();
