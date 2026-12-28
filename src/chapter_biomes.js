import * as THREE from 'three';

// ============================================================================
// THE BOOK — 8 Distinct Biblical Biome Profiles, Horizon Silhouettes &
// Procedural Era Architecture Generator (Levels 5–40)
// STRICT RULE: Pyramids ONLY appear in Egypt levels (Levels 9, 10, 11, 12).
// ============================================================================

export const BIOME_PROFILES = {
  uz_steppe: {
    name: 'uz_steppe',
    skyColor: 0xc2d5e6,
    fogColor: 0xd8cdb4,
    fogDensity: 0.0040,
    hemiSky: 0xfff2d6,
    hemiGround: 0x8a7554,
    hemiIntensity: 0.96,
    sunColor: 0xfff0c8,
    sunIntensity: 1.72,
    sunDiscColor: 0xfff6d2,
    starOpacity: 0.0,
    groundLow: 0xcba66b,
    groundMid: 0x9b9c60,
    groundHigh: 0xa27e56,
    groundAccent: 0xb8965d,
    bankColor: 0x5c7c3e,
    waterColor: 0x2e7fa3,
    foliageColor: 0x57783a,
    foliageColor2: 0x738c46,
    rockColor: 0x9d8364,
    treeStyle: 'acacia',
    cloudColor: 0xfff8eb,
    cloudCount: 14,
    wildflowers: false,
  },
  canaan_hills: {
    name: 'canaan_hills',
    skyColor: 0x7dc2f2,
    fogColor: 0xb9dcf2,
    fogDensity: 0.0036,
    hemiSky: 0xeaf6ff,
    hemiGround: 0x527a3a,
    hemiIntensity: 1.02,
    sunColor: 0xfff4d4,
    sunIntensity: 1.75,
    sunDiscColor: 0xfff8da,
    starOpacity: 0.0,
    groundLow: 0x4b8739,
    groundMid: 0x78a143,
    groundHigh: 0xc2baa0,
    groundAccent: 0xc8ae52, // golden wheat patches
    bankColor: 0x3b7832,
    waterColor: 0x2884ad,
    foliageColor: 0x3f7532,
    foliageColor2: 0x598f42,
    rockColor: 0xb7ae98,
    treeStyle: 'olive_cypress',
    cloudColor: 0xffffff,
    cloudCount: 18,
    wildflowers: true,
  },
  egypt_nile: {
    name: 'egypt_nile',
    skyColor: 0xa8d0eb,
    fogColor: 0xe3cfa3,
    fogDensity: 0.0040,
    hemiSky: 0xfff3d4,
    hemiGround: 0xb08a4e,
    hemiIntensity: 1.0,
    sunColor: 0xffe9b0,
    sunIntensity: 1.85,
    sunDiscColor: 0xfff4c2,
    starOpacity: 0.0,
    groundLow: 0xdcb368,
    groundMid: 0xebca82,
    groundHigh: 0xc6964e,
    groundAccent: 0xf0d89a,
    bankColor: 0x44853a, // lush emerald Nile banks
    waterColor: 0x1e7699,
    foliageColor: 0x3d7a36,
    foliageColor2: 0x548f44,
    rockColor: 0xc29e68,
    treeStyle: 'palm',
    cloudColor: 0xfff8e6,
    cloudCount: 8,
    wildflowers: false,
  },
  sinai_canyon: {
    name: 'sinai_canyon',
    skyColor: 0xc99f77,
    fogColor: 0xd49c6e,
    fogDensity: 0.0042,
    hemiSky: 0xffe8c8,
    hemiGround: 0x8f492a,
    hemiIntensity: 0.94,
    sunColor: 0xffdfa8,
    sunIntensity: 1.85,
    sunDiscColor: 0xfff0c0,
    starOpacity: 0.0,
    groundLow: 0xc98850,
    groundMid: 0xb85e35,
    groundHigh: 0x8c3a22,
    groundAccent: 0xd69a63,
    bankColor: 0x9b6b45,
    waterColor: 0x1a7294,
    foliageColor: 0x5e6b36,
    foliageColor2: 0x737d42,
    rockColor: 0x9e4b2c,
    treeStyle: 'acacia',
    cloudColor: 0xffe8cf,
    cloudCount: 8,
    wildflowers: false,
  },
  royal_jerusalem: {
    name: 'royal_jerusalem',
    skyColor: 0x8dc2ea,
    fogColor: 0xd2dfeb,
    fogDensity: 0.0036,
    hemiSky: 0xf2f7ff,
    hemiGround: 0x8c826b,
    hemiIntensity: 1.0,
    sunColor: 0xfff2cf,
    sunIntensity: 1.75,
    sunDiscColor: 0xfff7d6,
    starOpacity: 0.0,
    groundLow: 0xd1c5aa, // warm Jerusalem limestone
    groundMid: 0x819650, // Judean olive grass
    groundHigh: 0xdfd7c3, // pale limestone terrace
    groundAccent: 0xdcd2b8, // paved plaza stone
    bankColor: 0x587a3d,
    waterColor: 0x2a7ea3,
    foliageColor: 0x356934,
    foliageColor2: 0x4b7d42,
    rockColor: 0xcfc4ab,
    treeStyle: 'cedar_olive',
    cloudColor: 0xffffff,
    cloudCount: 15,
    wildflowers: true,
  },
  mesopotamia_babylon: {
    name: 'mesopotamia_babylon',
    skyColor: 0x93bce0,
    fogColor: 0xd4be9a,
    fogDensity: 0.0039,
    hemiSky: 0xffeecf,
    hemiGround: 0x8a6d48,
    hemiIntensity: 0.96,
    sunColor: 0xffebb8,
    sunIntensity: 1.78,
    sunDiscColor: 0xfff3c8,
    starOpacity: 0.0,
    groundLow: 0xc99c61,
    groundMid: 0xb8844c,
    groundHigh: 0x9e6f3f,
    groundAccent: 0x588542, // hanging garden oasis green
    bankColor: 0x457838,
    waterColor: 0x217096,
    foliageColor: 0x3c7a38,
    foliageColor2: 0x559148,
    rockColor: 0xb08354,
    treeStyle: 'palm_cypress',
    cloudColor: 0xfff4e0,
    cloudCount: 12,
    wildflowers: false,
  },
  galilee_mediterranean: {
    name: 'galilee_mediterranean',
    skyColor: 0x70bbf2,
    fogColor: 0xb8dff7,
    fogDensity: 0.0034,
    hemiSky: 0xeef8ff,
    hemiGround: 0x4f7d3d,
    hemiIntensity: 1.05,
    sunColor: 0xfff6dc,
    sunIntensity: 1.78,
    sunDiscColor: 0xfffbe0,
    starOpacity: 0.0,
    groundLow: 0x4c8f3b,
    groundMid: 0x78a644,
    groundHigh: 0xc9c2ae,
    groundAccent: 0x9ab352,
    bankColor: 0x458c3c,
    waterColor: 0x1a82ba,
    foliageColor: 0x3c7834,
    foliageColor2: 0x5a9445,
    rockColor: 0xc2baa6,
    treeStyle: 'olive_cypress',
    cloudColor: 0xffffff,
    cloudCount: 18,
    wildflowers: true,
  },
  new_jerusalem: {
    name: 'new_jerusalem',
    skyColor: 0xd4e6fa,
    fogColor: 0xede6d5,
    fogDensity: 0.0028,
    hemiSky: 0xfffcf2,
    hemiGround: 0xd9c698,
    hemiIntensity: 1.22,
    sunColor: 0xfff6d8,
    sunIntensity: 1.85,
    sunDiscColor: 0xfffff0,
    starOpacity: 0.45,
    groundLow: 0xf0eadc, // luminous alabaster
    groundMid: 0xebd79b, // radiant pale gold
    groundHigh: 0xd6eaf8, // crystal pearl sheen
    groundAccent: 0xf7e6b2,
    bankColor: 0x98daf5,
    waterColor: 0x59c2f0,
    foliageColor: 0xe8c456, // golden-leafed Trees of Life
    foliageColor2: 0xf5df8c,
    rockColor: 0xebe4d3,
    treeStyle: 'golden',
    cloudColor: 0xfffdf5,
    cloudCount: 16,
    wildflowers: false,
  },
};

export function resolveBiomeStyle(cfg) {
  if (cfg?.biome?.biomeStyle && BIOME_PROFILES[cfg.biome.biomeStyle]) {
    return cfg.biome.biomeStyle;
  }
  const id = cfg?.id || 5;
  if (id === 5 || id === 6) return 'uz_steppe';
  if (id === 7 || id === 8 || (id >= 17 && id <= 24)) return 'canaan_hills';
  if (id >= 9 && id <= 12) return 'egypt_nile';
  if (id >= 13 && id <= 16) return 'sinai_canyon';
  if (id === 29 || id === 30 || id === 33) return 'mesopotamia_babylon';
  if ((id >= 25 && id <= 28) || id === 31 || id === 32 || id === 34) return 'royal_jerusalem';
  if (id >= 35 && id <= 39) return 'galilee_mediterranean';
  if (id === 40) return 'new_jerusalem';
  return 'canaan_hills';
}

export function resolveArchitectureStyle(cfg) {
  if (cfg?.biome?.architecture) return cfg.biome.architecture;
  const id = cfg?.id || 5;
  if (id >= 5 && id <= 8) return 'patriarchal';
  if (id >= 9 && id <= 12) return 'egypt';
  if (id >= 13 && id <= 16) return 'wilderness';
  if (id >= 17 && id <= 24) return 'canaan_israel';
  if (id === 29 || id === 30 || id === 33) return 'babylon_mesopotamia';
  if ((id >= 25 && id <= 28) || id === 31 || id === 32 || id === 34) return 'royal_jerusalem';
  if (id >= 35 && id <= 39) return 'galilee_roman';
  if (id === 40) return 'new_jerusalem';
  return 'canaan_israel';
}

// ---- 8 Distinct Sculpted Terrain Shapes ----
export function sampleBiomeTerrain(profileName, x, z, seed, hillAmp, b, cfg) {
  const r = Math.hypot(x, z);
  const centerFlat = Math.max(0, 1 - r / 54);
  let h = 0.55;

  if (profileName === 'uz_steppe') {
    // Broad sweeping pastoral steppe with subtle flat-topped terrace steps
    const raw = Math.sin(x * 0.022 + seed) * Math.cos(z * 0.02 + seed * 0.7) * (hillAmp * 0.85)
      + Math.sin((x - z) * 0.015) * (hillAmp * 0.45);
    // Soft stepped mesa feel away from center
    const stepped = Math.round(raw * 0.8) / 0.8;
    h = (raw * 0.65 + stepped * 0.35) * (1 - centerFlat * 0.5) + 0.6;
    if (r > 134) {
      const t = Math.min(1, (r - 134) / 36);
      // Flat-topped mesa rim (capped smoothly)
      const mesaWave = 0.65 + 0.35 * Math.sin(Math.atan2(z, x) * 5 + seed);
      h += Math.min(15.5, t * 20 * mesaWave);
    }
  } else if (profileName === 'canaan_hills') {
    // Lush rolling Judean hills & gentle valleys
    const hills = Math.sin(x * 0.028 + seed) * Math.cos(z * 0.026 - seed * 0.4) * (hillAmp * 1.15)
      + Math.sin((x + z * 0.8) * 0.019 + seed) * (hillAmp * 0.7)
      + Math.cos(x * 0.052 - z * 0.045) * 0.45;
    h = hills * (1 - centerFlat * 0.48) + 1.15;
    if (r > 134) {
      const t = Math.min(1, (r - 134) / 36);
      // Gentle rounded hills, NOT sharp cones
      const swell = 0.8 + 0.25 * Math.sin(Math.atan2(z, x) * 4 + seed);
      h += t * t * 18 * swell;
    }
  } else if (profileName === 'egypt_nile') {
    // Sculpted wind-swept golden sand dunes flanking a flat Nile valley
    const duneWave = Math.sin(x * 0.048 + Math.sin(z * 0.028 + seed) * 2.1);
    const dune = (duneWave * 0.65 + Math.abs(duneWave) * 0.35) * (hillAmp * 0.95);
    const swell = Math.cos(z * 0.018 - seed) * 0.9;
    h = (dune + swell) * (1 - centerFlat * 0.52) + 0.5;
    if (r > 136) {
      const t = Math.min(1, (r - 136) / 34);
      // Low sweeping desert dune horizon (keeps pyramids dramatically visible!)
      h += t * t * 11 * (0.75 + 0.25 * Math.cos(Math.atan2(z, x) * 3 + seed));
    }
  } else if (profileName === 'sinai_canyon') {
    // Flat arid canyon floor with stepped red-rock sandstone crags around the rim
    const crag = (1 - Math.abs(Math.sin(x * 0.036 + seed) * Math.cos(z * 0.032 - seed))) * (hillAmp * 0.85);
    const strata = Math.floor(crag * 1.4) / 1.4;
    h = (crag * 0.55 + strata * 0.45) * (1 - centerFlat * 0.68) + 0.45;
    if (r > 128) {
      const t = Math.min(1, (r - 128) / 42);
      // Dramatic stepped sandstone canyon walls
      const wall = t * t * 30 * (0.75 + 0.32 * Math.sin(Math.atan2(z, x) * 6 + seed));
      h += Math.floor(wall / 3.2) * 3.2 + (wall % 3.2) * 0.45;
    }
  } else if (profileName === 'royal_jerusalem') {
    // Terraced limestone mountain plateau with level paved plazas near center
    const broad = Math.sin(x * 0.024 + seed) * Math.cos(z * 0.024 + seed * 0.5) * (hillAmp * 0.85);
    const terraced = Math.round(broad * 0.9) / 0.9;
    h = (broad * 0.45 + terraced * 0.55) * (1 - centerFlat * 0.72) + 0.7;
    if (r > 134) {
      const t = Math.min(1, (r - 134) / 36);
      const ridge = 0.85 + 0.22 * Math.sin(Math.atan2(z, x) * 5 + seed);
      h += t * t * 21 * ridge;
    }
  } else if (profileName === 'mesopotamia_babylon') {
    // Broad amber-sandstone terraced river plain
    const plain = Math.sin(x * 0.026 + seed) * Math.sin(z * 0.022 - seed) * (hillAmp * 0.75)
      + Math.cos((x + z) * 0.016) * 0.65;
    h = plain * (1 - centerFlat * 0.58) + 0.55;
    if (r > 135) {
      const t = Math.min(1, (r - 135) / 35);
      h += t * t * 14 * (0.8 + 0.25 * Math.cos(Math.atan2(z, x) * 4 + seed));
    }
  } else if (profileName === 'galilee_mediterranean') {
    // Vibrant green Galilean hillside meadows (L35–L36), olive ridges (L37–L38), or coastal cliffs (L39)
    const id = cfg?.id || 35;
    if (id === 39) {
      // Mediterranean coastal cliff sloping gently toward azure sea on the west
      const cliff = Math.sin(z * 0.028 + seed) * 1.6 + Math.max(0, (x + 20) * 0.035);
      h = cliff * (1 - centerFlat * 0.5) + 1.35;
    } else {
      const meadow = Math.sin(x * 0.025 + seed) * Math.cos(z * 0.025 - seed * 0.3) * (hillAmp * 1.05)
        + Math.sin((x - z) * 0.018 + seed) * 0.85;
      h = meadow * (1 - centerFlat * 0.55) + 1.35;
    }
    if (r > 134) {
      const t = Math.min(1, (r - 134) / 36);
      h += t * t * 17 * (0.8 + 0.2 * Math.sin(Math.atan2(z, x) * 4 + seed));
    }
  } else if (profileName === 'new_jerusalem') {
    // Smooth luminous alabaster & golden-paved crystal plateau with gentle celestial terraces
    const terrace = Math.sin(r * 0.055) * 0.45 + Math.cos(x * 0.02) * Math.cos(z * 0.02) * 0.55;
    h = terrace * (1 - centerFlat * 0.65) + 0.65;
    if (r > 136) {
      const t = Math.min(1, (r - 136) / 34);
      h += t * t * 12;
    }
  }

  // Optional elevated ridge / mountain for Moriah / Bethel / Sinai
  if (b.ridge) {
    const dx = x - b.ridge.x;
    const dz = z - b.ridge.z;
    const rd = Math.hypot(dx, dz);
    if (rd < b.ridge.radius) {
      const t = Math.cos((rd / b.ridge.radius) * Math.PI * 0.5);
      h += t * t * b.ridge.height;
    }
  }

  return h;
}

// ---- Multi-tone Vertex Coloring per Biome ----
export function colorBiomeVertex(profileName, x, z, y, seed, p, hasRiver, riverDist, riverWidth, outCol) {
  const cLow = new THREE.Color(p.groundLow);
  const cMid = new THREE.Color(p.groundMid);
  const cHigh = new THREE.Color(p.groundHigh);
  const cAcc = new THREE.Color(p.groundAccent);
  const cBank = new THREE.Color(p.bankColor);

  const patch = 0.5 + 0.5 * Math.sin(x * 0.045 + seed) * Math.cos(z * 0.042 - seed * 0.7);
  const t = Math.max(0, Math.min(1, (y + 1.0) / 13.5));

  outCol.copy(cLow).lerp(cMid, Math.min(1, t * 1.9));
  if (t > 0.5) outCol.lerp(cHigh, (t - 0.5) * 2.0);

  if (profileName === 'canaan_hills' || profileName === 'galilee_mediterranean') {
    // Sunlit golden wheat / spring meadow patches
    if (y > 0.2 && y < 4.5 && patch > 0.58) {
      outCol.lerp(cAcc, (patch - 0.58) * 1.5);
    }
  } else if (profileName === 'sinai_canyon') {
    // Stratified terracotta sandstone bands on canyon walls
    if (y > 3.2) {
      const band = 0.5 + 0.5 * Math.sin(y * 1.45);
      outCol.lerp(cAcc, band * 0.35);
    }
  } else if (profileName === 'royal_jerusalem') {
    // Paved limestone plaza patches near central district
    const r = Math.hypot(x, z);
    if (r < 56) {
      const tile = ((Math.floor(x / 6) + Math.floor(z / 6)) & 1) === 0 ? 0.45 : 0.25;
      outCol.lerp(cAcc, tile * (1 - r / 56));
    }
  } else if (profileName === 'egypt_nile') {
    // Sun-bleached dune ripple highlights
    const ripple = 0.5 + 0.5 * Math.sin(x * 0.12 + z * 0.06);
    outCol.lerp(cAcc, ripple * 0.28);
  } else if (profileName === 'mesopotamia_babylon') {
    // Lush irrigated garden oasis patches
    if (patch > 0.62 && y < 3.5) {
      outCol.lerp(cAcc, (patch - 0.62) * 1.6);
    }
  } else if (profileName === 'new_jerusalem') {
    // Shimmering alabaster & golden-paved geometric boulevards
    const road = (Math.abs(x) < 6.5 || Math.abs(z) < 6.5) ? 0.72 : 0.0;
    if (road > 0) outCol.lerp(cAcc, road);
  }

  if (hasRiver && riverDist < riverWidth + 9) {
    const bt = 1 - Math.min(1, Math.abs(riverDist - riverWidth * 0.7) / 10);
    outCol.lerp(cBank, bt * 0.68);
  }
}

// ---- Authentic Woven Striped Bedouin Ridge Tent (NEVER a 4-sided pyramid!) ----
export function buildBedouinRidgeTent(mainColor = 0x8c5a38, scale = 1.0, stripeColor = 0xd9be8a) {
  const g = new THREE.Group();
  const clothMat = new THREE.MeshStandardMaterial({ color: mainColor, roughness: 0.92, side: THREE.DoubleSide });
  const stripeMat = new THREE.MeshStandardMaterial({ color: stripeColor, roughness: 0.9, side: THREE.DoubleSide });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x5c3e24, roughness: 0.92 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x241910, roughness: 0.98 });

  const W = 4.4 * scale;
  const L = 5.4 * scale;
  const H = 2.6 * scale;

  // Shaded interior floor & back wall
  const inner = new THREE.Mesh(new THREE.BoxGeometry(W * 0.84, H * 0.52, L * 0.86), darkMat);
  inner.position.y = H * 0.26;
  g.add(inner);

  // Two sloped roof panels forming an authentic pitched Bedouin ridge tent
  const slopeLen = Math.hypot(W * 0.58, H * 0.72);
  const slopeAng = Math.atan2(H * 0.68, W * 0.56);
  for (const side of [-1, 1]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.12 * scale, L), clothMat);
    panel.position.set(side * W * 0.28, H * 0.68, 0);
    panel.rotation.z = -side * slopeAng;
    panel.castShadow = true;
    panel.receiveShadow = true;
    g.add(panel);

    // Woven decorative stripe band across the tent roof
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(slopeLen * 0.98, 0.14 * scale, L * 0.22), stripeMat);
    stripe.position.set(side * W * 0.28, H * 0.685, 0);
    stripe.rotation.z = -side * slopeAng;
    g.add(stripe);

    // Low side awning walls
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.1 * scale, H * 0.42, L * 0.92), clothMat);
    wall.position.set(side * W * 0.50, H * 0.21, 0);
    g.add(wall);
  }

  // Timber ridge beam & support poles
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * scale, 0.08 * scale, L * 1.06, 6), poleMat);
  ridge.rotation.x = Math.PI * 0.5;
  ridge.position.y = H * 1.02;
  g.add(ridge);

  for (const pz of [-L * 0.48, L * 0.48]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * scale, 0.1 * scale, H * 1.08, 6), poleMat);
    pole.position.set(0, H * 0.54, pz);
    pole.castShadow = true;
    g.add(pole);
  }

  return g;
}

// ---- Horizon Silhouettes & Soft 3D Clouds ----
// STRICT RULE: Pyramids ONLY in egypt_nile (Levels 9, 10, 11, 12)!
export function addBiomeHorizonAndClouds(scene, profileName, cfg, getTerrainHeight, animatedList) {
  const p = BIOME_PROFILES[profileName] || BIOME_PROFILES.canaan_hills;
  const id = cfg?.id || 5;
  const isEgypt = profileName === 'egypt_nile' && id >= 9 && id <= 12;

  function srand(n) {
    const v = Math.sin(n * 91.7 + id * 213.3) * 43758.5453;
    return v - Math.floor(v);
  }

  // 1. Soft Stylized 3D Clouds
  const cloudCount = p.cloudCount ?? 12;
  const cloudMat = new THREE.MeshStandardMaterial({
    color: p.cloudColor ?? 0xffffff,
    roughness: 0.95,
    metalness: 0.0,
    transparent: true,
    opacity: profileName === 'new_jerusalem' ? 0.72 : 0.85,
  });
  const clouds = [];
  for (let i = 0; i < cloudCount; i++) {
    const cg = new THREE.Group();
    const ang = (i / cloudCount) * Math.PI * 2 + srand(i + 1) * 0.35;
    const rad = 70 + srand(i + 11) * 110;
    const cy = 54 + srand(i + 21) * 28;
    const puffs = 3 + Math.floor(srand(i + 31) * 3);
    for (let j = 0; j < puffs; j++) {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(6.5 + srand(i * 7 + j) * 5.5, 1), cloudMat);
      puff.scale.set(1.5, 0.55, 1.1);
      puff.position.set((j - puffs * 0.5) * 6.5, (j % 2) * 1.6, (srand(j + i * 3) - 0.5) * 4.5);
      cg.add(puff);
    }
    cg.position.set(Math.cos(ang) * rad, cy, Math.sin(ang) * rad);
    cg.userData.baseX = cg.position.x;
    cg.userData.speed = 0.35 + srand(i + 41) * 0.45;
    cg.userData.phase = srand(i + 51) * Math.PI * 2;
    scene.add(cg);
    clouds.push(cg);
  }
  if (clouds.length > 0 && animatedList) {
    animatedList.push((el) => {
      for (const c of clouds) {
        c.position.x = c.userData.baseX + Math.sin(el * 0.025 * c.userData.speed + c.userData.phase) * 18;
      }
    });
  }

  // 2. Era-Authentic Distant Horizon Landmarks
  if (isEgypt) {
    // Monumental Distant Giza-Style Pyramids — STRICTLY ONLY IN LEVELS 9–12!
    const pyrMat = new THREE.MeshStandardMaterial({ color: 0xd9b573, roughness: 0.88 });
    const capMat = new THREE.MeshStandardMaterial({ color: 0xf2d06b, roughness: 0.35, metalness: 0.65 });
    const specs = [
      { ang: -0.92, dist: 152, size: 28, h: 34 },
      { ang: -1.24, dist: 158, size: 22, h: 27 },
      { ang: -0.62, dist: 156, size: 16, h: 20 },
    ];
    for (const s of specs) {
      const px = Math.cos(s.ang) * s.dist;
      const pz = Math.sin(s.ang) * s.dist;
      const py = getTerrainHeight(px, pz);
      const pg = new THREE.Group();
      pg.position.set(px, py - 2.0, pz);
      const pyr = new THREE.Mesh(new THREE.ConeGeometry(s.size, s.h, 4), pyrMat);
      pyr.position.y = s.h * 0.5;
      pyr.rotation.y = Math.PI * 0.25;
      pg.add(pyr);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(s.size * 0.16, s.h * 0.16, 4), capMat);
      cap.position.y = s.h * 0.92;
      cap.rotation.y = Math.PI * 0.25;
      pg.add(cap);
      scene.add(pg);
    }
  } else if (profileName === 'uz_steppe') {
    // Flat-topped desert mesas on the horizon (zero cones/pyramids!)
    const mesaMat = new THREE.MeshStandardMaterial({ color: 0xa6835c, roughness: 0.94 });
    const capMat = new THREE.MeshStandardMaterial({ color: 0xbf9c72, roughness: 0.92 });
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.35;
      const dist = 148 + srand(i + 70) * 12;
      const mx = Math.cos(ang) * dist;
      const mz = Math.sin(ang) * dist;
      const my = getTerrainHeight(mx, mz);
      const mw = 18 + srand(i + 80) * 14;
      const mh = 12 + srand(i + 90) * 9;
      const mesa = new THREE.Mesh(new THREE.CylinderGeometry(mw * 0.72, mw, mh, 7), mesaMat);
      mesa.position.set(mx, my + mh * 0.35 - 2, mz);
      scene.add(mesa);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(mw * 0.74, mw * 0.74, 1.4, 7), capMat);
      top.position.set(mx, my + mh * 0.85 - 2, mz);
      scene.add(top);
    }
  } else if (profileName === 'sinai_canyon') {
    // Layered rust-red sandstone buttes & canyon cliffs (flat-layered, zero pyramids!)
    const redRock = new THREE.MeshStandardMaterial({ color: 0x9c4527, roughness: 0.95 });
    const ochreBand = new THREE.MeshStandardMaterial({ color: 0xc26c3d, roughness: 0.92 });
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.2;
      const dist = 144 + srand(i + 100) * 14;
      const bx = Math.cos(ang) * dist;
      const bz = Math.sin(ang) * dist;
      const by = getTerrainHeight(bx, bz);
      const bw = 15 + srand(i + 110) * 11;
      const bh = 18 + srand(i + 120) * 14;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(bw * 0.65, bw, bh * 0.65, 6), redRock);
      base.position.set(bx, by + bh * 0.25 - 3, bz);
      scene.add(base);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(bw * 0.48, bw * 0.62, bh * 0.4, 6), ochreBand);
      upper.position.set(bx, by + bh * 0.72 - 3, bz);
      scene.add(upper);
    }
  } else if (profileName === 'new_jerusalem') {
    // Distant luminous crystal-gold celestial spires on the horizon
    const spireMat = new THREE.MeshStandardMaterial({
      color: 0xfff0c2, emissive: 0xdba93d, emissiveIntensity: 0.35,
      roughness: 0.2, metalness: 0.68, transparent: true, opacity: 0.88,
    });
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.25;
      const dist = 148;
      const sx = Math.cos(ang) * dist;
      const sz = Math.sin(ang) * dist;
      const sy = getTerrainHeight(sx, sz);
      const sh = 24 + (i % 3) * 10;
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 3.8, sh, 8), spireMat);
      spire.position.set(sx, sy + sh * 0.45 - 2, sz);
      scene.add(spire);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(2.4, 0), spireMat);
      orb.position.set(sx, sy + sh * 0.96 - 2, sz);
      scene.add(orb);
    }
  } else if (profileName === 'galilee_mediterranean' && id === 39) {
    // Sparkling Mediterranean Sea plane on western horizon for Paul's Journeys
    const sea = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 380),
      new THREE.MeshStandardMaterial({ color: 0x1674b0, roughness: 0.16, metalness: 0.28, transparent: true, opacity: 0.9 })
    );
    sea.rotation.x = -Math.PI * 0.5;
    sea.position.set(-155, -0.5, 0);
    scene.add(sea);
  }
}

// ---- Procedural Era Architecture Generator (14–16 Grounded Buildings per Level) ----
export function addEraBuildings(scene, archStyle, cfg, getTerrainHeight, getRiverCenterX, hasRiver, riverWidth, WATER_LEVEL) {
  const id = cfg?.id || 5;
  function srand(n) {
    const v = Math.sin(n * 157.3 + id * 419.1) * 43758.5453;
    return v - Math.floor(v);
  }

  const spawn = cfg?.spawn || { x: 0, z: 0 };
  const avoid = [
    [0, 0, 14],
    [spawn.x, spawn.z, 14],
    ...(cfg?.points || []).map((pt) => [pt.x, pt.z, 13.5]),
    ...(cfg?.setPieces || []).map((sp) => [sp.x, sp.z, 15.5]),
  ];

  // Shared materials per era
  const limestone = new THREE.MeshStandardMaterial({ color: 0xe3dac6, roughness: 0.88 });
  const warmStone = new THREE.MeshStandardMaterial({ color: 0xcab89b, roughness: 0.90 });
  const darkStone = new THREE.MeshStandardMaterial({ color: 0x807668, roughness: 0.92 });
  const basalt = new THREE.MeshStandardMaterial({ color: 0x5c5954, roughness: 0.92 });
  const mudBrick = new THREE.MeshStandardMaterial({ color: 0xc9a36f, roughness: 0.92 });
  const plaster = new THREE.MeshStandardMaterial({ color: 0xede3cf, roughness: 0.86 });
  const timber = new THREE.MeshStandardMaterial({ color: 0x6b4728, roughness: 0.90 });
  const terracotta = new THREE.MeshStandardMaterial({ color: 0xb85c38, roughness: 0.85 });
  const lapis = new THREE.MeshStandardMaterial({ color: 0x1d4d8f, roughness: 0.42, metalness: 0.18 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xe8bd48, roughness: 0.30, metalness: 0.72 });
  const marble = new THREE.MeshStandardMaterial({ color: 0xf2eee4, roughness: 0.55, metalness: 0.08 });
  const doorDark = new THREE.MeshStandardMaterial({ color: 0x2a1f16, roughness: 0.96 });
  const leafGreen = new THREE.MeshStandardMaterial({ color: 0x3f7d38, roughness: 0.86 });
  const crystal = new THREE.MeshStandardMaterial({
    color: 0xf7efd8, emissive: 0xd9a838, emissiveIntensity: 0.32,
    roughness: 0.18, metalness: 0.65, transparent: true, opacity: 0.90,
  });
  const pearl = new THREE.MeshStandardMaterial({
    color: 0xfffcf5, emissive: 0xffe6b8, emissiveIntensity: 0.28, roughness: 0.16, metalness: 0.25,
  });

  function addFoundation(g, w, d, mat) {
    // Deep plinth sunk -2.6m below y=0 so ZERO buildings ever float on hillsides!
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 2.8, d + 0.5), mat);
    plinth.position.y = -1.35;
    plinth.receiveShadow = true;
    g.add(plinth);
  }

  function buildOne(variant) {
    const g = new THREE.Group();

    if (archStyle === 'patriarchal') {
      const k = variant % 4;
      if (k === 0) {
        // Woven striped Bedouin ridge tent
        const colors = [0x8c5534, 0x6f432b, 0x9e6942, 0x5c3e2c];
        const tent = buildBedouinRidgeTent(colors[variant % colors.length], 1.15, 0xdcc18c);
        g.add(tent);
        addFoundation(g, 4.6, 5.4, warmStone);
      } else if (k === 1) {
        // Stone courtyard homestead
        addFoundation(g, 6.8, 5.6, darkStone);
        const house = new THREE.Mesh(new THREE.BoxGeometry(5.8, 3.6, 4.6), warmStone);
        house.position.y = 1.8;
        house.castShadow = true; house.receiveShadow = true;
        g.add(house);
        const parapet = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.55, 4.9), limestone);
        parapet.position.y = 3.85;
        g.add(parapet);
        const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.1, 0.2), doorDark);
        door.position.set(0, 1.05, 2.32);
        g.add(door);
        const awning = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 1.8), terracotta);
        awning.position.set(0, 2.7, 3.1);
        awning.rotation.x = 0.18;
        g.add(awning);
      } else if (k === 2) {
        // Arched stone village well
        addFoundation(g, 3.6, 3.6, darkStone);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.55, 1.2, 12), warmStone);
        rim.position.y = 0.6;
        rim.castShadow = true;
        g.add(rim);
        const water = new THREE.Mesh(new THREE.CircleGeometry(1.15, 12), new THREE.MeshStandardMaterial({ color: 0x267aa3, roughness: 0.2 }));
        water.rotation.x = -Math.PI * 0.5;
        water.position.y = 0.95;
        g.add(water);
        for (const sx of [-1.2, 1.2]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.8, 0.32), limestone);
          post.position.set(sx, 1.4, 0);
          g.add(post);
        }
        const beam = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.36, 0.45), timber);
        beam.position.y = 2.85;
        g.add(beam);
      } else {
        // Timber sheep corral
        addFoundation(g, 6.4, 6.4, warmStone);
        for (let s = 0; s < 4; s++) {
          const fence = new THREE.Mesh(new THREE.BoxGeometry(s === 0 ? 4.2 : 6.2, 0.22, 0.18), timber);
          const a = s * Math.PI * 0.5;
          fence.position.set(Math.sin(a) * 3.0, 0.85, Math.cos(a) * 3.0);
          fence.rotation.y = a;
          g.add(fence);
          const fenceLow = fence.clone();
          fenceLow.position.y = 0.42;
          g.add(fenceLow);
        }
        for (const cx of [-3, 0, 3]) {
          for (const cz of [-3, 3]) {
            const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.2, 6), timber);
            p.position.set(cx, 0.6, cz);
            g.add(p);
          }
        }
      }
    } else if (archStyle === 'egypt') {
      const k = variant % 4;
      if (k === 0) {
        // Flat-roof mud-brick Nile house with wooden roof ladder
        addFoundation(g, 6.4, 5.4, mudBrick);
        const body = new THREE.Mesh(new THREE.BoxGeometry(6.0, 3.8, 5.0), mudBrick);
        body.position.y = 1.9;
        body.castShadow = true; body.receiveShadow = true;
        g.add(body);
        const cornice = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.4, 5.3), plaster);
        cornice.position.y = 3.95;
        g.add(cornice);
        const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 0.2), doorDark);
        door.position.set(0, 1.1, 2.52);
        g.add(door);
        // Wooden ladder leaning against wall
        for (const lx of [1.8, 2.35]) {
          const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.4, 6), timber);
          rail.position.set(lx, 2.0, 2.85);
          rail.rotation.x = -0.18;
          g.add(rail);
        }
      } else if (k === 1) {
        // Egyptian tapered temple pylon gateway
        addFoundation(g, 8.2, 3.4, mudBrick);
        for (const sx of [-2.4, 2.4]) {
          const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.75, 6.4, 4), mudBrick);
          tower.position.set(sx, 3.2, 0);
          tower.rotation.y = Math.PI * 0.25;
          tower.castShadow = true;
          g.add(tower);
          const trim = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.35, 2.1), gold);
          trim.position.set(sx, 6.45, 0);
          g.add(trim);
        }
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.1, 1.8), plaster);
        lintel.position.set(0, 4.1, 0);
        g.add(lintel);
      } else if (k === 2) {
        // Domed Egyptian sandstone granary silos
        addFoundation(g, 6.2, 4.2, mudBrick);
        for (const sx of [-1.6, 1.6]) {
          const cyl = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.5, 3.4, 12), plaster);
          cyl.position.set(sx, 1.7, 0);
          cyl.castShadow = true;
          g.add(cyl);
          const dome = new THREE.Mesh(new THREE.SphereGeometry(1.35, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), mudBrick);
          dome.position.set(sx, 3.4, 0);
          g.add(dome);
        }
      } else {
        // Carved Egyptian courtyard obelisk
        addFoundation(g, 2.8, 2.8, darkStone);
        const ped = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.2, 2.1), mudBrick);
        ped.position.y = 0.6;
        g.add(ped);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.72, 8.2, 4), plaster);
        shaft.position.y = 5.3;
        shaft.rotation.y = Math.PI * 0.25;
        shaft.castShadow = true;
        g.add(shaft);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.1, 4), gold);
        cap.position.y = 9.95;
        cap.rotation.y = Math.PI * 0.25;
        g.add(cap);
      }
    } else if (archStyle === 'wilderness') {
      const k = variant % 3;
      if (k === 0) {
        // Israelite tribal ridge-tent cluster with tribal banner
        const bannerColors = [0x2455a4, 0xb8382c, 0xc99628, 0x3b7a48, 0x733a8f];
        const t1 = buildBedouinRidgeTent(0xc9b48e, 1.05, bannerColors[variant % bannerColors.length]);
        g.add(t1);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.6, 6), timber);
        pole.position.set(2.8, 2.3, 1.8);
        g.add(pole);
        const flag = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.85, 0.08), new THREE.MeshStandardMaterial({ color: bannerColors[variant % bannerColors.length], roughness: 0.75 }));
        flag.position.set(3.45, 4.05, 1.8);
        g.add(flag);
        addFoundation(g, 5.2, 5.6, warmStone);
      } else if (k === 1) {
        // Stone campfire ring & supply tent
        const t2 = buildBedouinRidgeTent(0xa67c52, 0.9, 0xe0cda6);
        t2.position.set(-1.2, 0, -1.0);
        g.add(t2);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), darkStone);
          st.position.set(2.2 + Math.cos(a) * 0.85, 0.18, 2.0 + Math.sin(a) * 0.85);
          g.add(st);
        }
        addFoundation(g, 5.8, 5.8, warmStone);
      } else {
        // Wooden wilderness supply cart
        addFoundation(g, 4.2, 3.0, warmStone);
        const bed = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 2.0), timber);
        bed.position.y = 1.15;
        bed.castShadow = true;
        g.add(bed);
        const tarp = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 3.2, 8, 1, false, 0, Math.PI), plaster);
        tarp.rotation.z = Math.PI * 0.5;
        tarp.position.y = 1.6;
        g.add(tarp);
        for (const wx of [-1.1, 1.1]) {
          for (const wz of [-1.05, 1.05]) {
            const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 10), timber);
            wh.rotation.x = Math.PI * 0.5;
            wh.position.set(wx, 0.62, wz);
            g.add(wh);
          }
        }
      }
    } else if (archStyle === 'canaan_israel') {
      const k = variant % 4;
      if (k === 0) {
        // Cream-limestone Judean courtyard house with exterior stairs & flat roof
        addFoundation(g, 7.0, 5.8, darkStone);
        const main = new THREE.Mesh(new THREE.BoxGeometry(6.4, 4.0, 5.2), limestone);
        main.position.y = 2.0;
        main.castShadow = true; main.receiveShadow = true;
        g.add(main);
        const upper = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.2, 3.2), plaster);
        upper.position.set(-1.3, 5.1, -0.6);
        upper.castShadow = true;
        g.add(upper);
        const door = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 0.2), doorDark);
        door.position.set(0.8, 1.1, 2.62);
        g.add(door);
        // Exterior stone staircase
        for (let s = 0; s < 5; s++) {
          const step = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.7), warmStone);
          step.position.set(3.6, 0.35 + s * 0.72, 1.6 - s * 0.62);
          g.add(step);
        }
      } else if (k === 1) {
        // Fortified stone watchtower
        addFoundation(g, 4.8, 4.8, darkStone);
        const tower = new THREE.Mesh(new THREE.BoxGeometry(4.2, 7.8, 4.2), warmStone);
        tower.position.y = 3.9;
        tower.castShadow = true; tower.receiveShadow = true;
        g.add(tower);
        for (let cx = -1.6; cx <= 1.61; cx += 1.6) {
          for (const cz of [-1.85, 1.85]) {
            const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.9, 0.55), limestone);
            merlon.position.set(cx, 8.2, cz);
            g.add(merlon);
          }
        }
        const slit = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.4, 0.2), doorDark);
        slit.position.set(0, 5.6, 2.12);
        g.add(slit);
      } else if (k === 2) {
        // Arched Israelite town gate segment
        addFoundation(g, 8.6, 3.4, darkStone);
        for (const sx of [-2.8, 2.8]) {
          const pier = new THREE.Mesh(new THREE.BoxGeometry(2.6, 5.4, 2.8), limestone);
          pier.position.set(sx, 2.7, 0);
          pier.castShadow = true;
          g.add(pier);
        }
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, 2.6), warmStone);
        bridge.position.set(0, 4.6, 0);
        g.add(bridge);
      } else {
        // Timber-and-stone village grain barn
        addFoundation(g, 6.4, 4.6, darkStone);
        const walls = new THREE.Mesh(new THREE.BoxGeometry(5.8, 3.0, 4.0), warmStone);
        walls.position.y = 1.5;
        walls.castShadow = true;
        g.add(walls);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.35, 4.5), timber);
        roof.position.y = 3.15;
        g.add(roof);
        const door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.1, 0.2), timber);
        door.position.set(0, 1.05, 2.02);
        g.add(door);
      }
    } else if (archStyle === 'royal_jerusalem') {
      const k = variant % 4;
      if (k === 0) {
        // White-limestone terraced royal palace with pillared portico
        addFoundation(g, 8.8, 6.6, warmStone);
        const hall = new THREE.Mesh(new THREE.BoxGeometry(8.2, 4.8, 5.8), limestone);
        hall.position.y = 2.4;
        hall.castShadow = true; hall.receiveShadow = true;
        g.add(hall);
        const top = new THREE.Mesh(new THREE.BoxGeometry(5.4, 2.4, 4.0), marble);
        top.position.set(0, 6.0, -0.4);
        top.castShadow = true;
        g.add(top);
        for (const px of [-3.0, -1.0, 1.0, 3.0]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 4.6, 10), marble);
          col.position.set(px, 2.3, 3.45);
          col.castShadow = true;
          g.add(col);
        }
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.55, 1.2), gold);
        lintel.position.set(0, 4.8, 3.45);
        g.add(lintel);
      } else if (k === 1) {
        // Crenellated Jerusalem fortress wall & turret
        addFoundation(g, 9.2, 3.2, darkStone);
        const wall = new THREE.Mesh(new THREE.BoxGeometry(8.8, 5.2, 2.2), limestone);
        wall.position.y = 2.6;
        wall.castShadow = true;
        g.add(wall);
        const turret = new THREE.Mesh(new THREE.BoxGeometry(3.2, 7.6, 3.2), marble);
        turret.position.set(-3.4, 3.8, 0);
        turret.castShadow = true;
        g.add(turret);
        for (let mx = -1.2; mx <= 3.6; mx += 1.2) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.85, 0.55), marble);
          m.position.set(mx, 5.6, 0.85);
          g.add(m);
        }
      } else if (k === 2) {
        // Multi-arch limestone aqueduct segment
        addFoundation(g, 9.4, 2.4, darkStone);
        for (const px of [-3.6, 0, 3.6]) {
          const pier = new THREE.Mesh(new THREE.BoxGeometry(1.3, 5.2, 1.6), limestone);
          pier.position.set(px, 2.6, 0);
          pier.castShadow = true;
          g.add(pier);
        }
        const channel = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.1, 1.8), warmStone);
        channel.position.set(0, 5.6, 0);
        g.add(channel);
      } else {
        // Cedar-roofed royal pavilion
        addFoundation(g, 6.0, 6.0, warmStone);
        const base = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.7, 5.6), marble);
        base.position.y = 0.35;
        g.add(base);
        for (const cx of [-2.2, 2.2]) {
          for (const cz of [-2.2, 2.2]) {
            const c = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.2, 10), marble);
            c.position.set(cx, 2.75, cz);
            c.castShadow = true;
            g.add(c);
          }
        }
        const roof = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.55, 6.2), timber);
        roof.position.y = 5.05;
        g.add(roof);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.22, 6.4), gold);
        trim.position.y = 5.4;
        g.add(trim);
      }
    } else if (archStyle === 'babylon_mesopotamia') {
      const k = variant % 4;
      if (k === 0) {
        // Glazed lapis-blue brick Babylonian gateway with gold crenellations
        addFoundation(g, 8.6, 3.6, mudBrick);
        for (const sx of [-2.7, 2.7]) {
          const tower = new THREE.Mesh(new THREE.BoxGeometry(2.8, 6.8, 3.0), lapis);
          tower.position.set(sx, 3.4, 0);
          tower.castShadow = true;
          g.add(tower);
          const goldBand = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.45, 3.15), gold);
          goldBand.position.set(sx, 6.4, 0);
          g.add(goldBand);
        }
        const arch = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 2.6), lapis);
        arch.position.set(0, 5.1, 0);
        g.add(arch);
      } else if (k === 1) {
        // Stepped Hanging-Garden terraced planter overflowing with greenery
        addFoundation(g, 7.6, 7.6, mudBrick);
        for (let tier = 0; tier < 3; tier++) {
          const s = 7.0 - tier * 1.8;
          const blk = new THREE.Mesh(new THREE.BoxGeometry(s, 1.8, s), tier === 1 ? lapis : mudBrick);
          blk.position.y = 0.9 + tier * 1.8;
          blk.castShadow = true;
          g.add(blk);
          // Cascading garden foliage around tier rim
          for (let f = 0; f < 4; f++) {
            const fa = f * Math.PI * 0.5 + 0.4;
            const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95 - tier * 0.15, 0), leafGreen);
            bush.position.set(Math.cos(fa) * (s * 0.48), 1.9 + tier * 1.8, Math.sin(fa) * (s * 0.48));
            g.add(bush);
          }
        }
      } else if (k === 2) {
        // Mud-brick terraced Mesopotamian quarter
        addFoundation(g, 6.6, 5.4, mudBrick);
        const low = new THREE.Mesh(new THREE.BoxGeometry(6.2, 3.4, 5.0), mudBrick);
        low.position.y = 1.7;
        low.castShadow = true;
        g.add(low);
        const hi = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.4, 3.2), warmStone);
        hi.position.set(1.0, 4.6, -0.5);
        g.add(hi);
        const blueTrim = new THREE.Mesh(new THREE.BoxGeometry(6.35, 0.35, 5.15), lapis);
        blueTrim.position.y = 3.45;
        g.add(blueTrim);
      } else {
        // Royal Persian/Babylonian pillared hall
        addFoundation(g, 7.4, 6.0, warmStone);
        const plat = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.9, 5.6), warmStone);
        plat.position.y = 0.45;
        g.add(plat);
        for (const cx of [-2.4, 0, 2.4]) {
          for (const cz of [-1.8, 1.8]) {
            const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.35, 5.2, 10), plaster);
            col.position.set(cx, 3.5, cz);
            col.castShadow = true;
            g.add(col);
          }
        }
        const roof = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.7, 6.0), lapis);
        roof.position.y = 6.3;
        g.add(roof);
      }
    } else if (archStyle === 'galilee_roman') {
      const k = variant % 4;
      if (k === 0) {
        // First-century Galilean basalt & limestone village house
        addFoundation(g, 6.6, 5.2, basalt);
        const body = new THREE.Mesh(new THREE.BoxGeometry(6.0, 3.6, 4.8), basalt);
        body.position.y = 1.8;
        body.castShadow = true; body.receiveShadow = true;
        g.add(body);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.45, 5.0), limestone);
        trim.position.y = 3.75;
        g.add(trim);
        const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.1, 0.2), doorDark);
        door.position.set(0, 1.05, 2.42);
        g.add(door);
      } else if (k === 1) {
        // Pillared Galilean stone synagogue with terracotta gable roof
        addFoundation(g, 8.4, 6.4, limestone);
        const hall = new THREE.Mesh(new THREE.BoxGeometry(7.8, 4.6, 5.8), limestone);
        hall.position.y = 2.3;
        hall.castShadow = true;
        g.add(hall);
        const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 4.2, 8.2, 3), terracotta);
        roof.rotation.z = Math.PI * 0.5;
        roof.rotation.y = Math.PI * 0.5;
        roof.scale.set(0.85, 1.0, 0.48);
        roof.position.y = 5.45;
        g.add(roof);
        for (const px of [-2.4, -0.8, 0.8, 2.4]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 4.4, 10), marble);
          col.position.set(px, 2.2, 3.25);
          g.add(col);
        }
      } else if (k === 2) {
        // Roman white-marble colonnade & stone arch
        addFoundation(g, 8.4, 2.8, marble);
        const base = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.65, 2.4), marble);
        base.position.y = 0.32;
        g.add(base);
        for (const px of [-3.0, -1.0, 1.0, 3.0]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 5.2, 12), marble);
          col.position.set(px, 3.25, 0);
          col.castShadow = true;
          g.add(col);
        }
        const entab = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.9, 2.0), marble);
        entab.position.y = 6.2;
        g.add(entab);
      } else {
        // Wooden harbor warehouse / fisherman's cottage
        addFoundation(g, 6.2, 4.8, basalt);
        const wall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.2, 4.2), plaster);
        wall.position.y = 1.6;
        wall.castShadow = true;
        g.add(wall);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.35, 4.8), terracotta);
        roof.position.y = 3.35;
        roof.rotation.x = 0.08;
        g.add(roof);
        const awning = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 1.8), timber);
        awning.position.set(0, 2.5, 2.85);
        g.add(awning);
      }
    } else {
      // new_jerusalem (Level 40): Radiant crystal-and-gold spires, pearl-arched pavilions & golden colonnades!
      const k = variant % 3;
      if (k === 0) {
        addFoundation(g, 5.6, 5.6, pearl);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.8, 1.2, 8), pearl);
        base.position.y = 0.6;
        g.add(base);
        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 1.8, 10.5, 8), crystal);
        spire.position.y = 6.2;
        spire.castShadow = true;
        g.add(spire);
        const crown = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), gold);
        crown.position.y = 12.1;
        g.add(crown);
      } else if (k === 1) {
        addFoundation(g, 6.6, 6.6, pearl);
        const plat = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.5, 0.7, 12), gold);
        plat.position.y = 0.35;
        g.add(plat);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 4.8, 10), pearl);
          col.position.set(Math.cos(a) * 2.5, 3.1, Math.sin(a) * 2.5);
          g.add(col);
        }
        const dome = new THREE.Mesh(new THREE.SphereGeometry(2.7, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), crystal);
        dome.position.y = 5.4;
        g.add(dome);
      } else {
        addFoundation(g, 8.2, 3.0, pearl);
        for (const px of [-2.8, 0, 2.8]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 5.4, 10), gold);
          col.position.set(px, 2.7, 0);
          g.add(col);
        }
        const beam = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.8, 1.4), pearl);
        beam.position.y = 5.7;
        g.add(beam);
      }
    }

    return g;
  }

  const placed = [];
  const targetCount = 18;
  for (let attempt = 0; attempt < 260 && placed.length < targetCount; attempt++) {
    const ang = srand(attempt * 3 + 1) * Math.PI * 2;
    const rad = 18 + srand(attempt * 3 + 2) * 78;
    const bx = Math.cos(ang) * rad;
    const bz = Math.sin(ang) * rad;

    if (hasRiver) {
      const rDist = Math.abs(bx - getRiverCenterX(bz));
      if (rDist < riverWidth + 7.5) continue;
    }

    const by = getTerrainHeight(bx, bz);
    if (by < WATER_LEVEL + 0.75) continue;

    // Check 4 footprint corners so buildings sit cleanly without floating or burying
    const c1 = getTerrainHeight(bx - 3.2, bz - 3.2);
    const c2 = getTerrainHeight(bx + 3.2, bz - 3.2);
    const c3 = getTerrainHeight(bx - 3.2, bz + 3.2);
    const c4 = getTerrainHeight(bx + 3.2, bz + 3.2);
    const minY = Math.min(by, c1, c2, c3, c4);
    const maxY = Math.max(by, c1, c2, c3, c4);
    if (maxY - minY > 2.35) continue;

    if (avoid.some(([ax, az, ar]) => Math.hypot(bx - ax, bz - az) < ar)) continue;
    if (placed.some(([px, pz]) => Math.hypot(bx - px, bz - pz) < 15.5)) continue;

    const bldg = buildOne(placed.length);
    // Sit at minY + 0.1 so foundation plinth (-2.6m) anchors solidly into ground
    bldg.position.set(bx, minY + 0.12, bz);
    // Face roughly toward the center valley with natural variation
    bldg.rotation.y = Math.atan2(-bx, -bz) + (srand(attempt * 3 + 3) - 0.5) * 0.9;
    scene.add(bldg);
    placed.push([bx, bz]);
  }
  return placed;
}
