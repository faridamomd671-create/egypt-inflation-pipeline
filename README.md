# Egypt inflation, 1960-2025

I built this to answer a question I kept coming back to: how bad has inflation in
Egypt actually been, and is it worse here than in the countries around us?

The data is the World Bank's World Development Indicators: the consumer price
index (`FP.CPI.TOTL`, 2010 = 100) and annual inflation (`FP.CPI.TOTL.ZG`). I
downloaded both from Our World in Data, which serves the same WDI series as plain
CSV files, so there is no API key and no rate limit to deal with.

## What is in here

- `notebooks/01_data_collection.ipynb` - downloads the two files, keeps only real
  countries, checks the two series against each other, and writes the clean CSVs.
- `notebooks/02_sql_analysis.ipynb` - loads them into DuckDB, runs
  `sql/queries.sql`, prints the tables and draws the four charts.
- `sql/queries.sql` - the questions, as SQL (window functions, a CTE for the peer
  group, medians).
- `dashboard/index.html` - a small Chart.js page that reads a JSON file written by
  the first notebook.
- `outputs/` - the four charts used below.

## How to run it

```
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
jupyter lab
```

Run notebook 01 and then notebook 02, top to bottom. Notebook 01 needs internet
once; after that everything runs from the snapshot in `data/raw/`.

## What I found

**2023 was the worst year in the series, at 33.9%.** That is above the 2017 peak
of 29.5% and above the 1980s maximum of 23.9%. It came down to 28.3% in 2024 and
14.1% in 2025, but the average of the last three years is still 25.4%.

**The price level is the part that surprised me.** The index goes from 156.8 in
2015 to 711.6 in 2025, so prices multiplied 4.54 times in ten years. One year's
inflation rate hides that completely.

**It looks regional rather than worldwide.** In 2023 the world median was 5.9% and
the median of ten neighbouring economies 3.3%, while Egypt was at 33.9%, the 9th
highest of 175 reporting countries. Egypt has been in the worst 10% of countries
in five of the last eight years.

**High inflation is the normal case here, not an accident.** Inflation was above
10% in 34 of the 66 years. The 1980s averaged 17.4% and the 2020s so far 16.7%.

![Annual inflation in Egypt, 1960-2025](outputs/egypt_inflation_1960_2025.png)
![Egypt, its neighbours and the world](outputs/egypt_vs_world_median.png)
![Consumer price index, log scale](outputs/cpi_index_log.png)
![Share of countries with higher inflation than Egypt](outputs/egypt_global_rank.png)

## What does not work well

- The data is annual. A year like 2023 hides a very uneven path inside it, and the
  2025 number covers the year to date in this release, not a finished year.
- I compare countries with medians, not means. A mean is useless here: one
  hyperinflation (Lebanon, 221% in 2023) moves it by several points.
- The peer group is my own choice of ten countries. A different ten would move the
  peer median.
- The rank uses every country that reported that year (164-189 of them), so the
  denominator changes slightly from year to year.
- The CPI is a national average basket. It says nothing about how prices moved in
  a particular governorate or for a particular income group.
- Nothing here is causal. The series shows what happened, not why.

## One check I ran

The CPI index and the published inflation rate are two series built from the same
index, so I recomputed the yearly change from the index and compared it with the
published rate. The largest difference across 65 years is 0.0000 percentage
points, which means the two files are aligned year by year and the join is right.
