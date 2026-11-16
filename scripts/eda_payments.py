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

print("\nsaved to", OUT)
