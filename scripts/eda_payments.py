"""
EDA of the cleaned Nigeria oil and gas payments table.
Run from the project folder:  python3 -I scripts/eda_payments.py

Read it top to bottom. Each block answers ONE question, and the comment
above it says what the question is and which pandas idea it teaches.
Everything it prints is also saved to docs/eda/ so you can quote it.
"""
from pathlib import Path
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "eda"
OUT.mkdir(parents=True, exist_ok=True)

# ---------------------------------------------------------------- 1. LOAD
# read_csv turns the file into a DataFrame (a table with named columns).
df = pd.read_csv(ROOT / "data/clean/og_payments_clean.csv")
BN = 1e9  # we report dollars in billions

# ---------------------------------------------------------------- 2. SHAPE
# Q: how big is the table, what types, how many blanks?
# Ideas: .shape, .dtypes, .isna().sum()
print("rows, columns:", df.shape)
print("year range:", df.year.min(), "to", df.year.max())
print("\nblank cells per column:\n", df.isna().sum()[lambda s: s > 0])
print("\nnegative rows:", int(df.flag_negative.sum()))

# ---------------------------------------------------------------- 3. COVERAGE
# Q: which years do we actually have, and how many rows each?
# Ideas: value_counts, sort_index, set difference to find missing years.
rows_per_year = df.year.value_counts().sort_index()
missing = sorted(set(range(df.year.min(), df.year.max() + 1)) - set(rows_per_year.index))
print("\nyears with NO rows:", missing)

# ---------------------------------------------------------------- 4. TOTALS
# Q: how much money per year, split by who paid it?
# Ideas: groupby + sum + unstack (turn one level of the index into columns).
by_year_group = df.groupby(["year", "group"]).revenues_USD.sum().unstack(fill_value=0) / BN
company = by_year_group["Company fiscal payment"]
print("\ncompany payments by year, $bn:\n", company.round(2).to_string())

# ---------------------------------------------------------------- 5. WHAT TYPE
# Q: which payment types are biggest (company payments only)?
# Ideas: filter with a boolean mask, groupby, sort_values, share of total.
comp = df[df.group == "Company fiscal payment"]
by_cat = comp.groupby("category").revenues_USD.sum().sort_values(ascending=False) / BN
share = (by_cat / by_cat.sum() * 100).round(1)
print("\ncompany payments by category, $bn and share %:")
print(pd.DataFrame({"usd_bn": by_cat.round(2), "share_pct": share}).head(8).to_string())

# ---------------------------------------------------------------- 6. WHO PAID
# Q: how concentrated is 2018? Do a few companies pay most of it?
# Ideas: filter by year, groupby, cumulative sum (.cumsum) for concentration.
c18 = comp[comp.year == 2018].groupby("entity_name").revenues_USD.sum().sort_values(ascending=False)
top5_share = c18.head(5).sum() / c18.sum() * 100
print(f"\n2018: {len(c18)} paying entities, top 5 pay {top5_share:.1f}% of ${c18.sum()/BN:.2f}bn")
print((c18.head(5) / BN).round(3).to_string())

# ---------------------------------------------------------------- 7. NAME MESS
# Q: is one company hiding under several spellings?
# Ideas: str.contains with case=False, unique, str.strip.
mobil = df[df.entity_name.str.contains("mobil", case=False, na=False)].entity_name.unique()
print("\nMobil spellings:", len(mobil), [repr(x) for x in mobil])

# ---------------------------------------------------------------- 8. ROYALTY vs PPT
# Q: how does royalty compare with petroleum profit tax each year?
# Ideas: pivot_table, dividing two columns, handling a zero denominator.
pv = comp[comp.category.isin(["Royalty", "Petroleum profit tax"])].pivot_table(
    index="year", columns="category", values="revenues_USD", aggfunc="sum", fill_value=0) / BN
pv["royalty_to_ppt"] = (pv["Royalty"] / pv["Petroleum profit tax"]).where(pv["Petroleum profit tax"] > 0)
print("\nroyalty vs PPT, $bn:\n", pv.round(2).to_string())

# ---------------------------------------------------------------- 9. DUPLICATES / OUTLIERS
# Q: any exact duplicate rows? any single row that dominates a year?
# Ideas: .duplicated(), nlargest.
print("\nexact duplicate rows:", int(df.duplicated().sum()))
print("\nfive largest single rows:\n",
      df.nlargest(5, "revenues_USD")[["year", "entity_name", "category", "revenues_USD"]].to_string())

# ---------------------------------------------------------------- SAVE TABLES
by_year_group.round(3).to_csv(OUT / "payments_by_year_group_usd_bn.csv")
pv.round(3).to_csv(OUT / "royalty_vs_ppt_by_year.csv")
by_cat.round(3).to_csv(OUT / "company_payments_by_category.csv")

# ---------------------------------------------------------------- CHARTS
INK, MUTE, BLUE, ORANGE = "#1d2733", "#6b7785", "#2b6cb0", "#c05621"
plt.rcParams.update({"font.size": 11, "axes.spines.top": False, "axes.spines.right": False,
                     "axes.edgecolor": MUTE, "axes.labelcolor": INK, "xtick.color": MUTE,
                     "ytick.color": MUTE, "text.color": INK})

# Chart 1: company payments per year, anomalies marked
fig, ax = plt.subplots(figsize=(9, 4.6), dpi=160)
yrs = list(range(company.index.min(), company.index.max() + 1))
vals = company.reindex(yrs)  # reindex puts a gap where a year is missing
ax.plot(vals.index, vals.values, color=BLUE, lw=2, marker="o", ms=4)
ax.set_ylabel("US$ billion")
ax.set_title("Company payments to government by year", loc="left", fontsize=13)
if 2019 in vals.index:
    ax.annotate("2019: naira conversion\nbroke the totals", (2019, vals[2019]),
                (2012.3, vals.max() * 0.2), arrowprops=dict(arrowstyle="->", color=MUTE), color=MUTE)
ax.annotate("no 2020 data", (2020, 0), (2019.6, vals.max() * 0.62), color=MUTE, fontsize=10,
            arrowprops=dict(arrowstyle="-", color=MUTE, ls=":"))
ax.axvline(2020, color=MUTE, lw=0.8, ls=":")
ax.set_xlim(yrs[0] - 0.5, yrs[-1] + 1.5)
fig.tight_layout(); fig.savefig(OUT / "01_payments_by_year.png"); plt.close(fig)

# Chart 2: 2018 top payers
fig, ax = plt.subplots(figsize=(9, 4.6), dpi=160)
top = (c18.head(8) / BN)[::-1]
ax.barh(top.index.str.strip(), top.values, color=BLUE, height=0.6)
for y, v in enumerate(top.values):
    ax.text(v + top.max() * 0.01, y, f"${v:.2f}bn", va="center", fontsize=10)
ax.set_xlim(0, top.max() * 1.15)
ax.set_xlabel("US$ billion, 2018")
ax.set_title(f"2018: top 5 payers made up {top5_share:.0f}% of company payments", loc="left", fontsize=13)
fig.tight_layout(); fig.savefig(OUT / "02_top_payers_2018.png"); plt.close(fig)

# Chart 3: royalty vs PPT per year (same axis). 2014 (PPT missing) and 2019
# (naira conversion) are blanked so the lines do not show false collapses.
pv3 = pv.reindex(range(1999, 2022)).drop(columns="royalty_to_ppt")
pv3.loc[2014, "Petroleum profit tax"] = float("nan")
pv3.loc[2019] = float("nan")
fig, ax = plt.subplots(figsize=(9, 4.6), dpi=160)
ax.plot(pv3.index, pv3["Petroleum profit tax"], color=BLUE, lw=2, marker="o", ms=3, label="Petroleum profit tax")
ax.plot(pv3.index, pv3["Royalty"], color=ORANGE, lw=2, marker="o", ms=3, label="Royalty")
ax.set_ylabel("US$ billion"); ax.legend(frameon=False, loc="upper left")
ax.set_title("Royalty and petroleum profit tax, 1999-2021", loc="left", fontsize=13)
ax.text(0.99, 0.02, "Gaps: 2014 (PPT missing), 2019 (naira conversion), 2020 (no data)",
        transform=ax.transAxes, ha="right", fontsize=9, color=MUTE)
fig.tight_layout(); fig.savefig(OUT / "03_royalty_vs_ppt.png"); plt.close(fig)

# ---------------------------------------------------------------- 10. COMPOSITION OVER TIME
# Q: has the mix of categories changed across the three usable comparison years,
# or is the aggregate 1999-2021 split (block 5) hiding a shift?
# Ideas: pivot_table with normalize-by-column (share within each year).
USABLE_YEARS = [2017, 2018, 2021]
comp_usable = comp[comp.year.isin(USABLE_YEARS)]
mix = comp_usable.pivot_table(index="category", columns="year", values="revenues_USD",
                               aggfunc="sum", fill_value=0)
mix_share = (mix / mix.sum(axis=0) * 100).round(1)
top_mix = mix_share.loc[mix_share.sum(axis=1).sort_values(ascending=False).index].head(6)
print("\ncategory share of company payments, usable years only (%):\n", top_mix.to_string())

# ---------------------------------------------------------------- 11. CONCENTRATION ACROSS YEARS
# Q: was 2018's concentration (block 6) typical, or a one-off?
# Ideas: loop over years, groupby + cumsum share, collect into one small table.
conc_rows = []
for yr in USABLE_YEARS:
    cy = comp[comp.year == yr].groupby("entity_name").revenues_USD.sum().sort_values(ascending=False)
    conc_rows.append({"year": yr, "entities": len(cy), "top5_share_pct": round(cy.head(5).sum() / cy.sum() * 100, 1)})
concentration = pd.DataFrame(conc_rows).set_index("year")
print("\nconcentration by year (usable years):\n", concentration.to_string())

# ---------------------------------------------------------------- 12. YEAR-OVER-YEAR GROWTH
# Q: how much did company payments grow between ADJACENT usable years?
# 2018->2021 is not a valid YoY read (2019 is broken, 2020 is missing), so it is
# reported separately and flagged, never as if it were one year's change.
# Ideas: .pct_change on a Series, but only where the years are truly adjacent.
yoy_17_18 = (company[2018] / company[2017] - 1) * 100
level_18_21 = (company[2021] / company[2018] - 1) * 100
print(f"\nYoY 2017->2018 (adjacent, valid): {yoy_17_18:+.1f}%")
print(f"Level change 2018->2021 (NOT adjacent - skips broken 2019 and missing 2020, "
      f"not a YoY rate): {level_18_21:+.1f}% over 3 calendar years")

# ---------------------------------------------------------------- 13. CORRELATION
# Q: do royalty and petroleum profit tax move together across years, beyond
# what the simple ratio (block 8) shows?
# Ideas: .corr() on two aligned Series, after dropping the years we already
# know are broken (2014 PPT missing, 2019 naira conversion).
corr_years = pv.drop(index=[y for y in [2014, 2019] if y in pv.index])
royalty_ppt_corr = corr_years["Royalty"].corr(corr_years["Petroleum profit tax"])
print(f"\nRoyalty-PPT correlation across {len(corr_years)} clean years: r={royalty_ppt_corr:.2f}")

cat_years = comp[comp.category.isin(["Royalty", "Petroleum profit tax", "VAT", "NDDC levy"])].pivot_table(
    index="year", columns="category", values="revenues_USD", aggfunc="sum", fill_value=0)
cat_years = cat_years.drop(index=[y for y in [2014, 2019] if y in cat_years.index])
corr_matrix = cat_years.corr().round(2)
print("\ncorrelation matrix, four largest categories, clean years only:\n", corr_matrix.to_string())

# ---------------------------------------------------------------- 14. OUTLIER DETECTION
# Q: which year x category cells look like outliers, by a rule rather than by eye?
# Ideas: IQR fence per category (Q1 - 1.5*IQR, Q3 + 1.5*IQR), applied with groupby.
by_year_cat = comp.pivot_table(index="year", columns="category", values="revenues_USD", aggfunc="sum", fill_value=0)
outlier_rows = []
for cat in by_year_cat.columns:
    s = by_year_cat[cat]
    s_nonzero = s[s > 0]
    if len(s_nonzero) < 4:
        continue
    q1, q3 = s_nonzero.quantile(0.25), s_nonzero.quantile(0.75)
    iqr = q3 - q1
    lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr
    flagged = s_nonzero[(s_nonzero < lo) | (s_nonzero > hi)]
    for yr, v in flagged.items():
        outlier_rows.append({"year": int(yr), "category": cat, "usd_bn": round(v / BN, 3),
                              "direction": "low" if v < lo else "high"})
outliers = pd.DataFrame(outlier_rows).sort_values(["category", "year"])
print(f"\nIQR-flagged year x category outliers ({len(outliers)} found):\n", outliers.to_string(index=False))

# ---------------------------------------------------------------- 15. MISSING-DATA MATRIX
# Q: which categories have patchy coverage, not just which years are missing?
# Ideas: pivot_table presence (count > 0), mean across years = % coverage.
presence = comp.pivot_table(index="year", columns="category", values="revenues_USD",
                             aggfunc="sum", fill_value=0) > 0
coverage = (presence.mean(axis=0) * 100).round(1).sort_values(ascending=False)
print(f"\ncategory coverage across {presence.shape[0]} years with any rows (%):\n", coverage.to_string())

# ---------------------------------------------------------------- 16. REPORTED vs MODELLED MIX
# Q: does the historical (pre-PIA, PPT-only) tax mix look like what the
# calculator's PIA/NTA engine now produces for a real field?
# This is a REGIME-STRUCTURE comparison, not a validation: different years,
# different fields, different prices. Modelled figures are the engine's own
# Ogbele-2018 output (page/app/template.html preset p18), computed once with
# Node and pasted here, not recalculated by pandas.
modelled_take = 40807976.78
modelled_mix = pd.Series({
    "Royalty": 7139599.22, "Hydrocarbon tax": 16095679.44,
    "Company income tax": 17073528.12, "HCDT + NDDC": 546656.53 + 499170.0,
}) / modelled_take * 100
historical_mix = (by_cat / by_cat.sum() * 100).round(1)
print("\nmodelled mix, Ogbele 2018 @ $74/bbl under PIA/NTA (%):\n", modelled_mix.round(1).to_string())
print("\nhistorical mix, all years, old PPT-only regime (%):\n", historical_mix.head(5).to_string())
print(f"\nprofit-based tax share: historical PPT alone {historical_mix['Petroleum profit tax']:.1f}% "
      f"vs modelled HCT+CIT combined {modelled_mix['Hydrocarbon tax']+modelled_mix['Company income tax']:.1f}%")
print(f"royalty share: historical {historical_mix['Royalty']:.1f}% vs modelled {modelled_mix['Royalty']:.1f}%")

# ---------------------------------------------------------------- SAVE NEW TABLES
top_mix.to_csv(OUT / "category_mix_usable_years.csv")
concentration.to_csv(OUT / "concentration_by_year.csv")
corr_matrix.to_csv(OUT / "category_correlation.csv")
outliers.to_csv(OUT / "iqr_outliers.csv", index=False)
coverage.to_csv(OUT / "category_coverage_pct.csv")

print("\nsaved to", OUT)
