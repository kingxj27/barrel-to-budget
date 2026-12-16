# Hand calculation: toy field (rewritten against the PIA text)

Redo this on paper or in a spreadsheet before reading the numbers. If your result differs from the engine's, the difference is the lesson: find which rule you and the code read differently.

All amounts in USD. Status in brackets: **V** verified against the PIA text, **U** unverified, **A** assumption.

## The field

| Input | Value |
|---|---|
| Area / licence | Onshore, petroleum mining lease (PML), new lease |
| Production | 20,000 bbl/day for 365 days = 7,300,000 bbl |
| Operating cost | $12/bbl = $87,600,000 |
| Capital allowance this year | $60,000,000 (cash capex assumed equal) |
| NDDC budget base | $150,000,000 |
| Cumulative production before this year | 0 bbl |
| Operating cost, preceding year | Same as this year |
| Assessment year | 2026 |

## Step 0: the royalty on production (Seventh Schedule, para 10)

Onshore field above 10,000 bopd. Per production day:

| Tranche | Barrels | Rate | Royalty barrels |
|---|---|---|---|
| First 5,000 bopd [V, 10(4)(a)] | 5,000 | 5% | 250 |
| Next 5,000 bopd [V, 10(4)(b)] | 5,000 | 7.5% | 375 |
| Share above 10,000 bopd [V, 10(4) proviso, 10(2)(a)] | 10,000 | 15% | 1,500 |
| **Total** | 20,000 | 10.625% | **2,125** |

## Case A: fiscal price $70/bbl

| Step | Working | Result |
|---|---|---|
| Revenue | 7,300,000 x 70 | 511,000,000 |
| Terrain royalty [V] | 2,125 x 365 x 70 | 54,293,750 |
| Indexed benchmarks 2026 [V, para 11(1)] | 1.02^6 = 1.126162; floor 50 x 1.126162; mid 100 x 1.126162 | 56.3081 and 112.6162 |
| Price royalty rate [V] | (70 - 56.3081) / (112.6162 - 56.3081) x 5% | 1.2158% |
| Price royalty | 1.2158% x 511,000,000 | 6,212,736 |
| Total royalty [V, para 9(2)(a): the two add] | 54,293,750 + 6,212,736 | 60,506,486 |
| HCDT contribution [V, s.240(2)] | 3% x 87,600,000 | 2,628,000 |
| NDDC levy [U: rate] | 3% x 150,000,000 | 4,500,000 |
| Costs inside the cap [V] | opex + capital allowance = 87,600,000 + 60,000,000 | 147,600,000 |
| Cost-price cap [V, Sixth Sch. para 2(1)] | 65% x 511,000,000 | 332,150,000 (not binding) |
| Production allowance [V] | 7,300,000 x min($8, 20% x $70 = $14) | 58,400,000 |
| HCT chargeable profit | 511,000,000 - 60,506,486 - 2,628,000 - 4,500,000 - 147,600,000 - 58,400,000 | 237,365,514 |
| Hydrocarbon tax [V, s.267(a)] | 30% x 237,365,514 | 71,209,654 |
| CIT base [V] | 511,000,000 - 60,506,486 - 87,600,000 - 60,000,000 - 2,628,000 (NDDC not deducted for CIT [A]) | 300,265,514 |
| Company income tax [V] | 30% x 300,265,514 | 90,079,654 |
| Development levy [V] | Zero: HCT profits are outside it (NTA s.59(4)) | 0 |
| **Government take** | royalty + HCT + CIT + NDDC = 60,506,486 + 71,209,654 + 90,079,654 + 4,500,000 | **226,295,795** |
| Pre-fiscal cash profit | 511,000,000 - 87,600,000 - 60,000,000 | 363,400,000 |
| **Government take share** | 226,295,795 / 363,400,000 | **62.27%** |
| **Company net cash** | 363,400,000 - 226,295,795 - 2,628,000 | **134,476,205** |

Check: 226,295,795 + 2,628,000 + 134,476,205 = 363,400,000.

## Case B: fiscal price $25/bbl (cost-price cap binds)

| Step | Working | Result |
|---|---|---|
| Revenue | 7,300,000 x 25 | 182,500,000 |
| Royalty | 2,125 x 365 x 25 = 19,390,625; price royalty is zero below the 56.31 floor | 19,390,625 |
| Cost-price cap | 65% x 182,500,000 | 118,625,000 |
| Costs inside the cap | 87,600,000 + 60,000,000 | 147,600,000 (binds) |
| Excess carried forward [V, para 2(2)] | 147,600,000 - 118,625,000 | 28,975,000 |
| Production allowance | 7,300,000 x min($8, 20% x $25 = $5) | 36,500,000 |
| HCT chargeable profit | 182,500,000 - 19,390,625 - 2,628,000 - 4,500,000 - 118,625,000 - 36,500,000 | 856,375 |
| Hydrocarbon tax | 30% x 856,375 | 256,912.50 |
| CIT base | 182,500,000 - 19,390,625 - 87,600,000 - 60,000,000 - 2,628,000 | 12,881,375 |
| Company income tax | 30% x 12,881,375 | 3,864,412.50 |
| Government take | 19,390,625 + 256,912.50 + 3,864,412.50 + 4,500,000 | 28,011,950 |
| Pre-fiscal cash profit | 182,500,000 - 87,600,000 - 60,000,000 | 34,900,000 |
| Government take share | 28,011,950 / 34,900,000 | 80.26% |
| Company net cash | 34,900,000 - 28,011,950 - 2,628,000 | 4,260,050 |

**What changed from the first draft:** the first draft showed the company losing cash at $25 (take 119%). With the real rules it does not. Two corrections did that: royalty on a 20,000 bopd field is 10.625% of output, not 15%, and royalties, HCDT and NDDC sit outside the 65% cap, so the cap only squeezes opex and capital allowances. The regime is still heavy at low prices (80% of pre-fiscal profit), but the claim "the company loses money" does not survive the text. Better to find that out now than in an interview.

## Tier split checks

- Onshore: 48,000,000 bbl before the year; tier 1 ends at 50,000,000. 2,000,000 x $8 + 5,300,000 x $4 = **37,200,000**.
- Deep offshore: 298,000,000 bbl before; tier 1 ends at 300,000,000 (not 500m as in the first draft). Same arithmetic, **37,200,000**.
- Converted lease at $70: 7,300,000 x $2.50 = **18,250,000**.

## What this hand calculation still simplifies

- Production is a yearly average. The PIA tests monthly production, so a field that dips below 10,000 bopd in some months would pay a different mix.
- Capital allowances are an input. The Fifth Schedule rates (20/20/20/20/19% with 1% retained) are not yet computed from a capex schedule.
- No losses brought forward, no minimum tax (s.302(17) fiscal-price test), no PSC cost-oil mechanics (Q4).
- Whether NDDC is deductible for CIT was an open question (Q8); now resolved, see the note below.

> Note (14 November 2026): these numbers assume the NDDC levy is not deductible for company income tax. The model default now treats it as deductible. With the new default, Case A's government take is $1.35m lower. The tests pin this hand-calculation basis explicitly.
>
> Update (16 December 2026): Q8 is resolved. NTA s.68(1)(h) expressly lists Niger Delta Development Commission contributions as deductible, and s.21's disallowed-expenses list does not include it — the model's default was correct, now confirmed against the signed Act text rather than a reading of ss.20-21.
