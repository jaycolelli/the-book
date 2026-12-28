// ============================================================================
// THE BOOK — 3-Star Level Mastery & Hidden 3D Golden Scrolls (All 40 Levels)
// ============================================================================

import * as THREE from 'three';

export const MASTERY_KEY = 'thebook_mastery_v1';
export const BLESSINGS_KEY = 'thebook_blessings_v1';
export const TOTAL_LEVELS = 40;
export const MAX_CAMPAIGN_STARS = TOTAL_LEVELS * 3; // 120

let sharedAudioCtx = null;

function getWebAudioCtx() {
  if (sharedAudioCtx) return sharedAudioCtx;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  try {
    sharedAudioCtx = new Ctx();
  } catch {
    return null;
  }
  return sharedAudioCtx;
}

export function playMasteryChime(kind = 'scroll', audioEngine = null) {
  if (audioEngine && typeof audioEngine.isMuted === 'function' && audioEngine.isMuted()) return;
  const ctx = getWebAudioCtx();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    const seqs = {
      scroll: [523.25, 659.25, 783.99, 1046.5],
      gate: [440, 554.37, 659.25],
      hit: [587.33, 880],
      miss: [220, 185],
      trial_win: [523.25, 659.25, 783.99, 1046.5, 1318.5],
    };
    const notes = seqs[kind] || seqs.scroll;
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'miss' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.065);
      const t0 = now + i * 0.065;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(kind === 'miss' ? 0.09 : 0.12, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + (kind === 'trial_win' ? 0.42 : 0.28));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.48);
    });
  } catch {
    // Ignore autoplay restrictions
  }
}

export function loadMasteryMap() {
  try {
    const raw = localStorage.getItem(MASTERY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeMasteryMap(map) {
  try {
    localStorage.setItem(MASTERY_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function getLevelMastery(levelId) {
  const map = loadMasteryMap();
  const key = String(levelId);
  const raw = map[key] || {};
  const story = Boolean(raw.story);
  const cleanRun = Boolean(raw.cleanRun || raw.trial);
  const trial = cleanRun;
  const scrollIds = Array.isArray(raw.scrollIds)
    ? [...new Set(raw.scrollIds.map(Number).filter((n) => n >= 0 && n < 3))]
    : [];
  const scrolls = Math.max(scrollIds.length, Math.min(3, Math.max(0, Number(raw.scrolls) || 0)));
  const stars = (story ? 1 : 0) + (cleanRun ? 1 : 0) + (scrolls >= 3 ? 1 : 0);
  return { story, cleanRun, trial, scrolls, scrollIds, stars };
}

export function getTotalStars() {
  const map = loadMasteryMap();
  let total = 0;
  for (let id = 1; id <= TOTAL_LEVELS; id++) {
    const raw = map[String(id)];
    if (!raw) continue;
    const scrolls = Math.max(
      Array.isArray(raw.scrollIds) ? raw.scrollIds.length : 0,
      Math.min(3, Math.max(0, Number(raw.scrolls) || 0))
    );
    total += (raw.story ? 1 : 0) + (raw.cleanRun || raw.trial ? 1 : 0) + (scrolls >= 3 ? 1 : 0);
  }
  return total;
}

export function saveLevelMastery(levelId, patch) {
  const map = loadMasteryMap();
  const key = String(levelId);
  const cur = getLevelMastery(levelId);
  const nextScrollIds = patch.scrollIds
    ? [...new Set([...cur.scrollIds, ...patch.scrollIds])].filter((n) => n >= 0 && n < 3)
    : cur.scrollIds;
  const nextScrolls = Math.max(
    nextScrollIds.length,
    Math.min(3, Math.max(cur.scrolls, Number(patch.scrolls ?? cur.scrolls) || 0))
  );
  const next = {
    story: Boolean(patch.story ?? cur.story),
    cleanRun: Boolean(patch.cleanRun ?? patch.trial ?? cur.cleanRun),
    trial: Boolean(patch.cleanRun ?? patch.trial ?? cur.cleanRun),
    scrolls: nextScrolls,
    scrollIds: nextScrollIds,
  };
  map[key] = next;
  writeMasteryMap(map);
  const full = getLevelMastery(levelId);
  window.dispatchEvent(new CustomEvent('thebook:mastery-changed', { detail: { levelId: Number(levelId), mastery: full } }));
  return full;
}

export function addBlessings(delta, source = 'reward') {
  let current = 0;
  try {
    current = Math.max(0, parseInt(localStorage.getItem(BLESSINGS_KEY) || '0', 10) || 0);
  } catch {
    current = 0;
  }
  const next = Math.max(0, current + Number(delta || 0));
  try {
    localStorage.setItem(BLESSINGS_KEY, String(next));
  } catch {
    // ignore
  }
  const countEl = document.getElementById('blessings-count');
  if (countEl) countEl.textContent = String(next);
  window.dispatchEvent(new CustomEvent('thebook:blessings-changed', { detail: { blessings: next, delta, source } }));
  return next;
}

export function markStoryComplete(levelId) {
  return saveLevelMastery(levelId, { story: true });
}

export function markCleanRun(levelId) {
  return saveLevelMastery(levelId, { cleanRun: true });
}

export function markTrialComplete(levelId) {
  const before = getLevelMastery(levelId);
  const isFirstClear = !before.trial;
  const reward = isFirstClear ? 5 : 1;
  const mastery = saveLevelMastery(levelId, { trial: true });
  const totalBlessings = addBlessings(reward);
  return { isFirstClear, reward, mastery, totalBlessings };
}

export function formatStarsHtml(stars) {
  let html = '';
  for (let i = 0; i < 3; i++) {
    html += i < stars
      ? '<span class="m-star filled" aria-hidden="true">&#9733;</span>'
      : '<span class="m-star empty" aria-hidden="true">&#9734;</span>';
  }
  return html;
}

let toastTimer = null;
export function showMasteryToast(message, variant = 'gold') {
  let toast = document.getElementById('mastery-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'mastery-toast';
    toast.className = 'mastery-toast hidden';
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.className = `mastery-toast ${variant}`;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 3400);
}

// ============================================================================
// Chapter Complete Modal 3-Star Breakdown & Play Trial CTA
// ============================================================================
export function bindCompleteModalMastery(levelId, { getKnockouts } = {}) {
  const completeModal = document.getElementById('complete-modal');
  if (!completeModal) return;

  function render() {
    const m = getLevelMastery(levelId);
    const card = completeModal.querySelector('.complete-card') || completeModal.querySelector('.modal-card');
    if (!card) return;

    let box = card.querySelector('#complete-mastery-box');
    if (!box) {
      box = document.createElement('div');
      box.id = 'complete-mastery-box';
      box.className = 'complete-mastery-box';
      const summary = card.querySelector('#complete-summary') || card.querySelector('.complete-summary');
      const actions = card.querySelector('.complete-actions');
      if (summary && summary.nextSibling) {
        card.insertBefore(box, summary.nextSibling);
      } else if (actions) {
        card.insertBefore(box, actions);
      } else {
        card.appendChild(box);
      }
    }

    box.innerHTML = `
      <div class="cm-stars-row" aria-label="Level Mastery: ${m.stars} of 3 stars">
        ${formatStarsHtml(m.stars)}
        <span class="cm-stars-label">${m.stars} / 3 Mastery Stars</span>
      </div>
      <div class="cm-checks">
        <span class="cm-chip ${m.story ? 'done' : ''}">${m.story ? '&#9733;' : '&#9734;'} Story Complete</span>
        <span class="cm-chip ${m.cleanRun ? 'done' : ''}">${m.cleanRun ? '&#9733;' : '&#9734;'} Clean Run (Zero Knockouts)</span>
        <span class="cm-chip ${m.scrolls >= 3 ? 'done' : ''}">${m.scrolls >= 3 ? '&#9733;' : '&#9734;'} Golden Scrolls (${m.scrolls}/3)</span>
      </div>
    `;
  }

  render();
  window.addEventListener('thebook:mastery-changed', (e) => {
    if (!e.detail || Number(e.detail.levelId) === Number(levelId)) render();
  });

  // Auto-mark Story Complete & refresh stars whenever #complete-modal opens
  const obs = new MutationObserver(() => {
    if (!completeModal.classList.contains('hidden')) {
      markStoryComplete(levelId);
      const ko = typeof getKnockouts === 'function' ? Number(getKnockouts() || 0) : 0;
      if (ko === 0) markCleanRun(levelId);
      render();
    }
  });
  obs.observe(completeModal, { attributes: true, attributeFilter: ['class'] });
}

// ============================================================================
// 3 Hidden 3D Golden Scrolls per Level (Auto-collect on proximity, no E press)
// ============================================================================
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

function buildScrollMesh() {
  const group = new THREE.Group();

  const parchmentMat = new THREE.MeshStandardMaterial({
    color: 0xf8e7bc,
    emissive: 0xd99b26,
    emissiveIntensity: 0.42,
    roughness: 0.35,
    metalness: 0.15,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xffd978,
    emissive: 0xffb229,
    emissiveIntensity: 0.65,
    roughness: 0.22,
    metalness: 0.78,
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0xc93b3b,
    emissive: 0x7c1616,
    emissiveIntensity: 0.35,
    roughness: 0.4,
  });

  const scrollCore = new THREE.Group();
  scrollCore.rotation.z = Math.PI * 0.18;

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.86, 14), parchmentMat);
  scrollCore.add(body);

  const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.12, 14), ribbonMat);
  scrollCore.add(ribbon);

  const topRoller = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.08, 10), goldMat);
  topRoller.position.set(0, 0, 0);
  scrollCore.add(topRoller);

  for (const s of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), goldMat);
    cap.position.y = s * 0.54;
    scrollCore.add(cap);
  }
  group.add(scrollCore);

  // Tilted luminous golden halo ring
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xffe07a,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.032, 8, 28), haloMat);
  halo.rotation.x = Math.PI * 0.38;
  group.add(halo);

  // Subtle vertical golden light wisp so scrolls can be spotted from scenic ridges
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffd76a,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.42, 4.2, 10, 1, true), beamMat);
  beam.position.y = 1.6;
  group.add(beam);

  // 6 rising sparkle particles
  const sparkles = [];
  const sparkGeo = new THREE.OctahedronGeometry(0.065, 0);
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.9 });
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Mesh(sparkGeo, sparkMat);
    group.add(sp);
    sparkles.push({ mesh: sp, phase: (i / 6) * Math.PI * 2, radius: 0.45 + (i % 2) * 0.22 });
  }

  return { group, scrollCore, halo, haloMat, beam, beamMat, sparkles };
}

function injectScrollsHudPill(levelId) {
  let pill = document.getElementById('scrolls-pill');
  if (!pill) {
    const container = document.querySelector('.hud-status-row') || document.querySelector('.blessings-row');
    if (container) {
      pill = document.createElement('button');
      pill.id = 'scrolls-pill';
      pill.type = 'button';
      pill.className = 'scrolls-pill';
      pill.title = 'Hidden Golden Scrolls found in this level';
      pill.addEventListener('click', () => {
        const m = getLevelMastery(levelId);
        showMasteryToast(
          m.scrolls >= 3
            ? '📜 All 3 Hidden Golden Scrolls found in this level! ★'
            : `📜 Golden Scrolls: ${m.scrolls}/3 — Explore ridges & landmarks to auto-collect!`,
          'gold'
        );
      });
      const badge = container.querySelector('#blessings-badge');
      if (badge && badge.nextSibling) container.insertBefore(pill, badge.nextSibling);
      else container.appendChild(pill);
    }
  }
  const updatePill = () => {
    const el = document.getElementById('scrolls-pill');
    if (!el) return;
    const m = getLevelMastery(levelId);
    el.innerHTML = `<span class="scrolls-icon" aria-hidden="true">&#128220;</span> <b id="scrolls-count">${m.scrolls}/3</b>`;
    el.classList.toggle('complete', m.scrolls >= 3);
  };
  updatePill();
  window.addEventListener('thebook:mastery-changed', (e) => {
    if (!e.detail || Number(e.detail.levelId) === Number(levelId)) updatePill();
  });
  return updatePill;
}

export function attachHiddenScrolls({
  scene,
  levelId,
  getTerrainHeight,
  waterLevel = -0.35,
  walkRadius = 56,
  audio = null,
  avoidPoints = [],
  highSpot = null,
}) {
  const rand = mulberry32(Number(levelId) * 7919 + 1337);
  const saved = getLevelMastery(levelId);
  const updatePill = injectScrollsHudPill(levelId);

  const safeMaxR = Math.max(24, Math.min(walkRadius - 7, 48));
  const safeMinR = Math.min(18, safeMaxR - 8);
  const sectorOffsets = [0.35, 2.45, 4.55];
  const chosen = [];

  for (let i = 0; i < 3; i++) {
    let best = null;
    if (i === 0 && highSpot && Number.isFinite(highSpot.x) && Number.isFinite(highSpot.y) && Number.isFinite(highSpot.z)) {
      best = { id: 0, x: highSpot.x, y: highSpot.y, groundY: highSpot.y - 0.95, z: highSpot.z, isHigh: true };
      chosen.push(best);
      continue;
    }
    for (let attempt = 0; attempt < 42; attempt++) {
      const ang = sectorOffsets[i] + (rand() - 0.5) * 1.45 + attempt * 0.17;
      const dist = safeMinR + rand() * (safeMaxR - safeMinR);
      const x = Math.cos(ang) * dist;
      const z = Math.sin(ang) * dist;
      let y = 0;
      try {
        y = getTerrainHeight(x, z);
      } catch {
        y = 0;
      }
      if (!Number.isFinite(y) || y < waterLevel + 0.55) continue;

      // Check gentle slope so scroll isn't buried in a vertical cliff
      const y1 = getTerrainHeight(x + 1.5, z);
      const y2 = getTerrainHeight(x, z + 1.5);
      if (Math.abs(y1 - y) > 2.4 || Math.abs(y2 - y) > 2.4) continue;

      // Keep clear of spawn/avoid points & other scrolls
      let tooClose = false;
      for (const p of avoidPoints) {
        if (!p) continue;
        if (Math.hypot(x - p.x, z - p.z) < 8.5) { tooClose = true; break; }
      }
      if (tooClose) continue;
      for (const c of chosen) {
        if (Math.hypot(x - c.x, z - c.z) < 16) { tooClose = true; break; }
      }
      if (tooClose) continue;

      best = { id: i, x, y: y + 1.35, groundY: y, z };
      break;
    }
    if (!best) {
      const fallbackAng = sectorOffsets[i];
      const fx = Math.cos(fallbackAng) * (safeMinR + 4);
      const fz = Math.sin(fallbackAng) * (safeMinR + 4);
      const fy = Math.max(waterLevel + 0.8, Number(getTerrainHeight(fx, fz)) || 0);
      best = { id: i, x: fx, y: fy + 1.35, groundY: fy, z: fz };
    }
    chosen.push(best);
  }

  const root = new THREE.Group();
  scene.add(root);

  const items = chosen.map((pos) => {
    const already = saved.scrolls >= 3 || saved.scrollIds.includes(pos.id);
    const visual = buildScrollMesh();
    visual.group.position.set(pos.x, pos.y, pos.z);
    visual.group.visible = !already;
    root.add(visual.group);
    return {
      ...pos,
      collected: already,
      visual,
      burstTimer: 0,
      burstRing: null,
    };
  });

  function spawnBurst(x, y, z) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffe484,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.55, 24), mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, y, z);
    root.add(ring);
    return { ring, mat, age: 0 };
  }
  const bursts = [];

  function collectItem(item) {
    if (item.collected) return;
    item.collected = true;
    item.visual.group.visible = false;
    bursts.push(spawnBurst(item.x, item.y, item.z));

    const cur = getLevelMastery(levelId);
    const nextIds = [...new Set([...cur.scrollIds, item.id])];
    const nextCount = Math.min(3, Math.max(cur.scrolls + 1, nextIds.length));
    saveLevelMastery(levelId, { scrolls: nextCount, scrollIds: nextIds });
    addBlessings(2, 'scroll');
    playMasteryChime(nextCount >= 3 ? 'trial_win' : 'scroll', audio);
    updatePill();

    if (nextCount >= 3) {
      showMasteryToast('📜 All 3 Golden Scrolls Found! ★ Star Unlocked · +2 Blessings!', 'gold');
    } else {
      showMasteryToast(`📜 Golden Scroll Found (${nextCount}/3) · +2 Blessings!`, 'gold');
    }
  }

  function update(dt, elapsed, playerPos, active = true) {
    for (const item of items) {
      if (item.collected) continue;
      const v = item.visual;
      v.group.position.y = item.y + Math.sin(elapsed * 2.4 + item.id * 2.1) * 0.22;
      v.scrollCore.rotation.y = elapsed * 1.45 + item.id;
      v.halo.rotation.z = elapsed * 1.8;
      v.haloMat.opacity = 0.58 + Math.sin(elapsed * 3.4 + item.id) * 0.2;
      v.beamMat.opacity = 0.12 + Math.sin(elapsed * 2.2 + item.id) * 0.06;
      for (const s of v.sparkles) {
        const a = elapsed * 2.0 + s.phase;
        const h = ((elapsed * 0.75 + s.phase * 0.25) % 1.4) - 0.35;
        s.mesh.position.set(Math.cos(a) * s.radius, h, Math.sin(a) * s.radius);
      }

      if (active && playerPos) {
        const dx = playerPos.x - item.x;
        const dz = playerPos.z - item.z;
        const dy = Math.abs((playerPos.y || 0) - (item.groundY ?? (item.y - 1.2)));
        const maxDy = item.isHigh ? 2.1 : 3.4;
        if (dx * dx + dz * dz <= 2.85 * 2.85 && dy <= maxDy) {
          collectItem(item);
        }
      }
    }

    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.age += dt;
      const t = b.age / 0.65;
      if (t >= 1) {
        root.remove(b.ring);
        b.ring.geometry.dispose();
        b.mat.dispose();
        bursts.splice(i, 1);
      } else {
        b.ring.scale.setScalar(1 + t * 5.2);
        b.ring.position.y += dt * 1.6;
        b.mat.opacity = 0.9 * (1 - t);
      }
    }
  }

  return {
    update,
    getScrolls: () => items.map((it) => ({ id: it.id, x: it.x, y: it.y, z: it.z, collected: it.collected })),
    collectById: (id) => {
      const found = items.find((it) => it.id === id);
      if (found) collectItem(found);
    },
  };
}
