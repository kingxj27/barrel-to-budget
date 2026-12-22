import { annualCapitalAllowance } from "./capitalAllowance";
import { computeYear } from "./engine";
import { DEFAULT_PARAMS, type Params } from "./params";
import type { Area, Licence, Result } from "./types";

/**
 * A field described by a handful of numbers. The values in archetypes.ts are illustrative, not real fields.
 */
export interface Archetype {
  name: string;
  area: Area;
  licence: Licence;
  peakBpd: number;
  /** Production years, counted from first oil. */
  productionYears: number;
  /** Share of peak in each ramp-up year, before the plateau. */
  ramp: number[];
  /** Years at peak after the ramp. */
  plateauYears: number;
  /** Yearly fall after the plateau. */
  decline: number;
  opexPerBbl: number;
  capexUsd: number;
  /** Years of capex spending before first oil, spent in equal parts. */
  preProductionYears: number;
  /** NDDC budget base as a multiple of the year's opex (illustrative). */
  nddcBudgetMultipleOfOpex: number;
}

export interface LifecycleOptions {
  firstYear?: number;
  daysInYear?: number;
  /** Discount rate for present values. */
  discountRate?: number;
  params?: Params;
}

export interface YearRow {
  year: number;
  phase: "build" | "produce";
  barrelsPerDay: number;
  capexCash: number;
  capitalAllowance: number;
  result: Result | null;
  governmentTake: number;
  preFiscalCashProfit: number;
  companyNetCash: number;
}

export interface Lifecycle {
  rows: YearRow[];
  totals: {
    revenue: number;
    governmentTake: number;
    preFiscalCashProfit: number;
    companyNetCash: number;
    /** Government take over the field life, undiscounted, as a share of pre-fiscal profit. */
    takeShare: number | null;
    pvGovernmentTake: number;
    pvPreFiscalCashProfit: number;
    pvCompanyNetCash: number;
    /** Same share on a present-value basis. */
    pvTakeShare: number | null;
  };
  flagKeys: string[];
}

/** Barrels per day in production year n (1 = first oil). */
export function productionProfile(a: Archetype): number[] {
  const out: number[] = [];
  for (let n = 1; n <= a.productionYears; n++) {
    if (n <= a.ramp.length) out.push(a.peakBpd * a.ramp[n - 1]!);
    else if (n <= a.ramp.length + a.plateauYears) out.push(a.peakBpd);
    else out.push(a.peakBpd * Math.pow(1 - a.decline, n - a.ramp.length - a.plateauYears));
  }
  return out;
}

export function runLifecycle(a: Archetype, priceUsd: number, opts: LifecycleOptions = {}): Lifecycle {
  const firstYear = opts.firstYear ?? 2027;
  const days = opts.daysInYear ?? 365;
  const r = opts.discountRate ?? 0.1;
  const params = opts.params ?? DEFAULT_PARAMS;

  const profile = productionProfile(a);
  const capexPerBuildYear = a.capexUsd / a.preProductionYears;
  const rows: YearRow[] = [];
  const flagKeys = new Set<string>();

  // Capital allowances start in the first production year and run on the whole capex pool, as a
  // single tranche (src/capitalAllowance.ts), dated to when the asset is first used, not when each
  // pre-production year's cash was spent.
  const firstProductionYear = firstYear + a.preProductionYears;
  const capexTranches = [{ year: firstProductionYear, amountUsd: a.capexUsd }];
  const allowanceFor = (year: number) => annualCapitalAllowance(capexTranches, year, params.capitalAllowance);

  for (let i = 0; i < a.preProductionYears; i++) {
    rows.push({
      year: firstYear + i,
      phase: "build",
      barrelsPerDay: 0,
      capexCash: capexPerBuildYear,
      capitalAllowance: 0,
      result: null,
      governmentTake: 0,
      preFiscalCashProfit: -capexPerBuildYear,
      companyNetCash: -capexPerBuildYear,
    });
  }

  let cumulative = 0;
  let prevOpex = 0;
  let cprExcess = 0;
  let hctLoss = 0;
  let citLoss = 0;
  profile.forEach((bpd, idx) => {
    const year = firstYear + a.preProductionYears + idx;
    const opex = bpd * days * a.opexPerBbl;
    const allowance = allowanceFor(year);
    const res = computeYear(
      {
        area: a.area,
        licence: a.licence,
        barrelsPerDay: bpd,
        daysInYear: days,
        fiscalPriceUsd: priceUsd,
        opexUsd: opex,
        capitalAllowanceUsd: allowance,
        capexCashUsd: 0,
        precedingYearOpexUsd: prevOpex,
        nddcBudgetUsd: opex * a.nddcBudgetMultipleOfOpex,
        cumulativeBarrelsBefore: cumulative,
        assessmentYear: year,
        cprExcessBroughtForwardUsd: cprExcess,
        hctLossBroughtForwardUsd: hctLoss,
        citLossBroughtForwardUsd: citLoss,
      },
      params,
    );
    res.flags.forEach((f) => flagKeys.add(f.key));
    cumulative += res.barrels;
    prevOpex = opex;
    cprExcess = res.cprExcessCarriedForward;
    hctLoss = res.hctLossCarriedForward;
    citLoss = res.citLossCarriedForward;
    rows.push({
      year,
      phase: "produce",
      barrelsPerDay: bpd,
      capexCash: 0,
      capitalAllowance: allowance,
      result: res,
      governmentTake: res.governmentTake,
      preFiscalCashProfit: res.preFiscalCashProfit,
      companyNetCash: res.companyNetCash,
    });
  });

  const pv = (xs: number[]) => xs.reduce((s, x, i) => s + x / Math.pow(1 + r, i), 0);
  const take = rows.map((x) => x.governmentTake);
  const pre = rows.map((x) => x.preFiscalCashProfit);
  const net = rows.map((x) => x.companyNetCash);
  const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);
  const pvTake = pv(take);
  const pvPre = pv(pre);

  return {
    rows,
    totals: {
      revenue: sum(rows.map((x) => x.result?.revenue ?? 0)),
      governmentTake: sum(take),
      preFiscalCashProfit: sum(pre),
      companyNetCash: sum(net),
      takeShare: sum(pre) > 0 ? sum(take) / sum(pre) : null,
      pvGovernmentTake: pvTake,
      pvPreFiscalCashProfit: pvPre,
      pvCompanyNetCash: pv(net),
      pvTakeShare: pvPre > 0 ? pvTake / pvPre : null,
    },
    flagKeys: [...flagKeys],
  };
}
