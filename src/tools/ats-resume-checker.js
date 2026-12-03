/* ATS resume checker: keyword match between a resume and a job description. Runs entirely in the browser. */
(() => {
const U = window.MHU, $ = s => document.querySelector(s);

// Skills and terms recruiters search for. Each entry: canonical name, then aliases (all matched case-insensitively).
const SKILLS = [
  // languages & frameworks
  ["Python"],["Java"],["JavaScript","js"],["TypeScript"],["C++","cpp"],["C#","csharp"],["Go","golang"],["Rust"],["Ruby"],["PHP"],["Swift"],["Kotlin"],["Scala"],["R"],["MATLAB"],["SQL"],["NoSQL"],["Bash","shell scripting"],
  ["React","react.js","reactjs"],["Next.js","nextjs"],["Angular"],["Vue","vue.js"],["Svelte"],["Node.js","nodejs","node"],["Express","express.js"],["Django"],["Flask"],["FastAPI"],["Spring","spring boot"],[".NET","dotnet"],["Rails","ruby on rails"],["Laravel"],
  ["HTML"],["CSS"],["Tailwind","tailwind css"],["GraphQL"],["REST","rest api","restful","rest apis"],["gRPC"],["Microservices"],["React Native"],["Flutter"],["iOS"],["Android"],
  // data & ML
  ["PostgreSQL","postgres"],["MySQL"],["MongoDB"],["Redis"],["Elasticsearch"],["Kafka"],["Spark","apache spark","pyspark"],["Hadoop"],["Airflow"],["dbt"],["Snowflake"],["BigQuery"],["Redshift"],["Databricks"],["ETL","elt"],["Data pipelines","data pipeline"],["Data warehouse","data warehousing"],
  ["Pandas"],["NumPy"],["scikit-learn","sklearn"],["TensorFlow"],["PyTorch"],["Machine learning","ml"],["Deep learning"],["NLP","natural language processing"],["Computer vision"],["LLM","llms","large language models"],["Generative AI","genai"],["Statistics","statistical analysis"],["A/B testing","ab testing","experimentation"],
  ["Data analysis","data analytics"],["Data visualization","data visualisation"],["Tableau"],["Power BI","powerbi"],["Looker"],["Excel","microsoft excel"],["Google Sheets"],["Forecasting"],["Dashboards","dashboard"],
  // cloud & devops
  ["AWS","amazon web services"],["Azure"],["GCP","google cloud"],["Docker"],["Kubernetes","k8s"],["Terraform"],["CI/CD","ci cd","continuous integration"],["Jenkins"],["GitHub Actions"],["Git"],["Linux"],["Serverless"],["Monitoring","observability"],["Security","cybersecurity"],["System design"],["Distributed systems"],["Scalability"],["Testing","unit testing","test automation"],["Agile"],["Scrum"],["Kanban"],["Jira"],["Confluence"],
  // product & design
  ["Product management"],["Product strategy"],["Roadmap","roadmaps","roadmapping"],["User research"],["UX","user experience"],["UI","user interface"],["Figma"],["Sketch"],["Adobe XD"],["Prototyping","prototypes"],["Wireframing","wireframes"],["Design systems","design system"],["Usability testing"],["Accessibility","wcag"],["Interaction design"],["Visual design"],["Photoshop"],["Illustrator"],["InDesign"],["After Effects"],["Premiere Pro"],["Canva"],
  // marketing & sales
  ["SEO","search engine optimization"],["SEM"],["Google Ads"],["Meta Ads","facebook ads"],["Google Analytics","ga4"],["Content marketing"],["Copywriting"],["Social media"],["Email marketing"],["Marketing automation"],["HubSpot"],["Salesforce"],["CRM"],["Lead generation"],["Demand generation"],["Brand","branding"],["Go-to-market","gtm","go to market"],["Market research"],["Campaigns","campaign management"],["Conversion rate optimization","cro"],["Growth marketing"],["Performance marketing"],
  ["B2B"],["B2C"],["SaaS"],["Account management"],["Business development"],["Pipeline management"],["Negotiation"],["Customer success"],["Customer service","customer support"],["Cold outreach","prospecting"],["Quota"],
  // finance & ops & HR
  ["Financial modeling","financial modelling"],["Budgeting"],["FP&A"],["Accounting"],["GAAP"],["IFRS"],["Audit","auditing"],["Tax"],["Reconciliation","reconciliations"],["Payroll"],["SAP"],["Oracle"],["NetSuite"],["QuickBooks"],["Tally"],["Valuation"],["Risk management"],["Compliance"],["KYC"],["AML"],["Payments"],
  ["Operations","operations management"],["Supply chain"],["Logistics"],["Procurement"],["Inventory management"],["Vendor management"],["Process improvement"],["Lean"],["Six Sigma"],["Project management"],["Program management"],["PMP"],["Change management"],["Stakeholder management","stakeholders"],["Budget management"],
  ["Recruiting","recruitment"],["Talent acquisition"],["Onboarding"],["Employee relations"],["Performance management"],["Compensation"],["HRIS"],["Workday"],["Learning and development","l&d"],
  // healthcare / education / legal basics
  ["Patient care"],["EHR","electronic health records","emr"],["HIPAA"],["Clinical"],["Curriculum","curriculum development"],["Lesson planning"],["Teaching"],["Contracts","contract management"],["Litigation"],["Legal research"],["Due diligence"],
  // soft skills that postings ask for by name
  ["Leadership"],["Communication","communication skills"],["Collaboration","cross-functional"],["Problem solving","problem-solving"],["Mentoring","mentorship","coaching"],["Presentation","presentations","public speaking"],["Analytical skills","analytical"],["Attention to detail"],["Time management"],["Ownership"],["Strategic planning","strategy"],["People management","team management","managing a team"],
];
const STOP = new Set(("a an and are as at be been being but by can could do does for from had has have he her his how i if in into is it its may more most must my no not of on or our out over own she should so some such than that the their them then there these they this those to too under up very was we were what when where which while who whom why will with would you your yours about above after again against all also am any because before below between both during each few further here just ll me nor off once only other ours ourselves re same shan t s don doesn didn isn wasn weren won wouldn d m o ve y" +
  " job role position team teams work working company candidate candidates experience experienced years year ability able strong excellent good great skills skill knowledge understanding including include includes well new etc using use used help helps across within responsibilities responsibility requirements required preferred plus bonus opportunity opportunities environment day based looking join make making ensure provide support various related relevant other others like way best people business world one two three four five per highly will apply applicants application equal employer description qualifications qualification minimum degree bachelor bachelors master masters field similar want need needs who you'll we're you're it's our us").split(/\s+/));

const norm = t => " " + t.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9+#./&'\- ]+/g, " ").replace(/\s+/g, " ") + " ";
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const termRe = term => new RegExp("(^|[^a-z0-9+#])" + escRe(term.toLowerCase()) + "(?=$|[^a-z0-9+#])", "g");
const count = (hay, term) => (hay.match(termRe(term)) || []).length;
const SKILL_RES = SKILLS.map(([name, ...alt]) => ({name, terms: [name, ...alt]}));
// one- and two-letter skills ("R", "Go", "UI") only count when written in capitals in the job description

const BY_LEN = [...SKILL_RES].sort((a, b) => Math.max(...b.terms.map(t => t.length)) - Math.max(...a.terms.map(t => t.length)));
function keywordsFrom(jdRaw) {
  let jd = norm(jdRaw), raw = jdRaw;
  const found = [];
  for (const s of BY_LEN) {
    let n = 0;
    for (const t of s.terms) { n += count(jd, t); jd = jd.replace(termRe(t), (m, pre) => pre + " ".repeat(m.length - pre.length)); }
    if (!n) continue;
    if (s.name.length <= 2) {
      // short names ("R", "Go", "UI") only count where they're written in capitals, and "Go" not as in "go above and beyond"
      const re = s.name === "Go" ? /\bGo(lang)?\b(?![ -](to|through|beyond|above|live|out|ahead|the extra)\b)/g : new RegExp("(^|[^A-Za-z])" + escRe(s.name) + "(?=$|[^A-Za-z])", "g");
      n = (jdRaw.match(re) || []).length;
      if (!n) continue;
    }
    found.push({name: s.name, terms: s.terms, n, w: 1 + Math.min(n - 1, 2) * 0.5});
    for (const t of s.terms) raw = raw.replace(new RegExp("(^|[^A-Za-z0-9+#])" + escRe(t) + "(?=$|[^A-Za-z0-9+#])", "gi"), m => " ".repeat(m.length));
  }
  // acronyms written in capitals (e.g. "GDPR", "PMP") not already covered
  const covered = new Set(found.flatMap(f => f.terms.map(t => t.toLowerCase())));
  const caps = new Map();
  for (const m of raw.matchAll(/\b([A-Z]{2,6}\d?)\b/g)) {
    const w = m[1]; if (w.length < 2 || covered.has(w.toLowerCase()) || /^(I|A|AN|THE|AND|OR|WE|YOU|OUR|US|UK|EU|USA|PM|AM|EOE|FAQ|HR|CV|OK|ID|CEO|CTO|CFO|COO|VP|LLC|INC|LTD|NYC|SF|IST|EST|PST|UTC|WFH|PTO|DEI)$/.test(w)) continue;
    caps.set(w, (caps.get(w) || 0) + 1);
  }
  for (const [w, n] of caps) found.push({name: w, terms: [w], n, w: 0.75 + Math.min(n - 1, 2) * 0.25});
  // repeated two-word phrases that aren't generic
  const words = jd.trim().split(" ").filter(Boolean), bi = new Map();
  for (let i = 0; i < words.length - 1; i++) {
    const a = words[i], b = words[i + 1];
    if (STOP.has(a) || STOP.has(b) || a.length < 3 || b.length < 3 || /\d/.test(a + b)) continue;
    const k = a + " " + b; bi.set(k, (bi.get(k) || 0) + 1);
  }
  const all = new Set(found.flatMap(f => f.terms.map(t => t.toLowerCase())));
  [...bi].filter(([k, n]) => n >= 2 && ![...all].some(t => k.includes(t) || t.includes(k))).sort((a, b) => b[1] - a[1]).slice(0, 8)
    .forEach(([k, n]) => found.push({name: k, terms: [k], n, w: 0.75}));
  return found.sort((a, b) => b.w - a.w || b.n - a.n).slice(0, 40);
}

function analyse(resumeRaw, jdRaw, pdfInfo) {
  const res = norm(resumeRaw), kws = keywordsFrom(jdRaw);
  const hit = [], miss = [];
  for (const k of kws) (k.terms.some(t => count(res, t) > 0) ? hit : miss).push(k);
  const total = kws.reduce((a, k) => a + k.w, 0), got = hit.reduce((a, k) => a + k.w, 0);
  const score = total ? Math.round(got / total * 100) : 0;
  const words = (resumeRaw.match(/\b[\w'’-]+\b/g) || []).length;
  const lines = resumeRaw.split(/\n+/).map(l => l.trim()).filter(Boolean);
  const quantified = lines.filter(l => l.length > 25 && /(\d+%|\$|₹|£|€|\b\d{2,}\b|\b\d+x\b)/i.test(l)).length;
  const checks = [];
  const add = (lvl, title, detail) => checks.push({lvl, title, detail});
  if (pdfInfo) {
    if (pdfInfo.chars < 300) add("bad", "Almost no text could be read from your PDF", "It may be a scanned image or exported as a picture. Most applicant tracking systems can't read it. Export a text-based PDF from Word, Google Docs or your resume builder.");
    else add("ok", "Text can be read from your PDF", `${pdfInfo.pages} page${pdfInfo.pages > 1 ? "s" : ""}, ${pdfInfo.chars.toLocaleString()} characters extracted.`);
    if (pdfInfo.pages > 2) add("warn", `Your resume is ${pdfInfo.pages} pages`, "One page is typical early in a career, two for most experienced roles. Cut older or less relevant detail.");
  }
  /[\w.+-]+@[\w-]+\.[\w.]+/.test(resumeRaw) ? add("ok", "Email address found", "") : add("bad", "No email address found", "Put your email in the main body of the resume, not only in a header, image or icon.");
  /(\+?\d[\d\s().-]{8,}\d)/.test(resumeRaw) ? add("ok", "Phone number found", "") : add("warn", "No phone number found", "Recruiters often call to schedule. Add one unless the posting says not to.");
  /linkedin\.com\/in\//i.test(resumeRaw) ? add("ok", "LinkedIn profile link found", "") : add("warn", "No LinkedIn profile link", "Many recruiters check LinkedIn. Add linkedin.com/in/your-name.");
  const head = h => new RegExp("(^|\\n)\\s*(" + h + ")\\s*:?\\s*(\\n|$)", "i").test(resumeRaw);
  const secs = [["Experience", "(work |professional |relevant )?experience|employment( history)?|work history|career history"], ["Education", "education|academic background|qualifications"], ["Skills", "(technical |key |core )?skills|technologies|tools|competencies"]];
  const missingSecs = secs.filter(([, re]) => !head(re)).map(([n]) => n);
  missingSecs.length ? add("warn", `Couldn't find a ${missingSecs.join(", ")} heading`, "Use standard headings such as Experience, Education and Skills on their own line, so parsers can split your resume into sections.")
                     : add("ok", "Standard section headings found", "Experience, Education and Skills.");
  if (words < 250) add("warn", `Short resume: ${words} words`, "There may not be enough detail for keyword searches. Most one-page resumes have 350 to 600 words.");
  else if (words > 1100) add("warn", `Long resume: ${words} words`, "Recruiters skim. Trim older roles and keep bullets to one or two lines.");
  else add("ok", `Length looks right: ${words} words`, "");
  quantified >= 3 ? add("ok", `${quantified} lines include numbers`, "Numbers make achievements concrete.")
                  : add("warn", quantified ? `Only ${quantified} line${quantified > 1 ? "s" : ""} include numbers` : "No numbers in your bullet points", "Add results you can measure: time saved, revenue, users, percentages, team size.");
  return {score, hit, miss, checks, kws};
}

let pdfInfo = null, pdfText = "";
const show = r => {
  $("#atsOut").hidden = false;
  const ring = $("#atsRing"); ring.style.setProperty("--p", r.score);
  ring.style.setProperty("--c", r.score >= 75 ? "var(--mint)" : r.score >= 50 ? "var(--yel)" : "var(--pink)");
  $("#atsScore").textContent = r.score + "%";
  $("#atsHead").textContent = !r.kws.length ? "No keywords found in the job description" : r.score >= 75 ? "Strong match" : r.score >= 50 ? "Decent match, with some gaps" : "Low match: tailor this resume before applying";
  $("#atsSub").textContent = r.kws.length ? `Your resume includes ${r.hit.length} of ${r.kws.length} keywords from the job description, weighted by how often they appear.` : "Paste the full job description, including the requirements.";
  const chip = (k, cls) => `<span class="kw ${cls}" title="Mentioned ${k.n}× in the job description">${U.esc(k.name)}${k.n > 1 ? ` <small>×${k.n}</small>` : ""}</span>`;
  $("#atsMissing").innerHTML = r.miss.map(k => chip(k, "no")).join("") || "<p>Nothing missing. Nice work.</p>";
  $("#atsFound").innerHTML = r.hit.map(k => chip(k, "ok")).join("") || "<p>None yet.</p>";
  const icon = {ok: "✓", warn: "!", bad: "✕"};
  $("#atsChecks").innerHTML = r.checks.map(c => `<li class="${c.lvl}"><i>${icon[c.lvl]}</i><div><b>${U.esc(c.title)}</b>${c.detail ? `<span>${U.esc(c.detail)}</span>` : ""}</div></li>`).join("");
  U.bump && $("#atsOut").scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start"});
};
const run = () => {
  const typed = $("#atsResume").value.trim(), resume = typed || pdfText, jd = $("#atsJD").value.trim();
  if (!resume && !pdfInfo) return U.toast("Add your resume: upload a PDF or paste the text.");
  if (jd.length < 80) return U.toast("Paste the full job description first.");
  show(analyse(resume, jd, typed ? null : pdfInfo));
};
U.bindDrop($("#atsFile"), async f => {
  try {
    const out = await U.readPdf(await f.arrayBuffer());
    pdfText = out.text; pdfInfo = {pages: out.pages.length, chars: out.text.replace(/\s/g, "").length}; $("#atsOut").hidden = true;
    $("#atsResume").value = ""; $("#atsResume").placeholder = `Using the text from ${f.name}. Paste here instead to override it.`;
    U.toast(`Read ${out.pages.length} page${out.pages.length > 1 ? "s" : ""} from your PDF.`);
    if ($("#atsJD").value.trim().length >= 80) run();
  } catch (e) { U.toast("Couldn't read that file. Is it a PDF?"); }
});
$("#atsRun").addEventListener("click", run);
$("#atsSample").addEventListener("click", () => {
  pdfInfo = null; pdfText = "";
  $("#atsJD").value = `Data Analyst, Growth team

We're looking for a Data Analyst to help our growth team make better decisions.

What you'll do
- Build and maintain dashboards in Tableau or Looker for marketing and product teams
- Write SQL to analyse user behaviour, funnels and retention
- Design and analyse A/B testing experiments with product managers
- Automate recurring reports with Python
- Present findings to stakeholders and recommend next steps

What you'll need
- 2+ years of experience in data analysis
- Strong SQL and Python (Pandas)
- Experience with Tableau, Looker or Power BI
- Understanding of statistics and A/B testing
- Experience with dbt and Snowflake is a plus
- Clear communication and stakeholder management skills`;
  $("#atsResume").value = `Priya Sharma
priya.sharma@email.com | +91 98765 43210 | linkedin.com/in/priyasharma

Experience
Data Analyst, ShopKart (2022 to present)
- Built 12 Power BI dashboards used weekly by marketing and sales leaders
- Wrote SQL queries on a 40M-row orders table to analyse repeat purchase and churn
- Cut monthly reporting time from 3 days to 4 hours by automating reports in Python and Pandas
- Presented retention findings to the leadership team, leading to a loyalty pilot that lifted repeat orders 8%

Business Analyst Intern, FinServe (2021)
- Cleaned and analysed survey data in Excel for 2,000 customers

Education
B.Com, University of Delhi, 2021

Skills
SQL, Python, Pandas, Power BI, Excel, Statistics, Communication`;
  run();
});
})();
