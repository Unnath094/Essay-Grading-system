/* ============================================================
   CHART.JS VISUALIZATIONS
   ============================================================ */

let compChartInstance = null;
let consChartInstance = null;

function readThemeVar(name, fallback) {
  const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return val || fallback;
}

function showChartFallback(canvas, message) {
  const parent = canvas.parentElement;
  if (!parent) return;
  canvas.style.display = 'none';
  let fallback = parent.querySelector('.chart-fallback');
  if (!fallback) {
    fallback = document.createElement('div');
    fallback.className = 'chart-fallback';
    parent.appendChild(fallback);
  }
  fallback.textContent = message;
}

function clearChartFallback(canvas) {
  const parent = canvas.parentElement;
  if (!parent) return;
  canvas.style.display = '';
  const fallback = parent.querySelector('.chart-fallback');
  if (fallback) fallback.remove();
}

function configureChartDefaults() {
  Chart.defaults.color = '#a1a1aa';
  Chart.defaults.font.family = "'Outfit', sans-serif";
}

function renderComparisonChart(canvas, essays, getHumanTotal, llmScores) {
  if (!canvas) return;
  if (typeof Chart === 'undefined') {
    showChartFallback(canvas, 'Chart.js could not be loaded (check internet connection). Score table below is still available.');
    return;
  }

  clearChartFallback(canvas);
  configureChartDefaults();

  const labels = essays.map(e => e.title);
  const humanData = essays.map(e => getHumanTotal(e));
  const aiData = essays.map(e => (llmScores[e.id] ? llmScores[e.id].total : 0));

  const blueColor = readThemeVar('--blue', '#60a5fa');
  const greenColor = readThemeVar('--green', '#4ade80');

  if (compChartInstance) compChartInstance.destroy();
  compChartInstance = new Chart(canvas.getContext('2d'), {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Human',
          data: humanData,
          backgroundColor: blueColor,
          borderRadius: 5,
          barPercentage: 0.65,
          categoryPercentage: 0.78
        },
        {
          label: 'AI / LLM',
          data: aiData,
          backgroundColor: greenColor,
          borderRadius: 5,
          barPercentage: 0.65,
          categoryPercentage: 0.78
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(10, 10, 14, 0.92)',
          titleFont: { size: 14, family: 'Outfit' },
          bodyFont: { size: 13, family: 'Outfit' },
          padding: 12,
          cornerRadius: 8,
          callbacks: {
            label: ctx => `${ctx.dataset.label}: ${ctx.raw}/100`
          }
        }
      },
      scales: {
        y: {
          min: 0,
          max: 100,
          ticks: { stepSize: 20 },
          grid: { color: 'rgba(255, 255, 255, 0.06)' }
        },
        x: {
          grid: { display: false }
        }
      },
      animation: {
        duration: 950,
        easing: 'easeOutQuart'
      }
    }
  });
}

function renderConsistencyChart(canvas, results) {
  if (!canvas) return;
  if (typeof Chart === 'undefined') {
    showChartFallback(canvas, 'Chart.js could not be loaded (check internet connection). Summary metrics above are still available.');
    return;
  }

  clearChartFallback(canvas);
  configureChartDefaults();

  const dims = ['Thesis', 'Evidence', 'Organization', 'Language'];
  const keys = ['thesis', 'evidence', 'org', 'lang'];
  const colors = [
    readThemeVar('--blue', '#60a5fa'),
    readThemeVar('--green', '#4ade80'),
    readThemeVar('--amber', '#fbbf24')
  ];

  if (consChartInstance) consChartInstance.destroy();
  consChartInstance = new Chart(canvas.getContext('2d'), {
    type: 'radar',
    data: {
      labels: dims,
      datasets: results.map((r, i) => ({
        label: `Run ${i + 1}`,
        data: keys.map(k => r[k]),
        borderColor: colors[i % colors.length],
        backgroundColor: `${colors[i % colors.length]}2e`,
        pointBackgroundColor: colors[i % colors.length],
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: colors[i % colors.length],
        borderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6
      }))
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: { color: '#e4e4e7', boxWidth: 12, padding: 16 }
        },
        tooltip: {
          backgroundColor: 'rgba(10, 10, 14, 0.92)',
          titleFont: { family: 'Outfit', size: 14 },
          bodyFont: { family: 'Outfit', size: 13 },
          padding: 12,
          cornerRadius: 8
        }
      },
      scales: {
        r: {
          min: 0,
          max: 25,
          ticks: {
            stepSize: 5,
            color: '#a1a1aa',
            font: { size: 11 },
            backdropColor: 'transparent'
          },
          grid: { color: 'rgba(255, 255, 255, 0.1)' },
          angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
          pointLabels: {
            color: '#f8fafc',
            font: { size: 13, family: 'Outfit', weight: '500' }
          }
        }
      },
      animation: {
        duration: 950,
        easing: 'easeOutQuart'
      }
    }
  });
}
