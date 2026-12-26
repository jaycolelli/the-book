import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { buildTerrain, getRiverFactor } from './terrain.js';
import { buildWater } from './water.js';
import { buildSkyAndLighting } from './sky.js';
import { buildVegetation } from './vegetation.js';
import { buildWildlife } from './wildlife.js';
import { buildPlayer, loadSavedCharacter, saveCharacter, PRESETS, normalizeConfig } from './player.js';
import { createAudioEngine } from './audio.js';
import { buildStorySystem } from './story.js';
import { createCharacterCreator } from './creator.js';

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

// Post-processing: subtle golden bloom on Tree of Life, sun sparkles & Creation motes
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.34, // strength (tasteful, never blown out)
  0.55, // radius
  0.82  // threshold
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// Build the Garden of Eden
buildTerrain(scene);
const sky = buildSkyAndLighting(scene);
const water = buildWater(scene);
const vegetation = buildVegetation(scene);
const wildlife = buildWildlife(scene);
const player = buildPlayer(scene, camera, canvas);
const audio = createAudioEngine();

// Game flow: 'title' -> 'creator' -> 'playing'  (creator can be reopened from 'playing')
let phase = 'title';
let creatorReturn = 'title';
let started = false; // true once the player has entered the garden at least once
document.body.dataset.phase = phase;

const story = buildStorySystem(scene, audio, sky, (modalOpen) => {
  if (phase === 'playing') player.setControlsEnabled(!modalOpen);
});

const titleOverlay = document.getElementById('title-overlay');
const hud = document.getElementById('hud');
const rotateBar = document.getElementById('creator-rotate');
const hudPilgrim = document.getElementById('hud-pilgrim');
const journalPilgrim = document.getElementById('journal-pilgrim');

let character = normalizeConfig(loadSavedCharacter() || PRESETS.adam.config);

function showCharacterName(cfg) {
  const label = 'Pilgrim: ' + cfg.name;
  if (hudPilgrim) hudPilgrim.textContent = label;
  if (journalPilgrim) journalPilgrim.textContent = label;
}
showCharacterName(character);

const creator = createCharacterCreator(character, {
  onChange: (cfg) => {
    character = player.applyAppearance(cfg);
  },
  onEnter: (cfg) => {
    character = player.applyAppearance(cfg);
    saveCharacter(character);
    showCharacterName(character);
    enterGarden();
  },
  onBack: () => {
    if (creatorReturn === 'playing') {
      // Discard nothing harmful: revert to the saved character
      character = normalizeConfig(loadSavedCharacter() || character);
      player.applyAppearance(character);
      creator.setConfig(character);
      enterGarden();
    } else {
      goToTitle();
    }
  },
});

function openCreator(from) {
  creatorReturn = from;
  phase = 'creator';
  document.body.dataset.phase = phase;
  titleOverlay.classList.add('hidden');
  hud.classList.add('hidden');
  player.setControlsEnabled(false);
  player.setMode('creator');
  creator.setConfig(character);
  player.applyAppearance(character);
  creator.show();
  rotateBar.classList.remove('hidden');
  audio.start();
}

function enterGarden() {
  phase = 'playing';
  started = true;
  document.body.dataset.phase = phase;
  creator.hide();
  rotateBar.classList.add('hidden');
  titleOverlay.classList.add('hidden');
  hud.classList.remove('hidden');
  audio.start();
  player.setMode('play');
  player.setControlsEnabled(!story.isModalOpen());
}

function goToTitle() {
  phase = 'title';
  document.body.dataset.phase = phase;
  creator.hide();
  rotateBar.classList.add('hidden');
  hud.classList.add('hidden');
  titleOverlay.classList.remove('hidden');
  player.setControlsEnabled(false);
  player.setMode('title');
  player.root.rotation.y = Math.PI;
}

document.getElementById('btn-begin').addEventListener('click', () => openCreator('title'));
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
});
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyM' && phase === 'playing') {
    updateAudioBtn(audio.toggleMute());
  }
});

// Resize handling
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
});

// Main animation loop
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Live cinematic orbiting camera behind Title Screen
  if (phase === 'title') {
    const angle = elapsed * 0.11 + 0.5;
    camera.position.set(
      Math.cos(angle) * 44,
      19 + Math.sin(elapsed * 0.25) * 2.5,
      Math.sin(angle) * 44
    );
    camera.lookAt(0, 7.5, -2);
  }

  sky.update(dt, elapsed);
  water.update(dt, elapsed, sky.getStormFactor());
  vegetation.update(dt, elapsed);
  wildlife.update(dt, elapsed);
  player.update(dt, elapsed);

  if (started) {
    story.update(dt, elapsed, player.root.position, player.getCamYaw());
    const riverProx = getRiverFactor(player.root.position.x, player.root.position.z);
    audio.update(dt, riverProx);
  }

  composer.render();
}

animate();

// Expose a tiny debug handle for automated checks (read-only use)
window.__theBook = { getPhase: () => phase, getCharacter: () => player.getAppearance(), player };
