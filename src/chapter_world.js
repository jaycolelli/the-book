import * as THREE from 'three';
import { loadBlessings, saveBlessings } from './unlocks.js?v=38';
import {
  BIOME_PROFILES,
  resolveBiomeStyle,
  resolveArchitectureStyle,
  sampleBiomeTerrain,
  colorBiomeVertex,
  buildBedouinRidgeTent,
  addBiomeHorizonAndClouds,
  addEraBuildings,
} from './chapter_biomes.js?v=38';
import { buildChapterNPCs, buildBackgroundTownsfolk } from './chapter_npcs.js?v=38';

// ============================================================================
// THE BOOK — Reusable 3D Biblical Biome & Set-Piece World Generator
// Wide 132m walkable radius, terrain out to 170m, 8 distinct biome profiles,
// era-authentic grounded buildings, every ground animal ridable, 12 Blessings.
// ============================================================================

export const WORLD_RADIUS = 170;
export const WALK_RADIUS = 132;
export const WATER_LEVEL = -0.35;

export function createTerrainSampler(cfg) {
  const b = cfg.biome || {};
  const profileName = resolveBiomeStyle(cfg);
  const seed = (cfg.id || 5) * 1.73;
  const hillAmp = b.hillAmp ?? 2.2;
  const hasRiver = !!b.river;
  const riverXBase = b.riverX ?? -34;
  const riverWidth = b.riverWidth ?? 11.0;

  function getRiverCenterX(z) {
    return riverXBase + Math.sin(z * 0.025 + seed) * 14 + Math.cos(z * 0.012 - seed) * 6;
  }

  function getTerrainHeight(x, z) {
    let h = sampleBiomeTerrain(profileName, x, z, seed, hillAmp, b, cfg);

    // Optional river channel
    if (hasRiver) {
      const rx = getRiverCenterX(z);
      const dist = Math.abs(x - rx);
      if (dist < riverWidth) {
        const t = 1 - dist / riverWidth;
        h -= t * t * 2.55;
      }
    }
    return h;
  }

  return { getTerrainHeight, getRiverCenterX, hasRiver, riverWidth, profileName };
}

function makeMat(color, roughness = 0.88, metalness = 0.05, emissive = 0x000000, emissiveIntensity = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive, emissiveIntensity });
}

// ---- Reusable Ridable Ground Animal Builder ----
function buildAnimalMesh(kind, idx) {
  const g = new THREE.Group();
  const palettes = {
    horse: [0x8b5a34, 0xc2935b, 0x5c3c24, 0xd8c8b0],
    donkey: [0x8d8378, 0x776e65, 0xa09588],
    sheep: [0xf3efe4, 0xeae4d5, 0xf7f4ec],
    camel: [0xc69a5c, 0xb88b4e, 0xd4aa6c],
    ox: [0x6e472b, 0x523622, 0x875c3a],
  };
  const cols = palettes[kind] || palettes.horse;
  const bodyColor = cols[idx % cols.length];
  const bodyMat = makeMat(bodyColor, kind === 'sheep' ? 0.96 : 0.82);
  const darkMat = makeMat(0x2b221a, 0.9);
  const maneMat = makeMat(kind === 'sheep' ? 0x3b3129 : 0x3a2618, 0.9);

  let scale = 1.0;
  let seatY = 1.52;
  let speed = 10.4;
  let gallopSpeed = 15.6;
  let label = 'Horse';

  if (kind === 'donkey') { scale = 0.82; seatY = 1.24; speed = 8.8; gallopSpeed = 13.0; label = 'Desert Donkey'; }
  else if (kind === 'sheep') { scale = 0.62; seatY = 0.92; speed = 7.4; gallopSpeed = 10.8; label = 'Woolly Sheep'; }
  else if (kind === 'camel') { scale = 1.15; seatY = 1.92; speed = 10.8; gallopSpeed = 15.8; label = 'Desert Camel'; }
  else if (kind === 'ox') { scale = 1.05; seatY = 1.52; speed = 8.2; gallopSpeed = 11.8; label = 'Valley Ox'; }
  else { label = 'Wild Horse'; }

  // Torso
  const torsoLen = kind === 'sheep' ? 1.05 : 1.55;
  const torsoRad = kind === 'sheep' ? 0.44 : 0.36;
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(torsoRad * scale, torsoLen * 0.55 * scale, 6, 10), bodyMat);
  torso.rotation.z = Math.PI * 0.5;
  torso.position.y = (kind === 'sheep' ? 0.72 : 1.15) * scale;
  torso.castShadow = true;
  g.add(torso);

  if (kind === 'camel') {
    const hump = new THREE.Mesh(new THREE.SphereGeometry(0.42 * scale, 10, 8), bodyMat);
    hump.scale.set(1.15, 1.0, 0.8);
    hump.position.set(0, 1.52 * scale, 0);
    hump.castShadow = true;
    g.add(hump);
  }

  // Neck & Head
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0.62 * scale, (kind === 'sheep' ? 0.82 : 1.25) * scale, 0);
  const neckLen = kind === 'camel' ? 0.95 : (kind === 'sheep' ? 0.32 : 0.62);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.21 * scale, neckLen * scale, 8), bodyMat);
  neck.position.set(0.18 * scale, neckLen * 0.42 * scale, 0);
  neck.rotation.z = -0.45;
  neckPivot.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.48 * scale, 0.26 * scale, 0.24 * scale), kind === 'sheep' ? darkMat : bodyMat);
  head.position.set(0.42 * scale, (neckLen * 0.78 + 0.08) * scale, 0);
  head.rotation.z = -0.25;
  neckPivot.add(head);

  // Ears or Horns
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(
      new THREE.ConeGeometry(0.06 * scale, (kind === 'donkey' ? 0.34 : 0.18) * scale, 5),
      kind === 'ox' ? makeMat(0xe7dec8, 0.5) : maneMat
    );
    ear.position.set(0.32 * scale, (neckLen * 0.78 + 0.24) * scale, s * 0.12 * scale);
    if (kind === 'ox') ear.rotation.x = s * 0.65;
    neckPivot.add(ear);
  }
  g.add(neckPivot);

  // 4 Legs
  const legH = (kind === 'sheep' ? 0.56 : 0.96) * scale;
  const legOffsets = [
    [0.48 * scale, legH * 0.5, 0.2 * scale],
    [0.48 * scale, legH * 0.5, -0.2 * scale],
    [-0.48 * scale, legH * 0.5, 0.2 * scale],
    [-0.48 * scale, legH * 0.5, -0.2 * scale],
  ];
  // v28: top-pivoted hip groups so each leg swings from the shoulder/hip (not spinning around its middle)
  const legs = legOffsets.map(([lx, ly, lz]) => {
    const hip = new THREE.Group();
    hip.position.set(lx, legH, lz);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075 * scale, 0.055 * scale, legH, 6), kind === 'sheep' ? darkMat : bodyMat);
    leg.position.y = -legH * 0.5;
    leg.castShadow = true;
    hip.add(leg);
    g.add(hip);
    return hip;
  });

  // Tail
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * scale, 0.06 * scale, 0.52 * scale, 6), maneMat);
  tail.position.set(-0.78 * scale, (kind === 'sheep' ? 0.72 : 1.12) * scale, 0);
  tail.rotation.z = 0.35;
  g.add(tail);

  g.userData = {
    kind,
    label,
    legs,
    neckPivot,
    tail,
    seatY,
    speed,
    gallopSpeed,
    ridden: false,
    phase: idx * 1.37,
  };
  return g;
}

// ---- Iconic 3D Set-Piece Builders ----
function extractSetPieceColliders(g, baseY, colliders, spawn) {
  if (!colliders) return;
  g.updateMatrixWorld(true);
  const box = new THREE.Box3();
  const sx = spawn ? spawn.x : -9999;
  const sz = spawn ? spawn.z : -9999;
  g.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.userData && obj.userData.noCollider) return;
    const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    if (mat && ((mat.transparent && (mat.opacity ?? 1) < 0.85) || mat.blending === THREE.AdditiveBlending)) return;
    if (obj.geometry && (obj.geometry.type === 'RingGeometry' || obj.geometry.type === 'CircleGeometry' || obj.geometry.type === 'PlaneGeometry')) return;
    box.setFromObject(obj);
    if (!Number.isFinite(box.min.x) || !Number.isFinite(box.max.x)) return;
    const w = box.max.x - box.min.x;
    const h = box.max.y - box.min.y;
    const d = box.max.z - box.min.z;
    // Skip flat floor tiles/carpets and tiny pebbles/poles
    if (h < 0.30) return;
    if (w < 0.42 && d < 0.42) return;
    // Never trap the player's spawn point inside a collider
    if (sx >= box.min.x - 1.0 && sx <= box.max.x + 1.0 && sz >= box.min.z - 1.0 && sz <= box.max.z + 1.0) return;
    colliders.push({
      minX: box.min.x,
      maxX: box.max.x,
      minZ: box.min.z,
      maxZ: box.max.z,
      bottomY: box.min.y,
      topY: box.max.y,
      isSetPiece: true,
    });
  });
}

function addSetPiece(scene, sp, getTerrainHeight, animatedList, cfg, colliders) {
  const gx = sp.x || 0;
  const gz = sp.z || 0;
  const gy = getTerrainHeight(gx, gz);
  const g = new THREE.Group();
  g.position.set(gx, gy, gz);
  if (sp.rotY) g.rotation.y = sp.rotY;

  const stoneMat = makeMat(0xb8a78c, 0.92);
  const darkStoneMat = makeMat(0x7e7262, 0.94);
  const sandBrickMat = makeMat(0xd2a874, 0.88);
  const mudBrickMat = makeMat(0xb88454, 0.9);
  const timberMat = makeMat(0x6e4728, 0.88);
  const clothMat = makeMat(sp.color || 0xc8a472, 0.92);
  const goldMat = makeMat(0xe5ba52, 0.32, 0.65, 0x8a5b12, 0.25);
  const emberMat = makeMat(0xff7722, 0.5, 0, 0xff5500, 1.8);

  const type = sp.type;

  if (type === 'estate_homestead' || type === 'goshen_village') {
    // Main walk-in & climbable estate house (open front doorway on +Z, lit interior, exterior stone steps on +X to flat rooftop!)
    const mw = 9.2, mh = 4.2, md = 7.0, wt = 0.55;
    const doorW = 2.4, doorH = 2.7;
    const addPart = (bw, bh, bd, px, py, pz, mat, noCol = false) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
      m.position.set(px, py, pz);
      m.castShadow = true; m.receiveShadow = true;
      if (noCol) m.userData.noCollider = true;
      g.add(m);
      return m;
    };
    // Back (-Z), Left (-X), Right (+X) solid walls
    addPart(mw, mh, wt, 0, mh * 0.5, -md * 0.5 + wt * 0.5, sandBrickMat);
    addPart(wt, mh, md, -mw * 0.5 + wt * 0.5, mh * 0.5, 0, sandBrickMat);
    addPart(wt, mh, md, mw * 0.5 - wt * 0.5, mh * 0.5, 0, sandBrickMat);
    // Front (+Z) wall with open center doorway
    const sideW = (mw - doorW) * 0.5;
    addPart(sideW, mh, wt, -mw * 0.5 + sideW * 0.5, mh * 0.5, md * 0.5 - wt * 0.5, sandBrickMat);
    addPart(sideW, mh, wt, mw * 0.5 - sideW * 0.5, mh * 0.5, md * 0.5 - wt * 0.5, sandBrickMat);
    // Overhead door lintel (bottomY = doorH = 2.7m -> player walks cleanly underneath!)
    addPart(doorW, mh - doorH, wt, 0, doorH + (mh - doorH) * 0.5, md * 0.5 - wt * 0.5, timberMat);
    // Flat walkable rooftop deck slab
    addPart(mw + 0.4, 0.42, md + 0.4, 0, mh + 0.21, 0, timberMat);
    // Warm interior floor & cozy lamp glow (non-colliding)
    addPart(mw - 1.0, 0.14, md - 1.0, 0, 0.07, 0, stoneMat, true);
    const hearth = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.35, 10), emberMat);
    hearth.position.set(0, 0.22, -1.2);
    hearth.userData.noCollider = true;
    g.add(hearth);
    const intLight = new THREE.PointLight(0xffb866, 2.2, 12, 1.5);
    intLight.position.set(0, 2.8, -0.5);
    g.add(intLight);
    // Climbable exterior stone staircase along +X wall leading right up onto the rooftop!
    const steps = 7;
    const stepTopMax = mh + 0.42;
    for (let si = 0; si < steps; si++) {
      const sh = ((si + 1) / steps) * stepTopMax;
      const szStep = md * 0.5 - 0.5 - si * (md / steps);
      addPart(1.5, sh, md / steps + 0.18, mw * 0.5 + 0.85, sh * 0.5, szStep, stoneMat);
    }

    // Companion outbuildings (solid walls + roofs)
    const count = type === 'goshen_village' ? 4 : 3;
    for (let i = 1; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const dist = 10.5;
      const w = 5.4, h = 3.2, d = 4.6;
      const hx = Math.cos(a) * dist;
      const hz = Math.sin(a) * dist;
      const house = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), i % 2 === 0 ? sandBrickMat : mudBrickMat);
      house.position.set(hx, h * 0.5 - 0.1, hz);
      house.castShadow = true; house.receiveShadow = true;
      g.add(house);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.4, d + 0.5), timberMat);
      roof.position.set(hx, h + 0.1, hz);
      g.add(roof);
    }
    // Courtyard decorative stone ring (non-colliding flat trim)
    const wall = new THREE.Mesh(new THREE.RingGeometry(13.2, 14.0, 24), stoneMat);
    wall.rotation.x = -Math.PI * 0.5;
    wall.position.y = 0.08;
    wall.userData.noCollider = true;
    g.add(wall);
  } else if (type === 'ash_mound') {
    const ashMat = makeMat(0x6e6862, 0.98);
    const mound = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.2, 14), ashMat);
    mound.position.y = 0.9;
    mound.receiveShadow = true;
    g.add(mound);
    for (let i = 0; i < 6; i++) {
      const shard = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), mudBrickMat);
      const a = i * 1.05;
      shard.position.set(Math.cos(a) * 3.1, 0.35, Math.sin(a) * 3.1);
      g.add(shard);
    }
  } else if (type === 'whirlwind_pillar') {
    const rings = [];
    const windMat = new THREE.MeshStandardMaterial({
      color: 0xf4dca0, emissive: 0xdca03a, emissiveIntensity: 0.7,
      transparent: true, opacity: 0.42, roughness: 0.6, side: THREE.DoubleSide,
    });
    for (let i = 0; i < 7; i++) {
      const rad = 1.6 + i * 0.85;
      const torus = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.26 + i * 0.04, 8, 22), windMat);
      torus.rotation.x = Math.PI * 0.5 + (i % 2 === 0 ? 0.14 : -0.14);
      torus.position.y = 1.8 + i * 2.8;
      g.add(torus);
      rings.push(torus);
    }
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 0.7, 22, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffe49a, transparent: true, opacity: 0.22, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    core.position.y = 11;
    g.add(core);
    animatedList.push((el) => {
      rings.forEach((r, i) => {
        r.rotation.z = el * (1.4 + i * 0.25) * (i % 2 === 0 ? 1 : -1);
        r.position.x = Math.sin(el * 1.5 + i) * 0.45;
      });
    });
  } else if (type === 'nomad_tents' || type === 'shepherd_camp' || type === 'caravan_camp' || type === 'colorful_tent') {
    const tentColors = type === 'colorful_tent'
      ? [0xc93b3b, 0x2d66b8, 0xdba028]
      : (type === 'caravan_camp' ? [0xb55a30, 0x8f5534, 0x7d4c2c] : [0x8c603e, 0x9e724e, 0x6f4b32]);
    const stripeColors = type === 'colorful_tent'
      ? [0xf2d16b, 0xf5ecd6, 0x2d66b8]
      : [0xe0c896, 0xd4b67c, 0xc9a86c];
    const offsets = [[0, 0, 1.15], [-7.4, 4.6, 0.88], [7.0, -3.8, 0.92]];
    offsets.forEach(([ox, oz, sc], i) => {
      const tent = buildBedouinRidgeTent(tentColors[i % tentColors.length], sc, stripeColors[i % stripeColors.length]);
      tent.position.set(ox, 0, oz);
      tent.rotation.y = 0.35 + i * 0.85;
      g.add(tent);
    });
    // Warm campfire
    const fire = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.15, 7), emberMat);
    fire.position.set(0, 0.55, 4.5);
    g.add(fire);
    const fireLight = new THREE.PointLight(0xff8c32, 1.4, 16);
    fireLight.position.set(0, 1.4, 4.5);
    g.add(fireLight);
    animatedList.push((el) => {
      fire.scale.y = 0.88 + Math.sin(el * 9.0) * 0.16;
      fireLight.intensity = 1.2 + Math.sin(el * 7.5) * 0.3;
    });
  } else if (type === 'stone_altar' || type === 'moriah_altar') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.5, 3.6), stoneMat);
    base.position.y = 0.75;
    base.castShadow = true; base.receiveShadow = true;
    g.add(base);
    const top = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.55, 2.8), darkStoneMat);
    top.position.y = 1.75;
    g.add(top);
    // Firewood & gentle altar flame
    for (let i = 0; i < 4; i++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.0, 6), timberMat);
      log.position.set(0, 2.1, 0);
      log.rotation.z = Math.PI * 0.5;
      log.rotation.y = i * 0.78;
      g.add(log);
    }
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.6, 8), emberMat);
    flame.position.y = 2.85;
    g.add(flame);
    const glow = new THREE.PointLight(0xff9933, 1.8, 22);
    glow.position.y = 3.6;
    g.add(glow);
    animatedList.push((el) => {
      flame.scale.set(1 + Math.sin(el * 8) * 0.08, 0.9 + Math.cos(el * 10) * 0.16, 1);
    });
  } else if (type === 'ancient_oak' || type === 'mamre_oaks') {
    const count = type === 'mamre_oaks' ? 3 : 1;
    const leafMat = makeMat(0x3f6b32, 0.88);
    for (let i = 0; i < count; i++) {
      const ox = i === 0 ? 0 : (i === 1 ? -6.5 : 6.2);
      const oz = i === 0 ? 0 : (i === 1 ? 3.5 : -3.2);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.05, 5.2, 8), timberMat);
      trunk.position.set(ox, 2.5, oz);
      trunk.castShadow = true;
      g.add(trunk);
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(4.2, 1), leafMat);
      crown.scale.set(1.25, 0.78, 1.2);
      crown.position.set(ox, 6.2, oz);
      crown.castShadow = true;
      g.add(crown);
    }
  } else if (type === 'salem_citadel' || type === 'egyptian_prison') {
    const wallMat = type === 'egyptian_prison' ? darkStoneMat : sandBrickMat;
    const keep = new THREE.Mesh(new THREE.BoxGeometry(10.5, 7.5, 9.0), wallMat);
    keep.position.y = 3.7;
    keep.castShadow = true; keep.receiveShadow = true;
    g.add(keep);
    for (const [tx, tz] of [[-5.2, -4.5], [5.2, -4.5], [-5.2, 4.5], [5.2, 4.5]]) {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.75, 10.2, 10), wallMat);
      tower.position.set(tx, 5.0, tz);
      tower.castShadow = true;
      g.add(tower);
    }
  } else if (type === 'ram_thicket') {
    const bushMat = makeMat(0x4b6331, 0.94);
    for (let i = 0; i < 6; i++) {
      const b = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 0), bushMat);
      const a = i * 1.05;
      b.position.set(Math.cos(a) * 1.6, 0.85, Math.sin(a) * 1.6);
      g.add(b);
    }
    const ram = buildAnimalMesh('sheep', 0);
    ram.scale.setScalar(1.2);
    ram.position.set(0.4, 0, 0.3);
    g.add(ram);
  } else if (type === 'stone_well' || type === 'dothan_cistern') {
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.55, 1.4, 14, 1, true), stoneMat);
    rim.position.y = 0.7;
    rim.castShadow = true;
    g.add(rim);
    const cap = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.28, 8, 18), darkStoneMat);
    cap.rotation.x = Math.PI * 0.5;
    cap.position.y = 1.4;
    g.add(cap);
    const pitMat = type === 'stone_well' ? makeMat(0x2d7da8, 0.2, 0.3) : makeMat(0x1f1914, 0.98);
    const fill = new THREE.Mesh(new THREE.CircleGeometry(2.15, 14), pitMat);
    fill.rotation.x = -Math.PI * 0.5;
    fill.position.y = type === 'stone_well' ? 0.95 : 0.2;
    g.add(fill);
  } else if (type === 'stone_pillar') {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.95, 4.6, 7), stoneMat);
    pillar.position.y = 2.2;
    pillar.castShadow = true;
    g.add(pillar);
    const oilGlow = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), goldMat);
    oilGlow.position.y = 4.55;
    g.add(oilGlow);
  } else if (type === 'jacobs_ladder') {
    const railMat = new THREE.MeshStandardMaterial({
      color: 0xfff0b8, emissive: 0xffc84a, emissiveIntensity: 1.4,
      transparent: true, opacity: 0.85, roughness: 0.2,
    });
    const ladder = new THREE.Group();
    ladder.rotation.x = -0.28;
    for (const s of [-1.25, 1.25]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 34, 8), railMat);
      rail.position.set(s, 17, 0);
      ladder.add(rail);
    }
    for (let i = 0; i < 16; i++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 0.6), railMat);
      step.position.set(0, 1.6 + i * 2.0, 0);
      ladder.add(step);
    }
    g.add(ladder);
    // Ascending radiant orbs (angels ascending & descending)
    const orbs = [];
    for (let i = 0; i < 6; i++) {
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.42, 0),
        new THREE.MeshBasicMaterial({ color: 0xfff6d0 })
      );
      ladder.add(orb);
      orbs.push(orb);
    }
    animatedList.push((el) => {
      orbs.forEach((o, i) => {
        const t = ((el * 0.14 + i / 6) % 1);
        const dir = i % 2 === 0 ? t : 1 - t;
        o.position.set((i % 2 === 0 ? -0.45 : 0.45), 1.5 + dir * 30, 0.4);
        o.rotation.y = el * 2.5;
      });
    });
  } else if (type === 'peniel_ford') {
    for (let i = 0; i < 7; i++) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85 + (i % 3) * 0.25, 0), darkStoneMat);
      rock.position.set((i - 3) * 2.2, 0.3, Math.sin(i) * 1.4);
      g.add(rock);
    }
  } else if (type === 'pyramid') {
    // STRICT RULE: Pyramids ONLY render in Egypt levels (Levels 9, 10, 11, 12)
    if (cfg && (cfg.id < 9 || cfg.id > 12)) return null;
    const pyr = new THREE.Mesh(new THREE.ConeGeometry(sp.size || 22, sp.height || 26, 4), sandBrickMat);
    pyr.position.y = (sp.height || 26) * 0.5 - 0.5;
    pyr.rotation.y = Math.PI * 0.25;
    pyr.castShadow = true; pyr.receiveShadow = true;
    g.add(pyr);
    const cap = new THREE.Mesh(new THREE.ConeGeometry((sp.size || 22) * 0.16, (sp.height || 26) * 0.16, 4), goldMat);
    cap.position.y = (sp.height || 26) * 0.92 - 0.5;
    cap.rotation.y = Math.PI * 0.25;
    g.add(cap);
  } else if (type === 'egyptian_obelisk') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, 3.2), darkStoneMat);
    base.position.y = 0.9;
    g.add(base);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.15, 16, 4), sandBrickMat);
    shaft.position.y = 9.5;
    shaft.rotation.y = Math.PI * 0.25;
    shaft.castShadow = true;
    g.add(shaft);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.8, 4), goldMat);
    tip.position.y = 18.4;
    tip.rotation.y = Math.PI * 0.25;
    g.add(tip);
  } else if (type === 'pharaoh_palace') {
    const hall = new THREE.Mesh(new THREE.BoxGeometry(16, 7.2, 11), sandBrickMat);
    hall.position.y = 3.6;
    hall.castShadow = true; hall.receiveShadow = true;
    g.add(hall);
    // Egyptian colonnade pillars
    for (let i = -2; i <= 2; i++) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 7.4, 10), makeMat(0xe5cfa0, 0.75));
      col.position.set(i * 3.1, 3.7, 6.4);
      col.castShadow = true;
      g.add(col);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(16.6, 1.1, 2.2), goldMat);
    lintel.position.set(0, 7.6, 6.4);
    g.add(lintel);
  } else if (type === 'grain_silos') {
    for (let i = 0; i < 5; i++) {
      const ox = (i - 2) * 4.4;
      const oz = (i % 2) * 3.2;
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 5.4, 12), mudBrickMat);
      cyl.position.set(ox, 2.7, oz);
      cyl.castShadow = true; cyl.receiveShadow = true;
      g.add(cyl);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.75, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), sandBrickMat);
      dome.position.set(ox, 5.4, oz);
      g.add(dome);
    }
  } else if (type === 'nile_basket') {
    const reedMat = makeMat(0x4b7f36, 0.88);
    const basketMat = makeMat(0x8a5e32, 0.9);
    const tarMat = makeMat(0x3a2c22, 0.95);
    const pool = new THREE.Mesh(
      new THREE.CircleGeometry(6.2, 20),
      new THREE.MeshStandardMaterial({ color: 0x2a7fa0, roughness: 0.25, metalness: 0.15, transparent: true, opacity: 0.82 })
    );
    pool.rotation.x = -Math.PI * 0.5;
    pool.position.y = 0.08;
    g.add(pool);
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.72, 0.55, 12), tarMat);
    hull.scale.set(1.45, 1, 0.85);
    hull.position.set(0, 0.34, 0);
    g.add(hull);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.12, 8, 16), basketMat);
    rim.rotation.x = Math.PI * 0.5;
    rim.scale.set(1.45, 0.85, 1);
    rim.position.set(0, 0.62, 0);
    g.add(rim);
    const blanket = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), makeMat(0xf5eedc, 0.92));
    blanket.scale.set(1.3, 0.55, 0.85);
    blanket.position.set(0, 0.56, 0);
    g.add(blanket);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const rad = 2.4 + (i % 3) * 1.1;
      const h = 2.2 + (i % 4) * 0.55;
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, h, 5), reedMat);
      stalk.position.set(Math.cos(a) * rad, h * 0.5, Math.sin(a) * rad);
      stalk.rotation.z = Math.cos(a) * 0.12;
      g.add(stalk);
    }
    animatedList.push((el) => {
      hull.position.y = 0.34 + Math.sin(el * 2.1) * 0.05;
      rim.position.y = 0.62 + Math.sin(el * 2.1) * 0.05;
      blanket.position.y = 0.56 + Math.sin(el * 2.1) * 0.05;
    });
  } else if (type === 'burning_bush') {
    const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2, 0), darkStoneMat);
    mound.scale.set(1.4, 0.42, 1.3);
    mound.position.y = 0.45;
    mound.receiveShadow = true;
    g.add(mound);
    const bushMat = makeMat(0x3f6e2d, 0.88);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.18, 2.6, 6), timberMat);
      branch.position.set(Math.cos(a) * 0.65, 1.6, Math.sin(a) * 0.65);
      branch.rotation.z = Math.cos(a) * 0.42;
      branch.rotation.x = Math.sin(a) * 0.42;
      g.add(branch);
      const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 0), bushMat);
      leaf.position.set(Math.cos(a) * 1.15, 2.6 + (i % 2) * 0.45, Math.sin(a) * 1.15);
      g.add(leaf);
    }
    const flames = [];
    const flameColors = [0xff5500, 0xff9911, 0xffe055];
    for (let i = 0; i < 9; i++) {
      const fm = new THREE.MeshBasicMaterial({
        color: flameColors[i % 3], transparent: true, opacity: 0.78,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      });
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55 + (i % 3) * 0.25, 2.6 + (i % 3) * 1.1, 7), fm);
      const a = (i / 9) * Math.PI * 2;
      const r = i === 0 ? 0 : 0.75 + (i % 2) * 0.55;
      cone.position.set(Math.cos(a) * r, 2.7 + (i % 3) * 0.45, Math.sin(a) * r);
      g.add(cone);
      flames.push({ mesh: cone, baseY: cone.position.y, phase: i * 1.1 });
    }
    const glow = new THREE.PointLight(0xff8c24, 3.2, 24);
    glow.position.set(0, 3.4, 0);
    g.add(glow);
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(3.8, 4.4, 24),
      new THREE.MeshBasicMaterial({ color: 0xffc857, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
    );
    halo.rotation.x = -Math.PI * 0.5;
    halo.position.y = 0.12;
    g.add(halo);
    animatedList.push((el) => {
      flames.forEach((f) => {
        const s = 0.85 + Math.sin(el * 7.5 + f.phase) * 0.22;
        f.mesh.scale.set(0.9 + Math.cos(el * 6 + f.phase) * 0.12, s, 0.9);
        f.mesh.position.y = f.baseY + Math.sin(el * 5.2 + f.phase) * 0.18;
      });
      glow.intensity = 2.8 + Math.sin(el * 9.0) * 0.65;
    });
  } else if (type === 'passover_doorway') {
    const facade = new THREE.Mesh(new THREE.BoxGeometry(11, 6.2, 5.8), sandBrickMat);
    facade.position.set(0, 3.1, -1.2);
    facade.castShadow = true; facade.receiveShadow = true;
    g.add(facade);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.55, 6.4), timberMat);
    roof.position.set(0, 6.3, -1.2);
    g.add(roof);
    const recess = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.4, 0.6), makeMat(0x2a1c14, 0.96));
    recess.position.set(0, 2.2, 1.55);
    g.add(recess);
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 4.6, 0.7), stoneMat);
    postL.position.set(-1.85, 2.3, 1.85);
    g.add(postL);
    const postR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 4.6, 0.7), stoneMat);
    postR.position.set(1.85, 2.3, 1.85);
    g.add(postR);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.65, 0.8), stoneMat);
    lintel.position.set(0, 4.75, 1.85);
    g.add(lintel);
    // Crimson Passover blood mark on top lintel and both side doorposts
    const crimsonMat = makeMat(0x9e0b0f, 0.45, 0.1, 0x6b0408, 0.55);
    const bloodTop = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.42, 0.18), crimsonMat);
    bloodTop.position.set(0, 4.75, 2.28);
    g.add(bloodTop);
    const bloodL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 4.1, 0.18), crimsonMat);
    bloodL.position.set(-1.85, 2.3, 2.24);
    g.add(bloodL);
    const bloodR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 4.1, 0.18), crimsonMat);
    bloodR.position.set(1.85, 2.3, 2.24);
    g.add(bloodR);
    const hearth = new THREE.PointLight(0xff9944, 2.2, 16);
    hearth.position.set(0, 2.4, 2.8);
    g.add(hearth);
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.35, 0.42, 10), darkStoneMat);
    basin.position.set(2.9, 0.21, 2.6);
    g.add(basin);
  } else if (type === 'red_sea_walls') {
    const seaLen = sp.length || 52;
    const wallH = sp.height || 14.5;
    const gap = sp.gap || 18;
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x0f75a8, emissive: 0x083d5e, emissiveIntensity: 0.45,
      roughness: 0.18, metalness: 0.15, transparent: true, opacity: 0.78,
    });
    const innerGlowMat = new THREE.MeshBasicMaterial({
      color: 0x45d3f5, transparent: true, opacity: 0.34, side: THREE.DoubleSide,
    });
    const foamMat = new THREE.MeshStandardMaterial({
      color: 0xeaf8ff, emissive: 0x8ad8f0, emissiveIntensity: 0.35, roughness: 0.5,
    });
    const walls = [];
    for (const side of [-1, 1]) {
      const wx = side * (gap * 0.5 + 3.8);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(7.6, wallH, seaLen), wallMat);
      wall.position.set(wx, wallH * 0.5 - 0.5, 0);
      wall.castShadow = true; wall.receiveShadow = true;
      g.add(wall);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(seaLen, wallH), innerGlowMat);
      face.position.set(side * (gap * 0.5 + 0.02), wallH * 0.5 - 0.5, 0);
      face.rotation.y = side === -1 ? Math.PI * 0.5 : -Math.PI * 0.5;
      g.add(face);
      // Billowing curled wave crest along the top edge
      for (let i = 0; i < 8; i++) {
        const cz = -seaLen * 0.44 + (i / 7) * seaLen * 0.88;
        const crest = new THREE.Mesh(new THREE.SphereGeometry(2.6, 10, 8), foamMat);
        crest.scale.set(0.95, 0.75, 1.5);
        crest.position.set(side * (gap * 0.5 + 0.6), wallH - 0.8, cz);
        g.add(crest);
        walls.push({ mesh: crest, baseY: wallH - 0.8, phase: i * 0.9 + side });
      }
      // Translucent outer sea shelf extending away from the corridor
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(28, 3.2, seaLen + 8), wallMat);
      shelf.position.set(side * (gap * 0.5 + 19), 1.1, 0);
      g.add(shelf);
    }
    // Dry seabed path between the walls
    const seabed = new THREE.Mesh(
      new THREE.PlaneGeometry(gap + 1.5, seaLen + 4),
      makeMat(0xd4b57e, 0.95)
    );
    seabed.rotation.x = -Math.PI * 0.5;
    seabed.position.y = 0.08;
    seabed.receiveShadow = true;
    g.add(seabed);
    animatedList.push((el) => {
      walls.forEach((w) => {
        w.mesh.position.y = w.baseY + Math.sin(el * 2.4 + w.phase) * 0.35;
      });
    });
  } else if (type === 'pillar_of_fire') {
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(2.8, 1.6, 28, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xff9433, transparent: true, opacity: 0.48,
        side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
      })
    );
    core.position.y = 14;
    g.add(core);
    const cloudRings = [];
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xfff0d4, emissive: 0xff8c2b, emissiveIntensity: 0.85,
      transparent: true, opacity: 0.58, roughness: 0.6,
    });
    for (let i = 0; i < 8; i++) {
      const r = 1.6 + Math.sin((i / 7) * Math.PI) * 1.4;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.45, 8, 18), ringMat);
      ring.rotation.x = Math.PI * 0.5;
      ring.position.y = 2.2 + i * 3.1;
      g.add(ring);
      cloudRings.push(ring);
    }
    const pLight = new THREE.PointLight(0xff9933, 3.5, 40);
    pLight.position.set(0, 10, 0);
    g.add(pLight);
    animatedList.push((el) => {
      cloudRings.forEach((r, i) => {
        r.rotation.z = el * (1.2 + i * 0.15) * (i % 2 === 0 ? 1 : -1);
        const s = 0.92 + Math.sin(el * 2.8 + i) * 0.1;
        r.scale.set(s, s, 1);
      });
    });
  } else if (type === 'sinai_summit') {
    const peakMat = makeMat(0x5a4c42, 0.96);
    const peak = new THREE.Mesh(new THREE.ConeGeometry(14, 17, 7), peakMat);
    peak.position.set(0, 8.2, -7);
    peak.castShadow = true; peak.receiveShadow = true;
    g.add(peak);
    const crag = new THREE.Mesh(new THREE.ConeGeometry(8.5, 11.5, 6), darkStoneMat);
    crag.position.set(-7, 5.5, -5);
    g.add(crag);
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0x3b3544, emissive: 0xd98a2b, emissiveIntensity: 0.42,
      transparent: true, opacity: 0.85, roughness: 0.9,
    });
    const clouds = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const cl = new THREE.Mesh(new THREE.DodecahedronGeometry(3.6 + (i % 2) * 1.1, 1), cloudMat);
      cl.scale.set(1.4, 0.65, 1.3);
      cl.position.set(Math.cos(a) * 4.5, 16.5 + (i % 2) * 1.2, -7 + Math.sin(a) * 3.8);
      g.add(cl);
      clouds.push(cl);
    }
    const bolt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.45, 15, 6),
      new THREE.MeshBasicMaterial({ color: 0xfff0a8, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending })
    );
    bolt.position.set(0, 14, -5.5);
    bolt.rotation.z = 0.14;
    g.add(bolt);
    const boltLight = new THREE.PointLight(0xffcf6e, 3.0, 38);
    boltLight.position.set(0, 16, -4);
    g.add(boltLight);
    // Two Stone Tablets of the Ten Commandments at the foreground pedestal
    const ped = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.1, 2.2), stoneMat);
    ped.position.set(0, 0.55, 5.2);
    g.add(ped);
    const tabletMat = makeMat(0x888177, 0.88);
    const scriptMat = makeMat(0xffd66b, 0.3, 0.5, 0xffb324, 1.2);
    for (const sx of [-0.95, 0.95]) {
      const tab = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.4, 0.32), tabletMat);
      tab.position.set(sx, 2.25, 5.2);
      tab.rotation.y = sx < 0 ? 0.12 : -0.12;
      tab.castShadow = true;
      g.add(tab);
      const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.32, 12, 1, false, 0, Math.PI), tabletMat);
      arch.rotation.x = Math.PI * 0.5;
      arch.rotation.z = Math.PI * 0.5;
      arch.position.set(sx, 3.45, 5.2);
      g.add(arch);
      for (let ln = 0; ln < 5; ln++) {
        const line = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.09, 0.06), scriptMat);
        line.position.set(sx, 3.0 - ln * 0.34, 5.38);
        g.add(line);
      }
    }
    animatedList.push((el) => {
      const flash = Math.sin(el * 4.7) > 0.82 ? 1.0 : 0.15;
      bolt.material.opacity = flash;
      boltLight.intensity = 1.6 + flash * 3.8;
      clouds.forEach((c, i) => {
        c.position.y = 16.5 + (i % 2) * 1.2 + Math.sin(el * 1.3 + i) * 0.4;
      });
    });
  } else if (type === 'horeb_rock') {
    const rockL = new THREE.Mesh(new THREE.DodecahedronGeometry(3.4, 0), darkStoneMat);
    rockL.scale.set(1.0, 1.5, 1.1);
    rockL.position.set(-1.9, 2.8, 0);
    rockL.castShadow = true;
    g.add(rockL);
    const rockR = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2, 0), stoneMat);
    rockR.scale.set(0.95, 1.4, 1.05);
    rockR.position.set(2.1, 2.6, 0.2);
    rockR.castShadow = true;
    g.add(rockR);
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x3ac8f2, emissive: 0x16789c, emissiveIntensity: 0.45,
      roughness: 0.15, transparent: true, opacity: 0.86,
    });
    const fall = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.95, 4.4, 10), waterMat);
    fall.position.set(0.1, 2.1, 1.35);
    fall.rotation.x = 0.28;
    g.add(fall);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(4.6, 18), waterMat);
    pool.rotation.x = -Math.PI * 0.5;
    pool.position.set(0.1, 0.1, 3.8);
    g.add(pool);
    animatedList.push((el) => {
      const s = 0.92 + Math.sin(el * 6.5) * 0.08;
      fall.scale.set(s, 1, s);
    });
  } else if (type === 'tabernacle_courtyard') {
    const linenMat = makeMat(0xf4efe3, 0.92);
    const crimsonCurtain = makeMat(0x9e1b24, 0.88);
    const royalBlue = makeMat(0x1f4d91, 0.88);
    const purpleMat = makeMat(0x632b7a, 0.88);
    const bronzeMat = makeMat(0xa86b32, 0.42, 0.55);
    // Courtyard white linen perimeter walls (28m x 18m) with open eastern gate
    const wallN = new THREE.Mesh(new THREE.BoxGeometry(28, 2.6, 0.35), linenMat);
    wallN.position.set(0, 1.3, -9);
    g.add(wallN);
    const wallS = new THREE.Mesh(new THREE.BoxGeometry(28, 2.6, 0.35), linenMat);
    wallS.position.set(0, 1.3, 9);
    g.add(wallS);
    const wallW = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.6, 18), linenMat);
    wallW.position.set(-14, 1.3, 0);
    g.add(wallW);
    for (const ez of [-6.2, 6.2]) {
      const wallE = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.6, 5.6), linenMat);
      wallE.position.set(14, 1.3, ez);
      g.add(wallE);
    }
    // Colorful East Gate banners (blue, purple, scarlet)
    for (let i = 0; i < 4; i++) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 3.2, 8), bronzeMat);
      p.position.set(14, 1.6, -3.2 + i * 2.13);
      g.add(p);
    }
    const gateBanner = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.9, 6.4), royalBlue);
    gateBanner.position.set(14, 2.8, 0);
    g.add(gateBanner);
    // Brazen Altar of Burnt Offering (east court)
    const altar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, 3.2), bronzeMat);
    altar.position.set(8.2, 0.9, 0);
    altar.castShadow = true;
    g.add(altar);
    const altarFire = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.8, 7), emberMat);
    altarFire.position.set(8.2, 2.5, 0);
    g.add(altarFire);
    // Bronze Laver
    const laverBase = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 1.1, 10), bronzeMat);
    laverBase.position.set(3.4, 0.55, 0);
    g.add(laverBase);
    const laverBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 0.75, 0.75, 12), bronzeMat);
    laverBowl.position.set(3.4, 1.35, 0);
    g.add(laverBowl);
    // Tent of Meeting (Holy Place & Most Holy Place)
    const tentBody = new THREE.Mesh(new THREE.BoxGeometry(11.5, 4.8, 6.8), crimsonCurtain);
    tentBody.position.set(-5.8, 2.4, 0);
    tentBody.castShadow = true;
    g.add(tentBody);
    const tentRoof = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.7, 7.6), purpleMat);
    tentRoof.position.set(-5.8, 5.05, 0);
    g.add(tentRoof);
    // Golden entry pillars
    for (let i = 0; i < 4; i++) {
      const gp = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 5.0, 8), goldMat);
      gp.position.set(0.1, 2.5, -2.55 + i * 1.7);
      g.add(gp);
    }
    // Golden Menorah (7-branched lampstand) displayed beside the Holy Place entrance
    const menStem = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.35, 2.2, 8), goldMat);
    menStem.position.set(1.6, 1.1, -3.6);
    g.add(menStem);
    for (let b = -3; b <= 3; b++) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9 + Math.abs(b) * 0.08, 0.08), goldMat);
      arm.position.set(1.6, 2.1, -3.6 + b * 0.24);
      g.add(arm);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), emberMat);
      lamp.position.set(1.6, 2.65, -3.6 + b * 0.24);
      g.add(lamp);
    }
    // Ark of the Covenant (displayed on golden dais in front of the Veil so players can admire it!)
    const arkDais = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.45, 2.8), goldMat);
    arkDais.position.set(1.4, 0.22, 3.6);
    g.add(arkDais);
    const arkChest = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.25, 1.35), goldMat);
    arkChest.position.set(1.4, 1.08, 3.6);
    arkChest.castShadow = true;
    g.add(arkChest);
    for (const pz of [3.05, 4.15]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 4.2, 6), goldMat);
      pole.rotation.z = Math.PI * 0.5;
      pole.position.set(1.4, 0.92, pz);
      g.add(pole);
    }
    // Two Golden Cherubim facing each other above the Mercy Seat
    for (const cx of [-0.65, 0.65]) {
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.85, 7), goldMat);
      body.position.set(1.4 + cx, 2.1, 3.6);
      g.add(body);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.12, 0.45), goldMat);
      wing.position.set(1.4 + cx * 0.55, 2.45, 3.6);
      wing.rotation.z = cx < 0 ? 0.35 : -0.35;
      g.add(wing);
    }
    // Hovering Cloud of Glory above the Tabernacle
    const gloryMat = new THREE.MeshStandardMaterial({
      color: 0xfff8e0, emissive: 0xffd26a, emissiveIntensity: 0.95,
      transparent: true, opacity: 0.72, roughness: 0.4,
    });
    const gloryCloud = new THREE.Group();
    gloryCloud.position.set(-5.8, 10.5, 0);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4 + (i % 2) * 0.8, 1), gloryMat);
      puff.scale.set(1.3, 0.75, 1.2);
      puff.position.set(Math.cos(a) * 2.2, (i % 2) * 1.1, Math.sin(a) * 1.8);
      gloryCloud.add(puff);
    }
    g.add(gloryCloud);
    const gloryBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.8, 4.2, 16, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffe89a, transparent: true, opacity: 0.24, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    gloryBeam.position.set(-5.8, 9.5, 0);
    g.add(gloryBeam);
    const gloryLight = new THREE.PointLight(0xffdd88, 3.2, 34);
    gloryLight.position.set(-2, 7.5, 1);
    g.add(gloryLight);
    animatedList.push((el) => {
      gloryCloud.position.y = 10.5 + Math.sin(el * 1.4) * 0.55;
      gloryCloud.rotation.y = el * 0.22;
      altarFire.scale.set(1, 0.85 + Math.sin(el * 8.2) * 0.2, 1);
    });
  } else if (type === 'bronze_serpent') {
    const bronzeMat = makeMat(0xc48a3a, 0.35, 0.7, 0x7a4e10, 0.35);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 9.2, 8), timberMat);
    pole.position.y = 4.6;
    pole.castShadow = true;
    g.add(pole);
    const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 3.4, 8), timberMat);
    cross.rotation.z = Math.PI * 0.5;
    cross.position.y = 7.8;
    g.add(cross);
    for (let i = 0; i < 9; i++) {
      const a = i * 0.9;
      const seg = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), bronzeMat);
      seg.position.set(Math.cos(a) * 0.55, 6.2 + i * 0.32, Math.sin(a) * 0.55);
      g.add(seg);
    }
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(1.4, 1.85, 18),
      new THREE.MeshBasicMaterial({ color: 0xffe28a, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
    );
    halo.position.set(0, 7.8, 0);
    g.add(halo);
    const glow = new THREE.PointLight(0xffd26a, 2.2, 20);
    glow.position.set(0, 7.8, 0);
    g.add(glow);
    animatedList.push((el) => {
      halo.rotation.z = el * 0.8;
    });
  } else if (type === 'nebo_overlook') {
    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 13.5, 4.2, 10), stoneMat);
    ridge.position.y = 1.9;
    ridge.receiveShadow = true;
    g.add(ridge);
    // Memorial stone cairn on Mount Nebo summit
    for (let i = 0; i < 5; i++) {
      const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95 - i * 0.12, 0), darkStoneMat);
      st.position.set(0, 4.3 + i * 0.65, 0);
      st.castShadow = true;
      g.add(st);
    }
    // Golden horizon compass stone pointing west toward the Promised Land
    const marker = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.2, 4), goldMat);
    marker.rotation.z = Math.PI * 0.5;
    marker.position.set(-4.2, 4.6, 0);
    g.add(marker);
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.8, 2.6, 22, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffe6a3, transparent: true, opacity: 0.22, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    beam.position.set(0, 14, 0);
    g.add(beam);
  } else if (type === 'jordan_crossing') {
    // Parted Jordan River walls + dry stone causeway + Golden Ark + 12 Memorial Stones
    const waterWallMat = new THREE.MeshStandardMaterial({
      color: 0x2a8fb3, roughness: 0.18, metalness: 0.15, transparent: true, opacity: 0.78
    });
    const path = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.35, 16), sandBrickMat);
    path.position.y = 0.18;
    path.receiveShadow = true;
    g.add(path);
    const wallN = new THREE.Mesh(new THREE.BoxGeometry(11, 5.2, 1.4), waterWallMat);
    wallN.position.set(0, 2.6, -7.8);
    g.add(wallN);
    const wallS = new THREE.Mesh(new THREE.BoxGeometry(11, 4.6, 1.4), waterWallMat);
    wallS.position.set(0, 2.3, 7.8);
    g.add(wallS);
    // Golden Ark of the Covenant on carrying poles
    const ark = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.5, 1.5), goldMat);
    ark.position.set(0, 1.3, 0);
    ark.castShadow = true;
    g.add(ark);
    for (const pz of [-0.85, 0.85]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 5.6, 8), goldMat);
      pole.rotation.z = Math.PI * 0.5;
      pole.position.set(0, 0.9, pz);
      g.add(pole);
    }
    // Twelve Memorial Stones stacked in a circle beside the crossing
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), stoneMat);
      st.position.set(-4.6 + Math.cos(a) * 1.9, 0.55 + (i % 2) * 0.35, Math.sin(a) * 1.9);
      st.castShadow = true;
      g.add(st);
    }
    const arkLight = new THREE.PointLight(0xffdf80, 2.2, 18);
    arkLight.position.set(0, 3.2, 0);
    g.add(arkLight);
    animatedList.push((el) => {
      wallN.position.y = 2.6 + Math.sin(el * 2.2) * 0.14;
      wallS.position.y = 2.3 + Math.cos(el * 2.0) * 0.14;
    });
  } else if (type === 'jericho_walls') {
    // Massive Fortified Walls of Jericho + Towers + Rahab's Scarlet Cord Window + Golden Shofars
    const wallA = new THREE.Mesh(new THREE.BoxGeometry(16, 7.6, 2.8), sandBrickMat);
    wallA.position.set(0, 3.8, -3.5);
    wallA.castShadow = true;
    wallA.receiveShadow = true;
    g.add(wallA);
    for (const tx of [-7.8, 0, 7.8]) {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(3.8, 10.2, 3.8), stoneMat);
      tower.position.set(tx, 5.1, -3.5);
      tower.castShadow = true;
      g.add(tower);
      for (let c = -1; c <= 1; c++) {
        const crenel = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), sandBrickMat);
        crenel.position.set(tx + c * 1.2, 10.6, -1.9);
        g.add(crenel);
      }
    }
    // Rahab's upper window + Scarlet Cord draping down the wall
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.4, 0.3), darkStoneMat);
    win.position.set(4.1, 6.0, -2.05);
    g.add(win);
    const scarletMat = makeMat(0xc91e24, 0.5, 0.1, 0x6e0a0e, 0.35);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 5.4, 8), scarletMat);
    cord.position.set(4.1, 3.2, -1.92);
    g.add(cord);
    // Golden Ram's Horn Shofar Altar before the gate
    const altar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.1, 2.0), stoneMat);
    altar.position.set(0, 0.55, 2.6);
    g.add(altar);
    for (const hx of [-0.7, 0, 0.7]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.3, 8), goldMat);
      horn.rotation.z = -0.55;
      horn.position.set(hx, 1.45, 2.6);
      g.add(horn);
    }
    const glow = new THREE.PointLight(0xffd27a, 1.8, 18);
    glow.position.set(0, 5.0, 1.5);
    g.add(glow);
  } else if (type === 'sun_moon_arch') {
    // Gibeon Monumental Arch with radiant Sun and silver Crescent Moon suspended above
    for (const px of [-3.6, 3.6]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 7.2, 10), stoneMat);
      pillar.position.set(px, 3.6, 0);
      pillar.castShadow = true;
      g.add(pillar);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.1, 1.8), sandBrickMat);
    lintel.position.set(0, 7.4, 0);
    g.add(lintel);
    const sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(1.75, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffe066 })
    );
    sunOrb.position.set(-1.7, 10.6, 0);
    g.add(sunOrb);
    const moonOrb = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0xdceeff })
    );
    moonOrb.position.set(2.4, 9.8, 0);
    g.add(moonOrb);
    const sunBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 3.4, 11, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffe88a, transparent: true, opacity: 0.2, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    sunBeam.position.set(-1.7, 5.4, 0);
    g.add(sunBeam);
    const sunLight = new THREE.PointLight(0xffdf70, 2.8, 26);
    sunLight.position.set(-1.7, 10.6, 0);
    g.add(sunLight);
    animatedList.push((el) => {
      sunOrb.scale.setScalar(1 + Math.sin(el * 2.1) * 0.06);
      moonOrb.position.y = 9.8 + Math.sin(el * 1.4) * 0.22;
    });
  } else if (type === 'shechem_covenant') {
    // Great Witness Stone under the Covenant Oak at Shechem
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.05, 5.8, 8), timberMat);
    trunk.position.set(-2.4, 2.9, -1.8);
    trunk.castShadow = true;
    g.add(trunk);
    const leafMat = makeMat(0x3f6b2e, 0.85);
    for (const [cx, cy, cz, r] of [[-2.4, 6.8, -1.8, 3.4], [-0.4, 6.1, -0.8, 2.4], [-4.2, 6.0, -2.4, 2.3]]) {
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), leafMat);
      crown.position.set(cx, cy, cz);
      crown.castShadow = true;
      g.add(crown);
    }
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.1, 0.8, 8), stoneMat);
    base.position.set(1.2, 0.4, 1.2);
    g.add(base);
    const witnessStone = new THREE.Mesh(new THREE.BoxGeometry(1.7, 4.4, 1.1), darkStoneMat);
    witnessStone.position.set(1.2, 2.9, 1.2);
    witnessStone.castShadow = true;
    g.add(witnessStone);
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.6, 0.14), goldMat);
    plaque.position.set(1.2, 3.3, 1.78);
    g.add(plaque);
    const glow = new THREE.PointLight(0xffdd88, 1.8, 16);
    glow.position.set(1.2, 4.6, 2.2);
    g.add(glow);
  } else if (type === 'deborah_palm') {
    // Tall Palm of Deborah over carved limestone judgment seat & Israelite banners
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.9, 0.7, 10), sandBrickMat);
    dais.position.y = 0.35;
    g.add(dais);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.3, 1.4), stoneMat);
    seat.position.set(0, 1.3, 0.5);
    g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.2, 0.45), stoneMat);
    back.position.set(0, 2.2, -0.05);
    g.add(back);
    const palmTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.55, 8.5, 8), timberMat);
    palmTrunk.position.set(0, 4.6, -1.6);
    palmTrunk.castShadow = true;
    g.add(palmTrunk);
    const frondMat = makeMat(0x477832, 0.8);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.14, 3.6), frondMat);
      frond.position.set(Math.cos(a) * 1.5, 8.7, -1.6 + Math.sin(a) * 1.5);
      frond.rotation.y = -a + Math.PI * 0.5;
      frond.rotation.x = 0.32;
      g.add(frond);
    }
    const bannerMat = makeMat(0x2d5ca8, 0.65);
    for (const bx of [-3.2, 3.2]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.5, 6), goldMat);
      pole.position.set(bx, 2.5, 1.6);
      g.add(pole);
      const flag = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.85, 0.08), bannerMat);
      flag.position.set(bx + 0.65, 4.1, 1.6);
      g.add(flag);
    }
  } else if (type === 'gideon_torches') {
    // Gideon's 300 Torches & Shattered Clay Jars + White Wool Fleece on Threshing Floor
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.2, 0.35, 12), stoneMat);
    floor.position.y = 0.18;
    floor.receiveShadow = true;
    g.add(floor);
    const fleeceMat = makeMat(0xf5f2e6, 0.85, 0.05, 0xaad8ff, 0.2);
    const fleece = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.28, 1.6), fleeceMat);
    fleece.position.set(0, 0.48, 0);
    g.add(fleece);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffa62b });
    const jarMat = makeMat(0xa65c3a, 0.85);
    const flames = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const r = 4.1;
      const tx = Math.cos(a) * r, tz = Math.sin(a) * r;
      const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 2.6, 6), timberMat);
      stake.position.set(tx, 1.3, tz);
      g.add(stake);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.95, 7), flameMat);
      flame.position.set(tx, 2.95, tz);
      g.add(flame);
      flames.push(flame);
      // Shattered clay jar at base
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.55, 7), jarMat);
      jar.rotation.z = 1.1;
      jar.position.set(tx * 0.82, 0.38, tz * 0.82);
      g.add(jar);
    }
    const fireLight = new THREE.PointLight(0xff9b30, 3.2, 26);
    fireLight.position.set(0, 3.6, 0);
    g.add(fireLight);
    animatedList.push((el) => {
      flames.forEach((f, idx) => {
        f.scale.set(1, 0.85 + Math.sin(el * 9 + idx) * 0.22, 1);
      });
    });
  } else if (type === 'sorek_vineyard') {
    // Terraced Vineyards of Timnah & Sorek + Stone Winepress + Honey Rock Cleft
    const grapeMat = makeMat(0x5d2c85, 0.55);
    const vineMat = makeMat(0x477330, 0.85);
    for (const rz of [-2.8, 0, 2.8]) {
      for (const px of [-4.2, 0, 4.2]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 2.2, 6), timberMat);
        post.position.set(px, 1.1, rz);
        g.add(post);
      }
      const rail = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.12, 0.12), timberMat);
      rail.position.set(0, 1.85, rz);
      g.add(rail);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.65, 0.7), vineMat);
      canopy.position.set(0, 1.75, rz);
      g.add(canopy);
      for (let gx = -3.2; gx <= 3.2; gx += 1.6) {
        const cluster = new THREE.Mesh(new THREE.SphereGeometry(0.24, 7, 7), grapeMat);
        cluster.position.set(gx, 1.35, rz + 0.35);
        g.add(cluster);
      }
    }
    const press = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.0, 0.85, 10), stoneMat);
    press.position.set(0, 0.42, 5.2);
    g.add(press);
    const honeyGlow = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), goldMat);
    honeyGlow.position.set(3.2, 0.7, 4.8);
    g.add(honeyGlow);
  } else if (type === 'samson_pillars') {
    // Colossal Twin Stone Pillars of Gaza + Massive Lintel + Golden Light Shaft
    const floor = new THREE.Mesh(new THREE.BoxGeometry(11, 0.7, 7.5), sandBrickMat);
    floor.position.y = 0.35;
    floor.receiveShadow = true;
    g.add(floor);
    for (const px of [-2.4, 2.4]) {
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 2.2), darkStoneMat);
      base.position.set(px, 1.1, 0);
      g.add(base);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.05, 9.2, 12), stoneMat);
      col.position.set(px, 5.8, 0);
      col.castShadow = true;
      g.add(col);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 2.4), sandBrickMat);
      cap.position.set(px, 10.6, 0);
      g.add(cap);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.5, 2.8), darkStoneMat);
    lintel.position.set(0, 11.7, 0);
    lintel.castShadow = true;
    g.add(lintel);
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 3.0, 16, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffe49a, transparent: true, opacity: 0.2, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    beam.position.set(0, 8.2, 0);
    g.add(beam);
    const light = new THREE.PointLight(0xffd67a, 2.2, 22);
    light.position.set(0, 6.5, 1.5);
    g.add(light);
  } else if (type === 'barley_fields') {
    // Boaz's Golden Barley Fields & Stone Threshing Floor
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.1, 0.28, 12), sandBrickMat);
    floor.position.set(0, 0.14, 0);
    floor.receiveShadow = true;
    g.add(floor);
    const barleyMat = makeMat(0xdfb245, 0.78);
    const sheaves = [];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const r = 4.6 + (i % 3) * 1.4;
      const sheaf = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 2.1, 7), barleyMat);
      sheaf.position.set(Math.cos(a) * r, 1.05, Math.sin(a) * r);
      sheaf.castShadow = true;
      g.add(sheaf);
      sheaves.push(sheaf);
    }
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.1, 1.8, 8), barleyMat);
    band.position.set(0, 1.1, 0);
    g.add(band);
    animatedList.push((el) => {
      sheaves.forEach((s, idx) => {
        s.rotation.z = Math.sin(el * 1.6 + idx) * 0.05;
      });
    });
  } else if (type === 'bethlehem_gate') {
    // Arched Stone City Gate of Bethlehem + Elders' Benches
    for (const px of [-3.4, 3.4]) {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(3.2, 6.8, 3.2), sandBrickMat);
      tower.position.set(px, 3.4, 0);
      tower.castShadow = true;
      g.add(tower);
    }
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.8, 3.0), stoneMat);
    archTop.position.set(0, 6.0, 0);
    g.add(archTop);
    for (const bx of [-2.4, 2.4]) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.65, 1.0), stoneMat);
      bench.position.set(bx, 0.35, 2.6);
      g.add(bench);
    }
    const lantern = new THREE.PointLight(0xffcf70, 2.0, 18);
    lantern.position.set(0, 4.6, 1.6);
    g.add(lantern);
  } else if (type === 'shiloh_sanctuary') {
    // Shiloh Sanctuary Tent & Glowing Golden 7-Branched Lamp of God
    const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.4, 8), sandBrickMat);
    floor.position.y = 0.2;
    g.add(floor);
    const curtainMat = makeMat(0x4b3b8c, 0.75);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(9.2, 4.6, 0.4), curtainMat);
    backWall.position.set(0, 2.5, -3.6);
    g.add(backWall);
    for (const sx of [-4.6, 4.6]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.6, 7.2), curtainMat);
      side.position.set(sx, 2.5, 0);
      g.add(side);
    }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.35, 8.2), makeMat(0x7c3333, 0.8));
    roof.position.set(0, 4.9, 0);
    g.add(roof);
    // Golden 7-branched Lamp of God (Menorah)
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 2.6, 8), goldMat);
    stem.position.set(0, 1.6, 0.4);
    g.add(stem);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 0.14), goldMat);
    bar.position.set(0, 2.6, 0.4);
    g.add(bar);
    const lampFlameMat = new THREE.MeshBasicMaterial({ color: 0xffe46b });
    for (let i = -3; i <= 3; i++) {
      const wick = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.38, 6), lampFlameMat);
      wick.position.set(i * 0.36, 2.95, 0.4);
      g.add(wick);
    }
    const lampLight = new THREE.PointLight(0xffd86b, 3.0, 24);
    lampLight.position.set(0, 3.4, 0.8);
    g.add(lampLight);
  } else if (type === 'ebenezer_stone') {
    // Raised Memorial Terrace with Tall Standing Stone of Ebenezer ("Stone of Help")
    const step1 = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.9, 0.65, 10), sandBrickMat);
    step1.position.y = 0.32;
    g.add(step1);
    const step2 = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.2, 0.65, 10), stoneMat);
    step2.position.y = 0.95;
    g.add(step2);
    const mon = new THREE.Mesh(new THREE.BoxGeometry(1.9, 5.4, 1.3), darkStoneMat);
    mon.position.set(0, 3.9, 0);
    mon.castShadow = true;
    g.add(mon);
    const goldBand = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.2, 0.16), goldMat);
    goldBand.position.set(0, 4.2, 0.68);
    g.add(goldBand);
    const halo = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 2.6, 18, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffe596, transparent: true, opacity: 0.2, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    halo.position.set(0, 10, 0);
    g.add(halo);
    const light = new THREE.PointLight(0xffdc80, 2.4, 22);
    light.position.set(0, 5.2, 1.5);
    g.add(light);
  } else if (type === 'anointing_horn_shrine') {
    // Raised Bethlehem Stone Dais with Golden Horn of Anointing Oil & Shepherd's Staff
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.9, 0.7, 12), stoneMat);
    dais.position.y = 0.35;
    dais.receiveShadow = true;
    g.add(dais);
    const altar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.3, 1.3), sandBrickMat);
    altar.position.y = 1.35;
    altar.castShadow = true;
    g.add(altar);
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.35, 10), goldMat);
    horn.position.set(0, 2.35, 0);
    horn.rotation.z = -0.55;
    horn.castShadow = true;
    g.add(horn);
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.4, 8), timberMat);
    staff.position.set(1.6, 2.0, 0.2);
    staff.rotation.z = 0.14;
    g.add(staff);
    const crook = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 8, 14, Math.PI * 1.15), timberMat);
    crook.position.set(1.22, 3.65, 0.2);
    g.add(crook);
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.7, 2.2, 16, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffe494, transparent: true, opacity: 0.2, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    beam.position.y = 9.0;
    g.add(beam);
    const light = new THREE.PointLight(0xffdc78, 2.8, 22);
    light.position.set(0, 3.2, 0.8);
    g.add(light);
  } else if (type === 'david_harp_courtyard') {
    // Royal Limestone & Cedar Courtyard with Gleaming Golden Harp & Lanterns
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.0, 0.55, 12), sandBrickMat);
    floor.position.y = 0.27;
    floor.receiveShadow = true;
    g.add(floor);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 3.8, 8), stoneMat);
      col.position.set(Math.cos(a) * 4.5, 2.35, Math.sin(a) * 4.5);
      col.castShadow = true;
      g.add(col);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.28, 0.78), goldMat);
      cap.position.set(Math.cos(a) * 4.5, 4.3, Math.sin(a) * 4.5);
      g.add(cap);
    }
    const ped = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.1, 1.4), darkStoneMat);
    ped.position.y = 1.05;
    g.add(ped);
    // Golden Harp Frame + Strings
    const harpGroup = new THREE.Group();
    harpGroup.position.set(0, 2.55, 0);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.3, 8), goldMat);
    pillar.position.set(-0.65, 0, 0);
    harpGroup.add(pillar);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.085, 8, 18, Math.PI * 0.92), goldMat);
    arch.position.set(0.15, 0.25, 0);
    arch.rotation.z = -0.35;
    harpGroup.add(arch);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, 0.32), goldMat);
    base.position.set(0, -1.05, 0);
    harpGroup.add(base);
    const strMat = makeMat(0xfff4c2, 0.25, 0.8, 0xffd86b, 0.5);
    for (let s = 0; s < 5; s++) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.4 + s * 0.14, 5), strMat);
      st.position.set(-0.4 + s * 0.22, -0.2 + s * 0.06, 0);
      harpGroup.add(st);
    }
    g.add(harpGroup);
    animatedList.push((t) => { harpGroup.rotation.y = Math.sin(t * 0.7) * 0.22; });
    const light = new THREE.PointLight(0xffd778, 2.6, 22);
    light.position.set(0, 3.6, 0.8);
    g.add(light);
  } else if (type === 'elah_camps') {
    // Opposing Battle Ridge Standards — Blue & Gold Israelite vs Crimson & Bronze Philistine
    const israelMat = makeMat(0x285699, 0.85);
    const philMat = makeMat(0x9c2626, 0.85);
    const bronzeMat = makeMat(0xa8763e, 0.38, 0.65);
    for (const side of [-1, 1]) {
      const mat = side < 0 ? israelMat : philMat;
      for (let i = 0; i < 3; i++) {
        const px = side * (3.2 + i * 1.4);
        const pz = (i - 1) * 2.8;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 5.2, 7), timberMat);
        pole.position.set(px, 2.6, pz);
        pole.castShadow = true;
        g.add(pole);
        const flag = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.1, 0.08), mat);
        flag.position.set(px + side * 0.85, 4.4, pz);
        g.add(flag);
        const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 12), bronzeMat);
        shield.rotation.z = Math.PI * 0.42 * side;
        shield.position.set(px - side * 0.5, 0.65, pz + 0.5);
        g.add(shield);
      }
      const tent = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.8, 6), side < 0 ? clothMat : darkStoneMat);
      tent.position.set(side * 5.6, 1.35, 0);
      tent.castShadow = true;
      g.add(tent);
    }
  } else if (type === 'elah_brook') {
    // Sparkling Brook of Elah with 5 Glowing Smooth River Stones & Shepherd's Staff
    const bed = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.28, 12.0), darkStoneMat);
    bed.position.y = 0.04;
    g.add(bed);
    const stream = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 11.4),
      makeMat(0x2f8ab8, 0.15, 0.25, 0x1a5678, 0.35)
    );
    stream.rotation.x = -Math.PI / 2;
    stream.position.y = 0.22;
    g.add(stream);
    const smoothStoneMat = makeMat(0xe8e0cf, 0.32, 0.2, 0xffe08a, 0.55);
    const stones = [];
    for (let i = 0; i < 5; i++) {
      const a = (i - 2) * 0.42;
      const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 1), smoothStoneMat);
      st.scale.set(1.25, 0.72, 1.0);
      st.position.set(Math.sin(a) * 1.9, 0.46, (i - 2) * 1.15);
      st.castShadow = true;
      g.add(st);
      stones.push(st);
    }
    const rockAltar = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 1), stoneMat);
    rockAltar.scale.set(1.3, 0.7, 1.1);
    rockAltar.position.set(3.2, 0.55, 0);
    g.add(rockAltar);
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 7), timberMat);
    staff.position.set(3.2, 1.9, 0);
    staff.rotation.z = -0.18;
    g.add(staff);
    const light = new THREE.PointLight(0xffe69c, 2.6, 20);
    light.position.set(0, 2.6, 0);
    g.add(light);
    animatedList.push((t) => {
      stones.forEach((s, idx) => { s.position.y = 0.46 + Math.sin(t * 2.2 + idx) * 0.08; });
    });
  } else if (type === 'goliath_stand') {
    // Towering Bronze Spear, Giant Shield & Helmet in the Valley of Elah
    const bronzeMat = makeMat(0xb8813c, 0.34, 0.72, 0x4a2c0c, 0.15);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.0, 0.5, 10), darkStoneMat);
    base.position.y = 0.25;
    g.add(base);
    // Giant upright bronze spear ("like a weaver's rod")
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 8.8, 8), timberMat);
    shaft.position.set(0.8, 4.5, -0.4);
    shaft.rotation.z = -0.12;
    shaft.castShadow = true;
    g.add(shaft);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.45, 6), bronzeMat);
    tip.position.set(1.36, 9.2, -0.4);
    tip.rotation.z = -0.12;
    g.add(tip);
    // Giant bronze shield leaning against stone
    const shield = new THREE.Mesh(new THREE.BoxGeometry(2.3, 3.8, 0.24), bronzeMat);
    shield.position.set(-1.1, 2.1, 0.5);
    shield.rotation.y = 0.35;
    shield.rotation.x = -0.18;
    shield.castShadow = true;
    g.add(shield);
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 8), goldMat);
    boss.position.set(-1.05, 2.2, 0.65);
    g.add(boss);
    // Bronze helmet
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.75, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65), bronzeMat);
    helm.position.set(0.2, 1.0, 1.4);
    g.add(helm);
  } else if (type === 'adullam_cave') {
    // Dramatic Limestone Cliff Cavern with Warm Campfire Glow (Adullam & En-gedi)
    const archL = new THREE.Mesh(new THREE.BoxGeometry(3.2, 6.2, 5.2), darkStoneMat);
    archL.position.set(-3.4, 3.1, 0);
    archL.castShadow = true;
    g.add(archL);
    const archR = new THREE.Mesh(new THREE.BoxGeometry(3.2, 6.2, 5.2), darkStoneMat);
    archR.position.set(3.4, 3.1, 0);
    archR.castShadow = true;
    g.add(archR);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(10.6, 2.6, 5.8), stoneMat);
    roof.position.set(0, 6.6, 0);
    roof.castShadow = true;
    g.add(roof);
    const back = new THREE.Mesh(new THREE.BoxGeometry(8.0, 6.2, 1.4), makeMat(0x28211b, 0.98));
    back.position.set(0, 3.1, -2.2);
    g.add(back);
    const fire = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.35, 7), emberMat);
    fire.position.set(0, 0.72, 0.6);
    g.add(fire);
    const light = new THREE.PointLight(0xff8e36, 3.2, 22);
    light.position.set(0, 2.4, 0.9);
    g.add(light);
    animatedList.push((t) => {
      fire.scale.y = 0.88 + Math.sin(t * 9) * 0.16;
      light.intensity = 2.9 + Math.sin(t * 11) * 0.45;
    });
  } else if (type === 'city_of_david') {
    // Fortified Stepped Citadel of Zion with Crenellated Walls & Golden Royal Banners
    const base = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.6, 8.8), darkStoneMat);
    base.position.y = 0.8;
    base.castShadow = true; base.receiveShadow = true;
    g.add(base);
    const keep = new THREE.Mesh(new THREE.BoxGeometry(8.6, 5.2, 6.4), sandBrickMat);
    keep.position.y = 4.2;
    keep.castShadow = true;
    g.add(keep);
    for (const sx of [-4.6, 4.6]) {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(2.6, 7.6, 2.6), stoneMat);
      tower.position.set(sx, 3.8, 3.0);
      tower.castShadow = true;
      g.add(tower);
      const crown = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.45, 2.9), goldMat);
      crown.position.set(sx, 7.75, 3.0);
      g.add(crown);
      const banner = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.6, 0.1), makeMat(0x284e8c, 0.85));
      banner.position.set(sx, 5.6, 4.38);
      g.add(banner);
    }
    const gate = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.4, 0.5), timberMat);
    gate.position.set(0, 2.8, 3.3);
    g.add(gate);
    const light = new THREE.PointLight(0xffd678, 2.4, 24);
    light.position.set(0, 5.6, 5.2);
    g.add(light);
  } else if (type === 'ark_procession') {
    // Golden Ark of the Covenant on Cedar Carrying Poles with Twin Cherubim & Incense Braziers
    const carpet = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.3, 4.8), makeMat(0x7c2036, 0.92));
    carpet.position.y = 0.15;
    g.add(carpet);
    const dais = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.7, 3.0), sandBrickMat);
    dais.position.y = 0.65;
    g.add(dais);
    const chest = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.35, 1.45), goldMat);
    chest.position.y = 1.7;
    chest.castShadow = true;
    g.add(chest);
    const mercy = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.22, 1.62), goldMat);
    mercy.position.y = 2.44;
    g.add(mercy);
    for (const sx of [-0.75, 0.75]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.22), goldMat);
      wing.position.set(sx, 3.0, 0);
      wing.rotation.z = sx * -0.45;
      g.add(wing);
    }
    for (const sz of [-0.82, 0.82]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 5.6, 8), goldMat);
      pole.rotation.z = Math.PI / 2;
      pole.position.set(0, 1.45, sz);
      g.add(pole);
    }
    for (const sx of [-2.8, 2.8]) {
      const brazier = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.24, 1.25, 8), goldMat);
      brazier.position.set(sx, 0.85, 1.6);
      g.add(brazier);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.65, 6), emberMat);
      flame.position.set(sx, 1.72, 1.6);
      g.add(flame);
    }
    const glow = new THREE.PointLight(0xffe07d, 3.2, 26);
    glow.position.set(0, 3.8, 0.6);
    g.add(glow);
  } else if (type === 'solomon_temple') {
    // SHOWPIECE: Grand Golden Solomon's Temple with Twin Bronze Pillars Jachin & Boaz + Molten Sea
    const marbleMat = makeMat(0xefe6d5, 0.72);
    const bronzeMat = makeMat(0xb87e3c, 0.32, 0.75, 0x52310c, 0.18);
    // Wide stepped limestone & marble platform
    const plat1 = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.8, 16.5), stoneMat);
    plat1.position.y = 0.4;
    plat1.receiveShadow = true;
    g.add(plat1);
    const plat2 = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.8, 13.0), marbleMat);
    plat2.position.set(0, 1.2, -1.2);
    plat2.receiveShadow = true;
    g.add(plat2);
    // Grand Main Sanctuary overlaid with gold trim
    const hall = new THREE.Mesh(new THREE.BoxGeometry(10.6, 7.6, 9.2), marbleMat);
    hall.position.set(0, 5.4, -2.4);
    hall.castShadow = true; hall.receiveShadow = true;
    g.add(hall);
    const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.65, 9.9), goldMat);
    roofTrim.position.set(0, 9.45, -2.4);
    g.add(roofTrim);
    const roofCrown = new THREE.Mesh(new THREE.BoxGeometry(9.4, 1.1, 7.8), goldMat);
    roofCrown.position.set(0, 10.2, -2.4);
    g.add(roofCrown);
    // Gilded Cedar Entrance Doors
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 5.4, 0.55), goldMat);
    doorFrame.position.set(0, 4.3, 2.3);
    g.add(doorFrame);
    const doorInner = new THREE.Mesh(new THREE.BoxGeometry(2.8, 4.6, 0.65), timberMat);
    doorInner.position.set(0, 4.1, 2.35);
    g.add(doorInner);
    // Twin Bronze Pillars: Jachin & Boaz
    for (const sx of [-3.3, 3.3]) {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.9, 1.45), marbleMat);
      ped.position.set(sx, 2.0, 3.8);
      g.add(ped);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.58, 6.8, 12), bronzeMat);
      col.position.set(sx, 5.8, 3.8);
      col.castShadow = true;
      g.add(col);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.58, 1.15, 12), goldMat);
      cap.position.set(sx, 9.65, 3.8);
      g.add(cap);
    }
    // The Bronze Molten Sea Basin in the Courtyard
    const seaPed = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.9, 1.1, 12), bronzeMat);
    seaPed.position.set(4.8, 1.35, 6.2);
    g.add(seaPed);
    const seaBowl = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 1.6, 1.1, 16), bronzeMat);
    seaBowl.position.set(4.8, 2.35, 6.2);
    seaBowl.castShadow = true;
    g.add(seaBowl);
    const seaWater = new THREE.Mesh(new THREE.CircleGeometry(2.1, 16), makeMat(0x3696c4, 0.12, 0.35, 0x1e6082, 0.4));
    seaWater.rotation.x = -Math.PI / 2;
    seaWater.position.set(4.8, 2.92, 6.2);
    g.add(seaWater);
    // Radiant Shekinah Cloud Glow above the Temple
    const cloud = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 4.6, 18, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfff0b8, transparent: true, opacity: 0.22, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    cloud.position.set(0, 14.5, -2.4);
    g.add(cloud);
    const light = new THREE.PointLight(0xffe18a, 3.8, 36);
    light.position.set(0, 7.5, 4.5);
    g.add(light);
    animatedList.push((t) => { cloud.rotation.y = t * 0.18; });
  } else if (type === 'sheba_caravan') {
    // Royal Purple & Gold Pavilion of the Queen of Sheba with Spice Chests & Gold Bullion
    const purpleMat = makeMat(0x6b2678, 0.85);
    const rug = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.24, 6.4), purpleMat);
    rug.position.y = 0.12;
    g.add(rug);
    for (const sx of [-3.4, 3.4]) {
      for (const sz of [-2.5, 2.5]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 4.2, 8), goldMat);
        pole.position.set(sx, 2.1, sz);
        g.add(pole);
      }
    }
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.2, 4), purpleMat);
    canopy.rotation.y = Math.PI / 4;
    canopy.position.y = 5.1;
    canopy.castShadow = true;
    g.add(canopy);
    for (let i = 0; i < 3; i++) {
      const chest = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.85, 0.9), i === 1 ? goldMat : timberMat);
      chest.position.set((i - 1) * 1.9, 0.65, 0.4);
      chest.castShadow = true;
      g.add(chest);
    }
    const light = new THREE.PointLight(0xffd278, 2.4, 20);
    light.position.set(0, 3.6, 0.6);
    g.add(light);
  } else if (type === 'wisdom_library') {
    // SHOWPIECE: Sunlit Marble & Cedar Scroll Library of Proverbs & Wisdom
    const marbleMat = makeMat(0xefe8da, 0.78);
    const scrollMat = makeMat(0xf5e3b3, 0.65, 0.1, 0x9c7b38, 0.18);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.7, 9.4), marbleMat);
    floor.position.y = 0.35;
    floor.receiveShadow = true;
    g.add(floor);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.8, 5.2, 0.8), marbleMat);
    backWall.position.set(0, 3.2, -3.6);
    backWall.castShadow = true;
    g.add(backWall);
    // Cedar Scroll Racks packed with golden scrolls
    for (let r = -1; r <= 1; r++) {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.6, 0.7), timberMat);
      rack.position.set(r * 3.2, 2.5, -2.85);
      g.add(rack);
      for (let row = 0; row < 3; row++) {
        for (let s = -1; s <= 1; s++) {
          const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.68, 8), scrollMat);
          scroll.rotation.x = Math.PI / 2;
          scroll.position.set(r * 3.2 + s * 0.68, 1.5 + row * 0.95, -2.42);
          g.add(scroll);
        }
      }
    }
    // Front colonnade + gilded pediment roof
    for (const sx of [-4.8, -1.8, 1.8, 4.8]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 5.0, 10), marbleMat);
      col.position.set(sx, 3.2, 3.5);
      col.castShadow = true;
      g.add(col);
    }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.65, 9.6), sandBrickMat);
    roof.position.y = 5.95;
    g.add(roof);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(12.7, 0.3, 9.9), goldMat);
    trim.position.y = 6.38;
    g.add(trim);
    // Central Wisdom Lectern with open golden scroll
    const lectern = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.4, 1.1), timberMat);
    lectern.position.set(0, 1.4, 0.6);
    g.add(lectern);
    const openScroll = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.12, 0.85), scrollMat);
    openScroll.position.set(0, 2.2, 0.6);
    openScroll.rotation.x = 0.25;
    g.add(openScroll);
    const light = new THREE.PointLight(0xffe7a8, 2.8, 24);
    light.position.set(0, 4.4, 0.8);
    g.add(light);
  } else if (type === 'seasons_sundial') {
    // Monumental Bronze & Travertine Sundial of the Seasons (Ecclesiastes 3)
    const bronzeMat = makeMat(0xb57c3a, 0.34, 0.72);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.4, 0.65, 16), stoneMat);
    base.position.y = 0.32;
    base.receiveShadow = true;
    g.add(base);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(3.9, 4.1, 0.35, 16), sandBrickMat);
    dial.position.y = 0.82;
    g.add(dial);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const mark = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.55, 0.5), i % 3 === 0 ? goldMat : darkStoneMat);
      mark.position.set(Math.cos(a) * 3.3, 1.2, Math.sin(a) * 3.3);
      mark.rotation.y = -a;
      g.add(mark);
    }
    const gnomon = new THREE.Mesh(new THREE.ConeGeometry(0.55, 4.2, 4), bronzeMat);
    gnomon.position.set(0, 2.8, -0.35);
    gnomon.rotation.x = -0.32;
    gnomon.castShadow = true;
    g.add(gnomon);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.09, 8, 24), goldMat);
    ring.position.set(0, 2.9, 0);
    ring.rotation.x = 0.5;
    g.add(ring);
    animatedList.push((t) => { ring.rotation.z = t * 0.28; });
  } else if (type === 'divided_gate') {
    // SHOWPIECE: Fractured Twin-Kingdom Gate — Judah (Gold/Blue) vs Northern Israel (Crimson/Bronze)
    const judahMat = makeMat(0x285699, 0.85);
    const israelNorthMat = makeMat(0x962c2c, 0.85);
    // Left half — Judah (South) with glowing Lamp of David
    const baseL = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.7, 3.6), stoneMat);
    baseL.position.set(-3.1, 0.35, 0);
    g.add(baseL);
    const towerL = new THREE.Mesh(new THREE.BoxGeometry(3.2, 6.2, 2.8), sandBrickMat);
    towerL.position.set(-3.1, 3.7, 0);
    towerL.castShadow = true;
    g.add(towerL);
    const bannerL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.0, 0.12), judahMat);
    bannerL.position.set(-3.1, 4.2, 1.5);
    g.add(bannerL);
    const lampL = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), goldMat);
    lampL.position.set(-3.1, 7.25, 0);
    g.add(lampL);
    // Right half — Northern Kingdom tilted slightly away across the rift
    const baseR = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.7, 3.6), darkStoneMat);
    baseR.position.set(3.2, 0.35, 0.3);
    g.add(baseR);
    const towerR = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5.8, 2.8), darkStoneMat);
    towerR.position.set(3.3, 3.5, 0.3);
    towerR.rotation.z = -0.06;
    towerR.castShadow = true;
    g.add(towerR);
    const bannerR = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.0, 0.12), israelNorthMat);
    bannerR.position.set(3.3, 4.0, 1.8);
    g.add(bannerR);
    // Dark stone rift down the center
    const rift = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.25, 7.2), makeMat(0x211b18, 0.98));
    rift.position.set(0.05, 0.12, 0.1);
    g.add(rift);
    const light = new THREE.PointLight(0xffcf6e, 2.8, 22);
    light.position.set(-3.1, 7.6, 1.2);
    g.add(light);
  } else if (type === 'bethel_altar') {
    // Cracked High-Place Stone Altar at Bethel with Flickering Bronze Braziers
    const halfL = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.6, 2.4), darkStoneMat);
    halfL.position.set(-1.35, 0.8, 0);
    halfL.rotation.z = 0.12;
    halfL.castShadow = true;
    g.add(halfL);
    const halfR = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.6, 2.4), darkStoneMat);
    halfR.position.set(1.35, 0.8, 0);
    halfR.rotation.z = -0.14;
    halfR.castShadow = true;
    g.add(halfR);
    const ash = new THREE.Mesh(new THREE.ConeGeometry(1.2, 0.55, 9), makeMat(0x4a4540, 0.98));
    ash.position.set(0, 0.28, 0.4);
    g.add(ash);
    for (const sx of [-2.8, 2.8]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 2.2, 8), stoneMat);
      col.position.set(sx, 1.1, 1.2);
      g.add(col);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 6), emberMat);
      flame.position.set(sx, 2.52, 1.2);
      g.add(flame);
    }
    const light = new THREE.PointLight(0xff7d30, 2.5, 18);
    light.position.set(0, 2.6, 0.8);
    g.add(light);
  } else if (type === 'carmel_altar') {
    // SHOWPIECE (L29): Mount Carmel Water-Trench Stone Altar & Descending Pillar of Fire
    const trenchWater = new THREE.Mesh(
      new THREE.RingGeometry(3.4, 5.2, 28),
      makeMat(0x2a88c2, 0.16, 0.35, 0x164a6e, 0.45)
    );
    trenchWater.rotation.x = -Math.PI * 0.5;
    trenchWater.position.y = 0.08;
    g.add(trenchWater);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(5.25, 0.28, 8, 28), darkStoneMat);
    rim.rotation.x = Math.PI * 0.5;
    rim.position.y = 0.22;
    g.add(rim);
    // 12 stacked limestone altar stones (for the 12 tribes of Israel)
    for (let i = 0; i < 12; i++) {
      const layer = Math.floor(i / 4);
      const idx = i % 4;
      const a = (idx / 4) * Math.PI * 2 + layer * 0.4;
      const blk = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.72, 1.1), i % 2 === 0 ? stoneMat : darkStoneMat);
      blk.position.set(Math.cos(a) * 1.15, 0.38 + layer * 0.7, Math.sin(a) * 1.15);
      blk.rotation.y = a;
      blk.castShadow = true;
      g.add(blk);
    }
    // Charred timber & blazing descending Pillar of Fire
    for (let i = 0; i < 4; i++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 2.5, 6), makeMat(0x3a2414, 0.95));
      log.position.set(0, 2.32, 0);
      log.rotation.z = Math.PI * 0.5;
      log.rotation.y = (i / 4) * Math.PI;
      g.add(log);
    }
    const fireCol = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 1.55, 14.0, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
    );
    fireCol.position.y = 9.2;
    g.add(fireCol);
    const fireCore = new THREE.Mesh(
      new THREE.ConeGeometry(1.15, 6.2, 10),
      makeMat(0xffe178, 0.3, 0, 0xffaa22, 2.2)
    );
    fireCore.position.y = 5.2;
    g.add(fireCore);
    const light = new THREE.PointLight(0xff8e2b, 4.2, 34);
    light.position.set(0, 6.2, 0);
    g.add(light);
    animatedList.push((el) => {
      fireCol.scale.set(1 + Math.sin(el * 7) * 0.1, 1 + Math.cos(el * 5) * 0.05, 1 + Math.sin(el * 7) * 0.1);
      fireCore.scale.y = 0.9 + Math.sin(el * 11) * 0.18;
      light.intensity = 3.8 + Math.sin(el * 9) * 0.8;
    });
  } else if (type === 'fiery_chariot') {
    // SHOWPIECE (L29): Chariot of Fire & Flaming Horses Rising in a Whirlwind
    const chariotGroup = new THREE.Group();
    chariotGroup.position.y = 3.2;
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.6, 3.2), goldMat);
    body.castShadow = true;
    chariotGroup.add(body);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.14, 8, 16, Math.PI), emberMat);
    rim.position.set(0, 0.85, 1.55);
    chariotGroup.add(rim);
    const wheels = [];
    for (const sx of [-1.48, 1.48]) {
      const w = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.14, 8, 16), emberMat);
      w.rotation.y = Math.PI * 0.5;
      w.position.set(sx, -0.35, -0.1);
      chariotGroup.add(w);
      wheels.push(w);
    }
    // Two glowing fiery steeds in front
    for (const sx of [-0.95, 0.95]) {
      const steed = new THREE.Group();
      steed.position.set(sx, 0.25, 3.6);
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.85, 2.0), makeMat(0xffa436, 0.35, 0.2, 0xff6a00, 1.4));
      steed.add(torso);
      const neck = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.1, 0.55), makeMat(0xffc952, 0.3, 0.2, 0xff7b14, 1.6));
      neck.position.set(0, 0.75, 0.85);
      neck.rotation.x = 0.35;
      steed.add(neck);
      chariotGroup.add(steed);
    }
    g.add(chariotGroup);
    // Golden whirlwind rings beneath
    const rings = [];
    for (let i = 0; i < 4; i++) {
      const r = new THREE.Mesh(
        new THREE.TorusGeometry(1.6 + i * 0.65, 0.12, 8, 22),
        new THREE.MeshBasicMaterial({ color: 0xffc857, transparent: true, opacity: 0.55 })
      );
      r.rotation.x = Math.PI * 0.5;
      r.position.y = 0.9 + i * 1.1;
      g.add(r);
      rings.push(r);
    }
    const light = new THREE.PointLight(0xff9c33, 3.8, 30);
    light.position.set(0, 5.2, 1.2);
    g.add(light);
    animatedList.push((el) => {
      chariotGroup.position.y = 3.2 + Math.sin(el * 2.2) * 0.55;
      chariotGroup.rotation.x = -0.14 + Math.sin(el * 1.7) * 0.05;
      wheels.forEach((w) => { w.rotation.x = el * 3.5; });
      rings.forEach((r, i) => { r.rotation.z = el * (1.5 + i * 0.4); });
    });
  } else if (type === 'great_fish_arch') {
    // SHOWPIECE (L30): Joppa Pier & Giant Stylized Whale/Great Fish Tail Rising from the Deep
    const seaPool = new THREE.Mesh(
      new THREE.CircleGeometry(6.8, 28),
      makeMat(0x165a85, 0.15, 0.35, 0x0d3654, 0.4)
    );
    seaPool.rotation.x = -Math.PI * 0.5;
    seaPool.position.y = 0.08;
    g.add(seaPool);
    // Wooden Joppa dock pier
    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.32, 6.4), timberMat);
    deck.position.set(-4.2, 1.15, 2.2);
    deck.castShadow = true;
    g.add(deck);
    for (const px of [-5.4, -3.0]) {
      for (const pz of [0.2, 4.2]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 1.8, 7), timberMat);
        post.position.set(px, 0.75, pz);
        g.add(post);
      }
    }
    // Stylized Great Fish arching back & tail fluke
    const fishMat = makeMat(0x284e6b, 0.38, 0.25, 0x10283d, 0.2);
    const fishGroup = new THREE.Group();
    const archBack = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.95, 10, 20, Math.PI), fishMat);
    archBack.position.set(0.8, 0.2, -0.5);
    archBack.castShadow = true;
    fishGroup.add(archBack);
    const tailStem = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, 3.6, 8), fishMat);
    tailStem.position.set(3.4, 2.2, -0.5);
    tailStem.rotation.z = -0.35;
    fishGroup.add(tailStem);
    for (const side of [-1, 1]) {
      const fluke = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.28, 1.25), fishMat);
      fluke.position.set(4.1 + side * 0.8, 3.85, -0.5 + side * 0.55);
      fluke.rotation.y = side * 0.45;
      fluke.rotation.z = side * 0.22;
      fishGroup.add(fluke);
    }
    g.add(fishGroup);
    animatedList.push((el) => {
      fishGroup.position.y = Math.sin(el * 1.4) * 0.35;
      fishGroup.rotation.z = Math.sin(el * 1.1) * 0.06;
    });
  } else if (type === 'nineveh_harbor') {
    // SHOWPIECE (L30): Monumental Nineveh Winged-Bull Gate & Repentance Braziers
    const assyrBrick = makeMat(0xc49562, 0.9);
    const lapisMat = makeMat(0x234c82, 0.55, 0.25);
    for (const sx of [-4.2, 4.2]) {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(3.8, 8.2, 3.8), assyrBrick);
      tower.position.set(sx, 4.1, 0);
      tower.castShadow = true;
      g.add(tower);
      const band = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.75, 4.0), lapisMat);
      band.position.set(sx, 6.8, 0);
      g.add(band);
      // Stylized stone guardian lamassu beside each tower
      const bull = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 2.6), stoneMat);
      bull.position.set(sx * 0.55, 1.1, 2.1);
      g.add(bull);
      const brazier = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.95, 7), emberMat);
      brazier.position.set(sx, 8.65, 0);
      g.add(brazier);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.4, 3.4), assyrBrick);
    lintel.position.set(0, 6.4, 0);
    g.add(lintel);
    const light = new THREE.PointLight(0xff9b40, 2.6, 26);
    light.position.set(0, 7.5, 2.0);
    g.add(light);
  } else if (type === 'isaiah_throne') {
    // SHOWPIECE (L31): Isaiah's Radiant Throne Vision — Golden Dais, Seraphim Wings & Burning Coal
    const dais1 = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.2, 0.7, 16), stoneMat);
    dais1.position.y = 0.35;
    g.add(dais1);
    const dais2 = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.3, 0.7, 16), sandBrickMat);
    dais2.position.y = 1.05;
    g.add(dais2);
    // High & Lifted Up Golden Throne
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 2.2), goldMat);
    seat.position.set(0, 2.1, -0.4);
    g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.8, 4.6, 0.5), goldMat);
    back.position.set(0, 4.3, -1.35);
    back.castShadow = true;
    g.add(back);
    // Radiant Seraphim Wings of Light flanking the throne
    const wingMat = makeMat(0xfff1c2, 0.25, 0.2, 0xffd566, 1.6);
    const wings = [];
    for (const sx of [-1, 1]) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.8, 0.22), wingMat);
      w.position.set(sx * 3.1, 4.9, -0.6);
      w.rotation.z = sx * 0.28;
      g.add(w);
      wings.push(w);
    }
    // Floating Glowing Coal Brazier in front
    const brazier = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.45, 1.1, 10), goldMat);
    brazier.position.set(0, 1.95, 2.1);
    g.add(brazier);
    const coal = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), emberMat);
    coal.position.set(0, 2.75, 2.1);
    g.add(coal);
    const light = new THREE.PointLight(0xffe08a, 4.0, 32);
    light.position.set(0, 6.2, 0.8);
    g.add(light);
    animatedList.push((el) => {
      wings.forEach((w, i) => {
        const sx = i === 0 ? -1 : 1;
        w.rotation.z = sx * (0.24 + Math.sin(el * 2.5) * 0.12);
      });
      coal.position.y = 2.75 + Math.sin(el * 3.0) * 0.15;
    });
  } else if (type === 'hezekiah_conduit') {
    // SHOWPIECE (L31): Hezekiah's Broad Wall & Shimmering Pool of Siloam
    const wall = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.6, 2.6), stoneMat);
    wall.position.set(0, 2.3, -2.5);
    wall.castShadow = true;
    g.add(wall);
    const tunnelArch = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 2.8, 12, 1, false, 0, Math.PI), darkStoneMat);
    tunnelArch.rotation.z = Math.PI * 0.5;
    tunnelArch.rotation.y = Math.PI * 0.5;
    tunnelArch.position.set(0, 1.1, -2.3);
    g.add(tunnelArch);
    const pool = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 0.25, 4.8),
      makeMat(0x2884b0, 0.15, 0.35, 0x124d6e, 0.35)
    );
    pool.position.set(0, 0.15, 1.8);
    g.add(pool);
    const curb = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.45, 5.4), sandBrickMat);
    curb.position.set(0, 0.05, 1.8);
    g.add(curb);
    for (const sx of [-4.4, 4.4]) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), goldMat);
      lamp.position.set(sx, 4.9, -2.5);
      g.add(lamp);
    }
  } else if (type === 'potters_house') {
    // SHOWPIECE (L32): Jeremiah's Potter's House with Spinning Wooden Wheel & Terracotta Jars
    const hut = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.6, 5.2), mudBrickMat);
    hut.position.set(0, 1.8, -1.8);
    hut.castShadow = true;
    g.add(hut);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.24, 3.4), timberMat);
    canopy.position.set(0, 3.2, 2.2);
    g.add(canopy);
    for (const sx of [-2.8, 2.8]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.2, 7), timberMat);
      p.position.set(sx, 1.6, 3.6);
      g.add(p);
    }
    // Animated Spinning Potter's Wheel & Wet Clay Vessel
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(0, 0.95, 2.1);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.18, 16), timberMat);
    wheelGroup.add(disc);
    const clayMat = makeMat(0xb5633f, 0.62);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.52, 0.85, 12), clayMat);
    pot.position.y = 0.52;
    wheelGroup.add(pot);
    g.add(wheelGroup);
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.95, 8), timberMat);
    axle.position.set(0, 0.48, 2.1);
    g.add(axle);
    // Drying terracotta jars beside the workshop
    for (let i = 0; i < 4; i++) {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.72, 9), clayMat);
      jar.position.set(-2.4 + i * 0.75, 0.36, 1.2 + (i % 2) * 0.6);
      g.add(jar);
    }
    animatedList.push((el) => {
      wheelGroup.rotation.y = el * 3.8;
    });
  } else if (type === 'exile_ruins') {
    // SHOWPIECE (L32): Broken Columns of Jerusalem & Single Hopeful Dawn Lantern
    for (const [cx, cz, ch, tilt] of [[-3.4, -1.2, 4.8, 0.08], [3.4, -1.2, 3.4, -0.14], [-1.6, 2.0, 2.2, 0.18], [2.2, 1.8, 1.9, -0.22]]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, ch, 10), stoneMat);
      col.position.set(cx, ch * 0.5, cz);
      col.rotation.z = tilt;
      col.castShadow = true;
      g.add(col);
    }
    const fallen = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 4.2, 10), darkStoneMat);
    fallen.rotation.z = Math.PI * 0.5;
    fallen.rotation.y = 0.4;
    fallen.position.set(0.4, 0.55, 0.5);
    g.add(fallen);
    // Hopeful golden morning lantern ("His mercies never fail")
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 2.8, 8), goldMat);
    stand.position.set(0, 1.4, -1.8);
    g.add(stand);
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), makeMat(0xffe082, 0.2, 0.2, 0xffbe3b, 1.9));
    lantern.position.set(0, 3.05, -1.8);
    g.add(lantern);
    const light = new THREE.PointLight(0xffcb66, 3.0, 24);
    light.position.set(0, 3.4, -1.8);
    g.add(light);
  } else if (type === 'babylon_gate') {
    // SHOWPIECE (L33): Glazed Blue Ishtar Gate & Hanging Garden Vines of Babylon
    const ishtarBlue = makeMat(0x1b5299, 0.42, 0.35, 0x0b2a54, 0.25);
    const vineMat = makeMat(0x367d42, 0.85);
    for (const sx of [-4.2, 4.2]) {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(3.6, 8.6, 3.8), ishtarBlue);
      tower.position.set(sx, 4.3, 0);
      tower.castShadow = true;
      g.add(tower);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.55, 4.0), goldMat);
      trim.position.set(sx, 7.6, 0);
      g.add(trim);
      const vine = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.6, 0.35), vineMat);
      vine.position.set(sx, 6.2, 2.0);
      g.add(vine);
    }
    const archBridge = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.8, 3.4), ishtarBlue);
    archBridge.position.set(0, 6.6, 0);
    g.add(archBridge);
    const goldBand = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.45, 3.6), goldMat);
    goldBand.position.set(0, 8.05, 0);
    g.add(goldBand);
  } else if (type === 'fiery_furnace') {
    // SHOWPIECE (L33): Nebuchadnezzar's Blazing Fiery Furnace & Four Unharmed Figures
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.4, 5.8, 14), mudBrickMat);
    dome.position.y = 2.9;
    dome.castShadow = true;
    g.add(dome);
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.6, 2.2, 12), darkStoneMat);
    chimney.position.y = 6.8;
    g.add(chimney);
    // Glowing arched furnace doorway facing player
    const opening = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 3.2, 1.4),
      makeMat(0xff6a14, 0.3, 0, 0xff5500, 2.1)
    );
    opening.position.set(0, 1.65, 3.5);
    g.add(opening);
    // Four serene glowing silhouettes standing unbound in the fire
    for (let i = 0; i < 4; i++) {
      const fig = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.32, 1.85, 8),
        makeMat(i === 3 ? 0xfff8d6 : 0xffe49e, 0.2, 0.1, 0xffd25a, i === 3 ? 2.4 : 1.5)
      );
      fig.position.set(-1.05 + i * 0.7, 1.15, 3.9);
      g.add(fig);
    }
    const flameTop = new THREE.Mesh(new THREE.ConeGeometry(1.45, 3.6, 9), emberMat);
    flameTop.position.y = 9.2;
    g.add(flameTop);
    const light = new THREE.PointLight(0xff741c, 4.2, 30);
    light.position.set(0, 3.2, 5.2);
    g.add(light);
    animatedList.push((el) => {
      flameTop.scale.set(1 + Math.sin(el * 9) * 0.14, 0.9 + Math.cos(el * 11) * 0.2, 1);
      light.intensity = 3.8 + Math.sin(el * 8) * 0.7;
    });
  } else if (type === 'lions_den') {
    // SHOWPIECE (L33): Daniel's Lions' Den — Stone Pit, 3 Peaceful Stylized Lions & Angelic Light
    const pitFloor = new THREE.Mesh(new THREE.CircleGeometry(5.6, 24), darkStoneMat);
    pitFloor.rotation.x = -Math.PI * 0.5;
    pitFloor.position.y = 0.06;
    g.add(pitFloor);
    // Low circular stone parapet wall with front viewing gap
    const parapet = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.62, 8, 28, Math.PI * 1.68), stoneMat);
    parapet.rotation.x = Math.PI * 0.5;
    parapet.rotation.z = 0.5;
    parapet.position.y = 0.62;
    g.add(parapet);
    // 3 Peaceful Resting Stylized Lions (golden-tawny bodies + manes)
    const lionBodyMat = makeMat(0xc99248, 0.85);
    const lionManeMat = makeMat(0x7a471d, 0.9);
    for (const [lx, lz, rot] of [[-2.4, 1.0, 0.5], [2.5, 0.8, -0.6], [0.2, -2.5, 0.1]]) {
      const lion = new THREE.Group();
      lion.position.set(lx, 0.45, lz);
      lion.rotation.y = rot;
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.72, 0.85), lionBodyMat);
      body.castShadow = true;
      lion.add(body);
      const mane = new THREE.Mesh(new THREE.SphereGeometry(0.55, 9, 8), lionManeMat);
      mane.position.set(0.75, 0.25, 0);
      lion.add(mane);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.45, 0.45), lionBodyMat);
      head.position.set(1.05, 0.2, 0);
      lion.add(head);
      g.add(lion);
    }
    // Radiant Descending Beam of Angelic Golden Light
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 2.4, 14.0, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffe9a6, transparent: true, opacity: 0.38, side: THREE.DoubleSide })
    );
    beam.position.y = 7.0;
    g.add(beam);
    const light = new THREE.PointLight(0xffe8a3, 4.0, 30);
    light.position.set(0, 5.5, 0);
    g.add(light);
    animatedList.push((el) => {
      beam.material.opacity = 0.32 + Math.sin(el * 2.4) * 0.1;
      light.intensity = 3.6 + Math.sin(el * 2.4) * 0.6;
    });
  } else if (type === 'susa_courtyard') {
    // SHOWPIECE (L34): Susa Royal Courtyard of Queen Esther — Marble Columns, Purple Drapery & Golden Scepter
    const floor = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.42, 8.8), makeMat(0xe5dfd0, 0.5));
    floor.position.y = 0.21;
    g.add(floor);
    const purpleMat = makeMat(0x6e2b82, 0.82);
    for (const sx of [-4.4, -1.8, 1.8, 4.4]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 6.2, 10), makeMat(0xf0eadc, 0.45));
      col.position.set(sx, 3.3, -3.2);
      col.castShadow = true;
      g.add(col);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.45, 1.05), goldMat);
      cap.position.set(sx, 6.5, -3.2);
      g.add(cap);
    }
    const drape = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.2, 0.3), purpleMat);
    drape.position.set(0, 5.8, -3.0);
    g.add(drape);
    // Royal Throne & Extended Golden Scepter
    const throne = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.2, 1.6), goldMat);
    throne.position.set(0, 1.8, -1.6);
    g.add(throne);
    const scepter = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.8, 8), goldMat);
    scepter.rotation.x = Math.PI * 0.42;
    scepter.position.set(0, 2.2, 0.2);
    g.add(scepter);
    const light = new THREE.PointLight(0xffdd88, 2.8, 24);
    light.position.set(0, 5.2, 0.5);
    g.add(light);
  } else if (type === 'nehemiah_wall') {
    // SHOWPIECE (L34): Nehemiah's Rebuilt Walls, Water Gate & Ezra's Wooden Reading Podium
    for (const sx of [-4.8, 4.8]) {
      const wallSeg = new THREE.Mesh(new THREE.BoxGeometry(4.8, 5.2, 2.4), stoneMat);
      wallSeg.position.set(sx, 2.6, -1.5);
      wallSeg.castShadow = true;
      g.add(wallSeg);
    }
    // Water Gate Archway in center
    const gateTop = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.8, 2.6), sandBrickMat);
    gateTop.position.set(0, 4.8, -1.5);
    g.add(gateTop);
    // Wooden Builder Scaffolding on right wall
    for (const px of [3.2, 6.4]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 5.8, 6), timberMat);
      pole.position.set(px, 2.9, 0.2);
      g.add(pole);
    }
    const plank = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 0.9), timberMat);
    plank.position.set(4.8, 3.6, 0.2);
    g.add(plank);
    // Ezra's Raised Wooden Reading Podium & Open Torah Scroll in front of Water Gate
    const podium = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.35, 2.0), timberMat);
    podium.position.set(-1.6, 0.68, 2.2);
    podium.castShadow = true;
    g.add(podium);
    const scroll = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.18, 0.72), makeMat(0xf5ead0, 0.75));
    scroll.position.set(-1.6, 1.5, 2.2);
    scroll.rotation.x = 0.25;
    g.add(scroll);
    const light = new THREE.PointLight(0xffd98a, 2.6, 24);
    light.position.set(-1.6, 3.8, 2.2);
    g.add(light);
  } else if (type === 'bethlehem_stable') {
    // SHOWPIECE (L35): Bethlehem Stone-and-Timber Stable, Glowing Manger & Radiant Guiding Star
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.4, 4.4, 0.7), stoneMat);
    backWall.position.set(0, 2.2, -3.2);
    backWall.castShadow = true;
    g.add(backWall);
    for (const sx of [-4.0, 4.0]) {
      const sideW = new THREE.Mesh(new THREE.BoxGeometry(0.65, 4.0, 6.2), stoneMat);
      sideW.position.set(sx, 2.0, -0.2);
      sideW.castShadow = true;
      g.add(sideW);
    }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.35, 7.2), timberMat);
    roof.position.set(0, 4.5, -0.2);
    roof.rotation.x = 0.14;
    roof.castShadow = true;
    g.add(roof);
    // Warm Wooden Manger with soft golden straw glow
    const manger = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, 1.15), timberMat);
    manger.position.set(0, 0.55, -0.6);
    manger.castShadow = true;
    g.add(manger);
    const strawMat = makeMat(0xf5cf72, 0.7, 0.1, 0xffc850, 0.65);
    const straw = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.32, 0.92), strawMat);
    straw.position.set(0, 1.02, -0.6);
    g.add(straw);
    // Radiant Guiding Star of Bethlehem high above with golden light beam
    const starMat = new THREE.MeshBasicMaterial({ color: 0xfff8d6 });
    const starGroup = new THREE.Group();
    starGroup.position.set(0, 16.5, -0.6);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), starMat);
    starGroup.add(core);
    for (let r = 0; r < 3; r++) {
      const spike = new THREE.Mesh(new THREE.OctahedronGeometry(0.35, 0), starMat);
      spike.scale.set(r === 0 ? 7.5 : 1, r === 1 ? 8.5 : 1, r === 2 ? 7.5 : 1);
      starGroup.add(spike);
    }
    g.add(starGroup);
    const starBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 3.8, 16.2, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffe9a6, transparent: true, opacity: 0.24, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    starBeam.position.set(0, 8.4, -0.6);
    g.add(starBeam);
    const warmLight = new THREE.PointLight(0xffe094, 3.6, 36);
    warmLight.position.set(0, 3.2, 0.2);
    g.add(warmLight);
    animatedList.push((el) => {
      starGroup.rotation.y = el * 0.55;
      const sc = 1 + Math.sin(el * 2.4) * 0.08;
      starGroup.scale.setScalar(sc);
    });
  } else if (type === 'galilee_pier') {
    // SHOWPIECE (L35–L36): Sea of Galilee Stone Pier, Wooden Fishing Boat & Shimmering Cove
    const coveWater = new THREE.Mesh(
      new THREE.CylinderGeometry(7.2, 7.2, 0.14, 24),
      new THREE.MeshStandardMaterial({ color: 0x1d7bb5, roughness: 0.16, metalness: 0.18, transparent: true, opacity: 0.85 })
    );
    coveWater.position.set(0, 0.12, -1.5);
    g.add(coveWater);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.75, 7.4), stoneMat);
    pier.position.set(-2.6, 0.45, 1.4);
    pier.castShadow = true;
    pier.receiveShadow = true;
    g.add(pier);
    for (const pz of [-1.8, 0.2, 2.2]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.6, 7), timberMat);
      post.position.set(-1.1, 0.85, pz);
      g.add(post);
    }
    // Wooden Galilee Fishing Boat gently bobbing on the water
    const boat = new THREE.Group();
    boat.position.set(1.8, 0.52, -1.4);
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.85, 5.4), timberMat);
    hull.castShadow = true;
    boat.add(hull);
    const prow = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.6, 4), timberMat);
    prow.rotation.x = -Math.PI * 0.5;
    prow.rotation.y = Math.PI * 0.25;
    prow.position.set(0, 0.1, -3.3);
    boat.add(prow);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 4.6, 7), timberMat);
    mast.position.set(0, 2.4, -0.3);
    boat.add(mast);
    const sail = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 0.08), makeMat(0xf4ead6, 0.9));
    sail.position.set(0, 2.8, -0.15);
    boat.add(sail);
    g.add(boat);
    const coveLight = new THREE.PointLight(0xffe8b0, 2.0, 22);
    coveLight.position.set(0, 4.5, 0);
    g.add(coveLight);
    animatedList.push((el) => {
      boat.position.y = 0.52 + Math.sin(el * 1.8) * 0.11;
      boat.rotation.z = Math.sin(el * 1.4) * 0.05;
    });
  } else if (type === 'upper_room_table') {
    // SHOWPIECE (L36–L38): Jerusalem Upper Room Stone Pavilion, Wooden Table, Bread & Golden Cup
    const floor = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.5, 7.6), stoneMat);
    floor.position.y = 0.25;
    floor.receiveShadow = true;
    g.add(floor);
    for (const cx of [-4.0, 4.0]) {
      for (const cz of [-3.2, 3.2]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 4.6, 10), sandBrickMat);
        col.position.set(cx, 2.6, cz);
        col.castShadow = true;
        g.add(col);
      }
    }
    const roofBeam = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.45, 7.8), timberMat);
    roofBeam.position.set(0, 5.05, 0);
    g.add(roofBeam);
    const table = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.95, 1.8), timberMat);
    table.position.set(0, 0.95, 0);
    table.castShadow = true;
    g.add(table);
    const loaf = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), makeMat(0xc98a42, 0.85));
    loaf.scale.set(1.4, 0.65, 1.0);
    loaf.position.set(-0.6, 1.56, 0);
    g.add(loaf);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.45, 10), goldMat);
    cup.position.set(0.6, 1.65, 0);
    g.add(cup);
    const lampLight = new THREE.PointLight(0xffd584, 2.8, 24);
    lampLight.position.set(0, 3.8, 0);
    g.add(lampLight);
  } else if (type === 'gethsemane_grove') {
    // SHOWPIECE (L36–L37): Ancient Olive Grove of Gethsemane & Quiet Prayer Rock
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(2.1, 1), stoneMat);
    rock.scale.set(1.3, 0.72, 1.1);
    rock.position.set(0, 0.8, 0);
    rock.castShadow = true;
    rock.receiveShadow = true;
    g.add(rock);
    const oliveLeafMat = makeMat(0x567349, 0.88);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const r = 4.6 + (i % 2) * 1.1;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.48, 3.1, 7), timberMat);
      trunk.position.set(Math.cos(a) * r, 1.55, Math.sin(a) * r);
      trunk.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.12;
      trunk.castShadow = true;
      g.add(trunk);
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.9, 1), oliveLeafMat);
      crown.scale.set(1.25, 0.78, 1.15);
      crown.position.set(Math.cos(a) * r, 3.6, Math.sin(a) * r);
      crown.castShadow = true;
      g.add(crown);
    }
    const moonBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 3.0, 14, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xcce0ff, transparent: true, opacity: 0.14, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    moonBeam.position.set(0, 7.2, 0);
    g.add(moonBeam);
  } else if (type === 'golgotha_cross') {
    // SHOWPIECE (L37): Reverent Sunlit Wooden Cross Silhouette on Golgotha (ZERO gore, warm golden dawn rays)
    const hill = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 8.8, 3.4, 12), stoneMat);
    hill.position.y = 1.6;
    hill.receiveShadow = true;
    g.add(hill);
    const crossTimber = makeMat(0x5c3a21, 0.86);
    const upright = new THREE.Mesh(new THREE.BoxGeometry(0.65, 9.6, 0.55), crossTimber);
    upright.position.set(0, 7.8, 0);
    upright.castShadow = true;
    g.add(upright);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.62, 0.52), crossTimber);
    beam.position.set(0, 10.2, 0);
    beam.castShadow = true;
    g.add(beam);
    // Warm sunlit golden aura behind the cross
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(2.8, 4.6, 28),
      new THREE.MeshBasicMaterial({ color: 0xffe4a0, transparent: true, opacity: 0.32, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    halo.position.set(0, 10.0, -0.45);
    g.add(halo);
    const dawnLight = new THREE.PointLight(0xffd27d, 3.6, 36);
    dawnLight.position.set(0, 10.0, 1.5);
    g.add(dawnLight);
    animatedList.push((el) => {
      const s = 1 + Math.sin(el * 1.4) * 0.06;
      halo.scale.setScalar(s);
    });
  } else if (type === 'empty_garden_tomb') {
    // SHOWPIECE (L36–L37): Carved Garden Hillside Tomb, Rolled-Away Circular Stone & Radiant Resurrection Light
    const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(5.6, 1), stoneMat);
    mound.scale.set(1.25, 0.82, 1.05);
    mound.position.set(0, 2.5, -1.8);
    mound.castShadow = true;
    mound.receiveShadow = true;
    g.add(mound);
    // Stone Tomb Facade & Arched Empty Doorway glowing with radiant white-gold light
    const facade = new THREE.Mesh(new THREE.BoxGeometry(5.8, 4.2, 1.2), sandBrickMat);
    facade.position.set(0, 2.1, 2.0);
    facade.castShadow = true;
    g.add(facade);
    const doorwayGlow = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 2.9, 0.35),
      new THREE.MeshBasicMaterial({ color: 0xfffce6 })
    );
    doorwayGlow.position.set(0, 1.55, 2.52);
    g.add(doorwayGlow);
    // Massive Circular Stone Rolled Aside to the Right!
    const rolledStone = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.65, 20), darkStoneMat);
    rolledStone.rotation.x = Math.PI * 0.5;
    rolledStone.rotation.z = 0.22;
    rolledStone.position.set(3.15, 1.75, 3.05);
    rolledStone.castShadow = true;
    g.add(rolledStone);
    // Radiant Resurrection Light Beam pouring outward
    const resBeam = new THREE.Mesh(
      new THREE.ConeGeometry(3.2, 9.5, 18, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfff3bf, transparent: true, opacity: 0.28, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    resBeam.rotation.x = Math.PI * 0.5;
    resBeam.position.set(0, 1.8, 6.2);
    g.add(resBeam);
    const resLight = new THREE.PointLight(0xfff4c2, 4.2, 38);
    resLight.position.set(0, 2.6, 3.8);
    g.add(resLight);
    animatedList.push((el) => {
      resLight.intensity = 3.9 + Math.sin(el * 2.2) * 0.45;
    });
  } else if (type === 'pentecost_room') {
    // SHOWPIECE (L38): Pentecost Upper Room Archway with 12 Gently Dancing Golden Tongues of Flame
    const base = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.55, 8.2), stoneMat);
    base.position.y = 0.28;
    g.add(base);
    for (const sx of [-4.2, 0, 4.2]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 4.8, 10), sandBrickMat);
      col.position.set(sx, 2.6, -3.4);
      col.castShadow = true;
      g.add(col);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.75, 1.1), sandBrickMat);
    lintel.position.set(0, 5.2, -3.4);
    g.add(lintel);
    // 12 Gently Dancing Golden Tongues of Flame in a circle
    const flames = [];
    const flameMat = makeMat(0xffaa22, 0.2, 0, 0xff8800, 2.2);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const fl = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.95, 7), flameMat);
      fl.position.set(Math.cos(a) * 2.8, 3.2, Math.sin(a) * 2.2);
      g.add(fl);
      flames.push({ fl, phase: i * 0.65 });
    }
    const pLight = new THREE.PointLight(0xffb84d, 3.8, 32);
    pLight.position.set(0, 4.4, 0);
    g.add(pLight);
    animatedList.push((el) => {
      for (const item of flames) {
        item.fl.position.y = 3.2 + Math.sin(el * 3.4 + item.phase) * 0.28;
        item.fl.scale.set(1, 0.85 + Math.sin(el * 6.0 + item.phase) * 0.22, 1);
      }
    });
  } else if (type === 'damascus_beam') {
    // SHOWPIECE (L38–L40): Cobblestone Damascus Archway & Radiant Vertical Beam of Heavenly Light
    for (const sx of [-3.4, 3.4]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 5.4, 1.4), stoneMat);
      pillar.position.set(sx, 2.7, 0);
      pillar.castShadow = true;
      g.add(pillar);
    }
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.1, 1.6), sandBrickMat);
    archTop.position.set(0, 5.6, 0);
    g.add(archTop);
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 3.6, 26, 18, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfff6cf, transparent: true, opacity: 0.3, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    beam.position.set(0, 13, 0);
    g.add(beam);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.6, 3.5, 28),
      new THREE.MeshBasicMaterial({ color: 0xffe89c, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.y = 0.22;
    g.add(ring);
    const bLight = new THREE.PointLight(0xfff1ba, 3.8, 36);
    bLight.position.set(0, 6.5, 0);
    g.add(bLight);
    animatedList.push((el) => {
      ring.rotation.z = el * 0.45;
    });
  } else if (type === 'pauls_ship') {
    // SHOWPIECE (L39): Paul's Ancient Mediterranean Wooden Sailing Ship & Stone Harbor Pier
    const harbor = new THREE.Mesh(
      new THREE.CylinderGeometry(8.2, 8.2, 0.14, 24),
      new THREE.MeshStandardMaterial({ color: 0x166ba8, roughness: 0.16, metalness: 0.2, transparent: true, opacity: 0.86 })
    );
    harbor.position.set(0, 0.12, -1.0);
    g.add(harbor);
    const quay = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 8.0), stoneMat);
    quay.position.set(-4.2, 0.45, 1.5);
    quay.castShadow = true;
    g.add(quay);
    const ship = new THREE.Group();
    ship.position.set(1.6, 0.85, -1.2);
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.5, 8.6), timberMat);
    hull.castShadow = true;
    ship.add(hull);
    const stern = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, 1.8), timberMat);
    stern.position.set(0, 0.95, 3.5);
    ship.add(stern);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 8.2, 8), timberMat);
    mast.position.set(0, 4.4, -0.4);
    ship.add(mast);
    const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 6.2, 7), timberMat);
    yard.rotation.z = Math.PI * 0.5;
    yard.position.set(0, 6.6, -0.4);
    ship.add(yard);
    const sail = new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.2, 0.14), makeMat(0xf5ecd8, 0.88));
    sail.position.set(0, 4.5, -0.2);
    ship.add(sail);
    g.add(ship);
    animatedList.push((el) => {
      ship.position.y = 0.85 + Math.sin(el * 1.6) * 0.16;
      ship.rotation.z = Math.sin(el * 1.2) * 0.04;
    });
  } else if (type === 'patmos_cliffs') {
    // SHOWPIECE (L40): Island of Patmos Aegean Sea Cliffs, Sunlit Cave Overlook & Golden Scroll Lectern
    const cliff = new THREE.Mesh(new THREE.DodecahedronGeometry(6.2, 1), stoneMat);
    cliff.scale.set(1.3, 0.88, 1.1);
    cliff.position.set(0, 2.8, -1.8);
    cliff.castShadow = true;
    cliff.receiveShadow = true;
    g.add(cliff);
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.65, 3.8), sandBrickMat);
    ledge.position.set(0, 0.35, 2.6);
    g.add(ledge);
    const lectern = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 1.4, 8), goldMat);
    lectern.position.set(0, 1.2, 2.6);
    g.add(lectern);
    const scroll = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.16, 0.78), makeMat(0xfff5d6, 0.6, 0.1, 0xffdc80, 0.4));
    scroll.position.set(0, 1.98, 2.6);
    scroll.rotation.x = 0.25;
    g.add(scroll);
    const pLight = new THREE.PointLight(0xffe6a3, 2.8, 26);
    pLight.position.set(0, 4.2, 2.6);
    g.add(pLight);
  } else if (type === 'new_jerusalem') {
    // GRAND FINALE SHOWPIECE (L40): Radiant Crystal-Gold New Jerusalem, 12 Pearl Gates, Crystal River & Restored Tree of Life!
    const crystalGoldMat = new THREE.MeshStandardMaterial({
      color: 0xffebb0, emissive: 0xd9a83c, emissiveIntensity: 0.45,
      roughness: 0.18, metalness: 0.72, transparent: true, opacity: 0.9,
    });
    const pearlMat = new THREE.MeshStandardMaterial({
      color: 0xfffaf2, emissive: 0xffe8c2, emissiveIntensity: 0.35,
      roughness: 0.15, metalness: 0.25,
    });
    // Pure Gold Plaza Base
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 12.8, 0.75, 12), crystalGoldMat);
    plaza.position.y = 0.38;
    plaza.receiveShadow = true;
    g.add(plaza);
    // Twelve Pearl Gates arranged around the radiant walls
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const gx = Math.cos(a) * 10.2;
      const gz = Math.sin(a) * 10.2;
      const gateArch = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.6, 0.8), crystalGoldMat);
      gateArch.position.set(gx, 2.2, gz);
      gateArch.rotation.y = -a + Math.PI * 0.5;
      g.add(gateArch);
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.65, 14, 12), pearlMat);
      pearl.position.set(gx, 3.9, gz);
      g.add(pearl);
    }
    // Soaring Crystal-Gold Citadel Towers around the center
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.35, 13.5, 8), crystalGoldMat);
      spire.position.set(Math.cos(a) * 6.2, 7.1, Math.sin(a) * 6.2);
      spire.castShadow = true;
      g.add(spire);
      const cap = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), pearlMat);
      cap.position.set(Math.cos(a) * 6.2, 14.5, Math.sin(a) * 6.2);
      g.add(cap);
    }
    // Crystal River of the Water of Life flowing through the center
    const riverMat = new THREE.MeshStandardMaterial({
      color: 0x6be6ff, emissive: 0x2aa8d9, emissiveIntensity: 0.55,
      roughness: 0.1, metalness: 0.25, transparent: true, opacity: 0.88,
    });
    const riverStrip = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 22), riverMat);
    riverStrip.position.set(0, 0.78, 0);
    g.add(riverStrip);
    // THE RESTORED TREE OF LIFE (bringing the 66-book arc full circle back to Eden!)
    const treeGroup = new THREE.Group();
    treeGroup.position.set(0, 0.8, 0);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.95, 5.8, 10), goldMat);
    trunk.position.y = 2.9;
    trunk.castShadow = true;
    treeGroup.add(trunk);
    const canopyMat = new THREE.MeshStandardMaterial({
      color: 0x52d681, emissive: 0x24804a, emissiveIntensity: 0.35, roughness: 0.55,
    });
    const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(3.6, 1), canopyMat);
    canopy.scale.set(1.25, 0.88, 1.25);
    canopy.position.y = 6.8;
    treeGroup.add(canopy);
    // Twelve Glowing Fruits of the Tree of Life (one for each month!)
    const fruitMat = new THREE.MeshBasicMaterial({ color: 0xfff099 });
    for (let f = 0; f < 12; f++) {
      const a = (f / 12) * Math.PI * 2;
      const fr = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), fruitMat);
      fr.position.set(Math.cos(a) * 3.1, 6.2 + (f % 3) * 0.55, Math.sin(a) * 3.1);
      treeGroup.add(fr);
    }
    g.add(treeGroup);
    // Heavenly Glory Beam ascending from the New Jerusalem
    const gloryBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 6.8, 34, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfff4c2, transparent: true, opacity: 0.22, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    gloryBeam.position.set(0, 17, 0);
    g.add(gloryBeam);
    const cityLight = new THREE.PointLight(0xfff0b8, 5.2, 56);
    cityLight.position.set(0, 11.5, 0);
    g.add(cityLight);
    animatedList.push((el) => {
      treeGroup.rotation.y = el * 0.12;
      cityLight.intensity = 4.8 + Math.sin(el * 1.8) * 0.55;
    });
  } else {
    // Generic fallback monument
    const mon = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 4), stoneMat);
    mon.position.y = 1.5;
    g.add(mon);
  }

  scene.add(g);
  extractSetPieceColliders(g, gy, colliders, cfg && cfg.spawn);
  return g;
}

export function buildChapterWorld(scene, player, audio, cfg) {
  const b = cfg.biome || {};
  const sampler = createTerrainSampler(cfg);
  const { getTerrainHeight, getRiverCenterX, hasRiver, riverWidth, profileName } = sampler;
  const profile = BIOME_PROFILES[profileName] || BIOME_PROFILES.canaan_hills;
  const archStyle = resolveArchitectureStyle(cfg);
  const seed = (cfg.id || 5) * 1.73;

  // ---- 1. Distinct Biome Sky, Fog & Lighting ----
  const skyColor = profile.skyColor;
  const fogColor = profile.fogColor;
  scene.background = new THREE.Color(skyColor);
  scene.fog = new THREE.FogExp2(fogColor, profile.fogDensity ?? 0.0038);

  const hemi = new THREE.HemisphereLight(profile.hemiSky, profile.hemiGround, profile.hemiIntensity);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(profile.sunColor, profile.sunIntensity);
  sun.position.set(62, 74, -48);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 230;
  const sc = 88;
  sun.shadow.camera.left = -sc;
  sun.shadow.camera.right = sc;
  sun.shadow.camera.top = sc;
  sun.shadow.camera.bottom = -sc;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  // Sun disc in sky
  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(7.5, 16, 12),
    new THREE.MeshBasicMaterial({ color: profile.sunDiscColor, fog: false })
  );
  sunDisc.position.set(145, 118, -110);
  scene.add(sunDisc);

  // Optional starfield (visible in heavenly/twilight biomes or during starry epilogue)
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(360 * 3);
  for (let i = 0; i < 360; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.44;
    const rad = 240;
    starPos[i * 3] = Math.sin(phi) * Math.cos(theta) * rad;
    starPos[i * 3 + 1] = Math.cos(phi) * rad + 20;
    starPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * rad;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xfff5d4,
    size: 2.0,
    transparent: true,
    opacity: profile.starOpacity ?? 0.0,
    fog: false,
  });
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  // ---- 2. Sculpted Biome Terrain Mesh (170m radius, multi-tone vertex-colored) ----
  const segs = 128;
  const size = WORLD_RADIUS * 2;
  const terrainGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  terrainGeo.rotateX(-Math.PI * 0.5);

  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const tmpCol = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = getTerrainHeight(x, z);
    pos.setY(i, y);

    const riverDist = hasRiver ? Math.abs(x - getRiverCenterX(z)) : 999;
    colorBiomeVertex(profileName, x, z, y, seed, profile, hasRiver, riverDist, riverWidth, tmpCol);
    colors[i * 3] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMesh = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: profileName === 'new_jerusalem' ? 0.55 : 0.94,
      metalness: profileName === 'new_jerusalem' ? 0.18 : 0.02,
    })
  );
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  // ---- 3. Optional River / Nile Water Ribbon ----
  let waterMesh = null;
  if (hasRiver) {
    const wGeo = new THREE.PlaneGeometry(size, size, 16, 16);
    wGeo.rotateX(-Math.PI * 0.5);
    waterMesh = new THREE.Mesh(
      wGeo,
      new THREE.MeshStandardMaterial({
        color: profile.waterColor ?? 0x2f88a8,
        roughness: 0.16,
        metalness: 0.28,
        transparent: true,
        opacity: 0.88,
      })
    );
    waterMesh.position.y = WATER_LEVEL;
    scene.add(waterMesh);
  }

  // ---- 4. Iconic 3D Set Pieces + Authentic Horizon & Clouds + Era Buildings ----
  const animatedList = [];
  const setPieceColliders = [];
  for (const sp of (cfg.setPieces || [])) {
    addSetPiece(scene, sp, getTerrainHeight, animatedList, cfg, setPieceColliders);
  }

  addBiomeHorizonAndClouds(scene, profileName, cfg, getTerrainHeight, animatedList);
  const bldgResult = addEraBuildings(
    scene, archStyle, cfg, getTerrainHeight, getRiverCenterX, hasRiver, riverWidth, WATER_LEVEL
  );
  const placedBuildings = bldgResult.placed;
  const colliders = [...setPieceColliders, ...bldgResult.colliders];
  const buildingInfos = bldgResult.buildingInfos;

  // ---- 5. Biome-Matched Foliage, Wildflowers & Boulders ----
  const treeStyle = profile.treeStyle || 'olive_cypress';
  const trunkMat = makeMat(profileName === 'new_jerusalem' ? 0xc7a354 : 0x735133, 0.90);
  const foliageMat = makeMat(profile.foliageColor ?? 0x4b7738, 0.86, profileName === 'new_jerusalem' ? 0.35 : 0.04, profileName === 'new_jerusalem' ? 0xd9a838 : 0x000000, profileName === 'new_jerusalem' ? 0.25 : 0);
  const foliageMat2 = makeMat(profile.foliageColor2 ?? 0x5c8c42, 0.86);
  const rockMat = makeMat(profile.rockColor ?? 0x998770, 0.94);

  function seededRand(n) {
    const x = Math.sin(n * 127.1 + (cfg.id || 5) * 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  const avoidPts = (cfg.points || []).map((p) => [p.x, p.z, 9.5])
    .concat((cfg.setPieces || []).map((s) => [s.x, s.z, 11.5]))
    .concat(placedBuildings.map(([bx, bz]) => [bx, bz, 9.5]));

  let treesPlaced = 0;
  const maxTrees = profileName === 'sinai_canyon' ? 28 : 64;
  for (let i = 0; i < 190 && treesPlaced < maxTrees; i++) {
    const ang = seededRand(i * 3 + 1) * Math.PI * 2;
    const rad = 16 + seededRand(i * 3 + 2) * 114;
    const tx = Math.cos(ang) * rad;
    const tz = Math.sin(ang) * rad;
    const ty = getTerrainHeight(tx, tz);
    if (ty < WATER_LEVEL + 0.45) continue;
    if (avoidPts.some(([ax, az, ar]) => Math.hypot(tx - ax, tz - az) < ar)) continue;

    const tg = new THREE.Group();
    tg.position.set(tx, ty, tz);
    const sc = 0.82 + seededRand(i * 3 + 3) * 0.58;
    const useAlt = (i % 3 === 0);
    const fMat = useAlt ? foliageMat2 : foliageMat;

    let kind = treeStyle;
    if (treeStyle === 'olive_cypress') kind = (i % 3 === 0) ? 'cypress' : 'olive';
    else if (treeStyle === 'cedar_olive') kind = (i % 2 === 0) ? 'cedar' : 'olive';
    else if (treeStyle === 'palm_cypress') kind = (i % 3 === 0) ? 'cypress' : 'palm';

    if (kind === 'palm') {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * sc, 0.28 * sc, 6.0 * sc, 6), trunkMat);
      trunk.position.y = 3.0 * sc;
      trunk.rotation.z = (seededRand(i + 99) - 0.5) * 0.18;
      trunk.castShadow = true;
      tg.add(trunk);
      for (let f = 0; f < 6; f++) {
        const frond = new THREE.Mesh(new THREE.BoxGeometry(2.4 * sc, 0.08, 0.55 * sc), fMat);
        const fa = (f / 6) * Math.PI * 2;
        frond.position.set(Math.cos(fa) * 1.05 * sc, 5.9 * sc, Math.sin(fa) * 1.05 * sc);
        frond.rotation.y = -fa;
        frond.rotation.z = -0.35;
        tg.add(frond);
      }
    } else if (kind === 'cypress') {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * sc, 0.28 * sc, 2.2 * sc, 6), trunkMat);
      trunk.position.y = 1.1 * sc;
      tg.add(trunk);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.05 * sc, 6.6 * sc, 7), fMat);
      cone.position.y = 4.6 * sc;
      cone.castShadow = true;
      tg.add(cone);
    } else if (kind === 'cedar') {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * sc, 0.42 * sc, 4.6 * sc, 7), trunkMat);
      trunk.position.y = 2.3 * sc;
      trunk.castShadow = true;
      tg.add(trunk);
      for (let t = 0; t < 3; t++) {
        const bough = new THREE.Mesh(new THREE.CylinderGeometry((2.4 - t * 0.55) * sc, (2.8 - t * 0.55) * sc, 0.72 * sc, 8), fMat);
        bough.position.y = (3.4 + t * 1.35) * sc;
        bough.castShadow = true;
        tg.add(bough);
      }
    } else if (kind === 'acacia') {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * sc, 0.28 * sc, 3.2 * sc, 6), trunkMat);
      trunk.position.y = 1.6 * sc;
      trunk.castShadow = true;
      tg.add(trunk);
      const canopy = new THREE.Mesh(new THREE.CylinderGeometry(2.5 * sc, 1.5 * sc, 0.75 * sc, 8), fMat);
      canopy.position.y = 3.35 * sc;
      canopy.castShadow = true;
      tg.add(canopy);
    } else {
      // Olive / Golden Tree of Life (multi-cluster rounded crown)
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * sc, 0.34 * sc, 2.8 * sc, 6), trunkMat);
      trunk.position.y = 1.4 * sc;
      trunk.castShadow = true;
      tg.add(trunk);
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.0 * sc, 0), fMat);
      crown.scale.set(1.25, 0.76, 1.15);
      crown.position.y = 3.5 * sc;
      crown.castShadow = true;
      tg.add(crown);
    }
    scene.add(tg);
    treesPlaced++;
  }

  // Lush wildflower tufts in Canaan & Galilee meadows
  if (profile.wildflowers) {
    const flowerCols = [0xf5d442, 0xe85d5d, 0xffffff, 0x9b6be8];
    const fMats = flowerCols.map((c) => makeMat(c, 0.75));
    for (let i = 0; i < 42; i++) {
      const ang = seededRand(i * 7 + 801) * Math.PI * 2;
      const rad = 12 + seededRand(i * 7 + 802) * 95;
      const fx = Math.cos(ang) * rad;
      const fz = Math.sin(ang) * rad;
      const fy = getTerrainHeight(fx, fz);
      if (fy < WATER_LEVEL + 0.5) continue;
      if (avoidPts.some(([ax, az, ar]) => Math.hypot(fx - ax, fz - az) < ar * 0.65)) continue;
      const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), fMats[i % fMats.length]);
      tuft.scale.set(1.4, 0.65, 1.4);
      tuft.position.set(fx, fy + 0.16, fz);
      scene.add(tuft);
    }
  }

  // Scattered boulders
  for (let i = 0; i < 36; i++) {
    const ang = seededRand(i * 5 + 400) * Math.PI * 2;
    const rad = 18 + seededRand(i * 5 + 401) * 116;
    const rx = Math.cos(ang) * rad;
    const rz = Math.sin(ang) * rad;
    const ry = getTerrainHeight(rx, rz);
    if (ry < WATER_LEVEL + 0.2) continue;
    if (avoidPts.some(([ax, az, ar]) => Math.hypot(rx - ax, rz - az) < ar * 0.8)) continue;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75 + seededRand(i + 500) * 1.15, 0), rockMat);
    rock.scale.set(1.3, 0.72, 1.1);
    rock.position.set(rx, ry + 0.3, rz);
    rock.rotation.y = seededRand(i + 600) * Math.PI;
    rock.castShadow = true; rock.receiveShadow = true;
    scene.add(rock);
  }

  // ---- 6. Ridable Ground Animals (ALL registered in mounts!) ----
  const mounts = [];
  const animalSpecs = cfg.animals || [
    { kind: 'horse', x: -12, z: 16 },
    { kind: 'horse', x: 18, z: -12 },
    { kind: 'donkey', x: -24, z: -10 },
    { kind: 'camel', x: 26, z: 14 },
    { kind: 'sheep', x: 8, z: 22 },
    { kind: 'sheep', x: 12, z: 24 },
  ];

  animalSpecs.forEach((spec, i) => {
    const m = buildAnimalMesh(spec.kind || 'horse', i);
    const my = getTerrainHeight(spec.x, spec.z);
    m.position.set(spec.x, my, spec.z);
    m.userData.homeX = spec.x;
    m.userData.homeZ = spec.z;
    scene.add(m);
    mounts.push(m);
  });

  function animateMountGait(m, dt, el, moving, galloping, airborne) {
    const u = m.userData;
    if (!u || !u.legs) return;
    if (airborne) {
      u.legs[0].rotation.z = 0.42;
      u.legs[1].rotation.z = 0.32;
      u.legs[2].rotation.z = -0.36;
      u.legs[3].rotation.z = -0.30;
      return;
    }
    const freq = moving ? (galloping ? 13.5 : 7.5) : 1.4;
    const amp = moving ? (galloping ? 0.50 : 0.30) : 0.03;
    const ph = u.phase || 0;
    u.legs[0].rotation.z = Math.sin(el * freq + ph) * amp;
    u.legs[1].rotation.z = Math.sin(el * freq + Math.PI + ph) * amp;
    u.legs[2].rotation.z = Math.sin(el * freq + Math.PI * 0.8 + ph) * amp;
    u.legs[3].rotation.z = Math.sin(el * freq + Math.PI * 1.8 + ph) * amp;
    if (u.neckPivot) {
      u.neckPivot.rotation.z = moving ? Math.sin(el * freq * 0.5) * 0.08 : Math.sin(el * 1.2 + ph) * 0.05;
    }
    if (u.tail) {
      u.tail.rotation.z = 0.35 + Math.sin(el * (moving ? 7 : 2.2) + ph) * 0.14;
    }
  }

  function releaseMount(m) {
    if (!m || !m.userData) return;
    m.userData.ridden = false;
    m.userData.homeX = m.position.x;
    m.userData.homeZ = m.position.z;
    m.position.y = getTerrainHeight(m.position.x, m.position.z);
  }

  // ---- 7. 12 Auto-Collecting Blessings (2.8m radius, ZERO E prompt) ----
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

  const harvestTypes = cfg.harvestTypes || [
    { name: 'Golden Figs', color: 0x9b4ca8, glow: 0xd98cff },
    { name: 'Honey Dates', color: 0xd98a2b, glow: 0xffc66e },
    { name: 'Valley Olives', color: 0x6f8c38, glow: 0xb0db5c },
  ];

  const defaultHarvestCoords = [
    [-22, 24], [-28, 4], [-22, -18], [-8, -28],
    [12, -26], [28, -14], [32, 6], [24, 24],
    [6, 30], [-14, 14], [14, 8], [-4, -10],
  ];
  const harvestCoords = cfg.harvestCoords || defaultHarvestCoords;

  const harvests = harvestCoords.map(([hx, hz], i) => {
    const type = harvestTypes[i % harvestTypes.length];
    const hy = getTerrainHeight(hx, hz) + 1.05;
    const grp = new THREE.Group();
    grp.position.set(hx, hy, hz);

    const orb = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.32, 0),
      new THREE.MeshStandardMaterial({
        color: type.color,
        emissive: type.glow,
        emissiveIntensity: 0.55,
        roughness: 0.32,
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
    return { group: grp, orb, type, x: hx, z: hz, baseY: hy, phase: i * 0.9, regrowAt: 0 };
  });

  function findNearestHarvest() {
    if (!player || !player.root) return null;
    const px = player.root.position.x;
    const pz = player.root.position.z;
    let best = null;
    let bestD = 2.8;
    for (const h of harvests) {
      if (!h.group.visible) continue;
      const d = Math.hypot(h.x - px, h.z - pz);
      if (d < bestD) { bestD = d; best = h; }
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
    window.dispatchEvent(new CustomEvent('thebook:blessings-changed', { detail: { blessings, delta: 1, source: 'harvest' } }));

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

  // ---- 8. Epilogue Sky/Light FX Hook ----
  const epilogueBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(1.8, 5.5, 65, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffe49e,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  epilogueBeam.position.set(0, 32, 0);
  epilogueBeam.visible = false;
  scene.add(epilogueBeam);

  function setEpilogueMood(mood, progress) {
    if (mood === 'reset') {
      scene.background.setHex(skyColor);
      scene.fog.color.setHex(fogColor);
      starMat.opacity = b.starOpacity ?? 0.0;
      epilogueBeam.visible = false;
      sun.intensity = b.sunIntensity ?? 1.65;
      return;
    }
    epilogueBeam.visible = true;
    const pulse = 0.2 + Math.sin(progress * Math.PI) * 0.28;
    epilogueBeam.material.opacity = pulse;
    epilogueBeam.rotation.y = progress * Math.PI * 3;
    if (mood === 'starry_covenant' || mood === 'jacobs_ladder' || mood === 'passover_night') {
      scene.background.lerpColors(new THREE.Color(skyColor), new THREE.Color(0x0c1733), Math.min(1, progress * 1.4));
      scene.fog.color.copy(scene.background);
      starMat.opacity = Math.min(0.95, progress * 1.6);
      sun.intensity = Math.max(0.5, 1.5 - progress * 0.9);
    } else if (mood === 'nile_sunset' || mood === 'egypt_caravan' || mood === 'sinai_thunder' || mood === 'burning_gold') {
      scene.background.lerpColors(new THREE.Color(skyColor), new THREE.Color(0xc96c38), Math.sin(progress * Math.PI));
      scene.fog.color.copy(scene.background);
      starMat.opacity = Math.max(0, (progress - 0.55) * 1.5);
    } else {
      // Golden dawn / whirlwind clearing
      scene.background.lerpColors(new THREE.Color(skyColor), new THREE.Color(0xf4cf84), Math.sin(progress * Math.PI) * 0.7);
      scene.fog.color.copy(scene.background);
    }
  }

  // ---- 7. Named 3D Biblical Characters & Quiet Unnamed Townsfolk (Levels 5–40) ----
  const npcSystem = buildChapterNPCs(scene, cfg, getTerrainHeight, WATER_LEVEL);
  const townsfolkSystem = buildBackgroundTownsfolk(scene, cfg, getTerrainHeight, WATER_LEVEL, buildingInfos, colliders);

  function update(dt, elapsed, allowHarvest = true) {
    for (const fn of animatedList) fn(elapsed);
    npcSystem.update(dt, elapsed);
    townsfolkSystem.update(dt, elapsed);

    // Gentle animal roaming when not ridden
    for (const m of mounts) {
      const u = m.userData;
      if (u.ridden) continue;
      const a = elapsed * 0.24 + u.phase;
      const tx = u.homeX + Math.cos(a) * 3.8;
      const tz = u.homeZ + Math.sin(a * 0.85) * 3.8;
      const dx = tx - m.position.x;
      const dz = tz - m.position.z;
      const dist = Math.hypot(dx, dz);
      const moving = dist > 0.15;
      if (moving) {
        const step = Math.min(dist, dt * 1.35);
        m.position.x += (dx / dist) * step;
        m.position.z += (dz / dist) * step;
        m.position.y = getTerrainHeight(m.position.x, m.position.z);
        m.rotation.y = Math.atan2(-dz, dx);
      }
      animateMountGait(m, dt, elapsed, moving, false, false);
    }

    // Auto-collect Blessings + regrow
    const nowSec = performance.now() / 1000;
    for (const h of harvests) {
      if (!h.group.visible) {
        if (nowSec >= h.regrowAt) h.group.visible = true;
      } else {
        h.orb.rotation.y = elapsed * 1.5 + h.phase;
        h.group.position.y = h.baseY + Math.sin(elapsed * 2.4 + h.phase) * 0.16;
      }
    }
    if (allowHarvest && findNearestHarvest()) {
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
    mounts,
    harvests,
    colliders,
    buildingInfos,
    npcs: npcSystem.npcs,
    townsfolk: townsfolkSystem.villagers,
    getTerrainHeight,
    getRiverCenterX,
    hasRiver,
    animateMountGait,
    // v28: player.js drives the ridden mount through animateRidden — without this the ridden horse froze its legs
    animateRidden(m, dt, el, moving, galloping, airborne) {
      m.position.y = getTerrainHeight(m.position.x, m.position.z) + (m.userData.jumpY || 0);
      animateMountGait(m, dt, el, moving, galloping, airborne);
    },
    releaseMount,
    getNearbyFruit: () => null,
    getFruitPrompt: () => null,
    tryPick,
    getBlessings: () => blessings,
    setEpilogueMood,
    update,
  };
}
