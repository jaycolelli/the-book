import * as THREE from 'three';

const DAYS = [
  {
    step: 0,
    tag: 'PROLOGUE · GENESIS 1:1–2',
    title: 'In The Beginning',
    body: 'Before mountains rose or rivers ran, the earth was formless and empty, darkness lay over the deep waters, and the Spirit of God hovered over the surface.',
    verse: '“In the beginning God created the heavens and the earth. Now the earth was formless and void, and darkness was over the surface of the deep. And the Spirit of God was hovering over the surface of the waters.”',
    ref: 'Genesis 1:1–2',
    cta: 'Speak: Let There Be Light',
  },
  {
    step: 1,
    tag: 'DAY 1 · LIGHT',
    title: 'Let There Be Light',
    body: 'A single word echoes across the void—and a golden burst of light sweeps over the deep, splitting night from day for the very first time.',
    verse: '“And God said, “Let there be light,” and there was light.”',
    ref: 'Genesis 1:3',
    cta: 'Day 2: Part the Waters',
  },
  {
    step: 2,
    tag: 'DAY 2 · SKY & WATERS',
    title: 'The Vast Expanse',
    body: 'The vaulted blue sky rises above the shimmering waters as luminous clouds drift apart across the newborn heavens.',
    verse: '“And God said, “Let there be an expanse between the waters, to separate the waters from the waters.” … God called the expanse “sky.””',
    ref: 'Genesis 1:6–8',
    cta: 'Day 3: Raise the Land',
  },
  {
    step: 3,
    tag: 'DAY 3 · LAND, TREES & FLOWERS',
    title: 'The Emerald Valley Rises',
    body: 'Mountains and sunlit hills surge upward from the deep, bursting into emerald meadows, blossoming wildflowers, and fruit-bearing trees.',
    verse: '“And God said, “Let the waters under the sky be gathered into one place, so that the dry land may appear.” … The earth produced vegetation … And God saw that it was good.”',
    ref: 'Genesis 1:9–12',
    cta: 'Day 4: Ignite the Heavens',
  },
  {
    step: 4,
    tag: 'DAY 4 · SUN, MOON & STARS',
    title: 'Lights in the Vault of the Sky',
    body: 'A glittering starfield, a glowing silver moon, and the radiant golden sun ignite and arc across the sky to mark the seasons, days, and years.',
    verse: '“God made two great lights: the greater light to rule the day and the lesser light to rule the night. And He made the stars as well.”',
    ref: 'Genesis 1:16',
    cta: 'Day 5: Fill Sky & Sea',
  },
  {
    step: 5,
    tag: 'DAY 5 · BIRDS & SEA CREATURES',
    title: 'Wings Above, Life Below',
    body: 'Flocks of white doves soar through the golden sky while shimmering silver-gold fish dart and gleam beneath the crystal river.',
    verse: '“And God said, “Let the waters teem with living creatures, and let birds fly above the earth in the open expanse of the sky.””',
    ref: 'Genesis 1:20',
    cta: 'Day 6: Creatures & Humanity',
  },
  {
    step: 6,
    tag: 'DAY 6 · ANIMALS & HUMANITY',
    title: 'Made in His Image',
    body: 'Gentle deer step into the wildflower meadow as butterflies dance in the sunlit breeze. Creation is ready—and now God forms humanity in His own image.',
    verse: '“Then God said, “Let Us make man in Our image, after Our likeness…” So God created man in His own image; in the image of God He created him; male and female He created them.”',
    ref: 'Genesis 1:26–27',
    cta: 'Shape Your Pilgrim →',
  },
];

export function createCreationPrologue(scene, camera, world, audio, { onComplete }) {
  const { terrainMesh, water, sky, vegetation, wildlife, characters, player, fruits } = world;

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
  const verseEl = document.getElementById('prologue-verse');
  const refEl = document.getElementById('prologue-ref');
  const subsEl = document.getElementById('cinema-subs');
  const skipBtn = document.getElementById('btn-prologue-skip');
  const pauseBtn = document.getElementById('btn-prologue-pause');
  const progressEl = document.getElementById('cinema-progress');
  const fadeEl = document.getElementById('cinema-fade');

  // Movie timeline: each shot [start, end) in seconds, matched to the narrated
  // master soundtrack audio/prologue_movie.mp3 (~76.7s total, BSB narration)
  const SHOTS = [
    { start: 0.0, end: 15.062 },
    { start: 15.062, end: 19.927 },
    { start: 19.927, end: 30.033 },
    { start: 30.033, end: 42.473 },
    { start: 42.473, end: 52.255 },
    { start: 52.255, end: 61.274 },
    { start: 61.274, end: 76.652 },
  ];
  const DURATION = 76.652;
  const FADE_START = DURATION - 1.4; // golden cross-fade begins near the end of Day 6

  // Spoken narration windows [start, end] per shot (seconds in the master track)
  const NARRATION = [
    [0.8, 13.962],
    [15.662, 18.827],
    [20.527, 28.933],
    [30.633, 41.373],
    [43.073, 51.155],
    [52.855, 60.174],
    [61.874, 74.052],
  ];

  // The original visual choreography was authored on a 37s timeline.
  // Map the narrated movie time onto that authored time, shot by shot,
  // so every visual beat still lands at the start of its narrated day.
  const AUTHORED = [0.0, 3.5, 9.0, 14.5, 20.5, 26.0, 31.5, 37.0];
  function toAuthoredTime(t) {
    let d = 0;
    for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i].start) d = i;
    const s0 = SHOTS[d].start;
    const s1 = SHOTS[d].end;
    const u = Math.min(1, Math.max(0, (t - s0) / (s1 - s0)));
    return AUTHORED[d] + u * (AUTHORED[d + 1] - AUTHORED[d]);
  }

  // Cinematic camera keyframes: time, camera position, look-at target.
  // Interpolated with a Catmull-Rom spline for continuous, sweeping motion.
  const CAM_KEYS = [
    // Opening Void: slow drift just above the dark primordial waters
    { t: 0.0,  p: [0, 4.0, 28],    l: [0, 4.8, -12] },
    { t: 3.5,  p: [3.5, 4.4, 23],  l: [0, 5.6, -12] },
    // Day 1: tilt & sweep upward as light bursts across the deep
    { t: 6.2,  p: [-5, 9, 27],     l: [0, 12, -24] },
    { t: 9.0,  p: [5, 12, 30],     l: [0, 17, -28] },
    // Day 2: wide glide across the shimmering waters, sky rising overhead
    { t: 11.8, p: [-10, 15, 38],   l: [0, 26, -32] },
    { t: 14.5, p: [12, 16, 40],    l: [0, 22, -24] },
    // Day 3: dramatic low-to-high crane as the valley surges up
    { t: 15.8, p: [32, 9, 36],     l: [0, 3, 0] },
    { t: 18.2, p: [24, 21, 46],    l: [0, 6, 0] },
    { t: 20.5, p: [8, 30, 52],     l: [0, 8, -6] },
    // Day 4: sweep skyward toward stars, moon & sun
    { t: 22.6, p: [-14, 18, 44],   l: [16, 40, -70] },
    { t: 26.0, p: [-10, 22, 42],   l: [18, 52, -78] },
    // Day 5: glide along the sparkling river & waterfall beneath the doves
    { t: 28.2, p: [-20, 14.5, 28], l: [-10, 10, -24] },
    { t: 31.5, p: [-14, 13, 22],   l: [-8, 9, -28] },
    // Day 6: golden-hour descent over the sunlit meadow with grazing deer
    { t: 33.6, p: [8, 16, 52],     l: [22, 4, 33] },
    { t: 37.0, p: [12, 10, 48],    l: [22, 3.5, 33] },
  ];

  let active = false;
  let paused = false;
  let movieTime = 0;
  let dayStep = 0;
  let shownSub = -1;
  let lastNow = 0;
  let fadingOut = false;
  let hideTimer = null;
  let fadeTimer = null;
  const firedDays = new Set();

  // Smoothly interpolated visual parameters
  let lightProg = 0;
  let skyProg = 0;
  let landProg = 0;
  let vegProg = 0;
  let celestialProg = 0;
  let burstTimer = -1;

  const camLook = new THREE.Vector3();
  const baseFov = camera.fov;

  // Temp colors for sky lerp
  const cBlack = new THREE.Color('#02040a');
  const cDawnTop = new THREE.Color('#131b38');
  const cDawnHor = new THREE.Color('#d99b43');
  const cDayTop = new THREE.Color('#2c6fb8');
  const cDayMid = new THREE.Color('#7ec0e6');
  const cDayHor = new THREE.Color('#f7d59c');
  const cFogDark = new THREE.Color('#040712');
  const cFogDay = new THREE.Color('#dce8dc');

  const smooth = (x) => { x = THREE.MathUtils.clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const ramp = (t, a, b) => smooth((t - a) / (b - a));

  function dayForTime(t) {
    let d = 0;
    for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i].start) d = i;
    return d;
  }

  // Catmull-Rom interpolation across camera keyframes
  function sampleCamera(t, outPos, outLook) {
    const K = CAM_KEYS;
    let i = 0;
    while (i < K.length - 2 && t > K[i + 1].t) i++;
    const k0 = K[Math.max(0, i - 1)];
    const k1 = K[i];
    const k2 = K[i + 1];
    const k3 = K[Math.min(K.length - 1, i + 2)];
    const u = THREE.MathUtils.clamp((t - k1.t) / (k2.t - k1.t), 0, 1);
    const cr = (a, b, c, d) => {
      const u2 = u * u, u3 = u2 * u;
      return 0.5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
    };
    outPos.set(cr(k0.p[0], k1.p[0], k2.p[0], k3.p[0]), cr(k0.p[1], k1.p[1], k2.p[1], k3.p[1]), cr(k0.p[2], k1.p[2], k2.p[2], k3.p[2]));
    outLook.set(cr(k0.l[0], k1.l[0], k2.l[0], k3.l[0]), cr(k0.l[1], k1.l[1], k2.l[1], k3.l[1]), cr(k0.l[2], k1.l[2], k2.l[2], k3.l[2]));
  }

  function showSubtitle(idx) {
    if (idx === shownSub) return;
    shownSub = idx;
    if (idx < 0) { subsEl.classList.remove('show'); return; }
    subsEl.classList.remove('show');
    const d = DAYS[idx];
    // Swap text while faded out for a clean cinematic cross-fade
    const apply = () => {
      if (shownSub !== idx) return;
      tagEl.textContent = idx === 0 ? d.tag : d.tag + '  ·  ' + d.title;
      verseEl.textContent = d.verse;
      refEl.textContent = d.ref;
      subsEl.classList.add('show');
    };
    if (idx === 0 && movieTime < 0.3) apply();
    else setTimeout(apply, 420);
  }

  function applyWorldForTime(t) {
    terrainMesh.visible = t >= 14.5;
    water.waterfallGroup.visible = t >= 14.5;
    vegetation.rootGroup.visible = t >= 14.5;
    if (fruits && fruits.group) fruits.group.visible = t >= 16.4;
    wildlife.birdsGroup.visible = t >= 26.0;
    wildlife.fishGroup.visible = t >= 26.0;
    wildlife.deerGroup.visible = t >= 31.5;
    if (wildlife.horseGroup) wildlife.horseGroup.visible = t >= 31.5;
    wildlife.butterflyGroup.visible = t >= 31.5;
    wildlife.pollenGroup.visible = t >= 31.5;
    characters.setVisible(false);
    player.setVisible(false);
    celestialGroup.visible = t >= 20.5;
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
    if (fruits && fruits.group) fruits.group.visible = true;
    wildlife.birdsGroup.visible = true;
    wildlife.fishGroup.visible = true;
    wildlife.deerGroup.visible = true;
    if (wildlife.horseGroup) wildlife.horseGroup.visible = true;
    wildlife.butterflyGroup.visible = true;
    wildlife.pollenGroup.visible = true;
    characters.setVisible(true);
    player.setVisible(true);
    sky.setPrologueOverride(null);
    if (camera.fov !== baseFov) { camera.fov = baseFov; camera.updateProjectionMatrix(); }
  }

  function setPaused(p) {
    if (!active) return;
    paused = !!p;
    if (audio.setMoviePaused) audio.setMoviePaused(paused);
    lastNow = performance.now();
    pauseBtn.classList.toggle('is-paused', paused);
    pauseBtn.setAttribute('aria-label', paused ? 'Play' : 'Pause');
    pauseBtn.title = paused ? 'Play' : 'Pause';
    if (audio.setCreationScorePaused) audio.setCreationScorePaused(paused);
  }

  function start() {
    active = true;
    paused = false;
    fadingOut = false;
    movieTime = 0;
    dayStep = 0;
    shownSub = -1;
    lastNow = performance.now();
    firedDays.clear();
    burstTimer = -1;
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    if (fadeTimer) { clearTimeout(fadeTimer); fadeTimer = null; }
    fadeEl.classList.remove('on');

    prologueGroup.visible = true;
    primWater.visible = true;
    primWaterMat.uniforms.uOpacity.value = 1;
    primWaterMat.uniforms.uLightAmt.value = 0;
    spark.visible = true;
    sparkLight.visible = true;
    burstMat.opacity = 0;
    burstSphere.visible = false;

    applyWorldForTime(0);
    overlayEl.classList.remove('hidden', 'cinema-leaving');
    // Slide the letterbox bars in on the next frame so the transition plays
    overlayEl.classList.remove('cinema-on');
    void overlayEl.offsetWidth;
    requestAnimationFrame(() => overlayEl.classList.add('cinema-on'));
    pauseBtn.classList.remove('is-paused');
    progressEl.style.width = '0%';
    showSubtitle(0);

    // Portrait phones: widen the lens slightly so the sweeping shots still read
    if (camera.aspect < 0.8) { camera.fov = 70; camera.updateProjectionMatrix(); }

    const p0 = new THREE.Vector3();
    sampleCamera(0, p0, camLook);
    camera.position.copy(p0);
    camera.lookAt(camLook);

    // Master narrated soundtrack is started by main.js inside the tap gesture.
    if (audio.isMovieTrackActive && audio.isMovieTrackActive()) {
      if (audio.stopCreationScore) audio.stopCreationScore(true);
    } else if (audio.startCreationScore) {
      audio.startCreationScore();
    }

    sky.setPrologueOverride((dt, elapsed) => {
      const twilightAmt = (dayStep === 4 ? 0.5 : dayStep === 5 ? 0.18 : 0.0) * celestialProg;
      const topCol = cBlack.clone().lerp(cDawnTop, lightProg).lerp(cDayTop, skyProg).lerp(cDawnTop, twilightAmt);
      const midCol = cBlack.clone().lerp(cDawnTop, lightProg).lerp(cDayMid, skyProg).lerp(cDawnTop, twilightAmt * 0.65);
      const horCol = cBlack.clone().lerp(cDawnHor, lightProg).lerp(cDayHor, skyProg);

      sky.skyUniforms.uTopColor.value.copy(topCol);
      sky.skyUniforms.uMidColor.value.copy(midCol);
      sky.skyUniforms.uHorizonColor.value.copy(horCol);
      sky.skyUniforms.uStormFactor.value = 0;
      sky.skyUniforms.uRedemptionFactor.value = 0;

      const sunAngle = THREE.MathUtils.lerp(-0.25, 0.36, celestialProg);
      const sDir = new THREE.Vector3(0.52, Math.max(0.05, sunAngle), -0.77).normalize();
      sky.skyUniforms.uSunDir.value.copy(sDir);
      sky.sunLight.position.copy(sDir).multiplyScalar(115);

      sky.sunLight.intensity = 0.04 + lightProg * 1.15 + skyProg * 0.75 + celestialProg * 1.25;
      sky.hemiLight.intensity = 0.04 + lightProg * 0.42 + skyProg * 0.55 + celestialProg * 0.25;

      sky.fog.color.copy(cFogDark).lerp(cFogDay, Math.min(1, lightProg * 0.35 + skyProg * 0.65));
      sky.fog.density = THREE.MathUtils.lerp(0.0055, dayStep === 4 ? 0.0014 : 0.0022, skyProg);

      sky.cloudGroup.visible = skyProg > 0.01;
      sky.cloudMat.opacity = skyProg * 0.72;
      sky.rayGroup.visible = celestialProg > 0.05;
      sky.rayMat.uniforms.uOpacity.value = celestialProg * 0.085;
    });
  }

  function finish() {
    if (!active) return;
    active = false;
    paused = false;
    if (audio.stopCreationScore) audio.stopCreationScore();
    if (audio.stopMovieTrack) audio.stopMovieTrack();

    // Slide letterbox away & fade subtitles while the Character Creator opens
    subsEl.classList.remove('show');
    shownSub = -1;
    overlayEl.classList.remove('cinema-on');
    hideTimer = setTimeout(() => {
      overlayEl.classList.add('hidden');
      hideTimer = null;
    }, 1300);

    restoreFullEdenWorld();
    onComplete();

    // Release the golden cross-fade veil over the Character Creator
    fadeTimer = setTimeout(() => {
      fadeEl.classList.remove('on');
      fadeTimer = null;
    }, 260);
  }

  skipBtn.addEventListener('click', () => {
    audio.start();
    finish();
  });
  pauseBtn.addEventListener('click', () => {
    audio.start();
    setPaused(!paused);
  });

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

  const tmpPos = new THREE.Vector3();
  const tmpLook = new THREE.Vector3();

  function update(dt, elapsed) {
    if (!active) return;

    // Advance the movie clock by real time (robust to slow frames), unless paused
    const now = performance.now();
    let realDt = Math.min(1.5, Math.max(0, (now - lastNow) / 1000));
    lastNow = now;
    const trackTime = audio.getMovieTrackTime ? audio.getMovieTrackTime() : null;
    if (!paused) {
      if (trackTime !== null && trackTime !== undefined) {
        // Lock the visuals to the soundtrack clock (perfect narration sync)
        movieTime = Math.max(movieTime, trackTime);
      } else {
        movieTime += realDt;
      }
    }
    const mt = movieTime;
    const t = toAuthoredTime(mt);

    dayStep = dayForTime(mt);
    applyWorldForTime(t);

    // Day-change score accents
    for (let d = 1; d <= dayStep; d++) {
      if (!firedDays.has(d)) {
        firedDays.add(d);
        if (d === 1) burstTimer = 0;
      }
    }

    // Visual progression driven by the movie timeline
    lightProg = ramp(t, 3.6, 7.4);
    skyProg = ramp(t, 9.0, 13.4);
    landProg = ramp(t, 14.6, 18.8);
    vegProg = ramp(t, 16.4, 20.3);
    celestialProg = ramp(t, 20.6, 25.0);

    // Subtitles: fade in shortly after each shot begins, fade out before it ends
    // Subtitles follow the spoken narration: fade in as the narrator begins
    // each passage and fade out shortly after the passage ends.
    const nar = NARRATION[dayStep];
    const inWindow = mt >= nar[0] - 0.25 && mt <= Math.min(SHOTS[dayStep].end - 0.3, nar[1] + 0.7);
    if (inWindow) showSubtitle(dayStep);
    else if (shownSub === dayStep || (shownSub >= 0 && mt > NARRATION[shownSub][1] + 0.7)) showSubtitle(-1);

    progressEl.style.width = (Math.min(1, mt / DURATION) * 100).toFixed(2) + '%';

    if (audio.updateCreationScore && !(audio.isMovieTrackActive && audio.isMovieTrackActive())) {
      audio.updateCreationScore(t, paused);
    }

    // Golden cross-fade at the end of Day 6
    if (mt >= FADE_START && !fadingOut) {
      fadingOut = true;
      fadeEl.classList.add('on');
    }

    if (mt >= DURATION) {
      finish();
      return;
    }

    // Primordial waters & spark
    primWaterMat.uniforms.uTime.value = elapsed;
    primWaterMat.uniforms.uLightAmt.value = Math.min(1, lightProg * 0.7 + skyProg * 0.3);
    primWaterMat.uniforms.uOpacity.value = Math.max(0, 1 - landProg * 1.25);
    primWater.visible = primWaterMat.uniforms.uOpacity.value > 0.02;

    if (t < 4.6) {
      spark.visible = true;
      sparkLight.visible = true;
      const fade = 1 - ramp(t, 3.7, 4.6);
      spark.position.set(Math.sin(elapsed * 0.7) * 2.2, 5.2 + Math.sin(elapsed * 1.3) * 0.7, -12);
      spark.scale.setScalar((0.85 + Math.sin(elapsed * 3.0) * 0.2) * (1 + ramp(t, 3.2, 3.7) * 2.5));
      sparkMat.opacity = 0.95 * fade;
      sparkLight.position.copy(spark.position);
      sparkLight.intensity = (2.2 + Math.sin(elapsed * 2.5) * 0.6) * fade;
    } else {
      spark.visible = false;
      sparkLight.visible = false;
    }

    // Day 1 golden burst shockwave
    if (burstTimer >= 0) {
      if (!paused) burstTimer += realDt;
      const p = Math.min(1, burstTimer / 2.6);
      burstSphere.visible = p < 1;
      burstSphere.scale.setScalar(1 + p * 115);
      burstMat.opacity = (1 - p) * (1 - p) * 0.8;
      if (p >= 1) burstTimer = -1;
    } else {
      burstSphere.visible = false;
    }

    // Day 3 terrain rises majestically from the waters, then vegetation blooms
    if (t >= 14.5) {
      const easeLand = 1 - Math.pow(1 - Math.min(1, landProg * 1.05), 3);
      terrainMesh.position.y = THREE.MathUtils.lerp(-14, 0, easeLand);
      water.waterfallGroup.position.y = terrainMesh.position.y;
      const sVeg = Math.max(0.001, vegProg);
      vegetation.rootGroup.scale.set(1, sVeg, 1);
    }

    // Day 4 stars, silver moon, and radiant golden sun arc across the sky
    if (t >= 20.5) {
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

    // Continuous sweeping camera along the cinematic spline.
    // While paused the camera holds still.
    if (!paused) {
      sampleCamera(t, tmpPos, tmpLook);
      // Gentle smoothing removes any residual jitter
      camera.position.lerp(tmpPos, 1 - Math.exp(-realDt * 6.0));
      camLook.lerp(tmpLook, 1 - Math.exp(-realDt * 6.0));
    }
    camera.lookAt(camLook);
  }

  return {
    start,
    skip: finish,
    togglePause() { setPaused(!paused); },
    isPaused() { return paused; },
    isActive() { return active; },
    getDay() { return dayStep; },
    getTime() { return movieTime; },
    getDuration() { return DURATION; },
    getMovieTime() { return movieTime; },
    update,
  };
}
