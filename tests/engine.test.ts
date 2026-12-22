import { describe, expect, it } from "vitest";
import { computeYear, priceRoyaltyRate, productionAllowanceUsd, royaltyBarrelsPerDay, royaltyBarrelsPerDayMonthly } from "../src/engine";
import { DEFAULT_PARAMS } from "../src/params";
import type { FieldYear } from "../src/types";

/**
 * Expected numbers come from docs/hand-calculation.md, worked out by hand and cross-checked
 * with a separate script that does not import the engine. They are not copied from engine output.
 */
const toyField = (overrides: Partial<FieldYear> = {}): FieldYear => ({
  area: "onshore",
  licence: "PML",
  barrelsPerDay: 20_000,
  daysInYear: 365,
  fiscalPriceUsd: 70,
  opexUsd: 87_600_000, // $12/bbl
  capitalAllowanceUsd: 60_000_000,
  nddcBudgetUsd: 150_000_000,
  cumulativeBarrelsBefore: 0,
  assessmentYear: 2026,
  ...overrides,
});

const T = DEFAULT_PARAMS.royaltyTerrain;

/**
 * The hand calculation in docs/hand-calculation.md assumes the NDDC levy is NOT deductible for company income tax.
 * The model default now assumes it is (reading of NTA ss.20-21), so the hand-calculation cases pin the old basis.
 */
const HAND_PARAMS = {
  ...DEFAULT_PARAMS,
  nddc: { ...DEFAULT_PARAMS.nddc, deductibleCit: { ...DEFAULT_PARAMS.nddc.deductibleCit, value: false } },
};

describe("royalty on production (Seventh Schedule para 10)", () => {
  it.each([
    ["onshore", 3_000, 150], // 3,000 x 5%
    ["onshore", 8_000, 475], // 5,000 x 5% + 3,000 x 7.5%
    ["onshore", 20_000, 2_125], // 250 + 375 + 10,000 x 15%
    ["shallow", 20_000, 1_875], // 250 + 375 + 10,000 x 12.5%
    ["deep", 40_000, 2_000], // 5% up to 50,000
    ["deep", 80_000, 4_750], // 50,000 x 5% + 30,000 x 7.5%
    ["frontier", 20_000, 1_500], // flat 7.5%
  ] as const)("%s at %d bopd pays %d barrels a day", (area, bpd, expected) => {
    expect(royaltyBarrelsPerDay(bpd, area, T)).toBeCloseTo(expected, 10);
  });
});

describe("royalty on production, monthly test (para 10, assumption: tranches applied per month)", () => {
  it("reproduces the flat-average formula when every month has the same weight", () => {
    const avgBpd = 8_000;
    const shape = new Array(12).fill(1);
    const flat = royaltyBarrelsPerDay(avgBpd, "onshore", T);
    const monthly = royaltyBarrelsPerDayMonthly(avgBpd, shape, "onshore", T, 365);
    expect(monthly).toBeCloseTo(flat, 6);
  });

  it("pays more than the flat-average approximation for a volatile profile crossing a tranche boundary", () => {
    const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    // Six months at 4,000 bopd (all in the 5% tier), six at 12,000 bopd (reaching the 15% tier).
    const shape = [4_000, 4_000, 4_000, 4_000, 4_000, 4_000, 12_000, 12_000, 12_000, 12_000, 12_000, 12_000];
    const totalShapeDays = shape.reduce((s, w, i) => s + w * days[i]!, 0);
    const avgBpd = totalShapeDays / 365;

    const monthly = royaltyBarrelsPerDayMonthly(avgBpd, shape, "onshore", T, 365);
    const expected = shape.reduce((s, bpd, i) => s + royaltyBarrelsPerDay(bpd, "onshore", T) * days[i]!, 0) / 365;
    expect(monthly).toBeCloseTo(expected, 6);

    const flat = royaltyBarrelsPerDay(avgBpd, "onshore", T);
    expect(monthly).toBeGreaterThan(flat);
  });

  it("is zero for an all-zero shape", () => {
    expect(royaltyBarrelsPerDayMonthly(0, new Array(12).fill(0), "onshore", T, 365)).toBe(0);
  });
});

describe("computeYear with a monthly production shape", () => {
  it("flags the monthly shape as a modelling assumption, and raises royalty for a volatile profile", () => {
    const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const shape = [4_000, 4_000, 4_000, 4_000, 4_000, 4_000, 12_000, 12_000, 12_000, 12_000, 12_000, 12_000];
    const avgBpd = shape.reduce((s, w, i) => s + w * days[i]!, 0) / 365;
    const base = toyField({ barrelsPerDay: avgBpd });

    const flat = computeYear(base);
    const monthly = computeYear({ ...base, monthlyShape: shape });

    expect(monthly.royaltyTerrain).toBeGreaterThan(flat.royaltyTerrain);
    expect(monthly.flags.some((f) => f.key === "royalty.monthlyShape" && f.status === "assumption")).toBe(true);
    expect(flat.flags.some((f) => f.key === "royalty.monthlyShape")).toBe(false);
  });
});

describe("price royalty (para 11)", () => {
  it.each([
    [40, 0],
    [50, 0],
    [75, 0.025], // the Act's own example, 2020
    [100, 0.05],
    [125, 0.075],
    [150, 0.1],
    [200, 0.1],
  ])("in 2020 at $%d/bbl the rate is %d", (price, rate) => {
    expect(priceRoyaltyRate(price, DEFAULT_PARAMS.priceRoyalty, 2020)).toBeCloseTo(rate, 10);
  });

  it("raises the benchmarks 2% a year from 2021", () => {
    // 2021: floor 51, mid 102. At $75: (75 - 51) / (102 - 51) x 5%
    expect(priceRoyaltyRate(75, DEFAULT_PARAMS.priceRoyalty, 2021)).toBeCloseTo((24 / 51) * 0.05, 10);
  });

  it("is 1.2158% at $70 in 2026", () => {
    // floor 50 x 1.02^6 = 56.3081, mid = 112.6162
    expect(priceRoyaltyRate(70, DEFAULT_PARAMS.priceRoyalty, 2026)).toBeCloseTo(0.012158, 6);
  });
});

describe("production allowance (Sixth Schedule para 1)", () => {
  it("uses the tier-1 amount while inside the cumulative limit", () => {
    expect(productionAllowanceUsd(7_300_000, 0, 70, "onshore", DEFAULT_PARAMS.productionAllowance)).toBe(58_400_000);
  });

  it("splits barrels across the onshore boundary at 50m", () => {
    // 2m x $8 + 5.3m x $4
    expect(productionAllowanceUsd(7_300_000, 48_000_000, 70, "onshore", DEFAULT_PARAMS.productionAllowance)).toBe(37_200_000);
  });

  it("splits barrels across the deep offshore boundary at 300m", () => {
    expect(productionAllowanceUsd(7_300_000, 298_000_000, 70, "deep", DEFAULT_PARAMS.productionAllowance)).toBe(37_200_000);
  });

  it("is limited to 20% of the fiscal price when that is lower", () => {
    expect(productionAllowanceUsd(7_300_000, 0, 25, "onshore", DEFAULT_PARAMS.productionAllowance)).toBe(36_500_000);
  });

  it("converted leases get $2.50 with no tiers, or 20% of the price if lower", () => {
    expect(productionAllowanceUsd(7_300_000, 0, 70, "onshore", DEFAULT_PARAMS.productionAllowance, true)).toBe(18_250_000);
    expect(productionAllowanceUsd(7_300_000, 0, 10, "onshore", DEFAULT_PARAMS.productionAllowance, true)).toBe(14_600_000);
  });
});

describe("toy field A: $70, cost-price cap not binding", () => {
  const r = computeYear(toyField(), HAND_PARAMS);

  it("revenue and royalty", () => {
    expect(r.barrels).toBe(7_300_000);
    expect(r.revenue).toBe(511_000_000);
    expect(r.royaltyTerrain).toBeCloseTo(54_293_750, 2);
    expect(r.royaltyPrice).toBeCloseTo(6_212_736.3408, 2);
    expect(r.royaltyTotal).toBeCloseTo(60_506_486.3408, 2);
  });

  it("levies on spend", () => {
    expect(r.hcdt).toBeCloseTo(2_628_000, 2);
    expect(r.nddc).toBeCloseTo(4_500_000, 2);
  });

  it("the cap covers only opex and capital allowance, and does not bind", () => {
    expect(r.costsBeforeCap).toBeCloseTo(147_600_000, 2);
    expect(r.costCap).toBeCloseTo(332_150_000, 2);
    expect(r.costPriceRatioBinding).toBe(false);
    expect(r.cprExcessCarriedForward).toBe(0);
  });

  it("hydrocarbon tax", () => {
    expect(r.productionAllowance).toBeCloseTo(58_400_000, 2);
    expect(r.hctChargeableProfit).toBeCloseTo(237_365_513.6592, 2);
    expect(r.hct).toBeCloseTo(71_209_654.09776, 2);
  });

  it("company income tax, no development levy on HCT profits", () => {
    expect(r.citBase).toBeCloseTo(300_265_513.6592, 2);
    expect(r.cit).toBeCloseTo(90_079_654.09776, 2);
    expect(r.developmentLevy).toBe(0);
  });

  it("government take and company return", () => {
    expect(r.governmentTake).toBeCloseTo(226_295_794.53632, 2);
    expect(r.preFiscalCashProfit).toBeCloseTo(363_400_000, 2);
    expect(r.governmentTakeShare).toBeCloseTo(0.622718, 5);
    expect(r.companyNetCash).toBeCloseTo(134_476_205.46368, 2);
  });

  it("reconciles: everything paid plus company net equals pre-fiscal profit", () => {
    expect(r.governmentTake + r.hcdt + r.companyNetCash).toBeCloseTo(r.preFiscalCashProfit, 2);
  });
});

describe("toy field B: $25, cost-price cap binding", () => {
  const r = computeYear(toyField({ fiscalPriceUsd: 25 }), HAND_PARAMS);

  it("caps opex plus capital allowance at 65% of revenue and carries the excess forward", () => {
    expect(r.revenue).toBe(182_500_000);
    expect(r.costsBeforeCap).toBeCloseTo(147_600_000, 2);
    expect(r.costCap).toBeCloseTo(118_625_000, 2);
    expect(r.costsAllowed).toBeCloseTo(118_625_000, 2);
    expect(r.costPriceRatioBinding).toBe(true);
    expect(r.cprExcessCarriedForward).toBeCloseTo(28_975_000, 2);
  });

  it("has no price royalty below the indexed floor", () => {
    expect(r.royaltyPrice).toBe(0);
    expect(r.royaltyTotal).toBeCloseTo(19_390_625, 2);
  });

  it("taxes", () => {
    expect(r.productionAllowance).toBeCloseTo(36_500_000, 2);
    expect(r.hctChargeableProfit).toBeCloseTo(856_375, 2);
    expect(r.hct).toBeCloseTo(256_912.5, 2);
    expect(r.citBase).toBeCloseTo(12_881_375, 2);
    expect(r.cit).toBeCloseTo(3_864_412.5, 2);
  });

  it("government take is most of the pre-fiscal profit but the company stays positive", () => {
    expect(r.governmentTake).toBeCloseTo(28_011_950, 2);
    expect(r.governmentTakeShare).toBeCloseTo(0.802635, 5);
    expect(r.companyNetCash).toBeCloseTo(4_260_050, 2);
  });
});

describe("cost-price excess carried forward", () => {
  it("allows last year's excess this year, when there is room under the cap", () => {
    const r = computeYear(toyField({ cprExcessBroughtForwardUsd: 28_975_000 }));
    expect(r.costsBeforeCap).toBeCloseTo(176_575_000, 2);
    expect(r.costPriceRatioBinding).toBe(false);
    // Chargeable profit falls by the 28.975m extra deduction
    expect(r.hctChargeableProfit).toBeCloseTo(237_365_513.6592 - 28_975_000, 2);
  });
});

describe("area rules and transparency", () => {
  it("deep offshore: 5% royalty up to 50,000 bopd, and HCT applies (NTA s.65(1))", () => {
    const r = computeYear(toyField({ area: "deep" }));
    expect(r.royaltyTerrain).toBeCloseTo(25_550_000, 2); // 1,000 bbl/day x 365 x $70
    expect(r.hctApplies).toBe(true);
    expect(r.hct).toBeGreaterThan(0);
  });

  it("frontier pays no price royalty", () => {
    const r = computeYear(toyField({ area: "frontier", fiscalPriceUsd: 120 }));
    expect(r.royaltyPrice).toBe(0);
    expect(r.royaltyTerrain).toBeCloseTo(1_500 * 365 * 120, 2);
  });

  it("flags only the inputs that are not verified, and none that are", () => {
    const r = computeYear(toyField());
    const keys = r.flags.map((f) => f.key);
    expect(r.flags.every((f) => f.status !== "verified")).toBe(true);
    expect(keys).not.toContain("costPriceRatio.cap");
    expect(keys).not.toContain("royaltyTerrain.onshore");
  });

  it("no longer flags deep offshore HCT as an assumption (verified, NTA s.65(1))", () => {
    const r = computeYear(toyField({ area: "deep" }));
    expect(r.flags.map((f) => f.key)).not.toContain("hct.appliesTo.deep");
  });

  it("no longer flags the frontier HCT exemption as an assumption (verified, NTA s.65(4))", () => {
    const r = computeYear(toyField({ area: "frontier" }));
    expect(r.flags.map((f) => f.key)).not.toContain("hct.appliesTo.frontier");
  });

  it("no longer flags NDDC rate or CIT deductibility as unverified (verified, NDDC Act s.14(2)(b) and NTA s.68(1)(h))", () => {
    const r = computeYear(toyField());
    const keys = r.flags.map((f) => f.key);
    expect(keys).not.toContain("nddc.rate");
    expect(keys).not.toContain("nddc.deductibleCit");
  });
});

describe("NDDC deductibility for company income tax (verified, NTA s.68(1)(h))", () => {
  it("default: NDDC is deducted, so CIT base falls by the NDDC and take falls by 30% of it", () => {
    const hand = computeYear(toyField(), HAND_PARAMS);
    const dflt = computeYear(toyField());
    expect(hand.citBase - dflt.citBase).toBeCloseTo(4_500_000, 2); // 3% x $150m
    expect(hand.governmentTake - dflt.governmentTake).toBeCloseTo(0.3 * 4_500_000, 2);
  });
});

/**
 * Boundary and stress tests (Fix List item 09): zero production, a loss-making field, and an
 * extreme price, checking the model degrades to sensible, non-NaN numbers and the cash
 * reconciliation identity holds throughout rather than relying only on the toy-field cases above.
 */
describe("boundary: zero production", () => {
  const zero = computeYear(
    toyField({ barrelsPerDay: 0, opexUsd: 5_000_000, capitalAllowanceUsd: 2_000_000, nddcBudgetUsd: 1_000_000 }),
  );

  it("has zero revenue, zero royalty, and no NaN anywhere in the result", () => {
    expect(zero.barrels).toBe(0);
    expect(zero.revenue).toBe(0);
    expect(zero.royaltyTotal).toBe(0);
    for (const [k, v] of Object.entries(zero)) {
      if (typeof v === "number") expect(Number.isNaN(v), `${k} is NaN`).toBe(false);
    }
  });

  it("floors HCT and CIT chargeable profit at zero rather than going negative", () => {
    expect(zero.hctChargeableProfit).toBe(0);
    expect(zero.citBase).toBe(0);
    expect(zero.hct).toBe(0);
    expect(zero.cit).toBe(0);
  });

  it("forces the whole cost-price-cap base to carry forward, since 65% of zero revenue is zero", () => {
    expect(zero.costCap).toBe(0);
    expect(zero.costsAllowed).toBe(0);
    expect(zero.cprExcessCarriedForward).toBeCloseTo(zero.costsBeforeCap, 6);
  });

  it("still charges the budget-based NDDC levy, since it is not a function of barrels", () => {
    expect(zero.nddc).toBeGreaterThan(0);
    expect(zero.governmentTake).toBeCloseTo(zero.nddc, 6);
  });

  it("reports no government take share, since pre-fiscal cash profit is not positive", () => {
    expect(zero.preFiscalCashProfit).toBeLessThanOrEqual(0);
    expect(zero.governmentTakeShare).toBeNull();
  });

  it("reconciles: government take plus HCDT plus company net cash equals pre-fiscal cash profit", () => {
    expect(zero.governmentTake + zero.hcdt + zero.companyNetCash).toBeCloseTo(zero.preFiscalCashProfit, 6);
  });
});

describe("boundary: a loss-making field (low price, high relative cost)", () => {
  const lossField = toyField({ barrelsPerDay: 5_000, fiscalPriceUsd: 10, opexUsd: 40_000_000, capitalAllowanceUsd: 30_000_000 });
  const r = computeYear(lossField);

  it("has negative pre-fiscal cash profit and no government take share", () => {
    expect(r.preFiscalCashProfit).toBeLessThan(0);
    expect(r.governmentTakeShare).toBeNull();
  });

  it("still floors HCT and CIT chargeable profit at zero rather than a negative tax", () => {
    expect(r.hctChargeableProfit).toBeGreaterThanOrEqual(0);
    expect(r.citBase).toBeGreaterThanOrEqual(0);
    expect(r.hct).toBeGreaterThanOrEqual(0);
    expect(r.cit).toBeGreaterThanOrEqual(0);
  });

  it("still owes royalty, since royalty is charged on production value, not profit", () => {
    expect(r.royaltyTotal).toBeGreaterThan(0);
  });

  it("reconciles without double counting", () => {
    expect(r.governmentTake + r.hcdt + r.companyNetCash).toBeCloseTo(r.preFiscalCashProfit, 6);
  });
});

describe("boundary: an extreme oil price", () => {
  it("caps the price-royalty rate at the top rate rather than extrapolating past it", () => {
    const extreme = computeYear(toyField({ fiscalPriceUsd: 500 }));
    const expectedRate = DEFAULT_PARAMS.priceRoyalty.rateAtHigh.value;
    expect(extreme.royaltyPrice / extreme.revenue).toBeCloseTo(expectedRate, 6);
    for (const [k, v] of Object.entries(extreme)) {
      if (typeof v === "number") expect(Number.isNaN(v), `${k} is NaN`).toBe(false);
    }
  });

  it("reconciles at an extreme price same as at a normal one", () => {
    const extreme = computeYear(toyField({ fiscalPriceUsd: 500 }));
    expect(extreme.governmentTake + extreme.hcdt + extreme.companyNetCash).toBeCloseTo(extreme.preFiscalCashProfit, 6);
  });
});
