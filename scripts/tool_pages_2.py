"""Batch 2: PDF, image, spreadsheet, India pay and work-date tools. Each runs fully in the browser."""

def drop(id_, accept, label, sub, multiple=False, icon="file"):
    return (f'<label class="drop"><input type="file" id="{id_}" accept="{accept}"{" multiple" if multiple else ""}>'
            f'<svg class="i" style="width:34px;height:34px"><use href="#{icon}"/></svg><b>{label}</b><small>{sub}</small></label>')

def status(id_):
    return f'<p class="status" id="{id_}" role="status" aria-live="polite"></p>'

PRIV = '<p class="note">Your files stay on your device. Everything happens in this browser tab, and nothing is uploaded.</p>'
PDF_ACC = "application/pdf,.pdf"
IMG_ACC = "image/*,.heic,.heif"
SHEET_ACC = ".csv,.tsv,.txt,.xlsx,.xls,.xlsm,.ods,text/csv"
PDF_LIBS = ["pdf-lib", "pdfjs", "jszip"]
IMG_LIBS = ["jszip"]

def radios(name, opts, checked):
    return '<div class="segr" role="radiogroup">' + "".join(
        f'<label><input type="radio" name="{name}" value="{v}"{" checked" if v == checked else ""}><span>{l}</span></label>' for v, l in opts) + "</div>"

PRIVACY_PDF = '''<h2 class="x">Is it safe for work documents?</h2>
<p>Yes. The file is opened by your own browser and never sent to a server. That matters for payslips, offer letters, contracts and ID proofs, which most company security policies don't allow you to upload to random websites. You can even switch off your internet once the page has loaded and it still works.</p>'''

# ---------------------------------------------------------------- PDF
def pages_widget(mode):
    verb = "delete" if mode == "delete" else "keep"
    return f'''<div class="tool-ui" id="try"><div id="ppTool" data-mode="{mode}" hidden></div>
{drop("ppFile", PDF_ACC, "Choose a PDF or drop it here", "Up to a few hundred pages")}
<div id="ppTools" hidden style="display:grid;gap:12px">
<div class="row2"><p class="note" id="ppCount" style="margin:0"></p>
<div class="actions"><label class="f" style="min-width:200px"><span class="sr">Pages to {verb}</span><input class="inp" id="ppRanges" placeholder="Or type pages: 2, 5-7"></label><button class="pill" type="button" id="ppApply">Select</button><button class="pill" type="button" id="ppClear">Clear</button></div></div>
<div class="pages" id="ppPages"></div>
<div class="actions"><button class="pill o" type="button" id="ppGo" disabled>{"Delete selected pages and download" if mode == "delete" else "Extract selected pages"}</button></div></div>
{status("ppOut")}{PRIV}</div>'''

PDF_PAGES = [
dict(slug="merge-pdf", icon="merge", color="#FF5C8A", name="Merge PDF", h1="Merge PDF files",
  title="Merge PDF files free, without uploading them", tile="Combine several PDFs into one file, in the order you choose.",
  desc="Combine PDFs into one file in your browser. Put offer letters, ID proofs and certificates in the right order and download a single PDF. Free, no sign-up, nothing uploaded.",
  intro="Add your PDFs, put them in order and download one combined file. Handy when HR asks for all your documents as a single PDF.",
  libs=PDF_LIBS, widget=f'''<div class="tool-ui" id="try">{drop("mpFile", PDF_ACC, "Choose PDFs or drop them here", "Pick two or more. You can add more later.", True)}
<ul class="files" id="mpList"></ul><div class="actions"><button class="pill o" type="button" id="mpGo" disabled>Merge</button></div>{status("mpOut")}{PRIV}</div>''',
  guide=f'''<h2 class="x">How to merge PDFs</h2><ol><li>Choose your PDF files, or drag them onto the box.</li><li>Use the arrows to put them in order. The top file comes first.</li><li>Press <b>Merge</b>. Your combined PDF downloads straight away.</li></ol>
<h2 class="x">Common uses at work</h2><ul><li>Joining documents for a new job: offer letter, ID proof, degree certificates and relieving letters in one file.</li><li>Putting receipts together for an expense claim.</li><li>Combining a cover letter and resume when a form only takes one upload.</li></ul>{PRIVACY_PDF}''',
  related=["compress-pdf", "split-pdf"]),
dict(slug="split-pdf", icon="cut", color="#FF9F5A", name="Split PDF", h1="Split a PDF",
  title="Split a PDF into pages or ranges, free and private", tile="Break a PDF into single pages or the page ranges you need.",
  desc="Split a PDF into single pages, every few pages, or custom ranges like 1-3, 5. Runs in your browser, so your documents are never uploaded.",
  intro="Turn one PDF into several: every page on its own, every few pages, or the exact ranges you type.",
  libs=PDF_LIBS, widget=f'''<div class="tool-ui" id="try">{drop("spFile", PDF_ACC, "Choose a PDF or drop it here", "One file at a time")}
<p class="note" id="spInfo"></p>
{radios("spMode", [("ranges", "Pages I choose"), ("all", "Every page separately"), ("every", "Every few pages")], "ranges")}
<label class="f">Page ranges<input class="inp" id="spRanges" placeholder="e.g. 1-3, 4-6, 9" value="1-2"></label>
<label class="f">Pages per file<input class="inp" id="spEvery" type="number" min="1" value="2"></label>
<div class="actions"><button class="pill o" type="button" id="spGo" disabled>Split PDF</button></div>{status("spOut")}{PRIV}</div>''',
  guide=f'''<h2 class="x">Three ways to split</h2><ul><li><b>Pages I choose:</b> type ranges separated by commas. Each range becomes its own PDF. "1-3, 4-6" gives two files.</li><li><b>Every page separately:</b> one PDF per page, downloaded together as a ZIP file.</li><li><b>Every few pages:</b> for example every 2 pages, useful for scanned two-page forms.</li></ul>
<p>To pull a few pages into one new PDF, use <a href="../extract-pdf-pages/">extract pages</a> instead.</p>{PRIVACY_PDF}''',
  related=["extract-pdf-pages", "merge-pdf"]),
dict(slug="rotate-pdf", icon="rotate", color="#7CD3FF", name="Rotate PDF", h1="Rotate PDF pages",
  title="Rotate PDF pages and save, free and in your browser", tile="Turn sideways or upside-down pages the right way and save.",
  desc="Fix sideways scans: rotate single pages or the whole PDF by 90 degrees and save it. Free, private, no sign-up.",
  intro="Click any page to turn it 90 degrees, or rotate them all at once, then save. Fixes sideways scans from the office printer.",
  libs=PDF_LIBS, widget=f'''<div class="tool-ui" id="try">{drop("rpFile", PDF_ACC, "Choose a PDF or drop it here", "You'll see every page")}
<div id="rpTools" hidden style="display:grid;gap:12px"><div class="actions"><button class="pill" type="button" id="rpLeft">Rotate all left</button><button class="pill" type="button" id="rpRight">Rotate all right</button><button class="pill" type="button" id="rpReset">Reset</button></div>
<div class="pages" id="rpPages"></div><div class="actions"><button class="pill o" type="button" id="rpGo">Save rotated PDF</button></div></div>{status("rpOut")}{PRIV}</div>''',
  guide=f'''<h2 class="x">How to rotate a PDF</h2><ol><li>Choose your PDF. Every page appears as a thumbnail.</li><li>Click a page to turn it 90° clockwise. Click again to keep turning.</li><li>Press <b>Save rotated PDF</b>.</li></ol><p>The rotation is saved in the file itself, so it opens the right way up everywhere, including on phones and in email previews.</p>{PRIVACY_PDF}''',
  related=["delete-pdf-pages", "merge-pdf"]),
dict(slug="delete-pdf-pages", icon="cut", color="#FFC9D7", name="Delete PDF pages", h1="Delete pages from a PDF",
  title="Delete pages from a PDF free, without uploading it", tile="Remove blank, extra or private pages before you share a PDF.", script="pdf-pages",
  desc="Remove pages from a PDF: click the ones you don't want, or type page numbers, and download the rest. Free and private.",
  intro="Click the pages you don't want, or type their numbers, and download a PDF without them. Good for dropping blank scans or private pages before you share.",
  libs=PDF_LIBS, widget=pages_widget("delete"),
  guide=f'''<h2 class="x">How to delete PDF pages</h2><ol><li>Choose your PDF. Every page appears as a thumbnail.</li><li>Click the pages to remove. They turn red. Or type numbers like <b>2, 5-7</b> and press <b>Select</b>.</li><li>Press <b>Delete selected pages and download</b>.</li></ol>
<p>Your original file isn't changed. You get a new copy without those pages.</p>{PRIVACY_PDF}''',
  related=["extract-pdf-pages", "rotate-pdf"]),
dict(slug="extract-pdf-pages", icon="files", color="#9FE3B9", name="Extract PDF pages", h1="Extract pages from a PDF",
  title="Extract pages from a PDF into a new file, free", tile="Pull just the pages you need into a new PDF.", script="pdf-pages",
  desc="Pick the pages you need from a PDF and save them as a new file. Take one payslip out of a year's bundle or one page of a contract. Free and private.",
  intro="Pick the pages you need and save them as a new PDF. Take one payslip out of a year's bundle, or the signed page out of a contract.",
  libs=PDF_LIBS, widget=pages_widget("extract"),
  guide=f'''<h2 class="x">How to extract PDF pages</h2><ol><li>Choose your PDF.</li><li>Click the pages to keep, or type numbers like <b>1, 4-6</b>.</li><li>Press <b>Extract selected pages</b>. They're saved in their original order as one new PDF.</li></ol>
<p>Need each page as a separate file instead? Use <a href="../split-pdf/">split PDF</a>.</p>{PRIVACY_PDF}''',
  related=["split-pdf", "delete-pdf-pages"]),
dict(slug="jpg-to-pdf", icon="image", color="#FFD43B", name="JPG to PDF", h1="JPG to PDF converter",
  title="JPG to PDF: turn photos into one PDF, free and private", tile="Turn photos or scans into one PDF, on A4 or Letter pages.",
  desc="Convert JPG, PNG and other images into a single PDF on A4, Letter or original-size pages. Phone photos are turned the right way up. Free, no upload.",
  intro="Turn photos of documents into one tidy PDF. Pick A4 or Letter pages, put the images in order and download.",
  libs=PDF_LIBS, widget=f'''<div class="tool-ui" id="try">{drop("jpFile", IMG_ACC, "Choose images or drop them here", "JPG, PNG, WebP. Add as many as you need.", True, "image")}
<ul class="files" id="jpList"></ul>
<div class="three"><label class="f">Page size<select class="inp" id="jpSize"><option value="a4">A4</option><option value="letter">US Letter</option><option value="fit">Same as the image</option></select></label>
<label class="f">Orientation<select class="inp" id="jpOrient"><option value="auto">Match each image</option><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select></label>
<label class="f">Margin<select class="inp" id="jpMargin"><option value="0">None</option><option value="20" selected>Small</option><option value="48">Large</option></select></label></div>
<div class="actions"><button class="pill o" type="button" id="jpGo" disabled>Create PDF</button></div>{status("jpOut")}{PRIV}</div>''',
  guide=f'''<h2 class="x">How to turn photos into a PDF</h2><ol><li>Choose your images. Phone photos are fine: they're turned the right way up automatically.</li><li>Put them in order with the arrows.</li><li>Pick a page size. A4 is standard in most countries and Letter in the US and Canada.</li><li>Press <b>Create PDF</b>.</li></ol>
<p>Got an iPhone photo in HEIC format? Share it as JPG from your phone first, or set Camera, Formats to "Most Compatible". If the PDF is too big for an upload form, run it through <a href="../compress-pdf/">compress PDF</a>.</p>''',
  related=["compress-pdf", "pdf-to-jpg"]),
dict(slug="pdf-to-word", icon="file", color="#7CD3FF", name="PDF to Word", h1="PDF to Word converter",
  title="PDF to Word converter: free, private, no sign-up", tile="Drop a PDF, get an editable Word file.",
  desc="Convert PDF to an editable Word (.docx) file in your browser. Keeps headings, bold text, bullet lists, tables and pictures. Free, no sign-up, your file is never uploaded.",
  intro="Drop your PDF below. It turns into an editable Word file and downloads by itself. No settings, no sign-up.",
  libs=["pdfjs", "jszip"], widget=f'''<div class="tool-ui" id="try">{drop("pwFile", PDF_ACC, "Choose a PDF or drop it here", "Converts and downloads automatically", True)}
<ul class="files" id="pwList"></ul>{status("pwOut")}{PRIV}</div>''',
  guide=f'''<h2 class="x">How to convert PDF to Word</h2><ol><li>Choose your PDF, or drag it onto the box. You can add several at once.</li><li>The Word file downloads by itself.</li><li>Open it in Word, Google Docs or LibreOffice and edit.</li></ol>
<h2 class="x">What carries over</h2><p>Text, font sizes, bold and italic, headings, bullet and numbered lists, simple tables, pictures and page size. A PDF doesn't store paragraphs or tables, only where each letter sits, so the converter has to work them out. Expect to tidy up complex designs, such as brochures or heavily styled resumes. Text colours and links aren't kept.</p>
<h2 class="x">Scanned PDFs</h2><p>If your PDF is a scan or a photo of a page, there's no text inside it to extract. Those pages go into the Word file as pictures. This tool doesn't do OCR (reading text from images). Some Indian-language PDFs also extract with wrong characters, so check them before you use them.</p>{PRIVACY_PDF}''',
  related=["merge-pdf", "compress-pdf"]),
dict(slug="pdf-to-jpg", icon="image", color="#B48CFF", name="PDF to JPG", h1="PDF to JPG converter",
  title="PDF to JPG: save PDF pages as images, free and private", tile="Save PDF pages as JPG or PNG images, one per page.",
  desc="Convert PDF pages to JPG or PNG images in your browser. Choose the pages and quality. Ideal for posting a certificate on LinkedIn. Free, no upload.",
  intro="Save each PDF page as an image, ready to post a certificate on LinkedIn or paste a page into a slide.",
  libs=PDF_LIBS, widget=f'''<div class="tool-ui" id="try">{drop("pjFile", PDF_ACC, "Choose a PDF or drop it here", "One file at a time")}<p class="note" id="pjInfo"></p>
<div class="three"><label class="f">Pages<input class="inp" id="pjRanges" placeholder="All pages"></label>
<label class="f">Format<select class="inp" id="pjType"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></label>
<label class="f">Quality<select class="inp" id="pjQ"><option value="1.5">Normal (good for screens)</option><option value="2" selected>High</option><option value="3">Print quality</option></select></label></div>
<div class="actions"><button class="pill o" type="button" id="pjGo" disabled>Convert to images</button></div>{status("pjOut")}{PRIV}</div>''',
  guide=f'''<h2 class="x">How to convert PDF to JPG</h2><ol><li>Choose your PDF.</li><li>Leave pages blank for all of them, or type something like <b>1, 3-4</b>.</li><li>Pick JPG for photos and smaller files, or PNG for sharp text and diagrams.</li><li>Press <b>Convert</b>. One page downloads as an image; several come as a ZIP file.</li></ol>
<h2 class="x">Posting a certificate on LinkedIn</h2><p>Convert the certificate page to JPG at High quality, then add it to a post or to the Licenses and certifications section of your profile.</p>{PRIVACY_PDF}''',
  related=["jpg-to-pdf", "linkedin-photo-maker"]),
dict(slug="compress-pdf", icon="shrink", color="#4BD35E", name="Compress PDF", h1="Compress a PDF",
  title="Compress PDF to 100 KB, 200 KB or any size, free and private", tile="Shrink a PDF under an upload limit like 200 KB or 2 MB.",
  desc="Reduce PDF file size for job portals and government forms. Pick a quality level or type a target like 200 KB and it gets as close as it can. Free, nothing uploaded.",
  intro="Make a PDF small enough for that upload form. Pick a level, or type the limit, like 200 KB, and it shrinks the file to fit.",
  libs=PDF_LIBS, widget=f'''<div class="tool-ui" id="try">{drop("cpFile", PDF_ACC, "Choose a PDF or drop it here", "Scans and photo-heavy PDFs shrink the most")}<p class="note" id="cpInfo"></p>
{radios("cpMode", [("target", "Fit under a size"), ("level", "Pick a level")], "target")}
<div class="row2" id="cpTargetRow"><label class="f">Target size<input class="inp" id="cpTarget" type="number" min="10" value="200"></label><label class="f">Unit<select class="inp" id="cpUnit"><option>KB</option><option>MB</option></select></label></div>
<label class="f">Level<select class="inp" id="cpLevel"><option value="high">Light: best quality</option><option value="medium" selected>Medium: good balance</option><option value="small">Strong: smallest file</option></select></label>
<div class="actions"><button class="pill o" type="button" id="cpGo" disabled>Compress PDF</button></div>{status("cpOut")}
<p class="note">How it works: each page is saved again as an image at lower quality. The text will look the same but you won't be able to select or search it. Keep your original if you need that.</p></div>''',
  guide=f'''<h2 class="x">Why compress a PDF?</h2><p>Job portals, visa sites and government forms often cap uploads at 100 KB, 200 KB, 500 KB or 2 MB. Scanned documents and photos saved as PDF are usually far bigger than that.</p>
<h2 class="x">Tips for hitting a small limit</h2><ul><li>Remove pages you don't need first with <a href="../delete-pdf-pages/">delete pages</a>. Fewer pages means more quality per page.</li><li>Black-and-white scans compress much better than colour photos.</li><li>If a 1-page document still won't fit under 100 KB, rescan it at a lower resolution, such as 150 DPI.</li></ul>{PRIVACY_PDF}''',
  related=["merge-pdf", "image-compressor"]),
dict(slug="watermark-pdf", icon="stamp", color="#FF8A70", name="Watermark PDF", h1="Add a watermark to a PDF",
  title="Watermark a PDF: stamp text on every page, free and private", tile="Stamp 'For verification only' on ID proofs before you share them.",
  desc="Add a text watermark like 'Copy for KYC only' to every page of a PDF. Choose size, colour, position and transparency. Works in any language. Free, no upload.",
  intro="Stamp text across every page before you share a document, such as “Copy for HR verification only” on your ID proof. It makes copies harder to misuse.",
  libs=PDF_LIBS, widget=f'''<div class="tool-ui" id="try">{drop("wmFile", PDF_ACC, "Choose a PDF or drop it here", "One file at a time")}<p class="note" id="wmInfo"></p>
<label class="f">Watermark text<input class="inp" id="wmText" value="Copy for verification only" maxlength="80"></label>
<div class="three"><label class="f">Position<select class="inp" id="wmPos"><option value="diagonal">Across the middle</option><option value="center">Centre, straight</option><option value="top">Top</option><option value="bottom">Bottom</option></select></label>
<label class="f">Colour<input class="inp" type="color" id="wmColor" value="#d7263d"></label>
<label class="f">Transparency<input type="range" id="wmOpacity" min="10" max="80" value="30"></label></div>
<label class="f">Size<input type="range" id="wmSize" min="40" max="140" value="100"></label>
<div class="wmprev" id="wmPrev" aria-hidden="true"></div>
<div class="actions"><button class="pill o" type="button" id="wmGo" disabled>Add watermark</button></div>{status("wmOut")}{PRIV}</div>''',
  guide=f'''<h2 class="x">Why watermark your documents?</h2><p>When you send an Aadhaar card, passport or PAN to an employer, landlord or bank, anyone with the file could reuse it. A watermark that says who it's for and why, such as "For Acme Ltd background check, Dec 2026", makes misuse much harder.</p>
<h2 class="x">Good watermark wording</h2><ul><li>Copy for verification only</li><li>For [company] HR records only</li><li>Not valid for any other purpose</li></ul>{PRIVACY_PDF}''',
  related=["add-page-numbers", "merge-pdf"]),
dict(slug="add-page-numbers", icon="hash", color="#DDF35A", name="Add page numbers to PDF", h1="Add page numbers to a PDF",
  title="Add page numbers to a PDF free: Page 1 of N, any position", tile="Number your pages, with formats like Page 1 of 12.",
  desc="Number the pages of a PDF: choose the position, a format like 'Page 1 of 12', a start number and whether to skip the cover. Free, in your browser.",
  intro="Number every page of a report, tender or submission. Pick where the number goes and how it reads.",
  libs=PDF_LIBS, widget=f'''<div class="tool-ui" id="try">{drop("pnFile", PDF_ACC, "Choose a PDF or drop it here", "One file at a time")}<p class="note" id="pnInfo"></p>
<div class="three"><label class="f">Position<select class="inp" id="pnPos"><option value="bottom-center">Bottom centre</option><option value="bottom-right">Bottom right</option><option value="bottom-left">Bottom left</option><option value="top-right">Top right</option><option value="top-center">Top centre</option></select></label>
<label class="f">Format<select class="inp" id="pnFmt"><option value="n">1</option><option value="page">Page 1</option><option value="of" selected>Page 1 of 12</option><option value="slash">1 / 12</option></select></label>
<label class="f">Size<select class="inp" id="pnSize"><option>9</option><option selected>10</option><option>12</option></select></label></div>
<div class="row2"><label class="f">Start at<input class="inp" id="pnStart" type="number" min="1" value="1"></label><label class="tick" style="align-self:end"><input type="checkbox" id="pnSkip"> Don't number the first page (cover)</label></div>
<p class="note" id="pnEx"></p><div class="actions"><button class="pill o" type="button" id="pnGo" disabled>Add page numbers</button></div>{status("pnOut")}{PRIV}</div>''',
  guide=f'''<h2 class="x">When page numbers matter</h2><ul><li>Reports and proposals that people discuss on a call ("look at page 7").</li><li>Tenders and applications that ask for numbered pages.</li><li>Documents you <a href="../merge-pdf/">merged</a> from several files.</li></ul><p>If you skip the cover, numbering starts on the second page at the number you choose.</p>{PRIVACY_PDF}''',
  related=["merge-pdf", "watermark-pdf"]),
]

# ---------------------------------------------------------------- images
def img_widget(mode, kb=None):
    fmt_same = '<option value="same">Same as the original</option>'
    fmt = f'''<label class="f">Save as<select class="inp" id="ibFormat">{fmt_same if mode != "convert" else ""}<option value="image/jpeg"{" selected" if mode == "convert" else ""}>JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></label>'''
    if mode == "compress":
        opts = f'''{radios("ibHow", [("target", "Under a file size"), ("quality", "Pick a quality")], "target")}
<div class="row2" id="ibTargetRow"><label class="f">Max size (KB)<input class="inp" id="ibTarget" type="number" min="5" value="{kb or 100}"></label>{fmt}</div>
<label class="f" id="ibQRow">Quality <b id="ibQVal"></b><input type="range" id="ibQ" min="10" max="95" value="70"></label>'''
    elif mode == "resize":
        opts = f'''{radios("ibHow", [("px", "By pixels"), ("pct", "By percentage")], "px")}
<div id="ibPxRow" style="display:grid;gap:12px"><label class="f">Common sizes<select class="inp" id="ibPreset"><option value="">Choose a size, or type your own</option><option value="400x400">LinkedIn profile photo · 400 × 400</option><option value="1584x396">LinkedIn banner · 1584 × 396</option><option value="1200x627">LinkedIn or X post · 1200 × 627</option><option value="1080x1080">Instagram square · 1080 × 1080</option><option value="1920x1080">Full HD · 1920 × 1080</option><option value="1280x720">HD slide · 1280 × 720</option></select></label>
<div class="three"><label class="f">Width (px)<input class="inp" id="ibW" type="number" min="1" value="1200"></label><label class="f">Height (px)<input class="inp" id="ibH" type="number" min="1" placeholder="Auto"></label><label class="tick" style="align-self:end"><input type="checkbox" id="ibLock" checked> Keep proportions</label></div></div>
<label class="f" id="ibPctRow">Percentage<input class="inp" id="ibPct" type="number" min="1" max="500" value="50"></label>{fmt}'''
    else:
        opts = fmt + '<p class="note">Transparent areas become white in JPG. Use PNG or WebP to keep them.</p>'
    return f'''<div class="tool-ui" id="try"><div id="ibTool" data-mode="{mode}"{f' data-kb="{kb}"' if kb else ""} hidden></div>
{drop("ibFile", IMG_ACC, "Choose images or drop them here", "JPG, PNG, WebP, GIF. Several at once is fine.", True, "image")}
<ul class="files" id="ibList"></ul>{opts}
<div class="actions"><button class="pill o" type="button" id="ibGo" disabled>{ {"compress": "Compress", "resize": "Resize", "convert": "Convert"}[mode] }</button></div>{status("ibOut")}<ul class="files" id="ibRes"></ul>{PRIV}</div>'''

IMG_PAGES = [
dict(slug="image-compressor", icon="shrink", color="#57D68D", name="Compress image to KB", h1="Compress an image to 20, 50 or 100 KB",
  title="Compress image to 50 KB, 100 KB or any size, free", tile="Shrink photos and signatures under a limit like 50 KB for forms.", script="image-batch",
  desc="Reduce JPG, PNG and WebP images to an exact size limit like 20 KB, 50 KB or 100 KB for job and government forms, or pick a quality. Batch, free, nothing uploaded.",
  intro="Application forms love limits like “photo under 50 KB”. Type the limit and it finds the best quality that fits, or pick a quality yourself.",
  libs=IMG_LIBS, widget=img_widget("compress"),
  guide='''<h2 class="x">Common size limits</h2><ul><li><b>Indian government and exam forms</b> often want a photo of 20 to 50 KB and a signature of 10 to 20 KB. Check the exact numbers in the notification.</li><li><b>Passport Seva</b> photo uploads must be under 250 KB at 630 × 810 pixels. Use the <a href="../passport-photo-maker/">passport photo maker</a> for the right size and crop.</li><li><b>Job portals</b> usually cap profile photos at 1 to 5 MB.</li></ul>
<h2 class="x">How it hits the limit</h2><p>It first lowers the JPG quality step by step until the file fits. If it still doesn't fit at a reasonable quality, it reduces the pixel size a little at a time. It tells you when it had to do that.</p>''',
  related=["image-resizer", "passport-photo-maker"]),
dict(slug="image-resizer", icon="image", color="#7CD3FF", name="Image resizer", h1="Resize an image",
  title="Resize images to exact pixels or a percentage, free", tile="Resize to exact pixels, a percentage or LinkedIn and social sizes.", script="image-batch",
  desc="Resize JPG, PNG and WebP images to exact pixel sizes, a percentage, or presets for LinkedIn, X and slides. Several images at once. Free and private.",
  intro="Set the width and height in pixels, scale by a percentage, or pick a ready-made size for LinkedIn and slides.",
  libs=IMG_LIBS, widget=img_widget("resize"),
  guide='''<h2 class="x">Useful sizes</h2><ul><li>LinkedIn profile photo: 400 × 400 pixels. The <a href="../linkedin-photo-maker/">LinkedIn photo maker</a> also crops it for you.</li><li>LinkedIn banner: 1584 × 396 pixels.</li><li>LinkedIn or X post image: 1200 × 627 pixels.</li><li>Slides (16:9): 1920 × 1080 or 1280 × 720 pixels.</li></ul>
<p>With <b>Keep proportions</b> ticked, the image fits inside the size you type without stretching. Untick it to force an exact size.</p>''',
  related=["image-compressor", "image-converter"]),
dict(slug="image-converter", icon="image", color="#FFC9D7", name="Image converter", h1="Convert images to JPG, PNG or WebP",
  title="Convert PNG to JPG, WebP to JPG and more, free and private", tile="Change PNG, WebP and other images to JPG, PNG or WebP.", script="image-batch",
  desc="Convert images between JPG, PNG and WebP in your browser: PNG to JPG, WebP to JPG, JPG to PNG. Several at once, nothing uploaded.",
  intro="Change the format of your images when a form only accepts JPG, or you need a PNG with a clear background.",
  libs=IMG_LIBS, widget=img_widget("convert"),
  guide='''<h2 class="x">Which format should I use?</h2><ul><li><b>JPG:</b> photos, and anything an upload form asks for. Smallest for photos, no transparency.</li><li><b>PNG:</b> screenshots, logos, signatures and anything with a see-through background.</li><li><b>WebP:</b> smaller than both, and fine for websites, but some older forms reject it.</li></ul>
<p>iPhone HEIC photos can't be opened by most browsers yet. On the iPhone, share the photo as JPG, or set Camera, Formats to "Most Compatible".</p>''',
  related=["image-compressor", "image-resizer"]),
dict(slug="linkedin-photo-maker", icon="person", color="#7CD3FF", name="LinkedIn profile photo maker", h1="LinkedIn profile photo maker",
  title="LinkedIn profile picture maker: crop to 400 × 400, free", tile="Crop your photo to LinkedIn's 400 × 400 size and preview the circle.",
  desc="Crop and centre your photo for LinkedIn at 400 × 400 pixels, with a live circle preview and a background colour if you zoom out. Free, private, no sign-up.",
  intro="Drag and zoom your photo inside the circle LinkedIn shows, then download a square JPG at the right size.",
  libs=[], widget=f'''<div class="tool-ui" id="try">{drop("lpFile", IMG_ACC, "Choose a photo or drop it here", "A clear, recent photo of your face works best", False, "person")}{status("lpOut")}
<div id="lpStage" hidden class="two"><div id="lpCrop"></div><div style="display:grid;gap:14px;align-content:start;justify-items:start">
<img id="lpPrev" class="lpprev" alt="Preview of your profile photo in a circle" width="160" height="160">
<label class="f">Background (shows if you zoom out)<input class="inp" type="color" id="lpBg" value="#cdb6f2"></label>
<label class="f">Size<select class="inp" id="lpSize"><option value="400">400 × 400 (LinkedIn's size)</option><option value="800">800 × 800 (sharper)</option></select></label>
<button class="pill o" type="button" id="lpGo">Download photo</button></div></div>{PRIV}</div>''',
  guide='''<h2 class="x">What makes a good LinkedIn photo</h2><ul><li>Your face takes up around 60% of the frame. Zoom in so it's not a full-body shot.</li><li>Look at the camera, with light on your face from a window in front of you.</li><li>A plain background. Zoom out slightly and pick a background colour if yours is busy.</li><li>Recent: it should look like you on a video call.</li></ul>
<h2 class="x">LinkedIn photo size</h2><p>LinkedIn recommends 400 × 400 pixels. It shows the photo as a circle, so keep your face in the middle. For the banner behind it, use 1584 × 396 pixels with the <a href="../image-resizer/">image resizer</a>.</p>''',
  related=["image-resizer", "linkedin-text-formatter"]),
dict(slug="passport-photo-maker", icon="camera", color="#FFD43B", name="Passport photo maker", h1="Passport size photo maker",
  title="Passport size photo maker: India, US, UK and Schengen", tile="Crop to passport sizes for India, US, UK and more, plus a print sheet.",
  desc="Make passport and visa photos at home for India (630 × 810), the US (2 × 2 inch), UK, Schengen, Canada and Australia. Download a digital file or a print sheet.",
  intro="Take a photo against a plain white wall, line your face up with the oval, and download the digital file or a sheet of prints to cut out.",
  libs=[], widget=f'''<div class="tool-ui" id="try"><label class="f">Photo type<select class="inp" id="ppSpec"><option value="in-upload">India passport: Passport Seva upload</option><option value="in-print">India passport: printed 35 × 45 mm</option><option value="us">US passport or visa: 2 × 2 inch</option><option value="uk">UK passport</option><option value="schengen">Schengen visa or EU</option><option value="ca">Canada passport</option><option value="au">Australia passport</option></select></label>
<p class="note" id="ppSpecTxt"></p>
{drop("ppFile", IMG_ACC, "Choose a photo or drop it here", "Plain white background, face the camera, no glasses", False, "camera")}{status("ppOut")}
<div id="ppStage" hidden class="two"><div id="ppCrop" class="ppcrop"></div><div style="display:grid;gap:12px;align-content:start">
<button class="pill o" type="button" id="ppDigital">Download digital photo</button><button class="pill" type="button" id="ppSheet">Download 6 × 4 print sheet</button>
<p class="note">Print the sheet at a photo shop or at home on 6 × 4 inch (4R) paper at "actual size", then cut along the grey lines.</p></div></div>{PRIV}</div>''',
  guide='''<h2 class="x">Indian passport photo rules</h2><p>Since Passport Seva moved to version 2.0, the uploaded photo must follow ICAO rules: 630 × 810 pixels, JPG, under 250 KB, plain white background, face taking up about 80% of the photo, eyes open and looking at the camera. Printed photos are 35 × 45 mm.</p>
<h2 class="x">Other countries</h2><ul><li><b>US:</b> 2 × 2 inches (51 × 51 mm), and 600 × 600 pixels for the online DS-160 form.</li><li><b>UK, Schengen and Australia:</b> 35 × 45 mm.</li><li><b>Canada:</b> 50 × 70 mm.</li></ul>
<p>Rules change and offices are strict. Always check the official page for your application before you print. This tool crops and sizes; it doesn't check your expression or lighting, and it doesn't remove the background, so stand against a plain white wall.</p>''',
  related=["image-compressor", "signature-maker"]),
dict(slug="signature-maker", icon="pen", color="#B48CFF", name="Signature maker", h1="Online signature maker",
  title="Create your signature online: draw or type, transparent PNG", tile="Draw or type a signature and download it as a transparent PNG.",
  desc="Draw your signature with a mouse or finger, or type it in a handwriting font. Download a transparent PNG, or a JPG sized for application forms. Free.",
  intro="Draw your signature with your finger or mouse, or type your name in a handwriting style. Download a clean PNG to place on documents.",
  libs=[], widget=f'''<div class="tool-ui" id="try"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Dancing+Script:wght@600&family=Great+Vibes&family=Homemade+Apple&display=swap">
<div class="actions" role="group" aria-label="Signature type"><button class="pill" type="button" data-sgtab="draw" aria-pressed="true">Draw</button><button class="pill" type="button" data-sgtab="type" aria-pressed="false">Type</button></div>
<div id="sgDraw"><canvas id="sgPad" class="sgpad" aria-label="Signature pad: draw here"></canvas><div class="actions"><button class="pill" type="button" id="sgUndo">Undo</button><button class="pill" type="button" id="sgClear">Clear</button></div></div>
<div id="sgType" hidden style="display:grid;gap:12px"><label class="f">Your name<input class="inp" id="sgName" placeholder="e.g. Priya Raman" maxlength="40"></label><div class="sgfonts" id="sgFonts"></div></div>
<div class="three"><label class="f">Ink<select class="inp" id="sgColor"><option value="#111111">Black</option><option value="#1a3fb0">Blue</option></select></label><label class="f">Pen thickness<input type="range" id="sgWidth" min="1.5" max="6" step="0.5" value="3"></label></div>
<div class="actions"><button class="pill o" type="button" id="sgPng">Download transparent PNG</button></div>
<details class="more"><summary>Need an exact size for a form?</summary><div class="three"><label class="f">Width (px)<input class="inp" id="sgW" type="number" min="20" placeholder="e.g. 140"></label><label class="f">Height (px)<input class="inp" id="sgH" type="number" min="10" placeholder="e.g. 60"></label><label class="f">Max size (KB)<input class="inp" id="sgKb" type="number" min="2" placeholder="e.g. 20"></label></div><button class="pill" type="button" id="sgJpg">Download JPG on white</button></details>
{status("sgOut")}{PRIV}</div>''',
  guide='''<h2 class="x">Where to use your signature</h2><ul><li>Signing offer letters, NDAs and forms without printing: place the PNG on the page in Word, Google Docs, Preview on a Mac, or Adobe Acrobat's Fill and Sign.</li><li>Application forms that ask for a scanned signature: use the exact-size option with the pixels and KB limit from the form.</li><li>Your email signature, if you like that look.</li></ul>
<h2 class="x">Is a drawn signature legally valid?</h2><p>For many everyday documents, such as offer letters and internal forms, a pasted signature image is accepted. Some documents need a certified digital signature (in India, a DSC or Aadhaar eSign). If in doubt, ask the person who sent you the document. This isn't legal advice.</p>''',
  related=["passport-photo-maker", "merge-pdf"]),
]

# ---------------------------------------------------------------- spreadsheets
def sheet_widget(mode):
    extra = ""
    if mode == "csv2pdf":
        extra = '''<div class="three"><label class="f">Page<select class="inp" id="scPage"><option value="a4">A4</option><option value="letter">US Letter</option></select></label><label class="f">Orientation<select class="inp" id="scOrient"><option value="auto">Automatic</option><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select></label><label class="f">Title (optional)<input class="inp" id="scTitle" placeholder="e.g. Team leave, Q1"></label></div>'''
    head = '<label class="tick"><input type="checkbox" id="scHeader" checked> First row is a header</label>' if mode != "xlsx2csv" else ""
    acc = ".csv,.tsv,.txt,text/csv" if mode == "csv2xlsx" else SHEET_ACC
    label = {"csv2xlsx": "Choose a CSV file", "xlsx2csv": "Choose an Excel file", "csv2pdf": "Choose a CSV or Excel file"}[mode]
    btn = {"csv2xlsx": "Download Excel file", "xlsx2csv": "Download CSV", "csv2pdf": "Create PDF"}[mode]
    return f'''<div class="tool-ui" id="try"><div id="scTool" data-mode="{mode}" hidden></div>
{drop("scFile", acc, label + " or drop it here", "Up to tens of thousands of rows", False, "table")}
<label class="f" hidden>Sheet<select class="inp" id="scSheet"></select></label><div id="scPrev"></div>{head}{extra}
<div class="actions"><button class="pill o" type="button" id="scGo" disabled>{btn}</button></div>{status("scOut")}{PRIV}</div>'''

SHEET_PAGES = [
dict(slug="csv-to-excel", icon="table", color="#4BD35E", name="CSV to Excel", h1="CSV to Excel converter",
  title="CSV to Excel (.xlsx) converter, free and private", tile="Turn a CSV export into a proper .xlsx file with real columns.", script="sheet-convert",
  desc="Convert CSV to Excel .xlsx in your browser, with columns split properly and numbers kept as numbers. Fixes exports that open as one long column. Free, no upload.",
  intro="Turn a CSV export into an .xlsx file with proper columns and numbers you can add up. Fixes files that open in Excel as one long column.",
  libs=["xlsx"], widget=sheet_widget("csv2xlsx"),
  guide='''<h2 class="x">Why does my CSV open in one column?</h2><p>Excel guesses the separator from your computer's region settings. A CSV with commas can land in one column on a computer set up for semicolons, and the other way round. Converting to .xlsx fixes it for everyone who opens the file.</p>
<h2 class="x">What it keeps</h2><ul><li>Numbers are stored as numbers, so SUM and pivot tables work.</li><li>Values with leading zeros, such as PIN codes, employee IDs and phone numbers, stay as text so the zeros aren't lost.</li><li>Commas, semicolons and tabs are all detected.</li></ul>''',
  related=["excel-to-csv", "remove-duplicates"]),
dict(slug="excel-to-csv", icon="table", color="#FFD43B", name="Excel to CSV", h1="Excel to CSV converter",
  title="Excel to CSV converter: .xlsx to UTF-8 CSV, free", tile="Save one sheet or every sheet of a workbook as CSV.", script="sheet-convert",
  desc="Convert .xlsx, .xls and .ods spreadsheets to UTF-8 CSV for uploads and imports. Pick one sheet or export every sheet at once. Free and private.",
  intro="Save a sheet as CSV for a tool or form that only takes CSV. Pick one sheet, or export them all at once.",
  libs=["xlsx", "jszip"], widget=sheet_widget("xlsx2csv"),
  guide='''<h2 class="x">Why UTF-8 matters</h2><p>CSV files saved the old way can garble names with accents, the rupee sign or non-English text. These CSVs are UTF-8 with a marker that Excel recognises, so names like José or ₹ survive the round trip.</p>
<h2 class="x">Workbooks with several sheets</h2><p>CSV holds one table, so each sheet becomes its own file. Choose <b>All sheets</b> to get them together in a ZIP.</p>''',
  related=["csv-to-excel", "csv-to-pdf"]),
dict(slug="csv-to-pdf", icon="table", color="#FF9F5A", name="CSV to PDF", h1="CSV or Excel to PDF",
  title="CSV to PDF and Excel to PDF: a clean printable table, free", tile="Turn a CSV or Excel sheet into a clean, printable PDF table.", script="sheet-convert",
  desc="Convert a CSV or Excel sheet into a neat PDF table with a header row, page numbers and automatic landscape for wide sheets. Free, in your browser.",
  intro="Turn a spreadsheet into a neat PDF table you can email or print, with the header repeated on every page.",
  libs=["xlsx", "jspdf"], widget=sheet_widget("csv2pdf"),
  guide='''<h2 class="x">How it lays out your table</h2><ul><li>Wide sheets, with more than six columns, switch to landscape automatically.</li><li>The header row repeats at the top of every page.</li><li>Long text wraps inside its cell instead of running off the page.</li><li>Page numbers are added at the bottom.</li></ul><p>For very wide sheets, with more than 15 columns, delete columns you don't need first so the text stays readable.</p>''',
  related=["csv-to-excel", "merge-pdf"]),
dict(slug="remove-duplicates", icon="table", color="#B48CFF", name="Remove duplicate rows", h1="Remove duplicate rows from Excel or CSV",
  title="Remove duplicates from Excel or CSV online, free and private", tile="Find and remove duplicate rows, matching on the columns you pick.",
  desc="Remove duplicate rows from a CSV or Excel file, comparing all columns or just the ones you pick, like email or employee ID. Ignore case and spaces. Free, no upload.",
  intro="Clean a list in seconds: pick the columns that make a row unique, such as email or employee ID, and download the file without repeats.",
  libs=["xlsx"], widget=f'''<div class="tool-ui" id="try">{drop("rdFile", SHEET_ACC, "Choose a CSV or Excel file or drop it here", "The first sheet is used", False, "table")}
<div id="rdStage" hidden style="display:grid;gap:14px"><div id="rdPrev"></div><label class="tick"><input type="checkbox" id="rdHeader" checked> First row is a header</label>
<div><div class="row2"><b>Compare these columns</b><span class="actions"><button class="pill" type="button" id="rdAll">All</button><button class="pill" type="button" id="rdNone">None</button></span></div><div class="chiprow" id="rdCols"></div></div>
<div class="actions"><label class="tick"><input type="checkbox" id="rdCase" checked> Ignore upper and lower case</label><label class="tick"><input type="checkbox" id="rdTrim" checked> Ignore extra spaces</label></div>
<div class="actions"><button class="pill o" type="button" id="rdGo">Find duplicates</button></div><div id="rdRes"></div></div>{status("rdOut")}{PRIV}</div>''',
  guide='''<h2 class="x">Which columns should I compare?</h2><ul><li><b>Contact lists:</b> just the email column. The same person typed twice with different name spellings is still caught.</li><li><b>Attendance or HR exports:</b> employee ID plus date.</li><li><b>Exact copies:</b> all columns.</li></ul><p>The first time a row appears is kept and later repeats are removed. Download the duplicates separately if you want to check what was taken out.</p>''',
  related=["csv-to-excel", "excel-to-csv"]),
]

# ---------------------------------------------------------------- pay (India + global)
PAY_PAGES = [
dict(slug="epf-calculator", ctry="retire", icon="coins", color="#57D68D", name="EPF calculator (India)", h1="EPF calculator",
  title="EPF calculator 2026: PF balance at retirement at 8.25%", tile="See what your PF grows to by retirement, at the current 8.25% rate.",
  desc="Work out your EPF corpus at retirement from your basic pay, yearly raises and the 8.25% interest rate for 2025-26. Shows your share, your employer's and the interest. Free.",
  intro="See how much your provident fund will hold when you retire, from your basic pay, your raises and the current interest rate.",
  libs=[], widget='''<div class="tool-ui" id="try"><div class="two"><div style="display:grid;gap:12px;align-content:start">
<label class="f">Basic pay + DA a month (₹)<input class="inp" type="number" id="epBasic" value="30000" min="0"></label>
<div class="two"><label class="f">Your age<input class="inp" type="number" id="epAge" value="28" min="15" max="70"></label><label class="f">Retire at<input class="inp" type="number" id="epRet" value="58" min="16" max="75"></label></div>
<div class="two"><label class="f">Yearly raise (%)<input class="inp" type="number" id="epInc" value="6" min="0" max="50" step="0.5"></label><label class="f">Interest rate (%)<input class="inp" type="number" id="epRate" value="8.25" min="0" max="20" step="0.05"></label></div></div>
<div style="display:grid;gap:12px;align-content:start"><label class="f">EPF balance today (₹)<input class="inp" type="number" id="epBal" value="0" min="0"></label>
<label class="f">Extra voluntary PF, VPF (% of basic)<input class="inp" type="number" id="epVpf" value="0" min="0" max="88"></label>
<label class="tick"><input type="checkbox" id="epCap"> My PF is worked out on ₹15,000 only, not my full basic</label></div></div>
<div class="score dark"><div><p style="margin:0">At retirement</p><h2 class="x" id="epHead"></h2><p id="epSub"></p></div></div><div class="counters" id="epStats"></div><div class="tbl" id="epTable"></div>
<p class="note">An estimate. Real interest rates change every year, and withdrawals or job gaps lower the total.</p></div>''',
  guide='''<h2 class="x">How EPF contributions work</h2><ul><li><b>You</b> put in 12% of your basic pay plus dearness allowance (DA) every month.</li><li><b>Your employer</b> also puts in 12%, but 8.33% of it, on wages up to ₹15,000 (at most ₹1,250 a month), goes to your pension (EPS), not your EPF. The rest goes to EPF.</li><li>Interest is worked out on your monthly balance and added once a year.</li></ul>
<h2 class="x">The current interest rate</h2><p>The government ratified 8.25% for 2025-26, the same rate as the two years before. EPFO announces a new rate each year, so change the rate above to test other scenarios.</p>
<h2 class="x">Check your real balance</h2><p>Log in to the EPFO member portal with your UAN, or use the UMANG app, to see your passbook. Your basic pay is on your payslip.</p>''',
  related=["gratuity-calculator", "hra-calculator"]),
dict(slug="gratuity-calculator", ctry="eos", icon="coins", color="#FFD43B", name="Gratuity calculator (India)", h1="Gratuity calculator",
  title="Gratuity calculator 2026: new labour code, 15/26 formula", tile="Gratuity from your last salary and years of service, under the 2025 labour codes.",
  desc="Calculate your gratuity with the 15/26 formula under the new labour codes in force since 21 November 2025, including the one-year rule for fixed-term employees. Free.",
  intro="Work out the gratuity you're due when you leave, from your last basic pay and how long you've worked there.",
  libs=[], widget='''<div class="tool-ui" id="try"><div class="two"><div style="display:grid;gap:12px;align-content:start">
<label class="f">Last basic pay + DA a month (₹)<input class="inp" type="number" id="grWage" value="50000" min="0"></label>
<div class="two"><label class="f">Years of service<input class="inp" type="number" id="grYears" value="6" min="0" max="60"></label><label class="f">Extra months<input class="inp" type="number" id="grMonths" value="7" min="0" max="11"></label></div></div>
<div style="display:grid;gap:12px;align-content:start"><label class="f">Type of job<select class="inp" id="grType"><option value="permanent">Permanent</option><option value="fixed">Fixed-term contract</option><option value="death">Leaving due to death or disability</option></select></label>
<label class="tick"><input type="checkbox" id="grCovered" checked> My employer has 10 or more employees (covered by the gratuity law)</label></div></div>
<div class="score dark"><div><p style="margin:0">Your gratuity</p><h2 class="x" id="grHead"></h2><p id="grSub"></p></div></div><p class="note" id="grNote"></p></div>''',
  guide='''<h2 class="x">The gratuity formula</h2><p><b>Gratuity = last basic pay + DA × 15 ÷ 26 × years of service.</b> The 15 stands for 15 days' wages for each year, and 26 is the number of working days in a month. If you've worked 6 months or more into your last year, it counts as a full year.</p>
<h2 class="x">What changed with the new labour codes</h2><ul><li>The four labour codes took effect on 21 November 2025, and the Code on Social Security replaced the old Payment of Gratuity Act.</li><li><b>Fixed-term employees</b> now qualify after one year of service under their contract. Permanent employees still need five years.</li><li><b>"Wages" must be at least 50%</b> of your total pay. If your basic is a small part of your CTC, allowances above that line are added back, which can raise your gratuity.</li></ul>
<p>Rules for your situation can depend on your contract and your state's rules. This is an estimate, not legal or tax advice.</p>''',
  related=["epf-calculator", "calc:notice-period"]),
dict(slug="hra-calculator", icon="building", color="#FF9F5A", name="HRA exemption calculator (India)", h1="HRA exemption calculator",
  title="HRA exemption calculator 2026-27: 8 metro cities, old regime", tile="How much of your HRA is tax-free, with the 8 metro cities from April 2026.",
  desc="Calculate how much of your house rent allowance is tax-free under the old regime, with Bengaluru, Hyderabad, Pune and Ahmedabad counted as metros from 1 April 2026. Free.",
  intro="Find out how much of your HRA is tax-free under the old tax regime, using the rules that apply from April 2026.",
  libs=[], widget='''<div class="tool-ui" id="try"><div class="two"><div style="display:grid;gap:12px;align-content:start">
<label class="f">Basic pay + DA a month (₹)<input class="inp" type="number" id="hrBasic" value="40000" min="0"></label>
<label class="f">HRA you get a month (₹)<input class="inp" type="number" id="hrHra" value="20000" min="0"></label>
<label class="f">Rent you pay a month (₹)<input class="inp" type="number" id="hrRent" value="18000" min="0"></label></div>
<div style="display:grid;gap:12px;align-content:start"><label class="f">Financial year<select class="inp" id="hrFy"><option value="2026">2026-27 (from April 2026)</option><option value="2025">2025-26</option></select></label>
<label class="f">City you live in<select class="inp" id="hrCity"><option value="metro4">Delhi, Mumbai, Kolkata or Chennai</option><option value="metro8">Bengaluru, Hyderabad, Pune or Ahmedabad</option><option value="other">Any other city</option></select></label>
<label class="f">Months you paid rent<input class="inp" type="number" id="hrMonths" value="12" min="1" max="12"></label><p class="note" id="hrCityNote"></p></div></div>
<div class="score dark"><div><p style="margin:0">Tax-free HRA this year</p><h2 class="x" id="hrHead"></h2><p id="hrSub"></p></div></div><div class="counters" id="hrRows"></div><p class="note" id="hrLandlord"></p>
<p class="note">HRA exemption is only available under the old tax regime. Under the new regime, all of your HRA is taxed.</p></div>''',
  guide='''<h2 class="x">How HRA exemption is worked out</h2><p>The tax-free part is the <b>lowest</b> of three amounts:</p><ol><li>The HRA your employer actually pays you.</li><li>The rent you pay, minus 10% of your basic pay + DA.</li><li>50% of basic + DA if you live in a metro city, or 40% anywhere else.</li></ol>
<h2 class="x">Four new metro cities from April 2026</h2><p>Under the Income Tax Rules 2026, Bengaluru, Hyderabad, Pune and Ahmedabad count as metros for HRA from 1 April 2026, alongside Delhi, Mumbai, Kolkata and Chennai. For the 2025-26 financial year, they still use the 40% limit.</p>
<h2 class="x">Tips</h2><ul><li>Keep rent receipts and a rental agreement. Your employer will ask for them.</li><li>If your rent is above ₹1 lakh a year, you'll need your landlord's PAN.</li><li>Paying rent to your parents can work if they own the house and declare the rent as income. Paying it to your spouse generally doesn't.</li></ul><p>An estimate, not tax advice.</p>''',
  related=["epf-calculator", "calc:salary-hike"]),
dict(slug="hourly-to-salary", icon="clock", color="#9FE3B9", name="Hourly to salary calculator", h1="Hourly to salary calculator",
  title="Hourly to salary calculator: hourly, daily, monthly, yearly", tile="Convert pay between hourly, daily, weekly, monthly and yearly.",
  desc="Convert pay between hourly, daily, weekly, monthly and yearly, in any currency, using your own hours and weeks. Compare contract rates with full-time salaries. Free.",
  intro="Turn an hourly rate into a yearly salary, or a salary into an hourly rate, so you can compare contract and full-time offers.",
  libs=[], widget='''<div class="tool-ui" id="try"><div class="three"><label class="f">Amount<input class="inp" type="number" id="hsAmt" value="25" min="0"></label>
<label class="f">Per<select class="inp" id="hsPer"><option value="hour">Hour</option><option value="day">Day</option><option value="week">Week</option><option value="month">Month</option><option value="year">Year</option></select></label>
<label class="f">Currency<select class="inp" id="hsCcy"><option>USD</option><option>EUR</option><option>GBP</option><option>INR</option><option>CAD</option><option>AUD</option><option>SGD</option><option>AED</option><option>ZAR</option><option>JPY</option><option>BRL</option></select></label></div>
<div class="three"><label class="f">Hours a week<input class="inp" type="number" id="hsHours" value="40" min="1" max="100"></label><label class="f">Days a week<input class="inp" type="number" id="hsDays" value="5" min="1" max="7"></label><label class="f">Paid weeks a year<input class="inp" type="number" id="hsWeeks" value="52" min="1" max="52"></label></div>
<div class="counters" id="hsStats"></div></div>''',
  guide='''<h2 class="x">How it works</h2><p>Everything is converted to a yearly figure first: hourly × hours a week × paid weeks, then divided back out. 40 hours for 52 weeks is 2,080 hours a year, the usual full-time figure in the US.</p>
<h2 class="x">Comparing contract and full-time pay</h2><p>Contractors usually aren't paid for holidays, leave or sick days, and they pay for their own benefits. Set <b>paid weeks a year</b> to the weeks you'll actually bill, often 44 to 48. Then compare the yearly figure with a full-time salary plus its benefits.</p>
<p>To see what you earn once commuting and overtime are counted, try the <a href="../real-hourly-wage-calculator/">real hourly wage calculator</a>.</p>''',
  related=["real-hourly-wage-calculator", "calc:salary-hike"]),
]

# ---------------------------------------------------------------- dates
DATE_PAGES = [
dict(slug="working-days-calculator", icon="cal", color="#FFD43B", name="Working days calculator", h1="Working days calculator",
  title="Working days calculator: business days between two dates", tile="Count business days between dates, or add working days to a date.",
  desc="Count working days between two dates, excluding weekends and public holidays for India, the US or the UK. Or add a number of working days to a date. Free.",
  intro="Count the working days between two dates, without weekends and public holidays. Or find the date that's a number of working days away.",
  libs=["holidays"], widget='''<div class="tool-ui" id="try"><div class="three"><label class="f">From<input class="inp" type="date" id="wdFrom"></label><label class="f">To<input class="inp" type="date" id="wdTo"></label><label class="tick" style="align-self:end"><input type="checkbox" id="wdIncl" checked> Count the start date</label></div>
<div class="three"><label class="f">Weekend<select class="inp" id="wdWeekend"><option value="6,0">Saturday and Sunday</option><option value="5,6">Friday and Saturday</option><option value="0">Sunday only</option></select></label>
<label class="f">Public holidays (2027)<select class="inp" id="wdList"><option value="india">India: central government</option><option value="us">US: federal</option><option value="uk">UK: England and Wales</option><option value="none">None</option></select></label>
<label class="f">Other holidays (YYYY-MM-DD)<textarea id="wdCustom" style="min-height:44px" placeholder="2026-12-25, 2027-01-14"></textarea></label></div>
<div class="score dark"><div><h2 class="x" id="wdHead"></h2><p id="wdSub"></p></div></div>
<h3 style="margin:6px 0 0">Add working days to a date</h3><div class="three"><label class="f">Start date<input class="inp" type="date" id="wdStart"></label><label class="f">Working days to add<input class="inp" type="number" id="wdAdd" value="10"></label></div><p class="big" id="wdResult"></p></div>''',
  guide='''<h2 class="x">When you need this</h2><ul><li>Project deadlines given in "business days".</li><li>Delivery and refund windows, like "within 7 working days".</li><li>Notice periods counted in working days. The <a href="../../calculators/last-working-day/">last working day calculator</a> handles notice specifically.</li></ul>
<p>The 2027 holiday lists are the same ones used in the <a href="../long-weekend-planner/">long weekend planner</a>. For 2026 dates or your company's own holidays, type them into the box. Use a minus number to count working days backwards.</p>''',
  related=["long-weekend-planner", "calc:notice-period"]),
dict(slug="work-experience-calculator", icon="briefcase", color="#7CD3FF", name="Work experience calculator", h1="Work experience calculator",
  title="Work experience calculator: total years and months", tile="Total experience in years and months from your job dates.",
  desc="Add up your total work experience in years and months from each job's start and end dates. Overlapping jobs are counted once and career gaps are shown. Free.",
  intro="Enter when you joined and left each job to get your total experience in years and months, the figure every application form asks for.",
  libs=[], widget='''<div class="tool-ui" id="try"><div id="weRows" class="werows"></div><div class="actions"><button class="pill" type="button" id="weAdd">Add another job</button></div>
<div class="score dark"><div><p style="margin:0">Total experience</p><h2 class="x" id="weHead"></h2><p id="weSub"></p></div></div><p class="note" id="weGaps"></p>
<p class="note">Saved in this browser only, so you can come back to it.</p></div>''',
  guide='''<h2 class="x">How it counts</h2><ul><li>Each job counts from the joining date to the last day, including both.</li><li>If two jobs overlap, such as a notice period served while starting a new role, the overlap is counted once.</li><li>Breaks of a month or more between jobs are listed as career gaps.</li></ul>
<h2 class="x">Writing it on a form</h2><p>Most forms want years and months ("4 years 7 months") or decimal years ("4.6 years"). Recruiters in India often ask for "total" and "relevant" experience. Leave out jobs in other fields to get the relevant figure.</p>''',
  related=["working-days-calculator", "calc:notice-period"]),
]

BATCH2 = PDF_PAGES + IMG_PAGES + SHEET_PAGES + PAY_PAGES + DATE_PAGES
