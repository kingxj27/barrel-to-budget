# Barrel to Budget: project context for Claude Code

Owner: Charles (Nyong Charles Utobong), final-year Software Engineering student, Abuja. Portfolio project for a KPMG recruiter and MBB applications. Claude writes the code; Charles does the legal reading, the logic and data sorting, and must be able to defend every number. When he is confused, give slow, one-step instructions.

## What this is
An oil and gas fiscal regime calculator under the Petroleum Industry Act 2021 and the Nigeria Tax Act 2025. TypeScript engine in `src/`, 71 tests in `tests/`, payments EDA in `scripts/eda_payments.py` and `docs/eda/`, published pages in `page/`.

Run: `npm install`, `npx vitest run`, `npx tsx scripts/sweep.ts`.

## Rules the code follows (do not change without Charles's say-so)
- Government take = royalty + HCT + CIT + development levy + NDDC. HCDT is counted separately (not in take).
- Royalty: tranches by area (onshore 5% / 7.5% / 15% above 10,000 bopd; deep 5% to 50,000 then 7.5%) plus price royalty (0% at or below $50, 5% at $100, 10% at $150, +2% a year indexation from 2021). Additive.
- HCT 30% PML, 15% PPL. Applies to deep offshore (NTA s.65(1)); frontier exemption confirmed, NTA s.65(4) (Act No. 7 of 2025). 65% cost-price cap on opex, capital allowances and carried excess. Royalty, HCDT, rents, NDDC outside the cap.
- CIT 30%, development levy 4% (not on HCT profits). HCT not deductible for CIT.
- NDDC deductible for CIT is VERIFIED: NTA s.68(1)(h) expressly names Niger Delta Development Commission contributions as deductible; s.21 does not disallow it. Rate 3% (NDDC Act s.14(2)(b)) is VERIFIED against the signed Act, not a draft.
- Every parameter in `src/params.ts` has status verified / unverified / assumption. Keep that system.

## Key results (must still reproduce)
- Ogbele 2018 what-if: revenue $96.48m, take $40.81m (42.3%). Reported paid about $15.3m.
- Ogbele 2017 what-if: revenue $80.85m, take $34.96m (43.2%). Reported paid about $10.6m.
- Break-even (field / company / premium): onshore $23 / $28 / +$5; shallow $37 / $47 / +$10; deepwater $40 / $50 / +$10 (the premium is now derived from the rounded field/company figures shown, so it always reconciles with them).
- These are a COMPARISON, not a validation: the PIA did not apply in 2017 or 2018.

## Open items (list them, do not hide them)
- Capital allowance can now be derived from a capex schedule (`src/capitalAllowance.ts`, PIA Fifth Schedule para 17(1), 20/20/20/20/19% over 5 years from the year an asset is first used), fed into the existing `capitalAllowanceUsd` input rather than typed by hand. Wired into `src/lifecycle.ts`'s archetype sweep, and into the standalone calculator's own UI (an optional "Derive from a capex schedule" panel under Advanced, 5 fields for this year back to 4 years ago; it fills and read-only-locks the "Capital allowance, $m a year" field while any of the 5 are non-empty). The 5 rate params are UNVERIFIED: carried over from the code before the source register existed, not yet personally reread against the signed Act.
- Deepwater/frontier HCT applicability was re-checked 2026-12-22 against `src/params.ts`'s `hct.appliesTo` and confirmed already correct (deep offshore pays, frontier is exempt, NTA s.65(1)/(4)) — an external review flagged this as a gap, but it was a false positive; no change was needed.
- Monthly production profile is now available: `FieldYear.monthlyShape` (12 relative weights, Jan-Dec) makes `computeYear` apply the para 10 bpd tranches month by month instead of once to the year's average, via `royaltyBarrelsPerDayMonthly` in `src/engine.ts`. Optional and flagged as an explicit modelling "assumption" (not a verified legal rule) when used. Wired into the standalone calculator's UI (an optional "Monthly production shape, 12 numbers" text field under Advanced, comma-separated, ignored if not exactly 12 valid numbers). `src/lifecycle.ts`'s archetype sweep doesn't use it (the three illustrative archetypes have no seasonality, so the flat-average figure is already exact for them).
- Gas modelling, PSC cost-oil mechanics, and Minimum Effective Tax Rate: decided out of scope 2026-12-23, by design not by gap. Documented on the Method page, in README, and in the calculator's own info note; the deep offshore/frontier result also shows a PSC-specific line directly. Reasoning: this is a single oil field's licence-level fiscal terms, and each of those three needs its own cost/revenue mechanics modelled with the same section-by-section statutory rigor as everything else here, which a "simplified" version would undercut rather than extend.
- 2018 barrels: revenue/price gives 1.30m vs the company's own reported "1.2m sold." Mostly resolved 2026-12-23: NEITI's 2018 Oil and Gas Audit report (fetched from eiti.org) states NDPR's 2018 "fiscalised production" as 1,302.67 thousand barrels (1.303m), matching revenue/price to within 0.1%. "1.2m sold" is likely a different, rounded, narrative-text measure, not a real contradiction.
- Payments table shows $60.26m NDPR 2018 company income tax, exceeding Shell/Mobil/NAOC/Total's own 2018 CIT in the same dataset despite NDPR being a single small marginal field. Checked 2026-12-23 against the primary source: NEITI's 2018 Oil and Gas Audit report states the same $60.26m verbatim (p.70 of the PDF), so it isn't a digitization error in this project's dataset — it's in the audit itself. Still very likely wrong as a real tax payment given the scale comparison; exact cause (NEITI error vs. a genuine multi-year settlement) not established. See `docs/ogbele-2018-comparison.md`.
- Payments royalty below report royalty line; the payments figure actually agrees closely with the PIA what-if model (both independent of the report), so the report's own royalty figure is the outlier, not the payments data. Exact cause (bundled line item, accrual true-up) not established.
- Ogbele-only capex not stated (preset uses an estimate midpoint; does not change take).
- Usable payments years: 2017, 2018, 2021 only. 2019 checked 2026-12-23: the N306/$1 conversion rate is internally consistent and `scripts/clean_payments.py` takes `revenues_USD` as given (doesn't recompute it), so this project's own pipeline isn't at fault — the underlying naira figures are themselves too small by roughly 100-400x across the whole 2019 NGN slice of the dataset (not just NDPR: Shell/Chevron/Mobil's 2019 royalty rows are 100-400x below their 2018 USD-denominated ones too), a source-disclosure problem. 2020 has no NDPR rows (other companies do have 2020 rows that year).

## Front end: what exists
`page/app/template.html` + `page/app/engine.js` build `page/app/index.html` (single self-contained page, light and dark tokens, Ogbele presets, split bar, breakdown table, assumptions list). Rebuild: bundle `page/app/entry.ts` with esbuild (IIFE, minify) to `engine.js`, then replace `/*ENGINE*/` in the template. Also `page/barrel_to_budget.html` (chart page), `page/qa/index.html`, `page/study/index.html`.

## Front end: build plan (agreed with Charles)
Look: app-style layout with sidebar or tabs, a strip of four headline figures, charts and tables in cards (inspired by a Bonsai-style dashboard). Borrow the layout only: no Bonsai branding or assets. Settled: dark green hero on the Story tab with his content; the whole site is dark-mode only now (the earlier light/dark toggle was removed). His earlier checklist said no icons, badges or decoration.
Tabs: Story, Calculator, Insights (EDA charts and tables rebuilt as interactive charts from the CSVs in `docs/eda/`), Break-even, Ogbele, Method and assumptions.
Story page: scrolling narrative, 4 to 6 chapters, one real number or chart each: dependence (73.9% to 25.8%), the layers, Ogbele, the honest gap, break-even, then "your turn". Draft the copy from his pitch; he rewrites it in his own voice.
Extras agreed: (6) scenario comparison, two cases side by side; (7) "who gains, who loses" read-out (price where government take exceeds what the company keeps); (8) one-page summary as a Copy button plus a PDF saved in the folder. Published artifacts cannot start downloads or print, so no Download button.
Every chart and table gets a one-line "so what". Add a "what the model can't tell you" box. Method page lists parameters with status and source. Insights tab must state the data limits.

## Design references (in `design/`)
The dashboard layout references (sidebar, tabs, four-figure strip, cards — screenshots from other products, Bonsai/WFP, for layout ideas only) were removed from git on 2026-12-28 as repo cleanup; they're no longer in the working tree. `5_ui_checklist.jpg` is Charles's 20-point UI checklist. `hero_rig_worker_ai.png` is an AI-generated image Charles made for the story page hero. Label it as an illustration on the page, embed it as a compressed data URI (published pages cannot load remote images), and check the text on top of it for contrast in both themes.

## Housekeeping
README.md was refreshed 2026-12-22 (test count, Ogbele/Akpo provenance, a trimmed "what's left" section). Keep it in sync with this file when either changes.
Keep the email and artifact URLs out of shared pages.
