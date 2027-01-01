import * as THREE from 'three';
import { buildPlayer, loadSavedCharacter, PRESETS, normalizeConfig } from './player.js?v=38';
import { createAudioEngine } from './audio.js?v=38';
import { createMobileControls } from './mobile.js?v=38';
import { buildChapterWorld, WORLD_RADIUS, WALK_RADIUS, WATER_LEVEL } from './chapter_world.js?v=38';
import { buildChapterStory, createChapterMap } from './chapter_story.js?v=38';
import { createChapterEpilogue } from './chapter_epilogue.js?v=38';
import { createUnlocksSystem } from './unlocks.js?v=38';
import { getChapterMeta, getNextChapterMeta } from './chapters/registry.js?v=38';
import { initChaptersNav } from './chapters_nav.js?v=38';
import { attachHiddenScrolls, bindCompleteModalMastery } from './mastery.js?v=38';
import { createActionHazardsSystem } from './action_hazards.js?v=38';
import { createMinigameManager } from './minigames.js?v=38';

// ============================================================================
// THE BOOK — Universal 3D Chapter Engine (play.html?level=N)
// ============================================================================

async function boot() {
  const params = new URLSearchParams(window.location.search);
  const rawLevel = Number(params.get('level') || 5);
  const levelId = (Number.isFinite(rawLevel) && rawLevel >= 5 && rawLevel <= 40) ? rawLevel : 5;
  const pad = String(levelId).padStart(2, '0');

  const meta = getChapterMeta(levelId);
  const nextMeta = getNextChapterMeta(levelId);

  let mod;
  try {
    mod = await import(`./chapters/level${pad}.js?v=38`);
  } catch (err) {
    console.error('Failed to load chapter module:', err);
    document.getElementById('title-heading').textContent = `Level ${levelId} Coming Soon`;
    return;
  }
  const cfg = mod.default;

  // Populate HTML title & overlays from chapter config
  document.title = `The Book — Level ${cfg.id}: ${cfg.title} (${cfg.ref})`;
  const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setText('title-chapter-tag', `CHAPTER ${cfg.roman} · ${cfg.ref.toUpperCase()}`);
  setText('title-heading', cfg.title);
  setText('title-subtitle', cfg.subtitle);
  setText('title-quote-text', cfg.quote);
  setText('title-quote-ref', `— ${cfg.quoteRef} (BSB)`);
  setText('btn-begin', cfg.enterLabel || `Enter ${cfg.shortTitle || cfg.title}`);
  setText('hud-chapter-label', `Ch. ${cfg.roman} · ${cfg.shortTitle || cfg.title}`);
  setText('map-modal-title', `Level ${cfg.id} Map & Scripture — ${cfg.title}`);
  setText('complete-title', cfg.completeTitle || `Chapter ${cfg.roman} Complete`);
  setText('complete-text', cfg.completeText || `You have walked through ${cfg.title} (${cfg.ref}).`);

  const prevLink = document.getElementById('link-prev-level');
  if (prevLink) {
    const prevMeta = getChapterMeta(levelId - 1);
    if (prevMeta) {
      prevLink.href = prevMeta.url;
      prevLink.textContent = `← Level ${prevMeta.id}: ${prevMeta.title}`;
    }
  }
  const nextBtn = document.getElementById('btn-next-level');
  if (nextBtn) {
    if (nextMeta && nextMeta.implemented) {
      nextBtn.href = nextMeta.url;
      nextBtn.textContent = `Continue to Level ${nextMeta.id}: ${nextMeta.title} →`;
    } else if (nextMeta) {
      nextBtn.href = '#';
      nextBtn.textContent = `Next Up: Level ${nextMeta.id}: ${nextMeta.title} (Coming Next)`;
      nextBtn.classList.add('btn-secondary');
      nextBtn.classList.remove('btn-primary');
      nextBtn.addEventListener('click', (e) => { e.preventDefault(); chaptersNav.open(); });
    } else if (cfg.id === 40) {
      nextBtn.href = 'index.html';
      nextBtn.textContent = '✨ Revisit Level 1: The Garden of Eden →';
      nextBtn.classList.remove('hidden');
      setText('btn-freeroam', 'Free-Roam the New Jerusalem');
    } else {
      nextBtn.classList.add('hidden');
    }
  }

  // Three.js Renderer, Scene & Camera
  const canvas = document.getElementById('game-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.2, 480);

  const audioBase = cfg.audioBase || `audio/ch${pad}/`;
  const audio = createAudioEngine({
    epilogueSrc: `${audioBase}epilogue.mp3?v=38`,
    primeVoiceSrc: `${audioBase}s1.mp3?v=38`,
    skipProloguePreload: true,
  });

  // Build world first to get exact terrain sampler
  // We need player reference for world harvests, so build player with terrain sampler
  const { createTerrainSampler } = await import('./chapter_world.js?v=38');
  const sampler = createTerrainSampler(cfg);

  const spawn = cfg.spawn || { x: -18, z: 26, facing: Math.PI * 0.8 };
  const player = buildPlayer(scene, camera, canvas, {
    getTerrainHeight: sampler.getTerrainHeight,
    waterLevel: WATER_LEVEL,
    worldRadius: WORLD_RADIUS,
    walkRadius: WALK_RADIUS,
    startX: spawn.x,
    startZ: spawn.z,
    startFacing: spawn.facing ?? Math.PI * 0.8,
  });

  const character = normalizeConfig(loadSavedCharacter() || PRESETS.pilgrim.config);
  player.applyAppearance(character);
  setText('hud-pilgrim', 'Pilgrim: ' + character.name);

  const world = buildChapterWorld(scene, player, audio, cfg);
  player.setWildlife(world);
  if (player.setColliders && world.colliders) player.setColliders(world.colliders);

  let phase = 'title';
  document.body.dataset.phase = phase;

  const story = buildChapterStory(scene, audio, cfg, world.getTerrainHeight, (modalOpen) => {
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

  const epilogue = createChapterEpilogue(scene, camera, audio, world, cfg, {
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
    setText('audio-icon', muted ? '🔇' : '🔊');
    setText('audio-label', muted ? 'Muted' : 'Sound On');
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

  function enterChapter() {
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
  if (btnBegin) btnBegin.addEventListener('click', enterChapter);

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

  const hudEl = document.getElementById('hud');
  const mobileEl = document.getElementById('mobile-controls');
  const minigames = createMinigameManager({
    levelId,
    audio,
    onActiveChange: (isActive) => {
      story.setModalOpen(isActive);
      if (player.setControlsEnabled) player.setControlsEnabled(!isActive && phase === 'playing');
      if (player.resetInput) player.resetInput();
      if (mobile && mobile.reset) mobile.reset();
      if (hudEl) hudEl.classList.toggle('hidden', isActive || phase !== 'playing');
      if (mobileEl) mobileEl.classList.toggle('hidden', isActive);
    },
  });
  story.setMinigameBridge(minigames);

  const levelMap = createChapterMap({
    story,
    player,
    world,
    cfg,
    minigames,
    onToggle: (open) => {
      if (open && unlocks && unlocks.isOpen()) unlocks.close();
      if (open && chaptersNav && chaptersNav.isOpen()) chaptersNav.close();
      story.setModalOpen(open);
      if (open && player.clearKeys) player.clearKeys();
    },
  });

  const chaptersNav = initChaptersNav(levelId, {
    onToggle: (open) => {
      if (open && levelMap.isOpen()) levelMap.close();
      if (open && unlocks && unlocks.isOpen()) unlocks.close();
      story.setModalOpen(open);
    },
  });

  unlocks = createUnlocksSystem({
    scene,
    player,
    audio,
    getTerrainHeight: world.getTerrainHeight,
    getMounts: () => world.mounts,
    getActiveStepPos: () => story.getActiveStepPos(),
    getPhase: () => phase,
    canOpen: () => phase === 'playing',
    isOtherModalOpen: () => story.isModalOpen() || levelMap.isOpen() || chaptersNav.isOpen(),
    onOpenChange: (open) => {
      if (open && levelMap.isOpen()) levelMap.close();
      if (open && chaptersNav.isOpen()) chaptersNav.close();
      if (open && controlsModal && !controlsModal.classList.contains('hidden')) closeControls();
      story.setModalOpen(open);
    },
  });

  const actionHazards = createActionHazardsSystem({
    levelId,
    cfg,
    scene,
    player,
    world,
    story,
    audio,
    waterLevel: WATER_LEVEL,
    walkRadius: WALK_RADIUS,
  });

  const hiddenScrolls = attachHiddenScrolls({
    scene,
    levelId,
    getTerrainHeight: world.getTerrainHeight,
    waterLevel: WATER_LEVEL,
    walkRadius: WALK_RADIUS,
    audio,
    avoidPoints: [spawn],
    highSpot: actionHazards.getHighScrollSpot(),
  });

  bindCompleteModalMastery(levelId, {
    getKnockouts: () => actionHazards.getKnockouts(),
  });

  // Wire HUD buttons
  const wire = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
  wire('btn-map', () => levelMap.toggle());
  wire('btn-unlocks', () => unlocks && unlocks.open());
  wire('blessings-badge', () => unlocks && unlocks.open());
  wire('btn-controls', () => (controlsModal && !controlsModal.classList.contains('hidden') ? closeControls() : openControls()));
  wire('btn-close-controls', closeControls);
  wire('btn-audio', () => { audio.toggleMute(); syncAudioBtns(); });
  wire('btn-freeroam', () => story.hideCompleteModal());
  wire('btn-replay-epilogue', () => { story.hideCompleteModal(); startEpilogue(); });

  window.addEventListener('keydown', (e) => {
    if (phase !== 'playing') return;
    if (e.code === 'KeyM' || e.code === 'Tab' || e.code === 'KeyJ') {
      e.preventDefault();
      levelMap.toggle();
      return;
    }
    if (e.code === 'KeyH' || (e.key === '?')) {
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

  const clearKeys = () => {
    if (player.resetInput) player.resetInput();
    if (mobile && mobile.reset) mobile.reset();
  };
  window.addEventListener('blur', clearKeys);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearKeys(); });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (minigames) minigames.resize(window.innerWidth, window.innerHeight);
  });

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

    const isHarvestActive = phase === 'playing'
      && !story.isModalOpen()
      && !levelMap.isOpen()
      && !chaptersNav.isOpen()
      && !(controlsModal && !controlsModal.classList.contains('hidden'))
      && !(unlocks && unlocks.isOpen());

    world.update(dt, elapsed, isHarvestActive);

    if (phase === 'title') {
      const a = elapsed * 0.08;
      camera.position.set(Math.cos(a) * 42, 18.5 + Math.sin(a * 0.7) * 2.2, Math.sin(a) * 40);
      camera.lookAt(0, 7.5, 0);
    } else if (phase === 'epilogue') {
      epilogue.update(dt);
    } else {
      player.update(dt, elapsed);
      if (unlocks) unlocks.update(dt, elapsed);
      hiddenScrolls.update(dt, elapsed, player.root.position, isHarvestActive);
      actionHazards.update(dt, elapsed, isHarvestActive);
      story.update(dt, elapsed, player.root.position, player.getCamYaw ? player.getCamYaw() : 0);
      if (mobile && mobile.update) mobile.update();
      if (levelMap.isOpen()) levelMap.update(elapsed);
    }
    renderer.render(scene, camera);
  }
  animate();

  window.__CHAPTER__ = {
    levelId,
    cfg,
    enterChapter,
    startEpilogue,
    player,
    story,
    world,
    levelMap,
    chaptersNav,
    unlocks,
    hiddenScrolls,
    actionHazards,
    minigames,
    epilogue,
    camera,
    getPhase: () => phase,
  };
}

boot();
