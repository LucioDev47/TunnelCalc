/**
 * TunnelCalc — app.js
 * ES module; Three.js r165 desde CDN.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ═══════════════════════════════════════════════════════════
//  ESTADO GLOBAL
// ═══════════════════════════════════════════════════════════
const state = {
  currentPage:  1,
  terrainType:  null,   // 'soft' | 'mixed' | 'softRock' | 'hardRock'
  method:       null,   // 'manual' | 'semi' | 'mechanized' | 'automated'
  results:      null
};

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
//  NAVEGACIÓN — única función, sin duplicados
// ═══════════════════════════════════════════════════════════
function navigateTo(n) {
  document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
  document.getElementById(`page-${n}`).classList.remove('hidden');
  state.currentPage = n;

  // Breadcrumb
  [1, 2, 3].forEach(i => {
    const btn = document.getElementById(`bc${i}`);
    btn.classList.toggle('active', i === n);
  });

  // Restaurar estado visual de selecciones al entrar en cada pantalla
  if (n === 2) syncTerrainCards();
  if (n === 3) syncMethodCards();

  // Actualizar tarjetas de resumen al volver a pantalla 1
  if (n === 1) syncSummaryCards();

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Breadcrumb clicks ─────────────────────────────────────
document.querySelectorAll('.bc-step').forEach(btn => {
  btn.addEventListener('click', () => {
    navigateTo(parseInt(btn.dataset.page));
  });
});

// ── Botones de navegación back/next ──────────────────────
document.querySelectorAll('.btn-nav-back, .btn-nav-next').forEach(btn => {
  btn.addEventListener('click', () => {
    if (!btn.disabled) navigateTo(parseInt(btn.dataset.page));
  });
});

// ── Botones "Configurar →" en tarjetas de resumen ────────
document.querySelectorAll('.summary-link').forEach(btn => {
  btn.addEventListener('click', () => {
    navigateTo(parseInt(btn.dataset.page));
  });
});

// ═══════════════════════════════════════════════════════════
//  PANTALLA 1 — tarjetas de resumen
// ═══════════════════════════════════════════════════════════
function syncSummaryCards() {
  const tVal = document.getElementById('summary-terrain-val');
  const mVal = document.getElementById('summary-method-val');

  tVal.textContent = state.terrainType
    ? `${TERRAIN[state.terrainType].label} · A = ${TERRAIN[state.terrainType].a}`
    : 'No configurado';

  mVal.textContent = state.method
    ? `${METHOD[state.method].label} · α = ${METHOD[state.method].alpha}, β = ${METHOD[state.method].beta}`
    : 'No configurado';
}

// ═══════════════════════════════════════════════════════════
//  PANTALLA 2 — selección de terreno
// ═══════════════════════════════════════════════════════════
function syncTerrainCards() {
  document.querySelectorAll('#terrain-grid .sel-card').forEach(card => {
    const selected = card.dataset.terrain === state.terrainType;
    card.classList.toggle('selected', selected);
    card.querySelector('.sel-check').classList.toggle('hidden', !selected);
  });

  const nextBtn = document.getElementById('btn-terrain-next');
  const pill    = document.getElementById('terrain-pill');
  if (state.terrainType) {
    nextBtn.disabled = false;
    const t = TERRAIN[state.terrainType];
    pill.textContent = `${t.label} · A = ${t.a}`;
    pill.classList.remove('hidden');
  } else {
    nextBtn.disabled = true;
    pill.classList.add('hidden');
  }
}

document.querySelectorAll('#terrain-grid .sel-card').forEach(card => {
  card.addEventListener('click', () => {
    state.terrainType = card.dataset.terrain;
    syncTerrainCards();
  });
});

// ═══════════════════════════════════════════════════════════
//  PANTALLA 3 — selección de método
// ═══════════════════════════════════════════════════════════
function syncMethodCards() {
  document.querySelectorAll('#method-grid .sel-card').forEach(card => {
    const selected = card.dataset.method === state.method;
    card.classList.toggle('selected', selected);
    card.querySelector('.sel-check').classList.toggle('hidden', !selected);
  });

  const nextBtn = document.getElementById('btn-method-next');
  const pill    = document.getElementById('method-pill');
  if (state.method) {
    nextBtn.disabled = false;
    const m = METHOD[state.method];
    pill.textContent = `${m.label} · α = ${m.alpha} | β = ${m.beta}`;
    pill.classList.remove('hidden');
  } else {
    nextBtn.disabled = true;
    pill.classList.add('hidden');
  }
}

document.querySelectorAll('#method-grid .sel-card').forEach(card => {
  card.addEventListener('click', () => {
    state.method = card.dataset.method;
    syncMethodCards();
  });
});

// ═══════════════════════════════════════════════════════════
//  FORMULARIO — calcular
// ═══════════════════════════════════════════════════════════
const form      = document.getElementById('calcForm');
const btnCalc   = document.getElementById('btnCalc');
const btnText   = document.getElementById('btnText');
const btnLoader = document.getElementById('btnLoader');
const formError = document.getElementById('formError');
const btnReset  = document.getElementById('btnReset');

function showError(msg) {
  formError.textContent = msg;
  formError.classList.remove('hidden');
}
function hideError() { formError.classList.add('hidden'); }

function setLoading(on) {
  btnCalc.disabled = on;
  btnText.classList.toggle('hidden', on);
  btnLoader.classList.toggle('hidden', !on);
}

function fmt(n, decimals = 2) {
  return n.toLocaleString('es-CO', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function displayResults(result) {
  document.getElementById('res-volume').textContent = fmt(result.tunnelVolume);
  document.getElementById('res-q').textContent      = fmt(result.productionRate);
  document.getElementById('res-days').textContent   = result.excavationDays.toLocaleString('es-CO');
  document.getElementById('res-cost').textContent   = fmt(result.laborCost);
  document.querySelectorAll('.result-num').forEach(el => el.classList.remove('empty'));
}

function clearResults() {
  ['res-volume', 'res-q', 'res-days', 'res-cost'].forEach(id => {
    const el = document.getElementById(id);
    el.textContent = '—';
    el.classList.add('empty');
  });
  state.results = null;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideError();

  // Validar configuraciones de pantallas 2 y 3
  if (!state.terrainType) {
    showError('Selecciona un tipo de terreno usando "Configurar terreno" antes de calcular.');
    return;
  }
  if (!state.method) {
    showError('Selecciona un método de excavación usando "Configurar método" antes de calcular.');
    return;
  }

  // Leer y validar campos numéricos
  const r            = parseFloat(document.getElementById('r').value);
  const h            = parseFloat(document.getElementById('h').value);
  const tunnelL      = parseFloat(document.getElementById('tunnelL').value);
  const dailyWage    = parseFloat(document.getElementById('dailyWage').value);
  const workdayHours = parseFloat(document.getElementById('workdayHours').value);
  const workers      = parseInt(document.getElementById('workers').value, 10);
  const machinery    = parseInt(document.getElementById('machinery').value, 10);

  if (!(r > 0))             { showError('El radio r debe ser mayor a 0.'); return; }
  if (!(h >= 0))            { showError('La altura h debe ser 0 o mayor.'); return; }
  if (!(tunnelL > 0))       { showError('La longitud L debe ser mayor a 0.'); return; }
  if (!(dailyWage > 0))     { showError('El salario diario debe ser mayor a 0.'); return; }
  if (!(workdayHours > 0 && workdayHours <= 24))
                            { showError('La jornada debe estar entre 1 y 24 h/día.'); return; }
  if (!(workers >= 1))      { showError('La cantidad de trabajadores debe ser al menos 1.'); return; }
  if (!(machinery >= 1))    { showError('La cantidad de maquinaria debe ser al menos 1.'); return; }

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

    if (!res.ok) {
      const txt = await res.text();
      throw new Error(txt || `Error del servidor (${res.status})`);
    }

    const result = await res.json();
    state.results = result;
    displayResults(result);
    updateTunnel(r, h, tunnelL);
    updateDimsDisplay(r, h, tunnelL);
    document.getElementById('canvasPlaceholder').classList.add('hidden');
    document.querySelector('.p1-right').classList.add('visible');

  } catch (err) {
    showError(err.message);
  } finally {
    setLoading(false);
  }
});

btnReset.addEventListener('click', () => {
  form.reset();
  hideError();
  clearResults();
  state.terrainType = null;
  state.method      = null;
  syncSummaryCards();
  syncTerrainCards();
  syncMethodCards();
  // Eliminar el modelo del canvas
  if (tunnelMesh) {
    scene.remove(tunnelMesh);
    tunnelMesh.geometry.dispose();
    tunnelMesh = null;
  }
  document.getElementById('canvasPlaceholder').classList.remove('hidden');
  document.querySelector('.p1-right').classList.remove('visible');
  // Limpiar la píldora de dimensiones
  document.getElementById('dim-r').textContent = '—';
  document.getElementById('dim-h').textContent = '—';
  document.getElementById('dim-l').textContent = '—';
});

// ═══════════════════════════════════════════════════════════
//  THREE.JS — Vista 3D del túnel
// ═══════════════════════════════════════════════════════════
let scene, camera, renderer, controls;
let tunnelMesh = null;

function initThree() {
  const container = document.getElementById('canvasContainer');
  const canvas    = document.getElementById('tunnelCanvas');

  scene = new THREE.Scene();
  scene.background = new THREE.Color('#f8fafc');

  const w = container.clientWidth;
  const h = container.clientHeight;
  camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 10000);

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(w, h);

  // Luces
  scene.add(new THREE.AmbientLight(0xffffff, 0.7));
  const dir = new THREE.DirectionalLight(0xffffff, 0.9);
  dir.position.set(-10, 20, 15);
  scene.add(dir);

  // La malla se agrega al calcular, no al arrancar

  // OrbitControls
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance   = 2;
  controls.maxDistance   = 2000;

  // No dibujamos túnel aquí — se dibuja al calcular

  // Resize
  new ResizeObserver(() => {
    const w2 = container.clientWidth;
    const h2 = container.clientHeight;
    camera.aspect = w2 / h2;
    camera.updateProjectionMatrix();
    renderer.setSize(w2, h2);
  }).observe(container);

  // Loop
  (function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
    updateAnnotations();
  })();
}

function buildTunnelGeo(r, h, L) {
  const shape = new THREE.Shape();
  shape.moveTo(-r, 0);
  shape.lineTo(-r, h);
  shape.absarc(0, h, r, Math.PI, 0, true);  // semicírculo de izq a der
  shape.lineTo(r, 0);
  shape.lineTo(-r, 0);

  return new THREE.ExtrudeGeometry(shape, { depth: L, bevelEnabled: false });
}

let gridAdded = false;

function updateTunnel(r, h, L) {
  // Agregar la malla solo la primera vez
  if (!gridAdded) {
    scene.add(new THREE.GridHelper(600, 40, 0xd1d5db, 0xe5e7eb));
    gridAdded = true;
  }

  if (tunnelMesh) {
    scene.remove(tunnelMesh);
    tunnelMesh.geometry.dispose();
    tunnelMesh = null;
  }

  const geo = buildTunnelGeo(r, h, L);
  geo.translate(0, 0, -L / 2);   // centrar en Z

  tunnelMesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    color:     0x6b7280,
    side:      THREE.DoubleSide,
    roughness: 0.65,
    metalness: 0.1
  }));
  scene.add(tunnelMesh);

  // Reposicionar cámara de forma proporcional al tamaño
  const maxDim = Math.max(r * 2, h + r, L);
  const cx = maxDim * 0.6;
  const cy = (h + r) * 0.9;
  const cz = maxDim * 1.1;
  camera.position.set(cx, cy, cz);
  controls.target.set(0, (h + r) / 2, 0);
  camera.lookAt(controls.target);
  controls.update();
}

// ── Anotaciones HTML sobre el canvas ─────────────────────
function updateAnnotations() {
  if (!tunnelMesh) return;

  const r = parseFloat(document.getElementById('r').value);
  const h = parseFloat(document.getElementById('h').value);
  const L = parseFloat(document.getElementById('tunnelL').value);

  const container = document.getElementById('canvasContainer');
  const W = container.clientWidth;
  const H = container.clientHeight;

  function toCSS(vec3) {
    const v = vec3.clone().project(camera);
    return {
      x: (v.x * 0.5 + 0.5) * W,
      y: (-v.y * 0.5 + 0.5) * H
    };
  }

  const pL = toCSS(new THREE.Vector3(r * 0.3, (h + r) * 0.6, L * 0.35));
  const pR = toCSS(new THREE.Vector3(r * 0.1, h + r + 0.5,  -L / 2));
  const pH = toCSS(new THREE.Vector3(r + 0.3, h * 0.5,       -L / 2));

  setAnn('ann-L', pL);
  setAnn('ann-r', pR);
  setAnn('ann-h', pH);
}

function setAnn(id, pos) {
  const el = document.getElementById(id);
  el.style.left = `${pos.x}px`;
  el.style.top  = `${pos.y}px`;
}

// ── Display píldora de dimensiones ───────────────────────
function updateDimsDisplay(r, h, L) {
  document.getElementById('dim-r').textContent   = r;
  document.getElementById('dim-h').textContent   = h;
  document.getElementById('dim-l').textContent   = L;
  document.getElementById('ann-L-val').textContent = L;
  document.getElementById('ann-r-val').textContent = r;
  document.getElementById('ann-h-val').textContent = h;
}

// ── Debounce en inputs de dimensiones ────────────────────
let dimTimer = null;
['r', 'h', 'tunnelL'].forEach(id => {
  document.getElementById(id).addEventListener('input', () => {
    const r = parseFloat(document.getElementById('r').value);
    const h = parseFloat(document.getElementById('h').value);
    const L = parseFloat(document.getElementById('tunnelL').value);
    updateDimsDisplay(r, h, L);
    clearTimeout(dimTimer);
    dimTimer = setTimeout(() => {
      // Solo actualiza el modelo si ya fue dibujado (post-calcular)
      if (tunnelMesh && r > 0 && h >= 0 && L > 0) updateTunnel(r, h, L);
    }, 300);
  });
});

// ── Controles de cámara ──────────────────────────────────
document.getElementById('ctrl-rotL').addEventListener('click', () => {
  controls.azimuthAngle -= Math.PI / 8;
  controls.update();
});
document.getElementById('ctrl-rotR').addEventListener('click', () => {
  controls.azimuthAngle += Math.PI / 8;
  controls.update();
});
document.getElementById('ctrl-zoomIn').addEventListener('click', () => {
  camera.position.multiplyScalar(0.8);
  controls.update();
});
document.getElementById('ctrl-zoomOut').addEventListener('click', () => {
  camera.position.multiplyScalar(1.25);
  controls.update();
});
document.getElementById('ctrl-reset').addEventListener('click', () => {
  const r = parseFloat(document.getElementById('r').value);
  const h = parseFloat(document.getElementById('h').value);
  const L = parseFloat(document.getElementById('tunnelL').value);
  updateTunnel(r, h, L);
});

// ═══════════════════════════════════════════════════════════
//  ARRANQUE
// ═══════════════════════════════════════════════════════════
clearResults();
syncSummaryCards();
initThree();
// updateDimsDisplay se llama al calcular, no al arrancar
