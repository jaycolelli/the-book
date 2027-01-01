import * as THREE from 'three';
import { buildBackgroundTownsfolk } from './chapter_npcs.js?v=38';

// ============================================================================
// THE BOOK — Level 2 World: "East of Eden — Cain & Abel" (Genesis 4–5)
// Warm golden-ochre valley outside Eden's Guarded Gate:
//   - Distant Western Ridge: Guarded Gate of Eden, Cherubim & Flaming Sword
//   - Adam & Eve's Homestead (West Valley)
//   - Cain's Golden Wheat Fields (North-West)
//   - Abel's Green Shepherd Meadow & 6 Animated Sheep (South-West)
//   - Twin Stone Altars of Offering (Center Ridge)
//   - Field of Sorrow (North-East)
//   - Homestead Olive Hearth — Birth of Seth (South-West Valley)
//   - Enoch's Overlook with Heavenly Light Beam (East Ridge)
//   - 3 Ridable Wild Horses + 12 Pickable Blessings (Olives, Figs, Wheat)
// ============================================================================

export const WORLD_RADIUS = 135;
export const WATER_LEVEL = -0.65;
export const BLESSINGS_KEY = 'thebook_blessings_v1';
const REGROW_SECONDS = 90;
const PICK_RANGE = 2.8; // auto-collect radius (walk or ride near)
const VITALITY_SECONDS = 8;
export const VITALITY_MULT = 1.25;

// Winding valley stream running north-south near x ≈ 22
export function getStreamCenterX(z) {
  return 20 + Math.sin(z * 0.045) * 9 + Math.cos(z * 0.022) * 5;
}

export function getStreamFactor(x, z) {
  const d = Math.abs(x - getStreamCenterX(z));
  return Math.max(0, 1 - d / 5.5);
}

export function getTerrainHeight(x, z) {
  // Base gentle pastoral valley undulation
  let h =
    Math.sin(x * 0.032) * Math.cos(z * 0.028) * 1.45 +
    Math.sin(x * 0.075 + z * 0.05) * 0.48 +
    Math.cos(x * 0.018 - z * 0.024) * 1.1;

  // Raised Western Ridge for the Guarded Gate of Eden (x < -38)
  if (x < -34) {
    const t = Math.min(1, (-34 - x) / 34);
    h += t * t * 7.2;
  }

  // Elevated Eastern Bluff for Enoch's Overlook (x > 34)
  if (x > 32) {
    const t = Math.min(1, (x - 32) / 34);
    h += t * t * 6.5;
  }

  // Center Altar Ridge slight rise around (6, 0)
  const dAltar = Math.hypot(x - 6, z);
  if (dAltar < 18) {
    h += Math.cos((dAltar / 18) * (Math.PI / 2)) * 2.1;
  }

  // Carve winding stream bed
  const streamD = Math.abs(x - getStreamCenterX(z));
  if (streamD < 7.5) {
    const s = Math.cos((streamD / 7.5) * (Math.PI / 2));
    h -= s * s * 2.15;
  }

  // Flatten around key landmarks so props & characters sit cleanly
  const flats = [
    [-54, 0, 9.5, 4.6],   // Guarded Gate terrace
    [-28, -8, 10, 1.3],   // Adam & Eve homestead
    [-14, -34, 13, 1.1],  // Cain's wheat field
    [-16, 28, 13, 1.0],   // Abel's sheep meadow
    [6, 0, 9.5, 2.7],     // Twin Altars plateau
    [26, -18, 9, 0.9],    // Field of Sorrow
    [-24, 10, 8, 1.1],    // Birth of Seth hearth
    [48, 8, 9.5, 3.6],    // Enoch's Overlook
  ];
  for (const [fx, fz, r, target] of flats) {
    const d = Math.hypot(x - fx, z - fz);
    if (d < r) {
      const k = Math.pow(1 - d / r, 2);
      h = THREE.MathUtils.lerp(h, target, k * 0.85);
    }
  }

  // Gentle outer rim hills near world edge
  const dist = Math.hypot(x, z);
  if (dist > WORLD_RADIUS - 32) {
    const rim = Math.min(1, (dist - (WORLD_RADIUS - 32)) / 32);
    h += rim * rim * 14.0;
  }

  return h;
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

function makeSimplePerson({ skin = 0xd39d72, tunic = 0xb99b73, cloak = 0x7b5637, hair = 0x322217, beard = false, staff = false, height = 1.0 }) {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.72 });
  const tunicMat = new THREE.MeshStandardMaterial({ color: tunic, roughness: 0.85 });
  const cloakMat = new THREE.MeshStandardMaterial({ color: cloak, roughness: 0.88 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hair, roughness: 0.8 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 1.18, 12), tunicMat);
  body.position.y = 0.68;
  body.castShadow = true;
  g.add(body);

  const mantle = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 0.62, 12, 1, false, Math.PI * 0.4, Math.PI * 1.2), cloakMat);
  mantle.position.y = 0.98;
  mantle.castShadow = true;
  g.add(mantle);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.185, 14, 12), skinMat);
  head.position.y = 1.48;
  head.castShadow = true;
  g.add(head);

  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.198, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
  hairCap.position.set(0, 1.51, -0.02);
  g.add(hairCap);

  if (beard) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), hairMat);
    b.scale.set(0.95, 1.15, 0.75);
    b.position.set(0, 1.35, 0.08);
    g.add(b);
  }

  const armGeo = new THREE.CylinderGeometry(0.055, 0.048, 0.56, 8);
  const armL = new THREE.Mesh(armGeo, tunicMat);
  armL.position.set(-0.29, 0.98, 0.04);
  armL.rotation.z = 0.14;
  g.add(armL);
  const armR = new THREE.Mesh(armGeo, tunicMat);
  armR.position.set(0.29, 0.98, 0.04);
  armR.rotation.z = -0.14;
  g.add(armR);

  if (staff) {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3c20, roughness: 0.9 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 1.85, 7), woodMat);
    shaft.position.set(0.38, 0.94, 0.14);
    shaft.rotation.z = -0.05;
    shaft.castShadow = true;
    g.add(shaft);
    const crook = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.022, 6, 12, Math.PI * 1.25), woodMat);
    crook.position.set(0.31, 1.84, 0.14);
    g.add(crook);
  }

  g.scale.setScalar(height);
  return g;
}

function createSheep(seed) {
  const g = new THREE.Group();
  const woolMat = new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.94 });
  const faceMat = new THREE.MeshStandardMaterial({ color: 0x3b332c, roughness: 0.85 });

  // Fluffy multi-sphere fleece body
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), woolMat);
  torso.scale.set(1.3, 0.92, 0.95);
  torso.position.set(0, 0.62, 0);
  torso.castShadow = true;
  g.add(torso);
  for (const [ox, oy, oz, r] of [[0.28, 0.68, 0.12, 0.25], [-0.28, 0.66, -0.1, 0.24], [0, 0.78, 0, 0.26]]) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 7), woolMat);
    puff.position.set(ox, oy, oz);
    g.add(puff);
  }

  const headPivot = new THREE.Group();
  headPivot.position.set(0.56, 0.74, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), faceMat);
  head.scale.set(1.25, 0.92, 0.85);
  head.position.set(0.12, -0.02, 0);
  headPivot.add(head);
  const earGeo = new THREE.SphereGeometry(0.06, 6, 5);
  const earL = new THREE.Mesh(earGeo, faceMat);
  earL.scale.set(0.5, 0.4, 1.5);
  earL.position.set(0.05, 0.06, 0.14);
  const earR = earL.clone();
  earR.position.z = -0.14;
  headPivot.add(earL, earR);
  g.add(headPivot);

  const legGeo = new THREE.CylinderGeometry(0.045, 0.036, 0.44, 6);
  const legs = [];
  for (const [lx, lz] of [[0.3, 0.16], [0.3, -0.16], [-0.3, 0.16], [-0.3, -0.16]]) {
    const hip = new THREE.Group(); // v28: top-pivoted so the leg swings from the hip
    hip.position.set(lx, 0.44, lz);
    const leg = new THREE.Mesh(legGeo, faceMat);
    leg.position.y = -0.22;
    leg.castShadow = true;
    hip.add(leg);
    g.add(hip);
    legs.push(hip);
  }

  g.userData = { headPivot, legs, phase: seed * 1.9 };
  return g;
}

// Ridable Wild Horses matching src/player.js mount contract
function makeHorseLeg(x, z, coatMat, hoofMat, sockMat) {
  const pivot = new THREE.Group();
  pivot.position.set(x, 1.12, z);
  const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.085, 0.54, 8), coatMat);
  upper.position.y = -0.27;
  upper.castShadow = true;
  pivot.add(upper);
  const knee = new THREE.Group();
  knee.position.y = -0.54;
  const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.52, 8), sockMat || coatMat);
  lower.position.y = -0.26;
  lower.castShadow = true;
  knee.add(lower);
  const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.09, 8), hoofMat);
  hoof.position.y = -0.49;
  knee.add(hoof);
  pivot.add(knee);
  pivot.userData.knee = knee;
  return pivot;
}

function createHorse(variant) {
  const g = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: variant.coat, roughness: 0.62 });
  const maneMat = new THREE.MeshStandardMaterial({ color: variant.mane, roughness: 0.85 });
  const hoofMat = new THREE.MeshStandardMaterial({ color: 0x261d17, roughness: 0.75 });
  const sockMat = variant.sock ? new THREE.MeshStandardMaterial({ color: variant.sock, roughness: 0.7 }) : coatMat;

  const barrel = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.15, 8, 14), coatMat);
  barrel.rotation.z = Math.PI / 2;
  barrel.position.set(-0.04, 1.38, 0);
  barrel.castShadow = true;
  g.add(barrel);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.43, 12, 10), coatMat);
  chest.position.set(0.54, 1.4, 0);
  g.add(chest);
  const rump = new THREE.Mesh(new THREE.SphereGeometry(0.44, 12, 10), coatMat);
  rump.position.set(-0.62, 1.41, 0);
  g.add(rump);

  const legs = [];
  const knees = [];
  for (const [lx, lz] of [[0.52, 0.22], [0.52, -0.22], [-0.6, 0.22], [-0.6, -0.22]]) {
    const lp = makeHorseLeg(lx, lz, coatMat, hoofMat, sockMat);
    g.add(lp);
    legs.push(lp);
    knees.push(lp.userData.knee);
  }

  const neckPivot = new THREE.Group();
  neckPivot.position.set(0.62, 1.62, 0);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.27, 0.95, 10), coatMat);
  neck.position.set(0.24, 0.34, 0);
  neck.rotation.z = -0.52;
  neck.castShadow = true;
  neckPivot.add(neck);

  const headPivot = new THREE.Group();
  headPivot.position.set(0.48, 0.74, 0);
  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 0.56, 10), coatMat);
  muzzle.position.set(0.22, -0.1, 0);
  muzzle.rotation.z = 1.15;
  headPivot.add(muzzle);
  const earGeo = new THREE.ConeGeometry(0.05, 0.16, 6);
  const eL = new THREE.Mesh(earGeo, coatMat);
  eL.position.set(-0.02, 0.16, 0.09);
  const eR = eL.clone();
  eR.position.z = -0.09;
  headPivot.add(eL, eR);
  neckPivot.add(headPivot);

  const manePivot = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.12), maneMat);
    m.position.set(0.06 + i * 0.065, 0.14 + i * 0.11, 0);
    manePivot.add(m);
  }
  neckPivot.add(manePivot);
  g.add(neckPivot);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(-0.98, 1.5, 0);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.82, 8), maneMat);
  tail.position.set(-0.12, -0.38, 0);
  tail.rotation.z = -0.25;
  tailPivot.add(tail);
  g.add(tailPivot);

  g.userData = { neckPivot, headPivot, manePivot, tailPivot, legs, knees, legTop: 1.12 };
  return g;
}

function loadBlessings() {
  try {
    const v = parseInt(localStorage.getItem(BLESSINGS_KEY) || '0', 10);
    return Number.isFinite(v) && v > 0 ? v : 0;
  } catch (e) {
    return 0;
  }
}
function saveBlessings(n) {
  try { localStorage.setItem(BLESSINGS_KEY, String(n)); } catch (e) { /* noop */ }
}

export function buildLevel2World(scene, player, audio) {
  const rand = mulberry(40517);

  // ---- 1. Warm Late-Afternoon Golden-Ochre Sky & Lighting ----
  scene.background = new THREE.Color(0xdba86e);
  scene.fog = new THREE.FogExp2(0xd8a66e, 0.0056);

  const skyGeo = new THREE.SphereGeometry(280, 28, 18);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: new THREE.Color(0x4e6e9c) },
      uMid: { value: new THREE.Color(0xdca064) },
      uHorizon: { value: new THREE.Color(0xf6c98a) },
      uSunDir: { value: new THREE.Vector3(-0.88, 0.24, -0.14).normalize() },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTop, uMid, uHorizon, uSunDir;
      varying vec3 vDir;
      void main() {
        float h = clamp(vDir.y, 0.0, 1.0);
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.28, h));
        col = mix(col, uTop, smoothstep(0.24, 0.85, h));
        float sunDot = max(dot(normalize(vDir), uSunDir), 0.0);
        col += vec3(1.0, 0.85, 0.56) * pow(sunDot, 18.0) * 0.55;
        col += vec3(1.0, 0.94, 0.78) * pow(sunDot, 180.0) * 1.1;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  const hemi = new THREE.HemisphereLight(0xffdfb0, 0x6b563a, 0.85);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffdfa8, 1.95);
  sun.position.set(-85, 48, -18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 230;
  const sc = 88;
  sun.shadow.camera.left = -sc;
  sun.shadow.camera.right = sc;
  sun.shadow.camera.top = sc;
  sun.shadow.camera.bottom = -sc;
  sun.shadow.bias = -0.0006;
  scene.add(sun);

  const fillLight = new THREE.DirectionalLight(0x9ab4d8, 0.35);
  fillLight.position.set(60, 32, 45);
  scene.add(fillLight);

  // ---- 2. Valley Terrain with Vertex-Colored Ochre, Pasture, Wheat & Dusty Paths ----
  const segs = 130;
  const size = WORLD_RADIUS * 2.15;
  const geo = new THREE.PlaneGeometry(size, size, segs, segs);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cOchre = new THREE.Color(0x9c844c);
  const cPasture = new THREE.Color(0x6d8746);
  const cDry = new THREE.Color(0xb89660);
  const cPath = new THREE.Color(0xbca072);
  const cSoil = new THREE.Color(0x7c5a37);
  const cBank = new THREE.Color(0x887451);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = getTerrainHeight(x, z);
    pos.setY(i, y);

    tmp.copy(cOchre);
    // Lusher green pasture around Abel's southern meadow & stream banks
    const dAbel = Math.hypot(x + 16, z - 28);
    if (dAbel < 26) tmp.lerp(cPasture, Math.pow(1 - dAbel / 26, 1.4) * 0.85);
    const sf = getStreamFactor(x, z);
    if (sf > 0.05) tmp.lerp(cBank, sf * 0.72);
    // Warm tilled soil around Cain's wheat fields
    const dCain = Math.hypot(x + 14, z + 34);
    if (dCain < 16) tmp.lerp(cSoil, Math.pow(1 - dCain / 16, 1.6) * 0.78);
    // Dusty shepherd path running east-west near z ≈ 0
    if (Math.abs(z - Math.sin(x * 0.05) * 4) < 3.6 && x > -52 && x < 52) {
      tmp.lerp(cPath, 0.55);
    }
    // Higher ridges warmer sunlit ochre-stone
    if (y > 4.0) tmp.lerp(cDry, Math.min(0.75, (y - 4.0) / 8));

    const grain = (Math.sin(x * 0.31) * Math.cos(z * 0.29)) * 0.04;
    colors[i * 3] = THREE.MathUtils.clamp(tmp.r + grain, 0, 1);
    colors[i * 3 + 1] = THREE.MathUtils.clamp(tmp.g + grain, 0, 1);
    colors[i * 3 + 2] = THREE.MathUtils.clamp(tmp.b + grain * 0.6, 0, 1);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const terrainMesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, metalness: 0.02 }));
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  // ---- 3. Winding Valley Stream ----
  const waterGeo = new THREE.PlaneGeometry(WORLD_RADIUS * 2.1, WORLD_RADIUS * 2.1, 1, 1);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x3b7b8c,
    roughness: 0.18,
    metalness: 0.35,
    transparent: true,
    opacity: 0.84,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = WATER_LEVEL;
  waterMesh.receiveShadow = true;
  scene.add(waterMesh);

  // ---- 4. Landmark 1: The Guarded Gate of Eden (West Ridge: -54, 0) ----
  const gateGroup = new THREE.Group();
  const gateY = getTerrainHeight(-54, 0);
  gateGroup.position.set(-54, gateY, 0);
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xcab998, roughness: 0.85 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffa833, emissiveIntensity: 0.6, roughness: 0.3, metalness: 0.5 });

  // Twin carved pillars & arch
  for (const s of [-1, 1]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.25, 11.5, 10), stoneMat);
    pillar.position.set(0, 5.7, s * 5.2);
    pillar.castShadow = true;
    gateGroup.add(pillar);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 2.6), stoneMat);
    cap.position.set(0, 11.6, s * 5.2);
    gateGroup.add(cap);
  }
  const arch = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.68, 10, 24, Math.PI), stoneMat);
  arch.position.set(0, 11.4, 0);
  arch.rotation.y = Math.PI / 2;
  gateGroup.add(arch);

  // Radiant golden Eden veil behind the pillars
  const veilMat = new THREE.MeshBasicMaterial({ color: 0xffe4a0, transparent: true, opacity: 0.28, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(10.2, 12.2), veilMat);
  veil.position.set(-0.8, 6.2, 0);
  veil.rotation.y = Math.PI / 2;
  gateGroup.add(veil);

  // Two Radiant Winged Cherubim flanking the gate
  const cherubMat = new THREE.MeshStandardMaterial({ color: 0xfff3d4, emissive: 0xffcf77, emissiveIntensity: 0.85, roughness: 0.25 });
  const cherubWings = [];
  for (const s of [-1, 1]) {
    const ch = new THREE.Group();
    ch.position.set(2.4, 0, s * 3.5);
    ch.rotation.y = Math.PI / 2;
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.65, 3.2, 10), cherubMat);
    robe.position.y = 1.65;
    ch.add(robe);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), cherubMat);
    head.position.y = 3.55;
    ch.add(head);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.04, 6, 18), goldMat);
    halo.position.set(0, 3.85, 0);
    halo.rotation.x = Math.PI / 2;
    ch.add(halo);
    for (const ws of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.35, 0.12), cherubMat);
      wing.position.set(ws * 1.25, 2.7, -0.35);
      wing.rotation.z = ws * 0.35;
      ch.add(wing);
      cherubWings.push({ wing, ws });
    }
    gateGroup.add(ch);
  }

  // Revolving Flaming Sword suspended in the center of the Gate
  const swordPivot = new THREE.Group();
  swordPivot.position.set(2.2, 4.3, 0);
  const bladeMat = new THREE.MeshBasicMaterial({ color: 0xffc145 });
  const flameHaloMat = new THREE.MeshBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.6, 0.08), bladeMat);
  const flameAura = new THREE.Mesh(new THREE.ConeGeometry(0.55, 5.2, 8), flameHaloMat);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.22, 0.24), goldMat);
  guard.position.y = -1.6;
  swordPivot.add(blade, flameAura, guard);
  const swordLight = new THREE.PointLight(0xff9433, 4.5, 26, 1.4);
  swordPivot.add(swordLight);
  gateGroup.add(swordPivot);
  scene.add(gateGroup);

  // ---- 5. Landmark 2: Adam & Eve's Homestead (-28, -8) ----
  const homeGroup = new THREE.Group();
  const homeY = getTerrainHeight(-28, -8);
  homeGroup.position.set(-28, homeY, -8);
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x9e8462, roughness: 0.92 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x7c5f34, roughness: 0.95 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3e24, roughness: 0.9 });

  const colliders = [];
  // Hollow walk-in Homestead walls (front +X doorway open!)
  const addHomeWall = (bw, bh, bd, lx, ly, lz) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), wallMat);
    m.position.set(lx, ly, lz);
    m.castShadow = true; m.receiveShadow = true;
    homeGroup.add(m);
    colliders.push({
      minX: -28 + lx - bw * 0.5, maxX: -28 + lx + bw * 0.5,
      minZ: -8 + lz - bd * 0.5, maxZ: -8 + lz + bd * 0.5,
      bottomY: homeY + ly - bh * 0.5, topY: homeY + ly + bh * 0.5,
    });
  };
  addHomeWall(0.45, 3.1, 4.4, -2.58, 1.55, 0); // West back wall
  addHomeWall(5.6, 3.1, 0.45, 0, 1.55, -1.98); // North wall
  addHomeWall(5.6, 3.1, 0.45, 0, 1.55, 1.98);  // South wall
  addHomeWall(0.45, 3.1, 1.45, 2.58, 1.55, -1.47); // East front wall north jamb
  addHomeWall(0.45, 3.1, 1.45, 2.58, 1.55, 1.47);  // East front wall south jamb
  addHomeWall(0.45, 0.9, 1.5, 2.58, 2.65, 0);      // East front doorway lintel
  // Roof collider
  colliders.push({ minX: -31.0, maxX: -25.0, minZ: -10.4, maxZ: -5.6, bottomY: homeY + 3.05, topY: homeY + 5.2 });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.3, 2.3, 4), roofMat);
  roof.position.set(0, 4.15, 0);
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  homeGroup.add(roof);
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 1.65), woodMat);
  doorFrame.position.set(2.82, 2.2, 0);
  homeGroup.add(doorFrame);

  // Warm hearth fire outside the homestead
  const hearthRing = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.18, 7, 12), stoneMat);
  hearthRing.rotation.x = Math.PI / 2;
  hearthRing.position.set(4.6, 0.12, 1.4);
  homeGroup.add(hearthRing);
  const hearthFlame = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 7), new THREE.MeshBasicMaterial({ color: 0xffa638 }));
  hearthFlame.position.set(4.6, 0.45, 1.4);
  homeGroup.add(hearthFlame);
  const hearthLight = new THREE.PointLight(0xff9b3d, 2.4, 14, 1.6);
  hearthLight.position.set(4.6, 1.2, 1.4);
  homeGroup.add(hearthLight);

  // Adam & Eve in garments of skin
  const adamNpc = makeSimplePerson({ skin: 0xc88f62, tunic: 0x7b5b3c, cloak: 0x5c4128, hair: 0x2f1e14, beard: true, staff: true, height: 1.06 });
  adamNpc.position.set(4.4, 0, -1.3);
  adamNpc.rotation.y = 1.2;
  homeGroup.add(adamNpc);

  const eveNpc = makeSimplePerson({ skin: 0xd8a378, tunic: 0x916e4c, cloak: 0x6b4f34, hair: 0x3b2416, beard: false, height: 0.98 });
  eveNpc.position.set(5.4, 0, -0.2);
  eveNpc.rotation.y = 0.8;
  homeGroup.add(eveNpc);
  scene.add(homeGroup);

  // ---- 6. Landmark 3: Cain's Golden Wheat Fields (-14, -34) ----
  const wheatGroup = new THREE.Group();
  const wheatStalks = [];
  const wheatMat = new THREE.MeshStandardMaterial({ color: 0xdcb349, roughness: 0.78 });
  const stalkGeo = new THREE.ConeGeometry(0.14, 1.35, 5);
  for (let rx = -8; rx <= 8; rx += 1.6) {
    for (let rz = -7; rz <= 7; rz += 1.55) {
      const wx = -14 + rx + (rand() - 0.5) * 0.45;
      const wz = -34 + rz + (rand() - 0.5) * 0.45;
      const wy = getTerrainHeight(wx, wz);
      const stalk = new THREE.Mesh(stalkGeo, wheatMat);
      stalk.position.set(wx, wy + 0.62, wz);
      stalk.rotation.z = (rand() - 0.5) * 0.14;
      wheatGroup.add(stalk);
      wheatStalks.push({ mesh: stalk, phase: rand() * Math.PI * 2 });
    }
  }
  // Low stone boundary wall along field edge
  for (let i = 0; i < 12; i++) {
    const bx = -22 + i * 1.45;
    const bz = -25.5;
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55 + rand() * 0.25, 0), stoneMat);
    stone.scale.set(1.3, 0.75, 0.9);
    stone.position.set(bx, getTerrainHeight(bx, bz) + 0.25, bz);
    stone.castShadow = true;
    wheatGroup.add(stone);
  }
  // Cain standing beside his harvest
  const cainNpc = makeSimplePerson({ skin: 0xc2895e, tunic: 0x6e472d, cloak: 0x4b2e1b, hair: 0x221710, beard: true, height: 1.05 });
  cainNpc.position.set(-8.5, getTerrainHeight(-8.5, -28), -28);
  cainNpc.rotation.y = 0.5;
  wheatGroup.add(cainNpc);
  scene.add(wheatGroup);

  // ---- 7. Landmark 4: Abel's Shepherd Meadow & 6 Animated Sheep (-16, 28) ----
  const pastureGroup = new THREE.Group();
  // Rustic wooden sheepfold rails
  const postGeo = new THREE.CylinderGeometry(0.08, 0.09, 1.35, 6);
  const railGeo = new THREE.BoxGeometry(3.2, 0.1, 0.09);
  for (let i = 0; i < 7; i++) {
    const ang = -0.9 + i * 0.34;
    const px = -16 + Math.cos(ang) * 9.5;
    const pz = 28 + Math.sin(ang) * 9.5;
    const post = new THREE.Mesh(postGeo, woodMat);
    post.position.set(px, getTerrainHeight(px, pz) + 0.65, pz);
    post.castShadow = true;
    pastureGroup.add(post);
    if (i < 6) {
      const nAng = -0.9 + (i + 1) * 0.34;
      const nx = -16 + Math.cos(nAng) * 9.5;
      const nz = 28 + Math.sin(nAng) * 9.5;
      const mx = (px + nx) / 2, mz = (pz + nz) / 2;
      const rail = new THREE.Mesh(railGeo, woodMat);
      rail.position.set(mx, getTerrainHeight(mx, mz) + 0.85, mz);
      rail.rotation.y = -Math.atan2(nz - pz, nx - px);
      pastureGroup.add(rail);
    }
  }
  const abelNpc = makeSimplePerson({ skin: 0xd09a6e, tunic: 0xe6dac1, cloak: 0x5f7450, hair: 0x3b2618, beard: false, staff: true, height: 1.02 });
  abelNpc.position.set(-14.5, getTerrainHeight(-14.5, 25), 25);
  abelNpc.rotation.y = 2.6;
  pastureGroup.add(abelNpc);

  const sheepList = [];
  const sheepCoords = [
    [-19, 26], [-12, 30], [-17, 32], [-21, 30], [-13, 27], [-16, 23],
  ];
  sheepCoords.forEach(([sx, sz], idx) => {
    const sh = createSheep(idx + 1);
    sh.position.set(sx, getTerrainHeight(sx, sz), sz);
    sh.rotation.y = rand() * Math.PI * 2;
    sh.userData.homeX = sx;
    sh.userData.homeZ = sz;
    pastureGroup.add(sh);
    sheepList.push(sh);
  });
  scene.add(pastureGroup);

  // ---- 8. Landmark 5: The Twin Stone Altars (Center Ridge: 6, 0) ----
  const altarsGroup = new THREE.Group();
  const buildAltar = (ax, az, accepted) => {
    const ag = new THREE.Group();
    ag.position.set(ax, getTerrainHeight(ax, az), az);
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.35, 2.2), stoneMat);
    base.position.y = 0.68;
    base.castShadow = true;
    base.receiveShadow = true;
    ag.add(base);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.28, 2.5), stoneMat);
    slab.position.y = 1.45;
    slab.castShadow = true;
    ag.add(slab);

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(accepted ? 0.55 : 0.34, accepted ? 1.5 : 0.55, 8),
      new THREE.MeshBasicMaterial({ color: accepted ? 0xffd26a : 0xc45824 })
    );
    flame.position.y = accepted ? 2.2 : 1.82;
    ag.add(flame);

    if (accepted) {
      const light = new THREE.PointLight(0xffcf70, 3.2, 18, 1.5);
      light.position.y = 3.2;
      ag.add(light);
    }
    altarsGroup.add(ag);
    return { ag, flame };
  };
  const abelAltar = buildAltar(6, 3.6, true);
  const cainAltar = buildAltar(6, -3.6, false);
  for (const [ax, az] of [[6, 3.6], [6, -3.6]]) {
    const ay = getTerrainHeight(ax, az);
    colliders.push({ minX: ax - 1.5, maxX: ax + 1.5, minZ: az - 1.3, maxZ: az + 1.3, bottomY: ay, topY: ay + 1.65 });
  }

  // Smoke puffs: Abel's rises straight & golden-white; Cain's drifts low & grey
  const abelSmoke = [];
  const cainSmoke = [];
  const abelSmokeMat = new THREE.MeshBasicMaterial({ color: 0xfff3d4, transparent: true, opacity: 0.42, depthWrite: false });
  const cainSmokeMat = new THREE.MeshBasicMaterial({ color: 0x6c655c, transparent: true, opacity: 0.34, depthWrite: false });
  const puffGeo = new THREE.SphereGeometry(0.45, 8, 7);
  for (let i = 0; i < 12; i++) {
    const p = new THREE.Mesh(puffGeo, abelSmokeMat);
    p.userData = { offset: i / 12 };
    altarsGroup.add(p);
    abelSmoke.push(p);
  }
  for (let i = 0; i < 9; i++) {
    const p = new THREE.Mesh(puffGeo, cainSmokeMat);
    p.userData = { offset: i / 9 };
    altarsGroup.add(p);
    cainSmoke.push(p);
  }
  scene.add(altarsGroup);

  // ---- 9. Landmark 6: The Field of Sorrow (26, -18) ----
  const sorrowGroup = new THREE.Group();
  const sy = getTerrainHeight(26, -18);
  sorrowGroup.position.set(26, sy, -18);
  for (let i = 0; i < 5; i++) {
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42 - i * 0.05, 0), stoneMat);
    st.scale.set(1.2, 0.65, 1.1);
    st.position.set((i % 2) * 0.08, 0.22 + i * 0.28, 0);
    st.castShadow = true;
    sorrowGroup.add(st);
  }
  scene.add(sorrowGroup);

  // ---- 10. Landmark 7: Birth of Seth Hearth (-24, 10) ----
  const sethGroup = new THREE.Group();
  sethGroup.position.set(-24, getTerrainHeight(-24, 10), 10);
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 0.9), stoneMat);
  bench.position.y = 0.28;
  bench.castShadow = true;
  sethGroup.add(bench);
  const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.2, 6), woodMat);
  lampPost.position.set(1.5, 1.1, -0.4);
  sethGroup.add(lampPost);
  const lampOrb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe090 }));
  lampOrb.position.set(1.5, 2.2, -0.4);
  sethGroup.add(lampOrb);
  const lampLight = new THREE.PointLight(0xffcb70, 2.0, 12, 1.5);
  lampLight.position.set(1.5, 2.2, -0.4);
  sethGroup.add(lampLight);
  scene.add(sethGroup);

  // ---- 11. Landmark 8: Enoch's Overlook (East Ridge: 48, 8) ----
  const enochGroup = new THREE.Group();
  enochGroup.position.set(48, getTerrainHeight(48, 8), 8);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 1.45 + (i % 2) * 0.4, 7), stoneMat);
    st.position.set(Math.cos(a) * 3.8, 0.75, Math.sin(a) * 3.8);
    st.castShadow = true;
    enochGroup.add(st);
  }
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffe8a8,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const enochBeam = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 3.4, 48, 18, 1, true), beamMat);
  enochBeam.position.y = 24;
  enochGroup.add(enochBeam);
  const enochLight = new THREE.PointLight(0xffe094, 3.0, 24, 1.4);
  enochLight.position.y = 4.5;
  enochGroup.add(enochLight);
  scene.add(enochGroup);

  // ---- 12. Olive & Acacia Trees ----
  const floraGroup = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c432b, roughness: 0.94 });
  const oliveLeafMat = new THREE.MeshStandardMaterial({ color: 0x5d7244, roughness: 0.85 });
  const acaciaLeafMat = new THREE.MeshStandardMaterial({ color: 0x76853c, roughness: 0.86 });
  const treeSpots = [
    [-34, -22], [-38, 16], [-22, -20], [-30, 24], [-6, -16], [14, 16],
    [12, -22], [32, 22], [36, -6], [28, -20], [40, 24], [42, -26],
    [-4, 34], [-28, -32], [2, -40], [18, 34], [-42, -14], [38, -34],
    [24, 10], [-10, 14], [8, 22], [-34, 4], [30, 4], [52, -12],
  ];
  for (let i = 0; i < treeSpots.length; i++) {
    const [tx, tz] = treeSpots[i];
    const ty = getTerrainHeight(tx, tz);
    if (ty < WATER_LEVEL + 0.35) continue;
    const tg = new THREE.Group();
    tg.position.set(tx, ty, tz);
    const h = 3.2 + (i % 3) * 0.9;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, h, 7), trunkMat);
    trunk.position.y = h / 2;
    trunk.castShadow = true;
    tg.add(trunk);
    const leafMat = i % 2 === 0 ? oliveLeafMat : acaciaLeafMat;
    const crown = new THREE.Mesh(new THREE.SphereGeometry(2.1 + (i % 3) * 0.45, 10, 8), leafMat);
    crown.scale.set(1.25, 0.68, 1.2);
    crown.position.y = h + 0.6;
    crown.castShadow = true;
    tg.add(crown);
    floraGroup.add(tg);
  }
  scene.add(floraGroup);

  // ---- 13. Three Ridable Wild Horses ----
  const horseVariants = [
    { name: 'Chestnut Horse', coat: 0x8d4925, mane: 0x2a1810, sock: 0xe6dac5 },
    { name: 'Ivory Horse', coat: 0xe8dfd0, mane: 0xc8b89b, sock: 0xf4efe4 },
    { name: 'Dapple Bay Horse', coat: 0x6b442a, mane: 0x1e1510, sock: 0x3b2a1e },
  ];
  const horseSpecs = [
    { x: -10, z: 12, variant: horseVariants[0] },
    { x: -2, z: -12, variant: horseVariants[1] },
    { x: 30, z: 14, variant: horseVariants[2] },
  ];
  const mounts = [];
  for (let i = 0; i < horseSpecs.length; i++) {
    const spec = horseSpecs[i];
    const h = createHorse(spec.variant);
    h.position.set(spec.x, getTerrainHeight(spec.x, spec.z), spec.z);
    h.rotation.y = i * 2.1 + 0.5;
    const u = h.userData;
    u.homeX = spec.x;
    u.homeZ = spec.z;
    u.phase = i * 2.2 + 0.7;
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

  // Abel's sheep are ridable too — every ground animal can be ridden
  for (const sh of sheepList) {
    const u = sh.userData;
    u.kind = 'sheep';
    u.label = 'Sheep';
    u.seatY = 1.02; // top of the woolly back
    u.ridden = false;
    u.jumpY = 0;
    u.gaitPhase = 0;
    u.gaitAmount = 0;
    u.speedNorm = 0;
    u.airborne = false;
    mounts.push(sh);
  }

  function releaseMount(m) {
    if (!m) return;
    const u = m.userData;
    u.ridden = false;
    u.jumpY = 0;
    // Let sheep/other animals graze from wherever they were left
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

  // ---- 14. 12 Harvestable Blessings (Olives, Sweet Figs & Golden Wheat Sheaves) ----
  let blessings = loadBlessings();
  let vitalityTimer = 0;
  let toastTimer = null;

  const countEl = document.getElementById('blessings-count');
  const badgeEl = document.getElementById('blessings-badge');
  const vitalityEl = document.getElementById('vitality-pill');
  const toastEl = document.getElementById('blessing-toast');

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
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.add('hidden');
      toastTimer = null;
    }, 2800);
  }

  const HARVEST_TYPES = [
    { name: 'Golden Wheat Sheaf', color: 0xf0be44, glow: 0xffe280 },
    { name: 'Valley Olives', color: 0x6f8c38, glow: 0xaad45b },
    { name: 'Sweet Fig', color: 0x6c3682, glow: 0xa35cc4 },
  ];
  const harvestSpots = [
    [-21, -24], [-8, -32], [-18, -36], [-32, -16],
    [-26, 2], [-18, 16], [-8, 22], [14, 10],
    [14, -12], [32, -8], [34, 16], [42, 0],
  ];
  const harvests = [];
  const harvestGroup = new THREE.Group();
  harvestSpots.forEach(([hx, hz], idx) => {
    const type = HARVEST_TYPES[idx % HARVEST_TYPES.length];
    const g = new THREE.Group();
    const hy = getTerrainHeight(hx, hz) + 1.05;
    g.position.set(hx, hy, hz);
    const orb = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.32, 1),
      new THREE.MeshStandardMaterial({ color: type.color, emissive: type.glow, emissiveIntensity: 0.55, roughness: 0.35 })
    );
    g.add(orb);
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.56, 18),
      new THREE.MeshBasicMaterial({ color: type.glow, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = -0.88;
    g.add(halo);
    harvestGroup.add(g);
    harvests.push({ group: g, orb, baseY: hy, x: hx, z: hz, type, regrowAt: 0, phase: idx * 0.9 });
  });
  scene.add(harvestGroup);

  let nearestHarvest = null;
  function findNearestHarvest() {
    const p = player.root.position;
    let best = null;
    let bestD = PICK_RANGE;
    const now = performance.now() / 1000;
    for (const h of harvests) {
      if (h.regrowAt > now) continue;
      const d = Math.hypot(p.x - h.x, p.z - h.z);
      if (d < bestD) { bestD = d; best = h; }
    }
    return best;
  }

  function tryPick() {
    const h = findNearestHarvest();
    if (!h) return false;
    const now = performance.now() / 1000;
    h.regrowAt = now + REGROW_SECONDS;
    h.group.visible = false;
    blessings = loadBlessings() + 1;
    saveBlessings(blessings);
    window.dispatchEvent(new CustomEvent('thebook:blessings-changed', { detail: { blessings } }));
    renderBlessings();
    if (badgeEl) {
      badgeEl.classList.remove('pulse');
      void badgeEl.offsetWidth;
      badgeEl.classList.add('pulse');
    }
    vitalityTimer = VITALITY_SECONDS;
    if (player.setVitalityBoost) player.setVitalityBoost(true);
    if (vitalityEl) vitalityEl.classList.remove('hidden');
    if (audio && audio.playHarvest) audio.playHarvest();
    showToast(`✨ +1 Blessing · ${h.type.name} · Vitality Boost!`);
    return true;
  }

  // ---- 15. Golden Valley Dust Motes ----
  const moteCount = 160;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    const mx = (rand() - 0.5) * 140;
    const mz = (rand() - 0.5) * 120;
    motePos[i * 3] = mx;
    motePos[i * 3 + 1] = getTerrainHeight(mx, mz) + 0.8 + rand() * 5.5;
    motePos[i * 3 + 2] = mz;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const motePts = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({ color: 0xffe4a0, size: 0.22, transparent: true, opacity: 0.65, depthWrite: false })
  );
  scene.add(motePts);

  const townsfolkSystem = buildBackgroundTownsfolk(
    scene,
    { id: 2, townsfolkCount: 4, townsfolkMinRadius: 28, spawn: { x: -18, z: 2 }, points: [{ x: -54, z: 0 }, { x: -28, z: -8 }, { x: -14, z: -34 }, { x: -16, z: 28 }, { x: 6, z: 0 }, { x: 26, z: -18 }, { x: -24, z: 10 }, { x: 48, z: 8 }] },
    getTerrainHeight,
    WATER_LEVEL,
    [],
    colliders
  );

  function update(dt, elapsed, harvestActive = false) {
    townsfolkSystem.update(dt, elapsed);
    swordPivot.rotation.z = elapsed * 2.6;
    swordPivot.rotation.y = Math.sin(elapsed * 1.4) * 0.45;
    swordLight.intensity = 4.2 + Math.sin(elapsed * 9.5) * 0.65;
    for (const cw of cherubWings) {
      cw.wing.rotation.z = cw.ws * (0.32 + Math.sin(elapsed * 1.6) * 0.08);
    }

    hearthFlame.scale.y = 0.9 + Math.sin(elapsed * 8.5) * 0.18;
    abelAltar.flame.scale.y = 0.95 + Math.sin(elapsed * 7.2) * 0.16;
    cainAltar.flame.scale.y = 0.85 + Math.sin(elapsed * 5.4) * 0.15;

    const ay = getTerrainHeight(6, 3.6);
    for (const p of abelSmoke) {
      const t = (elapsed * 0.22 + p.userData.offset) % 1;
      p.position.set(6 + Math.sin(elapsed * 1.3 + t * 5) * 0.28, ay + 2.2 + t * 11.5, 3.6 + Math.cos(elapsed + t * 4) * 0.25);
      p.scale.setScalar(0.55 + t * 1.45);
    }
    const cy = getTerrainHeight(6, -3.6);
    for (const p of cainSmoke) {
      const t = (elapsed * 0.26 + p.userData.offset) % 1;
      p.position.set(6 + t * 3.8, cy + 1.85 + Math.sin(t * Math.PI) * 0.55, -3.6 + Math.sin(t * 4) * 0.8);
      p.scale.setScalar(0.5 + t * 0.9);
    }

    for (let i = 0; i < wheatStalks.length; i++) {
      const ws = wheatStalks[i];
      ws.mesh.rotation.x = Math.sin(elapsed * 1.8 + ws.phase) * 0.09;
    }

    for (const sh of sheepList) {
      const u = sh.userData;
      if (u.ridden) continue;
      const a = elapsed * 0.16 + u.phase;
      const nx = u.homeX + Math.cos(a) * 1.8;
      const nz = u.homeZ + Math.sin(a * 0.8) * 1.6;
      const dx = nx - sh.position.x, dz = nz - sh.position.z;
      sh.position.set(nx, getTerrainHeight(nx, nz), nz);
      sh.rotation.y = Math.atan2(-dz, dx);
      u.headPivot.rotation.z = -0.35 + Math.sin(elapsed * 1.4 + u.phase) * 0.25;
    }

    for (const m of mounts) {
      const u = m.userData;
      if (u.ridden || u.isSummoned || u.kind !== 'horse') continue; // sheep/deer wander in their own loops
      const a = elapsed * 0.14 + u.phase;
      const nx = u.homeX + Math.cos(a) * 5.2;
      const nz = u.homeZ + Math.sin(a * 0.75) * 4.4;
      const dx = nx - m.position.x, dz = nz - m.position.z;
      m.position.set(nx, getTerrainHeight(nx, nz), nz);
      m.rotation.y = Math.atan2(-dz, dx);
      animateMountGait(m, dt, elapsed, true, false, false);
    }

    enochBeam.rotation.y = elapsed * 0.18;
    beamMat.opacity = 0.19 + Math.sin(elapsed * 1.6) * 0.04;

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
