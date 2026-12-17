/* Reads data/macro.json (written by notebooks/01_data_collection.ipynb) and
   draws three charts. Chart.js is loaded from a CDN in index.html. */

const COLORS = {
  cyan: "#22d3ee",
  violet: "#8b5cf6",
  muted: "#8d99ae",
  gold: "#f0b429",
  grid: "#1a2130",
  text: "#8d99ae",
};

const baseOptions = {
  responsive: true,
  interaction: { mode: "index", intersect: false },
  plugins: {
    legend: { labels: { color: COLORS.text, boxWidth: 12 } },
    tooltip: { backgroundColor: "#0b0f18", borderColor: COLORS.grid, borderWidth: 1 },
  },
  scales: {
    x: { ticks: { color: COLORS.text, maxTicksLimit: 12 }, grid: { color: COLORS.grid } },
    y: { ticks: { color: COLORS.text }, grid: { color: COLORS.grid } },
  },
};

const line = (label, data, color, extra = {}) => ({
  label,
  data,
  borderColor: color,
  backgroundColor: color,
  borderWidth: 2,
  pointRadius: 0,
  tension: 0.25,
  ...extra,
});

function latestNonEmpty(series, value) {
  for (let i = series.year.length - 1; i >= 0; i -= 1) {
    if (series[value][i] !== null && series[value][i] !== undefined) return series[value][i];
  }
  return null;
}

function renderKpis(series) {
  const inflation = series.egypt_inflation;
  const peak = Math.max(...inflation);
  const peakYear = series.year[inflation.indexOf(peak)];
  const last = inflation[inflation.length - 1];
  const cpi = series.egypt_cpi;
  const growth = (cpi[cpi.length - 1] / cpi[cpi.length - 11]).toFixed(2);

  const cards = [
    { value: `${peak.toFixed(1)}%`, label: `highest year on record (${peakYear})` },
    { value: `${last.toFixed(1)}%`, label: `latest year (${series.year[series.year.length - 1]})` },
    { value: `${growth}x`, label: "price level, last 10 years" },
    { value: `${latestNonEmpty(series, "world_median").toFixed(1)}%`, label: "world median, latest year" },
  ];

  document.getElementById("kpis").innerHTML = cards
    .map((c) => `<div class="kpi"><div class="value">${c.value}</div><div class="label">${c.label}</div></div>`)
    .join("");
}

async function main() {
  const response = await fetch("data/macro.json");
  const { series, meta } = await response.json();

  renderKpis(series);

  new Chart(document.getElementById("chart-inflation"), {
    type: "line",
    data: {
      labels: series.year,
      datasets: [line("Egypt, annual %", series.egypt_inflation, COLORS.cyan, { fill: true, backgroundColor: "rgba(34,211,238,0.12)" })],
    },
    options: baseOptions,
  });

  new Chart(document.getElementById("chart-compare"), {
    type: "line",
    data: {
      labels: series.year,
      datasets: [
        line("Egypt", series.egypt_inflation, COLORS.cyan),
        line(`median of ${meta.peer_group.length} peers`, series.peer_median, COLORS.violet),
        line("world median", series.world_median, COLORS.muted, { borderDash: [5, 4] }),
      ],
    },
    options: baseOptions,
  });

  new Chart(document.getElementById("chart-cpi"), {
    type: "line",
    data: {
      labels: series.year,
      datasets: [line("CPI, 2010 = 100", series.egypt_cpi, COLORS.gold, { fill: true, backgroundColor: "rgba(240,180,41,0.10)" })],
    },
    options: { ...baseOptions, scales: { ...baseOptions.scales, y: { ...baseOptions.scales.y, type: "logarithmic" } } },
  });
}

main().catch((error) => {
  document.body.insertAdjacentHTML("beforeend", `<p style="color:#f0b429">Could not load data/macro.json: ${error.message}</p>`);
});
