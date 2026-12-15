# EDA of the cleaned payments table (6,018 rows, 1999-2021)

Script: scripts/eda_payments.py. Raw printout: eda_output.txt. All figures US$, company payments only unless stated.

## What the table looks like
- 6,018 rows, 16 columns, no exact duplicates, 8 negative rows (flagged).
- Blanks are structural: project fields blank on ~56% of rows, OML on 74%, comments on all but one row.
- Group split: company fiscal payments $284.5bn; state crude/gas sales (in kind) $296.4bn. Never add these two together.

## Findings
1. Coverage: 22 of 23 years present. 2020 has no rows.
2. 2019 is unusable: company payments $0.21bn against $9-17bn in neighbouring years (naira conversion problem).
3. 2014 petroleum profit tax is $0.01bn while royalty is $5.80bn. That is a gap in the data, not a real collapse.
4. Usable years for the comparison: 2017 ($9.38bn), 2018 ($16.61bn), 2021 ($11.13bn).
5. Mix over the period: petroleum profit tax 53.8%, royalty 26.5%, NLNG dividend 5.3%, VAT 3.0%, NDDC levy 2.8%.
6. 2018 concentration: 65 paying entities, top 5 pay 52.9% of $16.61bn (Mobil 2.37, SPDC 2.35, SNEPCO 1.54, Total 1.37, NPDC 1.15).
7. Names: Mobil appears under 6 spellings. In 2018 only one spelling carries payments, so the ranking is safe, but other years need name cleaning before any company-level trend.
8. Royalty to PPT ratio sits at 0.4-0.55 in most years, and 1.68 in 2021 (royalty $5.19bn above PPT $3.09bn), the one year royalty clearly exceeds profit tax.

## Limits
- Pre-PIA data. It describes the old regime, so it frames the story and does not validate the calculator.
- Totals are as reported, not audited.

## Part 2: deeper analysis

Added after an outside reviewer's feedback asked for more rigour: composition over time, payment distribution beyond one year, year-over-year growth, correlation, a principled outlier check, a missing-data breakdown, and a reported-vs-modelled comparison. Same script (`scripts/eda_payments.py`, blocks 10-16), same raw table.

### Composition over time
The 1999-2021 aggregate (point 5 above) can hide a shift. Restricted to the three usable years:

| Category | 2017 | 2018 | 2021 |
|---|---|---|---|
| Petroleum profit tax | 53.8% | 41.7% | 27.7% |
| Royalty | 24.5% | 22.7% | 46.6% |
| NDDC levy | 5.8% | 4.1% | 6.9% |
| VAT | 5.8% | 4.6% | 4.9% |

PPT's share nearly halved from 2017 to 2021 while royalty's roughly doubled — 2021 is the only one of the three where royalty outweighs profit tax (point 8 already flagged this; this is the same shift seen from the share side, not just the ratio).

### Distribution and concentration across years
2018's concentration (point 6: 65 entities, top 5 = 52.9%) was not a one-off: 2017 had 53 entities and a top-5 share of 54.0%; 2021 had 67 entities and 49.1%. Concentration eased slightly as more entities started paying, but roughly half of each year's company payments still comes from five companies.

### Year-over-year growth
2017 to 2018 (the one genuinely adjacent pair of usable years): company payments rose 9.38bn to 16.61bn, **+77.0%**. 2018 to 2021 is reported separately and is **not** a year-over-year rate — it skips the broken 2019 row and the missing 2020 row entirely, so the -33.0% level change over that span mixes three calendar years' worth of price and production swings with two years the table cannot speak to at all.

### Correlation
Royalty and petroleum profit tax (point 8's ratio) are strongly correlated in level across 20 usable years (r = 0.87, 2014 and 2019 excluded) — both move with overall field economics, even while their *ratio* swings widely. NDDC levy correlates more with VAT (r = 0.73) than with PPT (r = 0.49), consistent with NDDC being budget-driven rather than profit-driven.

### Outlier detection, done by rule rather than by eye
An IQR fence (values outside Q1 - 1.5xIQR to Q3 + 1.5xIQR) per category caught 11 year x category cells, mostly smaller categories (bonuses, fees, rent, withholding tax, capital gains tax, gas flare penalty) in specific years. It did **not** catch the two anomalies this EDA already knows about by eye — 2014's near-zero PPT ($0.011bn) or 2019's near-zero PPT and royalty. Checked directly: PPT's own fence is Q1=$3.24bn, Q3=$9.94bn, IQR=$6.71bn, giving a lower fence of **-$6.82bn** — mechanically impossible to breach with any non-negative figure. The category's right-skewed spread (a few $15-19bn years, many $3-10bn years) makes the IQR too wide to flag a near-zero reading as low. The honest conclusion: a standard outlier rule is not a substitute for knowing the data's known breakpoints, and should not be trusted alone on a right-skewed series like this one.

### Missing data, by category not just by year
Royalty and petroleum profit tax are reported in all 22 years with any rows. Coverage drops fast for smaller categories: NDDC levy 90.9%, education tax 86.4%, VAT 81.8%, company income tax 63.6%, NLNG dividend and rent 54.5%, NCDMB levy and fees-and-other 40.9%, withholding tax 27.3%, capital gains tax 22.7%. A category's absence in a given year is normal, not a data error, for anything below roughly 80% coverage.

### Reported mix vs the modelled regime
Not a validation — different field, different year, different regime — but a structural comparison worth having. The historical 1999-2021 mix (all pre-PIA, PPT-only) puts 53.8% of company payments in petroleum profit tax and 26.5% in royalty. The calculator's own Ogbele-2018 counterfactual, run under PIA/NTA at $74/bbl (engine output, not re-derived here), splits government take as royalty 17.5%, hydrocarbon tax 39.4%, company income tax 41.8%, HCDT+NDDC 2.6%. Combining the two profit-based layers the new regime created (HCT + CIT = 81.3%) against the old regime's single profit-based layer (PPT alone, 53.8%) shows the structural shift the PIA made: much more of the bill now rides on profit-based tax, and *less* proportionally on royalty (17.5% modelled vs 26.5% historical) even though PIA's royalty rates are higher in absolute terms — because HCT is an entirely new layer added on top, not a replacement, which dilutes royalty's share of a bigger total.

## Limits, part 2
- The composition, concentration, YoY and correlation sections are all pre-PIA; they describe how the old regime actually behaved, not how the new one will.
- The reported-vs-modelled comparison is one field (Ogbele) at one price ($74) against an economy-wide 23-year aggregate — a structural illustration, not a statistical test.
- IQR outlier detection was run per category across years; it was not extended to entity-level rows (name variants, discussed at point 7, would need cleaning first for that to be reliable).
