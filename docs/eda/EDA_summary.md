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
