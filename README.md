# Egypt: an end-to-end inflation pipeline

**Question.** How has consumer price inflation in Egypt moved since 1960, how does
Egypt compare with nearby economies and with the rest of the world, and what does
the latest reading actually tell us?

**Answer in one line:** inflation peaked at 33.9% in 2023, the highest year in the
65-year series, and the price level multiplied 4.5 times between 2015 and 2025.

## Data

| | |
|---|---|
| Source | World Bank, *World Development Indicators* |
| Series | `FP.CPI.TOTL` (consumer price index, 2010 = 100), `FP.CPI.TOTL.ZG` (inflation, annual %) |
| Retrieved from | [Our World in Data](https://ourworldindata.org/) mirror of WDI, which serves the same series as plain CSV |
| Coverage | Egypt 1960-2025; 192 countries for the comparison, 1990-2025 |
| Snapshot | 17 December 2026 |

The raw files are committed under `data/raw/` so the results can be reproduced
without a network connection. Re-running the first notebook downloads them again.

## What is here

```
notebooks/01_data_collection.ipynb   download, clean, validate, export
notebooks/02_sql_analysis.ipynb      run sql/queries.sql, print tables, draw charts
sql/queries.sql                      every question the project asks, as named SQL
dashboard/index.html                 static page: three charts, no server needed
data/                                clean CSVs + the raw snapshot
outputs/                             the four charts used below
```

## How to run it

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

jupyter lab            # run 01, then 02, top to bottom
python -m http.server  # then open http://localhost:8000/dashboard/
```

Notebook 01 needs internet once, to download the two CSVs. Everything after that
works offline, because the snapshot is in the repo.

## Method, briefly

1. **Collect.** Two WDI series, downloaded with a retry wrapper, saved untouched.
2. **Clean.** Keep rows with a real ISO-3 country code (this drops OWID's
   aggregates such as "World" and "Low-income countries"); join the CPI index and
   the inflation rate on the year.
3. **Validate.** Recompute the year-on-year change from the CPI index and compare
   it with the published inflation rate. The largest difference across 65 years is
   **0.0000 percentage points**, so the two files describe the same price level
   and no year is misaligned.
4. **Analyse in SQL** with DuckDB: window functions (`LAG`, `RANK`, rolling
   frames), a CTE for the peer group, and `MEDIAN` for the cross-country
   comparison.
5. **Visualise** in matplotlib (committed PNGs) and in a small static Chart.js page.

## Three findings

**1. 2023 is the highest year in the series.** Inflation reached **33.9%** in 2023,
above the 2017 peak of **29.5%** and the 1980s maximum of **23.9%**. It eased to
28.3% in 2024 and **14.1%** in 2025, but the three-year average is still **25.4%**.
The cumulative effect is the part that is easy to miss: the price index went from
156.8 in 2015 to 711.6 in 2025, so prices multiplied **4.54 times** in ten years.

**2. Egypt's inflation is regional, not global.** In 2023 the world median was
**5.9%** and the median of ten peer economies **3.3%**, while Egypt sat at 33.9%,
the **9th highest of 175** reporting countries (worst 5.1%). Egypt has been in the
worst 10% of countries in five of the last eight years.

**3. The 1980s were the only comparable decade.** Average inflation by decade:
2.9% (1960s), 7.8% (1970s), **17.4% (1980s)**, 10.5% (1990s), 7.5% (2000s),
12.5% (2010s), 16.7% (2020s so far). Inflation exceeded 10% in **34 of 66 years**,
so high inflation is the historical norm for this economy rather than an
aberration.

## Limitations

- Annual, not monthly: a year like 2023 hides a very uneven path inside it, and
  the 2025 figure covers the year to date in the WDI release.
- The CPI is a national average basket; it says nothing about how the price path
  differs by governorate or income group.
- Rankings use every country that reported that year (164-189 of them), so the
  denominator changes slightly from year to year.
- No causal claim is made here. The series shows what happened, not why; exchange
  rate, subsidy and import shocks are all candidates that this dataset cannot
  separate.

## Charts

![Inflation 1960-2025](outputs/egypt_inflation_1960_2025.png)
![Egypt against peers and the world](outputs/egypt_vs_world_median.png)
![Price level, log scale](outputs/cpi_index_log.png)
![Global rank](outputs/egypt_global_rank.png)
