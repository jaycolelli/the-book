// ============================================================================
// THE BOOK — Signature Playable Trials Engine (All 40 Levels)
// 5 Archetypes: sling_aim · shofar_rhythm · shepherd_gather · storm_dash · scripture_seal
// ============================================================================

import * as THREE from 'three';
import {
  getLevelMastery,
  markTrialComplete,
  playMasteryChime,
  showMasteryToast,
  formatStarsHtml,
} from './mastery.js?v=37';

// Custom-named, story-matched Signature Playable Trial for every level 1..40
export const LEVEL_TRIALS = {
  // Era I: Creation & The Ancient World
  1: { type: 'shepherd_gather', title: 'Tend the Garden of Eden', ref: 'Genesis 2:15', flavor: 'Walk or ride through 5 sunlit groves of Eden to tend the garden before sundown.', targetCount: 5, timeLimit: 45, beaconLabel: 'Grove' },
  2: { type: 'shepherd_gather', title: "Gather Abel's Flock", ref: 'Genesis 4:2', flavor: 'Herd 5 scattered grazing points across the valley east of Eden before dusk.', targetCount: 5, timeLimit: 45, beaconLabel: 'Flock' },
  3: { type: 'shepherd_gather', title: 'Guide Two-by-Two to the Ark', ref: 'Genesis 7:8–9', flavor: 'Guide 5 animal pairs across the valley toward the Ark ramp before the storm breaks!', targetCount: 5, timeLimit: 45, beaconLabel: 'Pair' },
  4: { type: 'storm_dash', title: 'Roads of Shinar', ref: 'Genesis 11:8–9', flavor: 'Race sequentially through 5 golden highway gates across the Plain of Shinar!', targetCount: 5, timeLimit: 40, gateLabel: 'Gate' },

  // Era II: Job & The Patriarchs
  5: {
    type: 'scripture_seal', title: 'Steadfast Faith of Job', ref: 'Book of Job', flavor: 'Answer 3 trials of faith from the Book of Job with steadfast wisdom.',
    questions: [
      { q: 'When Job lost his flocks and family in the Land of Uz, what did he declare?', opts: ['"The LORD gave and the LORD has taken away; blessed be the name of the LORD."', '"Let us flee to Egypt and never return."', '"Build a tower to reach the clouds."'], ans: 0 },
      { q: 'From what awe-inspiring wonder did the LORD finally speak to Job?', opts: ['A quiet well in Hebron', 'A mighty whirlwind', 'A golden trumpet'], ans: 1 },
      { q: 'After Job prayed for his friends, how did the LORD restore his fortunes?', opts: ['With half of what he had before', 'With twice as much as he had before', 'With a stone palace in Babylon'], ans: 1 },
    ],
  },
  6: { type: 'sling_aim', title: 'Count the Stars', ref: 'Genesis 15:5', flavor: 'Align your sight with 3 radiant promise stars in the night sky of Canaan.', actionLabel: 'Align Star', hitsNeeded: 3 },
  7: { type: 'shepherd_gather', title: "Moriah's Offering", ref: 'Genesis 22:8–13', flavor: 'Gather the 5 firewood and altar markers on the slopes of Moriah in time.', targetCount: 5, timeLimit: 45, beaconLabel: 'Marker' },
  8: { type: 'shepherd_gather', title: "Jacob's Flocks", ref: 'Genesis 30:43', flavor: 'Gather 5 grazing pastures around Bethel and Peniel before nightfall.', targetCount: 5, timeLimit: 45, beaconLabel: 'Pasture' },
  9: {
    type: 'scripture_seal', title: "Joseph's Dreams", ref: 'Genesis 37–40', flavor: 'Discern 3 key moments from Joseph’s journey from Dothan to Egypt.',
    questions: [
      { q: 'What gift did Jacob give his favored son Joseph?', opts: ['A bronze chariot', 'A richly ornamented robe', 'A cedar harp'], ans: 1 },
      { q: 'In Joseph’s first dream, what bowed down to his sheaf in the field?', opts: ['Eleven stars of the sea', 'His brothers’ sheaves of grain', 'Seven golden pillars'], ans: 1 },
      { q: 'While in the royal prison in Egypt, whose dreams did Joseph interpret?', opts: ['The cupbearer and the baker', 'Two Roman centurions', 'The builders of Jericho'], ans: 0 },
    ],
  },
  10: {
    type: 'scripture_seal', title: 'Grain of Egypt', ref: 'Genesis 41–50', flavor: 'Test your wisdom on Pharaoh’s dreams and Joseph’s forgiving leadership.',
    questions: [
      { q: 'What did Pharaoh’s seven fat cows and seven thin cows foretell?', opts: ['Seven years of abundance followed by seven years of famine', 'Seven plagues followed by seven storms', 'Seven kings followed by seven judges'], ans: 0 },
      { q: 'What did Joseph tell his brothers about their past betrayal?', opts: ['"You meant evil against me, but God intended it for good."', '"Never speak my name in Canaan again."', '"Leave Egypt before the Nile floods."'], ans: 0 },
      { q: 'In which fertile region of Egypt did Jacob’s family settle?', opts: ['The Plain of Shinar', 'The Land of Goshen', 'The Valley of Elah'], ans: 1 },
    ],
  },

  // Era III: Exodus & The Law
  11: { type: 'sling_aim', title: 'Staff of Horeb', ref: 'Exodus 4:2–4', flavor: 'Steady your hand and raise the Staff of Horeb 3 times on the golden mark!', actionLabel: 'Raise Staff', hitsNeeded: 3 },
  12: { type: 'storm_dash', title: 'Night of the Passover', ref: 'Exodus 12:11–13', flavor: 'Sprint through 5 doorway markers across Goshen before midnight!', targetCount: 5, timeLimit: 40, gateLabel: 'Doorway' },
  13: { type: 'storm_dash', title: 'Red Sea Seabed Sprint', ref: 'Exodus 14:21–22', flavor: 'Dash through 5 golden gates across the parted Red Sea seabed before the waters close!', targetCount: 5, timeLimit: 40, gateLabel: 'Gate' },
  14: { type: 'shofar_rhythm', title: 'Thunder on Sinai', ref: 'Exodus 19:16–19', flavor: 'Answer the growing trumpet blast on Mount Sinai — hit the golden beat 5 times!', actionLabel: 'Sound Blast', hitsNeeded: 5 },
  15: { type: 'shofar_rhythm', title: 'Tabernacle Worship', ref: 'Exodus 40:34', flavor: 'Sound the silver trumpets of the sanctuary on 5 golden beats!', actionLabel: 'Sound Trumpet', hitsNeeded: 5 },
  16: { type: 'storm_dash', title: 'March to Mount Nebo', ref: 'Deuteronomy 34:1', flavor: 'Race through 5 desert trail gates to the overlook of the Promised Land!', targetCount: 5, timeLimit: 40, gateLabel: 'Trail Gate' },

  // Era IV: Promised Land & Judges
  17: { type: 'shofar_rhythm', title: 'Shofar Around Jericho', ref: 'Joshua 6:4–20', flavor: 'Sound the ram’s horn on 5 golden beats as Israel marches around Jericho!', actionLabel: 'Sound Shofar', hitsNeeded: 5 },
  18: { type: 'sling_aim', title: 'Sun Over Gibeon', ref: 'Joshua 10:12–13', flavor: 'Lock Joshua’s command onto the golden zenith 3 times over the Valley of Aijalon!', actionLabel: 'Hold Sun', hitsNeeded: 3 },
  19: { type: 'sling_aim', title: "Gideon's 300 Signal", ref: 'Judges 7:19–20', flavor: 'Time the clay-pitcher torch signal 3 times on the exact golden mark!', actionLabel: 'Flash Torch', hitsNeeded: 3 },
  20: { type: 'sling_aim', title: "Samson's Strength", ref: 'Judges 16:28–30', flavor: 'Channel Samson’s strength and strike the golden sweet spot 3 times!', actionLabel: 'Strike', hitsNeeded: 3 },
  21: { type: 'shepherd_gather', title: "Ruth's Barley Harvest", ref: 'Ruth 2:2–17', flavor: 'Glean 5 golden barley sheaves across the fields of Bethlehem before dusk!', targetCount: 5, timeLimit: 45, beaconLabel: 'Sheaf' },
  22: { type: 'storm_dash', title: 'Messenger of Shiloh', ref: '1 Samuel 3:4–10', flavor: 'Carry the word of the LORD swiftly through 5 gates around Shiloh!', targetCount: 5, timeLimit: 40, gateLabel: 'Gate' },

  // Era V: The Kingdom of Israel
  23: { type: 'shepherd_gather', title: "Shepherd's Watch", ref: '1 Samuel 16:11', flavor: 'Protect and gather 5 hillside sheep beacons around Bethlehem!', targetCount: 5, timeLimit: 45, beaconLabel: 'Flock' },
  24: { type: 'sling_aim', title: "David's Sling at Elah", ref: '1 Samuel 17:48–49', flavor: 'Whirl David’s sling and release on the shrinking golden sweet spot 3 times!', actionLabel: 'Release Stone', hitsNeeded: 3 },
  25: { type: 'shofar_rhythm', title: "David's Golden Harp", ref: 'Psalm 23 · 2 Samuel 6', flavor: 'Pluck the golden harp strings on 5 radiant beats of praise!', actionLabel: 'Pluck Harp', hitsNeeded: 5 },
  26: {
    type: 'scripture_seal', title: 'Wisdom of Solomon', ref: '1 Kings 3–10', flavor: 'Answer 3 royal questions from the reign of King Solomon.',
    questions: [
      { q: 'When God appeared to Solomon at Gibeon, what did the young king ask for?', opts: ['A discerning heart to govern the people wisely', 'A fleet of iron warships', 'Conquest over Babylon'], ans: 0 },
      { q: 'What famous cedar-and-gold house did Solomon build on Mount Moriah?', opts: ['The Ark of Noah', 'The Great Temple of the LORD', 'The Lighthouse of Tyre'], ans: 1 },
      { q: 'Which distant ruler traveled to Jerusalem to test Solomon with hard questions?', opts: ['The Queen of Sheba', 'King Cyrus of Persia', 'Caesar Augustus'], ans: 0 },
    ],
  },
  27: {
    type: 'scripture_seal', title: 'Proverbs of the Wise', ref: 'Proverbs & Ecclesiastes', flavor: 'Complete 3 timeless sayings from Israel’s Wisdom Books.',
    questions: [
      { q: 'According to Proverbs 1:7, what is the beginning of knowledge?', opts: ['The fear of the LORD', 'The wealth of kings', 'The speed of chariots'], ans: 0 },
      { q: 'According to Proverbs 3:5, how should you trust in the LORD?', opts: ['With all your heart, and lean not on your own understanding', 'Only when the harvest is full', 'By counting the stars at noon'], ans: 0 },
      { q: 'What famous phrase opens Ecclesiastes chapter 3?', opts: ['"To everything there is a season, and a time for every purpose under heaven."', '"In the beginning God created the heavens and the earth."', '"The LORD is my shepherd; I shall not want."'], ans: 0 },
    ],
  },
  28: { type: 'storm_dash', title: "Watchman's Ride", ref: '1 Kings 12:16–20', flavor: 'Ride through 5 border watchtower gates across the Divided Kingdom!', targetCount: 5, timeLimit: 40, gateLabel: 'Watch Gate' },

  // Era VI: Prophets & Exile
  29: { type: 'shofar_rhythm', title: 'Fire on Mount Carmel', ref: '1 Kings 18:36–38', flavor: 'Sound Elijah’s prayer call on 5 golden beats upon Mount Carmel!', actionLabel: 'Call to Heaven', hitsNeeded: 5 },
  30: { type: 'storm_dash', title: 'Road to Nineveh', ref: 'Jonah 3:3–5', flavor: 'Carry Jonah’s warning swiftly through 5 gates of Nineveh before time runs out!', targetCount: 5, timeLimit: 40, gateLabel: 'City Gate' },
  31: {
    type: 'scripture_seal', title: 'Scroll of Isaiah', ref: 'Book of Isaiah', flavor: 'Answer 3 prophetic questions from the Scroll of Isaiah.',
    questions: [
      { q: 'When the LORD asked "Whom shall I send?", how did Isaiah answer?', opts: ['"Here am I. Send me!"', '"Send my brother instead."', '"Wait until winter passes."'], ans: 0 },
      { q: 'What name in Isaiah 7:14 means "God with us"?', opts: ['Ebenezer', 'Immanuel', 'Shiloh'], ans: 1 },
      { q: 'In Isaiah 40:31, those who hope in the LORD will soar on wings like what?', opts: ['Eagles', 'Ravens', 'Sparrows'], ans: 0 },
    ],
  },
  32: {
    type: 'scripture_seal', title: 'Watchman Jeremiah', ref: 'Jeremiah & Lamentations', flavor: 'Answer 3 questions from Jeremiah’s faithful ministry in Jerusalem.',
    questions: [
      { q: 'At the potter’s house, what did the LORD compare Israel to?', opts: ['Clay in the potter’s hand', 'Chaff on the ocean', 'Silver in a desert'], ans: 0 },
      { q: 'In Jeremiah 31:33, where did the LORD promise to write His New Covenant law?', opts: ['On bronze shields', 'On their hearts', 'On the walls of Babylon'], ans: 1 },
      { q: 'What hopeful truth shines in Lamentations 3:22–23?', opts: ['His mercies are new every morning; great is His faithfulness', 'The rains will never fall again', 'Gold will pave every desert'], ans: 0 },
    ],
  },
  33: { type: 'storm_dash', title: 'Courage in Babylon', ref: 'Daniel 6:10–22', flavor: 'Dash through 5 sapphire-gold gates of Babylon with steadfast courage!', targetCount: 5, timeLimit: 40, gateLabel: 'Gate' },
  34: { type: 'storm_dash', title: "Builders of Jerusalem's Wall", ref: 'Nehemiah 4:6–17', flavor: 'Deliver stone & encouragement across 5 rebuilt wall gates of Jerusalem!', targetCount: 5, timeLimit: 40, gateLabel: 'Wall Gate' },

  // Era VII: The Gospels, Acts & Revelation
  35: { type: 'shepherd_gather', title: 'Bethlehem Star Trail', ref: 'Luke 2:8–16', flavor: 'Follow the radiant starlight through 5 hillside waypoints in Bethlehem!', targetCount: 5, timeLimit: 45, beaconLabel: 'Starlight' },
  36: { type: 'shepherd_gather', title: 'Five Loaves & Two Fish', ref: 'John 6:9–13', flavor: 'Gather 5 woven baskets of abundance across the green hills of Galilee!', targetCount: 5, timeLimit: 45, beaconLabel: 'Basket' },
  37: {
    type: 'scripture_seal', title: 'Witnesses of the Empty Tomb', ref: 'Matthew 28 · John 20', flavor: 'Recall 3 radiant truths of the Resurrection morning.',
    questions: [
      { q: 'On what day of the week did the women find the stone rolled away from the tomb?', opts: ['The first day of the week (Sunday)', 'The fourth day of the week', 'The seventh day at midnight'], ans: 0 },
      { q: 'What glorious announcement did the angel give at the empty tomb?', opts: ['"He is not here; He has risen, just as He said!"', '"Travel south to Egypt for forty days."', '"Seal the garden until autumn."'], ans: 0 },
      { q: 'Who was the first to recognize the risen Lord outside the tomb in John 20?', opts: ['Mary Magdalene', 'Pontius Pilate', 'King Herod'], ans: 0 },
    ],
  },
  38: { type: 'shofar_rhythm', title: 'Pentecost Flames', ref: 'Acts 2:1–4', flavor: 'Answer the rushing wind of Pentecost on 5 radiant golden beats!', actionLabel: 'Proclaim', hitsNeeded: 5 },
  39: { type: 'storm_dash', title: "Paul's Storm Voyage", ref: 'Acts 27:22–44', flavor: 'Steer through 5 storm-lit harbor beacons safely toward Malta!', targetCount: 5, timeLimit: 40, gateLabel: 'Beacon' },
  40: { type: 'shofar_rhythm', title: 'Trumpets of New Jerusalem', ref: 'Revelation 21–22', flavor: 'Join the radiant trumpets of New Jerusalem on 5 golden beats of victory!', actionLabel: 'Sound Trumpet', hitsNeeded: 5 },
};

export function getTrialDef(levelId) {
  return LEVEL_TRIALS[Number(levelId)] || LEVEL_TRIALS[1];
}

// ============================================================================
// Create Trials Controller (works on Levels 1–4 AND Levels 5–40)
// ============================================================================
export function createTrialsSystem({
  levelId,
  scene,
  player,
  audio = null,
  getTerrainHeight,
  waterLevel = -0.35,
  walkRadius = 56,
  getPhase = () => 'playing',
  onModalChange = () => {},
}) {
  const def = getTrialDef(levelId);
  let modalOpen = false;
  let active3D = null;
  let rafId = null;
  let keyHandler = null;

  // 1. Inject sleek HUD "⚔️ Trial" button
  function injectHudButton() {
    let btn = document.getElementById('btn-trial');
    if (!btn) {
      const container = document.querySelector('.hud-right') || document.querySelector('.hud-actions');
      if (container) {
        btn = document.createElement('button');
        btn.id = 'btn-trial';
        btn.type = 'button';
        btn.className = 'hud-btn hud-btn-trial';
        btn.title = `Signature Trial: ${def.title}`;
        const refNode = container.querySelector('#btn-unlocks') || container.querySelector('#btn-map') || container.firstChild;
        if (refNode) container.insertBefore(btn, refNode);
        else container.appendChild(btn);
        btn.addEventListener('click', () => open());
      }
    }
    const syncBtn = () => {
      const el = document.getElementById('btn-trial');
      if (!el) return;
      const m = getLevelMastery(levelId);
      el.classList.toggle('done', m.trial);
      el.innerHTML = `<span class="btn-icon" aria-hidden="true">&#9876;&#65039;</span><span>Trial${m.trial ? ' ★' : ''}</span>`;
    };
    syncBtn();
    window.addEventListener('thebook:mastery-changed', (e) => {
      if (!e.detail || Number(e.detail.levelId) === Number(levelId)) syncBtn();
    });
  }
  injectHudButton();

  // 2. Ensure modal DOM exists
  let modal = document.getElementById('trial-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'trial-modal';
    modal.className = 'modal trial-modal hidden';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-label', 'Signature Level Trial');
    modal.innerHTML = `<div class="modal-card trial-card" id="trial-card"></div>`;
    document.body.appendChild(modal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  const card = modal.querySelector('#trial-card');

  // 3. Ensure 3D floating HUD banner exists
  let hud3D = document.getElementById('trial-3d-hud');
  if (!hud3D) {
    hud3D = document.createElement('div');
    hud3D.id = 'trial-3d-hud';
    hud3D.className = 'trial-3d-hud hidden';
    document.body.appendChild(hud3D);
  }

  function cleanupOverlayLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (keyHandler) {
      window.removeEventListener('keydown', keyHandler);
      keyHandler = null;
    }
  }

  function pausePlayer() {
    if (player && typeof player.clearKeys === 'function') player.clearKeys();
    if (player && typeof player.setControlsEnabled === 'function') player.setControlsEnabled(false);
  }

  function resumePlayer() {
    if (getPhase() === 'playing' && player && typeof player.setControlsEnabled === 'function') {
      player.setControlsEnabled(true);
    }
  }

  function closeModal() {
    cleanupOverlayLoop();
    if (!modalOpen) return;
    modalOpen = false;
    modal.classList.add('hidden');
    onModalChange(false);
    resumePlayer();
  }

  function showVictory(subtitle = '') {
    cleanupOverlayLoop();
    const res = markTrialComplete(levelId);
    playMasteryChime('trial_win', audio);
    modalOpen = true;
    pausePlayer();
    onModalChange(true);
    modal.classList.remove('hidden');

    card.innerHTML = `
      <div class="modal-head">
        <div>
          <div class="trial-tag">SIGNATURE TRIAL COMPLETE</div>
          <h2>${def.title}</h2>
        </div>
        <button id="btn-close-trial" class="btn-icon-close" type="button" aria-label="Close">&times;</button>
      </div>
      <div class="trial-body trial-victory">
        <div class="trial-victory-stars">${formatStarsHtml(res.mastery.stars)}</div>
        <p class="trial-victory-headline">${res.isFirstClear ? '★ Mastery Star Unlocked!' : 'Trial Mastered Again!'}</p>
        <p class="trial-victory-reward">+${res.reward} Bonus Blessings &middot; Total Blessings: <b>${res.totalBlessings}</b></p>
        ${subtitle ? `<p class="trial-flavor">${subtitle}</p>` : ''}
        <div class="trial-actions">
          <button id="btn-trial-done" class="btn-primary" type="button">Continue Journey</button>
          <button id="btn-trial-replay" class="btn-secondary" type="button">Play Again</button>
        </div>
      </div>
    `;
    card.querySelector('#btn-close-trial').addEventListener('click', closeModal);
    card.querySelector('#btn-trial-done').addEventListener('click', closeModal);
    card.querySelector('#btn-trial-replay').addEventListener('click', () => startTrialImmediate());
    keyHandler = (e) => {
      if (e.code === 'Escape' || e.code === 'Enter') {
        e.preventDefault();
        closeModal();
      }
    };
    window.addEventListener('keydown', keyHandler);
  }

  function showRetry(reason) {
    cleanupOverlayLoop();
    playMasteryChime('miss', audio);
    modalOpen = true;
    pausePlayer();
    onModalChange(true);
    modal.classList.remove('hidden');

    card.innerHTML = `
      <div class="modal-head">
        <div>
          <div class="trial-tag">TRY AGAIN &middot; ${def.ref}</div>
          <h2>${def.title}</h2>
        </div>
        <button id="btn-close-trial" class="btn-icon-close" type="button" aria-label="Close">&times;</button>
      </div>
      <div class="trial-body trial-victory">
        <p class="trial-victory-headline">${reason}</p>
        <p class="trial-flavor">Take a breath and give it another shot!</p>
        <div class="trial-actions">
          <button id="btn-trial-retry" class="btn-primary" type="button">Retry Trial</button>
          <button id="btn-trial-cancel" class="btn-secondary" type="button">Return to Level</button>
        </div>
      </div>
    `;
    card.querySelector('#btn-close-trial').addEventListener('click', closeModal);
    card.querySelector('#btn-trial-cancel').addEventListener('click', closeModal);
    card.querySelector('#btn-trial-retry').addEventListener('click', () => startTrialImmediate());
    keyHandler = (e) => {
      if (e.code === 'Escape') { e.preventDefault(); closeModal(); }
      else if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); startTrialImmediate(); }
    };
    window.addEventListener('keydown', keyHandler);
  }

  // ==========================================================================
  // ARCHETYPE 1: sling_aim (Precision Timing Shot — 3 hits on shrinking zone)
  // ==========================================================================
  function runSlingAim() {
    cleanupOverlayLoop();
    modalOpen = true;
    pausePlayer();
    onModalChange(true);
    modal.classList.remove('hidden');

    const hitsNeeded = def.hitsNeeded || 3;
    const maxMisses = 3;
    let hits = 0;
    let misses = 0;
    let pos = 0.1;
    let dir = 1;
    let lastTs = performance.now();
    let locked = false;

    const getZone = () => {
      const widths = [0.28, 0.22, 0.17];
      const w = widths[Math.min(hits, widths.length - 1)];
      const center = 0.5 + (hits === 1 ? 0.08 : hits === 2 ? -0.06 : 0);
      return { start: center - w / 2, end: center + w / 2, width: w };
    };
    const getSpeed = () => 0.78 + hits * 0.22;

    card.innerHTML = `
      <div class="modal-head">
        <div>
          <div class="trial-tag">PRECISION TRIAL &middot; ${def.ref}</div>
          <h2>${def.title}</h2>
        </div>
        <button id="btn-close-trial" class="btn-icon-close" type="button" aria-label="Close">&times;</button>
      </div>
      <div class="trial-body">
        <p class="trial-flavor">${def.flavor}</p>
        <div class="trial-pips" id="sling-pips"></div>
        <div class="sling-stage">
          <div class="sling-arc-wrap">
            <div class="sling-track" id="sling-track">
              <div class="sling-zone" id="sling-zone"></div>
              <div class="sling-marker" id="sling-marker"></div>
            </div>
          </div>
          <div class="trial-feedback" id="sling-feedback">Press <b>Space</b> or tap <b>${def.actionLabel || 'Release'}</b> inside the golden zone!</div>
        </div>
        <div class="trial-actions">
          <button id="btn-sling-fire" class="btn-primary trial-big-btn" type="button">${def.actionLabel || 'Release'} (Space)</button>
        </div>
      </div>
    `;

    const pipsEl = card.querySelector('#sling-pips');
    const zoneEl = card.querySelector('#sling-zone');
    const markerEl = card.querySelector('#sling-marker');
    const fbEl = card.querySelector('#sling-feedback');
    const fireBtn = card.querySelector('#btn-sling-fire');
    card.querySelector('#btn-close-trial').addEventListener('click', closeModal);

    function renderState() {
      const z = getZone();
      zoneEl.style.left = `${(z.start * 100).toFixed(1)}%`;
      zoneEl.style.width = `${(z.width * 100).toFixed(1)}%`;
      pipsEl.innerHTML = Array.from({ length: hitsNeeded }, (_, i) =>
        `<span class="trial-pip ${i < hits ? 'hit' : ''}">${i < hits ? '★' : i + 1}</span>`
      ).join('') + `<span class="trial-lives">Attempts left: ${maxMisses - misses}</span>`;
    }
    renderState();

    function attempt() {
      if (locked || !modalOpen) return;
      const z = getZone();
      const inZone = pos >= z.start && pos <= z.end;
      if (inZone) {
        hits += 1;
        playMasteryChime('hit', audio);
        fbEl.textContent = hits >= hitsNeeded ? 'Bullseye! Direct hit!' : `Direct Hit (${hits}/${hitsNeeded})! Sweet spot narrows...`;
        fbEl.className = 'trial-feedback good';
        renderState();
        if (hits >= hitsNeeded) {
          locked = true;
          setTimeout(() => showVictory(`Landed all ${hitsNeeded} precision shots!`), 420);
        }
      } else {
        misses += 1;
        playMasteryChime('miss', audio);
        fbEl.textContent = 'Just wide — steady your timing!';
        fbEl.className = 'trial-feedback miss';
        renderState();
        if (misses >= maxMisses) {
          locked = true;
          setTimeout(() => showRetry('Out of shots — steady your aim!'), 420);
        }
      }
    }

    fireBtn.addEventListener('click', attempt);
    keyHandler = (e) => {
      if (e.code === 'Escape') { e.preventDefault(); closeModal(); }
      else if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); attempt(); }
    };
    window.addEventListener('keydown', keyHandler);

    function tick(ts) {
      if (!modalOpen) return;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      if (!locked) {
        pos += dir * getSpeed() * dt;
        if (pos >= 0.96) { pos = 0.96; dir = -1; }
        else if (pos <= 0.04) { pos = 0.04; dir = 1; }
        markerEl.style.left = `${(pos * 100).toFixed(2)}%`;
      }
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);

    // Helper for clean automated verification without hacking internal state
    modal.__trialHook = { attempt, getState: () => ({ pos, zone: getZone(), hits, hitsNeeded }) };
  }

  // ==========================================================================
  // ARCHETYPE 2: shofar_rhythm (Contracting Golden Ring — 5 beats + combo)
  // ==========================================================================
  function runShofarRhythm() {
    cleanupOverlayLoop();
    modalOpen = true;
    pausePlayer();
    onModalChange(true);
    modal.classList.remove('hidden');

    const hitsNeeded = def.hitsNeeded || 5;
    let hits = 0;
    let combo = 0;
    let misses = 0;
    const maxMisses = 4;
    let ringPhase = 1.0; // contracts from 1.0 down to 0.0; golden beat at 0.36..0.58
    let lastTs = performance.now();
    let locked = false;

    card.innerHTML = `
      <div class="modal-head">
        <div>
          <div class="trial-tag">RHYTHM TRIAL &middot; ${def.ref}</div>
          <h2>${def.title}</h2>
        </div>
        <button id="btn-close-trial" class="btn-icon-close" type="button" aria-label="Close">&times;</button>
      </div>
      <div class="trial-body">
        <p class="trial-flavor">${def.flavor}</p>
        <div class="trial-pips" id="rhythm-pips"></div>
        <div class="rhythm-stage">
          <div class="rhythm-target-ring"></div>
          <div class="rhythm-pulse-ring" id="rhythm-pulse"></div>
          <div class="rhythm-center-icon">&#127926;</div>
        </div>
        <div class="trial-feedback" id="rhythm-feedback">Press <b>Space</b> or tap <b>${def.actionLabel || 'Sound'}</b> when the ring meets the gold halo!</div>
        <div class="trial-actions">
          <button id="btn-rhythm-hit" class="btn-primary trial-big-btn" type="button">${def.actionLabel || 'Sound'} (Space)</button>
        </div>
      </div>
    `;

    const pipsEl = card.querySelector('#rhythm-pips');
    const pulseEl = card.querySelector('#rhythm-pulse');
    const fbEl = card.querySelector('#rhythm-feedback');
    const hitBtn = card.querySelector('#btn-rhythm-hit');
    card.querySelector('#btn-close-trial').addEventListener('click', closeModal);

    function renderPips() {
      pipsEl.innerHTML = Array.from({ length: hitsNeeded }, (_, i) =>
        `<span class="trial-pip ${i < hits ? 'hit' : ''}">${i < hits ? '★' : i + 1}</span>`
      ).join('') + `<span class="trial-lives">Combo: ${combo} &middot; Misses: ${misses}/${maxMisses}</span>`;
    }
    renderPips();

    function attempt() {
      if (locked || !modalOpen) return;
      if (ringPhase >= 0.34 && ringPhase <= 0.62) {
        hits += 1;
        combo += 1;
        playMasteryChime('hit', audio);
        fbEl.textContent = ringPhase >= 0.42 && ringPhase <= 0.54 ? `PERFECT! Combo x${combo}` : `GOOD! (${hits}/${hitsNeeded})`;
        fbEl.className = 'trial-feedback good';
        ringPhase = 1.0;
        renderPips();
        if (hits >= hitsNeeded) {
          locked = true;
          setTimeout(() => showVictory(`Sounded all ${hitsNeeded} beats in harmony!`), 400);
        }
      } else {
        combo = 0;
        misses += 1;
        playMasteryChime('miss', audio);
        fbEl.textContent = ringPhase > 0.62 ? 'A bit early — wait for the gold halo!' : 'A bit late — catch the next ring!';
        fbEl.className = 'trial-feedback miss';
        renderPips();
        if (misses >= maxMisses) {
          locked = true;
          setTimeout(() => showRetry('Lost the rhythm — try again!'), 400);
        }
      }
    }

    hitBtn.addEventListener('click', attempt);
    keyHandler = (e) => {
      if (e.code === 'Escape') { e.preventDefault(); closeModal(); }
      else if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); attempt(); }
    };
    window.addEventListener('keydown', keyHandler);

    function tick(ts) {
      if (!modalOpen) return;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      if (!locked) {
        const speed = 0.58 + hits * 0.05;
        ringPhase -= speed * dt;
        if (ringPhase <= 0.08) ringPhase = 1.0;
        const scale = 0.45 + ringPhase * 1.15;
        pulseEl.style.transform = `scale(${scale.toFixed(3)})`;
        pulseEl.classList.toggle('in-zone', ringPhase >= 0.34 && ringPhase <= 0.62);
      }
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
  }

  // ==========================================================================
  // ARCHETYPE 5: scripture_seal (3-Round Timed Biblical Wisdom Trial)
  // ==========================================================================
  function runScriptureSeal() {
    cleanupOverlayLoop();
    modalOpen = true;
    pausePlayer();
    onModalChange(true);
    modal.classList.remove('hidden');

    const questions = def.questions || LEVEL_TRIALS[5].questions;
    let qIdx = 0;
    let timeLeft = 20;
    let lastTs = performance.now();
    let locked = false;

    function renderQuestion() {
      const q = questions[qIdx];
      timeLeft = 20;
      locked = false;
      card.innerHTML = `
        <div class="modal-head">
          <div>
            <div class="trial-tag">WISDOM TRIAL &middot; ${def.ref} &middot; Round ${qIdx + 1}/${questions.length}</div>
            <h2>${def.title}</h2>
          </div>
          <button id="btn-close-trial" class="btn-icon-close" type="button" aria-label="Close">&times;</button>
        </div>
        <div class="trial-body">
          <div class="seal-timer-track"><div class="seal-timer-fill" id="seal-timer-fill"></div></div>
          <p class="seal-question">${q.q}</p>
          <div class="seal-options" id="seal-options">
            ${q.opts.map((opt, idx) => `<button class="seal-opt-btn" type="button" data-idx="${idx}"><span class="seal-letter">${String.fromCharCode(65 + idx)}</span><span>${opt}</span></button>`).join('')}
          </div>
          <div class="trial-feedback" id="seal-feedback">Choose the faithful answer before the sand runs out.</div>
        </div>
      `;
      card.querySelector('#btn-close-trial').addEventListener('click', closeModal);
      const fbEl = card.querySelector('#seal-feedback');
      card.querySelectorAll('.seal-opt-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (locked) return;
          locked = true;
          const pick = Number(btn.dataset.idx);
          if (pick === q.ans) {
            btn.classList.add('correct');
            playMasteryChime('hit', audio);
            fbEl.textContent = 'Faithful answer!';
            fbEl.className = 'trial-feedback good';
            setTimeout(() => {
              qIdx += 1;
              if (qIdx >= questions.length) showVictory('Answered all 3 Scripture wisdom trials faithfully!');
              else renderQuestion();
            }, 520);
          } else {
            btn.classList.add('wrong');
            playMasteryChime('miss', audio);
            fbEl.textContent = 'Not quite — try this wisdom trial again!';
            fbEl.className = 'trial-feedback miss';
            setTimeout(() => showRetry('A wisdom seal slipped — try again!'), 620);
          }
        });
      });
    }

    renderQuestion();
    keyHandler = (e) => {
      if (e.code === 'Escape') { e.preventDefault(); closeModal(); }
    };
    window.addEventListener('keydown', keyHandler);

    function tick(ts) {
      if (!modalOpen) return;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      if (!locked) {
        timeLeft -= dt;
        const bar = card.querySelector('#seal-timer-fill');
        if (bar) bar.style.width = `${Math.max(0, (timeLeft / 20) * 100).toFixed(1)}%`;
        if (timeLeft <= 0) {
          locked = true;
          showRetry('Time ran out on the Scripture Seal!');
          return;
        }
      }
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
  }

  // ==========================================================================
  // ARCHETYPES 3 & 4: shepherd_gather & storm_dash (Live 3D World Trials!)
  // ==========================================================================
  function clear3DTrial() {
    if (!active3D) return;
    if (active3D.group && scene) {
      scene.remove(active3D.group);
      active3D.group.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    }
    active3D = null;
    hud3D.classList.add('hidden');
  }

  function build3DWaypoints(count, isSequential) {
    const startX = player && player.root ? player.root.position.x : 0;
    const startZ = player && player.root ? player.root.position.z : 0;
    const maxR = Math.max(24, Math.min(walkRadius - 6, 48));
    const pts = [];
    const baseAngle = Math.atan2(-startZ, -startX) || 0.4;

    for (let i = 0; i < count; i++) {
      let placed = null;
      const prev = i === 0 ? { x: startX, z: startZ } : pts[i - 1];
      for (let attempt = 0; attempt < 36; attempt++) {
        const ang = isSequential
          ? baseAngle + (i - 1.5) * 0.55 + (attempt % 7 - 3) * 0.25
          : (i / count) * Math.PI * 2 + 0.4 + attempt * 0.21;
        const dist = isSequential ? 15 + (attempt % 4) * 3.5 : 16 + (attempt % 5) * 4.5;
        let x = isSequential ? prev.x + Math.cos(ang) * dist : startX + Math.cos(ang) * dist;
        let z = isSequential ? prev.z + Math.sin(ang) * dist : startZ + Math.sin(ang) * dist;
        const r = Math.hypot(x, z);
        if (r > maxR) {
          x = (x / r) * (maxR - 2);
          z = (z / r) * (maxR - 2);
        }
        let y = 0;
        try { y = getTerrainHeight(x, z); } catch { y = 0; }
        if (!Number.isFinite(y) || y < waterLevel + 0.55) continue;
        let tooClose = false;
        for (const p of pts) {
          if (Math.hypot(x - p.x, z - p.z) < 12) { tooClose = true; break; }
        }
        if (tooClose) continue;
        placed = { idx: i, x, y, z, done: false };
        break;
      }
      if (!placed) {
        const a = (i / count) * Math.PI * 2;
        const fx = Math.cos(a) * Math.min(22, maxR - 4);
        const fz = Math.sin(a) * Math.min(22, maxR - 4);
        const fy = Math.max(waterLevel + 0.7, Number(getTerrainHeight(fx, fz)) || 0);
        placed = { idx: i, x: fx, y: fy, z: fz, done: false };
      }
      pts.push(placed);
    }
    return pts;
  }

  function build3DGateVisual(isSequential, index) {
    const g = new THREE.Group();
    const color = isSequential ? 0xffd564 : 0x56e39f;
    const emissive = isSequential ? 0xff9f1c : 0x1eb980;
    const pillarMat = new THREE.MeshStandardMaterial({
      color,
      emissive,
      emissiveIntensity: 0.85,
      roughness: 0.25,
      metalness: 0.65,
    });
    const ringMat = new THREE.MeshBasicMaterial({
      color: isSequential ? 0xffe484 : 0x7ff5be,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const beamMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    if (isSequential) {
      // Twin golden sprint arch pillars + overhead glowing ring
      for (const s of [-1, 1]) {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 4.4, 10), pillarMat);
        pillar.position.set(s * 2.1, 2.2, 0);
        g.add(pillar);
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), pillarMat);
        orb.position.set(s * 2.1, 4.55, 0);
        g.add(orb);
      }
      const arch = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.14, 8, 24, Math.PI), pillarMat);
      arch.position.set(0, 4.4, 0);
      g.add(arch);
    } else {
      // Tall emerald-gold gather beacon ring + floating crystal
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.11, 10, 28), ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 1.6;
      g.add(ring);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 0), pillarMat);
      orb.position.y = 2.4;
      g.add(orb);
      g.userData.orb = orb;
    }

    const groundRing = new THREE.Mesh(new THREE.RingGeometry(1.9, 2.45, 28), ringMat);
    groundRing.rotation.x = -Math.PI / 2;
    groundRing.position.y = 0.18;
    g.add(groundRing);

    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.35, 14, 12, 1, true), beamMat);
    beam.position.y = 7.0;
    g.add(beam);

    g.userData.beam = beam;
    g.userData.beamMat = beamMat;
    g.userData.ringMat = ringMat;
    g.userData.index = index;
    return g;
  }

  function start3DTrial() {
    closeModal();
    clear3DTrial();

    const isSequential = def.type === 'storm_dash';
    const count = def.targetCount || 5;
    const timeLimit = def.timeLimit || (isSequential ? 40 : 45);
    const waypoints = build3DWaypoints(count, isSequential);
    const group = new THREE.Group();

    waypoints.forEach((wp, i) => {
      const mesh = build3DGateVisual(isSequential, i);
      mesh.position.set(wp.x, wp.y, wp.z);
      if (isSequential && i > 0) {
        mesh.scale.setScalar(0.65);
        mesh.userData.beam.visible = false;
      }
      group.add(mesh);
      wp.mesh = mesh;
    });
    scene.add(group);

    active3D = {
      isSequential,
      waypoints,
      group,
      collected: 0,
      timeLeft: timeLimit,
      total: count,
    };

    hud3D.classList.remove('hidden');
    hud3D.innerHTML = `
      <span class="t3d-title">⚔️ ${def.title}</span>
      <span class="t3d-progress" id="t3d-progress">${isSequential ? 'Gate 1' : '0'} / ${count}</span>
      <span class="t3d-timer" id="t3d-timer">${timeLimit.toFixed(1)}s</span>
      <button id="btn-t3d-cancel" class="t3d-cancel" type="button" title="Cancel Trial">&times;</button>
    `;
    hud3D.querySelector('#btn-t3d-cancel').addEventListener('click', () => {
      clear3DTrial();
      showMasteryToast('Trial cancelled', 'gold');
    });
    playMasteryChime('gate', audio);
  }

  function open3DLaunchCard() {
    cleanupOverlayLoop();
    modalOpen = true;
    pausePlayer();
    onModalChange(true);
    modal.classList.remove('hidden');

    const isSeq = def.type === 'storm_dash';
    const limit = def.timeLimit || (isSeq ? 40 : 45);
    card.innerHTML = `
      <div class="modal-head">
        <div>
          <div class="trial-tag">${isSeq ? '3D SPRINT COURSE' : '3D TIMED GATHER RUN'} &middot; ${def.ref}</div>
          <h2>${def.title}</h2>
        </div>
        <button id="btn-close-trial" class="btn-icon-close" type="button" aria-label="Close">&times;</button>
      </div>
      <div class="trial-body">
        <p class="trial-flavor">${def.flavor}</p>
        <div class="trial-rules-row">
          <span><b>${def.targetCount || 5}</b> Glowing 3D ${isSeq ? 'Gates (1 → 5)' : 'Beacons'}</span>
          <span><b>${limit}s</b> Countdown</span>
          <span>Walk or Gallop on a Mount!</span>
        </div>
        <div class="trial-actions">
          <button id="btn-start-3d-trial" class="btn-primary trial-big-btn" type="button">⚔️ Start 3D Trial</button>
          <button id="btn-cancel-3d-trial" class="btn-secondary" type="button">Later</button>
        </div>
      </div>
    `;
    card.querySelector('#btn-close-trial').addEventListener('click', closeModal);
    card.querySelector('#btn-cancel-3d-trial').addEventListener('click', closeModal);
    card.querySelector('#btn-start-3d-trial').addEventListener('click', () => start3DTrial());
    keyHandler = (e) => {
      if (e.code === 'Escape') { e.preventDefault(); closeModal(); }
      else if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); start3DTrial(); }
    };
    window.addEventListener('keydown', keyHandler);
  }

  function startTrialImmediate() {
    if (def.type === 'sling_aim') runSlingAim();
    else if (def.type === 'shofar_rhythm') runShofarRhythm();
    else if (def.type === 'scripture_seal') runScriptureSeal();
    else start3DTrial();
  }

  function open() {
    if (getPhase() !== 'playing') return;
    if (def.type === 'shepherd_gather' || def.type === 'storm_dash') {
      if (active3D) {
        clear3DTrial();
      }
      open3DLaunchCard();
    } else {
      startTrialImmediate();
    }
  }

  function update(dt, elapsed, playerPos) {
    if (!active3D) return;
    if (modalOpen) return;

    active3D.timeLeft -= dt;
    const timerEl = hud3D.querySelector('#t3d-timer');
    const progEl = hud3D.querySelector('#t3d-progress');
    if (timerEl) {
      timerEl.textContent = `${Math.max(0, active3D.timeLeft).toFixed(1)}s`;
      timerEl.classList.toggle('low', active3D.timeLeft <= 8);
    }

    if (active3D.timeLeft <= 0) {
      clear3DTrial();
      showRetry("Time's up! Sprint or gallop on a mount to beat the clock.");
      return;
    }

    const hitDistSq = active3D.isSequential ? 3.85 * 3.85 : 3.65 * 3.65;
    for (let i = 0; i < active3D.waypoints.length; i++) {
      const wp = active3D.waypoints[i];
      if (wp.done) continue;
      const isTarget = !active3D.isSequential || i === active3D.collected;
      if (wp.mesh) {
        if (wp.mesh.userData.orb) {
          wp.mesh.userData.orb.rotation.y = elapsed * 2.2 + i;
          wp.mesh.userData.orb.position.y = 2.4 + Math.sin(elapsed * 3.2 + i) * 0.25;
        }
        if (wp.mesh.userData.beam) {
          wp.mesh.userData.beam.visible = isTarget;
          wp.mesh.userData.beamMat.opacity = isTarget ? (0.2 + Math.sin(elapsed * 4) * 0.08) : 0;
        }
        wp.mesh.scale.setScalar(isTarget ? (1.0 + Math.sin(elapsed * 4) * 0.04) : 0.62);
      }

      if (isTarget && playerPos) {
        const dx = playerPos.x - wp.x;
        const dz = playerPos.z - wp.z;
        if (dx * dx + dz * dz <= hitDistSq) {
          wp.done = true;
          if (wp.mesh) wp.mesh.visible = false;
          active3D.collected += 1;
          playMasteryChime('gate', audio);
          if (progEl) {
            progEl.textContent = active3D.isSequential
              ? `Gate ${Math.min(active3D.total, active3D.collected + 1)} / ${active3D.total}`
              : `${active3D.collected} / ${active3D.total}`;
          }
          if (active3D.collected >= active3D.total) {
            const left = active3D.timeLeft.toFixed(1);
            clear3DTrial();
            showVictory(`Cleared all ${def.targetCount || 5} ${def.type === 'storm_dash' ? 'gates' : 'beacons'} with ${left}s to spare!`);
            return;
          }
        }
      }
    }
  }

  return {
    def,
    open,
    close: closeModal,
    start3DTrial,
    clear3DTrial,
    isOpen: () => modalOpen,
    is3DActive: () => Boolean(active3D),
    get3DState: () => active3D ? {
      collected: active3D.collected,
      total: active3D.total,
      timeLeft: active3D.timeLeft,
      waypoints: active3D.waypoints.map((w) => ({ idx: w.idx, x: w.x, y: w.y, z: w.z, done: w.done })),
    } : null,
    update,
  };
}
