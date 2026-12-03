/* LinkedIn text formatter: Unicode bold/italic, bullets, character counters and a "see more" preview. */
(() => {
const U = window.MHU, $ = s => document.querySelector(s), ta = $("#liIn");

// Unicode Mathematical Alphanumeric Symbols, sans-serif family (what LinkedIn styling tools use)
const STYLES = {
  bold:       {A: 0x1D5D4, a: 0x1D5EE, d: 0x1D7EC},
  italic:     {A: 0x1D608, a: 0x1D622, d: null},
  bolditalic: {A: 0x1D63C, a: 0x1D656, d: 0x1D7EC},
  mono:       {A: 0x1D670, a: 0x1D68A, d: 0x1D7F6},
};
const REVERSE = new Map();
for (const st of Object.values(STYLES)) {
  for (let i = 0; i < 26; i++) { REVERSE.set(String.fromCodePoint(st.A + i), String.fromCharCode(65 + i)); REVERSE.set(String.fromCodePoint(st.a + i), String.fromCharCode(97 + i)); }
  if (st.d) for (let i = 0; i < 10; i++) REVERSE.set(String.fromCodePoint(st.d + i), String(i));
}
const plain = s => Array.from(s, ch => REVERSE.get(ch) || ch).join("");
const styled = (s, name) => {
  const st = STYLES[name];
  return Array.from(plain(s), ch => {
    const c = ch.charCodeAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(st.A + c - 65);
    if (c >= 97 && c <= 122) return String.fromCodePoint(st.a + c - 97);
    if (st.d && c >= 48 && c <= 57) return String.fromCodePoint(st.d + c - 48);
    return ch;
  }).join("");
};

const LIMITS = [["Post", 3000], ["Headline", 220], ["About section", 2600], ["Comment", 1250]];
$("#liCounters").innerHTML = LIMITS.map(([n, lim], i) => `<div class="counter" id="liC${i}"><small>${n}</small><b>0</b> <small style="display:inline">/ ${lim.toLocaleString()}</small><div class="bar"><i></i></div></div>`).join("");

const update = () => {
  const t = ta.value, units = t.length, chars = Array.from(t).length;
  LIMITS.forEach(([, lim], i) => {
    const el = $("#liC" + i); el.querySelector("b").textContent = units.toLocaleString();
    el.querySelector(".bar i").style.width = Math.min(100, units / lim * 100) + "%"; el.classList.toggle("over", units > lim);
  });
  $("#liC0 small").textContent = units !== chars ? `Post (${chars.toLocaleString()} as you see them)` : "Post";
  const cut = 210, arr = Array.from(t);
  $("#liPrev").innerHTML = arr.length > cut ? `${U.esc(arr.slice(0, cut).join(""))}<span class="cut">… see more</span>` : (U.esc(t) || '<span class="cut">Your post preview appears here.</span>');
  U.store.set("li-draft", t);
};
ta.addEventListener("input", update);

document.querySelectorAll("[data-style]").forEach(b => b.addEventListener("click", () => {
  const st = b.dataset.style, s = ta.selectionStart, e = ta.selectionEnd, v = ta.value;
  if (st === "bullet") {
    const ls = v.lastIndexOf("\n", s - 1) + 1, le = e > s ? e : v.length, seg = v.slice(ls, le);
    const out = seg.split("\n").map(l => l.trim() && !/^[•▪◦-]\s/.test(l) ? "• " + l : l).join("\n");
    ta.value = v.slice(0, ls) + out + v.slice(le); ta.setSelectionRange(ls, ls + out.length);
  } else {
    if (s === e) { U.toast("Select some text first, then choose a style."); ta.focus(); return; }
    const out = st === "plain" ? plain(v.slice(s, e)) : styled(v.slice(s, e), st);
    ta.value = v.slice(0, s) + out + v.slice(e); ta.setSelectionRange(s, s + out.length);
  }
  ta.focus(); update();
}));
$("#liCopy").addEventListener("click", async () => U.toast(ta.value.trim() ? (await U.copy(ta.value) ? "Copied. Paste it into LinkedIn." : "Copy failed. Select the text and copy it.") : "Write something first."));
$("#liSample").addEventListener("click", () => {
  ta.value = `I got rejected from 40 jobs before my first offer.

Here's what changed in the last 5 applications:

${styled("1. I tailored every resume", "bold")} to the job description, using its exact words.
${styled("2. I sent fewer, better applications", "bold")}: 5 a week instead of 30.
${styled("3. I asked for referrals", "bold")} before applying, not after.

The offer came from application number 44.

What's the one change that helped your job search most?`;
  update();
});
ta.value = U.store.get("li-draft", ""); update();
})();
