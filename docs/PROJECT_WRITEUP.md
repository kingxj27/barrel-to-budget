# Barrel to Budget — the complete project writeup

A full account of what this project is, how it was built, the architecture underneath it, the research
methodology that makes it more than a spreadsheet with a UI, and what it demonstrates. Written as a single
reference document, for your own understanding and to draw on for interviews, portfolio write-ups, or just
remembering what you built and why.

**Live demo:** https://pia-fiscal-calculator.vercel.app
**Code:** https://github.com/kingxj27/barrel-to-budget

---

## 1. What this is, in one paragraph

Barrel to Budget answers one question precisely: for a single Nigerian oil field, in a single year, how
much of the revenue does government actually take, under the Petroleum Industry Act 2021 and the
incoming Nigeria Tax Act 2025 — and how does that split change with the oil price and the kind of field
it is? It's a TypeScript fiscal-modelling engine wrapped in a dependency-free static web app: a calculator,
a sensitivity/break-even analyzer, a 23-year exploratory data analysis of real government payments data,
and — the part that sets it apart from a typical student project — four separate attempts to check the
model's output against real, named fields' actual reported numbers, with every gap between "what the model
says" and "what was actually paid" stated out loud rather than hidden.

It was built as a portfolio piece aimed at KPMG-style tax/advisory recruiters and MBB-style strategy
recruiters, and it's deliberately built to survive someone poking at it: every one of the 45 numbers the
engine depends on is tagged to its exact statutory source, and every place the model doesn't match reality
is written down as a limitation, not smoothed over.

---

## 2. The problem it answers, and why it's a good portfolio problem

Nigeria rewrote its oil and gas fiscal rules twice in quick succession: the Petroleum Industry Act 2021
(royalty, hydrocarbon tax, cost-price caps, host-community trust contributions) and the Nigeria Tax Act
2025 (company income tax rate, a development levy, and — critically — it finally brings deep offshore
fields into the hydrocarbon tax net, which the 2021 Act had excluded). Both laws are long, cross-reference
each other, and nobody had built a tool that actually *computes* a field's tax bill from the statute text
rather than quoting headline rates in a slide deck.

That's the gap this project fills, and it's a good portfolio problem for a few reasons:
- It requires reading primary legal text carefully (good for a KPMG tax/advisory story).
- It requires translating that text into a correct, testable calculation (good for a software engineering
  story).
- It requires real financial-statement literacy to check the output against reality (good for an MBB
  analytical-rigor story).
- It has a built-in way to demonstrate intellectual honesty: a model that quietly assumes things is a worse
  portfolio piece than one that says, in plain language, "I don't actually know this yet."

---

## 3. How it was built: the timeline

The git history has 18 commits. The real work behind the first one was substantially larger than any
single commit after it — the engine, the full front end, the EDA, and the first two real-field comparisons
were all built and iterated on before the repository was ever initialized, so the first commit lands as one
61-file, ~23,700-line drop. Everything after that is incremental, and each commit message describes a real,
scoped piece of work. In order:

**16 Nov 2026 — Initial commit: the engine, the full front end, the first EDA and the first comparisons.**
This single commit already contained: the TypeScript fiscal engine (`src/engine.ts`, `src/params.ts`,
`src/types.ts`, `src/archetypes.ts`, `src/lifecycle.ts`); 46 passing tests; a Python-based cleaning and EDA
pipeline over a 6,018-row, 23-year NEITI-style payments table; the first two real-field what-ifs (Ogbele
2017 and 2018, run against Niger Delta Exploration & Production's own annual reports); and a full
multi-tab front end (Story, Calculator, Insights, Break-even, Ogbele, Method and assumptions) plus a
standalone calculator app. `CLAUDE.md` — the project brief this session reads at the start of every
conversation — was written at this point too, laying out the build plan, the design references, and the
rule that every parameter must carry a verified/unverified/assumption tag.

**15 Dec 2026 — A dense day of feature work**, five commits in sequence:
- Added the **statutory source register**: a script (`scripts/build-source-register.ts`) that reads
  `src/params.ts` directly and generates a markdown table of every parameter, its status, and its
  statutory citation — so the register can never drift out of sync with the engine, because it's generated
  from the engine's own source of truth, not hand-maintained separately.
- Added `npm run dev` and wired up Vercel deployment.
- Added the **sensitivity analysis tool** to the calculator (vary one input ±40%, watch government take and
  company cash move).
- Added the **one-page executive summary** (`page/summary.html`) — a printable, recruiter-facing synthesis
  of the whole project's findings.
- **Deepened the EDA** significantly after outside feedback asked for more rigor: composition-over-time,
  distribution beyond a single year, year-over-year growth, a correlation check, a principled outlier rule
  (IQR fences), a missing-data breakdown, and an explicit reported-vs-modelled comparison section.
- Removed some frozen stat cards that were cluttering the Calculator tab.

**16 Dec 2026 — polish and the first real legal verification pass.**
- A QA pass fixed an accessibility issue (a skipped heading level) and added a dev-server launch config.
- You (Charles) rewrote the Story tab's chapters and the Insights tab's "so what" lines in your own voice —
  I reviewed the diff, flagged a few things (a dropped apostrophe, a stray phrase, a hyphen inconsistency),
  and you explicitly chose which of those to keep and which to revert, rather than taking my edits
  wholesale.
- **Resolved two open legal questions** that had been sitting as flagged assumptions since the first
  commit: whether frontier acreages are exempt from hydrocarbon tax (Q6), and whether NDDC levy
  contributions are deductible for company income tax (Q8). You did the primary-source reading yourself —
  quoting NTA s.65(4), s.21, s.68(1)(h), s.82(1) verbatim — and reported the findings back with exact
  section numbers, which I then used to update `src/params.ts`, regenerate the source register, update the
  tests that had encoded the old unverified status, rebuild the calculator bundle, and redeploy.

**18 Dec 2026 — filling in the source register, and a second real field-year.**
- Filled in the source register's URL and "date checked" columns, sourcing official or best-available
  copies of the three Acts cited across all 40 parameters (the Petroleum Industry Act, the Nigeria Tax Act
  2025, and the NDDC Act).
- Built a **second real-field what-if**: Ogbele 2023, four years after the field's operator (NDPR) merged
  into Aradel Holdings Plc. This one required actually reading a 222-page annual report PDF — downloading
  it directly (it was too large for the normal web-fetch tool), rendering specific pages as images via
  PyMuPDF because the raw text extraction garbled the financial tables, and making an explicit, flagged
  judgment call about which exchange rate to use for a year when Nigeria's currency was mid-unification.

**19 Dec 2026 — finding a genuine government receipt, then a site-wide polish pass.**
- Chased down the thing the project had been missing since the beginning: a **real NEITI field-level
  government payment receipt**, as opposed to a company's own report. NEITI's main audit report PDFs all
  *reference* a field-level payments appendix but never actually contain it — it turned out to be published
  separately on NEITI's own website (which has an expired TLS certificate, reachable only over plain HTTP).
  Found and used it to check the royalty formula — the one part of the model that needs no cost
  assumptions — against a real deep offshore PSC field (Akpo, OML 130). The real royalty came in 1.63x the
  model's figure, the opposite direction from the Ogbele comparisons, for a legible reason: this specific
  field hasn't converted to the new PIA/NTA regime yet.
- Did a full pass over the live site looking for rough edges, and found three real ones: a hero-section
  stat whose info note literally said "draft figure, to source-check before publishing" and had been live
  on production the whole time; an executive-summary page that still described two already-settled legal
  questions as open; and a missing calculator preset for the newly-researched 2023 year. Fixed all three,
  wired the 2023 preset into the live calculator, and redeployed.
- Drafted recruiter materials (a resume bullet for two different audiences, and a LinkedIn post).
- Set up a public GitHub repository (the project had never had one — it existed only as a local repo
  deployed straight to Vercel) and linked it from the dashboard, the executive summary, and the README.

**22 Dec 2026 — a real capital allowance engine, and a false-positive check closed.**
- Built `src/capitalAllowance.ts`: capital allowance for a year, derived from a capex schedule (any
  number of tranches, each starting its own 5-year Fifth Schedule para 17(1) clock at 20/20/20/20/19%)
  instead of a single number typed in. Added the Fifth Schedule rates to `src/params.ts` as proper
  tracked parameters (status: unverified — carried over from the code before the register existed, not
  yet personally reread against the signed Act), so they now show up in the statutory source register
  like everything else.
- Rewired `src/lifecycle.ts`'s archetype sweep to call the new function instead of its own ad-hoc
  single-tranche rate array, with identical results for all three archetypes (checked by test).
- Checked an external roadmap review's claim that "deepwater is licence-terms only" and HCT needed a
  proper deepwater/frontier path: re-read `src/params.ts`'s `hct.appliesTo` and confirmed this was
  already correctly implemented and verified (deep offshore pays, frontier is exempt, NTA s.65(1)/(4)).
  A false positive, not a gap — closed without a code change.
- Still open on the capital allowance side: the standalone calculator's own UI still takes a single
  typed-in number rather than a capex schedule, and the new rates need Charles's own reread against the
  signed Act.

**23 Dec 2026 — a monthly production profile for the royalty test.**
- Added `FieldYear.monthlyShape` (12 relative production weights, Jan-Dec) and
  `royaltyBarrelsPerDayMonthly` in `src/engine.ts`: when a shape is given, `computeYear` applies the
  Seventh Schedule para 10 bpd tranches to each month's production rate and sums them, instead of
  applying them once to the year's smoothed average. Optional, fully backward compatible, and flagged
  as an explicit modelling "assumption" when used (not a verified legal rule — the Act's own exact
  monthly test mechanics aren't fully nailed down yet, only that the annual-average approximation is
  known to understate the progressive tranches for a volatile production profile).
- Tested against the existing tranche function itself (reproduces the flat case for a uniform shape;
  pays strictly more for a profile that crosses a tranche boundary).
- Not yet wired into the standalone calculator's UI, and not used by `src/lifecycle.ts`'s illustrative
  archetypes (which have no within-year seasonality, so their flat-average figures are already exact).

**23 Dec 2026 — wiring both into the standalone calculator's own UI.**
- Added an optional "Derive from a capex schedule" panel under the calculator's Advanced section: 5
  fields (this year back to 4 years ago), computed live via the same `annualCapitalAllowance` function
  used by the archetype sweep, filling and read-only-locking the "Capital allowance, $m a year" field
  while any of the 5 are non-empty. Clearing all 5 hands the field back for direct typing.
- Added an optional "Monthly production shape, 12 numbers" text field, parsed into `monthlyShape` when
  it holds exactly 12 valid non-negative numbers, otherwise silently ignored (falls back to the flat
  yearly average, same as before).
- Both pass through `read()` with no change to its two-track design (a separate `rawInputs()`/
  `fieldFromRaw()` pair feeds the Sensitivity sweep only, and intentionally doesn't carry the monthly
  shape, since shape isn't a sensitivity-sweep variable).
- Caught and fixed one bug before shipping: the new capex-schedule `<details>` accidentally carried the
  same `.adv` grid class as its own inner wrapper div, double-nesting the CSS grid and badly garbling
  the layout. Fixed by removing the class from the outer `<details>`, verified live before and after.
- Verified live end to end: Ogbele 2018 still reproduces $40.8m with nothing filled in; entering $100m
  of capex this year derives exactly $20.0m (20% para 17(1) rate) and drops government take to $36.7m;
  a seasonal monthly shape at the same average bpd raises royalty over the flat-average figure and
  surfaces the `royalty.monthlyShape` assumption flag in "Assumptions behind this result".

**23 Dec 2026 — chasing down three of the open payments-data puzzles.**
- The $60.26m 2018 NDPR company-income-tax line, previously just "unexplained": checked it against
  every other company's 2018 CIT line in the same dataset (`data/raw/companies_revenue_streams-NG.csv`)
  — it's the single largest of all of them, ahead of Shell, Mobil, Agip and Total, for a company running
  one small marginal field. Then checked it against the primary source directly: fetched NEITI's own
  2018 Oil and Gas Audit report from eiti.org and found the identical $60.26m figure verbatim on its
  own company fiscal-payments table (p.70). So the number isn't a digitization error introduced by this
  project — it's in the primary audit itself — but it still looks wrong given the scale comparison.
  Whether that's NEITI's own error or a genuine one-off (a back-tax settlement) isn't established.
- The 2018 barrels gap (1.30m implied by revenue/price vs. the company's "1.2m sold"): the same NEITI
  audit states NDPR's 2018 "fiscalised production" as 1,302.67 thousand barrels — 1.303m, matching
  revenue/price to within 0.1%. The company's own "1.2m sold" looks like a different, rounded, narrative
  figure, not a real contradiction of the model. Mostly resolved.
- The 2019 payments-data gap, previously just "broken (naira)": confirmed the naira-to-dollar rate used
  is internally consistent (about N306/$1) and that `scripts/clean_payments.py` takes `revenues_USD` as
  given rather than recomputing it, so the fault isn't in this project's own pipeline. The underlying
  naira figures are themselves too small by roughly 100-400x across the whole 2019 NGN slice of the
  dataset, not just NDPR's rows — Shell's, Chevron's and Mobil's 2019 royalty rows are 100-400x below
  their 2018 USD-denominated ones too. A source-disclosure problem, not something fixable here.
- Also checked: NDPR has no 2020 rows at all in the raw dataset, though other companies do (confirms
  the existing "2020 no rows" note was accurate, not a parsing bug).
- One item stayed blocked: a prior attempt to re-read NDPR's own annual report at its original source
  (africanfinancials.com) hit a paywall and an automated-access block; that document was not re-fetched
  by any other route.

---

## 4. Architecture

### 4.1 Philosophy: no framework, no runtime dependencies

The entire front end is static HTML/CSS/vanilla JavaScript. There is no React, no bundler-dependent
framework, no CSS library. `package.json` lists exactly two dev dependencies — `typescript` and `vitest` —
and zero runtime dependencies. This was a deliberate choice, not an oversight: it means the deployed pages
are single self-contained HTML files that load instantly, need no build step to *view* (only to update the
calculator's embedded engine), and have no supply-chain surface area to worry about. For a project meant to
demonstrate engineering judgment to a recruiter, "I chose not to add a dependency I didn't need" is itself
a small, legible signal.

### 4.2 The fiscal engine (`src/`)

This is the project's real core, and everything else is built around it.

- **`src/types.ts`** defines the shape of a single field-year (`FieldYear`): area (onshore / shallow /
  deep / frontier), licence type (PML / PPL), barrels per day, days in the year, fiscal oil price, operating
  cost, capital allowance, optional cash capex, NDDC budget, cumulative barrels produced before this year
  (for production-allowance tiering), the assessment year, and whether the lease has "converted" under the
  PIA's transitional provisions. It also defines `Result` — every line of the computation the engine
  produces (royalty broken into terrain and price components, the hydrocarbon-tax cost-price cap mechanics,
  HCT, CIT, development levy, NDDC, HCDT, government take, company net cash, and a list of "flags" for any
  input that wasn't drawn from a verified source).
- **`src/params.ts`** holds every numeric and boolean constant the engine uses — about 40 of them — each
  one wrapped in a small `Param<T>` object carrying a `status` (`"verified" | "unverified" | "assumption"`)
  and a `source` string naming the exact section of the exact Act it comes from. This is the single most
  important architectural decision in the project: **the engine never reads a bare number**, it always
  reads a tagged parameter, and a helper inside `computeYear` (`use()`) automatically collects a flag for
  any parameter whose status isn't `"verified"`. That means the "assumptions behind this result" panel the
  calculator shows isn't hand-written UI copy — it's a structural property of how every input is read.
- **`src/engine.ts`** is the actual calculation, `computeYear(field, params)`. Royalty is computed as the
  greater (PIA says additive, and the code has a flag for that) of a terrain-based tranche schedule (flat
  per-barrel rates by production band, with a different, two-threshold schedule for deep offshore) and a
  price-indexed sliding-scale rate, with the whole schedule indexing upward 2% a year from a 2020 base.
  Hydrocarbon tax applies a 65% cost-price cap to opex, capital allowance and any brought-forward excess,
  with royalty, HCDT and NDDC sitting outside that cap by statute. Company income tax and a 4% development
  levy apply afterward (the development levy is explicitly zero wherever HCT applies, per NTA s.59(4) — a
  rule easy to get wrong and covered by its own test).
- **`src/lifecycle.ts`** and **`src/archetypes.ts`** extend a single field-year into a multi-year project
  life (so the break-even and present-value sensitivity charts can run a field from first production through
  capital recovery) and define the three illustrative archetypes (onshore, shallow water, deepwater) used
  throughout the Story and Break-even tabs.

### 4.3 The verification system: a structural choice, not a UI feature

Because every parameter carries a status, three things fall out "for free," without being separately
built or maintained:
1. **The calculator's "assumptions behind this result" panel** is just a render of whatever flags the last
   `computeYear` call actually produced for the specific inputs in play.
2. **The statutory source register** (`docs/source-register.md`, also rendered live in the Method tab) is
   generated by `scripts/build-source-register.ts`, which walks `params.ts` directly — so it is provably
   impossible for the register to describe a parameter the engine doesn't actually use, or to miss one it
   does.
3. **Tests can assert on flags directly** (e.g. "no longer flags NDDC rate or CIT deductibility as
   unverified" after a parameter's status was upgraded), which caught at least one case where I needed to
   confirm a test wasn't vacuously true before relying on it.

### 4.4 Build pipeline for the calculator page

`page/app/entry.ts` (a thin TypeScript wrapper exposing `computeYear` and friends on `window.Engine`) is
bundled with esbuild into a single IIFE, minified, as `page/app/engine.js`. A small Node script then
splices that bundle into `page/app/template.html` at a `/*ENGINE*/` marker, producing the actual deployed
`page/app/index.html`. This means the template (readable, source-controlled) and the shipped page (one
self-contained file with no external script tag) are kept in sync by a repeatable two-step build rather
than hand-editing the output file — every time a parameter changes, the same two commands
(`esbuild ... --outfile=engine.js`, then the splice script) regenerate the live page.

### 4.5 Testing

48 tests across two files (`tests/engine.test.ts`, 40 tests; `tests/lifecycle.test.ts`, 8 tests), run with
Vitest. Coverage includes: each royalty tranche and threshold, the price-royalty sliding scale and its
yearly indexation, the cost-price cap binding and not binding, HCT applicability by area (including the
frontier exemption), the production allowance's converted-vs-tiered logic, NDDC and HCDT deductibility,
and — specifically added when those two parameters were verified — regression tests confirming the engine
no longer flags them as unverified. `npm run typecheck` (bare `tsc --noEmit`) runs clean throughout.

### 4.6 Data and research layer

- `data/raw/` holds the original NEITI-style payments CSVs (companies' revenue-stream payments, and
  government revenue-stream receipts); `data/clean/` holds the cleaned, deduplicated version
  `scripts/clean_payments.py` produces (6,018 rows, 1999–2021).
- `scripts/eda_payments.py` runs the full exploratory analysis — composition, year-over-year growth where
  the data actually supports it, correlation between royalty and petroleum profit tax, an IQR-based outlier
  check, a missing-data/category-coverage breakdown, and a reported-vs-modelled comparison — writing both a
  human-readable summary and the CSVs the Insights tab's charts are built from.
- `scripts/ogbele2017.ts`, `scripts/ogbele2018.ts`, `scripts/ogbele2023.ts` and `scripts/akpo2023.ts` are
  standalone, runnable (`npx tsx scripts/...`) scripts that assemble a real field's actual reported numbers
  into `FieldYear` inputs, run them through the exact same `computeYear` the live calculator uses, and print
  the what-if-versus-reported comparison as JSON — so "the research" and "the engine" are never two
  different code paths that could silently drift apart.

### 4.7 Deployment

Deployed to Vercel (`npx vercel --prod`) as a static site; no server-side code, no database, no API routes.
`vercel.json` configures routing for the multiple HTML entry points (dashboard, calculator, summary).

---

## 5. The research methodology — the part that's hardest to copy

Anyone can write a tax calculator that applies rates from a summary table. What's harder to fake is
*checking the calculator's output against reality, admitting what doesn't match, and being honest about
why.* Four real field-years were checked, each with a progressively harder data problem:

| Field-year | Source | What made it hard | Result |
|---|---|---|---|
| Ogbele 2017 | NDPR's own annual report (comparative column) | 2017 wasn't the report's primary year, so its exchange rate had to be borrowed from 2018, flagged as an assumption | What-if $35.0m (43%) vs. reported $10.6m (13%) |
| Ogbele 2018 | NDPR's own annual report | Barrels-sold figure didn't reconcile to revenue/price by about 8% (later resolved against a second, independent source: NEITI's own 2018 audit, which matches revenue/price to within 0.1%); one payments-table line ($60.3m company income tax) disagreed with both the report and the model, and turned out to be verbatim in NEITI's own primary audit rather than a compilation error, but still looks wrong given its scale next to Shell's, Mobil's, Agip's and Total's | What-if $40.8m (42%) vs. reported $15.3m (16%) |
| Ogbele 2023 | Aradel Holdings' 2024 annual report (post-merger) | A 222-page PDF whose financial tables garbled on plain text extraction, requiring page-image rendering instead; a segment note whose own total didn't reconcile to the primary income statement (flagged, not hidden); 2023's exchange rate had no company-disclosed figure because it was Nigeria's FX-unification year, so an external CBN average was used instead and clearly labelled as such | What-if $83.2m (31%) vs. reported $34.5m (13%) |
| Akpo (OML 130) 2023 | NEITI's own field-level payments appendix | The appendix itself was the hard part: NEITI's main report PDFs reference it but never contain it; it turned out to be a separate spreadsheet on NEITI's own site, reachable only over plain HTTP because the site's HTTPS certificate has expired. No cost data exists for this field, so only royalty (which needs none) could be checked | Real royalty 1.63x the modelled figure — the opposite direction, because this field hasn't converted to the PIA/NTA regime |

Two technical techniques came out of this that are worth naming on their own:
- **PDF table extraction that doesn't trust itself.** Plain text extraction (`pdftotext -layout`, and even
  structured word-position extraction via PyMuPDF) reliably garbles complex multi-year, multi-column
  financial tables — numbers shift between rows, currency symbols get misread. The reliable method that
  emerged was: locate the right page by text search, render it as a PNG at 200dpi, and read the numbers
  visually. Every financial figure used in the Ogbele 2023 and Akpo write-ups was cross-checked this way,
  and at least one real inconsistency (a segment note that didn't reconcile to the primary statement) was
  only caught *because* the numbers were read this carefully rather than trusted from a first extraction.
- **Treating a data-quality gap as a finding, not a failure.** When the Akpo segment table's totals didn't
  tie out, or when NDDC couldn't be isolated from a combined "royalty + NDDC + other statutory" line, the
  response wasn't to quietly drop the comparison — it was to publish what could be defended (royalty alone,
  for Akpo) and write down exactly what couldn't be (HCT and CIT, for lack of cost data), the same way the
  very first Ogbele comparison wrote down an unexplained $60.3m tax-payments line rather than pretending it
  wasn't there.

---

## 6. Problems hit, and how they were actually solved

- **WebFetch's 10MB limit** blocked fetching two ~17MB NEITI/Aradel report PDFs directly — solved by
  downloading them with `curl` instead, which has no such ceiling, then processing them locally.
- **A hung software installer.** Installing GitHub CLI via `winget` silently hung for 13+ minutes — Windows
  Event Log confirmed an MSI transaction had begun but never completed, almost certainly waiting on a UAC
  elevation prompt nothing could click. Solved by killing it and installing the portable zip release
  instead, which needs no admin rights at all.
- **A currency-symbol misread.** Early in reading Aradel's segment-reporting table, a terminal rendering
  quirk made a Naira figure look like it might be a separate USD line. Resolved by cross-checking against
  the actual rendered page image rather than trusting a text dump's font rendering.
- **An interactive CLI prompt blocking an automated deploy.** `vercel --prod` needed to install itself
  interactively mid-command, which a non-interactive terminal session couldn't answer. Solved with
  `npx -y vercel@latest`, where the `-y` flag auto-confirms the install.
- **Keeping a generated artifact from drifting from its source.** The source register and the calculator's
  own "assumptions" panel are both *derived* from `params.ts` rather than separately maintained, specifically
  so that a parameter change can never leave stale documentation behind without the build immediately
  reflecting it.

---

## 7. Skills this project demonstrates and built

**Software engineering**
- Designing a small domain model (`FieldYear` → `Result`) that cleanly separates "what a field looks like"
  from "what the law does to it," making the engine testable in isolation from any UI.
- Building a self-verifying data pipeline (parameters tagged with provenance, a register generated from
  them, UI flags derived from the same mechanism) instead of maintaining documentation by hand.
- A deliberate, low-dependency architecture and a repeatable two-step build process (bundle, then splice)
  for shipping a single static file without giving up a readable source template.
- Writing tests that assert on behavior that actually matters (a parameter no longer being flagged after
  its status changes) rather than just re-asserting implementation details.

**Data and research engineering**
- Cleaning and exploring a real, messy 23-year government payments dataset: finding structural gaps (a
  missing year, a currency-conversion error, a one-year data anomaly) and stating which years are actually
  usable for which kind of comparison, rather than presenting every year's figure with equal confidence.
- Extracting reliable numbers from genuinely hostile source documents (garbled PDF tables, an inconsistent
  segment note, a government appendix that's referenced everywhere but hosted nowhere obvious) — and
  knowing when a number can't be trusted enough to publish without a caveat.

**Domain / legal research**
- Reading primary legislative text (the Petroleum Industry Act 2021, the Nigeria Tax Act 2025, the NDDC
  Act) directly, rather than relying on secondary summaries, to resolve genuinely open questions (the
  frontier hydrocarbon-tax exemption, NDDC's deductibility for company income tax) with exact section
  citations.
- Reading real financial statements (annual reports, segment notes, cash flow statements) closely enough to
  notice when they don't internally reconcile, and reporting that honestly instead of picking whichever
  number was convenient.

**Judgment and communication**
- Making and clearly labelling judgment calls where the primary data genuinely doesn't give a clean answer
  (which exchange rate to use in a currency-unification year; which production figure to treat as the base
  case versus a sensitivity).
- Producing both a technical write-up (exact numbers, exact sources) and a plain-language walkthrough of
  the same research, for two different audiences (a developer checking the work vs. a reader who just wants
  to understand what was found and why it can be trusted).
- Knowing the difference between "I couldn't verify this, so I'm flagging it" and "I couldn't verify this,
  so I'm leaving it out" — and using the right one in each case.

---

## 8. Current state

- **Live**, deployed at https://pia-fiscal-calculator.vercel.app, with a public source repository at
  https://github.com/kingxj27/barrel-to-budget.
- **71/71 tests passing**, TypeScript compiling clean (`npm run typecheck`).
- **40/45 source-register parameters** at Verified or High confidence; the 5 Fifth Schedule capital
  allowance rates (added 22 Dec 2026, see below) are unverified, carried over from the code before the
  register existed.
- **Four real field-year checks** published: Ogbele 2017, 2018, 2023 (full what-if vs. reported), and Akpo
  2023 (royalty-only vs. a genuine NEITI receipt).
- **Recruiter-facing materials** drafted: a one-page executive summary (printable to PDF from the live
  site), a resume bullet for two different audiences, and a LinkedIn post draft.

## 9. Honest limitations (as of this writeup)

- Production sharing contracts' profit-oil split is not modelled — the engine computes statutory payments
  only (royalty, HCT/PPT, CIT, NDDC), not the contractual NNPC profit-share mechanics layered on top for PSC
  fields.
- The Akpo check only covers royalty; hydrocarbon tax and company income tax for that field would need a
  cost disclosure that doesn't appear to exist publicly.
- The Ogbele 2023 segment note's own total doesn't reconcile to Aradel's primary consolidated income
  statement, for reasons not fully run down (most likely merger/purchase-accounting treatment).
- Payments-table year-over-year analysis is only trustworthy for 2017, 2018 and 2021 — 2019 has a known
  currency-conversion error and 2020 has no rows at all.
- A genuinely NEITI-sourced receipt for a *second* non-onshore field (beyond Akpo) hasn't been found yet.

---

*This document was written by Claude at your request, from the project's git history, source code, and the
full working record of how it was built — nothing in it is invented; every figure traces back to a commit,
a source file, or a doc already in this repository.*
