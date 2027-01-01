// ============================================================================
// THE BOOK — 3D Action-Adventure Difficulty, Vitality Hearts, Hazards & Parkour
// (Levels 5–40: Telegraphed Lightning, Rolling Boulders, Patrolling Sentries,
//  and 3D Parkour Stepping-Stones registered directly into world.colliders)
// ============================================================================

import * as THREE from 'three';
import { showMasteryToast } from './mastery.js?v=38';

const LIGHTNING_LEVELS = new Set([5, 12, 13, 14, 29, 30, 39, 40]);
const BOULDER_LEVELS = new Set([7, 16, 17, 18, 20, 24, 28, 32]);
const SENTRY_LEVELS = new Set([9, 10, 11, 12, 17, 19, 23, 24, 31, 33, 34, 37, 38, 39]);

let sharedCtx = null;
function getAudioCtx() {
  if (sharedCtx) return sharedCtx;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  try { sharedCtx = new Ctx(); } catch { return null; }
  return sharedCtx;
}

function playActionSfx(kind, audio) {
  if (audio && typeof audio.isMuted === 'function' && audio.isMuted()) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    if (kind === 'hit') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(62, now + 0.22);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.27);
    } else if (kind === 'warn') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.18);
      g.gain.setValueAtTime(0.07, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.22);
    } else if (kind === 'thunder') {
      const bufSize = Math.floor(ctx.sampleRate * 0.45);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, now);
      filter.frequency.exponentialRampToValueAtTime(95, now + 0.42);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      src.connect(filter); filter.connect(g); g.connect(ctx.destination);
      src.start(now);
    } else if (kind === 'heal') {
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        const t0 = now + i * 0.06;
        osc.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.11, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(t0); osc.stop(t0 + 0.26);
      });
    } else if (kind === 'knockout') {
      [260, 210, 165].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        const t0 = now + i * 0.11;
        osc.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(0.11, t0);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(t0); osc.stop(t0 + 0.26);
      });
    }
  } catch {
    // Ignore audio context restrictions
  }
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getSentryEraPalette(levelId) {
  if (levelId >= 9 && levelId <= 12) {
    // Egypt
    return { tunic: 0xf0e4c8, armor: 0xc99a3c, shield: 0x245880, helm: 0xd8a840, plume: 0x2b6285 };
  }
  if (levelId >= 31 && levelId <= 34) {
    // Assyria / Babylon / Persia
    return { tunic: 0x3a4d78, armor: 0xb88b3a, shield: 0x8f2e2b, helm: 0xc29842, plume: 0xc93838 };
  }
  if (levelId >= 37 && levelId <= 39) {
    // Roman
    return { tunic: 0x9c2828, armor: 0xaab0b8, shield: 0x8f1f1f, helm: 0xb6bcc4, plume: 0xd93030 };
  }
  // Philistine / Canaanite / Iron Age
  return { tunic: 0x4c443e, armor: 0x947340, shield: 0x6e3a28, helm: 0x8a6d3b, plume: 0xb83828 };
}

function buildSentryMesh(palette) {
  const root = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc68e62, roughness: 0.75 });
  const tunicMat = new THREE.MeshStandardMaterial({ color: palette.tunic, roughness: 0.85 });
  const armorMat = new THREE.MeshStandardMaterial({ color: palette.armor, roughness: 0.35, metalness: 0.65 });
  const shieldMat = new THREE.MeshStandardMaterial({ color: palette.shield, roughness: 0.45, metalness: 0.4 });
  const helmMat = new THREE.MeshStandardMaterial({ color: palette.helm, roughness: 0.32, metalness: 0.7 });
  const plumeMat = new THREE.MeshStandardMaterial({ color: palette.plume, roughness: 0.8 });
  const shaftMat = new THREE.MeshStandardMaterial({ color: 0x5c3c22, roughness: 0.88 });

  const body = new THREE.Group();
  root.add(body);

  // Legs
  const legGeo = new THREE.CylinderGeometry(0.10, 0.085, 0.72, 8);
  const legL = new THREE.Mesh(legGeo, skinMat);
  legL.position.set(-0.14, 0.36, 0);
  body.add(legL);
  const legR = new THREE.Mesh(legGeo, skinMat);
  legR.position.set(0.14, 0.36, 0);
  body.add(legR);

  // Tunic & Breastplate
  const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.82, 10), tunicMat);
  tunic.position.y = 0.92;
  tunic.castShadow = true;
  body.add(tunic);

  const cuirass = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.30), armorMat);
  cuirass.position.y = 1.12;
  cuirass.castShadow = true;
  body.add(cuirass);

  // Head + Era Helmet + Plume
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), skinMat);
  head.position.y = 1.56;
  body.add(head);

  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.205, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), helmMat);
  helm.position.y = 1.58;
  body.add(helm);

  const plume = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.32), plumeMat);
  plume.position.set(0, 1.78, -0.02);
  body.add(plume);

  // Shield on left arm
  const shield = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.46), shieldMat);
  shield.position.set(-0.32, 1.04, 0.14);
  shield.rotation.y = 0.28;
  shield.castShadow = true;
  body.add(shield);

  // Spear in right hand
  const spear = new THREE.Group();
  spear.position.set(0.32, 1.05, 0.12);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 2.35, 6), shaftMat);
  shaft.position.y = 0.3;
  spear.add(shaft);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 6), armorMat);
  tip.position.y = 1.55;
  spear.add(tip);
  spear.rotation.x = 0.18;
  body.add(spear);

  // Visible Glowing Ground Sight-Cone projecting along local +Z
  const coneLen = 7.8;
  const coneHalfAngle = 0.48; // ~27.5 deg
  const coneGeo = new THREE.BufferGeometry();
  const segs = 12;
  const verts = [];
  for (let i = 0; i < segs; i++) {
    const a0 = -coneHalfAngle + (i / segs) * coneHalfAngle * 2;
    const a1 = -coneHalfAngle + ((i + 1) / segs) * coneHalfAngle * 2;
    verts.push(0, 0.14, 0.35);
    verts.push(Math.sin(a0) * coneLen, 0.14, Math.cos(a0) * coneLen);
    verts.push(Math.sin(a1) * coneLen, 0.14, Math.cos(a1) * coneLen);
  }
  coneGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  coneGeo.computeVertexNormals();

  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xff5a36,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const coneMesh = new THREE.Mesh(coneGeo, coneMat);
  root.add(coneMesh);

  // Crisp edge outline for the sight-cone
  const edgePts = [new THREE.Vector3(0, 0.18, 0.35)];
  for (let i = 0; i <= segs; i++) {
    const a = -coneHalfAngle + (i / segs) * coneHalfAngle * 2;
    edgePts.push(new THREE.Vector3(Math.sin(a) * coneLen, 0.18, Math.cos(a) * coneLen));
  }
  edgePts.push(new THREE.Vector3(0, 0.18, 0.35));
  const edgeGeo = new THREE.BufferGeometry().setFromPoints(edgePts);
  const edgeMat = new THREE.LineBasicMaterial({ color: 0xff9b5e, transparent: true, opacity: 0.72 });
  const coneOutline = new THREE.Line(edgeGeo, edgeMat);
  root.add(coneOutline);

  return { root, body, legL, legR, coneMat, edgeMat, coneLen, coneHalfAngle };
}

function buildLightningBoltMesh() {
  const group = new THREE.Group();
  const boltMat = new THREE.MeshBasicMaterial({ color: 0xe6f8ff, transparent: true, opacity: 0.96 });
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0x6cd8ff,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  // Jagged 7-segment bolt from y = 26 down to y = 0
  let px = 0, pz = 0;
  const steps = 7;
  for (let i = 0; i < steps; i++) {
    const y0 = 26 * (1 - i / steps);
    const y1 = 26 * (1 - (i + 1) / steps);
    const nx = i === steps - 1 ? 0 : (Math.random() - 0.5) * 2.2;
    const nz = i === steps - 1 ? 0 : (Math.random() - 0.5) * 2.2;
    const p0 = new THREE.Vector3(px, y0, pz);
    const p1 = new THREE.Vector3(nx, y1, nz);
    const dir = new THREE.Vector3().subVectors(p1, p0);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);

    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, len, 6), boltMat);
    core.position.copy(mid);
    core.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    group.add(core);

    const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.48, len, 6), glowMat);
    glow.position.copy(mid);
    glow.quaternion.copy(core.quaternion);
    group.add(glow);

    px = nx; pz = nz;
  }

  const flashLight = new THREE.PointLight(0x9ee6ff, 9.0, 26, 1.4);
  flashLight.position.set(0, 3.2, 0);
  group.add(flashLight);

  return { group, boltMat, glowMat, flashLight };
}

export function createActionHazardsSystem({
  levelId,
  cfg,
  scene,
  player,
  world,
  story,
  audio,
  waterLevel = -1.35,
  walkRadius = 128,
}) {
  const rand = mulberry32(Number(levelId) * 9137 + 4219);
  const getTerrainHeight = world.getTerrainHeight;
  const colliders = world.colliders || [];
  const buildingInfos = world.buildingInfos || [];
  const spawn = cfg.spawn || { x: -18, z: 26 };
  const storyPoints = cfg.points || [];

  const root = new THREE.Group();
  scene.add(root);

  // ==========================================================================
  // 1. Vitality Hearts HUD (❤️❤️❤️), Damage Vignette & Knockout Banner
  // ==========================================================================
  const MAX_HEARTS = 3;
  let hearts = MAX_HEARTS;
  let knockouts = 0;
  let invulnTimer = 0;
  let vignetteTimer = 0;
  let bannerTimer = 0;

  let heartsEl = document.getElementById('vitality-hearts');
  if (!heartsEl) {
    const statusRow = document.querySelector('.hud-status-row');
    if (statusRow) {
      heartsEl = document.createElement('div');
      heartsEl.id = 'vitality-hearts';
      heartsEl.className = 'vitality-hearts';
      heartsEl.setAttribute('aria-label', 'Vitality: 3 of 3 hearts');
      heartsEl.title = 'Vitality Hearts — Auto-collect Blessings or Scrolls to restore hearts';
      statusRow.insertBefore(heartsEl, statusRow.firstChild);
    }
  }

  let vignetteEl = document.getElementById('damage-vignette');
  if (!vignetteEl) {
    vignetteEl = document.createElement('div');
    vignetteEl.id = 'damage-vignette';
    vignetteEl.className = 'damage-vignette';
    vignetteEl.setAttribute('aria-hidden', 'true');
    document.body.appendChild(vignetteEl);
  }

  let bannerEl = document.getElementById('knockout-banner');
  if (!bannerEl) {
    bannerEl = document.createElement('div');
    bannerEl.id = 'knockout-banner';
    bannerEl.className = 'knockout-banner hidden';
    bannerEl.setAttribute('role', 'status');
    bannerEl.setAttribute('aria-live', 'polite');
    document.body.appendChild(bannerEl);
  }

  function renderHearts(pulseClass = '') {
    if (!heartsEl) return;
    let html = '';
    for (let i = 0; i < MAX_HEARTS; i++) {
      html += i < hearts
        ? '<span class="vh-heart full" aria-hidden="true">&#10084;&#65039;</span>'
        : '<span class="vh-heart lost" aria-hidden="true">&#129293;</span>';
    }
    heartsEl.innerHTML = html;
    heartsEl.setAttribute('aria-label', `Vitality: ${hearts} of ${MAX_HEARTS} hearts`);
    heartsEl.classList.remove('pulse-hit', 'pulse-heal');
    if (pulseClass) {
      void heartsEl.offsetWidth;
      heartsEl.classList.add(pulseClass);
    }
  }
  renderHearts();

  function getLastCheckpoint() {
    const done = story && typeof story.getCompletedSteps === 'function' ? story.getCompletedSteps() : 0;
    if (done > 0 && storyPoints[done - 1]) {
      const pt = storyPoints[done - 1];
      // Offset slightly from step center so player stands cleanly on ground
      const tx = pt.x + 2.2;
      const tz = pt.z + 2.2;
      return { x: tx, z: tz, y: getTerrainHeight(tx, tz) };
    }
    return { x: spawn.x, z: spawn.z, y: getTerrainHeight(spawn.x, spawn.z) };
  }

  function healHeart() {
    if (hearts >= MAX_HEARTS) return false;
    hearts = Math.min(MAX_HEARTS, hearts + 1);
    renderHearts('pulse-heal');
    playActionSfx('heal', audio);
    showMasteryToast('❤️ Vitality Restored!', 'heal');
    return true;
  }

  // Auto-heal +1 Heart whenever a Blessing pickup or Hidden Golden Scroll is collected
  const onBlessingsChanged = (e) => {
    const d = e && e.detail ? e.detail : {};
    const delta = typeof d.delta === 'number' ? d.delta : 1;
    if (delta > 0 && (d.source === 'harvest' || d.source === 'scroll' || d.source === undefined)) {
      healHeart();
    }
  };
  window.addEventListener('thebook:blessings-changed', onBlessingsChanged);

  function takeDamage(srcX, srcZ, label = 'Hazard') {
    if (invulnTimer > 0) return false;
    hearts = Math.max(0, hearts - 1);
    invulnTimer = 1.6;
    vignetteTimer = 0.45;
    if (vignetteEl) vignetteEl.classList.add('active');
    renderHearts('pulse-hit');

    // Gentle physical knockback away from hazard source
    const pos = player.root.position;
    let dx = pos.x - srcX;
    let dz = pos.z - srcZ;
    const len = Math.hypot(dx, dz) || 1;
    dx /= len; dz /= len;
    const kb = 2.6;
    if (player.isMounted && player.isMounted() && player.dismount) {
      // Gently nudge mounted player back safely without teleporting inside walls
      const nx = pos.x + dx * kb;
      const nz = pos.z + dz * kb;
      if (Math.hypot(nx, nz) < walkRadius - 2) {
        pos.x = nx;
        pos.z = nz;
      }
    } else {
      const nx = pos.x + dx * kb;
      const nz = pos.z + dz * kb;
      if (Math.hypot(nx, nz) < walkRadius - 2) {
        pos.x = nx;
        pos.z = nz;
        pos.y = Math.max(pos.y, getTerrainHeight(nx, nz));
      }
    }

    if (hearts <= 0) {
      knockouts += 1;
      hearts = MAX_HEARTS;
      invulnTimer = 2.2;
      renderHearts('pulse-heal');
      playActionSfx('knockout', audio);

      if (player.isMounted && player.isMounted() && player.dismount) {
        player.dismount();
      }
      const cp = getLastCheckpoint();
      player.root.position.set(cp.x, cp.y, cp.z);

      if (bannerEl) {
        bannerEl.textContent = 'Steadfast! Returning to your last checkpoint…';
        bannerEl.classList.remove('hidden');
        bannerTimer = 3.2;
      }
    } else {
      playActionSfx('hit', audio);
      showMasteryToast(`⚠️ Hit by ${label}! (${hearts}/${MAX_HEARTS} ❤️)`, 'warn');
    }
    return true;
  }

  // Helper: check if (x, z) is outside spawn, story step safe zones, water, and buildings
  function isSafeForHazard(x, z, minSpawnDist = 11, minStepDist = 7.5, checkBuildings = true) {
    if (Math.hypot(x, z) > Math.min(walkRadius - 10, 74)) return false;
    if (Math.hypot(x - spawn.x, z - spawn.z) < minSpawnDist) return false;
    const y = getTerrainHeight(x, z);
    if (y < waterLevel + 0.35) return false;
    for (const pt of storyPoints) {
      if (Math.hypot(x - pt.x, z - pt.z) < minStepDist) return false;
    }
    if (checkBuildings) {
      for (const c of colliders) {
        if (x >= c.minX - 1.4 && x <= c.maxX + 1.4 && z >= c.minZ - 1.4 && z <= c.maxZ + 1.4) {
          return false;
        }
      }
    }
    return true;
  }

  // ==========================================================================
  // 2. 3D Parkour Stepping-Stones & Climbable Stone Ledge Pillars (ALL L5–L40)
  // ==========================================================================
  const parkourCourses = [];
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x9b8c76, roughness: 0.90 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0xc8b596, roughness: 0.80 });
  const brazierMat = new THREE.MeshStandardMaterial({ color: 0xffb84d, emissive: 0xff8c1a, emissiveIntensity: 1.4 });

  const desiredCourses = 3;
  const courseAngles = [0.65, 2.75, 4.85];
  for (let ci = 0; ci < desiredCourses; ci++) {
    let placed = false;
    for (let attempt = 0; attempt < 28 && !placed; attempt++) {
      const ang = courseAngles[ci] + (rand() - 0.5) * 1.1;
      const dist = 20 + rand() * 30;
      const sx = Math.cos(ang) * dist;
      const sz = Math.sin(ang) * dist;
      const dirAng = ang + Math.PI * 0.5 + (rand() - 0.5) * 0.5;
      const dx = Math.cos(dirAng);
      const dz = Math.sin(dirAng);

      // 4 ascending stone pillars spaced 2.75m apart (easy, fun jumpable parkour!)
      const stepCount = 4;
      let ok = true;
      const pts = [];
      for (let s = 0; s < stepCount; s++) {
        const px = sx + dx * s * 2.75;
        const pz = sz + dz * s * 2.75;
        if (!isSafeForHazard(px, pz, 10, 6.8, true)) { ok = false; break; }
        pts.push({ x: px, z: pz, y: getTerrainHeight(px, pz) });
      }
      if (!ok) continue;

      const baseRefY = pts[0].y;
      const pillars = [];
      for (let s = 0; s < stepCount; s++) {
        const p = pts[s];
        const topY = baseRefY + 0.68 + s * 0.82; // +0.68, +1.50, +2.32, +3.14 (each step easily jumpable!)
        const bottomY = Math.min(p.y - 0.8, baseRefY - 0.8);
        const h = Math.max(0.6, topY - bottomY);
        const size = s === stepCount - 1 ? 2.45 : 1.95;

        const colMesh = new THREE.Mesh(new THREE.BoxGeometry(size * 0.88, h, size * 0.88), stoneMat);
        colMesh.position.set(p.x, bottomY + h * 0.5, p.z);
        colMesh.castShadow = true;
        colMesh.receiveShadow = true;
        root.add(colMesh);

        const capMesh = new THREE.Mesh(new THREE.BoxGeometry(size, 0.22, size), capMat);
        capMesh.position.set(p.x, topY - 0.11, p.z);
        capMesh.castShadow = true;
        capMesh.receiveShadow = true;
        root.add(capMesh);

        // Register directly into world.colliders so player physically jumps stone-to-stone!
        const half = size * 0.5;
        colliders.push({
          minX: p.x - half,
          maxX: p.x + half,
          minZ: p.z - half,
          maxZ: p.z + half,
          bottomY,
          topY,
          isParkour: true,
        });

        pillars.push({ x: p.x, z: p.z, topY, size });
      }

      // Warm golden beacon stone on the summit pillar corner so players spot parkour routes
      const summit = pillars[pillars.length - 1];
      const ember = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), brazierMat);
      ember.position.set(summit.x + summit.size * 0.36, summit.topY + 0.32, summit.z + summit.size * 0.36);
      root.add(ember);

      parkourCourses.push({ pillars, summit, ember });
      placed = true;
    }
  }

  // Pick a high scroll spot: prefer a climbable building rooftop or a parkour summit pillar!
  function getHighScrollSpot() {
    const climbable = buildingInfos.filter((b) => b && b.climbable && typeof b.roofY === 'number');
    if (climbable.length > 0 && (Number(levelId) % 2 === 0 || parkourCourses.length === 0)) {
      const b = climbable[Number(levelId) % climbable.length];
      return { x: b.x, y: b.roofY + 0.95, z: b.z, kind: 'rooftop' };
    }
    if (parkourCourses.length > 0) {
      const s = parkourCourses[0].summit;
      return { x: s.x, y: s.topY + 0.95, z: s.z, kind: 'parkour' };
    }
    return null;
  }

  // ==========================================================================
  // 3. Telegraphed 3D Lightning Strikes (Storm / Divine-Power Levels)
  // ==========================================================================
  const hasLightning = LIGHTNING_LEVELS.has(Number(levelId));
  const lightningEvents = [];
  let lightningCooldown = 3.2;

  function spawnLightningStrike(tx, tz) {
    const ty = getTerrainHeight(tx, tz) + 0.14;
    const ringGeo = new THREE.RingGeometry(0.45, 2.85, 28);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffc845,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.set(tx, ty, tz);
    ring.scale.setScalar(0.25);
    root.add(ring);

    const outerGeo = new THREE.RingGeometry(2.72, 2.95, 28);
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0x7ae5ff,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const outer = new THREE.Mesh(outerGeo, outerMat);
    outer.rotation.x = -Math.PI * 0.5;
    outer.position.set(tx, ty + 0.03, tz);
    root.add(outer);

    playActionSfx('warn', audio);

    lightningEvents.push({
      x: tx,
      y: ty,
      z: tz,
      age: 0,
      telegraphDur: 1.7,
      struck: false,
      bolt: null,
      ring,
      ringMat,
      outer,
      outerMat,
    });
  }

  // ==========================================================================
  // 4. Rolling 3D Stone Boulders (Mountain / Canyon / Siege Levels)
  // ==========================================================================
  const hasBoulders = BOULDER_LEVELS.has(Number(levelId));
  const boulders = [];
  if (hasBoulders) {
    const boulderMat = new THREE.MeshStandardMaterial({ color: 0x7d7060, roughness: 0.94, flatShading: true });
    const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.34, depthWrite: false });
    const dustMat = new THREE.MeshBasicMaterial({ color: 0xd9c29e, transparent: true, opacity: 0.42, depthWrite: false });

    const laneCount = 3;
    for (let bi = 0; bi < laneCount; bi++) {
      let sx = 0, sz = 0, ex = 0, ez = 0, found = false;
      for (let attempt = 0; attempt < 30 && !found; attempt++) {
        const ang = (bi / laneCount) * Math.PI * 2 + 0.4 + (rand() - 0.5) * 0.8;
        const r = 18 + rand() * 24;
        const cx = Math.cos(ang) * r;
        const cz = Math.sin(ang) * r;
        const laneAng = ang + Math.PI * 0.5;
        const halfLen = 11.5;
        const ax = cx - Math.cos(laneAng) * halfLen;
        const az = cz - Math.sin(laneAng) * halfLen;
        const bx = cx + Math.cos(laneAng) * halfLen;
        const bz = cz + Math.sin(laneAng) * halfLen;
        if (isSafeForHazard(ax, az, 10, 6.2, true) && isSafeForHazard(cx, cz, 10, 6.2, true) && isSafeForHazard(bx, bz, 10, 6.2, true)) {
          sx = ax; sz = az; ex = bx; ez = bz;
          found = true;
        }
      }
      if (!found) continue;

      const radius = 1.12;
      const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(radius, 1), boulderMat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);

      const shadow = new THREE.Mesh(new THREE.CircleGeometry(radius * 1.08, 16), shadowMat);
      shadow.rotation.x = -Math.PI * 0.5;
      root.add(shadow);

      const dust = [];
      for (let d = 0; d < 3; d++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.32, 6, 6), dustMat);
        root.add(puff);
        dust.push(puff);
      }

      boulders.push({
        sx, sz, ex, ez,
        radius,
        t: bi / laneCount,
        speed: 0.24 + (bi % 2) * 0.05,
        mesh,
        shadow,
        dust,
      });
    }
  }

  // ==========================================================================
  // 5. Patrolling Armed Sentries with Visible Sight-Cones
  // ==========================================================================
  const hasSentries = SENTRY_LEVELS.has(Number(levelId));
  const sentries = [];
  if (hasSentries) {
    const palette = getSentryEraPalette(Number(levelId));
    const desiredSentries = 3;
    for (let si = 0; si < desiredSentries; si++) {
      let ax = 0, az = 0, bx = 0, bz = 0, found = false;
      for (let attempt = 0; attempt < 35 && !found; attempt++) {
        const ang = (si / desiredSentries) * Math.PI * 2 + 1.1 + (rand() - 0.5) * 0.9;
        const r = 16 + rand() * 26;
        const px = Math.cos(ang) * r;
        const pz = Math.sin(ang) * r;
        const pAng = ang + Math.PI * 0.5 + (rand() - 0.5) * 0.6;
        const len = 11 + rand() * 5;
        const tx = px + Math.cos(pAng) * len;
        const tz = pz + Math.sin(pAng) * len;
        const mx = (px + tx) * 0.5;
        const mz = (pz + tz) * 0.5;
        if (isSafeForHazard(px, pz, 11, 6.8, true) && isSafeForHazard(mx, mz, 11, 6.8, true) && isSafeForHazard(tx, tz, 11, 6.8, true)) {
          ax = px; az = pz; bx = tx; bz = tz;
          found = true;
        }
      }
      if (!found) continue;

      const visual = buildSentryMesh(palette);
      const ay = getTerrainHeight(ax, az);
      visual.root.position.set(ax, ay, az);
      root.add(visual.root);

      sentries.push({
        ax, az, bx, bz,
        t: si * 0.31,
        dir: 1,
        speed: 2.35 + (si % 2) * 0.35,
        pause: 0,
        yaw: Math.atan2(bx - ax, bz - az),
        visual,
      });
    }
  }

  // ==========================================================================
  // 6. Per-Frame Update Loop
  // ==========================================================================
  function update(dt, elapsed, active = true) {
    // Vignette & knockout banner timers
    if (vignetteTimer > 0) {
      vignetteTimer -= dt;
      if (vignetteTimer <= 0 && vignetteEl) vignetteEl.classList.remove('active');
    }
    if (bannerTimer > 0) {
      bannerTimer -= dt;
      if (bannerTimer <= 0 && bannerEl) bannerEl.classList.add('hidden');
    }

    // Invulnerability shimmer on player mesh
    if (invulnTimer > 0) {
      invulnTimer = Math.max(0, invulnTimer - dt);
      if (player && player.root) {
        player.root.visible = invulnTimer <= 0 ? true : (Math.floor(elapsed * 18) % 2 === 0);
      }
    }

    // Animate parkour summit embers gently
    for (let i = 0; i < parkourCourses.length; i++) {
      const c = parkourCourses[i];
      c.ember.rotation.y = elapsed * 2.1 + i;
      c.ember.position.y = c.summit.topY + 0.32 + Math.sin(elapsed * 3.0 + i) * 0.08;
    }

    if (!active) return;

    const pPos = player.root.position;
    const isReading = story && typeof story.isStoryReading === 'function' && story.isStoryReading();

    // ---- Lightning Strikes ----
    if (hasLightning) {
      lightningCooldown -= dt;
      if (lightningCooldown <= 0 && !isReading) {
        lightningCooldown = 5.2 + rand() * 1.6;
        // Pick a spot near player's path (3.5–8.5m away) outside spawn & story safe zones
        for (let tries = 0; tries < 10; tries++) {
          const a = rand() * Math.PI * 2;
          const d = 3.2 + rand() * 5.2;
          const lx = pPos.x + Math.cos(a) * d;
          const lz = pPos.z + Math.sin(a) * d;
          if (isSafeForHazard(lx, lz, 9.5, 5.5, false)) {
            spawnLightningStrike(lx, lz);
            break;
          }
        }
      }

      for (let i = lightningEvents.length - 1; i >= 0; i--) {
        const ev = lightningEvents[i];
        ev.age += dt;
        if (!ev.struck) {
          const pct = Math.min(1, ev.age / ev.telegraphDur);
          ev.ring.scale.setScalar(0.22 + pct * 0.78);
          ev.ringMat.opacity = 0.35 + pct * 0.55;
          ev.ringMat.color.setHex(pct > 0.75 ? 0xff4d30 : 0xffc845);
          ev.outerMat.opacity = 0.45 + Math.sin(elapsed * 22) * 0.35;

          if (ev.age >= ev.telegraphDur) {
            ev.struck = true;
            ev.bolt = buildLightningBoltMesh();
            ev.bolt.group.position.set(ev.x, ev.y - 0.14, ev.z);
            root.add(ev.bolt.group);
            playActionSfx('thunder', audio);

            if (!isReading) {
              const d = Math.hypot(pPos.x - ev.x, pPos.z - ev.z);
              if (d <= 2.85) {
                takeDamage(ev.x, ev.z, 'Lightning');
              }
            }
          }
        } else {
          const post = ev.age - ev.telegraphDur;
          const fade = Math.max(0, 1 - post / 0.45);
          if (ev.bolt) {
            ev.bolt.boltMat.opacity = fade;
            ev.bolt.glowMat.opacity = fade * 0.45;
            ev.bolt.flashLight.intensity = fade * 9.0;
          }
          ev.ringMat.opacity = fade * 0.5;
          ev.outerMat.opacity = fade * 0.5;
          if (post >= 0.48) {
            root.remove(ev.ring);
            root.remove(ev.outer);
            ev.ring.geometry.dispose(); ev.ringMat.dispose();
            ev.outer.geometry.dispose(); ev.outerMat.dispose();
            if (ev.bolt) root.remove(ev.bolt.group);
            lightningEvents.splice(i, 1);
          }
        }
      }
    }

    // ---- Rolling 3D Boulders ----
    for (let i = 0; i < boulders.length; i++) {
      const b = boulders[i];
      b.t += dt * b.speed;
      if (b.t >= 1) b.t -= 1;
      const bx = THREE.MathUtils.lerp(b.sx, b.ex, b.t);
      const bz = THREE.MathUtils.lerp(b.sz, b.ez, b.t);
      const groundY = getTerrainHeight(bx, bz);
      const by = groundY + b.radius * 0.92;

      b.mesh.position.set(bx, by, bz);
      const dirX = b.ex - b.sx;
      const dirZ = b.ez - b.sz;
      const laneLen = Math.hypot(dirX, dirZ) || 1;
      const rollDist = b.t * laneLen;
      b.mesh.rotation.x = (dirZ / laneLen) * (rollDist / b.radius);
      b.mesh.rotation.z = -(dirX / laneLen) * (rollDist / b.radius);

      b.shadow.position.set(bx, groundY + 0.08, bz);

      for (let d = 0; d < b.dust.length; d++) {
        const back = 0.9 + d * 0.75;
        const px = bx - (dirX / laneLen) * back + Math.sin(elapsed * 6 + d * 2) * 0.25;
        const pz = bz - (dirZ / laneLen) * back + Math.cos(elapsed * 5 + d * 2) * 0.25;
        b.dust[d].position.set(px, groundY + 0.35 + d * 0.22, pz);
        b.dust[d].scale.setScalar(0.8 + Math.sin(elapsed * 7 + d) * 0.25);
      }

      if (!isReading) {
        const horiz = Math.hypot(pPos.x - bx, pPos.z - bz);
        if (horiz <= b.radius + 0.52 && pPos.y < groundY + b.radius * 1.25) {
          takeDamage(bx, bz, 'Rolling Boulder');
        }
      }
    }

    // ---- Patrolling Armed Sentries ----
    for (let i = 0; i < sentries.length; i++) {
      const s = sentries[i];
      const segLen = Math.hypot(s.bx - s.ax, s.bz - s.az) || 1;
      if (s.pause > 0) {
        s.pause -= dt;
      } else {
        s.t += (s.dir * s.speed * dt) / segLen;
        if (s.t >= 1) { s.t = 1; s.dir = -1; s.pause = 0.85; }
        else if (s.t <= 0) { s.t = 0; s.dir = 1; s.pause = 0.85; }
      }
      const sx = THREE.MathUtils.lerp(s.ax, s.bx, s.t);
      const sz = THREE.MathUtils.lerp(s.az, s.bz, s.t);
      const sy = getTerrainHeight(sx, sz);
      const targetYaw = s.dir > 0 ? Math.atan2(s.bx - s.ax, s.bz - s.az) : Math.atan2(s.ax - s.bx, s.az - s.bz);
      let diff = targetYaw - s.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      s.yaw += diff * Math.min(1, dt * 6.5);

      s.visual.root.position.set(sx, sy, sz);
      s.visual.root.rotation.y = s.yaw;

      const walking = s.pause <= 0;
      const swing = walking ? Math.sin(elapsed * 7.5 + i) * 0.42 : 0;
      s.visual.legL.rotation.x = swing;
      s.visual.legR.rotation.x = -swing;

      // Sight-cone detection (player can bypass by sneaking behind OR climbing a rooftop/pillar!)
      let spotted = false;
      if (!isReading) {
        const dx = pPos.x - sx;
        const dz = pPos.z - sz;
        const dist = Math.hypot(dx, dz);
        if (dist <= s.visual.coneLen && pPos.y < sy + 1.9) {
          const fx = Math.sin(s.yaw);
          const fz = Math.cos(s.yaw);
          const dot = (dx * fx + dz * fz) / (dist || 1);
          if (dot >= Math.cos(s.visual.coneHalfAngle)) {
            spotted = true;
            takeDamage(sx, sz, 'Patrolling Sentry');
          }
        }
      }
      s.visual.coneMat.opacity = spotted ? 0.56 : 0.24 + Math.sin(elapsed * 3.5 + i) * 0.05;
      s.visual.coneMat.color.setHex(spotted ? 0xff2222 : 0xff5a36);
    }
  }

  return {
    update,
    takeDamage,
    healHeart,
    spawnLightningStrike,
    getHighScrollSpot,
    getKnockouts: () => knockouts,
    getState: () => ({
      hearts,
      maxHearts: MAX_HEARTS,
      knockouts,
      invulnTimer,
      hasLightning,
      lightningActive: lightningEvents.length,
      boulderCount: boulders.length,
      sentryCount: sentries.length,
      parkourCourses: parkourCourses.length,
    }),
  };
}
