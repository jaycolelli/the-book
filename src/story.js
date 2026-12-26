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
      verse: '“And God said, ‘Let there be light,’ and there was light. God saw that the light was good, and he separated the light from the darkness.”',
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
      verse: '“A river watering the garden flowed from Eden; from there it was separated into four headwaters.”',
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
      verse: '“The land produced vegetation: plants bearing seed according to their kinds and trees bearing fruit with seed in it according to their kinds. And God saw that it was good.”',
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
      verse: '“God made the wild animals according to their kinds, the livestock according to their kinds, and all the creatures that move along the ground according to their kinds. And God saw that it was good.”',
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
      verse: '“The Lord God made all kinds of trees grow out of the ground—trees that were pleasing to the eye and good for food. In the middle of the garden were the tree of life and the tree of the knowledge of good and evil.”',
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
      body: 'Mist curls around the ancient boughs of the Tree of Knowledge of Good and Evil. A gleaming bronze-emerald serpent uncoils along the branch and whispers softly: “Did God really say you must not eat from any tree in the garden? You will not certainly die—your eyes will be opened, and you will be like God.”',
      verse: '“You will not certainly die,” the serpent said to the woman. “For God knows that when you eat from it your eyes will be opened, and you will be like God, knowing good and evil.”',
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

  function setModalOpen(open) {
    modalOpen = open;
    onModalToggle(open);
  }

  function updateJournalUI() {
    const unlocked = landmarks.filter((l) => l.discovered).length;
    journalCountEl.textContent = unlocked + '/' + landmarks.length;
    journalList.innerHTML = '';
    for (const lm of landmarks) {
      const div = document.createElement('div');
      div.className = 'journal-entry' + (lm.discovered ? '' : ' locked');
      div.innerHTML = lm.discovered
        ? `<div class="journal-entry-head"><span class="journal-entry-title">${lm.title}</span><span class="journal-entry-ref">${lm.ref}</span></div><div class="journal-entry-verse">${lm.verse}</div>`
        : `<div class="journal-entry-head"><span class="journal-entry-title">Undiscovered Passage</span><span class="journal-entry-ref">Explore Eden</span></div><div class="journal-entry-verse">Continue walking through the garden to unlock this chapter of Scripture.</div>`;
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

  function showStoryCard(cfg) {
    storyTag.textContent = cfg.tag;
    storyTitle.textContent = cfg.title;
    storyBody.textContent = cfg.body;
    storyVerse.textContent = cfg.verse;
    storyRef.textContent = cfg.ref;
    storyChoices.innerHTML = '';
    for (const ch of cfg.choices) {
      const btn = document.createElement('button');
      btn.className = ch.primary ? 'btn-primary' : 'btn-secondary';
      btn.textContent = ch.label;
      btn.onclick = ch.onClick;
      storyChoices.appendChild(btn);
    }
    storyModal.classList.remove('hidden');
    setModalOpen(true);
  }

  function closeStoryModal() {
    storyModal.classList.add('hidden');
    setModalOpen(false);
  }

  function triggerFallClimax() {
    sky.setMood('storm');
    audio.setMood('storm');
    showStoryCard({
      tag: 'GENESIS 3:6–8 · THE FALL',
      title: 'Shadow Over Eden',
      body: 'As the forbidden fruit is taken, a sudden chill sweeps across the garden. Golden skies darken with rolling storm clouds, distant thunder rumbles over the mountains, and the harmony of Eden is broken.',
      verse: '“Then the eyes of both of them were opened, and they realized they were naked... Then the man and his wife heard the sound of the Lord God as he was walking in the garden in the cool of the day, and they hid.”',
      ref: 'Genesis 3:7–8',
      choices: [
        {
          label: 'Hear the Voice of the Lord',
          primary: true,
          onClick: () => {
            audio.playDivineChord();
            sky.setMood('redemption');
            showStoryCard({
              tag: 'THE VOICE OF GOD · GENESIS 3:9, 15',
              title: '“Where Are You?”',
              body: 'Through the rolling clouds, the Lord God calls gently into the shadows: “Where are you?” Even as sorrow falls upon the garden, a golden shaft of grace breaks through the storm with the first promise of a Redeemer.',
              verse: '“But the Lord God called to the man, ‘Where are you?’ … And I will put enmity between you and the woman, and between your offspring and hers; he will crush your head, and you will strike his heel.”',
              ref: 'Genesis 3:9, 15',
              choices: [
                {
                  label: 'Look Toward the Breaking Light',
                  primary: true,
                  onClick: () => {
                    audio.setMood('redemption');
                    const lm = landmarks.find((l) => l.id === 'tree_of_knowledge');
                    if (lm) lm.discovered = true;
                    currentStage = 4;
                    updateQuestHUD();
                    storyModal.classList.add('hidden');
                    completeSummary.textContent = `Scripture Journal Unlocked: ${landmarks.filter((l) => l.discovered).length} / ${landmarks.length} Passages`;
                    completeModal.classList.remove('hidden');
                  }
                }
              ]
            });
          }
        }
      ]
    });
  }

  function interactWith(lm) {
    if (!lm) return;

    if (lm.id === 'tree_of_knowledge' && currentStage === 3) {
      showStoryCard({
        tag: lm.tag,
        title: lm.title,
        body: lm.body,
        verse: lm.verse,
        ref: lm.ref,
        choices: [
          {
            label: 'Remember God’s Command',
            primary: false,
            onClick: () => {
              showStoryCard({
                tag: 'GENESIS 3:6 · THE TURNING POINT',
                title: 'The Temptation Deepens',
                body: 'You recall God’s clear warning—yet the fruit gleams like ruby in the mist, pleasing to the eye and promising wisdom. In the true chronicle of Genesis, humanity reaches out and takes the fruit, changing history forever.',
                verse: '“When the woman saw that the fruit of the tree was good for food and pleasing to the eye, and also desirable for gaining wisdom, she took some and ate it. She also gave some to her husband, who was with her, and he ate it.”',
                ref: 'Genesis 3:6',
                choices: [
                  { label: 'Witness the Moment', primary: true, onClick: triggerFallClimax }
                ]
              });
            }
          },
          {
            label: 'Reach for the Fruit',
            primary: true,
            onClick: triggerFallClimax
          }
        ]
      });
      return;
    }

    audio.playDiscoveryChime();
    lm.discovered = true;

    const wondersFound = landmarks.filter((l) => l.stage === 1 && l.discovered).length;
    if (currentStage === 1 && wondersFound === 4) {
      currentStage = 2;
    } else if (currentStage === 2 && lm.id === 'tree_of_life') {
      currentStage = 3;
    }
    updateQuestHUD();

    showStoryCard({
      tag: lm.tag,
      title: lm.title,
      body: lm.body,
      verse: lm.verse,
      ref: lm.ref,
      choices: [
        {
          label: 'Continue Journey',
          primary: true,
          onClick: closeStoryModal
        }
      ]
    });
  }

  // Wire up Journal & Chapter Complete buttons
  document.getElementById('btn-journal').addEventListener('click', () => {
    if (modalOpen && journalModal.classList.contains('hidden')) return;
    const isHidden = journalModal.classList.contains('hidden');
    journalModal.classList.toggle('hidden', !isHidden);
    setModalOpen(isHidden);
  });
  document.getElementById('btn-close-journal').addEventListener('click', () => {
    journalModal.classList.add('hidden');
    setModalOpen(false);
  });
  document.getElementById('btn-explore').addEventListener('click', () => {
    completeModal.classList.add('hidden');
    sky.setMood('paradise');
    audio.setMood('paradise');
    setModalOpen(false);
  });
  document.getElementById('btn-open-journal-end').addEventListener('click', () => {
    completeModal.classList.add('hidden');
    journalModal.classList.remove('hidden');
    setModalOpen(true);
  });

  function interactWithCharacter(ch) {
    if (!ch || !ch.card) return;
    if (ch.kind === 'divine') {
      audio.playDivineChord();
    } else if (ch.kind === 'character') {
      audio.playDiscoveryChime();
    }
    showStoryCard({
      tag: ch.card.tag,
      title: ch.card.title,
      body: ch.card.body,
      verse: ch.card.verse,
      ref: ch.card.ref,
      choices: [
        {
          label: 'Continue Journey',
          primary: true,
          onClick: closeStoryModal,
        },
      ],
    });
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
    return false;
  }

  interactPromptEl.addEventListener('click', () => {
    triggerInteract();
  });

  window.addEventListener('keydown', (e) => {
    if (document.body.dataset.phase && document.body.dataset.phase !== 'playing') return;
    if (e.code === 'KeyE' && !modalOpen) {
      triggerInteract();
    }
    if (e.code === 'KeyJ') {
      if (storyModal.classList.contains('hidden') && completeModal.classList.contains('hidden')) {
        const isHidden = journalModal.classList.contains('hidden');
        journalModal.classList.toggle('hidden', !isHidden);
        setModalOpen(isHidden);
      }
    }
    if (e.code === 'Escape' && !journalModal.classList.contains('hidden')) {
      journalModal.classList.add('hidden');
      setModalOpen(false);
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
    getActivePrompt() {
      if (modalOpen) return null;
      if (activeLandmark) return activeLandmark.prompt;
      if (activeCharacter) return activeCharacter.prompt;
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

      // Update interact prompt
      const promptText = activeLandmark ? activeLandmark.prompt : (activeCharacter ? activeCharacter.prompt : null);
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
