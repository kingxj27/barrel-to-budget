"""Clean the company and government revenue-stream CSVs into one oil and gas payments table.

Usage: python3 -I scripts/clean_payments.py data/raw data/clean
Reads  data/raw/companies_revenue_streams-NG.csv and government_revenue_streams-NG.csv
Writes data/clean/og_payments_clean.csv and data/clean/Nigeria_OG_payments_clean.xlsx
"""
import re, sys
import pandas as pd

RAW, OUT = sys.argv[1], sys.argv[2]
c = pd.read_csv(f"{RAW}/companies_revenue_streams-NG.csv", low_memory=False)
g = pd.read_csv(f"{RAW}/government_revenue_streams-NG.csv", low_memory=False)

# ---- 1. Oil and gas rows only ------------------------------------------------
is_og = c.company_sector.fillna("").str.contains("Oil|Gas") | c.company_commodities.fillna("").str.contains("Oil|Gas")
og = c[is_og].copy()
n_before = len(og)
og = og.drop_duplicates()                       # one exact duplicate row
n_exact_dups = n_before - len(og)

# ---- 2. Stream mapping (raw name -> category -> group) ----------------------
def categorise(raw: str) -> str:
    s = raw.lower().strip()
    if s in {"domestic crude", "export crude", "federation equity & profit oil", "federation equity", "federation domestic",
             "federation exports", "federation gas", "sales of federation crude oil & gas", "feed stock", "gas", "profit oil",
             "firs liftings", "dpr lifting", "third party financing"} or "in kind" in s or "in-kind" in s or s.startswith("proceeds") or "sales of" in s or "equity gas" in s or "nnpc" in s:
        return "State crude and gas sales / in-kind"
    if "royalt" in s: return "Royalty"
    if "petroleum profit" in s or s == "ppt": return "Petroleum profit tax"
    if "company income" in s or "companies income" in s or s == "cit": return "Company income tax"
    if "education" in s or s.startswith("edt"): return "Education tax"
    if "value added" in s or s == "vat": return "VAT"
    if "withholding" in s or "witholding" in s: return "Withholding tax"
    if "ndd" in s or "niger delta" in s: return "NDDC levy"
    if "ncdmb" in s or "nigerian content" in s or "nigeria content" in s: return "NCDMB levy"
    if "bonus" in s or "licence fees" in s or "license fees" in s: return "Bonuses and licence fees"
    if "flar" in s: return "Gas flare penalty"
    if "rent" in s: return "Rent"
    if "capital gain" in s or "cgt" in s: return "Capital gains tax"
    if "dividend" in s or "nigeria liquefied" in s: return "NLNG dividend"
    return "Fees and other"

og["category"] = og.revenue_stream.map(categorise)
og["group"] = og.category.map(lambda x: "State sales / in-kind (not a company payment)" if x.startswith("State crude") else "Company fiscal payment")

# ---- 3. Project fields -------------------------------------------------------
def project_type(p):
    if pd.isna(p): return None
    s = p.lower()
    if "marginal" in s: return "Marginal field"
    if "production sharing" in s or s.startswith("psc"): return "PSC"
    if "service contract" in s: return "Service contract"
    if "sole risk" in s and "joint" not in s: return "Sole risk"
    if "joint venture" in s or s.startswith("jv") or "/nnpc" in s or " jv" in s: return "Joint venture"
    if s.startswith("npdc"): return "NPDC partnership"
    return "Other"
og["project_type"] = og.project_name.map(project_type)
og["oml"] = og.project_name.fillna("").map(lambda s: ", ".join(re.findall(r"OML\s*[-\d/., ]+", s)).strip() or None)

# ---- 4. Quality flags ---------------------------------------------------------
og["flag_negative"] = og.revenues_USD < 0
ngn = og[og.original_currency == "NGN"].copy()
ngn["implied_ngn_per_usd"] = ngn.original_value / ngn.revenues_USD
rate = ngn.groupby("year").implied_ngn_per_usd.agg(["median", "min", "max", "count"]).round(1)

keep = ["year", "entity_name", "entity_id", "project_name", "project_type", "oml", "revenue_stream", "category", "group",
        "revenues_USD", "original_value", "original_currency", "payment_in_kind", "government_entity", "comments", "flag_negative"]
clean = og[keep].sort_values(["year", "entity_name", "category"]).reset_index(drop=True)
clean.to_csv(f"{OUT}/og_payments_clean.csv", index=False)

fiscal = clean[clean.group == "Company fiscal payment"]

# ---- 5. Summaries -----------------------------------------------------------
cats = ["Royalty", "Petroleum profit tax", "Company income tax", "Education tax", "NDDC levy", "VAT", "Withholding tax",
        "Bonuses and licence fees", "Gas flare penalty", "NCDMB levy", "Rent", "Capital gains tax", "NLNG dividend", "Fees and other"]
year_cat = fiscal.pivot_table(index="year", columns="category", values="revenues_USD", aggfunc="sum").reindex(columns=cats).fillna(0) / 1e6
year_cat["Total fiscal payments ($m)"] = year_cat.sum(axis=1)
year_cat["Companies reporting"] = fiscal.groupby("year").entity_name.nunique()
year_cat["Rows with a project tag"] = fiscal[fiscal.project_name.notna()].groupby("year").size().reindex(year_cat.index).fillna(0).astype(int)

# Reconcile to the government-side file, same mapping, oil and gas sector only
gg = g[g.sector.fillna("").str.contains("Oil")].copy()
gg["category"] = gg.revenue_stream.map(categorise)
gg["group"] = gg.category.map(lambda x: "state" if x.startswith("State crude") else "fiscal")
gov_year = gg[gg.group == "fiscal"].groupby("year").revenues_USD.sum() / 1e6
rec = pd.DataFrame({"Company-reported ($m)": year_cat["Total fiscal payments ($m)"], "Government-reported ($m)": gov_year}).fillna(0)
rec["Difference ($m)"] = rec["Company-reported ($m)"] - rec["Government-reported ($m)"]
rec["Company / government"] = (rec["Company-reported ($m)"] / rec["Government-reported ($m)"]).where(rec["Government-reported ($m)"] > 0)
def verdict(r):
    if r["Government-reported ($m)"] == 0: return "No government-side oil and gas rows"
    x = r["Company / government"]
    if x is None or pd.isna(x): return "n/a"
    return "Reconciles (within 10%)" if 0.9 <= x <= 1.1 else ("Company side thin (under 50%)" if x < 0.5 else "Partial (50-90%)" if x < 0.9 else "Company side higher")
rec["Verdict"] = rec.apply(verdict, axis=1)
# Core streams (the ones the calculator models): royalty, PPT, CIT, NDDC
core = ["Royalty", "Petroleum profit tax", "Company income tax", "NDDC levy"]
co = fiscal.pivot_table(index="year", columns="category", values="revenues_USD", aggfunc="sum").reindex(columns=core).fillna(0) / 1e6
go = gg[gg.group == "fiscal"].pivot_table(index="year", columns="category", values="revenues_USD", aggfunc="sum").reindex(columns=core).fillna(0) / 1e6
rec_core = pd.concat({"Company ($m)": co, "Government ($m)": go}, axis=1).dropna(how="all").fillna(0)
rec_core[("Core total", "Company ($m)")] = co.sum(axis=1)
rec_core[("Core total", "Government ($m)")] = go.sum(axis=1).reindex(rec_core.index).fillna(0)
rec_core[("Core total", "Company / government")] = (rec_core[("Core total", "Company ($m)")] / rec_core[("Core total", "Government ($m)")]).where(rec_core[("Core total", "Government ($m)")] > 0)
usable_years = rec_core.index[(rec_core[("Core total", "Company / government")] >= 0.9) & (rec_core[("Core total", "Company / government")] <= 1.1)].tolist()

# Project-level table (company fiscal payments tagged to a lease or contract)
pj = fiscal[fiscal.project_name.notna()].pivot_table(index=["year", "entity_name", "project_name", "project_type"], columns="category",
        values="revenues_USD", aggfunc="sum").reindex(columns=cats).fillna(0) / 1e6
pj["Total ($m)"] = pj.sum(axis=1)
pj = pj.reset_index()
pj["Royalty share of total"] = (pj["Royalty"] / pj["Total ($m)"]).where(pj["Total ($m)"] > 0)

# Shortlist for validation: projects with both royalty and an income tax (PPT or CIT) in a reconciling year
sl = pj[(pj.Royalty > 0) & ((pj["Petroleum profit tax"] > 0) | (pj["Company income tax"] > 0))].copy()
sl = sl[sl.year.isin(usable_years)].sort_values(["year", "Total ($m)"], ascending=[False, False])

# Stream mapping sheet
mapping = og.groupby(["revenue_stream", "category", "group"]).agg(rows=("revenues_USD", "size"), usd_m=("revenues_USD", lambda x: round(x.sum() / 1e6, 1))).reset_index().sort_values(["category", "usd_m"], ascending=[True, False])

# Company x year matrix for reconciling years
cy = fiscal[fiscal.year.isin(usable_years)].pivot_table(index=["year", "entity_name"], columns="category", values="revenues_USD", aggfunc="sum").reindex(columns=cats).fillna(0) / 1e6
cy["Total ($m)"] = cy.sum(axis=1)
cy = cy.reset_index().sort_values(["year", "Total ($m)"], ascending=[False, False])

notes = pd.DataFrame({"Item": [
    "Source", "Scope", "Exact duplicate rows removed", "State sales and in-kind rows", "Negative values", "Currency",
    "Years usable", "Years not usable", "Regime", "Entity names", "Project tags", "How to cite"],
 "Note": [
    "Company file: companies_revenue_streams-NG.csv (10,743 rows). Government file: government_revenue_streams-NG.csv (719 rows). Confirm the publisher and release you downloaded them from and cite that.",
    f"Rows where the company sector or commodity mentions oil or gas: {n_before:,} rows, {og.entity_name.nunique()} companies, {int(og.year.min())} to {int(og.year.max())}.",
    f"{n_exact_dups}",
    f"{(clean.group != 'Company fiscal payment').sum()} rows (sales of federation crude, profit oil, feedstock, PSC in-kind deductions). They are kept in the clean table but excluded from fiscal totals, because they are the state's own crude flows, not a company's tax or royalty liability.",
    f"{int(clean.flag_negative.sum())} rows, all PSC in-kind deductions.",
    f"revenues_USD is used as given. {len(ngn)} rows were reported in naira; implied naira per dollar is in the 'NGN check' sheet so you can spot odd conversions.",
    f"Years where company-reported royalty + PPT + CIT + NDDC is within 10% of the government-side total: {usable_years}. See the Reconciliation core sheet.",
    "All other years, because the company-side coverage is partial or the government side has no oil and gas rows. Do not use them for totals.",
    "Payments up to 2021 sit under the Petroleum Profits Tax regime. The PIA's hydrocarbon tax is not visible in this data. Royalty, rent, NDDC and bonuses are comparable in kind, but pre-PIA rates differ.",
    "Some groups appear under several names (for example Shell and Total entities). Check the entity_id column before summing a parent group.",
    "Only rows with a project_name can be tied to a lease or contract. PSC rows are production sharing contracts and follow different rules from the leases the calculator models.",
    "Cite the original publisher of the data, the release or download date, and this cleaning script (scripts/clean_payments.py)."]})

ngn_rate = rate.reset_index().rename(columns={"median": "median NGN/USD", "min": "min", "max": "max", "count": "rows"})
with pd.ExcelWriter(f"{OUT}/Nigeria_OG_payments_clean.xlsx", engine="openpyxl") as w:
    notes.to_excel(w, sheet_name="README", index=False)
    year_cat.round(1).reset_index().to_excel(w, sheet_name="By year", index=False)
    rec.round(2).reset_index().to_excel(w, sheet_name="Reconciliation", index=False)
    rc = rec_core.copy(); rc.columns = [f"{a} | {b}" for a, b in rc.columns]
    rc.round(2).reset_index().to_excel(w, sheet_name="Reconciliation core", index=False)
    cy.round(2).to_excel(w, sheet_name="Company by year", index=False)
    pj.round(3).to_excel(w, sheet_name="Project level", index=False)
    sl.round(3).to_excel(w, sheet_name="Validation shortlist", index=False)
    mapping.to_excel(w, sheet_name="Stream mapping", index=False)
    ngn_rate.to_excel(w, sheet_name="NGN check", index=False)
    clean.to_excel(w, sheet_name="Clean rows", index=False)

print("clean rows", len(clean), "| fiscal", len(fiscal))
print(rec.round(2).to_string())
print("usable years", usable_years)
print(rec_core.round(2).tail(8).to_string())
print("shortlist rows", len(sl)); print(sl.head(15)[["year", "entity_name", "project_name", "project_type", "Royalty", "Petroleum profit tax", "Company income tax", "Total ($m)"]].round(1).to_string())
print(rate.to_string())
