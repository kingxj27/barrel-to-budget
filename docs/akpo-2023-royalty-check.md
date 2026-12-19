# Akpo (OML 130) 2023: a genuine NEITI field-level receipt, royalty only

The real NEITI field receipt that the Ogbele comparisons couldn't provide: a deep offshore field, with
real government payments reported field-by-field, not estimated from a company's segment note.

## Where this came from

NEITI's main Oil & Gas Industry Audit reports (2021, 2022, 2023) all reference a field-level payments
appendix ("Appendix 8/23: Payments Project Level Reporting") in their table of contents, but none of the
three main-report PDFs actually contain it - it's published separately. It turned out to be on NEITI's own
website (neiti.gov.ng, which has an expired TLS certificate - reachable over plain HTTP, not HTTPS),
under Audits & Reports -> Oil & Gas -> 2022-2023 -> Appendices, as a standalone spreadsheet:
**"Appendix 8 - Payment Project Level Reporting 2023"** (XLSX).

That spreadsheet is real: five sheets (JV Projects, PSC Projects, Marginal Field Projects, Sole Risk
Projects, Service Contractors), each broken down by field, by terrain, and by individual company, with a
payment column for every revenue stream - royalty, PPT, CIT, hydrocarbon tax, education tax, NDDC levy,
and more.

## Why Akpo, and why royalty only

Akpo (OML 130, deep offshore, operated by TotalEnergies via TUPNI, partnered with Prime 130 and Sapetro,
alongside NNPC Ltd's 50% equity share) is one of the cleanest entries in the PSC sheet: production,
royalty, PPT, CIT, education tax and NDDC levy are all reported per partner for FY2023.

What's missing is any cost data - this appendix reports *payments*, not opex or capex. The calculator's
hydrocarbon tax and company income tax both depend on allowed costs (opex, capital allowance, the 65%
cost-price cap), so they can't be checked here without inventing a cost figure for a field this project has
no other visibility into. Royalty has no such dependency - it's a function of barrels, price and terrain
only - so it's the one thing that can be checked with zero invented inputs.

## Inputs

| Input | Value | Source |
|---|---|---|
| Barrels (contractor share) | 12,608,850 (34,545 bpd) | NEITI Appendix 8, TUPNI (24%) + Prime 130 (16%) + Sapetro (10%), FY2023. NNPC Ltd's 50% share has no payment figures in NEITI's own data - a gap in NEITI's disclosure, not evidence NNPC pays no royalty |
| Price | $82.41/bbl | EXTERNAL BENCHMARK: EIA's 2023 Brent annual average. No Akpo-specific or company-disclosed price was found |
| Area | Deep offshore | NEITI Appendix 8, "TERRAIN: DEEP OFF-SHORE" |
| Reported royalty (oil + gas) | $131.89m | NEITI Appendix 8: $130.44m oil + $1.44m gas, summed across the three contractor partners |

## Result

| | $m |
|---|---|
| Modelled (PIA royalty formula: terrain-based + price-based) | 80.69 |
| Reported (NEITI, FY2023) | 131.89 |
| Ratio | Reported is 1.63x the modelled figure |

This is the **opposite direction** from the Ogbele what-ifs, where the modelled PIA/NTA take ran well above
what was reported. Here, the real, currently-paid royalty is higher than what the PIA's own royalty
formula would produce for the same barrels and price. That's not a bug in either number - it's consistent
with how this specific field is actually taxed: HCT ("HT" in NEITI's data) is zero for all three contractor
partners, confirming this PSC has not converted to the PIA/NTA regime and is still assessed under its
original deep-offshore fiscal terms (the pre-PIA Deep Offshore Act, as amended in 2019). Easing deepwater
royalty burden to attract investment was one of the PIA's stated aims, so a real pre-PIA deep-offshore
royalty coming in above what the Act's own formula would charge is the expected direction, not a surprise.

## Limits

- Royalty only - HCT, CIT and NDDC are visible in the same NEITI data (PPT $417.40m, CIT $212.18m, EDT
  $140.33m, NDDC $33.24m, all for context in `scripts/akpo2023.ts`) but aren't run through this engine,
  since the engine's CIT and HCT both need cost data this field doesn't have published.
- Price is an external Brent benchmark, not Akpo's own realised price - a different number would shift
  both the modelled royalty and the royalty-price-rate tier, though not the direction of the comparison
  materially at any price near $70-90/bbl.
- NNPC Ltd's 50% equity share is excluded, because NEITI's own data doesn't report payments against it -
  this check only speaks to the three contractor partners' share.
- One year, one field. The same caveats as the Ogbele what-ifs apply: no incentives, no loss
  carry-forward modelled beyond what `computeYear` already does by default.
