import { describe, expect, it } from "vitest";
import { annualCapitalAllowance, type CapexTranche } from "../src/capitalAllowance";
import { DEFAULT_PARAMS } from "../src/params";

describe("annualCapitalAllowance", () => {
  it("is zero before a tranche's year and after its 5-year window", () => {
    const tranches: CapexTranche[] = [{ year: 2025, amountUsd: 100_000_000 }];
    expect(annualCapitalAllowance(tranches, 2024)).toBe(0);
    expect(annualCapitalAllowance(tranches, 2030)).toBe(0);
  });

  it("writes off a single tranche at 20/20/20/20/19% over its 5 years", () => {
    const tranches: CapexTranche[] = [{ year: 2025, amountUsd: 100_000_000 }];
    expect(annualCapitalAllowance(tranches, 2025)).toBeCloseTo(20_000_000, 2);
    expect(annualCapitalAllowance(tranches, 2026)).toBeCloseTo(20_000_000, 2);
    expect(annualCapitalAllowance(tranches, 2027)).toBeCloseTo(20_000_000, 2);
    expect(annualCapitalAllowance(tranches, 2028)).toBeCloseTo(20_000_000, 2);
    expect(annualCapitalAllowance(tranches, 2029)).toBeCloseTo(19_000_000, 2);
  });

  it("claims exactly 99% of a tranche over its life, never the retained 1%", () => {
    const tranches: CapexTranche[] = [{ year: 2025, amountUsd: 100_000_000 }];
    const total = [2025, 2026, 2027, 2028, 2029].reduce((s, y) => s + annualCapitalAllowance(tranches, y), 0);
    expect(total).toBeCloseTo(99_000_000, 2);
  });

  it("sums overlapping tranches started in different years", () => {
    const tranches: CapexTranche[] = [
      { year: 2025, amountUsd: 100_000_000 },
      { year: 2027, amountUsd: 50_000_000 },
    ];
    // 2027: tranche 1's 3rd year (20%) plus tranche 2's 1st year (20%).
    expect(annualCapitalAllowance(tranches, 2027)).toBeCloseTo(100_000_000 * 0.2 + 50_000_000 * 0.2, 2);
    // 2029: tranche 1 is in its 5th year (19%), tranche 2 is in its 3rd (20%).
    expect(annualCapitalAllowance(tranches, 2029)).toBeCloseTo(100_000_000 * 0.19 + 50_000_000 * 0.2, 2);
    // 2031: tranche 1 is long exhausted, tranche 2 is in its 5th year (19%).
    expect(annualCapitalAllowance(tranches, 2031)).toBeCloseTo(50_000_000 * 0.19, 2);
  });

  it("is zero for an empty schedule, and for a zero-amount tranche", () => {
    expect(annualCapitalAllowance([], 2025)).toBe(0);
    expect(annualCapitalAllowance([{ year: 2025, amountUsd: 0 }], 2025)).toBe(0);
  });

  it("respects a custom rate schedule instead of the default params", () => {
    const flatRates = {
      year1: { value: 0.25, status: "assumption" as const, source: "test" },
      year2: { value: 0.25, status: "assumption" as const, source: "test" },
      year3: { value: 0.25, status: "assumption" as const, source: "test" },
      year4: { value: 0.25, status: "assumption" as const, source: "test" },
      year5: { value: 0, status: "assumption" as const, source: "test" },
    };
    const tranches: CapexTranche[] = [{ year: 2025, amountUsd: 100_000_000 }];
    expect(annualCapitalAllowance(tranches, 2025, flatRates)).toBeCloseTo(25_000_000, 2);
    expect(annualCapitalAllowance(tranches, 2029, flatRates)).toBe(0);
  });

  it("defaults to DEFAULT_PARAMS.capitalAllowance when no rates are given", () => {
    const tranches: CapexTranche[] = [{ year: 2025, amountUsd: 100_000_000 }];
    expect(annualCapitalAllowance(tranches, 2025)).toBeCloseTo(100_000_000 * DEFAULT_PARAMS.capitalAllowance.year1.value, 2);
  });
});
