/**
 * TunnelCalc v3 — app.js
 * Layout oscuro de columna única. Three.js r165 vía importmap.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ═══════════════════════════════════════════════════════════
//  CONSTANTES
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
//  REFERENCIAS DOM
// ═══════════════════════════════════════════════════════════
const form        = document.getElementById('calcForm');
const btnCalc     = document.getElementById('btnCalc');
const btnText     = document.getElementById('btnText');
const btnLoader   = document.getElementById('btnLoader');
const formError   = document.getElementById('formError');
const progressWrap = document.getElementById('progressWrap');
const progressBar  = document.getElementById('progressBar');

// ═══════════════════════════════════════════════════════════
//  HELPERS UI
// ═══════════════════════════════════════════════════════════
function showError(msg) {
  formError.textContent = msg;
  formError.classList.remove('hidden');
}
function hideError() { formError.classList.add('hidden'); }

function setLoading(on) {
  btnCalc.disabled = on;
  btnText.classList.toggle('hidden', on);
  btnLoader.classList.toggle('hidden', !on);
  if (on) {
    progressWrap.classList.remove('hidden');
    animateProgress();
  } else {
    progressWrap.classList.add('hidden');
    progressBar.style.width = '0%';
  }
}

function animateProgress() {
  let w = 0;
  const id = setInterval(() => {
    w = Math.min(w + 4, 85);
    progressBar.style.width = w + '%';
    if (w >= 85) clearInterval(id);
  }, 60);
}

function fmt(n, d = 2) {
  return n.toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d });
}

// ═══════════════════════════════════════════════════════════
//  RESULTADOS
// ═══════════════════════════════════════════════════════════
function displayResults(result) {
  const ids = {
    'res-volume': fmt(result.tunnelVolume),
    'res-q':      fmt(result.productionRate),
    'res-days':   result.excavationDays.toLocaleString('es-CO'),
    'res-cost':   fmt(result.laborCost)
  };
  for (const [id, val] of Object.entries(ids)) {
    const el = document.getElementById(id);
    el.textContent = val;
    el.classList.remove('empty');
  }
  document.getElementById('res-a').textContent     = result.aFactor;
  document.getElementById('res-alpha').textContent = result.alpha;
  document.getElementById('res-beta').textContent  = result.beta;
  document.getElementById('paramsRow').classList.remove('hidden');

  // Meta del panel 3D
  const sel = document.getElementById('terrainType');
  const terrainLabel = sel.options[sel.selectedIndex].text.split('(')[0].trim();
  const meta = document.getElementById('chartMeta');
  meta.innerHTML =
    `K (máquinas) = <strong>${document.getElementById('machinery').value}</strong>` +
    `&nbsp;&nbsp;A = <strong>${result.aFactor}</strong>` +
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
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideError();

  const r            = parseFloat(document.getElementById('r').value);
  const h            = parseFloat(document.getElementById('h').value);
  const tunnelL      = parseFloat(document.getElementById('tunnelL').value);
  const terrainType  = document.getElementById('terrainType').value;
  const workers      = parseInt(document.getElementById('workers').value, 10);
  const machinery    = parseInt(document.getElementById('machinery').value, 10);
  const method       = document.getElementById('method').value;
  const workdayHours = parseFloat(document.getElementById('workdayHours').value);
  const dailyWage    = parseFloat(document.getElementById('dailyWage').value);

  if (!(r > 0))                            { showError('El radio r debe ser mayor a 0.'); return; }
  if (!(h >= 0))                           { showError('La altura h debe ser 0 o mayor.'); return; }
  if (!(tunnelL > 0))                      { showError('La longitud L debe ser mayor a 0.'); return; }
  if (!terrainType)                        { showError('Selecciona un tipo de terreno.'); return; }
  if (!(workers >= 1))                     { showError('Trabajadores debe ser al menos 1.'); return; }
  if (!(machinery >= 1))                   { showError('Maquinaria debe ser al menos 1.'); return; }
  if (!method)                             { showError('Selecciona un método constructivo.'); return; }
  if (!(workdayHours > 0 && workdayHours <= 24)) { showError('Jornada debe estar entre 1 y 24 h/día.'); return; }
  if (!(dailyWage > 0))                    { showError('El salario diario debe ser mayor a 0.'); return; }

  setLoading(true);
  try {
    const res = await fetch('/api/calculate', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ r, h, tunnelL, terrainType, workers, machinery, method, workdayHours, dailyWage })
    });
    if (!res.ok) throw new Error((await res.text()) || `Error ${res.status}`);

    const result = await res.json();
    displayResults(result);

    // Mostrar modelo 3D con valores validados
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
let gridAdded  = false;

function initThree() {
  const area   = document.getElementById('canvasArea');
  const canvas = document.getElementById('tunnelCanvas');

  scene = new THREE.Scene();
  scene.background = new THREE.Color('#1a1d27');  // mismo que --bg

  camera = new THREE.PerspectiveCamera(45, area.clientWidth / area.clientHeight, 0.1, 10000);

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(area.clientWidth, area.clientHeight);

  // Luces
  scene.add(new THREE.AmbientLight(0xffffff, 0.6));
  const dir = new THREE.DirectionalLight(0xffffff, 1.0);
  dir.position.set(-10, 20, 15);
  scene.add(dir);

  // OrbitControls
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance   = 2;
  controls.maxDistance   = 2000;

  // Resize
  new ResizeObserver(() => {
    const w = area.clientWidth;
    const h = area.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }).observe(area);

  // Loop
  (function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
    if (tunnelMesh) updateAnnotations();
  })();
}

function buildTunnelGeo(r, h, L) {
  const shape = new THREE.Shape();
  shape.moveTo(-r, 0);
  shape.lineTo(-r, h);
  shape.absarc(0, h, r, Math.PI, 0, true);
  shape.lineTo(r, 0);
  shape.lineTo(-r, 0);
  return new THREE.ExtrudeGeometry(shape, { depth: L, bevelEnabled: false });
}

function showTunnel(r, h, L) {
  // Malla — solo la primera vez
  if (!gridAdded) {
    const grid = new THREE.GridHelper(600, 40, 0x2e3347, 0x252938);
    scene.add(grid);
    gridAdded = true;
  }

  // Eliminar malla anterior
  if (tunnelMesh) {
    scene.remove(tunnelMesh);
    tunnelMesh.geometry.dispose();
    tunnelMesh = null;
  }

  const geo = buildTunnelGeo(r, h, L);
  geo.translate(0, 0, -L / 2);

  tunnelMesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    color:     0x6b7280,
    side:      THREE.DoubleSide,
    roughness: 0.6,
    metalness: 0.15
  }));
  scene.add(tunnelMesh);

  // Cámara proporcional
  const maxDim = Math.max(r * 2, h + r, L);
  camera.position.set(maxDim * 0.6, (h + r) * 0.9, maxDim * 1.1);
  controls.target.set(0, (h + r) / 2, 0);
  camera.lookAt(controls.target);
  controls.update();

  // Mostrar elementos del panel
  document.getElementById('canvasPlaceholder').classList.add('hidden');
  document.getElementById('canvasControls').classList.remove('hidden');
  ['ann-L','ann-r','ann-h'].forEach(id => document.getElementById(id).classList.remove('hidden'));

  // Actualizar valores de anotaciones
  document.getElementById('ann-L-val').textContent = L;
  document.getElementById('ann-r-val').textContent = r;
  document.getElementById('ann-h-val').textContent = h;
}

// ── Anotaciones ────────────────────────────────────────────
function updateAnnotations() {
  const area = document.getElementById('canvasArea');
  const W = area.clientWidth;
  const H = area.clientHeight;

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

// ── Controles de cámara ────────────────────────────────────
document.getElementById('ctrl-rotL').addEventListener('click', () => {
  controls.azimuthAngle -= Math.PI / 8; controls.update();
});
document.getElementById('ctrl-rotR').addEventListener('click', () => {
  controls.azimuthAngle += Math.PI / 8; controls.update();
});
document.getElementById('ctrl-zoomIn').addEventListener('click', () => {
  camera.position.multiplyScalar(0.8); controls.update();
});
document.getElementById('ctrl-zoomOut').addEventListener('click', () => {
  camera.position.multiplyScalar(1.25); controls.update();
});
document.getElementById('ctrl-reset').addEventListener('click', () => {
  const r = parseFloat(document.getElementById('r').value) || 5;
  const h = parseFloat(document.getElementById('h').value) || 4;
  const L = parseFloat(document.getElementById('tunnelL').value) || 200;
  const maxDim = Math.max(r * 2, h + r, L);
  camera.position.set(maxDim * 0.6, (h + r) * 0.9, maxDim * 1.1);
  controls.target.set(0, (h + r) / 2, 0);
  controls.update();
});

// ═══════════════════════════════════════════════════════════
//  ARRANQUE
// ═══════════════════════════════════════════════════════════
clearResults();
initThree();
