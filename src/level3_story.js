import * as THREE from 'three';
import { getTerrainHeight, getStreamCenterZ, WORLD_RADIUS } from './level3_world.js?v=38';

// ============================================================================
// THE BOOK — Level 3 Story, Strict Sequential BSB Encounters (1 -> 8) & Map
// 100% Word-for-Word Berean Standard Bible (BSB) — Genesis 6–7
// ============================================================================

const VOICE_BASE = 'audio/level3/';

function makeStepBadgeSprite(num) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);

  const glow = ctx.createRadialGradient(64, 64, 24, 64, 64, 60);
  glow.addColorStop(0, 'rgba(255, 224, 128, 0.72)');
  glow.addColorStop(1, 'rgba(255, 200, 80, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(64, 64, 60, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createRadialGradient(54, 48, 8, 64, 64, 42);
  grad.addColorStop(0, '#fff4c8');
  grad.addColorStop(0.45, '#f6c85f');
  grad.addColorStop(1, '#b87618');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(64, 64, 42, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 5;
  ctx.strokeStyle = '#fff9e6';
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(72, 42, 8, 0.65)';
  ctx.beginPath();
  ctx.arc(64, 64, 36, 0, Math.PI * 2);
  ctx.stroke();

  ctx.font = '800 48px "Cinzel", Georgia, serif';
  ctx.fillStyle = '#1c1104';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(num), 64, 67);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(1.38, 1.38, 1);
  sp.renderOrder = 20;
  return sp;
}

export const LEVEL3_POINTS = [
  {
    id: 'p1_call',
    title: "Noah's Call — Favor in the Eyes of the LORD",
    shortLabel: "Noah's Call",
    hint: 'Speak with Noah at his quiet prayer rock on the western rise',
    tag: 'FAVOR WITH GOD · GENESIS 6:8–9',
    speaker: 'NARRATOR · GENESIS 6:8–9',
    ref: 'Genesis 6:8–9 (BSB)',
    x: -24,
    z: 14,
    radius: 7.2,
    prompt: "Hear Noah's Call",
    file: 'p1_call.mp3',
    verse: '“Noah, however, found favor in the eyes of the LORD. This is the account of Noah. Noah was a righteous man, blameless in his generation; Noah walked with God.”',
  },
  {
    id: 'p2_cypress',
    title: 'The Cypress Grove & Timber Yard',
    shortLabel: 'Cypress Grove',
    hint: 'Walk north to the Cypress Grove and smoking pitch cauldrons',
    tag: 'GOPHER WOOD & PITCH · GENESIS 6:14',
    speaker: 'THE LORD · GENESIS 6:14',
    ref: 'Genesis 6:14 (BSB)',
    x: -34,
    z: -12,
    radius: 7.2,
    prompt: 'Inspect the Cypress Timber & Pitch',
    file: 'p2_cypress.mp3',
    verse: '“Make for yourself an ark of gopher wood; make rooms in the ark and coat it with pitch inside and out.”',
  },
  {
    id: 'p3_blueprint',
    title: 'The Blueprint of the Ark',
    shortLabel: 'Ark Blueprint',
    hint: "Visit Noah's Timber Workshop north of the great hull",
    tag: 'THE ARK DIMENSIONS · GENESIS 6:15–16',
    speaker: 'THE LORD · GENESIS 6:15–16',
    ref: 'Genesis 6:15–16 (BSB)',
    x: -14,
    z: -22,
    radius: 7.2,
    prompt: 'Examine the Blueprint of the Ark',
    file: 'p3_blueprint.mp3',
    verse: '“And this is how you are to build it: The ark is to be 300 cubits long, 50 cubits wide, and 30 cubits high. You are to make a roof for the ark, finish its walls a cubit from the top, place a door in the side of the ark, and build lower, middle, and upper decks.”',
  },
  {
    id: 'p4_covenant',
    title: 'The Covenant Promise',
    shortLabel: 'Covenant Promise',
    hint: 'Follow the golden sunbeam east to the Covenant Overlook',
    tag: 'COVENANT OF MERCY · GENESIS 6:18',
    speaker: 'THE LORD · GENESIS 6:18',
    ref: 'Genesis 6:18 (BSB)',
    x: 18,
    z: -22,
    radius: 7.2,
    prompt: 'Receive the Covenant Promise',
    file: 'p4_covenant.mp3',
    verse: '“But I will establish My covenant with you, and you will enter the ark—you and your sons and your wife and your sons’ wives with you.”',
  },
  {
    id: 'p5_creatures',
    title: 'Two by Two — The Gathering of Creatures',
    shortLabel: 'Two by Two',
    hint: 'Walk south to the meadow where pairs of creatures gather',
    tag: 'EVERY LIVING CREATURE · GENESIS 6:19–20',
    speaker: 'THE LORD · GENESIS 6:19–20',
    ref: 'Genesis 6:19–20 (BSB)',
    x: 30,
    z: 6,
    radius: 7.6,
    prompt: 'Witness the Creatures Gathering Two by Two',
    file: 'p5_creatures.mp3',
    verse: '“And you are to bring two of every living creature into the ark—male and female—to keep them alive with you. Two of every kind of bird and animal and crawling creature will come to you to be kept alive.”',
  },
  {
    id: 'p6_obedience',
    title: "Noah's Obedience & Family",
    shortLabel: "Noah's Family",
    hint: 'Join Noah’s family at the staging camp below the Ark hill',
    tag: 'FAITHFUL OBEDIENCE · GENESIS 6:22, 7:1',
    speaker: 'NARRATOR & THE LORD · GENESIS 6:22, 7:1',
    ref: 'Genesis 6:22, 7:1 (BSB)',
    x: 14,
    z: 22,
    radius: 7.2,
    prompt: 'Stand with Noah & His Family',
    file: 'p6_obedience.mp3',
    verse: '“So Noah did everything precisely as God had commanded him. Then the LORD said to Noah, ‘Go into the ark, you and all your family, because I have found you righteous in this generation.’”',
  },
  {
    id: 'p7_storm',
    title: 'Seven Days — The Gathering Storm',
    shortLabel: 'Gathering Storm',
    hint: 'Walk west along the southern ridge as the sky darkens',
    tag: 'SEVEN DAYS · GENESIS 7:4, 11',
    speaker: 'THE LORD & NARRATOR · GENESIS 7:4, 11',
    ref: 'Genesis 7:4, 11 (BSB)',
    x: -10,
    z: 26,
    radius: 7.2,
    prompt: 'Watch the Gathering Storm',
    file: 'p7_storm.mp3',
    verse: '“For seven days from now I will send rain on the earth for forty days and forty nights, and I will wipe from the face of the earth every living thing I have made.” “In the six hundredth year of Noah’s life, on the seventeenth day of the second month, all the fountains of the great deep burst forth, and the floodgates of the heavens were opened.”',
  },
  {
    id: 'p8_door',
    title: 'The Great Door — The LORD Shuts Them In',
    shortLabel: 'The Great Door',
    hint: 'Ascend the wide timber ramp to the Great Door of the Ark',
    tag: 'ENTER THE ARK · GENESIS 7:16',
    speaker: 'NARRATOR · GENESIS 7:16',
    ref: 'Genesis 7:16 (BSB)',
    x: 0,
    z: 11,
    radius: 7.8,
    prompt: 'Enter the Great Door of the Ark',
    file: 'p8_door.mp3',
    verse: '“And they entered, the male and female of every living thing, as God had commanded Noah. Then the LORD shut him in.”',
  },
];

export function buildLevel3Story(scene, audio, onModalChange) {
  const discovered = new Set();
  const journalEntries = [];
  let completedSteps = 0; // Strict chronological index (0..8)
  let modalOpen = false;
  let nearestPoint = null;
  let lockedNearbyPoint = null;
  let rideBridge = null;
  let fruitBridge = null;
  let minigameBridge = null;
  const heardSteps = new Set();
  let epilogueLauncher = null;
  let epilogueLaunched = false;
  let epiloguePending = false;
  let captionTimer = null;
  let storyReading = false;      // true while the current step's Scripture narration is playing
  let storyReadingSince = 0;
  let storyReadingFallback = false;

  // Never sticks: clears when the clip ends, when the fallback timer ends (muted/blocked audio),
  // or if the voice was stopped without a callback.
  function isStoryReading() {
    if (!storyReading) return false;
    const elapsed = performance.now() - storyReadingSince;
    if (elapsed > 90000) { storyReading = false; return false; }
    if (!storyReadingFallback && elapsed > 1500 && audio && typeof audio.isVoicePlaying === 'function' && !audio.isVoicePlaying()) {
      storyReading = false;
      return false;
    }
    return true;
  }
  let pillTimer = null;
  let beaconsEnabled = false;

  function getActiveStep() {
    return completedSteps < LEVEL3_POINTS.length ? LEVEL3_POINTS[completedSteps] : null;
  }

  function getStepIndex(id) {
    return LEVEL3_POINTS.findIndex((p) => p.id === id);
  }

  const questTitle = document.getElementById('quest-title');
  const questSubtitle = document.getElementById('quest-subtitle');
  const compassLabel = document.getElementById('compass-label');
  const compassDist = document.getElementById('compass-dist');
  const compassArrow = document.getElementById('compass-arrow');
  const interactPrompt = document.getElementById('interact-prompt');
  const interactText = document.getElementById('interact-text');
  const journalCount = document.getElementById('journal-count');
  const journalModal = document.getElementById('journal-modal');
  const journalList = document.getElementById('journal-list');
  const completeModal = document.getElementById('complete-modal');
  const completeSummary = document.getElementById('complete-summary');
  const voiceCaption = document.getElementById('voice-caption');
  const voiceSpeaker = document.getElementById('voice-speaker');
  const voiceText = document.getElementById('voice-text');
  const journalPill = document.getElementById('journal-pill');

  // 3D Beacons for all 8 sequential points
  const beaconGroup = new THREE.Group();
  const crystalGeo = new THREE.OctahedronGeometry(0.45, 0);
  const beacons = [];
  for (let i = 0; i < LEVEL3_POINTS.length; i++) {
    const pt = LEVEL3_POINTS[i];
    const g = new THREE.Group();
    const y = getTerrainHeight(pt.x, pt.z);
    g.position.set(pt.x, y, pt.z);

    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffd97a,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.72, 16, 12, 1, true), beamMat);
    beam.position.y = 8;
    g.add(beam);

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffe296,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.35, 1.72, 28), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.14;
    g.add(ring);

    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xffd966,
      emissive: 0xffc845,
      emissiveIntensity: 1.5,
      roughness: 0.18,
    });
    const crystal = new THREE.Mesh(crystalGeo, crystalMat);
    crystal.position.y = 2.15;
    g.add(crystal);

    const badge = makeStepBadgeSprite(i + 1);
    badge.position.y = 3.5;
    g.add(badge);

    g.visible = i === 0;
    beaconGroup.add(g);
    beacons.push({ id: pt.id, idx: i, group: g, beam, beamMat, ring, ringMat, crystal, crystalMat, badge });
  }
  scene.add(beaconGroup);

  function setModalOpen(open) {
    modalOpen = open;
    if (onModalChange) onModalChange(open);
  }

  function flashJournalPill(msg = '✦ Scripture Recorded') {
    if (!journalPill) return;
    journalPill.textContent = msg;
    journalPill.classList.remove('hidden');
    if (pillTimer) clearTimeout(pillTimer);
    pillTimer = setTimeout(() => {
      journalPill.classList.add('hidden');
      pillTimer = null;
    }, 2600);
  }

  function showCaption(speaker, text) {
    if (!voiceCaption) return;
    if (voiceSpeaker) voiceSpeaker.textContent = speaker;
    if (voiceText) voiceText.textContent = text;
    voiceCaption.classList.remove('hidden');
  }

  function hideCaption() {
    if (!voiceCaption) return;
    voiceCaption.classList.add('hidden');
  }

  function renderJournal() {
    if (journalCount) journalCount.textContent = `${completedSteps}/${LEVEL3_POINTS.length}`;
    if (!journalList) return;
    if (journalEntries.length === 0) {
      journalList.innerHTML = '<p class="journal-empty">Follow the numbered golden beacons in chronological order to record Genesis 6–7 in your Scripture Journal.</p>';
      return;
    }
    journalList.innerHTML = journalEntries.map((e, i) => `
      <div class="journal-entry">
        <div class="journal-entry-tag">${e.tag}</div>
        <h3 class="journal-entry-title">${i + 1}. ${e.title}</h3>
        <blockquote class="journal-entry-verse">${e.verse}</blockquote>
        <div class="journal-entry-ref">${e.ref}</div>
      </div>
    `).join('');
  }
  renderJournal();

  function updateQuestHud() {
    const total = LEVEL3_POINTS.length;
    const active = getActiveStep();
    if (active) {
      if (questTitle) questTitle.textContent = `Step ${completedSteps + 1} of ${total} · ${active.title}`;
      if (questSubtitle) questSubtitle.textContent = active.hint;
    } else {
      if (questTitle) questTitle.textContent = 'Chapter III Complete · Free Roam';
      if (questSubtitle) questSubtitle.textContent = 'All 8 accomplishments open — explore the Cypress Valley & Ark freely';
    }
  }
  updateQuestHud();

  function markAllComplete() {
    for (const pt of LEVEL3_POINTS) {
      if (!discovered.has(pt.id)) {
        discovered.add(pt.id);
        journalEntries.push(pt);
      }
    }
    completedSteps = LEVEL3_POINTS.length;
    renderJournal();
    updateQuestHud();
  }

  function completeCurrentStep(pt) {
    if (!discovered.has(pt.id)) {
      discovered.add(pt.id);
      journalEntries.push(pt);
    }
    completedSteps = Math.min(LEVEL3_POINTS.length, completedSteps + 1);
    renderJournal();
    updateQuestHud();
    if (audio && audio.playDiscoveryChime) audio.playDiscoveryChime();
    flashJournalPill(`✦ Step ${completedSteps}/${LEVEL3_POINTS.length} · ${pt.ref}`);
    if (completedSteps === LEVEL3_POINTS.length && !epilogueLaunched && epilogueLauncher) {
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

  function openJournal() {
    if (!journalModal) return;
    journalModal.classList.remove('hidden');
    setModalOpen(true);
  }
  function closeJournal() {
    if (!journalModal) return;
    journalModal.classList.add('hidden');
    setModalOpen(false);
  }
  function showCompleteModal() {
    if (!completeModal) return;
    if (completeSummary) {
      completeSummary.textContent = `Scripture Journal: ${completedSteps} / ${LEVEL3_POINTS.length} passages recorded (BSB)`;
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
    if (fruitBridge && fruitBridge.getNearbyFruit && fruitBridge.getNearbyFruit()) {
      return fruitBridge.tryPick();
    }
    if (rideBridge) {
      if (rideBridge.isMounted && rideBridge.isMounted()) {
        rideBridge.dismount();
        return true;
      }
      if (rideBridge.getNearbyMount && rideBridge.getNearbyMount()) {
        return rideBridge.tryMount();
      }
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
        b.crystalMat.emissiveIntensity = 1.65 + Math.sin(elapsed * 3.5) * 0.35;
        b.beamMat.opacity = 0.24 + Math.sin(elapsed * 2.4) * 0.08;
        b.ringMat.opacity = 0.8;
        b.crystal.rotation.y = elapsed * 1.8;
        b.crystal.position.y = 2.15 + Math.sin(elapsed * 2.6) * 0.24;
        b.badge.position.y = 3.5 + Math.sin(elapsed * 2.6) * 0.24;
        b.ring.scale.setScalar(1.04 + Math.sin(elapsed * 3.0) * 0.12);
      } else {
        b.group.visible = true;
        b.beam.visible = false;
        b.badge.visible = false;
        b.crystal.scale.setScalar(0.55);
        b.crystalMat.emissiveIntensity = 0.35;
        b.ringMat.opacity = 0.2;
        b.crystal.rotation.y = elapsed * 0.7;
        b.crystal.position.y = 1.5;
        b.ring.scale.setScalar(0.85);
      }
    }

    nearestPoint = null;
    lockedNearbyPoint = null;

    if (activeStep) {
      const d = Math.hypot(playerPos.x - activeStep.x, playerPos.z - activeStep.z);
      if (d < activeStep.radius) nearestPoint = activeStep;
    }

    if (!nearestPoint) {
      let bestD = Infinity;
      for (let i = 0; i < completedSteps; i++) {
        const pt = LEVEL3_POINTS[i];
        const d = Math.hypot(playerPos.x - pt.x, playerPos.z - pt.z);
        if (d < pt.radius && d < bestD) { bestD = d; nearestPoint = pt; }
      }
    }

    if (!nearestPoint && activeStep) {
      let bestLD = Infinity;
      for (let i = completedSteps + 1; i < LEVEL3_POINTS.length; i++) {
        const pt = LEVEL3_POINTS[i];
        const d = Math.hypot(playerPos.x - pt.x, playerPos.z - pt.z);
        if (d < pt.radius && d < bestLD) { bestLD = d; lockedNearbyPoint = pt; }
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
      if (compassLabel) compassLabel.textContent = 'Cypress Valley';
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
    points: LEVEL3_POINTS,
    interact,
    update,
    openJournal,
    closeJournal,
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
    setBeaconsVisible: (v) => {
      beaconsEnabled = v;
      beaconGroup.visible = v;
    },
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
      total: LEVEL3_POINTS.length,
      items: LEVEL3_POINTS.map((p, i) => ({
        id: p.id,
        stepNum: i + 1,
        title: p.title,
        shortLabel: p.shortLabel,
        ref: i < completedSteps ? p.ref : (i === completedSteps ? p.ref : `Locked — Complete Step ${completedSteps + 1} first`),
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
      if (fruitBridge && fruitBridge.getNearbyFruit && fruitBridge.getNearbyFruit()) return fruitBridge.getFruitPrompt();
      if (rideBridge) {
        if (rideBridge.isMounted && rideBridge.isMounted()) return 'Dismount';
        if (rideBridge.getRidePrompt) return rideBridge.getRidePrompt();
      }
      return null;
    },
    getMobileActionLabel() {
      if (nearestPoint) return 'Listen';
      if (fruitBridge && fruitBridge.getNearbyFruit && fruitBridge.getNearbyFruit()) return 'Pick';
      if (rideBridge && rideBridge.getNearbyMount && rideBridge.getNearbyMount() && !(rideBridge.isMounted && rideBridge.isMounted())) return 'Ride';
      return 'Interact';
    },
    triggerById(id) {
      const pt = LEVEL3_POINTS.find((p) => p.id === id);
      if (pt) return triggerPoint(pt);
      return false;
    },
  };
}

// ============================================================================
// Level 3 Interactive Top-Down Map (8/8 Sequential Cypress Valley & Ark Map)
// ============================================================================
export function createLevel3Map({ story, player, mounts, onToggle , minigames }) {
  const modal = document.getElementById('map-modal');
  const canvas = document.getElementById('map-canvas');
  const badge = document.getElementById('map-progress-badge');
  const label = document.getElementById('map-progress-label');
  const fill = document.getElementById('map-progress-fill');
  const checklist = document.getElementById('map-checklist');
  const btnClose = document.getElementById('btn-close-map');

  let open = false;
  let terrainCache = null;

  function worldToMap(x, z, w, h) {
    const span = 280; // v25: show the wider walkable area (was 148)
    return [
      ((x + span / 2) / span) * w,
      ((z + span / 2) / span) * h,
    ];
  }

  function buildTerrainCache(w, h) {
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const ctx = off.getContext('2d');
    const span = 280; // v25: show the wider walkable area (was 148)
    const step = 4;
    for (let py = 0; py < h; py += step) {
      for (let px = 0; px < w; px += step) {
        const wx = (px / w) * span - span / 2;
        const wz = (py / h) * span - span / 2;
        const y = getTerrainHeight(wx, wz);
        const dStream = Math.abs(wz - getStreamCenterZ(wx));
        if (dStream < 3.6 && wx > -56 && wx < 56) {
          ctx.fillStyle = '#386e82';
        } else if (Math.hypot(wx, wz) > 52) {
          ctx.fillStyle = '#5c5852'; // Outer rocky ridges
        } else if (Math.hypot(wx + 36, wz + 14) < 16) {
          ctx.fillStyle = '#264930'; // Cypress grove
        } else if (Math.hypot(wx, wz + 4) < 19) {
          ctx.fillStyle = '#9c835c'; // Central Ark hilltop
        } else {
          const shade = Math.max(0, Math.min(24, Math.round(y * 3)));
          ctx.fillStyle = `rgb(${74 + shade}, ${98 + shade}, ${56 + Math.round(shade * 0.5)})`;
        }
        ctx.fillRect(px, py, step, step);
      }
    }

    // Draw the Great Ark hull silhouette right on the central hilltop (0, -4)
    const [ax, ay] = worldToMap(0, -4, w, h);
    const arkW = (30 / span) * w;
    const arkH = (8.6 / span) * h;
    ctx.save();
    ctx.translate(ax, ay);
    ctx.fillStyle = '#5c361c';
    ctx.strokeStyle = '#f3d27a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-arkW / 2, -arkH / 2, arkW, arkH, 6);
    ctx.fill();
    ctx.stroke();
    // Loading ramp pointing south (+Y on map)
    ctx.fillStyle = '#8b5c34';
    ctx.fillRect(-arkW * 0.08, arkH / 2, arkW * 0.16, arkH * 0.9);
    ctx.font = '700 10px "Cinzel", Georgia, serif';
    ctx.fillStyle = '#fff2cf';
    ctx.textAlign = 'center';
    ctx.fillText('THE ARK', 0, 3);
    ctx.restore();

    return off;
  }

  function renderChecklist(prog) {
    if (badge) badge.textContent = `${prog.done} / ${prog.total} Accomplished`;
    if (label) label.textContent = `${prog.done} / ${prog.total} Accomplished`;
    if (fill) fill.style.width = `${Math.round((prog.done / prog.total) * 100)}%`;
    if (!checklist) return;
    checklist.innerHTML = prog.items.map((it) => {
      const cls = it.done ? 'done' : (it.active ? 'active' : 'locked');
      const icon = it.done ? '&#10003;' : String(it.stepNum);
      const stateTxt = it.done ? 'Done' : (it.active ? 'NEXT' : 'Locked');
      return `
      <li class="map-check-item ${cls}" data-id="${it.id}">
        <span class="map-check-icon">${icon}</span>
        <div style="flex:1;min-width:0;">
          <div class="map-check-title">${it.stepNum}. ${it.title}</div>
          <div class="map-check-ref">${it.ref}</div>
          ${it.done && it.verse ? `<span class="map-item-verse">${it.verse}</span>` : ''}
        </div>
        <span class="map-check-state">${stateTxt}</span>
      </li>`;
    }).join('');
  }

  function draw(elapsed) {
    if (!open || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, Math.floor(rect.width || 420));
    const h = Math.max(280, Math.floor(rect.height || 420));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      terrainCache = buildTerrainCache(w, h);
    }
    if (!terrainCache) terrainCache = buildTerrainCache(w, h);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(terrainCache, 0, 0);

    // Wild horses
    if (mounts) {
      ctx.fillStyle = '#e8d7b0';
      for (const m of mounts) {
        const [mx, my] = worldToMap(m.position.x, m.position.z, w, h);
        ctx.beginPath();
        ctx.arc(mx, my, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 8 sequential story points
    const prog = story.getProgress();
    for (const it of prog.items) {
      const [px, py] = worldToMap(it.x, it.z, w, h);
      if (it.done) {
        ctx.fillStyle = '#38a169';
        ctx.beginPath();
        ctx.arc(px, py, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f3d27a';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✓', px, py + 0.5);
      } else if (it.active) {
        const pulse = 13 + Math.sin(elapsed * 4.5) * 4;
        ctx.strokeStyle = 'rgba(255, 224, 128, 0.85)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(px, py, pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#f6c85f';
        ctx.beginPath();
        ctx.arc(px, py, 10.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff9e6';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#1c1104';
        ctx.font = '800 11px "Cinzel", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(it.stepNum), px, py + 0.5);
      } else {
        ctx.fillStyle = 'rgba(30, 38, 48, 0.72)';
        ctx.beginPath();
        ctx.arc(px, py, 8.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.font = '700 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(it.stepNum), px, py + 0.5);
      }
    }

    // Player live arrow
    if (player && player.root) {
      const [ux, uy] = worldToMap(player.root.position.x, player.root.position.z, w, h);
      ctx.save();
      ctx.translate(ux, uy);
      const yaw = player.getFacing ? player.getFacing() : 0;
      ctx.rotate(-yaw + Math.PI);
      ctx.fillStyle = '#4fd1ff';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(6, 7);
      ctx.lineTo(0, 3.5);
      ctx.lineTo(-6, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function openMap() {
    if (!modal || open) return;
    open = true;
    modal.classList.remove('hidden');
    renderChecklist(story.getProgress());
    if (onToggle) onToggle(true);
    draw(performance.now() * 0.001);
  }

  function closeMap() {
    if (!modal || !open) return;
    open = false;
    modal.classList.add('hidden');
    if (onToggle) onToggle(false);
  }

  if (btnClose) btnClose.addEventListener('click', closeMap);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeMap();
    });
  }

  return {
    open: openMap,
    close: closeMap,
    toggle: () => (open ? closeMap() : openMap()),
    isOpen: () => open,
    update: (elapsed) => draw(elapsed),
  };
}
