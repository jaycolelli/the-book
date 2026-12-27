import * as THREE from 'three';
import { getTerrainHeight, getRiverFactor } from './terrain.js';

// ---------------------------------------------------------------------------
// Eden Fruit Trees, Vitality Sprint Boost & Blessings currency
// Genesis 2:16 (BSB): "You may eat freely from every tree of the garden..."
// Pickable fruit clusters hang from low boughs on real valley trees, well away
// from the forbidden Tree of Knowledge. Each pick: +1 Blessing (persisted) and
// an 8-second Vitality Sprint Boost. Picked clusters regrow after 90 seconds.
// ---------------------------------------------------------------------------

export const BLESSINGS_KEY = 'thebook_blessings_v1';
const REGROW_SECONDS = 90;
const PICK_RANGE = 2.8; // auto-collect radius (walk or ride near)
const VITALITY_SECONDS = 8;
export const VITALITY_MULT = 1.25;

export const FRUIT_TYPES = {
  fig: { name: 'Sweet Fig', plural: 'Sweet Figs', color: 0x5b2a6e, glow: 0x8e4aa8 },
  pomegranate: { name: 'Ruby Pomegranate', plural: 'Ruby Pomegranates', color: 0xb3122e, glow: 0xe0344f },
  apple: { name: 'Golden Apple', plural: 'Golden Apples', color: 0xf2b632, glow: 0xffd766 },
  dates: { name: 'Honey Dates', plural: 'Honey Dates', color: 0xc47a22, glow: 0xf0a93c },
};
const TYPE_ORDER = ['fig', 'pomegranate', 'apple', 'dates'];

// Keep fruit well away from story spots so it never crowds their prompts
const AVOID = [
  [41, -10, 22],   // Tree of Knowledge (forbidden — never bears reward fruit)
  [46, -10, 22],   // Serpent glade
  [0, 6.5, 13],    // Tree of Life
  [0, -11.5, 12],  // God's Presence
  [7.2, 12.2, 9],  // Adam
  [10.6, 7.6, 9],  // Eve
  [-44, 8, 11],    // Sunlit Overlook
  [-20, -50, 12],  // Crystal Waterfall
  [-8, 36, 11],    // Wildflower Grove
  [21, 33, 11],    // Meadow of Life
];

function loadBlessings() {
  try {
    const v = parseInt(localStorage.getItem(BLESSINGS_KEY) || '0', 10);
    return Number.isFinite(v) && v > 0 ? v : 0;
  } catch (e) {
    return 0;
  }
}
function saveBlessings(n) {
  try { localStorage.setItem(BLESSINGS_KEY, String(n)); } catch (e) { /* private mode */ }
}

function mulberry(seed) {
  let t = seed >>> 0;
  return function () {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildFruitSystem(scene, vegetation, player, audio) {
  const group = new THREE.Group();
  group.name = 'eden-fruit';
  scene.add(group);

  const rand = mulberry(20261227);
  const trees = (vegetation && vegetation.valleyTrees) || [];

  // ---- Choose 18 well-spread trees ----
  const candidates = trees.filter((t) => {
    if (getRiverFactor(t.x, t.z) > 0.2) return false;
    for (const [ax, az, ar] of AVOID) {
      if (Math.hypot(t.x - ax, t.z - az) < ar) return false;
    }
    return true;
  });
  const TARGET = 18;
  // Spread naturally: farthest-point sampling, seeded with the candidate
  // nearest the player's spawn meadow so fruit is easy to discover early.
  const chosen = [];
  if (candidates.length) {
    let seed = candidates[0];
    for (const t of candidates) {
      if (Math.hypot(t.x - 14, t.z - 24) < Math.hypot(seed.x - 14, seed.z - 24)) seed = t;
    }
    chosen.push(seed);
    while (chosen.length < Math.min(TARGET, candidates.length)) {
      let best = null;
      let bestD = -1;
      for (const t of candidates) {
        if (chosen.includes(t)) continue;
        let d = Infinity;
        for (const c of chosen) d = Math.min(d, Math.hypot(c.x - t.x, c.z - t.z));
        if (d > bestD) { bestD = d; best = t; }
      }
      if (!best) break;
      chosen.push(best);
    }
  }

  // ---- Shared geometry ----
  const branchGeo = new THREE.CylinderGeometry(0.035, 0.06, 1.25, 6);
  const branchMat = new THREE.MeshStandardMaterial({ color: 0x5e432c, roughness: 0.9 });
  const stemGeo = new THREE.CylinderGeometry(0.012, 0.016, 0.16, 4);
  const leafGeo = new THREE.SphereGeometry(0.11, 6, 4);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3f8a3a, roughness: 0.7 });
  const sphereGeo = new THREE.SphereGeometry(0.15, 14, 10);
  const figGeo = new THREE.SphereGeometry(0.14, 12, 10);
  const crownGeo = new THREE.CylinderGeometry(0.075, 0.045, 0.07, 6);
  const dateGeo = new THREE.SphereGeometry(0.065, 8, 6);
  const haloGeo = new THREE.SphereGeometry(0.46, 12, 8);

  const sparkGeo = new THREE.SphereGeometry(0.045, 6, 4);

  const clusters = [];

  function fruitMat(type) {
    const t = FRUIT_TYPES[type];
    return new THREE.MeshStandardMaterial({
      color: t.color,
      emissive: t.glow,
      emissiveIntensity: 0.38,
      roughness: type === 'apple' ? 0.28 : 0.42,
      metalness: 0.05,
    });
  }

  function buildClusterMesh(type) {
    const g = new THREE.Group();
    const mat = fruitMat(type);
    const addFruit = (geo, x, y, z, sx = 1, sy = 1, sz = 1) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      m.castShadow = true;
      g.add(m);
      const stem = new THREE.Mesh(stemGeo, branchMat);
      stem.position.set(x, y + 0.15 * sy + 0.05, z);
      g.add(stem);
      return m;
    };
    if (type === 'fig') {
      // Teardrop figs: rounded body tapering toward the stem
      [[0, -0.05, 0], [0.2, 0.04, 0.06], [-0.18, 0.02, -0.08], [0.04, 0.08, -0.2]].forEach(([x, y, z]) => {
        addFruit(figGeo, x, y, z, 0.95, 1.3, 0.95);
      });
    } else if (type === 'pomegranate') {
      [[0, -0.04, 0, 1.15], [0.24, 0.05, 0.05, 0.95], [-0.2, 0.03, -0.1, 1.0]].forEach(([x, y, z, s]) => {
        const m = addFruit(sphereGeo, x, y, z, s, s * 0.95, s);
        const crown = new THREE.Mesh(crownGeo, mat);
        crown.position.set(x, y + 0.15 * s + 0.02, z);
        crown.scale.set(s, s, s);
        g.add(crown);
      });
    } else if (type === 'apple') {
      [[0, -0.03, 0, 1.1], [0.23, 0.05, 0.04, 1.0], [-0.2, 0.04, -0.08, 1.0], [0.02, 0.1, -0.22, 0.9]].forEach(([x, y, z, s]) => {
        addFruit(sphereGeo, x, y, z, s, s * 0.92, s);
      });
    } else {
      // Honey dates: two hanging strands of small amber ovals
      for (let strand = 0; strand < 3; strand++) {
        const sx = (strand - 1) * 0.13;
        const sz = strand === 1 ? 0.08 : -0.05;
        for (let k = 0; k < 4; k++) {
          const m = new THREE.Mesh(dateGeo, mat);
          m.position.set(sx + (k % 2) * 0.04, 0.1 - k * 0.1, sz + ((k + strand) % 2) * 0.04);
          m.scale.set(0.85, 1.35, 0.85);
          m.castShadow = true;
          g.add(m);
        }
      }
    }
    // A couple of leaves at the top of the cluster
    [[-0.12, 0.2, 0.02, 0.6], [0.14, 0.22, -0.04, -0.5]].forEach(([x, y, z, r]) => {
      const lf = new THREE.Mesh(leafGeo, leafMat);
      lf.position.set(x, y, z);
      lf.scale.set(1.5, 0.35, 0.8);
      lf.rotation.z = r;
      g.add(lf);
    });
    // Warm subtle shimmer halo
    const haloMat = new THREE.MeshBasicMaterial({
      color: FRUIT_TYPES[type].glow,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.position.y = -0.02;
    g.add(halo);
    g.userData.haloMat = haloMat;
    g.userData.fruitMat = mat;
    return g;
  }

  chosen.forEach((t, i) => {
    const type = TYPE_ORDER[i % TYPE_ORDER.length];
    const root = new THREE.Group();
    const gy = getTerrainHeight(t.x, t.z);
    root.position.set(t.x, gy, t.z);
    // Low fruiting bough reaching out from the trunk toward the garden centre-ish,
    // rotated a little per tree so clusters feel natural.
    const outward = Math.atan2(t.x, t.z) + (rand() - 0.5) * 1.6;
    root.rotation.y = outward;

    const reach = 0.42 * t.scale + 0.55;
    const hangY = 1.95;

    const branch = new THREE.Mesh(branchGeo, branchMat);
    branch.position.set(0, hangY + 0.42, reach * 0.5);
    branch.rotation.x = Math.PI / 2 - 0.28;
    branch.castShadow = true;
    root.add(branch);

    const pivot = new THREE.Group(); // bobbing pivot
    pivot.position.set(0, hangY, reach);
    root.add(pivot);

    const mesh = buildClusterMesh(type);
    pivot.add(mesh);
    group.add(root);

    clusters.push({
      id: 'fruit_' + i,
      type,
      tree: t,
      root,
      pivot,
      mesh,
      // world position of the hanging cluster (interaction point)
      x: t.x + Math.sin(outward) * reach,
      z: t.z + Math.cos(outward) * reach,
      ripe: true,
      regrowAt: 0,
      regrowAnim: 1,
      phase: rand() * Math.PI * 2,
      picks: 0,
    });
  });

  // ---- Sparkle bursts ----
  const bursts = [];
  function sparkleBurst(x, y, z, color, count = 16) {
    const pts = [];
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false });
    const g = new THREE.Group();
    for (let i = 0; i < count; i++) {
      const s = new THREE.Mesh(sparkGeo, mat);
      const a = Math.random() * Math.PI * 2;
      const e = (Math.random() - 0.3) * Math.PI;
      const sp = 1.2 + Math.random() * 1.6;
      s.userData.v = new THREE.Vector3(Math.cos(a) * Math.cos(e) * sp, Math.sin(e) * sp + 1.2, Math.sin(a) * Math.cos(e) * sp);
      g.add(s);
      pts.push(s);
    }
    g.position.set(x, y, z);
    scene.add(g);
    bursts.push({ g, pts, mat, life: 0, dur: 0.9 });
  }

  // ---- Blessings & vitality state ----
  let blessings = loadBlessings();
  let vitalityLeft = 0;
  let nearby = null;
  let elapsedNow = 0;

  const badgeEl = document.getElementById('blessings-badge');
  const countEl = document.getElementById('blessings-count');
  const vitalityEl = document.getElementById('vitality-pill');
  const toastEl = document.getElementById('blessing-toast');
  let toastTimer = null;
  let pulseTimer = null;

  function renderBlessings() {
    if (countEl) countEl.textContent = String(blessings);
  window.addEventListener('thebook:blessings-changed', () => {
    blessings = loadBlessings();
    if (countEl) countEl.textContent = String(blessings);
  });
  }
  renderBlessings();

  function showToast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.remove('hidden');
    void toastEl.offsetWidth;
    toastEl.classList.add('visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('visible');
      toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 550);
    }, 2800);
  }

  function pulseBadge() {
    if (!badgeEl) return;
    badgeEl.classList.remove('pulse');
    void badgeEl.offsetWidth;
    badgeEl.classList.add('pulse');
    if (pulseTimer) clearTimeout(pulseTimer);
    pulseTimer = setTimeout(() => badgeEl.classList.remove('pulse'), 900);
  }

  function setVitalityHud(on) {
    if (!vitalityEl) return;
    vitalityEl.classList.toggle('hidden', !on);
    if (badgeEl) badgeEl.classList.toggle('vitality', on);
  }

  function findNearby(playerPos) {
    if (!playerPos) return null;
    let best = null;
    let bestD = PICK_RANGE;
    for (const c of clusters) {
      if (!c.ripe) continue;
      // Distance to the closer of the trunk or the hanging cluster
      const d = Math.min(
        Math.hypot(playerPos.x - c.x, playerPos.z - c.z),
        Math.hypot(playerPos.x - c.tree.x, playerPos.z - c.tree.z) - 0.3
      );
      if (d < bestD) { bestD = d; best = c; }
    }
    return best;
  }

  function pick(c) {
    if (!c || !c.ripe) return false;
    c.ripe = false;
    c.picks += 1;
    c.regrowAt = elapsedNow + REGROW_SECONDS;
    c.mesh.visible = false;
    const wp = new THREE.Vector3();
    c.pivot.getWorldPosition(wp);
    sparkleBurst(wp.x, wp.y, wp.z, 0xffd978, 18);

    blessings = loadBlessings() + 1;
    saveBlessings(blessings);
    window.dispatchEvent(new CustomEvent('thebook:blessings-changed', { detail: { blessings } }));
    renderBlessings();
    pulseBadge();

    vitalityLeft = VITALITY_SECONDS;
    if (player && player.setVitalityBoost) player.setVitalityBoost(true);
    setVitalityHud(true);

    if (audio && audio.playHarvest) audio.playHarvest();
    const t = FRUIT_TYPES[c.type];
    showToast('+1 Blessing · Ate ' + t.name + ' — Vitality Boost!');
    if (nearby === c) nearby = null;
    return true;
  }

  return {
    group,
    setVisible(v) { group.visible = !!v; },
    getBlessings() { return blessings; },
    // Fruit auto-collects on proximity, so it never claims the E / Interact prompt
    getNearbyFruit() { return null; },
    getFruitPrompt() { return null; },
    tryPick() { return pick(nearby); },
    isVitalityActive() { return vitalityLeft > 0; },
    getVitalityLeft() { return Math.max(0, vitalityLeft); },
    getClusters() {
      return clusters.map((c) => ({ id: c.id, type: c.type, name: FRUIT_TYPES[c.type].name, x: c.x, z: c.z, treeX: c.tree.x, treeZ: c.tree.z, ripe: c.ripe, picks: c.picks }));
    },
    getRegrowSeconds() { return REGROW_SECONDS; },
    update(dt, elapsed, playerPos, active) {
      elapsedNow = elapsed;
      for (const c of clusters) {
        if (!c.ripe) {
          if (elapsed >= c.regrowAt) {
            c.ripe = true;
            c.regrowAnim = 0;
            c.mesh.visible = true;
            const wp = new THREE.Vector3();
            c.pivot.getWorldPosition(wp);
            sparkleBurst(wp.x, wp.y, wp.z, FRUIT_TYPES[c.type].glow, 8);
          }
        } else if (c.regrowAnim < 1) {
          c.regrowAnim = Math.min(1, c.regrowAnim + dt / 1.2);
        }
        if (c.mesh.visible) {
          const s = c.regrowAnim < 1 ? 0.15 + 0.85 * c.regrowAnim : 1;
          c.mesh.scale.setScalar(s);
          c.pivot.position.y = 1.95 + Math.sin(elapsed * 1.7 + c.phase) * 0.06;
          c.pivot.rotation.y = Math.sin(elapsed * 0.6 + c.phase) * 0.25;
          const shimmer = 0.5 + 0.5 * Math.sin(elapsed * 2.6 + c.phase);
          c.mesh.userData.haloMat.opacity = 0.1 + shimmer * 0.14;
          c.mesh.userData.fruitMat.emissiveIntensity = 0.3 + shimmer * 0.28;
        }
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.life += dt;
        const k = b.life / b.dur;
        for (const s of b.pts) {
          s.position.addScaledVector(s.userData.v, dt);
          s.userData.v.y -= 2.2 * dt;
        }
        b.mat.opacity = Math.max(0, 1 - k);
        if (k >= 1) {
          scene.remove(b.g);
          b.mat.dispose();
          bursts.splice(i, 1);
        }
      }

      if (vitalityLeft > 0) {
        vitalityLeft -= dt;
        if (vitalityLeft <= 0) {
          vitalityLeft = 0;
          if (player && player.setVitalityBoost) player.setVitalityBoost(false);
          setVitalityHud(false);
        }
      }

      nearby = active ? findNearby(playerPos) : null;
      // Auto-collect: walking or riding within ~2.8m of a ripe cluster harvests it instantly (no E / Pick needed)
      if (active && nearby && group.visible) {
        pick(nearby);
        nearby = null;
      }
    },
  };
}
