import * as THREE from 'three';
import { getTerrainHeight } from './level4_world.js?v=30';

// ============================================================================
// THE BOOK — Level 4 Cinematic Epilogue Movie: The Scattering of the Nations
// 100% Word-for-Word BSB (Genesis 11:5–9 & Job 1:1 Chronological Bridge)
// Hands-off widescreen 3-Beat Movie -> End Title Card -> Level 5: Land of Uz
// ============================================================================

const DURATION = 66.17;
const ENDCARD_START = 60.0;
const FADE_START = 63.8;

// Exact measured BSB timestamps matching audio/level4/epilogue_babel_scatter.mp3
const SUBTITLES = [
  {
    start: 1.8,
    end: 17.2,
    tag: 'THE LORD COMES DOWN · GENESIS 11:5–6',
    verse: '“Then the LORD came down to see the city and the tower that the sons of men were building. And the LORD said, ‘If they have begun to do this as one people speaking the same language, then nothing they devise will be beyond them.’”',
    ref: 'Genesis 11:5–6 (BSB)',
  },
  {
    start: 18.3,
    end: 26.0,
    tag: 'THE CONFUSION OF TONGUES · GENESIS 11:7',
    verse: '“Come, let Us go down and confuse their language, so that they will not understand one another’s speech.”',
    ref: 'Genesis 11:7 (BSB)',
  },
  {
    start: 27.7,
    end: 35.2,
    tag: 'SCATTERED OVER ALL THE EARTH · GENESIS 11:8',
    verse: '“So the LORD scattered them from there over the face of all the earth, and they stopped building the city.”',
    ref: 'Genesis 11:8 (BSB)',
  },
  {
    start: 36.5,
    end: 47.3,
    tag: 'BABEL · GENESIS 11:9',
    verse: '“That is why it is called Babel, for there the LORD confused the language of the whole world, and from that place the LORD scattered them over the face of all the earth.”',
    ref: 'Genesis 11:9 (BSB)',
  },
  {
    start: 49.6,
    end: 59.9,
    tag: 'NEXT CHAPTER · THE LAND OF UZ · JOB 1:1',
    verse: '“There was a man in the land of Uz whose name was Job. And this man was blameless and upright, fearing God and shunning evil.”',
    ref: 'Job 1:1 (BSB)',
  },
];

export function createBabelScatterEpilogue(scene, camera, audio, world, { onComplete }) {
  const overlay = document.getElementById('epilogue-overlay');
  const subBox = document.getElementById('epilogue-subtitle');
  const dayEl = document.getElementById('epilogue-sub-tag');
  const verseEl = document.getElementById('epilogue-sub-verse');
  const refEl = document.getElementById('epilogue-sub-ref');
  const endcardEl = document.getElementById('epilogue-endcard');
  const fadeEl = document.getElementById('epilogue-fade');
  const progressEl = document.getElementById('epilogue-progress');
  const btnPause = document.getElementById('btn-epilogue-pause');
  const btnSkip = document.getElementById('btn-epilogue-skip');

  let active = false;
  let paused = false;
  let time = 0;

  const savedFogColor = scene.fog ? scene.fog.color.clone() : new THREE.Color(0xead1a8);
  const savedSunPos = world.sunLight.position.clone();
  const savedSunColor = world.sunLight.color.clone();
  const savedSunIntensity = world.sunLight.intensity;
  const savedTop = world.skyDome.material.uniforms.topColor.value.clone();
  const savedMid = world.skyDome.material.uniforms.midColor.value.clone();
  const savedHor = world.skyDome.material.uniforms.horizonColor.value.clone();

  function setPaused(p) {
    paused = !!p;
    if (btnPause) btnPause.classList.toggle('paused', paused);
    if (audio && audio.pauseEpilogueTrack && audio.resumeEpilogueTrack) {
      if (paused) audio.pauseEpilogueTrack();
      else audio.resumeEpilogueTrack();
    }
  }

  function restoreWorld() {
    world.pillarGroup.visible = false;
    world.pillarLight.intensity = 0;
    world.scatterCaravans.visible = false;
    if (scene.fog) scene.fog.color.copy(savedFogColor);
    world.sunLight.position.copy(savedSunPos);
    world.sunLight.color.copy(savedSunColor);
    world.sunLight.intensity = savedSunIntensity;
    world.skyDome.material.uniforms.topColor.value.copy(savedTop);
    world.skyDome.material.uniforms.midColor.value.copy(savedMid);
    world.skyDome.material.uniforms.horizonColor.value.copy(savedHor);
  }

  function finish() {
    if (!active) return;
    active = false;
    paused = false;
    if (audio && audio.stopEpilogueTrack) audio.stopEpilogueTrack();
    if (overlay) overlay.classList.add('hidden');
    if (endcardEl) endcardEl.classList.remove('visible');
    if (fadeEl) fadeEl.style.opacity = '0';
    restoreWorld();
    if (onComplete) onComplete();
  }

  if (btnPause) btnPause.addEventListener('click', () => setPaused(!paused));
  if (btnSkip) btnSkip.addEventListener('click', () => finish());

  function start() {
    active = true;
    paused = false;
    time = 0;
    if (btnPause) btnPause.classList.remove('paused');
    if (overlay) overlay.classList.remove('hidden');
    if (endcardEl) endcardEl.classList.remove('visible');
    if (fadeEl) fadeEl.style.opacity = '0';
    world.pillarGroup.visible = true;
    world.scatterCaravans.visible = false;
  }

  const cTopDawn = new THREE.Color(0x1f284f);
  const cMidGold = new THREE.Color(0xd98f4a);
  const cHorAmber = new THREE.Color(0xffcf7a);
  const cTopSunset = new THREE.Color(0x283566);
  const cMidSunset = new THREE.Color(0xc96f48);
  const cHorSunset = new THREE.Color(0xffb86b);

  function update(dt) {
    if (!active || paused) return;

    // Sync to actual epilogue audio clock when playing so subtitles & visuals never drift
    const trackTime = audio && audio.getEpilogueTime ? audio.getEpilogueTime() : -1;
    if (trackTime > 0 && Math.abs(trackTime - time) < 2.5) {
      time = trackTime;
    } else {
      time += dt;
    }

    if (progressEl) {
      progressEl.style.width = `${Math.min(100, (time / DURATION) * 100).toFixed(2)}%`;
    }

    // Update BSB Subtitles
    let activeSub = null;
    for (const s of SUBTITLES) {
      if (time >= s.start && time <= s.end) { activeSub = s; break; }
    }
    if (activeSub && time < ENDCARD_START) {
      if (dayEl) dayEl.textContent = activeSub.tag;
      if (verseEl) verseEl.textContent = activeSub.verse;
      if (refEl) refEl.textContent = activeSub.ref;
      if (subBox) subBox.classList.add('visible');
    } else {
      if (subBox) subBox.classList.remove('visible');
    }

    // ---- Beat 1 (0–24s): Radiant Pillar of Golden Light descends onto Babel Summit ----
    if (time < 24.5) {
      const k = Math.min(1, time / 10);
      world.pillarGroup.visible = true;
      world.pillarGroup.position.y = THREE.MathUtils.lerp(85, 22, Math.min(1, time / 6.5));
      world.pillarGroup.rotation.y = time * 0.35;
      world.outerBeamMat.opacity = 0.25 + k * 0.28 + Math.sin(time * 3.2) * 0.05;
      world.coreBeamMat.opacity = 0.45 + k * 0.35;
      world.crownRing.scale.setScalar(0.9 + Math.sin(time * 2.4) * 0.16);
      world.pillarLight.intensity = 1.5 + k * 3.5;
      world.scatterCaravans.visible = false;

      // Sky shifts to awe-inspiring golden twilight
      world.skyDome.material.uniforms.topColor.value.copy(savedTop).lerp(cTopDawn, k * 0.85);
      world.skyDome.material.uniforms.midColor.value.copy(savedMid).lerp(cMidGold, k * 0.78);
      world.skyDome.material.uniforms.horizonColor.value.copy(savedHor).lerp(cHorAmber, k * 0.85);

      const angle = -0.9 + time * 0.055;
      camera.position.set(Math.sin(angle) * 42, 18 + Math.sin(time * 0.15) * 3.5, -4 + Math.cos(angle) * 42);
      camera.lookAt(0, 17, -4);
    }
    // ---- Beat 2 (24.5–46s): Work Halts — Four Glowing Caravans Scatter Across the Earth ----
    else if (time < 46.5) {
      const k = (time - 24.5) / 22.0;
      world.pillarGroup.visible = true;
      world.pillarGroup.position.y = 22;
      world.outerBeamMat.opacity = Math.max(0.08, 0.42 * (1 - k * 0.75));
      world.coreBeamMat.opacity = Math.max(0.12, 0.65 * (1 - k * 0.75));
      world.pillarLight.intensity = Math.max(0.5, 4.2 * (1 - k * 0.7));

      world.scatterCaravans.visible = true;
      for (const item of world.caravanItems) {
        const dist = 14 + k * 48 - item.offset;
        if (dist < 10) {
          item.mesh.visible = false;
        } else {
          item.mesh.visible = true;
          const cx = item.dir.dx * dist;
          const cz = -4 + item.dir.dz * dist;
          const cy = getTerrainHeight(cx, cz) + 1.35 + Math.sin(time * 2.5 + item.offset) * 0.25;
          item.mesh.position.set(cx, cy, cz);
        }
      }

      // High sweeping aerial pull-back watching the four trails fan out from Babel
      camera.position.set(
        THREE.MathUtils.lerp(28, 46, k),
        THREE.MathUtils.lerp(24, 38, k),
        THREE.MathUtils.lerp(32, 44, k)
      );
      camera.lookAt(0, 8, -4);
    }
    // ---- Beat 3 (46.5–66.2s): Golden Sunset East Toward the Hills of Uz (Job) ----
    else {
      const k = Math.min(1, (time - 46.5) / 14.0);
      world.pillarGroup.visible = false;
      world.scatterCaravans.visible = true;
      world.skyDome.material.uniforms.topColor.value.copy(cTopDawn).lerp(cTopSunset, k);
      world.skyDome.material.uniforms.midColor.value.copy(cMidGold).lerp(cMidSunset, k);
      world.skyDome.material.uniforms.horizonColor.value.copy(cHorAmber).lerp(cHorSunset, k);

      camera.position.set(
        THREE.MathUtils.lerp(38, 56, k),
        THREE.MathUtils.lerp(28, 19, k),
        THREE.MathUtils.lerp(36, 8, k)
      );
      camera.lookAt(85, 11, -18); // Panning east toward the sunlit hills of Uz
    }

    // End Title Card & Fade Out
    if (time >= ENDCARD_START && endcardEl) {
      endcardEl.classList.add('visible');
    }
    if (time >= FADE_START && fadeEl) {
      fadeEl.style.opacity = String(Math.min(1, (time - FADE_START) / (DURATION - FADE_START)));
    }
    if (time >= DURATION) {
      finish();
    }
  }

  return {
    start,
    skip: finish,
    update,
    setPaused,
    isPaused: () => paused,
    isActive: () => active,
    getTime: () => time,
  };
}
