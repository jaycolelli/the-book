import * as THREE from 'three';
import { buildBackgroundTownsfolk } from './chapter_npcs.js?v=38';

// ============================================================================
// THE BOOK — Level 4 World: The Plain of Shinar & The Tower of Babel (Gen 10–11)
// Sunlit Mesopotamian Plain, Euphrates River, Terraced Brick Ziggurat,
// Smoking Brick Kilns & Bitumen Vats, Nomad Camp, 3 Horses + 4 Desert Donkeys
// (ALL ground animals ridable!), 12 Auto-Collecting Blessings.
// ============================================================================

export const WORLD_RADIUS = 72;
export const WATER_LEVEL = -1.2;

const BLESSINGS_KEY = 'thebook_blessings_v1';

function loadBlessings() {
  try {
    const v = parseInt(localStorage.getItem(BLESSINGS_KEY) || '0', 10);
    return Number.isFinite(v) && v >= 0 ? v : 0;
  } catch {
    return 0;
  }
}

function saveBlessings(n) {
  try {
    localStorage.setItem(BLESSINGS_KEY, String(Math.max(0, Math.floor(n))));
  } catch {
    // ignore storage errors
  }
}

// Euphrates River curving along the western/southern side of the Plain of Shinar
export function getRiverCenterX(z) {
  return -33 + Math.sin(z * 0.05) * 7.5 - z * 0.09;
}

export function getTerrainHeight(x, z) {
  const r = Math.hypot(x, z);

  // Gently rolling sunlit golden-sand plain
  let h = 1.15
    + Math.sin(x * 0.045) * Math.cos(z * 0.042) * 0.65
    + Math.sin(x * 0.11 + z * 0.08) * 0.22;

  // Central ceremonial plinth for the Tower of Babel at (0, -4)
  const dTower = Math.hypot(x, z + 4);
  if (dTower < 22) {
    const t = Math.max(0, 1 - dTower / 22);
    const smooth = t * t * (3 - 2 * t);
    h = THREE.MathUtils.lerp(h, 2.0, smooth * 0.88);
  }

  // Northern ridge overlook (Step 7)
  const dNorth = Math.hypot(x, z + 26);
  if (dNorth < 14) {
    const t = 1 - dNorth / 14;
    h += t * t * 2.1;
  }

  // Carve the Euphrates River channel
  const rx = getRiverCenterX(z);
  const dRiver = Math.abs(x - rx);
  if (dRiver < 11.5) {
    const t = Math.max(0, 1 - dRiver / 11.5);
    const smooth = t * t * (3 - 2 * t);
    h = THREE.MathUtils.lerp(h, -2.55, smooth);
  }

  // Dramatic Mesopotamian sandstone mesas around the valley perimeter
  if (r > 52) {
    const edge = (r - 52) / 24;
    const mesa = Math.min(1, edge * edge) * (8.5 + Math.sin(Math.atan2(z, x) * 6) * 2.4);
    h += mesa;
  }

  return h;
}

function createSkyDome() {
  const geo = new THREE.SphereGeometry(320, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x2d68a8) },
      midColor: { value: new THREE.Color(0x8bbde0) },
      horizonColor: { value: new THREE.Color(0xf6d7a7) },
      sunDir: { value: new THREE.Vector3(0.55, 0.42, -0.72).normalize() },
      sunIntensity: { value: 1.0 },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 horizonColor;
      uniform vec3 sunDir;
      uniform float sunIntensity;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float y = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.28, y));
        col = mix(col, topColor, smoothstep(0.24, 0.85, y));
        float sunAmt = max(dot(dir, sunDir), 0.0);
        col += vec3(1.0, 0.88, 0.62) * pow(sunAmt, 14.0) * 0.42 * sunIntensity;
        col += vec3(1.0, 0.96, 0.84) * pow(sunAmt, 140.0) * 0.95 * sunIntensity;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

function createDatePalm(scale = 1.0, lean = 0.14) {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7b5636, roughness: 0.92 });
  const frondMat = new THREE.MeshStandardMaterial({ color: 0x3b7a36, roughness: 0.78, side: THREE.DoubleSide });
  const dateMat = new THREE.MeshStandardMaterial({ color: 0xc97b22, roughness: 0.5 });

  const segs = 7;
  let cx = 0, cy = 0;
  for (let i = 0; i < segs; i++) {
    const h = 0.95 * scale;
    const rTop = (0.24 - i * 0.018) * scale;
    const rBot = (0.28 - i * 0.018) * scale;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 7), trunkMat);
    const tilt = lean * (i / segs);
    seg.position.set(cx + Math.sin(tilt) * h * 0.4, cy + h * 0.5, 0);
    seg.rotation.z = -tilt;
    seg.castShadow = true;
    g.add(seg);
    cx += Math.sin(tilt) * h * 0.75;
    cy += Math.cos(tilt) * h * 0.92;
  }

  // Crown of arched palm fronds
  const crown = new THREE.Group();
  crown.position.set(cx, cy, 0);
  const frondCount = 9;
  for (let i = 0; i < frondCount; i++) {
    const ang = (i / frondCount) * Math.PI * 2 + (i % 2) * 0.15;
    const fg = new THREE.Group();
    fg.rotation.y = ang;
    const leaf1 = new THREE.Mesh(new THREE.ConeGeometry(0.42 * scale, 2.3 * scale, 4), frondMat);
    leaf1.rotation.z = -Math.PI * 0.36;
    leaf1.position.set(1.0 * scale, 0.25 * scale, 0);
    leaf1.scale.set(0.32, 1, 1.15);
    leaf1.castShadow = true;
    fg.add(leaf1);

    const leaf2 = new THREE.Mesh(new THREE.ConeGeometry(0.34 * scale, 1.6 * scale, 4), frondMat);
    leaf2.rotation.z = -Math.PI * 0.62;
    leaf2.position.set(2.15 * scale, -0.18 * scale, 0);
    leaf2.scale.set(0.28, 1, 1.0);
    fg.add(leaf2);
    crown.add(fg);
  }

  // Clusters of golden dates under the crown
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const cluster = new THREE.Mesh(new THREE.SphereGeometry(0.22 * scale, 7, 6), dateMat);
    cluster.position.set(Math.cos(a) * 0.32 * scale, -0.26 * scale, Math.sin(a) * 0.32 * scale);
    cluster.scale.set(0.85, 1.3, 0.85);
    crown.add(cluster);
  }
  g.add(crown);
  return g;
}

function createBiblicalBuilder({ robeColor = 0x7e5a3b, tunicColor = 0xc8a472, headCloth = 0xe8dbc3, tool = 'trowel', scale = 1.0 } = {}) {
  const g = new THREE.Group();
  const robeMat = new THREE.MeshStandardMaterial({ color: robeColor, roughness: 0.88 });
  const tunicMat = new THREE.MeshStandardMaterial({ color: tunicColor, roughness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc9966b, roughness: 0.72 });
  const clothMat = new THREE.MeshStandardMaterial({ color: headCloth, roughness: 0.82 });
  const beardMat = new THREE.MeshStandardMaterial({ color: 0x2a1d14, roughness: 0.9 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.38, 1.18, 10), robeMat);
  body.position.y = 0.62;
  body.castShadow = true;
  g.add(body);

  const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.3, 0.16, 10), tunicMat);
  sash.position.y = 0.84;
  g.add(sash);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), skinMat);
  head.position.y = 1.44;
  head.castShadow = true;
  g.add(head);

  const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.23, 0.15, 10), clothMat);
  wrap.position.y = 1.54;
  g.add(wrap);

  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.2, 8), beardMat);
  beard.rotation.x = Math.PI;
  beard.position.set(0, 1.31, 0.12);
  g.add(beard);

  // Arms
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.56, 7), robeMat);
    arm.position.set(s * 0.31, 0.98, 0.06);
    arm.rotation.z = s * 0.28;
    arm.rotation.x = -0.35;
    g.add(arm);
  }

  if (tool === 'staff') {
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 1.85, 6), new THREE.MeshStandardMaterial({ color: 0x5c3c20, roughness: 0.9 }));
    staff.position.set(0.36, 0.95, 0.16);
    g.add(staff);
  } else if (tool === 'brick') {
    const brick = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.13, 0.18), new THREE.MeshStandardMaterial({ color: 0xb85e38, roughness: 0.85 }));
    brick.position.set(0, 0.95, 0.32);
    g.add(brick);
  }

  g.scale.setScalar(scale);
  return g;
}

function createHorse({ name, coat, mane, sock }) {
  const g = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: coat, roughness: 0.72 });
  const maneMat = new THREE.MeshStandardMaterial({ color: mane, roughness: 0.88 });
  const sockMat = new THREE.MeshStandardMaterial({ color: sock, roughness: 0.8 });
  const saddleMat = new THREE.MeshStandardMaterial({ color: 0x8f2d24, roughness: 0.78 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd9a84e, roughness: 0.45, metalness: 0.35 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.05, 8, 12), coatMat);
  body.rotation.z = Math.PI * 0.5;
  body.position.set(0, 1.24, 0);
  body.castShadow = true;
  g.add(body);

  // Woven desert saddle blanket
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.88), saddleMat);
  blanket.position.set(-0.04, 1.56, 0);
  g.add(blanket);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.04, 0.9), goldMat);
  trim.position.set(-0.04, 1.5, 0);
  g.add(trim);

  const neckPivot = new THREE.Group();
  neckPivot.position.set(0.68, 1.42, 0);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.27, 0.78, 9), coatMat);
  neck.rotation.z = -0.52;
  neck.position.set(0.18, 0.26, 0);
  neck.castShadow = true;
  neckPivot.add(neck);

  const maneMesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.68, 0.09), maneMat);
  maneMesh.rotation.z = -0.52;
  maneMesh.position.set(0.05, 0.33, 0);
  neckPivot.add(maneMesh);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.26, 0.24), coatMat);
  head.position.set(0.56, 0.56, 0);
  head.rotation.z = -0.25;
  head.castShadow = true;
  neckPivot.add(head);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 5), coatMat);
    ear.position.set(0.42, 0.74, s * 0.08);
    neckPivot.add(ear);
  }
  g.add(neckPivot);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.85, 6), maneMat);
  tail.position.set(-0.92, 1.12, 0);
  tail.rotation.z = 0.32;
  g.add(tail);

  const legs = [];
  const legPos = [
    [0.52, 0.55, 0.22],
    [0.52, 0.55, -0.22],
    [-0.56, 0.55, 0.22],
    [-0.56, 0.55, -0.22],
  ];
  for (const [lx, ly, lz] of legPos) {
    const lp = new THREE.Group();
    lp.position.set(lx, 0.96, lz);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.58, 7), coatMat);
    upper.position.y = -0.28;
    upper.castShadow = true;
    lp.add(upper);
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.42, 7), sockMat);
    lower.position.y = -0.74;
    lp.add(lower);
    g.add(lp);
    legs.push(lp);
  }

  g.userData = {
    kind: 'horse',
    name,
    label: name,
    mountPrompt: `Mount ${name}`,
    legs,
    neckPivot,
    tail,
    seatY: 1.58,
    speed: 10.6,
    gallopSpeed: 16.0,
    ridden: false,
    jumpY: 0,
    homeX: 0,
    homeZ: 0,
    phase: 0,
  };
  return g;
}

function createDonkey({ name, coat = 0x8f8a82, belly = 0xd6cfc2, blanketColor = 0xb8522e }) {
  const g = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: coat, roughness: 0.85 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: belly, roughness: 0.88 });
  const maneMat = new THREE.MeshStandardMaterial({ color: 0x3a322c, roughness: 0.92 });
  const blanketMat = new THREE.MeshStandardMaterial({ color: blanketColor, roughness: 0.82 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xe3b95c, roughness: 0.55 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.82, 7, 10), coatMat);
  body.rotation.z = Math.PI * 0.5;
  body.position.set(0, 0.95, 0);
  body.castShadow = true;
  g.add(body);

  // Woven desert saddle blanket
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.68), blanketMat);
  blanket.position.set(-0.02, 1.22, 0);
  g.add(blanket);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.035, 0.7), trimMat);
  trim.position.set(-0.02, 1.17, 0);
  g.add(trim);

  const neckPivot = new THREE.Group();
  neckPivot.position.set(0.52, 1.1, 0);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.21, 0.56, 8), coatMat);
  neck.rotation.z = -0.58;
  neck.position.set(0.14, 0.18, 0);
  neck.castShadow = true;
  neckPivot.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.2), coatMat);
  head.position.set(0.42, 0.4, 0);
  head.rotation.z = -0.25;
  head.castShadow = true;
  neckPivot.add(head);

  const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.19), bellyMat);
  muzzle.position.set(0.64, 0.35, 0);
  neckPivot.add(muzzle);

  // Iconic long desert donkey ears!
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.36, 5), coatMat);
    ear.position.set(0.29, 0.64, s * 0.09);
    ear.rotation.x = s * 0.24;
    ear.rotation.z = 0.18;
    neckPivot.add(ear);
  }
  g.add(neckPivot);

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.55, 5), maneMat);
  tail.position.set(-0.7, 0.85, 0);
  tail.rotation.z = 0.3;
  g.add(tail);

  const legs = [];
  const legPos = [
    [0.38, 0.72, 0.17],
    [0.38, 0.72, -0.17],
    [-0.4, 0.72, 0.17],
    [-0.4, 0.72, -0.17],
  ];
  for (const [lx, ly, lz] of legPos) {
    const lp = new THREE.Group();
    lp.position.set(lx, ly, lz);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.052, 0.74, 7), coatMat);
    leg.position.y = -0.36;
    leg.castShadow = true;
    lp.add(leg);
    g.add(lp);
    legs.push(lp);
  }

  g.userData = {
    kind: 'donkey',
    name,
    label: name,
    mountPrompt: `Ride ${name}`,
    legs,
    neckPivot,
    tail,
    seatY: 1.24,
    speed: 8.8,
    gallopSpeed: 13.0,
    ridden: false,
    jumpY: 0,
    homeX: 0,
    homeZ: 0,
    phase: 0,
  };
  return g;
}

function createSoaringBird() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xf6efe0, roughness: 0.55 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), mat);
  body.scale.set(1.6, 0.75, 0.85);
  g.add(body);
  const wingGeo = new THREE.BoxGeometry(0.18, 0.03, 0.65);
  const wingL = new THREE.Mesh(wingGeo, mat);
  wingL.position.set(0, 0.02, 0.34);
  const wingR = new THREE.Mesh(wingGeo, mat);
  wingR.position.set(0, 0.02, -0.34);
  g.add(wingL, wingR);
  g.userData = { wingL, wingR };
  return g;
}

export function buildLevel4World(scene, player, audio) {
  scene.fog = new THREE.FogExp2(0xead1a8, 0.0062);

  // ---- 1. Sky & Warm Mesopotamian Sunlight ----
  const skyDome = createSkyDome();
  scene.add(skyDome);

  const hemiLight = new THREE.HemisphereLight(0xfff1d6, 0xb88a58, 0.86);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffe5b0, 1.95);
  sunLight.position.set(55, 48, -68);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 210;
  const sc = 78;
  sunLight.shadow.camera.left = -sc;
  sunLight.shadow.camera.right = sc;
  sunLight.shadow.camera.top = sc;
  sunLight.shadow.camera.bottom = -sc;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // ---- 2. Sunlit Plain of Shinar Terrain ----
  const tSize = 340; // v25: extended so the wider walkable area (radius 132) stays on solid terrain
  const tSegs = 200;
  const tGeo = new THREE.PlaneGeometry(tSize, tSize, tSegs, tSegs);
  tGeo.rotateX(-Math.PI * 0.5);
  const pos = tGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cSand = new THREE.Color(0xdcb87e);
  const cOchre = new THREE.Color(0xc4935a);
  const cGrass = new THREE.Color(0x5f8c47);
  const cMesa = new THREE.Color(0xa66a42);
  const cMud = new THREE.Color(0x8e724c);
  const tmpC = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = getTerrainHeight(x, z);
    pos.setY(i, y);

    const dRiver = Math.abs(x - getRiverCenterX(z));
    const r = Math.hypot(x, z);
    if (y < WATER_LEVEL + 0.15) {
      tmpC.copy(cMud);
    } else if (dRiver < 16.5) {
      const f = Math.max(0, 1 - (dRiver - 5.5) / 11);
      tmpC.copy(cSand).lerp(cGrass, Math.min(1, f * 0.85));
    } else if (r > 54) {
      tmpC.copy(cOchre).lerp(cMesa, Math.min(1, (r - 54) / 16));
    } else {
      const blend = 0.5 + 0.5 * Math.sin(x * 0.08 + z * 0.07);
      tmpC.copy(cSand).lerp(cOchre, blend * 0.36);
    }
    colors[i * 3] = tmpC.r;
    colors[i * 3 + 1] = tmpC.g;
    colors[i * 3 + 2] = tmpC.b;
  }
  tGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  tGeo.computeVertexNormals();
  const terrainMesh = new THREE.Mesh(
    tGeo,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0.02 })
  );
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  // ---- 3. Euphrates River Water Plane ----
  const waterGeo = new THREE.PlaneGeometry(340, 340, 1, 1);
  waterGeo.rotateX(-Math.PI * 0.5);
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x2b86a8,
    roughness: 0.18,
    metalness: 0.22,
    transparent: true,
    opacity: 0.86,
  });
  const waterPlane = new THREE.Mesh(waterGeo, waterMat);
  waterPlane.position.y = WATER_LEVEL;
  scene.add(waterPlane);

  // ---- 4. THE TOWER OF BABEL — Monumental Terraced Brick Ziggurat ----
  const zigguratGroup = new THREE.Group();
  const zBaseY = getTerrainHeight(0, -4) - 0.15;
  zigguratGroup.position.set(0, zBaseY, -4);

  const brickMat = new THREE.MeshStandardMaterial({ color: 0xc27a48, roughness: 0.86 });
  const brickDarkMat = new THREE.MeshStandardMaterial({ color: 0x9e5832, roughness: 0.88 });
  const mudPlasterMat = new THREE.MeshStandardMaterial({ color: 0xd9a86c, roughness: 0.84 });
  const bitumenMat = new THREE.MeshStandardMaterial({ color: 0x1c1816, roughness: 0.25, metalness: 0.15 });
  const timberMat = new THREE.MeshStandardMaterial({ color: 0x6e4726, roughness: 0.9 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xc4a46b, roughness: 0.95 });

  // 5 stepped monumental tiers rising ~22m skyward
  const tiers = [
    { w: 23.0, h: 4.4, y: 2.2 },
    { w: 18.2, h: 4.3, y: 6.55 },
    { w: 13.8, h: 4.2, y: 10.8 },
    { w: 9.8, h: 4.1, y: 14.95 },
    { w: 6.4, h: 3.8, y: 18.9 },
  ];

  const colliders = [];
  for (let ti = 0; ti < tiers.length; ti++) {
    const t = tiers[ti];
    const half = t.w * 0.5;
    colliders.push({
      minX: -half, maxX: half,
      minZ: -4 - half, maxZ: -4 + half,
      bottomY: zBaseY + t.y - t.h * 0.5,
      topY: zBaseY + t.y + t.h * 0.5,
    });
    const mat = ti % 2 === 0 ? brickMat : mudPlasterMat;
    const block = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.w), mat);
    block.position.y = t.y;
    block.castShadow = true;
    block.receiveShadow = true;
    zigguratGroup.add(block);

    // Dark bitumen mortar trim bands around each tier
    const band = new THREE.Mesh(new THREE.BoxGeometry(t.w + 0.18, 0.26, t.w + 0.18), bitumenMat);
    band.position.y = t.y + t.h * 0.46;
    zigguratGroup.add(band);

    // Vertical Mesopotamian buttress pilasters along all 4 faces
    const pCount = Math.max(3, Math.floor(t.w / 3.2));
    for (let side = 0; side < 4; side++) {
      for (let pi = 0; pi < pCount; pi++) {
        const frac = (pi / (pCount - 1) - 0.5) * (t.w - 2.2);
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.65, t.h - 0.3, 0.42), brickDarkMat);
        pil.position.y = t.y;
        if (side === 0) pil.position.set(frac, t.y, t.w * 0.5 + 0.14);
        else if (side === 1) pil.position.set(frac, t.y, -t.w * 0.5 - 0.14);
        else if (side === 2) { pil.position.set(t.w * 0.5 + 0.14, t.y, frac); pil.rotation.y = Math.PI * 0.5; }
        else { pil.position.set(-t.w * 0.5 - 0.14, t.y, frac); pil.rotation.y = Math.PI * 0.5; }
        zigguratGroup.add(pil);
      }
    }
  }

  // Monumental climbable south staircase ascending Tier 1 -> Tier 2 -> Tier 3 -> Tier 4 -> Tier 5
  const stairStarts = [
    { zBot: 11.6, zTop: 9.2, yBot: 0, yTop: 4.4, steps: 8 },
    { zBot: 9.2, zTop: 7.0, yBot: 4.4, yTop: 8.7, steps: 8 },
    { zBot: 7.0, zTop: 5.0, yBot: 8.7, yTop: 12.9, steps: 7 },
    { zBot: 5.0, zTop: 3.3, yBot: 12.9, yTop: 17.0, steps: 7 },
  ];
  for (const st of stairStarts) {
    for (let si = 0; si < st.steps; si++) {
      const f = (si + 1) / st.steps;
      const syTop = st.yBot + f * (st.yTop - st.yBot);
      const sz = THREE.MathUtils.lerp(st.zBot, st.zTop, f);
      const sd = Math.abs(st.zBot - st.zTop) / st.steps + 0.35;
      const sh = Math.max(0.55, syTop - st.yBot);
      const stepMesh = new THREE.Mesh(new THREE.BoxGeometry(3.4, sh, sd), brickDarkMat);
      stepMesh.position.set(0, st.yBot + sh * 0.5, sz);
      stepMesh.castShadow = true; stepMesh.receiveShadow = true;
      zigguratGroup.add(stepMesh);
      colliders.push({
        minX: -1.75, maxX: 1.75,
        minZ: -4 + sz - sd * 0.5, maxZ: -4 + sz + sd * 0.5,
        bottomY: zBaseY + st.yBot, topY: zBaseY + syTop,
      });
    }
  }

  // Unfinished jagged summit bricks & skyward timber hoisting cranes
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const bh = 1.0 + (i % 3) * 0.75;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.15, bh, 1.15), i % 2 === 0 ? brickDarkMat : brickMat);
    pillar.position.set(Math.cos(a) * 2.25, 20.8 + bh * 0.5, Math.sin(a) * 2.25);
    pillar.castShadow = true;
    zigguratGroup.add(pillar);
  }

  // 2 tall timber hoisting cranes on the upper tiers
  for (const [cx, cy, cz, ry] of [[3.2, 17.0, 2.8, 0.6], [-2.5, 20.8, -1.8, -2.2]]) {
    const crane = new THREE.Group();
    crane.position.set(cx, cy, cz);
    crane.rotation.y = ry;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 5.2, 6), timberMat);
    mast.position.y = 2.6;
    crane.add(mast);
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 5.0, 6), timberMat);
    boom.position.set(1.6, 4.7, 0);
    boom.rotation.z = -0.95;
    crane.add(boom);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.2, 5), ropeMat);
    rope.position.set(3.2, 4.2, 0);
    crane.add(rope);
    const sling = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.5, 0.65), brickDarkMat);
    sling.position.set(3.2, 2.5, 0);
    crane.add(sling);
    zigguratGroup.add(crane);
  }

  // Grand Monumental South Staircase leading up the front face
  const stairGroup = new THREE.Group();
  const stepCount = 16;
  for (let i = 0; i < stepCount; i++) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.42, 0.9), brickDarkMat);
    st.position.set(0, 0.25 + i * 0.41, 15.8 - i * 0.44);
    st.castShadow = true;
    st.receiveShadow = true;
    stairGroup.add(st);
  }
  for (const s of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.65, 3.6, 7.6), brickMat);
    wall.position.set(s * 2.35, 2.0, 12.6);
    wall.rotation.x = 0.62;
    stairGroup.add(wall);
  }
  zigguratGroup.add(stairGroup);

  // Spiraling external timber scaffolding ramps along the east & west faces
  for (const [rx, ry, rz, rotY, tilt] of [
    [10.8, 3.5, 0, Math.PI * 0.5, 0.28],
    [-8.6, 7.8, 0, -Math.PI * 0.5, 0.3],
    [0, 12.1, -6.6, 0, 0.32],
  ]) {
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.35, 1.8), timberMat);
    ramp.position.set(rx, ry, rz);
    ramp.rotation.y = rotY;
    ramp.rotation.z = tilt;
    ramp.castShadow = true;
    zigguratGroup.add(ramp);
  }

  // Timber scaffolding poles around lower tiers
  for (const [px, pz, ph] of [[12.1, 7.5, 8.5], [12.1, -4.5, 8.5], [-12.1, 6.2, 8.5], [-12.1, -5.8, 8.5], [7.8, 12.1, 8.5], [-7.8, 12.1, 8.5]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, ph, 6), timberMat);
    pole.position.set(px, ph * 0.5, pz);
    zigguratGroup.add(pole);
  }

  // Stacked baked-brick pallets around the base courtyard
  for (const [bx, bz] of [[9.5, 12.2], [-9.8, 11.4], [13.2, 3.5], [-13.4, -2.5]]) {
    const pallet = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.9, 1.25), brickDarkMat);
    pallet.position.set(bx, 0.48, bz);
    pallet.castShadow = true;
    zigguratGroup.add(pallet);
  }

  scene.add(zigguratGroup);

  // ---- 5. Smoking Brick Kilns & Bitumen/Tar Pits (Genesis 11:3) at (20, 10) ----
  const smokePuffs = [];
  const kilnMat = new THREE.MeshStandardMaterial({ color: 0x9c5534, roughness: 0.92 });
  const emberMat = new THREE.MeshStandardMaterial({ color: 0xff6a1a, emissive: 0xff4500, emissiveIntensity: 1.8 });
  const smokeMat = new THREE.MeshStandardMaterial({ color: 0x6b6058, transparent: true, opacity: 0.42, roughness: 1.0 });

  for (const [kx, kz] of [[18.5, 8.5], [22.2, 10.6], [19.8, 13.4]]) {
    const ky = getTerrainHeight(kx, kz);
    const kiln = new THREE.Group();
    kiln.position.set(kx, ky, kz);

    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.85, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), kilnMat);
    dome.scale.set(1, 1.3, 1);
    dome.castShadow = true;
    kiln.add(dome);

    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 1.35, 10), kilnMat);
    chimney.position.y = 2.4;
    kiln.add(chimney);

    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.9, 0.5), emberMat);
    mouth.position.set(-1.55, 0.48, 0.4);
    mouth.rotation.y = 0.3;
    kiln.add(mouth);

    scene.add(kiln);
    colliders.push({ minX: kx - 1.9, maxX: kx + 1.9, minZ: kz - 1.9, maxZ: kz + 1.9, bottomY: ky, topY: ky + 3.2 });

    for (let p = 0; p < 3; p++) {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.48, 0), smokeMat);
      puff.userData = { baseX: kx, baseY: ky + 3.1, baseZ: kz, phase: p * 1.1 + kx * 0.2 };
      scene.add(puff);
      smokePuffs.push(puff);
    }
  }

  // Dark glistening Bitumen / Tar Mixing Vats beside the kilns
  for (const [vx, vz] of [[15.8, 11.2], [17.4, 14.5]]) {
    const vy = getTerrainHeight(vx, vz);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.55, 0.65, 14, 1, true), brickDarkMat);
    rim.position.set(vx, vy + 0.32, vz);
    scene.add(rim);
    const tar = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 0.42, 14), bitumenMat);
    tar.position.set(vx, vy + 0.26, vz);
    scene.add(tar);
  }

  // ---- 6. Builders' Camp, Nomad Tents & Drafting Table at (-14, 16) ----
  const tentColors = [0xd9b98b, 0xb85a36, 0x9c7b52];
  for (const [idx, [tx, tz, ry]] of [[-16.5, 16.5, 0.4], [-11.5, 18.2, -0.5], [15.5, -13.5, -1.1]].entries()) {
    const ty = getTerrainHeight(tx, tz);
    const tent = new THREE.Group();
    tent.position.set(tx, ty, tz);
    tent.rotation.y = ry;
    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(2.6, 2.5, 4),
      new THREE.MeshStandardMaterial({ color: tentColors[idx % tentColors.length], roughness: 0.9, side: THREE.DoubleSide })
    );
    canopy.position.y = 1.65;
    canopy.rotation.y = Math.PI * 0.25;
    canopy.castShadow = true;
    tent.add(canopy);
    for (const sx of [-1.45, 1.45]) {
      for (const sz of [-1.45, 1.45]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 5), timberMat);
        p.position.set(sx, 0.8, sz);
        tent.add(p);
      }
    }
    scene.add(tent);
  }

  // Architectural Drafting Table at Eastern Terrace (14, -12)
  const dtY = getTerrainHeight(14, -12);
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 1.25), timberMat);
  tableTop.position.set(14, dtY + 0.98, -12);
  tableTop.castShadow = true;
  scene.add(tableTop);
  const scroll = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.88), new THREE.MeshStandardMaterial({ color: 0xf2e2bf, roughness: 0.8 }));
  scroll.position.set(14, dtY + 1.07, -12);
  scene.add(scroll);

  // Stylized Builder NPCs around camp, kilns, and ziggurat
  const builderSpecs = [
    { x: -13.5, z: 14.2, ry: 0.8, robe: 0x7a4e32, tool: 'staff' },
    { x: 18.0, z: 9.8, ry: -0.9, robe: 0x5c4a38, tool: 'brick' },
    { x: 13.2, z: -10.8, ry: -0.4, robe: 0x455a6e, tool: 'staff' },
    { x: 2.8, z: 11.2, ry: -2.7, robe: 0x8a5234, tool: 'brick' },
    { x: -3.2, z: 6.4, ry: 0.5, robe: 0x6b5638, tool: 'brick' },
  ];
  for (const b of builderSpecs) {
    const npc = createBiblicalBuilder({ robeColor: b.robe, tool: b.tool });
    npc.position.set(b.x, getTerrainHeight(b.x, b.z), b.z);
    npc.rotation.y = b.ry;
    scene.add(npc);
  }

  // ---- 7. Date Palm Groves along the Euphrates & Oasis Pockets ----
  let seed = 4207;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 38; i++) {
    const z = -52 + rand() * 104;
    const rx = getRiverCenterX(z);
    const side = i < 28 ? (rand() > 0.3 ? 1 : -1) : 0;
    let x;
    if (i < 28) {
      x = rx + side * (8.5 + rand() * 8.5);
    } else {
      // Scattered oasis palms across the east/south plain
      const a = rand() * Math.PI * 2;
      const dist = 26 + rand() * 20;
      x = Math.cos(a) * dist;
    }
    if (Math.hypot(x, z + 4) < 18) continue;
    const y = getTerrainHeight(x, z);
    if (y < WATER_LEVEL + 0.35) continue;
    const palm = createDatePalm(0.85 + rand() * 0.48, 0.08 + rand() * 0.16);
    palm.position.set(x, y, z);
    palm.rotation.y = rand() * Math.PI * 2;
    scene.add(palm);
  }

  // Sun-baked sandstone boulders
  const rockMat = new THREE.MeshStandardMaterial({ color: 0xb08256, roughness: 0.94 });
  for (let i = 0; i < 28; i++) {
    const a = rand() * Math.PI * 2;
    const dist = 24 + rand() * 34;
    const x = Math.cos(a) * dist;
    const z = Math.sin(a) * dist;
    const y = getTerrainHeight(x, z);
    if (y < WATER_LEVEL + 0.4) continue;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65 + rand() * 1.15, 0), rockMat);
    rock.position.set(x, y + 0.25, z);
    rock.scale.set(1.2, 0.72, 1.0);
    rock.rotation.set(rand(), rand(), rand());
    rock.castShadow = true;
    scene.add(rock);
  }

  // ---- 8. Sky Wildlife: 4 Soaring Desert Doves/Hawks ----
  const skyBirds = [];
  for (let i = 0; i < 4; i++) {
    const b = createSoaringBird();
    b.userData.orbitR = 17 + (i % 2) * 9;
    b.userData.orbitY = 18 + (i % 3) * 3.2;
    b.userData.phase = i * Math.PI * 0.5;
    scene.add(b);
    skyBirds.push(b);
  }

  // ---- 9. ALL 7 Ground Animals Registered as Ridable Mounts (3 Horses + 4 Desert Donkeys) ----
  const mounts = [];

  const horseSpecs = [
    { name: 'Arabian Bay Horse', coat: 0x7a3d1e, mane: 0x22130b, sock: 0xe6dac5, x: -16, z: 26 },
    { name: 'Desert Ivory Horse', coat: 0xf0e8d8, mane: 0xd9cbb2, sock: 0xd6c7ac, x: 16, z: 20 },
    { name: 'Sunlit Palomino Horse', coat: 0xd19a47, mane: 0xf5ebd2, sock: 0xf0e6d0, x: 24, z: -8 },
  ];
  for (let i = 0; i < horseSpecs.length; i++) {
    const s = horseSpecs[i];
    const h = createHorse(s);
    h.position.set(s.x, getTerrainHeight(s.x, s.z), s.z);
    h.userData.homeX = s.x;
    h.userData.homeZ = s.z;
    h.userData.phase = i * 2.1;
    scene.add(h);
    mounts.push(h);
  }

  const donkeySpecs = [
    { name: 'Desert Donkey', coat: 0x8f8880, belly: 0xd9d2c5, blanketColor: 0xb84828, x: -20, z: 14 },
    { name: 'Shinar Pack Donkey', coat: 0x7a6b5c, belly: 0xcfc4b4, blanketColor: 0x3a6a8c, x: 12, z: 14 },
    { name: 'Oasis Donkey', coat: 0xa19484, belly: 0xe3dacb, blanketColor: 0xc48b2b, x: -22, z: -4 },
    { name: 'Kiln Mule', coat: 0x6e5a48, belly: 0xc4b5a2, blanketColor: 0x7d3a58, x: 22, z: 2 },
  ];
  for (let i = 0; i < donkeySpecs.length; i++) {
    const s = donkeySpecs[i];
    const d = createDonkey(s);
    d.position.set(s.x, getTerrainHeight(s.x, s.z), s.z);
    d.userData.homeX = s.x;
    d.userData.homeZ = s.z;
    d.userData.phase = 1.0 + i * 1.55;
    scene.add(d);
    mounts.push(d);
  }

  function animateMountGait(m, dt, el, moving, galloping, airborne) {
    const u = m.userData;
    if (!u || !u.legs) return;
    if (airborne) {
      u.legs[0].rotation.z = 0.45;
      u.legs[1].rotation.z = 0.35;
      u.legs[2].rotation.z = -0.38;
      u.legs[3].rotation.z = -0.32;
      return;
    }
    const freq = moving ? (galloping ? 13.5 : 7.5) : 1.4;
    const amp = moving ? (galloping ? 0.52 : 0.32) : 0.03;
    const ph = u.phase || 0;
    u.legs[0].rotation.z = Math.sin(el * freq + ph) * amp;
    u.legs[1].rotation.z = Math.sin(el * freq + Math.PI + ph) * amp;
    u.legs[2].rotation.z = Math.sin(el * freq + Math.PI * 0.8 + ph) * amp;
    u.legs[3].rotation.z = Math.sin(el * freq + Math.PI * 1.8 + ph) * amp;
    if (u.neckPivot) {
      u.neckPivot.rotation.z = moving ? Math.sin(el * freq * 0.5) * 0.08 : Math.sin(el * 1.2 + ph) * 0.05;
    }
    if (u.tail) {
      u.tail.rotation.z = 0.3 + Math.sin(el * (moving ? 7 : 2.2) + ph) * 0.14;
    }
  }

  function releaseMount(m) {
    if (!m || !m.userData) return;
    m.userData.ridden = false;
    m.userData.homeX = m.position.x;
    m.userData.homeZ = m.position.z;
    m.position.y = getTerrainHeight(m.position.x, m.position.z);
  }

  // ---- 10. 12 Auto-Collecting Blessings (Palm Dates, Honey Figs, River Olives) ----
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
    { name: 'Palm Dates', color: 0xd98a2b, glow: 0xffc66e },
    { name: 'Honey Figs', color: 0x7f4296, glow: 0xc27ef0 },
    { name: 'River Olives', color: 0x6f8c38, glow: 0xb0db5c },
  ];

  const harvestCoords = [
    [-22, 24], [-25, 8], [-24, -12], [-18, -24],
    [-4, -26], [12, -22], [24, -14], [28, 2],
    [24, 18], [10, 24], [-6, 26], [-12, 6],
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
        emissiveIntensity: 0.52,
        roughness: 0.35,
      })
    );
    orb.castShadow = true;
    grp.add(orb);

    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.56, 16),
      new THREE.MeshBasicMaterial({ color: type.glow, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
    );
    halo.rotation.x = -Math.PI * 0.5;
    halo.position.y = -0.68;
    grp.add(halo);

    scene.add(grp);
    harvests.push({ group: grp, orb, type, x: hx, z: hz, baseY: hy, phase: i * 0.9, regrowAt: 0 });
  }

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

  // ---- 11. Epilogue Visual Props (Hidden during normal play) ----
  // Towering Radiant Pillar of Golden Light descending over the Ziggurat summit
  const pillarGroup = new THREE.Group();
  pillarGroup.position.set(0, zBaseY + 20, -4);
  pillarGroup.visible = false;

  const outerBeamMat = new THREE.MeshBasicMaterial({
    color: 0xffe296,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const outerBeam = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 7.6, 120, 24, 1, true), outerBeamMat);
  outerBeam.position.y = 55;
  pillarGroup.add(outerBeam);

  const coreBeamMat = new THREE.MeshBasicMaterial({
    color: 0xfff8dc,
    transparent: true,
    opacity: 0.58,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const coreBeam = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 3.0, 120, 18, 1, true), coreBeamMat);
  coreBeam.position.y = 55;
  pillarGroup.add(coreBeam);

  const crownRingMat = new THREE.MeshBasicMaterial({
    color: 0xffd570,
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const crownRing = new THREE.Mesh(new THREE.RingGeometry(5.5, 11.5, 32), crownRingMat);
  crownRing.rotation.x = -Math.PI * 0.5;
  crownRing.position.y = 1.2;
  pillarGroup.add(crownRing);

  const pillarLight = new THREE.PointLight(0xffdf88, 0, 95);
  pillarLight.position.y = 8;
  pillarGroup.add(pillarLight);
  scene.add(pillarGroup);

  // Glowing Scattering Caravans fanning outward along 4 compass roads during Epilogue Beat 2
  const scatterCaravans = new THREE.Group();
  scatterCaravans.visible = false;
  const caravanItems = [];
  const compassDirs = [
    { dx: 1, dz: 0.15, color: 0xffcf70 },   // East toward Uz
    { dx: -0.9, dz: 0.4, color: 0x8ad8ff }, // West
    { dx: 0.15, dz: 1, color: 0xffa66b },   // South
    { dx: -0.2, dz: -1, color: 0xc2f0a8 },  // North
  ];
  for (let d = 0; d < compassDirs.length; d++) {
    const dir = compassDirs[d];
    for (let j = 0; j < 5; j++) {
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 10, 8),
        new THREE.MeshBasicMaterial({ color: dir.color, transparent: true, opacity: 0.9 })
      );
      scatterCaravans.add(orb);
      caravanItems.push({ mesh: orb, dir, offset: j * 3.8 });
    }
  }
  scene.add(scatterCaravans);

  // ---- 12. World Update Loop ----
  const townsfolkSystem = buildBackgroundTownsfolk(
    scene,
    { id: 4, townsfolkCount: 8, townsfolkStyle: 'babylon_mesopotamia', townsfolkMinRadius: 18, spawn: { x: 0, z: 26 }, points: [{ x: 0, z: 12 }, { x: 20, z: 10 }, { x: -14, z: 16 }] },
    getTerrainHeight,
    WATER_LEVEL,
    [],
    colliders
  );

  function update(dt, elapsed, harvestActive = false) {
    townsfolkSystem.update(dt, elapsed);
    // Kiln smoke puffs
    for (const puff of smokePuffs) {
      const u = puff.userData;
      const cycle = ((elapsed * 0.52 + u.phase) % 3.2) / 3.2;
      puff.position.set(
        u.baseX + Math.sin(elapsed * 0.8 + u.phase) * 0.28,
        u.baseY + cycle * 3.2,
        u.baseZ + Math.cos(elapsed * 0.7 + u.phase) * 0.24
      );
      puff.scale.setScalar(0.65 + cycle * 1.25);
    }

    // Soaring sky birds
    for (const b of skyBirds) {
      const u = b.userData;
      const a = elapsed * 0.3 + u.phase;
      const nx = Math.cos(a) * u.orbitR;
      const nz = -4 + Math.sin(a) * (u.orbitR * 0.78);
      const ny = u.orbitY + Math.sin(elapsed * 1.1 + u.phase) * 1.1;
      const dx = nx - b.position.x;
      const dz = nz - b.position.z;
      b.position.set(nx, ny, nz);
      b.rotation.y = Math.atan2(-dz, dx);
      const flap = Math.sin(elapsed * 10 + u.phase) * 0.52;
      u.wingL.rotation.x = flap;
      u.wingR.rotation.x = -flap;
    }

    // Autonomous wandering for unmounted horses & donkeys
    for (const m of mounts) {
      const u = m.userData;
      if (u.ridden || u.isSummoned) continue;
      const speed = u.kind === 'horse' ? 0.14 : 0.11;
      const rx = u.kind === 'horse' ? 4.8 : 3.2;
      const rz = u.kind === 'horse' ? 4.0 : 2.6;
      const a = elapsed * speed + u.phase;
      const nx = u.homeX + Math.cos(a) * rx;
      const nz = u.homeZ + Math.sin(a * 0.8) * rz;
      const dx = nx - m.position.x;
      const dz = nz - m.position.z;
      m.position.set(nx, getTerrainHeight(nx, nz), nz);
      m.rotation.y = Math.atan2(-dz, dx);
      animateMountGait(m, dt, elapsed, true, false, false);
    }

    // Harvestable Blessings — auto-collect on proximity (~2.8m, walking or riding)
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
    if (harvestActive && findNearestHarvest()) {
      tryPick();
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
    zigguratGroup,
    pillarGroup,
    pillarLight,
    outerBeamMat,
    coreBeamMat,
    crownRing,
    crownRingMat,
    scatterCaravans,
    caravanItems,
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
