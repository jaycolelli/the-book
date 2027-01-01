import * as THREE from 'three';
import { buildBackgroundTownsfolk } from './chapter_npcs.js?v=38';

// ============================================================================
// THE BOOK — Chapter III: Noah's Ark & the Great Flood (Genesis 6–9)
// 3D Cypress Valley, Massive Multi-Deck Ark, Pitch Cauldrons, Two-by-Two
// Animal Pairs, Noah & Sons, 3 Ridable Wild Horses & 12 Harvestable Blessings
// ============================================================================

export const WORLD_RADIUS = 72;
export const WATER_LEVEL = -1.65;

const BLESSINGS_KEY = 'thebook_blessings_v1';

export function loadBlessings() {
  try {
    const raw = localStorage.getItem(BLESSINGS_KEY);
    const n = parseInt(raw, 10);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  } catch {
    return 0;
  }
}

export function saveBlessings(n) {
  try {
    localStorage.setItem(BLESSINGS_KEY, String(Math.max(0, Math.floor(n))));
  } catch {}
}

function hash2(x, z) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

// Winding southern valley stream
export function getStreamCenterZ(x) {
  return 36.5 + Math.sin(x * 0.065) * 5.2 + Math.cos(x * 0.032) * 3.0;
}

export function getTerrainHeight(x, z) {
  const r = Math.hypot(x, z);
  // Central Ark hilltop plateau around (0, -4)
  const dArk = Math.hypot((x - 0) * 0.72, (z + 4) * 1.15);
  const arkHill = 2.6 * Math.exp(-(dArk * dArk) / 420);

  // Rolling pre-flood foothills
  let h =
    arkHill +
    Math.sin(x * 0.048) * Math.cos(z * 0.044) * 1.35 +
    Math.sin(x * 0.11 + z * 0.08) * 0.42;

  // Outer rocky ridges
  if (r > 48) {
    const t = Math.min(1, (r - 48) / 28);
    h += t * t * 14.5 + Math.sin(Math.atan2(z, x) * 7) * t * 2.2;
  }

  // Flatten the Ark's hilltop pad cleanly so the hull & ramp sit flush
  if (dArk < 19) {
    const flatT = Math.max(0, Math.min(1, (19 - dArk) / 6));
    h = THREE.MathUtils.lerp(h, 2.35, flatT * 0.85);
  }

  // Gentle valley stream channel in the south
  const sz = getStreamCenterZ(x);
  const dStream = Math.abs(z - sz);
  if (dStream < 9.5 && x > -56 && x < 56) {
    const cut = Math.cos((dStream / 9.5) * Math.PI * 0.5);
    h -= cut * cut * 2.85;
  }

  return h;
}

// ---- Reusable 3D Animal & Figure Builders ----

function createBiblicalFigure(opts = {}) {
  const g = new THREE.Group();
  const robeColor = opts.robeColor ?? 0x6b5239;
  const cloakColor = opts.cloakColor ?? 0x8f6b47;
  const skinColor = opts.skinColor ?? 0xd7a882;
  const beardColor = opts.beardColor ?? 0xd8d2c6;
  const scale = opts.scale ?? 1.0;

  const robeMat = new THREE.MeshStandardMaterial({ color: robeColor, roughness: 0.88 });
  const cloakMat = new THREE.MeshStandardMaterial({ color: cloakColor, roughness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.72 });
  const hairMat = new THREE.MeshStandardMaterial({ color: beardColor, roughness: 0.9 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 1.32, 10), robeMat);
  body.position.y = 0.66;
  body.castShadow = true;
  g.add(body);

  const cloak = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.44, 0.82, 10, 1, false, 0, Math.PI * 1.45), cloakMat);
  cloak.position.y = 0.92;
  cloak.rotation.y = Math.PI * 0.3;
  cloak.castShadow = true;
  g.add(cloak);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), skinMat);
  head.position.y = 1.54;
  head.castShadow = true;
  g.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.215, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.position.y = 1.57;
  g.add(hair);

  if (opts.beard) {
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 8), hairMat);
    beard.position.set(0, 1.37, 0.14);
    beard.rotation.x = Math.PI;
    g.add(beard);
  }

  if (opts.staff) {
    const staffMat = new THREE.MeshStandardMaterial({ color: 0x5c3c22, roughness: 0.82 });
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.038, 1.95, 7), staffMat);
    staff.position.set(0.36, 0.98, 0.12);
    staff.rotation.z = -0.06;
    staff.castShadow = true;
    g.add(staff);
  }

  g.scale.setScalar(scale);
  return g;
}

function createHorse(variant) {
  const g = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: variant.coat, roughness: 0.72 });
  const maneMat = new THREE.MeshStandardMaterial({ color: variant.mane, roughness: 0.88 });
  const sockMat = new THREE.MeshStandardMaterial({ color: variant.sock, roughness: 0.78 });
  const hoofMat = new THREE.MeshStandardMaterial({ color: 0x1e1814, roughness: 0.85 });

  const barrel = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.02, 8, 14), coatMat);
  barrel.rotation.z = Math.PI * 0.5;
  barrel.position.set(0, 1.36, 0);
  barrel.castShadow = true;
  g.add(barrel);

  const neckPivot = new THREE.Group();
  neckPivot.position.set(0.62, 1.52, 0);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 0.84, 10), coatMat);
  neck.position.set(0.18, 0.34, 0);
  neck.rotation.z = -0.52;
  neck.castShadow = true;
  neckPivot.add(neck);

  const mane = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.1), maneMat);
  mane.position.set(0.04, 0.38, 0);
  mane.rotation.z = -0.52;
  neckPivot.add(mane);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.26, 0.24), coatMat);
  head.position.set(0.52, 0.66, 0);
  head.rotation.z = -0.32;
  head.castShadow = true;
  neckPivot.add(head);

  const earGeo = new THREE.ConeGeometry(0.055, 0.16, 5);
  const earL = new THREE.Mesh(earGeo, coatMat);
  earL.position.set(0.32, 0.85, 0.08);
  const earR = earL.clone();
  earR.position.z = -0.08;
  neckPivot.add(earL, earR);
  g.add(neckPivot);

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.86, 7), maneMat);
  tail.position.set(-0.88, 1.15, 0);
  tail.rotation.z = 0.26;
  g.add(tail);

  const legs = [];
  const knees = [];
  const legPos = [
    [0.52, 0.22],
    [0.52, -0.22],
    [-0.52, 0.22],
    [-0.52, -0.22],
  ];
  for (const [lx, lz] of legPos) {
    const hip = new THREE.Group();
    hip.position.set(lx, 1.12, lz);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.58, 8), coatMat);
    upper.position.y = -0.29;
    upper.castShadow = true;
    hip.add(upper);

    const knee = new THREE.Group();
    knee.position.y = -0.58;
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.062, 0.5, 8), sockMat);
    lower.position.y = -0.25;
    lower.castShadow = true;
    knee.add(lower);

    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.1, 8), hoofMat);
    hoof.position.y = -0.52;
    knee.add(hoof);

    hip.add(knee);
    g.add(hip);
    legs.push(hip);
    knees.push(knee);
  }

  g.userData = { legs, knees, neckPivot };
  return g;
}

function createDeer(antlers = true) {
  const g = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: antlers ? 0x9b6b43 : 0xb38258, roughness: 0.78 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xe6d6be, roughness: 0.85 });
  const antlerMat = new THREE.MeshStandardMaterial({ color: 0x5c4632, roughness: 0.85 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.78, 7, 10), coatMat);
  body.rotation.z = Math.PI * 0.5;
  body.position.set(0, 1.04, 0);
  body.castShadow = true;
  g.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), bellyMat);
  belly.scale.set(1.6, 0.7, 0.85);
  belly.position.set(0, 0.9, 0);
  g.add(belly);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.62, 8), coatMat);
  neck.position.set(0.5, 1.38, 0);
  neck.rotation.z = -0.35;
  neck.castShadow = true;
  g.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.18), coatMat);
  head.position.set(0.7, 1.66, 0);
  head.rotation.z = -0.15;
  g.add(head);

  if (antlers) {
    for (const side of [-1, 1]) {
      const a1 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.42, 5), antlerMat);
      a1.position.set(0.62, 1.9, side * 0.1);
      a1.rotation.x = side * 0.32;
      a1.rotation.z = 0.25;
      g.add(a1);
      const a2 = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.24, 5), antlerMat);
      a2.position.set(0.68, 2.02, side * 0.16);
      a2.rotation.z = -0.45;
      g.add(a2);
    }
  }

  const legs = [];
  for (const [lx, lz] of [[0.34, 0.14], [0.34, -0.14], [-0.36, 0.14], [-0.36, -0.14]]) {
    const hip = new THREE.Group(); // v28: top-pivoted
    hip.position.set(lx, 0.92, lz);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.036, 0.92, 6), coatMat);
    leg.position.y = -0.46;
    leg.castShadow = true;
    hip.add(leg);
    g.add(hip);
    legs.push(hip);
  }
  g.userData = { legs };
  return g;
}

function createSheep(darkWool = false) {
  const g = new THREE.Group();
  const woolMat = new THREE.MeshStandardMaterial({ color: darkWool ? 0xd9cfc0 : 0xf4efe4, roughness: 0.95 });
  const faceMat = new THREE.MeshStandardMaterial({ color: 0x3b332c, roughness: 0.85 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), woolMat);
  body.scale.set(1.32, 0.92, 0.95);
  body.position.set(0, 0.64, 0);
  body.castShadow = true;
  g.add(body);

  const headPivot = new THREE.Group();
  headPivot.position.set(0.48, 0.72, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), faceMat);
  head.scale.set(1.25, 0.95, 0.9);
  head.position.set(0.1, -0.02, 0);
  headPivot.add(head);
  g.add(headPivot);

  const legs = [];
  for (const [lx, lz] of [[0.24, 0.16], [0.24, -0.16], [-0.26, 0.16], [-0.26, -0.16]]) {
    const hip = new THREE.Group(); // v28: top-pivoted
    hip.position.set(lx, 0.44, lz);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.44, 6), faceMat);
    leg.position.y = -0.22;
    hip.add(leg);
    g.add(hip);
    legs.push(hip);
  }
  g.userData = { headPivot, legs };
  return g;
}

function createDove() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff3d4,
    emissiveIntensity: 0.22,
    roughness: 0.45,
  });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), mat);
  body.scale.set(1.6, 0.85, 0.9);
  g.add(body);

  const wingGeo = new THREE.BoxGeometry(0.18, 0.03, 0.48);
  const wingL = new THREE.Group();
  const wL = new THREE.Mesh(wingGeo, mat);
  wL.position.z = 0.24;
  wingL.add(wL);
  const wingR = new THREE.Group();
  const wR = new THREE.Mesh(wingGeo, mat);
  wR.position.z = -0.24;
  wingR.add(wR);
  g.add(wingL, wingR);
  g.userData = { wingL, wingR };
  return g;
}

function createCypressTree(scale = 1.0) {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4f3522, roughness: 0.92 });
  const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x20422b, roughness: 0.86 });
  const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x2c5636, roughness: 0.84 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 2.8, 7), trunkMat);
  trunk.position.y = 1.4;
  trunk.castShadow = true;
  g.add(trunk);

  // Tall flame-shaped Mediterranean cypress spire
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.45, 5.4, 8), leafMat1);
  c1.position.y = 4.6;
  c1.castShadow = true;
  g.add(c1);

  const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.15, 5.2, 8), leafMat2);
  c2.position.y = 7.2;
  c2.castShadow = true;
  g.add(c2);

  const c3 = new THREE.Mesh(new THREE.ConeGeometry(0.7, 3.6, 8), leafMat1);
  c3.position.y = 9.7;
  c3.castShadow = true;
  g.add(c3);

  g.scale.setScalar(scale);
  return g;
}

// ---- Massive Multi-Deck Cypress Ark Builder (Genesis 6:14-16) ----

function buildGreatArk() {
  const ark = new THREE.Group();
  const timberMat = new THREE.MeshStandardMaterial({ color: 0x6b4326, roughness: 0.86, metalness: 0.04 });
  const darkTimberMat = new THREE.MeshStandardMaterial({ color: 0x4a2c17, roughness: 0.9, metalness: 0.04 });
  const pitchMat = new THREE.MeshStandardMaterial({ color: 0x2a1c14, roughness: 0.72, metalness: 0.12 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x59361e, roughness: 0.88 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xffdf96,
    emissive: 0xffb84d,
    emissiveIntensity: 0.95,
    roughness: 0.35,
  });

  // Lower pitch-coated keel & hull base (300x50x30 cubit proportion scaled grandly: 30 x 8.4 x 9.2)
  const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(26, 2.6, 7.6), pitchMat);
  lowerHull.position.y = 1.3;
  lowerHull.castShadow = true;
  lowerHull.receiveShadow = true;
  ark.add(lowerHull);

  // Curved bow & stern prows
  const prowGeo = new THREE.CylinderGeometry(3.8, 2.7, 2.6, 12);
  const bow = new THREE.Mesh(prowGeo, pitchMat);
  bow.scale.set(0.95, 1, 1.0);
  bow.position.set(13.0, 1.3, 0);
  bow.castShadow = true;
  ark.add(bow);

  const stern = new THREE.Mesh(prowGeo, pitchMat);
  stern.scale.set(0.95, 1, 1.0);
  stern.position.set(-13.0, 1.3, 0);
  stern.castShadow = true;
  ark.add(stern);

  // Middle & Upper Cypress Timber Decks
  const midHull = new THREE.Mesh(new THREE.BoxGeometry(28.5, 4.6, 8.4), timberMat);
  midHull.position.y = 4.9;
  midHull.castShadow = true;
  midHull.receiveShadow = true;
  ark.add(midHull);

  const bowUpper = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 3.85, 4.6, 12), timberMat);
  bowUpper.position.set(14.2, 4.9, 0);
  bowUpper.castShadow = true;
  ark.add(bowUpper);

  const sternUpper = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 3.85, 4.6, 12), timberMat);
  sternUpper.position.set(-14.2, 4.9, 0);
  sternUpper.castShadow = true;
  ark.add(sternUpper);

  // Horizontal deck bands (lower, middle, upper decks — Genesis 6:16)
  for (const dy of [2.65, 4.9, 7.15]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(29.2, 0.28, 8.7), darkTimberMat);
    band.position.y = dy;
    ark.add(band);
  }

  // Vertical exterior timber ribs along both sides
  for (let rx = -12; rx <= 12; rx += 3) {
    for (const side of [-1, 1]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.38, 6.9, 0.26), darkTimberMat);
      rib.position.set(rx, 3.8, side * 4.25);
      rib.castShadow = true;
      ark.add(rib);
    }
  }

  // Upper 1-cubit open skylight window strip glowing warmly from inside (Genesis 6:16)
  const skylightGlow = new THREE.Mesh(new THREE.BoxGeometry(25.5, 0.65, 8.05), glowMat);
  skylightGlow.position.y = 7.62;
  ark.add(skylightGlow);

  // Slanted pitched roof overhanging the skylight
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(31.5, 0.42, 5.4), roofMat);
  roofL.position.set(0, 8.65, 2.35);
  roofL.rotation.x = 0.26;
  roofL.castShadow = true;
  ark.add(roofL);

  const roofR = new THREE.Mesh(new THREE.BoxGeometry(31.5, 0.42, 5.4), roofMat);
  roofR.position.set(0, 8.65, -2.35);
  roofR.rotation.x = -0.26;
  roofR.castShadow = true;
  ark.add(roofR);

  const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(32.0, 0.52, 0.62), darkTimberMat);
  ridgeBeam.position.y = 9.35;
  ark.add(ridgeBeam);

  // Great Side Door facing south (+Z) with warm interior invitation glow (Genesis 6:16, 7:16)
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(4.4, 4.8, 0.55), darkTimberMat);
  doorFrame.position.set(0, 3.0, 4.25);
  ark.add(doorFrame);

  const doorInner = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 4.1), glowMat);
  doorInner.position.set(0, 2.95, 4.54);
  ark.add(doorInner);

  // Wide Timber Loading Ramp descending from the Great Side Door
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.36, 9.8), timberMat);
  ramp.position.set(0, 1.05, 8.95);
  ramp.rotation.x = 0.22;
  ramp.castShadow = true;
  ramp.receiveShadow = true;
  ark.add(ramp);

  // Ramp side rails & posts
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 9.8), darkTimberMat);
    rail.position.set(side * 2.18, 1.92, 8.95);
    rail.rotation.x = 0.22;
    ark.add(rail);
    for (let pz = 5.2; pz <= 13.0; pz += 2.6) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.25, 6), darkTimberMat);
      post.position.set(side * 2.18, 2.1 - (pz - 5.0) * 0.21, pz);
      ark.add(post);
    }
  }

  // Wooden scaffolding alongside the northern & eastern flanks
  for (const [sx, sz] of [[-8, -5.6], [8, -5.6], [15.5, 3.2]]) {
    const scaf = new THREE.Group();
    for (const px of [-1.4, 1.4]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 6.2, 6), darkTimberMat);
      pole.position.set(px, 3.1, 0);
      scaf.add(pole);
    }
    for (const py of [2.4, 4.8]) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.18, 1.05), timberMat);
      plank.position.set(0, py, 0);
      scaf.add(plank);
    }
    scaf.position.set(sx, 0, sz);
    ark.add(scaf);
  }

  return ark;
}

export function buildLevel3World(scene, player, audio) {
  // ---- 1. Dramatic Amber-and-Slate Pre-Flood Sky & Lighting ----
  scene.background = new THREE.Color(0x526478);
  scene.fog = new THREE.FogExp2(0x7c848c, 0.0068);

  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 16;
  skyCanvas.height = 256;
  const sctx = skyCanvas.getContext('2d');
  const grad = sctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#1e2c3f');
  grad.addColorStop(0.32, '#3d5168');
  grad.addColorStop(0.62, '#8b8479');
  grad.addColorStop(0.84, '#d9a466');
  grad.addColorStop(1.0, '#e8bc7e');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 16, 256);
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(260, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
  );
  scene.add(skyDome);

  const hemiLight = new THREE.HemisphereLight(0xd9c7a8, 0x3b4832, 0.92);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffd292, 1.85);
  sunLight.position.set(-55, 48, 36);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 210;
  sunLight.shadow.camera.left = -78;
  sunLight.shadow.camera.right = 78;
  sunLight.shadow.camera.top = 78;
  sunLight.shadow.camera.bottom = -78;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // Subtle glowing amber sun disc breaking through the clouds
  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(6.5, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xffe4b3, fog: false })
  );
  sunDisc.position.set(-120, 72, 74);
  scene.add(sunDisc);

  // Drifting pre-flood storm & amber clouds
  const cloudGroup = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0x627080,
    emissive: 0x3a322c,
    emissiveIntensity: 0.25,
    roughness: 0.95,
    transparent: true,
    opacity: 0.84,
  });
  const clouds = [];
  for (let i = 0; i < 16; i++) {
    const cg = new THREE.Group();
    for (let j = 0; j < 4; j++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(4.5 + j * 1.1, 8, 6), cloudMat);
      puff.scale.set(1.9, 0.52, 1.15);
      puff.position.set((j - 1.5) * 4.5, (j % 2) * 0.9, (j % 3 - 1) * 1.8);
      cg.add(puff);
    }
    cg.position.set(-90 + i * 13, 34 + (i % 4) * 5.5, -55 + (i % 5) * 28);
    cloudGroup.add(cg);
    clouds.push(cg);
  }
  scene.add(cloudGroup);

  // ---- 2. Valley Terrain ----
  const tGeo = new THREE.PlaneGeometry(340, 340, 200, 200); // v25: extended so the wider walkable area (radius 132) stays on solid terrain
  tGeo.rotateX(-Math.PI * 0.5);
  const pos = tGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cGrass = new THREE.Color(0x526b3c);
  const cHill = new THREE.Color(0x7c734c);
  const cRock = new THREE.Color(0x6b645c);
  const cPath = new THREE.Color(0x9a835d);
  const cBank = new THREE.Color(0x7d6b4c);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);
    const vy = getTerrainHeight(vx, vz);
    pos.setY(i, vy);

    const dArk = Math.hypot(vx, vz + 4);
    const dStream = Math.abs(vz - getStreamCenterZ(vx));
    if (vy < WATER_LEVEL + 0.55) {
      tmp.copy(cBank);
    } else if (vy > 6.5) {
      tmp.copy(cRock);
    } else if (dArk < 20) {
      tmp.copy(cPath).lerp(cHill, 0.35);
    } else if (dStream < 12) {
      tmp.copy(cGrass).lerp(cBank, 0.3);
    } else {
      const n = hash2(Math.floor(vx * 0.4), Math.floor(vz * 0.4));
      tmp.copy(cGrass).lerp(cHill, n * 0.45);
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  tGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  tGeo.computeVertexNormals();

  const terrain = new THREE.Mesh(
    tGeo,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, metalness: 0.02 })
  );
  terrain.receiveShadow = true;
  scene.add(terrain);

  // ---- 3. Winding Southern Valley Stream ----
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x3b6f85,
    emissive: 0x163240,
    emissiveIntensity: 0.25,
    roughness: 0.22,
    metalness: 0.28,
    transparent: true,
    opacity: 0.88,
  });
  const waterPlane = new THREE.Mesh(new THREE.PlaneGeometry(148, 36), waterMat);
  waterPlane.rotation.x = -Math.PI * 0.5;
  waterPlane.position.set(0, WATER_LEVEL, 36.5);
  waterPlane.receiveShadow = true;
  scene.add(waterPlane);

  // ---- 4. The Massive Cypress Ark on Central Hilltop (0, -4) ----
  const arkGroup = buildGreatArk();
  const arkBaseY = getTerrainHeight(0, -4);
  arkGroup.position.set(0, arkBaseY - 0.12, -4);
  const colliders = [];
  const arkY0 = arkBaseY - 0.12;
  // Solid Noah's Ark hull collider (blocks clipping through hull while keeping ramp open!)
  colliders.push({ minX: -17.8, maxX: 17.8, minZ: -8.35, maxZ: 0.35, bottomY: arkY0, topY: arkY0 + 9.2 });
  // Walkable stepped loading ramp descending from Ark doorway (z=0.35 -> z=9.85, y=2.15 -> y=0.05)
  const rampSteps = 10;
  for (let rs = 0; rs < rampSteps; rs++) {
    const f0 = rs / rampSteps;
    const f1 = (rs + 1) / rampSteps;
    const zNear = 0.35 + f0 * 9.5;
    const zFar = 0.35 + f1 * 9.5;
    const stepTop = arkY0 + 2.15 * (1 - (f0 + f1) * 0.5) + 0.18;
    colliders.push({ minX: -2.35, maxX: 2.35, minZ: zNear, maxZ: zFar, bottomY: arkY0 - 0.5, topY: stepTop });
  }
  scene.add(arkGroup);

  // ---- 5. Pitch / Resin Cauldrons with Rising Warm Smoke ----
  const smokePuffs = [];
  const cauldronMat = new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.65, metalness: 0.45 });
  const pitchGlowMat = new THREE.MeshStandardMaterial({ color: 0x3a2010, emissive: 0xff6e24, emissiveIntensity: 0.8 });
  const smokeMat = new THREE.MeshBasicMaterial({ color: 0xd8cec0, transparent: true, opacity: 0.32 });

  for (const [cx, cz] of [[-12, 5], [-31, -10], [11, 5]]) {
    const cy = getTerrainHeight(cx, cz);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.58, 0.9, 10), cauldronMat);
    pot.position.set(cx, cy + 0.45, cz);
    pot.castShadow = true;
    scene.add(pot);

    const molten = new THREE.Mesh(new THREE.CircleGeometry(0.66, 10), pitchGlowMat);
    molten.rotation.x = -Math.PI * 0.5;
    molten.position.set(cx, cy + 0.92, cz);
    scene.add(molten);

    for (let s = 0; s < 4; s++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.32 + s * 0.08, 7, 6), smokeMat);
      puff.position.set(cx, cy + 1.1 + s * 0.7, cz);
      puff.userData = { baseX: cx, baseY: cy + 1.1, baseZ: cz, phase: s * 1.5 + cx };
      scene.add(puff);
      smokePuffs.push(puff);
    }
  }

  // ---- 6. Cypress Groves & Timber Yard (-34, -12) ----
  const logMat = new THREE.MeshStandardMaterial({ color: 0x73492a, roughness: 0.88 });
  const cutMat = new THREE.MeshStandardMaterial({ color: 0xc99f6b, roughness: 0.85 });
  for (let i = 0; i < 6; i++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 5.2, 8), logMat);
    log.rotation.z = Math.PI * 0.5;
    log.rotation.y = 0.28;
    const lx = -34 + (i % 3) * 0.65;
    const lz = -12 + Math.floor(i / 3) * 1.4;
    log.position.set(lx, getTerrainHeight(lx, lz) + 0.32 + (i % 2) * 0.36, lz);
    log.castShadow = true;
    scene.add(log);
  }

  // Dense Cypress Groves framing the valley & timber yard
  const cypressCoords = [
    [-40, -16], [-38, -8], [-44, -4], [-35, -22], [-42, -26], [-28, -28],
    [-48, 8], [-46, 20], [-40, 28], [-32, 34],
    [38, -24], [44, -14], [46, -2], [44, 14], [40, 26], [32, -32],
    [16, -38], [-4, -38], [-22, -36], [48, -26], [-50, -18], [50, 4],
  ];
  for (let i = 0; i < cypressCoords.length; i++) {
    const [tx, tz] = cypressCoords[i];
    const scale = 0.9 + (hash2(tx, tz) * 0.55);
    const tree = createCypressTree(scale);
    tree.position.set(tx, getTerrainHeight(tx, tz) - 0.1, tz);
    scene.add(tree);
  }

  // ---- 7. Noah's Blueprint Workshop (-14, -22) ----
  const wsY = getTerrainHeight(-14, -22);
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.2, 1.8), logMat);
  tableTop.position.set(-14, wsY + 1.05, -22);
  tableTop.castShadow = true;
  scene.add(tableTop);
  const scroll = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.04, 1.2), cutMat);
  scroll.position.set(-14, wsY + 1.18, -22);
  scene.add(scroll);
  for (const [px, pz] of [[-1.3, -0.7], [1.3, -0.7], [-1.3, 0.7], [1.3, 0.7]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.05, 6), logMat);
    leg.position.set(-14 + px, wsY + 0.52, -22 + pz);
    scene.add(leg);
  }

  // ---- 8. Covenant Golden Sunbeam Overlook (18, -22) ----
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffe4a0,
    transparent: true,
    opacity: 0.18,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const covenantBeam = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 5.2, 34, 16, 1, true), beamMat);
  covenantBeam.position.set(18, getTerrainHeight(18, -22) + 16, -22);
  scene.add(covenantBeam);

  // ---- 9. Noah & Family (Shem, Ham, Japheth) ----
  const noah = createBiblicalFigure({
    robeColor: 0x5c4632,
    cloakColor: 0x9c7b52,
    beardColor: 0xe6e0d4,
    beard: true,
    staff: true,
    scale: 1.08,
  });
  noah.position.set(-24, getTerrainHeight(-24, 14), 14);
  noah.rotation.y = 0.85;
  scene.add(noah);

  const sonsSpecs = [
    { x: 16.5, z: -20.5, robe: 0x45586b, cloak: 0x7a654b, beard: 0x3a2a1e },
    { x: 19.2, z: -21.0, robe: 0x6b4738, cloak: 0x967452, beard: 0x2c1e16 },
    { x: 15.2, z: 22.0, robe: 0x4d6044, cloak: 0x857054, beard: 0x473424 },
  ];
  for (const s of sonsSpecs) {
    const fig = createBiblicalFigure({
      robeColor: s.robe,
      cloakColor: s.cloak,
      beardColor: s.beard,
      beard: true,
      staff: false,
      scale: 0.98,
    });
    fig.position.set(s.x, getTerrainHeight(s.x, s.z), s.z);
    fig.rotation.y = -0.6;
    scene.add(fig);
  }

  // Family Staging Camp crates & hay bales (14, 22)
  const crateMat = new THREE.MeshStandardMaterial({ color: 0x8c6239, roughness: 0.88 });
  const hayMat = new THREE.MeshStandardMaterial({ color: 0xd9b35b, roughness: 0.95 });
  for (const [bx, bz, isHay] of [[12.4, 23.2, false], [13.6, 23.6, false], [15.4, 23.5, true], [16.5, 22.8, true]]) {
    const mesh = new THREE.Mesh(
      isHay ? new THREE.CylinderGeometry(0.55, 0.55, 0.8, 10) : new THREE.BoxGeometry(0.95, 0.85, 0.95),
      isHay ? hayMat : crateMat
    );
    mesh.position.set(bx, getTerrainHeight(bx, bz) + 0.45, bz);
    mesh.castShadow = true;
    scene.add(mesh);
  }

  // ---- 10. Two-by-Two Animal Gathering (Deer Pair, Sheep Pair, Horse Pair, Circling Doves) ----
  const gatheredAnimals = [];

  // Pair of Deer walking along the eastern meadow path toward the Ark
  for (let i = 0; i < 2; i++) {
    const d = createDeer(i === 0);
    const sx = 28 + i * 2.1;
    const sz = 5 + i * 1.4;
    d.position.set(sx, getTerrainHeight(sx, sz), sz);
    d.userData.homeX = sx;
    d.userData.homeZ = sz;
    d.userData.phase = i * 0.4;
    d.userData.radiusX = 5.5;
    d.userData.radiusZ = 3.2;
    scene.add(d);
    gatheredAnimals.push({ mesh: d, kind: 'deer' });
  }

  // Pair of Sheep grazing & strolling near the Two-by-Two meadow
  for (let i = 0; i < 2; i++) {
    const sh = createSheep(i === 1);
    const sx = 23 + i * 1.8;
    const sz = 10.5 + i * 1.1;
    sh.position.set(sx, getTerrainHeight(sx, sz), sz);
    sh.userData.homeX = sx;
    sh.userData.homeZ = sz;
    sh.userData.phase = i * 1.1;
    scene.add(sh);
    gatheredAnimals.push({ mesh: sh, kind: 'sheep' });
  }

  // Additional pair of Sheep near the Ark ramp approach
  for (let i = 0; i < 2; i++) {
    const sh = createSheep(i === 0);
    const sx = 7.5 + i * 1.6;
    const sz = 14.5 + i * 0.9;
    sh.position.set(sx, getTerrainHeight(sx, sz), sz);
    sh.userData.homeX = sx;
    sh.userData.homeZ = sz;
    sh.userData.phase = 2.4 + i * 0.8;
    scene.add(sh);
    gatheredAnimals.push({ mesh: sh, kind: 'sheep' });
  }

  // Pair of Circling White Doves soaring peacefully above the Ark & meadow
  const doves = [];
  for (let i = 0; i < 4; i++) {
    const dv = createDove();
    dv.userData.orbitR = 14 + (i % 2) * 8;
    dv.userData.orbitY = 12.5 + (i % 3) * 2.2;
    dv.userData.phase = i * Math.PI * 0.5;
    scene.add(dv);
    doves.push(dv);
  }

  // ---- 11. 3 Ridable Wild Horses ----
  const horseVariants = [
    { name: 'Chestnut Horse', coat: 0x8d4925, mane: 0x2a1810, sock: 0xe6dac5 },
    { name: 'Ivory Horse', coat: 0xe8dfd0, mane: 0xc8b89b, sock: 0xf4efe4 },
    { name: 'Dapple Bay Horse', coat: 0x6b442a, mane: 0x1e1510, sock: 0x3b2a1e },
  ];
  const horseSpecs = [
    { x: -16, z: 30, variant: horseVariants[0] },
    { x: 22, z: 26, variant: horseVariants[1] },
    { x: 34, z: -10, variant: horseVariants[2] },
  ];
  const mounts = [];
  for (let i = 0; i < horseSpecs.length; i++) {
    const spec = horseSpecs[i];
    const h = createHorse(spec.variant);
    h.position.set(spec.x, getTerrainHeight(spec.x, spec.z), spec.z);
    h.rotation.y = i * 1.9 + 0.4;
    const u = h.userData;
    u.homeX = spec.x;
    u.homeZ = spec.z;
    u.phase = i * 2.1 + 0.5;
    u.kind = 'horse';
    u.label = 'Horse';
    u.seatY = 1.86;
    u.ridden = false;
    u.jumpY = 0;
    u.gaitPhase = 0;
    u.gaitAmount = 0;
    u.speedNorm = 0;
    u.airborne = false;
    scene.add(h);
    mounts.push(h);
  }

  // Every two-by-two ground animal (deer & sheep pairs) is ridable too
  for (const item of gatheredAnimals) {
    const u = item.mesh.userData;
    u.kind = item.kind;
    u.label = item.kind === 'deer' ? 'Deer' : 'Sheep';
    u.seatY = item.kind === 'deer' ? 1.34 : 1.02;
    u.ridden = false;
    u.jumpY = 0;
    u.gaitPhase = 0;
    u.gaitAmount = 0;
    u.speedNorm = 0;
    u.airborne = false;
    if (!u.legs) u.legs = [];
    mounts.push(item.mesh);
  }

  function releaseMount(m) {
    if (!m) return;
    const u = m.userData;
    u.ridden = false;
    u.jumpY = 0;
    if (u.kind !== 'horse') { u.homeX = m.position.x; u.homeZ = m.position.z; }
  }

  function animateMountGait(m, dt, elapsed, moving, galloping, airborne) {
    const u = m.userData;
    const target = airborne ? 1 : (moving ? 1 : 0);
    u.gaitAmount = THREE.MathUtils.lerp(u.gaitAmount, target, dt * 7);
    const freq = airborne ? 3.0 : (galloping ? 11.5 : 7.6);
    u.gaitPhase += dt * freq;
    const amp = (galloping ? 0.78 : 0.52) * u.gaitAmount;
    const ph = u.gaitPhase;
    const offsets = [0, Math.PI, Math.PI * 0.5, Math.PI * 1.5];
    for (let i = 0; i < u.legs.length; i++) {
      const s = Math.sin(ph + offsets[i]);
      u.legs[i].rotation.z = airborne ? (i < 2 ? 0.55 : -0.45) : s * amp;
      if (u.knees && u.knees[i]) {
        u.knees[i].rotation.z = airborne ? -0.65 : Math.max(0, -s) * amp * 0.85;
      }
    }
    if (u.neckPivot) {
      u.neckPivot.rotation.z = THREE.MathUtils.lerp(u.neckPivot.rotation.z, moving ? -0.06 + Math.sin(ph) * 0.08 : 0, dt * 6);
    }
    const bounce = airborne ? 0 : Math.abs(Math.sin(ph)) * (galloping ? 0.09 : 0.045) * u.gaitAmount;
    m.position.y = getTerrainHeight(m.position.x, m.position.z) + u.jumpY + bounce;
  }

  // ---- 12. 12 Harvestable Blessings (Cypress Figs, Valley Olives, Honey Dates) ----
  let blessings = loadBlessings();
  let vitalityTimer = 0;
  let toastTimer = null;

  const countEl = document.getElementById('blessings-count');
  const badgeEl = document.getElementById('blessings-badge');
  const vitalityEl = document.getElementById('vitality-pill');
  const toastEl = document.getElementById('blessing-toast');

  function renderBlessings() {
    if (countEl) countEl.textContent = String(blessings);
  }
  renderBlessings();

  window.addEventListener('thebook:blessings-changed', () => {
    blessings = loadBlessings();
    renderBlessings();
  });

  function showToast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.add('hidden');
      toastTimer = null;
    }, 2800);
  }

  const HARVEST_TYPES = [
    { name: 'Cypress Figs', color: 0x733a8a, glow: 0xb46ee0 },
    { name: 'Valley Olives', color: 0x6f8c38, glow: 0xaad45b },
    { name: 'Honey Dates', color: 0xd98a2b, glow: 0xffc66e },
  ];

  const harvestCoords = [
    [-28, 22], [-30, 4], [-26, -18], [-6, -26],
    [8, -26], [26, -16], [34, -2], [32, 16],
    [20, 18], [4, 24], [-18, 26], [-6, 18],
  ];

  const harvests = [];
  for (let i = 0; i < harvestCoords.length; i++) {
    const [hx, hz] = harvestCoords[i];
    const type = HARVEST_TYPES[i % HARVEST_TYPES.length];
    const hy = getTerrainHeight(hx, hz) + 1.05;
    const grp = new THREE.Group();
    grp.position.set(hx, hy, hz);

    const orb = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.32, 0),
      new THREE.MeshStandardMaterial({
        color: type.color,
        emissive: type.glow,
        emissiveIntensity: 0.48,
        roughness: 0.35,
      })
    );
    orb.castShadow = true;
    grp.add(orb);

    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.56, 16),
      new THREE.MeshBasicMaterial({ color: type.glow, side: THREE.DoubleSide, transparent: true, opacity: 0.42 })
    );
    halo.rotation.x = -Math.PI * 0.5;
    halo.position.y = -0.68;
    grp.add(halo);

    scene.add(grp);
    harvests.push({ group: grp, orb, type, x: hx, z: hz, baseY: hy, phase: i * 0.9, regrowAt: 0 });
  }

  let nearestHarvest = null;
  function findNearestHarvest() {
    if (!player || !player.root) return null;
    const px = player.root.position.x;
    const pz = player.root.position.z;
    let best = null;
    let bestD = 2.8; // auto-collect radius (walk or ride near)
    for (const h of harvests) {
      if (!h.group.visible) continue;
      const d = Math.hypot(h.x - px, h.z - pz);
      if (d < bestD) {
        bestD = d;
        best = h;
      }
    }
    return best;
  }

  function tryPick() {
    const h = findNearestHarvest();
    if (!h) return false;
    h.group.visible = false;
    h.regrowAt = performance.now() / 1000 + 25;

    blessings = loadBlessings() + 1;
    saveBlessings(blessings);
    renderBlessings();
    window.dispatchEvent(new CustomEvent('thebook:blessings-changed', { detail: { blessings } }));

    if (badgeEl) {
      badgeEl.classList.remove('pulse');
      void badgeEl.offsetWidth;
      badgeEl.classList.add('pulse');
    }

    vitalityTimer = 8.0;
    if (player.setVitalityBoost) player.setVitalityBoost(true);
    if (vitalityEl) vitalityEl.classList.remove('hidden');

    if (audio && audio.playChime) audio.playChime();
    showToast(`+1 Blessing ✨ ${h.type.name} — Vitality Boost!`);
    return true;
  }

  // ---- 13. World Update Loop ----
  const townsfolkSystem = buildBackgroundTownsfolk(
    scene,
    { id: 3, townsfolkCount: 6, townsfolkMinRadius: 22, spawn: { x: 0, z: 24 }, points: [{ x: 0, z: 12 }, { x: -34, z: -12 }, { x: -14, z: -22 }, { x: 18, z: -22 }] },
    getTerrainHeight,
    WATER_LEVEL,
    [],
    colliders
  );

  function update(dt, elapsed, harvestActive = false) {
    townsfolkSystem.update(dt, elapsed);
    for (const cg of clouds) {
      cg.position.x += dt * 0.45;
      if (cg.position.x > 110) cg.position.x = -110;
    }

    for (const puff of smokePuffs) {
      const u = puff.userData;
      const cycle = ((elapsed * 0.55 + u.phase) % 3.2) / 3.2;
      puff.position.set(
        u.baseX + Math.sin(elapsed * 0.9 + u.phase) * 0.25,
        u.baseY + cycle * 2.8,
        u.baseZ + Math.cos(elapsed * 0.7 + u.phase) * 0.22
      );
      const s = 0.65 + cycle * 1.15;
      puff.scale.setScalar(s);
    }

    covenantBeam.rotation.y = elapsed * 0.16;
    beamMat.opacity = 0.15 + Math.sin(elapsed * 1.4) * 0.04;

    // Two-by-Two animals
    for (const item of gatheredAnimals) {
      const m = item.mesh;
      const u = m.userData;
      if (u.ridden) continue;
      if (item.kind === 'deer') {
        const a = elapsed * 0.16 + u.phase;
        const nx = u.homeX + Math.cos(a) * u.radiusX;
        const nz = u.homeZ + Math.sin(a * 0.85) * u.radiusZ;
        const dx = nx - m.position.x;
        const dz = nz - m.position.z;
        m.position.set(nx, getTerrainHeight(nx, nz), nz);
        m.rotation.y = Math.atan2(-dz, dx);
        for (let i = 0; i < u.legs.length; i++) {
          u.legs[i].rotation.z = Math.sin(elapsed * 4.2 + i * Math.PI * 0.5 + u.phase) * 0.28;
        }
      } else if (item.kind === 'sheep') {
        const a = elapsed * 0.14 + u.phase;
        const nx = u.homeX + Math.cos(a) * 1.8;
        const nz = u.homeZ + Math.sin(a * 0.8) * 1.5;
        const dx = nx - m.position.x;
        const dz = nz - m.position.z;
        m.position.set(nx, getTerrainHeight(nx, nz), nz);
        m.rotation.y = Math.atan2(-dz, dx);
        u.headPivot.rotation.z = -0.32 + Math.sin(elapsed * 1.5 + u.phase) * 0.24;
      }
    }

    for (const dv of doves) {
      const u = dv.userData;
      const a = elapsed * 0.34 + u.phase;
      const nx = Math.cos(a) * u.orbitR;
      const nz = -4 + Math.sin(a) * (u.orbitR * 0.72);
      const ny = u.orbitY + Math.sin(elapsed * 1.2 + u.phase) * 0.9;
      const dx = nx - dv.position.x;
      const dz = nz - dv.position.z;
      dv.position.set(nx, ny, nz);
      dv.rotation.y = Math.atan2(-dz, dx);
      const flap = Math.sin(elapsed * 11 + u.phase) * 0.55;
      u.wingL.rotation.x = flap;
      u.wingR.rotation.x = -flap;
    }

    // Wild horses
    for (const m of mounts) {
      const u = m.userData;
      if (u.ridden || u.isSummoned || u.kind !== 'horse') continue; // sheep/deer wander in their own loops
      const a = elapsed * 0.14 + u.phase;
      const nx = u.homeX + Math.cos(a) * 5.0;
      const nz = u.homeZ + Math.sin(a * 0.75) * 4.2;
      const dx = nx - m.position.x;
      const dz = nz - m.position.z;
      m.position.set(nx, getTerrainHeight(nx, nz), nz);
      m.rotation.y = Math.atan2(-dz, dx);
      animateMountGait(m, dt, elapsed, true, false, false);
    }

    // Harvestable Blessings
    const now = performance.now() / 1000;
    for (const h of harvests) {
      if (h.regrowAt > 0 && now >= h.regrowAt) {
        h.regrowAt = 0;
        h.group.visible = true;
      }
      if (h.group.visible) {
        h.group.position.y = h.baseY + Math.sin(elapsed * 2.2 + h.phase) * 0.16;
        h.orb.rotation.y = elapsed * 1.1 + h.phase;
      }
    }
    nearestHarvest = findNearestHarvest();
    // Auto-collect: walking or riding within ~2.8m harvests the Blessing instantly (no E / Pick needed)
    if (harvestActive && nearestHarvest) {
      tryPick();
      nearestHarvest = null;
    }

    if (vitalityTimer > 0) {
      vitalityTimer -= dt;
      if (vitalityTimer <= 0) {
        vitalityTimer = 0;
        if (player.setVitalityBoost) player.setVitalityBoost(false);
        if (vitalityEl) vitalityEl.classList.add('hidden');
      }
    }
  }

  return {
    arkGroup,
    skyDome,
    sunLight,
    hemiLight,
    waterPlane,
    mounts,
    animateMount: animateMountGait,
    animateMountGait,
    releaseMount,
    animateRidden(m, dt, el, moving, galloping, airborne) {
      m.position.y = getTerrainHeight(m.position.x, m.position.z) + (m.userData.jumpY || 0);
      animateMountGait(m, dt, el, moving, galloping, airborne);
    },
    harvests,
    colliders,
    townsfolk: townsfolkSystem.villagers,
    // Harvests auto-collect on proximity, so they never claim the E / Interact prompt
    getNearbyFruit: () => null,
    getFruitPrompt: () => null,
    tryPick,
    getBlessings: () => blessings,
    update,
  };
}
