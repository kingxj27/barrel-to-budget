/**
 * Ogbele (NDPR) 2018 as a single year, run through the PIA engine.
 * A what-if: the PIA did not apply in 2018. Every input is tagged with where it came from.
 * Source for report figures: Niger Delta Exploration & Production Plc (Aradel) 2018 Annual Report.
 */
import { computeYear } from "../src/engine";
import type { FieldYear } from "../src/types";

const FX = 305; // N per $, company's own rate (report p.17)
const k = 1000; // report figures are in N thousand
const usd = (ngnThousand: number) => (ngnThousand * k) / FX;

// --- Report figures (N thousand) ---
const oilRevenue = 29_426_722; // Note 3
const totalRevenue = 39_051_588; // p.32
const costOfSales = 16_253_442; // Note 4
const depreciationInCos = 5_327_596; // Note 4
const royaltyReported = 3_550_220; // Note 4 (all products)
const cashTaxPaid = 1_119_435; // Note 24 / cash flow p.36
const ndprPpeNow = 36_837_897; // Note 25
const ndprPpeBefore = 28_953_756; // Note 25

// --- Allocation (ASSUMPTION): oil's share of group revenue applied to costs ---
const oilShare = oilRevenue / totalRevenue;
const opexOil = usd((costOfSales - depreciationInCos - royaltyReported) * oilShare);
const allowanceProxy = usd(depreciationInCos * oilShare); // ASSUMPTION: depreciation stands in for capital allowances
const capexLow = usd(ndprPpeNow - ndprPpeBefore); // ESTIMATE (net PPE increase)
const capexHigh = usd(ndprPpeNow - ndprPpeBefore + depreciationInCos); // ESTIMATE (adds back group O&G depreciation)

// --- Payments data (USD), NDPR 2018, OML 54 ---
const dataPayments = { royalty: 6_472_613.06, ppt: 0, cit: 60_256_594, nddc: 499_182.18 };

interface Scenario { name: string; price: number; barrelsPerYear: number; converted: boolean; capex: number; opex?: number }

function run(s: Scenario) {
  const revenueUsd = s.barrelsPerYear * s.price;
  const f: FieldYear = {
    area: "onshore",
    licence: "PML",
    barrelsPerDay: s.barrelsPerYear / 365,
    daysInYear: 365,
    fiscalPriceUsd: s.price,
    opexUsd: s.opex ?? opexOil,
    capitalAllowanceUsd: allowanceProxy,
    capexCashUsd: s.capex,
    nddcBudgetUsd: dataPayments.nddc / 0.03, // set so NDDC equals the amount actually paid (data)
    cumulativeBarrelsBefore: 0,
    assessmentYear: 2018,
    convertedLease: s.converted,
  };
  const r = computeYear(f);
  return { s, revenueUsd, r };
}

// Base: revenue pinned to the reported oil revenue; barrels back-solved from an assumed $71 fiscal price.
const price = 74; // REPORTED: average realised price $74/bbl (annual report p.16)
const barrelsSold = usd(oilRevenue) / price;
const base: Scenario = { name: "Base", price, barrelsPerYear: barrelsSold, converted: true, capex: (capexLow + capexHigh) / 2 };

const scenarios: Scenario[] = [
  base,
  { ...base, name: "Capex low", capex: capexLow },
  { ...base, name: "Capex high", capex: capexHigh },
  { ...base, name: "Not a converted lease", converted: false },
  { ...base, name: "Price $60", price: 60, barrelsPerYear: usd(oilRevenue) / 60 },
  { ...base, name: "Price $80", price: 80, barrelsPerYear: usd(oilRevenue) / 80 },
  { ...base, name: "Opex +50%", opex: opexOil * 1.5 },
  { ...base, name: "Reported 1.2m bbl sold at $74", barrelsPerYear: 1_200_000 },
];

const out = scenarios.map((x) => {
  const { s, revenueUsd, r } = run(x);
  return {
    name: s.name, revenueUsd, barrels: s.barrelsPerYear, bpd: s.barrelsPerYear / 365,
    royaltyTerrain: r.royaltyTerrain, royaltyPrice: r.royaltyPrice, royaltyTotal: r.royaltyTotal,
    hcdt: r.hcdt, nddc: r.nddc, productionAllowance: r.productionAllowance,
    costsAllowed: r.costsAllowed, hctProfit: r.hctChargeableProfit, hct: r.hct, citBase: r.citBase, cit: r.cit,
    take: r.governmentTake, takeShareOfRevenue: r.governmentTake / revenueUsd,
    preFiscalCashProfit: r.preFiscalCashProfit, takeShareOfPreFiscal: r.governmentTakeShare,
    companyNetCash: r.companyNetCash, flags: r.flags.map((x) => x.key),
  };
});

const actual = {
  fx: FX, oilShare, opexOil, allowanceProxy, capexLow, capexHigh,
  reportBased: { royalty: usd(royaltyReported), cashTax: usd(cashTaxPaid), nddc: dataPayments.nddc, total: usd(royaltyReported) + usd(cashTaxPaid) + dataPayments.nddc },
  dataBased: { ...dataPayments, total: dataPayments.royalty + dataPayments.ppt + dataPayments.cit + dataPayments.nddc },
};
console.log(JSON.stringify({ actual, scenarios: out }, null, 1));
