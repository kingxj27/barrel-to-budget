# Barrel to Budget

**[Live demo](https://pia-fiscal-calculator.vercel.app)** · **[Executive summary](https://pia-fiscal-calculator.vercel.app/page/summary.html)**

Who wins from a Nigerian oil field: the government or the company? This tool models one field-year under the Petroleum Industry Act 2021 and the Nigeria Tax Act 2025 (effective 1 January 2026) and reports government take, company return and which inputs are still unverified.

**Status: engine, multi-year lifecycle and three archetypes, checked against the PIA 2021 and NTA 2025 text, plus a working front end.** 40 of the 45 parameters in the statutory source register are verified against the signed Acts; the 5 Fifth Schedule capital allowance rates are unverified (carried over from the code before the register existed). Every figure is still labelled verified, unverified or assumed, so a reader can tell which is which.

## What it does

For one field and one year it calculates:

1. Royalty: production royalty on tranches (Seventh Schedule para 10) plus price royalty with 2% yearly indexation (para 11)
2. Host Communities Development Trust contribution and NDDC levy
3. Hydrocarbon tax (HCT) with the 65% cost-price cap (opex and capital allowance only, excess carried forward) and the production allowance
4. Company income tax (HCT is not deductible) and the 4% development levy where HCT does not apply
5. Government take, its share of pre-fiscal cash profit, and the company's net cash

Each result lists the unverified or assumed parameters it relied on, so nobody mistakes a draft number for a legal one.

## The interface

- **`page/dashboard/index.html`**, the main app: a sidebar-tabbed shell (Story, Calculator, Scenarios, Sensitivity, Insights, Break-even, Ogbele, Method and assumptions, Summary). Story is a scrolling narrative; the other tabs reuse the calculator, explainer and summary pages below, embedded and auto-sized to their content. Dark mode only.
- **`page/app/index.html`**, the calculator on its own: oil price, production and licence terms in, government take and the split out, with every assumption behind the result listed and labelled. Includes a "who gains, who loses" price read-out, a side-by-side scenario comparison, and a sensitivity-analysis tool (sweep one input, royalty rate or the hydrocarbon-tax cost-price cap from -40% to +40%, see government take and company net cash move).
- **`page/index.html`**, the narrative explainer: break-even and sensitivity charts across three illustrative fields (onshore, shallow water, deepwater), the Ogbele real-field comparison, and the method/assumptions page (including the statutory source register and the independent checks). `page/app/template.html` is the calculator's source; run the build step below after editing it.
- **`page/summary.html`**, a one-page, printable executive summary: the problem, the method, three findings, one chart, key limitations and recommendations. Has its own "Save as PDF" button.
- **`page/qa/index.html`**, Charles's own quiz-review notes, not part of the public site.

Don't just open the HTML files directly. The dashboard embeds the other pages as iframes with root-relative paths (`/page/...`), which only resolve over an actual server. Run `npm run dev`, then open `http://localhost:4199/page/dashboard/index.html`.

## Run it

```bash
npm install
npm run dev        # serves the site at http://localhost:4199
npm test           # 71 tests
npm run typecheck
npm run build-register   # regenerate the source register after editing src/params.ts

# after editing page/app/template.html, rebuild the calculator:
node -e "const fs=require('fs');const t=fs.readFileSync('page/app/template.html','utf8');const e=fs.readFileSync('page/app/engine.js','utf8').trim();const m='/*ENGINE*/';const i=t.indexOf(m);fs.writeFileSync('page/app/index.html',t.slice(0,i)+e+t.slice(i+m.length));"
```

## Layout

| Path | Purpose |
|---|---|
| `src/params.ts` | Every rate and rule, each with a status and a source |
| `src/engine.ts` | The calculation; optionally applies the royalty tranches month by month against a production shape instead of the year's average |
| `src/capitalAllowance.ts` | Derives a year's capital allowance from a capex schedule (Fifth Schedule para 17(1), 20/20/20/20/19% over 5 years per tranche) |
| `src/lifecycle.ts`, `src/archetypes.ts` | Multi-year run: production profile, capex, Fifth Schedule allowances, loss and cap carry-forward |
| `tests/` | Tests against hand-calculated and independently scripted numbers |
| `scripts/sweep.ts` | Runs each archetype across oil prices |
| `docs/lifecycle-check.py` | Independent re-calculation of the onshore life, used by the tests |
| `docs/hand-calculation.md` | The two toy-field cases worked step by step |
| `docs/method-note.md`, `docs/ogbele-*-comparison.md` | The method write-up and the Ogbele what-if working, for 2017, 2018 and 2023 |
| `docs/akpo-2023-royalty-check.md` | An independent check against a genuine NEITI field-level receipt (Akpo, OML 130, deep offshore), royalty only |
| `data/Nigerian_Petroleum_Fiscal_Terms_PIA_v2.xlsx` | Fiscal terms table, change log, open questions |
| `data/raw/`, `data/clean/`, `scripts/clean_payments.py` | Payments data (company and government revenue streams, 1999-2021) and the cleaned oil and gas table |
| `docs/eda/`, `scripts/eda_payments.py` | Payments EDA behind the Insights tab |
| `scripts/build-insights-data.ts`, `page/dashboard/assets/insights-data.json` | The row-level dataset behind the Insights tab's year/category/company filters, built from `data/clean/og_payments_clean.csv`. Rerun with `npm run build-insights-data` after the CSV changes |
| `scripts/build-source-register.ts`, `docs/source-register.md`/`.json` | Every parameter in `src/params.ts`, flattened with its Act, section and a confidence tier derived from status. Rerun after any change to `src/params.ts`; also renders on the Method page |
| `page/` | The front end, see "The interface" above |

## How the work is split

- **Charles:** reads the law, decides how each rule works, sources and cleans the data, and checks every output by hand.
- **Claude:** writes the code and tests, and explains any line on request.

## Known limits

- A monthly production profile is available (`FieldYear.monthlyShape`), including in the standalone calculator's own UI, applying the royalty tranches month by month instead of once to the year's average; it's optional and flagged as a modelling assumption when used
- Capital allowances can be derived from a capex schedule (`src/capitalAllowance.ts`), in the multi-year archetype run and in the standalone calculator's own "Derive from a capex schedule" panel; the Fifth Schedule rates themselves are unverified
- Deep offshore pays hydrocarbon tax (NTA s.65(1)); the frontier exemption (NTA s.65(4), Act No. 7 of 2025) is confirmed against the signed text
- NDDC deductibility for CIT is confirmed (NTA s.68(1)(h) expressly names NDDC contributions as deductible; s.21 does not disallow it); the NDDC 3% rate (NDDC Act s.14(2)(b)) is confirmed against the signed Act, not a draft
- Production sharing contracts, gas fields (associated or non-associated) and the minimum effective tax rate are a deliberate scope decision, not a gap: this is a single oil field's licence-level fiscal terms, and each of those needs its own cost/revenue mechanics modelled with the same rigor as everything else here, not a rough approximation. The calculator shows this in its own info note and, for deep offshore and frontier (where PSCs are most common), directly under the result. The deepwater archetype covers licence terms only
- The Ogbele what-if is a counterfactual, not a validation. The PIA did not apply in 2017 or 2018, and the Nigeria Tax Act 2025 only took effect on 1 January 2026, so every historical comparison assumes rules that did not exist yet. 2018 barrels (1.30m implied by revenue/price vs the company's own "1.2m sold") is now mostly resolved: NEITI's 2018 Oil and Gas Audit report states NDPR's "fiscalised production" as 1.303m, matching revenue/price to within 0.1% — "1.2m sold" looks like a different, rounded, narrative figure, not a real contradiction. Two gaps remain: a $60.26m 2018 company-income-tax line in the payments table that neither the annual report nor the model supports — confirmed verbatim in NEITI's own primary audit (not a compilation error), and still very likely wrong as a real payment, since it's the single largest 2018 CIT line in the whole dataset, bigger than Shell's, Mobil's, Agip's or Total's, for a company running one small marginal field; and payments-table royalty running below the reported royalty line (though it agrees closely with the PIA what-if, so the report's own figure looks like the outlier there, not the payments data)
- Payments data is only usable year-over-year for 2017, 2018 and 2021. 2019's naira figures are themselves too small by roughly 100-400x across the whole dataset (confirmed against Shell/Chevron/Mobil too, not just NDPR) — the conversion rate used is internally consistent, so this is a source-disclosure problem, not something this project's own scripts can fix. 2020 has no NDPR rows
- Not tax or legal advice

## What's left

The core engine, front end, source register and independent checks are done; see `docs/akpo-2023-royalty-check.md`, `docs/ogbele-2023-comparison.md` and `docs/eda/EDA_summary.md` for the most recent additions. Genuinely open items, roughly in order of impact:

1. ~~A real capital allowance engine.~~ Done, including the standalone calculator's own UI: an optional "Derive from a capex schedule" panel (this year plus up to 4 years back) computes the Fifth Schedule allowance and fills the capital allowance field, read-only while active. Still open: have Charles reread the Fifth Schedule rates against the signed Act (currently unverified).
2. ~~A monthly production profile option.~~ Done, including the standalone calculator's own UI: an optional "Monthly production shape" field (12 comma-separated numbers) runs the royalty test month by month instead of the yearly average.
3. ~~A decision, and a clearly labelled banner either way, on gas fields and PSC cost-oil mechanics.~~ Decided: both are out of scope, along with the minimum effective tax rate, documented on the Method page and shown in the calculator's own info note (and, for deep offshore/frontier, directly under the result).
4. Charles to keep rereading the statutory source register's date-checked column against the primary legal text as any parameter changes; `scripts/build-source-register.ts` regenerates it from `src/params.ts`.
