/**
 * TunnelCalc — frontend logic
 *
 * Envía el formulario al backend (POST /api/calculate),
 * muestra los resultados en la sección 2 y dibuja la
 * gráfica Cobb-Douglas (Q vs Trabajadores) en la sección 3.
 */

const API_URL = '/api/calculate';

// ── Referencias al DOM ────────────────────────────────────────────────────────
const form        = document.getElementById('calcForm');
const btnCalc     = document.getElementById('btnCalc');
const btnText     = document.getElementById('btnText');
const btnLoader   = document.getElementById('btnLoader');
const formError   = document.getElementById('formError');

const resVolume   = document.getElementById('res-volume');
const resQ        = document.getElementById('res-q');
const resDays     = document.getElementById('res-days');
const resCost     = document.getElementById('res-cost');
const resA        = document.getElementById('res-a');
const resAlpha    = document.getElementById('res-alpha');
const resBeta     = document.getElementById('res-beta');
const paramsRow   = document.getElementById('paramsRow');

const chartHint   = document.getElementById('chartHint');
const chartMeta   = document.getElementById('chartMeta');

// Cards para animación
const cards = document.querySelectorAll('.result-card');

// ── Chart.js instance ─────────────────────────────────────────────────────────
let chart = null;

function buildChart(labels, data, workers, machinery) {
  const ctx = document.getElementById('cobbChart').getContext('2d');

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Q (m³/hora)',
        data,
        borderColor: '#e8933a',
        backgroundColor: 'rgba(232,147,58,0.10)',
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 5,
        fill: true,
        tension: 0.3
      }, {
        // Punto del valor actual ingresado
        label: `Punto actual (L=${workers})`,
        data: labels.map((l, i) => l === workers ? data[i] : null),
        borderColor: '#4caf82',
        backgroundColor: '#4caf82',
        pointRadius: labels.map(l => l === workers ? 7 : 0),
        pointHoverRadius: 8,
        showLine: false,
        type: 'scatter'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 600 },
      interaction: { mode: 'index', intersect: false },
      scales: {
        x: {
          title: { display: true, text: 'Número de Trabajadores (L)', color: '#7a8099' },
          ticks: { color: '#7a8099', maxTicksLimit: 10 },
          grid:  { color: '#2a2f3f' }
        },
        y: {
          title: { display: true, text: 'Tasa de Producción Q (m³/hora)', color: '#7a8099' },
          ticks: { color: '#7a8099' },
          grid:  { color: '#2a2f3f' }
        }
      },
      plugins: {
        legend: {
          labels: { color: '#d4dae8', boxWidth: 14, font: { size: 12 } }
        },
        tooltip: {
          callbacks: {
            title: items => `Trabajadores: ${items[0].label}`,
            label: item => ` Q = ${item.formattedValue} m³/hora`
          }
        }
      }
    }
  });
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function showError(msg) {
  formError.textContent = msg;
  formError.classList.remove('hidden');
}

function hideError() {
  formError.classList.add('hidden');
}

function setLoading(on) {
  btnCalc.disabled = on;
  btnText.classList.toggle('hidden', on);
  btnLoader.classList.toggle('hidden', !on);
}

function formatNumber(n, decimals = 2) {
  return n.toLocaleString('es-CO', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function animateCards(result) {
  // Rellena valores
  resVolume.textContent = formatNumber(result.tunnelVolume);
  resQ.textContent      = formatNumber(result.productionRate);
  resDays.textContent   = result.excavationDays.toLocaleString('es-CO');
  resCost.textContent   = formatNumber(result.laborCost);

  resA.textContent     = result.aFactor;
  resAlpha.textContent = result.alpha;
  resBeta.textContent  = result.beta;

  // Destaca las tarjetas
  cards.forEach(c => c.classList.add('has-value'));
  paramsRow.classList.remove('hidden');
}

// ── Submit ────────────────────────────────────────────────────────────────────

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideError();

  // Validación básica
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const payload = {
    r:            parseFloat(document.getElementById('r').value),
    h:            parseFloat(document.getElementById('h').value),
    tunnelL:      parseFloat(document.getElementById('tunnelL').value),
    terrainType:  document.getElementById('terrainType').value,
    workers:      parseInt(document.getElementById('workers').value, 10),
    machinery:    parseInt(document.getElementById('machinery').value, 10),
    method:       document.getElementById('method').value,
    workdayHours: parseFloat(document.getElementById('workdayHours').value),
    dailyWage:    parseFloat(document.getElementById('dailyWage').value)
  };

  // Validaciones de negocio
  if (payload.r <= 0 || payload.h < 0 || payload.tunnelL <= 0) {
    showError('Las dimensiones del túnel deben ser valores positivos.');
    return;
  }
  if (payload.workers < 1 || payload.machinery < 1) {
    showError('La cantidad de trabajadores y maquinaria debe ser al menos 1.');
    return;
  }
  if (payload.workdayHours <= 0 || payload.workdayHours > 24) {
    showError('La jornada laboral debe estar entre 1 y 24 horas/día.');
    return;
  }
  if (payload.dailyWage <= 0) {
    showError('El salario diario debe ser mayor a 0.');
    return;
  }

  setLoading(true);

  try {
    const response = await fetch(API_URL, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload)
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(errText || `Error del servidor (${response.status})`);
    }

    const result = await response.json();

    // Sección 2 — resultados
    animateCards(result);

    // Sección 3 — gráfica
    chartHint.classList.add('hidden');
    chartMeta.classList.remove('hidden');
    chartMeta.innerHTML =
      `<span>K (máquinas) fijo = <strong>${payload.machinery}</strong></span>` +
      `<span>A = <strong>${result.aFactor}</strong></span>` +
      `<span>α = <strong>${result.alpha}</strong></span>` +
      `<span>β = <strong>${result.beta}</strong></span>`;

    buildChart(result.chartWorkers, result.chartQ, payload.workers, payload.machinery);

  } catch (err) {
    showError(err.message);
  } finally {
    setLoading(false);
  }
});
