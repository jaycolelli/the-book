import * as THREE from 'three';
import { buildPlayer, loadSavedCharacter, PRESETS, normalizeConfig } from './player.js?v=38';
import { createAudioEngine } from './audio.js?v=38';
import { createMobileControls } from './mobile.js?v=38';
import { buildLevel2World, getTerrainHeight, WATER_LEVEL, WORLD_RADIUS } from './level2_world.js?v=38';
import { buildLevel2Story, createLevel2Map } from './level2_story.js?v=38';
import { createNoahBridgeEpilogue } from './level2_epilogue.js?v=38';
import { createUnlocksSystem } from './unlocks.js?v=38';
import { createMinigameManager } from './minigames.js?v=38';
import { attachHiddenScrolls, bindCompleteModalMastery } from './mastery.js?v=38';

// ============================================================================
// THE BOOK — Chapter II: Outside Eden — Cain & Abel (Genesis 4–5)
// ============================================================================

const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.2, 420);

const audio = createAudioEngine({
  epilogueSrc: 'audio/level2/epilogue_noah_bridge.mp3?v=38',
  primeVoiceSrc: 'audio/level2/p1_gate.mp3?v=38',
  skipProloguePreload: true,
});

// Spawn near the center-west shepherd path facing east toward the Twin Altars (with Eden's Gate glowing behind!)
const player = buildPlayer(scene, camera, canvas, {
  getTerrainHeight,
  waterLevel: WATER_LEVEL,
  worldRadius: WORLD_RADIUS,
  walkRadius: 128, // v25: roam farther across the visible terrain (was WORLD_RADIUS - 38)
  startX: -18,
  startZ: 2,
  startFacing: -Math.PI * 0.48,
});

const character = normalizeConfig(loadSavedCharacter() || PRESETS.pilgrim.config);
player.applyAppearance(character);

const hudPilgrim = document.getElementById('hud-pilgrim');
const journalPilgrim = document.getElementById('journal-pilgrim');
if (hudPilgrim) hudPilgrim.textContent = 'Pilgrim: ' + character.name;
if (journalPilgrim) journalPilgrim.textContent = 'Pilgrim: ' + character.name;

const world = buildLevel2World(scene, player, audio);
player.setWildlife(world);
if (player.setColliders && world.colliders) player.setColliders(world.colliders);

let phase = 'title'; // 'title' | 'playing' | 'epilogue'
document.body.dataset.phase = phase;

const story = buildLevel2Story(scene, audio, (modalOpen) => {
  if (phase === 'playing') player.setControlsEnabled(!modalOpen);
});

story.setRideBridge({
  isMounted: () => player.isMounted(),
  getNearbyMount: () => player.getNearbyMount(),
  getRidePrompt: () => player.getRidePrompt(),
  tryMount: () => player.tryMount(),
  dismount: () => player.dismount(),
});

story.setFruitBridge({
  getNearbyFruit: () => world.getNearbyFruit(),
  getFruitPrompt: () => world.getFruitPrompt(),
  tryPick: () => world.tryPick(),
});

let unlocks = null;
const mobile = createMobileControls(canvas, player, story, {
  getPhase: () => phase,
  canCallStallion: () => !!(unlocks && unlocks.canCallStallion()),
  onCallStallion: () => { if (unlocks) unlocks.summonStallion(); },
});

const titleOverlay = document.getElementById('title-overlay');
const hud = document.getElementById('hud');

const epilogue = createNoahBridgeEpilogue(scene, camera, audio, {
  onComplete: () => {
    phase = 'playing';
    document.body.dataset.phase = phase;
    if (hud) hud.classList.remove('hidden');
    story.setBeaconsVisible(true);
    story.completeChapterFromEpilogue();
  },
});

function syncAudioBtns() {
  const muted = audio.isMuted();
  const icon = document.getElementById('audio-icon');
  const label = document.getElementById('audio-label');
  if (icon) icon.textContent = muted ? '🔇' : '🔊';
  if (label) label.textContent = muted ? 'Muted' : 'Sound On';
  const epSound = document.getElementById('btn-epilogue-sound');
  if (epSound) epSound.classList.toggle('muted', muted);
}

function startEpilogue() {
  if (player.isMounted()) player.dismount();
  if (audio.stopVoice) audio.stopVoice();
  phase = 'epilogue';
  document.body.dataset.phase = phase;
  if (titleOverlay) titleOverlay.classList.add('hidden');
  if (hud) hud.classList.add('hidden');
  player.setControlsEnabled(false);
  story.setBeaconsVisible(false);
  audio.start();
  if (audio.startEpilogueTrack) audio.startEpilogueTrack();
  epilogue.start();
  syncAudioBtns();
}
story.setEpilogueLauncher(() => startEpilogue());

function enterValley() {
  phase = 'playing';
  document.body.dataset.phase = phase;
  if (titleOverlay) titleOverlay.classList.add('hidden');
  if (hud) hud.classList.remove('hidden');
  player.setVisible(true);
  player.setMode('play');
  player.setControlsEnabled(true);
  story.setBeaconsVisible(true);
  audio.start();
  if (audio.primeVoice) audio.primeVoice();
  syncAudioBtns();
}

const btnBegin = document.getElementById('btn-begin');
if (btnBegin) btnBegin.addEventListener('click', () => enterValley());

// ---- Level 2 Map, Journal, Controls, Audio & Chapters Switcher ----
const controlsModal = document.getElementById('controls-modal');
function openControls() {
  if (!controlsModal) return;
  if (levelMap.isOpen()) levelMap.close();
  controlsModal.classList.remove('hidden');
  story.setModalOpen(true);
}
function closeControls() {
  if (!controlsModal) return;
  controlsModal.classList.add('hidden');
  story.setModalOpen(false);
}

const mgHudEl = document.getElementById('hud');
const mgMobileEl = document.getElementById('mobile-controls');
const minigames = createMinigameManager({
  levelId: 2,
  audio,
  onActiveChange: (isActive) => {
    story.setModalOpen(isActive);
    if (player.setControlsEnabled) player.setControlsEnabled(!isActive && phase === 'playing');
    if (player.resetInput) player.resetInput();
    if (mobile && mobile.reset) mobile.reset();
    if (mgHudEl) mgHudEl.classList.toggle('hidden', isActive || phase !== 'playing');
    if (mgMobileEl) mgMobileEl.classList.toggle('hidden', isActive);
  },
});
story.setMinigameBridge(minigames);

const levelMap = createLevel2Map({
  minigames,
  story,
  player,
  mounts: world.mounts,
  onToggle: (open) => {
    if (open && unlocks && unlocks.isOpen()) unlocks.close();
    story.setModalOpen(open);
    if (open && player.clearKeys) player.clearKeys();
  },
});

unlocks = createUnlocksSystem({
  scene,
  player,
  audio,
  getTerrainHeight,
  getMounts: () => world.mounts,
  getActiveStepPos: () => (story.getActiveStepPos ? story.getActiveStepPos() : null),
  getPhase: () => phase,
  canOpen: () => phase === 'playing',
  isOtherModalOpen: () => story.isModalOpen() || levelMap.isOpen(),
  onOpenChange: (open) => {
    if (open && levelMap.isOpen()) levelMap.close();
    if (open && controlsModal && !controlsModal.classList.contains('hidden')) closeControls();
    story.setModalOpen(open);
  },
});

const hiddenScrolls = attachHiddenScrolls({
  scene,
  levelId: 2,
  getTerrainHeight,
  waterLevel: WATER_LEVEL,
  walkRadius: Math.min(WORLD_RADIUS - 8, 56),
  audio,
  avoidPoints: [{ x: 0, z: 0 }],
});

bindCompleteModalMastery(2);

const btnJournal = document.getElementById('btn-journal');
const btnCloseJournal = document.getElementById('btn-close-journal');
const btnMap = document.getElementById('btn-map');
const btnControls = document.getElementById('btn-controls');
const btnCloseControls = document.getElementById('btn-close-controls');
const btnAudio = document.getElementById('btn-audio');
const btnEpSound = document.getElementById('btn-epilogue-sound');
const btnExplore = document.getElementById('btn-explore');
const btnReplayEp = document.getElementById('btn-replay-epilogue');
const btnOpenJournalEnd = document.getElementById('btn-open-journal-end');

if (btnJournal) btnJournal.addEventListener('click', () => {
  if (levelMap.isOpen()) levelMap.close();
  story.openJournal();
});
if (btnCloseJournal) btnCloseJournal.addEventListener('click', () => story.closeJournal());
if (btnMap) btnMap.addEventListener('click', () => {
  if (phase !== 'playing') return;
  if (controlsModal && !controlsModal.classList.contains('hidden')) closeControls();
  story.closeJournal();
  levelMap.toggle();
});
if (btnControls) btnControls.addEventListener('click', () => openControls());
if (btnCloseControls) btnCloseControls.addEventListener('click', () => closeControls());
if (btnAudio) btnAudio.addEventListener('click', () => { audio.start(); audio.toggleMute(); syncAudioBtns(); });
if (btnEpSound) btnEpSound.addEventListener('click', () => { audio.start(); audio.toggleMute(); syncAudioBtns(); });
if (btnExplore) btnExplore.addEventListener('click', () => story.hideCompleteModal());
if (btnReplayEp) btnReplayEp.addEventListener('click', () => { story.hideCompleteModal(); startEpilogue(); });
if (btnOpenJournalEnd) btnOpenJournalEnd.addEventListener('click', () => { story.hideCompleteModal(); levelMap.open(); });

// Chapters switcher dropdown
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

// Keyboard shortcuts + stuck-key fix on blur / visibilitychange
window.addEventListener('keydown', (e) => {
  if (phase === 'epilogue') {
    if (e.code === 'Space') { e.preventDefault(); epilogue.setPaused(!epilogue.isPaused()); }
    if (e.code === 'Escape') { epilogue.skip(); }
    return;
  }
  if (phase !== 'playing') return;
  const tag = document.activeElement && document.activeElement.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;

  if (e.code === 'Escape') {
    if (unlocks && unlocks.isOpen()) { unlocks.close(); return; }
    if (levelMap.isOpen()) { levelMap.close(); return; }
    if (controlsModal && !controlsModal.classList.contains('hidden')) { closeControls(); return; }
    story.closeJournal();
    return;
  }
  if (e.code === 'KeyM' || e.code === 'Tab' || e.code === 'KeyJ') {
    e.preventDefault();
    if (unlocks && unlocks.isOpen()) unlocks.close();
    if (controlsModal && !controlsModal.classList.contains('hidden')) closeControls();
    levelMap.toggle();
    return;
  }
  if (e.key === '?' || e.code === 'KeyH') {
    e.preventDefault();
    if (controlsModal && !controlsModal.classList.contains('hidden')) closeControls();
    else openControls();
    return;
  }
  if (e.code === 'KeyE' && !story.isModalOpen()) {
    story.interact();
    return;
  }
  if (e.code === 'KeyF' && !story.isModalOpen() && player.isMounted()) {
    player.dismount();
  }
});

// Stuck-key protection
const clearKeys = () => {
  if (player.resetInput) player.resetInput();
  if (mobile && mobile.reset) mobile.reset();
};
window.addEventListener('blur', clearKeys);
document.addEventListener('visibilitychange', () => { if (document.hidden) clearKeys(); });

// Resize handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  if (minigames) minigames.resize(window.innerWidth, window.innerHeight);
});

// Title screen scenic slow pan across East of Eden (Twin Altars + Abel's Meadow + distant Guarded Gate)
const clock = new THREE.Clock();
let elapsed = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;

  if (minigames && minigames.isActive()) {
    minigames.updateAndRender(dt, renderer);
    return;
  }

  world.update(dt, elapsed, phase === 'playing' && !story.isModalOpen() && !levelMap.isOpen() && !(controlsModal && !controlsModal.classList.contains('hidden')) && !(unlocks && unlocks.isOpen()));

  if (phase === 'title') {
    const a = elapsed * 0.085;
    camera.position.set(16 + Math.cos(a) * 28, 12.5 + Math.sin(a * 0.7) * 2, 18 + Math.sin(a) * 26);
    camera.lookAt(-12, 3.8, 0);
  } else if (phase === 'epilogue') {
    epilogue.update(dt);
  } else {
    player.update(dt, elapsed);
    if (unlocks) unlocks.update(dt, elapsed);
    const scrollsActive = phase === 'playing' && !story.isModalOpen() && !levelMap.isOpen() && !(controlsModal && !controlsModal.classList.contains('hidden')) && !(unlocks && unlocks.isOpen());
    hiddenScrolls.update(dt, elapsed, player.root.position, scrollsActive);
    story.update(dt, elapsed, player.root.position, player.getCamYaw ? player.getCamYaw() : 0);
    if (mobile && mobile.update) mobile.update();
    if (levelMap.isOpen()) levelMap.update(elapsed);
  }

  renderer.render(scene, camera);
}
animate();

// Expose clean verification hook
window.__LEVEL2__ = {
  enterValley,
  startEpilogue,
  player,
  story,
  world,
  levelMap,
  unlocks,
  hiddenScrolls,
  minigames,
  epilogue,
  camera,
  getPhase: () => phase,
};
