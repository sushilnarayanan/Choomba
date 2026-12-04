/* Shared by CSV to Excel, Excel to CSV and CSV to PDF (data-mode on #scTool). */
(() => {
const $ = s => document.querySelector(s), out = $("#scOut"), MODE = $("#scTool").dataset.mode;
let book = null, file = null;
const sheetSel = $("#scSheet");
const load = async f => {
  try {
    const {wb} = await FT.readSheet(f); book = wb; file = f;
    sheetSel.innerHTML = (wb.SheetNames.length > 1 && MODE !== "csv2xlsx" ? '<option value="*">All sheets</option>' : "") + wb.SheetNames.map(n => `<option>${MHU.esc(n)}</option>`).join("");
    sheetSel.value = wb.SheetNames[0]; sheetSel.closest("label").hidden = wb.SheetNames.length < 2;
    show(); $("#scGo").disabled = false; FT.say(out, "");
  } catch (err) { FT.say(out, "That file couldn't be read. Use a .csv, .xlsx, .xls or .ods file.", "err"); }
};
const show = () => FT.preview(FT.rowsOf(book, sheetSel.value === "*" ? book.SheetNames[0] : sheetSel.value), $("#scPrev"));
sheetSel.addEventListener("change", show);
FT.drop($("#scFile"), fs => load(fs[0]));

let fontsReady = null;
const fonts = async doc => {
  fontsReady = fontsReady || Promise.all(["DejaVuSansCondensed", "DejaVuSansCondensed-Bold"].map(async n => {
    const b = new Uint8Array(await (await fetch(MHU.root + "assets/vendor/fonts/" + n + ".ttf")).arrayBuffer()); let s = ""; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return [n, btoa(s)]; }));
  for (const [n, b64] of await fontsReady) { doc.addFileToVFS(n + ".ttf", b64); doc.addFont(n + ".ttf", "DejaVu", n.endsWith("Bold") ? "bold" : "normal"); }
  doc.setFont("DejaVu", "normal");
};
$("#scGo").addEventListener("click", e => FT.busy(e.target, async () => {
  try {
    const names = sheetSel.value === "*" ? book.SheetNames : [sheetSel.value], b = FT.base(file.name);
    if (MODE === "csv2xlsx") {
      const rows = FT.rowsOf(book, names[0]); if (!rows.length) throw new Error("The file is empty.");
      // keep numbers as numbers so Excel can add them up
      const typed = rows.map((r, i) => r.map(v => { if (i === 0 && $("#scHeader").checked) return v; const t = String(v).trim(); return /^-?\d{1,15}(\.\d+)?$/.test(t) && !/^0\d/.test(t) ? +t : v; }));
      const blob = FT.xlsxBlob(typed, b); FT.download(blob, b + ".xlsx"); FT.say(out, `Done. ${rows.length.toLocaleString()} rows saved as ${b}.xlsx.`, "ok");
    } else if (MODE === "xlsx2csv") {
      const parts = names.map(n => ({name: (names.length > 1 ? `${b}-${n}` : b).replace(/[\\/:*?"<>|]/g, "-") + ".csv", blob: FT.csvBlob(FT.rowsOf(book, n))}));
      if (parts.length === 1) FT.download(parts[0].blob, parts[0].name); else await FT.zip(parts, b + "-csv.zip");
      FT.say(out, `Done. ${parts.length} CSV file${parts.length > 1 ? "s" : ""}, UTF-8, ready for Excel, Google Sheets or any upload form.`, "ok");
    } else {
      const {jsPDF} = window.jspdf, rows = FT.rowsOf(book, names[0]); if (!rows.length) throw new Error("The file is empty.");
      const cols = Math.max(...rows.map(r => r.length)), orient = $("#scOrient").value === "auto" ? (cols > 6 ? "landscape" : "portrait") : $("#scOrient").value;
      const doc = new jsPDF({orientation: orient, unit: "pt", format: $("#scPage").value}); await fonts(doc);
      const head = $("#scHeader").checked ? [rows[0]] : undefined, body = $("#scHeader").checked ? rows.slice(1) : rows, title = $("#scTitle").value.trim();
      const fs = cols > 14 ? 6 : cols > 10 ? 7 : cols > 7 ? 8 : 9;
      if (title) { doc.setFont("DejaVu", "bold"); doc.setFontSize(14); doc.text(title, 40, 40); }
      doc.autoTable({head, body, startY: title ? 54 : 36, margin: {left: 30, right: 30}, styles: {font: "DejaVu", fontSize: fs, cellPadding: 3, overflow: "linebreak"},
        headStyles: {font: "DejaVu", fontStyle: "bold", fillColor: [18, 16, 20], textColor: 255}, alternateRowStyles: {fillColor: [246, 242, 252]},
        didDrawPage: d => { doc.setFontSize(8); doc.setTextColor(120); doc.text(`Page ${doc.internal.getNumberOfPages()}`, doc.internal.pageSize.getWidth() - 70, doc.internal.pageSize.getHeight() - 16); doc.setTextColor(0); }});
      const blob = doc.output("blob"); FT.download(blob, b + ".pdf"); FT.say(out, `Done. ${body.length.toLocaleString()} rows on ${doc.internal.getNumberOfPages()} page${doc.internal.getNumberOfPages() > 1 ? "s" : ""}.`, "ok");
    }
  } catch (err) { FT.say(out, err.message || "Something went wrong reading that file.", "err"); }
}));
})();
