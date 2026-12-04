"""Batch 3: country versions of the pay rules (end-of-service pay and retirement contributions)."""

def num(id_, label, value, step="any", mn="0", mx=None, extra=""):
    return f'<label class="f">{label}<input class="inp" type="number" id="{id_}" value="{value}" min="{mn}"{f" max={chr(34)}{mx}{chr(34)}" if mx else ""} step="{step}"{extra}></label>'

def result(id_="rt", label=""):
    return (f'<div class="score dark"><div>{f"<p style={chr(34)}margin:0{chr(34)}>{label}</p>" if label else ""}<h2 class="x" id="{id_}Head"></h2><p id="{id_}Sub"></p></div></div>'
            f'<div class="counters" id="{id_}Stats"></div><p class="note" id="{id_}Note"></p>')

PROJ = (num("rtAge", "Your age", 30, "1", "16", "80") + num("rtRet", "Retire at", 65, "1", "17", "85") + num("rtBal", "Balance today", 0)
        + num("rtReturn", "Yearly return (%)", 6, "0.5", "0", "20") + num("rtGrow", "Yearly pay rise (%)", 3, "0.5", "0", "20"))
TABLE = '<div class="tbl" id="rtTable"></div>'
NOT_ADVICE = "<p>An estimate to help you plan, not financial advice. Returns aren't guaranteed and the limits change most years.</p>"

def rt(country, fields, extra_note=""):
    return f'''<div class="tool-ui" id="try"><div id="rtTool" data-country="{country}" hidden></div>
<div class="three">{fields}</div>{result()}{TABLE}{extra_note}</div>'''

COUNTRY_PAGES = [
# ------------------------------------------------------------------ end of service
dict(slug="uae-gratuity-calculator", icon="coins", color="#FFD43B", name="UAE gratuity calculator", h1="UAE gratuity calculator",
  title="UAE gratuity calculator 2026: end-of-service pay under the new labour law", tile="End-of-service gratuity under UAE Labour Law: 21 then 30 days a year.", ctry="eos", libs=["pay"],
  desc="Work out your UAE end-of-service gratuity under Federal Decree-Law 33 of 2021: 21 days' basic pay a year for the first five years, 30 days after that, capped at two years' pay. Free.",
  intro="Enter your basic salary and your dates to see the end-of-service gratuity you're owed under the UAE Labour Law, whether you resign or are let go.",
  widget=f'''<div class="tool-ui" id="try"><div class="three">{num("ugBasic", "Basic salary a month (AED)", 10000)}<label class="f">Joining date<input class="inp" type="date" id="ugStart" value="2019-03-01"></label><label class="f">Last working day<input class="inp" type="date" id="ugEnd"></label></div>
<div class="three">{num("ugUnpaid", "Unpaid leave days (not counted)", 0, "1")}</div>{result("ug", "Your gratuity")}</div>''',
  guide='''<h2 class="x">How UAE gratuity is calculated</h2><p>Under Article 51 of Federal Decree-Law No. 33 of 2021, private-sector employees who complete at least one year of continuous service get:</p><ul><li><b>21 days' basic salary</b> for each of the first five years.</li><li><b>30 days' basic salary</b> for each year after that.</li><li>Part-years count in proportion. Unpaid leave isn't counted.</li><li>The total can't be more than <b>two years' basic salary</b>.</li></ul><p>A day's pay is your monthly basic salary divided by 30. Allowances such as housing and transport don't count.</p>
<h2 class="x">Resigning vs being let go</h2><p>Since the new law took effect in February 2022, you get the full amount whether you resign or your employer ends the contract, as long as you've completed a year. The old cuts for resigning early no longer apply.</p>
<p>Free zones such as DIFC and ADGM have their own rules, and UAE nationals are covered by the pension system instead. This is an estimate, not legal advice.</p>''',
  related=["gratuity-calculator", "calc:notice-period"]),
dict(slug="uk-redundancy-pay-calculator", icon="coins", color="#7CD3FF", name="UK redundancy pay calculator", h1="UK statutory redundancy pay calculator",
  title="UK redundancy pay calculator 2026/27: £751 weekly cap", tile="Statutory redundancy pay from your age, years of service and weekly pay.", ctry="eos", libs=["pay"], script="redundancy-pay",
  desc="Work out your statutory redundancy pay in the UK from your age, years of service and weekly pay, with the £751 weekly cap from 6 April 2026 (£783 in Northern Ireland). Free.",
  intro="See the minimum redundancy pay the law says you're owed, based on your age, your years with the employer and your weekly pay.",
  widget=f'''<div class="tool-ui" id="try"><div id="rpTool" data-country="uk" hidden></div><div class="three">{num("rpAge", "Your age now", 35, "1", "16", "80")}{num("rpYears", "Full years with this employer", 6, "1", "0", "60")}{num("rpWeek", "Weekly pay before tax (£)", 700)}</div>
<div class="three"><label class="f">Where you work<select class="inp" id="rpRegion"><option value="gb">England, Scotland or Wales</option><option value="ni">Northern Ireland</option></select></label></div>{result("rp", "Statutory redundancy pay")}</div>''',
  guide='''<h2 class="x">How statutory redundancy pay works</h2><p>You need at least 2 full years with your employer. For each full year, counting back from the most recent:</p><ul><li>half a week's pay for each year you were <b>under 22</b>,</li><li>one week's pay for each year you were <b>22 to 40</b>,</li><li>one and a half weeks' pay for each year you were <b>41 or older</b>.</li></ul><p>Only the last 20 years count. Weekly pay is capped at £751 for redundancies on or after 6 April 2026 (£783 in Northern Ireland), so the most anyone can get is £22,530.</p>
<h2 class="x">Tax and extras</h2><p>The first £30,000 of redundancy pay is usually tax-free. Your employer may offer more than the statutory amount (enhanced redundancy pay), and your notice pay and unused holiday are paid on top. This is an estimate, not legal advice.</p>''',
  related=["uk-pension-calculator", "calc:notice-period"]),
dict(slug="australia-redundancy-pay-calculator", icon="coins", color="#9FE3B9", name="Australia redundancy pay calculator", h1="Australia redundancy pay calculator",
  title="Redundancy pay calculator Australia: NES weeks by years of service", tile="Minimum redundancy pay under the National Employment Standards.", ctry="eos", libs=["pay"], script="redundancy-pay",
  desc="Work out your minimum redundancy pay in Australia under the National Employment Standards: 4 to 16 weeks' pay depending on your years of service. Checks the small business and casual rules. Free.",
  intro="Find the minimum redundancy pay under the National Employment Standards (NES), from your years of service and your weekly base pay.",
  widget=f'''<div class="tool-ui" id="try"><div id="rpTool" data-country="au" hidden></div><div class="three">{num("rpYears", "Years of continuous service", 4, "1", "0", "60")}{num("rpMonths", "Extra months", 3, "1", "0", "11")}{num("rpWeek", "Weekly base pay before tax ($)", 1800)}</div>
<div class="actions"><label class="tick"><input type="checkbox" id="rpSmall"> My employer has fewer than 15 employees</label><label class="tick"><input type="checkbox" id="rpCasual"> I'm a casual employee</label></div>{result("rp", "Minimum redundancy pay")}</div>''',
  guide='''<h2 class="x">NES redundancy pay</h2><p>If your employer has 15 or more employees and your job is made redundant, the National Employment Standards set a minimum number of weeks' pay at your base rate for your ordinary hours:</p><ul><li>1 to 2 years: 4 weeks · 2 to 3 years: 6 weeks · 3 to 4 years: 7 weeks · 4 to 5 years: 8 weeks</li><li>5 to 6 years: 10 weeks · 6 to 7 years: 11 weeks · 7 to 8 years: 13 weeks · 8 to 9 years: 14 weeks</li><li>9 to 10 years: 16 weeks · 10 years or more: 12 weeks (because long service leave kicks in)</li></ul>
<h2 class="x">Who misses out</h2><p>Employees of small businesses (fewer than 15 staff), casuals, and people with less than a year of service don't get NES redundancy pay, though your award or agreement might give you more. Base pay leaves out overtime, bonuses and allowances. This is an estimate, not legal advice.</p>''',
  related=["super-calculator", "calc:notice-period"]),
# ------------------------------------------------------------------ retirement
dict(slug="401k-calculator", icon="trend", color="#7CD3FF", name="401(k) calculator", h1="401(k) calculator",
  title="401(k) calculator 2026: employer match and the $24,500 limit", tile="Your 401(k) at retirement, with employer match and 2026 limits.", ctry="retire", libs=["pay"], script="retirement",
  desc="Project your 401(k) balance at retirement with your contribution, your employer's match and the 2026 IRS limits: $24,500, plus $8,000 catch-up at 50 and $11,250 at 60 to 63. Free.",
  intro="See what your 401(k) could grow to, whether you're getting your full employer match, and how close you are to this year's limit.",
  widget=rt("us", num("rtSalary", "Yearly salary ($)", 85000) + num("rtPct", "You contribute (% of pay)", 6, "0.5", "0", "100") + num("rtMatch", "Employer matches (%)", 50, "5", "0", "200")
     + num("rtUpTo", "…of your pay up to (%)", 6, "0.5", "0", "100") + PROJ),
  guide='''<h2 class="x">2026 401(k) limits</h2><ul><li>You can put in up to <b>$24,500</b> of your pay.</li><li>Aged 50 or over: an extra <b>$8,000</b> catch-up.</li><li>Aged 60 to 63: a higher catch-up of <b>$11,250</b> instead.</li><li>If you earned more than $150,000 in FICA wages in 2025, catch-up contributions must go in as Roth (after-tax).</li></ul>
<h2 class="x">Don't leave the match behind</h2><p>A common match is 50% of what you put in, up to 6% of your pay. If you only contribute 3%, you miss half of the free money. Raise your contribution to at least the match limit before anything else.</p>''' + NOT_ADVICE,
  related=["hourly-to-salary", "real-hourly-wage-calculator"]),
dict(slug="uk-pension-calculator", icon="trend", color="#B48CFF", name="UK workplace pension calculator", h1="UK workplace pension calculator",
  title="UK workplace pension calculator 2026/27: auto-enrolment contributions", tile="Auto-enrolment pension contributions and what your pot could grow to.", ctry="retire", libs=["pay"], script="retirement",
  desc="Work out your auto-enrolment pension contributions for 2026/27 on qualifying earnings between £6,240 and £50,270, what they cost after tax relief, and what your pot could grow to. Free.",
  intro="See what goes into your workplace pension each year, what it really costs you after tax relief, and what your pot could be worth when you retire.",
  widget=rt("uk", num("rtSalary", "Yearly salary (£)", 38000) + num("rtPct", "You pay (%)", 5, "0.5", "0", "100") + num("rtEr", "Employer pays (%)", 3, "0.5", "0", "100")
     + '<label class="f">Worked out on<select class="inp" id="rtBasis"><option value="qe">Qualifying earnings (£6,240 to £50,270)</option><option value="full">My full salary</option></select></label>' + PROJ.replace('value="65"', 'value="67"')),
  guide='''<h2 class="x">Auto-enrolment minimums for 2026/27</h2><p>If you earn over £10,000 a year, your employer must enrol you. At least <b>8%</b> of your <b>qualifying earnings</b> (the part of your pay between £6,240 and £50,270) must go in, with at least <b>3%</b> from your employer. Your 5% includes tax relief.</p>
<h2 class="x">Tax relief</h2><p>Pension contributions get tax relief at your highest rate. On a basic-rate taxpayer's "relief at source" scheme, every £100 that goes in costs you £80. Higher-rate taxpayers can claim more back through self-assessment. Many employers also offer salary sacrifice, which saves National Insurance too.</p>''' + NOT_ADVICE,
  related=["uk-redundancy-pay-calculator", "real-hourly-wage-calculator"]),
dict(slug="super-calculator", icon="trend", color="#FF9F5A", name="Australia super calculator", h1="Australian super calculator",
  title="Super calculator 2026-27: 12% super guarantee and the $32,500 cap", tile="Super at retirement with the 12% guarantee and salary sacrifice.", ctry="retire", libs=["pay"], script="retirement",
  desc="Project your Australian superannuation with the 12% super guarantee, salary sacrifice and the $32,500 concessional cap for 2026-27, after 15% contributions tax. Free.",
  intro="See what your super could grow to with the 12% your employer pays plus any salary sacrifice, and how close you are to the concessional cap.",
  widget=rt("au", num("rtSalary", "Yearly salary, not including super ($)", 95000) + num("rtExtra", "Extra salary sacrifice a year ($)", 0) + PROJ.replace('value="65"', 'value="67"')),
  guide='''<h2 class="x">Super rules for 2026-27</h2><ul><li><b>Super guarantee:</b> your employer pays at least 12% of your qualifying earnings.</li><li><b>Maximum contribution base:</b> employers only have to pay it on earnings up to $270,830 a year.</li><li><b>Concessional cap:</b> $32,500 a year, covering your employer's super plus any salary sacrifice. Contributions above it are taxed more.</li><li>Concessional contributions are taxed at 15% when they go into your fund.</li></ul>
<p>From 1 July 2026, under Payday Super, employers pay super at the same time as wages. Check your fund statement to make sure it's arriving.</p>''' + NOT_ADVICE,
  related=["australia-redundancy-pay-calculator", "hourly-to-salary"]),
dict(slug="cpf-contribution-calculator", icon="trend", color="#FF5C8A", name="Singapore CPF calculator", h1="CPF contribution calculator",
  title="CPF contribution calculator 2026 and 2027: take-home pay after CPF", tile="Your CPF, your employer's share and take-home pay, with 2027 rates.", ctry="retire", libs=["pay"], script="retirement",
  desc="Work out your monthly CPF contribution, your employer's share and your take-home pay in Singapore, with the 2026 rates, the new 2027 rates for senior workers and the $8,000 wage ceiling. Free.",
  intro="See how much CPF comes off your salary each month, what your employer adds, and what you take home, including the new rates from January 2027.",
  widget=f'''<div class="tool-ui" id="try"><div id="rtTool" data-country="sg" hidden></div><div class="three">{num("rtSalary", "Monthly salary (S$)", 6000)}{num("rtAge", "Your age", 35, "1", "15", "99")}<label class="f">Year<select class="inp" id="rtYear"><option value="2026">2026</option><option value="2027">2027</option></select></label></div>{result()}</div>''',
  guide='''<h2 class="x">CPF rates</h2><p>For monthly wages above $750, the total rate is 37% (17% from your employer, 20% from you) if you're 55 or younger. Rates are lower for older workers, and they rise again from 1 January 2027 for people aged above 55 to 65.</p><p>Only the first <b>$8,000</b> of your monthly ordinary wages attracts CPF in 2026, and the annual salary ceiling is $102,000 including bonuses.</p>
<p>This covers Singapore citizens and permanent residents from their third year. First- and second-year PRs, wages of $750 or less, and bonuses (additional wages) follow different rules, so check the CPF Board's own calculator for those. Income tax isn't included.</p>''',
  related=["hourly-to-salary", "offer-comparison"]),
dict(slug="cpp-ei-calculator", icon="trend", color="#FFC9D7", name="Canada CPP and EI calculator", h1="CPP and EI contribution calculator",
  title="CPP and EI calculator 2026 and 2027: what comes off your paycheque", tile="CPP, CPP2 and EI deductions from your salary, for 2026 and 2027.", ctry="retire", libs=["pay"], script="retirement",
  desc="Work out the CPP, CPP2 and EI that come off your salary in Canada for 2026 and 2027, and what your employer pays, using the official maximums. Free.",
  intro="See how much Canada Pension Plan and Employment Insurance comes off your pay each year and month, and what your employer adds.",
  widget=f'''<div class="tool-ui" id="try"><div id="rtTool" data-country="ca" hidden></div><div class="three">{num("rtSalary", "Yearly salary ($)", 80000)}<label class="f">Year<select class="inp" id="rtYear"><option value="2026">2026</option><option value="2027">2027</option></select></label></div>{result()}</div>''',
  guide='''<h2 class="x">CPP and EI figures</h2><ul><li><b>2026:</b> CPP at 5.95% on earnings between $3,500 and $74,600 (max $4,230.45), plus CPP2 at 4% between $74,600 and $85,000 (max $416). EI at 1.63% up to $68,900 of insurable earnings.</li><li><b>2027:</b> the CPP rate drops to 5.75% on earnings up to $76,700 (max $4,209), and CPP2 is 4% up to $87,400 (max $428). EI is 1.64% up to $70,800.</li></ul><p>Your employer pays the same CPP and CPP2 as you, and 1.4 times your EI premium.</p>
<p>Quebec has its own pension plan (QPP) and lower EI rates, so these figures are for the rest of Canada. Income tax isn't included.</p>''',
  related=["hourly-to-salary", "offer-comparison"]),
]
