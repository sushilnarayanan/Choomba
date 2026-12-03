"""Source of truth for MustHire tools. Edit the lists below, then run:
    python3 scripts/build_data.py && python3 scripts/build_site.py
Writes data/tools.json and data/tools.csv, after validating every entry."""
import csv, json, re, sys
from pathlib import Path
DATA = Path(__file__).resolve().parent.parent / "data"
from collections import Counter

STAGES = {
    "find": "Find jobs",
    "profile": "Build your profile",
    "prepare": "Crack the interview",
    "offer": "Get the offer",
}

CATEGORIES = [
    # slug, name, stage, one-liner
    ("job-boards", "General job boards", "find", "Big boards, aggregators and staffing agencies that cover many countries"),
    ("local-job-boards", "Job boards by country", "find", "Local boards and government portals; tap Near you to see yours"),
    ("industry-job-boards", "Job boards by industry", "find", "Specialist boards for tech, healthcare, education, finance, law and more"),
    ("remote-freelance", "Remote and freelance", "find", "Work from anywhere, full-time or by the project"),
    ("freshers-internships", "Students and graduates", "find", "Internships, graduate schemes and campus hiring"),
    ("hackathons-contests", "Hackathons and contests", "find", "Get noticed by building, not applying"),
    ("auto-apply", "AI job search and auto-apply", "find", "Let AI find and apply to roles"),
    ("job-trackers", "Application trackers", "find", "Keep every application organised"),
    ("resume-builders", "Resume builders", "profile", "Build an ATS-friendly resume"),
    ("ats-resume-review", "ATS checkers and resume review", "profile", "Score your resume against a job description"),
    ("resume-examples", "Sample resumes", "profile", "Real examples to copy the structure from"),
    ("linkedin-branding", "LinkedIn and personal branding", "profile", "Get found by recruiters"),
    ("portfolio-builders", "Portfolio builders", "profile", "Show your work, not just a resume"),
    ("portfolio-templates", "Portfolio templates", "profile", "Ready-made portfolio designs"),
    ("ai-mock-interviews", "AI mock interviews", "prepare", "Practice with an AI interviewer"),
    ("human-mock-interviews", "Mock interviews with people", "prepare", "Practice with peers and engineers"),
    ("coding-interview-prep", "Coding and DSA prep", "prepare", "LeetCode-style practice"),
    ("system-design-prep", "System design prep", "prepare", "For SDE-2 and above"),
    ("aptitude-placement-prep", "Aptitude and assessment tests", "prepare", "Numerical, verbal and logical tests used in hiring"),
    ("interview-copilots", "Live interview copilots", "prepare", "Real-time AI help during interviews (use at your own risk)"),
    ("salary-company-research", "Salary and company research", "offer", "Know your worth before you negotiate"),
]

# name, url, category, pricing, region, audience, description, also_in, tags, needs_link_check
# pricing: free | freemium | paid   (coarse - verify before showing prices)
# region: india | global | us | remote
T = [
    # ---------------- JOB BOARDS ----------------
    ("Naukri", "https://www.naukri.com", "job-boards", "freemium", "india", "all", "India's largest job portal; volume across every industry and level.", [], ["mass-hiring"], False),
    ("LinkedIn Jobs", "https://www.linkedin.com/jobs", "job-boards", "freemium", "global", "all", "Jobs plus recruiter visibility and referrals through your network.", ["linkedin-branding"], ["networking"], False),
    ("Indeed India", "https://in.indeed.com", "job-boards", "free", "india", "all", "Job search engine that aggregates listings from many sources.", [], ["aggregator"], False),
    ("Foundit", "https://www.foundit.in", "job-boards", "free", "india", "all", "Formerly Monster India; broad listings across sectors.", [], [], False),
    ("Instahyre", "https://www.instahyre.com", "job-boards", "free", "india", "developers", "Curated tech and startup roles; recruiters reach out to you.", [], ["tech", "startups"], False),
    ("Cutshort", "https://cutshort.io", "job-boards", "free", "india", "developers", "Tech and startup hiring with skill-based matching.", [], ["tech", "startups"], False),
    ("Hirist", "https://www.hirist.tech", "job-boards", "free", "india", "developers", "IT-only job board for experienced engineers.", [], ["tech"], False),
    ("iimjobs", "https://www.iimjobs.com", "job-boards", "freemium", "india", "managers", "Premium management, finance and consulting roles.", [], ["management"], False),
    ("Apna", "https://apna.co", "job-boards", "free", "india", "all", "Fast-apply jobs app, strong for high-volume and entry roles.", [], ["mobile"], False),
    ("Shine", "https://www.shine.com", "job-boards", "free", "india", "all", "General job portal, mostly mid-level non-tech roles.", [], [], False),
    ("HerKey", "https://www.herkey.com", "job-boards", "free", "india", "women", "Jobs and career restart programs for women (formerly JobsForHer).", [], ["women", "career-break"], False),
    ("Peerlist", "https://peerlist.io/jobs", "job-boards", "free", "global", "developers", "Professional profile for builders plus a tech and design job board.", ["portfolio-builders"], ["tech", "design", "profile"], False),
    ("Wellfound", "https://wellfound.com", "job-boards", "free", "global", "all", "Startup jobs with salary and equity shown upfront (formerly AngelList Talent).", [], ["startups", "equity"], False),
    ("Welcome to the Jungle", "https://www.welcometothejungle.com", "job-boards", "free", "global", "all", "Tech jobs with company culture pages; Otta merged into it.", [], ["tech", "europe"], False),
    ("Work at a Startup (YC)", "https://www.workatastartup.com", "job-boards", "free", "global", "developers", "Apply directly to Y Combinator startups.", [], ["startups"], False),
    ("HN Who's Hiring", "https://news.ycombinator.com/submitted?id=whoishiring", "job-boards", "free", "global", "developers", "Monthly Hacker News hiring threads posted by founders and engineers.", [], ["startups"], False),
    ("We Work Remotely", "https://weworkremotely.com", "job-boards", "free", "remote", "all", "One of the largest remote-only job boards.", [], ["remote"], False),
    ("Remote OK", "https://remoteok.com", "job-boards", "free", "remote", "all", "Remote jobs with salary filters.", [], ["remote"], False),
    ("Remotive", "https://remotive.com", "job-boards", "freemium", "remote", "all", "Hand-curated remote jobs in tech.", [], ["remote"], False),
    ("Himalayas", "https://himalayas.app", "job-boards", "free", "remote", "all", "Remote jobs with timezone and salary filters.", [], ["remote"], False),
    ("Arc.dev", "https://arc.dev", "job-boards", "free", "remote", "developers", "Remote developer jobs and freelance gigs, vetted profiles.", [], ["remote", "freelance"], False),
    ("Turing", "https://www.turing.com/jobs", "job-boards", "free", "remote", "developers", "Long-term remote roles with US companies after a vetting test.", [], ["remote"], False),
    ("Upwork", "https://www.upwork.com", "job-boards", "freemium", "global", "freelancers", "Largest freelance marketplace.", [], ["freelance"], False),
    ("Contra", "https://contra.com", "job-boards", "free", "global", "freelancers", "Commission-free freelancing with a built-in portfolio.", ["portfolio-builders"], ["freelance"], False),
    ("Dice", "https://www.dice.com", "job-boards", "free", "us", "developers", "US-focused tech job board.", [], ["tech"], False),

    ("Indeed", "https://www.indeed.com", "job-boards", "free", "global", "all", "The biggest job search engine, with local sites in 60+ countries.", [], ["aggregator"], False),
    ("ZipRecruiter", "https://www.ziprecruiter.com", "job-boards", "free", "us", "all", "US job board that matches your profile to openings.", [], [], False),
    ("Built In", "https://builtin.com/jobs", "job-boards", "free", "us", "developers", "Tech and startup jobs across US cities, with company profiles.", [], ["tech", "startups"], False),
    ("USAJOBS", "https://www.usajobs.gov", "job-boards", "free", "us", "all", "Official site for US federal government jobs.", [], ["government"], False),
    ("Reed", "https://www.reed.co.uk", "job-boards", "free", "uk", "all", "One of the UK's largest job sites.", [], [], False),
    ("Totaljobs", "https://www.totaljobs.com", "job-boards", "free", "uk", "all", "UK job board across industries and levels.", [], [], False),
    ("StepStone", "https://www.stepstone.de", "job-boards", "free", "europe", "all", "Major job board in Germany and other European markets.", [], [], False),
    ("XING", "https://www.xing.com", "job-boards", "free", "europe", "all", "Professional network and job platform for Germany, Austria and Switzerland.", ["linkedin-branding"], ["dach"], False),
    ("EURES", "https://eures.europa.eu", "job-boards", "free", "europe", "all", "The EU's official job mobility portal for working in another EU country.", [], ["government", "relocation"], False),
    ("Job Bank", "https://www.jobbank.gc.ca", "job-boards", "free", "canada", "all", "Government of Canada's national job board.", [], ["government"], False),
    ("SEEK", "https://www.seek.com.au", "job-boards", "free", "australia", "all", "Australia's largest job site, also in New Zealand.", [], [], False),
    ("JobStreet", "https://www.jobstreet.com", "job-boards", "free", "apac", "all", "Leading job site in Southeast Asia (Malaysia, Singapore, Philippines, Indonesia).", [], ["southeast-asia"], False),
    ("Bayt", "https://www.bayt.com", "job-boards", "free", "middle-east", "all", "Large job site for the Gulf and the wider Middle East.", [], ["gulf"], False),
    ("GulfTalent", "https://www.gulftalent.com", "job-boards", "free", "middle-east", "all", "Professional jobs in the UAE, Saudi Arabia and the Gulf.", [], ["gulf"], False),
    ("Naukrigulf", "https://www.naukrigulf.com", "job-boards", "free", "middle-east", "all", "Gulf jobs from the team behind Naukri.", [], ["gulf"], False),
    ("Computrabajo", "https://www.computrabajo.com", "job-boards", "free", "latam", "all", "Widely used job board across Latin America.", [], ["spanish"], False),
    ("FlexJobs", "https://www.flexjobs.com", "job-boards", "paid", "remote", "all", "Hand-screened remote and flexible jobs, paid membership.", [], ["remote", "flexible"], False),
    ("Working Nomads", "https://www.workingnomads.com", "job-boards", "free", "remote", "all", "Curated remote jobs for digital nomads.", [], ["remote"], False),

    # ---------------- FRESHERS & INTERNSHIPS ----------------
    ("Internshala", "https://internshala.com", "freshers-internships", "freemium", "india", "freshers", "Internships and fresher jobs, plus paid training courses.", [], ["internships"], False),
    ("Unstop", "https://unstop.com", "freshers-internships", "free", "india", "freshers", "Competitions, hiring challenges and internships for students.", ["hackathons-contests"], ["campus", "competitions"], False),
    ("Freshersworld", "https://www.freshersworld.com", "freshers-internships", "free", "india", "freshers", "Fresher jobs and off-campus drive listings.", [], ["off-campus"], False),

    ("Handshake", "https://joinhandshake.com", "freshers-internships", "free", "us", "students", "The main campus recruiting network for US college students.", [], ["campus", "internships"], False),
    ("Prospects", "https://www.prospects.ac.uk", "freshers-internships", "free", "uk", "students", "UK graduate jobs, schemes and career advice.", [], ["graduate-schemes"], False),
    ("Bright Network", "https://www.brightnetwork.co.uk", "freshers-internships", "free", "uk", "students", "UK internships and graduate programs with top employers.", [], ["graduate-schemes"], False),

    # ---------------- HACKATHONS & CONTESTS ----------------
    ("Devfolio", "https://devfolio.co", "hackathons-contests", "free", "india", "developers", "India's main hackathon platform (ETHIndia and others).", [], ["hackathons"], False),
    ("Devpost", "https://devpost.com", "hackathons-contests", "free", "global", "developers", "Online and in-person hackathons worldwide.", [], ["hackathons"], False),
    ("Major League Hacking", "https://mlh.io", "hackathons-contests", "free", "global", "students", "Student hackathon league and fellowship programs.", [], ["hackathons", "students"], False),
    ("HackerEarth", "https://www.hackerearth.com", "hackathons-contests", "free", "india", "developers", "Hiring challenges and hackathons run by companies.", [], ["hiring-challenges"], False),
    ("Kaggle", "https://www.kaggle.com", "hackathons-contests", "free", "global", "data", "Data science competitions; a strong profile for ML roles.", [], ["data-science", "ml"], False),

    # ---------------- AUTO-APPLY ----------------
    ("Day by Weekday", "https://www.weekday.works/ai-job-apply", "auto-apply", "free", "india", "all", "Free AI job agent on WhatsApp; applies only to roles you approve.", [], ["whatsapp", "india"], False),
    ("Jobright", "https://jobright.ai", "auto-apply", "freemium", "us", "all", "AI job matching, resume tailoring and insider referral suggestions (US listings).", ["job-trackers"], ["ai-agent"], False),
    ("Simplify", "https://simplify.jobs", "auto-apply", "freemium", "us", "all", "Free autofill extension for ATS forms plus a job tracker.", ["job-trackers"], ["extension", "autofill"], False),
    ("AIApply", "https://aiapply.co", "auto-apply", "freemium", "global", "all", "Auto-apply, cover letters and mock interviews in one suite.", ["ai-mock-interviews"], ["cover-letter"], False),
    ("JobCopilot", "https://jobcopilot.com", "auto-apply", "paid", "global", "all", "Cloud auto-apply to company career pages.", [], [], False),
    ("LoopCV", "https://www.loopcv.pro", "auto-apply", "freemium", "global", "all", "Scheduled search loops that apply or email recruiters.", [], [], False),
    ("LazyApply", "https://lazyapply.com", "auto-apply", "paid", "global", "all", "High-volume auto-apply extension; quantity over quality.", [], ["extension"], False),

    # ---------------- TRACKERS ----------------
    ("Huntr", "https://huntr.co", "job-trackers", "freemium", "global", "all", "Kanban-style job tracker with AI resume tools.", ["resume-builders"], [], False),
    ("Careerflow", "https://www.careerflow.ai", "job-trackers", "freemium", "global", "all", "Job tracker, LinkedIn review and AI resume tools.", ["linkedin-branding"], [], False),

    # ---------------- RESUME BUILDERS ----------------
    ("Rezi", "https://www.rezi.ai", "resume-builders", "freemium", "global", "all", "ATS-first AI resume builder with keyword targeting.", ["ats-resume-review"], ["ai", "cover-letter"], False),
    ("Teal", "https://www.tealhq.com", "resume-builders", "freemium", "global", "all", "Resume builder plus one of the best free job trackers.", ["job-trackers"], ["ai", "tracker"], False),
    ("Kickresume", "https://www.kickresume.com", "resume-builders", "freemium", "global", "all", "Design-friendly templates, AI writer and cover letters.", [], ["ai", "cover-letter"], False),
    ("Enhancv", "https://enhancv.com", "resume-builders", "freemium", "global", "all", "Modern resumes that read well to humans, with ATS checks.", ["ats-resume-review"], ["ai"], False),
    ("Novoresume", "https://novoresume.com", "resume-builders", "freemium", "global", "all", "Clean templates with content guidance.", [], [], False),
    ("Resume.io", "https://resume.io", "resume-builders", "paid", "global", "all", "Simple guided builder, conservative templates.", [], [], False),
    ("Zety", "https://zety.com", "resume-builders", "paid", "global", "all", "Easy step-by-step builder; check billing terms before paying.", [], [], False),
    ("FlowCV", "https://flowcv.com", "resume-builders", "freemium", "global", "all", "Generous free plan with clean templates.", [], ["free-friendly"], False),
    ("Reactive Resume", "https://rxresu.me", "resume-builders", "free", "global", "developers", "Free, open-source, privacy-first resume builder.", [], ["open-source"], False),
    ("Overleaf", "https://www.overleaf.com", "resume-builders", "freemium", "global", "developers", "LaTeX editor; home of the popular tech resume templates.", ["resume-examples"], ["latex"], False),
    ("Canva Resumes", "https://www.canva.com/resumes/", "resume-builders", "freemium", "global", "designers", "Visual resume templates; best for design roles, weaker on ATS.", [], ["design"], True),

    # ---------------- ATS / RESUME REVIEW ----------------
    ("Jobscan", "https://www.jobscan.co", "ats-resume-review", "freemium", "global", "all", "Match rate of your resume against a job description.", ["linkedin-branding"], ["ats"], False),
    ("Resume Worded", "https://resumeworded.com", "ats-resume-review", "freemium", "global", "all", "Instant resume and LinkedIn scoring with line-level feedback.", ["linkedin-branding"], ["ats"], False),
    ("SkillSyncer", "https://skillsyncer.com", "ats-resume-review", "freemium", "global", "all", "Keyword gap scanner between resume and JD.", [], ["ats"], False),
    ("VMock", "https://www.vmock.com", "ats-resume-review", "paid", "global", "students", "AI resume feedback, often free through universities.", [], ["university"], False),

    # ---------------- RESUME EXAMPLES ----------------
    ("Overleaf CV Templates", "https://www.overleaf.com/gallery/tagged/cv", "resume-examples", "free", "global", "developers", "LaTeX CV templates including the widely used Jake's Resume.", [], ["latex"], True),
    ("r/EngineeringResumes Wiki", "https://www.reddit.com/r/EngineeringResumes/wiki/index/", "resume-examples", "free", "global", "developers", "Community-tested resume rules and template for engineers.", [], ["community"], True),
    ("Resume Worded Examples", "https://resumeworded.com/resume-examples", "resume-examples", "free", "global", "all", "Resume samples by role, written by recruiters.", [], [], True),
    ("BeamJobs Resume Examples", "https://www.beamjobs.com/resume-examples", "resume-examples", "free", "global", "all", "Large library of role-specific resume samples.", [], [], True),
    ("Enhancv Resume Examples", "https://enhancv.com/resume-examples/", "resume-examples", "free", "global", "all", "Examples from real resumes that got people hired.", [], [], True),
    ("Kickresume Resume Examples", "https://www.kickresume.com/en/resume-examples/", "resume-examples", "free", "global", "all", "Resume examples from people hired at known companies.", [], [], True),

    # ---------------- LINKEDIN & BRANDING ----------------
    ("Taplio", "https://taplio.com", "linkedin-branding", "paid", "global", "all", "Write, schedule and analyse LinkedIn posts.", [], ["content"], False),
    ("AuthoredUp", "https://authoredup.com", "linkedin-branding", "paid", "global", "all", "LinkedIn post editor with formatting and preview.", [], ["content"], False),
    ("Supergrow", "https://www.supergrow.ai", "linkedin-branding", "paid", "india", "all", "AI LinkedIn content and personal branding tool.", [], ["content"], False),

    # ---------------- PORTFOLIO BUILDERS ----------------
    ("Framer", "https://www.framer.com", "portfolio-builders", "freemium", "global", "designers", "Figma-like site builder; the go-to for designer portfolios.", [], ["no-code"], False),
    ("Webflow", "https://webflow.com", "portfolio-builders", "freemium", "global", "designers", "Pixel-level control with CMS for case studies.", [], ["no-code"], False),
    ("Notion", "https://www.notion.com", "portfolio-builders", "freemium", "global", "all", "Publish a simple portfolio straight from a Notion page.", [], ["no-code"], False),
    ("Super", "https://super.so", "portfolio-builders", "paid", "global", "all", "Turn Notion pages into a fast site with a custom domain.", [], ["notion"], False),
    ("Carrd", "https://carrd.co", "portfolio-builders", "freemium", "global", "all", "Cheap, quick one-page sites.", [], ["one-page"], False),
    ("Behance", "https://www.behance.net", "portfolio-builders", "free", "global", "designers", "Adobe's showcase network for creative work.", [], ["community"], False),
    ("Dribbble", "https://dribbble.com", "portfolio-builders", "freemium", "global", "designers", "Design showcase with a design job board.", ["job-boards"], ["community"], False),
    ("Adobe Portfolio", "https://portfolio.adobe.com", "portfolio-builders", "paid", "global", "designers", "Portfolio sites included with Creative Cloud.", [], [], False),
    ("Cargo", "https://cargo.site", "portfolio-builders", "freemium", "global", "designers", "Artsy, editorial-style portfolio sites.", [], [], False),
    ("UXfolio", "https://www.uxfolio.com", "portfolio-builders", "freemium", "global", "designers", "Portfolio builder built around UX case studies.", [], ["ux"], False),
    ("GitHub Pages", "https://pages.github.com", "portfolio-builders", "free", "global", "developers", "Free hosting for a developer portfolio from a repo.", [], ["hosting"], False),
    ("Vercel", "https://vercel.com", "portfolio-builders", "freemium", "global", "developers", "Deploy a Next.js or Astro portfolio for free.", [], ["hosting"], False),

    # ---------------- PORTFOLIO TEMPLATES ----------------
    ("Framer Templates", "https://www.framer.com/marketplace/templates/", "portfolio-templates", "freemium", "global", "designers", "Free and paid portfolio templates for Framer.", [], [], True),
    ("Webflow Templates", "https://webflow.com/templates", "portfolio-templates", "freemium", "global", "designers", "Portfolio templates for Webflow.", [], [], True),
    ("Vercel Portfolio Templates", "https://vercel.com/templates/portfolio", "portfolio-templates", "free", "global", "developers", "One-click deployable developer portfolio starters.", [], [], True),
    ("Astro Themes", "https://astro.build/themes/", "portfolio-templates", "freemium", "global", "developers", "Astro themes, filter by portfolio.", [], [], True),
    ("Developer Portfolios (GitHub list)", "https://github.com/emmabostian/developer-portfolios", "portfolio-templates", "free", "global", "developers", "Huge curated list of real developer portfolios for inspiration.", [], ["inspiration"], False),
    ("HTML5 UP", "https://html5up.net", "portfolio-templates", "free", "global", "developers", "Free responsive HTML templates.", [], [], False),

    # ---------------- AI MOCK INTERVIEWS ----------------
    ("Yoodli", "https://yoodli.ai", "ai-mock-interviews", "freemium", "global", "all", "AI speaking coach for interview answers and delivery.", [], ["communication"], False),
    ("Huru", "https://huru.ai", "ai-mock-interviews", "paid", "global", "all", "Mobile-first video mock interviews with instant feedback.", [], ["mobile", "video"], False),
    ("Big Interview", "https://www.biginterview.com", "ai-mock-interviews", "paid", "global", "all", "Structured interview course plus AI practice; often via universities.", [], ["course"], False),
    ("Ophy AI", "https://ophyai.com", "ai-mock-interviews", "freemium", "global", "all", "Voice practice with follow-up questions and per-answer feedback.", [], ["voice"], False),
    ("Interviews by AI", "https://interviewsby.ai", "ai-mock-interviews", "freemium", "global", "all", "Role-specific questions with AI feedback on your answers.", [], [], True),

    # ---------------- HUMAN MOCK INTERVIEWS ----------------
    ("Exponent Practice (Pramp)", "https://www.pramp.com", "human-mock-interviews", "free", "global", "developers", "Free peer-to-peer mock interviews; Pramp is now part of Exponent.", [], ["peer", "free"], False),
    ("Exponent", "https://www.tryexponent.com", "human-mock-interviews", "paid", "global", "all", "Courses and coaching for SWE, PM and data interviews.", ["system-design-prep"], ["pm", "coaching"], False),
    ("interviewing.io", "https://interviewing.io", "human-mock-interviews", "paid", "global", "developers", "Anonymous mocks with engineers from top companies.", [], ["faang"], False),
    ("Preplaced", "https://www.preplaced.in", "human-mock-interviews", "paid", "india", "all", "1:1 mentorship and mock interviews with Indian industry mentors.", [], ["mentorship"], True),
    ("Topmate", "https://topmate.io", "human-mock-interviews", "paid", "india", "all", "Book paid calls with experts for mocks and resume reviews.", ["ats-resume-review"], ["mentorship"], False),
    ("ADPList", "https://adplist.org", "human-mock-interviews", "free", "global", "designers", "Free mentorship sessions, strong for design and product.", [], ["mentorship", "free"], False),

    # ---------------- CODING / DSA ----------------
    ("LeetCode", "https://leetcode.com", "coding-interview-prep", "freemium", "global", "developers", "The standard for coding interview problems and contests.", [], ["dsa"], False),
    ("NeetCode", "https://neetcode.io", "coding-interview-prep", "freemium", "global", "developers", "Curated problem roadmap with video explanations.", [], ["dsa", "roadmap"], False),
    ("take U forward (Striver)", "https://takeuforward.org", "coding-interview-prep", "freemium", "india", "developers", "Striver's A2Z DSA sheet, hugely popular with Indian students.", [], ["dsa", "roadmap"], False),
    ("GeeksforGeeks", "https://www.geeksforgeeks.org", "coding-interview-prep", "freemium", "india", "developers", "Articles, problems and company-wise interview experiences.", ["aptitude-placement-prep"], ["dsa"], False),
    ("InterviewBit", "https://www.interviewbit.com", "coding-interview-prep", "free", "india", "developers", "Structured interview problem tracks.", [], ["dsa"], False),
    ("HackerRank", "https://www.hackerrank.com", "coding-interview-prep", "free", "global", "developers", "Practice tracks; many companies use it for online assessments.", [], ["oa"], False),
    ("Code360 by Coding Ninjas", "https://www.naukri.com/code360", "coding-interview-prep", "freemium", "india", "developers", "Problems, guided paths and interview experiences.", [], ["dsa"], True),
    ("CodeChef", "https://www.codechef.com", "coding-interview-prep", "free", "india", "developers", "Competitive programming contests.", [], ["cp"], False),
    ("Codeforces", "https://codeforces.com", "coding-interview-prep", "free", "global", "developers", "Competitive programming contests and rating.", [], ["cp"], False),
    ("Tech Interview Handbook", "https://www.techinterviewhandbook.org", "coding-interview-prep", "free", "global", "developers", "Free end-to-end guide to tech interviews (Blind 75 author).", [], ["guide", "free"], False),
    ("AlgoExpert", "https://www.algoexpert.io", "coding-interview-prep", "paid", "global", "developers", "Curated problems with video walkthroughs.", [], ["dsa"], False),
    ("Educative", "https://www.educative.io", "coding-interview-prep", "paid", "global", "developers", "Text-based courses incl. the Grokking interview series.", ["system-design-prep"], ["course"], False),

    # ---------------- SYSTEM DESIGN ----------------
    ("ByteByteGo", "https://bytebytego.com", "system-design-prep", "paid", "global", "developers", "Visual system design course and newsletter.", [], [], False),
    ("Hello Interview", "https://www.hellointerview.com", "system-design-prep", "freemium", "global", "developers", "System design guides and mocks with FAANG interviewers.", ["human-mock-interviews"], [], False),
    ("Design Gurus", "https://www.designgurus.io", "system-design-prep", "paid", "global", "developers", "Grokking system design and coding pattern courses.", [], ["course"], False),
    ("System Design Primer", "https://github.com/donnemartin/system-design-primer", "system-design-prep", "free", "global", "developers", "Free, massive open-source system design study guide.", [], ["free", "open-source"], False),

    # ---------------- APTITUDE / PLACEMENT ----------------
    ("IndiaBix", "https://www.indiabix.com", "aptitude-placement-prep", "free", "india", "freshers", "Free aptitude, reasoning and verbal practice questions.", [], ["aptitude"], False),
    ("PrepInsta", "https://prepinsta.com", "aptitude-placement-prep", "freemium", "india", "freshers", "Company-wise placement papers (TCS, Infosys, Wipro, etc.).", [], ["mass-recruiters"], False),
    ("FACE Prep", "https://www.faceprep.in", "aptitude-placement-prep", "freemium", "india", "freshers", "Placement training and company test patterns.", [], ["aptitude"], False),
    ("PlacementPreparation.io", "https://www.placementpreparation.io", "aptitude-placement-prep", "free", "india", "freshers", "Free placement prep questions and guides.", [], ["aptitude"], False),

    ("AssessmentDay", "https://www.assessmentday.co.uk", "aptitude-placement-prep", "freemium", "global", "all", "Practice numerical, verbal and logical tests used by employers.", [], ["psychometric"], False),
    ("JobTestPrep", "https://www.jobtestprep.com", "aptitude-placement-prep", "paid", "global", "all", "Practice packs for specific employers' hiring tests.", [], ["psychometric"], False),

    # ---------------- LIVE INTERVIEW COPILOTS (flagged) ----------------
    ("Final Round AI", "https://www.finalroundai.com", "interview-copilots", "paid", "global", "all", "Real-time interview copilot plus mock interviews and resume tools.", ["ai-mock-interviews"], ["copilot"], False),
    ("LockedIn AI", "https://www.lockedinai.com", "interview-copilots", "paid", "global", "all", "Real-time answer suggestions and coding help in live calls.", [], ["copilot"], True),
    ("Verve AI", "https://www.vervecopilot.com", "interview-copilots", "freemium", "global", "all", "Interview copilot with a free plan and mock interviews.", [], ["copilot"], True),
    ("Interview Coder", "https://www.interviewcoder.co", "interview-copilots", "paid", "global", "developers", "Screenshot-and-solve helper for coding rounds.", [], ["copilot", "coding"], True),
    ("Cluely", "https://cluely.com", "interview-copilots", "freemium", "global", "all", "Invisible AI overlay; now marketed for meetings and sales calls.", [], ["copilot"], False),
    ("Parakeet AI", "https://www.parakeet-ai.com", "interview-copilots", "paid", "global", "all", "Transcription-first live interview assistant.", [], ["copilot"], True),

    # ---------------- SALARY & COMPANY RESEARCH ----------------
    ("AmbitionBox", "https://www.ambitionbox.com", "salary-company-research", "free", "india", "all", "India's biggest source of company reviews, salaries and interview questions.", [], ["reviews", "salary"], False),
    ("Glassdoor", "https://www.glassdoor.com", "salary-company-research", "free", "global", "all", "Company reviews, salaries and interview reports.", ["job-boards"], ["reviews", "salary"], False),
    ("Levels.fyi", "https://www.levels.fyi", "salary-company-research", "free", "global", "developers", "Verified tech compensation by level, including India.", [], ["salary", "tech"], False),
    ("Blind", "https://www.teamblind.com", "salary-company-research", "free", "global", "all", "Anonymous verified-employee forums; real offer discussions.", [], ["community"], False),
    ("6figr", "https://6figr.com", "salary-company-research", "free", "india", "all", "Salary benchmarks for Indian tech professionals.", [], ["salary"], False),
    ("Payscale", "https://www.payscale.com", "salary-company-research", "freemium", "global", "all", "Salary data by role, skill and city.", [], ["salary"], False),
    ("kununu", "https://www.kununu.com", "salary-company-research", "free", "europe", "all", "Employer reviews and salaries for Germany, Austria and Switzerland.", [], ["reviews", "dach"], False),
    ("Crunchbase", "https://www.crunchbase.com", "salary-company-research", "freemium", "global", "all", "Check a startup's funding and investors before you join.", [], ["startups"], False),
    ("Tracxn", "https://tracxn.com", "salary-company-research", "freemium", "india", "all", "Indian startup funding and company data.", [], ["startups"], False),
]


# ---------------- Added from the job-board list (Dec 2026) ----------------
# name, url, category, pricing, region, audience, description, also_in, tags, needs_link_check
T += [
    # general / multi-country
    ("Jooble", "https://jooble.org", "job-boards", "free", "global", "all", "Job search engine that collects listings from thousands of sites in 60+ countries.", [], ["aggregator"], False),
    ("Adzuna", "https://www.adzuna.com", "job-boards", "free", "global", "all", "Job search across many countries with salary insights for each role.", ["salary-company-research"], ["aggregator", "salary"], False),
    ("Talent.com", "https://www.talent.com", "job-boards", "free", "global", "all", "Global job aggregator (formerly Neuvoo) with salary and tax tools.", [], ["aggregator"], False),
    ("Jora", "https://www.jora.com", "job-boards", "free", "global", "all", "Simple job search engine from SEEK, running in many countries.", [], ["aggregator"], False),
    ("SimplyHired", "https://www.simplyhired.com", "job-boards", "free", "us", "all", "US job aggregator with salary estimates.", [], ["aggregator"], False),
    ("Snagajob", "https://www.snagajob.com", "job-boards", "free", "us", "all", "Hourly and shift work in the US: retail, food service, warehouse.", [], ["hourly"], False),
    ("Robert Half", "https://www.roberthalf.com/us/en/jobs", "job-boards", "free", "global", "all", "Staffing agency for finance, tech, admin and legal roles, contract and permanent.", [], ["staffing"], False),
    ("Randstad", "https://www.randstad.com/jobs/", "job-boards", "free", "global", "all", "One of the largest staffing agencies; temporary and permanent roles worldwide.", [], ["staffing"], False),
    ("Adecco", "https://www.adecco.com", "job-boards", "free", "global", "all", "Global staffing agency for temporary and permanent work.", [], ["staffing"], False),

    # by country: US
    ("Ladders", "https://www.theladders.com", "local-job-boards", "freemium", "us", "managers", "US roles paying $100K and up.", [], ["senior"], False),
    ("The Muse", "https://www.themuse.com/jobs", "local-job-boards", "free", "us", "all", "US jobs with in-depth company culture profiles.", [], ["culture"], False),
    ("GovernmentJobs.com", "https://www.governmentjobs.com", "local-job-boards", "free", "us", "all", "US state, county and city government jobs.", [], ["government"], False),
    # UK
    ("CV-Library", "https://www.cv-library.co.uk", "local-job-boards", "free", "uk", "all", "Large independent UK job board.", [], [], False),
    ("Guardian Jobs", "https://jobs.theguardian.com", "local-job-boards", "free", "uk", "all", "UK jobs in media, charities, education and the public sector.", [], ["public-sector"], False),
    ("Civil Service Jobs", "https://www.civilservicejobs.service.gov.uk", "local-job-boards", "free", "uk", "all", "Official site for UK civil service roles.", [], ["government"], False),
    # Canada
    ("Eluta", "https://www.eluta.ca", "local-job-boards", "free", "canada", "all", "Jobs pulled straight from Canadian employers' own career pages.", [], [], False),
    ("Jobboom", "https://www.jobboom.com", "local-job-boards", "free", "canada", "all", "French-language job board focused on Quebec.", [], ["french"], True),
    ("Jobs.ca", "https://www.jobs.ca", "local-job-boards", "free", "canada", "all", "General Canadian job board.", [], [], True),
    ("CharityVillage", "https://charityvillage.com", "local-job-boards", "free", "canada", "all", "Jobs at Canadian nonprofits and charities.", [], ["nonprofit"], False),
    # Australia
    ("Workforce Australia", "https://www.workforceaustralia.gov.au", "local-job-boards", "free", "australia", "all", "Australian government employment service and job search.", [], ["government"], False),
    ("CareerOne", "https://www.careerone.com.au", "local-job-boards", "free", "australia", "all", "General Australian job board.", [], [], True),
    ("EthicalJobs", "https://www.ethicaljobs.com.au", "local-job-boards", "freemium", "australia", "all", "Jobs at purpose-led organisations in Australia.", [], ["nonprofit"], False),
    # India
    ("TimesJobs", "https://www.timesjobs.com", "local-job-boards", "free", "india", "all", "General Indian job portal from the Times Group.", [], [], False),
    # Germany
    ("Bundesagentur für Arbeit Jobsuche", "https://www.arbeitsagentur.de/jobsuche/", "local-job-boards", "free", "europe", "all", "Germany's Federal Employment Agency job search, the largest in the country.", [], ["government"], False),
    ("stellenanzeigen.de", "https://www.stellenanzeigen.de", "local-job-boards", "free", "europe", "all", "General German job board.", [], [], False),
    ("Jobware", "https://www.jobware.de", "local-job-boards", "free", "europe", "all", "German board for professional and specialist roles.", [], [], False),
    # France
    ("France Travail", "https://www.francetravail.fr", "local-job-boards", "free", "europe", "all", "France's public employment service (formerly Pôle emploi).", [], ["government", "french"], False),
    ("Apec", "https://www.apec.fr", "local-job-boards", "free", "europe", "managers", "French jobs and career help for managers and executives.", [], ["french"], False),
    ("HelloWork", "https://www.hellowork.com", "local-job-boards", "free", "europe", "all", "One of France's main general job boards.", [], ["french"], False),
    ("Cadremploi", "https://www.cadremploi.fr", "local-job-boards", "free", "europe", "managers", "French management and executive roles.", [], ["french"], False),
    # Singapore
    ("MyCareersFuture", "https://www.mycareersfuture.gov.sg", "local-job-boards", "free", "apac", "all", "Singapore's national job portal, run by the government.", [], ["government"], False),
    ("FastJobs", "https://www.fastjobs.sg", "local-job-boards", "free", "apac", "all", "Quick-apply local and non-executive jobs in Singapore.", [], ["hourly"], False),
    ("Careers@Gov", "https://www.careers.gov.sg", "local-job-boards", "free", "apac", "all", "Singapore public service jobs.", [], ["government"], False),
    # UAE / Gulf
    ("Dubizzle Jobs", "https://dubizzle.com/jobs/", "local-job-boards", "free", "middle-east", "all", "Local job listings in the UAE on the classifieds site.", [], [], True),
    ("Laimoon", "https://www.laimoon.com", "local-job-boards", "free", "middle-east", "all", "Gulf jobs plus training courses.", [], [], True),
    # South Africa
    ("PNet", "https://www.pnet.co.za", "local-job-boards", "free", "africa", "all", "One of South Africa's largest job boards.", [], [], False),
    ("CareerJunction", "https://www.careerjunction.co.za", "local-job-boards", "free", "africa", "all", "South African professional roles.", [], [], False),
    ("Careers24", "https://www.careers24.com", "local-job-boards", "free", "africa", "all", "General South African job board.", [], [], False),
    ("Job Mail", "https://www.jobmail.co.za", "local-job-boards", "free", "africa", "all", "South African general and local listings.", [], [], True),
    ("OfferZen", "https://www.offerzen.com", "local-job-boards", "free", "africa", "developers", "Developer job marketplace where companies apply to you; strong in South Africa.", [], ["tech"], False),

    # students
    ("College Recruiter", "https://www.collegerecruiter.com", "freshers-internships", "free", "us", "students", "Internships and entry-level jobs for US students and recent grads.", [], ["entry-level"], False),
    ("GradConnection", "https://au.gradconnection.com", "freshers-internships", "free", "australia", "students", "Graduate programs and internships in Australia.", [], ["graduate-schemes"], False),

    # by industry: tech
    ("TechFetch", "https://www.techfetch.com", "industry-job-boards", "free", "us", "developers", "US tech jobs and IT contracts.", [], ["contract"], True),
    # healthcare
    ("Health eCareers", "https://www.healthecareers.com", "industry-job-boards", "free", "us", "all", "Jobs for US healthcare professionals.", [], [], False),
    ("PracticeLink", "https://www.practicelink.com", "industry-job-boards", "free", "us", "all", "Physician and advanced practice jobs in the US.", [], [], False),
    ("Nurse.com Jobs", "https://www.nurse.com/jobs/", "industry-job-boards", "free", "us", "all", "Nursing jobs across the US.", [], [], False),
    ("BMJ Careers", "https://www.bmj.com/careers", "industry-job-boards", "free", "uk", "all", "Medical and healthcare roles from the BMJ, UK and international.", [], [], False),
    ("MedJobsCafe", "https://www.medjobscafe.com", "industry-job-boards", "free", "us", "all", "US medical jobs.", [], [], True),
    # education
    ("HigherEdJobs", "https://www.higheredjobs.com", "industry-job-boards", "free", "us", "all", "College and university jobs, faculty and staff.", [], [], False),
    ("Chronicle Jobs", "https://jobs.chronicle.com", "industry-job-boards", "free", "us", "all", "Higher-education jobs from The Chronicle of Higher Education.", [], [], False),
    ("Tes Jobs", "https://www.tes.com/jobs/", "industry-job-boards", "free", "global", "all", "Teaching jobs in the UK and international schools.", [], [], False),
    ("SchoolSpring", "https://www.schoolspring.com", "industry-job-boards", "free", "us", "all", "K-12 school jobs in the US.", [], [], True),
    ("EURAXESS Jobs", "https://euraxess.ec.europa.eu/jobs", "industry-job-boards", "free", "europe", "all", "Research positions and fellowships across Europe, from the EU.", [], ["academia"], False),
    # nonprofit / impact
    ("Idealist", "https://www.idealist.org", "industry-job-boards", "free", "global", "all", "Nonprofit and social-impact jobs, internships and volunteering.", [], [], False),
    ("Devex Jobs", "https://www.devex.com/jobs", "industry-job-boards", "freemium", "global", "all", "International development jobs at NGOs, donors and contractors.", [], [], False),
    ("ReliefWeb Jobs", "https://reliefweb.int/jobs", "industry-job-boards", "free", "global", "all", "Humanitarian and aid jobs, run by UN OCHA.", [], [], False),
    ("CharityJob", "https://www.charityjob.co.uk", "industry-job-boards", "free", "uk", "all", "The UK's largest charity-sector job board.", [], [], False),
    ("Work for Good", "https://www.workforgood.org", "industry-job-boards", "free", "us", "all", "US nonprofit jobs.", [], [], True),
    # finance / accounting
    ("eFinancialCareers", "https://www.efinancialcareers.com", "industry-job-boards", "free", "global", "all", "Jobs in banking, finance and fintech worldwide.", [], [], False),
    ("FinancialJobsWeb", "https://www.financialjobsweb.com", "industry-job-boards", "free", "us", "all", "US finance and accounting roles.", [], [], True),
    ("Accountingfly", "https://www.accountingfly.com", "industry-job-boards", "free", "us", "all", "Accounting jobs at US firms, many remote.", [], [], True),
    ("ICAEW Jobs", "https://jobs.icaew.com", "industry-job-boards", "free", "uk", "all", "Accounting and finance jobs from the ICAEW.", [], [], False),
    ("AICPA & CIMA Career Hub", "https://careerhub.aicpa-cima.com", "industry-job-boards", "free", "global", "all", "Accounting and finance careers from AICPA and CIMA.", [], [], True),
    # legal
    ("Lawjobs", "https://www.lawjobs.com", "industry-job-boards", "free", "us", "all", "US legal jobs for attorneys, paralegals and staff.", [], [], True),
    ("GoInHouse", "https://www.goinhouse.com", "industry-job-boards", "freemium", "us", "all", "In-house counsel jobs in the US.", [], [], True),
    ("LegalJobs.com", "https://www.legaljobs.com", "industry-job-boards", "free", "us", "all", "US legal-sector jobs.", [], [], True),
    ("TotallyLegal", "https://www.totallylegal.com", "industry-job-boards", "free", "uk", "all", "UK legal jobs for lawyers and support staff.", [], [], False),
    ("The Lawyer Jobs", "https://www.thelawyer.com/jobs/", "industry-job-boards", "free", "uk", "all", "UK legal-sector roles from The Lawyer.", [], [], True),
    # creative / design
    ("Behance JobList", "https://www.behance.net/joblist", "industry-job-boards", "free", "global", "designers", "Creative and design jobs on Adobe's Behance.", [], [], False),
    ("Dribbble Jobs", "https://dribbble.com/jobs", "industry-job-boards", "free", "global", "designers", "Product, UI and brand design jobs.", [], [], False),
    ("AIGA Design Jobs", "https://www.aiga.org/job-board", "industry-job-boards", "free", "us", "designers", "Design jobs from AIGA, the US professional design association.", [], [], True),
    ("The Dots", "https://the-dots.com/jobs", "industry-job-boards", "free", "uk", "designers", "Jobs and freelance work in the UK creative industries.", [], [], False),
    # hospitality
    ("Hcareers", "https://www.hcareers.com", "industry-job-boards", "free", "us", "all", "Hotel, restaurant and hospitality jobs.", [], [], False),
    ("Hosco", "https://www.hosco.com", "industry-job-boards", "free", "global", "all", "Hospitality and tourism jobs worldwide.", [], [], False),
    ("Caterer.com", "https://www.caterer.com", "industry-job-boards", "free", "uk", "all", "UK hospitality and catering jobs.", [], [], False),
    ("Leisurejobs", "https://www.leisurejobs.com", "industry-job-boards", "free", "uk", "all", "UK leisure, fitness and hospitality jobs.", [], [], True),
    ("All Cruise Jobs", "https://www.allcruisejobs.com", "industry-job-boards", "free", "global", "all", "Jobs on cruise ships, onboard and ashore.", [], [], True),
    # energy / engineering
    ("Rigzone", "https://www.rigzone.com/jobs/", "industry-job-boards", "free", "global", "all", "Oil and gas jobs worldwide.", [], [], False),
    ("Energy Jobline", "https://www.energyjobline.com", "industry-job-boards", "free", "global", "all", "Jobs across oil, gas, renewables and power.", [], [], False),
    ("Oil and Gas Job Search", "https://www.oilandgasjobsearch.com", "industry-job-boards", "free", "global", "all", "Oil and gas industry jobs.", [], [], True),
    ("Renewable Energy Jobs", "https://www.renewableenergyjobs.com", "industry-job-boards", "free", "global", "all", "Clean and renewable energy jobs.", [], [], True),
    ("EngineerJobs", "https://www.engineerjobs.com", "industry-job-boards", "free", "us", "all", "US engineering jobs across disciplines.", [], [], True),

    # remote & freelance
    ("Freelancer", "https://www.freelancer.com", "remote-freelance", "freemium", "global", "freelancers", "Bid on freelance and contract projects.", [], ["freelance"], False),
]

# Move earlier tools into the new job-board categories
REMAP = {
    # by country
    "Naukri": "local-job-boards", "Indeed India": "local-job-boards", "Foundit": "local-job-boards", "Instahyre": "local-job-boards",
    "Cutshort": "local-job-boards", "Hirist": "local-job-boards", "iimjobs": "local-job-boards", "Apna": "local-job-boards",
    "Shine": "local-job-boards", "HerKey": "local-job-boards", "ZipRecruiter": "local-job-boards", "USAJOBS": "local-job-boards",
    "Reed": "local-job-boards", "Totaljobs": "local-job-boards", "StepStone": "local-job-boards", "XING": "local-job-boards",
    "EURES": "local-job-boards", "Job Bank": "local-job-boards", "SEEK": "local-job-boards", "JobStreet": "local-job-boards",
    "Bayt": "local-job-boards", "GulfTalent": "local-job-boards", "Naukrigulf": "local-job-boards", "Computrabajo": "local-job-boards",
    # by industry
    "Dice": "industry-job-boards", "Built In": "industry-job-boards", "Wellfound": "industry-job-boards", "Welcome to the Jungle": "industry-job-boards",
    "Work at a Startup (YC)": "industry-job-boards", "HN Who's Hiring": "industry-job-boards", "Peerlist": "industry-job-boards",
    # remote & freelance
    "We Work Remotely": "remote-freelance", "Remote OK": "remote-freelance", "Remotive": "remote-freelance", "Himalayas": "remote-freelance",
    "Arc.dev": "remote-freelance", "Turing": "remote-freelance", "Upwork": "remote-freelance", "Contra": "remote-freelance",
    "FlexJobs": "remote-freelance", "Working Nomads": "remote-freelance",
}

# Country (shown instead of the broad region) and industry, for filtering and grouping
COUNTRY = {
    "StepStone": "Germany", "XING": "Germany, Austria, Switzerland", "kununu": "Germany, Austria, Switzerland", "EURES": "EU",
    "Bundesagentur für Arbeit Jobsuche": "Germany", "stellenanzeigen.de": "Germany", "Jobware": "Germany",
    "France Travail": "France", "Apec": "France", "HelloWork": "France", "Cadremploi": "France",
    "JobStreet": "Southeast Asia", "MyCareersFuture": "Singapore", "FastJobs": "Singapore", "Careers@Gov": "Singapore",
    "Bayt": "Gulf", "GulfTalent": "Gulf", "Naukrigulf": "Gulf", "Dubizzle Jobs": "UAE", "Laimoon": "UAE and Gulf",
    "PNet": "South Africa", "CareerJunction": "South Africa", "Careers24": "South Africa", "Job Mail": "South Africa", "OfferZen": "South Africa",
    "SEEK": "Australia and NZ", "Welcome to the Jungle": "Europe and US", "EURAXESS Jobs": "Europe",
}
INDUSTRY = {
    "tech": ["Dice", "Built In", "TechFetch", "OfferZen", "Instahyre", "Cutshort", "Hirist", "Peerlist", "Arc.dev", "Turing"],
    "startups": ["Wellfound", "Welcome to the Jungle", "Work at a Startup (YC)", "HN Who's Hiring"],
    "healthcare": ["Health eCareers", "PracticeLink", "Nurse.com Jobs", "BMJ Careers", "MedJobsCafe"],
    "education": ["HigherEdJobs", "Chronicle Jobs", "Tes Jobs", "SchoolSpring"],
    "research": ["EURAXESS Jobs"],
    "nonprofit": ["Idealist", "Devex Jobs", "ReliefWeb Jobs", "CharityJob", "Work for Good", "CharityVillage", "EthicalJobs"],
    "finance": ["eFinancialCareers", "FinancialJobsWeb", "Accountingfly", "ICAEW Jobs", "AICPA & CIMA Career Hub"],
    "legal": ["Lawjobs", "GoInHouse", "LegalJobs.com", "TotallyLegal", "The Lawyer Jobs"],
    "creative": ["Behance JobList", "Dribbble Jobs", "AIGA Design Jobs", "The Dots"],
    "hospitality": ["Hcareers", "Hosco", "Caterer.com", "Leisurejobs", "All Cruise Jobs"],
    "energy": ["Rigzone", "Energy Jobline", "Oil and Gas Job Search", "Renewable Energy Jobs"],
    "engineering": ["EngineerJobs"],
    "government": ["USAJOBS", "GovernmentJobs.com", "Civil Service Jobs", "Workforce Australia", "Job Bank", "Bundesagentur für Arbeit Jobsuche",
                   "France Travail", "MyCareersFuture", "Careers@Gov"],
    "management": ["iimjobs", "Ladders", "Apec", "Cadremploi"],
    "hourly": ["Snagajob", "FastJobs", "Apna"],
}
IND_OF = {n: k for k, names in INDUSTRY.items() for n in names}

# Utilities you build yourself (traffic magnets)
UTILITIES = [
    # slug, name, what it does, build, cost, priority, notes
    ("ctc-to-in-hand", "Take-home pay calculator", "Turns your annual salary into monthly take-home pay after tax, country by country.", "client-side", "zero", "P1", "Start with the countries your traffic comes from (e.g. US, UK, India). Tax rules change yearly; verify each country before launch."),
    ("ats-score-checker", "ATS score checker", "Upload your resume and paste a job description to get a match score and the keywords you're missing.", "client-side (pdf.js + keyword match); optional LLM for rewrite tips", "zero / LLM per use", "P1", "Do the scoring client-side so it's free to run; gate LLM suggestions behind email capture."),
    ("ai-slop-checker", "AI slop checker", "Flags AI-sounding phrases, buzzwords and filler in resumes, cover letters and LinkedIn posts.", "client-side heuristics (phrase list + scoring); optional LLM", "zero", "P2", "Differentiator. Recruiters now discard obvious AI text, which makes it a good hook for Reddit/LinkedIn."),
    ("salary-hike", "Salary hike calculator", "Current CTC and new offer to hike percentage.", "client-side", "zero", "P2", "Tiny to build; pairs with CTC page for internal links."),
    ("notice-period", "Last working day calculator", "Resignation date and notice days to your last working day.", "client-side", "zero", "P2", "Notice periods matter most in the UK, Europe and India."),
    ("offer-comparison", "Offer comparison calculator", "Compare two or three offers side by side: base, bonus, equity and sign-on.", "client-side", "zero", "P3", "Reuses CTC engine."),
    ("referral-message", "Referral message generator", "Writes a short LinkedIn referral request from the role and your background.", "LLM", "per use", "P3", "Week 2. Rate-limit it."),
]

from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode

def add_utm(url, campaign):
    """Merge UTM params into url, preserving any existing query (e.g. HN ?id=)."""
    p = urlsplit(url)
    q = [(k, v) for k, v in parse_qsl(p.query, keep_blank_values=True) if not k.startswith("utm_")]
    q += [("utm_source", "musthire.pro"), ("utm_medium", "directory"), ("utm_campaign", campaign)]
    return urlunsplit((p.scheme, p.netloc, p.path, urlencode(q), p.fragment))

REGIONS = ["global", "remote", "us", "uk", "europe", "canada", "australia", "apac", "middle-east", "latam", "africa", "india"]

def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

def main():
    cat_slugs = {c[0] for c in CATEGORIES}
    cat_stage = {c[0]: c[2] for c in CATEGORIES}
    errors = []
    tools = []
    for row in T:
        name, url, cat, pricing, region, aud, desc, also, tags, check = row
        cat = REMAP.get(name, cat)
        also = [a for a in also if a != cat]
        slug = slugify(name)
        if cat not in cat_slugs: errors.append(f"{name}: bad category {cat}")
        for a in also:
            if a not in cat_slugs: errors.append(f"{name}: bad also_in {a}")
            if a == cat: errors.append(f"{name}: also_in duplicates primary")
        if pricing not in {"free", "freemium", "paid"}: errors.append(f"{name}: bad pricing")
        if region not in REGIONS: errors.append(f"{name}: bad region")
        if not re.match(r"^https://[^\s]+$", url): errors.append(f"{name}: bad url {url}")
        tools.append({
            "slug": slug, "name": name, "url": url, "link": add_utm(url, cat),
            "category": cat, "stage": cat_stage.get(cat), "also_in": also,
            "pricing": pricing, "region": region, "audience": aud,
            "description": desc, "tags": tags,
            "featured": False, "sponsored": False, "affiliate_url": "",
            "needs_link_check": check,
            "country": COUNTRY.get(name, ""), "industry": IND_OF.get(name, ""),
            "warning": "Using live AI help in real interviews can get you disqualified or blacklisted if detected." if cat == "interview-copilots" else "",
        })
    tools.sort(key=lambda t: REGIONS.index(t["region"]))
    names = {t["name"] for t in tools}
    for n in list(REMAP) + list(COUNTRY) + list(IND_OF):
        if n not in names: errors.append(f"map refers to unknown tool: {n}")
    dup_names = [n for n, k in Counter(t["name"].lower() for t in tools).items() if k > 1]
    if dup_names: errors.append(f"duplicate names: {dup_names}")
    dup_slugs = [s for s, n in Counter(t["slug"] for t in tools).items() if n > 1]
    dup_urls = [u for u, n in Counter(t["url"].rstrip("/") for t in tools).items() if n > 1]
    if dup_slugs: errors.append(f"duplicate slugs: {dup_slugs}")
    if dup_urls: errors.append(f"duplicate urls: {dup_urls}")
    per_cat = Counter(t["category"] for t in tools)
    for c in cat_slugs:
        if per_cat[c] == 0: errors.append(f"empty category {c}")
    if errors:
        print("\n".join(errors)); sys.exit(1)

    data = {
        "version": "2026-12-02",
        "stages": [{"slug": k, "name": v} for k, v in STAGES.items()],
        "categories": [{"slug": s, "name": n, "stage": st, "tagline": d, "count": per_cat[s]} for s, n, st, d in CATEGORIES],
        "utilities": [{"slug": u[0], "name": u[1], "description": u[2], "build": u[3], "running_cost": u[4], "priority": u[5], "notes": u[6]} for u in UTILITIES],
        "tools": tools,
    }
    with open(DATA / "tools.json", "w") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

    cols = ["slug", "name", "url", "link", "category", "stage", "also_in", "pricing", "region", "audience", "description", "tags", "featured", "sponsored", "affiliate_url", "needs_link_check", "country", "industry", "warning"]
    with open(DATA / "tools.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=cols)
        w.writeheader()
        for t in tools:
            r = dict(t); r["also_in"] = "|".join(t["also_in"]); r["tags"] = "|".join(t["tags"])
            w.writerow(r)

    print(f"OK: {len(tools)} tools, {len(CATEGORIES)} categories, {len(UTILITIES)} utilities")
    for s, n, st, _ in CATEGORIES:
        print(f"  {st:8} {n:32} {per_cat[s]}")
    print("by region:", dict(Counter(t["region"] for t in tools)), "| link-check flagged:", sum(t['needs_link_check'] for t in tools))

if __name__ == "__main__":
    main()
