import * as THREE from 'three';
import { getTerrainHeight as defaultTerrainHeight, WATER_LEVEL as DEFAULT_WATER_LEVEL, WORLD_RADIUS as DEFAULT_WORLD_RADIUS } from './terrain.js';

// ---------------------------------------------------------------------------
// Character appearance: palettes, presets, persistence
// ---------------------------------------------------------------------------
export const STORAGE_KEY = 'thebook_character_v1';

export const SKIN_TONES = [
  { id: 'fair', label: 'Fair', color: '#f1d2b6' },
  { id: 'light', label: 'Light', color: '#e3b892' },
  { id: 'tan', label: 'Warm Tan', color: '#d09a6c' },
  { id: 'olive', label: 'Olive', color: '#b9824f' },
  { id: 'sunkissed', label: 'Sun-kissed', color: '#9c6638' },
  { id: 'deep', label: 'Deep Warm', color: '#6b4226' },
];

export const HAIR_COLORS = [
  { id: 'black', label: 'Black', color: '#1b1512' },
  { id: 'darkbrown', label: 'Dark Brown', color: '#3b281c' },
  { id: 'chestnut', label: 'Chestnut', color: '#6b3f24' },
  { id: 'auburn', label: 'Auburn', color: '#8a3b1e' },
  { id: 'blonde', label: 'Warm Blonde', color: '#c9a05a' },
  { id: 'silver', label: 'Silver', color: '#b9b4ab' },
];

export const TUNIC_COLORS = [
  { id: 'ivory', label: 'Ivory Linen', color: '#efe3cb' },
  { id: 'olive', label: 'Olive', color: '#6f7442' },
  { id: 'sand', label: 'Sand', color: '#d3b88a' },
  { id: 'terracotta', label: 'Terracotta', color: '#b55d38' },
  { id: 'indigo', label: 'Deep Indigo', color: '#2f3a6b' },
  { id: 'forest', label: 'Forest Green', color: '#33513a' },
];

export const CLOAK_COLORS = [
  { id: 'earth', label: 'Earthy Brown', color: '#8a5a34' },
  { id: 'cream', label: 'Soft Cream', color: '#e8dcc0' },
  { id: 'olive', label: 'Olive', color: '#7a7a48' },
  { id: 'terracotta', label: 'Terracotta', color: '#a8502f' },
  { id: 'gold', label: 'Golden', color: '#c9a04a' },
  { id: 'indigo', label: 'Deep Indigo', color: '#2a3566' },
];

export const HAIR_STYLES = [
  { id: 'short', label: 'Short' },
  { id: 'wavy', label: 'Medium Wavy' },
  { id: 'long', label: 'Long Flowing' },
  { id: 'tied', label: 'Tied / Bun' },
];

export const BEARDS = [
  { id: 'none', label: 'None' },
  { id: 'short', label: 'Short Beard' },
  { id: 'full', label: 'Full Beard' },
];

export const CLOAKS = [
  { id: 'none', label: 'None' },
  { id: 'sash', label: 'Shoulder Sash' },
  { id: 'cloak', label: 'Flowing Cloak' },
];

export const ITEMS = [
  { id: 'none', label: 'None' },
  { id: 'staff', label: "Shepherd's Staff" },
  { id: 'stick', label: 'Walking Stick' },
  { id: 'lantern', label: 'Brass Lantern' },
];

export const PRESETS = {
  pilgrim: {
    label: 'Pilgrim', blurb: 'Witness of Creation',
    config: { name: 'Pilgrim', build: 'male', skin: '#b9824f', hairStyle: 'wavy', beard: 'short', hairColor: '#3b281c', tunic: '#efe3cb', cloak: 'sash', cloakColor: '#8a5a34', item: 'stick' },
  },
  seeker: {
    label: 'Seeker', blurb: 'Walker of the Garden',
    config: { name: 'Seeker', build: 'female', skin: '#d09a6c', hairStyle: 'long', beard: 'none', hairColor: '#3b281c', tunic: '#efe3cb', cloak: 'sash', cloakColor: '#e8dcc0', item: 'none' },
  },
  shepherd: {
    label: 'Shepherd', blurb: 'Tender of the Flocks',
    config: { name: 'Shepherd', build: 'male', skin: '#9c6638', hairStyle: 'wavy', beard: 'full', hairColor: '#6b3f24', tunic: '#d3b88a', cloak: 'cloak', cloakColor: '#a8502f', item: 'staff' },
  },
  traveler: {
    label: 'Traveler', blurb: 'Wanderer of the Ancient Roads',
    config: { name: 'Traveler', build: 'female', skin: '#6b4226', hairStyle: 'tied', beard: 'none', hairColor: '#1b1512', tunic: '#2f3a6b', cloak: 'cloak', cloakColor: '#c9a04a', item: 'lantern' },
  },
};

const VALID = {
  build: ['male', 'female'],
  hairStyle: HAIR_STYLES.map((h) => h.id),
  beard: BEARDS.map((b) => b.id),
  cloak: CLOAKS.map((c) => c.id),
  item: ITEMS.map((i) => i.id),
};

function isHex(v) { return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v); }

export function sanitizeName(name) {
  const clean = String(name ?? '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);
  return clean || 'Pilgrim';
}

export function normalizeConfig(cfg) {
  const base = { ...PRESETS.pilgrim.config, preset: 'pilgrim' };
  const out = { ...base, ...(cfg && typeof cfg === 'object' ? cfg : {}) };
  // Migrate legacy Adam / Eve playable presets so Adam & Eve remain unique living NPCs in Eden
  if (out.preset === 'adam') out.preset = 'pilgrim';
  if (out.preset === 'eve') out.preset = 'seeker';
  for (const k of Object.keys(VALID)) if (!VALID[k].includes(out[k])) out[k] = base[k];
  for (const k of ['skin', 'hairColor', 'tunic', 'cloakColor']) if (!isHex(out[k])) out[k] = base[k];
  out.name = sanitizeName(out.name);
  if (out.name.toLowerCase() === 'adam') out.name = 'Pilgrim';
  if (out.name.toLowerCase() === 'eve') out.name = 'Seeker';
  if (typeof out.preset !== 'string') out.preset = 'custom';
  return out;
}

export function loadSavedCharacter() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return normalizeConfig(JSON.parse(raw));
  } catch (e) {
    return null;
  }
}

export function saveCharacter(cfg) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeConfig(cfg))); } catch (e) { /* storage unavailable */ }
}

export function randomConfig(keepName) {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const build = Math.random() < 0.5 ? 'male' : 'female';
  const names = ['Pilgrim', 'Eden', 'Asher', 'Miriam', 'Caleb', 'Leah', 'Noah', 'Hannah', 'Ezra', 'Ruth'];
  return normalizeConfig({
    preset: 'custom',
    name: keepName || pick(names),
    build,
    skin: pick(SKIN_TONES).color,
    hairStyle: build === 'female' ? pick(['long', 'long', 'tied', 'wavy']) : pick(['short', 'wavy', 'wavy', 'tied']),
    beard: build === 'female' ? 'none' : pick(['none', 'short', 'short', 'full']),
    hairColor: pick(HAIR_COLORS).color,
    tunic: pick(TUNIC_COLORS).color,
    cloak: pick(CLOAKS).id,
    cloakColor: pick(CLOAK_COLORS).color,
    item: pick(ITEMS).id,
  });
}

// ---------------------------------------------------------------------------
// Player
// ---------------------------------------------------------------------------
function shade(hex, amount) {
    const c = new THREE.Color(hex);
    if (amount >= 0) c.lerp(new THREE.Color(0xffffff), amount);
    else c.lerp(new THREE.Color(0x000000), -amount);
    return c;
  }

function disposeTree(obj) {
    obj.traverse((child) => {
      if (child.isMesh) {
        if (child.geometry) child.geometry.dispose();
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        for (const m of mats) if (m) m.dispose();
      }
    });
  }

function mesh(geo, mat, x = 0, y = 0, z = 0, shadow = true) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = shadow;
    return m;
  }

export function buildHumanRig(bodyGroup, cfg) {
    // Remove & dispose the previous character meshes (no leaks on repeated changes)
    while (bodyGroup.children.length) {
      const child = bodyGroup.children[0];
      bodyGroup.remove(child);
      disposeTree(child);
    }

    const female = cfg.build === 'female';
    const skinMat = new THREE.MeshStandardMaterial({ color: cfg.skin, roughness: 0.72 });
    const hairMat = new THREE.MeshStandardMaterial({ color: cfg.hairColor, roughness: 0.85 });
    const tunicMat = new THREE.MeshStandardMaterial({ color: cfg.tunic, roughness: 0.85 });
    const sashMat = new THREE.MeshStandardMaterial({ color: shade(cfg.tunic, -0.45), roughness: 0.8 });
    const cloakMat = new THREE.MeshStandardMaterial({ color: cfg.cloakColor, roughness: 0.82, side: THREE.DoubleSide });
    const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xd9a84e, roughness: 0.5, metalness: 0.25 });
    const sandalMat = new THREE.MeshStandardMaterial({ color: 0x6b472b, roughness: 0.88 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x241a12, roughness: 0.4 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x7a5432, roughness: 0.85 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xc9973f, roughness: 0.35, metalness: 0.75 });

    const shoulderX = female ? 0.285 : 0.31;
    const hipX = female ? 0.115 : 0.13;

    // ---- Torso ----
    const torso = mesh(new THREE.CylinderGeometry(female ? 0.215 : 0.24, female ? 0.25 : 0.30, 0.72, 12), tunicMat, 0, 1.15, 0);
    bodyGroup.add(torso);

    let skirt;
    if (female) {
      // Modest flowing ankle-length robe
      skirt = mesh(new THREE.CylinderGeometry(0.25, 0.43, 1.0, 14), tunicMat, 0, 0.52, 0);
      const hem = mesh(new THREE.TorusGeometry(0.425, 0.018, 6, 20), goldTrimMat, 0, 0.035, 0, false);
      hem.rotation.x = Math.PI / 2;
      bodyGroup.add(hem);
    } else {
      // Knee-length tunic
      skirt = mesh(new THREE.CylinderGeometry(0.29, 0.36, 0.45, 12), tunicMat, 0, 0.65, 0);
    }
    bodyGroup.add(skirt);

    const belt = mesh(new THREE.CylinderGeometry(female ? 0.255 : 0.295, female ? 0.265 : 0.305, 0.12, 12), sashMat, 0, 0.86, 0, false);
    bodyGroup.add(belt);

    const trim = mesh(new THREE.TorusGeometry(female ? 0.215 : 0.24, 0.025, 6, 16), goldTrimMat, 0, 1.48, 0, false);
    trim.rotation.x = Math.PI / 2;
    bodyGroup.add(trim);

    const neck = mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.12, 8), skinMat, 0, 1.53, 0, false);
    bodyGroup.add(neck);

    // ---- Head & face ----
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.68;
    const head = mesh(new THREE.SphereGeometry(0.21, 16, 14), skinMat);
    head.scale.set(female ? 0.96 : 1, 1.04, 0.98);
    headGroup.add(head);

    for (const sx of [-1, 1]) {
      const eye = mesh(new THREE.SphereGeometry(0.024, 8, 6), eyeMat, sx * 0.075, 0.02, 0.19, false);
      headGroup.add(eye);
    }
    const nose = mesh(new THREE.SphereGeometry(0.03, 8, 6), skinMat, 0, -0.025, 0.205, false);
    headGroup.add(nose);

    // ---- Hair ----
    const cap = mesh(new THREE.SphereGeometry(0.226, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat, 0, 0.03, -0.02);
    cap.rotation.x = -0.2;
    headGroup.add(cap);

    if (cfg.hairStyle === 'short') {
      for (const sx of [-1, 1]) {
        const side = mesh(new THREE.SphereGeometry(0.07, 8, 6), hairMat, sx * 0.19, 0.0, -0.03, false);
        side.scale.set(0.55, 1.1, 1.0);
        headGroup.add(side);
      }
    } else if (cfg.hairStyle === 'wavy') {
      for (const sx of [-1, 1]) {
        const side = mesh(new THREE.SphereGeometry(0.085, 8, 6), hairMat, sx * 0.195, -0.06, -0.02, false);
        side.scale.set(0.6, 1.7, 1.05);
        headGroup.add(side);
      }
      const back = mesh(new THREE.SphereGeometry(0.2, 12, 10), hairMat, 0, -0.08, -0.09);
      back.scale.set(1.02, 1.05, 0.75);
      headGroup.add(back);
      for (let i = 0; i < 5; i++) {
        const a = (i / 4 - 0.5) * 2.2;
        const curl = mesh(new THREE.SphereGeometry(0.06, 8, 6), hairMat, Math.sin(a) * 0.17, 0.17 - Math.abs(a) * 0.02, Math.cos(a) * 0.15, false);
        headGroup.add(curl);
      }
    } else if (cfg.hairStyle === 'long') {
      for (const sx of [-1, 1]) {
        const side = mesh(new THREE.SphereGeometry(0.08, 8, 6), hairMat, sx * 0.19, -0.12, 0.0, false);
        side.scale.set(0.55, 2.6, 1.0);
        headGroup.add(side);
      }
      const flow = mesh(new THREE.CapsuleGeometry(0.17, 0.5, 6, 12), hairMat, 0, -0.36, -0.13);
      flow.scale.set(1.15, 1, 0.62);
      headGroup.add(flow);
      const flowTop = mesh(new THREE.SphereGeometry(0.2, 12, 10), hairMat, 0, -0.05, -0.08);
      flowTop.scale.set(1.05, 1.0, 0.8);
      headGroup.add(flowTop);
    } else if (cfg.hairStyle === 'tied') {
      const bun = mesh(new THREE.SphereGeometry(0.1, 10, 8), hairMat, 0, 0.08, -0.23);
      headGroup.add(bun);
      const tie = mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 12), goldTrimMat, 0, 0.07, -0.17, false);
      headGroup.add(tie);
      // Braided tail falling down the back
      for (let i = 0; i < 4; i++) {
        const seg = mesh(new THREE.SphereGeometry(0.06 - i * 0.008, 8, 6), hairMat, 0, -0.02 - i * 0.1, -0.24 + i * 0.012, false);
        seg.scale.set(0.9, 1.2, 0.8);
        headGroup.add(seg);
      }
      for (const sx of [-1, 1]) {
        const side = mesh(new THREE.SphereGeometry(0.06, 8, 6), hairMat, sx * 0.19, -0.02, -0.02, false);
        side.scale.set(0.5, 1.3, 1.0);
        headGroup.add(side);
      }
    }

    // ---- Beard ----
    if (cfg.beard !== 'none') {
      const full = cfg.beard === 'full';
      const beard = mesh(new THREE.SphereGeometry(0.2, 12, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), hairMat, 0, -0.035, 0.012);
      beard.scale.set(0.98, full ? 1.35 : 0.95, 0.98);
      headGroup.add(beard);
      const chin = mesh(new THREE.SphereGeometry(full ? 0.1 : 0.07, 8, 6), hairMat, 0, full ? -0.25 : -0.19, 0.07, false);
      chin.scale.set(1.1, full ? 1.3 : 0.8, 0.8);
      headGroup.add(chin);
      const stache = mesh(new THREE.SphereGeometry(0.05, 8, 6), hairMat, 0, -0.075, 0.19, false);
      stache.scale.set(1.7, 0.45, 0.5);
      headGroup.add(stache);
    }
    bodyGroup.add(headGroup);

    // ---- Arms ----
    const armGeo = new THREE.CapsuleGeometry(female ? 0.058 : 0.065, 0.46, 5, 8);
    const sleeveGeo = new THREE.CylinderGeometry(female ? 0.078 : 0.085, female ? 0.1 : 0.095, female ? 0.34 : 0.24, 8);

    function makeArm(sx) {
      const pivot = new THREE.Group();
      pivot.position.set(sx * shoulderX, 1.44, 0);
      const sleeve = mesh(sleeveGeo, tunicMat, 0, female ? -0.15 : -0.1, 0, false);
      const arm = mesh(armGeo, skinMat, 0, -0.34, 0);
      const hand = mesh(new THREE.SphereGeometry(female ? 0.058 : 0.066, 8, 6), skinMat, 0, -0.62, 0, false);
      pivot.add(sleeve, arm, hand);
      bodyGroup.add(pivot);
      return pivot;
    }
    const armLPivot = makeArm(-1);
    const armRPivot = makeArm(1);

    // ---- Legs & sandals ----
    const legGeo = new THREE.CapsuleGeometry(0.08, 0.46, 5, 8);
    const footGeo = new THREE.BoxGeometry(0.14, 0.08, 0.24);
    function makeLeg(sx) {
      const pivot = new THREE.Group();
      pivot.position.set(sx * hipX, 0.56, 0);
      if (!female) {
        const leg = mesh(legGeo, skinMat, 0, -0.26, 0);
        pivot.add(leg);
      }
      const foot = mesh(footGeo, sandalMat, 0, -0.52, 0.04);
      pivot.add(foot);
      bodyGroup.add(pivot);
      return pivot;
    }
    const legLPivot = makeLeg(-1);
    const legRPivot = makeLeg(1);

    // ---- Cloak / mantle ----
    if (cfg._royalGear) {
      // Royal Golden Mantle (Blessings Unlock)
      const royalFabric = new THREE.MeshStandardMaterial({
        color: 0xf7eed8,
        emissive: 0x3b2c0d,
        emissiveIntensity: 0.22,
        roughness: 0.45,
        side: THREE.DoubleSide,
      });
      const royalGold = new THREE.MeshStandardMaterial({
        color: 0xeac256,
        metalness: 0.68,
        roughness: 0.24,
        emissive: 0x6b4b08,
        emissiveIntensity: 0.36,
        side: THREE.DoubleSide,
      });
      const len = female ? 1.32 : 1.15;
      const cape = mesh(new THREE.CylinderGeometry(0.34, female ? 0.56 : 0.52, len, 18, 1, true, Math.PI * 0.58, Math.PI * 0.84), royalFabric, 0, 1.46 - len / 2, -0.02);
      bodyGroup.add(cape);
      const hem = mesh(new THREE.CylinderGeometry(female ? 0.545 : 0.505, female ? 0.565 : 0.525, 0.11, 18, 1, true, Math.PI * 0.58, Math.PI * 0.84), royalGold, 0, 1.46 - len + 0.055, -0.02);
      bodyGroup.add(hem);
      const mantle = mesh(new THREE.SphereGeometry(0.35, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.46), royalFabric, 0, 1.42, -0.01);
      mantle.scale.set(1.06, 0.52, 1.02);
      bodyGroup.add(mantle);
      const collar = mesh(new THREE.TorusGeometry(0.28, 0.032, 8, 22), royalGold, 0, 1.44, 0.0);
      collar.rotation.x = Math.PI / 2;
      bodyGroup.add(collar);
      const clasp = mesh(new THREE.OctahedronGeometry(0.055, 0), royalGold, 0, 1.42, 0.29, false);
      bodyGroup.add(clasp);
    } else if (cfg.cloak === 'sash') {
      const sash = mesh(new THREE.TorusGeometry(0.3, 0.055, 8, 24), cloakMat, 0, 1.2, 0);
      sash.rotation.set(Math.PI / 2, 0, 0);
      sash.rotation.y = 0.0;
      sash.scale.set(female ? 0.92 : 1, 1, 1.25);
      // diagonal: tilt around Z and X
      sash.rotation.z = 0.62;
      sash.rotation.x = Math.PI / 2 - 0.12;
      bodyGroup.add(sash);
      if (female) {
        // Soft shawl draped over both shoulders
        const shawl = mesh(new THREE.SphereGeometry(0.31, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), cloakMat, 0, 1.36, -0.01);
        shawl.scale.set(female ? 1.0 : 1.08, 0.55, 0.95);
        bodyGroup.add(shawl);
      }
    } else if (cfg.cloak === 'cloak') {
      const len = female ? 1.25 : 1.05;
      const cloak = mesh(new THREE.CylinderGeometry(0.33, female ? 0.5 : 0.46, len, 16, 1, true, Math.PI * 0.62, Math.PI * 0.76), cloakMat, 0, 1.46 - len / 2, -0.02);
      bodyGroup.add(cloak);
      const mantle = mesh(new THREE.SphereGeometry(0.33, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), cloakMat, 0, 1.4, -0.01);
      mantle.scale.set(1.02, 0.5, 0.98);
      bodyGroup.add(mantle);
      const clasp = mesh(new THREE.SphereGeometry(0.035, 8, 6), goldTrimMat, 0, 1.42, 0.27, false);
      bodyGroup.add(clasp);
    }

    // ---- Carried item (right hand) ----
    let itemGroup = null;
    let lanternGlow = null;
    if (cfg._royalGear) {
      // Glowing Ornate Shepherd's Staff (Blessings Unlock)
      itemGroup = new THREE.Group();
      itemGroup.position.set(0.02, -0.62, 0.04);
      armRPivot.add(itemGroup);
      const gildedWood = new THREE.MeshStandardMaterial({ color: 0x6b4722, roughness: 0.45, metalness: 0.25 });
      const ornateGold = new THREE.MeshStandardMaterial({
        color: 0xf0c95c,
        metalness: 0.72,
        roughness: 0.22,
        emissive: 0x7d580a,
        emissiveIntensity: 0.42,
      });
      const orbMat = new THREE.MeshStandardMaterial({
        color: 0xfff3c4,
        emissive: 0xffd268,
        emissiveIntensity: 1.55,
        roughness: 0.15,
      });
      const shaft = mesh(new THREE.CylinderGeometry(0.023, 0.03, 1.92, 8), gildedWood, 0.05, 0.34, 0.02);
      itemGroup.add(shaft);
      for (const ry of [0.15, 0.78, 1.12]) {
        const band = mesh(new THREE.TorusGeometry(0.032, 0.01, 6, 12), ornateGold, 0.05, ry, 0.02, false);
        band.rotation.x = Math.PI / 2;
        itemGroup.add(band);
      }
      const crook = mesh(new THREE.TorusGeometry(0.13, 0.024, 8, 18, Math.PI * 1.45), ornateGold, 0.05 - 0.11, 1.32, 0.02);
      crook.rotation.z = Math.PI * 0.14;
      itemGroup.add(crook);
      const orb = mesh(new THREE.OctahedronGeometry(0.068, 1), orbMat, 0.05 - 0.1, 1.31, 0.02, false);
      itemGroup.add(orb);
      lanternGlow = new THREE.PointLight(0xffd778, 1.55, 5.2, 1.6);
      lanternGlow.position.set(0.05 - 0.1, 1.31, 0.02);
      itemGroup.add(lanternGlow);
    } else if (cfg.item !== 'none') {
      itemGroup = new THREE.Group();
      itemGroup.position.set(0.02, -0.62, 0.04);
      armRPivot.add(itemGroup);

      if (cfg.item === 'stick') {
        const stick = mesh(new THREE.CylinderGeometry(0.022, 0.028, 1.55, 7), woodMat, 0.05, 0.2, 0.02);
        stick.rotation.x = 0.06;
        itemGroup.add(stick);
      } else if (cfg.item === 'staff') {
        const shaft = mesh(new THREE.CylinderGeometry(0.022, 0.028, 1.85, 7), woodMat, 0.05, 0.32, 0.02);
        itemGroup.add(shaft);
        const hook = mesh(new THREE.TorusGeometry(0.11, 0.022, 6, 14, Math.PI * 1.35), woodMat, 0.05 - 0.0, 1.25, 0.02);
        hook.rotation.z = Math.PI * 0.15;
        hook.position.x = 0.05 - 0.1;
        itemGroup.add(hook);
      } else if (cfg.item === 'lantern') {
        const handle = mesh(new THREE.TorusGeometry(0.05, 0.01, 6, 12, Math.PI), brassMat, 0.04, -0.02, 0.02, false);
        itemGroup.add(handle);
        const top = mesh(new THREE.ConeGeometry(0.085, 0.07, 8), brassMat, 0.04, -0.08, 0.02, false);
        itemGroup.add(top);
        const glassMat = new THREE.MeshStandardMaterial({ color: 0xffd58a, emissive: 0xffb347, emissiveIntensity: 1.6, roughness: 0.3, transparent: true, opacity: 0.9 });
        const glass = mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.14, 8), glassMat, 0.04, -0.18, 0.02, false);
        itemGroup.add(glass);
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
          const bar = mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.15, 4), brassMat, 0.04 + Math.cos(a) * 0.064, -0.18, 0.02 + Math.sin(a) * 0.064, false);
          itemGroup.add(bar);
        }
        const base = mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.03, 8), brassMat, 0.04, -0.265, 0.02, false);
        itemGroup.add(base);
        lanternGlow = new THREE.PointLight(0xffb85c, 1.4, 4.5, 1.6);
        lanternGlow.position.set(0.04, -0.18, 0.02);
        itemGroup.add(lanternGlow);
      }
    }

  return { armLPivot, armRPivot, legLPivot, legRPivot, itemGroup, lanternGlow, headGroup };
}

export function buildPlayer(scene, camera, domElement, opts = {}) {
  const getTerrainHeight = opts.getTerrainHeight || defaultTerrainHeight;
  const WATER_LEVEL = typeof opts.waterLevel === 'number' ? opts.waterLevel : DEFAULT_WATER_LEVEL;
  const WORLD_RADIUS = typeof opts.worldRadius === 'number' ? opts.worldRadius : DEFAULT_WORLD_RADIUS;
  // v25: walkable boundary radius (defaults to the old WORLD_RADIUS - 38 circle when not given)
  const WALK_RADIUS = typeof opts.walkRadius === 'number' ? opts.walkRadius : WORLD_RADIUS - 38;
  // v28: optional gentle southern stop (Level 1: stand at the four-river split and watch the rivers run on, never reach their end)
  const SOUTH_MAX_Z = typeof opts.southMaxZ === 'number' ? opts.southMaxZ : Infinity;
  // v36: Solid building walls, open walk-in doorways, climbable exterior stairs & flat rooftops!
  let colliders = Array.isArray(opts.colliders) ? opts.colliders : [];

  function getSupportY(x, z, curY, margin = 0.30) {
    let best = Math.max(getTerrainHeight(x, z), WATER_LEVEL - 0.55);
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (x >= c.minX - margin && x <= c.maxX + margin && z >= c.minZ - margin && z <= c.maxZ + margin) {
        if (c.topY <= curY + 0.72 && c.topY > best) {
          best = c.topY;
        }
      }
    }
    return best;
  }

  function resolveHorizontalCollisions(pos, curY, radius) {
    if (!colliders.length) return;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < colliders.length; i++) {
        const c = colliders[i];
        // Step-able surface (stairs/floor) or overhead lintel/roof -> do not block horizontally
        if (c.topY <= curY + 0.72) continue;
        if (c.bottomY >= curY + 1.85) continue;

        const cx = Math.max(c.minX, Math.min(pos.x, c.maxX));
        const cz = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
        const dx = pos.x - cx;
        const dz = pos.z - cz;
        const distSq = dx * dx + dz * dz;
        if (distSq < radius * radius) {
          if (distSq > 1e-8) {
            const dist = Math.sqrt(distSq);
            const push = radius - dist;
            pos.x += (dx / dist) * push;
            pos.z += (dz / dist) * push;
          } else {
            // Inside AABB: push out along minimum penetration axis
            const dLeft = Math.abs(pos.x - c.minX);
            const dRight = Math.abs(c.maxX - pos.x);
            const dBack = Math.abs(pos.z - c.minZ);
            const dFront = Math.abs(c.maxZ - pos.z);
            const m = Math.min(dLeft, dRight, dBack, dFront);
            if (m === dLeft) pos.x = c.minX - radius;
            else if (m === dRight) pos.x = c.maxX + radius;
            else if (m === dBack) pos.z = c.minZ - radius;
            else pos.z = c.maxZ + radius;
          }
        }
      }
    }
  }

  function getCeilingY(x, z, curY) {
    let ceil = Infinity;
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (x >= c.minX && x <= c.maxX && z >= c.minZ && z <= c.maxZ) {
        if (c.bottomY > curY + 1.1 && c.bottomY < ceil) {
          ceil = c.bottomY;
        }
      }
    }
    return ceil;
  }
  const root = new THREE.Group();
  const startX = typeof opts.startX === 'number' ? opts.startX : 14;
  const startZ = typeof opts.startZ === 'number' ? opts.startZ : 24;
  root.position.set(startX, getTerrainHeight(startX, startZ), startZ);
  const DEFAULT_FACING = typeof opts.startFacing === 'number' ? opts.startFacing : Math.PI;
  root.rotation.y = DEFAULT_FACING; // Facing northward toward the Tree of Life!

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);
  scene.add(root);

  // Live rig references (re-pointed whenever the appearance is rebuilt)
  let rig = null;
  let appearance = normalizeConfig(loadSavedCharacter() || PRESETS.pilgrim.config);

  let speedBonus = 1.0;         // Blessings Unlock: Swift Footsteps (+20%)
  let royalGear = false;        // Blessings Unlock: Royal Golden Mantle & Ornate Staff

  function buildAppearance(cfg) {
    rig = buildHumanRig(bodyGroup, { ...cfg, _royalGear: royalGear });
  }

  buildAppearance(appearance);

  // Input state
  const keys = {};
  const vStick = { forward: 0, right: 0, sprinting: false };
  let camYaw = 0.52; // Looking northwest across the meadow toward Tree of Life, River & Waterfall
  let camPitch = 0.26;
  const camDist = 7.4;
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;

  let velY = 0;
  let onGround = true;
  let walkCycle = 0;
  let controlsEnabled = false;

  // 'title' | 'creator' | 'play'
  let mode = 'title';
  let previewSpin = 0;          // extra user/auto rotation while in the creator
  let previewDrag = false;
  let previewLastX = 0;
  let previewIdleTime = 0;
  let previewFacing = DEFAULT_FACING;
  let settleTime = 0; // seconds of gentle camera easing right after leaving the creator

  // ---- Riding (deer & wild horses) ----
  let wildlifeRef = null;       // provides mounts + ridden gait animation
  let mount = null;             // the animal currently being ridden
  let mountVelY = 0;
  let mountOnGround = true;
  let rideCycle = 0;
  let rideLean = 0;
  let prevMountHeading = 0;
  let camDistCurrent = camDist;
  let lastSpeed = 0;
  let vitalityBoost = false;    // Eden fruit: +25% movement speed for ~8s
  const RIDE_RANGE = 3.8;
  const WALK_SPEED = 6.4;
  const camLook = new THREE.Vector3();
  let camLookInit = false;

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
  });
  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  // Stuck-key guard: if a key is held while a menu opens or the window loses
  // focus, the browser can miss the key-up, leaving the pilgrim walking alone.
  function clearKeys() {
    for (const k in keys) keys[k] = false;
    vStick.forward = 0;
    vStick.right = 0;
    vStick.sprinting = false;
  }
  window.addEventListener('blur', clearKeys);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearKeys(); });
  window.addEventListener('pagehide', clearKeys);

  function inPreviewZone(clientX) {
    // Left part of the screen (the creator panel sits on the right on wide screens)
    if (window.innerWidth <= 860) return true;
    return clientX < window.innerWidth - Math.min(440, window.innerWidth * 0.42) - 24;
  }

  domElement.addEventListener('mousedown', (e) => {
    if (mode === 'creator') {
      if (!inPreviewZone(e.clientX)) return;
      previewDrag = true;
      previewLastX = e.clientX;
      return;
    }
    if (!controlsEnabled) return;
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  });
  window.addEventListener('mouseup', () => { isDragging = false; previewDrag = false; });
  window.addEventListener('mousemove', (e) => {
    if (mode === 'creator') {
      if (!previewDrag) return;
      const dx = e.clientX - previewLastX;
      previewLastX = e.clientX;
      previewSpin += dx * 0.012;
      previewIdleTime = 0;
      return;
    }
    if (!controlsEnabled || !isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    camYaw -= dx * 0.0055;
    camPitch = THREE.MathUtils.clamp(camPitch + dy * 0.0045, 0.06, 0.85);
  });

  // Touch drag support for the preview
  domElement.addEventListener('touchstart', (e) => {
    if (mode !== 'creator' || !e.touches.length) return;
    if (!inPreviewZone(e.touches[0].clientX)) return;
    previewDrag = true;
    previewLastX = e.touches[0].clientX;
  }, { passive: true });
  window.addEventListener('touchend', () => { previewDrag = false; });
  window.addEventListener('touchmove', (e) => {
    if (mode !== 'creator' || !previewDrag || !e.touches.length) return;
    const dx = e.touches[0].clientX - previewLastX;
    previewLastX = e.touches[0].clientX;
    previewSpin += dx * 0.012;
    previewIdleTime = 0;
  }, { passive: true });

  // Smooth camera tracking vectors
  const desiredCamPos = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();
  const moveVec = new THREE.Vector3();
  const portraitPos = new THREE.Vector3();
  const portraitLook = new THREE.Vector3();

  function computePortrait() {
    // Camera stands in front of the character's creator-facing direction.
    const fx = Math.sin(previewFacing);
    const fz = Math.cos(previewFacing);
    const wide = window.innerWidth > 860;
    const dist = wide ? 3.7 : 6.0;
    portraitPos.set(
      root.position.x + fx * dist,
      root.position.y + (wide ? 1.42 : 1.5),
      root.position.z + fz * dist
    );
    const floor = getTerrainHeight(portraitPos.x, portraitPos.z) + 0.6;
    if (portraitPos.y < floor) portraitPos.y = floor;

    // Shift the look target to the camera's right so the character appears on the left side of the screen.
    lookTarget.set(root.position.x, root.position.y + (wide ? 1.08 : 0.95), root.position.z);
    const dir = new THREE.Vector3().subVectors(lookTarget, portraitPos).normalize();
    const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
    const aspect = window.innerWidth / window.innerHeight;
    const shift = wide ? 0.95 * Math.min(1.4, Math.max(0.8, aspect / 1.6)) : 0;
    portraitLook.copy(lookTarget).addScaledVector(right, shift);
    if (!wide) portraitLook.y -= 1.35; // leave room for the bottom sheet on narrow screens
  }

  function thirdPersonPose(outPos, outLook) {
    const targetY = root.position.y + 1.95 + (mount ? 0.35 : 0);
    const cd = camDistCurrent;
    outPos.set(
      root.position.x + Math.sin(camYaw) * Math.cos(camPitch) * cd,
      targetY + Math.sin(camPitch) * cd,
      root.position.z + Math.cos(camYaw) * Math.cos(camPitch) * cd
    );
    const camFloor = getTerrainHeight(outPos.x, outPos.z) + 1.1;
    if (outPos.y < camFloor) outPos.y = camFloor;
    outLook.set(root.position.x, targetY, root.position.z);
  }

  function animateLimbsIdle(dt, elapsed) {
    const r = rig;
    r.legLPivot.rotation.x = THREE.MathUtils.lerp(r.legLPivot.rotation.x, 0, dt * 10);
    r.legRPivot.rotation.x = THREE.MathUtils.lerp(r.legRPivot.rotation.x, 0, dt * 10);
    r.armLPivot.rotation.x = THREE.MathUtils.lerp(r.armLPivot.rotation.x, 0, dt * 10);
    r.armRPivot.rotation.x = THREE.MathUtils.lerp(r.armRPivot.rotation.x, 0, dt * 10);
    bodyGroup.position.y = Math.sin(elapsed * 2.2) * 0.025;
  }

  function animateItem(elapsed, moving) {
    const r = rig;
    if (!r.itemGroup) return;
    // Gentle sway of the carried item as the character walks / breathes
    const sway = moving ? Math.sin(walkCycle) * 0.12 : Math.sin(elapsed * 1.6) * 0.025;
    r.itemGroup.rotation.x = sway;
    r.itemGroup.rotation.z = moving ? Math.cos(walkCycle) * 0.05 : Math.sin(elapsed * 1.1) * 0.015;
    if (r.lanternGlow) r.lanternGlow.intensity = 1.3 + Math.sin(elapsed * 5.3) * 0.18 + Math.sin(elapsed * 11.7) * 0.08;
  }


  // ---------------- Riding helpers ----------------
  function mountHeadingToPlayerYaw(h) {
    // Animals are modelled facing local +X; the pilgrim faces local +Z.
    return h + Math.PI / 2;
  }

  function seatRider(dt, elapsed, moving, galloping) {
    const u = mount.userData;
    const bounce = mountOnGround ? Math.abs(Math.sin(u.gaitPhase || 0)) * (galloping ? 0.07 : 0.035) * (moving ? 1 : 0) : 0;
    root.position.set(
      mount.position.x,
      mount.position.y + u.seatY - 0.5 + bounce,
      mount.position.z
    );
    root.rotation.y = mountHeadingToPlayerYaw(mount.rotation.y);
    root.rotation.z = 0;

    // Seated astride: thighs forward & out, knees bent down along the sides
    const r = rig;
    rideCycle += dt * (moving ? (galloping ? 11.5 : 7.6) : 0);
    const bob = moving && mountOnGround ? Math.sin(rideCycle) * (galloping ? 0.12 : 0.06) : 0;
    r.legLPivot.rotation.x = THREE.MathUtils.lerp(r.legLPivot.rotation.x, -0.32 + bob * 0.3, dt * 9);
    r.legRPivot.rotation.x = THREE.MathUtils.lerp(r.legRPivot.rotation.x, -0.32 - bob * 0.3, dt * 9);
    r.legLPivot.rotation.z = THREE.MathUtils.lerp(r.legLPivot.rotation.z, -(mount.userData.kind === 'horse' ? 0.98 : 0.86), dt * 9);
    r.legRPivot.rotation.z = THREE.MathUtils.lerp(r.legRPivot.rotation.z, (mount.userData.kind === 'horse' ? 0.98 : 0.86), dt * 9);
    if (!mountOnGround) {
      // Leap: lean forward over the neck, arms reaching ahead
      r.armLPivot.rotation.x = THREE.MathUtils.lerp(r.armLPivot.rotation.x, -1.05, dt * 8);
      r.armRPivot.rotation.x = THREE.MathUtils.lerp(r.armRPivot.rotation.x, -1.05, dt * 8);
      bodyGroup.rotation.x = THREE.MathUtils.lerp(bodyGroup.rotation.x, 0.28, dt * 6);
    } else {
      const rein = moving ? 0.08 : 0;
      r.armLPivot.rotation.x = THREE.MathUtils.lerp(r.armLPivot.rotation.x, -0.62 - rein + bob, dt * 8);
      r.armRPivot.rotation.x = THREE.MathUtils.lerp(r.armRPivot.rotation.x, -0.62 - rein - bob, dt * 8);
      bodyGroup.rotation.x = THREE.MathUtils.lerp(bodyGroup.rotation.x, moving ? (galloping ? 0.2 : 0.08) : 0, dt * 6);
    }
    r.armLPivot.rotation.z = THREE.MathUtils.lerp(r.armLPivot.rotation.z, 0.18, dt * 8);
    r.armRPivot.rotation.z = THREE.MathUtils.lerp(r.armRPivot.rotation.z, -0.18, dt * 8);
    bodyGroup.position.y = moving && mountOnGround ? Math.abs(Math.sin(rideCycle)) * 0.035 : Math.sin(elapsed * 1.8) * 0.012;
    // Natural lean into turns
    bodyGroup.rotation.z = THREE.MathUtils.lerp(bodyGroup.rotation.z, rideLean, dt * 6);
    rig.headGroup.rotation.y = THREE.MathUtils.lerp(rig.headGroup.rotation.y, 0, dt * 4);
    animateItem(elapsed, moving);
  }

  function resetRiderPose() {
    const r = rig;
    r.legLPivot.rotation.z = 0;
    r.legRPivot.rotation.z = 0;
    r.armLPivot.rotation.z = 0;
    r.armRPivot.rotation.z = 0;
    bodyGroup.rotation.x = 0;
    bodyGroup.rotation.z = 0;
    bodyGroup.position.y = 0;
    rideLean = 0;
  }

  function findNearbyMount() {
    if (!wildlifeRef || !wildlifeRef.mounts || mount) return null;
    let best = null;
    let bestD = RIDE_RANGE;
    for (const m of wildlifeRef.mounts) {
      if (m.userData.ridden) continue;
      const d = Math.hypot(root.position.x - m.position.x, root.position.z - m.position.z);
      if (d < bestD) { bestD = d; best = m; }
    }
    return best;
  }

  function dismountNow() {
    if (!mount) return false;
    const m = mount;
    mount = null;
    const h = m.rotation.y;
    // Animal's right side (local -Z) in world space
    const rx = -Math.sin(h);
    const rz = -Math.cos(h);
    const side = m.userData.kind === 'horse' ? 1.55 : 1.3;
    let px = m.position.x + rx * side;
    let pz = m.position.z + rz * side;
    const dist = Math.hypot(px, pz);
    if (dist > WALK_RADIUS) {
      px = m.position.x - rx * side;
      pz = m.position.z - rz * side;
    }
    if (pz > SOUTH_MAX_Z) pz = SOUTH_MAX_Z;
    root.position.set(px, Math.max(getTerrainHeight(px, pz), WATER_LEVEL - 0.55), pz);
    root.rotation.y = mountHeadingToPlayerYaw(h);
    velY = 0;
    onGround = true;
    mountVelY = 0;
    mountOnGround = true;
    m.userData.jumpY = 0;
    resetRiderPose();
    if (wildlifeRef && wildlifeRef.releaseMount) wildlifeRef.releaseMount(m);
    else m.userData.ridden = false;
    return true;
  }


  function updateRiding(dt, elapsed) {
    const m = mount;
    const u = m.userData;

    if (keys['KeyQ']) camYaw += dt * 1.8;
    if (keys['KeyR']) camYaw -= dt * 1.8;

    let forward = 0;
    let right = 0;
    if (keys['KeyW'] || keys['ArrowUp']) forward += 1;
    if (keys['KeyS'] || keys['ArrowDown']) forward -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) right += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) right -= 1;
    const stickMag = Math.hypot(vStick.forward, vStick.right);
    if (stickMag > 0.05) {
      forward += vStick.forward;
      right += vStick.right;
    }
    const galloping = !!(keys['ShiftLeft'] || keys['ShiftRight'] || vStick.sprinting);
    const inWater = m.position.y < WATER_LEVEL + 0.25;
    const inputMag = Math.min(1, Math.hypot(forward, right));
    const moving = inputMag > 0.04;
    // Trot ~1.8x walk, gallop ~2.5x walk
    const speed = WALK_SPEED * (galloping ? 2.5 : 1.8) * (inWater ? 0.72 : 1.0) * (moving ? Math.max(0.35, inputMag) : 1.0) * (u.speedBonus || 1.0) * (vitalityBoost ? 1.25 : 1.0);
    lastSpeed = moving ? speed * inputMag : 0;

    let turnRate = 0;
    if (moving) {
      const sinY = Math.sin(camYaw);
      const cosY = Math.cos(camYaw);
      moveVec.x = (-sinY * forward + cosY * right);
      moveVec.z = (-cosY * forward - sinY * right);
      moveVec.normalize();

      m.position.x += moveVec.x * speed * dt;
      m.position.z += moveVec.z * speed * dt;

      const dist = Math.hypot(m.position.x, m.position.z);
      if (dist > WALK_RADIUS) {
        const clampR = WALK_RADIUS;
        m.position.x = (m.position.x / dist) * clampR;
        m.position.z = (m.position.z / dist) * clampR;
      }
      if (m.position.z > SOUTH_MAX_Z) m.position.z = SOUTH_MAX_Z;
      resolveHorizontalCollisions(m.position, m.position.y, 0.75);

      // Animal faces local +X: heading = atan2(-dz, dx)
      const targetH = Math.atan2(-moveVec.z, moveVec.x);
      let diff = targetH - m.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const step = diff * Math.min(1, dt * (galloping ? 5.5 : 7.5));
      m.rotation.y += step;
      turnRate = dt > 0 ? step / dt : 0;
    }

    // Lean into turns (bank the body and the rider)
    const leanTarget = THREE.MathUtils.clamp(turnRate * (galloping ? 0.16 : 0.11), -0.3, 0.3);
    rideLean = THREE.MathUtils.lerp(rideLean, leanTarget, dt * 5);
    m.rotation.x = THREE.MathUtils.lerp(m.rotation.x, -rideLean, dt * 6);

    // Mounted jump: graceful high leap
    if (keys['Space'] && mountOnGround) {
      mountVelY = 8.4;
      mountOnGround = false;
    }
    if (!mountOnGround) {
      mountVelY -= 17.5 * dt;
      u.jumpY += mountVelY * dt;
      if (u.jumpY <= 0) {
        u.jumpY = 0;
        mountVelY = 0;
        mountOnGround = true;
      }
    }
    // Slight nose-up while rising, nose-down while falling
    const pitchTarget = mountOnGround ? 0 : THREE.MathUtils.clamp(-mountVelY * 0.035, -0.25, 0.25);
    m.rotation.z = THREE.MathUtils.lerp(m.rotation.z, pitchTarget, dt * 6);

    if (wildlifeRef && wildlifeRef.animateRidden) {
      const prevMountY = m.position.y - (u.jumpY || 0);
      wildlifeRef.animateRidden(m, dt, elapsed, moving, galloping && moving, !mountOnGround);
      if (colliders.length) {
        const mSupport = getSupportY(m.position.x, m.position.z, prevMountY, 0.42);
        m.position.y = mSupport + (u.jumpY || 0);
      }
    } else {
      m.position.y = getTerrainHeight(m.position.x, m.position.z) + u.jumpY;
      // v28 fallback: swing the mount's legs even if a world forgot to expose animateRidden
      if (u.legs && u.legs.length) {
        u.gaitPhase = (u.gaitPhase || 0) + dt * (moving ? (galloping ? 12 : 7.6) : 1.5);
        const amp = moving ? (galloping ? 0.7 : 0.45) : 0;
        const sw = [1, -1, -1, 1];
        for (let i = 0; i < u.legs.length; i++) {
          u.legs[i].rotation.z = Math.sin(u.gaitPhase + (i >= 2 ? 0.4 : 0)) * amp * sw[i % 4];
        }
      }
    }

    seatRider(dt, elapsed, moving, galloping && moving);
    onGround = mountOnGround;

    thirdPersonPose(desiredCamPos, lookTarget);
    let follow = 6.5;
    if (settleTime > 0) {
      settleTime -= dt;
      follow = 2.2;
    }
    camera.position.lerp(desiredCamPos, 1 - Math.exp(-dt * follow));
    if (!camLookInit) { camLook.copy(lookTarget); camLookInit = true; }
    camLook.lerp(lookTarget, 1 - Math.exp(-dt * (settleTime > 0 ? 2.6 : 12)));
    camera.lookAt(camLook);
  }

  return {
    root,
    clearKeys,
    setControlsEnabled(v) {
      controlsEnabled = v;
      if (!v) clearKeys();

    },
    setVisible(v) { root.visible = v; },
    setVirtualMove(forward, right, sprinting = false) {
      vStick.forward = forward;
      vStick.right = right;
      vStick.sprinting = sprinting;
    },
    triggerJump() {
      if (mount) {
        if (controlsEnabled && mountOnGround) {
          mountVelY = 8.4;
          mountOnGround = false;
        }
        return;
      }
      if (controlsEnabled && onGround) {
        velY = 7.4;
        onGround = false;
      }
    },
    orbitCamera(dx, dy) {
      if (!controlsEnabled) return;
      camYaw -= dx * 0.0062;
      camPitch = THREE.MathUtils.clamp(camPitch + dy * 0.0048, 0.06, 0.85);
    },
    // ---- Riding API ----
    setWildlife(w) { wildlifeRef = w; },
    setColliders(list) { colliders = Array.isArray(list) ? list : []; },
    getColliders() { return colliders; },
    isMounted() { return !!mount; },
    getMount() { return mount; },
    getNearbyMount() { return findNearbyMount(); },
    getRidePrompt() {
      if (mount) return null;
      const m = findNearbyMount();
      return m ? 'Ride ' + m.userData.label : null;
    },
    tryMount() {
      if (mount || mode !== 'play') return false;
      const m = findNearbyMount();
      if (!m) return false;
      mount = m;
      m.userData.ridden = true;
      m.userData.jumpY = 0;
      m.userData.gaitPhase = 0;
      mountVelY = 0;
      mountOnGround = true;
      velY = 0;
      onGround = true;
      prevMountHeading = m.rotation.y;
      rideCycle = 0;
      return true;
    },
    dismount() { return dismountNow(); },
    getSpeed() { return lastSpeed; },
    setVitalityBoost(on) { vitalityBoost = !!on; },
    isVitalityBoosted() { return vitalityBoost; },
    setSpeedBonus(mult) { speedBonus = Math.max(0.5, Number(mult) || 1.0); },
    getSpeedBonus() { return speedBonus; },
    setRoyalGear(on) {
      const next = !!on;
      if (royalGear === next) return;
      royalGear = next;
      buildAppearance(appearance);
    },
    hasRoyalGear() { return royalGear; },
    getCamYaw() { return camYaw; },
    getAppearance() { return { ...appearance }; },
    applyAppearance(cfg) {
      appearance = normalizeConfig(cfg);
      buildAppearance(appearance);
      return { ...appearance };
    },
    getMode() { return mode; },
    setMode(next) {
      mode = next;
      if (next === 'creator') {
        dismountNow();
        resetRiderPose();
        previewFacing = DEFAULT_FACING;
        previewSpin = 0;
        previewIdleTime = 0;
        root.rotation.y = previewFacing;
        controlsEnabled = false;
        isDragging = false;
      } else if (next === 'play') {
        previewDrag = false;
        settleTime = 2.6;
      }
    },
    rotatePreview(delta) {
      previewSpin += delta;
      previewIdleTime = 0;
    },
    snapCamera() {
      thirdPersonPose(desiredCamPos, lookTarget);
      camera.position.copy(desiredCamPos);
      camLook.copy(lookTarget);
      camLookInit = true;
      settleTime = 0;
      camera.lookAt(lookTarget);
    },
    update(dt, elapsed) {
      if (mode === 'creator') {
        previewIdleTime += dt;
        // Slowly turn on its own once the player isn't dragging / rotating
        if (!previewDrag && previewIdleTime > 3.0) previewSpin += dt * 0.22;
        root.rotation.y = previewFacing + previewSpin;
        animateLimbsIdle(dt, elapsed);
        bodyGroup.position.y = Math.sin(elapsed * 1.8) * 0.018;
        rig.headGroup.rotation.y = Math.sin(elapsed * 0.6) * 0.06;
        animateItem(elapsed, false);

        computePortrait();
        camera.position.lerp(portraitPos, 1 - Math.exp(-dt * 2.6));
        if (!camLookInit) { camLook.copy(portraitLook); camLookInit = true; }
        camLook.lerp(portraitLook, 1 - Math.exp(-dt * 3.2));
        camera.lookAt(camLook);
        return;
      }

      if (!controlsEnabled) {
        if (mount) {
          // Paused (journal / controls guide open): stay seated calmly on the mount
          mount.position.y = getTerrainHeight(mount.position.x, mount.position.z) + mount.userData.jumpY;
          seatRider(dt, elapsed, false, false);
          return;
        }
        // Gentle idle breathing even before journey starts
        bodyGroup.position.y = Math.sin(elapsed * 2.2) * 0.025;
        animateItem(elapsed, false);
        return;
      }

      // Smoothly pull the camera farther back while mounted (sweeping scenic view)
      camDistCurrent = THREE.MathUtils.lerp(camDistCurrent, mount ? camDist + 3.4 : camDist, 1 - Math.exp(-dt * 2.4));

      if (mount) {
        updateRiding(dt, elapsed);
        return;
      }

      // Keyboard camera orbit (Q / R)
      if (keys['KeyQ']) camYaw += dt * 1.8;
      if (keys['KeyR']) camYaw -= dt * 1.8;

      let forward = 0;
      let right = 0;
      if (keys['KeyW'] || keys['ArrowUp']) forward += 1;
      if (keys['KeyS'] || keys['ArrowDown']) forward -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) right += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) right -= 1;

      const stickMag = Math.hypot(vStick.forward, vStick.right);
      if (stickMag > 0.05) {
        forward += vStick.forward;
        right += vStick.right;
      }

      const sprinting = !!(keys['ShiftLeft'] || keys['ShiftRight'] || vStick.sprinting);
      const inWater = root.position.y < WATER_LEVEL + 0.25;
      const inputMag = Math.min(1, Math.hypot(forward, right));
      const speed = (sprinting ? 11.2 : 6.4) * (inWater ? 0.68 : 1.0) * (inputMag > 0.01 ? Math.max(0.35, inputMag) : 1.0) * speedBonus * (vitalityBoost ? 1.25 : 1.0);

      moveVec.set(0, 0, 0);
      if (inputMag > 0.04) {
        const sinY = Math.sin(camYaw);
        const cosY = Math.cos(camYaw);
        // Forward is (-sinY, -cosY)
        moveVec.x = (-sinY * forward + cosY * right);
        moveVec.z = (-cosY * forward - sinY * right);
        moveVec.normalize();

        root.position.x += moveVec.x * speed * dt;
        root.position.z += moveVec.z * speed * dt;
        lastSpeed = speed;

        // Keep explorer inside the Eden valley ring
        const dist = Math.hypot(root.position.x, root.position.z);
        if (dist > WALK_RADIUS) {
          const clampR = WALK_RADIUS;
          root.position.x = (root.position.x / dist) * clampR;
          root.position.z = (root.position.z / dist) * clampR;
        }
        if (root.position.z > SOUTH_MAX_Z) root.position.z = SOUTH_MAX_Z;
        resolveHorizontalCollisions(root.position, root.position.y, 0.44);

        // Smoothly face movement direction
        const targetRot = Math.atan2(moveVec.x, moveVec.z);
        let diff = targetRot - root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        root.rotation.y += diff * Math.min(1, dt * 11);
      }

      // Jump & gravity
      if (keys['Space'] && onGround) {
        velY = 7.4;
        onGround = false;
      }
      const prevY = root.position.y;
      velY -= 19.5 * dt;
      root.position.y += velY * dt;

      // Prevent jumping head-first up through a solid roof/ceiling from inside a room
      if (velY > 0 && colliders.length) {
        const ceilY = getCeilingY(root.position.x, root.position.z, prevY);
        if (root.position.y + 1.82 > ceilY) {
          root.position.y = Math.max(prevY, ceilY - 1.82);
          velY = 0;
        }
      }

      const groundY = getSupportY(root.position.x, root.position.z, prevY, 0.30);
      if (root.position.y <= groundY) {
        root.position.y = groundY;
        velY = 0;
        onGround = true;
      } else if (onGround && root.position.y > groundY + 0.05) {
        onGround = false;
      }

      // Procedural walk / sprint / idle animation
      const r = rig;
      const moving = moveVec.lengthSq() > 0.01;
      if (moving && onGround) {
        walkCycle += dt * (sprinting ? 12.5 : 8.2);
        const swing = Math.sin(walkCycle) * (sprinting ? 0.8 : 0.55);
        r.legLPivot.rotation.x = swing;
        r.legRPivot.rotation.x = -swing;
        r.armLPivot.rotation.x = -swing * 0.8;
        r.armRPivot.rotation.x = swing * 0.8;
        bodyGroup.position.y = Math.abs(Math.sin(walkCycle)) * 0.08;
      } else if (!onGround) {
        r.legLPivot.rotation.x = THREE.MathUtils.lerp(r.legLPivot.rotation.x, 0.35, dt * 8);
        r.legRPivot.rotation.x = THREE.MathUtils.lerp(r.legRPivot.rotation.x, -0.25, dt * 8);
        r.armLPivot.rotation.x = THREE.MathUtils.lerp(r.armLPivot.rotation.x, -0.45, dt * 8);
        r.armRPivot.rotation.x = THREE.MathUtils.lerp(r.armRPivot.rotation.x, -0.45, dt * 8);
      } else {
        animateLimbsIdle(dt, elapsed);
      }
      rig.headGroup.rotation.y = THREE.MathUtils.lerp(rig.headGroup.rotation.y, 0, dt * 4);
      animateItem(elapsed, moving && onGround);

      // Spring-damped third-person camera with terrain clearance
      thirdPersonPose(desiredCamPos, lookTarget);
      let follow = 7.5;
      if (settleTime > 0) {
        settleTime -= dt;
        follow = 2.2;
      }
      camera.position.lerp(desiredCamPos, 1 - Math.exp(-dt * follow));
      if (!camLookInit) { camLook.copy(lookTarget); camLookInit = true; }
      camLook.lerp(lookTarget, 1 - Math.exp(-dt * (settleTime > 0 ? 2.6 : 12)));
      camera.lookAt(camLook);
    }
  };
}
