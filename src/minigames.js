import * as THREE from 'three';
import { buildHumanRig, loadSavedCharacter, PRESETS, normalizeConfig } from './player.js?v=38';
import { loadBlessings, saveBlessings } from './unlocks.js?v=38';
import { getStepMinigameConfig } from './minigame_catalog.js?v=38';

// ============================================================================
// THE BOOK — Shared 3D Chase-Cam Action-Adventure Step Mini-Game Engine
// Used across all 40 levels (Genesis 1 -> Revelation 22).
// Renders on the active level's WebGLRenderer (zero extra WebGL contexts).
// ============================================================================

const BLESSINGS_REWARD = 15;
const TRACK_HALF_W = 5.4;

function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function lerp(a, b, t) { return a + (b - a) * t; }

// ---- Build lightweight reusable DOM overlay (once per page) ----
function ensureMinigameDOM() {
  let root = document.getElementById('mg-root');
  if (root) return root;

  root = document.createElement('div');
  root.id = 'mg-root';
  root.className = 'mg-root hidden';
  root.innerHTML = `
    <!-- Top-center Chase-Cam Gauge HUD (matching reference style) -->
    <div id="mg-hud" class="mg-hud hidden">
      <div class="mg-gauge-card">
        <div class="mg-gauge-wrap">
          <svg class="mg-gauge-svg" viewBox="0 0 120 120" aria-hidden="true">
            <defs>
              <linearGradient id="mgRingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#22ff88"/>
                <stop offset="55%" stop-color="#ffd43b"/>
                <stop offset="100%" stop-color="#ff3b4e"/>
              </linearGradient>
            </defs>
            <circle class="mg-ring-bg" cx="60" cy="60" r="48" />
            <circle id="mg-ring-arc" class="mg-ring-arc" cx="60" cy="60" r="48"
              stroke-dasharray="301.59" stroke-dashoffset="301.59" />
          </svg>
          <div class="mg-gauge-center">
            <div id="mg-gauge-val" class="mg-gauge-val">0</div>
            <div id="mg-gauge-unit" class="mg-gauge-unit">M LEFT</div>
          </div>
        </div>
        <div class="mg-meta-row">
          <div id="mg-hearts" class="mg-hearts" aria-label="Vitality">❤️❤️❤️</div>
          <div id="mg-timer" class="mg-timer">0:45</div>
        </div>
      </div>

      <!-- Optional Timing Bar for Sling / Build -->
      <div id="mg-timing-wrap" class="mg-timing-wrap hidden">
        <div class="mg-timing-track">
          <div id="mg-timing-zone" class="mg-timing-zone"></div>
          <div id="mg-timing-cursor" class="mg-timing-cursor"></div>
        </div>
        <div id="mg-timing-hint" class="mg-timing-hint">PRESS SPACE / TAP STRIKE IN GOLD ZONE</div>
      </div>

      <!-- Danger / Pursuer Warning Pill -->
      <div id="mg-warn-pill" class="mg-warn-pill hidden">⚠ THREAT CLOSING IN!</div>
    </div>

    <!-- Bottom Bold Caption Bar -->
    <div id="mg-caption" class="mg-caption hidden">
      <div class="mg-caption-inner">
        <span id="mg-cap-ref" class="mg-cap-ref">GENESIS 1:3–4</span>
        <span id="mg-cap-title" class="mg-cap-title">Dawn Over the Void</span>
        <div id="mg-cap-goal" class="mg-cap-goal">Carve left/right and leap past obstacles!</div>
      </div>
    </div>

    <!-- Mobile / Touch Controls (iPhone Safari friendly, zero overlap) -->
    <div id="mg-touch" class="mg-touch hidden">
      <div class="mg-touch-left">
        <button id="mg-btn-left" class="mg-touch-btn" type="button" aria-label="Steer Left">◀</button>
        <button id="mg-btn-right" class="mg-touch-btn" type="button" aria-label="Steer Right">▶</button>
      </div>
      <div class="mg-touch-right">
        <button id="mg-btn-act" class="mg-touch-btn mg-touch-act" type="button" aria-label="Jump or Act">▲ JUMP</button>
      </div>
    </div>

    <!-- Title Card (2.2s intro before action starts) -->
    <div id="mg-title-card" class="mg-overlay-card hidden">
      <div class="mg-card-panel">
        <div id="mg-tc-eyebrow" class="mg-tc-eyebrow">STEP 1 · GENESIS 1:3–4</div>
        <h2 id="mg-tc-title" class="mg-tc-title">Dawn Over the Void</h2>
        <p id="mg-tc-goal" class="mg-tc-goal">Carve down the ridge and dodge shadow-pillars!</p>
        <div id="mg-tc-controls" class="mg-tc-controls">A / D or Drag to Steer · Space / ▲ to Jump · 3 Hits Max</div>
        <button id="mg-tc-go" class="btn-primary mg-tc-go" type="button">Start Challenge</button>
      </div>
    </div>

    <!-- Result Banner (Victory OR Non-Literal Stopped -> Return to Level) -->
    <div id="mg-result-card" class="mg-overlay-card hidden">
      <div id="mg-res-panel" class="mg-card-panel">
        <div id="mg-res-eyebrow" class="mg-tc-eyebrow">STEP COMPLETE</div>
        <h2 id="mg-res-title" class="mg-tc-title">Victory!</h2>
        <p id="mg-res-body" class="mg-tc-goal">+15 Blessings earned · Returning to the level…</p>
      </div>
    </div>

    <!-- Hit Vignette -->
    <div id="mg-hit-flash" class="mg-hit-flash"></div>
  `;
  document.body.appendChild(root);
  return root;
}

// ---- Create a simple 3D quadruped for Herd template ----
function makeFlockAnimal(colorHex = 0xf4efe4) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.52, 1.05),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.85 })
  );
  body.position.y = 0.62;
  g.add(body);
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.36, 0.44),
    new THREE.MeshStandardMaterial({ color: 0x3b2d22, roughness: 0.8 })
  );
  head.position.set(0, 0.88, -0.58);
  g.add(head);
  const legGeo = new THREE.BoxGeometry(0.13, 0.46, 0.13);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x2e231a, roughness: 0.9 });
  const legs = [];
  for (const [lx, lz] of [[-0.2, -0.34], [0.2, -0.34], [-0.2, 0.34], [0.2, 0.34]]) {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(lx, 0.23, lz);
    g.add(leg);
    legs.push(leg);
  }
  g.userData.legs = legs;
  return g;
}

// ---- Create a lightweight wooden biblical boat for Sail template ----
function makeWoodenBoat() {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c4a24, roughness: 0.82 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x4f2c14, roughness: 0.9 });
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.55, 3.6), woodMat);
  hull.position.y = 0.25;
  g.add(hull);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.88, 1.35, 4), woodMat);
  bow.rotation.x = -Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.position.set(0, 0.28, -2.35);
  g.add(bow);
  const railL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 3.5), trimMat);
  railL.position.set(-0.82, 0.62, 0);
  g.add(railL);
  const railR = railL.clone();
  railR.position.x = 0.82;
  g.add(railR);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.7, 7), trimMat);
  mast.position.set(0, 1.65, -0.45);
  g.add(mast);
  const sail = new THREE.Mesh(
    new THREE.PlaneGeometry(1.55, 1.75),
    new THREE.MeshStandardMaterial({ color: 0xf7eed7, roughness: 0.9, side: THREE.DoubleSide })
  );
  sail.position.set(0, 1.9, -0.52);
  g.add(sail);
  return g;
}

// ============================================================================
// MAIN FACTORY
// ============================================================================
export function createMinigameManager({ levelId, audio, onActiveChange }) {
  const root = ensureMinigameDOM();
  const hudEl = document.getElementById('mg-hud');
  const ringArc = document.getElementById('mg-ring-arc');
  const gaugeValEl = document.getElementById('mg-gauge-val');
  const gaugeUnitEl = document.getElementById('mg-gauge-unit');
  const heartsEl = document.getElementById('mg-hearts');
  const timerEl = document.getElementById('mg-timer');
  const timingWrap = document.getElementById('mg-timing-wrap');
  const timingZone = document.getElementById('mg-timing-zone');
  const timingCursor = document.getElementById('mg-timing-cursor');
  const timingHint = document.getElementById('mg-timing-hint');
  const warnPill = document.getElementById('mg-warn-pill');
  const captionEl = document.getElementById('mg-caption');
  const capRefEl = document.getElementById('mg-cap-ref');
  const capTitleEl = document.getElementById('mg-cap-title');
  const capGoalEl = document.getElementById('mg-cap-goal');
  const touchEl = document.getElementById('mg-touch');
  const btnLeft = document.getElementById('mg-btn-left');
  const btnRight = document.getElementById('mg-btn-right');
  const btnAct = document.getElementById('mg-btn-act');
  const titleCardEl = document.getElementById('mg-title-card');
  const tcEyebrow = document.getElementById('mg-tc-eyebrow');
  const tcTitle = document.getElementById('mg-tc-title');
  const tcGoal = document.getElementById('mg-tc-goal');
  const tcControls = document.getElementById('mg-tc-controls');
  const tcGoBtn = document.getElementById('mg-tc-go');
  const resultCardEl = document.getElementById('mg-result-card');
  const resPanel = document.getElementById('mg-res-panel');
  const resEyebrow = document.getElementById('mg-res-eyebrow');
  const resTitle = document.getElementById('mg-res-title');
  const resBody = document.getElementById('mg-res-body');
  const hitFlashEl = document.getElementById('mg-hit-flash');

  const RING_CIRC = 2 * Math.PI * 48; // 301.59

  // Persistent manager state
  let active = false;
  let state = 'idle'; // idle | title | playing | won | failed
  let currentCfg = null;
  let callbacks = { onWin: null, onFail: null };
  let isReplay = false;
  let stateTimer = 0;

  // Input state
  const keys = { left: false, right: false, act: false };
  let actQueued = false;
  let dragSteer = 0;
  let dragging = false;
  let dragLastX = 0;

  // 3D scene objects for active mini-game
  let mgScene = null;
  let mgCamera = null;
  let playerRoot = null;
  let playerRig = null;
  let boatMesh = null;
  let flockGroup = null;
  let pursuerMesh = null;
  let bossTarget = null;
  let trackSegments = [];
  let sidePoles = [];
  let obstacles = [];
  let collectibles = [];
  let fallingHazards = [];
  let particles = [];

  // Gameplay physics & metrics
  let px = 0;
  let pvx = 0;
  let py = 0;
  let pvy = 0;
  let onGround = true;
  let forwardDist = 0;
  let targetDist = 460;
  let score = 0;
  let targetScore = 12;
  let speed = 22;
  let baseSpeed = 22;
  let timeLeft = 45;
  let maxTime = 45;
  let hearts = 3;
  let invulnTimer = 0;
  let shakeTimer = 0;
  let pursuerGap = 14;
  let spawnAccum = 0;
  let fallAccum = 0;
  let timingPos = 0.5;
  let timingDir = 1;
  let timingZoneStart = 0.36;
  let timingZoneWidth = 0.28;
  let slingCooldown = 0;
  let mgElapsed = 0;
  let windForce = 0;

  // ---- Input listeners (active only while mini-game is open) ----
  function onKeyDown(e) {
    if (!active) return;
    if (state === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
      e.preventDefault();
      beginPlaying();
      return;
    }
    if (state !== 'playing') return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') { keys.left = true; e.preventDefault(); }
    if (e.code === 'ArrowRight' || e.code === 'KeyD') { keys.right = true; e.preventDefault(); }
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      if (!keys.act) actQueued = true;
      keys.act = true;
      e.preventDefault();
    }
  }
  function onKeyUp(e) {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') keys.act = false;
  }
  function clearInputs() {
    keys.left = false; keys.right = false; keys.act = false;
    actQueued = false; dragSteer = 0; dragging = false;
  }
  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('keyup', onKeyUp, true);
  window.addEventListener('blur', clearInputs);

  // Touch & pointer buttons
  const bindHold = (el, prop) => {
    if (!el) return;
    const on = (e) => { e.preventDefault(); keys[prop] = true; if (prop === 'act') actQueued = true; };
    const off = (e) => { e.preventDefault(); keys[prop] = false; };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off);
    el.addEventListener('pointercancel', off);
    el.addEventListener('pointerleave', off);
  };
  bindHold(btnLeft, 'left');
  bindHold(btnRight, 'right');
  bindHold(btnAct, 'act');

  // Drag-to-steer directly on canvas while playing
  const canvasEl = document.getElementById('game-canvas');
  if (canvasEl) {
    canvasEl.addEventListener('pointerdown', (e) => {
      if (!active || state !== 'playing') return;
      dragging = true;
      dragLastX = e.clientX;
      dragSteer = 0;
    });
    window.addEventListener('pointermove', (e) => {
      if (!active || state !== 'playing' || !dragging) return;
      const dx = e.clientX - dragLastX;
      dragLastX = e.clientX;
      dragSteer = clamp(dx / 18, -1.6, 1.6);
    });
    window.addEventListener('pointerup', () => { dragging = false; dragSteer = 0; });
    window.addEventListener('pointercancel', () => { dragging = false; dragSteer = 0; });
  }

  if (tcGoBtn) {
    tcGoBtn.addEventListener('click', () => {
      if (active && state === 'title') beginPlaying();
    });
  }

  // ---- Sound helpers (reuse existing audio engine gracefully) ----
  function playChime() {
    if (audio && audio.playDiscoveryChime) audio.playDiscoveryChime();
  }
  function playVictorySound() {
    if (audio && audio.playDivineChord) audio.playDivineChord();
    else if (audio && audio.playDiscoveryChime) audio.playDiscoveryChime();
  }

  // ---- Build 3D scene for current template & biome ----
  function buildScene(cfg) {
    mgScene = new THREE.Scene();
    const t = cfg.theme;
    mgScene.background = new THREE.Color(t.sky);
    mgScene.fog = new THREE.FogExp2(t.fog, 0.0115);

    mgCamera = new THREE.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.2, 240);
    mgCamera.position.set(0, 3.8, 6.2);
    mgCamera.lookAt(0, 1.4, -14);

    // Bright sunlit lighting
    const hemi = new THREE.HemisphereLight(0xffffff, t.ground, 0.95);
    mgScene.add(hemi);
    const sun = new THREE.DirectionalLight(t.sun, 1.35);
    sun.position.set(22, 38, 18);
    mgScene.add(sun);

    // Ground plane
    const isWater = cfg.template === 'sail';
    const groundMat = new THREE.MeshStandardMaterial({
      color: isWater ? t.water : t.ground,
      roughness: isWater ? 0.35 : 0.92,
      metalness: isWater ? 0.15 : 0.02,
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, isWater ? -0.15 : -0.05, -80);
    mgScene.add(ground);

    // Track / Course surface & scrolling segments
    trackSegments = [];
    sidePoles = [];
    const segLen = 14;
    const numSegs = 14;
    const trackMat = new THREE.MeshStandardMaterial({
      color: isWater ? 0x1b8bc2 : t.track,
      roughness: isWater ? 0.3 : 0.85,
      transparent: isWater,
      opacity: isWater ? 0.55 : 1,
    });
    const railMat = new THREE.MeshStandardMaterial({
      color: t.rail,
      emissive: t.rail,
      emissiveIntensity: 0.28,
      roughness: 0.5,
    });
    const poleMat = new THREE.MeshStandardMaterial({ color: 0xf4e8cc, roughness: 0.7 });
    const tipMat = new THREE.MeshStandardMaterial({
      color: t.accent,
      emissive: t.accent,
      emissiveIntensity: 0.55,
    });

    for (let i = 0; i < numSegs; i++) {
      const z = 12 - i * segLen;
      const seg = new THREE.Group();
      const slab = new THREE.Mesh(new THREE.BoxGeometry(TRACK_HALF_W * 2 + 1.2, 0.25, segLen - 0.15), trackMat);
      slab.position.y = -0.12;
      seg.add(slab);

      // Lane stripes for exhilarating forward speed feel
      for (const lx of [-2.0, 2.0]) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, segLen * 0.45), railMat);
        stripe.position.set(lx, 0.02, 0);
        seg.add(stripe);
      }

      // Boundary poles on both sides (like the reference short!)
      for (const side of [-1, 1]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 2.6, 7), poleMat);
        pole.position.set(side * (TRACK_HALF_W + 0.85), 1.3, 0);
        seg.add(pole);
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), tipMat);
        tip.position.set(side * (TRACK_HALF_W + 0.85), 2.7, 0);
        seg.add(tip);
        sidePoles.push(pole);
      }

      // Ascend template slopes upward visibly!
      const slopeY = cfg.template === 'ascend' ? -z * 0.12 : 0;
      seg.position.set(0, slopeY, z);
      mgScene.add(seg);
      trackSegments.push(seg);
    }

    // Player custom character from thebook_character_v1
    playerRoot = new THREE.Group();
    const charHolder = new THREE.Group();
    playerRig = buildHumanRig(charHolder, normalizeConfig(loadSavedCharacter() || PRESETS.pilgrim.config));
    charHolder.rotation.y = Math.PI; // face forward (-Z)
    playerRoot.add(charHolder);

    boatMesh = null;
    if (cfg.template === 'sail') {
      boatMesh = makeWoodenBoat();
      playerRoot.add(boatMesh);
      charHolder.position.set(0, 0.45, 0.2);
    }
    mgScene.add(playerRoot);

    // Flock ahead of player for Herd template
    flockGroup = null;
    if (cfg.template === 'herd') {
      flockGroup = new THREE.Group();
      const offsets = [[-1.1, -3.4], [0, -4.1], [1.1, -3.4]];
      for (const [fx, fz] of offsets) {
        const a = makeFlockAnimal(0xf5efe2);
        a.position.set(fx, 0, fz);
        flockGroup.add(a);
      }
      mgScene.add(flockGroup);
    }

    // Visible 3D pursuing wave / threat behind player for Escape template
    pursuerMesh = null;
    if (cfg.template === 'escape') {
      pursuerMesh = new THREE.Group();
      const wallColor = (cfg.biome === 'preflood' || cfg.biome === 'sinai_canyon') ? 0x1a78b8 : 0xd9532f;
      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(TRACK_HALF_W * 2.6, 5.2, 3.2),
        new THREE.MeshStandardMaterial({
          color: wallColor,
          emissive: wallColor,
          emissiveIntensity: 0.45,
          transparent: true,
          opacity: 0.88,
        })
      );
      wall.position.y = 2.5;
      pursuerMesh.add(wall);
      for (let i = -4; i <= 4; i++) {
        const crest = new THREE.Mesh(
          new THREE.SphereGeometry(1.15, 8, 8),
          new THREE.MeshStandardMaterial({ color: 0xffe4a0, emissive: wallColor, emissiveIntensity: 0.5 })
        );
        crest.position.set(i * 1.45, 4.8, -1.2);
        pursuerMesh.add(crest);
      }
      pursuerMesh.position.set(0, 0, 12);
      mgScene.add(pursuerMesh);
    }

    // Towering non-gory target for Sling template
    bossTarget = null;
    if (cfg.template === 'sling') {
      bossTarget = new THREE.Group();
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(1.6, 2.0, 6.2, 10),
        new THREE.MeshStandardMaterial({ color: t.hazard, roughness: 0.75 })
      );
      pillar.position.y = 3.1;
      bossTarget.add(pillar);
      const crest = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.25, 0),
        new THREE.MeshStandardMaterial({
          color: 0xffd75e,
          emissive: 0xff9f24,
          emissiveIntensity: 0.9,
          roughness: 0.3,
        })
      );
      crest.position.y = 6.9;
      crest.name = 'crest';
      bossTarget.add(crest);
      bossTarget.position.set(0, 0, -28);
      mgScene.add(bossTarget);
    }

    obstacles = [];
    collectibles = [];
    fallingHazards = [];
    particles = [];
  }

  // ---- Spawn active action-adventure opposition & objectives ----
  function spawnWave() {
    if (!currentCfg || !mgScene) return;
    const tpl = currentCfg.template;
    const t = currentCfg.theme;
    const diff = currentCfg.difficulty || 1;
    const spawnZ = -92;
    const slopeY = tpl === 'ascend' ? -spawnZ * 0.12 : 0;

    // 1) Active obstacles: rolling boulders, patrolling sentries, jump barriers, collapsing bridges
    const roll = Math.random();
    if (tpl === 'sling') {
      // Sling boss launches dodgeable shockwave beams or rolling boulders toward player
      const laneX = (Math.random() * 2 - 1) * (TRACK_HALF_W - 1.1);
      const isJumpWave = roll < 0.36;
      const mesh = isJumpWave
        ? new THREE.Mesh(
            new THREE.BoxGeometry(TRACK_HALF_W * 1.9, 0.72, 0.72),
            new THREE.MeshStandardMaterial({ color: 0xff6b35, emissive: 0xff4500, emissiveIntensity: 0.65 })
          )
        : new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.95, 0),
            new THREE.MeshStandardMaterial({ color: t.hazard, roughness: 0.85 })
          );
      mesh.position.set(isJumpWave ? 0 : laneX, isJumpWave ? 0.42 : 0.95, -28);
      mgScene.add(mesh);
      obstacles.push({
        mesh,
        kind: isJumpWave ? 'jumpbar' : 'boulder',
        x: mesh.position.x,
        z: mesh.position.z,
        vx: isJumpWave ? 0 : (Math.random() - 0.5) * 2.2,
        vz: 18 + diff * 6,
        halfW: isJumpWave ? TRACK_HALF_W * 0.95 : 0.92,
        height: isJumpWave ? 0.82 : 1.8,
        hit: false,
      });
      return;
    }

    // Standard lane hazards across runner / escape / gather / herd / build / sail / ascend
    const laneX = (Math.random() * 2 - 1) * (TRACK_HALF_W - 1.2);
    if (roll < 0.34) {
      // Rolling boulder barrelling toward player!
      const b = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.05, 0),
        new THREE.MeshStandardMaterial({ color: t.hazard, roughness: 0.88 })
      );
      b.position.set(laneX, slopeY + 1.05, spawnZ);
      mgScene.add(b);
      obstacles.push({
        mesh: b, kind: 'boulder', x: laneX, z: spawnZ,
        vx: 0, vz: 9 + diff * 4.5, halfW: 0.95, height: 1.9, hit: false,
      });
    } else if (roll < 0.66) {
      // Active patrolling sentry / whirlwind / sea-squall sweeping side-to-side across lanes!
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.78, 2.0, 8),
        new THREE.MeshStandardMaterial({ color: 0xb8382c, emissive: 0x6b1810, emissiveIntensity: 0.35 })
      );
      body.position.y = 1.0;
      g.add(body);
      const crown = new THREE.Mesh(
        new THREE.ConeGeometry(0.68, 0.85, 8),
        new THREE.MeshStandardMaterial({ color: 0xffc857, emissive: 0xff7722, emissiveIntensity: 0.5 })
      );
      crown.position.y = 2.35;
      g.add(crown);
      g.position.set(laneX, slopeY, spawnZ);
      mgScene.add(g);
      const patrolDir = Math.random() < 0.5 ? -1 : 1;
      obstacles.push({
        mesh: g, kind: 'patrol', x: laneX, z: spawnZ,
        vx: patrolDir * (3.6 + diff * 1.8), vz: 0, halfW: 0.82, height: 2.3, hit: false,
      });
    } else {
      // Low jumpable barrier / chasm log / collapsing step-bar
      const barW = tpl === 'ascend' ? 4.4 : 3.6;
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(barW, 0.78, 0.85),
        new THREE.MeshStandardMaterial({
          color: tpl === 'sail' ? 0x3b4c5e : 0x8f4b22,
          emissive: 0x4a1d08,
          emissiveIntensity: 0.25,
        })
      );
      bar.position.set(laneX * 0.65, slopeY + 0.4, spawnZ);
      mgScene.add(bar);
      obstacles.push({
        mesh: bar, kind: 'jumpbar', x: bar.position.x, z: spawnZ,
        vx: 0, vz: 0, halfW: barW * 0.5, height: 0.85, hit: false,
      });
    }

    // 2) Objective collectibles / gates / build-sockets
    if (tpl === 'gather' || tpl === 'herd' || tpl === 'build' || Math.random() < 0.45) {
      let cx = (Math.random() * 2 - 1) * (TRACK_HALF_W - 1.3);
      if (Math.abs(cx - laneX) < 1.8) cx = clamp(-laneX, -(TRACK_HALF_W - 1.3), TRACK_HALF_W - 1.3);
      const cz = spawnZ - 6;
      const cy = tpl === 'ascend' ? -cz * 0.12 : 0;

      if (tpl === 'herd') {
        // Wide glowing golden guide gate!
        const gate = new THREE.Group();
        const postMat = new THREE.MeshStandardMaterial({ color: 0xffdf78, emissive: 0xffaa22, emissiveIntensity: 0.75 });
        const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 3.2, 8), postMat);
        pL.position.set(-1.85, 1.6, 0);
        const pR = pL.clone(); pR.position.x = 1.85;
        const top = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.35, 0.35), postMat);
        top.position.set(0, 3.2, 0);
        gate.add(pL, pR, top);
        gate.position.set(cx * 0.8, cy, cz);
        mgScene.add(gate);
        collectibles.push({ mesh: gate, kind: 'gate', x: gate.position.x, z: cz, radius: 2.1, collected: false });
      } else if (tpl === 'build') {
        // Glowing golden build-socket on the track!
        const sock = new THREE.Mesh(
          new THREE.BoxGeometry(2.1, 0.55, 2.1),
          new THREE.MeshStandardMaterial({
            color: 0xffd966, emissive: 0xff9d1c, emissiveIntensity: 0.85,
            transparent: true, opacity: 0.88,
          })
        );
        sock.position.set(cx, cy + 0.35, cz);
        mgScene.add(sock);
        collectibles.push({ mesh: sock, kind: 'socket', x: cx, z: cz, radius: 1.55, collected: false });
      } else {
        // Glowing golden orb / item / boost ring
        const orb = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.68, 0),
          new THREE.MeshStandardMaterial({
            color: 0xffe478, emissive: 0xffb326, emissiveIntensity: 0.95, roughness: 0.2,
          })
        );
        orb.position.set(cx, cy + 1.15, cz);
        mgScene.add(orb);
        collectibles.push({ mesh: orb, kind: 'item', x: cx, z: cz, radius: 1.35, collected: false });
      }
    }
  }

  // ---- Telegraphed falling hail / fire / rock hazard ----
  function spawnFallingHazard() {
    if (!mgScene || !currentCfg) return;
    const tx = clamp(px + (Math.random() - 0.5) * 4.5, -(TRACK_HALF_W - 1), TRACK_HALF_W - 1);
    const tz = -16 - Math.random() * 14;
    const ty = currentCfg.template === 'ascend' ? -tz * 0.12 : 0;

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 1.35, 20),
      new THREE.MeshBasicMaterial({ color: 0xff453a, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(tx, ty + 0.08, tz);
    mgScene.add(ring);

    const rock = new THREE.Mesh(
      new THREE.SphereGeometry(0.75, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xff6b35, emissive: 0xff3b1f, emissiveIntensity: 0.8 })
    );
    rock.position.set(tx, ty + 18, tz);
    mgScene.add(rock);

    fallingHazards.push({ ring, rock, x: tx, z: tz, y: ty + 18, groundY: ty, hit: false });
  }

  function burstParticles(x, y, z, colorHex) {
    if (!mgScene) return;
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), mat);
      m.position.set(x, y, z);
      mgScene.add(m);
      particles.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 8,
        vy: 3 + Math.random() * 5,
        vz: (Math.random() - 0.5) * 8,
        life: 0.55,
      });
    }
  }

  function takeHit() {
    if (invulnTimer > 0 || state !== 'playing') return;
    hearts = Math.max(0, hearts - 1);
    invulnTimer = 1.15;
    shakeTimer = 0.32;
    speed = Math.max(12, speed * 0.68);
    if (currentCfg && currentCfg.template === 'escape') {
      pursuerGap = Math.max(1.5, pursuerGap - 3.6);
    }
    if (hitFlashEl) {
      hitFlashEl.classList.add('active');
      setTimeout(() => hitFlashEl.classList.remove('active'), 240);
    }
    burstParticles(px, py + 1.1, 0, 0xff5a45);
    updateHUD();
    if (hearts <= 0) {
      triggerFail('You were stopped — try again from the level');
    }
  }

  // ---- HUD Sync ----
  function updateHUD() {
    if (!currentCfg) return;
    const tpl = currentCfg.template;
    let progress = 0;
    let valText = '0';
    let unitText = 'M LEFT';

    if (tpl === 'runner' || tpl === 'escape' || tpl === 'sail' || tpl === 'ascend') {
      const rem = Math.max(0, Math.ceil(targetDist - forwardDist));
      progress = clamp(forwardDist / targetDist, 0, 1);
      valText = String(rem);
      unitText = tpl === 'ascend' ? 'M TO SUMMIT' : (tpl === 'sail' ? 'M TO SHORE' : 'M LEFT');
    } else if (tpl === 'gather') {
      progress = clamp(score / targetScore, 0, 1);
      valText = `${score}/${targetScore}`;
      unitText = (currentCfg.itemLabel || 'COLLECTED').toUpperCase();
    } else if (tpl === 'herd') {
      progress = clamp(score / targetScore, 0, 1);
      valText = `${score}/${targetScore}`;
      unitText = 'GATES';
    } else if (tpl === 'build') {
      progress = clamp(score / targetScore, 0, 1);
      valText = `${score}/${targetScore}`;
      unitText = (currentCfg.itemLabel || 'BUILT').toUpperCase();
    } else if (tpl === 'sling') {
      progress = clamp(score / targetScore, 0, 1);
      valText = `${score}/${targetScore}`;
      unitText = 'HITS';
    }

    if (gaugeValEl) gaugeValEl.textContent = valText;
    if (gaugeUnitEl) gaugeUnitEl.textContent = unitText;
    if (ringArc) {
      ringArc.style.strokeDashoffset = String(RING_CIRC * (1 - progress));
    }
    if (heartsEl) {
      heartsEl.textContent = '❤️'.repeat(hearts) + '🖤'.repeat(Math.max(0, 3 - hearts));
    }
    if (timerEl) {
      const sLeft = Math.max(0, Math.ceil(timeLeft));
      const m = Math.floor(sLeft / 60);
      const sec = String(sLeft % 60).padStart(2, '0');
      timerEl.textContent = `${m}:${sec}`;
      timerEl.classList.toggle('low', sLeft <= 10);
    }
    if (warnPill) {
      const showWarn = tpl === 'escape' && pursuerGap < 7.5;
      warnPill.classList.toggle('hidden', !showWarn);
      if (showWarn) warnPill.textContent = `⚠ ${(currentCfg.pursuerLabel || 'THREAT').toUpperCase()} CLOSING IN!`;
    }
  }

  // ---- State transitions ----
  function beginPlaying() {
    if (!active || state !== 'title') return;
    state = 'playing';
    if (titleCardEl) titleCardEl.classList.add('hidden');
    if (hudEl) hudEl.classList.remove('hidden');
    if (captionEl) captionEl.classList.remove('hidden');
    if (touchEl) touchEl.classList.remove('hidden');
    if (timingWrap) timingWrap.classList.toggle('hidden', currentCfg.template !== 'sling');
    if (btnAct) {
      btnAct.textContent = currentCfg.template === 'sling'
        ? '⚡ STRIKE'
        : (currentCfg.template === 'build' ? '🧱 PLACE' : '▲ JUMP');
    }
    // Seed initial action ahead of the player so the course is immediately alive
    spawnWave();
    for (const o of obstacles) o.z = -36;
    for (const c of collectibles) c.z = -26;
    spawnWave();
    updateHUD();
  }

  function triggerWin() {
    if (state === 'won' || state === 'failed') return;
    state = 'won';
    stateTimer = 0;
    clearInputs();
    playVictorySound();

    // Award Blessings (unless pure replay from Map)
    if (!isReplay) {
      const nextB = loadBlessings() + BLESSINGS_REWARD;
      saveBlessings(nextB);
      const badge = document.getElementById('blessings-count');
      if (badge) badge.textContent = String(nextB);
    }

    if (hudEl) hudEl.classList.add('hidden');
    if (touchEl) touchEl.classList.add('hidden');
    if (resPanel) resPanel.classList.remove('mg-fail-panel');
    if (resEyebrow) resEyebrow.textContent = `✦ STEP ${currentCfg.stepIndex + 1} COMPLETE · ${currentCfg.ref}`;
    if (resTitle) resTitle.textContent = currentCfg.title;
    if (resBody) {
      resBody.textContent = isReplay
        ? 'Challenge cleared! Returning to the level…'
        : `+${BLESSINGS_REWARD} Blessings earned · Next step unlocked!`;
    }
    if (resultCardEl) resultCardEl.classList.remove('hidden');
  }

  function triggerFail(reasonText) {
    if (state === 'won' || state === 'failed') return;
    state = 'failed';
    stateTimer = 0;
    clearInputs();

    if (hudEl) hudEl.classList.add('hidden');
    if (touchEl) touchEl.classList.add('hidden');
    if (resPanel) resPanel.classList.add('mg-fail-panel');
    if (resEyebrow) resEyebrow.textContent = `STEP ${currentCfg.stepIndex + 1} · ${currentCfg.ref}`;
    if (resTitle) resTitle.textContent = 'You Were Stopped';
    if (resBody) resBody.textContent = reasonText || 'You were stopped — try again from the level';
    if (resultCardEl) resultCardEl.classList.remove('hidden');
  }

  function finishAndExit() {
    const wasWin = state === 'won';
    const cbWin = callbacks.onWin;
    const cbFail = callbacks.onFail;
    active = false;
    state = 'idle';
    clearInputs();
    if (root) root.classList.add('hidden');
    if (hudEl) hudEl.classList.add('hidden');
    if (captionEl) captionEl.classList.add('hidden');
    if (touchEl) touchEl.classList.add('hidden');
    if (titleCardEl) titleCardEl.classList.add('hidden');
    if (resultCardEl) resultCardEl.classList.add('hidden');
    if (onActiveChange) onActiveChange(false);

    // Dispose scene references cleanly
    mgScene = null;
    mgCamera = null;
    obstacles = [];
    collectibles = [];
    fallingHazards = [];
    particles = [];

    if (wasWin) {
      if (cbWin) cbWin();
    } else {
      if (cbFail) cbFail();
    }
  }

  // ---- Launch a step mini-game ----
  function startForStep({ stepId, stepIndex, ref, onWin, onFail, replay = false }) {
    if (active) return false;
    const cfg = getStepMinigameConfig(levelId, stepId, stepIndex);
    if (ref) cfg.ref = ref;
    currentCfg = cfg;
    callbacks = { onWin, onFail };
    isReplay = !!replay;

    const diff = cfg.difficulty || 1;
    // Configure fair, exciting 30–55s parameters per template
    px = 0; pvx = 0; py = 0; pvy = 0; onGround = true;
    forwardDist = 0; score = 0; hearts = 3;
    invulnTimer = 0; shakeTimer = 0;
    spawnAccum = 0; fallAccum = 0;
    mgElapsed = 0; windForce = 0;
    pursuerGap = 15;
    timingPos = 0.5; timingDir = 1; slingCooldown = 0;

    if (cfg.template === 'runner') {
      baseSpeed = 23 + diff * 4.5;
      targetDist = Math.round(440 + diff * 95);
      maxTime = 38;
    } else if (cfg.template === 'escape') {
      baseSpeed = 24 + diff * 4.5;
      targetDist = Math.round(410 + diff * 90);
      maxTime = 38;
    } else if (cfg.template === 'sail') {
      baseSpeed = 22 + diff * 4.0;
      targetDist = Math.round(400 + diff * 85);
      maxTime = 40;
    } else if (cfg.template === 'ascend') {
      baseSpeed = 20 + diff * 3.8;
      targetDist = Math.round(370 + diff * 80);
      maxTime = 42;
    } else if (cfg.template === 'gather') {
      baseSpeed = 20 + diff * 3.5;
      targetScore = Math.round(11 + diff * 3);
      maxTime = 46;
    } else if (cfg.template === 'herd') {
      baseSpeed = 19 + diff * 3.2;
      targetScore = Math.round(9 + diff * 2.5);
      maxTime = 46;
    } else if (cfg.template === 'build') {
      baseSpeed = 19 + diff * 3.0;
      targetScore = Math.round(9 + diff * 2.8);
      maxTime = 48;
    } else if (cfg.template === 'sling') {
      baseSpeed = 0;
      targetScore = Math.round(6 + diff * 2);
      maxTime = 45;
      timingZoneWidth = clamp(0.30 - (diff - 1) * 0.14, 0.18, 0.30);
      timingZoneStart = 0.5 - timingZoneWidth / 2;
      if (timingZone) {
        timingZone.style.left = (timingZoneStart * 100) + '%';
        timingZone.style.width = (timingZoneWidth * 100) + '%';
      }
    }
    speed = baseSpeed;
    timeLeft = maxTime;

    buildScene(cfg);

    // Populate title card & caption bar (NO easier option per Jay's rule)
    if (tcEyebrow) tcEyebrow.textContent = `STEP ${stepIndex + 1} · ${cfg.ref.toUpperCase()}`;
    if (tcTitle) tcTitle.textContent = cfg.title;
    if (tcGoal) tcGoal.textContent = cfg.goal;
    if (tcControls) {
      tcControls.textContent = cfg.template === 'sling'
        ? 'A / D or Drag to Dodge · Space / ⚡ in Gold Zone to Strike · 3 Hits'
        : (cfg.template === 'build'
          ? 'A / D or Drag to Steer · Hit Gold Sockets (Space / 🧱 for Bonus) · 3 Hits'
          : 'A / D or Drag to Steer · Space / ▲ to Jump · 3 Hits');
    }
    if (capRefEl) capRefEl.textContent = cfg.ref.toUpperCase();
    if (capTitleEl) capTitleEl.textContent = cfg.title;
    if (capGoalEl) capGoalEl.textContent = cfg.goal;

    active = true;
    state = 'title';
    stateTimer = 0;
    clearInputs();
    if (root) root.classList.remove('hidden');
    if (titleCardEl) titleCardEl.classList.remove('hidden');
    if (resultCardEl) resultCardEl.classList.add('hidden');
    if (hudEl) hudEl.classList.add('hidden');
    if (captionEl) captionEl.classList.add('hidden');
    if (touchEl) touchEl.classList.add('hidden');

    if (onActiveChange) onActiveChange(true);
    return true;
  }

  // ---- Per-frame update & render on shared WebGLRenderer ----
  function updateAndRender(dt, renderer) {
    if (!active || !mgScene || !mgCamera) return;
    const stepDt = Math.min(dt, 0.05);
    mgElapsed += stepDt;

    if (state === 'title') {
      stateTimer += stepDt;
      // Gentle cinematic preview orbit behind character
      mgCamera.position.set(Math.sin(mgElapsed * 0.8) * 1.6, 3.6, 6.6);
      mgCamera.lookAt(0, 1.5, -14);
      if (stateTimer >= 2.2) beginPlaying();
      renderer.render(mgScene, mgCamera);
      return;
    }

    if (state === 'won' || state === 'failed') {
      stateTimer += stepDt;
      // Keep rendering the scene gently during victory/stopped banner
      renderer.render(mgScene, mgCamera);
      if (stateTimer >= 2.05) finishAndExit();
      return;
    }

    // ---- PLAYING ----
    const tpl = currentCfg.template;
    const diff = currentCfg.difficulty || 1;
    timeLeft -= stepDt;
    if (invulnTimer > 0) invulnTimer -= stepDt;
    if (shakeTimer > 0) shakeTimer -= stepDt;
    if (slingCooldown > 0) slingCooldown -= stepDt;

    // Speed recovery
    speed = lerp(speed, baseSpeed, stepDt * 1.8);

    // Subtle cross-wind gusts in sail / herd / ascend
    if (tpl === 'sail' || tpl === 'herd' || tpl === 'ascend') {
      windForce = Math.sin(mgElapsed * 1.3) * (1.2 + diff * 0.8);
    } else {
      windForce = 0;
    }

    // Horizontal steering (smooth carving like the YouTube short!)
    let steerInput = 0;
    if (keys.left) steerInput -= 1;
    if (keys.right) steerInput += 1;
    if (dragging && Math.abs(dragSteer) > 0.01) steerInput += dragSteer;
    steerInput = clamp(steerInput, -1.5, 1.5);

    const steerAccel = 34;
    pvx = lerp(pvx, steerInput * 10.5 + windForce * 0.55, Math.min(1, stepDt * 11));
    px = clamp(px + pvx * stepDt, -(TRACK_HALF_W - 0.55), TRACK_HALF_W - 0.55);

    // Jump / Action
    if (actQueued) {
      actQueued = false;
      if (tpl === 'sling') {
        if (slingCooldown <= 0) {
          slingCooldown = 0.42;
          const inZone = timingPos >= timingZoneStart && timingPos <= (timingZoneStart + timingZoneWidth);
          if (inZone) {
            score++;
            playChime();
            burstParticles(0, 5.5, -26, 0xffe478);
            if (bossTarget) {
              bossTarget.rotation.z = (Math.random() - 0.5) * 0.25;
            }
            if (score >= targetScore) {
              triggerWin();
              renderer.render(mgScene, mgCamera);
              return;
            }
          } else {
            // Missed timing: small shake warning
            shakeTimer = 0.16;
          }
        }
      } else if (onGround && tpl !== 'sail') {
        pvy = 11.4;
        onGround = false;
      }
    }

    // Gravity
    if (!onGround) {
      pvy -= 28.5 * stepDt;
      py += pvy * stepDt;
      if (py <= 0) { py = 0; pvy = 0; onGround = true; }
    }

    // Advance forward distance & scroll track
    const moveZ = speed * stepDt;
    forwardDist += moveZ;

    if (moveZ > 0) {
      for (const seg of trackSegments) {
        seg.position.z += moveZ;
        if (seg.position.z > 20) {
          seg.position.z -= trackSegments.length * 14;
        }
        if (tpl === 'ascend') {
          seg.position.y = -seg.position.z * 0.12;
        }
      }
    }

    // Update Sling timing bar & boss animation
    if (tpl === 'sling') {
      const barSpeed = 0.92 + diff * 0.34;
      timingPos += timingDir * barSpeed * stepDt;
      if (timingPos >= 0.98) { timingPos = 0.98; timingDir = -1; }
      if (timingPos <= 0.02) { timingPos = 0.02; timingDir = 1; }
      if (timingCursor) timingCursor.style.left = (timingPos * 100) + '%';
      if (bossTarget) {
        bossTarget.rotation.z = lerp(bossTarget.rotation.z, 0, stepDt * 6);
        const crest = bossTarget.getObjectByName('crest');
        if (crest) crest.rotation.y += stepDt * 2.4;
      }
    }

    // Update Escape pursuer wall
    if (tpl === 'escape' && pursuerMesh) {
      // Pursuer steadily pressures you unless you keep speed up
      pursuerGap += (speed - (baseSpeed - 0.6)) * stepDt * 0.25 - (0.35 + diff * 0.15) * stepDt;
      pursuerGap = clamp(pursuerGap, 0.5, 19);
      pursuerMesh.position.z = pursuerGap;
      pursuerMesh.position.y = Math.sin(mgElapsed * 6) * 0.22;
      if (pursuerGap <= 1.2) {
        triggerFail('The pursuing surge caught up — try again from the level');
        renderer.render(mgScene, mgCamera);
        return;
      }
    }

    // Spawn waves & telegraphed falling hazards
    const waveInterval = tpl === 'sling'
      ? Math.max(0.75, 1.35 - (diff - 1) * 0.4)
      : Math.max(0.55, 1.02 - (diff - 1) * 0.35);
    spawnAccum += stepDt;
    if (spawnAccum >= waveInterval) {
      spawnAccum = 0;
      spawnWave();
    }

    fallAccum += stepDt;
    if (fallAccum >= Math.max(1.5, 2.6 - (diff - 1) * 0.7)) {
      fallAccum = 0;
      spawnFallingHazard();
    }

    // Update obstacles & check collisions
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const o = obstacles[i];
      o.z += (moveZ + o.vz * stepDt);
      o.x += o.vx * stepDt;
      if (o.kind === 'patrol' && Math.abs(o.x) > TRACK_HALF_W - 0.9) {
        o.vx *= -1;
        o.x = clamp(o.x, -(TRACK_HALF_W - 0.9), TRACK_HALF_W - 0.9);
      }
      const slopeY = tpl === 'ascend' ? -o.z * 0.12 : 0;
      o.mesh.position.x = o.x;
      o.mesh.position.z = o.z;
      o.mesh.position.y = slopeY + (o.kind === 'boulder' ? 1.05 : (o.kind === 'jumpbar' ? 0.4 : 0));
      if (o.kind === 'boulder') o.mesh.rotation.x += stepDt * 6.5;

      // Hitbox check near player (z=0)
      if (!o.hit && Math.abs(o.z) < 1.15 && Math.abs(o.x - px) < (o.halfW + 0.48)) {
        // Jumpable bars can be cleared by jumping!
        if (!(o.kind === 'jumpbar' && py > 0.78)) {
          o.hit = true;
          takeHit();
        }
      }

      if (o.z > 14) {
        mgScene.remove(o.mesh);
        obstacles.splice(i, 1);
      }
    }

    // Update falling hazards
    for (let i = fallingHazards.length - 1; i >= 0; i--) {
      const fh = fallingHazards[i];
      fh.z += moveZ * 0.65;
      fh.y -= 17.5 * stepDt;
      const gY = tpl === 'ascend' ? -fh.z * 0.12 : 0;
      fh.ring.position.set(fh.x, gY + 0.08, fh.z);
      fh.rock.position.set(fh.x, Math.max(gY + 0.6, fh.y), fh.z);
      const scale = clamp(1.2 - (fh.y - gY) / 22, 0.35, 1.25);
      fh.ring.scale.setScalar(scale);

      if (fh.y <= gY + 0.85) {
        if (!fh.hit && Math.hypot(fh.x - px, fh.z) < 1.65 && py < 1.4) {
          fh.hit = true;
          takeHit();
        } else {
          burstParticles(fh.x, gY + 0.5, fh.z, 0xff9f40);
        }
        mgScene.remove(fh.ring);
        mgScene.remove(fh.rock);
        fallingHazards.splice(i, 1);
      }
    }

    // Update collectibles / gates / build sockets
    for (let i = collectibles.length - 1; i >= 0; i--) {
      const c = collectibles[i];
      c.z += moveZ;
      const slopeY = tpl === 'ascend' ? -c.z * 0.12 : 0;
      c.mesh.position.z = c.z;
      c.mesh.position.y = slopeY + (c.kind === 'item' ? 1.15 + Math.sin(mgElapsed * 5 + i) * 0.2 : (c.kind === 'socket' ? 0.35 : 0));
      if (c.kind === 'item') c.mesh.rotation.y += stepDt * 3.0;

      const checkZ = tpl === 'herd' ? -3.4 : 0;
      if (!c.collected && Math.abs(c.z - checkZ) < 1.35 && Math.abs(c.x - px) < c.radius) {
        c.collected = true;
        playChime();
        burstParticles(c.x, slopeY + 1.2, c.z, 0xffe478);

        if (tpl === 'gather' || tpl === 'herd' || tpl === 'build') {
          score++;
          if (score >= targetScore) {
            triggerWin();
            renderer.render(mgScene, mgCamera);
            return;
          }
        } else {
          // Bonus speed boost in runner / escape / sail / ascend!
          speed = Math.min(baseSpeed * 1.28, speed + 3.2);
          if (tpl === 'escape') pursuerGap = Math.min(18, pursuerGap + 1.6);
        }
        mgScene.remove(c.mesh);
        collectibles.splice(i, 1);
        continue;
      }

      if (c.z > 12) {
        mgScene.remove(c.mesh);
        collectibles.splice(i, 1);
      }
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= stepDt;
      p.vy -= 14 * stepDt;
      p.mesh.position.x += p.vx * stepDt;
      p.mesh.position.y += p.vy * stepDt;
      p.mesh.position.z += p.vz * stepDt;
      p.mesh.scale.setScalar(Math.max(0.01, p.life * 1.8));
      if (p.life <= 0) {
        mgScene.remove(p.mesh);
        particles.splice(i, 1);
      }
    }

    // Animate player character & carving lean
    if (playerRoot) {
      const waveBob = tpl === 'sail' ? Math.sin(mgElapsed * 4.5) * 0.16 : 0;
      playerRoot.position.set(px, py + waveBob, 0);
      playerRoot.rotation.z = lerp(playerRoot.rotation.z, -pvx * 0.032, stepDt * 12);
      playerRoot.rotation.y = lerp(playerRoot.rotation.y, -pvx * 0.018, stepDt * 10);
      // Flash during invulnerability frames
      playerRoot.visible = invulnTimer <= 0 || Math.floor(invulnTimer * 18) % 2 === 0;

      // Animate legs & arms from buildHumanRig
      if (playerRig && tpl !== 'sail') {
        const stride = Math.sin(mgElapsed * 14) * (tpl === 'sling' ? 0.25 : 0.72);
        if (playerRig.legL) playerRig.legL.rotation.x = stride;
        if (playerRig.legR) playerRig.legR.rotation.x = -stride;
        if (playerRig.armL) playerRig.armL.rotation.x = -stride * 0.75;
        if (playerRig.armR) playerRig.armR.rotation.x = stride * 0.75;
      }
    }

    // Animate flock ahead of player in Herd
    if (flockGroup) {
      flockGroup.position.x = lerp(flockGroup.position.x, px, stepDt * 7);
      flockGroup.children.forEach((a, idx) => {
        const s = Math.sin(mgElapsed * 12 + idx) * 0.55;
        if (a.userData.legs) {
          a.userData.legs[0].rotation.x = s;
          a.userData.legs[1].rotation.x = -s;
          a.userData.legs[2].rotation.x = -s;
          a.userData.legs[3].rotation.x = s;
        }
      });
    }

    // Close third-person chase camera with dynamic banking & shake
    const camShakeX = shakeTimer > 0 ? (Math.random() - 0.5) * 0.45 : 0;
    const camShakeY = shakeTimer > 0 ? (Math.random() - 0.5) * 0.35 : 0;
    mgCamera.position.x = lerp(mgCamera.position.x, px * 0.68, stepDt * 9) + camShakeX;
    mgCamera.position.y = lerp(mgCamera.position.y, 3.6 + py * 0.35, stepDt * 8) + camShakeY;
    mgCamera.position.z = tpl === 'sling' ? 7.4 : 6.0;
    mgCamera.lookAt(px * 0.45, 1.55 + (tpl === 'ascend' ? 1.8 : 0), -18);

    // Check distance-based win conditions
    if ((tpl === 'runner' || tpl === 'escape' || tpl === 'sail' || tpl === 'ascend') && forwardDist >= targetDist) {
      triggerWin();
      renderer.render(mgScene, mgCamera);
      return;
    }

    // Check timer expiration
    if (timeLeft <= 0) {
      triggerFail('Time ran out — try again from the level');
      renderer.render(mgScene, mgCamera);
      return;
    }

    updateHUD();
    renderer.render(mgScene, mgCamera);
  }

  function resize(w, h) {
    if (mgCamera) {
      mgCamera.aspect = w / h;
      mgCamera.updateProjectionMatrix();
    }
  }

  const api = {
    isActive: () => active,
    getState: () => ({
      active,
      state,
      levelId,
      stepId: currentCfg ? currentCfg.id : null,
      template: currentCfg ? currentCfg.template : null,
      title: currentCfg ? currentCfg.title : null,
      hearts,
      score,
      targetScore,
      forwardDist: Math.round(forwardDist),
      targetDist,
      timeLeft: Math.round(timeLeft),
    }),
    startForStep,
    updateAndRender,
    resize,
    // Debug / verification helpers
    skipTitleCard: () => { if (active && state === 'title') beginPlaying(); },
    forceWin: () => { if (active) { if (state === 'title') beginPlaying(); triggerWin(); finishAndExit(); } },
    forceFail: () => { if (active) { if (state === 'title') beginPlaying(); triggerFail('You were stopped — try again from the level'); finishAndExit(); } },
  };

  window.__MINIGAME__ = api;
  return api;
}
