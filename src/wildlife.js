import * as THREE from 'three';
import { getTerrainHeight, getRiverCenterX } from './terrain.js';

function createDeer(isStag = false) {
  const g = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: isStag ? 0x9c6e46 : 0xb58559, roughness: 0.85 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xe6d4bc, roughness: 0.9 });
  const antlerMat = new THREE.MeshStandardMaterial({ color: 0xddd1bc, roughness: 0.7 });

  // Torso
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.85, 6, 10), coatMat);
  body.rotation.z = Math.PI / 2;
  body.position.set(0, 1.05, 0);
  body.castShadow = true;
  g.add(body);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 8), bellyMat);
  chest.position.set(0.35, 0.98, 0);
  g.add(chest);

  // Legs
  const legGeo = new THREE.CylinderGeometry(0.06, 0.045, 0.95, 6);
  const legOffsets = [
    [0.42, 0.48, 0.16],
    [0.42, 0.48, -0.16],
    [-0.42, 0.48, 0.16],
    [-0.42, 0.48, -0.16],
  ];
  const legs = [];
  for (const [lx, ly, lz] of legOffsets) {
    const l = new THREE.Mesh(legGeo, coatMat);
    l.position.set(lx, ly, lz);
    l.castShadow = true;
    g.add(l);
    legs.push(l);
  }

  // Articulated neck & head
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0.55, 1.2, 0);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.65, 7), coatMat);
  neck.position.set(0.12, 0.28, 0);
  neck.rotation.z = -0.35;
  neckPivot.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), coatMat);
  head.scale.set(1.35, 0.9, 0.85);
  head.position.set(0.3, 0.58, 0);
  neckPivot.add(head);

  // Ears
  const earGeo = new THREE.ConeGeometry(0.06, 0.22, 5);
  const earL = new THREE.Mesh(earGeo, coatMat);
  earL.position.set(0.2, 0.72, 0.12);
  earL.rotation.x = 0.4;
  const earR = earL.clone();
  earR.position.z = -0.12;
  earR.rotation.x = -0.4;
  neckPivot.add(earL, earR);

  if (isStag) {
    for (const side of [-1, 1]) {
      const a1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.55, 5), antlerMat);
      a1.position.set(0.22, 0.88, side * 0.12);
      a1.rotation.x = side * 0.35;
      a1.rotation.z = -0.2;
      const a2 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.32, 5), antlerMat);
      a2.position.set(0.3, 1.02, side * 0.22);
      a2.rotation.x = side * 0.6;
      neckPivot.add(a1, a2);
    }
  }

  g.add(neckPivot);
  g.userData = { neckPivot, legs };
  return g;
}

export function buildWildlife(scene) {
  // 1. Drifting Golden Pollen / Fireflies across Eden
  const pollenCount = 260;
  const pPos = new Float32Array(pollenCount * 3);
  const pPhase = new Float32Array(pollenCount);
  for (let i = 0; i < pollenCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 140;
    pPos[i * 3 + 1] = 1.2 + Math.random() * 14;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 140;
    pPhase[i] = Math.random() * Math.PI * 2;
  }
  const pollenGeo = new THREE.BufferGeometry();
  pollenGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pollenMat = new THREE.PointsMaterial({
    color: 0xffe89e,
    size: 0.22,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const pollenGroup = new THREE.Group();
  const pollen = new THREE.Points(pollenGeo, pollenMat);
  pollenGroup.add(pollen);
  scene.add(pollenGroup);

  // 2. Fluttering Colorful Butterflies
  const butterflyGroup = new THREE.Group();
  scene.add(butterflyGroup);
  const butterflies = [];
  const wingGeo = new THREE.PlaneGeometry(0.22, 0.16);
  const bfColors = [0xffc947, 0x73d2f6, 0xf287b7, 0xfff5d6, 0xb892ff];
  for (let i = 0; i < 26; i++) {
    const bf = new THREE.Group();
    const wMat = new THREE.MeshBasicMaterial({
      color: bfColors[i % bfColors.length],
      side: THREE.DoubleSide,
    });
    const wL = new THREE.Mesh(wingGeo, wMat);
    wL.position.x = -0.1;
    const wR = new THREE.Mesh(wingGeo, wMat);
    wR.position.x = 0.1;
    bf.add(wL, wR);

    const cx = (Math.random() - 0.5) * 75;
    const cz = (Math.random() - 0.5) * 75;
    bf.userData = {
      wL, wR,
      cx, cz,
      radius: 2.5 + Math.random() * 5.5,
      speed: 0.6 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      flapSpeed: 11 + Math.random() * 6,
    };
    butterflyGroup.add(bf);
    butterflies.push(bf);
  }

  // 3. Soaring White Doves / Birds overhead
  const birdsGroup = new THREE.Group();
  scene.add(birdsGroup);
  const birds = [];
  const birdWingGeo = new THREE.PlaneGeometry(0.95, 0.34);
  const birdMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, side: THREE.DoubleSide });
  for (let i = 0; i < 12; i++) {
    const bird = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.65, 6), birdMat);
    body.rotation.x = Math.PI / 2;
    const wL = new THREE.Mesh(birdWingGeo, birdMat);
    wL.position.x = -0.45;
    wL.rotation.x = Math.PI / 2;
    const wR = new THREE.Mesh(birdWingGeo, birdMat);
    wR.position.x = 0.45;
    wR.rotation.x = Math.PI / 2;
    bird.add(body, wL, wR);

    bird.userData = {
      wL, wR,
      cx: (Math.random() - 0.5) * 35,
      cz: (Math.random() - 0.5) * 35,
      altitude: 22 + Math.random() * 18,
      radius: 18 + Math.random() * 28,
      speed: 0.16 + Math.random() * 0.14,
      phase: Math.random() * Math.PI * 2,
    };
    birdsGroup.add(bird);
    birds.push(bird);
  }

  // 3b. Shimmering Silver-Gold Fish in the Crystal River (Day 5)
  const fishGroup = new THREE.Group();
  scene.add(fishGroup);
  const fishList = [];
  const fishBodyGeo = new THREE.CapsuleGeometry(0.11, 0.34, 4, 8);
  fishBodyGeo.rotateZ(Math.PI / 2);
  const fishTailGeo = new THREE.ConeGeometry(0.13, 0.24, 4);
  fishTailGeo.rotateZ(-Math.PI / 2);
  const fishColors = [0xd4f1f9, 0xffd275, 0x8be0e8, 0xffe49c];
  for (let i = 0; i < 16; i++) {
    const f = new THREE.Group();
    const fMat = new THREE.MeshStandardMaterial({
      color: fishColors[i % fishColors.length],
      emissive: fishColors[i % fishColors.length],
      emissiveIntensity: 0.28,
      metalness: 0.65,
      roughness: 0.22,
    });
    const body = new THREE.Mesh(fishBodyGeo, fMat);
    const tail = new THREE.Mesh(fishTailGeo, fMat);
    tail.position.x = -0.28;
    f.add(body, tail);
    f.userData = {
      tail,
      zBase: -42 + i * 5.2,
      zSpan: 8 + (i % 4) * 3,
      latOffset: ((i % 5) - 2) * 1.15,
      speed: 0.45 + (i % 4) * 0.14,
      phase: i * 1.37,
    };
    fishGroup.add(f);
    fishList.push(f);
  }

  // 4. Gentle Grazing Deer in the Living Creatures Meadow (around 22, 34) & valley
  const deerGroup = new THREE.Group();
  scene.add(deerGroup);
  const deerSpecs = [
    { x: 22, z: 33, stag: true },
    { x: 26, z: 36, stag: false },
    { x: 18, z: 37, stag: false },
    { x: -24, z: 22, stag: true },
    { x: -28, z: 25, stag: false },
  ];
  const deerList = [];
  for (let i = 0; i < deerSpecs.length; i++) {
    const spec = deerSpecs[i];
    const d = createDeer(spec.stag);
    d.position.set(spec.x, getTerrainHeight(spec.x, spec.z), spec.z);
    d.rotation.y = i * 1.4;
    d.userData.homeX = spec.x;
    d.userData.homeZ = spec.z;
    d.userData.phase = i * 1.7;
    deerGroup.add(d);
    deerList.push(d);
  }

  return {
    pollenGroup,
    butterflyGroup,
    birdsGroup,
    fishGroup,
    deerGroup,
    update(dt, elapsed) {
      // Shimmering river fish
      for (const f of fishList) {
        const u = f.userData;
        const z = u.zBase + Math.sin(elapsed * u.speed + u.phase) * u.zSpan;
        const dz = Math.cos(elapsed * u.speed + u.phase) * u.zSpan * u.speed;
        const x = getRiverCenterX(z) + u.latOffset + Math.sin(elapsed * 1.2 + u.phase) * 0.6;
        const y = -0.18 + Math.sin(elapsed * 2.1 + u.phase) * 0.08;
        const dx = x - f.position.x;
        f.position.set(x, y, z);
        f.rotation.y = Math.atan2(-dz, dx || 0.01);
        u.tail.rotation.y = Math.sin(elapsed * 10 + u.phase) * 0.42;
      }
      // Pollen drift
      const arr = pollenGeo.attributes.position.array;
      for (let i = 0; i < pollenCount; i++) {
        arr[i * 3] += Math.sin(elapsed * 0.4 + pPhase[i]) * dt * 0.45;
        arr[i * 3 + 1] += Math.cos(elapsed * 0.7 + pPhase[i]) * dt * 0.2;
      }
      pollenGeo.attributes.position.needsUpdate = true;

      // Butterflies
      for (const bf of butterflies) {
        const u = bf.userData;
        const a = elapsed * u.speed + u.phase;
        const bx = u.cx + Math.cos(a) * u.radius;
        const bz = u.cz + Math.sin(a * 1.3) * u.radius;
        const by = getTerrainHeight(bx, bz) + 1.1 + Math.sin(elapsed * 2.4 + u.phase) * 0.45;
        bf.position.set(bx, by, bz);
        bf.rotation.y = -a;
        const flap = Math.sin(elapsed * u.flapSpeed + u.phase) * 0.95;
        u.wL.rotation.y = flap;
        u.wR.rotation.y = -flap;
      }

      // Birds
      for (const b of birds) {
        const u = b.userData;
        const a = elapsed * u.speed + u.phase;
        const bx = u.cx + Math.cos(a) * u.radius;
        const bz = u.cz + Math.sin(a) * u.radius;
        const by = u.altitude + Math.sin(elapsed * 0.8 + u.phase) * 1.8;
        b.position.set(bx, by, bz);
        b.rotation.y = -a;
        const flap = Math.sin(elapsed * 4.5 + u.phase) * 0.42;
        u.wL.rotation.z = flap;
        u.wR.rotation.z = -flap;
      }

      // Deer gentle grazing & slow wandering
      for (const d of deerList) {
        const u = d.userData;
        const grazeCycle = Math.sin(elapsed * 0.45 + u.phase);
        if (grazeCycle > 0.2) {
          // Grazing head down
          u.neckPivot.rotation.z = THREE.MathUtils.lerp(u.neckPivot.rotation.z, -0.78, dt * 2.2);
          for (const l of u.legs) l.rotation.z = THREE.MathUtils.lerp(l.rotation.z, 0, dt * 4);
        } else {
          // Gentle head up + slow walk in a small meadow loop
          u.neckPivot.rotation.z = THREE.MathUtils.lerp(u.neckPivot.rotation.z, 0.05, dt * 2.2);
          const walkA = elapsed * 0.14 + u.phase;
          const nx = u.homeX + Math.cos(walkA) * 3.2;
          const nz = u.homeZ + Math.sin(walkA) * 3.2;
          const dx = nx - d.position.x;
          const dz = nz - d.position.z;
          d.position.x += dx * dt * 0.6;
          d.position.z += dz * dt * 0.6;
          d.position.y = getTerrainHeight(d.position.x, d.position.z);
          if (Math.hypot(dx, dz) > 0.02) {
            d.rotation.y = Math.atan2(-dz, dx);
          }
          const swing = Math.sin(elapsed * 3.2 + u.phase) * 0.25;
          u.legs[0].rotation.z = swing;
          u.legs[1].rotation.z = -swing;
          u.legs[2].rotation.z = -swing;
          u.legs[3].rotation.z = swing;
        }
      }
    }
  };
}
