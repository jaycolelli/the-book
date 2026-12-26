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
import { buildPlayer } from './player.js';
import { createAudioEngine } from './audio.js';
import { buildStorySystem } from './story.js';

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

let started = false;
const story = buildStorySystem(scene, audio, sky, (modalOpen) => {
  if (started) player.setControlsEnabled(!modalOpen);
});

// Title screen Begin Journey button
const titleOverlay = document.getElementById('title-overlay');
const hud = document.getElementById('hud');
document.getElementById('btn-begin').addEventListener('click', () => {
  started = true;
  titleOverlay.classList.add('hidden');
  hud.classList.remove('hidden');
  audio.start();
  player.snapCamera();
  player.setControlsEnabled(true);
});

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
  if (e.code === 'KeyM' && started) {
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
  if (!started) {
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
