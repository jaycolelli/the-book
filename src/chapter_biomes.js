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
// ---- Authentic Walk-In Woven Striped Bedouin Ridge Tent (NEVER a 4-sided pyramid!) ----
export function buildBedouinRidgeTent(mainColor = 0x8c5a38, scale = 1.0, stripeColor = 0xd9be8a) {
  const g = new THREE.Group();
  const clothMat = new THREE.MeshStandardMaterial({ color: mainColor, roughness: 0.92, side: THREE.DoubleSide });
  const stripeMat = new THREE.MeshStandardMaterial({ color: stripeColor, roughness: 0.9, side: THREE.DoubleSide });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x5c3e24, roughness: 0.92 });
  const rugMat = new THREE.MeshStandardMaterial({ color: 0x9b4f2e, roughness: 0.94 });
  const rugTrimMat = new THREE.MeshStandardMaterial({ color: 0xd9be8a, roughness: 0.92 });
  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff0b8, emissive: 0xffa630, emissiveIntensity: 1.35, roughness: 0.3,
  });

  const W = 4.6 * scale;
  const L = 5.6 * scale;
  const H = 2.85 * scale;

  // Warm woven interior rug floor (walkable!)
  const rug = new THREE.Mesh(new THREE.BoxGeometry(W * 0.86, 0.12, L * 0.86), rugMat);
  rug.position.y = 0.06;
  rug.receiveShadow = true;
  g.add(rug);
  const rugTrim = new THREE.Mesh(new THREE.BoxGeometry(W * 0.62, 0.13, L * 0.62), rugTrimMat);
  rugTrim.position.y = 0.062;
  g.add(rugTrim);

  // Back woven tent cloth wall (at -Z)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(W * 0.96, H * 0.72, 0.14 * scale), clothMat);
  backWall.position.set(0, H * 0.36, -L * 0.48);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  g.add(backWall);

  // Two sloped roof panels forming an authentic pitched Bedouin ridge tent (open at front +Z!)
  const slopeLen = Math.hypot(W * 0.56, H * 0.56);
  const slopeAng = Math.atan2(H * 0.52, W * 0.52);
  for (const side of [-1, 1]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.11 * scale, L), clothMat);
    panel.position.set(side * W * 0.27, H * 0.76, 0);
    panel.rotation.z = -side * slopeAng;
    panel.castShadow = true;
    panel.receiveShadow = true;
    g.add(panel);

    // Woven decorative stripe band across the tent roof
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(slopeLen * 0.98, 0.13 * scale, L * 0.22), stripeMat);
    stripe.position.set(side * W * 0.27, H * 0.765, 0);
    stripe.rotation.z = -side * slopeAng;
    g.add(stripe);

    // Side awning walls (solid left/right walls)
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.12 * scale, H * 0.56, L * 0.96), clothMat);
    wall.position.set(side * W * 0.49, H * 0.28, 0);
    wall.castShadow = true;
    g.add(wall);
  }

  // Timber ridge beam & support poles (front doorway completely open between left/right poles!)
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * scale, 0.08 * scale, L * 1.04, 6), poleMat);
  ridge.rotation.x = Math.PI * 0.5;
  ridge.position.y = H * 1.0;
  g.add(ridge);

  for (const px of [-W * 0.44, W * 0.44]) {
    for (const pz of [-L * 0.47, L * 0.47]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065 * scale, 0.08 * scale, H * 0.62, 6), poleMat);
      pole.position.set(px, H * 0.31, pz);
      pole.castShadow = true;
      g.add(pole);
    }
  }
  const backPole = new THREE.Mesh(new THREE.CylinderGeometry(0.075 * scale, 0.09 * scale, H * 1.02, 6), poleMat);
  backPole.position.set(0, H * 0.51, -L * 0.47);
  g.add(backPole);

  // Subtle warm glowing oil lamp tucked near back-left corner inside tent
  const lampStand = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.55, 7), poleMat);
  lampStand.position.set(-W * 0.28, 0.35, -L * 0.28);
  g.add(lampStand);
  const lampOrb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), lampGlowMat);
  lampOrb.position.set(-W * 0.28, 0.72, -L * 0.28);
  g.add(lampOrb);

  return g;
}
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
// ---- Procedural Era Architecture Generator (Solid, Walk-In & Climbable Buildings per Level) ----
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
  const floorWarm = new THREE.MeshStandardMaterial({ color: 0xb89c78, roughness: 0.92 });
  const rugCrimson = new THREE.MeshStandardMaterial({ color: 0x8f3a2b, roughness: 0.94 });
  const rugBlue = new THREE.MeshStandardMaterial({ color: 0x2e4f78, roughness: 0.94 });
  const clayJarMat = new THREE.MeshStandardMaterial({ color: 0xb86d42, roughness: 0.84 });
  const lanternGlow = new THREE.MeshStandardMaterial({
    color: 0xfff2c2, emissive: 0xffaa36, emissiveIntensity: 1.5, roughness: 0.25,
  });
  const leafGreen = new THREE.MeshStandardMaterial({ color: 0x3f7d38, roughness: 0.86 });
  const crystal = new THREE.MeshStandardMaterial({
    color: 0xf7efd8, emissive: 0xd9a838, emissiveIntensity: 0.32,
    roughness: 0.18, metalness: 0.65, transparent: true, opacity: 0.90,
  });
  const pearl = new THREE.MeshStandardMaterial({
    color: 0xfffcf5, emissive: 0xffe6b8, emissiveIntensity: 0.28, roughness: 0.16, metalness: 0.25,
  });

  // Helper: record a local axis-aligned box collider
  function addLocalBox(boxes, cx, cy, cz, w, h, d, kind = 'wall') {
    boxes.push({
      minX: cx - w * 0.5,
      maxX: cx + w * 0.5,
      minZ: cz - d * 0.5,
      maxZ: cz + d * 0.5,
      bottomY: cy - h * 0.5,
      topY: cy + h * 0.5,
      kind,
    });
  }

  // Transform a local point (lx, lz) by 90-degree rotIdx (Three.js rotation.y = rotIdx * PI/2)
  function rotPt(lx, lz, rotIdx) {
    if (rotIdx === 0) return [lx, lz];
    if (rotIdx === 1) return [lz, -lx];
    if (rotIdx === 2) return [-lx, -lz];
    return [-lz, lx];
  }

  // Transform local AABB into exact world-space AABB
  function toWorldBox(b, bx, by, bz, rotIdx) {
    const [x1, z1] = rotPt(b.minX, b.minZ, rotIdx);
    const [x2, z2] = rotPt(b.maxX, b.maxZ, rotIdx);
    return {
      minX: bx + Math.min(x1, x2),
      maxX: bx + Math.max(x1, x2),
      minZ: bz + Math.min(z1, z2),
      maxZ: bz + Math.max(z1, z2),
      bottomY: by + b.bottomY,
      topY: by + b.topY,
      kind: b.kind,
    };
  }

  function addFoundation(g, w, d, mat, boxes = null) {
    // Deep plinth sunk -2.6m below y=0 so ZERO buildings ever float on hillsides!
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 2.8, d + 0.5), mat);
    plinth.position.y = -1.26;
    plinth.receiveShadow = true;
    g.add(plinth);
    if (boxes) {
      addLocalBox(boxes, 0, -1.26, 0, w + 0.4, 2.8, d + 0.4, 'floor');
    }
  }

  // Reusable Walk-In & Climbable Biblical Building Shell:
  // - Separate solid back, left, right walls + split front wall with open ~1.95m walkable doorway (+Z)
  // - Warm interior floor, rug, wooden table/jars, and glowing hearth/oil lantern
  // - Flat walkable rooftop deck with low parapet trim & open stair landing
  // - Climbable exterior stone stairway along +X side leading cleanly onto the flat roof!
  function buildWalkInStructure(g, boxes, opts) {
    const w = opts.w || 6.4;
    const d = opts.d || 5.4;
    const h = opts.h || 3.4;
    const t = opts.wallThick || 0.44;
    const doorW = opts.doorW || 1.95;
    const doorH = opts.doorH || 2.5;
    const wallMat = opts.wallMat || limestone;
    const trimMat = opts.trimMat || warmStone;
    const roofMat = opts.roofMat || trimMat;
    const stairMat = opts.stairMat || trimMat;
    const foundMat = opts.foundMat || darkStone;
    const rugMat = opts.rugMat || rugCrimson;
    const withStairs = opts.withStairs !== false;
    const withParapet = opts.withParapet !== false;

    // 1. Solid grounded foundation plinth (top at y = +0.14)
    addFoundation(g, w, d, foundMat, boxes);

    // Warm interior floor slab & woven rug
    const floorSlab = new THREE.Mesh(new THREE.BoxGeometry(w - t * 1.4, 0.16, d - t * 1.4), floorWarm);
    floorSlab.position.y = 0.08;
    floorSlab.receiveShadow = true;
    g.add(floorSlab);

    const rug = new THREE.Mesh(new THREE.BoxGeometry(w * 0.48, 0.04, d * 0.46), rugMat);
    rug.position.set(0, 0.17, -0.15);
    rug.receiveShadow = true;
    g.add(rug);

    // 2. Solid Back Wall (-Z)
    const backMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), wallMat);
    backMesh.position.set(0, h * 0.5, -d * 0.5 + t * 0.5);
    backMesh.castShadow = true; backMesh.receiveShadow = true;
    g.add(backMesh);
    addLocalBox(boxes, 0, h * 0.5, -d * 0.5 + t * 0.5, w, h, t, 'wall');

    // 3. Solid Left Wall (-X) and Right Wall (+X)
    const sideLen = d - t * 2;
    for (const side of [-1, 1]) {
      const sx = side * (w * 0.5 - t * 0.5);
      const sideMesh = new THREE.Mesh(new THREE.BoxGeometry(t, h, sideLen), wallMat);
      sideMesh.position.set(sx, h * 0.5, 0);
      sideMesh.castShadow = true; sideMesh.receiveShadow = true;
      g.add(sideMesh);
      addLocalBox(boxes, sx, h * 0.5, 0, t, h, sideLen, 'wall');
    }

    // 4. Split Front Wall (+Z) around open walkable doorway
    const frontZ = d * 0.5 - t * 0.5;
    const pierW = Math.max(0.6, (w - doorW) * 0.5);
    for (const side of [-1, 1]) {
      const px = side * (doorW * 0.5 + pierW * 0.5);
      const pier = new THREE.Mesh(new THREE.BoxGeometry(pierW, h, t), wallMat);
      pier.position.set(px, h * 0.5, frontZ);
      pier.castShadow = true; pier.receiveShadow = true;
      g.add(pier);
      addLocalBox(boxes, px, h * 0.5, frontZ, pierW, h, t, 'wall');
    }

    // Doorway lintel beam above doorH (player walks cleanly underneath!)
    const lintelH = Math.max(0.45, h - doorH);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.36, lintelH, t + 0.08), trimMat);
    lintel.position.set(0, doorH + lintelH * 0.5, frontZ);
    lintel.castShadow = true;
    g.add(lintel);
    addLocalBox(boxes, 0, doorH + lintelH * 0.5, frontZ, doorW, lintelH, t, 'lintel');

    // Grounded stone entry threshold step right outside the doorway
    const stepOut = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.6, 1.8, 0.9), foundMat);
    stepOut.position.set(0, -0.86, d * 0.5 + 0.35);
    stepOut.receiveShadow = true;
    g.add(stepOut);
    addLocalBox(boxes, 0, -0.86, d * 0.5 + 0.35, doorW + 0.6, 1.8, 0.9, 'stair');

        // Timber/stone doorway jamb posts for clear inviting doorway silhouette
    for (const side of [-1, 1]) {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.16, doorH, t + 0.12), timber);
      jamb.position.set(side * (doorW * 0.5 + 0.04), doorH * 0.5, frontZ);
      g.add(jamb);
    }

    // 5. Warm Interior Props (back corner table, clay jars, glowing oil lamp — never blocking center!)
    const tblX = -w * 0.5 + t + 0.72;
    const tblZ = -d * 0.5 + t + 0.55;
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.10, 0.65), timber);
    tableTop.position.set(tblX, 0.88, tblZ);
    g.add(tableTop);
    for (const lx of [-0.46, 0.46]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.76, 0.55), timber);
      leg.position.set(tblX + lx, 0.48, tblZ);
      g.add(leg);
    }
    // Glowing oil lamp on table
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.18, 0.14, 8), gold);
    lampBase.position.set(tblX, 1.0, tblZ);
    g.add(lampBase);
    const lampFlame = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), lanternGlow);
    lampFlame.position.set(tblX, 1.16, tblZ);
    g.add(lampFlame);

    // Pair of clay water/grain jars in back-right corner
    const jarX = w * 0.5 - t - 0.55;
    const jarZ = -d * 0.5 + t + 0.55;
    const jar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.72, 9), clayJarMat);
    jar1.position.set(jarX, 0.50, jarZ);
    g.add(jar1);
    const jar2 = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.19, 0.54, 9), clayJarMat);
    jar2.position.set(jarX - 0.42, 0.41, jarZ + 0.16);
    g.add(jar2);

    // 6. Flat Walkable Rooftop Deck (top surface at y = h)
    const roofThick = 0.28;
    const roofMesh = new THREE.Mesh(new THREE.BoxGeometry(w + 0.28, roofThick, d + 0.28), roofMat);
    roofMesh.position.set(0, h - roofThick * 0.5, 0);
    roofMesh.castShadow = true; roofMesh.receiveShadow = true;
    g.add(roofMesh);
    addLocalBox(boxes, 0, h - roofThick * 0.5, 0, w + 0.24, roofThick, d + 0.24, 'roof');

    // Low decorative parapet walls on roof edges (open at stair landing on +X near -Z!)
    if (withParapet) {
      const pH = 0.42;
      const pT = 0.24;
      const pY = h + pH * 0.5;
      // Front & Back parapets
      for (const sz of [-1, 1]) {
        const pm = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, pH, pT), trimMat);
        pm.position.set(0, pY, sz * (d * 0.5 + 0.02));
        g.add(pm);
      }
      // Left parapet (full length)
      const leftP = new THREE.Mesh(new THREE.BoxGeometry(pT, pH, d), trimMat);
      leftP.position.set(-w * 0.5 - 0.02, pY, 0);
      g.add(leftP);
      // Right parapet (leaves a wide 1.8m open gap near the stair top landing!)
      if (withStairs) {
        const partialLen = Math.max(1.2, d - 2.0);
        const rightP = new THREE.Mesh(new THREE.BoxGeometry(pT, pH, partialLen), trimMat);
        rightP.position.set(w * 0.5 + 0.02, pY, d * 0.5 - partialLen * 0.5);
        g.add(rightP);
      } else {
        const rightP = new THREE.Mesh(new THREE.BoxGeometry(pT, pH, d), trimMat);
        rightP.position.set(w * 0.5 + 0.02, pY, 0);
        g.add(rightP);
      }
    }

    // 7. Climbable Exterior Stone Stairway along +X side (ascending from front +Z to back -Z)
    let stairStartLocal = null;
    if (withStairs) {
      const steps = 8;
      const stairW = 1.32;
      const stairX = w * 0.5 + stairW * 0.5;
      const zStart = d * 0.5 + 0.15;
      const zEnd = -d * 0.5 + 0.65;
      const stepD = Math.abs(zStart - zEnd) / steps;
      const rise = h / steps; // ~0.425m per step — smoothly walkable & rideable!

      // 3 grounded approach steps (0.0, -0.36, -0.72) so every step rise is <= 0.45m even on hillsides!
      for (let a = 0; a <= 2; a++) {
        const aTopY = -a * 0.36;
        const aBotY = -2.4;
        const aH = aTopY - aBotY;
        const aZ = zStart + (a + 0.5) * 0.64;
        const aMesh = new THREE.Mesh(new THREE.BoxGeometry(stairW, aH, 0.70), stairMat);
        aMesh.position.set(stairX, aBotY + aH * 0.5, aZ);
        aMesh.castShadow = true; aMesh.receiveShadow = true;
        g.add(aMesh);
        addLocalBox(boxes, stairX, aBotY + aH * 0.5, aZ, stairW, aH, 0.74, 'stair');
      }
      for (let s = 0; s < steps; s++) {
        const topY = (s + 1) * rise;
        const botY = -2.2; // Anchored into hillside!
        const sh = topY - botY;
        const sz = zStart - (s + 0.5) * stepD;
        const stepMesh = new THREE.Mesh(new THREE.BoxGeometry(stairW, sh, stepD + 0.06), stairMat);
        stepMesh.position.set(stairX, botY + sh * 0.5, sz);
        stepMesh.castShadow = true; stepMesh.receiveShadow = true;
        g.add(stepMesh);
        addLocalBox(boxes, stairX, botY + sh * 0.5, sz, stairW, sh, stepD + 0.08, 'stair');
      }
      // Top landing bridge seamlessly connecting top step to rooftop deck
      const landZ = zEnd - 0.35;
      const landMesh = new THREE.Mesh(new THREE.BoxGeometry(stairW + 0.35, h + 2.2, 1.15), stairMat);
      landMesh.position.set(stairX - 0.12, (h - 2.2) * 0.5, landZ);
      landMesh.castShadow = true; landMesh.receiveShadow = true;
      g.add(landMesh);
      addLocalBox(boxes, stairX - 0.12, (h - 2.2) * 0.5, landZ, stairW + 0.35, h + 2.2, 1.15, 'stair');

      stairStartLocal = { x: stairX, z: zStart + 2.55 };
    }

    return {
      walkIn: true,
      climbable: withStairs,
      roofLocalY: h,
      doorLocal: { x: 0, z: d * 0.5 + 1.3 },
      interiorLocal: { x: 0, z: 0 },
      stairStartLocal,
      w,
      d,
    };
  }

  function buildOne(variant) {
    const g = new THREE.Group();
    const boxes = [];
    let meta = { walkIn: false, climbable: false, roofLocalY: 0, doorLocal: null, interiorLocal: null, stairStartLocal: null, w: 6, d: 5 };

    if (archStyle === 'patriarchal') {
      const k = variant % 4;
      if (k === 0) {
        // Walk-in woven striped Bedouin ridge tent
        const colors = [0x8c5534, 0x6f432b, 0x9e6942, 0x5c3e2c];
        const sc = 1.15;
        const tent = buildBedouinRidgeTent(colors[variant % colors.length], sc, 0xdcc18c);
        g.add(tent);
        addFoundation(g, 5.2, 6.2, warmStone, boxes);
        const tw = 4.6 * sc, tl = 5.6 * sc, th = 2.85 * sc;
        // Back wall + left/right side wall colliders (front +Z is completely open walk-in!)
        addLocalBox(boxes, 0, th * 0.4, -tl * 0.48, tw, th * 0.8, 0.35, 'wall');
        addLocalBox(boxes, -tw * 0.49, th * 0.4, 0, 0.35, th * 0.8, tl, 'wall');
        addLocalBox(boxes, tw * 0.49, th * 0.4, 0, 0.35, th * 0.8, tl, 'wall');
        meta = { walkIn: true, climbable: false, roofLocalY: 0, doorLocal: { x: 0, z: tl * 0.5 + 1.2 }, interiorLocal: { x: 0, z: 0 }, stairStartLocal: null, w: tw, d: tl };
      } else if (k === 1) {
        // Walk-in & climbable stone courtyard homestead
        meta = buildWalkInStructure(g, boxes, {
          w: 6.4, d: 5.2, h: 3.4, wallMat: warmStone, trimMat: limestone, roofMat: limestone,
          stairMat: warmStone, foundMat: darkStone, rugMat: rugCrimson,
        });
      } else if (k === 2) {
        // Arched stone village well (solid base)
        addFoundation(g, 4.4, 4.4, darkStone, boxes);
        const curb = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.65, 1.2, 12), warmStone);
        curb.position.y = 0.6; curb.castShadow = true;
        g.add(curb);
        addLocalBox(boxes, 0, 0.6, 0, 2.8, 1.3, 2.8, 'wall');
        const water = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.1, 12), new THREE.MeshStandardMaterial({ color: 0x1e7ba6, roughness: 0.2 }));
        water.position.y = 0.85;
        g.add(water);
        for (const sx of [-1.25, 1.25]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.8, 0.24), timber);
          post.position.set(sx, 1.8, 0);
          g.add(post);
        }
        const beam = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.26, 0.3), timber);
        beam.position.y = 3.25;
        g.add(beam);
      } else {
        // Walk-in & climbable patriarchal stone granary house
        meta = buildWalkInStructure(g, boxes, {
          w: 5.8, d: 5.0, h: 3.2, wallMat: limestone, trimMat: warmStone, roofMat: warmStone,
          stairMat: darkStone, foundMat: darkStone, rugMat: rugBlue,
        });
      }
    } else if (archStyle === 'egypt') {
      const k = variant % 4;
      if (k === 0 || k === 3) {
        // Walk-in & climbable flat-roof mud-brick Nile house with exterior stone steps!
        meta = buildWalkInStructure(g, boxes, {
          w: 6.4, d: 5.4, h: 3.5, wallMat: mudBrick, trimMat: plaster, roofMat: plaster,
          stairMat: mudBrick, foundMat: darkStone, rugMat: rugBlue,
        });
        // Gold cornice accent strip
        const trim = new THREE.Mesh(new THREE.BoxGeometry(6.7, 0.18, 5.7), gold);
        trim.position.y = 3.58;
        g.add(trim);
      } else if (k === 1) {
        // Walk-through Egyptian tapered temple pylon gateway
        addFoundation(g, 8.6, 3.6, mudBrick, boxes);
        for (const sx of [-2.4, 2.4]) {
          const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.75, 6.4, 4), mudBrick);
          tower.position.set(sx, 3.2, 0);
          tower.rotation.y = Math.PI * 0.25;
          tower.castShadow = true;
          g.add(tower);
          addLocalBox(boxes, sx, 3.2, 0, 2.4, 6.4, 2.4, 'wall');
          const trim = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.35, 2.1), gold);
          trim.position.set(sx, 6.45, 0);
          g.add(trim);
        }
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.1, 1.8), plaster);
        lintel.position.set(0, 4.1, 0);
        g.add(lintel);
      } else {
        // Domed Egyptian sandstone granary silos (solid)
        addFoundation(g, 6.4, 4.2, mudBrick, boxes);
        for (const sx of [-1.6, 1.6]) {
          const cyl = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.5, 3.4, 12), plaster);
          cyl.position.set(sx, 1.7, 0);
          cyl.castShadow = true;
          g.add(cyl);
          addLocalBox(boxes, sx, 1.7, 0, 2.6, 3.4, 2.6, 'wall');
          const dome = new THREE.Mesh(new THREE.SphereGeometry(1.35, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), mudBrick);
          dome.position.set(sx, 3.4, 0);
          g.add(dome);
        }
      }
    } else if (archStyle === 'wilderness') {
      const k = variant % 3;
      if (k === 0) {
        // Walk-in Israelite tribal ridge tent with tribal banner
        const bannerColors = [0x2455a4, 0xb8382c, 0xc99628, 0x3b7a48, 0x733a8f];
        const sc = 1.12;
        const t1 = buildBedouinRidgeTent(0x7c4e30, sc, 0xe0c892);
        g.add(t1);
        addFoundation(g, 5.2, 6.2, warmStone, boxes);
        const tw = 4.6 * sc, tl = 5.6 * sc, th = 2.85 * sc;
        addLocalBox(boxes, 0, th * 0.4, -tl * 0.48, tw, th * 0.8, 0.35, 'wall');
        addLocalBox(boxes, -tw * 0.49, th * 0.4, 0, 0.35, th * 0.8, tl, 'wall');
        addLocalBox(boxes, tw * 0.49, th * 0.4, 0, 0.35, th * 0.8, tl, 'wall');
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.8, 6), timber);
        pole.position.set(2.8, 2.4, 2.2);
        g.add(pole);
        const flag = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 0.06), new THREE.MeshStandardMaterial({ color: bannerColors[variant % bannerColors.length], roughness: 0.8 }));
        flag.position.set(3.35, 4.35, 2.2);
        g.add(flag);
        meta = { walkIn: true, climbable: false, roofLocalY: 0, doorLocal: { x: 0, z: tl * 0.5 + 1.2 }, interiorLocal: { x: 0, z: 0 }, stairStartLocal: null, w: tw, d: tl };
      } else if (k === 1) {
        // Walk-in & climbable desert stone outpost shelter
        meta = buildWalkInStructure(g, boxes, {
          w: 5.8, d: 5.0, h: 3.1, wallMat: warmStone, trimMat: darkStone, roofMat: warmStone,
          stairMat: darkStone, foundMat: darkStone, rugMat: rugCrimson,
        });
      } else {
        // Walk-in wilderness supply tent
        const sc = 1.05;
        const t2 = buildBedouinRidgeTent(0x9a6d45, sc, 0xf0deb2);
        g.add(t2);
        addFoundation(g, 5.0, 5.8, darkStone, boxes);
        const tw = 4.6 * sc, tl = 5.6 * sc, th = 2.85 * sc;
        addLocalBox(boxes, 0, th * 0.4, -tl * 0.48, tw, th * 0.8, 0.35, 'wall');
        addLocalBox(boxes, -tw * 0.49, th * 0.4, 0, 0.35, th * 0.8, tl, 'wall');
        addLocalBox(boxes, tw * 0.49, th * 0.4, 0, 0.35, th * 0.8, tl, 'wall');
        meta = { walkIn: true, climbable: false, roofLocalY: 0, doorLocal: { x: 0, z: tl * 0.5 + 1.2 }, interiorLocal: { x: 0, z: 0 }, stairStartLocal: null, w: tw, d: tl };
      }
    } else if (archStyle === 'canaan_israel') {
      const k = variant % 4;
      if (k === 0 || k === 3) {
        // Walk-in & climbable cream-limestone Judean courtyard house with exterior stone stairs & flat roof
        meta = buildWalkInStructure(g, boxes, {
          w: 6.4, d: 5.4, h: 3.4, wallMat: limestone, trimMat: warmStone, roofMat: limestone,
          stairMat: warmStone, foundMat: darkStone, rugMat: k === 0 ? rugCrimson : rugBlue,
        });
      } else if (k === 1) {
        // Walk-in & climbable fortified stone watchtower
        meta = buildWalkInStructure(g, boxes, {
          w: 5.4, d: 5.4, h: 4.2, wallMat: darkStone, trimMat: limestone, roofMat: warmStone,
          stairMat: darkStone, foundMat: darkStone, rugMat: rugCrimson,
        });
      } else {
        // Walk-through arched Israelite town gate segment
        addFoundation(g, 8.6, 3.6, darkStone, boxes);
        for (const sx of [-2.8, 2.8]) {
          const pier = new THREE.Mesh(new THREE.BoxGeometry(2.3, 4.6, 2.6), limestone);
          pier.position.set(sx, 2.3, 0);
          pier.castShadow = true;
          g.add(pier);
          addLocalBox(boxes, sx, 2.3, 0, 2.3, 4.6, 2.6, 'wall');
        }
        const top = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.2, 2.7), warmStone);
        top.position.y = 4.6;
        g.add(top);
      }
    } else if (archStyle === 'royal_jerusalem') {
      const k = variant % 4;
      if (k === 0 || k === 3) {
        // Walk-in & climbable white-limestone terraced royal palace with pillared portico
        meta = buildWalkInStructure(g, boxes, {
          w: 7.4, d: 5.8, h: 3.8, wallMat: marble, trimMat: limestone, roofMat: marble,
          stairMat: limestone, foundMat: darkStone, rugMat: rugCrimson,
        });
        // Gold royal cornice + front decorative pillars flanking the open doorway
        const goldBand = new THREE.Mesh(new THREE.BoxGeometry(7.7, 0.2, 6.1), gold);
        goldBand.position.y = 3.88;
        g.add(goldBand);
        for (const px of [-2.2, 2.2]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.6, 10), limestone);
          col.position.set(px, 1.8, 3.35);
          col.castShadow = true;
          g.add(col);
          addLocalBox(boxes, px, 1.8, 3.35, 0.56, 3.6, 0.56, 'wall');
        }
      } else if (k === 1) {
        // Walk-in & climbable crenellated Jerusalem citadel tower
        meta = buildWalkInStructure(g, boxes, {
          w: 6.2, d: 5.4, h: 4.0, wallMat: limestone, trimMat: marble, roofMat: limestone,
          stairMat: warmStone, foundMat: darkStone, rugMat: rugBlue,
        });
      } else {
        // Walk-through multi-arch limestone aqueduct segment
        addFoundation(g, 9.6, 2.6, darkStone, boxes);
        for (const px of [-3.6, 0, 3.6]) {
          const pier = new THREE.Mesh(new THREE.BoxGeometry(1.15, 4.8, 1.6), limestone);
          pier.position.set(px, 2.4, 0);
          pier.castShadow = true;
          g.add(pier);
          addLocalBox(boxes, px, 2.4, 0, 1.15, 4.8, 1.6, 'wall');
        }
        const channel = new THREE.Mesh(new THREE.BoxGeometry(9.4, 1.0, 1.75), warmStone);
        channel.position.y = 5.1;
        g.add(channel);
      }
    } else if (archStyle === 'babylon_mesopotamia') {
      const k = variant % 4;
      if (k === 0 || k === 2) {
        // Walk-in & climbable glazed lapis-blue & mud-brick Babylonian palace quarter
        meta = buildWalkInStructure(g, boxes, {
          w: 6.8, d: 5.6, h: 3.6,
          wallMat: k === 0 ? lapis : mudBrick,
          trimMat: gold,
          roofMat: mudBrick,
          stairMat: mudBrick,
          foundMat: darkStone,
          rugMat: k === 0 ? rugCrimson : rugBlue,
        });
        const goldBand = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.22, 5.9), gold);
        goldBand.position.y = 3.72;
        g.add(goldBand);
      } else if (k === 1) {
        // Climbable stepped Hanging-Garden terraced planter overflowing with greenery
        addFoundation(g, 7.6, 7.6, mudBrick, boxes);
        for (let tier = 0; tier < 3; tier++) {
          const sz = 6.8 - tier * 1.6;
          const th = 0.65;
          const y0 = tier * th;
          const box = new THREE.Mesh(new THREE.BoxGeometry(sz, th, sz), tier === 0 ? mudBrick : lapis);
          box.position.y = y0 + th * 0.5;
          box.castShadow = true; box.receiveShadow = true;
          g.add(box);
          addLocalBox(boxes, 0, y0 + th * 0.5, 0, sz, th, sz, 'stair');
          for (let f = 0; f < 6; f++) {
            const fa = (f / 6) * Math.PI * 2;
            const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), leafGreen);
            bush.position.set(Math.cos(fa) * (sz * 0.48), y0 + th + 0.12, Math.sin(fa) * (sz * 0.48));
            g.add(bush);
          }
        }
      } else {
        // Walk-through Glazed Lapis Babylonian Ishtar Gateway
        addFoundation(g, 8.8, 3.8, mudBrick, boxes);
        for (const sx of [-2.7, 2.7]) {
          const tower = new THREE.Mesh(new THREE.BoxGeometry(2.5, 6.0, 2.8), lapis);
          tower.position.set(sx, 3.0, 0);
          tower.castShadow = true;
          g.add(tower);
          addLocalBox(boxes, sx, 3.0, 0, 2.5, 6.0, 2.8, 'wall');
          const band = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.35, 2.92), gold);
          band.position.set(sx, 4.9, 0);
          g.add(band);
        }
        const arch = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.4, 2.5), lapis);
        arch.position.y = 4.6;
        g.add(arch);
      }
    } else if (archStyle === 'galilee_roman') {
      const k = variant % 4;
      if (k === 0 || k === 3) {
        // Walk-in & climbable 1st-century Galilean limestone & basalt village house
        meta = buildWalkInStructure(g, boxes, {
          w: 6.4, d: 5.4, h: 3.4, wallMat: plaster, trimMat: limestone, roofMat: limestone,
          stairMat: basalt, foundMat: basalt, rugMat: k === 0 ? rugBlue : rugCrimson,
        });
      } else if (k === 1) {
        // Walk-in & climbable pillared Galilean stone synagogue
        meta = buildWalkInStructure(g, boxes, {
          w: 7.4, d: 6.0, h: 3.7, wallMat: limestone, trimMat: marble, roofMat: terracotta,
          stairMat: limestone, foundMat: basalt, rugMat: rugBlue,
        });
        for (const px of [-2.3, 2.3]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.5, 10), marble);
          col.position.set(px, 1.75, 3.45);
          g.add(col);
          addLocalBox(boxes, px, 1.75, 3.45, 0.56, 3.5, 0.56, 'wall');
        }
      } else {
        // Walk-through Roman white-marble colonnade & stone arch
        addFoundation(g, 9.2, 3.0, limestone, boxes);
        for (const px of [-3.4, 3.4]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 4.8, 12), marble);
          col.position.set(px, 2.4, 0);
          col.castShadow = true;
          g.add(col);
          addLocalBox(boxes, px, 2.4, 0, 0.85, 4.8, 0.85, 'wall');
        }
        const entab = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.85, 1.5), marble);
        entab.position.y = 5.1;
        g.add(entab);
      }
    } else {
      // new_jerusalem (Level 40): Walk-in & climbable radiant pearl pavilions & golden colonnades!
      const k = variant % 3;
      if (k === 0 || k === 1) {
        meta = buildWalkInStructure(g, boxes, {
          w: 6.6, d: 5.6, h: 3.6, wallMat: pearl, trimMat: gold, roofMat: crystal,
          stairMat: pearl, foundMat: pearl, rugMat: gold,
        });
      } else {
        addFoundation(g, 8.6, 3.0, pearl, boxes);
        for (const px of [-3.0, 3.0]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 5.4, 10), gold);
          col.position.set(px, 2.7, 0);
          g.add(col);
          addLocalBox(boxes, px, 2.7, 0, 0.85, 5.4, 0.85, 'wall');
        }
        const beam = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.8, 1.4), pearl);
        beam.position.y = 5.7;
        g.add(beam);
      }
    }

    return { group: g, boxes, meta };
  }

  const placed = [];
  const colliders = [];
  const buildingInfos = [];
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
    const c1 = getTerrainHeight(bx - 3.6, bz - 3.6);
    const c2 = getTerrainHeight(bx + 3.6, bz - 3.6);
    const c3 = getTerrainHeight(bx - 3.6, bz + 3.6);
    const c4 = getTerrainHeight(bx + 3.6, bz + 3.6);
    const minY = Math.min(by, c1, c2, c3, c4);
    const maxY = Math.max(by, c1, c2, c3, c4);
    if (maxY - minY > 1.35) continue;

    if (avoid.some(([ax, az, ar]) => Math.hypot(bx - ax, bz - az) < ar)) continue;
    if (placed.some(([px, pz]) => Math.hypot(bx - px, bz - pz) < 16.5)) continue;

    const { group: bldg, boxes, meta } = buildOne(placed.length);
    const baseY = maxY + 0.06;
    // Snap rotation to exact 90-degree increments (0, PI/2, PI, 3*PI/2) facing toward center valley
    // so every wall, open doorway, stair step, and flat roof AABB is 100% mathematically exact!
    const rawYaw = Math.atan2(-bx, -bz);
    const rotIdx = ((Math.round(rawYaw / (Math.PI * 0.5)) % 4) + 4) % 4;
    const rotY = rotIdx * Math.PI * 0.5;

    bldg.position.set(bx, baseY, bz);
    bldg.rotation.y = rotY;
    scene.add(bldg);

    // Register exact world-space AABB colliders
    for (const lb of boxes) {
      colliders.push(toWorldBox(lb, bx, baseY, bz, rotIdx));
    }

    const doorW = meta.doorLocal ? rotPt(meta.doorLocal.x, meta.doorLocal.z, rotIdx) : null;
    const stairW = meta.stairStartLocal ? rotPt(meta.stairStartLocal.x, meta.stairStartLocal.z, rotIdx) : null;
    const intW = meta.interiorLocal ? rotPt(meta.interiorLocal.x, meta.interiorLocal.z, rotIdx) : null;

    buildingInfos.push({
      x: bx,
      y: baseY,
      z: bz,
      rotIdx,
      rotY,
      walkIn: meta.walkIn,
      climbable: meta.climbable,
      roofY: baseY + meta.roofLocalY,
      w: meta.w,
      d: meta.d,
      doorWorldX: doorW ? bx + doorW[0] : null,
      doorWorldZ: doorW ? bz + doorW[1] : null,
      interiorWorldX: intW ? bx + intW[0] : null,
      interiorWorldZ: intW ? bz + intW[1] : null,
      stairStartX: stairW ? bx + stairW[0] : null,
      stairStartZ: stairW ? bz + stairW[1] : null,
    });

    placed.push([bx, bz]);
  }
  return { placed, colliders, buildingInfos };
}
