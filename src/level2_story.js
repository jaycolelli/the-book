import * as THREE from 'three';
import { getTerrainHeight, getStreamCenterX, WORLD_RADIUS } from './level2_world.js?v=18';

// ============================================================================
// THE BOOK — Level 2 Story, Voiced BSB Encounters, Journal (0/8) & Level 2 Map
// 100% Word-for-Word Berean Standard Bible (BSB) — Genesis 3:24, 4, & 5
// ============================================================================

const VOICE_BASE = 'audio/level2/';

export const LEVEL2_POINTS = [
  {
    id: 'p1_gate',
    title: 'The Guarded Gate of Eden',
    shortLabel: 'Guarded Gate',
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
  let modalOpen = false;
  let epilogueLaunched = false;
  let epilogueLauncher = null;
  let rideBridge = null;
  let fruitBridge = null;
  let nearestPoint = null;
  let captionTimer = null;
  let pillTimer = null;
  let epiloguePending = false;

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

  // Beacons & ground rings for all 8 story points
  const beaconGroup = new THREE.Group();
  const beacons = [];
  for (const pt of LEVEL2_POINTS) {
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
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.72, 16, 12, 1, true), beamMat);
    beam.position.y = 8;
    g.add(beam);

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffe296,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.75, 24), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.14;
    g.add(ring);

    beaconGroup.add(g);
    beacons.push({ id: pt.id, group: g, beamMat, ringMat, ring });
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
    if (journalCount) journalCount.textContent = `${discovered.size}/${LEVEL2_POINTS.length}`;
    if (!journalList) return;
    if (journalEntries.length === 0) {
      journalList.innerHTML = '<p class="journal-empty">Explore East of Eden and interact with the golden beacons to record Scripture in your Journal.</p>';
      return;
    }
    journalList.innerHTML = journalEntries.map((e) => `
      <div class="journal-entry">
        <div class="journal-entry-tag">${e.tag}</div>
        <h3 class="journal-entry-title">${e.title}</h3>
        <blockquote class="journal-entry-verse">${e.verse}</blockquote>
        <div class="journal-entry-ref">${e.ref}</div>
      </div>
    `).join('');
  }
  renderJournal();

  function updateQuestHud() {
    const done = discovered.size;
    const total = LEVEL2_POINTS.length;
    if (done === total) {
      if (questTitle) questTitle.textContent = 'Chapter II Complete';
      if (questSubtitle) questSubtitle.textContent = `All ${total} / ${total} East of Eden passages discovered`;
    } else if (done >= 7 && !discovered.has('p8_enoch')) {
      if (questTitle) questTitle.textContent = "Ascend to Enoch's Overlook";
      if (questSubtitle) questSubtitle.textContent = `Final passage on the East Ridge (${done} / ${total})`;
    } else {
      if (questTitle) questTitle.textContent = 'Walk East of Eden';
      if (questSubtitle) questSubtitle.textContent = `Discover the ${total} Genesis 4–5 passages (${done} / ${total})`;
    }
  }
  updateQuestHud();

  function triggerPoint(pt) {
    const isNew = !discovered.has(pt.id);
    if (isNew) {
      discovered.add(pt.id);
      journalEntries.push(pt);
      renderJournal();
      updateQuestHud();
      if (audio && audio.playDiscoveryChime) audio.playDiscoveryChime();
      flashJournalPill(`✦ Journal Updated (${discovered.size}/${LEVEL2_POINTS.length})`);
    }

    // Dim this beacon once discovered
    const b = beacons.find((x) => x.id === pt.id);
    if (b) {
      b.beamMat.opacity = 0.08;
      b.ringMat.opacity = 0.22;
    }

    // Play BSB voiced MP3 + show non-blocking subtitle
    showCaption(pt.speaker, pt.verse);
    if (captionTimer) { clearTimeout(captionTimer); captionTimer = null; }

    const shouldLaunchEpilogue = discovered.size === LEVEL2_POINTS.length && !epilogueLaunched;
    if (shouldLaunchEpilogue) epiloguePending = true;

    const onVoiceEnd = () => {
      hideCaption();
      if (epiloguePending && !epilogueLaunched && epilogueLauncher) {
        epiloguePending = false;
        epilogueLaunched = true;
        epilogueLauncher();
      }
    };

    if (audio && audio.playVoice) {
      audio.playVoice(`${VOICE_BASE}${pt.file}?v=18`, onVoiceEnd, pt.id);
    } else {
      captionTimer = setTimeout(onVoiceEnd, 9000);
    }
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
      completeSummary.textContent = `Scripture Journal: ${discovered.size} / ${LEVEL2_POINTS.length} passages recorded (BSB)`;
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
    // Priority: Story > Fruit/Harvest > Ride/Dismount
    if (nearestPoint) {
      triggerPoint(nearestPoint);
      return true;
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
    // Animate beacons
    for (let i = 0; i < beacons.length; i++) {
      const b = beacons[i];
      const done = discovered.has(b.id);
      b.ring.scale.setScalar(1 + Math.sin(elapsed * 2.4 + i) * 0.08);
      if (!done) b.beamMat.opacity = 0.24 + Math.sin(elapsed * 2.0 + i) * 0.06;
    }

    // Find nearest story point within range & nearest undiscovered point for compass
    let near = null;
    let nearD = Infinity;
    let compTarget = null;
    let compD = Infinity;

    for (const pt of LEVEL2_POINTS) {
      const d = Math.hypot(playerPos.x - pt.x, playerPos.z - pt.z);
      if (d < pt.radius && d < nearD) {
        near = pt;
        nearD = d;
      }
      if (!discovered.has(pt.id) && d < compD) {
        compD = d;
        compTarget = pt;
      }
    }
    nearestPoint = near;

    // Compass update
    if (compTarget) {
      if (compassLabel) compassLabel.textContent = compTarget.shortLabel;
      if (compassDist) compassDist.textContent = `${Math.round(compD)}m`;
      if (compassArrow) {
        const ang = Math.atan2(compTarget.x - playerPos.x, compTarget.z - playerPos.z);
        const rel = ang - cameraYaw;
        compassArrow.style.transform = `rotate(${(-rel * 180 / Math.PI).toFixed(1)}deg)`;
      }
    } else {
      if (compassLabel) compassLabel.textContent = 'All 8 Passages Complete';
      if (compassDist) compassDist.textContent = '✓';
    }

    // Interaction prompt (Story > Harvest > Ride)
    if (interactPrompt && interactText) {
      if (modalOpen) {
        interactPrompt.classList.add('hidden');
      } else if (nearestPoint) {
        interactText.textContent = nearestPoint.prompt;
        interactPrompt.classList.remove('hidden');
      } else if (fruitBridge && fruitBridge.getNearbyFruit && fruitBridge.getNearbyFruit()) {
        interactText.textContent = fruitBridge.getFruitPrompt();
        interactPrompt.classList.remove('hidden');
      } else if (rideBridge && rideBridge.getRidePrompt && rideBridge.getRidePrompt()) {
        interactText.textContent = rideBridge.getRidePrompt();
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
      epilogueLaunched = true;
      showCompleteModal();
    },
    isModalOpen: () => modalOpen,
    setModalOpen,
    setBeaconsVisible: (v) => { beaconGroup.visible = v; },
    setEpilogueLauncher: (fn) => { epilogueLauncher = fn; },
    setRideBridge: (b) => { rideBridge = b; },
    setFruitBridge: (b) => { fruitBridge = b; },
    getProgress: () => ({
      done: discovered.size,
      total: LEVEL2_POINTS.length,
      items: LEVEL2_POINTS.map((p) => ({
        id: p.id,
        title: p.title,
        shortLabel: p.shortLabel,
        ref: p.ref,
        verse: discovered.has(p.id) ? p.verse : '',
        x: p.x,
        z: p.z,
        done: discovered.has(p.id),
      })),
    }),
    // For automated verification & mobile prompt label
    getActivePrompt() {
      if (modalOpen) return null;
      if (nearestPoint) return nearestPoint.prompt;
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
      if (pt) triggerPoint(pt);
    },
  };
}

// ============================================================================
// Level 2 Interactive Top-Down Map (8/8 East of Eden Points + Live Arrow + Horses)
// ============================================================================
export function createLevel2Map({ story, player, mounts, onToggle }) {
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
    const span = 148;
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
    const span = 148;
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
    checklist.innerHTML = prog.items.map((it) => `
      <li class="map-check-item ${it.done ? 'done' : 'todo'}">
        <span class="map-check-icon">${it.done ? '&#10003;' : '&#9675;'}</span>
        <div>
          <div class="map-check-title">${it.title}</div>
          <div class="map-check-ref">${it.ref}</div>
          ${it.done && it.verse ? `<span class="map-item-verse">${it.verse}</span>` : ''}
        </div>
      </li>
    `).join('');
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

    // Draw 8 story points
    const prog = story.getProgress();
    for (const it of prog.items) {
      const [px, py] = worldToMap(it.x, it.z, w, h);
      if (it.done) {
        ctx.fillStyle = '#38a169';
        ctx.beginPath();
        ctx.arc(px, py, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✓', px, py + 0.5);
      } else {
        const pulse = 9 + Math.sin(elapsed * 4.5) * 2.5;
        ctx.strokeStyle = 'rgba(255, 224, 130, 0.78)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#f6c86c';
        ctx.beginPath();
        ctx.arc(px, py, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(15, 12, 8, 0.85)';
      ctx.font = '600 10.5px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(it.shortLabel, px + 1, py + 17);
      ctx.fillStyle = '#fff7e0';
      ctx.fillText(it.shortLabel, px, py + 16);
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
