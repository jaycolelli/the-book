import * as THREE from 'three';
import { getTerrainHeight } from './level2_world.js?v=23';

// ============================================================================
// THE BOOK — Level 2 Cinematic Epilogue Movie:
// "The Days of Noah — Bridge to Level 3" (Genesis 6:5–22, 100% BSB)
// Synced to audio/level2/epilogue_noah_bridge.mp3 (68.18s)
// ============================================================================

const DURATION = 68.18;
const ENDCARD_START = 62.64;
const FADE_START = 66.2;

const SUBTITLES = [
  {
    start: 1.4,
    end: 10.79,
    tag: 'NARRATOR · GENESIS 6:5',
    verse: '“Then the LORD saw that the wickedness of man was great upon the earth, and that every inclination of the thoughts of his heart was altogether evil all the time.”',
    ref: 'Genesis 6:5 (BSB)',
  },
  {
    start: 12.29,
    end: 25.56,
    tag: 'NARRATOR · GENESIS 6:8–9',
    verse: '“Noah, however, found favor in the eyes of the LORD. This is the account of Noah. Noah was a righteous man, blameless in his generation; Noah walked with God.”',
    ref: 'Genesis 6:8–9 (BSB)',
  },
  {
    start: 26.76,
    end: 45.47,
    tag: 'THE VOICE OF THE LORD · GENESIS 6:13–14',
    verse: '“The end of all living creatures has come before Me, because through them the earth is full of violence. Now behold, I will destroy both them and the earth. Make for yourself an ark of gopher wood; make rooms in the ark and coat it with pitch inside and out.”',
    ref: 'Genesis 6:13–14 (BSB)',
  },
  {
    start: 46.77,
    end: 55.9,
    tag: 'THE VOICE OF THE LORD · GENESIS 6:18',
    verse: '“But I will establish My covenant with you, and you will enter the ark—you and your sons and your wife and your sons’ wives with you.”',
    ref: 'Genesis 6:18 (BSB)',
  },
  {
    start: 57.0,
    end: 61.44,
    tag: 'NARRATOR · GENESIS 6:22',
    verse: '“So Noah did everything precisely as God had commanded him.”',
    ref: 'Genesis 6:22 (BSB)',
  },
];

export function createNoahBridgeEpilogue(scene, camera, audio, { onComplete }) {
  const overlay = document.getElementById('epilogue-overlay');
  const progressBar = document.getElementById('epilogue-progress');
  const subBox = document.getElementById('epilogue-subtitle');
  const subTag = document.getElementById('epilogue-sub-tag');
  const subVerse = document.getElementById('epilogue-sub-verse');
  const subRef = document.getElementById('epilogue-sub-ref');
  const endCard = document.getElementById('epilogue-endcard');
  const fadeEl = document.getElementById('epilogue-fade');
  const btnPause = document.getElementById('btn-epilogue-pause');
  const btnSkip = document.getElementById('btn-epilogue-skip');

  // Dedicated 3D Epilogue Setpiece: Hillside Timber Ark Frame + Gathering Storm Clouds + Golden Covenant Beam
  const setGroup = new THREE.Group();
  setGroup.visible = false;
  const ax = 48, az = -26;
  const ay = getTerrainHeight(ax, az);
  setGroup.position.set(ax, ay, az);

  const timberMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.88 });
  const ribMat = new THREE.MeshStandardMaterial({ color: 0x82552d, roughness: 0.85 });

  // Keel & rising wooden Ark hull ribs (symbolizing Noah beginning the Ark of gopher wood)
  const keel = new THREE.Mesh(new THREE.BoxGeometry(24, 1.1, 2.2), timberMat);
  keel.position.set(0, 0.55, 0);
  setGroup.add(keel);
  for (let i = -5; i <= 5; i++) {
    const rx = i * 2.1;
    const ribL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 7.2, 0.45), ribMat);
    ribL.position.set(rx, 3.6, 3.6);
    ribL.rotation.x = 0.28;
    const ribR = ribL.clone();
    ribR.position.z = -3.6;
    ribR.rotation.x = -0.28;
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.45, 8.2), timberMat);
    cross.position.set(rx, 1.2, 0);
    setGroup.add(ribL, ribR, cross);
  }

  // Golden Covenant Beam descending onto the Ark frame
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffe49e,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const covenantBeam = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 6.5, 58, 20, 1, true), beamMat);
  covenantBeam.position.set(0, 29, 0);
  setGroup.add(covenantBeam);

  // Darkening distant storm cloud bank high above
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0x3b4252, roughness: 0.95, transparent: true, opacity: 0.85 });
  const clouds = [];
  for (let i = 0; i < 12; i++) {
    const cl = new THREE.Mesh(new THREE.SphereGeometry(7 + (i % 3) * 3, 10, 8), cloudMat);
    cl.scale.set(1.8, 0.55, 1.3);
    cl.position.set((i - 5.5) * 9, 28 + (i % 3) * 3, -18 + (i % 4) * 8);
    setGroup.add(cl);
    clouds.push(cl);
  }
  scene.add(setGroup);

  let active = false;
  let paused = false;
  let t = 0;
  let lastSubIdx = -1;
  let savedBg = null;
  let savedFogColor = null;

  function setPaused(p) {
    paused = !!p;
    if (btnPause) btnPause.classList.toggle('is-paused', paused);
    if (audio && audio.setEpilogueTrackPaused) audio.setEpilogueTrackPaused(paused);
  }

  function finish() {
    if (!active) return;
    active = false;
    paused = false;
    setGroup.visible = false;
    if (savedBg) scene.background.copy(savedBg);
    if (savedFogColor && scene.fog) scene.fog.color.copy(savedFogColor);
    if (audio && audio.stopEpilogueTrack) audio.stopEpilogueTrack();
    if (overlay) { overlay.classList.remove('cinema-on'); overlay.classList.add('hidden'); }
    if (subBox) subBox.classList.remove('show');
    if (endCard) endCard.classList.remove('show');
    if (fadeEl) fadeEl.classList.remove('on');
    if (onComplete) onComplete();
  }

  if (btnPause) btnPause.addEventListener('click', () => { if (active) setPaused(!paused); });
  if (btnSkip) btnSkip.addEventListener('click', () => finish());

  function start() {
    active = true;
    paused = false;
    t = 0;
    lastSubIdx = -1;
    savedBg = scene.background ? scene.background.clone() : null;
    savedFogColor = scene.fog ? scene.fog.color.clone() : null;
    setGroup.visible = true;
    if (btnPause) btnPause.classList.remove('is-paused');
    if (overlay) { overlay.classList.remove('hidden'); void overlay.offsetWidth; overlay.classList.add('cinema-on'); }
    if (endCard) endCard.classList.remove('show');
    if (subBox) subBox.classList.remove('show');
    if (fadeEl) fadeEl.classList.remove('on');
    if (progressBar) progressBar.style.width = '0%';
  }

  function update(dt) {
    if (!active || paused) return;

    const trackT = audio && audio.getEpilogueTrackTime ? audio.getEpilogueTrackTime() : null;
    if (typeof trackT === 'number' && trackT > 0.05) {
      t = trackT;
    } else {
      t += dt;
    }

    if (progressBar) progressBar.style.width = `${Math.min(100, (t / DURATION) * 100).toFixed(2)}%`;

    // Sky mood shifts from dusk storm shadows -> golden covenant grace
    if (scene.background && scene.fog) {
      const stormAmt = t < 13 ? Math.min(1, t / 10) : Math.max(0.35, 1 - (t - 13) / 40);
      scene.background.setRGB(
        THREE.MathUtils.lerp(0.86, 0.24, stormAmt),
        THREE.MathUtils.lerp(0.66, 0.28, stormAmt),
        THREE.MathUtils.lerp(0.43, 0.36, stormAmt)
      );
      scene.fog.color.copy(scene.background);
    }

    // Golden Covenant Beam glows brightly once Noah is named (t > 12)
    beamMat.opacity = t > 12 ? Math.min(0.28, (t - 12) * 0.03) : 0;
    covenantBeam.rotation.y = t * 0.14;
    for (let i = 0; i < clouds.length; i++) {
      clouds[i].position.x += dt * 0.65;
      if (clouds[i].position.x > 65) clouds[i].position.x = -65;
    }

    // Cinematic camera sweep: high over valley -> swooping around the hillside Ark timber frame
    if (t < 12.2) {
      const p = t / 12.2;
      camera.position.set(
        THREE.MathUtils.lerp(-18, 22, p),
        THREE.MathUtils.lerp(24, 18, p),
        THREE.MathUtils.lerp(36, 12, p)
      );
      camera.lookAt(14, 4, -8);
    } else {
      const p = Math.min(1, (t - 12.2) / 50);
      const ang = -0.9 + p * 1.95;
      const rad = THREE.MathUtils.lerp(34, 24, p);
      camera.position.set(
        ax + Math.cos(ang) * rad,
        ay + THREE.MathUtils.lerp(13, 8.5, p),
        az + Math.sin(ang) * rad
      );
      camera.lookAt(ax, ay + 4.2, az);
    }

    // Subtitles locked to exact BSB audio cues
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

    // End title card & fade out
    if (endCard) endCard.classList.toggle('show', t >= ENDCARD_START);
    if (fadeEl && t >= FADE_START) fadeEl.classList.add('on');
    if (t >= DURATION) finish();
  }

  return {
    start,
    update,
    isActive: () => active,
    setPaused,
    isPaused: () => paused,
    skip: finish,
  };
}
