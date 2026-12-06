/**
 * TunnelCalc v4 — app.js
 * Sidebar layout + overlays para terreno y método.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ═══════════════════════════════════════════════════════════
//  DATOS
// ═══════════════════════════════════════════════════════════
const TERRAIN = {
  soft:     { label: 'Tierra blanda / Suelo', a: 12 },
  mixed:    { label: 'Terreno mixto',          a: 8.5 },
  softRock: { label: 'Roca suave / blanda',    a: 4 },
  hardRock: { label: 'Roca dura',              a: 2.5 }
};

const METHOD = {
  manual:     { label: 'Manual / Tradicional', alpha: 0.75, beta: 0.25 },
  semi:       { label: 'Semimecanizada',        alpha: 0.50, beta: 0.50 },
  mechanized: { label: 'Mecanizada',            alpha: 0.25, beta: 0.75 },
  automated:  { label: 'Automatizada (TBM)',    alpha: 0.10, beta: 0.90 }
};

// ═══════════════════════════════════════════════════════════
//  ESTADO
// ═══════════════════════════════════════════════════════════
const state = { terrainType: null, method: null };

// ═══════════════════════════════════════════════════════════
//  OVERLAYS — terreno
// ═══════════════════════════════════════════════════════════
document.getElementById('btnConfigTerrain').addEventListener('click', () => {
  syncTerrainCards();
  document.getElementById('overlayTerrain').classList.remove('hidden');
});

document.getElementById('btnTerrainBack').addEventListener('click', () => {
  document.getElementById('overlayTerrain').classList.add('hidden');
});

document.getElementById('btnTerrainApply').addEventListener('click', () => {
  document.getElementById('overlayTerrain').classList.add('hidden');
  syncSummaryCards();
});

document.querySelectorAll('#terrainGrid .sel-card').forEach(card => {
  card.addEventListener('click', () => {
    state.terrainType = card.dataset.terrain;
    syncTerrainCards();
  });
});

function syncTerrainCards() {
  document.querySelectorAll('#terrainGrid .sel-card').forEach(card => {
    const on = card.dataset.terrain === state.terrainType;
    card.classList.toggle('selected', on);
    card.querySelector('.sel-check').classList.toggle('hidden', !on);
  });
  const btn  = document.getElementById('btnTerrainApply');
  const pill = document.getElementById('terrainPill');
  if (state.terrainType) {
    btn.disabled = false;
    const t = TERRAIN[state.terrainType];
    pill.textContent = `${t.label} · A = ${t.a}`;
    pill.classList.remove('hidden');
  } else {
    btn.disabled = true;
    pill.classList.add('hidden');
  }
}

// ═══════════════════════════════════════════════════════════
//  OVERLAYS — método
// ═══════════════════════════════════════════════════════════
document.getElementById('btnConfigMethod').addEventListener('click', () => {
  syncMethodCards();
  document.getElementById('overlayMethod').classList.remove('hidden');
});

document.getElementById('btnMethodBack').addEventListener('click', () => {
  document.getElementById('overlayMethod').classList.add('hidden');
});

document.getElementById('btnMethodApply').addEventListener('click', () => {
  document.getElementById('overlayMethod').classList.add('hidden');
  syncSummaryCards();
});

document.querySelectorAll('#methodGrid .sel-card').forEach(card => {
  card.addEventListener('click', () => {
    state.method = card.dataset.method;
    syncMethodCards();
  });
});

function syncMethodCards() {
  document.querySelectorAll('#methodGrid .sel-card').forEach(card => {
    const on = card.dataset.method === state.method;
    card.classList.toggle('selected', on);
    card.querySelector('.sel-check').classList.toggle('hidden', !on);
  });
  const btn  = document.getElementById('btnMethodApply');
  const pill = document.getElementById('methodPill');
  if (state.method) {
    btn.disabled = false;
    const m = METHOD[state.method];
    pill.textContent = `${m.label} · α = ${m.alpha} | β = ${m.beta}`;
    pill.classList.remove('hidden');
  } else {
    btn.disabled = true;
    pill.classList.add('hidden');
  }
}

// ═══════════════════════════════════════════════════════════
//  TARJETAS RESUMEN en sidebar
// ═══════════════════════════════════════════════════════════
function syncSummaryCards() {
  const tEl = document.getElementById('summaryTerrain');
  const mEl = document.getElementById('summaryMethod');

  tEl.textContent = state.terrainType
    ? `${TERRAIN[state.terrainType].label} · A = ${TERRAIN[state.terrainType].a}`
    : 'No configurado';

  mEl.textContent = state.method
    ? `${METHOD[state.method].label} · α = ${METHOD[state.method].alpha}, β = ${METHOD[state.method].beta}`
    : 'No configurado';
}

// ═══════════════════════════════════════════════════════════
//  HELPERS UI
// ═══════════════════════════════════════════════════════════
const formError   = document.getElementById('formError');
const progressWrap = document.getElementById('progressWrap');
const progressBar  = document.getElementById('progressBar');
const btnCalc     = document.getElementById('btnCalc');
const btnText     = document.getElementById('btnText');
const btnLoader   = document.getElementById('btnLoader');

function showError(msg) { formError.textContent = msg; formError.classList.remove('hidden'); }
function hideError()    { formError.classList.add('hidden'); }

function setLoading(on) {
  btnCalc.disabled = on;
  btnText.classList.toggle('hidden', on);
  btnLoader.classList.toggle('hidden', !on);
  if (on) {
    progressWrap.classList.remove('hidden');
    let w = 0;
    const id = setInterval(() => {
      w = Math.min(w + 4, 85);
      progressBar.style.width = w + '%';
      if (w >= 85) clearInterval(id);
    }, 60);
  } else {
    progressWrap.classList.add('hidden');
    progressBar.style.width = '0%';
  }
}

function fmt(n, d = 2) {
  return n.toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d });
}

// ═══════════════════════════════════════════════════════════
//  RESULTADOS
// ═══════════════════════════════════════════════════════════
function displayResults(result) {
  const map = {
    'res-volume': fmt(result.tunnelVolume),
    'res-q':      fmt(result.productionRate),
    'res-days':   result.excavationDays.toLocaleString('es-CO'),
    'res-cost':   fmt(result.laborCost)
  };
  for (const [id, val] of Object.entries(map)) {
    const el = document.getElementById(id);
    el.textContent = val;
    el.classList.remove('empty');
  }
  document.getElementById('res-a').textContent     = result.afactor;
  document.getElementById('res-alpha').textContent = result.alpha;
  document.getElementById('res-beta').textContent  = result.beta;
  document.getElementById('paramsRow').classList.remove('hidden');

  const meta = document.getElementById('chartMeta');
  meta.innerHTML =
    `K = <strong>${document.getElementById('machinery').value}</strong>` +
    `&nbsp;&nbsp;A = <strong>${result.afactor}</strong>` +
    `&nbsp;&nbsp;α = <strong>${result.alpha}</strong>` +
    `&nbsp;&nbsp;β = <strong>${result.beta}</strong>`;
  meta.classList.remove('hidden');
}

function clearResults() {
  ['res-volume','res-q','res-days','res-cost'].forEach(id => {
    const el = document.getElementById(id);
    el.textContent = '—';
    el.classList.add('empty');
  });
  document.getElementById('paramsRow').classList.add('hidden');
  document.getElementById('chartMeta').classList.add('hidden');
}

// ═══════════════════════════════════════════════════════════
//  FORMULARIO
// ═══════════════════════════════════════════════════════════
document.getElementById('calcForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  hideError();

  const r            = parseFloat(document.getElementById('r').value);
  const h            = parseFloat(document.getElementById('h').value);
  const tunnelL      = parseFloat(document.getElementById('tunnelL').value);
  const workers      = parseInt(document.getElementById('workers').value, 10);
  const machinery    = parseInt(document.getElementById('machinery').value, 10);
  const workdayHours = parseFloat(document.getElementById('workdayHours').value);
  const dailyWage    = parseFloat(document.getElementById('dailyWage').value);

  if (!state.terrainType)                      { showError('Configura el tipo de terreno antes de calcular.'); return; }
  if (!state.method)                           { showError('Configura el método de excavación antes de calcular.'); return; }
  if (!(r > 0))                                { showError('El radio r debe ser mayor a 0.'); return; }
  if (!(h >= 0))                               { showError('La altura h debe ser 0 o mayor.'); return; }
  if (!(tunnelL > 0))                          { showError('La longitud L debe ser mayor a 0.'); return; }
  if (!(workers >= 1))                         { showError('Trabajadores debe ser al menos 1.'); return; }
  if (!(machinery >= 1))                       { showError('Maquinaria debe ser al menos 1.'); return; }
  if (!(workdayHours > 0 && workdayHours <= 24)) { showError('Jornada debe estar entre 1 y 24 h/día.'); return; }
  if (!(dailyWage > 0))                        { showError('El salario diario debe ser mayor a 0.'); return; }

  setLoading(true);
  try {
    const res = await fetch('/api/calculate', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        r, h, tunnelL,
        terrainType: state.terrainType,
        workers, machinery,
        method: state.method,
        workdayHours, dailyWage
      })
    });
    if (!res.ok) throw new Error((await res.text()) || `Error ${res.status}`);

    const result = await res.json();
    displayResults(result);
    showTunnel(r, h, tunnelL);

  } catch (err) {
    showError(err.message);
  } finally {
    progressBar.style.width = '100%';
    setTimeout(() => setLoading(false), 300);
  }
});

// ═══════════════════════════════════════════════════════════
//  THREE.JS
// ═══════════════════════════════════════════════════════════
let scene, camera, renderer, controls;
let tunnelMesh = null;
let gridHelper = null;

function isDarkTheme() {
  return document.documentElement.getAttribute('data-theme') === 'dark';
}

function createGridHelper() {
  const dark = isDarkTheme();
  return new THREE.GridHelper(600, 40, dark ? 0x334155 : 0xd1d5db, dark ? 0x1e293b : 0xe5e7eb);
}

function syncThreeTheme() {
  if (!scene) return;
  scene.background = new THREE.Color(isDarkTheme() ? '#0f172a' : '#f8fafc');
  if (gridHelper) {
    scene.remove(gridHelper);
    gridHelper.geometry.dispose();
    gridHelper.material.dispose();
    gridHelper = createGridHelper();
    scene.add(gridHelper);
  }
}

function initThree() {
  const area   = document.getElementById('canvasArea');
  const canvas = document.getElementById('tunnelCanvas');

  scene = new THREE.Scene();
  scene.background = new THREE.Color(isDarkTheme() ? '#0f172a' : '#f8fafc');

  camera = new THREE.PerspectiveCamera(45, area.clientWidth / area.clientHeight, 0.1, 10000);

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(area.clientWidth, area.clientHeight);

  scene.add(new THREE.AmbientLight(0xffffff, 0.6));
  const dir = new THREE.DirectionalLight(0xffffff, 1.0);
  dir.position.set(-10, 20, 15);
  scene.add(dir);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance   = 2;
  controls.maxDistance   = 2000;

  new ResizeObserver(() => {
    const w = area.clientWidth, h = area.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }).observe(area);

  (function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
    if (tunnelMesh) updateAnnotations();
  })();
}

function showTunnel(r, h, L) {
  if (!gridHelper) {
    gridHelper = createGridHelper();
    scene.add(gridHelper);
  }
  if (tunnelMesh) {
    scene.remove(tunnelMesh);
    tunnelMesh.geometry.dispose();
    tunnelMesh = null;
  }

  const shape = new THREE.Shape();
  shape.moveTo(-r, 0);
  shape.lineTo(-r, h);
  shape.absarc(0, h, r, Math.PI, 0, true);
  shape.lineTo(r, 0);
  shape.lineTo(-r, 0);

  const geo = new THREE.ExtrudeGeometry(shape, { depth: L, bevelEnabled: false });
  geo.translate(0, 0, -L / 2);

  tunnelMesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    color: 0x6b7280, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.15
  }));
  scene.add(tunnelMesh);

  const maxDim = Math.max(r * 2, h + r, L);
  camera.position.set(maxDim * 0.6, (h + r) * 0.9, maxDim * 1.1);
  controls.target.set(0, (h + r) / 2, 0);
  camera.lookAt(controls.target);
  controls.update();

  document.getElementById('canvasPlaceholder').classList.add('hidden');
  document.getElementById('canvasControls').classList.remove('hidden');
  ['ann-L','ann-r','ann-h'].forEach(id => document.getElementById(id).classList.remove('hidden'));
  document.getElementById('ann-L-val').textContent = L;
  document.getElementById('ann-r-val').textContent = r;
  document.getElementById('ann-h-val').textContent = h;
}

function updateAnnotations() {
  const area = document.getElementById('canvasArea');
  const W = area.clientWidth, H = area.clientHeight;
  const r = parseFloat(document.getElementById('r').value) || 5;
  const h = parseFloat(document.getElementById('h').value) || 4;
  const L = parseFloat(document.getElementById('tunnelL').value) || 200;

  function toCSS(v3) {
    const v = v3.clone().project(camera);
    return { x: (v.x * .5 + .5) * W, y: (-v.y * .5 + .5) * H };
  }
  placeAnn('ann-L', toCSS(new THREE.Vector3(r * .3, (h + r) * .6,  L * .35)));
  placeAnn('ann-r', toCSS(new THREE.Vector3(r * .1, h + r + .5,   -L / 2)));
  placeAnn('ann-h', toCSS(new THREE.Vector3(r + .3, h * .5,        -L / 2)));
}

function placeAnn(id, pos) {
  const el = document.getElementById(id);
  el.style.left = pos.x + 'px';
  el.style.top  = pos.y + 'px';
}

document.getElementById('ctrl-rotL').addEventListener('click',   () => { controls.azimuthAngle -= Math.PI / 8; controls.update(); });
document.getElementById('ctrl-rotR').addEventListener('click',   () => { controls.azimuthAngle += Math.PI / 8; controls.update(); });
document.getElementById('ctrl-zoomIn').addEventListener('click', () => { camera.position.multiplyScalar(0.8);  controls.update(); });
document.getElementById('ctrl-zoomOut').addEventListener('click',() => { camera.position.multiplyScalar(1.25); controls.update(); });
document.getElementById('ctrl-reset').addEventListener('click',  () => {
  const r = parseFloat(document.getElementById('r').value) || 5;
  const h = parseFloat(document.getElementById('h').value) || 4;
  const L = parseFloat(document.getElementById('tunnelL').value) || 200;
  const maxDim = Math.max(r * 2, h + r, L);
  camera.position.set(maxDim * 0.6, (h + r) * 0.9, maxDim * 1.1);
  controls.target.set(0, (h + r) / 2, 0);
  controls.update();
});

// ═══════════════════════════════════════════════════════════
//  OPCIONES (Tema claro/oscuro + Acerca del proyecto)
// ═══════════════════════════════════════════════════════════
const THEME_KEY = 'tunnelcalc-theme';
const btnOptions     = document.getElementById('btnOptions');
const optionsMenu    = document.getElementById('optionsMenu');
const btnToggleTheme = document.getElementById('btnToggleTheme');
const themeIcon      = document.getElementById('themeIcon');
const themeLabel     = document.getElementById('themeLabel');
const btnAboutProject = document.getElementById('btnAboutProject');
const aboutModal     = document.getElementById('aboutModal');
const btnAboutClose  = document.getElementById('btnAboutClose');
const btnAboutOk     = document.getElementById('btnAboutOk');
const btnOpenUsage   = document.getElementById('btnOpenUsage');
const btnOpenMath    = document.getElementById('btnOpenMath');
const usageModal     = document.getElementById('usageModal');
const mathModal      = document.getElementById('mathModal');

function applyTheme(theme) {
  const dark = theme === 'dark';
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  themeIcon.textContent  = dark ? '☀️' : '🌙';
  themeLabel.textContent = dark ? 'Modo claro' : 'Modo oscuro';
  syncThreeTheme();
}

function setOptionsOpen(open) {
  optionsMenu.classList.toggle('hidden', !open);
  btnOptions.setAttribute('aria-expanded', String(open));
}

function openModal(modal) {
  [aboutModal, usageModal, mathModal].forEach(m => m.classList.toggle('hidden', m !== modal));
  if (modal) {
    const body = modal.querySelector('.doc-body');
    if (body) body.scrollTop = 0;
  }
}

function closeAllModals() {
  openModal(null);
}

btnOptions.addEventListener('click', (e) => {
  e.stopPropagation();
  const isClosed = optionsMenu.classList.contains('hidden');
  setOptionsOpen(isClosed);
});

btnToggleTheme.addEventListener('click', () => {
  const next = isDarkTheme() ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
  setOptionsOpen(false);
});

btnAboutProject.addEventListener('click', () => {
  setOptionsOpen(false);
  openModal(aboutModal);
});

btnOpenUsage.addEventListener('click', () => openModal(usageModal));
btnOpenMath.addEventListener('click',  () => openModal(mathModal));

document.getElementById('btnUsageBack').addEventListener('click',   () => openModal(aboutModal));
document.getElementById('btnMathBack').addEventListener('click',    () => openModal(aboutModal));
document.getElementById('btnUsageToMath').addEventListener('click', () => openModal(mathModal));
document.getElementById('btnMathToUsage').addEventListener('click', () => openModal(usageModal));

[btnAboutClose, btnAboutOk,
  document.getElementById('btnUsageClose'), document.getElementById('btnUsageOk'),
  document.getElementById('btnMathClose'),  document.getElementById('btnMathOk')
].forEach(btn => btn.addEventListener('click', closeAllModals));

[aboutModal, usageModal, mathModal].forEach(modal => {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeAllModals();
  });
});

document.addEventListener('click', (e) => {
  if (!document.getElementById('optionsMenuWrap').contains(e.target)) {
    setOptionsOpen(false);
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    setOptionsOpen(false);
    closeAllModals();
  }
});

// ═══════════════════════════════════════════════════════════
//  ARRANQUE
// ═══════════════════════════════════════════════════════════
applyTheme(localStorage.getItem(THEME_KEY) || 'light');
clearResults();
syncSummaryCards();
initThree();
