import * as THREE from 'three';

// ============================================================================
// THE BOOK — Level 3 Cinematic Epilogue Movie: The Great Flood & Rainbow Covenant
// 100% Word-for-Word BSB (Genesis 7:17–19, 8:1–4, 8:8–11, 8:20, 9:12–16)
// Hands-off widescreen 4-Beat Movie -> End Title Card -> Level 4: Tower of Babel
// ============================================================================

const DURATION = 119.67;
const ENDCARD_START = 114.2;
const FADE_START = 117.6;

// Exact measured BSB timestamps matching audio/level3/epilogue_flood_rainbow.mp3
const SUBTITLES = [
  {
    start: 1.4,
    end: 11.8,
    tag: 'THE FLOODWATERS RISE · GENESIS 7:17–18',
    verse: '“For forty days the flood kept coming on the earth, and the waters rose and lifted the ark high above the earth. So the waters continued to surge and rise greatly on the earth, and the ark floated on the surface of the waters.”',
    ref: 'Genesis 7:17–18 (BSB)',
  },
  {
    start: 11.9,
    end: 22.6,
    tag: 'THE WATERS PREVAILED · GENESIS 7:19',
    verse: '“Finally, the waters completely prevailed upon the earth, so that all the high mountains under all the heavens were covered.”',
    ref: 'Genesis 7:19 (BSB)',
  },
  {
    start: 24.0,
    end: 39.2,
    tag: 'GOD REMEMBERED NOAH · GENESIS 8:1–2',
    verse: '“But God remembered Noah and all the animals and livestock that were with him in the ark. And God sent a wind over the earth, and the waters began to subside. The springs of the deep and the floodgates of the heavens were closed, and the rain from the sky was restrained.”',
    ref: 'Genesis 8:1–2 (BSB)',
  },
  {
    start: 39.3,
    end: 53.5,
    tag: 'MOUNT ARARAT · GENESIS 8:3–4',
    verse: '“The waters receded steadily from the earth, and after 150 days the waters had gone down. On the seventeenth day of the seventh month, the ark came to rest on the mountains of Ararat.”',
    ref: 'Genesis 8:3–4 (BSB)',
  },
  {
    start: 54.7,
    end: 74.8,
    tag: 'THE DOVE & THE OLIVE LEAF · GENESIS 8:8, 10–11',
    verse: '“Then Noah sent out a dove to see if the waters had receded from the surface of the ground. Noah waited seven more days and again sent out the dove from the ark. And behold, the dove returned to him in the evening with a freshly plucked olive leaf in her beak. So Noah knew that the waters had receded from the earth.”',
    ref: 'Genesis 8:8, 10–11 (BSB)',
  },
  {
    start: 76.0,
    end: 85.4,
    tag: "NOAH'S ALTAR · GENESIS 8:20",
    verse: '“Then Noah built an altar to the LORD. And taking from every kind of clean animal and clean bird, he offered burnt offerings on the altar.”',
    ref: 'Genesis 8:20 (BSB)',
  },
  {
    start: 86.0,
    end: 100.8,
    tag: 'THE RAINBOW COVENANT · GENESIS 9:12–13',
    verse: '“This is the sign of the covenant I am making between Me and you and every living creature with you, a covenant for all generations to come: I have set My rainbow in the clouds, and it will be a sign of the covenant between Me and the earth.”',
    ref: 'Genesis 9:12–13 (BSB)',
  },
  {
    start: 100.9,
    end: 114.5,
    tag: 'EVERLASTING COVENANT · GENESIS 9:15–16',
    verse: '“Never again will the waters become a flood to destroy all life. And whenever the rainbow appears in the clouds, I will see it and remember the everlasting covenant between God and every living creature of every kind that is on the earth.”',
    ref: 'Genesis 9:15–16 (BSB)',
  },
];

export function createFloodRainbowEpilogue(scene, camera, audio, world, { onComplete }) {
  const overlay = document.getElementById('epilogue-overlay');
  const subBox = document.getElementById('epilogue-subtitle');
  const progressEl = document.getElementById('epilogue-progress');
  const subTag = document.getElementById('epilogue-sub-tag');
  const subVerse = document.getElementById('epilogue-sub-verse');
  const subRef = document.getElementById('epilogue-sub-ref');
  const endCard = document.getElementById('epilogue-endcard');
  const fadeEl = document.getElementById('epilogue-fade');
  const btnPause = document.getElementById('btn-epilogue-pause');
  const btnSkip = document.getElementById('btn-epilogue-skip');

  const epGroup = new THREE.Group();
  epGroup.visible = false;
  scene.add(epGroup);

  // ---- 1. Rising Flood Ocean Plane ----
  const floodMat = new THREE.MeshStandardMaterial({
    color: 0x1e4c68,
    emissive: 0x0b2233,
    emissiveIntensity: 0.35,
    roughness: 0.18,
    metalness: 0.42,
    transparent: true,
    opacity: 0.92,
  });
  const floodPlane = new THREE.Mesh(new THREE.PlaneGeometry(340, 340, 28, 28), floodMat);
  floodPlane.rotation.x = -Math.PI * 0.5;
  floodPlane.position.y = -2.0;
  epGroup.add(floodPlane);

  // ---- 2. Falling 3D Rain Streaks (Beat 1) ----
  const rainCount = 420;
  const rainGeo = new THREE.BufferGeometry();
  const rainPositions = new Float32Array(rainCount * 6);
  for (let i = 0; i < rainCount; i++) {
    const rx = (Math.random() - 0.5) * 90;
    const ry = Math.random() * 44;
    const rz = (Math.random() - 0.5) * 90;
    rainPositions[i * 6] = rx;
    rainPositions[i * 6 + 1] = ry;
    rainPositions[i * 6 + 2] = rz;
    rainPositions[i * 6 + 3] = rx - 0.35;
    rainPositions[i * 6 + 4] = ry - 2.2;
    rainPositions[i * 6 + 5] = rz;
  }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.LineBasicMaterial({ color: 0xb8d4e8, transparent: true, opacity: 0.55 });
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  epGroup.add(rainLines);

  // ---- 3. Mount Ararat Rocky Summit Emerging Beneath the Ark (Beats 2-4) ----
  const araratMat = new THREE.MeshStandardMaterial({ color: 0x7a7065, roughness: 0.92 });
  const araratSummit = new THREE.Mesh(new THREE.ConeGeometry(28, 16, 12), araratMat);
  araratSummit.position.set(0, -10, -4);
  epGroup.add(araratSummit);

  // ---- 4. Radiant White Dove with Fresh Green Olive Leaf (Beat 3) ----
  const doveGroup = new THREE.Group();
  const doveMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff4d6,
    emissiveIntensity: 0.45,
    roughness: 0.35,
  });
  const dBody = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), doveMat);
  dBody.scale.set(1.7, 0.85, 0.9);
  doveGroup.add(dBody);
  const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), doveMat);
  dHead.position.set(0.55, 0.14, 0);
  doveGroup.add(dHead);

  const wingGeo = new THREE.BoxGeometry(0.38, 0.05, 1.1);
  const wingL = new THREE.Group();
  const wL = new THREE.Mesh(wingGeo, doveMat);
  wL.position.z = 0.55;
  wingL.add(wL);
  const wingR = new THREE.Group();
  const wR = new THREE.Mesh(wingGeo, doveMat);
  wR.position.z = -0.55;
  wingR.add(wR);
  doveGroup.add(wingL, wingR);

  // Fresh green olive twig & leaves in beak!
  const oliveMat = new THREE.MeshStandardMaterial({ color: 0x5ca832, emissive: 0x2d6b14, emissiveIntensity: 0.4, roughness: 0.6 });
  const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 6), oliveMat);
  twig.rotation.z = Math.PI * 0.4;
  twig.position.set(0.84, 0.08, 0);
  doveGroup.add(twig);
  for (const [lx, ly, lz] of [[0.92, 0.16, 0.08], [0.98, 0.05, -0.07], [1.04, 0.12, 0.02]]) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), oliveMat);
    leaf.scale.set(1.6, 0.5, 0.9);
    leaf.position.set(lx, ly, lz);
    doveGroup.add(leaf);
  }
  doveGroup.visible = false;
  epGroup.add(doveGroup);

  // ---- 5. Noah's Stone Altar & Rising Golden Smoke (Beat 4) ----
  const altarGroup = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x8a8275, roughness: 0.92 });
  const altarBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.4, 2.4), stoneMat);
  altarBase.position.y = 0.7;
  altarGroup.add(altarBase);
  const altarTop = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.3, 2.7), stoneMat);
  altarTop.position.y = 1.5;
  altarGroup.add(altarTop);

  const fireMat = new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.9 });
  const fire = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.5, 8), fireMat);
  fire.position.y = 2.3;
  altarGroup.add(fire);

  const altarSmoke = [];
  const smokeMat = new THREE.MeshBasicMaterial({ color: 0xfff0cc, transparent: true, opacity: 0.42 });
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.45 + i * 0.12, 8, 6), smokeMat);
    sp.position.y = 2.8 + i * 1.1;
    altarGroup.add(sp);
    altarSmoke.push(sp);
  }
  altarGroup.position.set(0, 2.3, 14);
  altarGroup.visible = false;
  epGroup.add(altarGroup);

  // ---- 6. Breathtaking Multi-Band 3D Covenant Rainbow (Beat 4) ----
  const rainbowGroup = new THREE.Group();
  const rainbowColors = [
    0xff3b30, // Red
    0xff9500, // Orange
    0xffdd00, // Yellow
    0x34c759, // Green
    0x0a84ff, // Blue
    0x5856d6, // Indigo
    0xaf52de, // Violet
  ];
  const rainbowMats = [];
  for (let i = 0; i < rainbowColors.length; i++) {
    const radius = 58 - i * 1.65;
    const mat = new THREE.MeshBasicMaterial({
      color: rainbowColors[i],
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.NormalBlending,
      fog: false,
    });
    const arc = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.92, 12, 72, Math.PI), mat);
    rainbowGroup.add(arc);
    rainbowMats.push(mat);
  }
  rainbowGroup.position.set(0, 2.0, -34);
  rainbowGroup.visible = false;
  epGroup.add(rainbowGroup);

  // State
  let active = false;
  let paused = false;
  let t = 0;
  let lastSubIdx = -1;
  let savedBg = null;
  let savedFogColor = null;
  let savedFogDensity = null;
  let savedArkY = 2.23;

  function setPaused(p) {
    paused = p;
    if (btnPause) btnPause.classList.toggle('paused', paused);
    if (audio && audio.setEpiloguePaused) audio.setEpiloguePaused(paused);
  }

  function start() {
    active = true;
    paused = false;
    t = 0;
    lastSubIdx = -1;
    epGroup.visible = true;
    savedBg = scene.background ? scene.background.clone() : new THREE.Color(0x526478);
    if (scene.fog) {
      savedFogColor = scene.fog.color.clone();
      savedFogDensity = scene.fog.density;
    }
    if (world && world.arkGroup) {
      savedArkY = world.arkGroup.position.y;
    }
    if (overlay) overlay.classList.remove('hidden');
    if (endCard) endCard.classList.remove('show');
    if (fadeEl) fadeEl.classList.remove('on');
    if (subBox) subBox.classList.remove('show');
    setPaused(false);
  }

  function finish() {
    if (!active) return;
    active = false;
    paused = false;
    epGroup.visible = false;
    if (world && world.arkGroup) {
      world.arkGroup.position.y = savedArkY;
      world.arkGroup.rotation.set(0, 0, 0);
    }
    if (world && world.skyDome) world.skyDome.visible = true;
    if (world && world.sunLight) {
      world.sunLight.intensity = 1.85;
      world.sunLight.color.setHex(0xffd292);
    }
    if (savedBg) scene.background = savedBg;
    if (scene.fog && savedFogColor) {
      scene.fog.color.copy(savedFogColor);
      scene.fog.density = savedFogDensity;
    }
    if (overlay) overlay.classList.add('hidden');
    if (endCard) endCard.classList.remove('show');
    if (fadeEl) fadeEl.classList.remove('on');
    if (subBox) subBox.classList.remove('show');
    if (audio && audio.stopEpilogueTrack) audio.stopEpilogueTrack();
    if (onComplete) onComplete();
  }

  if (btnPause) btnPause.addEventListener('click', () => { if (active) setPaused(!paused); });
  if (btnSkip) btnSkip.addEventListener('click', () => finish());

  const cStorm = new THREE.Color(0x233344);
  const cClearing = new THREE.Color(0x4b87c2);
  const cSunny = new THREE.Color(0x63b2f0);
  const tmpColor = new THREE.Color();

  function update(dt) {
    if (!active || paused) return;
    t += dt;

    const ark = world ? world.arkGroup : null;

    // ---- Visuals by Beat ----
    if (t < 23.5) {
      // Beat 1: The Floodwaters Rise (Genesis 7:17–19)
      const p = Math.min(1, t / 23.5);
      if (world && world.skyDome) world.skyDome.visible = false;
      scene.background = tmpColor.copy(cStorm);
      if (scene.fog) {
        scene.fog.color.copy(cStorm);
        scene.fog.density = 0.0085;
      }
      if (world && world.sunLight) world.sunLight.intensity = 0.95;

      const waterY = THREE.MathUtils.lerp(-1.8, 12.5, p);
      floodPlane.visible = true;
      floodPlane.position.y = waterY + Math.sin(t * 1.4) * 0.35;
      if (ark) {
        ark.position.y = Math.max(savedArkY, waterY - 0.8 + Math.sin(t * 1.2) * 0.45);
        ark.rotation.z = Math.sin(t * 0.9) * 0.045;
        ark.rotation.x = Math.cos(t * 0.7) * 0.025;
      }

      rainLines.visible = true;
      rainMat.opacity = 0.62;
      const arr = rainGeo.attributes.position.array;
      for (let i = 0; i < rainCount; i++) {
        arr[i * 6 + 1] -= dt * 34;
        arr[i * 6 + 4] -= dt * 34;
        if (arr[i * 6 + 1] < waterY - 2) {
          const ny = waterY + 34 + Math.random() * 14;
          arr[i * 6 + 1] = ny;
          arr[i * 6 + 4] = ny - 2.2;
        }
      }
      rainGeo.attributes.position.needsUpdate = true;

      araratSummit.visible = false;
      doveGroup.visible = false;
      altarGroup.visible = false;
      rainbowGroup.visible = false;

      const ang = -0.6 + p * 0.9;
      camera.position.set(Math.cos(ang) * 42, waterY + 13, -4 + Math.sin(ang) * 42);
      camera.lookAt(0, (ark ? ark.position.y : waterY) + 4, -4);
    } else if (t < 54.0) {
      // Beat 2: Waters Recede & Mount Ararat (Genesis 8:1–4)
      const p = Math.min(1, (t - 23.5) / 30.5);
      if (world && world.skyDome) world.skyDome.visible = false;
      scene.background = tmpColor.copy(cStorm).lerp(cClearing, p);
      if (scene.fog) {
        scene.fog.color.copy(tmpColor);
        scene.fog.density = THREE.MathUtils.lerp(0.0085, 0.0042, p);
      }
      if (world && world.sunLight) {
        world.sunLight.intensity = THREE.MathUtils.lerp(1.0, 2.0, p);
        world.sunLight.color.setHex(0xffe0a3);
      }

      rainLines.visible = p < 0.25;
      rainMat.opacity = Math.max(0, (0.25 - p) * 2.2);

      const waterY = THREE.MathUtils.lerp(12.5, 1.0, p);
      floodPlane.visible = true;
      floodPlane.position.y = waterY;

      araratSummit.visible = true;
      araratSummit.position.y = THREE.MathUtils.lerp(-8, -5.2, p);

      if (ark) {
        const restY = Math.max(savedArkY + 0.35, waterY - 0.6);
        ark.position.y = restY;
        const settle = Math.max(0, 1 - p * 1.4);
        ark.rotation.z = Math.sin(t * 0.8) * 0.03 * settle;
        ark.rotation.x = 0;
      }

      doveGroup.visible = false;
      altarGroup.visible = false;
      rainbowGroup.visible = false;

      const ang = 0.3 + p * 1.25;
      camera.position.set(Math.cos(ang) * 40, THREE.MathUtils.lerp(24, 15, p), -4 + Math.sin(ang) * 38);
      camera.lookAt(0, (ark ? ark.position.y : 4) + 3.5, -4);
    } else if (t < 75.5) {
      // Beat 3: The Dove & The Olive Leaf (Genesis 8:8, 10–11)
      const p = Math.min(1, (t - 54.0) / 21.5);
      if (world && world.skyDome) world.skyDome.visible = false;
      scene.background = tmpColor.copy(cClearing).lerp(cSunny, p * 0.8);
      if (scene.fog) {
        scene.fog.color.copy(tmpColor);
        scene.fog.density = 0.0036;
      }
      if (world && world.sunLight) world.sunLight.intensity = 2.15;

      rainLines.visible = false;
      floodPlane.visible = false;
      araratSummit.visible = true;
      araratSummit.position.y = -5.2;
      if (ark) {
        ark.position.y = savedArkY + 0.35;
        ark.rotation.set(0, 0, 0);
      }

      doveGroup.visible = true;
      const dx = THREE.MathUtils.lerp(-24, 18, p);
      const dy = 13.5 + Math.sin(p * Math.PI * 2.2) * 1.8;
      const dz = 14 - Math.sin(p * Math.PI) * 10;
      doveGroup.position.set(dx, dy, dz);
      doveGroup.rotation.y = -0.2;
      const flap = Math.sin(t * 10.5) * 0.62;
      wingL.rotation.x = flap;
      wingR.rotation.x = -flap;

      altarGroup.visible = false;
      rainbowGroup.visible = false;

      camera.position.set(dx - 7.5, dy + 2.2, dz + 11.5);
      camera.lookAt(dx + 1.5, dy - 0.8, dz - 2);
    } else {
      // Beat 4: Noah's Altar & The 3D Rainbow Covenant (Genesis 8:20; 9:12–16)
      const p = Math.min(1, (t - 75.5) / 39.0);
      if (world && world.skyDome) world.skyDome.visible = false;
      scene.background = tmpColor.copy(cSunny);
      if (scene.fog) {
        scene.fog.color.setHex(0x8bc6f2);
        scene.fog.density = 0.0028;
      }
      if (world && world.sunLight) {
        world.sunLight.intensity = 2.25;
        world.sunLight.color.setHex(0xfff0c8);
      }

      rainLines.visible = false;
      floodPlane.visible = false;
      araratSummit.visible = true;
      araratSummit.position.y = -5.2;
      if (ark) {
        ark.position.y = savedArkY + 0.35;
        ark.rotation.set(0, 0, 0);
      }

      doveGroup.visible = true;
      const da = t * 0.5;
      doveGroup.position.set(Math.cos(da) * 16, 17.5 + Math.sin(t * 1.4) * 0.8, -6 + Math.sin(da) * 10);
      doveGroup.rotation.y = -da;
      const flap = Math.sin(t * 10) * 0.55;
      wingL.rotation.x = flap;
      wingR.rotation.x = -flap;

      // Stone altar with warm rising golden smoke
      altarGroup.visible = true;
      fire.scale.y = 0.9 + Math.sin(t * 8) * 0.18;
      for (let i = 0; i < altarSmoke.length; i++) {
        const cyc = ((t * 0.55 + i * 0.45) % 2.7) / 2.7;
        altarSmoke[i].position.set(Math.sin(t + i) * 0.35, 2.5 + cyc * 6.5, Math.cos(t * 0.8 + i) * 0.25);
        altarSmoke[i].scale.setScalar(0.65 + cyc * 1.4);
      }

      // Radiant 7-band 3D Covenant Rainbow rising across the bright sky
      rainbowGroup.visible = true;
      const rbAlpha = t > 85.0 ? Math.min(0.76, (t - 85.0) * 0.14) : Math.min(0.28, p * 0.5);
      for (let i = 0; i < rainbowMats.length; i++) {
        rainbowMats[i].opacity = rbAlpha * (0.9 + Math.sin(t * 1.8 + i * 0.5) * 0.08);
      }

      // Majestic wide pull-back framing Altar + Great Ark + Full 7-Band 3D Rainbow
      const camX = THREE.MathUtils.lerp(-14, 10, p);
      const camY = THREE.MathUtils.lerp(10.5, 16.5, p);
      const camZ = THREE.MathUtils.lerp(36, 52, p);
      camera.position.set(camX, camY, camZ);
      camera.lookAt(0, 14.5, -14);
    }

    // ---- Synced BSB Subtitles ----
    let subIdx = -1;
    for (let i = 0; i < SUBTITLES.length; i++) {
      if (t >= SUBTITLES[i].start && t <= SUBTITLES[i].end) {
        subIdx = i;
        break;
      }
    }
    if (subIdx !== lastSubIdx) {
      lastSubIdx = subIdx;
      if (subIdx >= 0 && subBox) {
        const cue = SUBTITLES[subIdx];
        if (subTag) subTag.textContent = cue.tag;
        if (subVerse) subVerse.textContent = cue.verse;
        if (subRef) subRef.textContent = cue.ref;
        subBox.classList.add('show');
      } else if (subBox) {
        subBox.classList.remove('show');
      }
    }

    if (progressEl) progressEl.style.width = `${Math.min(100, (t / DURATION) * 100).toFixed(2)}%`;
    if (endCard) endCard.classList.toggle('show', t >= ENDCARD_START);
    if (fadeEl && t >= FADE_START) fadeEl.classList.add('on');
    if (t >= DURATION) finish();
  }

  return {
    start,
    update,
    seekTo(sec) { t = Math.max(0, Math.min(DURATION - 0.1, sec)); update(0.016); },
    isActive: () => active,
    setPaused,
    isPaused: () => paused,
    skip: finish,
  };
}
