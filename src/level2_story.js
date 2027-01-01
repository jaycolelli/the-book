import * as THREE from 'three';
import { getTerrainHeight, getStreamCenterX, WORLD_RADIUS } from './level2_world.js?v=38';

// ============================================================================
// THE BOOK — Level 2 Story, Strict Sequential BSB Encounters (1 -> 8) & Map
// 100% Word-for-Word Berean Standard Bible (BSB) — Genesis 3:24, 4, & 5
// ============================================================================

const VOICE_BASE = 'audio/level2/';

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

export const LEVEL2_POINTS = [
  {
    id: 'p1_gate',
    title: 'The Guarded Gate of Eden',
    shortLabel: 'Guarded Gate',
    hint: 'Approach the flaming gate on the western ridge',
    tag: 'EAST OF EDEN · GENESIS 3:24',
    speaker: 'NARRATOR · GENESIS 3:24',
    ref: 'Genesis 3:24 (BSB)',
    x: -49,
    z: 0,
    radius: 7.5,
    prompt: 'Behold the Guarded Gate of Eden',
    file: 'p1_gate.mp3',
    verse: '“So He drove out the man and stationed cherubim on the east side of the Garden of Eden, along with a whirling sword of flame to guard the way to the tree of life.”',
  },
  {
    id: 'p2_homestead',
    title: "Adam & Eve's Homestead",
    shortLabel: 'Homestead',
    hint: "Walk east to Adam & Eve's stone-and-timber homestead",
    tag: 'OUTSIDE EDEN · GENESIS 4:1–2',
    speaker: 'NARRATOR & EVE · GENESIS 4:1–2',
    ref: 'Genesis 4:1–2 (BSB)',
    x: -23,
    z: -8,
    radius: 6.8,
    prompt: 'Speak with Adam & Eve',
    file: 'p2_homestead.mp3',
    verse: '“And Adam had relations with his wife Eve, and she conceived and gave birth to Cain. ‘With the help of the LORD I have brought forth a man,’ she said. Later she gave birth to Cain’s brother Abel. Now Abel was a keeper of sheep, while Cain was a tiller of the soil.”',
  },
  {
    id: 'p3_cain_fields',
    title: "Cain's Tilled Fields",
    shortLabel: "Cain's Fields",
    hint: "Visit Cain's golden wheat fields to the north",
    tag: 'HARVEST · GENESIS 4:2–3',
    speaker: 'NARRATOR · GENESIS 4:2–3',
    ref: 'Genesis 4:2–3 (BSB)',
    x: -9,
    z: -28,
    radius: 6.8,
    prompt: "Visit Cain's Wheat Fields",
    file: 'p3_cain_fields.mp3',
    verse: '“Now Abel was a keeper of sheep, while Cain was a tiller of the soil. So in the course of time, Cain brought some of the fruit of the soil as an offering to the LORD,”',
  },
  {
    id: 'p4_abel_flock',
    title: "Abel's Flock & Pasture",
    shortLabel: "Abel's Flock",
    hint: "Walk south to Abel's green shepherd pasture",
    tag: 'SHEPHERD MEADOW · GENESIS 4:4',
    speaker: 'NARRATOR · GENESIS 4:4',
    ref: 'Genesis 4:4 (BSB)',
    x: -14,
    z: 25,
    radius: 7.0,
    prompt: "Visit Abel & His Flock",
    file: 'p4_abel_flock.mp3',
    verse: '“while Abel brought the best portions of the firstborn of his flock. And the LORD looked with favor on Abel and his offering,”',
  },
  {
    id: 'p5_altars_warning',
    title: "The Twin Altars — God's Warning",
    shortLabel: 'Twin Altars',
    hint: 'Stand before the Twin Stone Altars in the central valley',
    tag: 'THE OFFERINGS · GENESIS 4:5–7',
    speaker: 'THE VOICE OF THE LORD · GENESIS 4:5–7',
    ref: 'Genesis 4:5–7 (BSB)',
    x: 6,
    z: 0,
    radius: 7.2,
    prompt: 'Approach the Twin Altars',
    file: 'p5_altars_warning.mp3',
    verse: '“But He had no regard for Cain and his offering. So Cain became very angry, and his countenance fell. ‘Why are you angry,’ said the LORD to Cain, ‘and why has your countenance fallen? If you do what is right, will you not be accepted? But if you refuse to do what is right, sin is crouching at your door; it desires you, but you must master it.’”',
  },
  {
    id: 'p6_field_mercy',
    title: "The Field of Sorrow & God's Mercy",
    shortLabel: 'Field of Sorrow',
    hint: 'Follow the trail northeast to the solitary field',
    tag: 'MERCY & JUSTICE · GENESIS 4:8–15',
    speaker: 'THE LORD & CAIN · GENESIS 4:8–15',
    ref: 'Genesis 4:8–15 (BSB)',
    x: 26,
    z: -18,
    radius: 7.2,
    prompt: 'Witness the Field of Sorrow',
    file: 'p6_field_mercy.mp3',
    verse: '“And the LORD said to Cain, ‘Where is your brother Abel?’ ‘I do not know!’ he answered. ‘Am I my brother’s keeper?’ ‘What have you done?’ replied the LORD. ‘The voice of your brother’s blood cries out to Me from the ground... Not so! If anyone slays Cain, then Cain will be avenged sevenfold.’ And the LORD placed a mark on Cain, so that no one who found him would kill him.”',
  },
  {
    id: 'p7_seth',
    title: 'The Birth of Seth',
    shortLabel: 'Birth of Seth',
    hint: "Walk west across the valley to Seth's warm hearth",
    tag: 'RENEWED HOPE · GENESIS 4:25–26',
    speaker: 'EVE & NARRATOR · GENESIS 4:25–26',
    ref: 'Genesis 4:25–26 (BSB)',
    x: -24,
    z: 10,
    radius: 6.5,
    prompt: "Hear Eve's Hope — Birth of Seth",
    file: 'p7_seth.mp3',
    verse: '“And Adam again had relations with his wife, and she gave birth to a son and named him Seth, saying, ‘God has granted me another seed in place of Abel, since Cain killed him.’ And to Seth also a son was born, and he called him Enosh. At that time men began to call upon the name of the LORD.”',
  },
  {
    id: 'p8_enoch',
    title: "Enoch's Overlook",
    shortLabel: "Enoch's Overlook",
    hint: "Ascend the eastern bluff to Enoch's Overlook",
    tag: 'WALKING WITH GOD · GENESIS 5:22–24',
    speaker: 'NARRATOR · GENESIS 5:22–24',
    ref: 'Genesis 5:22–24 (BSB)',
    x: 48,
    z: 8,
    radius: 7.5,
    prompt: "Stand at Enoch's Overlook",
    file: 'p8_enoch.mp3',
    verse: '“And after he had become the father of Methuselah, Enoch walked with God 300 years and had other sons and daughters. So Enoch lived a total of 365 years. Enoch walked with God, and then he was no more, because God had taken him away.”',
  },
];

export function buildLevel2Story(scene, audio, onModalChange) {
  const discovered = new Set();
  const journalEntries = [];
  const stepIndexById = new Map(LEVEL2_POINTS.map((p, i) => [p.id, i]));
  const getStepIndex = (id) => (stepIndexById.has(id) ? stepIndexById.get(id) : -1);

  let completedSteps = 0; // strict 0..8 chronological progress
  let modalOpen = false;
  let epilogueLaunched = false;
  let epilogueLauncher = null;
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
  let epiloguePending = false;
  let beaconsEnabled = true;

  function getActiveStep() {
    return completedSteps < LEVEL2_POINTS.length ? LEVEL2_POINTS[completedSteps] : null;
  }

  // DOM refs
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

  // Beacons, floating golden diamonds & numbered badges for all 8 story points
  const beaconGroup = new THREE.Group();
  const crystalGeo = new THREE.OctahedronGeometry(0.45, 0);
  const beacons = [];
  for (let i = 0; i < LEVEL2_POINTS.length; i++) {
    const pt = LEVEL2_POINTS[i];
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

  function flashJournalPill(msg = '✦ Journal Updated') {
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
    if (journalCount) journalCount.textContent = `${completedSteps}/${LEVEL2_POINTS.length}`;
    if (!journalList) return;
    if (journalEntries.length === 0) {
      journalList.innerHTML = '<p class="journal-empty">Follow the numbered golden beacons in chronological order to record Genesis 4–5 in your Scripture Journal.</p>';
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
    const total = LEVEL2_POINTS.length;
    const active = getActiveStep();
    if (active) {
      if (questTitle) questTitle.textContent = `Step ${completedSteps + 1} of ${total} · ${active.title}`;
      if (questSubtitle) questSubtitle.textContent = active.hint;
    } else {
      if (questTitle) questTitle.textContent = 'Chapter II Complete · Free Roam';
      if (questSubtitle) questSubtitle.textContent = 'All 8 accomplishments open — explore East of Eden freely';
    }
  }
  updateQuestHud();

  function markAllComplete() {
    for (const pt of LEVEL2_POINTS) {
      if (!discovered.has(pt.id)) {
        discovered.add(pt.id);
        journalEntries.push(pt);
      }
    }
    completedSteps = LEVEL2_POINTS.length;
    renderJournal();
    updateQuestHud();
  }

  function completeCurrentStep(pt) {
    if (!discovered.has(pt.id)) {
      discovered.add(pt.id);
      journalEntries.push(pt);
    }
    completedSteps = Math.min(LEVEL2_POINTS.length, completedSteps + 1);
    renderJournal();
    updateQuestHud();
    if (audio && audio.playDiscoveryChime) audio.playDiscoveryChime();
    flashJournalPill(`✦ Step ${completedSteps}/${LEVEL2_POINTS.length} · ${pt.ref}`);
    if (completedSteps === LEVEL2_POINTS.length && !epilogueLaunched && epilogueLauncher) {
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
      completeSummary.textContent = `Scripture Journal: ${completedSteps} / ${LEVEL2_POINTS.length} passages recorded (BSB)`;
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
    // Priority: Active/Completed Story > Fruit/Harvest > Ride/Dismount
    if (nearestPoint) {
      return triggerPoint(nearestPoint);
    }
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

    // Animate 3D beacons: active = bright pulsing gold + number badge; done = soft dim; future = hidden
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

    // Proximity checks with strict sequential priority
    nearestPoint = null;
    lockedNearbyPoint = null;

    // 1. Current active step
    if (activeStep) {
      const d = Math.hypot(playerPos.x - activeStep.x, playerPos.z - activeStep.z);
      if (d < activeStep.radius) nearestPoint = activeStep;
    }

    // 2. Already-completed steps (revisit anytime to re-listen!)
    if (!nearestPoint) {
      let bestD = Infinity;
      for (let i = 0; i < completedSteps; i++) {
        const pt = LEVEL2_POINTS[i];
        const d = Math.hypot(playerPos.x - pt.x, playerPos.z - pt.z);
        if (d < pt.radius && d < bestD) { bestD = d; nearestPoint = pt; }
      }
    }

    // 3. Nearby future locked step (show dimmed hint, NEVER unlock)
    if (!nearestPoint && activeStep) {
      let bestLD = Infinity;
      for (let i = completedSteps + 1; i < LEVEL2_POINTS.length; i++) {
        const pt = LEVEL2_POINTS[i];
        const d = Math.hypot(playerPos.x - pt.x, playerPos.z - pt.z);
        if (d < pt.radius && d < bestLD) { bestLD = d; lockedNearbyPoint = pt; }
      }
    }

    // Compass update: points directly to the current active step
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
      if (compassLabel) compassLabel.textContent = 'East of Eden';
      if (compassDist) compassDist.textContent = 'Free Roam';
    }

    // Interaction prompt (Active/Completed Story > Locked Step Hint > Harvest > Ride)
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
    points: LEVEL2_POINTS,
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
      total: LEVEL2_POINTS.length,
      items: LEVEL2_POINTS.map((p, i) => ({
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
      const pt = LEVEL2_POINTS.find((p) => p.id === id);
      if (pt) return triggerPoint(pt);
      return false;
    },
  };
}

// ============================================================================
// Level 2 Interactive Top-Down Map (8/8 Sequential East of Eden Points + Live Arrow)
// ============================================================================
export function createLevel2Map({ story, player, mounts, onToggle , minigames }) {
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
        const distStream = Math.abs(wx - getStreamCenterX(wz));
        if (distStream < 3.4) {
          ctx.fillStyle = '#3c7a8d';
        } else if (wx < -42) {
          ctx.fillStyle = '#c49d5e'; // Western Gate ridge
        } else if (wx > 38) {
          ctx.fillStyle = '#a8925c'; // Eastern Enoch bluff
        } else if (Math.hypot(wx + 16, wz - 28) < 20) {
          ctx.fillStyle = '#5e7942'; // Abel's meadow
        } else if (Math.hypot(wx + 14, wz + 34) < 15) {
          ctx.fillStyle = '#b99645'; // Cain's golden wheat
        } else {
          const shade = Math.max(0, Math.min(25, Math.round(y * 3)));
          ctx.fillStyle = `rgb(${126 + shade}, ${108 + shade}, ${68 + Math.round(shade * 0.5)})`;
        }
        ctx.fillRect(px, py, step, step);
      }
    }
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

    // Draw wild horses
    if (mounts) {
      ctx.fillStyle = '#e8d7b0';
      for (const m of mounts) {
        const [mx, my] = worldToMap(m.position.x, m.position.z, w, h);
        ctx.beginPath();
        ctx.arc(mx, my, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw 8 sequential story points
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
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✓', px, py + 0.5);
      } else if (it.active) {
        const pulse = 13 + Math.sin(elapsed * 4.5) * 3.5;
        ctx.strokeStyle = 'rgba(255, 224, 130, 0.88)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(px, py, pulse, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#f6c85f';
        ctx.shadowColor = 'rgba(255, 200, 80, 0.9)';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(px, py, 10.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#fff8e0';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#1c1104';
        ctx.font = '800 11px "Cinzel", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(it.stepNum), px, py + 0.8);
      } else {
        ctx.fillStyle = 'rgba(24, 17, 10, 0.68)';
        ctx.beginPath();
        ctx.arc(px, py, 8.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(205, 180, 130, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = 'rgba(225, 208, 172, 0.78)';
        ctx.font = '700 10px "Cinzel", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(it.stepNum), px, py + 0.8);
      }
      ctx.fillStyle = 'rgba(15, 12, 8, 0.85)';
      ctx.font = '600 10.5px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(it.shortLabel, px + 1, py + 19);
      ctx.fillStyle = it.locked ? 'rgba(235, 222, 194, 0.72)' : '#fff7e0';
      ctx.fillText(it.shortLabel, px, py + 18);
    }

    // Draw player live arrow
    const p = player.root.position;
    const [ux, uy] = worldToMap(p.x, p.z, w, h);
    const yaw = player.getCamYaw ? player.getCamYaw() : 0;
    ctx.save();
    ctx.translate(ux, uy);
    ctx.rotate(-yaw);
    ctx.fillStyle = '#4fd1ff';
    ctx.strokeStyle = '#092230';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(7, 8);
    ctx.lineTo(0, 4);
    ctx.lineTo(-7, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function setOpen(next) {
    open = next;
    if (modal) modal.classList.toggle('hidden', !open);
    if (open) renderChecklist(story.getProgress());
    if (onToggle) onToggle(open);
  }

  if (btnClose) btnClose.addEventListener('click', () => setOpen(false));
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) setOpen(false);
    });
  }

  return {
    open: () => setOpen(true),
    close: () => setOpen(false),
    toggle: () => setOpen(!open),
    isOpen: () => open,
    update: (elapsed) => draw(elapsed),
  };
}
