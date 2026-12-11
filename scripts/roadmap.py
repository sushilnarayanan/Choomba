"""Choomba tool roadmap: writes docs/tool-roadmap.csv.

Columns
  tool, category, what_it_does, the_9to5_moment, example_search, build (browser | server | guide),
  library, effort (S <= half a day, M ~1 day, L 2+ days), priority (P1 build first, P2 next, P3 later), region, status
Search phrases are examples of what people type, not measured volumes; check real volumes in
Google Search Console / Keyword Planner once the site is live, and re-rank.
"""
import csv
from collections import Counter
from pathlib import Path

LIVE = "live"
R = [
# ---------------------------------------------------------------- PDF
("Merge PDF", "PDF", "Combine several PDFs into one, in any order", "Sending offer letter, ID and certificates as one file to HR", "merge pdf", "browser", "pdf-lib", "S", "P1", "global", LIVE),
("Split PDF", "PDF", "Split a PDF into single pages or ranges", "Sending only the pages HR asked for", "split pdf", "browser", "pdf-lib", "S", "P1", "global", LIVE),
("Extract pages", "PDF", "Pull chosen pages out into a new PDF", "Taking one payslip page out of a year's bundle", "extract pages from pdf", "browser", "pdf-lib", "S", "P1", "global", LIVE),
("Delete PDF pages", "PDF", "Remove pages you don't want", "Dropping blank or personal pages before sharing", "delete pages from pdf", "browser", "pdf-lib", "S", "P1", "global", LIVE),
("Reorder PDF pages", "PDF", "Drag pages into a new order", "Fixing a scanned document that came out shuffled", "rearrange pdf pages", "browser", "pdf-lib + pdf.js thumbnails", "M", "P2", "global"),
("Rotate PDF", "PDF", "Rotate some or all pages", "A sideways scan from the office printer", "rotate pdf", "browser", "pdf-lib", "S", "P1", "global", LIVE),
("Compress PDF", "PDF", "Shrink a PDF by re-saving pages as images at a chosen quality", "Portal says 'max 2 MB'", "compress pdf", "browser", "pdf.js + pdf-lib", "M", "P1", "global", LIVE),
("Compress PDF to a size", "PDF", "Hit an exact limit like 100 KB, 500 KB or 2 MB automatically", "Job portal or government form with a strict size limit", "compress pdf to 200kb", "browser", "pdf.js + pdf-lib", "M", "P1", "global", LIVE),
("JPG to PDF", "PDF", "Turn photos or scans into one PDF, A4 or original size", "Submitting photographed documents", "jpg to pdf", "browser", "pdf-lib", "S", "P1", "global", LIVE),
("PDF to JPG", "PDF", "Save each page as an image", "Posting a certificate on LinkedIn", "pdf to jpg", "browser", "pdf.js", "S", "P1", "global", LIVE),
("Unlock PDF", "PDF", "Remove the password from a PDF you have the password for", "Payslips, bank statements and Form 16 arrive password-protected", "remove password from pdf", "browser", "qpdf (WebAssembly)", "M", "P1", "global"),
("Protect PDF", "PDF", "Add a password to a PDF", "Emailing salary or ID documents safely", "password protect pdf", "browser", "qpdf (WebAssembly)", "M", "P2", "global"),
("Sign PDF", "PDF", "Draw, type or upload a signature and place it on the page", "Signing an offer letter or NDA without printing", "sign pdf online", "browser", "pdf-lib + pdf.js", "M", "P1", "global"),
("Fill and annotate PDF", "PDF", "Add text, dates, ticks and initials anywhere on a PDF", "Filling a joining form that isn't a fillable PDF", "fill pdf form online", "browser", "pdf-lib + pdf.js", "M", "P1", "global"),
("Add page numbers", "PDF", "Number pages with position and style options", "Submitting a report or tender document", "add page numbers to pdf", "browser", "pdf-lib", "S", "P2", "global", LIVE),
("Watermark PDF", "PDF", "Stamp text like 'Copy for verification only' on every page", "Sharing ID proofs with an employer or landlord", "watermark pdf", "browser", "pdf-lib", "S", "P1", "global", LIVE),
("Redact PDF", "PDF", "Black out text and flatten it so it can't be recovered", "Hiding account numbers before sharing a statement", "redact pdf", "browser", "pdf.js + pdf-lib", "M", "P2", "global"),
("Crop PDF", "PDF", "Trim margins or crop to an area", "Cutting a receipt out of a full-page scan", "crop pdf", "browser", "pdf-lib", "S", "P3", "global"),
("PDF to text", "PDF", "Extract all text, with clean line breaks", "Copying a policy into an email", "pdf to text", "browser", "pdf.js", "S", "P2", "global"),
("Compare two PDFs", "PDF", "Highlight text differences between two versions", "Checking what changed in a revised offer letter or contract", "compare two pdf files", "browser", "pdf.js + diff", "M", "P2", "global"),
("PDF info and metadata", "PDF", "See and remove author, software and dates", "Removing your old employer's name from a file's properties", "remove pdf metadata", "browser", "pdf-lib", "S", "P3", "global"),
("Scan to PDF", "PDF", "Turn phone photos of paper into clean black-and-white PDFs", "Submitting signed paperwork from home", "scan document to pdf", "browser", "canvas + pdf-lib", "L", "P2", "global"),
("HTML or Markdown to PDF", "PDF", "Print notes or a web snippet to a clean PDF", "Turning meeting notes into a shareable document", "markdown to pdf", "browser", "browser print", "S", "P3", "global"),
("Excel to PDF", "PDF", "Print a sheet or table to PDF with fit-to-page", "Sending a timesheet or expense sheet as PDF", "excel to pdf", "browser", "SheetJS + jsPDF", "M", "P1", "global"),
("Word to PDF", "PDF", "Convert .docx to PDF", "Resume or letter written in Word", "word to pdf", "server", "LibreOffice / Gotenberg", "L", "P3", "global"),
("PDF to Word", "PDF", "Convert PDF to editable .docx", "Editing an old resume you only have as PDF", "pdf to word", "server", "LibreOffice", "L", "P3", "global"),
("PDF to Excel", "PDF", "Pull tables out of a PDF into a spreadsheet", "Bank statement or report only available as PDF", "pdf to excel", "browser", "pdf.js table detection", "L", "P2", "global"),
("PowerPoint to PDF", "PDF", "Convert .pptx to PDF", "Sharing a deck that opens everywhere", "ppt to pdf", "server", "LibreOffice", "L", "P3", "global"),
# ---------------------------------------------------------------- Excel / CSV / data
("CSV to Excel", "Excel and CSV", "Convert CSV to .xlsx with proper columns and dates", "Opening an exported report that Excel garbles", "csv to excel", "browser", "SheetJS", "S", "P1", "global", LIVE),
("Excel to CSV", "Excel and CSV", "Export one or all sheets to CSV", "Uploading data to a tool that only takes CSV", "excel to csv", "browser", "SheetJS", "S", "P1", "global", LIVE),
("CSV to PDF", "Excel and CSV", "Turn a CSV into a printable PDF table", "Sharing a list with someone who doesn't use Excel", "csv to pdf", "browser", "jsPDF + autotable", "S", "P1", "global", LIVE),
("Remove duplicate rows", "Excel and CSV", "Find and remove duplicates by chosen columns", "Cleaning a contact or attendance list", "remove duplicates excel online", "browser", "SheetJS", "S", "P1", "global", LIVE),
("Merge Excel or CSV files", "Excel and CSV", "Stack many files with the same columns into one", "Combining monthly reports", "merge excel files", "browser", "SheetJS", "S", "P1", "global"),
("Split Excel file", "Excel and CSV", "Split by rows or by a column value into separate files", "Sending each manager only their team's rows", "split excel file", "browser", "SheetJS + JSZip", "M", "P2", "global"),
("VLOOKUP helper (join two sheets)", "Excel and CSV", "Match two sheets on a column and pull values across", "Matching employee IDs between two exports", "vlookup online", "browser", "SheetJS", "M", "P1", "global"),
("Compare two Excel files", "Excel and CSV", "Show added, removed and changed rows", "Spotting what changed between two versions of a report", "compare two excel files", "browser", "SheetJS", "M", "P1", "global"),
("CSV cleaner", "Excel and CSV", "Trim spaces, fix case, remove empty rows and columns", "Tidying data before a pivot", "clean csv online", "browser", "SheetJS", "S", "P2", "global"),
("Group and summarise (pivot)", "Excel and CSV", "Group rows and sum, count or average a column", "Quick totals without building a pivot table", "pivot table online", "browser", "SheetJS", "M", "P2", "global"),
("Excel date converter", "Excel and CSV", "Convert Excel serial numbers to dates and back", "Dates showing as 45291 in an export", "excel serial number to date", "browser", "plain JS", "S", "P2", "global"),
("Split column", "Excel and CSV", "Split full names, addresses or codes into columns", "Splitting 'First Last' into two columns", "split column excel", "browser", "SheetJS", "S", "P2", "global"),
("JSON to CSV and back", "Excel and CSV", "Convert between JSON and CSV or Excel", "Turning an API export into a spreadsheet", "json to csv", "browser", "plain JS", "S", "P3", "global"),
("Excel formula cheat sheet", "Excel and CSV", "Searchable examples of the 60 most-used formulas", "Forgetting how XLOOKUP or SUMIFS works", "excel formulas list", "guide", "static page", "S", "P2", "global"),
("Chart from CSV", "Excel and CSV", "Paste data, get a clean chart as PNG", "Dropping a chart into a status update", "make chart from csv", "browser", "plain SVG", "M", "P2", "global"),
("Number to words", "Excel and CSV", "Write amounts in words, Indian (lakh/crore) or international style", "Cheques, invoices and reimbursement forms", "number to words in rupees", "browser", "plain JS", "S", "P1", "india"),
("Lakh and crore converter", "Excel and CSV", "Convert lakhs and crores to millions and billions and back", "Reading a salary or report in the other system", "lakh to million", "browser", "plain JS", "S", "P1", "india"),
("Find missing values", "Excel and CSV", "Show blank cells per column and rows with gaps", "Checking a form export before sending it on", "find blank cells excel", "browser", "SheetJS", "S", "P3", "global"),
("Bank statement summariser", "Excel and CSV", "Group a statement CSV by payee and month", "Seeing where the salary went this month", "bank statement analyser", "browser", "SheetJS", "M", "P2", "global"),
# ---------------------------------------------------------------- Photos and images
("LinkedIn profile photo maker", "Photos", "Crop, centre and export at 400 x 400 with optional background colour", "Updating your profile before a job hunt", "linkedin profile picture size", "browser", "canvas", "S", "P1", "global", LIVE),
("LinkedIn banner maker", "Photos", "Make a 1584 x 396 banner from templates or your own image", "Making your profile look current", "linkedin banner size", "browser", "canvas", "M", "P1", "global"),
("Passport photo maker", "Photos", "Crop to official sizes (India, US, UK, Schengen) with a printable sheet", "Visa, passport or ID card renewal", "passport size photo online", "browser", "canvas", "M", "P1", "global", LIVE),
("Photo for job application forms", "Photos", "Resize photo and signature to exact pixel and KB limits", "Government and campus forms: 'photo under 50 KB'", "resize photo to 50kb", "browser", "canvas", "S", "P1", "india", LIVE),
("Resume photo", "Photos", "Crop a head-and-shoulders photo for a CV", "CV for Europe, the Gulf or India where photos are common", "cv photo size", "browser", "canvas", "S", "P2", "global"),
("Image compressor", "Photos", "Shrink JPG, PNG and WebP with a quality slider", "Attachments bouncing for being too large", "compress image", "browser", "canvas", "S", "P1", "global", LIVE),
("Compress image to a size", "Photos", "Hit an exact KB target automatically", "Portal limit like 'max 100 KB'", "compress jpg to 100kb", "browser", "canvas", "S", "P1", "global", LIVE),
("Image resizer", "Photos", "Resize by pixels or percentage, single or batch", "Making screenshots fit a presentation", "resize image", "browser", "canvas", "S", "P1", "global", LIVE),
("Image cropper", "Photos", "Crop freely or to common ratios", "Cropping a screenshot for a bug report", "crop image online", "browser", "canvas", "S", "P2", "global"),
("Image converter", "Photos", "Convert between JPG, PNG and WebP", "A form that only accepts JPG", "png to jpg", "browser", "canvas", "S", "P1", "global", LIVE),
("HEIC to JPG", "Photos", "Convert iPhone photos to JPG", "iPhone photos rejected by an upload form", "heic to jpg", "browser", "libheif (WebAssembly)", "M", "P1", "global"),
("Signature maker", "Photos", "Draw or type a signature and download a transparent PNG", "Signing documents digitally", "create signature online", "browser", "canvas", "S", "P1", "global", LIVE),
("Background remover", "Photos", "Remove or replace the background of a portrait", "White background for ID or profile photos", "remove background from photo", "browser", "MediaPipe selfie segmentation (Apache-2.0)", "L", "P2", "global"),
("Blur and hide parts of a screenshot", "Photos", "Blur or box out names, emails and numbers", "Sharing a screenshot in a team chat", "blur part of image", "browser", "canvas", "S", "P1", "global"),
("Screenshot beautifier", "Photos", "Add padding, background and rounded corners to screenshots", "Making a LinkedIn post or slide look polished", "screenshot beautifier", "browser", "canvas", "S", "P3", "global"),
("Image to text (OCR)", "Photos", "Pull text out of a photo or screenshot", "Copying text from a slide or whiteboard photo", "image to text", "browser", "Tesseract.js (Apache-2.0)", "M", "P1", "global"),
("Remove photo metadata", "Photos", "Strip location and camera details before sharing", "Sharing photos without your home location", "remove exif data", "browser", "plain JS", "S", "P3", "global"),
("Photo and signature joiner", "Photos", "Place photo and signature together on one image for forms", "Application forms that want both in one upload", "join photo and signature", "browser", "canvas", "S", "P2", "india"),
# ---------------------------------------------------------------- Pay, PF and tax
("Salary hike calculator", "Pay and PF", "Percentage increase between two salaries, or new salary from a hike", "Weighing an offer or an appraisal", "salary hike calculator", "browser", "plain JS", "S", "P1", "global", LIVE),
("Job offer comparison", "Pay and PF", "Compare base, bonus, equity, sign-on and benefits", "Two offers on the table", "compare job offers", "browser", "plain JS", "S", "P1", "global", LIVE),
("In-hand salary calculator (India)", "Pay and PF", "CTC to monthly take-home under new and old tax regimes", "Checking what an offer pays each month", "ctc to in hand salary calculator", "browser", "plain JS + yearly tax tables", "L", "P1", "india", LIVE),
("CTC breakup builder (India)", "Pay and PF", "Split a CTC into basic, HRA, allowances, PF and gratuity", "Understanding or negotiating a salary structure", "ctc breakup calculator", "browser", "plain JS", "M", "P1", "india"),
("Take-home pay calculator (US)", "Pay and PF", "Gross to net pay with federal and state tax", "Comparing offers in different states", "take home pay calculator", "browser", "plain JS + yearly tax tables", "L", "P2", "us"),
("Take-home pay calculator (UK)", "Pay and PF", "Gross to net with income tax, NI and pension", "Checking a new salary", "take home pay calculator uk", "browser", "plain JS + yearly tax tables", "L", "P1", "uk", LIVE),
("EPF calculator", "Pay and PF", "Project EPF balance from salary, contributions and interest rate", "Seeing what your PF will grow to", "epf calculator", "browser", "plain JS", "S", "P1", "india", LIVE),
("EPF passbook analyser", "Pay and PF", "Read the passbook PDF and total employee, employer and interest by year", "Checking your employer actually deposited PF", "epf passbook", "browser", "pdf.js", "M", "P1", "india"),
("How to check your PF balance", "Pay and PF", "Step-by-step guide: EPFO portal, UMANG, SMS and missed call", "Wondering how much PF you have", "how to check pf balance", "guide", "static page", "S", "P1", "india"),
("How to download your PF passbook", "Pay and PF", "Step-by-step guide to the passbook download", "Needing the passbook for a loan or a new job", "pf passbook download", "guide", "static page", "S", "P1", "india"),
("PF withdrawal and transfer guide", "Pay and PF", "When and how to withdraw or transfer PF when you switch jobs", "Changing jobs", "pf transfer after job change", "guide", "static page", "S", "P1", "india"),
("Gratuity calculator", "Pay and PF", "Gratuity from last salary and years of service", "Leaving after five or more years", "gratuity calculator", "browser", "plain JS", "S", "P1", "india", LIVE),
("HRA exemption calculator", "Pay and PF", "Tax-exempt HRA from salary, rent and city", "Tax declaration season", "hra calculator", "browser", "plain JS", "S", "P1", "india", LIVE),
("Old vs new tax regime comparison", "Pay and PF", "Which regime leaves you more money this year", "Choosing your regime at the start of the year", "old vs new tax regime calculator", "browser", "plain JS + yearly tax tables", "M", "P1", "india"),
("Form 16 summary reader", "Pay and PF", "Read a Form 16 PDF and show salary, deductions and tax in plain words", "Filing income tax", "form 16", "browser", "qpdf + pdf.js", "M", "P2", "india"),
("Leave encashment calculator", "Pay and PF", "Value of unused leave at exit", "Last month at a job", "leave encashment calculator", "browser", "plain JS", "S", "P2", "india"),
("Notice period buyout calculator", "Pay and PF", "Cost of buying out the rest of your notice", "New employer wants you to join early", "notice period buyout calculator", "browser", "plain JS", "S", "P1", "india"),
("Hourly to salary converter", "Pay and PF", "Hourly, daily, monthly and yearly pay, both ways", "Comparing contract and full-time offers", "hourly to salary", "browser", "plain JS", "S", "P1", "global", LIVE),
("Overtime pay calculator", "Pay and PF", "Overtime earnings from hours and rate", "Checking an overtime payslip line", "overtime calculator", "browser", "plain JS", "S", "P2", "global"),
("Appraisal hike benchmark", "Pay and PF", "Your hike next to inflation and what you entered for peers", "Appraisal letter just arrived", "is my appraisal hike good", "browser", "plain JS", "S", "P2", "global"),
("Payslip reader", "Pay and PF", "Explain each line of a payslip in plain words", "First payslip at a new job", "how to read payslip", "guide", "static page", "S", "P2", "global"),
("UAE gratuity calculator", "Pay and PF", "End-of-service gratuity under UAE Labour Law", "Leaving a job in the UAE", "uae gratuity calculator", "browser", "plain JS", "S", "P1", "middle-east", LIVE),
("UK redundancy pay calculator", "Pay and PF", "Statutory redundancy pay with the weekly cap", "Facing redundancy in the UK", "redundancy pay calculator", "browser", "plain JS", "S", "P1", "uk", LIVE),
("Australia redundancy pay calculator", "Pay and PF", "NES redundancy pay by years of service", "Facing redundancy in Australia", "redundancy pay calculator australia", "browser", "plain JS", "S", "P1", "australia", LIVE),
("401(k) calculator", "Pay and PF", "401(k) balance, match and yearly limits", "Choosing a contribution rate", "401k calculator", "browser", "plain JS", "S", "P1", "us", LIVE),
("UK workplace pension calculator", "Pay and PF", "Auto-enrolment contributions and pot", "New job pension choice", "workplace pension calculator", "browser", "plain JS", "S", "P1", "uk", LIVE),
("Australia super calculator", "Pay and PF", "Super guarantee, salary sacrifice and cap", "Deciding on salary sacrifice", "super calculator", "browser", "plain JS", "S", "P1", "australia", LIVE),
("Singapore CPF calculator", "Pay and PF", "CPF contributions and take-home pay", "Checking a payslip or an offer", "cpf contribution calculator", "browser", "plain JS", "S", "P1", "apac", LIVE),
("Canada CPP and EI calculator", "Pay and PF", "CPP, CPP2 and EI deductions", "Understanding a paycheque", "cpp calculator", "browser", "plain JS", "S", "P1", "canada", LIVE),
("Take-home pay calculator (Australia)", "Pay and PF", "Tax, LITO and Medicare levy with super on top", "Checking a new salary or a package that includes super", "pay calculator australia", "browser", "plain JS", "M", "P1", "australia", LIVE),
("PAYE calculator (New Zealand)", "Pay and PF", "PAYE, ACC levy and KiwiSaver", "Checking a new salary", "paye calculator nz", "browser", "plain JS", "M", "P1", "australia", LIVE),
("Take-home pay calculator (Ireland)", "Pay and PF", "Income tax, USC, PRSI and MyFutureFund for 2026 and 2027", "Checking a new salary after the Budget", "take home pay calculator ireland", "browser", "plain JS", "M", "P1", "europe", LIVE),
("Singapore income tax calculator", "Pay and PF", "Resident tax after CPF and earned income relief", "Setting aside next year's tax bill", "singapore income tax calculator", "browser", "plain JS", "M", "P1", "apac", LIVE),
("KiwiSaver calculator", "Pay and PF", "KiwiSaver at 65 with ESCT and the government contribution", "Choosing a contribution rate", "kiwisaver calculator", "browser", "plain JS", "S", "P1", "australia", LIVE),
("Ireland auto-enrolment calculator", "Pay and PF", "MyFutureFund contributions from you, your employer and the State", "Seeing what auto-enrolment costs and adds", "auto enrolment calculator ireland", "browser", "plain JS", "S", "P1", "europe", LIVE),
("Ireland redundancy calculator", "Pay and PF", "Two weeks per year plus a bonus week, capped at 600 euros a week", "Checking a redundancy offer", "redundancy calculator ireland", "browser", "plain JS", "S", "P1", "europe", LIVE),
("NZ redundancy and holiday pay calculator", "Pay and PF", "Holiday pay owed when you leave (8% or average weekly earnings)", "Checking a final pay", "holiday pay calculator nz", "browser", "plain JS", "M", "P2", "australia"),
("Singapore retrenchment benefit calculator", "Pay and PF", "Customary 2 weeks to 1 month per year of service", "Checking a retrenchment offer", "retrenchment benefit singapore", "browser", "plain JS", "S", "P2", "apac"),
# ---------------------------------------------------------------- Dates, time and leave
("Last working day calculator", "Time and leave", "End of notice period in calendar or working days", "Resigning", "last working day calculator", "browser", "plain JS", "S", "P1", "global", LIVE),
("Working days calculator", "Time and leave", "Working days between dates, excluding weekends and chosen holidays", "Planning a project or leave", "working days calculator", "browser", "plain JS", "S", "P1", "global", LIVE),
("Long weekend planner", "Time and leave", "Fewest leave days for the longest breaks, from your holiday list", "Planning the year's leave in January", "long weekend planner", "browser", "plain JS", "M", "P1", "global", LIVE),
("Leave balance tracker", "Time and leave", "Track leave taken and left, saved in your browser", "Knowing how many days you have left", "leave tracker", "browser", "plain JS", "S", "P2", "global"),
("Timesheet calculator", "Time and leave", "Total hours from start, end and break times, by day and week", "Filling the weekly timesheet", "timesheet calculator", "browser", "plain JS", "S", "P1", "global"),
("Time zone meeting planner", "Time and leave", "Find overlap hours across cities", "Scheduling with a team in another country", "time zone meeting planner", "browser", "Intl API", "M", "P1", "global"),
("Meeting cost calculator", "Time and leave", "What a meeting costs from attendees, salaries and length", "Another hour-long status meeting", "meeting cost calculator", "browser", "plain JS", "S", "P2", "global", LIVE),
("Work experience calculator", "Time and leave", "Total years and months of experience from job dates, overlaps handled", "Forms asking 'total experience'", "experience calculator", "browser", "plain JS", "S", "P1", "global", LIVE),
("Date difference calculator", "Time and leave", "Days, weeks and months between two dates", "Counting days to a joining date", "days between dates", "browser", "plain JS", "S", "P2", "global"),
("Pomodoro and focus timer", "Time and leave", "Work and break timer with a log", "Getting through a dull task list", "pomodoro timer", "browser", "plain JS", "S", "P2", "global"),
("Commute cost calculator", "Time and leave", "Monthly cost and hours of a commute", "Comparing an office job with a remote one", "commute cost calculator", "browser", "plain JS", "S", "P2", "global"),
("Week number calculator", "Time and leave", "ISO week number for any date", "Planning that uses week numbers", "what week number is it", "browser", "plain JS", "S", "P3", "global"),
("Your year at work (wrapped)", "Time and leave", "Hours worked, meetings, commute and leave for the year as a shareable card", "December, when everyone posts their year in review", "year at work wrapped", "browser", "canvas", "S", "P1", "global", LIVE),
("Real hourly wage calculator", "Pay and PF", "Take-home pay over all the time work takes, minus work costs", "Weighing a long commute or an office-only job", "real hourly wage calculator", "browser", "plain JS", "S", "P1", "global", LIVE),
# ---------------------------------------------------------------- Writing and email
("Job search email templates", "Writing and email", "Follow-up, thank-you, referral, negotiation, accept, decline, resignation", "Any step of a job hunt", "follow up email after interview", "browser", "plain JS", "S", "P1", "global", LIVE),
("AI slop checker", "Writing and email", "Highlight stock, AI-sounding phrases", "Before sending a cover letter or post", "ai sounding words", "browser", "plain JS", "S", "P1", "global", LIVE),
("Leave application generator", "Writing and email", "Sick, casual, emergency and vacation leave emails and letters", "Asking for leave", "leave application for office", "browser", "plain JS", "S", "P1", "global"),
("Out-of-office message generator", "Writing and email", "Auto-reply for leave, travel or a holiday", "Going on leave", "out of office message", "browser", "plain JS", "S", "P1", "global"),
("Raise request email", "Writing and email", "Ask for a raise with your results and a number", "Before appraisal season", "how to ask for a raise email", "browser", "plain JS", "S", "P1", "global"),
("Appraisal self-review builder", "Writing and email", "Turn your achievements into a structured self-assessment", "Self-review form due on Friday", "self appraisal comments examples", "browser", "plain JS", "M", "P1", "global"),
("Meeting minutes template", "Writing and email", "Attendees, decisions and action items, copied as email", "Sending notes after a meeting", "minutes of meeting format", "browser", "plain JS", "S", "P2", "global"),
("Weekly status report template", "Writing and email", "Done, next, blockers, as email or chat message", "Friday update to your manager", "weekly status report template", "browser", "plain JS", "S", "P2", "global"),
("Word and character counter", "Writing and email", "Words, characters, reading and speaking time", "Forms and essays with limits", "word counter", "browser", "plain JS", "S", "P2", "global"),
("Remove line breaks", "Writing and email", "Fix text copied from PDFs with broken lines", "Pasting a PDF paragraph into an email", "remove line breaks", "browser", "plain JS", "S", "P1", "global"),
("Text compare (diff)", "Writing and email", "Highlight differences between two texts", "Checking edits to a document or policy", "compare text online", "browser", "diff", "S", "P1", "global"),
("Case converter", "Writing and email", "UPPER, lower, Title and Sentence case", "Fixing an all-caps heading", "case converter", "browser", "plain JS", "S", "P3", "global"),
("Email signature generator", "Writing and email", "Professional signature for Gmail and Outlook", "New job, new signature", "email signature generator", "browser", "plain JS", "M", "P1", "global"),
("Readability checker", "Writing and email", "Reading grade, long sentences and passive voice", "Before sending an important email", "readability checker", "browser", "plain JS", "S", "P3", "global"),
("Farewell message generator", "Writing and email", "Goodbye email to colleagues on your last day", "Last day at work", "farewell email to colleagues", "browser", "plain JS", "S", "P2", "global"),
# ---------------------------------------------------------------- Career and job search
("ATS resume checker", "Career", "Keyword match between resume and job description", "Before applying", "ats resume checker", "browser", "pdf.js", "M", "P1", "global", LIVE),
("What an ATS sees", "Career", "Text an applicant tracking system extracts, with layout warnings", "Checking a designed resume", "ats resume test", "browser", "pdf.js", "S", "P1", "global", LIVE),
("LinkedIn text formatter", "Career", "Bold and italic text, limits and 'see more' preview", "Writing a LinkedIn post", "linkedin bold text", "browser", "plain JS", "S", "P1", "global", LIVE),
("STAR answer builder", "Career", "Structured answers to behavioural questions", "Preparing for interviews", "star method", "browser", "plain JS", "S", "P1", "global", LIVE),
("Interview practice recorder", "Career", "Random questions, timer and local recording", "Practising out loud", "interview practice", "browser", "MediaRecorder", "M", "P1", "global", LIVE),
("Resume builder", "Career", "ATS-friendly one-column resume, printed to PDF", "Updating your resume", "free resume builder", "browser", "browser print", "L", "P1", "global"),
("Cover letter builder", "Career", "Short cover letter from role, company and three wins", "Applications that ask for one", "cover letter generator", "browser", "plain JS", "M", "P2", "global"),
("Job application tracker", "Career", "Kanban board of applications, saved in your browser", "Applying to more than five places", "job application tracker", "browser", "plain JS", "M", "P1", "global"),
("Interview question bank by role", "Career", "Common questions for 30 roles, with what interviewers look for", "Night before an interview", "interview questions for data analyst", "guide", "static pages", "M", "P2", "global"),
("Salary negotiation script", "Career", "What to say on the call, filled with your numbers", "Offer call tomorrow", "salary negotiation script", "browser", "plain JS", "S", "P1", "global"),
("Career gap explainer", "Career", "Honest one-line and longer explanations for a resume gap", "Returning after a break", "how to explain career gap", "browser", "plain JS", "S", "P2", "global"),
("LinkedIn headline builder", "Career", "Headline from role, specialty and proof, within 220 characters", "Profile refresh", "linkedin headline examples", "browser", "plain JS", "S", "P2", "global"),
("Reference list builder", "Career", "Formatted list of references for HR", "Final round asks for references", "reference list template", "browser", "plain JS", "S", "P3", "global"),
("Resume bullet checker", "Career", "Flag weak verbs, missing numbers and long bullets", "Polishing a resume", "resume bullet points", "browser", "plain JS", "S", "P2", "global"),
("Relieving and experience letter request", "Career", "Email asking HR for relieving and experience letters", "After your last day", "relieving letter request email", "browser", "plain JS", "S", "P2", "india"),
("Background verification checklist", "Career", "Documents a new employer usually asks for, as a checklist", "Offer accepted, BGV starting", "background verification documents", "guide", "static page", "S", "P2", "india"),
# ---------------------------------------------------------------- Everyday utilities
("QR code generator", "Utilities", "QR for links, Wi-Fi, contact cards and UPI IDs", "Putting a link on a slide or poster", "qr code generator", "browser", "qrcode library (MIT)", "S", "P1", "global"),
("Digital business card", "Utilities", "Contact card page and vCard QR you can share", "Networking events", "digital business card", "browser", "plain JS", "M", "P2", "global"),
("Password generator", "Utilities", "Strong passwords and passphrases", "New work accounts", "password generator", "browser", "Web Crypto", "S", "P2", "global"),
("ZIP and unzip files", "Utilities", "Zip several files or open a ZIP in the browser", "Sending many files through a portal", "zip files online", "browser", "JSZip (MIT)", "S", "P2", "global"),
("File size converter", "Utilities", "KB, MB and GB conversions", "Checking whether a file fits a limit", "kb to mb", "browser", "plain JS", "S", "P3", "global"),
("Office Secret Santa", "Utilities", "Draw names with private per-person links and pairing rules", "Office party or team activity", "secret santa generator", "browser", "plain JS", "S", "P1", "global", LIVE),
("Random picker and spin wheel", "Utilities", "Pick a name or option fairly", "Choosing who presents first", "spin the wheel", "browser", "plain JS", "S", "P2", "global"),
("Invoice generator", "Utilities", "Simple invoice PDF for freelance or side work", "Billing a side project", "invoice generator", "browser", "jsPDF", "M", "P2", "global"),
("Expense report maker", "Utilities", "List expenses, attach receipts and export a PDF", "Claiming travel reimbursement", "expense report template", "browser", "jsPDF + pdf-lib", "M", "P1", "global"),
("Split the bill", "Utilities", "Split a team lunch by item or evenly, with tax and tip", "Team lunch", "split bill calculator", "browser", "plain JS", "S", "P2", "global"),
("Unit converter", "Utilities", "Length, weight, temperature and more", "Reading a spec from another country", "unit converter", "browser", "plain JS", "S", "P3", "global"),
("Percentage calculator", "Utilities", "Percent of, change and difference", "Quick maths for a report", "percentage calculator", "browser", "plain JS", "S", "P2", "global"),
("EMI calculator", "Utilities", "Loan EMI, total interest and schedule", "Planning a car or home loan on a new salary", "emi calculator", "browser", "plain JS", "S", "P2", "global"),
("WhatsApp sound sticker maker", "Office fun", "5 s square video stickers with captions, or 10 s sounds with voice effects as MP3", "WhatsApp added sound stickers on 24 Nov 2026", "whatsapp sound sticker", "browser", "lamejs + MediaRecorder", "M", "P1", "global", LIVE),
("Token counter", "AI builders", "Exact GPT tokens, Claude estimates and cost per call", "Checking a prompt fits and what it costs", "token counter", "browser", "gpt-tokenizer", "M", "P1", "global", LIVE),
("LLM API cost calculator", "AI builders", "Monthly cost of an AI feature or agent across models, with caching and batch", "Budgeting an AI feature", "llm api cost calculator", "browser", "plain JS", "S", "P1", "global", LIVE),
("Repo to prompt", "AI builders", "Pack a folder or ZIP of code into one prompt, respecting .gitignore", "Asking a chat model about a whole codebase", "repo to prompt", "browser", "JSZip + gpt-tokenizer", "M", "P1", "global", LIVE),
("JSON to TOON", "AI builders", "Convert JSON to TOON and compare token counts", "Cutting tokens on tabular prompt data", "json to toon", "browser", "plain JS", "S", "P1", "global", LIVE),
("JSON repair", "AI builders", "Fix broken JSON from LLM replies", "A model returned invalid JSON", "json repair", "browser", "plain JS", "S", "P1", "global", LIVE),
("JSONL dataset validator", "AI builders", "Validate fine-tuning and eval JSONL; convert CSV to JSONL", "Before paying for fine-tuning", "jsonl validator", "browser", "SheetJS + gpt-tokenizer", "M", "P1", "global", LIVE),
("MCP config generator", "AI builders", "One server list, configs for Claude Code, Desktop, Cursor, VS Code, Windsurf", "Setting up MCP servers in a new app", "mcp config generator", "browser", "plain JS", "M", "P1", "global", LIVE),
("AGENTS.md converter", "AI builders", "Convert agent rules between AGENTS.md, CLAUDE.md, Cursor, Copilot, Gemini, Windsurf", "Using more than one coding agent", "agents.md to claude.md", "browser", "JSZip", "S", "P1", "global", LIVE),
("Last frame extractor", "AI video", "Full-resolution last frame of a clip", "Chaining AI video clips with image-to-video", "extract last frame of video", "browser", "plain JS", "S", "P1", "global", LIVE),
("Video to frames", "AI video", "Frames every N seconds or N in total, as a ZIP", "Storyboards and reference images", "video to frames", "browser", "JSZip", "S", "P1", "global", LIVE),
("Video to GIF", "AI video", "Trim, size and frame rate, no watermark", "Sharing a demo in Slack or a README", "video to gif", "browser", "gifenc", "M", "P1", "global", LIVE),
("Crop video to 9:16", "AI video", "Reframe and trim for Reels, Shorts, TikTok", "Posting a 16:9 clip vertically", "crop video 9:16", "browser", "MediaRecorder", "M", "P1", "global", LIVE),
]

def main():
    rows = []
    for r in R:
        tool, cat, what, moment, search, build, lib, effort, prio, region = r[:10]
        status = r[10] if len(r) > 10 else "planned"
        rows.append({"tool": tool, "category": cat, "what_it_does": what, "the_9to5_moment": moment, "example_search": search,
                     "build": build, "library": lib, "effort": effort, "priority": prio, "region": region, "status": status})
    names = Counter(x["tool"].lower() for x in rows)
    dups = [n for n, c in names.items() if c > 1]
    assert not dups, dups
    for x in rows:
        assert x["build"] in {"browser", "server", "guide"} and x["effort"] in {"S", "M", "L"} and x["priority"] in {"P1", "P2", "P3"}, x
    out = Path(__file__).resolve().parent.parent / "docs" / "tool-roadmap.csv"
    out.parent.mkdir(exist_ok=True)
    with open(out, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]))
        w.writeheader(); w.writerows(rows)
    print(f"{len(rows)} tools -> {out.relative_to(out.parent.parent)}")
    print("by category:", dict(Counter(x["category"] for x in rows)))
    print("by build:", dict(Counter(x["build"] for x in rows)))
    print("by priority:", dict(Counter(x["priority"] for x in rows)))
    print("by status:", dict(Counter(x["status"] for x in rows)))
    p1 = [x for x in rows if x["priority"] == "P1" and x["status"] == "planned"]
    print("P1 planned:", len(p1), "| effort:", dict(Counter(x["effort"] for x in p1)))
    print("region:", dict(Counter(x["region"] for x in rows)))

if __name__ == "__main__":
    main()
