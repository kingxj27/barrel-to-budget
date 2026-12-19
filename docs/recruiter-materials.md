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
> shallow-water and deepwater projects — found government take swings 29 points with oil price for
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
>   a $5–11/barrel premium depending on field type, before the company sees a dollar.
> - Government's exposure to the oil price is wildly uneven by field type: a deepwater project's share of
>   profit swings ~29 percentage points across a $50–150/barrel range; an onshore marginal field barely
>   moves at all.
> - I didn't just trust the statute — I checked the model against a real field's actual reported tax
>   payments (Ogbele, three separate years) and, after a fair amount of digging, against a genuine
>   government payment receipt for a deepwater field, sourced directly from NEITI's own disclosures.
>
> Every one of the 40 parameters behind this is individually tagged to the section of the Act it comes
> from, and anywhere I couldn't verify something against the primary text, the tool says so rather than
> quietly assuming.
>
> Live calculator + full write-up: https://pia-fiscal-calculator.vercel.app
> Code: https://github.com/kingxj27/barrel-to-budget
>
> #OilAndGas #Nigeria #FiscalPolicy #TypeScript

## Notes on these drafts

- Swap in the actual deployed URL and GitHub URL once the repo is pushed.
- The LinkedIn draft is intentionally first-person and informal — tighten or loosen to match your own
  voice before posting; don't post it verbatim without reading it as yourself first.
- Both drafts lead with a finding, not a tech-stack list — recruiters skim; the "what did you learn"
  framing is what gets a reply, the stack (TypeScript, Vitest, Vercel) can sit in the project README.
