export type Area = "onshore" | "shallow" | "deep" | "frontier";
export type Licence = "PML" | "PPL";

/** verified = checked against the primary legal text; unverified = from a secondary source; assumption = a modelling choice. */
export type Status = "verified" | "unverified" | "assumption";

export interface Param<T> {
  value: T;
  status: Status;
  source: string;
}

/** One field in one year. Money in USD, volumes in barrels. */
export interface FieldYear {
  area: Area;
  licence: Licence;
  /** Average production per day over the year. */
  barrelsPerDay: number;
  daysInYear: number;
  /** 12 relative production weights, Jan-Dec, scaled to barrelsPerDay's average: applies the royalty tranches month by month instead of once to the year's average (the PIA tests monthly production). Omit to use the flat-average approximation. */
  monthlyShape?: number[];
  fiscalPriceUsd: number;
  opexUsd: number;
  /** Capital allowances claimed this year (Fifth Schedule). An input here; derive it from a capex schedule with src/capitalAllowance.ts. */
  capitalAllowanceUsd: number;
  /** Cash capex this year, for the pre-fiscal cash profit. Defaults to the capital allowance. */
  capexCashUsd?: number;
  /** Operating cost of the preceding year, the base for the HCDT contribution. Defaults to this year's opex. */
  precedingYearOpexUsd?: number;
  nddcBudgetUsd: number;
  cumulativeBarrelsBefore: number;
  assessmentYear: number;
  /** A lease converted from an oil mining lease under a conversion contract (Sixth Schedule para 1(1)). */
  convertedLease?: boolean;
  /** Costs over the cost-price limit in earlier years, allowed now if there is room (Sixth Schedule para 2(2)). */
  cprExcessBroughtForwardUsd?: number;
  /** Tax losses from earlier years (PIA s.265 / CITA), carried forward without limit. */
  hctLossBroughtForwardUsd?: number;
  citLossBroughtForwardUsd?: number;
}

export interface Flag {
  key: string;
  status: Status;
  source: string;
  note: string;
}

export interface Result {
  barrels: number;
  revenue: number;
  royaltyTerrain: number;
  royaltyPrice: number;
  royaltyTotal: number;
  hcdt: number;
  nddc: number;
  productionAllowance: number;
  /** Opex + capital allowance + brought-forward excess: the costs that the cap applies to. */
  costsBeforeCap: number;
  costCap: number;
  costsAllowed: number;
  costPriceRatioBinding: boolean;
  /** Excess over the cap, allowed in later years if there is room. */
  cprExcessCarriedForward: number;
  hctApplies: boolean;
  hctChargeableProfit: number;
  hctLossCarriedForward: number;
  hct: number;
  citBase: number;
  citLossCarriedForward: number;
  cit: number;
  developmentLevy: number;
  governmentTake: number;
  preFiscalCashProfit: number;
  governmentTakeShare: number | null;
  companyNetCash: number;
  flags: Flag[];
}
