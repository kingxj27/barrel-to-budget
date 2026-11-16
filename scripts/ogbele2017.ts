/**
 * Ogbele (NDPR) 2017 as a single year, run through the PIA engine.
 * A what-if: the PIA did not apply in 2017. Every input is tagged with where it came from.
 * Source for report figures: Niger Delta Exploration & Production Plc (Aradel) 2018 Annual Report.
 */
import { computeYear } from "../src/engine";
import type { FieldYear } from "../src/types";

const FX = 305; // N per $. ASSUMPTION for 2017: the 2018 report's rate (p.17) reused; the 2017 rate is not in the pages seen
const k = 1000; // report figures are in N thousand
const usd = (ngnThousand: number) => (ngnThousand * k) / FX;

// --- Report figures (N thousand) ---
const oilRevenue = 24_657_902; // Note 3, 2017 column (PDF p.67)
const totalRevenue = 33_783_890; // p.32, 2017 column
const costOfSales = 12_779_671; // Note 4, 2017 column (p.68)
const depreciationInCos = 3_885_437; // Note 4, 2017 column
const royaltyReported = 3_015_388; // Note 4, 2017 column (all products)
const cashTaxPaid = 227_443; // cash flow p.36, 2017 column
const groupCapex = 12_171_023; // cash flow p.36, 2017: ALL group PPE purchases (NDPR 2016 PPE not in the pages seen)

// --- Allocation (ASSUMPTION): oil's share of group revenue applied to costs ---
const oilShare = oilRevenue / totalRevenue;
const opexOil = usd((costOfSales - depreciationInCos - royaltyReported) * oilShare);
const allowanceProxy = usd(depreciationInCos * oilShare); // ASSUMPTION: depreciation stands in for capital allowances
const capexLow = 0; // not bounded for 2017; capex does not change the take, only cash profit
const capexHigh = usd(groupCapex); // upper bound: whole group, incl. gas and refinery builds

// --- Payments data (USD), NDPR 2018, OML 54 ---
const dataPayments = { royalty: 4_273_923, ppt: 0, cit: 0, nddc: 0 };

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
    nddcBudgetUsd: 0, // no NDDC payment in the 2017 data; ASSUMPTION, understates take by about $0.5m if one was due
    cumulativeBarrelsBefore: 0,
    assessmentYear: 2017,
    convertedLease: s.converted,
  };
  const r = computeYear(f);
  return { s, revenueUsd, r };
}

// Base: revenue pinned to the reported oil revenue; barrels back-solved from an assumed $71 fiscal price.
const price = 56; // REPORTED: average realised price $56/bbl (2018 annual report p.16, 2017 comparative)
const barrelsSold = usd(oilRevenue) / price;
const base: Scenario = { name: "Base", price, barrelsPerYear: barrelsSold, converted: true, capex: capexHigh };

const scenarios: Scenario[] = [
  base,
  { ...base, name: "Not a converted lease", converted: false },
  { ...base, name: "Reported 1.4m bbl sold at $56", barrelsPerYear: 1_400_000 },
  { ...base, name: "Price $45", price: 45, barrelsPerYear: usd(oilRevenue) / 45 },
  { ...base, name: "Price $65", price: 65, barrelsPerYear: usd(oilRevenue) / 65 },
  { ...base, name: "Opex +50%", opex: opexOil * 1.5 },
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
