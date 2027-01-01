import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { buildTerrain, getRiverFactor, getTerrainHeight } from './terrain.js';
import { buildWater } from './water.js';
import { buildSkyAndLighting } from './sky.js';
import { buildVegetation } from './vegetation.js?v=38';
import { buildWildlife } from './wildlife.js?v=38';
import { buildPlayer, loadSavedCharacter, saveCharacter, PRESETS, normalizeConfig } from './player.js?v=38';
import { buildEdenCharacters } from './characters.js?v=38';
import { createAudioEngine } from './audio.js?v=38';
import { buildStorySystem } from './story.js?v=38';
import { createCharacterCreator } from './creator.js';
import { createCreationPrologue } from './prologue.js?v=38';
import { createFallEpilogue } from './epilogue.js?v=38';
import { createMobileControls } from './mobile.js?v=38';
import { createLevelMap } from './map.js?v=38';
import { buildFruitSystem } from './fruits.js?v=38';
import { createUnlocksSystem } from './unlocks.js?v=38';
import { createMinigameManager } from './minigames.js?v=38';
import { attachHiddenScrolls, bindCompleteModalMastery } from './mastery.js?v=38';

const canvas = document.getElementById('game-canvas');

// Renderer with ACES Filmic tone mapping & soft shadows
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.2, 420);
camera.position.set(22, 18, 42);
camera.lookAt(0, 8, 0);

// Post-processing: subtle golden bloom (with safe fallback on mobile GPUs)
let composer = null;
let bloomPass = null;
try {
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.34, // strength (tasteful, never blown out)
    0.55, // radius
    0.82  // threshold
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
} catch (err) {
  console.warn('Post-processing fallback to direct WebGL render:', err);
  composer = null;
  bloomPass = null;
}

// Build the Garden of Eden
const terrainMesh = buildTerrain(scene);
const sky = buildSkyAndLighting(scene);
const water = buildWater(scene);
// Keep the southern headwater fork hidden until the land rises on Day 3, and moving with the terrain
if (water.forkGroup) terrainMesh.add(water.forkGroup);
const vegetation = buildVegetation(scene);
const wildlife = buildWildlife(scene);
const characters = buildEdenCharacters(scene);
const player = buildPlayer(scene, camera, canvas, { walkRadius: 132, southMaxZ: 112 }); // v25: roam farther, out into the southern four-river delta (was 97)
player.setWildlife(wildlife);
const audio = createAudioEngine();
// Unlock the shared voice element on the very first tap/click/key so encounter
// narration can start automatically on iPhone Safari later.
function primeVoicesOnce() {
  if (audio.primeVoice) audio.primeVoice();
}
window.addEventListener('pointerdown', primeVoicesOnce, { capture: true, passive: true });
window.addEventListener('touchend', primeVoicesOnce, { capture: true, passive: true });
window.addEventListener('keydown', primeVoicesOnce, { capture: true });

// Game flow: 'title' -> 'prologue' -> 'creator' -> (Day 7 Rest) -> 'playing'
let phase = 'title';
let creatorReturn = 'title';
let started = false; // true once the player has entered the garden at least once
let day7Timer = null;
document.body.dataset.phase = phase;

const story = buildStorySystem(scene, audio, sky, characters, (modalOpen) => {
  if (phase === 'playing') player.setControlsEnabled(!modalOpen);
});

story.setRideBridge({
  isMounted: () => player.isMounted(),
  getNearbyMount: () => player.getNearbyMount(),
  getRidePrompt: () => player.getRidePrompt(),
  tryMount: () => player.tryMount(),
  dismount: () => player.dismount(),
});

// Eden fruit trees: pick & eat for Blessings + Vitality Sprint Boost
const fruits = buildFruitSystem(scene, vegetation, player, audio);
story.setFruitBridge({
  getNearbyFruit: () => fruits.getNearbyFruit(),
  getFruitPrompt: () => fruits.getFruitPrompt(),
  tryPick: () => fruits.tryPick(),
});

let unlocks = null;
let hiddenScrolls = null;
const mobile = createMobileControls(canvas, player, story, {
  getPhase: () => phase,
  canCallStallion: () => !!(unlocks && unlocks.canCallStallion()),
  onCallStallion: () => { if (unlocks) unlocks.summonStallion(); },
});

const titleOverlay = document.getElementById('title-overlay');
const hud = document.getElementById('hud');
const rotateBar = document.getElementById('creator-rotate');
const day7Overlay = document.getElementById('day7-overlay');
const hudPilgrim = document.getElementById('hud-pilgrim');
const journalPilgrim = document.getElementById('journal-pilgrim');

let character = normalizeConfig(loadSavedCharacter() || PRESETS.pilgrim.config);
characters.syncWithPlayer(character);

function showCharacterName(cfg) {
  const label = 'Pilgrim: ' + cfg.name;
  if (hudPilgrim) hudPilgrim.textContent = label;
  if (journalPilgrim) journalPilgrim.textContent = label;
}
showCharacterName(character);

const epilogue = createFallEpilogue(
  scene,
  camera,
  { sky, characters, player },
  audio,
  {
    onComplete: () => {
      phase = 'playing';
      document.body.dataset.phase = phase;
      hud.classList.remove('hidden');
      story.setBeaconsVisible(true);
      story.completeChapterFromEpilogue();
    },
  }
);

function startEpilogue() {
  if (player.isMounted()) player.dismount();
  if (audio.stopVoice) audio.stopVoice();
  phase = 'epilogue';
  document.body.dataset.phase = phase;
  titleOverlay.classList.add('hidden');
  hud.classList.add('hidden');
  creator.hide();
  rotateBar.classList.add('hidden');
  player.setControlsEnabled(false);
  story.setBeaconsVisible(false);
  audio.start();
  if (audio.startEpilogueTrack) audio.startEpilogueTrack();
  epilogue.start();
  syncCinemaSoundBtn();
}

story.setEpilogueLauncher(() => startEpilogue());

const prologue = createCreationPrologue(
  scene,
  camera,
  { terrainMesh, water, sky, vegetation, wildlife, characters, player, fruits },
  audio,
  {
    onComplete: () => {
      story.setBeaconsVisible(true);
      openCreator('prologue');
    },
  }
);

const creator = createCharacterCreator(character, {
  onChange: (cfg) => {
    character = player.applyAppearance(cfg);
    characters.syncWithPlayer(character);
  },
  onEnter: (cfg) => {
    character = player.applyAppearance(cfg);
    saveCharacter(character);
    characters.syncWithPlayer(character);
    showCharacterName(character);
    enterGarden(!started || creatorReturn === 'prologue');
  },
  onBack: () => {
    if (creatorReturn === 'playing') {
      character = normalizeConfig(loadSavedCharacter() || character);
      player.applyAppearance(character);
      characters.syncWithPlayer(character);
      creator.setConfig(character);
      enterGarden(false);
    } else {
      goToTitle();
    }
  },
});

function startPrologue() {
  phase = 'prologue';
  document.body.dataset.phase = phase;
  titleOverlay.classList.add('hidden');
  hud.classList.add('hidden');
  creator.hide();
  rotateBar.classList.add('hidden');
  player.setControlsEnabled(false);
  story.setBeaconsVisible(false);
  audio.start();
  // Start the narrated soundtrack synchronously inside this tap/click (iOS Safari unlock)
  if (audio.startMovieTrack) audio.startMovieTrack();
  prologue.start();
  syncCinemaSoundBtn();
}

function openCreator(from) {
  // Always dismount cleanly first so the creator preview shows the pilgrim standing normally
  if (player.isMounted()) player.dismount();
  creatorReturn = from;
  phase = 'creator';
  document.body.dataset.phase = phase;
  titleOverlay.classList.add('hidden');
  hud.classList.add('hidden');
  player.setVisible(true);
  player.setControlsEnabled(false);
  player.setMode('creator');
  creator.setConfig(character);
  player.applyAppearance(character);
  characters.syncWithPlayer(character);
  creator.show();
  rotateBar.classList.remove('hidden');
  audio.start();
}

function showDay7Rest() {
  if (!day7Overlay) return;
  if (day7Timer) clearTimeout(day7Timer);
  day7Overlay.classList.remove('hidden', 'fade-out');
  // Force reflow so transition plays cleanly
  void day7Overlay.offsetWidth;
  day7Overlay.classList.add('visible');
  audio.playDivineChord();
  if (audio.playDay7Track) audio.playDay7Track();
  day7Timer = setTimeout(() => {
    day7Overlay.classList.add('fade-out');
    day7Overlay.classList.remove('visible');
    day7Timer = setTimeout(() => {
      day7Overlay.classList.add('hidden');
      day7Overlay.classList.remove('fade-out');
      day7Timer = null;
    }, 850);
  }, 6800); // hold the card while the Day 7 narration finishes (~7.2s clip)
}

function enterGarden(playDay7 = false) {
  phase = 'playing';
  started = true;
  document.body.dataset.phase = phase;
  creator.hide();
  rotateBar.classList.add('hidden');
  titleOverlay.classList.add('hidden');
  hud.classList.remove('hidden');
  story.setBeaconsVisible(true);
  characters.setVisible(true);
  characters.syncWithPlayer(character);
  player.setVisible(true);
  audio.start();
  player.setMode('play');
  player.setControlsEnabled(!story.isModalOpen());
  if (playDay7) showDay7Rest();
}

function goToTitle() {
  phase = 'title';
  document.body.dataset.phase = phase;
  creator.hide();
  rotateBar.classList.add('hidden');
  hud.classList.add('hidden');
  titleOverlay.classList.remove('hidden');
  player.setVisible(true);
  player.setControlsEnabled(false);
  player.setMode('title');
  player.root.rotation.y = Math.PI;
}

document.getElementById('btn-begin').addEventListener('click', () => startPrologue());
document.getElementById('btn-replay-creation').addEventListener('click', () => startPrologue());
document.getElementById('btn-customize-title').addEventListener('click', () => openCreator('title'));
document.getElementById('btn-customize').addEventListener('click', () => {
  if (phase !== 'playing' || story.isModalOpen()) return;
  openCreator('playing');
});

document.getElementById('btn-rotate-left').addEventListener('click', () => player.rotatePreview(-Math.PI / 6));
document.getElementById('btn-rotate-right').addEventListener('click', () => player.rotatePreview(Math.PI / 6));

// Audio mute toggle
const audioBtn = document.getElementById('btn-audio');
const audioIcon = document.getElementById('audio-icon');
const audioLabel = document.getElementById('audio-label');
function updateAudioBtn(muted) {
  audioIcon.textContent = muted ? '🔇' : '🔊';
  audioLabel.textContent = muted ? 'Muted' : 'Sound On';
}
audioBtn.addEventListener('click', () => {
  audio.start();
  updateAudioBtn(audio.toggleMute());
  syncCinemaSoundBtn();
});

// Prologue movie sound toggle (beside Pause & Skip)
const cinemaSoundBtn = document.getElementById('btn-prologue-sound');
const epilogueSoundBtn = document.getElementById('btn-epilogue-sound');
function syncCinemaSoundBtn() {
  const m = audio.isMuted();
  for (const btn of [cinemaSoundBtn, epilogueSoundBtn]) {
    if (!btn) continue;
    btn.classList.toggle('is-muted', m);
    btn.setAttribute('aria-label', m ? 'Sound off (tap to unmute)' : 'Sound on (tap to mute)');
    btn.setAttribute('aria-pressed', m ? 'true' : 'false');
    btn.title = m ? 'Unmute' : 'Mute';
  }
}
for (const btn of [cinemaSoundBtn, epilogueSoundBtn]) {
  if (!btn) continue;
  btn.addEventListener('click', () => {
    audio.start();
    const m = audio.toggleMute();
    updateAudioBtn(m);
    syncCinemaSoundBtn();
  });
}
syncCinemaSoundBtn();
// Note: M (and Tab) now open the Level Map (see src/map.js); sound is toggled with the Sound button.

// Resize handling
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
  if (typeof minigames !== 'undefined' && minigames) minigames.resize(w, h);
});

// Main animation loop
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  if (typeof minigames !== 'undefined' && minigames && minigames.isActive()) {
    minigames.updateAndRender(dt, renderer);
    return;
  }

  // Live cinematic orbiting camera behind Title Screen
  if (phase === 'title') {
    const angle = elapsed * 0.11 + 0.5;
    camera.position.set(
      Math.cos(angle) * 44,
      19 + Math.sin(elapsed * 0.25) * 2.5,
      Math.sin(angle) * 44
    );
    camera.lookAt(0, 7.5, -2);
  } else if (phase === 'prologue') {
    prologue.update(dt, elapsed);
  } else if (phase === 'epilogue') {
    epilogue.update(dt, elapsed);
  }

  sky.update(dt, elapsed);
  water.update(dt, elapsed, sky.getStormFactor());
  vegetation.update(dt, elapsed, player.root.position);
  fruits.update(dt, elapsed, player.root.position, started && phase === 'playing' && !story.isModalOpen() && !levelMap.isOpen() && !(unlocks && unlocks.isOpen()));
  wildlife.update(dt, elapsed);
  characters.update(dt, elapsed, player.root.position);
  if (phase !== 'prologue' && phase !== 'epilogue') {
    player.update(dt, elapsed);
  }
  if (unlocks) unlocks.update(dt, elapsed);
  const scrollsActive = started && phase === 'playing' && !story.isModalOpen() && !levelMap.isOpen() && !(unlocks && unlocks.isOpen());
  if (hiddenScrolls) hiddenScrolls.update(dt, elapsed, player.root.position, scrollsActive);

  if (started && phase === 'playing') {
    story.update(dt, elapsed, player.root.position, player.getCamYaw());
    const riverProx = getRiverFactor(player.root.position.x, player.root.position.z);
    audio.update(dt, riverProx);
  }

  mobile.update();
  if (composer) { composer.render(); } else { renderer.render(scene, camera); }
}

// Interactive Level Map & Accomplished Checklist
const mgHudEl = document.getElementById('hud');
const mgMobileEl = document.getElementById('mobile-controls');
const minigames = createMinigameManager({
  levelId: 1,
  audio,
  onActiveChange: (isActive) => {
    if (phase === 'playing') {
      player.setControlsEnabled(!isActive && !story.isModalOpen() && !levelMap.isOpen() && !(unlocks && unlocks.isOpen()));
    }
    if (player.resetInput) player.resetInput();
    if (mobile && mobile.reset) mobile.reset();
    if (mgHudEl) mgHudEl.classList.toggle('hidden', isActive || phase !== 'playing');
    if (mgMobileEl) mgMobileEl.classList.toggle('hidden', isActive);
  },
});
story.setMinigameBridge(minigames);

const levelMap = createLevelMap({
  story,
  minigames,
  player,
  wildlife,
  characters,
  canOpen: () => phase === 'playing',
  onOpenChange: (isOpen) => {
    if (isOpen && unlocks && unlocks.isOpen()) unlocks.close();
    if (phase === 'playing') player.setControlsEnabled(!isOpen && !story.isModalOpen() && !(unlocks && unlocks.isOpen()));
  },
});

unlocks = createUnlocksSystem({
  scene,
  player,
  audio,
  getTerrainHeight,
  getMounts: () => wildlife.mounts,
  getActiveStepPos: () => (story.getActiveStepPos ? story.getActiveStepPos() : null),
  getPhase: () => phase,
  canOpen: () => phase === 'playing' || phase === 'creator',
  isOtherModalOpen: () => story.isModalOpen() || levelMap.isOpen(),
  onOpenChange: (isOpen) => {
    if (isOpen && levelMap.isOpen()) levelMap.close();
    if (phase === 'playing') player.setControlsEnabled(!isOpen && !story.isModalOpen() && !levelMap.isOpen());
  },
});

hiddenScrolls = attachHiddenScrolls({
  scene,
  levelId: 1,
  getTerrainHeight,
  waterLevel: -0.35,
  walkRadius: 56,
  audio,
  avoidPoints: [{ x: 0, z: 0 }],
});

bindCompleteModalMastery(1);

animate();

// Expose read-only debug handle for automated checks
window.__theBook = {
  getPhase: () => phase,
  getCharacter: () => player.getAppearance(),
  player,
  prologue,
  epilogue,
  startEpilogue,
  audio,
  characters,
  story,
  mobile,
  wildlife,
  levelMap,
  fruits,
  vegetation,
  unlocks,
  hiddenScrolls,
};

// ---- Chapters Switcher Dropdown ----
(() => {
  const btn = document.getElementById('btn-chapters');
  const menu = document.getElementById('chapters-menu');
  if (!btn || !menu) return;
  const close = () => {
    menu.classList.add('hidden');
    btn.setAttribute('aria-expanded', 'false');
  };
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const opening = menu.classList.contains('hidden');
    menu.classList.toggle('hidden', !opening);
    btn.setAttribute('aria-expanded', opening ? 'true' : 'false');
  });
  document.addEventListener('click', (e) => {
    if (!menu.classList.contains('hidden') && !menu.contains(e.target) && e.target !== btn) close();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.classList.contains('hidden')) close();
  });
})();

window.__LEVEL1__ = { story, player, levelMap, minigames, getPhase: () => phase };
