# MustHire

A directory of tools for job seekers, live at [musthire.pro](https://musthire.pro): job boards (general, by country across 10 regions, by industry, and remote/freelance), resume builders, ATS checkers, mock interviews, coding and system design prep, assessment tests and salary data. It also has two free calculators: salary hike and last working day.

The site is a single static `index.html` with no framework and no backend, so any static host can serve it.

## Project layout

```
index.html              Built site (generated, deploy this)
src/template.html       Page markup, styles and script; data is injected at /*DATA*/
data/tools.json         Generated tool data (categories, utilities, tools)
data/tools.csv          Same data as a spreadsheet, for review
scripts/build_data.py   Source of truth for tools; validates and writes data/
scripts/build_site.py   Injects data/tools.json into the template, writes index.html
scripts/check_links.py  Checks every tool URL is reachable
```

## Common tasks

Add or edit a tool: change the `T` lists in `scripts/build_data.py` (use `REMAP`, `COUNTRY` and `INDUSTRY` there to move a tool, show a country, or tag an industry), then rebuild:

```bash
python3 scripts/build_data.py && python3 scripts/build_site.py
```

Change the design or copy: edit `src/template.html`, then run `python3 scripts/build_site.py`.

Check links before launch, and every few weeks after:

```bash
python3 scripts/check_links.py
```

Mark a tool as paid placement: set `featured` or `sponsored` to `True` for it in `build_data.py`. Featured tools go to the top of their category and fill the homepage slots.

## Before launch

Edit the `CONFIG` block at the top of the script in `src/template.html`:

| Key | What to put |
|---|---|
| `email` | A real inbox. `hello@musthire.pro` is a placeholder. |
| `featuredPayUrl` | Razorpay or Stripe payment link for Featured listings |
| `freeSubmitUrl` | Google Form or Tally link for free submissions |
| `newsletterUrl` | Newsletter form endpoint; the signup block stays hidden while empty |
| `trackUrl` | Optional endpoint for outbound click beacons |
| `featuredPrice`, `sponsorPrice` | Currently `$19` and `$49` a month |

Plan buttons fall back to a pre-filled email until the payment and form links are set.

## Deploy

Static hosting, no build step on the host:

- **Vercel / Netlify / Cloudflare Pages:** import the repo, framework "Other", build command empty, output directory `/`.
- **GitHub Pages:** Settings → Pages → deploy from branch `main`, folder `/ (root)`.

Then point `musthire.pro` at the host in your DNS settings.

Outbound links carry `utm_source=musthire.pro&utm_medium=directory&utm_campaign=<category>`.
