import * as THREE from 'three';

// ============================================================================
// THE BOOK — Shared Blessings Unlocks Shop & 3D Rewards
// Persistent across Level 1 (Eden), Level 2 (Outside Eden), and all future levels
// ============================================================================

export const BLESSINGS_KEY = 'thebook_blessings_v1';
export const UNLOCKS_KEY = 'thebook_unlocks_v1';

export const UNLOCK_ITEMS = [
  {
    id: 'swift_footsteps',
    name: 'Swift Footsteps',
    icon: '⚡',
    cost: 4,
    tagline: 'Permanent +20% Walk & Sprint Speed',
    description: 'Walk and sprint 20% faster across every chapter. Stacks cleanly with temporary Vitality Boost from Eden fruit and harvests.',
  },
  {
    id: 'guiding_dove',
    name: 'Guiding White Dove',
    icon: '🕊️',
    cost: 5,
    tagline: 'Animated 3D Companion Toward Next Step',
    description: 'A gentle, radiant white dove orbits beside your pilgrim and subtly drifts and faces toward your current active Scripture step.',
  },
  {
    id: 'royal_mantle',
    name: 'Royal Golden Mantle & Ornate Staff',
    icon: '👑',
    cost: 6,
    tagline: "Gold-Trimmed Mantle & Glowing Shepherd's Staff",
    description: "Upgrades your pilgrim's 3D cloak to a radiant gold-trimmed royal mantle and equips a glowing ornate shepherd's staff.",
  },
  {
    id: 'stallion_whistle',
    name: 'White Stallion Whistle',
    icon: '🐎',
    cost: 8,
    tagline: 'Summon a Swift Ivory Stallion Anytime (G / Call)',
    description: 'Press G on PC or tap 🐎 Call on iPhone anytime to summon a swift royal ivory-white stallion right beside you, ready to ride.',
  },
];

export function loadBlessings() {
  try {
    const raw = localStorage.getItem(BLESSINGS_KEY);
    const n = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(n) && n >= 0 ? n : 0;
  } catch (_) {
    return 0;
  }
}

export function saveBlessings(n) {
  const val = Math.max(0, Math.floor(Number(n) || 0));
  try {
    localStorage.setItem(BLESSINGS_KEY, String(val));
  } catch (_) {}
  window.dispatchEvent(new CustomEvent('thebook:blessings-changed', { detail: { blessings: val } }));
  return val;
}

export function loadUnlocks() {
  const empty = { owned: {}, equipped: {} };
  try {
    const raw = localStorage.getItem(UNLOCKS_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return empty;
    const owned = {};
    const equipped = {};
    for (const item of UNLOCK_ITEMS) {
      if (parsed.owned && parsed.owned[item.id]) {
        owned[item.id] = true;
        equipped[item.id] = parsed.equipped ? !!parsed.equipped[item.id] : true;
      }
    }
    return { owned, equipped };
  } catch (_) {
    return empty;
  }
}

export function saveUnlocks(state) {
  try {
    localStorage.setItem(UNLOCKS_KEY, JSON.stringify({
      owned: state.owned || {},
      equipped: state.equipped || {},
    }));
  } catch (_) {}
}

// ---- 3D Guiding White Dove ----
function createGuidingDove() {
  const group = new THREE.Group();

  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff0c8,
    emissiveIntensity: 0.42,
    roughness: 0.35,
  });
  const wingTipMat = new THREE.MeshStandardMaterial({
    color: 0xf7f1e1,
    emissive: 0xffe6a8,
    emissiveIntensity: 0.3,
    roughness: 0.4,
    side: THREE.DoubleSide,
  });
  const beakMat = new THREE.MeshStandardMaterial({ color: 0xe6a83a, roughness: 0.45 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1a1410, roughness: 0.2 });

  // Soft body (faces local +Z)
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), whiteMat);
  body.scale.set(0.85, 0.78, 1.45);
  group.add(body);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), whiteMat);
  chest.position.set(0, 0.04, 0.14);
  group.add(chest);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), whiteMat);
  head.position.set(0, 0.12, 0.22);
  group.add(head);

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.075, 6), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.11, 0.31);
  group.add(beak);

  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 5), eyeMat);
    eye.position.set(s * 0.062, 0.135, 0.265);
    group.add(eye);
  }

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 6), wingTipMat);
  tail.rotation.x = -Math.PI * 0.42;
  tail.scale.set(1.25, 1, 0.22);
  tail.position.set(0, 0.02, -0.26);
  group.add(tail);

  function makeWing(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.09, 0.05, 0.02);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.022, 0.18), whiteMat);
    inner.position.set(side * 0.13, 0, -0.02);
    pivot.add(inner);
    const outer = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.016, 0.13), wingTipMat);
    outer.position.set(side * 0.34, 0.01, -0.05);
    outer.rotation.y = side * -0.18;
    pivot.add(outer);
    return pivot;
  }
  const wingL = makeWing(-1);
  const wingR = makeWing(1);
  group.add(wingL, wingR);

  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xffe6a0,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), haloMat);
  group.add(halo);

  const glow = new THREE.PointLight(0xffe7a8, 1.35, 6.5, 1.6);
  group.add(glow);

  group.visible = false;
  group.userData = { wingL, wingR, haloMat, glow };
  return group;
}

// ---- 3D Royal Ivory-White Stallion (matches wildlife/level2 mount rig) ----
function createRoyalWhiteStallion() {
  const g = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({
    color: 0xf7f3ea,
    emissive: 0x2b2210,
    emissiveIntensity: 0.12,
    roughness: 0.48,
  });
  const maneMat = new THREE.MeshStandardMaterial({
    color: 0xf1deb0,
    emissive: 0x3b2c0c,
    emissiveIntensity: 0.15,
    roughness: 0.58,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe6be56,
    metalness: 0.65,
    roughness: 0.26,
    emissive: 0x4d3406,
    emissiveIntensity: 0.25,
  });
  const hoofMat = new THREE.MeshStandardMaterial({ color: 0x3c3228, roughness: 0.72 });
  const muzzleMat = new THREE.MeshStandardMaterial({ color: 0xdfd3c2, roughness: 0.65 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x16100b, roughness: 0.2 });

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), coatMat);
  chest.scale.set(1.05, 1.0, 0.84);
  chest.position.set(0.44, 1.48, 0);
  chest.castShadow = true;
  g.add(chest);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.44, 1.15, 12), coatMat);
  barrel.rotation.z = Math.PI / 2;
  barrel.scale.set(1.0, 1.0, 0.86);
  barrel.position.set(-0.08, 1.46, 0);
  barrel.castShadow = true;
  g.add(barrel);

  const croup = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), coatMat);
  croup.scale.set(1.12, 1.02, 0.86);
  croup.position.set(-0.62, 1.5, 0);
  croup.castShadow = true;
  g.add(croup);

  const blanket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.455, 0.455, 0.62, 12, 1, true, -Math.PI * 0.42, Math.PI * 0.84),
    new THREE.MeshStandardMaterial({ color: 0x8e2b2b, roughness: 0.65, side: THREE.DoubleSide })
  );
  blanket.rotation.z = Math.PI / 2;
  blanket.rotation.x = Math.PI / 2;
  blanket.position.set(-0.05, 1.47, 0);
  g.add(blanket);

  const girth = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.025, 6, 18), goldMat);
  girth.rotation.y = Math.PI / 2;
  girth.scale.set(0.88, 1.02, 1);
  girth.position.set(-0.05, 1.47, 0);
  g.add(girth);

  const LEG_TOP = 1.08;
  const legs = [];
  const knees = [];
  const legPos = [[0.52, 0.22], [0.52, -0.22], [-0.6, 0.22], [-0.6, -0.22]];
  for (const [lx, lz] of legPos) {
    const hip = new THREE.Group();
    hip.position.set(lx, LEG_TOP, lz);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.082, 0.54, 8), coatMat);
    upper.position.y = -0.27;
    upper.castShadow = true;
    hip.add(upper);
    const knee = new THREE.Group();
    knee.position.y = -0.54;
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.5, 8), coatMat);
    lower.position.y = -0.25;
    lower.castShadow = true;
    knee.add(lower);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.074, 0.1, 8), hoofMat);
    hoof.position.y = -0.5;
    knee.add(hoof);
    hip.add(knee);
    g.add(hip);
    legs.push(hip);
    knees.push(knee);
  }

  const neckPivot = new THREE.Group();
  neckPivot.position.set(0.62, 1.62, 0);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.27, 0.95, 10), coatMat);
  neck.position.set(0.24, 0.4, 0);
  neck.rotation.z = -0.55;
  neck.scale.set(1, 1, 0.78);
  neck.castShadow = true;
  neckPivot.add(neck);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 6, 16), goldMat);
  collar.position.set(0.14, 0.22, 0);
  collar.rotation.z = 0.85;
  collar.rotation.y = Math.PI / 2;
  neckPivot.add(collar);

  const headPivot = new THREE.Group();
  headPivot.position.set(0.5, 0.82, 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), coatMat);
  skull.scale.set(1.25, 1.0, 0.85);
  skull.position.set(0.08, 0, 0);
  skull.castShadow = true;
  headPivot.add(skull);
  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.46, 10), coatMat);
  muzzle.position.set(0.36, -0.14, 0);
  muzzle.rotation.z = -1.05;
  headPivot.add(muzzle);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), muzzleMat);
  nose.scale.set(1.0, 0.85, 1.05);
  nose.position.set(0.57, -0.25, 0);
  headPivot.add(nose);
  const bridle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.014, 6, 14), goldMat);
  bridle.position.set(0.32, -0.11, 0);
  bridle.rotation.y = Math.PI / 2;
  bridle.rotation.x = 0.48;
  headPivot.add(bridle);
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), eyeMat);
    eye.position.set(0.16, 0.05, side * 0.155);
    headPivot.add(eye);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 6), coatMat);
    ear.position.set(-0.06, 0.24, side * 0.1);
    ear.rotation.x = side * 0.22;
    ear.rotation.z = 0.18;
    headPivot.add(ear);
  }
  const forelock = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.26, 6), maneMat);
  forelock.position.set(0.02, 0.2, 0);
  forelock.rotation.z = -1.2;
  headPivot.add(forelock);
  neckPivot.add(headPivot);

  const manePivot = new THREE.Group();
  manePivot.position.set(0.02, 0.12, 0);
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const strand = new THREE.Mesh(new THREE.CapsuleGeometry(0.045 - t * 0.012, 0.26, 3, 6), maneMat);
    strand.position.set(0.02 + t * 0.46, 0.2 + t * 0.62 - 0.1, 0.1 - (i % 2) * 0.02);
    strand.rotation.z = -0.95;
    strand.rotation.x = -0.35;
    manePivot.add(strand);
    const strand2 = strand.clone();
    strand2.position.z = -0.1 + (i % 2) * 0.02;
    strand2.rotation.x = 0.35;
    manePivot.add(strand2);
  }
  neckPivot.add(manePivot);
  g.add(neckPivot);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(-1.0, 1.62, 0);
  tailPivot.add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), maneMat));
  for (let i = 0; i < 5; i++) {
    const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.075 - i * 0.006, 0.78, 4, 7), maneMat);
    lock.position.set(-0.1 - i * 0.012, -0.46, (i - 2) * 0.035);
    lock.rotation.z = -0.22;
    tailPivot.add(lock);
  }
  g.add(tailPivot);

  g.visible = false;
  g.userData = {
    kind: 'horse',
    label: 'Royal White Stallion',
    seatY: 1.86,
    ridden: false,
    jumpY: 0,
    gaitPhase: 0,
    gaitAmount: 0,
    speedNorm: 0,
    airborne: false,
    phase: 1.3,
    isSummoned: true,
    speedBonus: 1.12,
    neckPivot,
    headPivot,
    manePivot,
    tailPivot,
    legs,
    knees,
    legTop: LEG_TOP,
  };
  return g;
}

export function createUnlocksSystem(opts) {
  const {
    scene,
    player,
    audio,
    getTerrainHeight,
    getMounts,
    getActiveStepPos,
    canOpen = () => true,
    onOpenChange = () => {},
    getPhase = () => 'playing',
    isOtherModalOpen = () => false,
  } = opts;

  let state = loadUnlocks();
  let modalOpen = false;

  const dove = createGuidingDove();
  scene.add(dove);
  const dovePos = new THREE.Vector3();
  let doveInitialized = false;

  const stallion = createRoyalWhiteStallion();
  scene.add(stallion);
  let stallionSummoned = false;
  let stallionTrotting = false;
  const stallionTarget = new THREE.Vector3();

  const bursts = [];
  const sparkGeo = new THREE.SphereGeometry(0.07, 6, 5);
  function spawnSparkles(x, y, z, colorHex = 0xffe492, count = 14) {
    const pts = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(
        sparkGeo,
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.95 })
      );
      m.position.set(x, y, z);
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 1.4 + Math.random() * 2.2;
      m.userData.v = new THREE.Vector3(Math.cos(a) * spd, 1.5 + Math.random() * 2.0, Math.sin(a) * spd);
      scene.add(m);
      pts.push(m);
    }
    bursts.push({ pts, life: 0, dur: 0.95 });
  }

  const modalEl = document.getElementById('unlocks-modal');
  const balanceEl = document.getElementById('unlocks-balance');
  const gridEl = document.getElementById('unlocks-grid');
  const closeBtn = document.getElementById('btn-close-unlocks');
  const blessingsBadge = document.getElementById('blessings-badge');
  const blessingsCountEl = document.getElementById('blessings-count');
  const unlocksHudBtn = document.getElementById('btn-unlocks');
  const unlocksCreatorBtn = document.getElementById('btn-unlocks-creator');
  const toastEl = document.getElementById('blessing-toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    void toastEl.offsetWidth;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
      toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 320);
    }, 2900);
  }

  function syncHudBlessings() {
    const b = loadBlessings();
    if (blessingsCountEl) blessingsCountEl.textContent = String(b);
    if (balanceEl) balanceEl.textContent = '✨ ' + b + ' Blessings Available';
  }

  function registerStallionInMounts() {
    const mounts = getMounts ? getMounts() : null;
    if (mounts && !mounts.includes(stallion)) mounts.push(stallion);
  }

  function unregisterStallionFromMounts() {
    const mounts = getMounts ? getMounts() : null;
    if (mounts) {
      const idx = mounts.indexOf(stallion);
      if (idx >= 0) mounts.splice(idx, 1);
    }
  }

  function applyAllRewards() {
    if (player && player.setSpeedBonus) {
      player.setSpeedBonus(state.equipped.swift_footsteps ? 1.2 : 1.0);
    }
    if (player && player.setRoyalGear) {
      player.setRoyalGear(!!state.equipped.royal_mantle);
    }
    const phaseNow = getPhase();
    const doveActive = !!state.equipped.guiding_dove && phaseNow === 'playing';
    dove.visible = doveActive;
    if (doveActive && !doveInitialized && player && player.root) {
      dovePos.set(player.root.position.x + 1.4, player.root.position.y + 2.5, player.root.position.z + 0.8);
      dove.position.copy(dovePos);
      doveInitialized = true;
    }
    if (!state.equipped.stallion_whistle && stallionSummoned) {
      if (player && player.getMount && player.getMount() === stallion) player.dismount();
      stallion.visible = false;
      stallionSummoned = false;
      stallionTrotting = false;
      unregisterStallionFromMounts();
    }
  }

  function canCallStallion() {
    return !!(state.owned.stallion_whistle && state.equipped.stallion_whistle && getPhase() === 'playing');
  }

  function summonStallion() {
    if (!canCallStallion()) return false;
    if (!player || !player.root) return false;
    if (player.getMount && player.getMount() === stallion) {
      showToast('🐎 Already riding your Royal White Stallion!');
      return true;
    }
    if (player.isMounted && player.isMounted()) player.dismount();

    const p = player.root.position;
    const yaw = player.root.rotation.y;
    const fwdX = Math.sin(yaw);
    const fwdZ = Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    const tx = p.x + fwdX * 2.6 + rightX * 1.9;
    const tz = p.z + fwdZ * 2.6 + rightZ * 1.9;
    const ty = getTerrainHeight ? getTerrainHeight(tx, tz) : p.y;
    stallionTarget.set(tx, ty, tz);

    const sx = tx + rightX * 4.2 - fwdX * 2.2;
    const sz = tz + rightZ * 4.2 - fwdZ * 2.2;
    const sy = getTerrainHeight ? getTerrainHeight(sx, sz) : p.y;

    stallion.position.set(sx, sy, sz);
    stallion.rotation.y = Math.atan2(-(tz - sz), tx - sx);
    stallion.visible = true;
    stallion.userData.ridden = false;
    stallion.userData.jumpY = 0;
    stallionSummoned = true;
    stallionTrotting = true;
    registerStallionInMounts();

    spawnSparkles(sx, sy + 1.4, sz, 0xfff0b8, 14);
    if (audio && audio.playDiscoveryChime) audio.playDiscoveryChime();
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    showToast(isTouch ? '🐎 Royal White Stallion arrived! Tap Ride' : '🐎 Royal White Stallion arrived! Press E to Ride');
    return true;
  }

  function unlockItem(id) {
    const item = UNLOCK_ITEMS.find((x) => x.id === id);
    if (!item || state.owned[id]) return false;
    const balance = loadBlessings();
    if (balance < item.cost) return false;

    saveBlessings(balance - item.cost);
    state.owned[id] = true;
    state.equipped[id] = true;
    saveUnlocks(state);
    applyAllRewards();
    syncHudBlessings();
    renderCards();

    if (player && player.root) {
      spawnSparkles(player.root.position.x, player.root.position.y + 1.8, player.root.position.z, 0xffe48c, 18);
    }
    if (audio && audio.playDiscoveryChime) audio.playDiscoveryChime();
    showToast('✨ Unlocked: ' + item.name + '!');
    return true;
  }

  function toggleEquip(id) {
    if (!state.owned[id]) return false;
    state.equipped[id] = !state.equipped[id];
    saveUnlocks(state);
    applyAllRewards();
    renderCards();
    return state.equipped[id];
  }

  function renderCards() {
    if (!gridEl) return;
    const balance = loadBlessings();
    syncHudBlessings();

    gridEl.innerHTML = '';
    for (const item of UNLOCK_ITEMS) {
      const owned = !!state.owned[item.id];
      const equipped = !!state.equipped[item.id];
      const canAfford = balance >= item.cost;

      const card = document.createElement('div');
      card.className = 'unlock-card' + (owned ? (equipped ? ' is-equipped' : ' is-owned') : '');
      card.dataset.unlockId = item.id;

      let btnHtml = '';
      if (owned) {
        btnHtml = '<button type="button" class="unlock-action-btn ' + (equipped ? 'equipped' : 'owned-off') + '" data-action="toggle" data-id="' + item.id + '">' + (equipped ? 'Equipped ✓' : 'Equip') + '</button>';
      } else if (canAfford) {
        btnHtml = '<button type="button" class="unlock-action-btn can-buy" data-action="buy" data-id="' + item.id + '">Unlock (✨ ' + item.cost + ')</button>';
      } else {
        const need = item.cost - balance;
        btnHtml = '<button type="button" class="unlock-action-btn locked" disabled title="Pick fruit or harvest sheaves in Eden &amp; Outside Eden to earn Blessings!">Need ' + need + ' more</button>';
      }

      card.innerHTML =
        '<div class="unlock-card-top">' +
          '<div class="unlock-icon" aria-hidden="true">' + item.icon + '</div>' +
          '<div class="unlock-meta">' +
            '<h3 class="unlock-name">' + item.name + '</h3>' +
            '<div class="unlock-tagline">' + item.tagline + '</div>' +
          '</div>' +
          '<div class="unlock-cost' + (owned ? ' owned' : '') + '">' + (owned ? 'Owned' : '✨ ' + item.cost) + '</div>' +
        '</div>' +
        '<p class="unlock-desc">' + item.description + '</p>' +
        '<div class="unlock-card-foot">' + btnHtml + '</div>';
      gridEl.appendChild(card);
    }

    gridEl.querySelectorAll('button[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        if (btn.dataset.action === 'buy') unlockItem(id);
        else if (btn.dataset.action === 'toggle') toggleEquip(id);
      });
    });
  }

  function open() {
    if (!modalEl || modalOpen) return;
    if (!canOpen()) return;
    modalOpen = true;
    state = loadUnlocks();
    renderCards();
    modalEl.classList.remove('hidden');
    document.body.classList.add('unlocks-open');
    if (player && player.clearKeys) player.clearKeys();
    onOpenChange(true);
  }

  function close() {
    if (!modalEl || !modalOpen) return;
    modalOpen = false;
    modalEl.classList.add('hidden');
    document.body.classList.remove('unlocks-open');
    onOpenChange(false);
  }

  function toggle() {
    if (modalOpen) close();
    else open();
  }

  if (closeBtn) closeBtn.addEventListener('click', close);
  if (modalEl) {
    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) close();
    });
  }
  if (blessingsBadge) {
    blessingsBadge.addEventListener('click', (e) => {
      e.stopPropagation();
      toggle();
    });
  }
  if (unlocksHudBtn) {
    unlocksHudBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggle();
    });
  }
  if (unlocksCreatorBtn) {
    unlocksCreatorBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      open();
    });
  }

  window.addEventListener('thebook:blessings-changed', () => {
    syncHudBlessings();
    if (modalOpen) renderCards();
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && modalOpen) {
      e.preventDefault();
      close();
      return;
    }
    if (e.code === 'KeyG' && !modalOpen && !isOtherModalOpen() && getPhase() === 'playing') {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (canCallStallion()) {
        e.preventDefault();
        summonStallion();
      }
    }
  });

  syncHudBlessings();
  applyAllRewards();

  function animateIdleStallion(dt, elapsed) {
    const u = stallion.userData;
    const moving = stallionTrotting;
    const targetAmt = moving ? 1 : 0;
    u.gaitAmount = THREE.MathUtils.lerp(u.gaitAmount, targetAmt, dt * 8);
    u.gaitPhase += dt * (moving ? 9.2 : 2.2);
    const amp = 0.56 * u.gaitAmount;
    const ph = u.gaitPhase;
    const sw = [Math.sin(ph), -Math.sin(ph), -Math.sin(ph), Math.sin(ph)];
    for (let i = 0; i < 4; i++) {
      u.legs[i].rotation.z = sw[i] * amp;
      if (u.knees && u.knees[i]) {
        const fold = Math.max(0, -sw[i]) * 0.55 * u.gaitAmount;
        u.knees[i].rotation.z = THREE.MathUtils.lerp(u.knees[i].rotation.z, -fold, dt * 10);
      }
    }
    u.neckPivot.rotation.z = THREE.MathUtils.lerp(u.neckPivot.rotation.z, 0.04 + Math.sin(elapsed * 2.1) * 0.04, dt * 6);
    u.tailPivot.rotation.z = -0.14 - u.gaitAmount * 0.25 + Math.sin(elapsed * 4.5) * 0.07;
  }

  function update(dt, elapsed) {
    const phaseNow = getPhase();

    const showDove = Boolean(state.equipped.guiding_dove && phaseNow === 'playing' && player && player.root);
    dove.visible = showDove;
    if (showDove) {
      const p = player.root.position;
      const stepPos = getActiveStepPos ? getActiveStepPos() : null;
      const orbitA = elapsed * 1.15;
      let tx = p.x + Math.cos(orbitA) * 1.55;
      let tz = p.z + Math.sin(orbitA) * 1.55;
      let ty = p.y + 2.45 + Math.sin(elapsed * 2.6) * 0.22;

      if (stepPos) {
        const dx = stepPos.x - p.x;
        const dz = stepPos.z - p.z;
        const len = Math.hypot(dx, dz);
        if (len > 2.5) {
          tx += (dx / len) * 1.15;
          tz += (dz / len) * 1.15;
        }
      }

      if (!doveInitialized) {
        dovePos.set(tx, ty, tz);
        doveInitialized = true;
      } else {
        dovePos.x = THREE.MathUtils.lerp(dovePos.x, tx, 1 - Math.exp(-dt * 3.6));
        dovePos.y = THREE.MathUtils.lerp(dovePos.y, ty, 1 - Math.exp(-dt * 4.2));
        dovePos.z = THREE.MathUtils.lerp(dovePos.z, tz, 1 - Math.exp(-dt * 3.6));
      }
      dove.position.copy(dovePos);

      let desiredYaw = Math.atan2(tx - dovePos.x, tz - dovePos.z);
      if (stepPos) {
        const dx = stepPos.x - dovePos.x;
        const dz = stepPos.z - dovePos.z;
        if (Math.hypot(dx, dz) > 2.0) desiredYaw = Math.atan2(dx, dz);
      }
      let diff = desiredYaw - dove.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      dove.rotation.y += diff * Math.min(1, dt * 4.5);

      const flap = Math.sin(elapsed * 8.5) * 0.52 + 0.14;
      dove.userData.wingL.rotation.z = -flap;
      dove.userData.wingR.rotation.z = flap;
      dove.userData.haloMat.opacity = 0.17 + 0.08 * Math.sin(elapsed * 3.2);
    }

    if (stallionSummoned) {
      if (phaseNow !== 'playing') {
        stallion.visible = false;
      } else {
        stallion.visible = true;
        if (!stallion.userData.ridden) {
          if (stallionTrotting) {
            const dx = stallionTarget.x - stallion.position.x;
            const dz = stallionTarget.z - stallion.position.z;
            const dist = Math.hypot(dx, dz);
            if (dist < 0.25) {
              stallionTrotting = false;
            } else {
              const step = Math.min(dist, dt * 7.8);
              stallion.position.x += (dx / dist) * step;
              stallion.position.z += (dz / dist) * step;
              stallion.position.y = getTerrainHeight
                ? getTerrainHeight(stallion.position.x, stallion.position.z)
                : stallionTarget.y;
              stallion.rotation.y = Math.atan2(-dz, dx);
            }
          }
          animateIdleStallion(dt, elapsed);
        }
      }
    }

    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.life += dt;
      const k = b.life / b.dur;
      for (const s of b.pts) {
        s.position.addScaledVector(s.userData.v, dt);
        s.userData.v.y -= 3.2 * dt;
        s.material.opacity = Math.max(0, 1 - k);
        s.scale.setScalar(Math.max(0.1, 1 - k * 0.7));
      }
      if (b.life >= b.dur) {
        for (const s of b.pts) {
          scene.remove(s);
          s.material.dispose();
        }
        bursts.splice(i, 1);
      }
    }
  }

  return {
    open,
    close,
    toggle,
    isOpen: () => modalOpen,
    getState: () => ({ owned: { ...state.owned }, equipped: { ...state.equipped } }),
    getBlessings: loadBlessings,
    unlockItem,
    toggleEquip,
    summonStallion,
    canCallStallion,
    isStallionSummoned: () => stallionSummoned,
    getDove: () => dove,
    getStallion: () => stallion,
    applyAllRewards,
    update,
  };
}
