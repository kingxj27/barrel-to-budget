import type { Area, Param } from "./types";

/**
 * Every number the engine uses lives here, with a status and a source.
 * "PIA" means the Petroleum Industry Act 2021 (Act No. 6, Gazette No. 142), checked against the
 * official text. See data/Nigerian_Petroleum_Fiscal_Terms_PIA_v2.xlsx ("Open questions") for the Q numbers.
 */
export interface Params {
  royaltyTerrain: {
    onshore: Param<number>;
    shallow: Param<number>;
    deep: Param<number>;
    frontier: Param<number>;
    /** Onshore and shallow fields: first tranche rate and size, second tranche rate and end. */
    smallTier1Rate: Param<number>;
    smallTier1Bpd: Param<number>;
    smallTier2Rate: Param<number>;
    smallTier2EndBpd: Param<number>;
    /** Deep offshore: rate on production up to the threshold. Above it, the deep rate applies. */
    deepBelowThresholdRate: Param<number>;
    deepThresholdBpd: Param<number>;
  };
  priceRoyalty: {
    floorPrice: Param<number>;
    midPrice: Param<number>;
    highPrice: Param<number>;
    rateAtMid: Param<number>;
    rateAtHigh: Param<number>;
    /** Yearly rise in the price benchmarks, from 2021 on (2020 benchmarks are the base). */
    indexationPerYear: Param<number>;
    /** Terrain and price royalty add together. */
    additive: Param<boolean>;
  };
  hct: {
    ratePml: Param<number>;
    ratePpl: Param<number>;
    appliesTo: Record<Area, Param<boolean>>;
  };
  costPriceRatio: {
    /** Share of gross revenue. Excludes rents, royalties and (h)-type contributions. */
    cap: Param<number>;
  };
  productionAllowance: {
    tier1PerBbl: Param<number>;
    tier2PerBbl: Param<number>;
    convertedPerBbl: Param<number>;
    /** Cap as a share of the fiscal oil price. */
    capShareOfPrice: Param<number>;
    tier1CumulativeBbl: Record<Area, Param<number>>;
  };
  hcdt: {
    rate: Param<number>;
    deductibleHct: Param<boolean>;
    deductibleCit: Param<boolean>;
  };
  nddc: {
    rate: Param<number>;
    deductibleHct: Param<boolean>;
    deductibleCit: Param<boolean>;
  };
  cit: {
    rate: Param<number>;
  };
  developmentLevy: {
    rate: Param<number>;
  };
  /**
   * Annual rate, in each of 5 years after a capital asset is first used, as a share of its cost.
   * 1% of cost is never claimed (the rates sum to 99%).
   */
  capitalAllowance: {
    year1: Param<number>;
    year2: Param<number>;
    year3: Param<number>;
    year4: Param<number>;
    year5: Param<number>;
  };
}

const NTA = "Nigeria Tax Act 2025 (Act No. 7 of 2025)";
const P7 = "PIA Seventh Schedule Part III";
const P6 = "PIA Sixth Schedule";

export const DEFAULT_PARAMS: Params = {
  royaltyTerrain: {
    onshore: { value: 0.15, status: "verified", source: `${P7} para 10(2)(a)` },
    shallow: { value: 0.125, status: "verified", source: `${P7} para 10(2)(b), water depth up to 200m` },
    deep: { value: 0.075, status: "verified", source: `${P7} para 10(2)(c), water depth over 200m` },
    frontier: { value: 0.075, status: "verified", source: `${P7} para 10(2)(d)` },
    smallTier1Rate: { value: 0.05, status: "verified", source: `${P7} para 10(4)(a)` },
    smallTier1Bpd: { value: 5000, status: "verified", source: `${P7} para 10(4)(a)` },
    smallTier2Rate: { value: 0.075, status: "verified", source: `${P7} para 10(4)(b)` },
    smallTier2EndBpd: { value: 10000, status: "verified", source: `${P7} para 10(4) proviso: share over 10,000 bopd pays the terrain rate` },
    deepBelowThresholdRate: { value: 0.05, status: "verified", source: `${P7} para 10(3); read as a tranche: 5% up to 50,000 bopd, terrain rate on the share above` },
    deepThresholdBpd: { value: 50000, status: "verified", source: `${P7} para 10(3)` },
  },
  priceRoyalty: {
    floorPrice: { value: 50, status: "verified", source: `${P7} para 11(1)(a), 2020 benchmark` },
    midPrice: { value: 100, status: "verified", source: `${P7} para 11(1)(b), 2020 benchmark` },
    highPrice: { value: 150, status: "verified", source: `${P7} para 11(1)(c), 2020 benchmark` },
    rateAtMid: { value: 0.05, status: "verified", source: `${P7} para 11(1)(b)` },
    rateAtHigh: { value: 0.1, status: "verified", source: `${P7} para 11(1)(c)` },
    indexationPerYear: { value: 0.02, status: "verified", source: `${P7} para 11(1): benchmarks rise 2% a year from the start of 2021` },
    additive: { value: true, status: "verified", source: "PIA Seventh Schedule para 9(2)(a): production royalty plus price royalty. No price royalty for frontier (para 11(2))" },
  },
  hct: {
    ratePml: { value: 0.3, status: "verified", source: "PIA s.267(a); also NTA s.72(a)" },
    ratePpl: { value: 0.15, status: "verified", source: "PIA s.267(b); also NTA s.72(b)" },
    appliesTo: {
      onshore: { value: true, status: "verified", source: "PIA s.267: onshore and shallow water" },
      shallow: { value: true, status: "verified", source: "PIA s.267: onshore and shallow water" },
      deep: { value: true, status: "verified", source: `${NTA} s.65(1): Part applies to onshore, shallow water and deep offshore; s.65(4) keeps only the frontier exemption. PIA s.260(3) had excluded deep offshore too. Text seen in gazette excerpts; PSC treatment is separate and not modelled` },
      frontier: { value: false, status: "verified", source: `${NTA} s.65(4): "This Part shall not apply to a frontier acreage until it is reclassified under section 68(3) of the Petroleum Industry Act." Confirms PIA s.260(3)'s frontier exemption carries over` },
    },
  },
  costPriceRatio: {
    cap: { value: 0.65, status: "verified", source: `${P6} para 2(1): 65% of gross revenue at the measurement point; royalties, rents and s.263(1)(h) contributions sit outside the cap; excess carries forward, para 2(2)` },
  },
  productionAllowance: {
    tier1PerBbl: { value: 8, status: "verified", source: `${P6} para 1(2)` },
    tier2PerBbl: { value: 4, status: "verified", source: `${P6} para 1(2)` },
    convertedPerBbl: { value: 2.5, status: "verified", source: `${P6} para 1(1): converted leases, lower of $2.50 and 20% of the fiscal price, no tiers` },
    capShareOfPrice: { value: 0.2, status: "verified", source: `${P6} para 1` },
    tier1CumulativeBbl: {
      onshore: { value: 50_000_000, status: "verified", source: `${P6} para 1(2)(a)` },
      shallow: { value: 100_000_000, status: "verified", source: `${P6} para 1(2)(b)` },
      deep: { value: 300_000_000, status: "verified", source: `${P6} para 1(2)(c)` },
      frontier: { value: 300_000_000, status: "verified", source: `${P6} para 1(2)(c)` },
    },
  },
  hcdt: {
    rate: { value: 0.03, status: "verified", source: "PIA s.240(2): 3% of the preceding year's operating expenditure" },
    deductibleHct: { value: true, status: "verified", source: "PIA s.257(1): deductible for HCT and CIT; outside the cap (s.263(1)(h), Sixth Schedule para 2(1))" },
    deductibleCit: { value: true, status: "verified", source: "PIA s.257(1) and s.302(11)(b)(ii)" },
  },
  nddc: {
    rate: { value: 0.03, status: "verified", source: "NDDC Act s.14(2)(b): 3% of annual budget, confirmed against the signed Act text, not a draft" },
    deductibleHct: { value: true, status: "verified", source: "PIA s.263(1)(h) names the Niger Delta Development Commission; outside the cap" },
    deductibleCit: { value: true, status: "verified", source: `${NTA} s.68(1)(h) expressly lists contributions to "host communities' development trusts... Environmental Remediation Fund, Niger Delta Development Commission and other similar contributions" as deductible; s.21 does not disallow it, and s.82(1) separately lists approved HCDT/decommissioning/environmental-remediation contributions as deductible` },
  },
  cit: {
    rate: { value: 0.3, status: "verified", source: `${NTA}, s.56 (30%, may fall to 25% by presidential order)` },
  },
  developmentLevy: {
    rate: { value: 0.04, status: "verified", source: `${NTA}, s.59(1); not levied on HCT profits, s.59(4)` },
  },
  capitalAllowance: {
    year1: { value: 0.2, status: "verified", source: "PIA Fifth Schedule para 17(1): rate table gives 20% for qualifying plant, pipeline, building and drilling expenditure in year 1; checked directly against the Act text, not yet personally reread by Charles" },
    year2: { value: 0.2, status: "verified", source: "PIA Fifth Schedule para 17(1): rate table gives 20% in year 2; checked directly against the Act text, not yet personally reread by Charles" },
    year3: { value: 0.2, status: "verified", source: "PIA Fifth Schedule para 17(1): rate table gives 20% in year 3; checked directly against the Act text, not yet personally reread by Charles" },
    year4: { value: 0.2, status: "verified", source: "PIA Fifth Schedule para 17(1): rate table gives 20% in year 4; checked directly against the Act text, not yet personally reread by Charles" },
    year5: { value: 0.19, status: "verified", source: "PIA Fifth Schedule para 17(1): rate table gives 19% in year 5, with a 1% retention value kept on the books per para 5(2); checked directly against the Act text, not yet personally reread by Charles" },
  },
};
