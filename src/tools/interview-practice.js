/* Interview practice: random question, prep + answer timers, local camera/mic recording. Nothing is uploaded. */
(() => {
const U = window.MHU, $ = s => document.querySelector(s);
const BANK = {
  "Opening questions": ["Tell me about yourself.", "Walk me through your resume.", "Why are you looking for a new role?", "Why do you want to work here?", "Why are you interested in this role?", "What do you know about our company?"],
  "Behavioural": ["Tell me about a time you handled a conflict with a colleague.", "Tell me about a time you failed.", "Describe a time you met a tight deadline.", "Tell me about a time you led without formal authority.", "Tell me about a time you disagreed with your manager.", "Describe a time you received critical feedback.", "Tell me about a project you're proud of.", "Tell me about a mistake you made and how you handled it.", "Describe a time you had to learn something quickly.", "Tell me about a time you used data to make a decision."],
  "Situational": ["What would you do in your first 90 days here?", "A key stakeholder disagrees with your plan a day before launch. What do you do?", "You have three urgent tasks and time for one. How do you decide?", "A teammate keeps missing deadlines that affect your work. What do you do?", "You realise you made an error in a report that's already been sent. What now?"],
  "Strengths and motivation": ["What is your greatest strength?", "What is a weakness you're working on?", "Where do you see yourself in five years?", "What motivates you at work?", "What kind of manager brings out your best work?", "What are you looking for in your next role?"],
  "Tricky questions": ["Why should we hire you over other candidates?", "Why is there a gap in your resume?", "Why did you leave your last job?", "What are your salary expectations?", "Tell me about a time you didn't get along with a manager.", "Is there anything that would stop you from accepting an offer?"],
};
const REVIEW = [
  ["Did your first sentence answer the question?", "If not, lead with the answer and add detail after."],
  ["Did you give one specific example?", "Use a real situation, ideally with the STAR structure."],
  ["Did you say what you did, using \"I\"?", "\"We\" hides your part."],
  ["Did you include a result or a number?", "Time saved, money, users, a rating."],
  ["Did you finish cleanly?", "Stop when you've answered. Trailing off sounds unsure."],
  ["How many filler words (um, like, you know)?", "Pausing silently sounds more confident than filling the gap."],
];
$("#ipType").innerHTML = '<option value="">Any</option>' + Object.keys(BANK).map(k => `<option>${k}</option>`).join("");
let current = null, stream = null, rec = null, chunks = [], timer = null, phase = "idle", recUrl = null;
const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const setPhase = (txt, t) => { $("#ipPhase").textContent = txt; if (t !== undefined) $("#ipTimer").textContent = fmt(t); };
const stopStream = () => { stream?.getTracks().forEach(t => t.stop()); stream = null; $("#ipLive").hidden = true; };

$("#ipNew").addEventListener("click", () => {
  if (phase === "prep" || phase === "answer") return U.toast("Stop the current answer first.");
  const type = $("#ipType").value, pool = type ? BANK[type].map(q => [type, q]) : Object.entries(BANK).flatMap(([k, qs]) => qs.map(q => [k, q]));
  let pick; do { pick = pool[Math.floor(Math.random() * pool.length)]; } while (pool.length > 1 && current && pick[1] === current[1]);
  current = pick; $("#ipKind").textContent = pick[0]; $("#ipQ").textContent = pick[1];
  $("#ipStart").disabled = false; setPhase("Press Start when you're ready.", +$("#ipLen").value);
});

const countdown = (secs, label, done) => {
  let left = secs; setPhase(label, left); clearInterval(timer);
  if (!secs) return done();
  timer = setInterval(() => { left--; $("#ipTimer").textContent = fmt(left); if (left <= 0) { clearInterval(timer); done(); } }, 1000);
};

$("#ipStart").addEventListener("click", async () => {
  if (!current) return;
  const mode = $("#ipRec").value;
  $("#ipBack").hidden = true; if (recUrl) { URL.revokeObjectURL(recUrl); recUrl = null; }
  if (mode !== "none") {
    try {
      stream = await navigator.mediaDevices.getUserMedia(mode === "video" ? {video: true, audio: true} : {audio: true});
      if (mode === "video") { const v = $("#ipLive"); v.srcObject = stream; v.hidden = false; v.play().catch(() => {}); }
    } catch (e) { U.toast("No camera or microphone access, so practising without recording."); stream = null; }
  }
  $("#ipStart").disabled = true; $("#ipStop").disabled = false; $("#ipNew").disabled = true;
  phase = "prep";
  countdown(+$("#ipPrep").value, "Thinking time. Recording starts when this ends.", startAnswer);
});

function startAnswer() {
  phase = "answer"; chunks = [];
  if (stream && window.MediaRecorder) {
    const video = stream.getVideoTracks().length > 0;
    const types = video ? ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"] : ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
    const type = types.find(t => MediaRecorder.isTypeSupported(t)) || "";
    try { rec = new MediaRecorder(stream, type ? {mimeType: type} : undefined); rec.ondataavailable = e => e.data.size && chunks.push(e.data); rec.onstop = showRecording; rec.start(); }
    catch (e) { rec = null; }
  }
  countdown(+$("#ipLen").value, rec ? "Recording. Answer out loud." : "Answer out loud.", finish);
}
function finish() {
  clearInterval(timer);
  if (phase === "idle") return;
  phase = "idle";
  if (rec && rec.state !== "inactive") rec.stop(); else showRecording();
  $("#ipStart").disabled = false; $("#ipStop").disabled = true; $("#ipNew").disabled = false;
  setPhase("Done. Play it back, then try another question or the same one again.");
}
function showRecording() {
  const hasRec = chunks.length > 0;
  stopStream();
  $("#ipBack").hidden = false;
  $("#ipReview").innerHTML = REVIEW.map(([q, tip]) => `<li class="warn"><i>?</i><div><b>${U.esc(q)}</b><span>${U.esc(tip)}</span></div></li>`).join("");
  const v = $("#ipVideo"), a = $("#ipAudio"), save = $("#ipSave");
  if (!hasRec) { v.hidden = true; a.hidden = true; save.hidden = true; rec = null; return; }
  const blob = new Blob(chunks, {type: chunks[0].type || rec?.mimeType || "video/webm"}), isVideo = blob.type.startsWith("video");
  recUrl = URL.createObjectURL(blob);
  v.hidden = !isVideo; a.hidden = isVideo; (isVideo ? v : a).src = recUrl;
  save.hidden = false; save.href = recUrl; save.download = `interview-practice.${blob.type.includes("mp4") ? "mp4" : "webm"}`;
  rec = null;
}
$("#ipStop").addEventListener("click", () => { if (phase === "prep") { clearInterval(timer); phase = "answer"; finish(); } else finish(); });
addEventListener("pagehide", stopStream);
})();
