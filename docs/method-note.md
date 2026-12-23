# Barrel to Budget: method note (draft for Charles to edit)

**Question.** Oil was once most of Nigeria's federally collected revenue and is now about a quarter of it (73.9% in 2010, 25.8% in 2024, per Quartus Economics via ThisDay). So how much of an oil field's money does the government take under the Petroleum Industry Act 2021 and the Nigeria Tax Act 2025, and how does that change with the oil price?

**What I built.** A calculator in TypeScript, with 45 tests. It takes a field's production, price, costs and capex and returns royalty (by production tranche and by price), hydrocarbon tax, company income tax, the development levy, and what the company keeps. Three illustrative fields (onshore, shallow water, deepwater) are run over a full life at prices from $10 to $150. Every rate carries a status: verified against the Act, unverified, or assumption.

## Finding 1: the government is paid before the company is profitable
Royalty is charged on production, not profit. In the model, an onshore field needs about $23 a barrel to earn its capital back, but the company needs about $28. The difference ($5 onshore, $10 shallow water, $11 deepwater) is the premium the regime adds.

## Finding 2: a real field, two years
I ran the Ogbele field (operated by NDPR, a subsidiary of Aradel) through the calculator for 2018 and 2017, using figures from Aradel's 2018 annual report, and compared the result with what was reported paid.

| Year | PIA what-if | Reported paid | Ratio |
|---|---|---|---|
| 2018 | $40.8m | $15.3m | 2.7x |
| 2017 | $35.0m | $10.6m | 3.3x |

**This is a comparison, not a validation.** The PIA did not apply in 2017 or 2018. The old regime had different rates, incentives and loss carry-forwards. The what-if models none of those, and the annual report shows billions of naira of incentives and losses recognised in both years. The gap is therefore not evidence that the PIA is heavier. It is the size of what the simplified model cannot explain.

## Data
- Payments table: company and government revenue-stream CSVs, 1999 to 2021, 6,018 cleaned rows. Usable years are 2017, 2018 and 2021. 2019 is broken by a naira conversion error, 2020 has no rows, and 2014 petroleum profit tax is missing.
- Company figures: Aradel (Niger Delta Exploration & Production Plc) 2018 annual report, read by me page by page. 2017 uses the comparative column.

## What I assumed
- Prices are the average realised prices the company reports ($74 in 2018, $56 in 2017). Barrels are worked out from revenue and price.
- Exchange rate N305 to $1 in both years. The 2017 rate is not in the pages I used.
- Costs allocated to oil by its share of group revenue (75% in 2018, 73% in 2017). Depreciation stands in for capital allowances.
- Converted lease, so a $2.50 production allowance.
- NDDC deducted for both hydrocarbon tax and company income tax, on my reading that NTA s.21 does not expressly disallow it and s.20(1) can allow it. Rate (3%) unverified. Effect is about 0.6% of take.
- No NDDC in 2017.

## Open items
- Deep offshore production sharing contracts are not modelled. Deepwater results cover licences only.
- Ogbele-only capex is not stated in the report.
- The report says 1.2m barrels were sold in 2018, but revenue / price gives 1.30m. If 1.2m is right, the 2018 what-if is about $36m, not $41m. The two figures are not reconciled.
- The payments table shows $60.26m of company income tax for NDPR in 2018. The report and the model do not support it. Checked 2026-12-23 against every other company's 2018 CIT line in the same dataset: it's the largest of all of them, ahead of Shell, Mobil, Agip and Total, for a company running one small marginal field. Almost certainly a data error in the source disclosure, though the exact mechanism isn't identified.
- Payments-table royalty ($4.27m and $6.47m) sits close to the what-if royalty ($4.53m and $7.14m) but below the report's royalty line ($9.89m and $11.64m). The two independent figures (payments data and the statute-based model) agree with each other; the report's own figure is the one that looks like the outlier. Exact cause (a bundled line item, an accrual true-up) not established.

## What changed my mind
I first assumed deepwater fields pay no hydrocarbon tax, following the PIA (s.260(3)). The Nigeria Tax Act s.65(1) names deep offshore and s.65(4) keeps only the frontier exemption, so I changed the model. That raised the price a deepwater company needs to break even to about $50.
