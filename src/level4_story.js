import * as THREE from 'three';
import { getTerrainHeight, getRiverCenterX } from './level4_world.js?v=38';

// ============================================================================
// THE BOOK — Level 4 Story & Unified Map (Genesis 10–11, 100% BSB)
// Strict Sequential Chronological Story Flow (1 -> 8) + Post-Epilogue Free-Roam
// ============================================================================

const VOICE_BASE = 'audio/level4/';

export const LEVEL4_POINTS = [
  {
    id: 'p1_nations',
    title: 'The Table of Nations — Descendants of Noah',
    shortLabel: 'Table of Nations',
    speaker: 'Narrator · Genesis 10:1, 32 (BSB)',
    ref: 'Genesis 10:1, 32',
    x: -20,
    z: 22,
    radius: 5.5,
    prompt: 'Press E — Hear the Table of Nations',
    hint: 'Visit the Euphrates Oasis Overlook to hear how Noah’s sons spread across the earth',
    file: 'p1_nations.mp3',
    verse: '“This is the account of Noah’s sons Shem, Ham, and Japheth, who also had sons after the flood. All these are the clans of Noah’s sons, according to their generations and nations. From these the nations of the earth spread out after the flood.”',
  },
  {
    id: 'p2_shinar',
    title: 'One Language on the Plain of Shinar',
    shortLabel: 'Plain of Shinar',
    speaker: 'Narrator · Genesis 11:1–2 (BSB)',
    ref: 'Genesis 11:1–2',
    x: -14,
    z: 15,
    radius: 5.5,
    prompt: 'Press E — Visit the Builders’ Nomad Camp',
    hint: 'Walk northeast to the Nomad Camp on the Plain of Shinar',
    file: 'p2_shinar.mp3',
    verse: '“Now the whole world had one language and a common form of speech. And as people journeyed eastward, they found a plain in the land of Shinar and settled there.”',
  },
  {
    id: 'p3_kilns',
    title: 'Brick Kilns & Bitumen Mortar',
    shortLabel: 'Brick Kilns',
    speaker: 'Narrator · Genesis 11:3 (BSB)',
    ref: 'Genesis 11:3',
    x: 18,
    z: 10,
    radius: 6.0,
    prompt: 'Press E — Inspect the Brick Kilns & Tar Pits',
    hint: 'Cross the plain east to the smoking brick kilns and glistening bitumen vats',
    file: 'p3_kilns.mp3',
    verse: '“And they said to one another, ‘Come, let us make bricks and bake them thoroughly.’ So they used brick instead of stone, and tar instead of mortar.”',
  },
  {
    id: 'p4_ambition',
    title: 'The Builders’ Ambition',
    shortLabel: 'Drafting Terrace',
    speaker: 'Narrator · Genesis 11:4 (BSB)',
    ref: 'Genesis 11:4',
    x: 14,
    z: -12,
    radius: 5.5,
    prompt: 'Press E — Examine the Builders’ Plans',
    hint: 'Head north to the Eastern Drafting Terrace beside the ziggurat',
    file: 'p4_ambition.mp3',
    verse: '“‘Come,’ they said, ‘let us build for ourselves a city with a tower that reaches to the heavens, that we may make a name for ourselves and not be scattered over the face of all the earth.’”',
  },
  {
    id: 'p5_tower',
    title: 'The Rising Tower — Reaching the Heavens',
    shortLabel: 'The Ziggurat',
    speaker: 'Master Builder · Genesis 10:10; 11:4 (BSB)',
    ref: 'Genesis 10:10; 11:4',
    x: 0,
    z: 11.5,
    radius: 6.0,
    prompt: 'Press E — Stand before the Great Staircase',
    hint: 'Approach the monumental South Staircase of the towering Brick Ziggurat',
    file: 'p5_tower.mp3',
    verse: '“His kingdom began in Babylon, Erech, Accad, and Calneh, in the land of Shinar. ‘Come,’ they said, ‘let us build for ourselves a city with a tower that reaches to the heavens.’”',
  },
  {
    id: 'p6_lord_comes_down',
    title: 'The LORD Comes Down to See',
    shortLabel: 'Western Watchpoint',
    speaker: 'Narrator · Genesis 11:5 (BSB)',
    ref: 'Genesis 11:5',
    x: -16,
    z: -10,
    radius: 5.5,
    prompt: 'Press E — Look up from the Western Watchpoint',
    hint: 'Travel northwest around the tower to the Western Watchpoint',
    file: 'p6_lord_comes_down.mp3',
    verse: '“Then the LORD came down to see the city and the tower that the sons of men were building.”',
  },
  {
    id: 'p7_nothing_impossible',
    title: 'Nothing Will Be Impossible',
    shortLabel: 'Northern Ridge',
    speaker: 'The LORD · Genesis 11:6 (BSB)',
    ref: 'Genesis 11:6',
    x: 0,
    z: -23,
    radius: 5.8,
    prompt: 'Press E — Hear the Voice of the LORD',
    hint: 'Climb the Northern Sanctuary Ridge behind the Tower of Babel',
    file: 'p7_nothing_impossible.mp3',
    verse: '“And the LORD said, ‘If they have begun to do this as one people speaking the same language, then nothing they devise will be beyond them.’”',
  },
  {
    id: 'p8_tongues',
    title: 'The Confusion of Tongues',
    shortLabel: 'Babel Courtyard',
    speaker: 'The LORD · Genesis 11:7–9 (BSB)',
    ref: 'Genesis 11:7–9',
    x: 0,
    z: 4.5,
    radius: 6.2,
    prompt: 'Press E — Witness the Confusion of Tongues (Epilogue)',
    hint: 'Return to the Great Courtyard before the Tower to witness the Scattering of the Nations',
    file: 'p8_tongues.mp3',
    verse: '“‘Come, let Us go down and confuse their language, so that they will not understand one another’s speech.’ So the LORD scattered them from there over the face of all the earth, and they stopped building the city. That is why it is called Babel, for there the LORD confused the language of the whole world, and from that place the LORD scattered them over the face of all the earth.”',
  },
];

function createStepNumberSprite(stepNum) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.beginPath();
  ctx.arc(64, 64, 52, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20, 14, 8, 0.88)';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#f5d47a';
  ctx.stroke();
  ctx.font = '700 66px "Cinzel", Georgia, serif';
  ctx.fillStyle = '#fff3cf';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(stepNum), 64, 68);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(1.25, 1.25, 1);
  return sp;
}

export function buildLevel4Story(scene, audio, onModalChange) {
  const discovered = new Set();
  const journalEntries = [];
  let completedSteps = 0;
  let modalOpen = false;
  let beaconsEnabled = false;
  let epilogueLauncher = null;
  let epilogueLaunched = false;
  let epiloguePending = false;
  let rideBridge = null;
  let fruitBridge = null;
  let minigameBridge = null;
  const heardSteps = new Set();
  let nearestPoint = null;
  let lockedNearbyPoint = null;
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

  const questTitle = document.getElementById('quest-title');
  const questSubtitle = document.getElementById('quest-subtitle');
  const compassLabel = document.getElementById('compass-label');
  const compassDist = document.getElementById('compass-dist');
  const compassArrow = document.getElementById('compass-arrow');
  const interactPrompt = document.getElementById('interact-prompt');
  const interactText = document.getElementById('interact-text');
  const captionBox = document.getElementById('voice-caption');
  const captionSpeaker = document.getElementById('voice-speaker');
  const captionText = document.getElementById('voice-text');
  const mapCountEl = document.getElementById('map-count');
  const journalCountEl = document.getElementById('journal-count');
  const journalList = document.getElementById('journal-list');
  const journalModal = document.getElementById('journal-modal');
  const journalPill = document.getElementById('journal-pill');
  const completeModal = document.getElementById('complete-modal');
  const completeSummary = document.getElementById('complete-summary');

  function setModalOpen(v) {
    modalOpen = !!v;
    if (onModalChange) onModalChange(modalOpen);
  }

  function getStepIndex(id) {
    return LEVEL4_POINTS.findIndex((p) => p.id === id);
  }

  function getActiveStep() {
    if (completedSteps >= LEVEL4_POINTS.length) return null;
    return LEVEL4_POINTS[completedSteps];
  }

  // ---- 3D Numbered Story Beacons ----
  const beaconGroup = new THREE.Group();
  beaconGroup.visible = false;
  scene.add(beaconGroup);

  const beacons = LEVEL4_POINTS.map((pt, idx) => {
    const g = new THREE.Group();
    const gy = getTerrainHeight(pt.x, pt.z);
    g.position.set(pt.x, gy, pt.z);

    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xffd770,
      emissive: 0xffae34,
      emissiveIntensity: 1.5,
      roughness: 0.2,
      metalness: 0.35,
    });
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), crystalMat);
    crystal.position.y = 2.15;
    g.add(crystal);

    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffe08a,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.72, 16, 12, 1, true), beamMat);
    beam.position.y = 8;
    g.add(beam);

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffe08a,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.08, 24), ringMat);
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.y = 0.08;
    g.add(ring);

    const badge = createStepNumberSprite(idx + 1);
    badge.position.y = 3.5;
    g.add(badge);

    beaconGroup.add(g);
    return { pt, group: g, crystal, crystalMat, beam, beamMat, ring, ringMat, badge };
  });

  function showCaption(speaker, text) {
    if (!captionBox) return;
    if (captionSpeaker) captionSpeaker.textContent = speaker;
    if (captionText) captionText.textContent = text;
    captionBox.classList.remove('hidden');
  }
  function hideCaption() {
    if (captionBox) captionBox.classList.add('hidden');
  }
  function flashJournalPill(text) {
    if (!journalPill) return;
    journalPill.textContent = text;
    journalPill.classList.remove('hidden');
    if (pillTimer) clearTimeout(pillTimer);
    pillTimer = setTimeout(() => {
      journalPill.classList.add('hidden');
      pillTimer = null;
    }, 3400);
  }

  function renderJournal() {
    const total = LEVEL4_POINTS.length;
    if (mapCountEl) mapCountEl.textContent = `${completedSteps}/${total}`;
    if (journalCountEl) journalCountEl.textContent = `${completedSteps}/${total}`;
    if (!journalList) return;
    if (journalEntries.length === 0) {
      journalList.innerHTML = '<li class="journal-empty">Follow Step 1 on the Plain of Shinar to record your first BSB Scripture passage.</li>';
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
    const total = LEVEL4_POINTS.length;
    const active = getActiveStep();
    if (active) {
      if (questTitle) questTitle.textContent = `Step ${completedSteps + 1} of ${total} · ${active.title}`;
      if (questSubtitle) questSubtitle.textContent = active.hint;
    } else {
      if (questTitle) questTitle.textContent = 'Chapter IV Complete · Free Roam';
      if (questSubtitle) questSubtitle.textContent = 'All 8 accomplishments open — explore the Plain of Shinar & Babel freely';
    }
  }
  updateQuestHud();

  function markAllComplete() {
    for (const pt of LEVEL4_POINTS) {
      if (!discovered.has(pt.id)) {
        discovered.add(pt.id);
        journalEntries.push(pt);
      }
    }
    completedSteps = LEVEL4_POINTS.length;
    renderJournal();
    updateQuestHud();
  }

  function completeCurrentStep(pt) {
    if (!discovered.has(pt.id)) {
      discovered.add(pt.id);
      journalEntries.push(pt);
    }
    completedSteps = Math.min(LEVEL4_POINTS.length, completedSteps + 1);
    renderJournal();
    updateQuestHud();
    if (audio && audio.playDiscoveryChime) audio.playDiscoveryChime();
    flashJournalPill(`✦ Step ${completedSteps}/${LEVEL4_POINTS.length} · ${pt.ref}`);
    if (completedSteps === LEVEL4_POINTS.length && !epilogueLaunched && epilogueLauncher) {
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
      completeSummary.textContent = `Scripture Journal: ${completedSteps} / ${LEVEL4_POINTS.length} passages recorded (BSB)`;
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
        b.crystalMat.color.setHex(0xffd770);
        b.crystalMat.emissive.setHex(0xffae34);
        b.crystalMat.emissiveIntensity = 1.65 + Math.sin(elapsed * 3.5) * 0.35;
        b.beamMat.opacity = 0.24 + Math.sin(elapsed * 2.4) * 0.08;
        b.ringMat.opacity = 0.82;
        b.crystal.rotation.y = elapsed * 1.8;
        b.crystal.position.y = 2.15 + Math.sin(elapsed * 2.6) * 0.24;
        b.badge.position.y = 3.5 + Math.sin(elapsed * 2.6) * 0.24;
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

    // Check proximity to active/completed steps vs locked future steps
    nearestPoint = null;
    let bestD = Infinity;
    for (let i = 0; i <= Math.min(completedSteps, LEVEL4_POINTS.length - 1); i++) {
      const pt = LEVEL4_POINTS[i];
      const d = Math.hypot(playerPos.x - pt.x, playerPos.z - pt.z);
      if (d < pt.radius && d < bestD) {
        bestD = d;
        nearestPoint = pt;
      }
    }

    lockedNearbyPoint = null;
    if (!nearestPoint && activeStep) {
      let bestLD = Infinity;
      for (let i = completedSteps + 1; i < LEVEL4_POINTS.length; i++) {
        const pt = LEVEL4_POINTS[i];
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
      if (compassLabel) compassLabel.textContent = 'Plain of Shinar';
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
    points: LEVEL4_POINTS,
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
      total: LEVEL4_POINTS.length,
      items: LEVEL4_POINTS.map((p, i) => ({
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
      if (rideBridge && rideBridge.getRidePrompt && rideBridge.getRidePrompt()) return rideBridge.getRidePrompt();
      return null;
    },
    getMobileActionLabel() {
      if (nearestPoint) return 'Listen';
      if (rideBridge && rideBridge.getNearbyMount && rideBridge.getNearbyMount() && !(rideBridge.isMounted && rideBridge.isMounted())) return 'Ride';
      return 'Interact';
    },
    triggerById(id) {
      const pt = LEVEL4_POINTS.find((p) => p.id === id);
      if (pt) return triggerPoint(pt);
      return false;
    },
  };
}

// ============================================================================
// Level 4 Interactive Top-Down Map (8/8 Sequential Plain of Shinar & Babel Map)
// ============================================================================
export function createLevel4Map({ story, player, mounts, onToggle , minigames }) {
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
        const dRiver = Math.abs(wx - getRiverCenterX(wz));
        if (dRiver < 5.5) {
          ctx.fillStyle = '#2d84a6'; // Euphrates River
        } else if (dRiver < 13.5) {
          ctx.fillStyle = '#5f8a48'; // Lush date-palm banks
        } else if (Math.hypot(wx, wz) > 54) {
          ctx.fillStyle = '#8e5e3b'; // Sandstone mesas
        } else {
          ctx.fillStyle = '#cfa972'; // Sunlit Plain of Shinar
        }
        ctx.fillRect(px, py, step, step);
      }
    }

    // Label Euphrates River
    const [rx, ry] = worldToMap(-36, -6, w, h);
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(-Math.PI * 0.48);
    ctx.font = '700 10px "Cinzel", Georgia, serif';
    ctx.fillStyle = '#e8f7ff';
    ctx.textAlign = 'center';
    ctx.fillText('EUPHRATES RIVER', 0, 0);
    ctx.restore();

    // Draw stepped Tower of Babel ziggurat square at (0, -4)
    const [tx, ty] = worldToMap(0, -4, w, h);
    const basePx = (23 / span) * w;
    ctx.save();
    ctx.translate(tx, ty);
    const shades = ['#9e5832', '#b86e3e', '#cfa066', '#e0b87a'];
    for (let i = 0; i < shades.length; i++) {
      const s = basePx * (1 - i * 0.22);
      ctx.fillStyle = shades[i];
      ctx.strokeStyle = '#f5d47a';
      ctx.lineWidth = i === 0 ? 1.5 : 0.8;
      ctx.fillRect(-s / 2, -s / 2, s, s);
      ctx.strokeRect(-s / 2, -s / 2, s, s);
    }
    ctx.font = '700 10px "Cinzel", Georgia, serif';
    ctx.fillStyle = '#fff5d8';
    ctx.textAlign = 'center';
    ctx.fillText('BABEL', 0, 4);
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

    // Mounts (horses & donkeys)
    if (mounts) {
      ctx.fillStyle = '#fff5dc';
      for (const m of mounts) {
        const [mx, my] = worldToMap(m.position.x, m.position.z, w, h);
        ctx.beginPath();
        ctx.arc(mx, my, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Story pins (numbered 1..8)
    const prog = story.getProgress();
    for (const it of prog.items) {
      const [px, py] = worldToMap(it.x, it.z, w, h);
      if (it.active) {
        const pulse = 11 + Math.sin(elapsed * 4.2) * 3.5;
        ctx.beginPath();
        ctx.arc(px, py, pulse, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 220, 112, 0.85)';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(px, py, it.active ? 9.5 : 8, 0, Math.PI * 2);
      ctx.fillStyle = it.done ? '#2e8b57' : (it.active ? '#e6a82e' : 'rgba(55, 45, 36, 0.78)');
      ctx.fill();
      ctx.strokeStyle = it.done ? '#b8f7cb' : (it.active ? '#fff3c4' : 'rgba(215, 195, 165, 0.5)');
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.font = '700 10px "Inter", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(it.done ? '✓' : String(it.stepNum), px, py + 0.5);
    }

    // Player marker
    if (player && player.root) {
      const [plx, ply] = worldToMap(player.root.position.x, player.root.position.z, w, h);
      ctx.beginPath();
      ctx.arc(plx, ply, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function openMap() {
    if (!modal) return;
    open = true;
    modal.classList.remove('hidden');
    renderChecklist(story.getProgress());
    if (onToggle) onToggle(true);
    draw(performance.now() / 1000);
  }
  function closeMap() {
    if (!modal) return;
    open = false;
    modal.classList.add('hidden');
    if (onToggle) onToggle(false);
  }

  if (btnClose) btnClose.addEventListener('click', () => closeMap());

  return {
    open: openMap,
    close: closeMap,
    toggle: () => (open ? closeMap() : openMap()),
    isOpen: () => open,
    update: (elapsed) => draw(elapsed),
  };
}
