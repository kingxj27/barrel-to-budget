# Ogbele (NDPR) 2018: PIA what-if against what was reported paid

A what-if. The PIA did not apply in 2018. One year only. Money in USD at N305 to $1 (the company's own rate, report p.17).
Script: scripts/ogbele2018.ts. Base case with the $71 price was checked against an independent hand calculation (identical). It was re-run at the reported $74 price and not hand-checked again.

## Inputs and where each came from

| Input | Value | Source / status |
|---|---|---|
| Oil revenue | N29.43bn = $96.48m | Note 3 (PDF p.67). Verified |
| Fiscal price | $74 a barrel | Reported: average realised price (annual report p.16). Verified |
| Barrels in the model | 1.304m (3,572 a day) = revenue / price | Derived. Report: 1.2m barrels sold (p.16, rounded), 1.8m produced (p.17) — neither matches revenue/price cleanly. Checked 2026-12-23 against NEITI's 2018 Oil and Gas Audit report (`neiti-oga-2018-report.pdf`, Table 2.6, p.28, via eiti.org): NDPR's own "fiscalised production" for 2018 is stated as 1,302.67 (thousand barrels = 1.303m), matching revenue/price to within 0.1%. The regulatory production figure used for royalty/tax purposes lines up with the model; "1.2m sold" in the company's own report looks like a different, rounded measure (cash sales vs. fiscalised production), not a contradiction of the model |
| Operating cost, oil | $18.22m | Assumption: (cost of sales 16.253 - depreciation 5.328 - royalty 3.550) x oil share 75.4%, / 305 |
| Capital allowance | $13.16m | Assumption: depreciation x oil share stands in for allowances |
| NDDC | $0.499m | Payments data. Rate 3% unverified. Deducted for company income tax: reading of NTA ss.20-21, not confirmed |
| Lease | Converted PML, production allowance $2.50 a barrel | Assumption. Sensitivity below |
| Rates | HCT 30%, CIT 30%, cost cap 65%, HCDT 3% of opex | PIA text, verified |

## Result: base case

| Layer | PIA what-if, $m | Reported paid (annual report), $m | Payments data, $m |
|---|---|---|---|
| Royalty | 7.14 (production 4.82 + price 2.32) | 11.64 (all products) | 6.47 |
| Hydrocarbon / petroleum profit tax | 16.10 | nil | nil |
| Company income tax | 17.07 | 3.67 cash tax paid (all taxes) | 60.26 (verbatim in NEITI's audit; likely still wrong as a real payment) |
| NDDC | 0.50 | not reported | 0.50 |
| **Total** | **40.81 (42.3% of revenue)** | **15.31 (15.9%)** | **67.23 (69.7%)** |

## Sensitivities (PIA what-if, total take)

| Case | Take, $m | % of revenue |
|---|---|---|
| Base | 40.81 | 42.3 |
| Not a converted lease ($8 production allowance) | 38.66 | 40.1 |
| Price $60 / $80 | 40.04 / 41.11 | 41.5 / 42.6 |
| Operating cost +50% | 35.18 | 36.5 |
| Reported 1.2m barrels sold at $74 (revenue $88.8m) | 36.05 | 40.6 |
| Group admin costs (N7.04bn x 75.4%) also deducted, approx. (earlier run, not repeated) | about 30 | about 31 |

## What to say, and what not to say

- Under PIA-style terms the field would owe roughly $35m to $41m on these inputs, about two and a half times the $15.3m the report shows it paid.
- Part of the gap is probably tax incentives and brought-forward losses: Note 24 shows N9.03bn of previously unrecognised incentives and N3.06bn of unrecognised losses recognised in 2018. The what-if models neither.
- Royalty is below 5,000 barrels a day, so the whole production royalty falls in the 5% tranche.
- Share of pre-fiscal profit is not meaningful for 2018: capex was $26m to $43m against a $13m allowance proxy, so the take exceeds cash profit at the high end.
- The payments-data company income tax ($60.26m, 62% of revenue) disagrees with both the report and the model. Checked 2026-12-23 against the primary source directly: NEITI's 2018 Oil and Gas Audit report (`neiti-oga-2018-report.pdf`, company fiscal-payments table, p.70, via eiti.org) states the same figure for NDPR verbatim ("CIT 60.26", $m). So this isn't a digitization error introduced when the payments CSV was compiled — the figure is in the primary audit itself. It is still very likely wrong as a real tax payment: it is the single largest 2018 company-income-tax line in the whole payments dataset, ahead of Total E&P Nigeria ($47.9m), NAOC/Agip ($43.6m), Mobil Producing Nigeria ($23.5m) and Shell Petroleum Development Company ($18.3m) — all of them multi-hundred-thousand-bopd joint-venture operators, next to NDPR's single marginal field at roughly 3,500-9,700 bopd across 2017-2023. Whether the error is NEITI's own (a transcription or template mistake feeding into its audit) or reflects a genuine one-off payment (a back-tax or dispute settlement covering more than one year) isn't established; I lean toward error given the scale, but can't rule out the latter without NDPR's own tax correspondence.

## Limits

One year. No incentives, no loss carry-forward, no minimum tax. Costs allocated by revenue share. Ogbele capex bounded, not stated. Barrels from revenue / price (1.30m) are above the reported "1.2m sold" but match NEITI's own fiscalised-production figure for NDPR (1.303m) closely; the 1.2m case is still shown as a sensitivity since it's the figure in the company's own narrative text.
