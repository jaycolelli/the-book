import * as THREE from 'three';
import { getDeltaCarve, FORK_START_Z } from './headwaters.js';

// Deterministic hash & smooth 2D value noise
function hash2(ix, iz) {
  let n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function noise2D(x, z) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

export function fbm(x, z, octaves = 4) {
  let val = 0;
  let amp = 0.5;
  let freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    val += amp * (noise2D(x * freq, z * freq) * 2 - 1);
    freq *= 2.04;
    amp *= 0.5;
  }
  return val;
}

export const WATER_LEVEL = 0.0;
export const WORLD_RADIUS = 135;

// Meandering River of Eden flowing from the northern waterfall (-z) around the sanctuary toward the south (+z)
export function getRiverCenterX(z) {
  return Math.sin(z * 0.026) * 22 - 18 + Math.cos(z * 0.014 + 0.6) * 8;
}

export function getRiverHalfWidth(z) {
  // Widens slightly into a crystal pool near the northern waterfall (z ~ -58)
  const poolBoost = Math.exp(-Math.pow((z + 56) / 14, 2)) * 6.5;
  return 6.2 + Math.sin(z * 0.04) * 1.1 + poolBoost;
}

// Secondary gentle eastern stream branching off from the river near z = -18
export function getStreamCenterZ(x) {
  return -16 + Math.sin(x * 0.05) * 7 + (x - 10) * 0.22;
}

export function getRiverFactor(x, z) {
  const rx = getRiverCenterX(z);
  const hw = getRiverHalfWidth(z);
  const dist = Math.abs(x - rx);
  let mainF = 0;
  if (z > -66 && z < FORK_START_Z + 4) {
    mainF = Math.max(0, 1 - dist / (hw + 4.5));
    mainF = mainF * mainF * (3 - 2 * mainF);
  }
  // Southern delta basin + four headwater passes count as river too (keeps trees/rocks out of the water)
  if (z > FORK_START_Z - 12) mainF = Math.max(mainF, getDeltaCarve(x, z));
  return mainF;
}

export function getTerrainHeight(x, z) {
  const distFromCenter = Math.hypot(x, z);

  // Base gentle rolling emerald valley hills
  let h = 2.6 + fbm(x * 0.013, z * 0.013, 4) * 5.2 + fbm(x * 0.038 + 11.3, z * 0.038 - 4.7, 3) * 1.15;

  // Sanctuary plateau around the Tree of Life at (0, 0)
  const sanctuaryMask = Math.exp(-Math.pow(distFromCenter / 18, 2));
  h = THREE.MathUtils.lerp(h, 3.6, sanctuaryMask * 0.85);

  // Western sunlit overlook mound at (-46, 8)
  const overlookDist = Math.hypot(x + 46, z - 8);
  h += Math.exp(-Math.pow(overlookDist / 19, 2)) * 5.8;

  // Eastern glade gentle bowl for Tree of Knowledge at (46, -10)
  const gladeDist = Math.hypot(x - 46, z + 10);
  const gladeMask = Math.exp(-Math.pow(gladeDist / 18, 2));
  h = THREE.MathUtils.lerp(h, 3.8, gladeMask * 0.78);

  // Northern waterfall cliff wall behind z = -64
  if (z < -56) {
    const cliffT = THREE.MathUtils.clamp((-56 - z) / 22, 0, 1);
    const cliffSmooth = cliffT * cliffT * (3 - 2 * cliffT);
    h += cliffSmooth * 24.0;
  }

  // Surrounding ring of majestic forested mountains beyond r = 74
  if (distFromCenter > 68) {
    const ringT = THREE.MathUtils.clamp((distFromCenter - 68) / 68, 0, 1);
    const ridgeNoise = 0.65 + 0.55 * (fbm(x * 0.022 + 3.1, z * 0.022 - 7.4, 3) * 0.5 + 0.5);
    h += Math.pow(ringT, 1.65) * 44.0 * ridgeNoise;
  }

  // Carve the River of Eden channel (south of the delta split the single channel gives way to the four headwaters)
  const rx = getRiverCenterX(z);
  const hw = getRiverHalfWidth(z);
  const rDist = Math.abs(x - rx);
  // v28: the single River of Eden stops at the split (FORK_START_Z) so only the FOUR headwaters run south
  if (z > -66 && z < FORK_START_Z + 5) {
    const bankOuter = hw + 7.5;
    if (rDist < bankOuter) {
      const t = 1 - rDist / bankOuter;
      let smooth = t * t * (3 - 2 * t);
      if (z > FORK_START_Z - 1) {
        const f = THREE.MathUtils.clamp((z - (FORK_START_Z - 1)) / 6, 0, 1);
        smooth *= 1 - f * f * (3 - 2 * f);
      }
      const bedDepth = rDist < hw ? -2.2 : THREE.MathUtils.lerp(h, -1.6, smooth);
      h = THREE.MathUtils.lerp(h, bedDepth, smooth);
    }
  }

  // Southern delta: open basin where the River of Eden splits, plus four level valley passes
  // carrying Pishon, Gihon, Tigris and Euphrates BETWEEN the southern mountains (never uphill).
  if (z > FORK_START_Z - 12) {
    const delta = getDeltaCarve(x, z);
    if (delta > 0) {
      const bedY = -1.7;
      if (h > bedY) h = THREE.MathUtils.lerp(h, bedY, delta);
    }
  }

  return h;
}

// Bake a rich organic micro-detail canvas texture so grass/soil never looks flat up close
function createGroundDetailTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#8b997a';
  ctx.fillRect(0, 0, size, size);

  // Soft mossy patches
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 4 + Math.random() * 18;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const bright = Math.random() > 0.45;
    g.addColorStop(0, bright ? 'rgba(175, 195, 130, 0.22)' : 'rgba(65, 82, 48, 0.24)');
    g.addColorStop(1, 'rgba(128, 128, 128, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine blades & soil speckles
  for (let i = 0; i < 7000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(210,225,165,0.16)' : 'rgba(42,56,30,0.18)';
    ctx.fillRect(x, y, 1.5, 3 + Math.random() * 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(36, 36);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildTerrain(scene) {
  const size = 290;
  const segs = 220;
  // v28: keep the original 290m terrain exactly as before, and extend it 40m further south (+z)
  // so the four headwaters can run on toward z ~ 170 between the southern mountains.
  const SOUTH_EXT = 40;
  const geom = new THREE.PlaneGeometry(size, size + SOUTH_EXT, segs, Math.round(segs * (size + SOUTH_EXT) / size));
  geom.rotateX(-Math.PI / 2);
  geom.translate(0, 0, SOUTH_EXT / 2); // shift south (+z): covers z -145 .. +185

  const pos = geom.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const colDeepGrass = new THREE.Color('#346b2c');
  const colLushMeadow = new THREE.Color('#5a983d');
  const colSunlitMoss = new THREE.Color('#80b044');
  const colRiverSand = new THREE.Color('#c7b082');
  const colWetPebble = new THREE.Color('#6d624d');
  const colCliffRock = new THREE.Color('#5a5852');
  const colMountainForest = new THREE.Color('#264628');
  const colGladeMoss = new THREE.Color('#274732');
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = getTerrainHeight(x, z);
    pos.setY(i, y);

    const n = noise2D(x * 0.045 + 2.1, z * 0.045 - 1.7);
    const nFine = noise2D(x * 0.14, z * 0.14);

    // Base rich emerald meadow blend
    tmp.copy(colDeepGrass).lerp(colLushMeadow, THREE.MathUtils.clamp(n * 1.2, 0, 1));
    tmp.lerp(colSunlitMoss, THREE.MathUtils.clamp((nFine - 0.35) * 0.7, 0, 0.5));

    // Sanctuary golden-green moss ring around Tree of Life
    const dCenter = Math.hypot(x, z);
    if (dCenter < 18) {
      tmp.lerp(colSunlitMoss, (1 - dCenter / 18) * 0.35);
    }

    // Eastern mist glade deeper cooler moss
    const dGlade = Math.hypot(x - 46, z + 10);
    if (dGlade < 22) {
      tmp.lerp(colGladeMoss, (1 - dGlade / 22) * 0.55);
    }

    // Mountain slopes rich dark pine-forest floor
    if (y > 11) {
      const mt = THREE.MathUtils.clamp((y - 11) / 14, 0, 1);
      tmp.lerp(colMountainForest, mt * 0.85);
    }

    // Steep rock faces (especially northern waterfall cliff)
    const hdx = getTerrainHeight(x + 1.2, z) - y;
    const hdz = getTerrainHeight(x, z + 1.2) - y;
    const slope = Math.hypot(hdx, hdz) / 1.2;
    if (slope > 0.55) {
      const st = THREE.MathUtils.clamp((slope - 0.55) / 0.55, 0, 1);
      tmp.lerp(colCliffRock, st * 0.9);
    }

    // Riverbank sand & wet riverbed pebbles
    if (y < 1.35) {
      const sandT = THREE.MathUtils.clamp((1.35 - y) / 1.35, 0, 1);
      tmp.lerp(colRiverSand, sandT * 0.82);
    }
    if (y < 0.15) {
      const wetT = THREE.MathUtils.clamp((0.15 - y) / 1.6, 0, 1);
      tmp.lerp(colWetPebble, wetT * 0.9);
    }

    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geom.computeVertexNormals();

  const detailTex = createGroundDetailTexture();
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: detailTex,
    roughness: 0.92,
    metalness: 0.02,
  });

  const mesh = new THREE.Mesh(geom, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  scene.add(mesh);

  return mesh;
}
