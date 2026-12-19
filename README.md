# Barrel to Budget

**[Live demo](https://pia-fiscal-calculator.vercel.app)** · **[Executive summary](https://pia-fiscal-calculator.vercel.app/page/summary.html)**

Who wins from a Nigerian oil field: the government or the company? This tool models one field-year under the Petroleum Industry Act 2021 and the Nigeria Tax Act 2025 (effective 1 January 2026) and reports government take, company return and which inputs are still unverified.

**Status: engine, multi-year lifecycle and three archetypes, checked against the PIA 2021 and NTA 2025 text — plus a working front end.** Every figure is labelled verified, unverified or assumed.

## What it does

For one field and one year it calculates:

1. Royalty: production royalty on tranches (Seventh Schedule para 10) plus price royalty with 2% yearly indexation (para 11)
2. Host Communities Development Trust contribution and NDDC levy
3. Hydrocarbon tax (HCT) with the 65% cost-price cap (opex and capital allowance only, excess carried forward) and the production allowance
4. Company income tax (HCT is not deductible) and the 4% development levy where HCT does not apply
5. Government take, its share of pre-fiscal cash profit, and the company's net cash

Each result lists the unverified or assumed parameters it relied on, so nobody mistakes a draft number for a legal one.

## The interface

- **`page/dashboard/index.html`** — the main app: a sidebar-tabbed shell (Story, Calculator, Insights, Break-even, Ogbele, Method and assumptions, Summary). Story is a scrolling narrative; the other tabs reuse the calculator, explainer and summary pages below, embedded and auto-sized to their content. Has a light/dark toggle (the bulb icon) that also applies to anything embedded in it.
- **`page/app/index.html`** — the calculator on its own: oil price, production and licence terms in, government take and the split out, with every assumption behind the result listed and labelled. Includes a sensitivity-analysis tool (sweep one input, royalty rate or the hydrocarbon-tax cost-price cap from -40% to +40%, see government take and company net cash move).
- **`page/index.html`** — the narrative explainer: break-even and sensitivity charts across three illustrative fields (onshore, shallow water, deepwater), the Ogbele real-field comparison, and the method/assumptions page (including the statutory source register). `page/app/template.html` is the calculator's source; run the build step below after editing it.
- **`page/summary.html`** — a one-page, printable executive summary: the problem, the method, three findings, one chart, key limitations and recommendations. Has its own "Save as PDF" button.
- **`page/qa/index.html`** — Charles's own quiz-review notes, not part of the public site.

Don't just open the HTML files directly — the dashboard embeds the other pages as iframes with root-relative paths (`/page/...`), which only resolve over an actual server. Run `npm run dev`, then open `http://localhost:4199/page/dashboard/index.html`.

## Run it

```bash
npm install
npm run dev        # serves the site at http://localhost:4199
npm test           # 46 tests
npm run typecheck
npm run build-register   # regenerate the source register after editing src/params.ts

# after editing page/app/template.html, rebuild the calculator:
node -e "const fs=require('fs');const t=fs.readFileSync('page/app/template.html','utf8');const e=fs.readFileSync('page/app/engine.js','utf8').trim();const m='/*ENGINE*/';const i=t.indexOf(m);fs.writeFileSync('page/app/index.html',t.slice(0,i)+e+t.slice(i+m.length));"
```

## Layout

| Path | Purpose |
|---|---|
| `src/params.ts` | Every rate and rule, each with a status and a source |
| `src/engine.ts` | The calculation |
| `src/lifecycle.ts`, `src/archetypes.ts` | Multi-year run: production profile, capex, Fifth Schedule allowances, loss and cap carry-forward |
| `tests/` | Tests against hand-calculated and independently scripted numbers |
| `scripts/sweep.ts` | Runs each archetype across oil prices |
| `docs/lifecycle-check.py` | Independent re-calculation of the onshore life, used by the tests |
| `docs/hand-calculation.md` | The two toy-field cases worked step by step |
| `docs/method-note.md`, `docs/ogbele-*-comparison.md` | The method write-up and the Ogbele what-if working |
| `data/Nigerian_Petroleum_Fiscal_Terms_PIA_v2.xlsx` | Fiscal terms table, change log, open questions |
| `data/raw/`, `data/clean/`, `scripts/clean_payments.py` | Payments data (company and government revenue streams, 1999-2021) and the cleaned oil and gas table |
| `docs/eda/`, `scripts/eda_payments.py` | Payments EDA behind the Insights tab |
| `scripts/build-source-register.ts`, `docs/source-register.md`/`.json` | Every parameter in `src/params.ts`, flattened with its Act, section and a confidence tier derived from status. Rerun after any change to `src/params.ts`; also renders on the Method page |
| `page/` | The front end — see "The interface" above |

## How the work is split

- **Charles:** reads the law, decides how each rule works, sources and cleans the data, and checks every output by hand.
- **Claude:** writes the code and tests, and explains any line on request.

## Known limits

- Yearly average production stands in for the PIA's monthly royalty test
- No PSC cost-oil mechanics, gas fields or minimum effective tax rate
- Capital allowances are an input, not computed from a capex schedule
- Deep offshore pays hydrocarbon tax (NTA s.65(1)); the frontier exemption (NTA s.65(4), Act No. 7 of 2025) is confirmed against the signed text
- NDDC deductibility for CIT is confirmed (NTA s.68(1)(h) expressly names NDDC contributions as deductible; s.21 does not disallow it); the NDDC 3% rate (NDDC Act s.14(2)(b)) is confirmed against the signed Act, not a draft
- Production sharing contracts are not modelled; the deepwater archetype covers licence terms only
- The Ogbele what-if is a counterfactual, not a validation — the PIA did not apply in 2017 or 2018, and the Nigeria Tax Act 2025 is not in force until 1 January 2026, so every historical comparison assumes rules that did not exist yet. Known unreconciled gaps: 2018 barrels (1.30m implied vs 1.2m reported sold), a $60.3m 2018 company-income-tax line in the payments table that neither the annual report nor the model supports, and payments-table royalty running below the reported royalty line
- Payments data is only usable year-over-year for 2017, 2018 and 2021 — 2019 has a naira-conversion error, 2020 has no rows
- Not tax or legal advice

## Next steps

1. Done: Charles rewrote the Story tab's chapter copy and the Insights tab's "so what" lines in his own voice (both were originally drafted by Claude from the EDA summary and pitch notes).
2. Charles to fill in the URL and date-checked columns of the statutory source register (Method page, or `docs/source-register.md`) against the primary legal text — Claude generated the register from `src/params.ts` but has not read the gazetted Acts directly, so those two columns are deliberately left blank rather than guessed.
3. Done: the two open questions (frontier HCT exemption, NDDC rate and deductibility) are settled — see "Known limits" above. All 40 parameters in the source register are now Verified/High confidence. Still open: PSC provisions are not modelled at all (out of scope, not an open question to settle).
4. All three agreed extras are done, in the calculator below the stats: the "who gains, who loses" price read-out, the side-by-side scenario comparison ("Save this as Case A, to compare"), and the one-page summary ("Copy one-page summary" to clipboard, "Save as PDF" via the browser's print dialog).
5. Done: a second field-year check, Ogbele 2023 (post-merger Aradel Holdings), is in `docs/ogbele-2023-comparison.md` — same shape as 2017/2018 (what-if roughly 2.4x reported), but built from a segment note whose own total doesn't reconcile to the primary financial statements, and an external (not company-disclosed) exchange rate. Also done: a genuine NEITI field-level receipt, for a non-onshore field — Akpo (OML 130, deep offshore PSC), royalty only, in `docs/akpo-2023-royalty-check.md`. Found on NEITI's own site (the main OGA report PDFs reference the appendix but don't contain it); real royalty came in 1.63x the modelled figure, the opposite direction from Ogbele, consistent with this PSC not yet having converted to the PIA/NTA regime.
6. From an outside reviewer's feedback, all done: the statutory source register (Method page), the sensitivity-analysis tool (Calculator page), the executive summary (Summary page, `page/summary.html`), and the deeper EDA pass (Insights page — composition over time, concentration across years, year-over-year growth, correlation, a principled outlier check, a category-level missing-data breakdown, and a reported-vs-modelled mix comparison; full workings in `docs/eda/EDA_summary.md`, Part 2).
