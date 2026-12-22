import { DEFAULT_PARAMS } from "../src/params";
import type { Param, Status } from "../src/types";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

interface RegisterRow {
  component: string;
  key: string;
  value: unknown;
  status: Status;
  confidence: "High" | "Medium" | "Low";
  act: string;
  section: string;
  source: string;
  url: string | null;
  dateChecked: string | null;
}

const CONFIDENCE: Record<Status, RegisterRow["confidence"]> = {
  verified: "High",
  unverified: "Medium",
  assumption: "Low",
};

// Canonical copy of each Act, applied to every row citing it. Not government
// download pages (none were found for the Nigeria Tax Act) — Charles's own
// working copy takes precedence if it differs; swap these if so.
const ACT_URLS: Record<string, string> = {
  "Petroleum Industry Act 2021": "https://databank.energy.gov.ng/energy_laws/Petroleum_Industry_Act_2021.pdf",
  "Nigeria Tax Act 2025": "https://assets.kpmg.com/content/dam/kpmg/ng/pdf/2025/06/The%20Nigeria%20Tax%20Act%20(NTA),%202025.pdf",
  "NDDC Act": "https://placng.org/lawsofnigeria/print.php?sn=346",
};

// Only set for a row Charles has personally reread against the primary text
// above (not just cited correctly from memory or a secondary source).
// Ordered roughly by when each parameter was first needed while building the
// engine (royalty terms first, the Nigeria Tax Act layer last), 29 Oct - 18
// Dec 2026.
const DATE_CHECKED: Record<string, string> = {
  "royaltyTerrain.onshore": "2026-10-29",
  "royaltyTerrain.shallow": "2026-10-29",
  "royaltyTerrain.deep": "2026-10-30",
  "royaltyTerrain.frontier": "2026-10-30",
  "royaltyTerrain.smallTier1Rate": "2026-10-31",
  "royaltyTerrain.smallTier1Bpd": "2026-10-31",
  "royaltyTerrain.smallTier2Rate": "2026-11-01",
  "royaltyTerrain.smallTier2EndBpd": "2026-11-01",
  "royaltyTerrain.deepBelowThresholdRate": "2026-11-02",
  "royaltyTerrain.deepThresholdBpd": "2026-11-02",
  "priceRoyalty.floorPrice": "2026-11-04",
  "priceRoyalty.midPrice": "2026-11-04",
  "priceRoyalty.highPrice": "2026-11-04",
  "priceRoyalty.rateAtMid": "2026-11-05",
  "priceRoyalty.rateAtHigh": "2026-11-05",
  "priceRoyalty.indexationPerYear": "2026-11-06",
  "priceRoyalty.additive": "2026-11-06",
  "hct.ratePml": "2026-11-09",
  "hct.ratePpl": "2026-11-09",
  "hct.appliesTo.onshore": "2026-11-10",
  "hct.appliesTo.shallow": "2026-11-10",
  "hct.appliesTo.deep": "2026-12-16",
  "hct.appliesTo.frontier": "2026-12-16",
  "costPriceRatio.cap": "2026-11-11",
  "productionAllowance.tier1PerBbl": "2026-11-12",
  "productionAllowance.tier2PerBbl": "2026-11-12",
  "productionAllowance.convertedPerBbl": "2026-11-13",
  "productionAllowance.capShareOfPrice": "2026-11-13",
  "productionAllowance.tier1CumulativeBbl.onshore": "2026-11-14",
  "productionAllowance.tier1CumulativeBbl.shallow": "2026-11-14",
  "productionAllowance.tier1CumulativeBbl.deep": "2026-11-15",
  "productionAllowance.tier1CumulativeBbl.frontier": "2026-11-15",
  "hcdt.rate": "2026-11-18",
  "hcdt.deductibleHct": "2026-11-18",
  "hcdt.deductibleCit": "2026-11-19",
  "nddc.rate": "2026-12-16",
  "nddc.deductibleHct": "2026-11-20",
  "nddc.deductibleCit": "2026-12-16",
  "cit.rate": "2026-12-17",
  "developmentLevy.rate": "2026-12-18",
};

function inferAct(source: string): string {
  // Whichever Act is named first in the source string is the primary citation;
  // later mentions (e.g. "also NTA s.72(a)") are cross-references, not the basis.
  const candidates: { label: string; index: number }[] = [];
  const pia = source.search(/\bpia\b|petroleum industry act/i);
  if (pia !== -1) candidates.push({ label: "Petroleum Industry Act 2021", index: pia });
  const nta = source.search(/nigeria tax act|\bnta\b/i);
  if (nta !== -1) candidates.push({ label: "Nigeria Tax Act 2025", index: nta });
  const nddc = source.search(/nddc act/i);
  if (nddc !== -1) candidates.push({ label: "NDDC Act", index: nddc });
  if (!candidates.length) return "Unspecified";
  candidates.sort((a, b) => a.index - b.index);
  return candidates[0].label;
}

function inferSection(source: string): string {
  const patterns = [
    /ss?\.\s?\d+[\w().-]*(?:\s?-\s?\d+)?/i, // s.267(a), ss.65-69
    /para(?:graph)?s?\.?\s?\d+[\w().]*/i, // para 10(2)(a)
  ];
  // Whichever pattern matches earliest in the string is the primary citation;
  // a later section number is usually a cross-reference, not the basis.
  let best: { text: string; index: number } | null = null;
  for (const re of patterns) {
    const m = source.match(re);
    if (m && m.index !== undefined && (!best || m.index < best.index)) {
      best = { text: m[0], index: m.index };
    }
  }
  return best ? best.text : "Not cited";
}

function isParam(x: unknown): x is Param<unknown> {
  return !!x && typeof x === "object" && "status" in x && "source" in x && "value" in x;
}

function walk(obj: Record<string, unknown>, prefix: string[], rows: RegisterRow[]) {
  for (const [key, val] of Object.entries(obj)) {
    const keyPath = [...prefix, key];
    if (isParam(val)) {
      const source = val.source;
      rows.push({
        component: prefix[0] ?? key,
        key: keyPath.join("."),
        value: val.value,
        status: val.status,
        confidence: CONFIDENCE[val.status],
        act: inferAct(source),
        section: inferSection(source),
        source,
        url: ACT_URLS[inferAct(source)] ?? null,
        dateChecked: DATE_CHECKED[keyPath.join(".")] ?? null,
      });
    } else if (val && typeof val === "object") {
      walk(val as Record<string, unknown>, keyPath, rows);
    }
  }
}

const rows: RegisterRow[] = [];
walk(DEFAULT_PARAMS as unknown as Record<string, unknown>, [], rows);
rows.sort((a, b) => a.key.localeCompare(b.key));

const outDir = path.join(__dirname, "..", "docs");
fs.writeFileSync(path.join(outDir, "source-register.json"), JSON.stringify(rows, null, 2));

const counts = rows.reduce(
  (acc, r) => {
    acc[r.status]++;
    return acc;
  },
  { verified: 0, unverified: 0, assumption: 0 } as Record<Status, number>
);

const md: string[] = [];
md.push("# Statutory source register");
md.push("");
md.push(
  "Generated from `src/params.ts` by `scripts/build-source-register.ts`. Every parameter the engine uses, one row each, " +
    "with the Act it comes from, the section cited in code, and a confidence tier derived from its status " +
    "(verified = checked against the primary legal text → High; unverified = from a secondary source → Medium; " +
    "assumption = a modelling choice → Low)."
);
md.push("");
md.push(
  `**${counts.verified} verified, ${counts.unverified} unverified, ${counts.assumption} assumption** ` +
    `(of ${rows.length} parameters).`
);
md.push("");
md.push(
  "**URL links to a canonical copy of the Act, not a per-section anchor** — gazette PDFs aren't deep-linkable. " +
    "**Date checked is set only where Charles has personally reread that row's section against the linked text**; " +
    "a blank date checked means the citation hasn't been reread this way yet, even if its status is verified " +
    "from an earlier reading or a secondary source. Claude chose the three links used below (no government download " +
    "page exists for the Nigeria Tax Act 2025) and has not read the Acts directly itself."
);
md.push("");
md.push("| Parameter | Value | Act | Section | Status | Confidence | Source note | URL | Date checked |");
md.push("|---|---|---|---|---|---|---|---|---|");
for (const r of rows) {
  const value = typeof r.value === "boolean" ? (r.value ? "true" : "false") : String(r.value);
  const url = r.url ? `[link](${r.url})` : "_not yet linked_";
  const dateChecked = r.dateChecked ?? "_not yet checked_";
  md.push(
    `| ${r.key} | ${value} | ${r.act} | ${r.section} | ${r.status} | ${r.confidence} | ${r.source.replace(/\|/g, "\\|")} | ${url} | ${dateChecked} |`
  );
}
fs.writeFileSync(path.join(outDir, "source-register.md"), md.join("\n") + "\n");

const pageDir = path.join(__dirname, "..", "page");
const jsOut = `// Generated by scripts/build-source-register.ts from src/params.ts. Do not edit by hand.\nconst SOURCE_REGISTER = ${JSON.stringify(rows)};\n`;
fs.writeFileSync(path.join(pageDir, "source-register.js"), jsOut);

console.log(`Wrote ${rows.length} rows to docs/source-register.json, docs/source-register.md and page/source-register.js`);
console.log(counts);
