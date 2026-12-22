import { DEFAULT_PARAMS, type Params } from "./params";

/** One tranche of capital expenditure: an amount incurred (an asset first used) in a given year. */
export interface CapexTranche {
  year: number;
  amountUsd: number;
}

/**
 * Capital allowance due in one year, derived from a capex schedule (PIA Fifth Schedule para 17(1)):
 * each tranche is written off over 5 years at fixed rates, starting the year it is incurred. Tranches
 * that do not reach `year` yet, or have already run past their 5-year window, contribute nothing.
 *
 * This only computes the gross entitlement for the year. It does not track whether a field has
 * enough chargeable profit to use all of it: that is already handled downstream, by the cost-price
 * cap and loss carry-forward in computeYear (src/engine.ts), which this function's result feeds into
 * as FieldYear.capitalAllowanceUsd.
 */
export function annualCapitalAllowance(tranches: CapexTranche[], year: number, rates: Params["capitalAllowance"] = DEFAULT_PARAMS.capitalAllowance): number {
  const r = [rates.year1.value, rates.year2.value, rates.year3.value, rates.year4.value, rates.year5.value];
  return tranches.reduce((sum, t) => {
    const offset = year - t.year;
    if (offset < 0 || offset >= r.length) return sum;
    return sum + t.amountUsd * r[offset]!;
  }, 0);
}
