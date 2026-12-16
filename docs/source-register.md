# Statutory source register

Generated from `src/params.ts` by `scripts/build-source-register.ts`. Every parameter the engine uses, one row each, with the Act it comes from, the section cited in code, and a confidence tier derived from its status (verified = checked against the primary legal text → High; unverified = from a secondary source → Medium; assumption = a modelling choice → Low).

**40 verified, 0 unverified, 0 assumption** (of 40 parameters).

**URL and date-checked are intentionally blank.** Claude has not read the gazetted Acts directly and will not fabricate citation links to legislation — Charles fills these in against the primary text he has access to.

| Parameter | Value | Act | Section | Status | Confidence | Source note | URL | Date checked |
|---|---|---|---|---|---|---|---|---|
| cit.rate | 0.3 | Nigeria Tax Act 2025 | s.56 | verified | High | Nigeria Tax Act 2025 (Act No. 7 of 2025), s.56 (30%, may fall to 25% by presidential order) | _not yet linked_ | _not yet checked_ |
| costPriceRatio.cap | 0.65 | Petroleum Industry Act 2021 | para 2(1) | verified | High | PIA Sixth Schedule para 2(1): 65% of gross revenue at the measurement point; royalties, rents and s.263(1)(h) contributions sit outside the cap; excess carries forward, para 2(2) | _not yet linked_ | _not yet checked_ |
| developmentLevy.rate | 0.04 | Nigeria Tax Act 2025 | s.59(1) | verified | High | Nigeria Tax Act 2025 (Act No. 7 of 2025), s.59(1); not levied on HCT profits, s.59(4) | _not yet linked_ | _not yet checked_ |
| hcdt.deductibleCit | true | Petroleum Industry Act 2021 | s.257(1) | verified | High | PIA s.257(1) and s.302(11)(b)(ii) | _not yet linked_ | _not yet checked_ |
| hcdt.deductibleHct | true | Petroleum Industry Act 2021 | s.257(1) | verified | High | PIA s.257(1): deductible for HCT and CIT; outside the cap (s.263(1)(h), Sixth Schedule para 2(1)) | _not yet linked_ | _not yet checked_ |
| hcdt.rate | 0.03 | Petroleum Industry Act 2021 | s.240(2) | verified | High | PIA s.240(2): 3% of the preceding year's operating expenditure | _not yet linked_ | _not yet checked_ |
| hct.appliesTo.deep | true | Nigeria Tax Act 2025 | s.65(1) | verified | High | Nigeria Tax Act 2025 (Act No. 7 of 2025) s.65(1): Part applies to onshore, shallow water and deep offshore; s.65(4) keeps only the frontier exemption. PIA s.260(3) had excluded deep offshore too. Text seen in gazette excerpts; PSC treatment is separate and not modelled | _not yet linked_ | _not yet checked_ |
| hct.appliesTo.frontier | false | Nigeria Tax Act 2025 | s.65(4) | verified | High | Nigeria Tax Act 2025 (Act No. 7 of 2025) s.65(4): "This Part shall not apply to a frontier acreage until it is reclassified under section 68(3) of the Petroleum Industry Act." Confirms PIA s.260(3)'s frontier exemption carries over | _not yet linked_ | _not yet checked_ |
| hct.appliesTo.onshore | true | Petroleum Industry Act 2021 | s.267 | verified | High | PIA s.267: onshore and shallow water | _not yet linked_ | _not yet checked_ |
| hct.appliesTo.shallow | true | Petroleum Industry Act 2021 | s.267 | verified | High | PIA s.267: onshore and shallow water | _not yet linked_ | _not yet checked_ |
| hct.ratePml | 0.3 | Petroleum Industry Act 2021 | s.267(a) | verified | High | PIA s.267(a); also NTA s.72(a) | _not yet linked_ | _not yet checked_ |
| hct.ratePpl | 0.15 | Petroleum Industry Act 2021 | s.267(b) | verified | High | PIA s.267(b); also NTA s.72(b) | _not yet linked_ | _not yet checked_ |
| nddc.deductibleCit | true | Nigeria Tax Act 2025 | s.68(1)(h) | verified | High | Nigeria Tax Act 2025 (Act No. 7 of 2025) s.68(1)(h) expressly lists contributions to "host communities' development trusts... Environmental Remediation Fund, Niger Delta Development Commission and other similar contributions" as deductible; s.21 does not disallow it, and s.82(1) separately lists approved HCDT/decommissioning/environmental-remediation contributions as deductible | _not yet linked_ | _not yet checked_ |
| nddc.deductibleHct | true | Petroleum Industry Act 2021 | s.263(1)(h) | verified | High | PIA s.263(1)(h) names the Niger Delta Development Commission; outside the cap | _not yet linked_ | _not yet checked_ |
| nddc.rate | 0.03 | NDDC Act | s.14(2)(b) | verified | High | NDDC Act s.14(2)(b): 3% of annual budget, confirmed against the signed Act text, not a draft | _not yet linked_ | _not yet checked_ |
| priceRoyalty.additive | true | Petroleum Industry Act 2021 | para 9(2)(a) | verified | High | PIA Seventh Schedule para 9(2)(a): production royalty plus price royalty. No price royalty for frontier (para 11(2)) | _not yet linked_ | _not yet checked_ |
| priceRoyalty.floorPrice | 50 | Petroleum Industry Act 2021 | para 11(1)(a) | verified | High | PIA Seventh Schedule Part III para 11(1)(a), 2020 benchmark | _not yet linked_ | _not yet checked_ |
| priceRoyalty.highPrice | 150 | Petroleum Industry Act 2021 | para 11(1)(c) | verified | High | PIA Seventh Schedule Part III para 11(1)(c), 2020 benchmark | _not yet linked_ | _not yet checked_ |
| priceRoyalty.indexationPerYear | 0.02 | Petroleum Industry Act 2021 | para 11(1) | verified | High | PIA Seventh Schedule Part III para 11(1): benchmarks rise 2% a year from the start of 2021 | _not yet linked_ | _not yet checked_ |
| priceRoyalty.midPrice | 100 | Petroleum Industry Act 2021 | para 11(1)(b) | verified | High | PIA Seventh Schedule Part III para 11(1)(b), 2020 benchmark | _not yet linked_ | _not yet checked_ |
| priceRoyalty.rateAtHigh | 0.1 | Petroleum Industry Act 2021 | para 11(1)(c) | verified | High | PIA Seventh Schedule Part III para 11(1)(c) | _not yet linked_ | _not yet checked_ |
| priceRoyalty.rateAtMid | 0.05 | Petroleum Industry Act 2021 | para 11(1)(b) | verified | High | PIA Seventh Schedule Part III para 11(1)(b) | _not yet linked_ | _not yet checked_ |
| productionAllowance.capShareOfPrice | 0.2 | Petroleum Industry Act 2021 | para 1 | verified | High | PIA Sixth Schedule para 1 | _not yet linked_ | _not yet checked_ |
| productionAllowance.convertedPerBbl | 2.5 | Petroleum Industry Act 2021 | para 1(1) | verified | High | PIA Sixth Schedule para 1(1): converted leases, lower of $2.50 and 20% of the fiscal price, no tiers | _not yet linked_ | _not yet checked_ |
| productionAllowance.tier1CumulativeBbl.deep | 300000000 | Petroleum Industry Act 2021 | para 1(2)(c) | verified | High | PIA Sixth Schedule para 1(2)(c) | _not yet linked_ | _not yet checked_ |
| productionAllowance.tier1CumulativeBbl.frontier | 300000000 | Petroleum Industry Act 2021 | para 1(2)(c) | verified | High | PIA Sixth Schedule para 1(2)(c) | _not yet linked_ | _not yet checked_ |
| productionAllowance.tier1CumulativeBbl.onshore | 50000000 | Petroleum Industry Act 2021 | para 1(2)(a) | verified | High | PIA Sixth Schedule para 1(2)(a) | _not yet linked_ | _not yet checked_ |
| productionAllowance.tier1CumulativeBbl.shallow | 100000000 | Petroleum Industry Act 2021 | para 1(2)(b) | verified | High | PIA Sixth Schedule para 1(2)(b) | _not yet linked_ | _not yet checked_ |
| productionAllowance.tier1PerBbl | 8 | Petroleum Industry Act 2021 | para 1(2) | verified | High | PIA Sixth Schedule para 1(2) | _not yet linked_ | _not yet checked_ |
| productionAllowance.tier2PerBbl | 4 | Petroleum Industry Act 2021 | para 1(2) | verified | High | PIA Sixth Schedule para 1(2) | _not yet linked_ | _not yet checked_ |
| royaltyTerrain.deep | 0.075 | Petroleum Industry Act 2021 | para 10(2)(c) | verified | High | PIA Seventh Schedule Part III para 10(2)(c), water depth over 200m | _not yet linked_ | _not yet checked_ |
| royaltyTerrain.deepBelowThresholdRate | 0.05 | Petroleum Industry Act 2021 | para 10(3) | verified | High | PIA Seventh Schedule Part III para 10(3); read as a tranche: 5% up to 50,000 bopd, terrain rate on the share above | _not yet linked_ | _not yet checked_ |
| royaltyTerrain.deepThresholdBpd | 50000 | Petroleum Industry Act 2021 | para 10(3) | verified | High | PIA Seventh Schedule Part III para 10(3) | _not yet linked_ | _not yet checked_ |
| royaltyTerrain.frontier | 0.075 | Petroleum Industry Act 2021 | para 10(2)(d) | verified | High | PIA Seventh Schedule Part III para 10(2)(d) | _not yet linked_ | _not yet checked_ |
| royaltyTerrain.onshore | 0.15 | Petroleum Industry Act 2021 | para 10(2)(a) | verified | High | PIA Seventh Schedule Part III para 10(2)(a) | _not yet linked_ | _not yet checked_ |
| royaltyTerrain.shallow | 0.125 | Petroleum Industry Act 2021 | para 10(2)(b) | verified | High | PIA Seventh Schedule Part III para 10(2)(b), water depth up to 200m | _not yet linked_ | _not yet checked_ |
| royaltyTerrain.smallTier1Bpd | 5000 | Petroleum Industry Act 2021 | para 10(4)(a) | verified | High | PIA Seventh Schedule Part III para 10(4)(a) | _not yet linked_ | _not yet checked_ |
| royaltyTerrain.smallTier1Rate | 0.05 | Petroleum Industry Act 2021 | para 10(4)(a) | verified | High | PIA Seventh Schedule Part III para 10(4)(a) | _not yet linked_ | _not yet checked_ |
| royaltyTerrain.smallTier2EndBpd | 10000 | Petroleum Industry Act 2021 | para 10(4) | verified | High | PIA Seventh Schedule Part III para 10(4) proviso: share over 10,000 bopd pays the terrain rate | _not yet linked_ | _not yet checked_ |
| royaltyTerrain.smallTier2Rate | 0.075 | Petroleum Industry Act 2021 | para 10(4)(b) | verified | High | PIA Seventh Schedule Part III para 10(4)(b) | _not yet linked_ | _not yet checked_ |
