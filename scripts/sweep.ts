import { ARCHETYPES } from "../src/archetypes";
import { runLifecycle } from "../src/lifecycle";

const prices = Array.from({ length: 29 }, (_, i) => 10 + 5 * i);
const out: Record<string, unknown>[] = [];
for (const a of ARCHETYPES) {
  for (const p of prices) {
    const l = runLifecycle(a, p);
    out.push({
      archetype: a.name,
      price: p,
      takeShare: l.totals.takeShare,
      pvTakeShare: l.totals.pvTakeShare,
      pvPre: l.totals.pvPreFiscalCashProfit,
      pvNet: l.totals.pvCompanyNetCash,
      pvTake: l.totals.pvGovernmentTake,
    });
  }
}
console.log(JSON.stringify(out));
