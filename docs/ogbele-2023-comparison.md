# Ogbele (Aradel Holdings) 2023: PIA/NTA what-if against what was reported

A what-if, one year, same method as 2017/2018 (`scripts/ogbele2023.ts`). This is a second, independent
field-year check, four years after the field's operator (NDPR) merged into Aradel Holdings Plc and the
business grew well beyond a single field — Ogbele is still isolable for 2023 specifically, because that
year it was Aradel's only producing crude-and-gas asset (Omerelu had not started producing; OML 34 is
equity-accounted as an associate, outside segment revenue).

Source: Aradel Holdings Plc 2024 Annual Report (`page/...` not published on the dashboard; this is a
backing research document, like the 2017/2018 Ogbele comparisons). Figures below come from three parts of
that report: the "Crude Oil" segment note (3.1 Segment Profit/(Loss) Disclosure, in Naira), the
Statement of Cash Flows (USD) note, and the Cost of Sales (USD) note.

## Why this one is less clean than 2017/2018

- **No company-disclosed exchange rate for 2023.** The 2018 and 2017 what-ifs used NDPR's own stated
  rate (N305/$1). Aradel's 2024 report discloses only a year-end spot rate (N899.39/$1 at 31 Dec 2023),
  not a full-year average — and 2023 is the year Nigeria's FX regime was unified (June 2023), so the
  rate moved from roughly N460 to roughly N900 over the year. This what-if uses the CBN's own published
  2023 annual average, N634.16/$1 — an external rate, not one Aradel itself stated, and genuinely
  uncertain for a transition year like this one.
- **The segment note's own total doesn't reconcile to the primary financial statements.** Crude Oil +
  Gas + Refined Products + Investment Properties, less eliminations, should equal Group consolidated
  revenue. For FY2023 it doesn't: the segment note's arithmetic is internally consistent (the four
  segments and the eliminations column sum correctly to its own "Consolidation" figure), but that
  figure doesn't match the Group's reported consolidated revenue in the primary USD income statement.
  The most likely explanation is purchase-accounting or pro-forma treatment following the 2023
  NDPR/NewCross-into-Aradel merger, but this wasn't confirmed by reading further into the report. Flagged
  here rather than hidden, same as 2018's unexplained $60.3m company-income-tax line.
- **"Tax paid" and "capex" are Group-level, not Ogbele-specific**, because the cash flow statement
  isn't segmented. For 2023 this is a reasonable proxy (Ogbele was effectively the only material
  producing asset), but it's a looser link than 2017/2018, which could tie cash tax paid directly to the
  one-field company.
- **Royalty isn't reported on its own.** The Cost of Sales note bundles "Royalties and other statutory
  expenses" as a single line (royalty + NDDC levy + other statutory cost), not split out the way the
  2017/2018 annual reports' Note 4 split royalty from everything else.

## Inputs and where each came from

| Input | Value | Source / status |
|---|---|---|
| Crude Oil segment revenue | N170.298bn = $268.54m | 2024 annual report, Note 3.1, 2023 column. Converted at CBN's 2023 average rate (external, not company-disclosed) |
| Crude Oil segment opex (excl. D&A) | N75.019bn = $118.30m | Same note |
| Crude Oil segment D&A | N11.796bn = $18.60m | Same note. Stands in for capital allowances (assumption, same as 2017/2018) |
| Barrels in the model | 3.5405m (9,700 a day) | Reported: Ogbele 2023 average crude rate, 9.7 kbbl/d (Operational Review, p.21). Verified |
| Fiscal price | $75.85 a barrel | Derived: segment revenue / barrels. No company-disclosed realised price for 2023 (unlike 2018's reported $74) |
| Group cash tax paid | $10.05m | Statement of Cash Flows (USD), "Tax paid". Verified, already in USD |
| Group capex | $51.50m | Statement of Cash Flows (USD), "Purchase of property, plant and equipment". Verified, already in USD |
| Royalty + NDDC + other statutory (combined) | $24.48m | Cost of Sales (USD) note. Verified, already in USD. Not split into royalty alone |
| NDDC | not modelled | Not available separately in this report. Understates both the what-if and reported-paid comparisons (same gap as 2017) |
| Lease | Converted PML, production allowance $2.50 a barrel | Assumption, same as 2017/2018 |
| Rates | HCT 30%, CIT 30%, cost cap 65%, HCDT 3% of opex | PIA text, verified |

## Result: base case

| Layer | PIA/NTA what-if, $m | Reported (segment + group cash figures), $m |
|---|---|---|
| Royalty | 22.45 (terrain 16.68 + price 5.77) | bundled into the $24.48m line below |
| Hydrocarbon tax | 29.04 | nil |
| Company income tax | 31.69 | 10.05 (cash tax paid) |
| NDDC + other statutory | 0 (not modelled) | bundled into the $24.48m line above |
| Royalty + NDDC + other (combined, as reported) | — | 24.48 |
| **Total** | **83.18 (31.0% of revenue)** | **34.54 (12.9%)** |

All 40 engine parameters used here are Verified/High confidence — this what-if raised no flags, unlike
2017/2018 which ran before the frontier-exemption and NDDC questions (Q6, Q8) were resolved.

## Reading it

- Same shape as 2017/2018: the what-if is roughly 2.4x what was reported (2.7x in 2018, 3.3x in 2017) —
  the gap narrows a little over time, but the direction is consistent across three different years and
  two different reporting regimes (NDPR standalone, then Aradel Holdings post-merger).
- The gap is harder to attribute specifically here than in 2017/2018, because royalty isn't reported
  separately and both "reported" figures (cash tax paid, bundled royalty+NDDC+other) are Group-level,
  not confirmed as pure Ogbele numbers.
- The exchange-rate choice matters more for this year than any other what-if in this project: at
  the year-end spot rate (N899.39/$1) instead of the CBN average (N634.16/$1), the same Naira figures
  would convert to meaningfully smaller dollar amounts, which would change the revenue, opex and tax
  figures in this table but likely not the take-as-a-share-of-revenue finding, since both numerator and
  denominator would scale together.

## Limits

One year. No incentives, no loss carry-forward, no minimum tax. NDDC not modelled (same as 2017). The
segment note's reconciliation gap (described above) means the "reported" side of this comparison rests on
one unverified assumption more than 2017/2018 did: that the Crude Oil segment figures, despite not tying
to the Group total, are still a reasonable read of Ogbele's own 2023 activity. Exchange rate is an
external CBN average, not company-disclosed, for a year when the true average is genuinely uncertain.
