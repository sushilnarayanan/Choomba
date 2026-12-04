"""Batch 4: take-home pay for the UK, Australia, New Zealand, Ireland and Singapore, plus KiwiSaver, MyFutureFund and Irish redundancy.
Each page leads with the answer, names its sources and the date the rules were checked, and keeps its own country's rules (no templated copy)."""
from tool_pages_3 import num, result, rt, PROJ, NOT_ADVICE

CHECKED = "Rules checked 4 December 2026."

def th(country, fields, extra=""):
    return f'''<div class="tool-ui" id="try"><div id="thTool" data-country="{country}" hidden></div>
<div class="three">{fields}</div>{result("th", "Your take-home pay")}
<div class="split" id="thBar" role="img" aria-label="How your pay splits between take-home and deductions"></div><div class="legend" id="thLegend"></div>{extra}</div>'''

def src(*links):
    return '<h2 class="x">Sources</h2><ul class="srcs">' + "".join(f'<li><a href="{u}" target="_blank" rel="noopener">{t}</a></li>' for t, u in links) + f'</ul><p class="note">{CHECKED} Tax rules change each year, so check your payslip or the official calculator before you rely on the numbers.</p>'

YEAR_SEL = '<label class="f">Tax year<select class="inp" id="thYear"><option value="2026">2026</option><option value="2027" selected>2027 (Budget 2027)</option></select></label>'

IN_HAND = dict(slug="in-hand-salary-calculator", icon="coins", color="#FFD43B", name="In-hand salary calculator (India)", h1="In-hand salary calculator India 2026-27",
  title="In-hand salary calculator India 2026-27: CTC to take-home", tile="Your monthly take-home from CTC, with new vs old regime tax.", ctry="pay", libs=["pay"], script="inhand",
  desc="Turn your CTC into monthly in-hand salary for 2026-27. Takes out PF, gratuity, professional tax and income tax, and shows whether the new or old regime leaves you more.",
  intro="On a CTC of ₹12 lakh with 50% basic, you get about ₹85,387 in hand a month in 2026-27, and pay no income tax under the new regime. Enter your CTC to see yours.",
  widget=f'''<div class="tool-ui" id="try"><div class="three">{num("ihCtc", "Yearly CTC (₹)", 1200000, "10000")}{num("ihBasic", "Basic pay, % of CTC", 50, "1", "0", "100")}{num("ihVar", "Variable pay or bonus in CTC (₹)", 0, "10000")}
<label class="f">PF<select class="inp" id="ihPf"><option value="basic">12% of basic</option><option value="cap">12% of ₹15,000 a month (capped)</option><option value="none">No PF</option></select></label>
{num("ihPt", "Professional tax a year (₹)", 2500, "100", "0", "2500")}<label class="tick" style="align-self:end"><input type="checkbox" id="ihGrat" checked> Gratuity is part of my CTC</label></div>
<details class="more"><summary>Old regime deductions</summary><div class="three">{num("ih80c", "80C besides PF: ELSS, PPF, LIC, tuition (₹)", 0, "1000")}{num("ihOther", "HRA exemption, 80D, home loan interest, NPS 80CCD(1B) (₹)", 0, "1000")}</div></details>
{result("ih", "Your in-hand salary")}</div>''',
  guide='''<h2 class="x">From CTC to in-hand, step by step</h2><ol><li><b>Take out what your employer pays on your behalf.</b> Employer PF (12% of basic) and gratuity (4.81% of basic) are in your CTC but never reach your account.</li>
<li><b>That leaves your gross salary.</b> From it come your own PF (another 12% of basic), professional tax (up to ₹2,500 a year, depending on your state) and income tax.</li><li><b>What's left, divided by 12, is your in-hand pay.</b> Variable pay and bonuses are taxed too, but they arrive when they're paid, not each month.</li></ol>
<h2 class="x">New regime slabs for 2026-27</h2><p>Budget 2026 left the slabs unchanged. Up to ₹4 lakh: nil. ₹4 to 8 lakh: 5%. ₹8 to 12 lakh: 10%. ₹12 to 16 lakh: 15%. ₹16 to 20 lakh: 20%. ₹20 to 24 lakh: 25%. Above ₹24 lakh: 30%.</p>
<p>Salaried people get a ₹75,000 standard deduction, and the Section 87A rebate cancels the tax if taxable income is ₹12 lakh or less. So a gross salary up to ₹12.75 lakh pays no tax. Just above that, marginal relief stops your tax from being more than the income over ₹12 lakh.</p>
<h2 class="x">Old regime</h2><p>Slabs of nil to ₹2.5 lakh, 5% to ₹5 lakh, 20% to ₹10 lakh and 30% above, with a ₹50,000 standard deduction. You can claim 80C (up to ₹1.5 lakh, including your PF), HRA exemption, 80D and home loan interest. The old regime only wins if those deductions are large. Open "Old regime deductions" to check yours.</p>
<h2 class="x">Basic pay under the new labour codes</h2><p>The labour codes that took effect in November 2025 say "wages" must be at least half of your pay. Many companies are raising basic to 50% of CTC, which means more PF and gratuity and a slightly lower in-hand salary. Set the basic % to what your offer letter says.</p>
<p>Surcharge (10% above ₹50 lakh, 15% above ₹1 crore, 25% above ₹2 crore) and 4% health and education cess are included. The 2025 Income Tax Act replaced "financial year" with "tax year" from 1 April 2026, but the rates are the same.</p>''' + src(
     ("Income Tax Department: Tax slabs", "https://www.incometax.gov.in/iec/foportal/help/individual-business-profession"), ("India Budget 2026-27", "https://www.indiabudget.gov.in/"),
     ("EPFO: Contribution rates", "https://www.epfindia.gov.in/")),
  related=["hra-calculator", "epf-calculator"])

TAKE_HOME = [IN_HAND, 
dict(slug="uk-salary-calculator", icon="coins", color="#B48CFF", name="UK salary calculator", h1="UK salary calculator 2026/27",
  title="UK salary calculator 2026/27: take-home pay after tax", tile="Take-home pay after income tax and National Insurance, with Scottish rates.", ctry="pay", libs=["pay"], script="takehome",
  desc="Work out your UK take-home pay for 2026/27 after income tax and National Insurance, with Scottish tax bands, salary sacrifice and the £100,000 allowance taper. Free.",
  intro="On a £35,000 salary in England you take home about £2,393 a month in 2026/27. Enter your own salary to see your monthly, weekly and yearly pay after tax and National Insurance.",
  widget=th("uk", num("thSalary", "Yearly salary before tax (£)", 35000) + num("thPension", "Pension by salary sacrifice (%)", 0, "0.5", "0", "60")
     + '<label class="f">Where you live<select class="inp" id="thRegion"><option value="ruk">England, Wales or Northern Ireland</option><option value="scot">Scotland</option></select></label>'),
  guide='''<h2 class="x">UK income tax bands for 2026/27</h2><p>Everyone gets a <b>£12,570</b> Personal Allowance. Above that, in England, Wales and Northern Ireland:</p><ul><li><b>20%</b> on the next £37,700 (income up to £50,270)</li><li><b>40%</b> on income from £50,271 to £125,140</li><li><b>45%</b> above £125,140</li></ul>
<p>The allowance shrinks by £1 for every £2 you earn over £100,000, and is gone at £125,140. That makes the effective rate on pay between £100,000 and £125,140 about 60%, which is why many people in that band use salary sacrifice.</p>
<h2 class="x">Scotland has six bands</h2><p>Scottish taxpayers pay 19% (starter), 20% (basic), 21% (intermediate), 42% (higher), 45% (advanced) and 48% (top). Someone on £35,000 in Scotland pays a little more than in England, and the gap grows above £43,662.</p>
<h2 class="x">National Insurance</h2><p>Employees pay <b>8%</b> on earnings between £12,570 and £50,270 and <b>2%</b> above that. NI is the same across the UK. Income tax thresholds stay frozen for 2027/28.</p>
<h2 class="x">What this leaves out</h2><p>Student loan repayments, the marriage allowance, benefits in kind and tax codes other than 1257L. Your payslip will differ if you have any of those.</p>''' + src(
     ("GOV.UK: Income Tax rates and allowances", "https://www.gov.uk/income-tax-rates"), ("gov.scot: Scottish income tax 2026 to 2027", "https://www.gov.scot/publications/scottish-income-tax-2026-2027/"),
     ("GOV.UK: National Insurance rates", "https://www.gov.uk/national-insurance-rates-letters")),
  related=["uk-pension-calculator", "uk-redundancy-pay-calculator"]),
dict(slug="australia-pay-calculator", icon="coins", color="#FF9F5A", name="Australia pay calculator", h1="Australia pay calculator 2026-27",
  title="Pay calculator Australia 2026-27: take-home pay after tax", tile="Take-home pay after tax and Medicare, with the new 15% bracket and super.", ctry="pay", libs=["pay"], script="takehome",
  desc="Work out your take-home pay in Australia for 2026-27 with the new 15% bracket, the low income tax offset and Medicare levy, plus the 12% super on top.",
  intro="On $90,000 you take home about $5,890 a month in 2026-27, after tax and the 2% Medicare levy. Enter your salary to see your pay by the month, fortnight and year.",
  widget=th("au", num("thSalary", "Yearly salary, not including super ($)", 90000)),
  guide='''<h2 class="x">Resident tax rates for 2026-27</h2><ul><li>$0 to $18,200: nil</li><li>$18,201 to $45,000: <b>15%</b> (down from 16% last year)</li><li>$45,001 to $135,000: $4,020 plus 30% of the amount over $45,000</li><li>$135,001 to $190,000: $31,020 plus 37%</li><li>Over $190,000: $51,370 plus 45%</li></ul>
<p>The 15% rate drops again to 14% from 1 July 2027.</p>
<h2 class="x">Medicare levy and the low income tax offset</h2><p>Most people pay a <b>2% Medicare levy</b> on top. Low earners pay less or none. This calculator uses the 2025-26 low-income thresholds until the 2026-27 ones are published. The <b>low income tax offset</b> cuts tax by up to $700 for incomes up to $37,500 and phases out by $66,667.</p>
<h2 class="x">Super is on top</h2><p>Your employer pays <b>12%</b> super into your fund on top of your salary. If your offer quotes a "package" that includes super, take 12% off before entering it here.</p>
<p>Not included: HECS-HELP repayments, the Medicare levy surcharge, salary sacrifice and other offsets.</p>''' + src(
     ("ATO: Tax rates for Australian residents", "https://www.ato.gov.au/tax-rates-and-codes/tax-rates-australian-residents"), ("ATO: Medicare levy", "https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy"),
     ("Moneysmart: Income tax", "https://moneysmart.gov.au/work-and-tax/income-tax")),
  related=["super-calculator", "australia-redundancy-pay-calculator"]),
dict(slug="nz-paye-calculator", icon="coins", color="#9FE3B9", name="NZ PAYE calculator", h1="NZ PAYE calculator 2026/27",
  title="PAYE calculator NZ 2026/27: take-home pay after tax", tile="Take-home pay after PAYE, ACC levy and KiwiSaver.", ctry="pay", libs=["pay"], script="takehome",
  desc="Work out your take-home pay in New Zealand for 2026/27 after PAYE income tax, the ACC earners' levy and KiwiSaver at the new 3.5% default rate. Free.",
  intro="On $75,000 you take home about $4,695 a month in 2026/27, after PAYE, ACC and 3.5% KiwiSaver. Enter your salary and KiwiSaver rate to see yours.",
  widget=th("nz", num("thSalary", "Yearly salary before tax ($)", 75000)
     + '<label class="f">Your KiwiSaver rate<select class="inp" id="thKs"><option value="0">Not in KiwiSaver</option><option value="3">3% (reduced rate)</option><option value="3.5" selected>3.5% (default)</option><option value="4">4%</option><option value="6">6%</option><option value="8">8%</option><option value="10">10%</option></select></label>'),
  guide='''<h2 class="x">NZ income tax rates for 2026/27</h2><ul><li>Up to $15,600: <b>10.5%</b></li><li>$15,601 to $53,500: <b>17.5%</b></li><li>$53,501 to $78,100: <b>30%</b></li><li>$78,101 to $180,000: <b>33%</b></li><li>Over $180,000: <b>39%</b></li></ul>
<h2 class="x">ACC earners' levy</h2><p>The levy is <b>1.75%</b> of your earnings up to $156,641 for the year to 31 March 2027, so the most anyone pays is $2,741.22. It rises to 1.83% from 1 April 2027.</p>
<h2 class="x">KiwiSaver from April 2026</h2><p>The default rate for you and your employer went up from 3% to <b>3.5%</b> on 1 April 2026, and goes to 4% from 1 April 2028. You can apply to Inland Revenue to stay on 3% for up to 12 months. Your employer's share has employer superannuation contribution tax (ESCT) taken off before it reaches your account.</p>
<p>Not included: student loan repayments (12% over the threshold) and secondary tax codes.</p>''' + src(
     ("Inland Revenue: Tax rates for individuals", "https://www.ird.govt.nz/income-tax/income-tax-for-individuals/tax-codes-and-tax-rates-for-individuals/tax-rates-for-individuals"),
     ("ACC: Levy rates", "https://www.acc.co.nz/about-us/how-levies-work/"), ("Inland Revenue: KiwiSaver changes", "https://www.ird.govt.nz/kiwisaver-changes")),
  related=["kiwisaver-calculator", "hourly-to-salary"]),
dict(slug="ireland-take-home-pay-calculator", icon="coins", color="#7CD3FF", name="Ireland take-home pay calculator", h1="Ireland take-home pay calculator",
  title="Take-home pay calculator Ireland 2026 and 2027", tile="Net pay after income tax, USC and PRSI, with Budget 2027 changes.", ctry="pay", libs=["pay"], script="takehome",
  desc="Work out your net pay in Ireland after income tax, USC and PRSI for 2026 and 2027, with the Budget 2027 €46,500 band and MyFutureFund auto-enrolment.",
  intro="A single person on €50,000 takes home about €3,362 a month in 2027, after income tax, USC and PRSI. Enter your salary and pick the year to see yours.",
  widget=th("ie", num("thSalary", "Yearly salary before tax (€)", 50000) + YEAR_SEL + '<label class="tick" style="align-self:end"><input type="checkbox" id="thAe"> I\'m in MyFutureFund (1.5%)</label>'),
  guide='''<h2 class="x">Single person, 2026 vs 2027</h2><ul><li><b>Standard rate band:</b> €44,000 at 20% in 2026, rising to <b>€46,500</b> in 2027. Income above it is taxed at 40%.</li><li><b>Tax credits:</b> personal and employee credits of €2,000 each in 2026, rising to €2,125 each in 2027.</li>
<li><b>USC:</b> 0.5% to €12,012, 2% to €28,700 (€30,300 in 2027), 3% to €70,044 and 8% above. You pay no USC if your income is €13,000 or less.</li><li><b>PRSI:</b> 4.2% until 30 September 2026, then 4.35%. In 2027 it's 4.35% until 30 September, then 4.5%. No PRSI if you earn €352 a week or less.</li></ul>
<p>This calculator uses the single person's band and credits. Married couples, single parents and people with other credits (rent, medical) will pay less tax.</p>
<h2 class="x">MyFutureFund</h2><p>If you're 23 to 60, earn €20,000 or more and have no workplace pension, you're auto-enrolled at 1.5% of gross pay. Your employer matches it and the State adds €1 for every €3 you pay. Tick the box to see the effect.</p>''' + src(
     ("Revenue: Tax rates, bands and reliefs", "https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/tax-relief-charts/index.aspx"), ("Revenue: Universal Social Charge", "https://www.revenue.ie/en/jobs-and-pensions/usc/index.aspx"),
     ("gov.ie: PRSI rates", "https://www.gov.ie/en/department-of-social-protection/publications/prsi-contribution-rates-and-user-guide/"), ("gov.ie: MyFutureFund", "https://www.gov.ie/en/department-of-social-protection/campaigns/auto-enrolment/")),
  related=["myfuturefund-calculator", "ireland-redundancy-calculator"]),
dict(slug="singapore-income-tax-calculator", icon="coins", color="#FF5C8A", name="Singapore income tax calculator", h1="Singapore income tax calculator",
  title="Singapore income tax calculator YA2027, with CPF", tile="Your income tax and take-home pay after CPF, for residents and foreigners.", ctry="pay", libs=["pay"], script="takehome",
  desc="Work out your Singapore income tax for YA2027 and your take-home pay after CPF, with resident tax rates from 0% to 24%, earned income relief and CPF relief. Free.",
  intro="A citizen aged 30 on S$72,000 a year pays about S$1,712 in income tax and S$14,400 in CPF, so takes home about S$4,657 a month. Enter your salary to see yours.",
  widget=th("sg", num("thSalary", "Yearly salary before CPF (S$)", 72000) + num("thAge", "Your age", 30, "1", "15", "99")
     + '<label class="f">You are<select class="inp" id="thRes"><option value="sc">Citizen or PR (3rd year on)</option><option value="foreign">Foreigner on an Employment Pass</option></select></label><label class="f">CPF rates<select class="inp" id="thYear"><option value="2026">2026</option><option value="2027" selected>2027</option></select></label>'),
  guide='''<h2 class="x">Resident tax rates (YA2024 onwards)</h2><p>The first S$20,000 of chargeable income is tax-free. Then 2% on the next S$10,000, 3.5% on the next S$10,000, 7% up to S$80,000, 11.5% to S$120,000, 15% to S$160,000, 18% to S$200,000, 19% to S$240,000, 19.5% to S$280,000, 20% to S$320,000, 22% to S$500,000, 23% to S$1 million and 24% above.</p>
<h2 class="x">Reliefs used here</h2><ul><li><b>CPF relief:</b> your own CPF contributions are taken off before tax.</li><li><b>Earned income relief:</b> S$1,000 if you're under 55, S$6,000 at 55 to 59 and S$8,000 at 60 and over.</li></ul><p>No personal income tax rebate is included, as none has been announced for YA2027. Other reliefs (parent, child, course fees, SRS) would lower your tax further.</p>
<h2 class="x">You pay tax the year after</h2><p>Singapore doesn't take income tax from your monthly salary. Income earned in 2026 is taxed in YA2027 and billed in 2027, so put the amount aside each month. CPF does come off every payslip, up to the S$8,000 monthly wage ceiling.</p>
<p>Foreigners who are tax residents (in Singapore 183 days or more) pay the same rates but no CPF. Non-residents pay a flat 15% on employment income or the resident rates, whichever is higher.</p>''' + src(
     ("IRAS: Individual income tax rates", "https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-residency-and-tax-rates/individual-income-tax-rates"),
     ("IRAS: Earned income relief", "https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-reliefs-rebates-and-deductions/tax-reliefs/earned-income-relief"),
     ("CPF Board: Contribution rates", "https://www.cpf.gov.sg/employer/employer-obligations/how-much-cpf-contributions-to-pay")),
  related=["cpf-contribution-calculator", "offer-comparison"]),
]

MORE = [
dict(slug="kiwisaver-calculator", icon="trend", color="#9FE3B9", name="KiwiSaver calculator", h1="KiwiSaver calculator",
  title="KiwiSaver calculator 2026: 3.5% rates and government top-up", tile="Your KiwiSaver at 65 with the 3.5% default rate and government contribution.", ctry="retire", libs=["pay"], script="retirement",
  desc="Project your KiwiSaver balance at 65 with the 3.5% default rate from April 2026, your employer's share after ESCT and the 25c-per-dollar government contribution. Free.",
  intro="See what your KiwiSaver could grow to at 65, what your employer really adds after ESCT, and whether you're getting the full $260.72 government contribution.",
  widget=rt("nz", num("rtSalary", "Yearly salary before tax ($)", 75000)
     + '<label class="f">You contribute<select class="inp" id="rtKs"><option value="3">3%</option><option value="3.5" selected>3.5%</option><option value="4">4%</option><option value="6">6%</option><option value="8">8%</option><option value="10">10%</option></select></label>' + PROJ),
  guide='''<h2 class="x">What changed in 2025 and 2026</h2><ul><li>From <b>1 April 2026</b>, the default rate for you and your employer is 3.5%, rising to 4% from 1 April 2028. You can apply to stay on 3% for up to 12 months at a time.</li>
<li>From <b>1 July 2025</b>, the government pays 25 cents for each dollar you put in, up to <b>$260.72</b> a year. To get the maximum you need to contribute $1,042.86 between 1 July and 30 June.</li><li>If your taxable income is over <b>$180,000</b>, you get no government contribution.</li></ul>
<h2 class="x">ESCT on your employer's share</h2><p>Your employer's contribution is taxed before it lands in your account. The rate depends on your salary plus their contributions: 10.5% up to $18,720, 17.5% to $64,200, 30% to $93,720, 33% to $216,000 and 39% above.</p>''' + NOT_ADVICE
     + src(("Inland Revenue: KiwiSaver changes", "https://www.ird.govt.nz/kiwisaver-changes"), ("Inland Revenue: Government contribution", "https://www.ird.govt.nz/kiwisaver/kiwisaver-individuals/growing-my-kiwisaver-account/getting-the-kiwisaver-government-contribution")),
  related=["nz-paye-calculator", "hourly-to-salary"]),
dict(slug="myfuturefund-calculator", icon="trend", color="#7CD3FF", name="Ireland auto-enrolment calculator", h1="MyFutureFund auto-enrolment calculator",
  title="Ireland auto-enrolment calculator: MyFutureFund pension", tile="MyFutureFund contributions from you, your employer and the State.", ctry="retire", libs=["pay"], script="retirement",
  desc="Work out your MyFutureFund auto-enrolment contributions in Ireland: 1.5% from you, 1.5% from your employer and 0.5% from the State, rising to 6%, 6% and 2% by 2035. Free.",
  intro="On €45,000 a year you put €675 into MyFutureFund in 2027, your employer adds €675 and the State adds €225. See what your pot could be worth when you retire.",
  widget=rt("ie", num("rtSalary", "Yearly salary before tax (€)", 45000) + PROJ.replace('value="65"', 'value="66"')),
  guide='''<h2 class="x">Who gets auto-enrolled</h2><p>Since 1 January 2026, employees aged <b>23 to 60</b> who earn <b>€20,000 or more</b> a year and have no pension through payroll are enrolled automatically. Others can opt in.</p>
<h2 class="x">Contribution rates</h2><ul><li>2026 to 2028: 1.5% from you, 1.5% from your employer, 0.5% from the State</li><li>2029 to 2031: 3%, 3% and 1%</li><li>2032 to 2034: 4.5%, 4.5% and 1.5%</li><li>2035 onwards: 6%, 6% and 2%</li></ul>
<p>Your employer and the State only match on the first <b>€80,000</b> of your pay. Your own contributions don't get tax relief, because the State top-up replaces it.</p>''' + NOT_ADVICE
     + src(("gov.ie: Auto-enrolment for employees", "https://www.gov.ie/en/department-of-social-protection/campaigns/auto-enrolment/"), ("gov.ie: MyFutureFund contribution examples", "https://www.gov.ie/en/department-of-social-protection/publications/myfuturefund-contribution-examples-for-employees")),
  related=["ireland-take-home-pay-calculator", "ireland-redundancy-calculator"]),
dict(slug="ireland-redundancy-calculator", icon="coins", color="#FFD43B", name="Ireland redundancy calculator", h1="Ireland statutory redundancy calculator",
  title="Redundancy calculator Ireland: statutory lump sum", tile="Two weeks' pay per year plus a bonus week, capped at €600 a week.", ctry="eos", libs=["pay"], script="redundancy-pay",
  desc="Work out your statutory redundancy lump sum in Ireland: two weeks' pay for each year of service plus a bonus week, with weekly pay capped at €600. Tax-free. Free.",
  intro="With 8 years' service on €750 a week, your statutory redundancy is €10,200: 17 weeks at the €600 cap. Enter your service and pay to see yours.",
  widget=f'''<div class="tool-ui" id="try"><div id="rpTool" data-country="ie" hidden></div><div class="three">{num("rpYears", "Full years of service", 8, "1", "0", "60")}{num("rpDays", "Extra days", 0, "1", "0", "364")}{num("rpWeek", "Gross weekly pay (€)", 750)}</div>{result("rp", "Statutory redundancy")}</div>''',
  guide='''<h2 class="x">How it's worked out</h2><p>Under the Redundancy Payments Acts you get <b>two weeks' gross pay for every year of service</b>, plus <b>one bonus week</b>. Part-years count too. Weekly pay is capped at <b>€600</b>, so someone on €900 a week is paid as if they earn €600.</p>
<h2 class="x">Who qualifies</h2><ul><li>At least <b>104 weeks</b> of continuous service with the employer, after age 16.</li><li>Paying Class A PRSI, in fully insurable employment.</li><li>Your job must genuinely no longer exist.</li></ul>
<p>Statutory redundancy is tax-free. Many employers pay more (often 2 to 4 extra weeks a year), and part of that can be tax-free too. Your employer must give you at least two weeks' notice of the redundancy.</p>''' + src(
     ("gov.ie: Redundancy and insolvency overview", "https://www.gov.ie/en/department-of-social-protection/collections/redundancy-and-insolvency-overview-employee-entitlements/"),
     ("Workplace Relations Commission: Redundancy", "https://www.workplacerelations.ie/en/what_you_should_know/ending%20the%20employment%20relationship/redundancy/")),
  related=["ireland-take-home-pay-calculator", "calc:notice-period"]),
]

PAGES_4 = TAKE_HOME + MORE
