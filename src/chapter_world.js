import * as THREE from 'three';
import { loadBlessings, saveBlessings } from './unlocks.js?v=26';

// ============================================================================
// THE BOOK — Reusable 3D Biblical Biome & Set-Piece World Generator
// Wide 132m walkable radius, terrain out to 170m, every ground animal ridable,
// 12 auto-collecting Blessings, rich iconic 3D set pieces.
// ============================================================================

export const WORLD_RADIUS = 170;
export const WALK_RADIUS = 132;
export const WATER_LEVEL = -0.35;

export function createTerrainSampler(cfg) {
  const b = cfg.biome || {};
  const seed = (cfg.id || 5) * 1.73;
  const hillAmp = b.hillAmp ?? 2.2;
  const hasRiver = !!b.river;
  const riverXBase = b.riverX ?? -34;
  const riverWidth = b.riverWidth ?? 11.0;

  function getRiverCenterX(z) {
    return riverXBase + Math.sin(z * 0.025 + seed) * 14 + Math.cos(z * 0.012 - seed) * 6;
  }

  function getTerrainHeight(x, z) {
    const r = Math.hypot(x, z);
    // Gentle rolling hills across the valley
    let h = (
      Math.sin(x * 0.032 + seed) * Math.cos(z * 0.028 - seed * 0.5) * hillAmp +
      Math.sin((x + z) * 0.018 + seed * 1.3) * (hillAmp * 0.65) +
      Math.cos(x * 0.065 - z * 0.05) * (hillAmp * 0.25)
    );
    // Keep central story area gently graded
    const centerFlat = Math.max(0, 1 - r / 52);
    h = h * (1 - centerFlat * 0.45) + 0.55;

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

    // Outer mountain rim beyond walkable radius (134m -> 170m)
    if (r > 134) {
      const t = Math.min(1, (r - 134) / 36);
      const peak = 1 + 0.35 * Math.sin(Math.atan2(z, x) * 7 + seed);
      h += t * t * 24 * peak;
    }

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

  return { getTerrainHeight, getRiverCenterX, hasRiver, riverWidth };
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
  const legs = legOffsets.map(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075 * scale, 0.055 * scale, legH, 6), kind === 'sheep' ? darkMat : bodyMat);
    leg.position.set(lx, ly, lz);
    leg.castShadow = true;
    g.add(leg);
    return leg;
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
function addSetPiece(scene, sp, getTerrainHeight, animatedList) {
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
    const count = type === 'goshen_village' ? 4 : 3;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const dist = i === 0 ? 0 : 8.5;
      const w = i === 0 ? 9.5 : 5.5;
      const h = i === 0 ? 4.4 : 3.2;
      const d = i === 0 ? 7.2 : 4.6;
      const house = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), i % 2 === 0 ? sandBrickMat : mudBrickMat);
      house.position.set(Math.cos(a) * dist, h * 0.5 - 0.1, Math.sin(a) * dist);
      house.castShadow = true; house.receiveShadow = true;
      g.add(house);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.4, d + 0.5), timberMat);
      roof.position.set(house.position.x, h + 0.1, house.position.z);
      g.add(roof);
    }
    // Courtyard low wall
    const wall = new THREE.Mesh(new THREE.RingGeometry(11.5, 12.4, 24), stoneMat);
    wall.rotation.x = -Math.PI * 0.5;
    wall.position.y = 0.25;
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
      : (type === 'caravan_camp' ? [0xb55a30, 0xd6b072, 0x7d4c2c] : [0x8c6848, 0xa8825d, 0x6f5138]);
    const offsets = [[0, 0, 1.25], [-7.2, 4.4, 0.9], [6.8, -3.8, 0.95]];
    offsets.forEach(([ox, oz, sc], i) => {
      const tMat = makeMat(tentColors[i % tentColors.length], 0.92);
      const tent = new THREE.Mesh(new THREE.ConeGeometry(3.6 * sc, 3.4 * sc, 4), tMat);
      tent.position.set(ox, 1.6 * sc, oz);
      tent.rotation.y = Math.PI * 0.25 + i * 0.4;
      tent.castShadow = true; tent.receiveShadow = true;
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
  } else {
    // Generic fallback monument
    const mon = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 4), stoneMat);
    mon.position.y = 1.5;
    g.add(mon);
  }

  scene.add(g);
  return g;
}

export function buildChapterWorld(scene, player, audio, cfg) {
  const b = cfg.biome || {};
  const sampler = createTerrainSampler(cfg);
  const { getTerrainHeight, getRiverCenterX, hasRiver, riverWidth } = sampler;

  // ---- 1. Sky, Fog & Lighting ----
  const skyColor = b.skyColor ?? 0xd8b98a;
  const fogColor = b.fogColor ?? skyColor;
  scene.background = new THREE.Color(skyColor);
  scene.fog = new THREE.FogExp2(fogColor, b.fogDensity ?? 0.0052);

  const hemi = new THREE.HemisphereLight(b.hemiSky ?? 0xfff0d4, b.hemiGround ?? 0x8b6e4e, b.hemiIntensity ?? 0.92);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(b.sunColor ?? 0xfff1cc, b.sunIntensity ?? 1.65);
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
    new THREE.MeshBasicMaterial({ color: b.sunDiscColor ?? 0xfff5d1, fog: false })
  );
  sunDisc.position.set(145, 118, -110);
  scene.add(sunDisc);

  // Optional starfield (visible in twilight/night biomes or during starry epilogue)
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
    opacity: b.starOpacity ?? 0.0,
    fog: false,
  });
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  // ---- 2. Sculpted Terrain Mesh (170m radius, vertex-colored by height & biome) ----
  const segs = 128;
  const size = WORLD_RADIUS * 2;
  const terrainGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  terrainGeo.rotateX(-Math.PI * 0.5);

  const cLow = new THREE.Color(b.groundLow ?? 0xc9a875);
  const cMid = new THREE.Color(b.groundMid ?? 0xb8945e);
  const cHigh = new THREE.Color(b.groundHigh ?? 0x8f7a5b);
  const cBank = new THREE.Color(b.bankColor ?? 0x6f8c4a);

  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const tmpCol = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = getTerrainHeight(x, z);
    pos.setY(i, y);

    const t = Math.max(0, Math.min(1, (y + 1) / 14));
    tmpCol.copy(cLow).lerp(cMid, Math.min(1, t * 2));
    if (t > 0.5) tmpCol.lerp(cHigh, (t - 0.5) * 2);
    if (hasRiver) {
      const dist = Math.abs(x - getRiverCenterX(z));
      if (dist < riverWidth + 7) {
        const bt = 1 - Math.min(1, Math.abs(dist - riverWidth * 0.7) / 9);
        tmpCol.lerp(cBank, bt * 0.55);
      }
    }
    colors[i * 3] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMesh = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, metalness: 0.02 })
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
        color: b.waterColor ?? 0x2f88a8,
        roughness: 0.18,
        metalness: 0.25,
        transparent: true,
        opacity: 0.86,
      })
    );
    waterMesh.position.y = WATER_LEVEL;
    scene.add(waterMesh);
  }

  // ---- 4. Iconic 3D Set Pieces ----
  const animatedList = [];
  for (const sp of (cfg.setPieces || [])) {
    addSetPiece(scene, sp, getTerrainHeight, animatedList);
  }

  // ---- 5. Biome Foliage & Boulders (deterministic scatter avoiding story points) ----
  const treeStyle = b.treeStyle || 'palm';
  const trunkMat = makeMat(0x735133, 0.92);
  const foliageMat = makeMat(b.foliageColor ?? 0x4b7738, 0.88);
  const rockMat = makeMat(b.rockColor ?? 0x998770, 0.94);

  function seededRand(n) {
    const x = Math.sin(n * 127.1 + (cfg.id || 5) * 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  const avoidPts = (cfg.points || []).map((p) => [p.x, p.z, 9.5]).concat(
    (cfg.setPieces || []).map((s) => [s.x, s.z, 11.5])
  );

  let treesPlaced = 0;
  for (let i = 0; i < 160 && treesPlaced < 58; i++) {
    const ang = seededRand(i * 3 + 1) * Math.PI * 2;
    const rad = 16 + seededRand(i * 3 + 2) * 114;
    const tx = Math.cos(ang) * rad;
    const tz = Math.sin(ang) * rad;
    const ty = getTerrainHeight(tx, tz);
    if (ty < WATER_LEVEL + 0.4) continue;
    if (avoidPts.some(([ax, az, ar]) => Math.hypot(tx - ax, tz - az) < ar)) continue;

    const tg = new THREE.Group();
    tg.position.set(tx, ty, tz);
    const sc = 0.8 + seededRand(i * 3 + 3) * 0.55;
    if (treeStyle === 'palm') {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * sc, 0.28 * sc, 5.8 * sc, 6), trunkMat);
      trunk.position.y = 2.9 * sc;
      trunk.rotation.z = (seededRand(i + 99) - 0.5) * 0.16;
      trunk.castShadow = true;
      tg.add(trunk);
      for (let f = 0; f < 6; f++) {
        const frond = new THREE.Mesh(new THREE.BoxGeometry(2.3 * sc, 0.08, 0.55 * sc), foliageMat);
        const fa = (f / 6) * Math.PI * 2;
        frond.position.set(Math.cos(fa) * 1.0 * sc, 5.7 * sc, Math.sin(fa) * 1.0 * sc);
        frond.rotation.y = -fa;
        frond.rotation.z = -0.35;
        tg.add(frond);
      }
    } else if (treeStyle === 'cypress') {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * sc, 0.3 * sc, 2.2 * sc, 6), trunkMat);
      trunk.position.y = 1.1 * sc;
      tg.add(trunk);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.15 * sc, 6.4 * sc, 7), foliageMat);
      cone.position.y = 4.6 * sc;
      cone.castShadow = true;
      tg.add(cone);
    } else {
      // Olive / Mediterranean / Acacia tree
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * sc, 0.34 * sc, 2.8 * sc, 6), trunkMat);
      trunk.position.y = 1.4 * sc;
      trunk.castShadow = true;
      tg.add(trunk);
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.0 * sc, 0), foliageMat);
      crown.scale.set(1.25, 0.72, 1.15);
      crown.position.y = 3.5 * sc;
      crown.castShadow = true;
      tg.add(crown);
    }
    scene.add(tg);
    treesPlaced++;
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
    if (mood === 'starry_covenant' || mood === 'jacobs_ladder') {
      scene.background.lerpColors(new THREE.Color(skyColor), new THREE.Color(0x0c1733), Math.min(1, progress * 1.4));
      scene.fog.color.copy(scene.background);
      starMat.opacity = Math.min(0.95, progress * 1.6);
      sun.intensity = Math.max(0.5, 1.5 - progress * 0.9);
    } else if (mood === 'nile_sunset' || mood === 'egypt_caravan') {
      scene.background.lerpColors(new THREE.Color(skyColor), new THREE.Color(0xc96c38), Math.sin(progress * Math.PI));
      scene.fog.color.copy(scene.background);
      starMat.opacity = Math.max(0, (progress - 0.55) * 1.5);
    } else {
      // Golden dawn / whirlwind clearing
      scene.background.lerpColors(new THREE.Color(skyColor), new THREE.Color(0xf4cf84), Math.sin(progress * Math.PI) * 0.7);
      scene.fog.color.copy(scene.background);
    }
  }

  function update(dt, elapsed, allowHarvest = true) {
    for (const fn of animatedList) fn(elapsed);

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
    getTerrainHeight,
    getRiverCenterX,
    hasRiver,
    animateMountGait,
    releaseMount,
    getNearbyFruit: () => null,
    getFruitPrompt: () => null,
    tryPick,
    getBlessings: () => blessings,
    setEpilogueMood,
    update,
  };
}
