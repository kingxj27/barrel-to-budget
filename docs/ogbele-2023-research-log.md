# How the Ogbele 2023 second validation was built

A plain-language walkthrough of what I did to build the second real-field what-if, for your own
understanding — the technical version (exact inputs, exact numbers) is `docs/ogbele-2023-comparison.md`.
This doc is the "why" and "how I decided things"; that one is the "what".

## 1. What I was looking for

You asked me to find a second real field to validate the calculator against, beyond Ogbele 2017/2018.
Ideally a different field type (shallow water or deepwater, since Ogbele is onshore), with enough public
financial detail to reconstruct a field-year the same way the 2017/2018 comparisons were built: real
revenue, real costs, real tax paid, compared against what the PIA/NTA engine says the field should owe.

## 2. What I tried first, and why it didn't work

- **NEITI's own audit reports** (the same transparency-initiative data source behind the payments table
  already in this project) claim to report "project-by-project" — meaning by individual oil licence, not
  just by company. That would have been ideal: real field-level royalty and tax figures for a shallow
  or deepwater field. I downloaded NEITI's 2021 Oil & Gas Industry Report (a 150-page PDF) and found the
  table of contents promising an "Appendix 23: Project Level Reporting for Payments" — but that appendix
  isn't actually included in this PDF. It's referenced, not present. NEITI apparently publishes it
  separately, and I didn't chase that further given time.
- I also checked whether other Nigerian indigenous producers (Oando, Seplat, Conoil, Waltersmith) publish
  field-level fiscal detail the way NDPR/Aradel did for Ogbele. Nothing came up in search results.

So the field-level NEITI route is a dead end for now — it's not impossible, just not something I could
finish from search alone. Worth revisiting if you want to chase the separate appendix file directly from
NEITI's website.

## 3. What worked instead: going back to Aradel itself

Aradel Holdings (the company that now owns Ogbele, after NDPR merged with NewCross Petroleum in 2023)
publishes a long, detailed annual report. I downloaded the actual 2024 Annual Report PDF (17MB — too big
for my normal web-reading tool, so I fetched it directly and read it page by page) and found:

- **Page 21** ("Operational Review"): a clean table showing Ogbele's exact 2023 production — 9.7 kbbl/d
  oil, 26.5 mmscf/d gas — and confirming Omerelu hadn't started producing yet, and that OML 34 (a
  different asset, 18.8% equity) is accounted for as an "associate," not folded into Ogbele's own numbers.
  This meant 2023 was still a clean "one field" year for Ogbele, same trick that made 2017/2018 possible.
- **Page 97** (Note 3.1, "Segment Profit/(Loss) Disclosure"): the company reports revenue, costs, and tax
  by business segment — Crude Oil, Gas, Refined Products, Investment Properties. Since Ogbele was the
  only crude-and-gas producer that year, the "Crude Oil" segment numbers are effectively Ogbele's own
  numbers.
- **Pages 131, 135-136, 139**: the report also publishes a full set of financial statements in **US
  dollars**, not just Naira (because the company's functional currency is actually USD — Naira is just
  how Nigerian law requires it to present). This gave me clean dollar figures for cash tax paid ($10.05m)
  and capital spending ($51.50m) with no currency conversion needed at all.

## 4. The judgment calls I made, and why

**Exchange rate.** The segment note (Crude Oil revenue, costs) is only published in Naira, so I had to
convert it. The 2017/2018 comparisons used NDPR's own stated rate, because the company told you exactly
what rate it used. Aradel's 2024 report doesn't do that for 2023 — it only states the year-end spot rate
(N899.39/$1), not the average rate used to translate a whole year of revenue and costs. 2023 is also the
year Nigeria's currency was unified (around June 2023), so the real rate moved from roughly N460 to
roughly N900 over the year — a single "average" genuinely glosses over a lot. I used the Central Bank of
Nigeria's own published 2023 annual average, N634.16/$1, because it's an independently sourced, citable
figure rather than something I made up — but I flagged clearly that this is an external rate, not one
Aradel itself disclosed, which is a real difference from how solid the 2017/2018 numbers are.

**The segment note doesn't add up to the main numbers.** This was the trickiest part. In accounting,
segment revenue (Crude Oil + Gas + Refined Products + Investment Properties, minus intercompany
eliminations) is supposed to equal the company's total consolidated revenue. I checked this, and it
doesn't: the four segments add up consistently *with each other*, but not with the revenue figure in the
company's main income statement. I spent a fair amount of effort trying to figure out why (checking for
unit mismatches, re-reading the raw table structure directly from the PDF rather than trusting an image
read), and couldn't resolve it with confidence. My best guess is that it's related to how the 2023
NDPR/NewCross merger gets accounted for — the segment note might show a full-year, combined-company view
while the official income statement only counts the post-merger period — but I didn't confirm that by
reading further. I decided to use the segment figures anyway, with that gap stated plainly in the
write-up, rather than throw away a real lead over an unexplained discrepancy — this project's existing
2018 comparison does the same thing with its own unexplained $60.3m tax line.

**No NDDC figure.** Same gap as the 2017 comparison: Aradel's report bundles "royalty, NDDC levy, and
other statutory expense" into one line, so there's no way to isolate what NDDC alone was. I left NDDC out
of the what-if model entirely (set to zero), which means the modelled take is a slight underestimate,
same caveat the 2017 doc already carries.

**Capex and cash tax are company-wide, not Ogbele-only.** The cash flow statement isn't broken down by
segment, so the $51.50m capex and $10.05m cash tax paid are Aradel's whole-company figures for 2023, not
guaranteed to be 100% Ogbele. Given Ogbele was the dominant producing asset that year, this is a
reasonable stand-in, but it's a looser link than 2017/2018 had (where the whole company basically *was*
Ogbele).

## 5. What came out of it

Running the same PIA/NTA engine the calculator uses, with these 2023 Ogbele inputs:

| | What the model says is owed | What was actually reported |
|---|---|---|
| Total take | $83.18m | $34.54m |
| Share of revenue | 31.0% | 12.9% |

That's a similar story to 2017 and 2018: the model says the field should owe roughly two-and-a-half to
three times what the company's own numbers show it actually paid. The gap is smaller in percentage terms
than 2017/2018 but the shape — modelled take well above reported take — holds across three different
years, two different reporting regimes (NDPR as a standalone small company, then Aradel as a bigger,
merged group), which is a reasonable thing to say in the project even though this specific year's data is
shakier than the first two.

## 6. What's still open

- The unreconciled segment-note total (see above) — genuinely unresolved, not just glossed over.
- No separate NDDC figure.
- The exchange-rate choice is a real source of uncertainty specific to 2023, more than any other
  what-if year in this project.
- A genuine field-level NEITI receipt (the original ask — a non-onshore field) is still not found.

## Files this created or changed

- `scripts/ogbele2023.ts` — the computation itself, same pattern as `scripts/ogbele2017.ts` / `2018.ts`.
- `docs/ogbele-2023-comparison.md` — the technical write-up (inputs, sources, results), same format as
  the existing 2017/2018 comparison docs.
- `README.md` — updated the "Next steps" item about validating against further field data.

Nothing in `page/` (the live dashboard) changed, so there was nothing to redeploy this time — these are
backing-research files, same as the 2017/2018 comparisons, which also aren't linked from the live site.
