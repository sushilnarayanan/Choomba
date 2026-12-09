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
    slug="ats-resume-checker", tile="Match your resume against a job description and see the missing keywords.", icon="scan", color="#4BD35E", group="Resume",
    name="ATS resume checker", h1="ATS resume checker",
    title="Free ATS resume checker: match a job description",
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
    slug="ats-text-view", tile="See the plain text hiring software pulls out of your resume PDF.", icon="files", color="#FFC9D7", group="Resume",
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
    slug="ai-slop-checker", tile="Highlight stock, AI-sounding phrases before you send.", icon="spark", color="#B48CFF", group="Writing",
    name="AI slop checker", h1="AI slop checker for resumes and cover letters",
    title="AI slop checker: find AI-sounding phrases in your resume",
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
    slug="linkedin-text-formatter", tile="Bold and italic text for LinkedIn posts, with a 'see more' preview.", icon="badge", color="#7CD3FF", group="LinkedIn",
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
    slug="star-answer-builder", tile="Structure answers to 'tell me about a time…' questions.", icon="trophy", color="#FFD43B", group="Interview",
    name="STAR answer builder", h1="STAR method answer builder",
    title="STAR method answer builder for interview questions",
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
    slug="interview-practice", tile="Random questions, a timer, and a private recording to play back.", icon="mic", color="#FF8A70", group="Interview",
    name="Interview practice recorder", h1="Interview practice: questions, timer and recorder",
    title="Free interview practice: questions, timer and recorder",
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
    slug="offer-comparison", tile="Compare base, bonus, equity and benefits across two or three offers.", icon="coins", color="#57D68D", group="Offer",
    name="Job offer comparison", h1="Job offer comparison calculator",
    title="Job offer comparison calculator: base, bonus and equity",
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
    slug="job-email-templates", tile="Follow-up, thank-you, negotiation and resignation emails to copy.", icon="file", color="#FF9F5A", group="Writing",
    name="Job search email templates", h1="Job search email templates",
    title="Job email templates: follow-up, thank-you, resignation",
    desc="Free email templates for every step of a job search: follow-up, interview thank-you, referral request, salary negotiation, offer reply and resignation.",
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

SHARE = '<div id="{id}Share"></div>'
CCY_OPTS = "".join(f"<option>{c}</option>" for c in ["USD","EUR","GBP","INR","CAD","AUD","SGD","AED","ZAR","JPY","BRL"])

# Work-life tools: built to be shared. Listed first on the homepage and the tools hub.
WORK_PAGES = [
# ------------------------------------------------------------------ Secret Santa
dict(
    slug="secret-santa-generator", tile="Draw names for the office. Everyone gets a private link to their match.", icon="gift", color="#FF8AA4", group="Work",
    name="Office Secret Santa", h1="Office Secret Santa generator",
    title="Free Secret Santa generator for the office, no sign-up",
    desc="Draw names for your office Secret Santa. Everyone gets a private link showing only who they're buying for. Set a budget and pairing rules. Free, no sign-up.",
    intro="Add your team's names and draw. Everyone gets their own private link that reveals only who they're buying for, so even the organiser can join in. No sign-up, no email addresses.",
    widget=f'''<div class="tool-ui" id="try">
<div id="ssReveal" hidden></div>
<div id="ssForm" style="display:grid;gap:18px">
<div class="two">
<div style="display:grid;gap:12px">
<label class="f">Event name<input class="inp" id="ssEvent" value="Office Secret Santa"></label>
<div class="two"><label class="f">Budget<input class="inp" id="ssBudget" placeholder="e.g. 500 or $25"></label><label class="f">Gift exchange date<input class="inp" type="date" id="ssDate"></label></div>
<label class="f"><span>Names, one per line</span><textarea id="ssNames" style="min-height:200px" placeholder="Priya&#10;Rahul&#10;Sam&#10;Alex"></textarea></label>
</div>
<div style="display:grid;gap:12px;align-content:start">
<label class="f"><span>Who shouldn't draw whom (optional)</span><textarea id="ssRules" style="min-height:120px" placeholder="Priya, Rahul&#10;(one pair per line: couples, or people who sit together)"></textarea></label>
<p class="note">Each pair works both ways: Priya won't get Rahul, and Rahul won't get Priya.</p>
</div></div>
<div class="actions"><button class="pill o" id="ssDraw" type="button">Draw names</button><button class="pill" id="ssSample" type="button">Try with sample names</button>{LOCK}</div>
<p class="note" id="ssErr" role="alert"></p>
<div id="ssOut" hidden>
<div class="warn dark" style="padding:18px 20px;display:grid;gap:6px"><b style="font-size:19px">Send each person their own link, privately.</b><span style="color:#D6CFE3">Don't open the links yourself, and don't post them all in the team group. Each link shows only that person's match. Your draw is saved in this browser so you can come back to it.</span></div>
<ul class="santa" id="ssList"></ul>
<div class="actions"><button class="pill" id="ssRedraw" type="button">Redraw</button><button class="pill" id="ssCsv" type="button">Copy all links (for you only)</button></div>
</div></div></div>''',
    guide='''<h2 class="x">How it works</h2>
<ol><li>Type everyone's names, one per line. Add a budget and a date if you like.</li>
<li>Add any pairs who shouldn't draw each other, such as couples or two people who share a desk.</li>
<li>Press <b>Draw names</b>. Each person gets a private link. Send it to them on WhatsApp, Slack, Teams or email.</li>
<li>When they open it, they tap to see who they're buying for. Nobody else's match is shown.</li></ol>
<h2 class="x">Is it really secret?</h2>
<p>Each link only contains that one person's match, scrambled so it isn't readable at a glance. Nothing is stored on a server, and there are no accounts. The organiser could open other people's links, so if the organiser is playing too, the honest thing is not to peek. If you need a draw where even the organiser can't find out, ask someone who isn't playing to run it.</p>
<h2 class="x">Office Secret Santa tips</h2>
<ul><li><b>Set a clear budget.</b> A fixed amount keeps it fair for juniors and seniors. Common office budgets are around 500 to 1,000 rupees in India, 20 to 30 dollars in the US and 10 to 20 pounds in the UK.</li>
<li><b>Keep it optional.</b> Not everyone celebrates, and not everyone has spare cash in December.</li>
<li><b>Share a wish-list idea.</b> Ask people to drop one line in the team chat: a hobby, a favourite snack, "no mugs please".</li>
<li><b>Gift ideas that land at work:</b> good coffee or tea, a desk plant, a nice notebook, a book, a snack box, a cable organiser.</li></ul>''',
    related=["long-weekend-planner", "work-wrapped"],
),
# ------------------------------------------------------------------ Long weekend planner
dict(
    slug="long-weekend-planner", libs=["holidays"], tile="Turn your leave into the longest breaks of 2027, around public holidays.", icon="cal", color="#FFD43B", group="Work",
    name="Long weekend planner 2027", h1="Long weekend planner 2027",
    title="Long weekend planner 2027: most days off, fewest leaves",
    desc="Turn your 2027 leave into the most days off, using public holidays for the UK, US, Canada, Australia, New Zealand, Ireland, Singapore, the UAE or India.",
    intro="Tell it how many leave days you have. It finds the dates that bridge public holidays and weekends, so your leave turns into the longest possible breaks in 2027.",
    widget=f'''<div class="tool-ui" id="try">
<div class="two">
<div style="display:grid;gap:12px;align-content:start">
<label class="f">Holiday list<select class="inp" id="lwList"><option value="india">India: central government holidays 2027</option><option value="us">US: federal holidays 2027</option><option value="uk">UK: England and Wales bank holidays 2027</option><option value="none">None: I'll add my own</option></select></label>
<div class="two"><label class="f">Leave days to use<input class="inp" id="lwLeave" type="number" min="1" max="40" value="10" inputmode="numeric"></label>
<label class="f">Weekend<select class="inp" id="lwWeekend"><option value="60">Saturday and Sunday</option><option value="56">Friday and Saturday</option><option value="0">Sunday only</option></select></label></div>
<div class="two"><label class="f">Add a holiday<input class="inp" id="lwAddDate" type="date" min="2027-01-01" max="2027-12-31"></label><label class="f">Name<input class="inp" id="lwAddName" placeholder="e.g. Pongal"></label></div>
<button class="pill" id="lwAdd" type="button" style="justify-self:start">Add holiday</button>
</div>
<div><h3 style="margin:0 0 6px">Your holidays</h3><p class="note" style="margin:0 0 10px">Untick any your company doesn't give. Grey ones fall on a weekend.</p><div class="chiprow" id="lwHols"></div></div>
</div>
<div class="score dark"><div><h2 class="x" id="lwHead"></h2><p id="lwSub"></p></div></div>
<div id="lwBreaks" class="breaks"></div>
<div id="lwShare"></div>
<h3 style="margin:8px 0 0">Your 2027</h3>
<div class="legend"><span><i style="background:var(--mint)"></i>Leave</span><span><i style="background:var(--org)"></i>Holiday</span><span><i style="background:var(--lav)"></i>Weekend</span><span><i class="ob"></i>Part of a break</span></div>
<div class="year" id="lwYear"></div>
{LOCK}
</div>''',
    guide='''<h2 class="x">How the planner picks your dates</h2>
<p>It looks at every stretch of the year where a few leave days would join a public holiday to a weekend. Each stretch is scored by how many days off in a row it gives you. It then picks the set of stretches that gives you the most days off in total, without going over the leave you have.</p>
<p>A Thursday holiday is the classic example. Take the Friday off and you get four days for one leave day. A Tuesday holiday works the same way with the Monday.</p>
<h2 class="x">Where the holiday dates come from</h2>
<ul><li><b>India:</b> the 17 gazetted holidays for central government offices in Delhi and New Delhi, from the Department of Personnel and Training memorandum of 16 July 2026. Private companies and state governments have their own lists, so untick the ones you don't get and add your state's festivals, such as Pongal, Onam or Durga Puja.</li>
<li><b>US:</b> the federal holidays for 2027 on their observed dates, as published by the Office of Personnel Management. Many private employers don't give Columbus Day or Veterans Day.</li>
<li><b>UK:</b> the eight bank holidays for England and Wales in 2027, including the substitute days on 27 and 28 December.</li></ul>
<ul><li><b>Canada:</b> the ten holidays in the Canada Labour Code plus Family Day. Provinces differ, so untick what yours doesn't give.</li>
<li><b>Australia:</b> the national holidays with their observed weekdays, plus the King's Birthday in June (Queensland and Western Australia hold it later).</li>
<li><b>Singapore:</b> the 11 gazetted holidays from the Ministry of Manpower, with Monday 8 February in lieu of Chinese New Year's second day.</li>
<li><b>New Zealand:</b> the 11 national holidays with Mondayised dates, including Matariki on 25 June. Provincial anniversary days aren't included, so add yours.</li><li><b>Ireland:</b> the ten public holidays, including St Brigid's Day on 1 February. Christmas and St Stephen's Day fall on a weekend in 2027, so most employers give 27 and 28 December instead.</li><li><b>UAE:</b> the holidays in Cabinet Resolution 27 of 2024. Eid and other Islamic dates are expected dates and may move by a day after the moon sighting.</li></ul>
<p>Islamic holidays depend on the sighting of the moon and can move by a day. Check your company's final list before you book anything.</p>
<h2 class="x">Tips for getting your leave approved</h2>
<ul><li><b>Ask early.</b> Bridge days are popular. The first person to apply usually gets them.</li>
<li><b>Check the team calendar.</b> Avoid release weeks, quarter ends and audits.</li>
<li><b>Hand over properly.</b> A short note of what's in progress and who covers it makes a yes easier. Our <a href="../job-email-templates/">email templates</a> help with the wording.</li></ul>''',
    related=["work-wrapped", "secret-santa-generator"],
),
# ------------------------------------------------------------------ Work wrapped
dict(
    slug="work-wrapped", tile="Hours worked, days lost to meetings, cups of chai. Your year as a card to post.", icon="spark", color="#CDB6F2", group="Work",
    name="Your 2026 at work", h1="Your 2026 at work, wrapped",
    title="Work wrapped 2026: your year at work in numbers",
    desc="Your year at work in numbers: hours worked, days lost to meetings, commuting, leave and coffee. Get a shareable card in under a minute. Free.",
    intro="Answer eight quick questions about your working year. Get the numbers behind it, from hours in meetings to cups of chai, as a card you can post.",
    widget=f'''<div class="tool-ui" id="try">
<div class="two">
<div style="display:grid;gap:12px;align-content:start">
<label class="f">Your first name (optional, for the card)<input class="inp" id="wwName" maxlength="20" placeholder="e.g. Priya"></label>
<div class="two"><label class="f">Hours on a normal workday<input class="inp" type="number" id="wwHours" min="1" max="18" step="0.5" value="9"></label><label class="f">Workdays a week<select class="inp" id="wwDays"><option value="5">5</option><option value="6">6</option><option value="4">4</option></select></label></div>
<div class="two"><label class="f">Leave days taken in 2026<input class="inp" type="number" id="wwLeave" min="0" max="120" value="12"></label><label class="f">Public holidays you got<input class="inp" type="number" id="wwHol" min="0" max="40" value="10"></label></div>
<label class="f">Hours of meetings in a week<input class="inp" type="number" id="wwMeet" min="0" max="60" step="0.5" value="8"></label>
</div>
<div style="display:grid;gap:12px;align-content:start">
<div class="two"><label class="f">Commute each way (minutes)<input class="inp" type="number" id="wwCommute" min="0" max="240" value="40"></label><label class="f">Office days a week<input class="inp" type="number" id="wwOffice" min="0" max="7" value="3"></label></div>
<label class="f">Cups of tea or coffee on a workday<input class="inp" type="number" id="wwCups" min="0" max="20" value="3"></label>
<div class="two"><label class="f">Yearly salary (optional)<input class="inp" type="number" id="wwPay" min="0" placeholder="Before tax"></label><label class="f">Currency<select class="inp" id="wwCcy">{CCY_OPTS}</select></label></div>
<label class="tick"><input type="checkbox" id="wwShowPay"> Show my pay per hour on the card</label>
</div></div>
<div class="score dark"><div><p id="wwKick" style="margin:0"></p><h2 class="x" id="wwHead" style="font-size:clamp(30px,4vw,44px)"></h2><p id="wwSub"></p></div></div>
<div class="counters" id="wwStats"></div>
<div id="wwShare"></div>
{LOCK}
</div>''',
    guide='''<h2 class="x">How the numbers are worked out</h2>
<ul><li><b>Workdays</b> = the weekdays in 2026 for your working week (261 for a five-day week), minus public holidays and the leave you took.</li>
<li><b>Hours worked</b> = workdays × the hours you work on a normal day.</li>
<li><b>Meetings</b> = your weekly meeting hours × the weeks you actually worked. "Workdays in meetings" divides that by the length of your day.</li>
<li><b>Commute</b> = there and back × office days a week × weeks worked.</li>
<li><b>Pay per hour</b> = yearly salary ÷ hours worked. It's before tax and only shown on your card if you tick the box.</li></ul>
<p>It's an estimate built from your answers, not your timesheet. Round numbers are fine.</p>
<h2 class="x">What to do with your numbers</h2>
<ul><li><b>Too many meetings?</b> Put a price on them with the <a href="../meeting-cost-calculator/">meeting cost calculator</a> and suggest dropping one recurring slot.</li>
<li><b>Long commute?</b> See what it does to your pay with the <a href="../real-hourly-wage-calculator/">real hourly wage calculator</a>.</li>
<li><b>Leave left over?</b> Plan next year's breaks now with the <a href="../long-weekend-planner/">long weekend planner</a>.</li></ul>''',
    related=["meeting-cost-calculator", "real-hourly-wage-calculator"],
),
# ------------------------------------------------------------------ Meeting cost
dict(
    slug="meeting-cost-calculator", tile="What a meeting costs in salary, with a live ticker to run during the call.", icon="users", color="#FF9F5A", group="Work",
    name="Meeting cost calculator", h1="Meeting cost calculator",
    title="Meeting cost calculator: what does this meeting really cost?",
    desc="Work out what a meeting costs from headcount, average salary and length, or run a live cost ticker. See what recurring meetings cost a year too.",
    intro="Enter who's in the room and for how long to see what the meeting costs in salary, and what a weekly or daily one costs over a year. Or start the live ticker when the meeting starts.",
    widget=f'''<div class="tool-ui" id="try">
<div class="two">
<div style="display:grid;gap:12px;align-content:start">
<div class="two"><label class="f">People in the meeting<input class="inp" type="number" id="mcPeople" min="1" max="500" value="8"></label><label class="f">Length (minutes)<input class="inp" type="number" id="mcMins" min="1" max="600" value="60"></label></div>
<div class="two"><label class="f">Average yearly salary<input class="inp" type="number" id="mcPay" min="0"></label><label class="f">Currency<select class="inp" id="mcCcy">{CCY_OPTS}</select></label></div>
<div class="two"><label class="f">How often<select class="inp" id="mcRepeat"><option value="0">Just this once</option><option value="250">Every workday</option><option value="52">Every week</option><option value="26">Every two weeks</option><option value="12">Every month</option></select></label><label class="f">Paid hours a year<input class="inp" type="number" id="mcHours" min="500" max="3500" value="2080"></label></div>
</div>
<div class="dark ticker"><span>Live cost</span><b id="mcLive">0</b><small id="mcClock">00:00</small><div class="actions"><button class="pill o" id="mcStart" type="button">Start the meeting</button><button class="pill" id="mcStop" type="button" hidden>End meeting</button></div></div>
</div>
<div class="score dark"><div><p style="margin:0">This meeting costs</p><h2 class="x" id="mcHead" style="font-size:clamp(34px,5vw,56px)"></h2><p id="mcSub"></p></div></div>
<div class="counters" id="mcStats"></div>
<div id="mcShare"></div>
<p class="note">Salary cost only. Employer costs such as tax, pension and office space usually add another 20 to 40%.</p>
{LOCK}
</div>''',
    guide='''<h2 class="x">How the cost is worked out</h2>
<p><b>Cost</b> = people × (average yearly salary ÷ paid hours a year) × hours in the meeting. Paid hours default to 2,080: 40 hours a week for 52 weeks. For recurring meetings, the yearly cost multiplies that by how often it happens: 250 workdays, 52 weeks, 26 fortnights or 12 months.</p>
<p>Example: 8 people on an average of 1,200,000 a year, in a one-hour meeting, cost about 4,600. As a weekly meeting, that's around 240,000 a year.</p>
<h2 class="x">How to make meetings cheaper</h2>
<ul><li><b>Send an agenda or cancel.</b> No agenda usually means no decision.</li>
<li><b>Invite fewer people.</b> Send notes to the people who only need to know the outcome.</li>
<li><b>Default to 25 or 50 minutes.</b> Calendar apps can do this for you, and people get a break between calls.</li>
<li><b>Replace status meetings with a written update.</b> Our <a href="../job-email-templates/">email templates</a> help.</li>
<li><b>Review recurring meetings every quarter.</b> The weekly one nobody questions is usually the most expensive.</li></ul>''',
    related=["work-wrapped", "real-hourly-wage-calculator"],
),
# ------------------------------------------------------------------ Real hourly wage
dict(
    slug="real-hourly-wage-calculator", tile="What you really earn per hour once the commute and overtime count.", icon="wallet", color="#9FE3B9", group="Work",
    name="Real hourly wage calculator", h1="Real hourly wage calculator",
    title="Real hourly wage calculator: what you really earn per hour",
    desc="Add unpaid overtime, commuting and work costs to your salary to see what you really earn per hour, and how far below your contract rate it is.",
    intro="Your payslip counts the hours in your contract. This counts all the time work takes, including the commute and the evening emails, and takes off what work costs you, to show your real hourly rate.",
    widget=f'''<div class="tool-ui" id="try">
<div class="two">
<div style="display:grid;gap:12px;align-content:start">
<div class="two"><label class="f">Take-home pay a month<input class="inp" type="number" id="rhPay" min="0"></label><label class="f">Currency<select class="inp" id="rhCcy">{CCY_OPTS}</select></label></div>
<div class="two"><label class="f">Contract hours a week<input class="inp" type="number" id="rhContract" min="1" max="80" value="40"></label><label class="f">Hours you really work a week<input class="inp" type="number" id="rhActual" min="1" max="100" value="47"></label></div>
<p class="note" style="margin:0">Include the evening and weekend messages you answer.</p>
</div>
<div style="display:grid;gap:12px;align-content:start">
<div class="two"><label class="f">Commute each way (minutes)<input class="inp" type="number" id="rhCommute" min="0" max="240" value="45"></label><label class="f">Office days a week<input class="inp" type="number" id="rhOffice" min="0" max="7" value="5"></label></div>
<div class="two"><label class="f">Getting ready (minutes a day)<input class="inp" type="number" id="rhReady" min="0" max="180" value="30"></label><label class="f">Work costs a month<input class="inp" type="number" id="rhCosts" min="0"></label></div>
<p class="note" style="margin:0">Work costs: travel, lunches out, work clothes, the extra you spend because you work.</p>
</div></div>
<div class="two">
<div class="score dark" style="grid-template-columns:1fr"><div><p style="margin:0">Your payslip says</p><h2 class="x" id="rhPaper" style="font-size:clamp(30px,4vw,46px)"></h2><p>an hour</p></div></div>
<div class="score dark" style="grid-template-columns:1fr;background:#2a1830"><div><p style="margin:0">You really earn</p><h2 class="x" id="rhReal" style="font-size:clamp(30px,4vw,46px);color:var(--lime)"></h2><p id="rhDrop"></p></div></div>
</div>
<h3 style="margin:0">Where your week goes</h3><div class="balance" id="rhBar" style="height:28px"></div><div class="legend" id="rhLegend"></div>
<label class="tick"><input type="checkbox" id="rhShowPay"> Show the amounts on my card (otherwise it only shows the percentage)</label>
<div id="rhShare"></div>
{LOCK}
</div>''',
    guide='''<h2 class="x">How it's worked out</h2>
<ul><li><b>Payslip rate</b> = monthly take-home ÷ (contract hours a week × 4.33 weeks).</li>
<li><b>Real hours</b> = hours you really work + commuting there and back + getting ready on office days, each a week, × 4.33.</li>
<li><b>Real pay</b> = take-home pay − what work costs you each month.</li>
<li><b>Real rate</b> = real pay ÷ real hours.</li></ul>
<p>The idea comes from the book <i>Your Money or Your Life</i> by Vicki Robin and Joe Dominguez, which asks you to count all the life energy a job takes, not just the hours on paper.</p>
<h2 class="x">Ways to raise your real hourly wage</h2>
<ul><li><b>Negotiate work-from-home days.</b> Each office day you drop saves the commute and the costs.</li>
<li><b>Set an end to your day.</b> Unpaid overtime is a pay cut you give yourself.</li>
<li><b>Ask for a raise with numbers.</b> Our <a href="../job-email-templates/">salary negotiation email</a> helps, and the <a href="../../calculators/salary-hike/">salary hike calculator</a> shows what a raise is worth.</li>
<li><b>Compare offers properly.</b> A higher salary with a longer commute can pay less per real hour. Check with the <a href="../offer-comparison/">offer comparison</a>.</li></ul>''',
    related=["meeting-cost-calculator", "offer-comparison"],
),
]
TOOL_PAGES = WORK_PAGES + TOOL_PAGES

from tool_pages_2 import BATCH2
from tool_pages_3 import COUNTRY_PAGES
from tool_pages_4 import PAGES_4
from tool_pages_5 import PAGES_5
TOOL_PAGES = TOOL_PAGES + BATCH2 + COUNTRY_PAGES + PAGES_4 + PAGES_5
