import * as THREE from 'three';
import { getTerrainHeight } from './terrain.js';

// ============================================================================
// THE BOOK — Chapter I Epilogue Movie: "The Fall & The Promise" (Genesis 3)
// Widescreen 3D hands-off cinematic synced to audio/epilogue_fall.mp3 (BSB).
// 6 Beats:
//   0: The Temptation (Genesis 3:1, 4-5)
//   1: The Fall (Genesis 3:6-7)
//   2: The Voice in the Garden (Genesis 3:8-9)
//   3: The Curse & The Promise (Genesis 3:14-15)
//   4: Garments of Mercy (Genesis 3:21)
//   5: East of Eden — The Flaming Sword (Genesis 3:23-24) + End Title Card
// ============================================================================

const DURATION = 107.86;
const ENDCARD_START = 102.0;
const FADE_START = 106.0;

// Exact subtitle cues locked to audio/epilogue_fall.mp3 timestamps (100% BSB)
const SUBTITLES = [
  {
    start: 1.4,
    end: 7.6,
    tag: 'NARRATOR · GENESIS 3:1',
    verse: '“Now the serpent was more crafty than any beast of the field that the LORD God had made.”',
    ref: 'Genesis 3:1 (BSB)',
  },
  {
    start: 7.8,
    end: 17.7,
    tag: 'THE SERPENT · GENESIS 3:4–5',
    verse: '“You will not surely die. For God knows that in the day you eat of it, your eyes will be opened and you will be like God, knowing good and evil.”',
    ref: 'Genesis 3:4–5 (BSB)',
  },
  {
    start: 18.5,
    end: 30.8,
    tag: 'NARRATOR · GENESIS 3:6',
    verse: '“When the woman saw that the tree was good for food and pleasing to the eyes, and that it was desirable for obtaining wisdom, she took the fruit and ate it. She also gave some to her husband who was with her, and he ate it.”',
    ref: 'Genesis 3:6 (BSB)',
  },
  {
    start: 30.9,
    end: 41.7,
    tag: 'NARRATOR · GENESIS 3:7',
    verse: '“And the eyes of both of them were opened, and they knew that they were naked; so they sewed together fig leaves and made coverings for themselves.”',
    ref: 'Genesis 3:7 (BSB)',
  },
  {
    start: 42.7,
    end: 57.1,
    tag: 'NARRATOR · GENESIS 3:8–9',
    verse: '“Then the man and his wife heard the voice of the LORD God walking in the garden in the breeze of the day, and they hid themselves from the presence of the LORD God among the trees of the garden. But the LORD God called out to the man,”',
    ref: 'Genesis 3:8–9 (BSB)',
  },
  {
    start: 57.2,
    end: 60.0,
    tag: 'THE VOICE OF THE LORD · GENESIS 3:9',
    verse: '“Where are you?”',
    ref: 'Genesis 3:9 (BSB)',
  },
  {
    start: 60.9,
    end: 68.0,
    tag: 'THE VOICE OF THE LORD · GENESIS 3:14',
    verse: '“Because you have done this, cursed are you above all livestock and every beast of the field!”',
    ref: 'Genesis 3:14 (BSB)',
  },
  {
    start: 68.1,
    end: 77.7,
    tag: 'THE VOICE OF THE LORD · GENESIS 3:15',
    verse: '“And I will put enmity between you and the woman, and between your seed and her seed. He will crush your head, and you will strike his heel.”',
    ref: 'Genesis 3:15 (BSB)',
  },
  {
    start: 78.8,
    end: 85.4,
    tag: 'NARRATOR · GENESIS 3:21',
    verse: '“And the LORD God made garments of skin for Adam and his wife, and He clothed them.”',
    ref: 'Genesis 3:21 (BSB)',
  },
  {
    start: 86.3,
    end: 101.9,
    tag: 'NARRATOR · GENESIS 3:23–24',
    verse: '“Therefore the LORD God banished him from the Garden of Eden to work the ground from which he had been taken. So He drove out the man and stationed cherubim on the east side of the Garden of Eden, along with a whirling sword of flame to guard the way to the tree of life.”',
    ref: 'Genesis 3:23–24 (BSB)',
  },
];

// Beat boundaries matching audio/epilogue_fall.mp3
const BEATS = [
  { id: 0, start: 0.0,   end: 18.12 }, // Temptation
  { id: 1, start: 18.12, end: 42.21 }, // The Fall
  { id: 2, start: 42.21, end: 60.31 }, // Voice in the Garden
  { id: 3, start: 60.31, end: 78.23 }, // Curse & Promise (Gen 3:15)
  { id: 4, start: 78.23, end: 85.81 }, // Garments of Mercy
  { id: 5, start: 85.81, end: DURATION }, // East Gate, Cherubim & Flaming Sword
];

function smoothstep(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / Math.max(0.0001, b - a)));
  return t * t * (3 - 2 * t);
}

// ---------------------------------------------------------------------------
// Dedicated 3D Set Pieces for the Epilogue (hidden during normal Eden play)
// 1. Approaching Pillar of Golden Light (Beats 2-4)
// 2. Modest Woven Garments of Skin cloaks for Adam & Eve (Beats 4-5)
// 3. East Gate of Eden: Twin Stone Pillars, Two Radiant Winged Cherubim,
//    and the Revolving Flaming Sword of Golden-Amber Light (Beat 5)
// ---------------------------------------------------------------------------

function buildEpiloguePillar(parent) {
  const group = new THREE.Group();
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xfff5d4,
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.95, 42, 20, 1, true), coreMat);
  core.position.y = 21;
  group.add(core);

  const auraMat = new THREE.MeshBasicMaterial({
    color: 0xffc663,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const aura = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 2.0, 44, 20, 1, true), auraMat);
  aura.position.y = 22;
  group.add(aura);

  const light = new THREE.PointLight(0xffd98a, 5.5, 45, 1.4);
  light.position.y = 7.5;
  group.add(light);

  group.visible = false;
  parent.add(group);
  return { group, coreMat, auraMat, light };
}

function buildGarmentCloak() {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0x7c5838,
    roughness: 0.88,
    metalness: 0.04,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xa67c52,
    roughness: 0.82,
    metalness: 0.05,
  });
  // Modest woven garment of skin draped over torso & shoulders
  const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.42, 1.05, 14), skinMat);
  tunic.position.y = 0.96;
  tunic.castShadow = true;
  g.add(tunic);

  const mantle = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.32, 14, 1, false, 0, Math.PI * 2), trimMat);
  mantle.position.y = 1.38;
  g.add(mantle);

  g.visible = false;
  return g;
}

function buildCherub(side) {
  const root = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xfff3d1,
    emissive: 0xffc864,
    emissiveIntensity: 1.15,
    roughness: 0.25,
    metalness: 0.1,
    transparent: true,
    opacity: 0.92,
  });
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e6,
    emissive: 0xffd27a,
    emissiveIntensity: 0.95,
    roughness: 0.3,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
  });
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xffe49e,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // Towering radiant silhouette (robings + torso + luminous head + halo)
  const robe = new THREE.Mesh(new THREE.ConeGeometry(1.15, 4.4, 16), bodyMat);
  robe.position.y = 2.2;
  root.add(robe);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.65, 1.7, 14), bodyMat);
  torso.position.y = 4.6;
  root.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 14), bodyMat);
  head.position.y = 5.95;
  root.add(head);

  const halo = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.92, 32), haloMat);
  halo.position.set(0, 6.2, -0.1);
  root.add(halo);

  // Sweeping layered celestial wings (left & right pivots)
  function makeWing(dir) {
    const pivot = new THREE.Group();
    pivot.position.set(dir * 0.42, 4.95, -0.2);
    for (let i = 0; i < 5; i++) {
      const len = 3.6 - i * 0.42;
      const wid = 0.62 - i * 0.05;
      const feather = new THREE.Mesh(new THREE.PlaneGeometry(len, wid), wingMat);
      feather.position.set(dir * (len * 0.5 + 0.15), 0.75 - i * 0.48, -0.05 * i);
      feather.rotation.z = dir * (0.42 - i * 0.22);
      pivot.add(feather);
    }
    return pivot;
  }

  const wingL = makeWing(-1);
  const wingR = makeWing(1);
  root.add(wingL, wingR);

  // Radiant golden-white aura column behind each cherub
  const aura = new THREE.Mesh(
    new THREE.CylinderGeometry(1.3, 2.2, 8.5, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffd278,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  aura.position.y = 4.25;
  root.add(aura);

  root.userData = { wingL, wingR, halo, side };
  return root;
}

function buildFlamingSword() {
  const pivot = new THREE.Group();

  // Blazing double-edged sword blade
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xfff8dc,
    emissive: 0xffa629,
    emissiveIntensity: 2.6,
    roughness: 0.15,
    metalness: 0.4,
  });
  const blade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 4.8, 4), bladeMat);
  blade.scale.set(1.0, 1.0, 0.28);
  blade.position.y = 2.4;
  pivot.add(blade);

  // Inner white-hot flame sheath
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xffae34,
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const flameSheath = new THREE.Mesh(new THREE.ConeGeometry(0.55, 5.4, 12), flameMat);
  flameSheath.position.y = 2.55;
  pivot.add(flameSheath);

  // Ornate golden crossguard & hilt
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf7c95c,
    emissive: 0xd9871c,
    emissiveIntensity: 0.9,
    roughness: 0.25,
    metalness: 0.78,
  });
  const guard = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.22, 0.26), goldMat);
  guard.position.y = 0.0;
  pivot.add(guard);

  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.15, 10), goldMat);
  hilt.position.y = -0.6;
  pivot.add(hilt);

  const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), goldMat);
  pommel.position.y = -1.25;
  pivot.add(pommel);

  // Swirling flame ribbon rings around the revolving sword
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xff9422,
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.12, 10, 48), ringMat);
  ringA.position.y = 1.6;
  ringA.rotation.x = Math.PI * 0.35;
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.09, 10, 44), ringMat);
  ringB.position.y = 1.6;
  ringB.rotation.y = Math.PI * 0.4;
  ringB.rotation.x = -Math.PI * 0.28;
  pivot.add(ringA, ringB);

  // Rising golden-amber embers
  const emberCount = 72;
  const emberPos = new Float32Array(emberCount * 3);
  const emberSeeds = new Float32Array(emberCount * 3);
  for (let i = 0; i < emberCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = 0.4 + Math.random() * 2.5;
    emberSeeds[i * 3] = ang;
    emberSeeds[i * 3 + 1] = rad;
    emberSeeds[i * 3 + 2] = Math.random();
    emberPos[i * 3] = Math.cos(ang) * rad;
    emberPos[i * 3 + 1] = Math.random() * 5.2;
    emberPos[i * 3 + 2] = Math.sin(ang) * rad;
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  const emberMat = new THREE.PointsMaterial({
    color: 0xffbe4a,
    size: 0.26,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const embers = new THREE.Points(emberGeo, emberMat);
  pivot.add(embers);

  const swordLight = new THREE.PointLight(0xffa438, 8.5, 42, 1.3);
  swordLight.position.set(0, 2.0, 0);
  pivot.add(swordLight);

  return { pivot, blade, flameSheath, ringA, ringB, embers, emberSeeds, swordLight };
}

function buildEastGateSet(parent) {
  const gx = 18;
  const gz = 34;
  const gy = getTerrainHeight(gx, gz);
  const group = new THREE.Group();
  group.position.set(gx, gy, gz);
  // Gate faces east (+X) — pillars north & south of the garden exit path
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0xd9cbb0,
    roughness: 0.78,
    metalness: 0.08,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xe6b85c,
    emissive: 0x7c5312,
    emissiveIntensity: 0.45,
    roughness: 0.35,
    metalness: 0.65,
  });

  // Twin ancient gateway pillars (north z=-6.5, south z=+6.5)
  for (const sz of [-6.8, 6.8]) {
    const pillar = new THREE.Group();
    pillar.position.set(0, 0, sz);
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.1, 2.8), stoneMat);
    base.position.y = 0.55;
    pillar.add(base);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 9.2, 14), stoneMat);
    shaft.position.y = 5.6;
    shaft.castShadow = true;
    pillar.add(shaft);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.75, 2.6), goldTrimMat);
    cap.position.y = 10.4;
    pillar.add(cap);
    const brazier = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
    brazier.position.y = 11.2;
    pillar.add(brazier);
    group.add(pillar);
  }

  // Radiant golden arch threshold beam
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(6.8, 0.32, 12, 40, Math.PI),
    goldTrimMat
  );
  arch.position.set(0, 9.8, 0);
  arch.rotation.y = Math.PI / 2;
  group.add(arch);

  // Two radiant winged Cherubim stationed on either side of the east gate
  const cherubN = buildCherub(-1);
  cherubN.position.set(1.5, 0.4, -4.4);
  cherubN.rotation.y = Math.PI / 2; // facing east
  const cherubS = buildCherub(1);
  cherubS.position.set(1.5, 0.4, 4.4);
  cherubS.rotation.y = Math.PI / 2;
  group.add(cherubN, cherubS);

  // Revolving Flaming Sword suspended at the heart of the East Gate
  const sword = buildFlamingSword();
  sword.pivot.position.set(2.4, 4.6, 0);
  group.add(sword.pivot);

  group.visible = false;
  parent.add(group);
  return { group, origin: new THREE.Vector3(gx, gy, gz), cherubN, cherubS, sword };
}

// ---------------------------------------------------------------------------
// Main Epilogue Factory
// ---------------------------------------------------------------------------
export function createFallEpilogue(scene, camera, world, audio, callbacks = {}) {
  const { sky, characters, player } = world;
  const onComplete = callbacks.onComplete || (() => {});

  // DOM elements
  const overlayEl = document.getElementById('epilogue-overlay');
  const subsEl = document.getElementById('epilogue-subs');
  const tagEl = document.getElementById('epilogue-tag');
  const verseEl = document.getElementById('epilogue-verse');
  const refEl = document.getElementById('epilogue-ref');
  const progressEl = document.getElementById('epilogue-progress');
  const pauseBtn = document.getElementById('btn-epilogue-pause');
  const skipBtn = document.getElementById('btn-epilogue-skip');
  const endcardEl = document.getElementById('epilogue-endcard');
  const fadeEl = document.getElementById('cinema-fade');

  // Set pieces
  const setGroup = new THREE.Group();
  scene.add(setGroup);
  const pillar = buildEpiloguePillar(setGroup);
  const eastGate = buildEastGateSet(setGroup);

  // Garments of skin attached to Adam & Eve during Beats 4-5 only
  const adamCloak = buildGarmentCloak();
  const eveCloak = buildGarmentCloak();
  if (characters && characters.adam && characters.adam.bodyGroup) {
    characters.adam.bodyGroup.add(adamCloak);
  }
  if (characters && characters.eve && characters.eve.bodyGroup) {
    characters.eve.bodyGroup.add(eveCloak);
  }

  let active = false;
  let paused = false;
  let movieTime = 0;
  let lastNow = 0;
  let shownSub = -1;
  let currentBeat = 0;
  let fadingOut = false;
  let hideTimer = null;
  let fadeTimer = null;
  let manualSeekLock = false;

  // Saved NPC positions to restore cleanly after the epilogue
  const savedAdamPos = new THREE.Vector3();
  const savedEvePos = new THREE.Vector3();
  let savedAdamRotY = 0;
  let savedEveRotY = 0;
  let savedAdamVis = true;
  let savedEveVis = true;

  const treePos = new THREE.Vector3(46, getTerrainHeight(46, -10), -10);

  function showSubtitle(idx) {
    if (idx === shownSub) return;
    shownSub = idx;
    if (idx < 0 || !SUBTITLES[idx]) {
      subsEl.classList.remove('show');
      return;
    }
    const s = SUBTITLES[idx];
    tagEl.textContent = s.tag;
    verseEl.textContent = s.verse;
    refEl.textContent = s.ref;
    subsEl.classList.add('show');
  }

  function setPaused(p) {
    paused = !!p;
    if (pauseBtn) {
      pauseBtn.classList.toggle('is-paused', paused);
      pauseBtn.setAttribute('aria-label', paused ? 'Resume' : 'Pause');
      pauseBtn.title = paused ? 'Resume' : 'Pause';
    }
    if (audio.setEpilogueTrackPaused) audio.setEpilogueTrackPaused(paused);
    lastNow = performance.now();
  }

  function saveNpcState() {
    if (!characters) return;
    if (characters.adam && characters.adam.root) {
      savedAdamPos.copy(characters.adam.root.position);
      savedAdamRotY = characters.adam.root.rotation.y;
      savedAdamVis = characters.adam.root.visible;
    }
    if (characters.eve && characters.eve.root) {
      savedEvePos.copy(characters.eve.root.position);
      savedEveRotY = characters.eve.root.rotation.y;
      savedEveVis = characters.eve.root.visible;
    }
  }

  function restoreNpcState() {
    adamCloak.visible = false;
    eveCloak.visible = false;
    pillar.group.visible = false;
    eastGate.group.visible = false;
    if (!characters) return;
    if (characters.adam && characters.adam.root) {
      characters.adam.root.position.copy(savedAdamPos);
      characters.adam.root.rotation.y = savedAdamRotY;
      characters.adam.root.visible = savedAdamVis;
    }
    if (characters.eve && characters.eve.root) {
      characters.eve.root.position.copy(savedEvePos);
      characters.eve.root.rotation.y = savedEveRotY;
      characters.eve.root.visible = savedEveVis;
    }
  }

  function beatForTime(t) {
    for (let i = BEATS.length - 1; i >= 0; i--) {
      if (t >= BEATS[i].start) return i;
    }
    return 0;
  }

  const tmpPos = new THREE.Vector3();
  const tmpLook = new THREE.Vector3();

  function applySceneForTime(mt, elapsed) {
    currentBeat = beatForTime(mt);

    // Mood & lighting transitions across the 6 beats
    if (currentBeat === 0) {
      // Beat 0: Hushed mist around Tree of Knowledge
      sky.setMood('paradise');
      if (characters && characters.setFallen) characters.setFallen(false, true);
      adamCloak.visible = false;
      eveCloak.visible = false;
      pillar.group.visible = false;
      eastGate.group.visible = false;
    } else if (currentBeat === 1) {
      // Beat 1: The Fall — storm twilight gathers, fig leaves appear at ~30.5s
      sky.setMood('storm');
      if (characters && characters.setFallen) characters.setFallen(mt >= 30.2);
      adamCloak.visible = false;
      eveCloak.visible = false;
      pillar.group.visible = false;
      eastGate.group.visible = false;
    } else if (currentBeat === 2) {
      // Beat 2: The Voice in the Garden — Pillar of Light approaches through trees
      sky.setMood('storm');
      if (characters && characters.setFallen) characters.setFallen(true);
      adamCloak.visible = false;
      eveCloak.visible = false;
      pillar.group.visible = true;
      eastGate.group.visible = false;
      const pProg = smoothstep(42.5, 58.0, mt);
      const px = THREE.MathUtils.lerp(24, 38.5, pProg);
      const pz = THREE.MathUtils.lerp(-14, -10.5, pProg);
      pillar.group.position.set(px, getTerrainHeight(px, pz), pz);
      pillar.coreMat.opacity = 0.25 + pProg * 0.45 + Math.sin(elapsed * 2.6) * 0.06;
      pillar.auraMat.opacity = 0.14 + pProg * 0.22;
      pillar.light.intensity = 3.0 + pProg * 4.0;
    } else if (currentBeat === 3) {
      // Beat 3: The Curse & The Promise (Genesis 3:14-15) — golden grace pierces storm!
      sky.setMood(mt >= 67.5 ? 'redemption' : 'storm');
      if (characters && characters.setFallen) characters.setFallen(true);
      adamCloak.visible = false;
      eveCloak.visible = false;
      pillar.group.visible = true;
      eastGate.group.visible = false;
      pillar.group.position.set(37.5, getTerrainHeight(37.5, -10.2), -10.2);
      const glow = smoothstep(67.5, 72.0, mt);
      pillar.coreMat.opacity = 0.38 + glow * 0.16 + Math.sin(elapsed * 3.0) * 0.04;
      pillar.auraMat.opacity = 0.16 + glow * 0.10;
      pillar.light.intensity = 4.2 + glow * 2.2;
    } else if (currentBeat === 4) {
      // Beat 4: Garments of Mercy (Genesis 3:21) — warm golden sunset, garments of skin
      sky.setMood('redemption');
      if (characters && characters.setFallen) characters.setFallen(true);
      adamCloak.visible = true;
      eveCloak.visible = true;
      pillar.group.visible = true;
      eastGate.group.visible = false;
      pillar.group.position.set(40.5, getTerrainHeight(40.5, -10.2), -10.2);
      pillar.coreMat.opacity = 0.45;
      pillar.auraMat.opacity = 0.22;
      pillar.light.intensity = 5.0;
    } else {
      // Beat 5: East of Eden — Twin Cherubim & Revolving Flaming Sword!
      sky.setMood('redemption');
      if (characters && characters.setFallen) characters.setFallen(true);
      adamCloak.visible = true;
      eveCloak.visible = true;
      pillar.group.visible = false;
      eastGate.group.visible = true;
    }

    // Stage Adam & Eve cleanly for each beat
    if (characters && characters.adam && characters.eve) {
      const aRoot = characters.adam.root;
      const eRoot = characters.eve.root;
      aRoot.visible = true;
      eRoot.visible = true;
      if (currentBeat <= 4) {
        const ax = 43.2, az = -8.4;
        const ex = 43.6, ez = -11.4;
        aRoot.position.set(ax, getTerrainHeight(ax, az), az);
        eRoot.position.set(ex, getTerrainHeight(ex, ez), ez);
        // Face the tree in Beats 0-1, face the Pillar of Light in Beats 2-4
        const faceYaw = currentBeat <= 1 ? Math.PI * 0.45 : -Math.PI * 0.5;
        aRoot.rotation.y = faceYaw;
        eRoot.rotation.y = faceYaw;
      } else {
        // Beat 5: Adam & Eve walk gently eastward out of the East Gate toward the horizon
        const walkProg = smoothstep(86.0, 104.0, mt);
        const ax = THREE.MathUtils.lerp(22.2, 29.8, walkProg);
        const az = 32.8;
        const ex = THREE.MathUtils.lerp(21.7, 29.2, walkProg);
        const ez = 35.0;
        aRoot.position.set(ax, getTerrainHeight(ax, az), az);
        eRoot.position.set(ex, getTerrainHeight(ex, ez), ez);
        aRoot.rotation.y = Math.PI * 0.5;
        eRoot.rotation.y = Math.PI * 0.5;
        // Subtle walking stride
        const stride = Math.sin(elapsed * 4.2) * 0.28;
        if (characters.adam.rig) {
          characters.adam.rig.legLPivot.rotation.x = stride;
          characters.adam.rig.legRPivot.rotation.x = -stride;
        }
        if (characters.eve.rig) {
          characters.eve.rig.legLPivot.rotation.x = -stride;
          characters.eve.rig.legRPivot.rotation.x = stride;
        }
      }
    }

    // Animate East Gate Cherubim wings & Revolving Flaming Sword
    if (eastGate.group.visible) {
      const flap = Math.sin(elapsed * 2.1) * 0.16;
      for (const ch of [eastGate.cherubN, eastGate.cherubS]) {
        ch.userData.wingL.rotation.y = 0.22 + flap;
        ch.userData.wingR.rotation.y = -0.22 - flap;
        ch.userData.halo.rotation.z = elapsed * 0.5;
      }
      const sw = eastGate.sword;
      sw.pivot.rotation.y = elapsed * 2.4;
      sw.pivot.rotation.z = Math.sin(elapsed * 1.9) * 0.24;
      sw.pivot.position.y = 4.6 + Math.sin(elapsed * 2.4) * 0.28;
      sw.ringA.rotation.z = elapsed * 3.1;
      sw.ringB.rotation.z = -elapsed * 2.7;
      sw.swordLight.intensity = 7.8 + Math.sin(elapsed * 7.5) * 1.2;

      // Rising amber embers
      const posAttr = sw.embers.geometry.attributes.position;
      const arr = posAttr.array;
      const seeds = sw.emberSeeds;
      for (let i = 0; i < seeds.length / 3; i++) {
        const ang = seeds[i * 3] + elapsed * 1.2;
        const rad = seeds[i * 3 + 1] * (0.85 + 0.15 * Math.sin(elapsed * 2 + i));
        const h = ((seeds[i * 3 + 2] * 5.2 + elapsed * 1.1) % 5.2) - 0.6;
        arr[i * 3] = Math.cos(ang) * rad;
        arr[i * 3 + 1] = h;
        arr[i * 3 + 2] = Math.sin(ang) * rad;
      }
      posAttr.needsUpdate = true;
    }

    // Smooth cinematic camera shots for each beat
    const b = BEATS[currentBeat];
    const u = Math.max(0, Math.min(1, (mt - b.start) / Math.max(0.01, b.end - b.start)));

    if (currentBeat === 0) {
      // Beat 0: Coiling orbit around Tree of Knowledge & Serpent
      const ang = THREE.MathUtils.lerp(-2.55, -1.65, u);
      const rad = THREE.MathUtils.lerp(13.5, 9.2, u);
      tmpPos.set(
        treePos.x + Math.cos(ang) * rad,
        treePos.y + THREE.MathUtils.lerp(5.8, 3.8, u),
        treePos.z + Math.sin(ang) * rad
      );
      tmpLook.set(treePos.x, treePos.y + 3.2, treePos.z);
    } else if (currentBeat === 1) {
      // Beat 1: Push-in on Adam & Eve beside the Tree of Knowledge as storm falls
      tmpPos.set(
        THREE.MathUtils.lerp(33.5, 37.8, u),
        treePos.y + THREE.MathUtils.lerp(4.4, 2.7, u),
        THREE.MathUtils.lerp(-3.5, -6.2, u)
      );
      tmpLook.set(44.2, treePos.y + 2.1, -10.0);
    } else if (currentBeat === 2) {
      // Beat 2: Wide pull-back through trees as Pillar of Light approaches
      tmpPos.set(
        THREE.MathUtils.lerp(49.5, 53.0, u),
        treePos.y + THREE.MathUtils.lerp(4.0, 6.2, u),
        THREE.MathUtils.lerp(-2.5, 2.2, u)
      );
      tmpLook.set(
        THREE.MathUtils.lerp(32.0, 39.5, u),
        treePos.y + 4.8,
        -10.2
      );
    } else if (currentBeat === 3) {
      // Beat 3: Dramatic framing of Serpent, Adam & Eve, & Pillar of Golden Light (Gen 3:15!)
      tmpPos.set(
        THREE.MathUtils.lerp(43.5, 41.2, u),
        treePos.y + THREE.MathUtils.lerp(3.6, 4.6, u),
        THREE.MathUtils.lerp(-22.5, -20.5, u)
      );
      tmpLook.set(42.5, treePos.y + 3.2, -10.1);
    } else if (currentBeat === 4) {
      // Beat 4: Warm sunset medium shot on Adam & Eve clothed in garments of skin
      tmpPos.set(
        THREE.MathUtils.lerp(38.2, 39.6, u),
        treePos.y + THREE.MathUtils.lerp(2.4, 2.1, u),
        THREE.MathUtils.lerp(-6.6, -8.2, u)
      );
      tmpLook.set(43.4, treePos.y + 1.45, -9.9);
    } else {
      // Beat 5: Epic unobstructed wide shot of the East Gate, Twin Cherubim & Revolving Flaming Sword!
      const go = eastGate.origin;
      tmpPos.set(
        go.x + THREE.MathUtils.lerp(14.5, 17.5, u),
        go.y + THREE.MathUtils.lerp(4.6, 5.8, u),
        go.z + THREE.MathUtils.lerp(4.8, 2.2, u)
      );
      tmpLook.set(go.x + 1.5, go.y + 4.5, go.z);
    }

    camera.position.copy(tmpPos);
    camera.lookAt(tmpLook);
  }

  function start() {
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    if (fadeTimer) { clearTimeout(fadeTimer); fadeTimer = null; }

    active = true;
    paused = false;
    movieTime = 0;
    shownSub = -1;
    currentBeat = 0;
    fadingOut = false;
    manualSeekLock = false;
    lastNow = performance.now();

    saveNpcState();
    if (player && player.setVisible) player.setVisible(false);
    if (player && player.setControlsEnabled) player.setControlsEnabled(false);

    if (pauseBtn) {
      pauseBtn.classList.remove('is-paused');
      pauseBtn.setAttribute('aria-label', 'Pause');
      pauseBtn.title = 'Pause';
    }
    if (endcardEl) endcardEl.classList.remove('show');
    if (progressEl) progressEl.style.width = '0%';
    if (subsEl) subsEl.classList.remove('show');

    overlayEl.classList.remove('hidden');
    void overlayEl.offsetWidth;
    overlayEl.classList.add('cinema-on');

    applySceneForTime(0, 0);
  }

  function finish() {
    if (!active) return;
    active = false;
    paused = false;
    manualSeekLock = false;

    if (audio.stopEpilogueTrack) audio.stopEpilogueTrack();
    if (subsEl) subsEl.classList.remove('show');
    if (endcardEl) endcardEl.classList.remove('show');
    shownSub = -1;
    overlayEl.classList.remove('cinema-on');
    hideTimer = setTimeout(() => {
      overlayEl.classList.add('hidden');
      hideTimer = null;
    }, 900);

    restoreNpcState();
    if (player && player.setVisible) player.setVisible(true);

    onComplete();

    if (fadeEl) {
      fadeTimer = setTimeout(() => {
        fadeEl.classList.remove('on');
        fadeTimer = null;
      }, 260);
    }
  }

  if (skipBtn) {
    skipBtn.addEventListener('click', () => {
      audio.start();
      finish();
    });
  }
  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      audio.start();
      setPaused(!paused);
    });
  }

  window.addEventListener('keydown', (e) => {
    if (!active) return;
    if (e.code === 'Space' || e.code === 'KeyK') {
      e.preventDefault();
      setPaused(!paused);
    } else if (e.code === 'Escape') {
      e.preventDefault();
      finish();
    }
  });

  function update(dt, elapsed) {
    if (!active) return;

    const now = performance.now();
    const realDt = Math.min(1.0, Math.max(0, (now - lastNow) / 1000));
    lastNow = now;

    const trackTime = (!manualSeekLock && audio.getEpilogueTrackTime) ? audio.getEpilogueTrackTime() : null;
    if (!paused) {
      if (trackTime !== null && trackTime !== undefined) {
        movieTime = Math.max(movieTime, trackTime);
      } else {
        movieTime += realDt;
      }
    }

    const mt = movieTime;
    applySceneForTime(mt, elapsed);

    // Subtitles synced to audio timestamps
    let subIdx = -1;
    for (let i = 0; i < SUBTITLES.length; i++) {
      if (mt >= SUBTITLES[i].start && mt <= SUBTITLES[i].end) {
        subIdx = i;
        break;
      }
    }
    showSubtitle(subIdx);

    // End of Level 1 title card during final seconds
    if (endcardEl) {
      endcardEl.classList.toggle('show', mt >= ENDCARD_START && mt < DURATION);
    }

    if (progressEl) {
      progressEl.style.width = (Math.min(1, mt / DURATION) * 100).toFixed(2) + '%';
    }

    if (mt >= FADE_START && !fadingOut) {
      fadingOut = true;
      if (fadeEl) fadeEl.classList.add('on');
    }

    if (mt >= DURATION) {
      finish();
    }
  }

  return {
    start,
    finish,
    update,
    setPaused,
    isActive() { return active; },
    isPaused() { return paused; },
    getTime() { return movieTime; },
    getBeat() { return currentBeat; },
    getDuration() { return DURATION; },
    // Helper for automated verification & scrubbing
    seek(seconds) {
      if (!active) return;
      manualSeekLock = true;
      movieTime = Math.max(0, Math.min(DURATION - 0.1, seconds));
      lastNow = performance.now();
      applySceneForTime(movieTime, movieTime);
      let subIdx = -1;
      for (let i = 0; i < SUBTITLES.length; i++) {
        if (movieTime >= SUBTITLES[i].start && movieTime <= SUBTITLES[i].end) { subIdx = i; break; }
      }
      showSubtitle(subIdx);
      if (endcardEl) endcardEl.classList.toggle('show', movieTime >= ENDCARD_START);
      if (progressEl) progressEl.style.width = (Math.min(1, movieTime / DURATION) * 100).toFixed(2) + '%';
    },
  };
}
