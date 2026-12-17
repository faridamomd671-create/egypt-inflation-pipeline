-- Questions asked of the cleaned data.
-- Loaded and executed by notebooks/02_sql_analysis.ipynb, which splits this
-- file on the "-- name:" markers. Views available: egypt(year, cpi_index,
-- inflation_pct) and world_inflation(country, code, year, inflation_pct).

-- name: egypt_series
-- The full Egyptian series, with the year-on-year change recomputed from the
-- CPI index as an integrity check against the published rate.
SELECT
    year,
    ROUND(cpi_index, 2)  AS cpi_index,
    ROUND(inflation_pct, 2) AS inflation_pct,
    ROUND(100 * (cpi_index / LAG(cpi_index) OVER (ORDER BY year) - 1), 2) AS yoy_from_index
FROM egypt
ORDER BY year;

-- name: top_inflation_years
SELECT
    year,
    ROUND(inflation_pct, 2) AS inflation_pct
FROM egypt
ORDER BY inflation_pct DESC
LIMIT 10;

-- name: decade_summary
-- One row per decade: average, spread, and how many years were above 10%.
SELECT
    (year / 10) * 10                            AS decade,
    COUNT(*)                                    AS years,
    ROUND(AVG(inflation_pct), 2)                AS avg_inflation,
    ROUND(MIN(inflation_pct), 2)                AS min_inflation,
    ROUND(MAX(inflation_pct), 2)                AS max_inflation,
    SUM(CASE WHEN inflation_pct > 10 THEN 1 ELSE 0 END) AS years_above_10
FROM egypt
GROUP BY decade
ORDER BY decade;

-- name: peer_comparison
-- Egypt next to the median of ten peer economies and the median of the world.
-- Medians rather than means: one hyperinflation would move a mean by tens of points.
WITH peer_codes(code) AS (
    VALUES ('TUN'), ('MAR'), ('JOR'), ('SAU'), ('ARE'),
           ('DZA'), ('ISR'), ('KWT'), ('QAT'), ('LBY')
)
SELECT
    w.year,
    ROUND(MAX(CASE WHEN w.code = 'EGY' THEN w.inflation_pct END), 2) AS egypt,
    ROUND(MEDIAN(CASE WHEN p.code IS NOT NULL THEN w.inflation_pct END), 2) AS peer_median,
    ROUND(MEDIAN(w.inflation_pct), 2)                                     AS world_median,
    COUNT(*)                                                              AS countries_reporting
FROM world_inflation w
LEFT JOIN peer_codes p ON p.code = w.code
GROUP BY w.year
ORDER BY w.year;

-- name: egypt_global_rank
-- Where Egypt sits among all reporting countries each year.
SELECT
    year,
    ROUND(inflation_pct, 2) AS inflation_pct,
    rank,
    countries,
    ROUND(100.0 * rank / countries, 1) AS top_pct
FROM (
    SELECT
        year,
        code,
        inflation_pct,
        RANK() OVER (PARTITION BY year ORDER BY inflation_pct DESC) AS rank,
        COUNT(*) OVER (PARTITION BY year)                           AS countries
    FROM world_inflation
)
WHERE code = 'EGY' AND year >= 1990
ORDER BY year;

-- name: price_level_change
-- How much the price level multiplied, with 2015 as the base year.
SELECT
    year,
    ROUND(cpi_index, 1)                                        AS cpi_index,
    ROUND(cpi_index / FIRST_VALUE(cpi_index) OVER (ORDER BY year), 2) AS multiple_of_2015
FROM egypt
WHERE year >= 2015
ORDER BY year;

-- name: rolling_average
-- Three-year rolling average: one bad year is noise, three is a regime.
SELECT
    year,
    ROUND(inflation_pct, 2) AS inflation_pct,
    ROUND(AVG(inflation_pct) OVER (ORDER BY year ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS rolling_3yr
FROM egypt
WHERE year >= 2000
ORDER BY year;
