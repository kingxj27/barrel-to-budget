import type { Archetype } from "./lifecycle";

/**
 * Three illustrative fields. These are round numbers chosen to span the regime,
 * not real projects. Replace with sourced figures (NUPRC, company reports) before publishing results.
 */
export const ARCHETYPES: Archetype[] = [
  {
    name: "Onshore",
    area: "onshore",
    licence: "PML",
    peakBpd: 15_000,
    productionYears: 15,
    ramp: [0.6],
    plateauYears: 1,
    decline: 0.1,
    opexPerBbl: 12,
    capexUsd: 300_000_000,
    preProductionYears: 1,
    nddcBudgetMultipleOfOpex: 1.7,
  },
  {
    name: "Shallow water",
    area: "shallow",
    licence: "PML",
    peakBpd: 40_000,
    productionYears: 20,
    ramp: [0.6],
    plateauYears: 1,
    decline: 0.12,
    opexPerBbl: 18,
    capexUsd: 1_200_000_000,
    preProductionYears: 2,
    nddcBudgetMultipleOfOpex: 1.7,
  },
  {
    name: "Deepwater",
    area: "deep",
    licence: "PML",
    peakBpd: 100_000,
    productionYears: 25,
    ramp: [0.5, 0.8],
    plateauYears: 5,
    decline: 0.08,
    opexPerBbl: 22,
    capexUsd: 4_000_000_000,
    preProductionYears: 3,
    nddcBudgetMultipleOfOpex: 1.7,
  },
];
