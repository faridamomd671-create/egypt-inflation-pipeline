/* Reads data/macro.json (written by notebooks/01_data_collection.ipynb) and draws
   the three charts. Chart.js comes from the CDN in index.html. Default colours,
   so there is nothing to configure here. */

const options = {
  responsive: true,
  interaction: { mode: "index", intersect: false },
  plugins: { legend: { labels: { boxWidth: 12 } } },
  scales: {
    x: { grid: { display: false }, ticks: { maxTicksLimit: 12 } },
    y: { grid: { color: "#e6e6e6" } },
  },
};

function line(label, data, extra = {}) {
  return { label, data, borderWidth: 2, pointRadius: 0, tension: 0.2, ...extra };
}

async function main() {
  const response = await fetch("data/macro.json");
  const { series, meta } = await response.json();

  new Chart(document.getElementById("chart-inflation"), {
    type: "line",
    data: {
      labels: series.year,
      datasets: [
        line("Egypt, annual %", series.egypt_inflation),
        // a flat line at 10%, the rate the caption mentions
        line("10% a year", series.year.map(() => 10), { borderDash: [5, 4], borderWidth: 1 }),
      ],
    },
    options,
  });

  new Chart(document.getElementById("chart-compare"), {
    type: "line",
    data: {
      labels: series.year,
      datasets: [
        line("Egypt", series.egypt_inflation),
        line("median of " + meta.peer_group.length + " peers", series.peer_median),
        line("world median", series.world_median, { borderDash: [5, 4] }),
      ],
    },
    options,
  });

  new Chart(document.getElementById("chart-cpi"), {
    type: "line",
    data: {
      labels: series.year,
      datasets: [line("CPI, 2010 = 100", series.egypt_cpi)],
    },
    options: {
      ...options,
      scales: { ...options.scales, y: { ...options.scales.y, type: "logarithmic" } },
    },
  });
}

main().catch((error) => {
  document.body.insertAdjacentHTML("beforeend", "<p>Could not load data/macro.json: " + error.message + "</p>");
});
