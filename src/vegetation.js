import * as THREE from 'three';
import { getTerrainHeight, getRiverFactor, noise2D } from './terrain.js';

// v28: keep trees off steep canyon walls and out of the southern four-headwaters canyon
function terrainSlopeTooSteep(x, z) {
  const d = 2;
  const hx = getTerrainHeight(x + d, z) - getTerrainHeight(x - d, z);
  const hz = getTerrainHeight(x, z + d) - getTerrainHeight(x, z - d);
  return Math.abs(hx) > 1.3 || Math.abs(hz) > 1.3 || Math.hypot(hx, hz) > 1.3;
}
function inSouthernHeadwatersZone(x, z) {
  return z > 68 && Math.abs(x) < 55;
}

// Seeded PRNG so Eden layout is deterministic and art-directed
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Create a lush 3-crossed-blade curved grass tuft geometry
function createGrassTuftGeometry() {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  let vertOffset = 0;

  const blades = 5;
  for (let b = 0; b < blades; b++) {
    const angle = (b / blades) * Math.PI * 2 + (b % 2) * 0.35;
    const ox = Math.cos(angle) * 0.14;
    const oz = Math.sin(angle) * 0.14;
    const lean = 0.22 + (b % 3) * 0.08;
    const h = 0.58 + (b % 3) * 0.16;
    const w = 0.085;
    const dx = -Math.sin(angle) * w;
    const dz = Math.cos(angle) * w;
    const lx = Math.cos(angle) * lean;
    const lz = Math.sin(angle) * lean;

    // 3 height segments (base, mid, tip)
    // base L, base R, mid L, mid R, tip
    positions.push(
      ox - dx, 0, oz - dz,
      ox + dx, 0, oz + dz,
      ox - dx * 0.65 + lx * 0.45, h * 0.52, oz - dz * 0.65 + lz * 0.45,
      ox + dx * 0.65 + lx * 0.45, h * 0.52, oz + dz * 0.65 + lz * 0.45,
      ox + lx, h, oz + lz
    );

    for (let k = 0; k < 5; k++) {
      normals.push(0, 1, 0);
    }
    uvs.push(0, 0, 1, 0, 0, 0.55, 1, 0.55, 0.5, 1);

    indices.push(
      vertOffset + 0, vertOffset + 1, vertOffset + 2,
      vertOffset + 1, vertOffset + 3, vertOffset + 2,
      vertOffset + 2, vertOffset + 3, vertOffset + 4
    );
    vertOffset += 5;
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  return g;
}

function injectWindShader(material, windUniforms, strength = 0.18) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = windUniforms.uTime;
    shader.uniforms.uWindStrength = { value: strength };
    shader.vertexShader = 'uniform float uTime;\nuniform float uWindStrength;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      vec4 wpInst = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
      float sway = sin(uTime * 1.85 + wpInst.x * 0.18 + wpInst.z * 0.14) * uWindStrength;
      float gust = cos(uTime * 0.95 + wpInst.x * 0.07 - wpInst.z * 0.09) * (uWindStrength * 0.45);
      float bend = clamp(position.y, 0.0, 1.5);
      transformed.x += (sway + gust) * bend * bend;
      transformed.z += (sway * 0.6) * bend * bend;
      `
    );
  };
}

// Build The Tree of Life at the Sanctuary Center (0, 0)
function buildTreeOfLife(scene) {
  const group = new THREE.Group();
  const baseY = getTerrainHeight(0, 0);
  group.position.set(0, baseY - 0.3, 0);

  const barkMat = new THREE.MeshStandardMaterial({
    color: 0x8f6b3a,
    emissive: 0x3b2609,
    emissiveIntensity: 0.35,
    roughness: 0.72,
    metalness: 0.18,
  });

  // Braided sweeping golden-bark trunk strands
  for (let i = 0; i < 4; i++) {
    const pts = [];
    const baseAngle = (i / 4) * Math.PI * 2;
    for (let s = 0; s <= 12; s++) {
      const t = s / 12;
      const a = baseAngle + t * Math.PI * 1.15;
      const r = THREE.MathUtils.lerp(1.9, 0.38, Math.pow(t, 0.75)) * (1 - t * 0.2);
      pts.push(new THREE.Vector3(Math.cos(a) * r, t * 11.2, Math.sin(a) * r));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.TubeGeometry(curve, 20, 0.62, 8, false);
    const mesh = new THREE.Mesh(tube, barkMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  // Sweeping roots gripping the sanctuary hill
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.2;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 1.2, 2.2, Math.sin(a) * 1.2),
      new THREE.Vector3(Math.cos(a) * 3.1, 0.6, Math.sin(a) * 3.1),
      new THREE.Vector3(Math.cos(a) * 5.2, -0.5, Math.sin(a) * 5.2),
    ]);
    const root = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.42, 7, false), barkMat);
    root.castShadow = true;
    group.add(root);
  }

  // Major spreading boughs
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.6, 8.2, Math.sin(a) * 0.6),
      new THREE.Vector3(Math.cos(a) * 3.6, 10.6, Math.sin(a) * 3.6),
      new THREE.Vector3(Math.cos(a) * 6.4, 12.2, Math.sin(a) * 6.4),
    ]);
    const bough = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.34, 7, false), barkMat);
    bough.castShadow = true;
    group.add(bough);
  }

  // Radiant multi-tiered emerald & golden-blossom canopy
  const leafGeo = new THREE.IcosahedronGeometry(1, 2);
  const emeraldMat = new THREE.MeshStandardMaterial({
    color: 0x3da854,
    emissive: 0x1e4d1e,
    emissiveIntensity: 0.32,
    roughness: 0.7,
  });
  const goldBlossomMat = new THREE.MeshStandardMaterial({
    color: 0xffdf80,
    emissive: 0xffb833,
    emissiveIntensity: 0.55,
    roughness: 0.5,
  });

  const canopySpecs = [
    [0, 14.5, 0, 5.6, 3.8, 5.6, false],
    [4.4, 12.6, 2.2, 4.1, 3.0, 4.1, false],
    [-4.3, 12.8, 2.0, 4.0, 2.9, 4.0, false],
    [1.8, 12.9, -4.6, 4.2, 3.0, 4.2, false],
    [-2.5, 12.5, -4.1, 3.9, 2.8, 3.9, false],
    [0, 16.8, 0, 4.2, 2.9, 4.2, true],
    [3.8, 14.2, -1.8, 2.8, 2.0, 2.8, true],
    [-3.7, 14.1, -1.2, 2.7, 2.0, 2.7, true],
    [0.5, 14.0, 4.2, 2.9, 2.1, 2.9, true],
  ];

  for (const [cx, cy, cz, sx, sy, sz, isGold] of canopySpecs) {
    const m = new THREE.Mesh(leafGeo, isGold ? goldBlossomMat : emeraldMat);
    m.position.set(cx, cy, cz);
    m.scale.set(sx, sy, sz);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  }

  // Glowing golden Fruit of Life orbs hanging under the boughs
  const fruitGeo = new THREE.SphereGeometry(0.28, 12, 10);
  const fruitMat = new THREE.MeshStandardMaterial({
    color: 0xfff0b3,
    emissive: 0xffc845,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = 3.2 + (i % 3) * 1.4;
    const f = new THREE.Mesh(fruitGeo, fruitMat);
    f.position.set(Math.cos(a) * r, 10.6 + (i % 2) * 1.1, Math.sin(a) * r);
    group.add(f);
  }

  // Warm sanctuary golden light
  const treeLight = new THREE.PointLight(0xffd77a, 3.6, 36, 1.5);
  treeLight.position.set(0, 9.5, 0);
  group.add(treeLight);

  // Rising golden Creation light motes around the Tree of Life
  const moteCount = 90;
  const motePositions = new Float32Array(moteCount * 3);
  const moteSeeds = new Float32Array(moteCount);
  for (let i = 0; i < moteCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 1.5 + Math.random() * 8.5;
    motePositions[i * 3] = Math.cos(a) * r;
    motePositions[i * 3 + 1] = Math.random() * 16;
    motePositions[i * 3 + 2] = Math.sin(a) * r;
    moteSeeds[i] = Math.random() * Math.PI * 2;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0xffe49c,
    size: 0.26,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  group.add(motes);

  scene.add(group);
  return {
    group,
    position: new THREE.Vector3(0, baseY, 0),
    update(dt, elapsed) {
      treeLight.intensity = 3.4 + Math.sin(elapsed * 1.6) * 0.45;
      const arr = moteGeo.attributes.position.array;
      for (let i = 0; i < moteCount; i++) {
        arr[i * 3 + 1] += dt * (0.65 + (i % 4) * 0.15);
        arr[i * 3] += Math.sin(elapsed * 0.9 + moteSeeds[i]) * dt * 0.25;
        if (arr[i * 3 + 1] > 18) arr[i * 3 + 1] = 0.5;
      }
      moteGeo.attributes.position.needsUpdate = true;
    }
  };
}

// Build The Tree of Knowledge of Good and Evil + Coiling Serpent in the Eastern Glade (46, -10)
function buildTreeOfKnowledge(scene) {
  const gx = 46;
  const gz = -10;
  const baseY = getTerrainHeight(gx, gz);
  const group = new THREE.Group();
  group.position.set(gx, baseY - 0.3, gz);

  const darkBarkMat = new THREE.MeshStandardMaterial({
    color: 0x3b2d26,
    roughness: 0.88,
  });

  // Dramatic ancient gnarled trunk
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.6, 3.2, 0.4),
    new THREE.Vector3(0.4, 6.8, -0.3),
    new THREE.Vector3(-0.2, 9.5, 0.1),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 16, 1.05, 9, false), darkBarkMat);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.4;
    const bCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 7.2, 0),
      new THREE.Vector3(Math.cos(a) * 3.0, 9.2, Math.sin(a) * 3.0),
      new THREE.Vector3(Math.cos(a) * 5.2, 10.2, Math.sin(a) * 5.2),
    ]);
    const bough = new THREE.Mesh(new THREE.TubeGeometry(bCurve, 10, 0.32, 7, false), darkBarkMat);
    bough.castShadow = true;
    group.add(bough);
  }

  // Deep emerald-violet dramatic canopy
  const leafGeo = new THREE.IcosahedronGeometry(1, 2);
  const darkCanopyMat = new THREE.MeshStandardMaterial({
    color: 0x264f3b,
    emissive: 0x1a0c18,
    emissiveIntensity: 0.25,
    roughness: 0.78,
  });
  const plumCanopyMat = new THREE.MeshStandardMaterial({
    color: 0x4b2642,
    emissive: 0x220816,
    emissiveIntensity: 0.3,
    roughness: 0.72,
  });

  const lobes = [
    [0, 12.2, 0, 4.8, 3.3, 4.8, false],
    [3.8, 10.6, 1.6, 3.5, 2.5, 3.5, true],
    [-3.6, 10.8, 1.5, 3.6, 2.6, 3.6, false],
    [1.2, 10.5, -3.9, 3.4, 2.5, 3.4, false],
    [-2.0, 10.9, -3.2, 3.3, 2.4, 3.3, true],
  ];
  for (const [cx, cy, cz, sx, sy, sz, isPlum] of lobes) {
    const m = new THREE.Mesh(leafGeo, isPlum ? plumCanopyMat : darkCanopyMat);
    m.position.set(cx, cy, cz);
    m.scale.set(sx, sy, sz);
    m.castShadow = true;
    group.add(m);
  }

  // Gleaming crimson-ruby forbidden fruit
  const fruitGeo = new THREE.SphereGeometry(0.27, 12, 10);
  const fruitMat = new THREE.MeshStandardMaterial({
    color: 0xd91c38,
    emissive: 0x9e0b22,
    emissiveIntensity: 1.25,
    roughness: 0.22,
    metalness: 0.15,
  });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const r = 2.6 + (i % 3) * 1.1;
    const f = new THREE.Mesh(fruitGeo, fruitMat);
    f.position.set(Math.cos(a) * r, 8.6 + (i % 2) * 0.9, Math.sin(a) * r);
    group.add(f);
  }

  // Animated multi-segment emerald-and-bronze Serpent coiling around the trunk & low bough
  const serpentGroup = new THREE.Group();
  const sPts = [];
  const segCount = 28;
  for (let i = 0; i <= segCount; i++) {
    const t = i / segCount;
    const ang = t * Math.PI * 4.4 + 0.4;
    const rad = t < 0.72
      ? THREE.MathUtils.lerp(1.48, 1.18, t / 0.72)
      : THREE.MathUtils.lerp(1.18, 2.85, (t - 0.72) / 0.28);
    const y = THREE.MathUtils.lerp(1.4, 7.2, t);
    sPts.push(new THREE.Vector3(Math.cos(ang) * rad, y, Math.sin(ang) * rad));
  }

  const serpentEmeraldMat = new THREE.MeshStandardMaterial({
    color: 0x246b45,
    emissive: 0x10331e,
    emissiveIntensity: 0.42,
    roughness: 0.28,
    metalness: 0.58,
  });
  const serpentBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x9b7a38,
    emissive: 0x3b2a0c,
    emissiveIntensity: 0.3,
    roughness: 0.32,
    metalness: 0.68,
  });

  // Smooth core spine + articulated undulating scale segments
  const sCurve = new THREE.CatmullRomCurve3(sPts);
  const serpentCore = new THREE.Mesh(new THREE.TubeGeometry(sCurve, 52, 0.22, 10, false), serpentEmeraldMat);
  serpentCore.castShadow = true;
  serpentGroup.add(serpentCore);

  const segGeo = new THREE.SphereGeometry(1, 10, 8);
  const serpentSegments = [];
  for (let i = 0; i <= segCount; i++) {
    const t = i / segCount;
    const r = t < 0.15
      ? THREE.MathUtils.lerp(0.11, 0.28, t / 0.15)
      : (t > 0.88 ? THREE.MathUtils.lerp(0.28, 0.22, (t - 0.88) / 0.12) : 0.28);
    const mat = i % 3 === 0 ? serpentBronzeMat : serpentEmeraldMat;
    const seg = new THREE.Mesh(segGeo, mat);
    seg.position.copy(sPts[i]);
    seg.scale.set(r * 1.15, r * 0.92, r * 1.15);
    seg.userData = { base: sPts[i].clone(), t };
    serpentGroup.add(seg);
    serpentSegments.push(seg);
  }

  // Sculpted Serpent Head pivot at the end of the coil that turns to watch the player!
  const endPt = sPts[sPts.length - 1];
  const serpentHeadPivot = new THREE.Group();
  serpentHeadPivot.position.copy(endPt);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), serpentEmeraldMat);
  skull.scale.set(0.95, 0.72, 1.45);
  serpentHeadPivot.add(skull);

  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.58, 10), serpentBronzeMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.02, 0.42);
  serpentHeadPivot.add(snout);

  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.48), serpentBronzeMat);
  jaw.position.set(0, -0.14, 0.22);
  serpentHeadPivot.add(jaw);

  // Subtle glowing amber-emerald eyes
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xffd24d,
    emissive: 0x9eff47,
    emissiveIntensity: 2.4,
    roughness: 0.15,
  });
  const eyeGeo = new THREE.SphereGeometry(0.075, 8, 8);
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(0.18, 0.08, 0.26);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.position.set(-0.18, 0.08, 0.26);
  serpentHeadPivot.add(eyeL, eyeR);

  // Subtle flickering forked tongue
  const tongueGroup = new THREE.Group();
  const tongueMat = new THREE.MeshBasicMaterial({ color: 0xd93648 });
  const tStem = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.26), tongueMat);
  tStem.position.set(0, -0.06, 0.72);
  const tForkL = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.02, 0.14), tongueMat);
  tForkL.position.set(0.045, -0.06, 0.88);
  tForkL.rotation.y = 0.45;
  const tForkR = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.02, 0.14), tongueMat);
  tForkR.position.set(-0.045, -0.06, 0.88);
  tForkR.rotation.y = -0.45;
  tongueGroup.add(tStem, tForkL, tForkR);
  serpentHeadPivot.add(tongueGroup);

  const serpentEyeLight = new THREE.PointLight(0xa3ff4d, 1.4, 8, 1.8);
  serpentEyeLight.position.set(0, 0.05, 0.5);
  serpentHeadPivot.add(serpentEyeLight);

  serpentGroup.add(serpentHeadPivot);
  group.add(serpentGroup);

  // Subtle crimson-amber glade accent light + mist ring
  const gladeLight = new THREE.PointLight(0xe0485a, 1.8, 22, 1.6);
  gladeLight.position.set(0, 6.5, 0);
  group.add(gladeLight);

  const mistGeo = new THREE.SphereGeometry(3.2, 10, 8);
  const mistMat = new THREE.MeshBasicMaterial({
    color: 0xcbd5e1,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const m = new THREE.Mesh(mistGeo, mistMat);
    m.position.set(Math.cos(a) * 9.5, 1.4, Math.sin(a) * 9.5);
    m.scale.set(1.6, 0.55, 1.6);
    group.add(m);
  }

  scene.add(group);
  return {
    group,
    position: new THREE.Vector3(gx, baseY, gz),
    serpentHeadWorldPos(out = new THREE.Vector3()) {
      return serpentHeadPivot.getWorldPosition(out);
    },
    update(dt, elapsed, playerPos) {
      serpentGroup.rotation.y = Math.sin(elapsed * 0.75) * 0.06;
      serpentGroup.position.y = Math.sin(elapsed * 1.25) * 0.09;
      for (const seg of serpentSegments) {
        const { base, t } = seg.userData;
        const wave = Math.sin(elapsed * 3.1 - t * 14.0) * (0.045 + t * 0.08);
        seg.position.set(
          base.x + Math.cos(t * 14.0) * wave,
          base.y + Math.sin(elapsed * 2.2 - t * 10.0) * 0.04,
          base.z + Math.sin(t * 14.0) * wave
        );
      }
      // Subtle tongue flick every few seconds
      const flick = Math.max(0, Math.sin(elapsed * 1.9) - 0.68) * 3.1;
      tongueGroup.scale.z = 0.2 + flick * 0.9;
      tongueGroup.visible = flick > 0.05;
      // Head smoothly watches the player when nearby
      if (playerPos) {
        const localTarget = playerPos.clone();
        localTarget.y += 1.5;
        serpentGroup.worldToLocal(localTarget);
        const dx = localTarget.x - serpentHeadPivot.position.x;
        const dy = localTarget.y - serpentHeadPivot.position.y;
        const dz = localTarget.z - serpentHeadPivot.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 26) {
          const desiredYaw = Math.atan2(dx, dz);
          const desiredPitch = THREE.MathUtils.clamp(-Math.atan2(dy, dist), -0.45, 0.55);
          serpentHeadPivot.rotation.y = THREE.MathUtils.lerp(serpentHeadPivot.rotation.y, desiredYaw, Math.min(1, dt * 3.5));
          serpentHeadPivot.rotation.x = THREE.MathUtils.lerp(serpentHeadPivot.rotation.x, desiredPitch, Math.min(1, dt * 3.5));
        } else {
          serpentHeadPivot.rotation.y = Math.sin(elapsed * 0.9) * 0.55 - 1.1;
          serpentHeadPivot.rotation.x = 0.15 + Math.sin(elapsed * 1.4) * 0.08;
        }
      }
    }
  };
}

export function buildVegetation(scene) {
  const vegGroup = new THREE.Group();
  scene.add(vegGroup);
  const rand = mulberry32(7772026);
  const windUniforms = { uTime: { value: 0 } };
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  // 1. 8,500 GPU-INSTANCED WIND-SWAYING EMERALD GRASS TUFTS
  const grassCount = 8500;
  const grassGeom = createGrassTuftGeometry();
  const grassMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.82,
    side: THREE.DoubleSide,
  });
  injectWindShader(grassMat, windUniforms, 0.22);

  const grassMesh = new THREE.InstancedMesh(grassGeom, grassMat, grassCount);
  grassMesh.receiveShadow = true;
  let placed = 0;
  let attempts = 0;
  while (placed < grassCount && attempts < grassCount * 4) {
    attempts++;
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * 78;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const y = getTerrainHeight(x, z);
    if (y < 0.7 || y > 14.5) continue;
    if (getRiverFactor(x, z) > 0.35) continue;
    if (Math.hypot(x, z) < 4.5) continue; // Keep roots of Tree of Life clear

    dummy.position.set(x, y - 0.04, z);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    const sc = 0.75 + rand() * 0.85;
    dummy.scale.set(sc, sc * (0.85 + rand() * 0.45), sc);
    dummy.updateMatrix();
    grassMesh.setMatrixAt(placed, dummy.matrix);

    const tone = noise2D(x * 0.06, z * 0.06);
    color.setHSL(0.25 + tone * 0.06, 0.52 + rand() * 0.14, 0.28 + tone * 0.16);
    grassMesh.setColorAt(placed, color);
    placed++;
  }
  grassMesh.count = placed;
  grassMesh.instanceMatrix.needsUpdate = true;
  if (grassMesh.instanceColor) grassMesh.instanceColor.needsUpdate = true;
  vegGroup.add(grassMesh);

  // 2. 1,400 COLORFUL WILDFLOWERS (Lupines, Daisies, Poppies, Marigolds)
  const flowerCount = 1400;
  const stemGeom = new THREE.CylinderGeometry(0.02, 0.025, 0.55, 4);
  stemGeom.translate(0, 0.275, 0);
  const blossomGeom = new THREE.DodecahedronGeometry(0.16, 0);
  blossomGeom.translate(0, 0.62, 0);

  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b732e, roughness: 0.85 });
  const blossomMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
  injectWindShader(stemMat, windUniforms, 0.25);
  injectWindShader(blossomMat, windUniforms, 0.25);

  const stemInst = new THREE.InstancedMesh(stemGeom, stemMat, flowerCount);
  const blossomInst = new THREE.InstancedMesh(blossomGeom, blossomMat, flowerCount);

  const palette = [
    new THREE.Color('#8c5cd9'), // purple lupine
    new THREE.Color('#a97cf0'), // lavender lupine
    new THREE.Color('#fff9ed'), // white daisy
    new THREE.Color('#e84545'), // crimson poppy
    new THREE.Color('#f7b931'), // golden marigold
  ];

  // Cluster wildflowers naturally across the meadow (especially rich in the southern Wildflower Grove)
  const clusterCenters = [
    [-8, 34], [14, 30], [-22, 18], [26, 22], [-34, -12],
    [16, -24], [-14, -30], [6, 16], [-18, 42], [28, 6],
  ];

  let fPlaced = 0;
  for (let i = 0; i < flowerCount * 3 && fPlaced < flowerCount; i++) {
    let x, z;
    if (rand() < 0.72) {
      const cc = clusterCenters[Math.floor(rand() * clusterCenters.length)];
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * 16;
      x = cc[0] + Math.cos(a) * r;
      z = cc[1] + Math.sin(a) * r;
    } else {
      const a = rand() * Math.PI * 2;
      const r = 7 + Math.sqrt(rand()) * 62;
      x = Math.cos(a) * r;
      z = Math.sin(a) * r;
    }
    const y = getTerrainHeight(x, z);
    if (y < 0.9 || y > 13) continue;
    if (getRiverFactor(x, z) > 0.3) continue;

    dummy.position.set(x, y - 0.03, z);
    dummy.rotation.set((rand() - 0.5) * 0.18, rand() * Math.PI * 2, (rand() - 0.5) * 0.18);
    const sc = 0.75 + rand() * 0.85;
    dummy.scale.set(sc, sc * (0.85 + rand() * 0.6), sc);
    dummy.updateMatrix();
    stemInst.setMatrixAt(fPlaced, dummy.matrix);
    blossomInst.setMatrixAt(fPlaced, dummy.matrix);

    const col = palette[Math.floor(rand() * palette.length)];
    blossomInst.setColorAt(fPlaced, col);
    fPlaced++;
  }
  stemInst.count = fPlaced;
  blossomInst.count = fPlaced;
  stemInst.instanceMatrix.needsUpdate = true;
  blossomInst.instanceMatrix.needsUpdate = true;
  if (blossomInst.instanceColor) blossomInst.instanceColor.needsUpdate = true;
  vegGroup.add(stemInst, blossomInst);

  // 3. LUSH VALLEY TREES (Broadleaf Emerald + Blooming Jacaranda / Paradise Trees)
  const valleyTreeMax = 115;
  const trunkGeo = new THREE.CylinderGeometry(0.28, 0.52, 4.6, 7);
  trunkGeo.translate(0, 2.3, 0);
  // Organic bumpy foliage silhouette (perturbed vertices so trees never look like smooth lollipops)
  function makeOrganicCrown(radius, yOff, xOff, zOff, seed) {
    const g = new THREE.IcosahedronGeometry(radius, 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
      const bump = 1.0 + 0.22 * Math.sin(vx * 2.1 + seed) * Math.cos(vy * 2.3 - seed) + 0.14 * Math.sin(vz * 2.7 + vx);
      p.setXYZ(i, vx * bump * 1.15 + xOff, vy * bump * 0.85 + yOff, vz * bump * 1.15 + zOff);
    }
    g.computeVertexNormals();
    return g;
  }
  const crownGeo = makeOrganicCrown(2.55, 5.4, 0, 0, 1.3);
  const crownTopGeo = makeOrganicCrown(1.85, 6.9, 0.85, 0.45, 4.7);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4e35, roughness: 0.9 });
  const crownMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78 });

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, valleyTreeMax);
  const crownInst = new THREE.InstancedMesh(crownGeo, crownMat, valleyTreeMax);
  const crownTopInst = new THREE.InstancedMesh(crownTopGeo, crownMat, valleyTreeMax);
  trunkInst.castShadow = true;
  crownInst.castShadow = true;
  crownInst.receiveShadow = true;
  crownTopInst.castShadow = true;

  const treeCols = [
    new THREE.Color('#2f7d3a'),
    new THREE.Color('#3f9142'),
    new THREE.Color('#4fa347'),
    new THREE.Color('#9c72d9'), // Blooming purple Jacaranda
    new THREE.Color('#b68cf0'), // Soft lavender Paradise blossom
    new THREE.Color('#e3b857'), // Golden blossom tree
  ];

  // Keep key sightlines and landmarks open
  const clearZones = [
    [0, 0, 16],      // Tree of Life sanctuary
    [46, -10, 16],   // Tree of Knowledge glade
    [-46, 8, 12],    // Western overlook
    [-6, 36, 12],    // Wildflower grove
    [22, 34, 12],    // Wildlife meadow
    [0, 24, 10],     // Player spawn sightline to Tree of Life
  ];

  let tPlaced = 0;
  const valleyTrees = []; // recorded so fruit clusters can hang on real trees
  for (let i = 0; i < 900 && tPlaced < valleyTreeMax; i++) {
    const a = rand() * Math.PI * 2;
    const r = 17 + Math.sqrt(rand()) * 58;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const y = getTerrainHeight(x, z);
    if (y < 1.3 || y > 16) continue;
    if (getRiverFactor(x, z) > 0.25) continue;
    if (terrainSlopeTooSteep(x, z) || inSouthernHeadwatersZone(x, z)) continue;

    let blocked = false;
    for (const [cx, cz, cr] of clearZones) {
      if (Math.hypot(x - cx, z - cz) < cr) { blocked = true; break; }
    }
    if (blocked) continue;

    const sc = 0.85 + rand() * 0.75;
    dummy.position.set(x, y - 0.2, z);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    const sy = sc * (0.9 + rand() * 0.35);
    dummy.scale.set(sc, sy, sc);
    valleyTrees.push({ x, z, groundY: y, scale: sc, scaleY: sy });
    dummy.updateMatrix();
    trunkInst.setMatrixAt(tPlaced, dummy.matrix);
    crownInst.setMatrixAt(tPlaced, dummy.matrix);
    crownTopInst.setMatrixAt(tPlaced, dummy.matrix);

    const pick = rand() < 0.32 ? treeCols[3 + Math.floor(rand() * 3)] : treeCols[Math.floor(rand() * 3)];
    crownInst.setColorAt(tPlaced, pick);
    crownTopInst.setColorAt(tPlaced, pick.clone().offsetHSL(0, 0, 0.05));
    tPlaced++;
  }
  trunkInst.count = tPlaced;
  crownInst.count = tPlaced;
  crownTopInst.count = tPlaced;
  trunkInst.instanceMatrix.needsUpdate = true;
  crownInst.instanceMatrix.needsUpdate = true;
  crownTopInst.instanceMatrix.needsUpdate = true;
  if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
  if (crownTopInst.instanceColor) crownTopInst.instanceColor.needsUpdate = true;
  vegGroup.add(trunkInst, crownInst, crownTopInst);

  // 4. 380+ TALL UPRIGHT HIMALAYAN CEDARS BLANKETING ALL MOUNTAIN SLOPES (ZERO BARE MOUNTAINS!)
  const cedarMax = 380;
  const cedarTrunkGeo = new THREE.CylinderGeometry(0.25, 0.48, 4.2, 6);
  cedarTrunkGeo.translate(0, 2.1, 0);
  const cedarTier1 = new THREE.ConeGeometry(3.0, 6.2, 7);
  cedarTier1.translate(0, 5.8, 0);
  const cedarTier2 = new THREE.ConeGeometry(2.2, 5.4, 7);
  cedarTier2.translate(0, 9.2, 0);

  const cedarMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86 });
  const cTrunkInst = new THREE.InstancedMesh(cedarTrunkGeo, trunkMat, cedarMax);
  const cT1Inst = new THREE.InstancedMesh(cedarTier1, cedarMat, cedarMax);
  const cT2Inst = new THREE.InstancedMesh(cedarTier2, cedarMat, cedarMax);

  let cPlaced = 0;
  for (let i = 0; i < 1600 && cPlaced < cedarMax; i++) {
    const a = rand() * Math.PI * 2;
    const r = 64 + rand() * 68;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const y = getTerrainHeight(x, z);
    if (y < 4.5) continue;
    if (terrainSlopeTooSteep(x, z) || inSouthernHeadwatersZone(x, z)) continue;
    // Keep waterfall face clear
    if (z < -52 && Math.abs(x + 28) < 16) continue;

    const sc = 1.05 + rand() * 1.15;
    dummy.position.set(x, y - 0.5, z);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.scale.set(sc, sc * (1.0 + rand() * 0.4), sc);
    dummy.updateMatrix();
    cTrunkInst.setMatrixAt(cPlaced, dummy.matrix);
    cT1Inst.setMatrixAt(cPlaced, dummy.matrix);
    cT2Inst.setMatrixAt(cPlaced, dummy.matrix);

    color.setHSL(0.36 + rand() * 0.05, 0.42, 0.16 + rand() * 0.1);
    cT1Inst.setColorAt(cPlaced, color);
    cT2Inst.setColorAt(cPlaced, color.clone().offsetHSL(0, 0, 0.04));
    cPlaced++;
  }
  cTrunkInst.count = cPlaced;
  cT1Inst.count = cPlaced;
  cT2Inst.count = cPlaced;
  cTrunkInst.instanceMatrix.needsUpdate = true;
  cT1Inst.instanceMatrix.needsUpdate = true;
  cT2Inst.instanceMatrix.needsUpdate = true;
  if (cT1Inst.instanceColor) cT1Inst.instanceColor.needsUpdate = true;
  if (cT2Inst.instanceColor) cT2Inst.instanceColor.needsUpdate = true;
  vegGroup.add(cTrunkInst, cT1Inst, cT2Inst);

  // 5. MOSSY RIVERBANK BOULDERS
  const rockCount = 95;
  const rockGeo = new THREE.DodecahedronGeometry(1, 1);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x7b786f, roughness: 0.9 });
  const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
  rockInst.castShadow = true;
  rockInst.receiveShadow = true;
  let rPlaced = 0;
  for (let i = 0; i < 600 && rPlaced < rockCount; i++) {
    const z = -62 + rand() * 140;
    const side = rand() > 0.5 ? 1 : -1;
    const x = Math.sin(z * 0.026) * 22 - 18 + Math.cos(z * 0.014 + 0.6) * 8 + side * (5.5 + rand() * 7.5);
    const y = getTerrainHeight(x, z);
    if (y < -0.5 || y > 4.5) continue;
    dummy.position.set(x, y - 0.15, z);
    dummy.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    dummy.scale.set(0.6 + rand() * 1.4, 0.4 + rand() * 0.85, 0.6 + rand() * 1.3);
    dummy.updateMatrix();
    rockInst.setMatrixAt(rPlaced, dummy.matrix);
    rPlaced++;
  }
  rockInst.count = rPlaced;
  rockInst.instanceMatrix.needsUpdate = true;
  vegGroup.add(rockInst);

  // 6. HERO LANDMARK TREES
  const treeOfLife = buildTreeOfLife(vegGroup);
  const treeOfKnowledge = buildTreeOfKnowledge(vegGroup);

  return {
    rootGroup: vegGroup,
    valleyTrees,
    treeOfLife,
    treeOfKnowledge,
    update(dt, elapsed, playerPos) {
      windUniforms.uTime.value = elapsed;
      treeOfLife.update(dt, elapsed);
      treeOfKnowledge.update(dt, elapsed, playerPos);
    }
  };
}
