// Builds page/dashboard/assets/insights-data.json from data/clean/og_payments_clean.csv,
// the row-level dataset behind the Insights tab's year/category/company filters.
// Rerun with `npm run build-insights-data` after the CSV changes.
import { readFileSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const csvPath = join(ROOT, "data/clean/og_payments_clean.csv");
const outPath = join(ROOT, "page/dashboard/assets/insights-data.json");

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else { inQuotes = false; }
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = [];
    } else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const rows = parseCsv(readFileSync(csvPath, "utf8"));
const header = rows[0];
const idx = (name: string) => header.indexOf(name);
const iYear = idx("year"), iEntity = idx("entity_name"), iCategory = idx("category"),
  iGroup = idx("group"), iUsd = idx("revenues_USD");

const entities: string[] = [];
const entityIndex = new Map<string, number>();
function entityId(name: string): number {
  let i = entityIndex.get(name);
  if (i === undefined) { i = entities.length; entities.push(name); entityIndex.set(name, i); }
  return i;
}

// [year, entityId, category, group, usd]
const data: [number, number, string, string, number][] = [];
for (let i = 1; i < rows.length; i++) {
  const r = rows[i];
  if (!r || r.length < header.length) continue;
  const year = parseInt(r[iYear], 10);
  const usd = parseFloat(r[iUsd]);
  if (!isFinite(year) || !isFinite(usd)) continue;
  data.push([year, entityId(r[iEntity]), r[iCategory], r[iGroup] === "Company fiscal payment" ? "company" : "state", usd]);
}

const out = { source: "data/clean/og_payments_clean.csv", rowCount: data.length, entities, rows: data };
writeFileSync(outPath, JSON.stringify(out));
console.log("wrote", outPath, data.length, "rows,", entities.length, "entities,", JSON.stringify(out).length, "bytes");
