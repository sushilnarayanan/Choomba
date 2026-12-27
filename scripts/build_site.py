"""Builds the Choomba static site into public/.

    python3 scripts/build_site.py

Reads data/tools.json, site.config.json, src/styles.css, src/app.js and src/icons.svg.
Every page is plain HTML with its tools already in the markup, so search engines see the
content without running JavaScript. Links are relative, so the output works on any host
(Vercel, Netlify, Cloudflare Pages, GitHub Pages) and when opened from disk via a local server.
"""
import json
from urllib.parse import quote
import shutil
import sys
from datetime import date, timedelta
from html import escape as e
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public"
SRC = ROOT / "src"
CFG = json.loads((ROOT / "site.config.json").read_text())
DATA = json.loads((ROOT / "data" / "tools.json").read_text())
BASE = CFG["base_url"].rstrip("/")
TODAY = date.today()
YEAR, MONTH = TODAY.year, TODAY.strftime("%B %Y")

TOOLS, CATS, STAGES, UTILS = DATA["tools"], DATA["categories"], DATA["stages"], DATA["utilities"]
sys.path.insert(0, str(ROOT / "scripts"))
from tool_pages import TOOL_PAGES  # noqa: E402
import mascot  # noqa: E402
PAL_SVG = mascot.animated_svg("pal", "Choomba")
TP = {t["slug"]: t for t in TOOL_PAGES}
N_FREE = len(TOOL_PAGES) + 2  # + the two calculators
# Tool categories, named the way people search for them. "calc:" items are the two calculator pages.
TOOL_CATS = [
    ("ai-builders", "AI builders", "Stop burning tokens and credits: count and cost prompts, pack a repo for an LLM, fix model JSON and set up MCP and agent rules.",
     ["repo-to-prompt", "llm-token-counter", "llm-cost-calculator", "json-to-toon", "json-repair", "jsonl-validator", "mcp-config-generator", "agent-rules-converter"]),
    ("ai-video", "AI video", "Chain AI video clips from the last frame, pull frames, make GIFs and crop to 9:16 without paying for another tool.",
     ["video-last-frame", "video-to-frames", "video-to-gif", "video-crop-9-16"]),
    ("office-fun", "Office fun", "WhatsApp sound stickers, Secret Santa, your year at work and the true cost of that meeting.", ["whatsapp-sound-sticker-maker", "secret-santa-generator", "work-wrapped", "meeting-cost-calculator"]),
    ("pdf-tools", "PDF tools", "Merge, split, compress, rotate and stamp PDFs without uploading them anywhere.",
     ["merge-pdf", "compress-pdf", "split-pdf", "jpg-to-pdf", "pdf-to-jpg", "rotate-pdf", "delete-pdf-pages", "extract-pdf-pages", "watermark-pdf", "add-page-numbers"]),
    ("photos-and-images", "Photos and images", "Passport and LinkedIn photos, signatures, and images shrunk to any size limit.",
     ["passport-photo-maker", "image-compressor", "linkedin-photo-maker", "signature-maker", "image-resizer", "image-converter"]),
    ("take-home-pay", "Take-home pay and tax", "What you keep after tax, country by country: India, UK, Australia, New Zealand, Ireland and Singapore.",
     ["in-hand-salary-calculator", "uk-salary-calculator", "australia-pay-calculator", "nz-paye-calculator", "ireland-take-home-pay-calculator", "singapore-income-tax-calculator"]),
    ("salary-and-pay", "Salary and pay", "Raises, offers, tax-free HRA and what you really earn per hour.",
     ["calc:salary-hike", "offer-comparison", "real-hourly-wage-calculator", "hourly-to-salary", "hra-calculator"]),
    ("pension-and-gratuity", "Pension, PF and gratuity", "Retirement contributions and end-of-service pay, country by country.",
     ["epf-calculator", "401k-calculator", "uk-pension-calculator", "super-calculator", "cpf-contribution-calculator", "cpp-ei-calculator", "kiwisaver-calculator", "myfuturefund-calculator",
      "gratuity-calculator", "uae-gratuity-calculator", "uk-redundancy-pay-calculator", "australia-redundancy-pay-calculator", "ireland-redundancy-calculator"]),
    ("leave-and-dates", "Leave and dates", "Plan time off, count working days, and work out your notice and total experience.",
     ["long-weekend-planner", "calc:notice-period", "working-days-calculator", "work-experience-calculator"]),
    ("excel-and-csv", "Excel and CSV", "Convert, clean and print spreadsheets in your browser.", ["csv-to-excel", "excel-to-csv", "csv-to-pdf", "remove-duplicates"]),
    ("resume-and-linkedin", "Resume and LinkedIn", "Check your resume the way hiring software reads it, and format LinkedIn posts.", ["ats-resume-checker", "ats-text-view", "ai-slop-checker", "linkedin-text-formatter"]),
    ("interviews-and-emails", "Interviews and job emails", "Practise answers out loud and send the right email at each step.", ["star-answer-builder", "interview-practice", "job-email-templates"]),
]
COUNTRY_GROUPS = {
    "retire": [("India", "epf-calculator", "india"), ("US", "401k-calculator", "us"), ("UK", "uk-pension-calculator", "uk"), ("Canada", "cpp-ei-calculator", "canada"),
               ("Australia", "super-calculator", "australia"), ("New Zealand", "kiwisaver-calculator", "nz"), ("Ireland", "myfuturefund-calculator", "ie"), ("Singapore", "cpf-contribution-calculator", "sg")],
    "eos": [("India", "gratuity-calculator", "india"), ("UAE", "uae-gratuity-calculator", "ae"), ("UK", "uk-redundancy-pay-calculator", "uk"), ("Australia", "australia-redundancy-pay-calculator", "australia"), ("Ireland", "ireland-redundancy-calculator", "ie")],
    "pay": [("India", "in-hand-salary-calculator", "india"), ("UK", "uk-salary-calculator", "uk"), ("Australia", "australia-pay-calculator", "australia"), ("New Zealand", "nz-paye-calculator", "nz"),
            ("Ireland", "ireland-take-home-pay-calculator", "ie"), ("Singapore", "singapore-income-tax-calculator", "sg")],
}
CALC_GROUPS = [
    ("Take-home pay and tax", "What lands in your account after tax, by country.", ["in-hand-salary-calculator", "uk-salary-calculator", "australia-pay-calculator", "nz-paye-calculator", "ireland-take-home-pay-calculator", "singapore-income-tax-calculator", "cpp-ei-calculator"]),
    ("Pension and retirement", "What goes into your pension and what it could grow to.", ["epf-calculator", "401k-calculator", "uk-pension-calculator", "super-calculator", "kiwisaver-calculator", "myfuturefund-calculator", "cpf-contribution-calculator"]),
    ("Redundancy and gratuity", "What you're owed when a job ends.", ["gratuity-calculator", "uae-gratuity-calculator", "uk-redundancy-pay-calculator", "australia-redundancy-pay-calculator", "ireland-redundancy-calculator"]),
    ("Salary and offers", "Raises, offers and what you really earn per hour.", ["calc:salary-hike", "offer-comparison", "hra-calculator", "real-hourly-wage-calculator", "hourly-to-salary", "meeting-cost-calculator"]),
    ("Leave and dates", "Notice periods, working days and long weekends.", ["calc:notice-period", "working-days-calculator", "work-experience-calculator", "long-weekend-planner"]),
]
CALC_LIST = [x for _, _, xs in CALC_GROUPS for x in xs]
RULES_CHECKED = "4 December 2026"
GH_REPO = CFG.get("github_repo", "")
GH_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>'
# Sponsor: a Dodo Payments static checkout link (no server needed). Payments are confirmed by Dodo; /thanks/ is only a friendly landing page.
SPONSOR_ID = CFG.get("sponsor_product", "")
SPONSOR_URL = f"https://checkout.dodopayments.com/buy/{SPONSOR_ID}?quantity=1&redirect_url={quote(CFG['base_url'] + '/thanks/', safe='')}" if SPONSOR_ID else ""
HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.4.7-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" fill="currentColor"/></svg>'
def sponsor_btn(cls="", label="Sponsor"):
    if not SPONSOR_URL:
        return ""
    return f'<a class="sponsor {cls}" href="{e(SPONSOR_URL)}" target="_blank" rel="noopener" data-sponsor="{cls or "default"}">{HEART}<span>{label}</span></a>'
def gh_star(cls=""):
    if not GH_REPO:
        return ""
    return (f'<a class="ghstar {cls}" href="https://github.com/{GH_REPO}" target="_blank" rel="noopener" data-gh="{GH_REPO}" aria-label="Choomba is open source. Star it on GitHub">'
            f'{GH_SVG}<span>Star</span><b class="ghn" hidden></b></a>')
# PostHog: loaded only when a project key is set; events go through the /ingest proxy (functions/ingest) so ad blockers don't drop them
PH_KEY, PH_REGION = CFG.get("posthog_key", ""), CFG.get("posthog_region", "us")
GA_ID = CFG.get("ga_id", "")
# Google Analytics 4. Consent Mode: storage denied by default in the EEA, UK and Switzerland (no cookie banner, so Google gets cookieless pings there);
# ads storage is denied everywhere. Skipped on localhost, with Do Not Track / GPC, or when the visitor turned measurement off on /privacy/.
GA_TAG = f"""
<script>
(function(){{var off=/^(localhost|127\\.|0\\.0\\.0\\.0)/.test(location.hostname)||navigator.doNotTrack==="1"||navigator.globalPrivacyControl===true;try{{off=off||localStorage.getItem("mh-no-analytics")==="true"}}catch(e){{}}
if(off)return;window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments)}}window.gtag=gtag;
gtag("consent","default",{{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied",region:["AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU","IS","IE","IT","LV","LI","LT","LU","MT","NL","NO","PL","PT","RO","SK","SI","ES","SE","GB","CH"]}});
gtag("consent","default",{{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"granted"}});
gtag("js",new Date());gtag("config","{GA_ID}");
var s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id={GA_ID}";document.head.appendChild(s);}})();
</script>""" if GA_ID else ""
PH_ATTR = f' data-ph="{PH_KEY}" data-ph-ui="https://{PH_REGION}.posthog.com"' if PH_KEY else ""
# PostHog's own loader snippet, in <head> on every page. Cookieless, no recordings/surveys/flags, text masked, ? and # stripped from URLs.
PH_TAG = ("""
<script>
(function(){var off=/^(localhost|127\\.|0\\.0\\.0\\.0)/.test(location.hostname)||navigator.doNotTrack==="1"||navigator.globalPrivacyControl===true;try{off=off||localStorage.getItem("mh-no-analytics")==="true"}catch(e){}if(off)return;
!function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
var clean=function(u){return typeof u==="string"?u.replace(/[?#].*$/,""):u},m=location.pathname.match(/\\/(tools|calculators)\\/([^/]+)\\//);
posthog.init("%KEY%",{api_host:"https://%REGION%.i.posthog.com",defaults:"2026-08-30",cookieless_mode:"always",person_profiles:"identified_only",respect_dnt:true,
disable_session_recording:true,disable_surveys:true,advanced_disable_flags:true,disable_web_experiments:true,capture_dead_clicks:false,capture_exceptions:false,capture_performance:false,capture_heatmaps:false,
mask_all_text:true,mask_all_element_attributes:true,autocapture:{dom_event_allowlist:["click"],element_allowlist:["a","button"]},
before_send:function(ev){var p=ev&&ev.properties;if(!p)return ev;for(var k in p)if(/url|referrer/i.test(k))p[k]=clean(p[k]);if(ev.$set_once)for(var k2 in ev.$set_once)if(/url|referrer/i.test(k2))ev.$set_once[k2]=clean(ev.$set_once[k2]);return ev},
loaded:function(ph){if(m)ph.register({site_page:m[2]})}});
})();
</script>""".replace("%KEY%", PH_KEY).replace("%REGION%", PH_REGION)) if PH_KEY else ""
COUNTRIES = ["India", "United States", "United Kingdom", "Canada", "Australia", "New Zealand", "Ireland", "Singapore", "UAE"]
HOME_PICKS = ["secret-santa-generator", "long-weekend-planner", "compress-pdf", "merge-pdf", "passport-photo-maker", "image-compressor",
              "epf-calculator", "calc:salary-hike", "ats-resume-checker", "linkedin-photo-maker", "work-wrapped", "csv-to-excel"]
CAT_OF = {x: name for _, name, _, xs in TOOL_CATS for x in xs}
assert sorted(x for _, _, _, xs in TOOL_CATS for x in xs if not x.startswith("calc:")) == sorted(TP), "every tool needs a category"
CAT = {c["slug"]: c for c in CATS}

# ---------------------------------------------------------------- look
STYLE = {
    "job-boards": ("#7CA2FF", "#000", "briefcase"), "local-job-boards": ("#57C7FF", "#000", "globe"),
    "industry-job-boards": ("#FFB36B", "#000", "building"), "remote-freelance": ("#B5F27A", "#000", "laptop"),
    "freshers-internships": ("#FFD43B", "#000", "cap"), "hackathons-contests": ("#FF9F5A", "#000", "trophy"),
    "auto-apply": ("#8E6CF5", "#fff", "bot"), "job-trackers": ("#9FE3B9", "#000", "kanban"),
    "resume-builders": ("#FF5C8A", "#000", "file"), "ats-resume-review": ("#4BD35E", "#000", "scan"),
    "resume-examples": ("#FFC9D7", "#000", "files"), "linkedin-branding": ("#7CD3FF", "#000", "badge"),
    "portfolio-builders": ("#CDB6F2", "#000", "layout"), "portfolio-templates": ("#F2C98F", "#000", "palette"),
    "ai-mock-interviews": ("#B48CFF", "#000", "mic"), "human-mock-interviews": ("#FF8A70", "#000", "users"),
    "coding-interview-prep": ("#A6E22E", "#000", "code"), "system-design-prep": ("#5C6BDB", "#fff", "network"),
    "aptitude-placement-prep": ("#FFE07A", "#000", "calc"), "interview-copilots": ("#121014", "#FFD43B", "alert"),
    "salary-company-research": ("#57D68D", "#000", "coins"),
}
STAGE_C = {"find": "#7CA2FF", "profile": "#FF5C8A", "prepare": "#B48CFF", "offer": "#57D68D"}
REG = {"global": "Global", "remote": "Remote", "us": "US", "uk": "UK", "europe": "Europe", "canada": "Canada",
       "australia": "Australia & NZ", "apac": "Asia-Pacific", "middle-east": "Middle East", "latam": "Latin America",
       "africa": "Africa", "india": "India"}
# region -> (url slug, name used in a sentence)
REGION_PAGE = {"us": ("us", "the US"), "uk": ("uk", "the UK"), "europe": ("europe", "Europe"), "canada": ("canada", "Canada"),
               "australia": ("australia", "Australia and New Zealand"), "apac": ("asia-pacific", "Asia-Pacific"),
               "middle-east": ("middle-east", "the Middle East"), "latam": ("latin-america", "Latin America"),
               "africa": ("south-africa", "South Africa"), "india": ("india", "India")}
IND = {"tech": "Tech", "startups": "Startups", "healthcare": "Healthcare", "education": "Education", "research": "Research",
       "nonprofit": "Nonprofit and impact", "finance": "Finance and accounting", "legal": "Legal", "creative": "Creative and design",
       "hospitality": "Hospitality", "energy": "Energy", "engineering": "Engineering", "government": "Government",
       "management": "Management and executive", "hourly": "Hourly and shift work"}
PRICE = {"free": "Free", "freemium": "Free plan", "paid": "Paid"}
JOB_CATS = ["job-boards", "local-job-boards", "industry-job-boards", "remote-freelance"]

# Category pages: slug -> (path, H1, <title> pattern, intro)
PAGES = {
    "freshers-internships": ("internships/", "Internships and graduate jobs", "Internship and graduate job sites ({n} picks, {y})",
        "Where students and graduates find internships, graduate schemes and first jobs, from US and UK campus networks to India's top portal."),
    "hackathons-contests": ("hackathons/", "Hackathons and coding contests", "Hackathon and coding contest platforms ({n} picks, {y})",
        "Get noticed by building something. These platforms run hackathons, hiring challenges and data science competitions that recruiters watch."),
    "auto-apply": ("auto-apply/", "AI job search and auto-apply tools", "AI job search and auto-apply tools ({n} picks, {y})",
        "Tools that find roles, fill in forms or apply for you. Check what each one sends in your name before you switch it on."),
    "job-trackers": ("job-trackers/", "Job application trackers", "Job application trackers ({n} picks, {y})",
        "Keep every application, contact and follow-up in one place instead of a spreadsheet you stop updating."),
    "resume-builders": ("resume-builders/", "Resume builders", "Best resume builders ({n} picks, {y})",
        "Build a clean, ATS-friendly resume. Most have a free tier; check what is locked behind the paywall before you spend an hour on one."),
    "ats-resume-review": ("ats-checkers/", "ATS checkers and resume review", "ATS resume checkers and review tools ({n} picks, {y})",
        "Score your resume against a job description, find missing keywords and get line-by-line feedback before you apply."),
    "resume-examples": ("resume-examples/", "Resume examples and templates", "Resume examples and templates ({n} picks, {y})",
        "Real resume examples by role and the templates people keep recommending, so you can copy a structure that works."),
    "linkedin-branding": ("linkedin-tools/", "LinkedIn and personal branding tools", "LinkedIn profile and personal branding tools ({n} picks, {y})",
        "Write better posts, tune your profile and get found by recruiters."),
    "portfolio-builders": ("portfolio-builders/", "Portfolio builders", "Portfolio website builders ({n} picks, {y})",
        "Show your work, not just a list of jobs: no-code builders for designers and free hosting for developers."),
    "portfolio-templates": ("portfolio-templates/", "Portfolio templates", "Portfolio templates and examples ({n} picks, {y})",
        "Ready-made portfolio designs, and real portfolios to borrow ideas from."),
    "ai-mock-interviews": ("ai-mock-interviews/", "AI mock interview tools", "AI mock interview tools ({n} picks, {y})",
        "Practise answering out loud with an AI interviewer and get feedback on what you said and how you said it."),
    "human-mock-interviews": ("mock-interviews/", "Mock interviews with people", "Mock interviews with real interviewers ({n} picks, {y})",
        "Practise with peers, mentors and engineers who run real interviews. Some are free, some charge per session."),
    "coding-interview-prep": ("coding-interview-prep/", "Coding and DSA interview prep", "Coding interview and DSA prep platforms ({n} picks, {y})",
        "LeetCode-style practice, structured roadmaps and contest platforms for technical interviews."),
    "system-design-prep": ("system-design/", "System design interview prep", "System design interview prep ({n} picks, {y})",
        "Courses, guides and free resources for system design rounds, which usually start at mid-level engineering roles."),
    "aptitude-placement-prep": ("aptitude-tests/", "Aptitude and assessment test prep", "Aptitude and psychometric test practice ({n} picks, {y})",
        "Practise the numerical, verbal and logical reasoning tests employers use to screen candidates, including campus placement tests in India."),
    "interview-copilots": ("interview-copilots/", "Live interview copilots", "Live AI interview copilots and their risks ({y})",
        "Tools that feed you answers during a live interview. They are listed so you know what exists, not as a recommendation."),
    "salary-company-research": ("salary-research/", "Salary and company research", "Salary data and company review sites ({n} picks, {y})",
        "Know what the role pays and what the company is like before you negotiate or accept."),
}
CALCS = {"salary-hike": "calculators/salary-hike/", "notice-period": "calculators/last-working-day/"}

def cat_path(slug):
    return {"job-boards": "job-boards/#general", "local-job-boards": "job-boards/#by-country",
            "industry-job-boards": "job-boards/#by-industry", "remote-freelance": "job-boards/remote/"}.get(slug) or PAGES[slug][0]

def in_cat(slug):
    return [t for t in TOOLS if t["category"] == slug or slug in t["also_in"]]

def by_featured(items):
    return sorted(items, key=lambda t: (not t["featured"], not t["sponsored"]))

N_JOB = sum(len(in_cat(c)) for c in JOB_CATS[:3])
REGION_PAGES = {}   # region -> path, only for regions with enough boards
for r, (slug, _) in REGION_PAGE.items():
    if sum(1 for t in TOOLS if t["region"] == r and t["category"] in ("local-job-boards", "industry-job-boards", "freshers-internships")) >= 3:
        REGION_PAGES[r] = f"job-boards/{slug}/"
IND_PAGES = {k: f"job-boards/{k}/" for k in IND if sum(1 for t in TOOLS if t["industry"] == k) >= 3}

SITEMAP, SEARCH_PAGES = [], []

# ---------------------------------------------------------------- pieces
def link(r, path):
    return (r + path) or "./"

def ic(name):
    return f'<svg class="i"><use href="#{name}"/></svg>'

def sq(slug):
    bg, fg, i = STYLE[slug]
    return f'<span class="sq" style="--c:{bg};--ic:{fg}">{ic(i)}</span>'

def fav(t):
    host = t["url"].split("/")[2]
    bg, fg, _ = STYLE[t["category"]]
    return (f'<span class="fav" style="--c:{bg};--ic:{fg}"><img alt="" loading="lazy" width="26" height="26" '
            f'src="https://www.google.com/s2/favicons?domain={e(host)}&amp;sz=64" data-l="{e(t["name"][0])}"></span>')

def card(t, show_industry=True):
    text = " ".join([t["name"], t["description"], " ".join(t["tags"]), CAT[t["category"]]["name"], t["region"], REG[t["region"]],
                     t["country"], IND.get(t["industry"], ""), t["audience"]]).lower()
    place = t["country"] or REG[t["region"]]
    local = t["region"] not in ("global", "remote")
    ind = f'<span class="tg">{e(IND[t["industry"]])}</span>' if t["industry"] and show_industry else ""
    feat = '<span class="tg ft">Featured</span>' if t["featured"] else ""
    rel = "noopener sponsored" if t["sponsored"] else "noopener"
    return f'''<article class="tool card press{" feat" if t["featured"] else ""}" data-slug="{e(t["slug"])}" data-region="{t["region"]}" data-pricing="{t["pricing"]}" data-industry="{t["industry"]}" data-text="{e(text)}">
<div class="t">{fav(t)}<h3 class="h4"><a href="{e(t["link"])}" target="_blank" rel="{rel}" data-slug="{e(t["slug"])}">{e(t["name"])}</a></h3><button class="star" aria-pressed="false" aria-label="Save to saved tools" data-save="{e(t["slug"])}">{ic("star")}</button></div>
<p>{e(t["description"])}</p>
<div class="meta"><span class="tg{" free" if t["pricing"] != "paid" else ""}">{PRICE[t["pricing"]]}</span><span class="tg{" in" if local else ""}">{e(place)}</span>{ind}{feat}<span class="go" aria-hidden="true">{ic("out")}</span></div>
{'<p class="tw">' + e(t["warning"]) + '</p>' if t["warning"] else ""}</article>'''

def tools_grid(items, show_industry=True):
    return f'<div class="tools">{"".join(card(t, show_industry) for t in items)}</div>'

def grouped(items, key, label, href=None, r=""):
    groups = {}
    for t in items:
        groups.setdefault(key(t), []).append(t)
    out = []
    for k, lst in groups.items():
        name = e(label(k))
        if href and href(k):
            name = f'<a href="{link(r, href(k))}">{name}</a>'
        out.append(f'<h3 class="sub">{name} <small>{len(lst)}</small></h3>{tools_grid(lst, show_industry=False)}')
    return "".join(out)

def filter_bar(items):
    regions = [x for x in REG if x not in ("global", "remote") and any(t["region"] == x for t in items)]
    inds = [x for x in IND if any(t["industry"] == x for t in items)]
    reg = (f'<label class="sr" for="fReg">Where you\'re looking</label><select id="fReg"><option value="">Anywhere</option>'
           + "".join(f'<option value="{x}">{e(REG[x])} + global</option>' for x in regions) + "</select>") if regions else ""
    ind = (f'<label class="sr" for="fInd">Industry</label><select id="fInd"><option value="">Any industry</option>'
           + "".join(f'<option value="{x}">{e(IND[x])}</option>' for x in inds) + "</select>") if len(inds) > 1 else ""
    near = '<button class="pill" id="near" type="button" hidden></button>' if regions else ""
    return f'''<div class="bar" role="search">
<label class="sbox"><span class="sr">Filter tools on this page</span>{ic("search")}<input id="q" type="search" placeholder="Filter {len(items)} tools by name, tag or use" autocomplete="off"></label>
{reg}{ind}<label class="sr" for="fPri">Price</label><select id="fPri"><option value="">Any price</option><option value="free">Free</option><option value="freemium">Free plan</option><option value="paid">Paid</option></select>
{near}<button class="pill" id="fSaved" type="button" aria-pressed="false">{ic("star")}Saved</button></div>
<div class="empty panel" id="empty" hidden><h2 class="x">No tools match these filters</h2><p id="emptyMsg"></p><button class="pill o" id="clear" type="button">Clear filters</button></div>'''

def crumbs(r, trail):
    items = [("Home", "")] + trail
    lis = []
    for i, (name, path) in enumerate(items):
        lis.append(f'<li><a href="{link(r, path)}">{e(name)}</a></li>' if i < len(items) - 1 else f'<li aria-current="page">{e(name)}</li>')
    ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": f"{BASE}/{p}"} for i, (n, p) in enumerate(items)]}
    return f'<nav aria-label="Breadcrumb"><ol class="crumbs">{"".join(lis)}</ol></nav>', ld

def itemlist(name, items, path):
    return {"@context": "https://schema.org", "@type": "CollectionPage", "name": name, "url": f"{BASE}/{path}",
            "dateModified": TODAY.isoformat(), "mainEntity": {"@type": "ItemList", "numberOfItems": len(items),
            "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": t["name"], "url": t["url"]} for i, t in enumerate(items)]}}

def save_btn(key):
    return (f'<button class="pill savebtn" type="button" aria-pressed="false" aria-label="Save to saved tools" data-save="{e(key)}">'
            f'{ic("star")}<span class="s0">Save</span><span class="s1">Saved</span></button>')

def page_head(slug_for_icon, h1, intro, n, extra="", upd=None, save=None):
    icon = sq(slug_for_icon) if slug_for_icon in STYLE else f'<span class="sq" style="--c:var(--mint)">{ic(slug_for_icon)}</span>'
    count = f'<div class="cnt">{n}<small>tools</small></div>' if n else (save_btn(save) if save else "")
    return f'''<header class="phead">{icon}<h1 class="x">{e(h1)}</h1>{count}</header>
<p class="intro">{intro}</p><p class="upd">{upd or f"Updated {MONTH}. Picked by hand; links open the tool's own site."}</p>{extra}'''

def related(r, current_paths, stage=None):
    pool = [(PAGES[c["slug"]][0], PAGES[c["slug"]][1], len(in_cat(c["slug"])), c["slug"]) for c in CATS if c["slug"] in PAGES and (stage is None or c["stage"] == stage)]
    if stage == "find":
        pool = [("job-boards/", "Job boards", N_JOB, "job-boards"), ("job-boards/remote/", "Remote and freelance", len(in_cat("remote-freelance")), "remote-freelance")] + pool
    pool = [p for p in pool if p[0] not in current_paths][:8]
    if not pool:
        return ""
    folders = "".join(f'<a class="fold card press" href="{link(r, p)}" style="--c:{STYLE[s][0]}"><div class="r">{sq(s)}<small>{n} tools</small></div><h3>{e(name)}</h3></a>' for p, name, n, s in pool)
    return f'<section class="related" aria-labelledby="relH"><h2 class="x" id="relH">Keep going</h2><p class="sub2">Other tools for the same stage of your job hunt.</p><div class="cats">{folders}</div></section>'

def list_cta(r):
    return f'''<aside class="toolpage-cta panel"><div><h2 class="x">Made a tool for job seekers?</h2><p>Get it listed here for free, or featured at the top of its page.</p></div><a class="pill o" href="{link(r, "list-your-tool/")}">List your tool</a></aside>'''

# ---------------------------------------------------------------- shell
ICONS = (SRC / "icons.svg").read_text()
EXTRA_ICONS = '''<symbol id="globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9s1.3-6.3 3.8-9z"/></symbol>
<symbol id="building" viewBox="0 0 24 24"><rect x="4" y="3" width="10" height="18" rx="1"/><path d="M14 9h5a1 1 0 0 1 1 1v11M8 7h2M8 11h2M8 15h2M17 13h.01M17 17h.01M2 21h20"/></symbol>
<symbol id="laptop" viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/></symbol>'''
if 'id="globe"' not in ICONS:
    ICONS = ICONS.replace("</defs>", EXTRA_ICONS + "\n</defs>")

def sidebar(r, path):
    def nl(href, label, count=None, color=None, icon=None):
        on = ' aria-current="page"' if href.split("#")[0] == path and path else ""
        dot = f'<span class="d" style="--c:{color}"></span>' if color else ic(icon) if icon else ""
        cnt = f"<em>{count}</em>" if count is not None else ""
        return f'<a class="nl{" on" if on else ""}" href="{link(r, href)}"{on}>{dot}{e(label)}{cnt}</a>'
    groups = []
    for st in STAGES:
        rows = []
        if st["slug"] == "find":
            rows += [nl("job-boards/", "Job boards", N_JOB, STYLE["job-boards"][0]), nl("job-boards/remote/", "Remote and freelance", len(in_cat("remote-freelance")), STYLE["remote-freelance"][0])]
        rows += [nl(PAGES[c["slug"]][0], PAGES[c["slug"]][1], len(in_cat(c["slug"])), STYLE[c["slug"]][0]) for c in CATS if c["stage"] == st["slug"] and c["slug"] in PAGES]
        groups.append(f'<h2>{e(st["name"])}</h2>' + "".join(rows))
    return f'''<aside class="side" id="side">
<div class="brandrow"><a class="brand" href="{link(r, "")}"><span class="mark">{PAL_SVG}</span><b class="x">choomba</b></a>{gh_star()}</div>
{sponsor_btn("side", "Sponsor Choomba")}
<button class="pill srch openSearch" type="button">{ic("search")}Search tools<kbd>Ctrl K</kbd></button>
<nav aria-label="Main">
{nl("", "Home", icon="home") if path else f'<a class="nl on" href="./" aria-current="page">{ic("home")}Home</a>'}
{nl("tools/", "All tools", N_FREE, icon="spark")}
{nl("calculators/", "Calculators", len(CALC_LIST), icon="calc")}
<a class="nl{" on" if path == "saved/" else ""}" href="{link(r, "saved/")}">{ic("star")}Saved tools<em class="savedCount">0</em></a>
{"".join(groups)}
</nav>
<div class="sfoot"><a class="pill o" href="{link(r, "list-your-tool/")}">{ic("plus")}List your tool</a></div>
</aside>'''

def footer(r):
    cols = []
    for st in STAGES:
        items = []
        if st["slug"] == "find":
            items += [("job-boards/", "Job boards"), ("job-boards/remote/", "Remote and freelance")]
        items += [(PAGES[c["slug"]][0], PAGES[c["slug"]][1]) for c in CATS if c["stage"] == st["slug"] and c["slug"] in PAGES]
        cols.append(f'<div><h2>{e(st["name"])}</h2><ul>{"".join(f"<li><a href=\"{link(r, p)}\">{e(n)}</a></li>" for p, n in items)}</ul>')
    regs = "".join(f'<li><a href="{link(r, p)}">{e(REGION_PAGE[k][1].replace("the ", "").replace("The ", ""))}</a></li>' for k, p in REGION_PAGES.items())
    calc_links = [(f"tools/{x}/", TP[x]["name"]) for x in ["in-hand-salary-calculator", "uk-salary-calculator", "australia-pay-calculator", "nz-paye-calculator", "ireland-take-home-pay-calculator", "singapore-income-tax-calculator"]]
    calc_links += [(CALCS["salary-hike"], "Salary hike calculator"), (CALCS["notice-period"], "Last working day calculator"), ("calculators/", f"All {len(CALC_LIST)} calculators")]
    calcs = "".join(f'<li><a href="{link(r, p)}">{e(n)}</a></li>' for p, n in calc_links)
    # stack the short lists under the stage columns so the footer stays one row
    cols[0] += f'<h2>Job boards by country</h2><ul>{regs}</ul>'
    cols[1] += f'<h2>Calculators</h2><ul>{calcs}</ul>'
    cols = [c + "</div>" for c in cols]
    tool_links = "".join(f'<li><a href="{link(r, "tools/" + t["slug"] + "/")}">{e(t["name"])}</a></li>' for t in TOOL_PAGES)
    cols.insert(0, f'<div class="fwide"><h2>Tools</h2><ul>{tool_links}</ul></div>')
    aff = " Some links are affiliate links; we may earn a commission at no cost to you." if any(t["affiliate_url"] for t in TOOLS) else ""
    return f'''<footer><div class="fcols">{"".join(cols)}</div>
<div class="fsp"><p>Choomba is free, open source and built by one person. If it saved you time or made your day better, you can chip in.</p>{sponsor_btn("foot", "Sponsor Choomba")}</div>
<div class="fl"><span>© {YEAR} Choomba. Links carry UTM tags so tool makers can see where visits come from.{aff}</span>
<nav aria-label="Footer"><a href="{link(r, "privacy/")}">Privacy</a><a href="{link(r, "list-your-tool/")}">List your tool</a><a href="mailto:{e(CFG["email"])}">{e(CFG["email"])}</a></nav></div></footer>'''

def write(path, title, desc, body, ld=(), noindex=False, kind=None, root_override=None, scripts=(), mh_extra=None, og="default", bare_css=None):
    # Google shows the site name above the result, so drop the brand suffix when it would push the title past ~60 characters
    if title.endswith(" | Choomba") and len(title) > 60:
        title = title[:-len(" | Choomba")]
    depth = path.count("/")
    r = root_override if root_override is not None else "../" * depth
    mh = {"trackUrl": CFG["trackUrl"], "regionPaths": REGION_PAGES, "regionNames": {k: v[1] for k, v in REGION_PAGE.items()}, **(mh_extra or {})}
    lds = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in ld)
    robots = '<meta name="robots" content="noindex">' if noindex else ""
    if bare_css is None:
        styles = f'''<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{r}assets/styles.css">'''
        inner = f'''{ICONS}
<div class="top"><a class="brand" href="{link(r, "")}"><span class="mark">{PAL_SVG}</span><b class="x">choomba</b></a>{gh_star("sm")}{sponsor_btn("sm", "Sponsor")}<button class="rb" id="menuBtn" type="button" aria-label="Open menu" aria-expanded="false">{ic("menu")}</button></div>
<div class="app">
{sidebar(r, path)}
<main id="main">
{body}
{footer(r)}
</main>
</div>
<dialog id="dlg" aria-label="Search tools"><div class="card dl"><label class="sbox"><span class="sr">Search</span>{ic("search")}<input id="dq" type="search" placeholder="Search {len(TOOLS)} tools and pages" autocomplete="off"><kbd style="margin-right:10px">Esc</kbd></label><ul class="res" id="dres" role="listbox"></ul></div></dialog>
<div class="toast" id="toast" role="status"></div>'''
    else:
        styles = "".join(f'<link rel="stylesheet" href="{r}{c}">' for c in bare_css)
        inner = body
    html = f'''<!DOCTYPE html>
<html lang="en" data-root="{r}"{PH_ATTR}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">{GA_TAG}{PH_TAG}
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{BASE}/{path}">{robots}
<link rel="icon" href="{r}favicon.ico?v=4" sizes="any"><link rel="icon" href="{r}favicon.svg?v=4" type="image/svg+xml"><link rel="icon" href="{r}favicon-48.png?v=4" sizes="48x48" type="image/png"><link rel="icon" href="{r}favicon-32.png?v=4" sizes="32x32" type="image/png"><link rel="apple-touch-icon" href="{r}apple-touch-icon.png?v=4">
<meta property="og:type" content="website"><meta property="og:site_name" content="Choomba"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{BASE}/{path}">
<meta property="og:image" content="{BASE}/assets/og/{og}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(title)}"><meta name="twitter:description" content="{e(desc)}"><meta name="twitter:image" content="{BASE}/assets/og/{og}.png">
{styles}
{lds}
<script>window.MH={json.dumps(mh)}</script>
</head>
<body>
{inner}
<script src="{r}assets/app.js" defer></script>{"".join(f'<script src="{r}{x}" defer></script>' for x in scripts)}
</body>
</html>
'''
    target = OUT / (path + "index.html" if path.endswith("/") or path == "" else path)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(html)
    if not noindex:
        SITEMAP.append(path)
    if kind:
        SEARCH_PAGES.append({"title": title.split(" (")[0].split(" | ")[0], "path": path, "kind": kind})

# ---------------------------------------------------------------- pages
def category_page(slug):
    path, h1, title_pat, intro = PAGES[slug]
    r = "../" * path.count("/")
    items = by_featured(in_cat(slug))
    title = title_pat.format(n=len(items), y=YEAR) + " | Choomba"
    desc = f"{intro} {len(items)} tools, updated {MONTH}."
    crumb_html, crumb_ld = crumbs(r, [(h1, path)])
    caution = ""
    if slug == "interview-copilots":
        caution = f'<div class="warn dark" style="margin-top:22px"><span class="sq" style="--c:var(--yel)">{ic("alert")}</span><p>Many companies treat live AI help in an interview as cheating, and candidates who get caught are rejected or blacklisted. Use these for practice. For honest preparation, try <a href="{link(r, PAGES["ai-mock-interviews"][0])}" style="color:#fff">AI mock interviews</a> instead.</p></div>'
    body = f'''{crumb_html}
{page_head(slug, h1, e(intro), len(items), caution)}
{filter_bar(items)}
<section class="sect" data-list aria-label="{e(h1)}">{tools_grid(items)}</section>
{related(r, [path], CAT[slug]["stage"])}
{list_cta(r)}'''
    write(path, title, desc, body, [crumb_ld, itemlist(h1, items, path)], kind="Category")

def job_boards_hub():
    path = "job-boards/"
    r = "../"
    general = by_featured(in_cat("job-boards"))
    local = in_cat("local-job-boards")
    industry = sorted(in_cat("industry-job-boards"), key=lambda t: list(IND).index(t["industry"]) if t["industry"] in IND else 99)
    remote = by_featured(in_cat("remote-freelance"))
    all_items = general + local + industry + remote
    n = len(general) + len(local) + len(industry)
    title = f"Job boards: {n} sites, by country and industry ({YEAR}) | Choomba"
    intro = (f"{n} job boards in one place: the big general sites, local boards and government portals for {len(REGION_PAGES)} regions, "
             f"and specialist boards for healthcare, law, finance, education and more. Looking to work from anywhere? See the "
             f'<a href="remote/">{len(remote)} remote and freelance boards</a>.')
    crumb_html, crumb_ld = crumbs(r, [("Job boards", path)])
    regions = "".join(f'<a class="pill" href="{link(r, p)}">{e(REGION_PAGE[k][1].replace("the ", ""))} <small>{sum(1 for t in TOOLS if t["region"] == k and t["category"] in ("local-job-boards", "industry-job-boards", "freshers-internships"))}</small></a>' for k, p in REGION_PAGES.items())
    inds = "".join(f'<a class="pill" href="{link(r, p)}">{e(IND[k])} <small>{sum(1 for t in TOOLS if t["industry"] == k)}</small></a>' for k, p in IND_PAGES.items())
    nav = f'''<div class="linkrow"><a class="pill on" id="nearLink" href="#" hidden>{ic("globe")}<span></span></a></div>
<div class="linkrow"><h2>By country</h2>{regions}</div><div class="linkrow"><h2>By industry</h2>{inds}</div>'''
    body = f'''{crumb_html}
{page_head("job-boards", "Job boards", intro, n, nav)}
{filter_bar(all_items)}
<section class="sect" id="general" data-list><h2 class="x">General job boards</h2><p>{e(CAT["job-boards"]["tagline"])}.</p>{tools_grid(general)}</section>
<section class="sect" id="by-country" data-list><h2 class="x">Job boards by country</h2><p>Local boards and government portals, grouped by region. Open a region for its full page.</p>
{grouped(local, lambda t: t["region"], lambda k: REG[k], lambda k: REGION_PAGES.get(k), r)}</section>
<section class="sect" id="by-industry" data-list><h2 class="x">Job boards by industry</h2><p>Specialist boards where employers in one field post first.</p>
{grouped(industry, lambda t: t["industry"] or "other", lambda k: IND.get(k, "Other"), lambda k: IND_PAGES.get(k), r)}</section>
<section class="sect" id="remote" data-list><h2 class="x">Remote and freelance</h2><p>{e(CAT["remote-freelance"]["tagline"])}. <a href="remote/">See the remote jobs page</a>.</p>{tools_grid(remote)}</section>
{related(r, ["job-boards/", "job-boards/remote/"], "find")}
{list_cta(r)}'''
    write(path, title, f"{n} job boards: general sites, local boards for {len(REGION_PAGES)} regions and specialist boards by industry. Updated {MONTH}.",
          body, [crumb_ld, itemlist("Job boards", general + local + industry, path)], kind="Job boards")

def region_page(reg):
    path = REGION_PAGES[reg]
    r = "../../"
    name = REGION_PAGE[reg][1]
    short = name.replace("the ", "")
    local = by_featured([t for t in TOOLS if t["region"] == reg and t["category"] == "local-job-boards"])
    spec = [t for t in TOOLS if t["region"] == reg and t["category"] == "industry-job-boards"]
    grads = [t for t in TOOLS if t["region"] == reg and t["category"] == "freshers-internships"]
    other = [t for t in TOOLS if t["region"] == reg and t["category"] not in ("local-job-boards", "industry-job-boards", "freshers-internships")]
    glob = by_featured(in_cat("job-boards"))
    n = len(local) + len(spec) + len(grads)
    h1 = f"Job boards in {name}"
    gov = [t for t in local if t["industry"] == "government"]
    intro = (f"{len(local)} local job boards for {name}" + (f", including {len(gov)} government portal{'s' if len(gov) > 1 else ''}" if gov else "")
             + (f", plus {len(spec)} specialist" if spec else "") + (f" and {len(grads)} graduate" if grads else "") + (" boards" if spec or grads else "")
             + f". Big international sites such as LinkedIn and Indeed also list jobs in {name}; they're further down the page.")
    crumb_html, crumb_ld = crumbs(r, [("Job boards", "job-boards/"), (short, path)])
    others = "".join(f'<a class="pill" href="{link(r, p)}">{e(REGION_PAGE[k][1].replace("the ", ""))}</a>' for k, p in REGION_PAGES.items() if k != reg)
    sections = [f'<section class="sect" data-list><h2 class="x">Local job boards</h2>{tools_grid(local)}</section>']
    if spec:
        sections.append(f'<section class="sect" data-list><h2 class="x">Specialist boards in {e(short)}</h2>{tools_grid(spec)}</section>')
    if grads:
        sections.append(f'<section class="sect" data-list><h2 class="x">Graduate and student boards</h2>{tools_grid(grads)}</section>')
    if other:
        sections.append(f'<section class="sect" data-list><h2 class="x">Other tools for {e(short)}</h2>{tools_grid(other)}</section>')
    sections.append(f'<section class="sect" data-list><h2 class="x">International boards that list jobs in {e(name)}</h2>{tools_grid(glob)}</section>')
    body = f'''{crumb_html}
{page_head("local-job-boards", h1, e(intro), n, f'<div class="linkrow"><h2>Other regions</h2>{others}</div>')}
{filter_bar(local + spec + grads + other + glob)}
{"".join(sections)}
{related(r, [], "find")}
{list_cta(r)}'''
    write(path, f"Job boards in {name.replace(' and ', ' & ')}: {n} local sites ({YEAR})",
          f"{n} job boards for finding work in {name}: local sites, government portals and specialist boards. Updated {MONTH}.",
          body, [crumb_ld, itemlist(h1, local + spec + grads, path)], kind="Job boards by country")

def industry_page(k):
    path = IND_PAGES[k]
    r = "../../"
    items = by_featured([t for t in TOOLS if t["industry"] == k])
    label = IND[k]
    h1 = {"startups": "Startup job boards"}.get(k, f"{label} job boards")
    intro = f"{len(items)} job boards and platforms for {label.lower()} roles, from international sites to local specialists."
    crumb_html, crumb_ld = crumbs(r, [("Job boards", "job-boards/"), (label, path)])
    others = "".join(f'<a class="pill" href="{link(r, p)}">{e(IND[x])}</a>' for x, p in IND_PAGES.items() if x != k)
    body = f'''{crumb_html}
{page_head("industry-job-boards", h1, e(intro), len(items), f'<div class="linkrow"><h2>Other industries</h2>{others}</div>')}
{filter_bar(items)}
<section class="sect" data-list aria-label="{e(h1)}">{tools_grid(items, show_industry=False)}</section>
{related(r, [], "find")}
{list_cta(r)}'''
    write(path, f"{h1} ({len(items)} picks, {YEAR}) | Choomba",
          f"{len(items)} job boards for {label.lower()} jobs, international and local. Updated {MONTH}.",
          body, [crumb_ld, itemlist(h1, items, path)], kind="Job boards by industry")

def remote_page():
    path = "job-boards/remote/"
    r = "../../"
    items = by_featured(in_cat("remote-freelance"))
    h1 = "Remote and freelance job boards"
    intro = "Remote-only job boards, vetted talent networks and freelance marketplaces for working from anywhere, full-time or by the project."
    crumb_html, crumb_ld = crumbs(r, [("Job boards", "job-boards/"), ("Remote and freelance", path)])
    body = f'''{crumb_html}
{page_head("remote-freelance", h1, e(intro), len(items))}
{filter_bar(items)}
<section class="sect" data-list aria-label="{e(h1)}">{tools_grid(items)}</section>
{related(r, ["job-boards/remote/"], "find")}
{list_cta(r)}'''
    write(path, f"Remote job boards and freelance sites ({len(items)} picks, {YEAR}) | Choomba",
          f"{len(items)} remote job boards and freelance marketplaces. Updated {MONTH}.", body, [crumb_ld, itemlist(h1, items, path)], kind="Job boards")

def money(n):
    return f"{n:,.0f}"

def calc_pages():
    # hub
    r = "../"
    crumb_html, crumb_ld = crumbs(r, [("Calculators", "calculators/")])
    body = f'''{crumb_html}
{page_head("calc", "Work calculators", f"{len(CALC_LIST)} free calculators for take-home pay, pensions, redundancy, raises and leave, with rules for the UK, US, Canada, Australia, New Zealand, Ireland, Singapore, the UAE and India.", 0, upd="Every calculator runs in your browser. No sign-up, and nothing you type is uploaded.")}
<nav class="actions" aria-label="Jump to">{"".join(f'<a class="pill" href="#c{i}">{e(n)}</a>' for i, (n, _, _) in enumerate(CALC_GROUPS))}</nav>
{"".join(f'<section class="sect" id="c{i}" aria-labelledby="c{i}h"><h2 class="x" id="c{i}h">{e(n)}</h2><p>{e(d)}</p><div class="cats">{"".join(tile(r, x) for x in xs)}</div></section>' for i, (n, d, xs) in enumerate(CALC_GROUPS))}
<section class="sect"><h2 class="x">More tools</h2><p>Resume, LinkedIn and interview tools, plus the office Secret Santa.</p><div class="cats">{"".join(tile(r, x) for x in ("secret-santa-generator", "work-wrapped", "ats-resume-checker", "interview-practice"))}</div></section>
{list_cta(r)}'''
    write("calculators/", "Free salary, tax and pension calculators | Choomba",
          "Free take-home pay, tax, pension and redundancy calculators for the UK, Australia, New Zealand, Ireland, Singapore and more, plus raise and leave tools. No sign-up.", body, [crumb_ld], kind="Calculators")

    # salary hike
    path = CALCS["salary-hike"]; r = "../../"
    a, b, p = 60000, 75000, 20
    pct = (b - a) / a * 100
    crumb_html, crumb_ld = crumbs(r, [("Calculators", "calculators/"), ("Salary hike calculator", path)])
    app_ld = {"@context": "https://schema.org", "@type": "WebApplication", "name": "Salary hike calculator", "url": f"{BASE}/{path}",
              "applicationCategory": "FinanceApplication", "operatingSystem": "Any", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
              "description": "Calculate the percentage increase between your current salary and a new offer, or your new salary after a percentage hike."}
    body = f'''{crumb_html}
{page_head("calc", "Salary hike calculator", "See how much more a new offer pays in percent and in money, or work out your new salary from a hike percentage. Works in 11 currencies and starts in your local one.", 0, save="c:salary-hike")}
<div class="calcwrap"><div class="calc panel" style="margin-top:28px">
<div class="mode" role="group" aria-label="What do you want to work out?"><button class="pill" type="button" data-mode="compare" aria-pressed="true">Compare two salaries</button><button class="pill" type="button" data-mode="pct" aria-pressed="false">New salary from a hike %</button></div>
<div class="fields">
<label class="f">Current salary (per year)<input class="inp" id="hCur" type="number" inputmode="decimal" min="0" step="1000" value="{a}"></label>
<label class="f" id="fNew">New offer (per year)<input class="inp" id="hNew" type="number" inputmode="decimal" min="0" step="1000" value="{b}"></label>
<label class="f" id="fPct" hidden>Hike (%)<input class="inp" id="hPctIn" type="number" inputmode="decimal" step="0.5" value="{p}"></label>
</div>
<label class="f" style="max-width:220px">Currency<select class="inp" id="hCcy"><option>USD</option></select></label>
<div class="result dark" id="hOut" aria-live="polite"><strong id="hPct">+{pct:.1f}%</strong><span id="hTxt">{money(b - a)} more a year, about {money((b - a) / 12)} a month before tax.</span></div>
<p class="note">Compares gross pay before tax. Your take-home difference depends on taxes and how the package is split.</p>
</div></div>
<article class="prose">
<h2 class="x">How a salary hike is calculated</h2>
<p>The hike is the difference between the two salaries, as a share of what you earn now:</p>
<span class="formula">Hike % = (new salary − current salary) ÷ current salary × 100</span>
<p>For example, going from {money(a)} to {money(b)} a year is a difference of {money(b - a)}. Divide that by {money(a)} and multiply by 100, and the hike is {pct:.0f}%. Spread over twelve months, that is {money((b - a) / 12)} more a month before tax.</p>
<h2 class="x">Working out a new salary from a hike percentage</h2>
<span class="formula">New salary = current salary × (1 + hike % ÷ 100)</span>
<p>A {p}% hike on {money(a)} gives {money(a * (1 + p / 100))}: {money(a)} × 1.{p:02d}. Switch the calculator to "New salary from a hike %" to do this for your own numbers.</p>
<h2 class="x">What this number leaves out</h2>
<ul><li><b>Tax.</b> A higher salary can move part of your income into a higher tax band, so take-home pay usually rises by a smaller percentage than gross pay.</li>
<li><b>Variable pay.</b> Bonuses, commission and stock vest on conditions. Compare fixed pay first, then weigh the rest separately.</li>
<li><b>Benefits and costs.</b> Health cover, retirement contributions, commute and relocation can each be worth a noticeable share of a salary.</li></ul>
<h2 class="x">Is your hike good?</h2>
<p>That depends on your role, level, city and the market, so compare against real pay data rather than a rule of thumb. <a href="{link(r, PAGES["salary-company-research"][0])}">Salary research sites</a> such as Levels.fyi, Glassdoor and AmbitionBox show what people at the same level are paid.</p>
</article>
{list_cta(r)}'''
    write(path, f"Salary hike calculator: % increase between two salaries",
          "Free salary hike calculator. Find the percentage increase between your current salary and a new offer, or your new salary after a hike, in 11 currencies.",
          body, [crumb_ld, app_ld], kind="Calculator")

    # last working day
    path = CALCS["notice-period"]
    ex = date(YEAR + (1 if TODAY.month > 2 else 0), 3, 2)
    while ex.weekday() != 0:
        ex += timedelta(days=1)
    cal30 = ex + timedelta(days=29)
    def workdays(start, n):
        d, c = start, 0
        while True:
            if d.weekday() < 5:
                c += 1
                if c == n:
                    return d
            d += timedelta(days=1)
    wd30 = workdays(ex, 30)
    fmt = lambda d: f"{d.strftime('%A')} {d.day} {d.strftime('%B %Y')}"
    crumb_html, crumb_ld = crumbs(r, [("Calculators", "calculators/"), ("Last working day calculator", path)])
    app_ld = {"@context": "https://schema.org", "@type": "WebApplication", "name": "Last working day calculator", "url": f"{BASE}/{path}",
              "applicationCategory": "BusinessApplication", "operatingSystem": "Any", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
              "description": "Find your last working day from your resignation date and notice period, in calendar days or working days."}
    body = f'''{crumb_html}
{page_head("clock", "Last working day calculator", "Enter the day you resign and your notice period to see your last working day. Count in calendar days or in working days (Monday to Friday).", 0, save="c:notice-period")}
<div class="calcwrap"><div class="calc panel" style="margin-top:28px">
<div class="mode" role="group" aria-label="How is notice counted?"><button class="pill" type="button" data-unit="calendar" aria-pressed="true">Calendar days</button><button class="pill" type="button" data-unit="working" aria-pressed="false">Working days</button></div>
<div class="fields">
<label class="f">Resignation date<input class="inp" id="nDate" type="date" value="{ex.isoformat()}"></label>
<label class="f">Notice period (days)<input class="inp" id="nDays" type="number" min="1" max="730" value="30"></label>
</div>
<div class="seg" id="nPre"></div>
<div class="result dark" id="nOut" aria-live="polite"><strong id="nDay">{cal30.day} {cal30.strftime("%b %Y")}</strong><span id="nTxt">{cal30.strftime("%A")}.</span></div>
<p class="note">Your resignation date counts as day 1. Public holidays are not skipped in working-day mode.</p>
</div></div>
<article class="prose">
<h2 class="x">How the last working day is counted</h2>
<p>Most contracts count notice in calendar days, starting on the day you hand in your resignation. If you resign on {fmt(ex)} with 30 days' notice, that day is day 1 and your last working day is {fmt(cal30)}.</p>
<p>Some contracts count working days instead, skipping weekends. The same 30 days of notice from {fmt(ex)} then ends on {fmt(wd30)}.</p>
<h2 class="x">Check your own contract for</h2>
<ul><li><b>When the count starts.</b> Some employers start counting the day after you resign, which moves your last day one day later.</li>
<li><b>Calendar or working days.</b> The difference adds up: 30 working days is six weeks.</li>
<li><b>Notice in months.</b> "One month's notice" usually ends on the same date in the following month, not after exactly 30 days.</li>
<li><b>Buyout or garden leave.</b> Some employers let you pay to leave early or ask you to stay home on full pay until the notice ends.</li>
<li><b>Leave balance.</b> Unused annual leave may be paid out or set against your notice, depending on your contract and local law.</li></ul>
<h2 class="x">Typical notice periods</h2>
<p>They vary by country and level. In the US most jobs are at-will and two weeks is customary. In the UK and much of Europe, one to three months is common for salaried roles. In India, 30 to 90 days is common in tech. Your contract is what counts.</p>
</article>
{list_cta(r)}'''
    write(path, "Last working day calculator: notice period end date | Choomba",
          "Free notice period calculator. Find your last working day from your resignation date in calendar days or working days.",
          body, [crumb_ld, app_ld], kind="Calculator")

def list_page():
    path = "list-your-tool/"; r = "../"
    crumb_html, crumb_ld = crumbs(r, [("List your tool", path)])
    xh = CFG.get("x_handle", "").lstrip("@")
    def btn(label, cls, subject):
        # every plan goes to an X DM (or email until the handle is set); pricing is shared in the conversation
        if xh:
            xid = CFG.get("x_user_id", "")
            dm = f"https://x.com/messages/compose?recipient_id={xid}&text=" + f"Hi, I'd like a {subject.lower()} on Choomba.".replace(" ", "%20") if xid else f"https://x.com/{xh}"
            return f'<a class="pill {cls}" href="{e(dm)}" target="_blank" rel="noopener">{label}</a>'
        return f'<a class="pill {cls}" href="mailto:{e(CFG["email"])}?subject={subject.replace(" ", "%20")}">{label}</a>'
    plans = f'''<div class="plans">
<div class="plan card"><h2 class="h3">Free listing</h2><div class="p">Free</div><ul><li>Listed on the page for your category</li><li>Reviewed by hand, usually within a week</li><li>Link with UTM tags</li></ul>{btn("Submit for free", "", "Free listing")}</div>
<div class="plan panel"><h2 class="h3">Featured</h2><div class="p ask">Launch pricing, on request</div><ul><li>Pinned to the top of your category page</li><li>Highlighted card and Featured badge</li><li>Shown first in site search</li></ul>{btn("Message us", "o", "Featured listing")}</div>
<div class="plan dark"><h2 class="h3">Homepage slot</h2><div class="p ask">Launch pricing, on request</div><ul><li>One of three slots on the homepage</li><li>Seen by every visitor first</li><li>Three slots only</li></ul>{btn("Message us", "on", "Homepage slot")}</div></div>'''
    body = f'''{crumb_html}
{page_head("plus", "List your tool on Choomba", f"Built something for job seekers? Choomba lists {len(TOOLS)} tools across {len(PAGES) + 2} pages. Every outbound click carries UTM tags, so visits from Choomba show up in your analytics.", 0, upd="We're just launching, so early partners get launch pricing. Message us and we'll reply within a day.")}
<section class="sect">{plans}</section>
<p class="note" style="margin-top:20px">{f'DM <a href="https://x.com/{e(xh)}" target="_blank" rel="noopener">@{e(xh)}</a> on X, or email' if xh else "Email"} <a href="mailto:{e(CFG["email"])}">{e(CFG["email"])}</a> and we'll reply with launch pricing.</p>'''
    write(path, "List your tool on Choomba | Choomba", "Get your tool in front of job seekers: free listing, featured placement or a homepage slot.", body, [crumb_ld], kind="Page")

def saved_page():
    path = "saved/"; r = "../"
    crumb_html, _ = crumbs(r, [("Saved tools", path)])
    body = f'''{crumb_html}
{page_head("star", "Saved tools", "Tools you starred, kept in this browser only. Nothing is stored on a server.", 0, upd="Tap Save on any tool page, or the star on any listed site.")}
<div class="tools" id="savedList" style="margin-top:28px"><p>Loading your saved tools…</p></div>'''
    write(path, "Saved tools | Choomba", "Your saved job tools.", body, noindex=True)

def thanks_page():
    path = "thanks/"; r = "../"
    body = f'''{page_head("spark", "Thank you!", "Your support keeps Choomba free, ad-free and open source. A receipt is on its way to your email from Dodo Payments.", 0)}
<article class="prose" style="margin-top:28px" id="thx"><p id="thxMsg"></p>
<p>Want a shout-out? Reply to the receipt or message <a href="https://x.com/{e(CFG["x_handle"])}" target="_blank" rel="noopener">@{e(CFG["x_handle"])}</a> on X with your name or project, and you'll be listed as a sponsor.</p>
<p><a class="pill o" href="{link(r, "tools/")}">Back to the tools</a></p></article>
<script>(function(){{var q=new URLSearchParams(location.search),s=(q.get("status")||"").toLowerCase(),m=document.getElementById("thxMsg");
if(s&&s!=="succeeded"&&s!=="active"){{m.textContent="It looks like the payment didn't go through (status: "+s+"). Nothing was charged. You can try again from the Sponsor button.";}}
else{{m.textContent="Payment received. You're officially a Choomba sponsor.";try{{window.posthog&&posthog.capture("sponsor_paid",{{status:s||"unknown"}})}}catch(e){{}}}}
history.replaceState(null,"",location.pathname);}})();</script>'''
    write(path, "Thank you | Choomba", "Thanks for sponsoring Choomba.", body, noindex=True)

def privacy_page():
    path = "privacy/"; r = "../"
    crumb_html, crumb_ld = crumbs(r, [("Privacy", path)])
    body = f'''{crumb_html}
{page_head("check", "Privacy", "Short version: what you type and the files you open stay in your browser. We count visits to see which tools people use.", 0, upd="Updated 27 December 2026.")}
<article class="prose" style="margin-top:28px">
<h2 class="x">Your files and what you type</h2><p>Every tool runs in your browser. PDFs, photos, spreadsheets, resumes and the numbers you enter in calculators are processed on your device and are never uploaded. Saved tools and preferences are kept in your browser's local storage, which only you can see.</p>
<h2 class="x">What we measure</h2><p>We use PostHog to count page views and see which tools get used, so we know what to build next. PostHog runs in cookieless mode: no cookies and nothing stored on your device. Visitors are counted with a hash that PostHog makes on its servers and that can't be traced back to you.</p>
<ul><li><b>Recorded:</b> the page you opened, the site you came from, your country, device type, and events such as "used a tool", "added a file" (the count and file type, never its name or content), "saved a tool", "downloaded a result" (the file type only), "searched" (whether anything was found, never the words) or "clicked a listed site". If you use the "Did Choomba help you?" box, we also record your yes or no, and, only when you press Send, the ideas you picked and the message you wrote.</li>
<li><b>Never recorded:</b> anything you type into a tool, file names or contents, calculator inputs or results, search terms, and the data inside share links. Text on the page is masked before anything is sent, and the part of a link after # or ? is removed.</li>
<li><b>Not used:</b> session recordings, advertising cookies, or selling data to anyone.</li></ul>
<p>We also use Google Analytics to see how people find the site through Google Search. Outside the EU, UK and Switzerland it sets first-party cookies (named <code>_ga</code>) to count returning visitors. In the EU, UK and Switzerland it runs without cookies. Google's advertising features are switched off everywhere.</p>
<p>We respect your browser's Do Not Track setting. You can also switch measurement off for this browser:</p>
<p><button class="pill o" type="button" id="phToggle">Turn off measurement</button> <span class="note" id="phState" aria-live="polite"></span></p>
<h2 class="x">Links to other sites</h2><p>Links to listed sites carry UTM tags so their owners can see a visit came from here. Those sites have their own privacy policies.</p>
<h2 class="x">Contact</h2><p>Questions or a request about your data: <a href="mailto:{e(CFG["email"])}">{e(CFG["email"])}</a>.</p></article>'''
    write(path, "Privacy | Choomba", "How Choomba handles your data: tools run in your browser, files are never uploaded, and visits are counted without cookies.", body, [crumb_ld])

def not_found():
    body = f'''{page_head("search", "Page not found", "That page doesn't exist or has moved. Try search, or start from the homepage.", 0, upd="Error 404.")}
<div class="lost">{mascot.svg("sad", "pal big", "Choomba looking lost")}<p>Choomba scanned everywhere. Error 404: this page isn't here.</p></div>
<div class="linkrow"><a class="pill o" href="/">Go to the homepage</a><button class="pill openSearch" type="button">{ic("search")}Search tools</button></div>'''
    write("404.html", "Page not found | Choomba", "Page not found.", body, noindex=True, root_override="/")

def xcard():
    h = CFG.get("x_handle", "").lstrip("@")
    if not h:
        return ""
    return f'''<aside class="xcard panel" aria-label="Follow the maker on X"><div class="xtop"><span class="xav" aria-hidden="true">S</span><div><b>Sushil</b><a href="https://x.com/{e(h)}" target="_blank" rel="noopener me">@{e(h)}</a></div>
<svg class="xlogo" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.8-6.3L6.4 22H3.3l7.3-8.3L1 2h6.3l4.4 5.8L18.9 2Zm-1.1 18.1h1.7L6.3 3.8H4.5l13.3 16.3Z"/></svg></div>
<p>I'm building Choomba in public: a new free tool for 9-5 workers most weeks. Follow along, or tell me which tool you want next.</p>
<div class="xbtns"><a class="pill k" href="https://x.com/intent/follow?screen_name={e(h)}" target="_blank" rel="noopener">Follow @{e(h)}</a><a class="pill" href="https://x.com/{e(h)}" target="_blank" rel="noopener">Request a tool</a></div></aside>'''

def home():
    r = ""
    regions_n = len({t["region"] for t in TOOLS} - {"global", "remote"})
    free = sum(1 for t in TOOLS if t["pricing"] != "paid")
    featured = [t for t in TOOLS if t["featured"] or t["sponsored"]][:3]
    slots = []
    for i in range(3):
        if i < len(featured):
            t = featured[i]
            slots.append(f'<a class="slot card press" href="{e(t["link"])}" target="_blank" rel="noopener sponsored" data-slug="{e(t["slug"])}">{fav(t)}<span><b>{e(t["name"])}</b><small>{e(t["description"])}</small></span><span class="go">{ic("out")}</span></a>')
        else:
            slots.append(f'<a class="slot panel press" href="list-your-tool/" style="border-radius:22px"><span class="ph">{ic("plus")}</span><span><b>Your tool here</b><small>Homepage slot</small></span><span class="rb" aria-hidden="true">{ic("out")}</span></a>')
    cat_n = {k: len(xs) for k, _, _, xs in TOOL_CATS}
    first_icon = lambda k: next(TP[x]["icon"] for kk, _, _, xs in TOOL_CATS if kk == k for x in xs if x in TP)
    MODS = [("AI builders", "tools/#ai-builders", "bot", f"{cat_n['ai-builders']} tools"),
            ("AI video", "tools/#ai-video", "film", f"{cat_n['ai-video']} tools"),
            ("Pay and tax", "calculators/", "calc", f"{len(CALC_LIST)} calculators"),
            ("PDF tools", "tools/#pdf-tools", first_icon("pdf-tools"), f"{cat_n['pdf-tools']} tools"),
            ("Photos", "tools/#photos-and-images", first_icon("photos-and-images"), f"{cat_n['photos-and-images']} tools"),
            ("Excel and CSV", "tools/#excel-and-csv", "table", f"{cat_n['excel-and-csv']} tools"),
            ("Resume", "tools/#resume-and-linkedin", first_icon("resume-and-linkedin"), f"{cat_n['resume-and-linkedin']} tools"),
            ("Interviews", "tools/#interviews-and-emails", "mic", f"{cat_n['interviews-and-emails']} tools"),
            ("Leave", "tools/#leave-and-dates", "cal", f"{cat_n['leave-and-dates']} tools"),
            ("Office fun", "tools/#office-fun", "gift", f"{cat_n['office-fun']} tools"),
            ("Job boards", "job-boards/", "briefcase", f"{N_JOB} sites"),
            ("All tools", "tools/", "spark", f"{N_FREE} free tools")]
    quick = [("WhatsApp sound stickers", "tools/whatsapp-sound-sticker-maker/"), ("Repo to prompt", "tools/repo-to-prompt/"), ("Token counter", "tools/llm-token-counter/"), ("Last frame of a video", "tools/video-last-frame/"), ("Long weekends 2027", "tools/long-weekend-planner/"), ("Secret Santa", "tools/secret-santa-generator/"), ("ATS checker", "tools/ats-resume-checker/"), ("Interview practice", "tools/interview-practice/"), ("Job boards", "job-boards/"), ("Remote jobs", "job-boards/remote/"), ("Resume builders", "resume-builders/"), ("Mock interviews", "mock-interviews/"),
             ("Internships", "internships/"), ("Coding prep", "coding-interview-prep/"), ("Salary data", "salary-research/")]
    stage_link = {"find": "job-boards/", "profile": "resume-builders/", "prepare": "mock-interviews/", "offer": "salary-research/"}
    stage_d = {"find": "Job boards by country and industry, remote work, internships and auto-apply.", "profile": "Resume, ATS checks, LinkedIn and portfolio.",
               "prepare": "Mock interviews, coding, system design, aptitude tests.", "offer": "Salary data and company research."}
    steps = "".join(f'<a class="step card press" href="{stage_link[s["slug"]]}" style="--c:{STAGE_C[s["slug"]]};text-decoration:none"><span class="n"><i>{i + 1}</i>{sum(1 for t in TOOLS if t["stage"] == s["slug"])} tools</span><h3 class="x">{e(s["name"])}</h3><p>{stage_d[s["slug"]]}</p></a>' for i, s in enumerate(STAGES))
    folders = [("job-boards/", "Job boards", N_JOB, "job-boards"), ("job-boards/remote/", "Remote and freelance", len(in_cat("remote-freelance")), "remote-freelance")]
    folders += [(PAGES[c["slug"]][0], PAGES[c["slug"]][1], len(in_cat(c["slug"])), c["slug"]) for c in CATS if c["slug"] in PAGES]
    folder_html = "".join(f'<a class="fold card press" href="{p}" style="--c:{STYLE[s][0]}"><div class="r">{sq(s)}<small>{n} tools</small></div><h3>{e(name)}</h3></a>' for p, name, n, s in folders)
    regions = "".join(f'<a class="pill" href="{p}">{e(REGION_PAGE[k][1].replace("the ", ""))}</a>' for k, p in REGION_PAGES.items())
    body = f'''<div class="hero">
<div><div class="h1w"><h1 class="x">Everything you need to survive a 9-5 job.</h1>
<ul class="promise" aria-label="What you get"><li>{ic("check")}100% free</li><li>{ic("check")}No sign-up</li><li>{ic("check")}Runs in your browser. Files never uploaded</li></ul>
<div class="stats"><div><span>Free tools</span><b>{N_FREE}</b></div><div><span>Calculators</span><b>{len(CALC_LIST)}</b></div><div><span>Job boards</span><b>{N_JOB}</b></div><div><span>Countries</span><b>{len(COUNTRIES)}</b></div><div><span>Sites listed</span><b>{len(TOOLS)}</b></div></div></div>
<div class="finder-wrap"><button class="perch" type="button" id="palBtn" data-n="{N_FREE}" aria-label="Say hi to Choomba">{PAL_SVG}</button><p class="bubble" id="palSay" role="status" hidden></p><div class="stamp x" aria-hidden="true">Free forever</div>
<div class="console"><form class="finder" id="finder" role="search"><div class="con-in">
<div class="con-bar" aria-hidden="true"><span class="dots"><i></i><i></i><i></i></span><span class="con-path">choomba://toolbox</span><span class="con-on">{N_FREE} tools online</span></div>
<div class="con-body"><h2 class="x">One toolbox for your whole 9-5.</h2>
<p class="lede" style="color:inherit">Tools for AI builders and AI video, payslip and tax calculators for {len(COUNTRIES)} countries, PDF and photo tools, resume and interview help, leave planning and office fun. Plus {N_JOB} job boards for when you're ready to move.</p>
<label class="sbox"><span class="sr">Search tools</span><span class="prompt" aria-hidden="true">&gt;</span><input id="heroQ" type="search" placeholder="Try “merge PDF” or “take-home pay”" autocomplete="off"><button class="pill k" type="submit">Search</button></label>
<nav class="mods" aria-label="What's inside">{"".join(f'<a class="mod" href="{p}">{ic(i)}<b>{e(n)}</b><small>{c}</small></a>' for n, p, i, c in MODS)}</nav></div></div></form></div></div></div>
<div class="side-col"><div class="spons" id="advertise"><h2>{"Featured tools" if featured else "Sponsor slots open"}</h2><div class="spons">{"".join(slots)}</div></div>{xcard()}</div>
</div>
<section aria-labelledby="toolsH"><div class="hd"><h2 class="x" id="toolsH">Free tools for every working day</h2><p>The things other sites put behind a monthly plan. Use them right here, as often as you like.</p></div><div class="cats">{"".join(tile("", x) for x in HOME_PICKS)}</div><div class="actions" style="margin-top:22px">{"".join(f'<a class="pill" href="tools/#{k}">{e(n)}</a>' for k, n, _, _ in TOOL_CATS)}<a class="pill k" href="tools/">See all {N_FREE} tools</a></div></section>
<section aria-labelledby="pathH"><div class="hd"><h2 class="x" id="pathH">Your job hunt in four steps</h2><p>Jump to the stage you're at.</p></div><div class="path">{steps}</div></section>
<section aria-labelledby="catH"><div class="hd"><h2 class="x" id="catH">Browse {len(TOOLS)} tools</h2><p>Picked by hand and filed into folders. Open one to see its tools.</p></div><div class="cats">{folder_html}</div>
<div class="linkrow" style="margin-top:28px"><h2>Job boards by country</h2>{regions}</div></section>
'''
    ld = [{"@context": "https://schema.org", "@type": "WebSite", "name": "Choomba", "url": f"{BASE}/",
           "description": "Free career tools for people who work a 9-5: resume, interview, offer and notice-period tools, plus hand-picked job boards."}]
    write("", "Choomba: everything you need to survive a 9-5 job", f"{N_FREE} free tools for 9-5 workers: take-home pay and pension calculators, PDF and photo tools, an ATS resume checker, a 2027 leave planner and Secret Santa. No sign-up.", body, ld)

# ---------------------------------------------------------------- free tools
LIBS = {"ai": ["assets/tools/_ai.js"], "gifenc": ["assets/vendor/gifenc.min.js"], "kit": [], "lame": ["assets/vendor/lame.min.js"],
        "pdf-lib": ["assets/vendor/pdf-lib.min.js"], "pdfjs": ["assets/vendor/pdfjs/pdf.min.js"], "jszip": ["assets/vendor/jszip.min.js"],
        "xlsx": ["assets/vendor/xlsx.min.js"], "pay": ["assets/tools/_pay.js"], "holidays": ["assets/tools/_holidays.js"], "jspdf": ["assets/vendor/jspdf.umd.min.js", "assets/vendor/jspdf.plugin.autotable.min.js"]}
CALC_T = {"salary-hike": ("Salary hike calculator", "Percentage increase between two salaries, or a new salary from a hike, in 11 currencies.", "trend", "#9FE3B9"),
          "notice-period": ("Last working day calculator", "When your notice period ends, in calendar or working days.", "clock", "#FFD43B")}

def tile(r, x, label=True, h="h3"):
    """Tile for a tool slug or a "calc:" item. The corner label shows its category."""
    if x.startswith("calc:"):
        k = x[5:]; name, desc, icon, color = CALC_T[k]; href = link(r, CALCS[k])
    else:
        t = TP[x]; name, icon, color = t["name"], t["icon"], t["color"]; href = link(r, "tools/" + x + "/")
        desc = t.get("tile") or t["intro"].split(". ")[0].rstrip(".") + "."
    tag = f'<small>{e(CAT_OF[x])}</small>' if label else ""
    return (f'<a class="fold card press" href="{href}" style="--c:{color}"><div class="r"><span class="sq" style="--c:{color}">{ic(icon)}</span>{tag}</div>'
            f'<{h}{" class=\"h3\"" if h != "h3" else ""}>{e(name)}</{h}><p>{e(desc)}</p></a>')

def tool_tile(r, t, base="tools/"):
    return tile(r, t["slug"])

def calc_tiles(r):
    return tile(r, "calc:salary-hike") + tile(r, "calc:notice-period")

def tool_page(t):
    path = f'tools/{t["slug"]}/'
    r = "../../"
    crumb_html, crumb_ld = crumbs(r, [("Tools", "tools/"), (t["name"], path)])
    if t.get("app") == "sticker":
        import sticker_app
        app_ld = {"@context": "https://schema.org", "@type": "WebApplication", "name": "Sticker Studio: WhatsApp sound sticker maker", "url": f"{BASE}/{path}",
                  "applicationCategory": "MultimediaApplication", "operatingSystem": "Any", "browserRequirements": "Requires JavaScript",
                  "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "description": t["desc"]}
        scripts = [x for lib in t["libs"] for x in LIBS[lib]] + ["assets/tools/_kit.js", "assets/tools/sound-sticker.js"]
        write(path, t["title"], t["desc"], sticker_app.body(r, link(r, ""), link(r, "tools/"), sponsor_btn("studio", "Sponsor")), [crumb_ld, app_ld], kind=CAT_OF[t["slug"]],
              scripts=scripts, og=t["slug"], bare_css=["assets/tools/sticker-studio.css"])
        return
    app_ld = {"@context": "https://schema.org", "@type": "WebApplication", "name": t["name"], "url": f"{BASE}/{path}",
              "applicationCategory": "BusinessApplication", "operatingSystem": "Any", "browserRequirements": "Requires JavaScript",
              "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "description": t["desc"], **({"dateModified": "2026-12-04"} if t.get("ctry") else {})}
    head = (f'<header class="phead"><span class="sq" style="--c:{t["color"]}">{ic(t["icon"])}</span><h1 class="x">{e(t["h1"])}</h1>{save_btn("t:" + t["slug"])}</header>'
            f'<p class="intro">{e(t["intro"])}</p>')
    if t.get("ctry"):
        links = "".join(f'<a class="pill{" on" if s == t["slug"] else ""}" href="../{s}/" data-reg="{reg}"{" aria-current=\"page\"" if s == t["slug"] else ""}>{e(c)}</a>' for c, s, reg in COUNTRY_GROUPS[t["ctry"]])
        head += f'<nav class="ctry" aria-label="This tool in other countries"><span>Your country:</span>{links}</nav>'
    rel = "".join(tile(r, x) for x in t["related"])
    all_tile = (f'<a class="fold card press" href="{link(r, "tools/")}" style="--c:var(--lav)"><div class="r"><span class="sq" style="--c:var(--lav)">{ic("spark")}</span>'
                f'<small>{N_FREE} tools</small></div><h3>All tools</h3><p>Office fun, leave, salary, resume, LinkedIn and interview tools.</p></a>')
    body = "\n".join([
        crumb_html, head, t["widget"],
        f'<article class="prose">{t["guide"]}{"" if not t.get("ctry") or "Rules checked" in t["guide"] else f'<p class="note">Rules checked {RULES_CHECKED}. Rates and limits change most years, so check the official source before you rely on the numbers.</p>'}</article>',
        f'<section class="related" aria-labelledby="relH"><h2 class="x" id="relH">More tools</h2><p class="sub2">Free, and they run in your browser.</p><div class="cats">{rel}{all_tile}</div></section>',
        list_cta(r)])
    scripts, extra = [], {}
    if t.get("vendor_pdf"):
        scripts.append("assets/vendor/pdfjs/pdf.min.js")
        extra = {"pdfWorker": "assets/vendor/pdfjs/pdf.worker.min.js", "samplePdf": "assets/samples/two-column-resume.pdf"}
    libs = t.get("libs")
    if libs is not None:
        for lib in libs:
            scripts += LIBS[lib]
            if lib == "pdfjs": extra = {"pdfWorker": "assets/vendor/pdfjs/pdf.worker.min.js"}
        scripts.append("assets/tools/_kit.js")
    scripts.append(f'assets/tools/{t.get("script", t["slug"])}.js')
    write(path, t["title"] + " | Choomba", t["desc"], body, [crumb_ld, app_ld], kind=CAT_OF[t["slug"]], scripts=scripts, mh_extra=extra, og=t["slug"])

def tools_hub():
    path = "tools/"; r = "../"
    crumb_html, crumb_ld = crumbs(r, [("Tools", path)])
    jump = "".join(f'<a class="pill" href="#{k}">{e(n)}</a>' for k, n, _, _ in TOOL_CATS)
    secs = [f'<section class="sect" id="{k}"><h2 class="x">{e(n)}</h2><p>{e(d)}</p><div class="cats">{"".join(tile(r, x, label=False) for x in xs)}</div></section>' for k, n, d, xs in TOOL_CATS]
    intro = (f"Stop paying for petty work tools. {N_FREE} tools for people who work a 9-5, all free: merge and compress PDFs, make a passport photo, "
             "work out your PF and gratuity, plan your leave, run the office Secret Santa and test your resume.")
    body = "\n".join([crumb_html, page_head("spark", "Tools for your 9-5", intro, 0, extra=f'<nav class="chiprow jump" aria-label="Tool categories">{jump}</nav>',
                                             upd="Every tool runs in your browser. No sign-up, and nothing you type is uploaded."), "".join(secs), list_cta(r)])
    items = [x for _, _, _, xs in TOOL_CATS for x in xs]
    url = lambda x: f"{BASE}/{CALCS[x[5:]]}" if x.startswith("calc:") else f"{BASE}/tools/{x}/"
    nm = lambda x: CALC_T[x[5:]][0] if x.startswith("calc:") else TP[x]["name"]
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": "Tools for your 9-5", "url": f"{BASE}/{path}",
          "mainEntity": {"@type": "ItemList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": nm(x), "url": url(x)} for i, x in enumerate(items)]}}
    write(path, f"{N_FREE} free tools for 9-5 workers ({YEAR}) | Choomba",
          f"{N_FREE} free tools for people who work a 9-5: office Secret Santa, long weekend planner, meeting cost, salary hike, real hourly wage, ATS resume checker and interview practice.",
          body, [crumb_ld, ld], kind="Tools")

# ---------------------------------------------------------------- share images (1200x630) for link previews
OG_HOOK = {"secret-santa-generator": "Draw names. Everyone gets a private link.", "long-weekend-planner": "Turn 10 leave days into a month off.",
           "work-wrapped": "Your year at work, in numbers.", "meeting-cost-calculator": "Could this meeting have been an email?",
           "real-hourly-wage-calculator": "What you really earn per hour."}

def og_images(out):
    from PIL import Image, ImageDraw, ImageFont
    out.mkdir(parents=True, exist_ok=True)
    fdir = ROOT / "scripts" / "fonts"
    F = lambda w, s: ImageFont.truetype(str(fdir / f"outfit-latin-{w}-normal.woff"), s)
    def card(name, title, hook, color):
        im = Image.new("RGB", (1200, 630), "#FFF8EC"); d = ImageDraw.Draw(im)
        d.rounded_rectangle((58, 58, 1150, 580), 44, fill="#000"); d.rounded_rectangle((48, 48, 1140, 570), 44, fill=color, outline="#000", width=6)
        d.text((100, 100), "choomba.site", font=F(600, 34), fill="#000")
        mascot.paste(im, "idle", (916, 362), 12)
        size = 92
        while size > 48:
            f = F(800, size); words, lines, cur = title.split(), [], ""
            for w in words:
                t = (cur + " " + w).strip()
                if d.textlength(t, font=f) > 960 and cur: lines.append(cur); cur = w
                else: cur = t
            lines.append(cur)
            if len(lines) <= 2: break
            size -= 6
        y = 175
        for l in lines: d.text((96, y), l, font=f, fill="#000"); y += int(size * 1.08)
        d.text((100, y + 24), hook, font=F(600, 40), fill="#000")
        d.rounded_rectangle((100, 466, 100 + d.textlength("Free, no sign-up", font=F(600, 30)) + 56, 528), 31, fill="#121014")
        d.text((128, 478), "Free, no sign-up", font=F(600, 30), fill="#DDF35A")
        im.save(out / f"{name}.png", optimize=True)
    # favicons from the mascot
    (OUT / "favicon.svg").write_text(mascot.svg("head", "", "Choomba"))
    (OUT / "assets" / "sticker").mkdir(parents=True, exist_ok=True); mascot.png(OUT / "assets" / "sticker" / "robot.png", 320, "idle")
    for mood in ("happy", "sad"):  # used by the support popup in app.js
        (OUT / "assets" / f"choomba-{mood}.svg").write_text(mascot.svg(mood, "", "Choomba"))
    mascot.png(OUT / "favicon-32.png", 32, "head")
    mascot.png(OUT / "favicon-48.png", 48, "head")
    # favicon.ico at the root: browsers and Google ask for /favicon.ico before reading <link rel="icon">
    from PIL import Image as _I
    mascot.png(OUT / "_fav256.png", 256, "head")
    _I.open(OUT / "_fav256.png").save(OUT / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
    (OUT / "_fav256.png").unlink()
    mascot.png(OUT / "apple-touch-icon.png", 180, "head", bg="#CDB6F2", pad=2)
    card("default", "Everything you need to survive a 9-5 job.", "Get hired, get paid, get time off. All free.", "#CDB6F2")
    for t in TOOL_PAGES:
        card(t["slug"], t["name"], OG_HOOK.get(t["slug"], "Free, and it runs in your browser."), t["color"])

# ---------------------------------------------------------------- build
def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "assets").mkdir(parents=True)
    css = (SRC / "styles.css").read_text() + "\n.h4{margin:0;font-size:18px;font-weight:700;line-height:1.2}.h4 a{text-decoration:none}.h4 a::after{content:\"\";position:absolute;inset:0;border-radius:18px}.h3{margin:0;font-size:19px;line-height:1.2}.tw{font-size:13px!important;color:var(--muted)}.sub2{margin:0 0 18px;color:var(--muted)}\n"
    (OUT / "assets" / "styles.css").write_text(css)
    shutil.copy(SRC / "app.js", OUT / "assets" / "app.js")
    shutil.copytree(SRC / "tools", OUT / "assets" / "tools")
    shutil.copytree(SRC / "vendor", OUT / "assets" / "vendor")
    if (SRC / "samples").exists():
        shutil.copytree(SRC / "samples", OUT / "assets" / "samples")
    missing = [t["slug"] for t in TOOL_PAGES if not (SRC / "tools" / f'{t.get("script", t["slug"])}.js').exists()]
    assert not missing, f"missing tool scripts: {missing}"

    og_images(OUT / "assets" / "og")
    home()
    job_boards_hub(); remote_page()
    for reg in REGION_PAGES: region_page(reg)
    for k in IND_PAGES: industry_page(k)
    for slug in PAGES: category_page(slug)
    tools_hub()
    for t in TOOL_PAGES: tool_page(t)
    calc_pages(); list_page(); saved_page(); privacy_page(); thanks_page(); not_found()

    index = {"tools": [{"slug": t["slug"], "name": t["name"], "link": t["link"], "url": t["url"], "cat": CAT[t["category"]]["name"],
                        "desc": t["description"], "c": STYLE[t["category"]][0], "featured": t["featured"],
                        "text": " ".join([t["name"], t["description"], " ".join(t["tags"]), CAT[t["category"]]["name"], REG[t["region"]], t["country"], IND.get(t["industry"], "")]).lower()}
                       for t in sorted(TOOLS, key=lambda t: not t["featured"])],
             "pages": SEARCH_PAGES,
             "mine": [{"k": "t:" + t["slug"], "name": t["name"], "path": "tools/" + t["slug"] + "/", "desc": t.get("tile") or t["intro"], "icon": t["icon"], "c": t["color"], "cat": CAT_OF.get(t["slug"], "")} for t in TOOL_PAGES]
                     + [{"k": "c:" + k, "name": v[0], "path": CALCS[k], "desc": v[1], "icon": v[2], "c": v[3], "cat": "Calculators"} for k, v in CALC_T.items()]}
    (OUT / "tools.json").write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")))
    urls = "".join(f"<url><loc>{BASE}/{p}</loc><lastmod>{TODAY.isoformat()}</lastmod></url>" for p in SITEMAP)
    (OUT / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>\n')
    (OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n")
    # Cloudflare Pages: security headers, caching, and keep the *.pages.dev preview copy out of Google
    (OUT / "_headers").write_text("""/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: camera=(self), microphone=(self), geolocation=()

/assets/vendor/*
  Cache-Control: public, max-age=31536000, immutable

/assets/og/*
  Cache-Control: public, max-age=86400

https://:project.pages.dev/*
  X-Robots-Tag: noindex

https://:version.:project.pages.dev/*
  X-Robots-Tag: noindex
""")
    print(f"Built {len(SITEMAP)} indexable pages + saved + 404 into public/ ({len(TOOLS)} tools)")

if __name__ == "__main__":
    main()
