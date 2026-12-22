import { DEFAULT_PARAMS, type Params } from "./params";
import type { Area, FieldYear, Flag, Param, Result } from "./types";

/**
 * Production royalty, as barrels of royalty per day (PIA Seventh Schedule para 10).
 * Frontier: flat. Deep offshore: lower rate up to the threshold, deep rate on the share above.
 * Onshore and shallow: first 5,000 bopd, next 5,000 bopd, then the terrain rate above 10,000 bopd.
 */
export function royaltyBarrelsPerDay(bpd: number, area: Area, t: Params["royaltyTerrain"]): number {
  if (area === "frontier") return bpd * t.frontier.value;
  if (area === "deep") {
    const low = Math.min(bpd, t.deepThresholdBpd.value);
    const high = Math.max(0, bpd - t.deepThresholdBpd.value);
    return low * t.deepBelowThresholdRate.value + high * t.deep.value;
  }
  const terrain = area === "onshore" ? t.onshore.value : t.shallow.value;
  const tier1 = Math.min(bpd, t.smallTier1Bpd.value);
  const tier2 = Math.min(Math.max(0, bpd - t.smallTier1Bpd.value), t.smallTier2EndBpd.value - t.smallTier1Bpd.value);
  const above = Math.max(0, bpd - t.smallTier2EndBpd.value);
  return tier1 * t.smallTier1Rate.value + tier2 * t.smallTier2Rate.value + above * terrain;
}

/** Calendar month lengths (non-leap, summing to 365), scaled proportionally if daysInYear differs. */
function daysPerMonth(daysInYear: number): number[] {
  const base = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (daysInYear === 365) return base;
  const scale = daysInYear / 365;
  return base.map((d) => d * scale);
}

/**
 * Production royalty, assessed month by month against a production shape, instead of once against
 * the year's average (PIA Seventh Schedule para 10's bpd tranches are meant to apply to actual
 * production, not a smoothed annual figure: see README "Known limits"). `shape` is 12 relative
 * production weights for Jan-Dec, scaled so the day-weighted average equals `avgBpd`. Returns an
 * equivalent royalty-barrels-per-day figure, for the same revenue formula as the flat case.
 */
export function royaltyBarrelsPerDayMonthly(avgBpd: number, shape: number[], area: Area, t: Params["royaltyTerrain"], daysInYear: number): number {
  const days = daysPerMonth(daysInYear);
  const totalShapeDays = shape.reduce((sum, w, i) => sum + w * days[i]!, 0);
  const scale = totalShapeDays > 0 ? (avgBpd * daysInYear) / totalShapeDays : 0;
  const totalRoyaltyBarrels = shape.reduce((sum, w, i) => sum + royaltyBarrelsPerDay(w * scale, area, t) * days[i]!, 0);
  return totalRoyaltyBarrels / daysInYear;
}

/** Price royalty rate at a fiscal oil price: 0 below the floor, linear to the mid and high benchmarks, flat above. */
export function priceRoyaltyRate(priceUsd: number, p: Params["priceRoyalty"], assessmentYear: number): number {
  const idx = p.indexationPerYear.value;
  // Benchmarks are the 2020 values; they rise by idx at the start of each later year.
  const factor = idx > 0 ? Math.pow(1 + idx, Math.max(0, assessmentYear - 2020)) : 1;
  const floor = p.floorPrice.value * factor;
  const mid = p.midPrice.value * factor;
  const high = p.highPrice.value * factor;
  const rMid = p.rateAtMid.value;
  const rHigh = p.rateAtHigh.value;

  if (priceUsd <= floor) return 0;
  if (priceUsd <= mid) return ((priceUsd - floor) / (mid - floor)) * rMid;
  if (priceUsd <= high) return rMid + ((priceUsd - mid) / (high - mid)) * (rHigh - rMid);
  return rHigh;
}

/** Production allowance in USD: per barrel, the lower of the tier amount and a share of the fiscal price. */
export function productionAllowanceUsd(
  barrels: number,
  cumulativeBefore: number,
  priceUsd: number,
  area: Area,
  p: Params["productionAllowance"],
  convertedLease = false,
): number {
  const priceCap = p.capShareOfPrice.value * priceUsd;
  if (convertedLease) return barrels * Math.min(p.convertedPerBbl.value, priceCap);

  const tier1End = p.tier1CumulativeBbl[area].value;
  const rate1 = Math.min(p.tier1PerBbl.value, priceCap);
  const rate2 = Math.min(p.tier2PerBbl.value, priceCap);

  const room1 = Math.max(0, tier1End - cumulativeBefore);
  const barrels1 = Math.min(barrels, room1);
  const barrels2 = barrels - barrels1;
  return barrels1 * rate1 + barrels2 * rate2;
}

export function computeYear(field: FieldYear, params: Params = DEFAULT_PARAMS): Result {
  const flags: Flag[] = [];
  const seen = new Set<string>();

  /** Read a parameter and record it if it is not verified. */
  const use = <T>(key: string, param: Param<T>, note = ""): T => {
    if (param.status !== "verified" && !seen.has(key)) {
      seen.add(key);
      flags.push({ key, status: param.status, source: param.source, note });
    }
    return param.value;
  };

  const barrels = field.barrelsPerDay * field.daysInYear;
  const revenue = barrels * field.fiscalPriceUsd;

  // Royalties
  const t = params.royaltyTerrain;
  (Object.keys(t) as Array<keyof typeof t>).forEach((k) => use(`royaltyTerrain.${k}`, t[k]));
  let royaltyTerrainBpd = royaltyBarrelsPerDay(field.barrelsPerDay, field.area, t);
  if (field.monthlyShape) {
    royaltyTerrainBpd = royaltyBarrelsPerDayMonthly(field.barrelsPerDay, field.monthlyShape, field.area, t, field.daysInYear);
    flags.push({
      key: "royalty.monthlyShape",
      status: "assumption",
      source: "Modelling choice: para 10's bpd tranches are applied to each month's production rate and summed, rather than once to the annual average.",
      note: "",
    });
  }
  const royaltyTerrain = royaltyTerrainBpd * field.daysInYear * field.fiscalPriceUsd;

  const pr = params.priceRoyalty;
  (Object.keys(pr) as Array<keyof typeof pr>).forEach((k) => use<number | boolean>(`priceRoyalty.${k}`, pr[k]));
  // Para 11(2): no royalty by price for frontier acreages.
  const priceRate = field.area === "frontier" ? 0 : priceRoyaltyRate(field.fiscalPriceUsd, pr, field.assessmentYear);
  const royaltyPrice = revenue * priceRate;
  const royaltyTotal = pr.additive.value ? royaltyTerrain + royaltyPrice : Math.max(royaltyTerrain, royaltyPrice);

  // Levies on spend
  const hcdt = use("hcdt.rate", params.hcdt.rate) * (field.precedingYearOpexUsd ?? field.opexUsd);
  const hcdtHct = use("hcdt.deductibleHct", params.hcdt.deductibleHct);
  const hcdtCit = use("hcdt.deductibleCit", params.hcdt.deductibleCit);
  const nddc = use("nddc.rate", params.nddc.rate) * field.nddcBudgetUsd;
  const nddcHct = use("nddc.deductibleHct", params.nddc.deductibleHct);
  const nddcCit = use("nddc.deductibleCit", params.nddc.deductibleCit);

  // Hydrocarbon tax. Royalties, rents and contributions are deducted outside the cost-price cap;
  // opex, capital allowances and brought-forward excess are inside it (Sixth Schedule para 2).
  const hctApplies = use(`hct.appliesTo.${field.area}`, params.hct.appliesTo[field.area]);
  const costsBeforeCap = field.opexUsd + field.capitalAllowanceUsd + (field.cprExcessBroughtForwardUsd ?? 0);
  const costCap = use("costPriceRatio.cap", params.costPriceRatio.cap) * revenue;
  const costsAllowed = Math.min(costsBeforeCap, costCap);
  const costPriceRatioBinding = hctApplies && costsBeforeCap > costCap;
  const cprExcessCarriedForward = hctApplies ? Math.max(0, costsBeforeCap - costCap) : 0;

  let productionAllowance = 0;
  let hctChargeableProfit = 0;
  let hct = 0;
  let hctLossCarriedForward = 0;
  if (hctApplies) {
    const pa = params.productionAllowance;
    (["tier1PerBbl", "tier2PerBbl", "convertedPerBbl", "capShareOfPrice"] as const).forEach((k) => use(`productionAllowance.${k}`, pa[k]));
    use(`productionAllowance.tier1CumulativeBbl.${field.area}`, pa.tier1CumulativeBbl[field.area]);
    productionAllowance = productionAllowanceUsd(barrels, field.cumulativeBarrelsBefore, field.fiscalPriceUsd, field.area, pa, field.convertedLease ?? false);

    const hctRaw =
      revenue - royaltyTotal - (hcdtHct ? hcdt : 0) - (nddcHct ? nddc : 0) - costsAllowed - productionAllowance - (field.hctLossBroughtForwardUsd ?? 0);
    hctChargeableProfit = Math.max(0, hctRaw);
    hctLossCarriedForward = Math.max(0, -hctRaw);
    const rate = field.licence === "PML" ? use("hct.ratePml", params.hct.ratePml) : use("hct.ratePpl", params.hct.ratePpl);
    hct = rate * hctChargeableProfit;
  }

  // Company income tax: HCT is not deductible (PIA s.302(5)); royalties and HCDT are (s.302(11)).
  // The cost-price cap and the production allowance are HCT rules and do not apply here.
  const citRaw =
    revenue - royaltyTotal - field.opexUsd - field.capitalAllowanceUsd - (hcdtCit ? hcdt : 0) - (nddcCit ? nddc : 0) - (field.citLossBroughtForwardUsd ?? 0);
  const citBase = Math.max(0, citRaw);
  const citLossCarriedForward = Math.max(0, -citRaw);
  const cit = params.cit.rate.value * citBase;
  // Development levy is not levied on profits computed for HCT (NTA s.59(4)).
  const developmentLevy = hctApplies ? 0 : params.developmentLevy.rate.value * citBase;

  const governmentTake = royaltyTotal + hct + cit + developmentLevy + nddc;
  const capexCash = field.capexCashUsd ?? field.capitalAllowanceUsd;
  const preFiscalCashProfit = revenue - field.opexUsd - capexCash;
  const governmentTakeShare = preFiscalCashProfit > 0 ? governmentTake / preFiscalCashProfit : null;
  const companyNetCash = preFiscalCashProfit - governmentTake - hcdt;

  return {
    barrels,
    revenue,
    royaltyTerrain,
    royaltyPrice,
    royaltyTotal,
    hcdt,
    nddc,
    productionAllowance,
    costsBeforeCap,
    costCap,
    costsAllowed,
    costPriceRatioBinding,
    cprExcessCarriedForward,
    hctApplies,
    hctChargeableProfit,
    hctLossCarriedForward,
    hct,
    citBase,
    citLossCarriedForward,
    cit,
    developmentLevy,
    governmentTake,
    preFiscalCashProfit,
    governmentTakeShare,
    companyNetCash,
    flags,
  };
}
