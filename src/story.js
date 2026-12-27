import * as THREE from 'three';
import { getTerrainHeight, getRiverCenterX } from './terrain.js';

export function buildStorySystem(scene, audio, sky, characters, onModalToggle) {
  const wfX = getRiverCenterX(-54);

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
      title: 'The Tree of Life',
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
      title: 'The Choice in the Mist',
      prompt: 'Approach the Tree of Knowledge',
      pos: new THREE.Vector3(41, getTerrainHeight(41, -10), -10),
      body: 'Mist curls around the ancient boughs of the Tree of Knowledge of Good and Evil. A gleaming bronze-emerald serpent uncoils along the branch and whispers softly: “Did God really say, ‘You must not eat from any tree in the garden?’” … “You will not surely die” … “your eyes will be opened and you will be like God.”',
      verse: '“You will not surely die,” the serpent told the woman. “For God knows that in the day you eat of it, your eyes will be opened and you will be like God, knowing good and evil.”',
      ref: 'Genesis 3:4–5',
      color: 0xe6455c,
      discovered: false,
    },
  ];

  // Create subtle glowing 3D beacon rings & floating light crystals for each landmark
  const ringGeo = new THREE.RingGeometry(1.15, 1.45, 32);
  ringGeo.rotateX(-Math.PI / 2);
  const crystalGeo = new THREE.OctahedronGeometry(0.42, 0);
  const beamGeo = new THREE.CylinderGeometry(0.08, 0.55, 14, 12, 1, true);

  for (const lm of landmarks) {
    const g = new THREE.Group();
    g.position.set(lm.pos.x, lm.pos.y + 0.12, lm.pos.z);

    const ringMat = new THREE.MeshBasicMaterial({
      color: lm.color,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    g.add(ring);

    const crystalMat = new THREE.MeshStandardMaterial({
      color: lm.color,
      emissive: lm.color,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });
    const crystal = new THREE.Mesh(crystalGeo, crystalMat);
    crystal.position.y = 2.1;
    g.add(crystal);

    const beamMat = new THREE.MeshBasicMaterial({
      color: lm.color,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.y = 7.0;
    g.add(beam);

    scene.add(g);
    lm.beacon = { group: g, ring, crystal, beam, ringMat, beamMat };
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

  const storyModal = document.getElementById('story-modal');
  const storyTag = document.getElementById('story-tag');
  const storyTitle = document.getElementById('story-title');
  const storyBody = document.getElementById('story-body');
  const storyVerse = document.getElementById('story-verse');
  const storyRef = document.getElementById('story-ref');
  const storyChoices = document.getElementById('story-choices');

  const journalModal = document.getElementById('journal-modal');
  const journalList = document.getElementById('journal-list');
  const completeModal = document.getElementById('complete-modal');
  const completeSummary = document.getElementById('complete-summary');

  let currentStage = 1; // 1 = 4 Wonders, 2 = Tree of Life, 3 = Tree of Knowledge, 4 = Completed / Free Roam
  let activeLandmark = null;
  let activeCharacter = null;
  let beaconsEnabled = true;
  let modalOpen = false;
  const charJournal = [];
  let ride = null; // riding bridge (set by main): mounts, prompts, mount/dismount
  let fruit = null; // fruit bridge (set by main): nearby ripe fruit, prompt, pick & eat
  let epilogueLauncher = null; // wired by main.js to launch Genesis 3 Cinematic Epilogue
  let epiloguePromiseUnlocked = false; // auto-logs Genesis 3:15 in Scripture Journal

  function setModalOpen(open) {
    modalOpen = open;
    onModalToggle(open);
  }

  // Level 1 has 10 Journal points: the 6 landmarks (4 Creation Wonders +
  // Tree of Life + Tree of Knowledge) plus the 4 living characters
  // (Adam, Eve, God's Presence, the Serpent). Post-Fall repeat lines from the
  // same character never add a second point, so the count tops out at 10/10.
  const JOURNAL_TOTAL = 10;
  const JOURNAL_CHARACTERS = ['npc_adam', 'npc_eve', 'god_presence', 'serpent_whisper'];
  function journalCharacterId(key) {
    if (!key) return null;
    if (key.startsWith('npc_adam')) return 'npc_adam';
    if (key.startsWith('npc_eve')) return 'npc_eve';
    if (key.startsWith('god_presence')) return 'god_presence';
    if (key.startsWith('serpent') || key.startsWith('climax_serpent')) return 'serpent_whisper';
    return null;
  }
  function getJournalUnlockedCount() {
    const found = new Set();
    for (const lm of landmarks) if (lm.discovered) found.add('lm:' + lm.id);
    for (const k of journaledChars) {
      const id = journalCharacterId(k);
      if (id) found.add('ch:' + id);
    }
    return Math.min(JOURNAL_TOTAL, found.size);
  }

  function updateJournalUI() {
    journalCountEl.textContent = getJournalUnlockedCount() + '/' + JOURNAL_TOTAL;
    journalList.innerHTML = '';
    for (const lm of landmarks) {
      const div = document.createElement('div');
      div.className = 'journal-entry' + (lm.discovered ? '' : ' locked');
      div.innerHTML = lm.discovered
        ? `<div class="journal-entry-head"><span class="journal-entry-title">${lm.title}</span><span class="journal-entry-ref">${lm.ref}</span></div><div class="journal-entry-verse">${lm.verse}</div>`
        : `<div class="journal-entry-head"><span class="journal-entry-title">Undiscovered Passage</span><span class="journal-entry-ref">Explore Eden</span></div><div class="journal-entry-verse">Continue walking through the garden to unlock this chapter of Scripture.</div>`;
      journalList.appendChild(div);
    }
    const unlockedCharIds = new Set();
    for (const k of journaledChars) {
      const id = journalCharacterId(k);
      if (id) unlockedCharIds.add(id);
    }
    for (const cj of charJournal) {
      const div = document.createElement('div');
      div.className = 'journal-entry';
      div.innerHTML = `<div class="journal-entry-head"><span class="journal-entry-title">${cj.title}</span><span class="journal-entry-ref">${cj.ref}</span></div><div class="journal-entry-verse">${cj.verse}</div>`;
      journalList.appendChild(div);
    }
    const CHAR_SLOTS = [
      { id: 'npc_adam', title: 'Undiscovered Encounter — Adam', hint: 'Speak with Adam in the Garden of Eden.' },
      { id: 'npc_eve', title: 'Undiscovered Encounter — Eve', hint: 'Speak with Eve in the Garden of Eden.' },
      { id: 'god_presence', title: "Undiscovered Encounter — God's Presence", hint: "Approach God's Presence at the Sanctuary Overlook in Eden." },
      { id: 'serpent_whisper', title: 'Undiscovered Encounter — The Serpent', hint: 'Visit the eastern glade near the Tree of Knowledge in Eden.' },
    ];
    for (const slot of CHAR_SLOTS) {
      if (unlockedCharIds.has(slot.id)) continue;
      const div = document.createElement('div');
      div.className = 'journal-entry locked';
      div.innerHTML = `<div class="journal-entry-head"><span class="journal-entry-title">${slot.title}</span><span class="journal-entry-ref">Explore Eden</span></div><div class="journal-entry-verse">${slot.hint}</div>`;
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
    const wondersFound = landmarks.filter((l) => l.stage === 1 && l.discovered).length;
    if (currentStage === 1) {
      questTitleEl.textContent = 'Behold Creation';
      questSubEl.textContent = `Discover the 4 Living Wonders of Eden (${wondersFound} / 4)`;
    } else if (currentStage === 2) {
      questTitleEl.textContent = 'The Tree of Life';
      questSubEl.textContent = 'Return to the radiant Tree of Life at the heart of the sanctuary';
    } else if (currentStage === 3) {
      questTitleEl.textContent = 'The Choice in the Mist';
      questSubEl.textContent = 'Walk into the eastern glade toward the Tree of Knowledge';
    } else {
      questTitleEl.textContent = 'Chapter I Complete · Free Roam';
      questSubEl.textContent = 'Explore the sunlit Garden of Eden at your own pace';
    }
    updateJournalUI();
  }

  // ===== Spoken encounters (no blocking popups) =====
  // Every encounter plays a real voice clip that reads the Genesis Scripture
  // aloud, with nature / animal / water soundscapes mixed underneath, while a
  // soft non-blocking caption strip at the bottom shows who is speaking.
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
  let speakingKey = null;     // encounter currently being spoken
  let climaxRunning = false;  // Genesis 3 sequence in progress
  let climaxToken = 0;
  const greeted = new Set();  // characters/landmarks already auto-voiced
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
      // Prefer breaking cleanly after sentence-ending punctuation once chunk has substance
      if (cur.length >= 28 && /[.!?;:][’”'"]*$/.test(cur)) {
        chunks.push(cur);
        cur = '';
      }
    }
    if (cur) {
      if (chunks.length && cur.length < 18 && (chunks[chunks.length - 1].length + 1 + cur.length) <= maxChars + 14) {
        chunks[chunks.length - 1] += ' ' + cur;
      } else {
        chunks.push(cur);
      }
    }
    return chunks;
  }

  function showCaption(line) {
    if (!captionEl) return;
    if (captionHideTimer) { clearTimeout(captionHideTimer); captionHideTimer = null; }
    clearCaptionChunks();
    captionSpeakerEl.textContent = line.speaker;
    const isNarrow = window.innerWidth <= 680;
    const chunks = splitSubtitleChunks(line.text, isNarrow ? 58 : 88);
    captionTextEl.textContent = chunks[0] || line.text;
    captionEl.classList.remove('hidden');
    void captionEl.offsetWidth;
    captionEl.classList.add('visible');
    document.body.classList.add('voice-speaking');

    if (chunks.length > 1) {
      // Advance movie-style 1-2 line subtitle chunks at natural narration pace (~2.65 words/sec)
      let elapsedMs = 0;
      for (let i = 0; i < chunks.length - 1; i++) {
        const wordCount = Math.max(3, chunks[i].split(/\s+/).length);
        const holdMs = Math.max(1900, Math.round(wordCount * 385));
        elapsedMs += holdMs;
        const nextText = chunks[i + 1];
        const tid = setTimeout(() => {
          captionTextEl.textContent = nextText;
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

  // Speak a line in-world. onDone(interrupted) runs when the clip ends.
  function speak(key, onDone) {
    const line = LINES[key];
    if (!line) { if (onDone) onDone(false); return; }
    speakingKey = key;
    showCaption(line);
    const url = VOICE_BASE + line.file + '?v=18';
    if (audio.playVoice) {
      audio.playVoice(url, (name, interrupted) => {
        // An interrupted clip was replaced by a newer line, which owns the caption now
        if (interrupted) return;
        if (speakingKey === key) speakingKey = null;
        hideCaption();
        if (onDone) onDone(interrupted);
      }, key);
    } else {
      setTimeout(() => { speakingKey = null; hideCaption(); if (onDone) onDone(false); }, 10000);
    }
  }

  function discoverLandmark(lm) {
    const wasNew = !lm.discovered;
    lm.discovered = true;
    const wondersFound = landmarks.filter((l) => l.stage === 1 && l.discovered).length;
    if (currentStage === 1 && wondersFound === 4) {
      currentStage = 2;
    } else if (currentStage === 2 && lm.id === 'tree_of_life') {
      currentStage = 3;
    }
    updateQuestHUD();
    if (wasNew) showJournalPill('Journal Updated · ' + lm.ref);
  }

  function startClimax() {
    if (climaxRunning) return;
    climaxRunning = true;
    const token = ++climaxToken;
    const alive = () => token === climaxToken;
    // The Serpent speaks Genesis 3:4–5 while storm clouds begin to gather
    sky.setMood('storm');
    // The Genesis 3 climax is the Serpent's story moment: record the Serpent's
    // Journal passage if the early whisper (Genesis 3:1) was never heard.
    if (![...journaledChars].some((k) => journalCharacterId(k) === 'serpent_whisper')) {
      journaledChars.add('serpent_whisper');
      charJournal.push({
        key: 'serpent_whisper',
        title: 'A Whisper in the Mist',
        tag: 'THE SERPENT · GENESIS 3:1',
        verse: LINES.serpent_whisper.text,
        ref: 'Genesis 3:1',
      });
      updateJournalUI();
    }
    speak('climax_serpent', (interrupted) => {
      if (!alive() || interrupted) return;
      // Genesis 3:6 — the narrator tells of the fruit being taken as thunder rolls
      audio.setMood('storm');
      // Genesis 3:6–7 — the glory of Eden's innocence fades; Adam & Eve's
      // radiant garments of light gently give way to woven fig leaves.
      if (characters && characters.setFallen) characters.setFallen(true);
      speak('climax_fall', (interrupted2) => {
        if (!alive() || interrupted2) return;
        // Distant thunder, then the Voice of the Lord: "Where are you?" and the Promise
        sky.setMood('redemption');
        audio.playDivineChord();
        speak('climax_god', (interrupted3) => {
          if (!alive() || interrupted3) return;
          audio.setMood('redemption');
          const lm = landmarks.find((l) => l.id === 'tree_of_knowledge');
          if (lm && !lm.discovered) {
            lm.discovered = true;
            showJournalPill('Journal Updated · ' + lm.ref);
          }
          currentStage = 4;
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
    if (![...journaledChars].some((k) => journalCharacterId(k) === 'serpent_whisper')) {
      journaledChars.add('serpent_whisper');
      charJournal.push({
        key: 'serpent_whisper',
        title: 'A Whisper in the Mist',
        tag: 'THE SERPENT · GENESIS 3:1',
        verse: LINES.serpent_whisper.text,
        ref: 'Genesis 3:1',
      });
    }
    const lm = landmarks.find((l) => l.id === 'tree_of_knowledge');
    if (lm && !lm.discovered) lm.discovered = true;
    epiloguePromiseUnlocked = true;
    currentStage = 4;
    climaxRunning = false;
    updateQuestHUD();
    updateJournalUI();
    showJournalPill('Journal Updated · Genesis 3:15');
    completeSummary.textContent = 'Scripture Journal Unlocked: ' + getJournalUnlockedCount() + ' / ' + JOURNAL_TOTAL + ' Passages (+ Genesis 3:15 Epilogue)';
    completeModal.classList.remove('hidden');
    setModalOpen(true);
  }

  function restoreBrightEden() {
    if (sky && sky.setMood) sky.setMood('paradise');
    if (audio && audio.setMood) audio.setMood('paradise');
    if (characters && characters.setFallen) characters.setFallen(false, true);
  }

  function interactWith(lm) {
    if (!lm || climaxRunning) return;
    greeted.add(lm.id);
    if (lm.id === 'tree_of_knowledge') {
      if (currentStage === 3) {
        if (epilogueLauncher) epilogueLauncher();
        else startClimax();
      }
      return;
    }
    audio.playDiscoveryChime();
    discoverLandmark(lm);
    speak(lm.id);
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
    if (!ch || climaxRunning) return;
    const key = characterLineKey(ch);
    if (!key) return;
    greeted.add(ch.id + (currentStage >= 4 ? ':after' : ''));
    if (speakingKey === key && !manual) return;
    if (ch.kind === 'divine') {
      audio.playDivineChord();
    } else if (ch.kind === 'character') {
      audio.playDiscoveryChime();
    }
    // Quietly save the character's Scripture to the Journal
    if (ch.card && !journaledChars.has(key)) {
      journaledChars.add(key);
      charJournal.push({ key, title: ch.card.title, tag: ch.card.tag, verse: ch.card.verse, ref: ch.card.ref });
      updateJournalUI();
      showJournalPill('Journal Updated · ' + ch.card.ref);
    }
    speak(key);
  }

  function triggerInteract() {
    if (modalOpen) return false;
    if (activeLandmark) {
      interactWith(activeLandmark);
      return true;
    }
    if (activeCharacter) {
      interactWithCharacter(activeCharacter);
      return true;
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

  interactPromptEl.addEventListener('click', () => {
    triggerInteract();
  });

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
      journalModal.classList.add('hidden');
      controlsModal.classList.remove('hidden');
      setModalOpen(true);
    } else {
      controlsModal.classList.add('hidden');
      setModalOpen(!journalModal.classList.contains('hidden') || !completeModal.classList.contains('hidden'));
    }
  }

  if (btnControls) {
    btnControls.addEventListener('click', () => {
      if (!completeModal.classList.contains('hidden')) return;
      toggleControlsModal();
    });
  }
  if (btnCloseControls) {
    btnCloseControls.addEventListener('click', () => toggleControlsModal(false));
  }

  const btnCloseJournal = document.getElementById('btn-close-journal');
  if (btnCloseJournal) {
    btnCloseJournal.addEventListener('click', () => {
      journalModal.classList.add('hidden');
      setModalOpen(false);
    });
  }

  const btnExplore = document.getElementById('btn-explore');
  if (btnExplore) {
    btnExplore.addEventListener('click', () => {
      completeModal.classList.add('hidden');
      restoreBrightEden();
      setModalOpen(false);
    });
  }

  const btnReplayEpilogue = document.getElementById('btn-replay-epilogue');
  if (btnReplayEpilogue) {
    btnReplayEpilogue.addEventListener('click', () => {
      completeModal.classList.add('hidden');
      setModalOpen(false);
      if (epilogueLauncher) epilogueLauncher();
    });
  }

  // Unified Map & Scripture modal handles #btn-open-journal-end and KeyJ

  window.addEventListener('keydown', (e) => {
    if (document.body.dataset.phase && document.body.dataset.phase !== 'playing') return;
    if (document.body.classList.contains('map-open')) return; // Level Map handles its own keys
    if (e.code === 'KeyE' && !modalOpen) {
      triggerInteract();
    }
    if (e.code === 'KeyF' && !modalOpen) {
      triggerDismount();
    }
    // KeyJ handled by unified Map & Scripture modal
    if ((e.code === 'KeyH' || e.key === '?') && completeModal.classList.contains('hidden')) {
      toggleControlsModal();
    }
    if (e.code === 'Escape') {
      if (controlsModal && !controlsModal.classList.contains('hidden')) {
        toggleControlsModal(false);
      } else if (!journalModal.classList.contains('hidden')) {
        journalModal.classList.add('hidden');
        setModalOpen(false);
      }
    }
  });

  updateQuestHUD();

  return {
    isModalOpen() { return modalOpen; },
    getStage() { return currentStage; },
    setBeaconsVisible(v) {
      beaconsEnabled = v;
      if (!v) {
        for (const lm of landmarks) lm.beacon.group.visible = false;
      }
    },
    triggerInteract,
    triggerDismount,
    setRideBridge(bridge) { ride = bridge; },
    setFruitBridge(bridge) { fruit = bridge; },
    setEpilogueLauncher(fn) { epilogueLauncher = fn; },
    completeChapterFromEpilogue,
    restoreBrightEden,
    hasEpiloguePromise() { return epiloguePromiseUnlocked; },
    getJournalCount() { return getJournalUnlockedCount(); },
    getJournalTotal() { return JOURNAL_TOTAL; },
    getSpeakingKey() { return speakingKey; },
    isClimaxRunning() { return climaxRunning; },
    getLandmarks() { return landmarks.map((l) => ({ id: l.id, x: l.pos.x, z: l.pos.z, discovered: l.discovered, stage: l.stage })); },
    // Level Map: the 10 Level 1 points at their world (x, z), with accomplished state
    getMapPoints() {
      const friendly = {
        light: 'Let There Be Light',
        waters: 'The Living Waters',
        earth: 'The Lush Earth',
        creatures: 'The Living Creatures',
        tree_of_life: 'Tree of Life',
        tree_of_knowledge: 'Tree of Knowledge',
      };
      const pts = landmarks.map((lm) => ({
        id: lm.id,
        kind: 'landmark',
        name: friendly[lm.id] || lm.title,
        ref: lm.discovered ? lm.ref : 'Explore Eden',
        verse: lm.discovered ? lm.verse : '',
        x: lm.pos.x,
        z: lm.pos.z,
        done: !!lm.discovered,
      }));
      const has = (id) => [...journaledChars].some((k) => journalCharacterId(k) === id);
      const savedRef = (id, fallback) => {
        const cj = charJournal.find((c) => journalCharacterId(c.key) === id && c.ref);
        return cj ? cj.ref : fallback;
      };
      const savedVerse = (id) => {
        const cj = charJournal.find((c) => journalCharacterId(c.key) === id && c.verse);
        return cj ? cj.verse : '';
      };
      const adamP = characters && characters.adam ? characters.adam.root.position : { x: 7.2, z: 12.2 };
      const eveP = characters && characters.eve ? characters.eve.root.position : { x: 10.6, z: 7.6 };
      const godP = characters && characters.godPresence ? characters.godPresence.pos : { x: 0, z: -11.5 };
      pts.push({ id: 'npc_adam', kind: 'character', name: 'Adam', ref: has('npc_adam') ? savedRef('npc_adam', 'Genesis 2:20') : 'Explore Eden', verse: has('npc_adam') ? savedVerse('npc_adam') : '', x: adamP.x, z: adamP.z, done: has('npc_adam') });
      pts.push({ id: 'npc_eve', kind: 'character', name: 'Eve', ref: has('npc_eve') ? savedRef('npc_eve', 'Genesis 2:18') : 'Explore Eden', verse: has('npc_eve') ? savedVerse('npc_eve') : '', x: eveP.x, z: eveP.z, done: has('npc_eve') });
      pts.push({ id: 'god_presence', kind: 'character', name: "God's Presence", ref: has('god_presence') ? savedRef('god_presence', 'Genesis 2:15–17') : 'Explore Eden', verse: has('god_presence') ? savedVerse('god_presence') : '', x: godP.x, z: godP.z, done: has('god_presence') });
      pts.push({ id: 'serpent_whisper', kind: 'character', name: 'The Serpent', ref: has('serpent_whisper') ? savedRef('serpent_whisper', 'Genesis 3:1') : 'Explore Eden', verse: has('serpent_whisper') ? savedVerse('serpent_whisper') : '', x: 46, z: -10, done: has('serpent_whisper') });
      return pts;
    },
    getMapProgress() { return { done: getJournalUnlockedCount(), total: JOURNAL_TOTAL }; },
    hasStoryTarget() { return !!(activeLandmark || activeCharacter); },
    getActivePrompt() {
      if (modalOpen) return null;
      if (activeLandmark) return activeLandmark.prompt;
      if (activeCharacter) return activeCharacter.prompt;
      if (fruit && fruit.getNearbyFruit()) return fruit.getFruitPrompt();
      if (ride) {
        if (ride.isMounted()) return 'Dismount';
        const rp = ride.getRidePrompt();
        if (rp) return rp;
      }
      return null;
    },
    update(dt, elapsed, playerPos, camYaw) {
      // Animate beacons & visibility based on stage
      let nearestGoal = null;
      let nearestGoalDist = Infinity;
      activeLandmark = null;
      activeCharacter = null;

      for (const lm of landmarks) {
        const activeForStage =
          (lm.stage === 1 && !lm.discovered) ||
          (lm.stage === 2 && currentStage === 2 && !lm.discovered) ||
          (lm.stage === 3 && currentStage === 3 && !lm.discovered);

        lm.beacon.group.visible = beaconsEnabled && activeForStage;
        if (activeForStage) {
          lm.beacon.crystal.rotation.y = elapsed * 1.6;
          lm.beacon.crystal.position.y = 2.0 + Math.sin(elapsed * 2.4) * 0.25;
          const s = 1.0 + Math.sin(elapsed * 2.8) * 0.1;
          lm.beacon.ring.scale.set(s, s, s);

          const dist = Math.hypot(playerPos.x - lm.pos.x, playerPos.z - lm.pos.z);
          if (dist < nearestGoalDist) {
            nearestGoalDist = dist;
            nearestGoal = lm;
          }
          if (dist < 6.2) {
            activeLandmark = lm;
          }
        }
      }

      // Revisit a discovered landmark: allow pressing E to hear its Scripture again
      if (!activeLandmark) {
        let bestD = Infinity;
        for (const lm of landmarks) {
          if (!lm.discovered || lm.id === 'tree_of_knowledge') continue;
          const d = Math.hypot(playerPos.x - lm.pos.x, playerPos.z - lm.pos.z);
          if (d < 6.2 && d < bestD) { bestD = d; activeLandmark = lm; }
        }
      }

      // Check living characters (Adam, Eve, God's Presence, Serpent) if no landmark is closer
      if (!activeLandmark && characters) {
        let bestDist = Infinity;
        for (const ch of characters.getInteractables(currentStage)) {
          const d = Math.hypot(playerPos.x - ch.pos.x, playerPos.z - ch.pos.z);
          if (d < ch.radius && d < bestDist) {
            bestDist = d;
            activeCharacter = ch;
          }
        }
      }

      // Auto-voice on arrival (first time only); player keeps full control
      if (!modalOpen && !climaxRunning) {
        if (activeLandmark && activeLandmark.id !== 'tree_of_knowledge' && !greeted.has(activeLandmark.id)) {
          if (!speakingKey) interactWith(activeLandmark);
        } else if (!activeLandmark && activeCharacter) {
          const gk = activeCharacter.id + (currentStage >= 4 ? ':after' : '');
          const d = Math.hypot(playerPos.x - activeCharacter.pos.x, playerPos.z - activeCharacter.pos.z);
          if (!greeted.has(gk) && d < Math.min(4.6, activeCharacter.radius) && !speakingKey) {
            interactWithCharacter(activeCharacter, false);
          }
        }
      }

      // Update interact prompt: Story Landmark/Character > Fruit > Ride
      let promptText = activeLandmark ? activeLandmark.prompt : (activeCharacter ? activeCharacter.prompt : null);
      let promptRide = false;
      let promptFruit = false;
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
      interactPromptEl.classList.toggle('ride-prompt', promptRide);
      interactPromptEl.classList.toggle('fruit-prompt', promptFruit);
      const keyBadge = interactPromptEl.querySelector('.key-badge');
      if (keyBadge) keyBadge.textContent = promptRide && ride && ride.isMounted() ? 'F' : 'E';
      if (promptText && !modalOpen) {
        interactTextEl.textContent = promptText;
        interactPromptEl.classList.remove('hidden');
      } else {
        interactPromptEl.classList.add('hidden');
      }

      // Update compass bar
      if (nearestGoal) {
        compassLabelEl.textContent = nearestGoal.title;
        compassDistEl.textContent = Math.round(nearestGoalDist) + 'm';
        const dx = nearestGoal.pos.x - playerPos.x;
        const dz = nearestGoal.pos.z - playerPos.z;
        // Camera forward direction is (-sin(camYaw), -cos(camYaw))
        const fwdX = -Math.sin(camYaw);
        const fwdZ = -Math.cos(camYaw);
        const rightX = Math.cos(camYaw);
        const rightZ = -Math.sin(camYaw);
        const dotF = dx * fwdX + dz * fwdZ;
        const dotR = dx * rightX + dz * rightZ;
        const relAngle = Math.atan2(dotR, dotF); // 0 = straight ahead
        compassArrowEl.style.transform = `rotate(${(relAngle * 180) / Math.PI - 90}deg)`;
      } else {
        compassLabelEl.textContent = 'Garden of Eden';
        compassDistEl.textContent = 'Free Roam';
        compassArrowEl.style.transform = 'rotate(-90deg)';
      }
    }
  };
}
