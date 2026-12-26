import * as THREE from 'three';

const DAYS = [
  {
    step: 0,
    tag: 'PROLOGUE · GENESIS 1:1–2',
    title: 'In The Beginning',
    body: 'Before mountains rose or rivers ran, the earth was formless and empty, darkness lay over the deep waters, and the Spirit of God hovered over the surface.',
    verse: '“In the beginning God created the heavens and the earth. Now the earth was formless and empty, darkness was over the surface of the deep, and the Spirit of God was hovering over the waters.”',
    ref: 'Genesis 1:1–2',
    cta: 'Speak: Let There Be Light',
  },
  {
    step: 1,
    tag: 'DAY 1 · LIGHT',
    title: 'Let There Be Light',
    body: 'A single word echoes across the void—and a golden burst of light sweeps over the deep, splitting night from day for the very first time.',
    verse: '“And God said, ‘Let there be light,’ and there was light. God saw that the light was good, and he separated the light from the darkness.”',
    ref: 'Genesis 1:3–4',
    cta: 'Day 2: Part the Waters',
  },
  {
    step: 2,
    tag: 'DAY 2 · SKY & WATERS',
    title: 'The Vast Expanse',
    body: 'The vaulted blue sky rises above the shimmering waters as luminous clouds drift apart across the newborn heavens.',
    verse: '“And God said, ‘Let there be a vault between the waters to separate water from water.’ … God called the vault ‘sky.’”',
    ref: 'Genesis 1:6–8',
    cta: 'Day 3: Raise the Land',
  },
  {
    step: 3,
    tag: 'DAY 3 · LAND, TREES & FLOWERS',
    title: 'The Emerald Valley Rises',
    body: 'Mountains and sunlit hills surge upward from the deep, bursting into emerald meadows, blossoming wildflowers, and fruit-bearing trees.',
    verse: '“The land produced vegetation: plants bearing seed according to their kinds and trees bearing fruit with seed in it according to their kinds. And God saw that it was good.”',
    ref: 'Genesis 1:12',
    cta: 'Day 4: Ignite the Heavens',
  },
  {
    step: 4,
    tag: 'DAY 4 · SUN, MOON & STARS',
    title: 'Lights in the Vault of the Sky',
    body: 'A glittering starfield, a glowing silver moon, and the radiant golden sun ignite and arc across the sky to mark the seasons, days, and years.',
    verse: '“God made two great lights—the greater light to govern the day and the lesser light to govern the night. He also made the stars.”',
    ref: 'Genesis 1:16',
    cta: 'Day 5: Fill Sky & Sea',
  },
  {
    step: 5,
    tag: 'DAY 5 · BIRDS & SEA CREATURES',
    title: 'Wings Above, Life Below',
    body: 'Flocks of white doves soar through the golden sky while shimmering silver-gold fish dart and gleam beneath the crystal river.',
    verse: '“And God said, ‘Let the water teem with living creatures, and let birds fly above the earth across the vault of the sky.’”',
    ref: 'Genesis 1:20',
    cta: 'Day 6: Creatures & Humanity',
  },
  {
    step: 6,
    tag: 'DAY 6 · ANIMALS & HUMANITY',
    title: 'Made in His Image',
    body: 'Gentle deer step into the wildflower meadow as butterflies dance in the sunlit breeze. Creation is ready—and now God forms humanity in His own image.',
    verse: '“Then God said, ‘Let us make mankind in our image, in our likeness…’ So God created mankind in his own image.”',
    ref: 'Genesis 1:26–27',
    cta: 'Shape Your Pilgrim →',
  },
];

export function createCreationPrologue(scene, camera, world, audio, { onComplete }) {
  const { terrainMesh, water, sky, vegetation, wildlife, characters, player } = world;

  // Dedicated 3D celestial & primordial elements for the Prologue
  const prologueGroup = new THREE.Group();
  prologueGroup.visible = false;
  scene.add(prologueGroup);

  // 1. Dark Primordial Waters plane (Day 0 - Day 2)
  const primWaterMat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uLightAmt: { value: 0 },
      uOpacity: { value: 1 },
    },
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      void main() {
        vec3 p = position;
        p.y += sin(p.x * 0.14 + uTime * 1.1) * 0.22 + cos(p.z * 0.17 - uTime * 0.9) * 0.22;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uLightAmt;
      uniform float uOpacity;
      varying vec3 vWorldPos;
      void main() {
        float ripple = sin(vWorldPos.x * 0.35 + uTime * 1.6) * cos(vWorldPos.z * 0.35 - uTime * 1.3);
        vec3 darkCol = vec3(0.012, 0.02, 0.045) + vec3(0.015, 0.025, 0.05) * (ripple * 0.5 + 0.5);
        vec3 litCol = vec3(0.07, 0.24, 0.38) + vec3(0.32, 0.26, 0.14) * max(0.0, ripple);
        vec3 col = mix(darkCol, litCol, uLightAmt);
        float dist = length(vWorldPos.xz);
        float glow = exp(-dist * 0.032) * (0.18 + uLightAmt * 0.55);
        col += vec3(1.0, 0.85, 0.5) * glow;
        gl_FragColor = vec4(col, uOpacity);
      }
    `,
  });
  const primGeo = new THREE.PlaneGeometry(360, 360, 64, 64);
  primGeo.rotateX(-Math.PI / 2);
  const primWater = new THREE.Mesh(primGeo, primWaterMat);
  primWater.position.y = 0.08;
  prologueGroup.add(primWater);

  // 2. Warm Drifting Primordial Spark (Day 0) & Golden Light Burst (Day 1)
  const sparkMat = new THREE.MeshBasicMaterial({
    color: 0xffe9a3,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const spark = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), sparkMat);
  spark.position.set(0, 6, -12);
  prologueGroup.add(spark);

  const sparkLight = new THREE.PointLight(0xffdd88, 2.2, 48, 1.5);
  sparkLight.position.copy(spark.position);
  prologueGroup.add(sparkLight);

  const burstMat = new THREE.MeshBasicMaterial({
    color: 0xffe8a3,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const burstSphere = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), burstMat);
  burstSphere.position.set(0, 12, -24);
  prologueGroup.add(burstSphere);

  // 3. Glittering 3D Starfield + Silver Moon + Radiant Golden Sun (Day 4)
  const celestialGroup = new THREE.Group();
  celestialGroup.visible = false;
  prologueGroup.add(celestialGroup);

  const starCount = 650;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.12 + Math.random() * 0.88);
    const r = 240 + Math.random() * 40;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xfff5dc,
    size: 1.65,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  celestialGroup.add(stars);

  // Glowing Silver Moon
  const moonMat = new THREE.MeshBasicMaterial({ color: 0xeaf2ff, transparent: true, opacity: 0.0 });
  const moon = new THREE.Mesh(new THREE.SphereGeometry(6.5, 20, 16), moonMat);
  moon.position.set(-88, 72, -135);
  celestialGroup.add(moon);

  const moonHaloMat = new THREE.MeshBasicMaterial({
    color: 0xb8d4ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const moonHalo = new THREE.Mesh(new THREE.SphereGeometry(11.5, 16, 12), moonHaloMat);
  moonHalo.position.copy(moon.position);
  celestialGroup.add(moonHalo);

  // Radiant Golden Sun Orb (arcs across sky on Day 4)
  const sunOrbMat = new THREE.MeshBasicMaterial({ color: 0xfff2c2, transparent: true, opacity: 0.0 });
  const sunOrb = new THREE.Mesh(new THREE.SphereGeometry(9.5, 24, 18), sunOrbMat);
  celestialGroup.add(sunOrb);

  // DOM References
  const overlayEl = document.getElementById('prologue-overlay');
  const tagEl = document.getElementById('prologue-tag');
  const titleEl = document.getElementById('prologue-title');
  const bodyEl = document.getElementById('prologue-body');
  const verseEl = document.getElementById('prologue-verse');
  const refEl = document.getElementById('prologue-ref');
  const nextBtn = document.getElementById('btn-prologue-next');
  const skipBtn = document.getElementById('btn-prologue-skip');
  const dotsEl = document.getElementById('prologue-dots');

  let active = false;
  let dayStep = 0;
  let stepTime = 0;

  // Smoothly interpolated visual parameters
  let lightProg = 0;
  let skyProg = 0;
  let landProg = 0;
  let vegProg = 0;
  let celestialProg = 0;
  let burstTimer = -1;

  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();

  // Temp colors for sky lerp
  const cBlack = new THREE.Color('#02040a');
  const cDawnTop = new THREE.Color('#131b38');
  const cDawnHor = new THREE.Color('#d99b43');
  const cDayTop = new THREE.Color('#2c6fb8');
  const cDayMid = new THREE.Color('#7ec0e6');
  const cDayHor = new THREE.Color('#f7d59c');
  const cFogDark = new THREE.Color('#040712');
  const cFogDay = new THREE.Color('#dce8dc');

  function renderUI() {
    const d = DAYS[dayStep];
    tagEl.textContent = d.tag;
    titleEl.textContent = d.title;
    bodyEl.textContent = d.body;
    verseEl.textContent = d.verse;
    refEl.textContent = d.ref;
    nextBtn.textContent = d.cta;

    dotsEl.innerHTML = '';
    for (let i = 1; i <= 6; i++) {
      const dot = document.createElement('span');
      dot.className = 'prologue-dot' + (dayStep >= i ? ' lit' : '') + (dayStep === i ? ' current' : '');
      dotsEl.appendChild(dot);
    }
  }

  function applyWorldForStep(step) {
    // Visibility gates for each Creation Day
    terrainMesh.visible = step >= 3;
    water.waterfallGroup.visible = step >= 3;
    vegetation.rootGroup.visible = step >= 3;
    wildlife.birdsGroup.visible = step >= 5;
    wildlife.fishGroup.visible = step >= 5;
    wildlife.deerGroup.visible = step >= 6;
    wildlife.butterflyGroup.visible = step >= 6;
    wildlife.pollenGroup.visible = step >= 6;
    characters.setVisible(false);
    player.setVisible(false);
    celestialGroup.visible = step >= 4;
  }

  function restoreFullEdenWorld() {
    prologueGroup.visible = false;
    terrainMesh.visible = true;
    terrainMesh.position.y = 0;
    terrainMesh.scale.set(1, 1, 1);
    water.waterfallGroup.visible = true;
    water.waterfallGroup.position.y = 0;
    vegetation.rootGroup.visible = true;
    vegetation.rootGroup.scale.set(1, 1, 1);
    wildlife.birdsGroup.visible = true;
    wildlife.fishGroup.visible = true;
    wildlife.deerGroup.visible = true;
    wildlife.butterflyGroup.visible = true;
    wildlife.pollenGroup.visible = true;
    characters.setVisible(true);
    player.setVisible(true);
    sky.setPrologueOverride(null);
  }

  function start() {
    active = true;
    dayStep = 0;
    stepTime = 0;
    lightProg = 0;
    skyProg = 0;
    landProg = 0;
    vegProg = 0;
    celestialProg = 0;
    burstTimer = -1;

    prologueGroup.visible = true;
    primWater.visible = true;
    primWaterMat.uniforms.uOpacity.value = 1;
    primWaterMat.uniforms.uLightAmt.value = 0;
    spark.visible = true;
    sparkLight.visible = true;
    burstMat.opacity = 0;

    applyWorldForStep(0);
    renderUI();
    overlayEl.classList.remove('hidden');

    camera.position.set(0, 7.5, 24);
    camLook.set(0, 5.5, -14);
    camera.lookAt(camLook);

    sky.setPrologueOverride((dt, elapsed) => {
      const twilightAmt = dayStep === 4 ? 0.58 : 0.0;
      const topCol = cBlack.clone().lerp(cDawnTop, lightProg).lerp(cDayTop, skyProg).lerp(cDawnTop, twilightAmt);
      const midCol = cBlack.clone().lerp(cDawnTop, lightProg).lerp(cDayMid, skyProg).lerp(cDawnTop, twilightAmt * 0.65);
      const horCol = cBlack.clone().lerp(cDawnHor, lightProg).lerp(cDayHor, skyProg);

      sky.skyUniforms.uTopColor.value.copy(topCol);
      sky.skyUniforms.uMidColor.value.copy(midCol);
      sky.skyUniforms.uHorizonColor.value.copy(horCol);
      sky.skyUniforms.uStormFactor.value = 0;
      sky.skyUniforms.uRedemptionFactor.value = 0;

      // Sun arcs across sky on Day 4+
      const sunAngle = THREE.MathUtils.lerp(-0.25, 0.36, celestialProg);
      const sDir = new THREE.Vector3(0.52, Math.max(0.05, sunAngle), -0.77).normalize();
      sky.skyUniforms.uSunDir.value.copy(sDir);
      sky.sunLight.position.copy(sDir).multiplyScalar(115);

      sky.sunLight.intensity = 0.04 + lightProg * 1.15 + skyProg * 0.75 + celestialProg * 1.25;
      sky.hemiLight.intensity = 0.04 + lightProg * 0.42 + skyProg * 0.55 + celestialProg * 0.25;

      sky.fog.color.copy(cFogDark).lerp(cFogDay, Math.min(1, lightProg * 0.35 + skyProg * 0.65));
      sky.fog.density = THREE.MathUtils.lerp(0.0055, dayStep === 4 ? 0.0014 : 0.0022, skyProg);

      sky.cloudGroup.visible = dayStep >= 2;
      sky.cloudMat.opacity = skyProg * 0.72;
      sky.rayGroup.visible = dayStep >= 4;
      sky.rayMat.uniforms.uOpacity.value = celestialProg * 0.085;
    });
  }

  function finish() {
    if (!active) return;
    active = false;
    overlayEl.classList.add('hidden');
    restoreFullEdenWorld();
    onComplete();
  }

  function advance() {
    if (!active) return;
    audio.start();
    if (dayStep >= 6) {
      finish();
      return;
    }
    dayStep += 1;
    stepTime = 0;
    if (dayStep === 1) {
      burstTimer = 0;
    } else {
      burstTimer = -1;
      burstSphere.visible = false;
      burstMat.opacity = 0;
    }
    audio.playCreationDay(dayStep);
    applyWorldForStep(dayStep);
    renderUI();
  }

  nextBtn.addEventListener('click', advance);
  skipBtn.addEventListener('click', () => {
    audio.start();
    finish();
  });

  window.addEventListener('keydown', (e) => {
    if (!active) return;
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      advance();
    } else if (e.code === 'Escape') {
      e.preventDefault();
      finish();
    }
  });

  function update(dt, elapsed) {
    if (!active) return;
    stepTime += dt;

    // Smooth progression targets per Creation Day
    const targetLight = dayStep >= 1 ? 1 : 0;
    const targetSky = dayStep >= 2 ? 1 : 0;
    const targetLand = dayStep >= 3 ? 1 : 0;
    const targetVeg = dayStep >= 3 && stepTime > 0.45 ? 1 : (dayStep >= 4 ? 1 : 0);
    const targetCelestial = dayStep >= 4 ? 1 : 0;

    lightProg = THREE.MathUtils.lerp(lightProg, targetLight, Math.min(1, dt * 1.4));
    skyProg = THREE.MathUtils.lerp(skyProg, targetSky, Math.min(1, dt * 1.2));
    landProg = THREE.MathUtils.lerp(landProg, targetLand, Math.min(1, dt * 1.15));
    vegProg = THREE.MathUtils.lerp(vegProg, targetVeg, Math.min(1, dt * 1.65));
    celestialProg = THREE.MathUtils.lerp(celestialProg, targetCelestial, Math.min(1, dt * 1.1));

    // Primordial waters & spark
    primWaterMat.uniforms.uTime.value = elapsed;
    primWaterMat.uniforms.uLightAmt.value = Math.min(1, lightProg * 0.7 + skyProg * 0.3);
    primWaterMat.uniforms.uOpacity.value = Math.max(0, 1 - landProg * 1.25);
    primWater.visible = primWaterMat.uniforms.uOpacity.value > 0.02;

    if (dayStep === 0) {
      spark.visible = true;
      sparkLight.visible = true;
      spark.position.set(Math.sin(elapsed * 0.7) * 2.2, 5.2 + Math.sin(elapsed * 1.3) * 0.7, -12);
      spark.scale.setScalar(0.85 + Math.sin(elapsed * 3.0) * 0.2);
      sparkLight.position.copy(spark.position);
      sparkLight.intensity = 2.2 + Math.sin(elapsed * 2.5) * 0.6;
    } else {
      spark.visible = false;
      sparkLight.visible = false;
    }

    // Day 1 golden burst shockwave
    if (burstTimer >= 0) {
      burstTimer += dt;
      const p = Math.min(1, burstTimer / 2.2);
      burstSphere.visible = p < 1;
      burstSphere.scale.setScalar(1 + p * 115);
      burstMat.opacity = (1 - p) * (1 - p) * 0.75;
      if (p >= 1) burstTimer = -1;
    } else {
      burstSphere.visible = false;
    }

    // Day 3 terrain rises majestically from the waters, then vegetation blooms rapidly
    if (dayStep >= 3) {
      const easeLand = 1 - Math.pow(1 - Math.min(1, landProg * 1.05), 3);
      terrainMesh.position.y = THREE.MathUtils.lerp(-14, 0, easeLand);
      water.waterfallGroup.position.y = terrainMesh.position.y;
      const sVeg = Math.max(0.001, vegProg);
      vegetation.rootGroup.scale.set(1, sVeg, 1);
    }

    // Day 4 stars, silver moon, and radiant golden sun arc across the sky
    if (dayStep >= 4) {
      stars.rotation.y = elapsed * 0.015;
      const starFade = dayStep === 4 ? celestialProg * 0.92 : Math.max(0.12, (1 - (dayStep - 4) * 0.45) * 0.85);
      starMat.opacity = starFade;
      moonMat.opacity = starFade;
      moonHaloMat.opacity = starFade * 0.28;

      const arcT = Math.min(1, celestialProg);
      const sunX = THREE.MathUtils.lerp(135, 92, arcT);
      const sunY = THREE.MathUtils.lerp(24, 68, Math.sin(arcT * Math.PI * 0.5));
      sunOrb.position.set(sunX, sunY, -138);
      sunOrbMat.opacity = arcT * 0.95;
    }

    // Cinematic camera framing per Creation Day
    const desiredPos = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();
    if (dayStep === 0) {
      desiredPos.set(Math.sin(elapsed * 0.14) * 6, 7.2, 22);
      desiredLook.set(0, 5.2, -12);
    } else if (dayStep === 1) {
      desiredPos.set(Math.sin(elapsed * 0.15) * 10, 10.5, 28);
      desiredLook.set(0, 10.0, -24);
    } else if (dayStep === 2) {
      desiredPos.set(Math.sin(elapsed * 0.12) * 14, 16, 36);
      desiredLook.set(0, 26, -30);
    } else if (dayStep === 3) {
      const a = 0.42 + elapsed * 0.08;
      desiredPos.set(Math.cos(a) * 48, 22, Math.sin(a) * 48);
      desiredLook.set(0, 5.5, 0);
    } else if (dayStep === 4) {
      desiredPos.set(-14 + Math.sin(elapsed * 0.12) * 8, 18, 42);
      desiredLook.set(16, 36, -65);
    } else if (dayStep === 5) {
      // River & soaring doves view
      desiredPos.set(-18 + Math.sin(elapsed * 0.2) * 6, 13.5, 24);
      desiredLook.set(-10, 10, -26);
    } else {
      // Day 6: Living Creatures meadow with grazing deer
      desiredPos.set(10 + Math.sin(elapsed * 0.18) * 5, 9.5, 48);
      desiredLook.set(22, 3.2, 33);
    }

    camera.position.lerp(desiredPos, 1 - Math.exp(-dt * 1.8));
    camLook.lerp(desiredLook, 1 - Math.exp(-dt * 2.1));
    camera.lookAt(camLook);
  }

  return {
    start,
    advance,
    skip: finish,
    isActive() { return active; },
    getDay() { return dayStep; },
    update,
  };
}
