/* What an ATS sees: extract a PDF's text in reading order and flag layout problems. Runs in the browser. */
(() => {
const U = window.MHU, $ = s => document.querySelector(s);
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.]+/, PHONE = /\+?\d[\d\s().-]{8,}\d/;

function columnsOnPage(p) {
  // Group items into visual lines by y. A second column shows up as many lines that start (or continue after a wide gap)
  // in the middle band of the page. Items starting near the right edge are usually right-aligned dates, so they're ignored.
  const lines = new Map();
  for (const it of p.items) {
    if (!it.str.trim()) continue;
    const key = Math.round(it.y / 3);
    (lines.get(key) || lines.set(key, []).get(key)).push(it);
  }
  const all = [...lines.values()].map(items => items.sort((a, b) => a.x - b.x));
  const minX = Math.min(...all.map(items => items[0].x));
  const lo = minX + p.width * 0.25, hi = p.width * 0.7;
  let right = 0, left = 0;
  for (const items of all) {
    if (items[0].x < minX + p.width * 0.05) left++;
    if (items.some(it => it.x >= lo && it.x <= hi && it.str.trim().length > 2)) right++;
  }
  return {total: all.length, right, left};
}

function contactChecks(doc) {
  const checks = [], add = (lvl, title, detail) => checks.push({lvl, title, detail});
  // contact details only in the top or bottom strip (header/footer)
  const inBody = (re) => doc.pages.some(p => p.items.some(it => re.test(it.str) && it.y < p.height * 0.92 && it.y > p.height * 0.06));
  const anywhere = re => re.test(doc.text);
  for (const [name, re] of [["email address", EMAIL], ["phone number", PHONE]]) {
    if (!anywhere(re)) add("bad", `No ${name} found in the text`, `If it's in an image or icon, an ATS can't see it. Add your ${name} as plain text.`);
    else if (!inBody(re)) add("warn", `Your ${name} is only in the page header or footer`, "Some parsers skip headers and footers. Repeat it in the main body, just under your name.");
  }
  if (anywhere(EMAIL) && inBody(EMAIL) && anywhere(PHONE) && inBody(PHONE)) add("ok", "Contact details are in the main body", "");

  return checks;
}

function analyse(doc) {
  const checks = [], add = (lvl, title, detail) => checks.push({lvl, title, detail});
  const chars = doc.text.replace(/\s/g, "").length;
  const empty = doc.pages.filter(p => p.text.replace(/\s/g, "").length < 20).map(p => p.n);
  if (chars < 200) add("bad", "Almost no text in this PDF", "It looks like a scanned image or a design exported as a picture. An ATS will see a blank page. Export a text-based PDF from Word, Google Docs or a resume builder.");
  else if (empty.length) add("bad", `Page ${empty.join(", ")} has no readable text`, "That page is probably an image. Anything on it is invisible to an ATS.");
  else add("ok", "All text is selectable", `${doc.pages.length} page${doc.pages.length > 1 ? "s" : ""}, ${chars.toLocaleString()} characters extracted.`);

  let colPages = [];
  if (chars < 200) return checks.concat(contactChecks(doc));
  for (const p of doc.pages) { const c = columnsOnPage(p); if (c.total >= 8 && c.right >= 6 && c.right / c.total >= 0.2 && c.left >= 4) colPages.push(p.n); }
  colPages.length ? add("warn", `Two-column layout detected${doc.pages.length > 1 ? ` on page ${colPages.join(", ")}` : ""}`, "Parsers may read across both columns line by line, or read one column in the middle of the other. Check the text below: if job titles, dates and bullets are out of order, switch to a single column.")
                  : add("ok", "Single-column layout", "The text should come out in the order you wrote it.");

  const pua = (doc.text.match(/[-�]/g) || []).length;
  pua ? add("warn", `${pua} unreadable symbol${pua > 1 ? "s" : ""} found`, "These are usually icons from an icon font (phone, email, location). They come out as blank boxes or junk. Use plain words like 'Email:' instead.")
      : add("ok", "No icon-font symbols", "");

  checks.push(...contactChecks(doc));
  const lig = (doc.text.match(/[ﬀ-ﬆ]/g) || []).length;
  if (lig) add("warn", "Joined letters (ligatures) in the text", `Found ${lig} characters like "ﬁ" or "ﬂ". Some systems read "ofﬁce" as a different word from "office", so keyword searches can miss it. Try a different font or export setting.`);
  return checks;
}

let lastText = "";
const render = (doc) => {
  $("#tvOut").hidden = false;
  const icon = {ok: "✓", warn: "!", bad: "✕"};
  $("#tvChecks").innerHTML = analyse(doc).map(c => `<li class="${c.lvl}"><i>${icon[c.lvl]}</i><div><b>${U.esc(c.title)}</b>${c.detail ? `<span>${U.esc(c.detail)}</span>` : ""}</div></li>`).join("");
  lastText = doc.text;
  $("#tvText").innerHTML = doc.pages.map(p => `<span class="pg">Page ${p.n}</span>${U.esc(p.text.trim()) || "<em>(no text on this page)</em>"}`).join("\n");
  $("#tvOut").scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start"});
};
const load = async (buf, label) => {
  try { render(await U.readPdf(buf)); U.toast(`Read ${label}.`); }
  catch (e) { U.toast("Couldn't read that file. Is it a PDF?"); }
};
U.bindDrop($("#tvFile"), async f => load(await f.arrayBuffer(), f.name));
$("#tvSample").addEventListener("click", async () => {
  try { const r = await fetch(U.root + U.mh.samplePdf); load(await r.arrayBuffer(), "the sample resume"); }
  catch (e) { U.toast("Couldn't load the sample."); }
});
$("#tvCopy").addEventListener("click", async () => U.toast(await U.copy(lastText) ? "Text copied." : "Copy failed. Select the text and copy it instead."));
})();
