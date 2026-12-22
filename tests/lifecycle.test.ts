import { describe, expect, it } from "vitest";
import { ARCHETYPES } from "../src/archetypes";
import { productionProfile, runLifecycle } from "../src/lifecycle";
import { DEFAULT_PARAMS } from "../src/params";

// The independent check pins the basis where NDDC is not deductible for company income tax.
const HAND_PARAMS = {
  ...DEFAULT_PARAMS,
  nddc: { ...DEFAULT_PARAMS.nddc, deductibleCit: { ...DEFAULT_PARAMS.nddc.deductibleCit, value: false } },
};

/**
 * Expected values come from an independent script (docs/lifecycle-check.py logic) that does not import the engine.
 * Onshore archetype, first year 2027, 10% discount rate, constant fiscal price.
 */
const onshore = ARCHETYPES[0]!;

describe("production profile", () => {
  it("ramps, plateaus, then declines", () => {
    const p = productionProfile(onshore);
    expect(p).toHaveLength(15);
    expect(p[0]).toBeCloseTo(9_000, 6); // 60% of 15,000
    expect(p[1]).toBeCloseTo(15_000, 6); // plateau year
    expect(p[2]).toBeCloseTo(13_500, 6); // first 10% decline
    expect(p[3]).toBeCloseTo(12_150, 6);
  });
});

describe("capital allowances (Fifth Schedule para 17)", () => {
  it("claim 99% of capex over five years, 1% retained", () => {
    const ca = DEFAULT_PARAMS.capitalAllowance;
    const rateSum = ca.year1.value + ca.year2.value + ca.year3.value + ca.year4.value + ca.year5.value;
    expect(rateSum).toBeCloseTo(0.99, 10);
    const l = runLifecycle(onshore, 70);
    const claimed = l.rows.reduce((s, r) => s + r.capitalAllowance, 0);
    expect(claimed).toBeCloseTo(0.99 * 300_000_000, 2);
  });
});

describe("onshore lifecycle at a constant price", () => {
  it.each([
    [30, 174_724_000, 23_286_000, 142_915_000, 0.81795],
    [70, 1_229_665_000, 439_191_000, 781_951_000, 0.63591],
    [150, 3_339_547_000, 1_118_941_000, 2_212_084_000, 0.66239],
  ])("at $%d: present values", (price, pvPre, pvNet, pvTake, share) => {
    const t = runLifecycle(onshore, price, { params: HAND_PARAMS }).totals;
    expect(t.pvPreFiscalCashProfit / pvPre).toBeCloseTo(1, 4);
    expect(t.pvCompanyNetCash / pvNet).toBeCloseTo(1, 3);
    expect(t.pvGovernmentTake / pvTake).toBeCloseTo(1, 4);
    expect(t.pvTakeShare).toBeCloseTo(share, 4);
  });

  it("reconciles over the field life: take + HCDT + company net = pre-fiscal profit", () => {
    const l = runLifecycle(onshore, 70);
    const hcdt = l.rows.reduce((s, r) => s + (r.result?.hcdt ?? 0), 0);
    expect(l.totals.governmentTake + hcdt + l.totals.companyNetCash).toBeCloseTo(l.totals.preFiscalCashProfit, 0);
  });
});

describe("regime behaviour", () => {
  it("deepwater pays more of the pre-fiscal profit than onshore at $70 once HCT applies (NTA s.65(1))", () => {
    const deep = runLifecycle(ARCHETYPES[2]!, 70).totals.pvTakeShare!;
    const on = runLifecycle(onshore, 70).totals.pvTakeShare!;
    expect(deep).toBeGreaterThan(on);
  });

  it("shallow water leaves the company with a negative value at $40 although the field itself is profitable", () => {
    const t = runLifecycle(ARCHETYPES[1]!, 40).totals;
    expect(t.pvPreFiscalCashProfit).toBeGreaterThan(0);
    expect(t.pvCompanyNetCash).toBeLessThan(0);
  });
});
