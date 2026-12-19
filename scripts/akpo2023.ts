/**
 * Akpo (OML 130, deep offshore PSC) 2023: royalty-only check against NEITI's own field-level payment data.
 * Unlike the Ogbele what-ifs, this is NOT a full PIA/NTA comparison - there is no public opex/capex figure
 * for this field, so HCT and CIT can't be modelled here (both depend on allowed costs). What CAN be checked
 * with zero invented cost assumptions is royalty, which depends only on barrels, price and terrain.
 *
 * Source: NEITI's own "Appendix 8 - Payment Project Level Reporting 2023" (the genuine field-level receipt
 * that was out of reach earlier - the appendix is published separately from the main OGA report, as an
 * XLSX, on neiti.gov.ng's own audits page, not bundled into the PDF).
 */
import { computeYear } from "../src/engine";
import type { FieldYear } from "../src/types";

// --- NEITI Appendix 8, PSC PROJECTS sheet, "TUPNI/AKPO PSC", OML 130, FY2023 ---
// Contractor partners only (TUPNI 24%, Prime 130 16%, Sapetro 10%) - NNPC Ltd's 50% share has no
// payment columns populated in NEITI's own data (a gap in NEITI's disclosure, not evidence NNPC pays none).
const contractorBarrels = 6_052_248 + 4_034_832 + 2_521_770; // = 12,608,850 bbl, FY2023
const reportedRoyaltyOil = 109_825_424 + 10_156_313 + 10_462_775; // = 130,444,512
const reportedRoyaltyGas = 1_057_349 + 217_619 + 166_408; // = 1,441,376
const reportedRoyaltyTotal = reportedRoyaltyOil + reportedRoyaltyGas; // = 131,885,888

// Also on record, for context only - NOT run through this PIA/NTA engine, because they're old-regime
// (PPT Act) assessments, not HCT/CIT, and because CIT here depends on cost data this appendix doesn't give:
const reportedPpt = 282_374_772 + 0 + 135_025_656; // = 417,400,428 (old regime; HT column is 0 for all three - confirms this PSC has not converted to HCT)
const reportedCit = 123_399_759 + 75_068_692 + 13_715_766; // = 212,184,217
const reportedEdt = 123_541_333 + 998_815 + 15_786_888; // = 140,327,036 (old Education Tax, 2% - pre-NTA Development Levy)
const reportedNddc = 33_235_270 + 0 + 0; // = 33,235,270 (only TUPNI's row carries it)

const price = 82.41; // EXTERNAL BENCHMARK: EIA's 2023 Brent annual average. No company-disclosed realised
// price was found for Akpo specifically - unlike Ogbele 2018's reported $74/bbl.

const f: FieldYear = {
  area: "deep",
  licence: "PML", // OML 130 is a long-producing lease; treated as converted to PML under the PIA, same as the Ogbele cases
  barrelsPerDay: contractorBarrels / 365,
  daysInYear: 365,
  fiscalPriceUsd: price,
  opexUsd: 0, // NOT USED: HCT/CIT output from this run should be ignored (no real cost data for this field)
  capitalAllowanceUsd: 0, // NOT USED, same reason
  nddcBudgetUsd: 0,
  cumulativeBarrelsBefore: 0,
  assessmentYear: 2023,
  convertedLease: true,
};

const r = computeYear(f);
const revenueUsd = contractorBarrels * price;

console.log(
  JSON.stringify(
    {
      price,
      contractorBarrels,
      revenueUsd,
      modelledRoyalty: { royaltyTerrain: r.royaltyTerrain, royaltyPrice: r.royaltyPrice, royaltyTotal: r.royaltyTotal },
      reportedRoyalty: { oil: reportedRoyaltyOil, gas: reportedRoyaltyGas, total: reportedRoyaltyTotal },
      royaltyRatio: r.royaltyTotal / reportedRoyaltyTotal,
      contextOnlyNotModelled: { ppt: reportedPpt, cit: reportedCit, edt: reportedEdt, nddc: reportedNddc },
      flags: r.flags.map((x) => x.key),
    },
    null,
    1
  )
);
