import * as THREE from 'three';

// ============================================================================
// THE BOOK — Reusable Chronological Story Controller & Unified Map
// Strict Sequential Lock (1 -> N) + Wait-Until-Finished-Reading + Free-Roam
// ============================================================================

function createStepNumberSprite(stepNum) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.beginPath();
  ctx.arc(64, 64, 46, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20, 14, 8, 0.84)';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#ffd978';
  ctx.stroke();
  ctx.font = '700 54px Cinzel, Georgia, serif';
  ctx.fillStyle = '#fff5d1';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(stepNum), 64, 68);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(1.35, 1.35, 1);
  return sp;
}

export function buildChapterStory(scene, audio, cfg, getTerrainHeight, onModalChange) {
  const POINTS = cfg.points || [];
  const VOICE_BASE = cfg.audioBase || `audio/ch${String(cfg.id).padStart(2, '0')}/`;

  const discovered = new Set();
  const journalEntries = [];
  let completedSteps = 0;
  let modalOpen = false;
  let beaconsEnabled = false;
  let nearestPoint = null;
  let lockedNearbyPoint = null;
  let captionTimer = null;
  let pillTimer = null;
  let epilogueLauncher = null;
  let epilogueLaunched = false;
  let epiloguePending = false;
  let rideBridge = null;
  let fruitBridge = null;
  let minigameBridge = null;
  const heardSteps = new Set();

  let storyReading = false;
  let storyReadingSince = 0;
  let storyReadingFallback = false;

  const questTitle = document.getElementById('quest-title');
  const questSubtitle = document.getElementById('quest-subtitle');
  const compassLabel = document.getElementById('compass-label');
  const compassDist = document.getElementById('compass-dist');
  const compassArrow = document.getElementById('compass-arrow');
  const interactPrompt = document.getElementById('interact-prompt');
  const interactText = document.getElementById('interact-text');
  const captionBox = document.getElementById('voice-caption');
  const captionSpeaker = document.getElementById('caption-speaker');
  const captionText = document.getElementById('caption-text');
  const journalPill = document.getElementById('journal-pill');
  const journalCountEl = document.getElementById('journal-count');
  const mapCountEl = document.getElementById('map-count');
  const journalModal = document.getElementById('journal-modal');
  const journalList = document.getElementById('journal-list');
  const completeModal = document.getElementById('complete-modal');
  const completeSummary = document.getElementById('complete-summary');

  function getActiveStep() {
    return completedSteps < POINTS.length ? POINTS[completedSteps] : null;
  }
  function getStepIndex(id) {
    return POINTS.findIndex((p) => p.id === id);
  }
  function isStoryReading() {
    if (!storyReading) return false;
    const elapsedMs = performance.now() - storyReadingSince;
    if (elapsedMs > 45000) { storyReading = false; return false; }
    if (!storyReadingFallback && audio && audio.isVoicePlaying && !audio.isVoicePlaying() && elapsedMs > 1200) {
      storyReading = false;
      return false;
    }
    return true;
  }
  function setModalOpen(open) {
    modalOpen = !!open;
    if (onModalChange) onModalChange(modalOpen);
  }

  // 3D Beacons
  const beaconGroup = new THREE.Group();
  beaconGroup.visible = false;
  scene.add(beaconGroup);

  const beacons = POINTS.map((pt, idx) => {
    const g = new THREE.Group();
    g.position.set(pt.x, getTerrainHeight(pt.x, pt.z), pt.z);

    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xffd770, emissive: 0xffae34, emissiveIntensity: 1.5, roughness: 0.2, metalness: 0.35,
    });
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), crystalMat);
    crystal.position.y = 2.15;
    g.add(crystal);

    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffe08a, transparent: true, opacity: 0.24, side: THREE.DoubleSide,
      depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.72, 18, 12, 1, true), beamMat);
    beam.position.y = 9;
    g.add(beam);

    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffe08a, side: THREE.DoubleSide, transparent: true, opacity: 0.8 });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.08, 24), ringMat);
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.y = 0.08;
    g.add(ring);

    const badge = createStepNumberSprite(idx + 1);
    badge.position.y = 3.55;
    g.add(badge);

    beaconGroup.add(g);
    return { pt, group: g, crystal, crystalMat, beam, beamMat, ring, ringMat, badge };
  });

  function showCaption(speaker, text) {
    if (!captionBox) return;
    if (captionSpeaker) captionSpeaker.textContent = speaker;
    if (captionText) captionText.textContent = text;
    captionBox.classList.remove('hidden');
    captionBox.classList.add('visible');
    document.body.classList.add('voice-speaking');
  }
  function hideCaption() {
    if (!captionBox) return;
    captionBox.classList.add('hidden');
    captionBox.classList.remove('visible');
    document.body.classList.remove('voice-speaking');
  }
  function flashJournalPill(text) {
    if (!journalPill) return;
    journalPill.textContent = text;
    journalPill.classList.remove('hidden');
    if (pillTimer) clearTimeout(pillTimer);
    pillTimer = setTimeout(() => { journalPill.classList.add('hidden'); pillTimer = null; }, 3400);
  }

  function renderJournal() {
    const total = POINTS.length;
    if (mapCountEl) mapCountEl.textContent = `${completedSteps}/${total}`;
    if (journalCountEl) journalCountEl.textContent = `${completedSteps}/${total}`;
    if (!journalList) return;
    if (journalEntries.length === 0) {
      journalList.innerHTML = `<li class="journal-empty">Follow Step 1 in ${cfg.shortTitle || cfg.title} to record your first BSB Scripture passage.</li>`;
      return;
    }
    journalList.innerHTML = journalEntries.map((e) => `
      <li class="journal-item">
        <div class="journal-item-head">
          <strong>${e.title}</strong>
          <span>${e.ref} (BSB)</span>
        </div>
        <p>${e.verse}</p>
      </li>`).join('');
  }
  renderJournal();

  function updateQuestHud() {
    const total = POINTS.length;
    const active = getActiveStep();
    if (active) {
      if (questTitle) questTitle.textContent = `Step ${completedSteps + 1} of ${total} · ${active.title}`;
      if (questSubtitle) questSubtitle.textContent = active.hint;
    } else {
      if (questTitle) questTitle.textContent = `Chapter ${cfg.roman} Complete · Free Roam`;
      if (questSubtitle) questSubtitle.textContent = `All ${total} accomplishments open — explore ${cfg.shortTitle || cfg.title} freely`;
    }
  }
  updateQuestHud();

  function markAllComplete() {
    for (const pt of POINTS) {
      if (!discovered.has(pt.id)) {
        discovered.add(pt.id);
        journalEntries.push(pt);
      }
    }
    completedSteps = POINTS.length;
    renderJournal();
    updateQuestHud();
  }

  function completeCurrentStep(pt) {
    if (!discovered.has(pt.id)) {
      discovered.add(pt.id);
      journalEntries.push(pt);
    }
    completedSteps = Math.min(POINTS.length, completedSteps + 1);
    renderJournal();
    updateQuestHud();
    if (audio && audio.playDiscoveryChime) audio.playDiscoveryChime();
    flashJournalPill(`✦ Step ${completedSteps}/${POINTS.length} · ${pt.ref}`);
    if (completedSteps === POINTS.length && !epilogueLaunched && epilogueLauncher) {
      epilogueLaunched = true;
      setTimeout(() => epilogueLauncher(), 450);
    }
  }

  function launchStepChallenge(pt, idx) {
    if (!minigameBridge) {
      completeCurrentStep(pt);
      return;
    }
    minigameBridge.startForStep({
      stepId: pt.id,
      stepIndex: idx,
      ref: pt.ref,
      onWin: () => completeCurrentStep(pt),
      onFail: () => {
        flashJournalPill(`Return to Step ${idx + 1}’s golden beacon to try again`);
      },
    });
  }

  function triggerPoint(pt) {
    if (!pt) return false;
    if (minigameBridge && minigameBridge.isActive && minigameBridge.isActive()) return false;
    const idx = getStepIndex(pt.id);
    if (idx > completedSteps) return false;
    if (idx === completedSteps && isStoryReading()) return false;

    const isCurrent = idx === completedSteps;
    if (audio && audio.playDiscoveryChime) audio.playDiscoveryChime();

    // If player already heard this step's verse (e.g. returning after being stopped), launch challenge directly
    if (isCurrent && minigameBridge && heardSteps.has(pt.id)) {
      launchStepChallenge(pt, idx);
      return true;
    }

    showCaption(pt.speaker, pt.verse);
    if (captionTimer) { clearTimeout(captionTimer); captionTimer = null; }
    storyReading = true;
    storyReadingSince = performance.now();
    storyReadingFallback = !(audio && audio.playVoice) || (audio && audio.isMuted && audio.isMuted());

    const onVoiceEnd = (name, interrupted) => {
      if (interrupted) return;
      hideCaption();
      storyReading = false;
      if (isCurrent) {
        heardSteps.add(pt.id);
        launchStepChallenge(pt, idx);
      }
    };

    if (audio && audio.playVoice && !storyReadingFallback) {
      audio.playVoice(`${VOICE_BASE}${pt.file}?v=38`, onVoiceEnd, pt.id);
    } else {
      captionTimer = setTimeout(() => onVoiceEnd(pt.id, false), 3200);
    }
    return true;
  }

  function showCompleteModal() {
    if (!completeModal) return;
    if (completeSummary) {
      completeSummary.textContent = `Scripture Journal: ${completedSteps} / ${POINTS.length} passages recorded (BSB)`;
    }
    completeModal.classList.remove('hidden');
    setModalOpen(true);
  }
  function hideCompleteModal() {
    if (!completeModal) return;
    completeModal.classList.add('hidden');
    setModalOpen(false);
  }

  function interact() {
    if (modalOpen) return false;
    if (nearestPoint) return triggerPoint(nearestPoint);
    if (fruitBridge && fruitBridge.getNearbyFruit && fruitBridge.getNearbyFruit()) return fruitBridge.tryPick();
    if (rideBridge) {
      if (rideBridge.isMounted && rideBridge.isMounted()) { rideBridge.dismount(); return true; }
      if (rideBridge.getNearbyMount && rideBridge.getNearbyMount()) return rideBridge.tryMount();
    }
    return false;
  }

  function update(dt, elapsed, playerPos, cameraYaw) {
    const activeStep = getActiveStep();

    for (let i = 0; i < beacons.length; i++) {
      const b = beacons[i];
      const isCurrent = i === completedSteps;
      const isDone = i < completedSteps;
      if (!beaconsEnabled || (!isCurrent && !isDone)) {
        b.group.visible = false;
      } else if (isCurrent) {
        b.group.visible = true;
        b.beam.visible = true;
        b.badge.visible = true;
        b.crystal.scale.setScalar(1.0);
        b.crystalMat.color.setHex(0xffd770);
        b.crystalMat.emissive.setHex(0xffae34);
        b.crystalMat.emissiveIntensity = 1.65 + Math.sin(elapsed * 3.5) * 0.35;
        b.beamMat.opacity = 0.24 + Math.sin(elapsed * 2.4) * 0.08;
        b.ringMat.opacity = 0.82;
        b.crystal.rotation.y = elapsed * 1.8;
        b.crystal.position.y = 2.15 + Math.sin(elapsed * 2.6) * 0.24;
        b.badge.position.y = 3.55 + Math.sin(elapsed * 2.6) * 0.24;
        b.ring.scale.setScalar(1.04 + Math.sin(elapsed * 3.0) * 0.12);
      } else {
        b.group.visible = true;
        b.beam.visible = false;
        b.badge.visible = false;
        b.crystal.scale.setScalar(0.55);
        b.crystalMat.color.setHex(0x88e6a8);
        b.crystalMat.emissive.setHex(0x3ba86b);
        b.crystalMat.emissiveIntensity = 0.65;
        b.ringMat.opacity = 0.32;
        b.crystal.rotation.y = elapsed * 0.8;
        b.crystal.position.y = 1.65 + Math.sin(elapsed * 1.8 + i) * 0.12;
      }
    }

    nearestPoint = null;
    let bestD = Infinity;
    for (let i = 0; i <= Math.min(completedSteps, POINTS.length - 1); i++) {
      const pt = POINTS[i];
      const d = Math.hypot(playerPos.x - pt.x, playerPos.z - pt.z);
      if (d < (pt.radius || 5.8) && d < bestD) { bestD = d; nearestPoint = pt; }
    }

    lockedNearbyPoint = null;
    if (!nearestPoint && activeStep) {
      let bestLD = Infinity;
      for (let i = completedSteps + 1; i < POINTS.length; i++) {
        const pt = POINTS[i];
        const d = Math.hypot(playerPos.x - pt.x, playerPos.z - pt.z);
        if (d < (pt.radius || 5.8) && d < bestLD) { bestLD = d; lockedNearbyPoint = pt; }
      }
    }

    if (activeStep) {
      const compD = Math.hypot(playerPos.x - activeStep.x, playerPos.z - activeStep.z);
      if (compassLabel) compassLabel.textContent = `Step ${completedSteps + 1}: ${activeStep.shortLabel}`;
      if (compassDist) compassDist.textContent = `${Math.round(compD)}m`;
      if (compassArrow) {
        const ang = Math.atan2(activeStep.x - playerPos.x, activeStep.z - playerPos.z);
        const rel = ang - cameraYaw;
        compassArrow.style.transform = `rotate(${(-rel * 180 / Math.PI).toFixed(1)}deg)`;
      }
    } else {
      if (compassLabel) compassLabel.textContent = cfg.shortTitle || cfg.title;
      if (compassDist) compassDist.textContent = 'Free Roam';
    }

    if (interactPrompt && interactText) {
      let promptStr = null;
      let isLocked = false;
      if (!modalOpen) {
        if (nearestPoint && nearestPoint === activeStep && isStoryReading()) {
          promptStr = 'Listening to current Scripture…';
          isLocked = true;
        } else if (nearestPoint) {
          promptStr = nearestPoint.prompt;
        } else if (lockedNearbyPoint && activeStep) {
          promptStr = `Complete Step ${completedSteps + 1} first (${activeStep.title})`;
          isLocked = true;
        } else if (fruitBridge && fruitBridge.getNearbyFruit && fruitBridge.getNearbyFruit()) {
          promptStr = fruitBridge.getFruitPrompt();
        } else if (rideBridge && rideBridge.getRidePrompt && rideBridge.getRidePrompt()) {
          promptStr = rideBridge.getRidePrompt();
        }
      }
      interactPrompt.classList.toggle('locked-prompt', isLocked);
      if (promptStr) {
        interactText.textContent = promptStr;
        interactPrompt.classList.remove('hidden');
      } else {
        interactPrompt.classList.add('hidden');
      }
    }
  }

  return {
    points: POINTS,
    interact,
    update,
    isStoryReading,
    showCompleteModal,
    hideCompleteModal,
    completeChapterFromEpilogue() {
      markAllComplete();
      epilogueLaunched = true;
      showCompleteModal();
    },
    getCompletedSteps: () => completedSteps,
    getActiveStep,
    isModalOpen: () => modalOpen,
    setModalOpen,
    setBeaconsVisible: (v) => { beaconsEnabled = v; beaconGroup.visible = v; },
    setEpilogueLauncher: (fn) => { epilogueLauncher = fn; },
    setRideBridge: (b) => { rideBridge = b; },
    setFruitBridge: (b) => { fruitBridge = b; },
    setMinigameBridge: (b) => { minigameBridge = b; },
    triggerPoint,
    getActiveStepPos: () => {
      const s = getActiveStep();
      if (!s) return null;
      return { x: s.x, y: getTerrainHeight(s.x, s.z), z: s.z };
    },
    getProgress: () => ({
      done: completedSteps,
      total: POINTS.length,
      items: POINTS.map((p, i) => ({
        id: p.id,
        stepNum: i + 1,
        title: p.title,
        shortLabel: p.shortLabel,
        ref: i <= completedSteps ? p.ref : `Locked — Complete Step ${completedSteps + 1} first`,
        verse: i < completedSteps ? p.verse : '',
        x: p.x,
        z: p.z,
        done: i < completedSteps,
        active: i === completedSteps,
        locked: i > completedSteps,
      })),
    }),
    getActivePrompt() {
      if (modalOpen) return null;
      if (nearestPoint && nearestPoint === getActiveStep() && isStoryReading()) return 'Listening to current Scripture…';
      if (nearestPoint) return nearestPoint.prompt;
      if (lockedNearbyPoint) {
        const cur = getActiveStep();
        return cur ? `Complete Step ${completedSteps + 1} first (${cur.title})` : null;
      }
      if (rideBridge && rideBridge.getRidePrompt && rideBridge.getRidePrompt()) return rideBridge.getRidePrompt();
      return null;
    },
  };
}

// ---- Unified Chapter Map & Scripture (±140m) ----
export function createChapterMap({ story, player, world, cfg, minigames, onToggle }) {
  const modal = document.getElementById('map-modal');
  const canvas = document.getElementById('map-canvas');
  const listEl = document.getElementById('map-list');
  const countEl = document.getElementById('map-count');
  const closeBtn = document.getElementById('btn-close-map');
  const MAP_RANGE = 140;
  let open = false;

  function toCanvas(wx, wz, W, H) {
    return [((wx + MAP_RANGE) / (MAP_RANGE * 2)) * W, ((wz + MAP_RANGE) / (MAP_RANGE * 2)) * H];
  }

  function renderChecklist() {
    const prog = story.getProgress();
    if (countEl) countEl.textContent = `${prog.done}/${prog.total}`;
    if (!listEl) return;
    listEl.innerHTML = prog.items.map((it) => {
      const cls = it.done ? 'map-item done' : (it.active ? 'map-item active' : 'map-item locked');
      const badge = it.done ? '✓ Done' : (it.active ? 'NEXT' : 'Locked');
      const verseHtml = it.done && it.verse ? `<p class="map-item-verse">${it.verse}</p>` : '';
      return `<li class="${cls}">
        <div class="map-item-head">
          <span class="map-step-num">${it.stepNum}</span>
          <strong>${it.title}</strong>
          <span class="map-item-badge">${badge}</span>
        </div>
        <div class="map-item-ref">${it.ref}</div>
        ${verseHtml}
        ${it.done && minigames ? `<button class="map-replay-btn" data-replay-id="${it.id}" data-replay-idx="${it.stepNum - 1}" data-replay-ref="${it.ref}" type="button">▶ Replay Challenge</button>` : ''}
      </li>`;
    }).join('');
    if (minigames) {
      listEl.querySelectorAll('.map-replay-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-replay-id');
          const idx = Number(btn.getAttribute('data-replay-idx') || 0);
          const ref = btn.getAttribute('data-replay-ref') || '';
          close();
          minigames.startForStep({ stepId: id, stepIndex: idx, ref, replay: true });
        });
      });
    }
  }

  function drawMap(elapsed = 0) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const b = cfg.biome || {};

    // Parchment / Biome background
    const grad = ctx.createRadialGradient(W * 0.5, H * 0.5, 20, W * 0.5, H * 0.5, W * 0.65);
    grad.addColorStop(0, b.mapBgInner || '#3b3022');
    grad.addColorStop(1, b.mapBgOuter || '#1d1710');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle walkable boundary circle (132m)
    const [cx, cy] = toCanvas(0, 0, W, H);
    const radPx = (132 / (MAP_RANGE * 2)) * W;
    ctx.strokeStyle = 'rgba(255, 224, 145, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(cx, cy, radPx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // River ribbon if present
    if (world && world.hasRiver && world.getRiverCenterX) {
      ctx.strokeStyle = 'rgba(72, 168, 212, 0.65)';
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let wz = -MAP_RANGE; wz <= MAP_RANGE; wz += 10) {
        const rx = world.getRiverCenterX(wz);
        const [px, py] = toCanvas(rx, wz, W, H);
        if (wz === -MAP_RANGE) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Ridable animals
    if (world && world.mounts) {
      ctx.fillStyle = 'rgba(210, 190, 150, 0.65)';
      for (const m of world.mounts) {
        const [mx, my] = toCanvas(m.position.x, m.position.z, W, H);
        ctx.beginPath();
        ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Story pins in chronological order
    const prog = story.getProgress();
    for (const it of prog.items) {
      const [px, py] = toCanvas(it.x, it.z, W, H);
      if (it.active) {
        const pulse = 13 + Math.sin(elapsed * 4.5) * 3.5;
        ctx.strokeStyle = 'rgba(255, 218, 118, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(px, py, pulse, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = it.done ? '#4fd18b' : (it.active ? '#ffd666' : 'rgba(155, 145, 130, 0.45)');
      ctx.beginPath();
      ctx.arc(px, py, it.active ? 9.5 : 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = it.locked ? '#d9d2c5' : '#1b140c';
      ctx.font = '700 10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(it.stepNum), px, py + 0.5);
    }

    // Player marker
    if (player && player.root) {
      const [px, py] = toCanvas(player.root.position.x, player.root.position.z, W, H);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#d4a33b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  function openMap() {
    if (!modal) return;
    open = true;
    modal.classList.remove('hidden');
    renderChecklist();
    drawMap(0);
    if (onToggle) onToggle(true);
  }
  function closeMap() {
    if (!modal || !open) return;
    open = false;
    modal.classList.add('hidden');
    if (onToggle) onToggle(false);
  }
  if (closeBtn) closeBtn.addEventListener('click', closeMap);
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeMap(); });

  return {
    open: openMap,
    close: closeMap,
    toggle: () => (open ? closeMap() : openMap()),
    isOpen: () => open,
    update: (el) => { if (open) drawMap(el); },
  };
}
