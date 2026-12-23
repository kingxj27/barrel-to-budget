# Recruiter materials: Barrel to Budget

Draft text for a resume bullet and a LinkedIn post. The project's own one-page executive summary
(`/page/summary.html`, "Save as PDF") already serves as the one-pager — no separate document needed there.

## Resume bullet

Pick the one that fits the role you're applying to; both describe the same project.

**For KPMG / tax & advisory roles (leads with legal rigor):**
> Built and deployed a TypeScript fiscal-modelling engine for Nigeria's Petroleum Industry Act 2021 and
> Nigeria Tax Act 2025, computing royalty, hydrocarbon tax, company income tax and NDDC levy from 40
> parameters individually cited to statute; validated against four real field-years including a genuine
> NEITI field-level payment receipt. [Live demo](https://pia-fiscal-calculator.vercel.app) · [Code](https://github.com/kingxj27/barrel-to-budget)

**For MBB / strategy roles (leads with the analytical finding):**
> Modelled how Nigeria's 2021–2025 oil fiscal reforms redistribute field-level economics across onshore,
> shallow-water and deepwater projects — found government take swings 28 points with oil price for
> deepwater fields versus 3 for onshore — and validated the model against real company and government
> payment data, not just the statute.

## LinkedIn post

> **Who actually keeps the money from a Nigerian oil barrel?**
>
> I built a fiscal model of Nigeria's Petroleum Industry Act 2021 and the incoming Nigeria Tax Act 2025 —
> royalty, hydrocarbon tax, company income tax, development levy, NDDC contribution, all computed from
> the actual statutory text, not a simplified summary of it.
>
> A few things I didn't expect going in:
> - Royalty alone creates a real gap between when a field pays for itself and when the *company* does —
>   a $5–10/barrel premium depending on field type, before the company sees a dollar.
> - Government's exposure to the oil price is wildly uneven by field type: a deepwater project's share of
>   profit swings ~28 percentage points across a $50–150/barrel range; an onshore marginal field barely
>   moves at all.
> - I didn't just trust the statute — I checked the model against a real field's actual reported tax
>   payments (Ogbele, three separate years) and, after a fair amount of digging, against a genuine
>   government payment receipt for a deepwater field, sourced directly from NEITI's own disclosures.
>
> Every one of the 45 parameters behind this is individually tagged to the section of the Act it comes
> from, and anywhere I couldn't verify something against the primary text, the tool says so rather than
> quietly assuming.
>
> Live calculator + full write-up: https://pia-fiscal-calculator.vercel.app
> Code: https://github.com/kingxj27/barrel-to-budget
>
> #OilAndGas #Nigeria #FiscalPolicy #TypeScript

## Notes on these drafts

- The LinkedIn draft is intentionally first-person and informal — tighten or loosen to match your own
  voice before posting; don't post it verbatim without reading it as yourself first.
- Both drafts lead with a finding, not a tech-stack list — recruiters skim; the "what did you learn"
  framing is what gets a reply, the stack (TypeScript, Vitest, Vercel) can sit in the project README.

## Five-minute interview demo script

A walkthrough to run live, screen-sharing the deployed site. Five beats, about a minute each. Drive
it from the dashboard (`/page/dashboard`) so every tab is one click away.

**1. The question (Story tab, ~1 min).** Open on Story. Say what the tool answers: for a given
Nigerian oil field, who actually keeps the money, the government or the company, under the rules
in force right now (PIA 2021 plus the Nigeria Tax Act 2025, effective 1 January 2026). Mention why
this is non-trivial by hand: royalty, hydrocarbon tax, company income tax, a development levy and an
NDDC levy all apply together, each with its own base and its own rate schedule.

**2. The live calculation (Calculator tab, ~1 min).** Load Ogbele 2018 (the default). Point at the
three headline numbers: government take, its share of pre-fiscal profit, and company net cash. Drag
the oil price slider and let the numbers move live, so it's visibly a real calculation, not a static
table. Open "Assumptions behind this result" for one second to show every number is tagged verified,
unverified or assumed, not asserted.

**3. Who gains, who loses (still Calculator, ~1 min).** Scroll to the "who gains, who loses" line and
the break-even read-out. Say the finding in one sentence: the government's exposure to the oil price
is wildly uneven by field type, a deepwater project's take share swings about 28 percentage points
across $50-150/bbl, an onshore marginal field barely 3. That's the kind of thing a single "government
take" number hides.

**4. Checked against reality (Ogbele tab, ~1 min).** Switch to Ogbele. Say plainly that the PIA did
not apply in 2017 or 2018, so this is a what-if, not a validation, then show the gap between the
modelled figure and what was actually reported paid. Name the one thing that still doesn't reconcile
(a $60.3m 2018 tax line that's verbatim in NEITI's own primary audit but looks wrong next to Shell's,
Mobil's, Agip's and Total's for the same year) rather than explaining it away — and mention that a
second apparent gap (the barrels figure) turned out to resolve cleanly against a second independent
source, which is itself worth saying: not every anomaly stays unexplained once you check it against
another source. If asked for something closer to a real validation, mention the Akpo/NEITI royalty
check in the Method tab, a genuine government receipt for a deep offshore field.

**5. Why trust any of the numbers (Method tab, ~1 min).** Finish on Method and assumptions. Open the
statutory source register and point at one row: Act, section, a dated confirmation against the signed
text. Close by saying what's still out of scope on purpose (PSC cost-oil mechanics, a capital
allowance engine derived from a capex schedule) rather than claiming the model does everything.

If time is short, cut beat 4 and compress 2 and 3 into one pass over the Calculator tab.

**Likely follow-up questions, and the honest answer:**
- *"Why doesn't it model gas or PSCs?"* Out of scope on purpose, named as such in Known limits; the
  statute for both is real but adding them without the same section-by-section rigor would be worse
  than leaving them out.
- *"How do you know the engine is right?"* Three ways, kept separate: a hand-worked example checked
  against the test suite, an independent recalculation script that doesn't import the engine, and the
  Ogbele/Akpo real-field checks, which are counterfactuals and an external receipt, not validations of
  the engine's arithmetic.
- *"What would you build next?"* Wiring the capital allowance engine (it now derives allowances from
  a capex schedule for the multi-year archetype run) into the standalone calculator's own UI, and a
  monthly production profile — both in the README's "What's left."
