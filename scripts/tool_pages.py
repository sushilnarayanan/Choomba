"""Free in-browser tools: page metadata, the tool's markup and the written guide under it.

Each entry becomes /tools/<slug>/ and loads src/tools/<slug>.js (plus any extra scripts).
Nothing here calls an API: every tool runs entirely in the visitor's browser.
"""

LOCK = '<p class="privacy"><svg class="i"><use href="#check"/></svg>Runs in your browser. Nothing you paste or upload is sent anywhere.</p>'

def drop(id_, label="Drop your resume PDF here", sub="or click to choose a file"):
    return f'''<label class="drop" id="{id_}Drop"><input type="file" id="{id_}" accept="application/pdf,.pdf"><svg class="i" style="width:34px;height:34px"><use href="#file"/></svg><b>{label}</b><small>{sub}</small><small id="{id_}Name"></small></label>'''

TOOL_PAGES = [
# ------------------------------------------------------------------ ATS checker
dict(
    slug="ats-resume-checker", icon="scan", color="#4BD35E", group="Resume",
    name="ATS resume checker", h1="ATS resume checker",
    title="Free ATS resume checker: match your resume to a job description",
    desc="Free ATS resume checker. Upload your resume PDF and paste a job description to see your keyword match score, missing keywords and formatting problems. Runs in your browser.",
    intro="See how well your resume matches a job description before you apply: a keyword match score, the skills and terms you're missing, and the formatting problems that trip up applicant tracking systems.",
    vendor_pdf=True,
    widget=f'''<div class="tool-ui">
<div class="two">
<div style="display:grid;gap:12px">{drop("atsFile")}<div class="or">or paste your resume text</div><label class="f"><span class="sr">Resume text</span><textarea id="atsResume" placeholder="Paste your resume text here"></textarea></label></div>
<label class="f"><span>Job description</span><textarea id="atsJD" style="min-height:395px" placeholder="Paste the full job description, including requirements and responsibilities"></textarea></label>
</div>
<div class="actions"><button class="pill o" id="atsRun" type="button">Check my resume</button><button class="pill" id="atsSample" type="button">Try with a sample</button>{LOCK}</div>
<div id="atsOut" hidden>
<div class="score dark"><div class="ring" id="atsRing"><b id="atsScore">0%</b></div><div><h2 class="x" id="atsHead"></h2><p id="atsSub"></p></div></div>
<div class="two" style="margin-top:18px"><div><h3>Missing from your resume</h3><p class="note">Add the ones that are true for you, using the same wording as the job description.</p><div class="chiprow" id="atsMissing"></div></div>
<div><h3>Already in your resume</h3><p class="note">Matched keywords from the job description.</p><div class="chiprow" id="atsFound"></div></div></div>
<h3 style="margin-top:26px">Formatting and content checks</h3><ul class="checks" id="atsChecks"></ul>
</div></div>''',
    guide='''<h2 class="x">How this ATS checker works</h2>
<p>It pulls the skills, tools and key phrases out of the job description, then checks which of them appear in your resume. Terms that appear several times in the job description, or in its requirements, count for more. The score is the share of those weighted terms your resume already contains.</p>
<p>It also reads your PDF the way a simple parser does and flags problems: no selectable text (a scanned image), missing contact details, missing section headings, and a resume that is very short or very long.</p>
<h2 class="x">What an ATS actually does</h2>
<p>An applicant tracking system such as Workday, Greenhouse, Lever, iCIMS or Taleo stores applications and lets recruiters search and filter them. Recruiters often search by job title, skills and tools, so a resume that uses the same words as the job description is easier to find. That's why keyword match matters, and why it's worth tailoring your resume to each role.</p>
<h2 class="x">How to raise your score honestly</h2>
<ul><li><b>Mirror the wording.</b> If the posting says "stakeholder management", use that phrase rather than "managing stakeholders".</li>
<li><b>Only add what's true.</b> Recruiters and interviewers will ask about every skill on the page.</li>
<li><b>Put keywords in context.</b> "Cut report time 40% by automating SQL pipelines" beats a bare list of skills.</li>
<li><b>Keep the layout simple.</b> One column, standard headings (Experience, Education, Skills) and real text, not images. Check yours with <a href="../ats-text-view/">What an ATS sees</a>.</li></ul>
<h2 class="x">What a match score can't tell you</h2>
<p>A high score means your resume uses the right words. It doesn't measure how strong your experience is, and no tool can promise an interview. Aim for the important terms you genuinely have, not 100%.</p>''',
    related=["ats-text-view", "ai-slop-checker"],
),
# ------------------------------------------------------------------ ATS text view
dict(
    slug="ats-text-view", icon="files", color="#FFC9D7", group="Resume",
    name="What an ATS sees", h1="What an ATS sees: resume text checker",
    title="See your resume as an ATS reads it: free PDF text checker",
    desc="Upload your resume PDF to see the plain text an applicant tracking system pulls out, in reading order, with warnings for columns, tables, images and missing text.",
    intro="Applicant tracking systems read the text inside your PDF, not the design. Upload your resume to see exactly what text comes out, in the order a parser reads it, and what might get scrambled or lost.",
    vendor_pdf=True,
    widget=f'''<div class="tool-ui">
{drop("tvFile")}
<div class="actions"><button class="pill" id="tvSample" type="button">Try with a two-column sample</button>{LOCK}</div>
<div id="tvOut" hidden>
<h3>Warnings</h3><ul class="checks" id="tvChecks"></ul>
<div class="actions" style="margin-top:20px;justify-content:space-between"><h3 style="margin:0">Extracted text, in reading order</h3><button class="pill" id="tvCopy" type="button">Copy text</button></div>
<div class="out-text" id="tvText"></div>
</div></div>''',
    guide='''<h2 class="x">Why the extracted text matters</h2>
<p>When you upload a resume, most systems pull the text layer out of the PDF and work from that. Recruiters search it, and some systems split it into fields like job title, employer and dates. If the extracted text is jumbled, your experience can end up under the wrong heading, or not be found at all.</p>
<h2 class="x">Common problems this shows</h2>
<ul><li><b>Two columns.</b> Text from the left and right columns can be read across, line by line, mixing a skills list into your job history.</li>
<li><b>Text in images.</b> Logos, icons and anything exported as a picture contain no text. A scanned resume may have none at all.</li>
<li><b>Contact details in the header or footer.</b> Some parsers skip these areas, so put your name, email and phone in the main body too.</li>
<li><b>Icons and special symbols.</b> Icon fonts can come out as blank boxes or odd characters in place of a phone or email symbol.</li></ul>
<h2 class="x">How to fix it</h2>
<p>Use a single-column layout, standard section headings and a normal font, and export to PDF from Word, Google Docs or a resume builder (not "print to image"). Then upload it here again and check the text reads top to bottom in the right order.</p>
<p>This tool shows how a typical PDF parser reads your file. Commercial systems differ in the details, but a resume that comes out clean here is safe in almost all of them.</p>''',
    related=["ats-resume-checker", "ai-slop-checker"],
),
# ------------------------------------------------------------------ slop checker
dict(
    slug="ai-slop-checker", icon="spark", color="#B48CFF", group="Writing",
    name="AI slop checker", h1="AI slop checker for resumes and cover letters",
    title="AI slop checker: find AI-sounding phrases in your resume or cover letter",
    desc="Paste your cover letter, resume or LinkedIn post to highlight the overused, AI-sounding words and phrases recruiters have learned to skim past, with plainer alternatives.",
    intro="Recruiters now read a lot of AI-written applications, and the same words keep showing up. Paste your cover letter, resume bullets or LinkedIn post to highlight the phrases that make writing sound generic, with plainer alternatives.",
    widget=f'''<div class="tool-ui">
<label class="f"><span>Your text</span><textarea id="slIn" placeholder="Paste a cover letter, resume bullets or a LinkedIn post"></textarea></label>
<div class="actions"><button class="pill o" id="slRun" type="button">Check my writing</button><button class="pill" id="slSample" type="button">Try with a sample</button>{LOCK}</div>
<div id="slOut" hidden>
<div class="score dark"><div class="ring" id="slRing"><b id="slScore">0</b></div><div><h2 class="x" id="slHead"></h2><p id="slSub"></p></div></div>
<div class="two" style="margin-top:18px"><div><h3>Your text, highlighted</h3><p class="note">Pink: strong tells. Yellow: overused but sometimes fine. Hover or tap for a suggestion.</p><div class="hl" id="slHl"></div></div>
<div><h3>What to change</h3><ul class="checks" id="slList"></ul></div></div>
</div></div>''',
    guide='''<h2 class="x">What it looks for</h2>
<ul><li><b>Overused words</b> that AI writing leans on, such as "delve", "leverage", "spearhead", "seamless", "testament" and "tapestry".</li>
<li><b>Stock phrases</b> like "I am writing to express my interest", "in today's fast-paced world" and "I am confident that my skills".</li>
<li><b>Patterns</b>: lots of em dashes, "not only… but also…", and sentences that are all about the same length.</li>
<li><b>Empty claims</b> such as "results-driven" and "passionate", which say nothing a reader can check.</li></ul>
<h2 class="x">What the score means, and what it doesn't</h2>
<p>The score measures how much your text relies on these patterns, from 0 (plain and specific) to 100 (reads like a template). It can't tell whether a person or an AI wrote something, and nothing reliably can, including paid detectors. People use these words too. The point is to make your writing sound like you.</p>
<h2 class="x">How to fix flagged writing</h2>
<p>Replace a flagged word with the plain one, then add a detail only you could write: a number, a tool, a name, a result. "Spearheaded a cross-functional initiative" says less than "led four engineers and a designer to ship the new checkout in six weeks".</p>''',
    related=["ats-resume-checker", "job-email-templates"],
),
# ------------------------------------------------------------------ LinkedIn formatter
dict(
    slug="linkedin-text-formatter", icon="badge", color="#7CD3FF", group="LinkedIn",
    name="LinkedIn text formatter", h1="LinkedIn text formatter and character counter",
    title="LinkedIn text formatter: bold, italic and character counter",
    desc="Write bold and italic text for LinkedIn posts, headlines and your About section, check every character limit and preview where 'see more' cuts your post.",
    intro="LinkedIn has no bold or italic button. Select text and style it here, check it against LinkedIn's character limits, and see roughly where the feed cuts your post off with \"see more\".",
    widget=f'''<div class="tool-ui">
<div class="fmt" role="toolbar" aria-label="Formatting"><button class="pill" type="button" data-style="bold"><b>Bold</b></button><button class="pill" type="button" data-style="italic"><i>Italic</i></button><button class="pill" type="button" data-style="bolditalic"><b><i>Bold italic</i></b></button><button class="pill" type="button" data-style="mono">Monospace</button><button class="pill" type="button" data-style="bullet">• Bullets</button><button class="pill" type="button" data-style="plain">Remove styling</button></div>
<label class="f"><span>Your post, headline or About section</span><textarea id="liIn" placeholder="Write or paste here, select some words, then click Bold or Italic"></textarea></label>
<div class="counters" id="liCounters"></div>
<div class="actions"><button class="pill o" id="liCopy" type="button">Copy for LinkedIn</button><button class="pill" id="liSample" type="button">Try with a sample</button>{LOCK}</div>
<h3 style="margin:10px 0 0">Feed preview</h3><p class="note">Desktop shows roughly the first 210 characters before "see more"; mobile shows about 140.</p>
<div class="preview" id="liPrev"></div>
</div>''',
    guide='''<h2 class="x">How LinkedIn bold and italic work</h2>
<p>LinkedIn posts are plain text, so there's no real bold. Styled text is made from special Unicode letters (from the "mathematical" alphabets) that look bold or italic in any app. This tool swaps your selected letters for those characters, so you can paste the result anywhere.</p>
<h2 class="x">LinkedIn character limits</h2>
<ul><li><b>Post:</b> 3,000 characters. About 210 show on desktop before "see more", about 140 on mobile.</li>
<li><b>Headline:</b> 220 characters.</li>
<li><b>About section:</b> 2,600 characters.</li>
<li><b>Comment:</b> 1,250 characters.</li></ul>
<p>Styled letters are made of two code units each, so LinkedIn may count them as two characters. The counters here show both numbers.</p>
<h2 class="x">Use styling sparingly</h2>
<ul><li><b>Screen readers</b> may read styled letters one by one, or as maths symbols, which makes them hard to follow for blind users.</li>
<li><b>Search</b>: LinkedIn and recruiters' searches may not match styled words, so keep your job title and key skills in plain text in your headline and About section.</li>
<li><b>Hook first</b>: put the point of your post in the first line, before "see more".</li></ul>''',
    related=["ai-slop-checker", "job-email-templates"],
),
# ------------------------------------------------------------------ STAR builder
dict(
    slug="star-answer-builder", icon="trophy", color="#FFD43B", group="Interview",
    name="STAR answer builder", h1="STAR method answer builder",
    title="STAR method answer builder for behavioural interview questions",
    desc="Build structured answers to behavioural interview questions with the STAR method: Situation, Task, Action, Result. Live word counts, speaking time and balance checks.",
    intro="Behavioural questions like \"Tell me about a time you handled a conflict\" are easier with a structure. Write your answer in four parts, check the balance and speaking time, and copy the finished answer to practise out loud.",
    widget=f'''<div class="tool-ui">
<label class="f"><span>Question</span><select class="inp" id="stQ"></select></label>
<label class="f" id="stCustomWrap" hidden><span>Your question</span><input class="inp" id="stCustom" type="text" placeholder="Type the question"></label>
<div class="two">
<div class="star-part" style="--c:#7CA2FF"><header><i>S</i><b>Situation</b><small id="stSn">0 words</small></header><p>Where and when. One or two sentences of context.</p><textarea id="stS" placeholder="In my last role at a 40-person fintech startup, our biggest client threatened to leave after three failed releases."></textarea></div>
<div class="star-part" style="--c:#FF9F5A"><header><i>T</i><b>Task</b><small id="stTn">0 words</small></header><p>What you were responsible for. Make it clear it was yours.</p><textarea id="stT" placeholder="I was asked to lead the fix and keep the account."></textarea></div>
<div class="star-part" style="--c:#9FE3B9"><header><i>A</i><b>Action</b><small id="stAn">0 words</small></header><p>What you did, step by step. Say "I", not "we". This should be the longest part.</p><textarea id="stA" placeholder="I set up a daily call with their team, added automated tests for the three features that broke, and moved releases behind feature flags so we could roll back in minutes."></textarea></div>
<div class="star-part" style="--c:#FF5C8A"><header><i>R</i><b>Result</b><small id="stRn">0 words</small></header><p>The outcome, ideally with a number, and what you learned.</p><textarea id="stR" placeholder="The next six releases shipped without incident, the client renewed for two years, and feature flags became standard across the team."></textarea></div>
</div>
<div><h3 style="margin:0 0 8px">Balance</h3><div class="balance" id="stBal"></div><p class="note" id="stBalNote" style="margin-top:8px"></p></div>
<ul class="checks" id="stChecks"></ul>
<div class="mail" id="stOut"></div>
<div class="actions"><button class="pill o" id="stCopy" type="button">Copy answer</button><button class="pill" id="stClear" type="button">Start a new answer</button><p class="privacy"><svg class="i"><use href="#check"/></svg>Drafts are saved in this browser only.</p></div>
</div>''',
    guide='''<h2 class="x">What the STAR method is</h2>
<p>STAR is a way to structure answers to behavioural questions, the ones that start "Tell me about a time…". Interviewers ask them because past behaviour is a good guide to future behaviour, and STAR makes sure you give them the whole story.</p>
<ul><li><b>Situation:</b> the context, kept short.</li><li><b>Task:</b> what you were responsible for.</li><li><b>Action:</b> what you did. This is what the interviewer is assessing, so give it most of your time.</li><li><b>Result:</b> what happened, ideally measured, and what you learned.</li></ul>
<h2 class="x">How long should an answer be?</h2>
<p>Aim for about one and a half to two minutes when spoken, roughly 200 to 300 words. This tool estimates speaking time at 140 words a minute, a comfortable pace for most people. A common split is about a fifth on Situation and Task, more than half on Action, and the rest on Result.</p>
<h2 class="x">Tips that make answers stronger</h2>
<ul><li><b>Say "I".</b> Interviewers want your part, not the team's.</li><li><b>Use a number in the result.</b> Time saved, revenue, users, error rate, anything measurable.</li><li><b>Prepare five to eight stories</b> you can bend to fit different questions: a conflict, a failure, a deadline, leading without authority, a tough decision.</li><li><b>Practise out loud.</b> Try your answers in the <a href="../interview-practice/">interview practice recorder</a>.</li></ul>''',
    related=["interview-practice", "job-email-templates"],
),
# ------------------------------------------------------------------ interview recorder
dict(
    slug="interview-practice", icon="mic", color="#FF8A70", group="Interview",
    name="Interview practice recorder", h1="Interview practice: questions, timer and recorder",
    title="Free interview practice tool: random questions, timer and video recorder",
    desc="Practise interview answers out loud: get a random question, think for 30 seconds, answer against a timer and record yourself on camera. Recordings never leave your device.",
    intro="Get a random interview question, take a moment to think, then answer against the clock. Record yourself with your camera or microphone and play it back. The recording stays on your device.",
    widget=f'''<div class="tool-ui">
<div class="actions"><label class="f" style="min-width:220px"><span>Question type</span><select class="inp" id="ipType"></select></label>
<label class="f" style="min-width:160px"><span>Thinking time</span><select class="inp" id="ipPrep"><option value="0">None</option><option value="30" selected>30 seconds</option><option value="60">1 minute</option></select></label>
<label class="f" style="min-width:160px"><span>Answer time</span><select class="inp" id="ipLen"><option value="60">1 minute</option><option value="120" selected>2 minutes</option><option value="180">3 minutes</option></select></label>
<label class="f" style="min-width:160px"><span>Record</span><select class="inp" id="ipRec"><option value="video">Camera and mic</option><option value="audio">Mic only</option><option value="none">Don't record</option></select></label></div>
<div class="qcard dark"><p class="note" id="ipKind" style="color:#C9C1D6"></p><p class="q" id="ipQ">Press "New question" to start.</p><div class="timer" id="ipTimer">0:00</div><p class="note" id="ipPhase" style="color:#C9C1D6"></p>
<div class="actions"><button class="pill o" id="ipNew" type="button">New question</button><button class="pill" id="ipStart" type="button" disabled>Start</button><button class="pill" id="ipStop" type="button" disabled>Stop</button></div></div>
<video class="rec" id="ipLive" muted playsinline hidden></video>
<div id="ipBack" hidden><h3>Your answer</h3><video class="rec" id="ipVideo" controls playsinline></video><audio id="ipAudio" controls style="width:100%" hidden></audio>
<div class="actions" style="margin-top:12px"><a class="pill" id="ipSave" download>Download recording</a></div>
<h3>Review it</h3><ul class="checks" id="ipReview"></ul></div>
<p class="privacy"><svg class="i"><use href="#check"/></svg>Recordings stay on your device. Nothing is uploaded.</p>
</div>''',
    guide='''<h2 class="x">How to use it</h2>
<ol><li>Pick a question type, or leave it on "Any".</li><li>Press "New question", then "Start". You get thinking time first, then the answer timer runs.</li><li>Answer out loud as if the interviewer were in front of you. Your browser will ask for camera or microphone permission the first time.</li><li>Play it back and go through the review checklist. Then try the same question again.</li></ol>
<h2 class="x">Why recording yourself helps</h2>
<p>Most people can't tell how they come across until they watch themselves: the filler words, the rambling start, the answer that never gets to the point. Watching one recording is uncomfortable and useful. By the third take, most answers get shorter and clearer.</p>
<h2 class="x">What good answers have in common</h2>
<ul><li><b>A clear first sentence</b> that answers the question directly.</li><li><b>One specific example</b>, told with the <a href="../star-answer-builder/">STAR method</a>.</li><li><b>A result</b>, with a number if you have one.</li><li><b>An ending</b>: stop when you've answered, rather than trailing off.</li></ul>
<p>Your recording is made by your browser and kept in memory on your device. It's gone when you close the page unless you download it.</p>''',
    related=["star-answer-builder", "job-email-templates"],
),
# ------------------------------------------------------------------ offer comparison
dict(
    slug="offer-comparison", icon="coins", color="#57D68D", group="Offer",
    name="Job offer comparison", h1="Job offer comparison calculator",
    title="Job offer comparison calculator: base, bonus, equity and sign-on",
    desc="Compare two or three job offers side by side: base salary, bonus, equity, sign-on bonus, retirement match and benefits, in first-year and yearly-average totals.",
    intro="Two offers with different salaries, bonuses and equity are hard to compare in your head. Enter each package to see first-year pay and the yearly average over the vesting period, side by side.",
    widget=f'''<div class="tool-ui">
<div class="actions"><label class="f" style="max-width:200px"><span>Currency</span><select class="inp" id="ofCcy"></select></label><button class="pill" id="ofAdd" type="button">Add a third offer</button>{LOCK}</div>
<div class="offers" id="ofList"></div>
<h3>Comparison</h3><div class="scroll"><table class="cmp" id="ofTable"></table></div>
<div class="bars" id="ofBars"></div>
<p class="note">All amounts are before tax. Equity is counted at the value you enter, spread evenly over the vesting period.</p>
</div>''',
    guide='''<h2 class="x">How the totals are worked out</h2>
<ul><li><b>Bonus</b> = base × target bonus %. Bonuses depend on company and personal performance, so treat this as a target, not a promise.</li>
<li><b>Equity per year</b> = total grant value ÷ vesting years. A four-year grant worth 100,000 counts as 25,000 a year.</li>
<li><b>Retirement match</b> = base × employer match % (401(k), pension or provident fund contribution).</li>
<li><b>First year</b> = base + bonus + equity per year + sign-on bonus + match + other benefits.</li>
<li><b>Yearly average</b> spreads the sign-on bonus over the vesting period, which is fairer when one offer leans on a big one-off payment.</li></ul>
<h2 class="x">Things to weigh beyond the number</h2>
<ul><li><b>Equity risk.</b> Public company stock can fall; startup equity may be worth nothing, or need to be bought when you exercise. Consider discounting private-company equity heavily.</li>
<li><b>Vesting schedule.</b> A one-year cliff means nothing vests if you leave before twelve months.</li>
<li><b>Sign-on clawback.</b> Many sign-on bonuses must be repaid if you leave within a year or two.</li>
<li><b>Tax and cost of living.</b> The same salary goes further in some cities and countries than others.</li>
<li><b>The job itself.</b> Growth, manager, team, hours and commute matter for years after the first paycheck.</li></ul>
<p>Before negotiating, check what the role pays on <a href="../../salary-research/">salary research sites</a>, and see how much more each offer is than your current pay with the <a href="../../calculators/salary-hike/">salary hike calculator</a>.</p>''',
    related=["job-email-templates", "star-answer-builder"],
),
# ------------------------------------------------------------------ email templates
dict(
    slug="job-email-templates", icon="file", color="#FF9F5A", group="Writing",
    name="Job search email templates", h1="Job search email templates",
    title="Job search email templates: follow-up, thank-you, negotiation, resignation",
    desc="Free email templates for every step of a job search: application follow-up, interview thank-you, referral request, salary negotiation, accepting or declining an offer and resignation.",
    intro="Pick the email you need, fill in a few details, and copy a short, professional draft. Then make it yours: add one specific detail about the conversation or the company.",
    widget=f'''<div class="tool-ui">
<div class="tpls" id="emList" role="tablist" aria-label="Email type"></div>
<div class="two">
<div style="display:grid;gap:12px" id="emFields"></div>
<div style="display:grid;gap:12px;align-content:start"><div class="mail" id="emOut"></div>
<div class="actions"><button class="pill o" id="emCopy" type="button">Copy email</button><a class="pill" id="emMail" href="#">Open in email app</a></div><p class="note" id="emTip"></p></div>
</div>{LOCK}</div>''',
    guide='''<h2 class="x">Tips for job search emails</h2>
<ul><li><b>Keep it short.</b> Three to five sentences is enough for almost every email here. Hiring managers read on their phones between meetings.</li>
<li><b>Make the subject line do the work.</b> Include the role, and your name if they don't know you.</li>
<li><b>Add one specific detail.</b> Something from the interview, the posting or the company's news. It's what makes a template sound like you.</li>
<li><b>Time it.</b> Send thank-you notes within a day. Follow up on an application after about a week, and after an interview once the date they gave you has passed.</li>
<li><b>Get offers and negotiation in writing.</b> If you agree terms on a call, send an email that confirms them.</li></ul>
<h2 class="x">Before you negotiate</h2>
<p>Know your number. Check pay for the role on <a href="../../salary-research/">salary research sites</a>, compare packages with the <a href="../offer-comparison/">offer comparison calculator</a>, and ask for a specific figure rather than "a bit more".</p>''',
    related=["offer-comparison", "ai-slop-checker"],
),
]
