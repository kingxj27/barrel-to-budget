/**
 * Ogbele (Aradel Holdings Plc) 2023 as a single year, run through the PIA/NTA engine.
 * A what-if: the PIA applied from 2021, but the NTA did not take effect until 2026 - so this models
 * both uniformly, same convention as the 2017/2018 Ogbele what-ifs.
 * Source for report figures: Aradel Holdings Plc 2024 Annual Report (the "Crude Oil" segment note,
 * 3.1 Segment Profit/(Loss) Disclosure, 2023 column - Ogbele was the company's only crude+gas
 * producing asset that year; Omerelu had not started producing and OML 34 is equity-accounted as an
 * associate, outside segment revenue).
 */
import { computeYear } from "../src/engine";
import type { FieldYear } from "../src/types";

const FX = 634.16; // N per $, CBN's published 2023 ANNUAL AVERAGE rate - NOT company-disclosed (unlike
// 2017/2018, which used NDPR's own stated rate). 2023 was the year of the FX unification (June 2023),
// so the true average is genuinely uncertain; this is an external CBN figure, flagged as such.
const k = 1000; // segment note figures are in N thousand
const usd = (ngnThousand: number) => (ngnThousand * k) / FX;

// --- Report figures, Crude Oil segment, FY2023 (N thousand unless noted) ---
const segmentRevenue = 170_297_963;
const segmentOpexExDA = 75_018_577;
const segmentDA = 11_795_722;
const segmentTaxExpense = 45_183_732; // IFRS accrual tax expense, segment-level

// --- Report figures, GROUP level, already in USD (no FX needed) ---
const groupCashTaxPaid2023 = 10_054; // $'000, Statement of Cash Flows (USD), "Tax paid"
const groupCapex2023 = 51_501; // $'000, Statement of Cash Flows (USD), "Purchase of property, plant and equipment"
const groupRoyaltiesAndOtherStatutory2023 = 24_482; // $'000, Cost of Sales (USD) note - royalty + NDDC levy + other, COMBINED, group-level

// --- Ogbele production, FY2023 (Operational Review, p.21) ---
const bopd = 9_700; // Oil, kbbl/d rounded to the nearest 100 as the report states it (9.7 kbbl/d)
const barrelsPerYear = bopd * 365;
const revenueUsd = usd(segmentRevenue);
const price = revenueUsd / barrelsPerYear; // DERIVED: no company-disclosed realised price for 2023, unlike 2018's $74

const opexUsd = usd(segmentOpexExDA);
const allowanceProxy = usd(segmentDA); // ASSUMPTION: segment D&A stands in for capital allowances, same convention as 2017/2018

const f: FieldYear = {
  area: "onshore",
  licence: "PML",
  barrelsPerDay: bopd,
  daysInYear: 365,
  fiscalPriceUsd: price,
  opexUsd,
  capitalAllowanceUsd: allowanceProxy,
  capexCashUsd: groupCapex2023 * 1000, // group-level (includes any refinery capex that year), not segment-specific
  nddcBudgetUsd: 0, // NOT AVAILABLE: no separate NDDC figure in the data (same gap as the 2017 what-if)
  cumulativeBarrelsBefore: 0,
  assessmentYear: 2023,
  convertedLease: true,
};

const r = computeYear(f);

const reportBased = {
  royaltyAndOtherStatutory: groupRoyaltiesAndOtherStatutory2023 * 1000, // combined royalty + NDDC + other, group-level, already USD
  cashTaxPaid: groupCashTaxPaid2023 * 1000, // group-level, already USD
};

console.log(
  JSON.stringify(
    {
      fx: FX,
      revenueUsd,
      price,
      barrelsPerYear,
      opexUsd,
      allowanceProxy,
      capexUsd: groupCapex2023 * 1000,
      modelled: {
        royaltyTerrain: r.royaltyTerrain,
        royaltyPrice: r.royaltyPrice,
        royaltyTotal: r.royaltyTotal,
        hcdt: r.hcdt,
        hct: r.hct,
        cit: r.cit,
        nddc: r.nddc,
        developmentLevy: r.developmentLevy,
        governmentTake: r.governmentTake,
        takeShareOfRevenue: r.governmentTake / revenueUsd,
        flags: r.flags.map((x) => x.key),
      },
      reportBased,
      reportBasedTotal: reportBased.royaltyAndOtherStatutory + reportBased.cashTaxPaid,
      reportBasedShareOfRevenue: (reportBased.royaltyAndOtherStatutory + reportBased.cashTaxPaid) / revenueUsd,
    },
    null,
    1
  )
);
