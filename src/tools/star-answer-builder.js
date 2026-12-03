/* STAR answer builder: structured behavioural answers with balance, length and wording checks. Drafts saved locally. */
(() => {
const U = window.MHU, $ = s => document.querySelector(s);
const QUESTIONS = [
  "Tell me about a time you handled a conflict with a colleague.",
  "Tell me about a time you failed. What did you learn?",
  "Describe a time you had to meet a tight deadline.",
  "Tell me about a time you showed leadership without formal authority.",
  "Give an example of a time you disagreed with your manager.",
  "Tell me about a difficult decision you made with incomplete information.",
  "Describe a time you went above and beyond for a customer.",
  "Tell me about a time you made a mistake at work.",
  "Give an example of when you had to learn something new quickly.",
  "Tell me about a project you're proud of.",
  "Describe a time you had to persuade someone to see things your way.",
  "Tell me about a time you received critical feedback.",
  "Describe a time you improved a process.",
  "Tell me about a time you had too much to do. How did you prioritise?",
  "Give an example of working with someone difficult.",
  "Tell me about a time you used data to make a decision.",
  "Describe a time a project didn't go to plan.",
  "Tell me about a time you took a risk.",
];
const PARTS = [["S", "#stS", "#stSn", "#7CA2FF"], ["T", "#stT", "#stTn", "#FF9F5A"], ["A", "#stA", "#stAn", "#9FE3B9"], ["R", "#stR", "#stRn", "#FF5C8A"]];
$("#stQ").innerHTML = QUESTIONS.map((q, i) => `<option value="${i}">${U.esc(q)}</option>`).join("") + '<option value="custom">My own question…</option>';
const wc = s => (s.match(/\b[\w'’-]+\b/g) || []).length;
const key = () => "star-" + ($("#stQ").value === "custom" ? "custom" : $("#stQ").value);
const question = () => $("#stQ").value === "custom" ? $("#stCustom").value.trim() : QUESTIONS[+$("#stQ").value];

const update = () => {
  const vals = PARTS.map(([, id]) => $(id).value.trim()), counts = vals.map(wc), total = counts.reduce((a, b) => a + b, 0);
  PARTS.forEach(([, , cid], i) => $(cid).textContent = `${counts[i]} word${counts[i] === 1 ? "" : "s"}`);
  $("#stBal").innerHTML = total ? PARTS.map(([p, , , c], i) => `<span title="${p}: ${Math.round(counts[i] / total * 100)}%" style="width:${counts[i] / total * 100}%;background:${c}"></span>`).join("") : "";
  const secs = Math.round(total / 140 * 60), mm = Math.floor(secs / 60), ss = String(secs % 60).padStart(2, "0");
  const share = i => total ? counts[i] / total : 0;
  $("#stBalNote").textContent = total ? `${total} words, about ${mm}:${ss} spoken at 140 words a minute. Situation and Task ${Math.round((share(0) + share(1)) * 100)}%, Action ${Math.round(share(2) * 100)}%, Result ${Math.round(share(3) * 100)}%.` : "Start writing to see the balance of your answer.";
  const checks = [], add = (lvl, t, d) => checks.push(`<li class="${lvl}"><i>${{ok: "✓", warn: "!", bad: "✕"}[lvl]}</i><div><b>${t}</b>${d ? `<span>${d}</span>` : ""}</div></li>`);
  if (total) {
    const empty = PARTS.filter((_, i) => !counts[i]).map(([p]) => ({S: "Situation", T: "Task", A: "Action", R: "Result"})[p]);
    if (empty.length) add("bad", `Missing: ${empty.join(", ")}`, "Every part matters. The Result is the one people most often forget.");
    if (counts[2] && share(2) < 0.4) add("warn", "Action is too short", "The interviewer is assessing what you did. Give Action at least half of your answer.");
    else if (counts[2]) add("ok", "Action gets the most space", "");
    if (share(0) + share(1) > 0.35) add("warn", "Too much set-up", "Cut the Situation and Task to two sentences and get to what you did.");
    const I = (vals[2].match(/\b(i|i'm|i've|i'd|me|my)\b/gi) || []).length, we = (vals[2].match(/\b(we|we're|we've|our|us)\b/gi) || []).length;
    if (counts[2] > 10) we > I ? add("warn", `Action says "we" ${we} times and "I" ${I} times`, "Interviewers want your part. Say what you did.") : add("ok", 'Action is in the first person ("I")', "");
    if (counts[3]) /\d/.test(vals[3]) ? add("ok", "Result includes a number", "") : add("warn", "Result has no number", "Add something measurable: time saved, money, users, percentage, rating.");
    if (total < 120) add("warn", "Answer is short", "Aim for roughly 200 to 300 words, about one and a half to two minutes spoken.");
    else if (total > 380) add("warn", "Answer is long", "Over about two and a half minutes. Trim the set-up and keep the best actions.");
    else add("ok", "Good length", "");
  }
  $("#stChecks").innerHTML = checks.join("");
  const q = question();
  $("#stOut").innerHTML = total ? (q ? `<span class="subj">${U.esc(q)}</span>` : "") + U.esc(vals.filter(Boolean).join("\n\n")) : '<span class="cut" style="color:var(--muted)">Your finished answer appears here.</span>';
  U.store.set(key(), vals);
};
const loadDraft = () => { const v = U.store.get(key(), ["", "", "", ""]); PARTS.forEach(([, id], i) => $(id).value = v[i] || ""); update(); };
PARTS.forEach(([, id]) => $(id).addEventListener("input", update));
$("#stQ").addEventListener("change", () => { $("#stCustomWrap").hidden = $("#stQ").value !== "custom"; loadDraft(); });
$("#stCustom").addEventListener("input", update);
$("#stCopy").addEventListener("click", async () => {
  const vals = PARTS.map(([, id]) => $(id).value.trim()).filter(Boolean);
  if (!vals.length) return U.toast("Write your answer first.");
  U.toast(await U.copy(vals.join("\n\n")) ? "Answer copied." : "Copy failed.");
});
$("#stClear").addEventListener("click", () => { PARTS.forEach(([, id]) => $(id).value = ""); update(); U.toast("Cleared. Your other drafts are still saved."); });
loadDraft();
})();
