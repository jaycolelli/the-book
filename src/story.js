import * as THREE from 'three';
import { getTerrainHeight, getRiverCenterX } from './terrain.js?v=38';

function makeStepBadgeTexture(num) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);

  // Soft outer glow
  const glow = ctx.createRadialGradient(64, 64, 24, 64, 64, 60);
  glow.addColorStop(0, 'rgba(255, 224, 128, 0.72)');
  glow.addColorStop(1, 'rgba(255, 200, 80, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(64, 64, 60, 0, Math.PI * 2);
  ctx.fill();

  // Golden medallion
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

  ctx.font = '800 ' + (num >= 10 ? '42px' : '48px') + ' "Cinzel", Georgia, serif';
  ctx.fillStyle = '#1c1104';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(num), 64, 67);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeStepBadgeSprite(num) {
  const mat = new THREE.SpriteMaterial({
    map: makeStepBadgeTexture(num),
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(1.38, 1.38, 1);
  sp.renderOrder = 20;
  return sp;
}

export function buildStorySystem(scene, audio, sky, characters, onModalToggle) {
  const wfX = getRiverCenterX(-54);

  // Canonical 10-step chronological sequence for Level 1 (strict 1 -> 10 order)
  const STORY_SEQUENCE = [
    { id: 'light', kind: 'landmark', title: 'Let There Be Light', ref: 'Genesis 1:3–4', hint: 'Follow the golden beacon to the sunlit western ridge' },
    { id: 'earth', kind: 'landmark', title: 'The Lush Earth', ref: 'Genesis 1:12', hint: 'Walk south to the blooming wildflower grove' },
    { id: 'creatures', kind: 'landmark', title: 'The Living Creatures', ref: 'Genesis 1:25', hint: 'Visit the peaceful meadow of life to the southeast' },
    { id: 'waters', kind: 'landmark', title: 'The Living Waters', ref: 'Genesis 2:10', hint: 'Head north to the crystal waterfall of Eden' },
    { id: 'god_presence', kind: 'character', title: "God's Presence", ref: 'Genesis 2:15–17', hint: 'Stand before the golden pillar of light at the northern sanctuary' },
    { id: 'tree_of_life', kind: 'landmark', title: 'Tree of Life', ref: 'Genesis 2:9', hint: 'Stand beneath the radiant Tree of Life at the heart of Eden' },
    { id: 'npc_adam', kind: 'character', title: 'Adam', ref: 'Genesis 2:19–20', hint: 'Speak with Adam near the Tree of Life' },
    { id: 'npc_eve', kind: 'character', title: 'Eve', ref: 'Genesis 2:22–23', hint: 'Speak with Eve in the heart of the garden' },
    { id: 'serpent_whisper', kind: 'character', title: "The Serpent's Whisper", ref: 'Genesis 3:1', hint: 'Approach the misty eastern glade and hear the Serpent' },
    { id: 'tree_of_knowledge', kind: 'landmark', title: 'Tree of Knowledge', ref: 'Genesis 3:4–5', hint: 'Approach the Tree of Knowledge in the eastern glade' },
  ];

  const stepIndexById = new Map(STORY_SEQUENCE.map((s, i) => [s.id, i]));
  const getStepIndex = (id) => (stepIndexById.has(id) ? stepIndexById.get(id) : -1);

  // 4 Living Wonders + Tree of Life + Tree of Knowledge
  const landmarks = [
    {
      id: 'light',
      stage: 1,
      tag: 'LIVING WONDER I · DAY 1',
      title: 'Let There Be Light',
      prompt: 'Behold the Sunlit Overlook',
      pos: new THREE.Vector3(-44, getTerrainHeight(-44, 8), 8),
      body: 'From this sunlit ridge, golden light pours across the valley of Eden. Before mountains rose or rivers ran, God spoke a single word into the dark—and light awakened creation.',
      verse: '“And God said, “Let there be light,” and there was light. And God saw that the light was good, and He separated the light from the darkness.”',
      ref: 'Genesis 1:3–4',
      color: 0xffdf80,
      discovered: false,
    },
    {
      id: 'waters',
      stage: 1,
      tag: 'LIVING WONDER II · THE RIVER OF EDEN',
      title: 'The Living Waters',
      prompt: 'Behold the Crystal Waterfall',
      pos: new THREE.Vector3(wfX + 8.5, getTerrainHeight(wfX + 8.5, -50), -50),
      body: 'Pure crystal waters cascade down the northern cliffs, feeding a sparkling river that winds through the entire garden and branches out to nourish the earth.',
      verse: '“Now a river flowed out of Eden to water the garden, and from there it branched into four headwaters:”',
      ref: 'Genesis 2:10',
      color: 0x6ce5e8,
      discovered: false,
    },
    {
      id: 'earth',
      stage: 1,
      tag: 'LIVING WONDER III · DAY 3',
      title: 'The Lush Earth',
      prompt: 'Behold the Wildflower Grove',
      pos: new THREE.Vector3(-8, getTerrainHeight(-8, 36), 36),
      body: 'Purple lupines, golden marigolds, crimson poppies, and white daisies sway in the warm breeze. Every seed, blossom, and fruit-bearing tree carries the artistry of its Maker.',
      verse: '“The earth produced vegetation: seed-bearing plants according to their kinds and trees bearing fruit with seed according to their kinds. And God saw that it was good.”',
      ref: 'Genesis 1:12',
      color: 0xc084fc,
      discovered: false,
    },
    {
      id: 'creatures',
      stage: 1,
      tag: 'LIVING WONDER IV · DAY 5–6',
      title: 'The Living Creatures',
      prompt: 'Behold the Meadow of Life',
      pos: new THREE.Vector3(21, getTerrainHeight(21, 33), 33),
      body: 'Gentle deer graze unafraid beside fluttering butterflies while white doves circle overhead. In Eden, humanity and every living creature dwell together in perfect peace.',
      verse: '“God made the beasts of the earth according to their kinds, the livestock according to their kinds, and everything that crawls upon the earth according to its kind. And God saw that it was good.”',
      ref: 'Genesis 1:25',
      color: 0x7ee081,
      discovered: false,
    },
    {
      id: 'tree_of_life',
      stage: 2,
      tag: 'SANCTUARY HEART · GENESIS 2',
      title: 'Tree of Life',
      prompt: 'Stand Beneath the Tree of Life',
      pos: new THREE.Vector3(0, getTerrainHeight(0, 6.5), 6.5),
      body: 'At the very heart of the garden rises the Tree of Life, radiant with golden light and unending blessing. Here God walks with humanity in unbroken fellowship and joy.',
      verse: '“Out of the ground the LORD God gave growth to every tree that is pleasing to the eye and good for food. And in the middle of the garden were the tree of life and the tree of the knowledge of good and evil.”',
      ref: 'Genesis 2:9',
      color: 0xffd766,
      discovered: false,
    },
    {
      id: 'tree_of_knowledge',
      stage: 3,
      tag: 'THE EASTERN GLADE · GENESIS 3',
      title: 'Tree of Knowledge',
      prompt: 'Approach the Tree of Knowledge',
      pos: new THREE.Vector3(41, getTerrainHeight(41, -10), -10),
      body: 'Mist curls around the ancient boughs of the Tree of Knowledge of Good and Evil. A gleaming bronze-emerald serpent uncoils along the branch and whispers softly.',
      verse: '“You will not surely die,” the serpent told the woman. “For God knows that in the day you eat of it, your eyes will be opened and you will be like God, knowing good and evil.”',
      ref: 'Genesis 3:4–5',
      color: 0xe6455c,
      discovered: false,
    },
  ];

  // Create glowing 3D beacon rings, floating light crystals & numbered step badges
  const ringGeo = new THREE.RingGeometry(1.15, 1.48, 32);
  ringGeo.rotateX(-Math.PI / 2);
  const crystalGeo = new THREE.OctahedronGeometry(0.45, 0);
  const beamGeo = new THREE.CylinderGeometry(0.1, 0.62, 16, 12, 1, true);

  function buildBeacon(colorHex, stepNum) {
    const g = new THREE.Group();
    const ringMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    g.add(ring);

    const crystalMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 1.5,
      roughness: 0.18,
    });
    const crystal = new THREE.Mesh(crystalGeo, crystalMat);
    crystal.position.y = 2.1;
    g.add(crystal);

    const beamMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.y = 8.0;
    g.add(beam);

    const badge = makeStepBadgeSprite(stepNum);
    badge.position.y = 3.45;
    g.add(badge);

    scene.add(g);
    return { group: g, ring, crystal, beam, badge, ringMat, crystalMat, beamMat };
  }

  for (const lm of landmarks) {
    const stepNum = getStepIndex(lm.id) + 1;
    const beacon = buildBeacon(0xffd966, stepNum);
    beacon.group.position.set(lm.pos.x, lm.pos.y + 0.12, lm.pos.z);
    lm.beacon = beacon;
  }

  // Shared active golden beacon for character steps (Steps 5, 7, 8, 9)
  const charBeacon = buildBeacon(0xffd966, 5);
  charBeacon.group.visible = false;
  let charBeaconStepNum = 5;
  const charBadgeCache = new Map();
  function setCharBeaconNumber(num) {
    if (charBeaconStepNum === num) return;
    charBeaconStepNum = num;
    let tex = charBadgeCache.get(num);
    if (!tex) {
      tex = makeStepBadgeTexture(num);
      charBadgeCache.set(num, tex);
    }
    charBeacon.badge.material.map = tex;
    charBeacon.badge.material.needsUpdate = true;
  }

  // DOM references
  const questTitleEl = document.getElementById('quest-title');
  const questSubEl = document.getElementById('quest-subtitle');
  const compassLabelEl = document.getElementById('compass-label');
  const compassDistEl = document.getElementById('compass-dist');
  const compassArrowEl = document.getElementById('compass-arrow');
  const journalCountEl = document.getElementById('journal-count');
  const interactPromptEl = document.getElementById('interact-prompt');
  const interactTextEl = document.getElementById('interact-text');

  const journalModal = document.getElementById('journal-modal');
  const journalList = document.getElementById('journal-list');
  const completeModal = document.getElementById('complete-modal');
  const completeSummary = document.getElementById('complete-summary');

  let completedSteps = 0; // 0..10 strict chronological progress
  let currentStage = 1;   // 1..3 while progressing, 4 = Completed / Free Roam
  let activeLandmark = null;
  let activeCharacter = null;
  let lockedNearbyStep = null;
  let beaconsEnabled = true;
  let modalOpen = false;
  const charJournal = [];
  let ride = null;
  let fruit = null;
  let epilogueLauncher = null;
  let minigameBridge = null;
  const heardSteps = new Set();
  let epiloguePromiseUnlocked = false;

  function syncStageFromSteps() {
    if (completedSteps >= STORY_SEQUENCE.length) currentStage = 4;
    else if (completedSteps === STORY_SEQUENCE.length - 1) currentStage = 3;
    else if (completedSteps >= 5) currentStage = 2;
    else currentStage = 1;
  }

  function getActiveStep() {
    return completedSteps < STORY_SEQUENCE.length ? STORY_SEQUENCE[completedSteps] : null;
  }

  function getStepWorldPos(step) {
    if (!step) return null;
    if (step.kind === 'landmark') {
      const lm = landmarks.find((l) => l.id === step.id);
      return lm ? lm.pos : null;
    }
    if (step.id === 'npc_adam') {
      return characters && characters.adam ? characters.adam.root.position : new THREE.Vector3(7.2, getTerrainHeight(7.2, 12.2), 12.2);
    }
    if (step.id === 'npc_eve') {
      return characters && characters.eve ? characters.eve.root.position : new THREE.Vector3(10.6, getTerrainHeight(10.6, 7.6), 7.6);
    }
    if (step.id === 'god_presence') {
      return characters && characters.godPresence ? characters.godPresence.pos : new THREE.Vector3(0, getTerrainHeight(0, -11.5), -11.5);
    }
    if (step.id === 'serpent_whisper') {
      return new THREE.Vector3(46, getTerrainHeight(46, -10), -10);
    }
    return null;
  }

  function setModalOpen(open) {
    modalOpen = open;
    onModalToggle(open);
  }

  const JOURNAL_TOTAL = STORY_SEQUENCE.length;
  function journalCharacterId(key) {
    if (!key) return null;
    if (key.startsWith('npc_adam')) return 'npc_adam';
    if (key.startsWith('npc_eve')) return 'npc_eve';
    if (key.startsWith('god_presence')) return 'god_presence';
    if (key.startsWith('serpent') || key.startsWith('climax_serpent')) return 'serpent_whisper';
    return null;
  }
  function getJournalUnlockedCount() {
    return Math.min(JOURNAL_TOTAL, completedSteps);
  }

  function updateJournalUI() {
    if (journalCountEl) journalCountEl.textContent = getJournalUnlockedCount() + '/' + JOURNAL_TOTAL;
    if (!journalList) return;
    journalList.innerHTML = '';
    for (let i = 0; i < STORY_SEQUENCE.length; i++) {
      const step = STORY_SEQUENCE[i];
      const done = i < completedSteps;
      const div = document.createElement('div');
      div.className = 'journal-entry' + (done ? '' : ' locked');
      let verseText = '';
      if (done) {
        if (step.kind === 'landmark') {
          const lm = landmarks.find((l) => l.id === step.id);
          verseText = lm ? lm.verse : '';
        } else {
          const cj = charJournal.find((c) => journalCharacterId(c.key) === step.id);
          verseText = cj ? cj.verse : (LINES[step.id] ? LINES[step.id].text : '');
        }
      }
      div.innerHTML = done
        ? `<div class="journal-entry-head"><span class="journal-entry-title">${i + 1}. ${step.title}</span><span class="journal-entry-ref">${step.ref}</span></div><div class="journal-entry-verse">${verseText}</div>`
        : `<div class="journal-entry-head"><span class="journal-entry-title">${i + 1}. ${step.title}</span><span class="journal-entry-ref">${i === completedSteps ? 'Next Step' : 'Locked'}</span></div><div class="journal-entry-verse">${i === completedSteps ? step.hint : 'Complete Step ' + (completedSteps + 1) + ' first.'}</div>`;
      journalList.appendChild(div);
    }
    if (epiloguePromiseUnlocked) {
      const div = document.createElement('div');
      div.className = 'journal-entry epilogue-highlight';
      div.innerHTML = `<div class="journal-entry-head"><span class="journal-entry-title">Chapter Epilogue: The Promise of the Seed</span><span class="journal-entry-ref">Genesis 3:15</span></div><div class="journal-entry-verse">“And I will put enmity between you and the woman, and between your seed and her seed. He will crush your head, and you will strike his heel.”</div>`;
      journalList.appendChild(div);
    }
  }

  function updateQuestHUD() {
    const active = getActiveStep();
    if (active) {
      if (questTitleEl) questTitleEl.textContent = `Step ${completedSteps + 1} of ${JOURNAL_TOTAL} · ${active.title}`;
      if (questSubEl) questSubEl.textContent = active.hint;
    } else {
      if (questTitleEl) questTitleEl.textContent = 'Chapter I Complete · Free Roam';
      if (questSubEl) questSubEl.textContent = 'All 10 accomplishments open — explore Eden freely';
    }
    updateJournalUI();
  }

  // ===== Spoken encounters (no blocking popups) =====
  const VOICE_BASE = 'audio/voices/';
  const LINES = {
    light: {
      file: 'wonder_light.mp3', speaker: 'NARRATOR · GENESIS 1:3–4',
      text: '“And God said, “Let there be light,” and there was light. And God saw that the light was good, and He separated the light from the darkness.”',
    },
    waters: {
      file: 'wonder_waters.mp3', speaker: 'NARRATOR · GENESIS 2:10',
      text: '“Now a river flowed out of Eden to water the garden, and from there it branched into four headwaters:”',
    },
    earth: {
      file: 'wonder_earth.mp3', speaker: 'NARRATOR · GENESIS 1:11–12',
      text: '“Then God said, “Let the earth bring forth vegetation: seed-bearing plants and fruit trees, each bearing fruit with seed according to its kind.” And it was so. The earth produced vegetation: seed-bearing plants according to their kinds and trees bearing fruit with seed according to their kinds. And God saw that it was good.”',
    },
    creatures: {
      file: 'wonder_creatures.mp3', speaker: 'NARRATOR · GENESIS 1:24–25',
      text: '“And God said, “Let the earth bring forth living creatures according to their kinds: livestock, land crawlers, and beasts of the earth according to their kinds.” And it was so. God made the beasts of the earth according to their kinds, the livestock according to their kinds, and everything that crawls upon the earth according to its kind. And God saw that it was good.”',
    },
    tree_of_life: {
      file: 'tree_of_life.mp3', speaker: 'NARRATOR · GENESIS 2:9',
      text: '“Out of the ground the LORD God gave growth to every tree that is pleasing to the eye and good for food. And in the middle of the garden were the tree of life and the tree of the knowledge of good and evil.”',
    },
    npc_adam: {
      file: 'npc_adam.mp3', speaker: 'ADAM · GENESIS 2:19–20',
      text: '“Peace to you, traveler. And out of the ground the LORD God formed every beast of the field and every bird of the air, and He brought them to the man to see what he would name each one. And whatever the man called each living creature, that was its name. The man gave names to all the livestock, to the birds of the air, and to every beast of the field.”',
    },
    npc_adam_after: {
      file: 'npc_adam_after.mp3', speaker: 'ADAM · GENESIS 3:21',
      text: '“Even in our sorrow, the LORD did not forsake us. And the LORD God made garments of skin for Adam and his wife, and He clothed them.”',
    },
    npc_eve: {
      file: 'npc_eve.mp3', speaker: 'EVE · GENESIS 2:16–17',
      text: '“Walk gently through this garden, friend. And the LORD God commanded him, “You may eat freely from every tree of the garden, but you must not eat from the tree of the knowledge of good and evil; for in the day that you eat of it, you will surely die.””',
    },
    npc_eve_after: {
      file: 'npc_eve_after.mp3', speaker: 'EVE · GENESIS 3:20',
      text: '“Yet when the LORD walked in the garden, He spoke a promise of mercy. And Adam named his wife Eve, because she would be the mother of all the living.”',
    },
    god_presence: {
      file: 'npc_god.mp3', speaker: 'THE VOICE OF THE LORD · GENESIS 2:15–17',
      text: '“Then the LORD God took the man and placed him in the Garden of Eden to cultivate and keep it. And the LORD God commanded him, “You may eat freely from every tree of the garden, but you must not eat from the tree of the knowledge of good and evil; for in the day that you eat of it, you will surely die.””',
    },
    god_presence_after: {
      file: 'npc_god_after.mp3', speaker: 'THE VOICE OF THE LORD · GENESIS 3:15',
      text: '“And I will put enmity between you and the woman, and between your seed and her seed. He will crush your head, and you will strike his heel.”',
    },
    serpent_whisper: {
      file: 'npc_serpent_early.mp3', speaker: 'THE SERPENT · GENESIS 3:1',
      text: '“Now the serpent was more crafty than any beast of the field that the LORD God had made. And he said to the woman, “Did God really say, ‘You must not eat from any tree in the garden?’””',
    },
    climax_serpent: {
      file: 'climax_serpent.mp3', speaker: 'THE SERPENT · GENESIS 3:4–5',
      text: '““You will not surely die,” the serpent told the woman. “For God knows that in the day you eat of it, your eyes will be opened and you will be like God, knowing good and evil.””',
    },
    climax_fall: {
      file: 'climax_fall.mp3', speaker: 'NARRATOR · GENESIS 3:6',
      text: '“When the woman saw that the tree was good for food and pleasing to the eyes, and that it was desirable for obtaining wisdom, she took the fruit and ate it. She also gave some to her husband who was with her, and he ate it.”',
    },
    climax_god: {
      file: 'climax_god.mp3', speaker: 'THE VOICE OF THE LORD · GENESIS 3:9, 15',
      text: '“But the LORD God called out to the man, “Where are you?” … “And I will put enmity between you and the woman, and between your seed and her seed. He will crush your head, and you will strike his heel.””',
    },
  };

  const captionEl = document.getElementById('voice-caption');
  const captionSpeakerEl = document.getElementById('voice-speaker');
  const captionTextEl = document.getElementById('voice-text');
  const journalPillEl = document.getElementById('journal-pill');

  let captionHideTimer = null;
  let captionChunkTimers = [];
  let pillTimer = null;
  let speakingKey = null;
  let speakingSince = 0;
  let speakingFallback = false; // true when no voice clip is driving the end (10s fallback timer)

  // True while a story narration is still being read aloud. Never sticks: clears when the clip
  // (or its fallback) ends, or if the voice was stopped without a callback.
  function isStoryReading() {
    if (!speakingKey) return false;
    const elapsed = performance.now() - speakingSince;
    if (elapsed > 90000) { speakingKey = null; return false; }
    if (!speakingFallback && elapsed > 1500 && audio && typeof audio.isVoicePlaying === 'function' && !audio.isVoicePlaying()) {
      speakingKey = null;
      return false;
    }
    return true;
  }
  let climaxRunning = false;
  let climaxToken = 0;
  const greeted = new Set();
  const journaledChars = new Set();

  function clearCaptionChunks() {
    for (const id of captionChunkTimers) clearTimeout(id);
    captionChunkTimers = [];
  }

  function splitSubtitleChunks(text, maxChars = 66) {
    const clean = text.replace(/\s+/g, ' ').trim();
    if (clean.length <= maxChars) return [clean];
    const words = clean.split(' ');
    const chunks = [];
    let cur = '';
    for (const w of words) {
      const next = cur ? cur + ' ' + w : w;
      if (next.length > maxChars && cur) {
        chunks.push(cur);
        cur = w;
      } else {
        cur = next;
      }
    }
    if (cur) chunks.push(cur);
    return chunks;
  }

  function showCaption(line) {
    if (!captionEl) return;
    if (captionHideTimer) clearTimeout(captionHideTimer);
    clearCaptionChunks();
    captionSpeakerEl.textContent = line.speaker;
    captionEl.classList.remove('hidden');
    document.body.classList.add('voice-speaking');
    void captionEl.offsetWidth;
    captionEl.classList.add('visible');

    const isNarrow = window.innerWidth <= 900 || window.matchMedia('(pointer: coarse)').matches;
    if (!isNarrow || line.text.length <= 72) {
      captionTextEl.textContent = line.text;
      return;
    }

    const chunks = splitSubtitleChunks(line.text, 64);
    captionTextEl.textContent = chunks[0];
    if (chunks.length > 1) {
      const totalChars = chunks.reduce((s, c) => s + c.length, 0);
      const estTotalMs = Math.max(4500, Math.min(28000, totalChars * 74));
      let elapsedMs = 0;
      for (let i = 1; i < chunks.length; i++) {
        elapsedMs += Math.round((chunks[i - 1].length / totalChars) * estTotalMs);
        const idx = i;
        const tid = setTimeout(() => {
          captionTextEl.textContent = chunks[idx];
        }, elapsedMs);
        captionChunkTimers.push(tid);
      }
    }
  }

  function hideCaption(delay = 900) {
    if (!captionEl) return;
    clearCaptionChunks();
    if (captionHideTimer) clearTimeout(captionHideTimer);
    captionHideTimer = setTimeout(() => {
      captionEl.classList.remove('visible');
      document.body.classList.remove('voice-speaking');
      captionHideTimer = setTimeout(() => captionEl.classList.add('hidden'), 700);
    }, delay);
  }

  function showJournalPill(label = 'Journal Updated') {
    if (!journalPillEl) return;
    journalPillEl.textContent = '✦ ' + label;
    journalPillEl.classList.remove('hidden');
    void journalPillEl.offsetWidth;
    journalPillEl.classList.add('visible');
    if (pillTimer) clearTimeout(pillTimer);
    pillTimer = setTimeout(() => {
      journalPillEl.classList.remove('visible');
      pillTimer = setTimeout(() => journalPillEl.classList.add('hidden'), 600);
    }, 2600);
  }

  function speak(key, onDone) {
    const line = LINES[key];
    if (!line) { if (onDone) onDone(false); return; }
    speakingKey = key;
    speakingSince = performance.now();
    speakingFallback = !(audio && audio.playVoice) || (audio && audio.isMuted && audio.isMuted());
    showCaption(line);
    const url = VOICE_BASE + line.file + '?v=38';
    if (audio.playVoice && !speakingFallback) {
      audio.playVoice(url, (name, interrupted) => {
        if (interrupted) return;
        if (speakingKey === key) speakingKey = null;
        hideCaption();
        if (onDone) onDone(interrupted);
      }, key);
    } else {
      setTimeout(() => { speakingKey = null; hideCaption(); if (onDone) onDone(false); }, 3200);
    }
  }

  function advanceStep(stepIdx, refLabel) {
    if (stepIdx !== completedSteps) return false;
    completedSteps = Math.min(JOURNAL_TOTAL, completedSteps + 1);
    syncStageFromSteps();
    updateQuestHUD();
    showJournalPill(`Step ${completedSteps}/${JOURNAL_TOTAL} · ${refLabel}`);
    return true;
  }

  function discoverLandmark(lm) {
    const idx = getStepIndex(lm.id);
    if (idx !== completedSteps) return false;
    lm.discovered = true;
    return advanceStep(idx, lm.ref);
  }

  function markAllStepsComplete() {
    for (const lm of landmarks) lm.discovered = true;
    const defaultChars = [
      { id: 'god_presence', title: "God's Presence", ref: 'Genesis 2:15–17' },
      { id: 'npc_adam', title: 'Adam', ref: 'Genesis 2:19–20' },
      { id: 'npc_eve', title: 'Eve', ref: 'Genesis 2:22–23' },
      { id: 'serpent_whisper', title: "The Serpent's Whisper", ref: 'Genesis 3:1' },
    ];
    for (const dc of defaultChars) {
      if (![...journaledChars].some((k) => journalCharacterId(k) === dc.id)) {
        journaledChars.add(dc.id);
        charJournal.push({
          key: dc.id,
          title: dc.title,
          tag: dc.ref,
          verse: LINES[dc.id] ? LINES[dc.id].text : '',
          ref: dc.ref,
        });
      }
    }
    completedSteps = JOURNAL_TOTAL;
    syncStageFromSteps();
  }

  function startClimax() {
    if (climaxRunning) return;
    climaxRunning = true;
    const token = ++climaxToken;
    const alive = () => token === climaxToken;
    sky.setMood('storm');
    speak('climax_serpent', (interrupted) => {
      if (!alive() || interrupted) return;
      audio.setMood('storm');
      if (characters && characters.setFallen) characters.setFallen(true);
      speak('climax_fall', (interrupted2) => {
        if (!alive() || interrupted2) return;
        sky.setMood('redemption');
        audio.playDivineChord();
        speak('climax_god', (interrupted3) => {
          if (!alive() || interrupted3) return;
          audio.setMood('redemption');
          markAllStepsComplete();
          updateQuestHUD();
          climaxRunning = false;
          setTimeout(() => {
            if (!alive()) return;
            completeSummary.textContent = 'Scripture Journal Unlocked: ' + getJournalUnlockedCount() + ' / ' + JOURNAL_TOTAL + ' Passages';
            completeModal.classList.remove('hidden');
            setModalOpen(true);
          }, 1400);
        });
      });
    });
  }

  function completeChapterFromEpilogue() {
    markAllStepsComplete();
    epiloguePromiseUnlocked = true;
    climaxRunning = false;
    updateQuestHUD();
    showJournalPill('Journal Updated · Genesis 3:15');
    if (completeSummary) {
      completeSummary.textContent = 'Scripture Journal Unlocked: ' + getJournalUnlockedCount() + ' / ' + JOURNAL_TOTAL + ' Passages (+ Genesis 3:15 Epilogue)';
    }
    if (completeModal) completeModal.classList.remove('hidden');
    setModalOpen(true);
  }

  function restoreBrightEden() {
    if (sky && sky.setMood) sky.setMood('paradise');
    if (audio && audio.setMood) audio.setMood('paradise');
    if (characters && characters.setFallen) characters.setFallen(false, true);
  }

  function launchStepChallenge(stepId, idx, ref, onWinComplete) {
    if (!minigameBridge) {
      onWinComplete();
      return;
    }
    minigameBridge.startForStep({
      stepId,
      stepIndex: idx,
      ref,
      onWin: onWinComplete,
      onFail: () => {
        showJournalPill(`Return to Step ${idx + 1}’s golden beacon to try again`);
      },
    });
  }

  function interactWith(lm) {
    if (!lm || climaxRunning) return false;
    if (minigameBridge && minigameBridge.isActive && minigameBridge.isActive()) return false;
    const idx = getStepIndex(lm.id);
    if (idx > completedSteps) return false;
    if (idx === completedSteps && isStoryReading()) return false;

    if (lm.id === 'tree_of_knowledge') {
      if (idx === completedSteps) {
        const winFinal = () => {
          greeted.add(lm.id);
          discoverLandmark(lm);
          if (epilogueLauncher) epilogueLauncher();
          else startClimax();
        };
        if (minigameBridge && heardSteps.has(lm.id)) {
          launchStepChallenge(lm.id, idx, lm.ref, winFinal);
          return true;
        }
        audio.playDiscoveryChime();
        speak('climax_serpent', () => {
          heardSteps.add(lm.id);
          launchStepChallenge(lm.id, idx, lm.ref, winFinal);
        });
        return true;
      }
      audio.playDiscoveryChime();
      speak('climax_serpent');
      return true;
    }

    audio.playDiscoveryChime();
    if (idx === completedSteps) {
      const winStep = () => {
        greeted.add(lm.id);
        discoverLandmark(lm);
      };
      if (minigameBridge && heardSteps.has(lm.id)) {
        launchStepChallenge(lm.id, idx, lm.ref, winStep);
        return true;
      }
      speak(lm.id, () => {
        heardSteps.add(lm.id);
        launchStepChallenge(lm.id, idx, lm.ref, winStep);
      });
      return true;
    }
    speak(lm.id);
    return true;
  }

  function characterLineKey(ch) {
    const after = currentStage >= 4;
    if (ch.id === 'npc_adam') return after ? 'npc_adam_after' : 'npc_adam';
    if (ch.id === 'npc_eve') return after ? 'npc_eve_after' : 'npc_eve';
    if (ch.id === 'god_presence') return after ? 'god_presence_after' : 'god_presence';
    if (ch.id === 'serpent_whisper') return 'serpent_whisper';
    return null;
  }

  function interactWithCharacter(ch, manual = true) {
    if (!ch || climaxRunning) return false;
    if (minigameBridge && minigameBridge.isActive && minigameBridge.isActive()) return false;
    const idx = getStepIndex(ch.id);
    if (idx > completedSteps) return false;
    if (idx === completedSteps && isStoryReading()) return false;

    const key = characterLineKey(ch);
    if (!key) return false;
    if (speakingKey === key && !manual) return false;

    if (ch.kind === 'divine') {
      audio.playDivineChord();
    } else if (ch.kind === 'character' || ch.kind === 'serpent') {
      audio.playDiscoveryChime();
    }

    if (idx === completedSteps) {
      const winChar = () => {
        greeted.add(ch.id + (currentStage >= 4 ? ':after' : ''));
        if (ch.card && !journaledChars.has(key)) {
          journaledChars.add(key);
          charJournal.push({ key, title: ch.card.title, tag: ch.card.tag, verse: ch.card.verse, ref: ch.card.ref });
        }
        advanceStep(idx, STORY_SEQUENCE[idx].ref);
      };
      if (minigameBridge && heardSteps.has(ch.id)) {
        launchStepChallenge(ch.id, idx, STORY_SEQUENCE[idx].ref, winChar);
        return true;
      }
      speak(key, () => {
        heardSteps.add(ch.id);
        launchStepChallenge(ch.id, idx, STORY_SEQUENCE[idx].ref, winChar);
      });
      return true;
    }

    greeted.add(ch.id + (currentStage >= 4 ? ':after' : ''));
    updateJournalUI();
    speak(key);
    return true;
  }

  function triggerInteract() {
    if (modalOpen) return false;
    if (activeLandmark) {
      return interactWith(activeLandmark);
    }
    if (activeCharacter) {
      return interactWithCharacter(activeCharacter, true);
    }
    // Story first, then fruit: E picks & eats a ripe fruit cluster under a tree
    if (fruit && fruit.getNearbyFruit()) return fruit.tryPick();
    // Otherwise E rides a nearby deer or horse, or (while riding) hops back down.
    if (ride) {
      if (ride.isMounted()) return ride.dismount();
      if (ride.getNearbyMount()) return ride.tryMount();
    }
    return false;
  }

  function triggerDismount() {
    if (modalOpen) return false;
    if (ride && ride.isMounted()) return ride.dismount();
    return false;
  }

  if (interactPromptEl) {
    interactPromptEl.addEventListener('click', () => {
      if (!interactPromptEl.classList.contains('locked-prompt')) triggerInteract();
    });
  }

  const btnJournal = document.getElementById('btn-journal');
  if (btnJournal) {
    btnJournal.addEventListener('click', () => {
      if (!completeModal.classList.contains('hidden')) return;
      const isHidden = journalModal.classList.contains('hidden');
      journalModal.classList.toggle('hidden', !isHidden);
      setModalOpen(isHidden);
    });
  }

  const controlsModal = document.getElementById('controls-modal');
  const btnControls = document.getElementById('btn-controls');
  const btnCloseControls = document.getElementById('btn-close-controls');

  function toggleControlsModal(forceOpen) {
    if (!controlsModal) return;
    const isHidden = controlsModal.classList.contains('hidden');
    const open = typeof forceOpen === 'boolean' ? forceOpen : isHidden;
    if (open) {
      if (journalModal) journalModal.classList.add('hidden');
      controlsModal.classList.remove('hidden');
      setModalOpen(true);
    } else {
      controlsModal.classList.add('hidden');
      setModalOpen((journalModal && !journalModal.classList.contains('hidden')) || (completeModal && !completeModal.classList.contains('hidden')));
    }
  }

  if (btnControls) {
    btnControls.addEventListener('click', () => {
      if (completeModal && !completeModal.classList.contains('hidden')) return;
      toggleControlsModal();
    });
  }
  if (btnCloseControls) {
    btnCloseControls.addEventListener('click', () => toggleControlsModal(false));
  }

  const btnCloseJournal = document.getElementById('btn-close-journal');
  if (btnCloseJournal) {
    btnCloseJournal.addEventListener('click', () => {
      if (journalModal) journalModal.classList.add('hidden');
      setModalOpen(false);
    });
  }

  const btnExplore = document.getElementById('btn-explore');
  if (btnExplore) {
    btnExplore.addEventListener('click', () => {
      if (completeModal) completeModal.classList.add('hidden');
      restoreBrightEden();
      setModalOpen(false);
    });
  }

  const btnReplayEpilogue = document.getElementById('btn-replay-epilogue');
  if (btnReplayEpilogue) {
    btnReplayEpilogue.addEventListener('click', () => {
      if (completeModal) completeModal.classList.add('hidden');
      setModalOpen(false);
      if (epilogueLauncher) epilogueLauncher();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (document.body.dataset.phase && document.body.dataset.phase !== 'playing') return;
    if (document.body.classList.contains('map-open') || document.body.classList.contains('unlocks-open')) return;
    if (e.code === 'KeyE' && !modalOpen) {
      triggerInteract();
    }
    if (e.code === 'KeyF' && !modalOpen) {
      triggerDismount();
    }
    if ((e.code === 'KeyH' || e.key === '?') && (!completeModal || completeModal.classList.contains('hidden'))) {
      toggleControlsModal();
    }
    if (e.code === 'Escape') {
      if (controlsModal && !controlsModal.classList.contains('hidden')) {
        toggleControlsModal(false);
      } else if (journalModal && !journalModal.classList.contains('hidden')) {
        journalModal.classList.add('hidden');
        setModalOpen(false);
      }
    }
  });

  updateQuestHUD();

  return {
    isModalOpen() { return modalOpen; },
    getStage() { return currentStage; },
    getCompletedSteps() { return completedSteps; },
    getActiveStep,
    getActiveStepPos() {
      const s = getActiveStep();
      if (!s) return null;
      const p = getStepWorldPos(s);
      return p ? { x: p.x, y: p.y, z: p.z } : null;
    },
    getSequence() { return STORY_SEQUENCE.map((s, i) => ({ ...s, stepNum: i + 1, done: i < completedSteps, active: i === completedSteps, locked: i > completedSteps })); },
    setBeaconsVisible(v) {
      beaconsEnabled = v;
      if (!v) {
        for (const lm of landmarks) lm.beacon.group.visible = false;
        charBeacon.group.visible = false;
      }
    },
    triggerInteract,
    triggerDismount,
    setRideBridge(bridge) { ride = bridge; },
    setFruitBridge(bridge) { fruit = bridge; },
    setEpilogueLauncher(fn) { epilogueLauncher = fn; },
    setMinigameBridge(b) { minigameBridge = b; },
    getCompletedSteps() { return completedSteps; },
    triggerStepById(id) {
      const lm = landmarks.find((l) => l.id === id);
      if (lm) return interactWith(lm);
      const ch = characters && characters.list ? characters.list.find((c) => c.id === id) : null;
      if (ch) return interactWithCharacter(ch, true);
      return false;
    },
    completeChapterFromEpilogue,
    restoreBrightEden,
    hasEpiloguePromise() { return epiloguePromiseUnlocked; },
    getJournalCount() { return getJournalUnlockedCount(); },
    getJournalTotal() { return JOURNAL_TOTAL; },
    getSpeakingKey() { return speakingKey; },
    isClimaxRunning() { return climaxRunning; },
    getLandmarks() { return landmarks.map((l) => ({ id: l.id, x: l.pos.x, z: l.pos.z, discovered: l.discovered, stage: l.stage })); },
    // Level Map: all 10 Level 1 points in strict 1 -> 10 chronological order
    getMapPoints() {
      const savedVerse = (id) => {
        const cj = charJournal.find((c) => journalCharacterId(c.key) === id && c.verse);
        if (cj) return cj.verse;
        return LINES[id] ? LINES[id].text : '';
      };
      return STORY_SEQUENCE.map((step, i) => {
        const done = i < completedSteps;
        const active = i === completedSteps;
        const locked = i > completedSteps;
        const pos = getStepWorldPos(step) || { x: 0, z: 0 };
        let verse = '';
        if (done) {
          if (step.kind === 'landmark') {
            const lm = landmarks.find((l) => l.id === step.id);
            verse = lm ? lm.verse : '';
          } else {
            verse = savedVerse(step.id);
          }
        }
        return {
          id: step.id,
          stepNum: i + 1,
          kind: step.kind,
          name: step.title,
          ref: done ? step.ref : (active ? step.ref : `Locked — Complete Step ${completedSteps + 1} first`),
          verse,
          hint: step.hint,
          x: pos.x,
          z: pos.z,
          done,
          active,
          locked,
        };
      });
    },
    getMapProgress() { return { done: getJournalUnlockedCount(), total: JOURNAL_TOTAL }; },
    hasStoryTarget() { return !!(activeLandmark || activeCharacter); },
    getActivePrompt() {
      if (modalOpen) return null;
      {
        const st = getActiveStep();
        const nextTarget = st && ((activeLandmark && activeLandmark.id === st.id) || (activeCharacter && activeCharacter.id === st.id));
        if (nextTarget && isStoryReading()) return 'Listening to current Scripture…';
      }
      if (activeLandmark) return activeLandmark.prompt;
      if (activeCharacter) return activeCharacter.prompt;
      if (lockedNearbyStep) {
        const cur = getActiveStep();
        return cur ? `Complete Step ${completedSteps + 1} first (${cur.title})` : null;
      }
      if (fruit && fruit.getNearbyFruit()) return fruit.getFruitPrompt();
      if (ride) {
        if (ride.isMounted()) return 'Dismount';
        const rp = ride.getRidePrompt();
        if (rp) return rp;
      }
      return null;
    },
    update(dt, elapsed, playerPos, camYaw) {
      const activeStep = getActiveStep();
      activeLandmark = null;
      activeCharacter = null;
      lockedNearbyStep = null;

      // 1. Update landmark 3D beacons (active = bright pulsing gold + number badge; completed = soft dim; future = hidden)
      for (const lm of landmarks) {
        const idx = getStepIndex(lm.id);
        const isCurrent = idx === completedSteps;
        const isDone = idx < completedSteps;

        if (!beaconsEnabled || (!isCurrent && !isDone)) {
          lm.beacon.group.visible = false;
        } else if (isCurrent) {
          lm.beacon.group.visible = true;
          lm.beacon.beam.visible = true;
          lm.beacon.badge.visible = true;
          lm.beacon.crystal.scale.setScalar(1.0);
          lm.beacon.crystalMat.emissiveIntensity = 1.65 + Math.sin(elapsed * 3.5) * 0.35;
          lm.beacon.beamMat.opacity = 0.24 + Math.sin(elapsed * 2.6) * 0.08;
          lm.beacon.ringMat.opacity = 0.8;
          lm.beacon.crystal.rotation.y = elapsed * 1.8;
          lm.beacon.crystal.position.y = 2.05 + Math.sin(elapsed * 2.6) * 0.24;
          lm.beacon.badge.position.y = 3.4 + Math.sin(elapsed * 2.6) * 0.24;
          const s = 1.04 + Math.sin(elapsed * 3.0) * 0.12;
          lm.beacon.ring.scale.set(s, s, s);
        } else {
          // Soft dimmed completed landmark beacon
          lm.beacon.group.visible = true;
          lm.beacon.beam.visible = false;
          lm.beacon.badge.visible = false;
          lm.beacon.crystal.scale.setScalar(0.55);
          lm.beacon.crystalMat.emissiveIntensity = 0.35;
          lm.beacon.ringMat.opacity = 0.2;
          lm.beacon.crystal.rotation.y = elapsed * 0.7;
          lm.beacon.crystal.position.y = 1.5;
          lm.beacon.ring.scale.set(0.85, 0.85, 0.85);
        }
      }

      // 2. Update active character 3D beacon when current step is a character
      if (beaconsEnabled && activeStep && activeStep.kind === 'character') {
        const cPos = getStepWorldPos(activeStep);
        if (cPos) {
          setCharBeaconNumber(completedSteps + 1);
          const cy = getTerrainHeight(cPos.x, cPos.z);
          charBeacon.group.position.set(cPos.x, cy + 0.12, cPos.z);
          charBeacon.group.visible = true;
          charBeacon.beam.visible = true;
          charBeacon.badge.visible = true;
          charBeacon.crystal.rotation.y = elapsed * 1.8;
          charBeacon.crystal.position.y = 2.7 + Math.sin(elapsed * 2.6) * 0.22;
          charBeacon.badge.position.y = 4.05 + Math.sin(elapsed * 2.6) * 0.22;
          charBeacon.beamMat.opacity = 0.22 + Math.sin(elapsed * 2.6) * 0.08;
          const s = 1.05 + Math.sin(elapsed * 3.0) * 0.12;
          charBeacon.ring.scale.set(s, s, s);
        } else {
          charBeacon.group.visible = false;
        }
      } else {
        charBeacon.group.visible = false;
      }

      // 3. Gather interactable characters
      const charList = characters ? characters.getInteractables(currentStage) : [];

      // 4. Priority #1: Is the player in range of the CURRENT ACTIVE STEP?
      if (activeStep) {
        if (activeStep.kind === 'landmark') {
          const lm = landmarks.find((l) => l.id === activeStep.id);
          if (lm && Math.hypot(playerPos.x - lm.pos.x, playerPos.z - lm.pos.z) < 6.2) {
            activeLandmark = lm;
          }
        } else {
          const ch = charList.find((c) => c.id === activeStep.id);
          if (ch && Math.hypot(playerPos.x - ch.pos.x, playerPos.z - ch.pos.z) < ch.radius) {
            activeCharacter = ch;
          }
        }
      }

      // 5. Priority #2: Already-completed steps (revisit to re-listen anytime!)
      if (!activeLandmark && !activeCharacter) {
        let bestD = Infinity;
        for (const lm of landmarks) {
          const idx = getStepIndex(lm.id);
          if (idx >= completedSteps) continue;
          const d = Math.hypot(playerPos.x - lm.pos.x, playerPos.z - lm.pos.z);
          if (d < 6.2 && d < bestD) { bestD = d; activeLandmark = lm; }
        }
        if (!activeLandmark) {
          let bestChD = Infinity;
          for (const ch of charList) {
            const idx = getStepIndex(ch.id);
            if (idx < 0 || idx >= completedSteps) continue;
            const d = Math.hypot(playerPos.x - ch.pos.x, playerPos.z - ch.pos.z);
            if (d < ch.radius && d < bestChD) { bestChD = d; activeCharacter = ch; }
          }
        }
      }

      // 6. Priority #3: Detect nearby FUTURE LOCKED step to show gentle dimmed hint (never unlocks!)
      if (!activeLandmark && !activeCharacter && activeStep) {
        let bestLockedD = Infinity;
        for (const lm of landmarks) {
          const idx = getStepIndex(lm.id);
          if (idx <= completedSteps) continue;
          const d = Math.hypot(playerPos.x - lm.pos.x, playerPos.z - lm.pos.z);
          if (d < 6.2 && d < bestLockedD) { bestLockedD = d; lockedNearbyStep = STORY_SEQUENCE[idx]; }
        }
        for (const ch of charList) {
          const idx = getStepIndex(ch.id);
          if (idx <= completedSteps) continue;
          const d = Math.hypot(playerPos.x - ch.pos.x, playerPos.z - ch.pos.z);
          if (d < ch.radius && d < bestLockedD) { bestLockedD = d; lockedNearbyStep = STORY_SEQUENCE[idx]; }
        }
      }

      // 7. Auto-voice on arrival: ONLY for the current active step (Steps 1-9); Step 10 waits for E/Interact
      if (!modalOpen && !climaxRunning && activeStep) {
        if (activeLandmark && activeLandmark.id === activeStep.id && activeLandmark.id !== 'tree_of_knowledge' && !greeted.has(activeLandmark.id)) {
          if (!isStoryReading()) interactWith(activeLandmark);
        } else if (!activeLandmark && activeCharacter && activeCharacter.id === activeStep.id) {
          const gk = activeCharacter.id + (currentStage >= 4 ? ':after' : '');
          const d = Math.hypot(playerPos.x - activeCharacter.pos.x, playerPos.z - activeCharacter.pos.z);
          if (!greeted.has(gk) && d < Math.min(4.6, activeCharacter.radius) && !isStoryReading()) {
            interactWithCharacter(activeCharacter, false);
          }
        }
      }

      // 8. Update interact prompt: Active/Completed Story > Locked Step Hint > Fruit > Ride
      let promptText = activeLandmark ? activeLandmark.prompt : (activeCharacter ? activeCharacter.prompt : null);
      let promptRide = false;
      let promptFruit = false;
      let promptLocked = false;
      // Next step reached while the previous Scripture is still being read: gentle dimmed hint, no [E] action
      const nextStepIsTarget = activeStep && ((activeLandmark && activeLandmark.id === activeStep.id) || (activeCharacter && activeCharacter.id === activeStep.id));
      if (nextStepIsTarget && isStoryReading()) {
        promptText = 'Listening to current Scripture…';
        promptLocked = true;
      }
      if (!promptText && lockedNearbyStep && activeStep) {
        promptText = `Complete Step ${completedSteps + 1} first (${activeStep.title})`;
        promptLocked = true;
      }
      if (!promptText && fruit && fruit.getNearbyFruit()) {
        promptText = fruit.getFruitPrompt();
        promptFruit = true;
      }
      if (!promptText && ride) {
        if (ride.isMounted()) {
          promptText = 'Dismount';
          promptRide = true;
        } else {
          const rp = ride.getRidePrompt();
          if (rp) { promptText = rp; promptRide = true; }
        }
      }
      if (interactPromptEl) {
        interactPromptEl.classList.toggle('ride-prompt', promptRide);
        interactPromptEl.classList.toggle('fruit-prompt', promptFruit);
        interactPromptEl.classList.toggle('locked-prompt', promptLocked);
        const keyBadge = interactPromptEl.querySelector('.key-badge');
        if (keyBadge) keyBadge.textContent = promptRide && ride && ride.isMounted() ? 'F' : 'E';
        if (promptText && !modalOpen) {
          if (interactTextEl) interactTextEl.textContent = promptText;
          interactPromptEl.classList.remove('hidden');
        } else {
          interactPromptEl.classList.add('hidden');
        }
      }

      // 9. Update compass bar: points directly to the current active step
      if (activeStep) {
        const targetPos = getStepWorldPos(activeStep);
        if (targetPos) {
          const dist = Math.hypot(playerPos.x - targetPos.x, playerPos.z - targetPos.z);
          if (compassLabelEl) compassLabelEl.textContent = `Step ${completedSteps + 1}: ${activeStep.title}`;
          if (compassDistEl) compassDistEl.textContent = Math.round(dist) + 'm';
          const dx = targetPos.x - playerPos.x;
          const dz = targetPos.z - playerPos.z;
          const fwdX = -Math.sin(camYaw);
          const fwdZ = -Math.cos(camYaw);
          const rightX = Math.cos(camYaw);
          const rightZ = -Math.sin(camYaw);
          const dotF = dx * fwdX + dz * fwdZ;
          const dotR = dx * rightX + dz * rightZ;
          const relAngle = Math.atan2(dotR, dotF);
          if (compassArrowEl) compassArrowEl.style.transform = `rotate(${(relAngle * 180) / Math.PI - 90}deg)`;
        }
      } else {
        if (compassLabelEl) compassLabelEl.textContent = 'Garden of Eden';
        if (compassDistEl) compassDistEl.textContent = 'Free Roam';
        if (compassArrowEl) compassArrowEl.style.transform = 'rotate(-90deg)';
      }
    }
  };
}
