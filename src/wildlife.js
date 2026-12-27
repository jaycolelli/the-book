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

  // Short tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(-0.78, 1.22, 0);
  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.26, 3, 6), bellyMat);
  tail.position.set(-0.08, -0.12, 0);
  tail.rotation.z = -0.5;
  tailPivot.add(tail);
  g.add(tailPivot);

  g.userData = { neckPivot, legs, tailPivot, knees: null };
  return g;
}


// ---------------------------------------------------------------------------
// Gentle Wild Horses (ridable) — warm chestnut, ivory/cream, dapple bay
// Built facing +X, like the deer, so both share the same heading math.
// ---------------------------------------------------------------------------
function makeLegPivot(x, z, upperLen, lowerLen, upperR, lowerR, coatMat, hoofMat, sockMat) {
  const pivot = new THREE.Group();
  pivot.position.set(x, upperLen + lowerLen, z);
  const upper = new THREE.Mesh(new THREE.CylinderGeometry(upperR * 1.25, upperR, upperLen, 7), coatMat);
  upper.position.y = -upperLen / 2;
  upper.castShadow = true;
  pivot.add(upper);
  const knee = new THREE.Group();
  knee.position.y = -upperLen;
  const lower = new THREE.Mesh(new THREE.CylinderGeometry(lowerR, lowerR * 0.85, lowerLen, 7), sockMat || coatMat);
  lower.position.y = -lowerLen / 2;
  lower.castShadow = true;
  knee.add(lower);
  const hoof = new THREE.Mesh(new THREE.CylinderGeometry(lowerR * 1.35, lowerR * 1.45, 0.09, 8), hoofMat);
  hoof.position.y = -lowerLen + 0.03;
  knee.add(hoof);
  pivot.add(knee);
  pivot.userData.knee = knee;
  return pivot;
}

function createHorse(variant) {
  const g = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: variant.coat, roughness: 0.62 });
  const maneMat = new THREE.MeshStandardMaterial({ color: variant.mane, roughness: 0.88 });
  const hoofMat = new THREE.MeshStandardMaterial({ color: 0x2e241c, roughness: 0.55 });
  const sockMat = variant.socks ? new THREE.MeshStandardMaterial({ color: variant.socks, roughness: 0.7 }) : null;
  const muzzleMat = new THREE.MeshStandardMaterial({ color: variant.muzzle, roughness: 0.7 });

  const LEG_TOP = 1.02; // hip height of the legs

  // Barrel body
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 1.05, 8, 14), coatMat);
  body.rotation.z = Math.PI / 2;
  body.position.set(-0.02, 1.42, 0);
  body.scale.set(1.0, 1.0, 0.9);
  body.castShadow = true;
  g.add(body);

  // Rounded hindquarters (croup) and chest
  const rump = new THREE.Mesh(new THREE.SphereGeometry(0.47, 14, 12), coatMat);
  rump.scale.set(1.0, 0.98, 0.9);
  rump.position.set(-0.58, 1.45, 0);
  rump.castShadow = true;
  g.add(rump);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.43, 14, 12), coatMat);
  chest.scale.set(0.9, 1.02, 0.86);
  chest.position.set(0.56, 1.4, 0);
  chest.castShadow = true;
  g.add(chest);

  if (variant.dapple) {
    const dappleMat = new THREE.MeshStandardMaterial({ color: variant.dapple, roughness: 0.6 });
    const spots = [
      [-0.62, 1.66, 0.2], [-0.4, 1.74, -0.24], [-0.2, 1.7, 0.3], [0.05, 1.76, -0.18],
      [-0.5, 1.5, 0.4], [-0.1, 1.5, -0.4], [0.3, 1.58, 0.34], [-0.75, 1.52, -0.3],
      [0.15, 1.62, 0.36], [-0.3, 1.6, -0.38],
    ];
    for (const [sx, sy, sz] of spots) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.075, 7, 6), dappleMat);
      s.scale.set(1.2, 0.7, 0.35);
      s.position.set(sx, sy, sz);
      s.lookAt(sx * 1.0, sy + 0.6, sz * 2.2);
      g.add(s);
    }
  }

  // Legs: front-left, front-right, hind-left, hind-right
  const legs = [];
  const knees = [];
  const legPos = [[0.52, 0.22], [0.52, -0.22], [-0.6, 0.22], [-0.6, -0.22]];
  for (const [lx, lz] of legPos) {
    const lp = makeLegPivot(lx, lz, 0.54, 0.52, 0.115, 0.075, coatMat, hoofMat, sockMat);
    g.add(lp);
    legs.push(lp);
    knees.push(lp.userData.knee);
  }

  // Neck & head on a pivot at the chest top
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0.62, 1.62, 0);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.27, 0.95, 10), coatMat);
  neck.position.set(0.24, 0.4, 0);
  neck.rotation.z = -0.55;
  neck.scale.set(1, 1, 0.78);
  neck.castShadow = true;
  neckPivot.add(neck);

  const headPivot = new THREE.Group();
  headPivot.position.set(0.5, 0.82, 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), coatMat);
  skull.scale.set(1.25, 1.0, 0.85);
  skull.position.set(0.08, 0.0, 0);
  skull.castShadow = true;
  headPivot.add(skull);
  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.46, 10), coatMat);
  muzzle.position.set(0.36, -0.14, 0);
  muzzle.rotation.z = -1.05;
  headPivot.add(muzzle);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), muzzleMat);
  nose.scale.set(1.0, 0.85, 1.05);
  nose.position.set(0.57, -0.25, 0);
  headPivot.add(nose);
  if (variant.blaze) {
    const blaze = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.07), new THREE.MeshStandardMaterial({ color: 0xf6f0e4, roughness: 0.7 }));
    blaze.position.set(0.3, -0.02, 0);
    blaze.rotation.z = -0.62;
    headPivot.add(blaze);
  }
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x140d09, roughness: 0.25 });
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), eyeMat);
    eye.position.set(0.16, 0.05, side * 0.155);
    headPivot.add(eye);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 6), coatMat);
    ear.position.set(-0.06, 0.24, side * 0.1);
    ear.rotation.x = side * 0.22;
    ear.rotation.z = 0.18;
    headPivot.add(ear);
  }
  // Forelock
  const forelock = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.26, 6), maneMat);
  forelock.position.set(0.02, 0.2, 0);
  forelock.rotation.z = -1.2;
  headPivot.add(forelock);
  neckPivot.add(headPivot);

  // Flowing mane along the crest of the neck (sways gently)
  const manePivot = new THREE.Group();
  manePivot.position.set(0.02, 0.12, 0);
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const strand = new THREE.Mesh(new THREE.CapsuleGeometry(0.045 - t * 0.012, 0.26, 3, 6), maneMat);
    strand.position.set(0.02 + t * 0.46, 0.2 + t * 0.62 - 0.1, 0.1 - (i % 2) * 0.02);
    strand.rotation.z = -0.95;
    strand.rotation.x = -0.35;
    manePivot.add(strand);
    const strand2 = strand.clone();
    strand2.position.z = -0.1 + (i % 2) * 0.02;
    strand2.rotation.x = 0.35;
    manePivot.add(strand2);
  }
  neckPivot.add(manePivot);
  g.add(neckPivot);

  // Flowing tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(-1.0, 1.62, 0);
  const tailTop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), maneMat);
  tailPivot.add(tailTop);
  for (let i = 0; i < 5; i++) {
    const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.075 - i * 0.006, 0.78, 4, 7), maneMat);
    lock.position.set(-0.1 - i * 0.012, -0.46, (i - 2) * 0.035);
    lock.rotation.z = -0.22;
    tailPivot.add(lock);
  }
  g.add(tailPivot);

  g.userData = { neckPivot, headPivot, manePivot, tailPivot, legs, knees, legTop: LEG_TOP };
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

  // 5. Handsome, gentle Wild Horses grazing in the sunny meadows near the
  //    player's starting valley (14, 24) and along the riverbanks.
  const horseGroup = new THREE.Group();
  scene.add(horseGroup);
  const horseSpecs = [
    { x: 13.0, z: 20.0, variant: { coat: 0x8e4f2a, mane: 0x3a2012, muzzle: 0x4a2a18, socks: 0xefe6d6, blaze: true } },   // warm chestnut
    { x: 30.0, z: 22.0, variant: { coat: 0xe9dfc9, mane: 0xf6f0e2, muzzle: 0xc9b59a } },                               // ivory / cream
    { x: 10.0, z: 28.5, variant: { coat: 0x6b3a26, mane: 0x1f140e, muzzle: 0x2a1a12, dapple: 0x8d5a40 } },              // dapple bay
  ];
  const horseList = [];
  for (let i = 0; i < horseSpecs.length; i++) {
    const spec = horseSpecs[i];
    const h = createHorse(spec.variant);
    h.position.set(spec.x, getTerrainHeight(spec.x, spec.z), spec.z);
    h.rotation.y = i * 2.1 + 0.6;
    h.userData.homeX = spec.x;
    h.userData.homeZ = spec.z;
    h.userData.phase = i * 2.3 + 0.9;
    horseGroup.add(h);
    horseList.push(h);
  }

  // Ridable mounts: every deer and every horse
  const mounts = [];
  let lastElapsed = 0;
  function registerMount(obj, kind, seatY, label) {
    const u = obj.userData;
    u.kind = kind;
    u.label = label;
    u.seatY = seatY;          // height of the animal's back above its feet
    u.ridden = false;
    u.jumpY = 0;
    u.gaitPhase = 0;
    u.gaitAmount = 0;
    u.speedNorm = 0;
    u.airborne = false;
    mounts.push(obj);
  }
  deerList.forEach((d, i) => registerMount(d, 'deer', 1.4, 'Deer'));
  horseList.forEach((h) => registerMount(h, 'horse', 1.86, 'Horse'));

  // Animate the four legs in a trot / gallop / leap cycle
  function animateMountGait(m, dt, elapsed, moving, galloping, airborne) {
    const u = m.userData;
    const target = airborne ? 1 : (moving ? 1 : 0);
    u.gaitAmount = THREE.MathUtils.lerp(u.gaitAmount, target, dt * 7);
    const freq = airborne ? 3.0 : (galloping ? 11.5 : 7.6);
    u.gaitPhase += dt * freq;
    const amp = (galloping ? 0.78 : 0.52) * u.gaitAmount;
    const ph = u.gaitPhase;
    // trot: diagonal pairs together; gallop: front pair / hind pair with offset
    let a, b, c, d;
    if (airborne) {
      a = b = 0.95; c = d = -0.85; // legs tucked forward / back in the leap
    } else if (galloping) {
      a = Math.sin(ph); b = Math.sin(ph + 0.45);
      c = Math.sin(ph + Math.PI + 0.3); d = Math.sin(ph + Math.PI + 0.75);
    } else {
      a = Math.sin(ph); b = -Math.sin(ph);
      c = -Math.sin(ph); d = Math.sin(ph);
    }
    const sw = [a, b, c, d];
    for (let i = 0; i < 4; i++) {
      u.legs[i].rotation.z = sw[i] * amp;
      if (u.knees) {
        // lower leg folds back on the backward swing
        const fold = Math.max(0, -sw[i]) * (galloping ? 0.9 : 0.55) * u.gaitAmount;
        u.knees[i].rotation.z = THREE.MathUtils.lerp(u.knees[i].rotation.z, airborne ? (i < 2 ? -1.2 : 1.0) : -fold, dt * 12);
      }
    }
    // Gentle head bob & flowing mane / tail
    const bob = Math.sin(ph * (galloping ? 1 : 2)) * (galloping ? 0.12 : 0.06) * u.gaitAmount;
    u.neckPivot.rotation.z = THREE.MathUtils.lerp(u.neckPivot.rotation.z, (airborne ? 0.18 : 0.02) + bob, dt * 8);
    if (u.tailPivot) {
      u.tailPivot.rotation.z = -0.12 - u.gaitAmount * (galloping ? 0.55 : 0.25) + Math.sin(elapsed * 5.5 + u.phase) * 0.08;
      u.tailPivot.rotation.x = Math.sin(elapsed * 3.1 + u.phase) * 0.12 + Math.sin(ph) * 0.06 * u.gaitAmount;
    }
    if (u.manePivot) {
      u.manePivot.rotation.x = Math.sin(elapsed * 6.2 + u.phase) * (0.05 + u.gaitAmount * (galloping ? 0.16 : 0.08));
    }
    // Body bounce with the gait
    const bounce = airborne ? 0 : Math.abs(Math.sin(ph)) * (galloping ? 0.09 : 0.045) * u.gaitAmount;
    m.position.y = getTerrainHeight(m.position.x, m.position.z) + u.jumpY + bounce;
  }

  function idleGraze(m, dt, elapsed, grazeDown, walkRate, loopR) {
    const u = m.userData;
    if (grazeDown) {
      u.neckPivot.rotation.z = THREE.MathUtils.lerp(u.neckPivot.rotation.z, -0.78, dt * 2.2);
      for (const l of u.legs) l.rotation.z = THREE.MathUtils.lerp(l.rotation.z, 0, dt * 4);
      if (u.knees) for (const k of u.knees) k.rotation.z = THREE.MathUtils.lerp(k.rotation.z, 0, dt * 4);
      if (u.tailPivot) u.tailPivot.rotation.x = Math.sin(elapsed * 1.7 + u.phase) * 0.18;
    } else {
      u.neckPivot.rotation.z = THREE.MathUtils.lerp(u.neckPivot.rotation.z, 0.05, dt * 2.2);
      const walkA = elapsed * walkRate + u.phase;
      const nx = u.homeX + Math.cos(walkA) * loopR;
      const nz = u.homeZ + Math.sin(walkA) * loopR;
      const dx = nx - m.position.x;
      const dz = nz - m.position.z;
      const candX = m.position.x + dx * dt * 0.6;
      const candZ = m.position.z + dz * dt * 0.6;
      if (getTerrainHeight(candX, candZ) > 0.35) {
        m.position.x = candX;
        m.position.z = candZ;
      } else {
        // Stay out of the river: restart the little meadow loop from here
        u.homeX = m.position.x;
        u.homeZ = m.position.z;
      }
      if (Math.hypot(dx, dz) > 0.02) {
        const target = Math.atan2(-dz, dx);
        let diff = target - m.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        m.rotation.y += diff * Math.min(1, dt * 3);
      }
      const swing = Math.sin(elapsed * 3.2 + u.phase) * 0.25;
      u.legs[0].rotation.z = swing;
      u.legs[1].rotation.z = -swing;
      u.legs[2].rotation.z = -swing;
      u.legs[3].rotation.z = swing;
    }
    m.position.y = getTerrainHeight(m.position.x, m.position.z);
    m.rotation.z = THREE.MathUtils.lerp(m.rotation.z, 0, dt * 4);
    m.rotation.x = THREE.MathUtils.lerp(m.rotation.x, 0, dt * 4);
  }

  return {
    mounts,
    horseGroup,
    pollenGroup,
    butterflyGroup,
    birdsGroup,
    fishGroup,
    deerGroup,
    update(dt, elapsed) {
      lastElapsed = elapsed;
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

      // Deer gentle grazing & slow wandering (skipped while ridden)
      for (const d of deerList) {
        if (d.userData.ridden) continue;
        const grazeCycle = Math.sin(elapsed * 0.45 + d.userData.phase);
        idleGraze(d, dt, elapsed, grazeCycle > 0.2, 0.14, 3.2);
      }

      // Wild horses: peaceful grazing, then a gentle trot around their meadow
      for (const h of horseList) {
        if (h.userData.ridden) continue;
        const grazeCycle = Math.sin(elapsed * 0.32 + h.userData.phase);
        idleGraze(h, dt, elapsed, grazeCycle > -0.1, 0.11, 3.8);
      }
    },
    // Called by the player while riding: animate gait for the ridden mount
    animateRidden(m, dt, elapsed, moving, galloping, airborne) {
      animateMountGait(m, dt, elapsed, moving, galloping, airborne);
    },
    // After dismounting, the animal grazes peacefully right where it was left
    releaseMount(m) {
      m.userData.ridden = false;
      m.userData.jumpY = 0;
      m.userData.homeX = m.position.x;
      m.userData.homeZ = m.position.z;
      m.userData.phase = -lastElapsed * 0.45 - 1.2; // start the cycle head-up, then graze
      m.rotation.z = 0;
      m.rotation.x = 0;
    },
  };
}

